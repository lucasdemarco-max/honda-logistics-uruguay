import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename } from "node:path";
import * as XLSX from "xlsx";

type Component = {
  code: string;
  description: string;
  quantity: number | null;
  unitPrice: number | null;
  finalPrice: number | null;
};
type Kit = {
  name: string;
  years: string;
  kind: "Servicio" | "Auxiliar";
  components: number[];
};

const text = (value: unknown) => String(value ?? "").trim();
const amount = (value: unknown) => {
  if (value === "" || value == null) return null;
  const number = Number(typeof value === "string" ? value.trim().replace(",", ".") : value);
  if (!Number.isFinite(number)) throw new Error(`Importe o cantidad inválidos: ${value}`);
  return number;
};
const columns = {
  name: "Nomenclatura de Kit",
  platform: "Plataforma",
  years: "Años de Utilizacion",
  code: "Codigo de Pieza",
  description: "Descripcion",
  quantity: "Qty x Kit",
  unitPrice: "Precio Unitario",
  finalPrice: "Precio Final",
} as const;

const defaultFiles = [
  "catalog-sources/WEB - Fichas - Kits de Servicio.xls",
  "catalog-sources/WEB - Fichas - Kits Auxiliar.xls",
];
const files = process.argv.slice(2).length ? process.argv.slice(2) : defaultFiles;
if (files.length !== 2) {
  throw new Error("Indicá las dos planillas: Kits de Servicio y Kits Auxiliar.");
}
for (const file of files) {
  if (!existsSync(file)) {
    throw new Error(`No existe ${file}. Conservá los archivos originales en catalog-sources/ o indicá sus rutas al ejecutar el script.`);
  }
}
const platforms = new Map<string, Map<string, Kit>>();
const components: Component[] = [];
const componentIndexes = new Map<string, number>();
const kinds = new Set<Kit["kind"]>();
let rows = 0;
const importedSources: Array<{ name: string; sourcePath: string; rows: number; sha256: string }> = [];
const NETWORK_FOLDER = process.env.HONDA_WEB_EXCEL_DIR || String.raw`\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB`;

for (const file of files) {
  const filename = basename(file);
  const sourceBytes = readFileSync(file);
  let sourceRows = 0;
  const kind = /kits de servicio/i.test(filename) ? "Servicio" : /kits auxiliar/i.test(filename) ? "Auxiliar" : null;
  if (!kind || kinds.has(kind)) throw new Error(`Origen de kits inválido: ${filename}`);
  kinds.add(kind);
  const workbook = XLSX.read(sourceBytes, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const [header, ...data] = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: null });
  for (const column of Object.values(columns)) {
    if (!header?.includes(column)) throw new Error(`Falta la columna ${column} en ${filename}`);
  }

  for (const row of data) {
    const get = (key: keyof typeof columns) => row[header.indexOf(columns[key])];
    const name = text(get("name"));
    const platform = text(get("platform"));
    const years = text(get("years"));
    const code = text(get("code"));
    if (!name && !platform && !code) continue;
    if (!name || !platform || !years || !code) throw new Error(`Fila incompleta en ${filename}: ${row.join(" | ")}`);

    const component: Component = {
      code,
      description: text(get("description")),
      quantity: amount(get("quantity")),
      unitPrice: amount(get("unitPrice")),
      finalPrice: amount(get("finalPrice")),
    };
    const componentKey = JSON.stringify(component);
    let componentIndex = componentIndexes.get(componentKey);
    if (componentIndex === undefined) {
      componentIndex = components.push(component) - 1;
      componentIndexes.set(componentKey, componentIndex);
    }

    const kitKey = JSON.stringify([name, years, kind]);
    if (!platforms.has(platform)) platforms.set(platform, new Map());
    const kits = platforms.get(platform)!;
    if (!kits.has(kitKey)) kits.set(kitKey, { name, years, kind, components: [] });
    kits.get(kitKey)!.components.push(componentIndex);
    rows++;
    sourceRows++;
  }
  importedSources.push({
    name: filename,
    sourcePath: file,
    rows: sourceRows,
    sha256: createHash("sha256").update(sourceBytes).digest("hex"),
  });
}

const models = [...platforms.entries()].sort(([a], [b]) => a.localeCompare(b, "es"));
const kits = models.reduce((total, [, groups]) => total + groups.size, 0);
const payload = {
  models: models.map(([name, groups]) => ({
    name,
    kits: [...groups.values()],
  })),
  components,
  sourceManifest: {
    updatedOn: new Date().toISOString().slice(0, 10),
    modelColumn: "Plataforma",
    kitColumn: "Nomenclatura de Kit",
    componentColumns: ["Codigo de Pieza", "Descripcion", "Qty x Kit", "Precio Final"],
    networkFolder: NETWORK_FOLDER,
    files: importedSources.map((file) => ({
      ...file,
      networkSource: NETWORK_FOLDER + "\\" + file.name,
    })),
    note: "Plataforma y Nomenclatura de Kit preservadas del Excel. Si varias versiones comparten el mismo nombre/años, sus componentes aparecen agrupados. Validar compatibilidad antes de solicitar piezas.",
  },
};
writeFileSync(
  new URL("../src/data/kits.json", import.meta.url),
  JSON.stringify(payload, null, 2) + "\n",
);
console.log(`${models.length} modelos, ${kits} kits, ${rows} líneas de componentes, desde ${files.join(" y ")}.`);
