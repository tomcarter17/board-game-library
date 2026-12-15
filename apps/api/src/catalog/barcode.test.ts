import { describe, expect, it } from "vitest";

import { normalizeBarcode } from "./barcode";

describe("normalizeBarcode", () => {
  it("accepts EAN-13, UPC-A and EAN-8 barcodes", () => {
    // Catan (German edition), Catan (UPC-A) and an EAN-8 example
    expect(normalizeBarcode("4002051693602")).toBe("4002051693602");
    expect(normalizeBarcode("029877030712")).toBe("029877030712");
    expect(normalizeBarcode("96385074")).toBe("96385074");
  });

  it("turns a UPC-A barcode reported as EAN-13 back into UPC-A", () => {
    expect(normalizeBarcode("0029877030712")).toBe("029877030712");
  });

  it("ignores spaces and hyphens", () => {
    expect(normalizeBarcode(" 0 29877 03071 2 ")).toBe("029877030712");
    expect(normalizeBarcode("400-2051-69360-2")).toBe("4002051693602");
  });

  it("rejects wrong check digits, lengths and characters", () => {
    for (const barcode of ["029877030713", "12345", "0298770307120", "02987703071X", ""]) {
      expect(normalizeBarcode(barcode), barcode).toBeUndefined();
    }
  });
});
