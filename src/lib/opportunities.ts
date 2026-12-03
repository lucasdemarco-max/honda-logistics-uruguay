import * as XLSX from "xlsx";

/** Exact source workbook supplied by Honda Logistics. Never commit the binary to GitHub. */
export const OPPORTUNITY_SOURCE_NAME = "WEB - Fichas - Oportunidades.xls";
export const OPPORTUNITY_SOURCE_PATH = "catalog-sources/WEB - Fichas - Oportunidades.xls";
export const OPPORTUNITY_SHEET = "EB___Fichas___Oportunidades";
export const OPPORTUNITY_COLUMNS = [
  "Plataforma", "Modelo y Año", "Nro de Pieza", "SKU", "Descripcion",
  "Modulo", "Precio Base", "Descuento", "Precio Final", "Stock Disponible",
] as const;

export interface OpportunityRow {
  row_number: number;
  platform: string;
  platform_key: string;
  model_year: string;
  part_number: string | null;
  sku: string;
  description: string;
  module: string;
  base_price: number | null;
  discount_pct: number | null;
  final_price: number | null;
  stock: number;
}

const normalHeader = (v: string) =>
  v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());

/** Groups platforms case-insensitively ("CIVIC" and "Civic" → "CIVIC"). The original text is kept. */
export function platformKey(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toUpperCase();
}

export function parseNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  let raw = text(value).replace(/[$\s]|UYU/gi, "");
  if (!raw) return null;
  const pct = raw.endsWith("%");
  raw = raw.replace(/%$/, "");
  // "1.234,56" → 1234.56 ; "1234.56" stays.
  if (raw.includes(",") && raw.includes(".")) raw = raw.replace(/\./g, "").replace(",", ".");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return pct ? n / 100 : n;
}

/** Excel stores 0.6 for 60 %. Values above 1 are already a percentage. */
export function discountToPercent(value: unknown): number | null {
  const n = parseNumber(value);
  if (n === null) return null;
  const pct = n <= 1 ? n * 100 : n;
  return Math.round(pct * 100) / 100;
}

/** Uses the workbook's "Precio Final" as-is; only computes it when the cell is blank. */
export function resolveFinalPrice(finalPrice: unknown, basePrice: number | null, discountPct: number | null): number | null {
  const given = parseNumber(finalPrice);
  if (given !== null) return given;
  if (basePrice === null) return null;
  return Math.round(basePrice * (1 - (discountPct ?? 0) / 100) * 100) / 100;
}

export function parseOpportunityWorkbook(buffer: ArrayBuffer): { rows: OpportunityRow[]; skipped: string[] } {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames.includes(OPPORTUNITY_SHEET) ? OPPORTUNITY_SHEET : workbook.SheetNames[0];
  const sheet = sheetName ? workbook.Sheets[sheetName] : undefined;
  if (!sheet) throw new Error("El archivo no contiene hojas.");
  const values = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { raw: true, defval: "" });
  const first = values[0];
  if (!first) throw new Error("La hoja de oportunidades está vacía.");
  const keys = Object.keys(first);
  const col = (name: string) => keys.find((k) => normalHeader(k) === normalHeader(name));
  const missing = OPPORTUNITY_COLUMNS.filter((c) => c !== "Nro de Pieza" && !col(c));
  if (missing.length) throw new Error(`Faltan columnas: ${missing.join(", ")}`);
  const get = (row: Record<string, unknown>, name: string) => {
    const k = col(name);
    return k ? row[k] : "";
  };

  const rows: OpportunityRow[] = [];
  const skipped: string[] = [];
  values.forEach((row, index) => {
    const line = index + 2;
    const platform = text(get(row, "Plataforma"));
    const sku = text(get(row, "SKU"));
    const module = text(get(row, "Modulo"));
    if (!platform || !sku || !module) {
      skipped.push(`Fila ${line}: falta Plataforma, SKU o Modulo.`);
      return;
    }
    const base = parseNumber(get(row, "Precio Base"));
    const discount = discountToPercent(get(row, "Descuento"));
    const stock = parseNumber(get(row, "Stock Disponible")) ?? 0;
    rows.push({
      row_number: line,
      platform,
      platform_key: platformKey(platform),
      model_year: text(get(row, "Modelo y Año")),
      part_number: text(get(row, "Nro de Pieza")) || null,
      sku,
      description: text(get(row, "Descripcion")),
      module,
      base_price: base,
      discount_pct: discount,
      final_price: resolveFinalPrice(get(row, "Precio Final"), base, discount),
      stock: Math.max(0, Math.floor(stock)),
    });
  });
  return { rows, skipped };
}
