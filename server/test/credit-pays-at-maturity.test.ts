import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { importerAsk, maturityFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FL-05, its proof test moved here. What was wrong: a credit available by deferred payment (UCP 600 Art. 2 "honour" (b), 7(a)(iii)): honoured with a maturity 90
// days on, the importer is still asked to settle at once and told the documents are released only once it has.

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("FL-05: a credit that pays at a maturity doesn't ask the applicant to settle on honour", () => {
  it("deferred payment at 90 days after sight: no 'settle now'", () => {
    Object.assign(st.docs[itemOf("LC").doc!], { availableBy: "deferred", usanceDays: 90, usanceFrom: "sight" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    const due = maturityFrom(st, file(), new Date().toISOString())!;
    const seen = new Set(st.notices);
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1", "", [], { maturity: due });
    const x = st.bankSets!.find((y) => y.id === set)!;
    expect(importerAsk(file(), x)).not.toBe("settle");
    const told = st.notices.filter((n) => !seen.has(n) && n.org === file().importer).map((n) => n.body.en).join(" ");
    expect(told).toMatch(/It pays at maturity/);
    expect(told).not.toMatch(/releases the documents to you once you have settled/);
  });
});
