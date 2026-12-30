import { beforeAll, describe, expect, it } from "vitest";
import { AGREEMENTS } from "@core/agreements";
import { INSTRUMENT } from "@core/law";
import { ISO_COUNTRIES } from "@core/countries";
import { dutyLine, lineOf } from "@core/tariff";
import { resetEnv, setEnv } from "@core/env";
import { dutySaid, sheetDuty } from "@core/filing";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The trade agreements table (agreements.ts) is the one source the origin groups, the certificate of origin and the
// duty read (audit 228 KRC-01): every row holds whole, or a preference is said on nothing.
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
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
  it("says, on a rated file of a party's goods whose schedule Sila doesn't hold, the duty at the general rate and what it comes to under the agreement with its proof", () => {
    const AT = "2026-10-01T09:00:00.000Z", words = { L: (b: { en: string }) => b.en, tx: (en: string) => en, lang: "en" as const };
    let read = 0;
    for (const a of AGREEMENTS.filter((x) => x.schedule === "not-loaded")) for (const cc of a.parties) {
      resetEnv(); setEnv({ now: () => Date.parse(AT) });
      const st = seed(AT), s = st.shipments.find((x) => x.id === "SF-26-0415")!;
      // (the goods as the sheet reads them: the shipped invoice's lines, each with its origin; engine.ts goodsLines)
      s.lines = s.lines.map((l) => ({ ...l, origin: cc }));
      for (const d of Object.values(st.docs)) if (d.shipment === s.id && d.lines) d.lines = d.lines.map((l) => ({ ...l, origin: cc }));
      const est = sheetDuty(st, s);
      if (!est.rated || est.each.every((x) => x.rate === 0)) continue;
      const said = dutySaid(st, s, words as never) ?? "";
      expect(said, `${a.id}: ${cc}`).toContain(a.name.en);
      expect(said, `${a.id}: ${cc}`).toContain(a.proof.en);
      read++;
    }
    expect(read).toBe(AGREEMENTS.filter((x) => x.schedule === "not-loaded").reduce((n, x) => n + x.parties.length, 0));
  });
});
