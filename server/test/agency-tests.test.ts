import { describe, expect, it } from "vitest";
import { TEST_SETS, testSetFor, testsOnFile } from "@core/tests";
import type { Line } from "@core/types";

// The tests the regulations call for on a kind of goods, at the agency that releases them: matched by the goods'
// tariff code, the most specific set first, the agency's general rules when no set names the goods, and every set
// with the standard behind each test and a source to read it in.

const line = (hs: string): Line => ({ hs, desc: { en: hs, ar: hs }, qty: 1, unit: "pcs", unitPrice: 1, netKg: 1, grossKg: 1, packages: 1 } as Line);

describe("tests per goods", () => {
  it("matches by the tariff code, the longest prefix first", () => {
    expect(testSetFor("pafn", "0910.30.10.0000")?.id).toBe("spices");
    expect(testSetFor("pafn", "080410290000")?.id).toBe("dates");
    expect(testSetFor("pai", "853952000001")?.id).toBe("lamps");
    expect(testSetFor("pai", "940542000000")?.id).toBe("luminaires");
    expect(testSetFor("pai", "401110100000")?.id).toBe("tyres");
    expect(testSetFor("pai", "690721000000")?.id).toBe("tiles");
  });

  it("falls back to the food rules at PAFN, and names nothing at PAI for goods no set covers", () => {
    expect(testSetFor("pafn", "190531000000")?.id).toBe("food");
    expect(testSetFor("pai", "190531000000")).toBeUndefined();
    expect(testSetFor("customs", "091030100000")).toBeUndefined();
  });

  it("groups a file's lines by the set they call for", () => {
    const sets = testsOnFile("pafn", [line("091030100000"), line("090421000000"), line("200989110000")]);
    expect(sets.map((x) => [x.set.id, x.lines.length])).toEqual([["spices", 2], ["syrups", 1]]);
  });

  it("gives every test its basis, in both languages, with a source to read", () => {
    for (const t of TEST_SETS) {
      expect(t.sources.length, t.id).toBeGreaterThan(0);
      for (const x of t.sources) expect(x.url, t.id).toMatch(/^https:\/\//);
      for (const x of t.tests) { expect(x.basis, t.id).not.toBe(""); expect(x.what.en && x.what.ar, t.id).toBeTruthy(); }
      if (t.note) expect(t.note.en && t.note.ar, t.id).toBeTruthy();
    }
    // one general set per agency at most, so the fallback is never ambiguous
    expect(TEST_SETS.filter((t) => t.hs.length === 0).map((t) => t.agency)).toEqual(["pafn"]);
  });
});
