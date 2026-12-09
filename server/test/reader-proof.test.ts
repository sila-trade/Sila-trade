import { describe, expect, it } from "vitest";
import { compare, type Reading } from "../src/reader/fields";
import { confusables, proven } from "../src/reader/rules";

// Mihak's reader method (its research of 8 December, the same no-AI rule; audit DOC-012): a figure the document's own
// arithmetic proves is sure, one it doesn't is for the sender to check, whatever the recogniser's score; letters a
// recogniser confuses are put right only where the page leaves one reading; and a field the reader was sure of that its
// sender corrected is counted as a missed error.

const rv = <T>(value: T, confidence: number) => ({ value, confidence });

describe("the reader's figures proven by the document", () => {
  it("a line whose quantity times price is its amount holds; one that doesn't is marked, whatever its score", () => {
    const r: Reading = { total: rv(1250, 0.7), lines: [
      { qty: rv(100, 0.6), unitPrice: rv(5, 0.7), value: rv(500, 0.8) },
      { qty: rv(50, 0.99), unitPrice: rv(15, 0.99), value: rv(780, 0.99) },
    ] };
    proven(r);
    expect([r.lines![0].qty!.confidence, r.lines![0].unitPrice!.confidence, r.lines![0].value!.confidence]).toEqual([0.95, 0.95, 0.95]);
    expect([r.lines![1].qty!.confidence, r.lines![1].value!.confidence]).toEqual([0.6, 0.6]);
    // (500 and 780 add to 1,280, not the 1,250 printed: the total is for the sender to check)
    expect(r.total!.confidence).toBe(0.6);
  });

  it("a total its lines add up to holds", () => {
    const r: Reading = { total: rv(1250, 0.5), lines: [{ qty: rv(100, 0.9), unitPrice: rv(5, 0.9), value: rv(500, 0.9) }, { qty: rv(50, 0.9), unitPrice: rv(15, 0.9), value: rv(750, 0.9) }] };
    proven(r);
    expect(r.total!.confidence).toBe(0.95);
  });
});

describe("letters a recogniser confuses", () => {
  it("a small l in a code in capitals is a capital I, and a lumen is lm", () => {
    const r: Reading = { verifyRef: rv("ElA-40915-RX", 0.85), number: rv("Invoice no 12", 0.9), lines: [{ desc: rv("LED bulb 9 W, E27 base, 806 Im, 6500 K", 0.95) }] };
    confusables(r);
    expect(r.verifyRef!.value).toBe("EIA-40915-RX");
    expect(r.verifyRef!.confidence).toBe(0.85);
    // (a word in small letters is left as read)
    expect(r.number!.value).toBe("Invoice no 12");
    expect(r.lines![0].desc!.value).toBe("LED bulb 9 W, E27 base, 806 lm, 6500 K");
  });
});

describe("a correction to a field the reader was sure of", () => {
  it("is counted as slipped, apart from one it marked for the sender", () => {
    const r: Reading = { number: rv("NB-PL-0091", 0.95), packages: rv(41, 0.95), grossKg: rv(990, 0.5) };
    const o = compare("BL", r, { number: "NB-PL-0091", packages: 42, grossKg: 1000 }, 0.9);
    expect(o.fields).toMatchObject({ number: "agreed", packages: "slipped", grossKg: "corrected" });
    expect([o.agreed, o.total]).toEqual([1, 3]);
  });
});
