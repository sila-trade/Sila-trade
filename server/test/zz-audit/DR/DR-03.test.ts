import { describe, expect, it } from "vitest";
import { callsIn } from "../../../src/reader/fields";

// DR-03: in a credit's documents-required clause (MT700 field 46A), a document whose own clause mentions the invoice
// ("for 110 pct of the invoice value", "stating the invoice number") is ticked as the invoice, and itself not at all.
describe("DR-03 the documents a credit calls for", () => {
  it("ticks the insurance document whose clause names the invoice value", () => {
    const c = callsIn("+SIGNED COMMERCIAL INVOICE IN 3 COPIES\n+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE COVERING INSTITUTE CARGO CLAUSES (A)\n+PACKING LIST");
    // today: [ 'INV', 'PL' ]
    expect(c).toEqual(expect.arrayContaining(["INV", "INSCERT", "PL"]));
  });
  it("ticks the certificate of origin and the packing list whose clauses name the invoice number", () => {
    const c = callsIn("1. SIGNED COMMERCIAL INVOICE\n2. CERTIFICATE OF ORIGIN ISSUED BY THE CHAMBER OF COMMERCE STATING THE INVOICE NUMBER\n3. PACKING LIST SHOWING INVOICE NUMBER");
    // today: [ 'INV' ]
    expect(c).toEqual(expect.arrayContaining(["INV", "COO", "PL"]));
  });
});
