import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { makers, sheetDuty, sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import { ratesAsOf, setRates } from "@core/tariff";
import type { State } from "@core/types";
import { customsValue } from "@core/value";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The declaration's figures at the rate of its own day (audit DAT-06): the exchange-rate table in use when the licensed
// broker approves it is kept on it, then the table of the day it is filed in the customs system; its value, duty and
// sheet stay at that table whatever newer one comes in. Before approval the sheet says the rate is today's, kept once
// approved. The measures in force are those of the declaration's day in Kuwait.

const AT = "2026-10-01T09:00:00.000Z";
const OPEN = "SF-26-0398"; // prepared, waiting for the licensed broker's approval
const broker = { org: "mirqab", person: "p-khalid" };
const words = { L: (x: { en: string }) => x.en, tx: (en: string) => en, lang: "en" as const };
let st: State;
const file = () => st.shipments.find((s) => s.id === OPEN)!;
const rateLine = () => sheetRows(st, file(), st.orgs.mirqab, words).map((r) => String(r.v ?? "")).find((v) => v.includes("1 USD ="));
const CBK = "Central Bank of Kuwait";

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); st = seed(AT);
  setEnv({ fabricate: false, now: () => Date.parse(AT) });
  setRates({ USD: 0.307 }, { date: "2026-10-01", source: CBK });
});

describe("the declaration's exchange rate", () => {
  it("before approval, the latest rate published, said to be kept once approved (run C10: called today's on a table months old)", () => {
    expect(rateLine()).toContain("1 USD = 0.307 KWD");
    expect(rateLine()).toContain("the latest rate published, kept once the declaration is approved");
    expect(rateLine()).not.toContain("today's rate");
  });

  it("kept at approval: a newer table doesn't move the filed figures", () => {
    const before = { value: customsValue(st, file()).kwd, duty: sheetDuty(st, file()).kwd };
    expect(before.value).toBeGreaterThan(0);
    COMMANDS.approveDeclaration(st, broker, OPEN);
    expect(file().declaration.rates).toMatchObject({ kwd: { USD: 0.307 }, date: "2026-10-01", source: CBK });
    expect(file().declaration.rates!.kwd.KWD).toBeUndefined();
    // the bank's next table
    setRates({ USD: 0.31 }, { date: "2026-10-08", source: CBK });
    expect(customsValue(st, file()).kwd).toBe(before.value);
    expect(sheetDuty(st, file()).kwd).toBe(before.duty);
    expect(rateLine()).toContain("1 USD = 0.307 KWD");
    expect(rateLine()).toContain("1 Oct 2026");
    expect(rateLine()).not.toContain("the latest rate published");
    // the table in use is put back after
    expect(ratesAsOf()).toEqual({ date: "2026-10-08", source: CBK });
  });

  it("at filing, the table of the day it is registered replaces the approval's", () => {
    COMMANDS.approveDeclaration(st, broker, OPEN);
    setRates({ USD: 0.31 }, { date: "2026-10-08", source: CBK });
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(file().declaration.rates).toMatchObject({ kwd: { USD: 0.31 }, date: "2026-10-08" });
    setRates({ USD: 0.32 }, { date: "2026-10-15", source: CBK });
    expect(rateLine()).toContain("1 USD = 0.31 KWD");
  });

  it("no bank table: no exchange rate kept, and the sheet converts at whatever table later comes in", () => {
    resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    setRates({}, undefined);
    COMMANDS.approveDeclaration(st, broker, OPEN);
    // (the tariff lines are kept all the same, audit DT-03: only the exchange rate waits for a table)
    const kept = file().declaration.rates;
    expect(kept?.kwd ?? {}).toEqual({});
    setRates({ USD: 0.31 }, { date: "2026-10-08", source: CBK });
    expect(rateLine()).toContain("1 USD = 0.31 KWD");
  });
});

describe("the measures in force on the declaration's day, in Kuwait", () => {
  it("approved at 22:30 UTC on 31 December: the day in Kuwait is 1 January, whatever today is", () => {
    // before approval, today in Kuwait: 23:00 UTC on 30 September is already 1 October there
    setEnv({ fabricate: false, now: () => Date.parse("2026-09-30T23:00:00.000Z") });
    expect(makers(st, file())({}).day).toBe("2026-10-01");
    COMMANDS.approveDeclaration(st, broker, OPEN);
    file().declaration.approvedAt = "2026-12-31T22:30:00.000Z";
    setEnv({ fabricate: false, now: () => Date.parse("2027-03-01T09:00:00.000Z") });
    expect(makers(st, file())({}).day).toBe("2027-01-01");
  });
});
