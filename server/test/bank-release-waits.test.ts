import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { nextActs } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { canRecordBankReleaseFromNotice } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FL-03, its proof test moved here. What was wrong: under a credit, the importer records that its bank released the documents while the bank, working on Sila and
// holding the originals, has not yet examined them (policy.ts bankReleaseDue: a set with no act passes).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, imp = { org: "kap", person: "p-kap" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("FL-03: no release of documents the credit's bank hasn't examined", () => {
  it("the bank received the originals on Sila and took no decision: the importer can't record their release", () => {
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    const x = st.bankSets!.find((y) => y.id === set)!;
    // the bank's next acts are its examination: honour or refuse (UCP 600 Art. 14, 15, 16)
    expect(nextActs(file(), x, st.bankSets)).toEqual(["complying", "discrepant"]);
    expect(canRecordBankReleaseFromNotice(st, file(), imp)).toBe(false);
    expect(() => COMMANDS.recordBankRelease(st, imp, FILE, "QB-REL-1")).toThrow();
    expect(file().bankRelease).toBeUndefined();
  });
});
