import { readFile } from "node:fs/promises";

import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/db/schema";
import {
  CatalogImportError,
  importCatalog,
  type CatalogTransferFile,
} from "../src/lib/catalog/transfer";

config({ path: ".env.local" });
config({ path: ".env.production.local" });

function readArg(args: string[], name: string): string | undefined {
  const equalsPrefix = `${name}=`;
  const inline = args.find((arg) => arg.startsWith(equalsPrefix));
  if (inline) return inline.slice(equalsPrefix.length);

  const index = args.indexOf(name);
  if (index >= 0) return args[index + 1];
  return undefined;
}

function isLocalHost(hostname: string): boolean {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname);
}

function sanitizeTarget(url: URL): string {
  return `${url.hostname}${url.port ? `:${url.port}` : ""}${url.pathname}`;
}

async function main() {
  const args = process.argv.slice(2);
  const input = readArg(args, "--input");
  if (!input) {
    throw new Error(
      "Indica el archivo a importar con --input backups/<archivo>.json (puedes usar --dry-run, --replace).",
    );
  }

  const targetConnectionString = process.env.PRODUCTION_DATABASE_URL;
  if (!targetConnectionString) {
    throw new Error(
      "PRODUCTION_DATABASE_URL no está definida. Agrégala en .env.production.local (ignorado por Git) o en el entorno.",
    );
  }

  const targetUrl = new URL(targetConnectionString);
  const allowLocalTarget = args.includes("--allow-local-target");
  if (isLocalHost(targetUrl.hostname) && !allowLocalTarget) {
    throw new Error(
      "El destino es local. Usa --allow-local-target solo para pruebas locales controladas.",
    );
  }

  const replace = args.includes("--replace");
  const dryRun = args.includes("--dry-run");
  const raw = await readFile(input, "utf8");
  let payload: unknown;
  try {
    payload = JSON.parse(raw) as CatalogTransferFile;
  } catch {
    throw new CatalogImportError("El archivo no contiene JSON válido.");
  }

  const client = postgres(targetConnectionString, { prepare: false, max: 1 });
  try {
    const [schemaCheck] = await client<{ exists: boolean }[]>`
      select to_regclass('public.brands') is not null
        and to_regclass('public.product_images') is not null as exists
    `;
    if (!schemaCheck?.exists) {
      throw new Error(
        "La base destino no tiene el esquema migrado. Aplica primero `pnpm db:migrate` apuntando DATABASE_URL a esa base.",
      );
    }

    const database = drizzle(client, { schema });
    const result = await importCatalog(database, payload, { replace, dryRun });
    const targetLabel = sanitizeTarget(targetUrl);

    if (result.dryRun) {
      console.log(`Simulación (--dry-run) hacia ${targetLabel}:`);
      console.log(
        `Destino actual: ${result.before.brands} marcas, ${result.before.products} productos, ${result.before.faqs} FAQs.`,
      );
      console.log(
        `Se importarían: ${result.imported.brands} marcas, ${result.imported.families} familias, ${result.imported.products} productos, ${result.imported.variants} variantes, ${result.imported.images} imágenes, ${result.imported.faqs} FAQs.`,
      );
      if (!replace && Object.values(result.before).some((count) => count > 0)) {
        console.log("El destino no está vacío; se requerirá --replace.");
      }
      return;
    }

    console.log(`Catálogo importado en ${targetLabel}.`);
    if (result.replaced) console.log("Se reemplazaron los datos de catálogo previos.");
    console.log(
      `Importado: ${result.imported.brands} marcas, ${result.imported.families} familias, ${result.imported.products} productos, ${result.imported.variants} variantes, ${result.imported.images} imágenes, ${result.imported.faqs} FAQs.`,
    );
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Error desconocido";
  console.error(`No se pudo importar el catálogo: ${message}`);
  process.exitCode = 1;
});
