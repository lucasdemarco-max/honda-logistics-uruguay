/**
 * Actualizacion PRIVADA de casos Honda desde la red.
 *
 * Desde una computadora Honda conectada a HON3:
 *   npm run sync:cases                   (validar, no modifica la base)
 *   npm run sync:cases -- --apply        (importar con token administrativo)
 *
 * Variables de entorno para --apply:
 * HONDA_SUPABASE_URL, HONDA_SUPABASE_ANON_KEY, HONDA_SUPABASE_ACCESS_TOKEN.
 * Nunca guardar credenciales en el repositorio ni copiar este Excel a public/.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { parseCaseWorkbook } from "../src/lib/customer-cases";

const DEFAULT_DIR = String.raw`\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB`;
const filePattern = /^WEB - Casos de Clientes\.xlsx?$/i;
const args = process.argv.slice(2);
const sourceAt = args.indexOf("--source");
const fileAt = args.indexOf("--file");
const apply = args.includes("--apply");
const fail = (message: string): never => {
  console.error("ERROR: " + message);
  process.exit(1);
};
if (args.includes("--help")) {
  console.log("npm run sync:cases [-- --source <carpeta>] [-- --file <archivo.xlsx>] [-- --apply]");
  process.exit(0);
}
if (sourceAt >= 0 && !args[sourceAt + 1]) fail("Falta carpeta luego de --source.");
if (fileAt >= 0 && !args[fileAt + 1]) fail("Falta archivo luego de --file.");
const source = sourceAt < 0 ? process.env.HONDA_WEB_EXCEL_DIR || DEFAULT_DIR : args[sourceAt + 1]!;
let path = "";
if (fileAt >= 0) {
  path = args[fileAt + 1]!;
  if (!filePattern.test(basename(path))) fail("El origen debe llamarse WEB - Casos de Clientes.xls o .xlsx.");
} else {
  let filenames: string[];
  try {
    filenames = readdirSync(source).filter((name) => filePattern.test(name) && !name.startsWith("~$"));
  } catch {
    fail("No se puede acceder a la carpeta privada HON3. Ejecutalo desde una PC autorizada y conectada a la red Honda.");
  }
  if (!filenames!.length) fail("No existe WEB - Casos de Clientes.xls(x) en la carpeta indicada.");
  filenames!.sort((a, b) => statSync(join(source, b)).mtimeMs - statSync(join(source, a)).mtimeMs);
  path = join(source, filenames![0]!);
  if (filenames!.length > 1) console.warn("Se encontraron XLS y XLSX; se eligio el archivo mas reciente.");
}
let bytes: Buffer;
try {
  bytes = readFileSync(path);
} catch {
  fail("No se puede leer el archivo original. Revisá permisos de acceso.");
}
const xls = bytes!.length >= 8 && bytes!.subarray(0, 8)
  .equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
const xlsx = bytes!.length >= 4 && bytes!.subarray(0, 4)
  .equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
if (!xls && !xlsx) fail("El archivo de origen no tiene una firma Excel valida.");

let cases: ReturnType<typeof parseCaseWorkbook>;
try {
  const array = bytes!.buffer.slice(bytes!.byteOffset, bytes!.byteOffset + bytes!.byteLength) as ArrayBuffer;
  cases = parseCaseWorkbook(array, basename(path));
} catch (error) {
  fail("El Excel no pasó la validación: " + (error instanceof Error ? error.message : "formato inesperado"));
}
const lines = cases!.reduce((sum, item) => sum + item.lines.length, 0);
console.log("Archivo de origen: " + path);
console.log("SHA-256: " + createHash("sha256").update(bytes!).digest("hex"));
console.log("Casos: " + cases!.length + " | Líneas: " + lines);
console.log("La busqueda conserva exactamente 5 digitos, incluidos ceros iniciales.");
if (!apply) {
  console.log("VALIDACION TERMINADA. No se modifico Supabase ni se genero ningun archivo publico.");
  console.log("Para aplicar, ejecutar npm run sync:cases -- --apply usando una sesion administrativa.");
  process.exit(0);
}
const url = process.env.HONDA_SUPABASE_URL;
const key = process.env.HONDA_SUPABASE_ANON_KEY;
const token = process.env.HONDA_SUPABASE_ACCESS_TOKEN;
if (!url || !key || !token) fail("Faltan HONDA_SUPABASE_URL, HONDA_SUPABASE_ANON_KEY o HONDA_SUPABASE_ACCESS_TOKEN.");
if (!url.startsWith("https://")) fail("Supabase requiere una URL HTTPS.");
const client = createClient(url, key, {
  global: { headers: { Authorization: "Bearer " + token } },
  auth: { persistSession: false, autoRefreshToken: false },
});
const auth = await client.auth.getUser(token);
if (auth.error || !auth.data.user) fail("La sesión administrativa no es válida o está vencida.");
let imported = 0;
for (let offset = 0; offset < cases!.length; offset += 50) {
  const batch = cases!.slice(offset, offset + 50);
  const { data, error } = await client.rpc("import_customer_case_snapshots", {
    _rows: batch,
  });
  if (error) fail("Actualización parcial (" + imported + " casos). Se puede reintentar sin duplicar: " + error.message);
  imported += data ?? batch.length;
  console.log("Casos importados: " + imported + " / " + cases!.length);
}
console.log("IMPORTACION EXITOSA: " + imported + " casos, " + lines + " lineas.");
console.log("Los casos existentes que no figuran en el Excel no se eliminan.");
