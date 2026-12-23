import { beforeAll, describe, expect, it } from "vitest";
import { sheetCopy, sheetRows } from "@core/filing";
import { setRates } from "@core/tariff";
import { seed } from "@core/seed";
import { resetEnv, setEnv } from "@core/env";
import { msg, renderBi } from "@core/msg";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The declaration sheet's copy button copies a value to type into the customs system, never "—" nor a word about a
// value (audit r2 FF-113: a copy button on "Marks and numbers —", "Duty, Sila's estimate —", and on "Insurance: Not
// known: the importer hasn't said whether it insured the goods", "Currency: USD · no exchange rate loaded"). The rule is
// the core's (filing.ts sheetCopy, a row marked note holds none). Over every seeded file's sheet, in both languages: no
// row gives a copy value that is empty or "—", or that holds any of the sheet's words for a value not there.
const AT = "2026-12-01T09:00:00.000Z";
const NOTES = ["filing.x17", "filing.x20", "filing.notInsured", "filing.insuranceUnanswered", "filing.x2", "filing.x3"] as const;
const words = (lang: "en" | "ar") => ({ L: (x: { en: string; ar: string }) => x[lang], tx: (e: string, a: string) => (lang === "ar" ? a : e), lang });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a copy button copies a value (FF-113)", () => {
  it("no row of any seeded sheet gives a note or nothing to copy", () => {
    resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const st = seed(AT), broker = Object.values(st.orgs).find((o) => o.kind === "broker")!;
    // (rates loaded, so a currency row carries its rate line: what it copies is its code alone)
    setRates({ USD: 0.307, EUR: 0.33, CNY: 0.043 }, { date: "2026-12-01", source: "Central Bank of Kuwait" });
    const bad: string[] = [];
    let copied = 0;
    for (const lang of ["en", "ar"] as const) {
      const w = words(lang);
      const notes = [...NOTES.map((id) => renderBi(msg(id))[lang]), lang === "en" ? "no exchange rate loaded" : "لم يُحمَّل سعر",
        renderBi(msg("engine.originWaitWords.2", { c: { list: [{ docType: "PL" }] } }))[lang].split(" ")[0]];
      for (const s of st.shipments) for (const r of sheetRows(st, s, broker, w)) {
        const c = sheetCopy(r);
        if (c === undefined) continue;
        copied++;
        if (!c.trim() || c.trim() === "—" || notes.some((x) => c.includes(x))) bad.push(`${s.id} ${lang} ${r.k}: ${c}`);
        // (a currency copies its code alone, never its rate line: the owner, 23 December)
        if (/ = [\d.]+ /.test(c)) bad.push(`${s.id} ${lang} ${r.k}: a rate line, ${c}`);
      }
    }
    expect(copied).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });
});
