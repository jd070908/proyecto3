/* global console, process */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const reportsDir = ".lighthouseci";
const maxInitialJsBytes = 180 * 1024;
const files = readdirSync(reportsDir).filter((file) => /^lhr-.*\.json$/.test(file));

if (files.length === 0) {
  console.error("No hay reportes de Lighthouse en .lighthouseci/.");
  process.exit(1);
}

let failed = false;

for (const file of files) {
  const report = JSON.parse(readFileSync(join(reportsDir, file), "utf8"));
  const items = report.audits?.["resource-summary"]?.details?.items ?? [];
  const scriptItem = items.find((item) => item.resourceType === "script");
  const scriptBytes = Number(scriptItem?.transferSize ?? 0);

  console.log(
    `${report.finalUrl ?? file}: JS transferido ${(scriptBytes / 1024).toFixed(1)} KB`,
  );

  if (scriptBytes > maxInitialJsBytes) {
    failed = true;
    console.error(
      `Presupuesto excedido para ${report.finalUrl ?? file}: ${(scriptBytes / 1024).toFixed(1)} KB > 180 KB.`,
    );
  }
}

if (failed) {
  process.exit(1);
}
