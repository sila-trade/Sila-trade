import { describe, expect, it } from "vitest";
import { callsIn, callsInDoubt } from "../src/reader/fields";

// Audit DR-03, its proof test moved here. What was wrong: in a credit's documents-required clause (MT700 field 46A), a document whose own clause mentions the invoice
// ("for 110 pct of the invoice value", "stating the invoice number") is ticked as the invoice, and itself not at all.
describe("DR-03 the documents a credit calls for", () => {
  it("ticks the insurance document whose clause names the invoice value", () => {
    const c = callsIn("+SIGNED COMMERCIAL INVOICE IN 3 COPIES\n+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE COVERING INSTITUTE CARGO CLAUSES (A)\n+PACKING LIST");

    expect(c).toEqual(expect.arrayContaining(["INV", "INSCERT", "PL"]));
  });
  it("ticks the certificate of origin and the packing list whose clauses name the invoice number", () => {
    const c = callsIn("1. SIGNED COMMERCIAL INVOICE\n2. CERTIFICATE OF ORIGIN ISSUED BY THE CHAMBER OF COMMERCE STATING THE INVOICE NUMBER\n3. PACKING LIST SHOWING INVOICE NUMBER");

    expect(c).toEqual(expect.arrayContaining(["INV", "COO", "PL"]));
  });
  it("a phytosanitary certificate is no sanitary one: the clause naming both is in no doubt (run C13)", () => {
    const t = "+PHYTOSANITARY CERTIFICATE; +HEALTH CERTIFICATE; +CERTIFICATE OF ANALYSIS FOR THE VITAMIN C TABLETS";
    expect(callsIn(t)).toEqual(["PHYTO", "HEALTH", "COA"]);
    expect(callsInDoubt(t)).toBe(false);
    expect(callsIn("+SANITARY CERTIFICATE ISSUED BY THE COMPETENT AUTHORITY")).toEqual(["HEALTH"]);
  });
  it("a document named with its other name in brackets is one document, the bracket's: no doubt (run C15)", () => {
    const t = "+SIGNED COMMERCIAL INVOICE; +PACKING LIST; +INTERNATIONAL VETERINARY CERTIFICATE (HEALTH CERTIFICATE) ISSUED BY MAPA; +HALAL CERTIFICATE; +CERTIFICATE OF ORIGIN";
    expect(callsIn(t)).toEqual(["INV", "PL", "HEALTH", "HALAL", "COO"]);
    expect(callsInDoubt(t)).toBe(false);
    // (a bracket naming no document is no other name: "Institute Cargo Clauses (A)")
    expect(callsIn("+INSURANCE CERTIFICATE COVERING INSTITUTE CARGO CLAUSES (A)")).toEqual(["INSCERT"]);
  });

  it("a certificate of weight is the weight certificate, and a charter party bill a bill of lading (run C18)", () => {
    expect(callsIn("+SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS +FULL SET 3/3 CLEAN ON BOARD CHARTER PARTY BILLS OF LADING MADE OUT TO THE ORDER OF QIBLA BANK K.S.C.P., KUWAIT; +CERTIFICATE OF WEIGHT ISSUED BY SGS AT THE PORT OF LOADING (DRAFT SURVEY); +PHYTOSANITARY CERTIFICATE ISSUED BY THE COMPETENT AUTHORITY OF ROMANIA"))
      .toEqual(["INV", "BL", "WEIGHT", "PHYTO"]);
  });
});
