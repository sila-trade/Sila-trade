import { describe, expect, it } from "vitest";
import { autofillMarks } from "@core/entry-rules";
import { withReading } from "@core/form-reading";
import type { Entered } from "@core/actions";
import { prefill, type Reading } from "../src/reader/fields";

// Audit DR-11 (reopens CR4-007), its proof test moved here. What was wrong: a goods line read without its unit. The server now marks `lines.0.unit` for the sender, but
// the form starts every line as "pcs" and Autofill keeps only the marks of fields whose value it changed: the line
// shows "pcs", neither tinted as filled nor marked to check.
describe("DR-11 a line read without its unit", () => {
  it("reaches the sender's form marked, or with no unit at all", () => {
    const reading: Reading = { lines: [{ desc: { value: "Basmati rice", confidence: 0.95 }, qty: { value: 25000, confidence: 1 }, value: { value: 30000, confidence: 1 } }] };
    const p = prefill(reading, 0.9);
    expect(p.doubt).toContain("lines.0.unit"); // the server's half of the CR4-007 fix holds
    // the invoice form's start (entry-rules.ts startEntry: one blank line, its unit "pcs")
    const start: Entered = { number: "", currency: "", incoterm: "", lines: [{ desc: { en: "", ar: "" }, hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "" }] };
    const read = withReading(start, { mode: "prefill", type: "INV", entered: p.entered, doubt: p.doubt }, [])!;
    const marks = autofillMarks(start, read.entered, read.unsure);
    const unit = read.entered.lines?.[0]?.unit;

    expect(!unit || marks.doubt.includes("lines.0.unit")).toBe(true);
  });

  it("leaves what Sila isn't sure of empty, flagged for the sender to fill (the owner, 8 December)", () => {
    const reading: Reading = { number: { value: "INV-77", confidence: 0.95 }, total: { value: 21.61, confidence: 0.6 },
      lines: [{ desc: { value: "Basmati rice", confidence: 0.95 }, qty: { value: 25000, confidence: 0.5 }, unit: { value: "kg", confidence: 1 }, value: { value: 30000, confidence: 1 } }] };
    const p = prefill(reading, 0.9);
    const start: Entered = { number: "", currency: "", incoterm: "", lines: [{ desc: { en: "", ar: "" }, hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "" }] };
    const read = withReading(start, { mode: "prefill", type: "INV", entered: p.entered, doubt: p.doubt }, [])!;
    const marks = autofillMarks(start, read.entered, read.unsure);
    expect(read.entered.number).toBe("INV-77");
    expect(read.entered.total).toBeUndefined();
    expect(read.entered.lines?.[0].qty).toBe(0);
    expect(read.entered.lines?.[0].desc.en).toBe("Basmati rice");
    expect(marks.doubt).toEqual(expect.arrayContaining(["total", "lines.0.qty"]));
    expect(marks.filled).not.toContain("total");
  });

  it("an origin the document doesn't state stays blank on the invoice, never the version before's carried onto it (run S4)", () => {
    // (a corrected invoice without its origin column, the form starting from the first one's: signed as stating China, and
    // the certificate of origin Customs Instruction 43/2024 then asks was never asked)
    const reading: Reading = { lines: [{ desc: { value: "Porcelain tiles", confidence: 0.95 }, qty: { value: 1440, confidence: 1 }, unit: { value: "m2", confidence: 1 }, value: { value: 2592, confidence: 1 } }] };
    const p = prefill(reading, 0.9);
    const start: Entered = { number: "", currency: "", incoterm: "", lines: [{ desc: { en: "Porcelain tiles", ar: "" }, hs: "690721000000", qty: 1440, unit: "m2", unitPrice: 1.8, value: 2592, netKg: 0, grossKg: 0, packages: 0, origin: "CN" }] };
    expect(withReading(start, { mode: "prefill", type: "INV", entered: p.entered, doubt: p.doubt }, [])!.entered.lines?.[0].origin).toBe("");
    // (a packing list states no origin of its own: the line keeps what it had)
    expect(withReading(start, { mode: "prefill", type: "PL", entered: p.entered, doubt: p.doubt }, [])!.entered.lines?.[0].origin).toBe("CN");
  });
});

// SIM-S2-006 (shipment simulation, 22 December, nour-17's Arabic invoice): the reader put each line's unit price into its
// unit, sure of it ("14.00" and "11.00" where the paper prints "كغ"), and left the price empty: a number is never a unit
// of quantity, so it is no unit read, left for the sender with the field marked.
describe("SIM-S2-006 a number read as a line's unit", () => {
  it("is no unit: the line's unit is left empty and marked for the sender", () => {
    const reading: Reading = { lines: [
      { desc: { value: "تمر سكري مكنوز، كرتون 5 كغ", confidence: 0.95 }, qty: { value: 9000, confidence: 1 }, unit: { value: "14.00", confidence: 0.97 }, value: { value: 126000, confidence: 1 } },
      { desc: { value: "Frozen chicken thighs", confidence: 0.95 }, qty: { value: 10000, confidence: 1 }, unit: { value: "kg", confidence: 0.97 }, value: { value: 21500, confidence: 1 } },
    ] };
    const p = prefill(reading, 0.9);
    expect(p.entered.lines?.[0].unit).toBe("");
    expect(p.doubt).toContain("lines.0.unit");
    expect(p.entered.lines?.[1].unit).toBe("kg");
    expect(p.doubt).not.toContain("lines.1.unit");
  });
});
