import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { decisionsOf, type ResearchRecord } from "@core/regulation/research";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { ACT_RULES } from "@core/workflow/act-rules";
import { unrecorded, outOfOrder } from "@core/procedure";
import { valuationOf, valuationText } from "@core/valuation";
import { withReading } from "@core/form-reading";
import { nameKey, namesCompany, nameKeyWords } from "@core/legal-forms";
import { setRates } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Rules that answer for every party on every file, as the demo has them (round 2: the coverage floor found rules no
// test asked once the walks run in the coverage lane changed; each is asked here for what it decides).
const AT = "2026-12-23T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT), agenciesAct: true }); st = seed(AT); setEnv({ fabricate: false });
  setRates({ USD: 0.307 }, { date: "2026-12-23", source: "Central Bank of Kuwait" }); });

describe("every act's rule answers for every party on every file", () => {
  it("yes or no, never an error, for each person of each company", () => {
    const thrown: string[] = [];
    const actors = Object.values(st.people).filter((p) => !p.left).map((p) => ({ org: p.org, person: p.id }));
    for (const s of st.shipments) for (const [act, rule] of Object.entries(ACT_RULES)) for (const a of actors) {
      try { const r = rule(st, s, a, Date.parse(AT)); if (typeof r !== "boolean") thrown.push(`${act} ${s.id} ${a.org}: ${typeof r}`); }
      catch (e) { thrown.push(`${act} ${s.id} ${a.org}: ${(e as Error).message}`); }
    }
    expect(thrown).toEqual([]);
  });
});

describe("the procedure's record of steps taken out of order", () => {
  it("each one it can't find a reason for is one outOfOrder found", () => {
    const all = outOfOrder(st), not = unrecorded(st);
    expect(not.every((x) => all.some((y) => y.shipment === x.shipment && y.code === x.code))).toBe(true);
  });
});

describe("a line's value against its reference, on the measure kinder to the trader", () => {
  // 10 items, 50 kg, USD 100: per kilo it stands at the reference (1.0), per item at half of it (0.5)
  const line = { hs: "851660000001", desc: { en: "Ovens", ar: "أفران" }, qty: 10, unit: "pcs", value: 100, netKg: 50, grossKg: 55, origin: "XX" } as never;
  const table = { "851660-XX": { usdKg: 2, usdUnit: 20, unit: "item", years: "2023–2024" } } as never;
  it("weighed under the reference, the higher of the two; over it, the lower", () => {
    expect(valuationOf(line, { currency: "USD" }, table, "under")!.per.en).toBe("a kilo");
    expect(valuationOf(line, { currency: "USD" }, table, "over")!.per.en).not.toBe("a kilo");
  });
  it("says it in both languages, a country Sila doesn't list by its code", () => {
    const t = valuationText(line, valuationOf(line, { currency: "USD" }, table)!);
    expect(t.en).toContain("XX"); expect(t.ar).toContain("XX");
  });
});

describe("a name read from a form names the company by its whole name (M6)", () => {
  it("the longest of the names that fit: never Al Noor for Al Noor Trading", () => {
    const parties = [{ id: "noor", name: "Al Noor" }, { id: "noort", name: "Al Noor Trading Co." }];
    expect(withReading({}, { mode: "prefill", entered: { consigneeName: "Al Noor Trading Co." } }, parties, "ningbo")?.entered).toMatchObject({ consignee: "noort" });
  });
  it("a name typed with look-alike letters (Cyrillic а, Greek ο) is the same name", () => {
    expect(nameKey("Bаyаn Fοods")).toBe(nameKey("Bayan Foods"));
    expect(namesCompany(nameKeyWords("Bayan Foods Trading"), nameKeyWords("Bаyаn Fοods"))).toBe(true);
  });
});

describe("a ban read with a lift in the same load, by region (round 2, FA-127's class)", () => {
  it("the lifted goods stay banned in the regions the lift leaves; the rest in all of them", () => {
    const T2 = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../research/kuwait/T2-moci-poultry-2026.json"), "utf8")) as ResearchRecord[];
    const scope = (regions: string[], ar: string[], hs: string[]) => ({ ...T2[0].scope, countries: ["PT"], regions, regions_ar: ar, hs, except_hs: [] });
    const ban = { ...T2[0], id: "Y-1", number: "300", date_issued: "2026-03-01", in_force_from: "2026-03-01", scope: scope(["Leiria", "Santarem"], ["ليريا", "سانتاريم"], ["0207", "040721"]) };
    const lift = { ...T2[0], id: "Y-2", topic: "food import ban lift", number: "301", date_issued: "2026-04-01", in_force_from: "2026-04-01", scope: scope(["Leiria"], ["ليريا"], ["0207"]) };
    const out = decisionsOf({ orgs: st.orgs }, [ban, lift]);
    const parts = out.decisions.map((d) => ({ hs: d.reading.hs, regions: (d.reading as { regions?: { en: string }[] }).regions?.map((x) => x.en) }));
    expect(parts).toEqual([{ hs: ["0207"], regions: ["Santarem"] }, { hs: ["040721"], regions: ["Leiria", "Santarem"] }]);
    expect(out.skipped).toEqual([{ id: "Y-2", why: "applied_in_load" }]);
  });
});

describe("a look-alike letter with no Latin twin stays as typed", () => {
  it("a Cyrillic Ж is kept, so a name in it matches only itself", () => {
    expect(nameKey("Жар Trading")).not.toBe(nameKey("ar Trading"));
    expect(nameKey("Жар Trading")).toBe(nameKey("Жар Trading Co."));
  });
});
