import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { maturityFrom } from "@core/bank";
import { comingToBankWords } from "@core/bank-words";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FL-08, its proof test moved here. What was wrong: the importer's notice of a credit honoured with a maturity runs two sentences together ("on 7 Mar 2027.It sends
// you ..."), in English and in Arabic (actions.ts bankAct, workflow/events.ts "credit.examined").

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("FL-08: sentences in the honoured-credit notice are spaced", () => {
  it("no sentence starts straight after the full stop of the one before", () => {
    Object.assign(st.docs[itemOf("LC").doc!], { availableBy: "acceptance", usanceDays: 60, usanceFrom: "sight" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    const seen = new Set(st.notices);
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1", "", [], { maturity: maturityFrom(st, file(), new Date().toISOString())! });
    const n = st.notices.find((x) => !seen.has(x) && x.org === file().importer && /maturity/.test(x.body.en))!;
    expect(n.body.en).not.toMatch(/\.[A-Z]/);
    expect(n.body.ar).not.toMatch(/\.[؀-ۿ]/);
  });
});

describe("t4-07: the issuing bank's examination clock runs from the presentation the credit's rules make", () => {
  it("under UCP 600 from the originals' receipt, never the last scan; under eUCP from the last record", () => {
    const sub = () => comingToBankWords(st, file()).sub;
    Object.assign(st.docs[itemOf("LC").doc!], { rules: "UCP LATEST VERSION" });
    expect(sub().en).toMatch(/the originals are the presentation, and your five banking days to examine them run from their receipt/);
    expect(sub().en).not.toMatch(/With the last, they are presented to you/);
    expect(sub().ar).toMatch(/من استلامكم الأصول/);
    Object.assign(st.docs[itemOf("LC").doc!], { rules: "EUCP LATEST VERSION" });
    expect(sub().en).toMatch(/With the last, they are presented to you, and your examination runs from then/);
  });
});
