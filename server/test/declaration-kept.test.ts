import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { sheetDuty, sheetRows } from "@core/filing";
import { lineOf, setRates, setTariff, type TariffData } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit DT-03, its proof test moved here) a filed declaration's sheet is worked out again each time it is read, from the tariff and the parties' records
// as they stand now; only the exchange rates are kept on it (DAT-06). A tariff version imported after the filing (a new
// rate on the goods' line) changes the duty the filed sheet, its filing package and its WCO data state; so does the
// importer's customs code changed on its account. The owner (DOC-001, 6 December 2026): "after filing, nothing on the
// file changes". Seed SF-26-0377 (filed; fridges 841810000000, 841830000000 at 5%). Fails on 7f1b7a95.

let base: TariffData;
beforeAll(() => { installServerEnv(); base = loadTariffFile(tariffPath()); });
afterAll(() => { setTariff(base); });
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };

describe("DT-03 a filed declaration holds to what it was filed with", () => {
  it("keeps its duty and its parties' numbers when the tariff or an account changes after the filing", () => {
    resetEnv(); setEnv({ fabricate: true, sandbox: true, now: () => Date.parse("2026-10-01T09:00:00Z") });
    const st = seed("2026-10-01T09:00:00Z");
    setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
    const s = st.shipments.find((x) => x.id === "SF-26-0377")!;
    expect(s.declaration.state).toBe("filed");
    const filedDuty = sheetDuty(st, s).kwd;
    const code = (r: ReturnType<typeof sheetRows>) => r.find((x) => x.box?.includes("43"))!.v;
    const filedCode = code(sheetRows(st, s, st.orgs[s.broker!], en));
    expect(filedDuty).toBe(1125.155);
    // a later tariff version: the fridges' line at 15%
    setTariff({ ...base, lines: base.lines.map((l) => (l[0] === "841810000000" || l[0] === "841830000000" ? [l[0], l[1], l[2], 15, ...l.slice(4)] : l)) as TariffData["lines"] });
    expect(lineOf("841810000000")!.rate).toBe(15);
    // and the importer's customs code changed on its account
    st.orgs[s.importer].ids.customsCode = "NEW-CODE-99";
    expect(sheetDuty(st, s).kwd, "the filed duty").toBe(filedDuty);
    expect(code(sheetRows(st, s, st.orgs[s.broker!], en)), "the filed box 43").toBe(filedCode);
  });
});
