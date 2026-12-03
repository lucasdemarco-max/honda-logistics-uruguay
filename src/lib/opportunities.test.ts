import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { discountToPercent, parseOpportunityWorkbook, platformKey, resolveFinalPrice } from "./opportunities";

describe("Repuestos Oportunos", () => {
  it("reads a discount of 0.6 as 60 %", () => {
    expect(discountToPercent(0.6)).toBe(60);
  });
  it("keeps the workbook's Precio Final instead of recalculating it", () => {
    expect(resolveFinalPrice(399, 1000, 60)).toBe(399);
  });
  it("computes Precio Final only when the cell is blank", () => {
    expect(resolveFinalPrice("", 1000, 60)).toBe(400);
  });
  it("groups CIVIC and Civic under one platform", () => {
    expect(platformKey("Civic")).toBe(platformKey("CIVIC"));
  });
  it("parses the Oportunidades sheet keeping Nro de Pieza apart from SKU", () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ["Plataforma", "Modelo y Año", "Nro de Pieza", "SKU", "Descripcion", "Modulo", "Precio Base", "Descuento", "Precio Final", "Stock Disponible"],
      ["Civic", "Civic 2018", "71101-TBA-A00", "SKU-1", "Paragolpe", "Carroceria", 1000, 0.6, 400, 3],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "EB___Fichas___Oportunidades");
    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    const { rows } = parseOpportunityWorkbook(buf);
    expect(rows[0]).toMatchObject({ platform: "Civic", platform_key: "CIVIC", sku: "SKU-1", part_number: "71101-TBA-A00", discount_pct: 60, final_price: 400, stock: 3 });
  });
});
