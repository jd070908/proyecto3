import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/db/schema";
import { exportCatalog } from "../src/lib/catalog/transfer";

config({ path: ".env.local" });

function readArg(args: string[], name: string): string | undefined {
  const equalsPrefix = `${name}=`;
  const inline = args.find((arg) => arg.startsWith(equalsPrefix));
  if (inline) return inline.slice(equalsPrefix.length);

  const index = args.indexOf(name);
  if (index >= 0) return args[index + 1];
  return undefined;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL no está definida. Revisa .env.local.");
  }

  const url = new URL(connectionString);
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const output =
    readArg(process.argv.slice(2), "--output") ??
    join("backups", `catalogo-local-${timestamp}.json`);

  const client = postgres(connectionString, { prepare: false, max: 1 });
  try {
    const database = drizzle(client, { schema });
    const data = await exportCatalog(database);

    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, `${JSON.stringify(data, null, 2)}\n`, "utf8");

    console.log(`Origen: ${url.hostname}${url.pathname}`);
    console.log(
      `Exportado: ${data.counts.brands} marcas, ${data.counts.families} familias, ${data.counts.products} productos, ${data.counts.variants} variantes, ${data.counts.images} imágenes, ${data.counts.faqs} FAQs.`,
    );
    console.log(`Archivo: ${output}`);
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Error desconocido";
  console.error(`No se pudo exportar el catálogo: ${message}`);
  process.exitCode = 1;
});
