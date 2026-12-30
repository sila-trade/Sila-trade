import { describe, expect, it } from "vitest";
import { AGREEMENTS } from "@core/agreements";
import { INSTRUMENT } from "@core/law";
import { ISO_COUNTRIES } from "@core/countries";
import { dutyLine, lineOf } from "@core/tariff";

// The trade agreements table (agreements.ts) is the one source the origin groups, the certificate of origin and the
// duty read (audit 228 KRC-01): every row holds whole, or a preference is said on nothing.
describe("every trade agreement Sila applies", () => {
  it("rests on an instrument of the corpus, names known countries, its day in force, its proof and its source read on a day", () => {
    for (const a of AGREEMENTS) {
      expect(a.cite.length, a.id).toBeGreaterThan(0);
      for (const c of a.cite) expect(INSTRUMENT[c.law], `${a.id}: ${c.law}`).toBeDefined();
      expect(a.parties.length, a.id).toBeGreaterThan(0);
      for (const cc of a.parties) expect(ISO_COUNTRIES[cc], `${a.id}: ${cc}`).toBeDefined();
      expect(a.from, a.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.source.read, a.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.source.url, a.id).toMatch(/^https?:\/\//);
      expect(a.proof.en && a.proof.ar && a.name.en && a.name.ar, a.id).toBeTruthy();
    }
  });
  it("puts each country under one agreement at most", () => {
    const all = AGREEMENTS.flatMap((a) => a.parties);
    expect(all.filter((cc, i) => all.indexOf(cc) !== i)).toEqual([]);
  });
  it("sets every party's goods' duty by its schedule: none where it frees every line, else the general rate with the agreement named", () => {
    const hs = "940542000000", rate = lineOf(hs)!.rate ?? 5;
    for (const a of AGREEMENTS) for (const cc of a.parties) {
      const x = dutyLine({ desc: { en: "LED lamps", ar: "مصابيح" }, hs, qty: 1, unit: "pcs", unitPrice: 100, value: 100, origin: cc } as never, { currency: "KWD" });
      expect(x.rate, `${a.id}: ${cc}`).toBe(a.schedule === "free" ? 0 : rate);
      expect(x.agreement?.id, `${a.id}: ${cc}`).toBe(a.schedule === "free" ? undefined : a.id);
    }
  });
});
