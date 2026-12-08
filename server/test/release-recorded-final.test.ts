import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dueFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FL-04, its proof test moved here. What was wrong: once the importer recorded its bank's release of a collection's documents (paid, D/P), the same bank still
// records them unpaid and returns them to the seller: the file keeps both (actions.ts bankAct never reads bankRelease).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, imp = { org: "kap", person: "p-kap" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("FL-04: one record of the documents' release", () => {
  it("released as the importer recorded it from the bank's notice: the bank can't then record them unpaid and returned", () => {
    Object.assign(file(), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
    for (const r of st.reviews) if (r.shipment === FILE) r.state = "done" as never;
    COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
    COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawee", protest: false, onUnpaid: "return" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = st.bankSets!.find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "PAY-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.recordBankRelease(st, imp, FILE, "QB-REL-9");
    expect(file().bankRelease?.ref).toBe("QB-REL-9");
    expect(() => COMMANDS.recordBankAct(st, bank, FILE, set, "unpaid", "QB-UNP")).toThrow();
    expect(x.acts?.map((a) => a.kind)).not.toContain("unpaid");
  });
});
