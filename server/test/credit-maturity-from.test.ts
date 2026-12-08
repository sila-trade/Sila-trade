import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { maturityDiffers, maturityFrom } from "@core/bank";
import { docOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FL-07, its proof test moved here. What was wrong: a credit's maturity is counted from the wrong day (bank.ts maturityFrom): "days after B/L date" from the bill's
// issue date, not its on-board date (ISBP 821 B2(c)); "days after sight" from the day the bank honours, not the day of
// presentation (ISBP 821 B5(a)). The bank's correct date is then flagged as differing from the tenor.

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415", DAY = 86_400_000;
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State, now = Date.parse(AT);
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, now: () => now }); st = seed(AT); });

describe("FL-07: a credit's maturity counts from the day its tenor names", () => {
  it("90 days after B/L date counts from the on-board date", () => {
    Object.assign(st.docs[itemOf("LC").doc!], { availableBy: "acceptance", usanceDays: 90, usanceFrom: "bl" });
    Object.assign(docOf(st, file(), "BL")!, { date: "2026-10-05T00:00:00.000Z", onBoard: "2026-10-01T00:00:00.000Z" });
    expect(maturityFrom(st, file(), "2026-10-20T09:00:00.000Z")?.slice(0, 10)).toBe("2026-12-30");
    expect(maturityDiffers(st, file(), "2026-12-30T09:00:00.000Z", "2026-10-20T09:00:00.000Z")).toBeUndefined();
  });

  it("90 days after sight counts from the presentation, not from the day the bank honours", () => {
    Object.assign(st.docs[itemOf("LC").doc!], { availableBy: "deferred", usanceDays: 90, usanceFrom: "sight" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    const presented = now;
    now += DAY; COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    now += 3 * DAY;
    const due = new Date(presented + 90 * DAY).toISOString();
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1", "", [], { maturity: due });
    const act = st.bankSets!.find((x) => x.id === set)!.acts!.at(-1)!;
    expect(act.tenorDue).toBeUndefined();
  });
});
