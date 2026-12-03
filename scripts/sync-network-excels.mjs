/**
 * Honda Logistics — Windows network Excel refresh.
 * The source is read-only. Run on a Honda workstation with share access.
 *
 * npm run sync:network
 * npm run sync:network -- --copy-only
 * npm run sync:network -- --source "Z:\WEB" --copy-only
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync,
  renameSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";

const DEFAULT_SOURCE = String.raw`\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB`;
const PROJECT_ROOT = resolve(import.meta.dirname, "..");
const DESTINATION = join(PROJECT_ROOT, "catalog-sources");
const args = process.argv.slice(2);
const sourceFlag = args.indexOf("--source");
if (sourceFlag >= 0 && !args[sourceFlag + 1]) {
  console.error("Indicá la carpeta luego de --source.");
  process.exit(2);
}
const sourceDir = sourceFlag >= 0
  ? args[sourceFlag + 1]
  : process.env.HONDA_WEB_EXCEL_DIR || DEFAULT_SOURCE;
const copyOnly = args.includes("--copy-only");

function fail(message) {
  console.error("ERROR: " + message);
  process.exit(1);
}
function sha256(filepath) {
  return createHash("sha256").update(readFileSync(filepath)).digest("hex");
}
function verifyExcel(filepath) {
  const bytes = readFileSync(filepath);
  const isOle = bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([208, 207, 17, 224, 161, 177, 26, 225]));
  const isZip = bytes.length >= 4 &&
    bytes.subarray(0, 4).equals(Buffer.from([80, 75, 3, 4]));
  if (!isOle && !isZip) throw new Error("El Excel no es válido: " + basename(filepath));
}
function fileStem(name) {
  return name.replace(/\.xlsx?$/i, "").toLowerCase();
}
function chooseLatest(files) {
  const latest = new Map();
  for (const file of files) {
    const key = fileStem(file.name);
    const previous = latest.get(key);
    if (!previous || file.modified > previous.modified) latest.set(key, file);
  }
  return [...latest.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}
function runBun(script, fileArgs = []) {
  const result = spawnSync("bun", [script, ...fileArgs], {
    cwd: PROJECT_ROOT, stdio: "inherit", shell: false,
  });
  if (result.error?.code === "ENOENT") {
    fail("Bun no está instalado o no está en PATH. Los Excel ya se copiaron; instalá Bun para generar los catálogos.");
  }
  if (result.error) fail("Error al ejecutar " + script + ": " + result.error.message);
  if (result.status !== 0) {
    fail("Falló la validación de " + script + ". No publiques archivos JSON sin revisar el error.");
  }
}

if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) {
  fail("No se puede acceder a " + sourceDir + ". Ejecutalo desde una PC Honda conectada a la red o VPN.");
}
const names = readdirSync(sourceDir, { withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name)
  .filter((name) =>
    (/^WEB - Fichas - /i.test(name) || /^Filtros\.xlsx?$/i.test(name))
    && /\.xlsx?$/i.test(name) && !name.startsWith("~$"));
if (!names.length) {
  fail("No se encontraron archivos WEB - Fichas - *.xls/.xlsx en " + sourceDir + ". No se modificó ningún catálogo.");
}
const records = names.map((name) => {
  const source = join(sourceDir, name);
  const stat = statSync(source);
  if (stat.size < 100) throw new Error("Archivo demasiado pequeño: " + name);
  verifyExcel(source);
  return {
    name, source, modified: stat.mtimeMs, modifiedAt: stat.mtime.toISOString(),
    size: stat.size, sha256: sha256(source),
  };
});
mkdirSync(DESTINATION, { recursive: true });
const copied = [];
const unchanged = [];
for (const file of records) {
  const dest = join(DESTINATION, file.name);
  if (existsSync(dest) && sha256(dest) === file.sha256) {
    unchanged.push(file.name);
    continue;
  }
  const temp = dest + ".incoming-" + process.pid;
  try {
    copyFileSync(file.source, temp);
    if (sha256(temp) !== file.sha256) {
      throw new Error("La copia del Excel no coincide: " + file.name);
    }
    renameSync(temp, dest);
    copied.push(file.name);
  } finally {
    if (existsSync(temp)) rmSync(temp);
  }
}
const selected = chooseLatest(records);
const manifest = {
  origin: sourceDir,
  refreshedAt: new Date().toISOString(),
  files: records.map(({ name, modifiedAt, size, sha256: checksum }) =>
    ({ name, modifiedAt, size, sha256: checksum })),
  selectedForRegeneration: selected.map(({ name }) => name),
  copied,
  unchanged,
};
writeFileSync(
  join(DESTINATION, "network-sync-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log("Fuente: " + sourceDir);
console.log("Excel encontrados: " + records.length +
  " | Actualizados: " + copied.length + " | Sin cambios: " + unchanged.length);
console.log("Los originales no se modifican. Los archivos de casos de clientes se excluyen.");

if (copyOnly) {
  console.log("--copy-only: se actualizaron las copias locales, no los datos publicados.");
  process.exit(0);
}

const service = selected.find((f) => /^WEB - Fichas - Kits de Servicio\.xlsx?$/i.test(f.name));
const auxiliary = selected.find((f) => /^WEB - Fichas - Kits Auxiliar\.xlsx?$/i.test(f.name));
if (service && auxiliary) {
  runBun("scripts/sync-kits.ts", [
    join(DESTINATION, service.name), join(DESTINATION, auxiliary.name),
  ]);
} else if (service || auxiliary) {
  fail("Falta uno de los dos Excel de KITS. Se conserva el catálogo KITS anterior.");
} else {
  console.warn("Sin archivos de KITS: se conserva el catálogo KITS anterior.");
}
const regular = selected
  .filter((f) => !/(?:Kits de Servicio|Kits Auxiliar|Oportunidades)/i.test(f.name)
    && !/^Filtros\.xlsx?$/i.test(f.name))
  .map((f) => f.name);
if (regular.length) {
  runBun("scripts/sync-web-fichas.ts", regular);
} else {
  console.warn("Sin archivos de categorías normales que procesar.");
}
const filtersWorkbook = selected.find((f) => /^Filtros\.xlsx?$/i.test(f.name));
if (filtersWorkbook) {
  runBun("scripts/generate-filtros-data.ts", [join(DESTINATION, filtersWorkbook.name)]);
}
if (selected.some((f) => /Oportunidades/i.test(f.name))) {
  console.log("Oportunidades: Excel actualizado localmente. Importación a Supabase pendiente desde /admin.");
}
console.log("Revisá los archivos JSON generados antes de enviarlos a GitHub o publicar.");