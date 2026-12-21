import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dueFrom } from "@core/bank";
import { goodsAtBankWords } from "@core/bank-words";
import { resetEnv, setEnv } from "@core/env";
import { canReleaseGoods } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { FORM } from "./form";

// Goods consigned to the collecting bank under a documentary collection go to the importer only as the collection
// instruction says: against payment (D/P) or acceptance (D/A), or as the seller instructs once the documents went unpaid
// (URC 522 Art. 7, 10). The bank releases nothing before it holds the originals. Audit t4-02, t4-03, ws3-13.

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const imp = { org: "kap", person: "p-kap" }, seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
const can = () => canReleaseGoods(st, file(), bank);
const said = () => goodsAtBankWords(st, file(), "qibla", { can: can() })?.body;

beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

const collection = (da: boolean, onUnpaid: "hold" | "return") => {
  Object.assign(file(), { payment: "cad", collection: da ? "da" : "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
  COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
  COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawee", protest: false, onUnpaid, ...(da ? { tenor: { days: 30, from: "bl" as const } } : {}) });
  COMMANDS.returnItem(st, imp, FILE, itemOf("BL").key, { en: "Made out to the collecting bank's order", ar: "لأمر البنك المحصّل" });
  FORM.submitDocument(st, seller, FILE, itemOf("BL").key, { name: "BL.pdf", size: 1000 }, "link", undefined, { number: "BL-0415-2", consignee: "qibla" });
  expect(file().bankHold?.bank).toBe("qibla");
};
const present = () => {
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  return set;
};
const advise = (set: string) => {
  const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
  COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ADV-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
};

describe("the collecting bank's release of goods consigned to it", () => {
  it("waits for the originals, then for the importer's payment under D/P", () => {
    collection(false, "hold");
    expect(can()).toBe(false);
    expect(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL")).toThrow(/aren't with you yet/);
    const set = present();
    expect(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL")).toThrow(/aren't with you yet/);
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    // the originals in hand, not yet presented to the importer: the collection is open
    expect(can()).toBe(false);
    expect(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL")).toThrow(/collection isn't settled/);
    expect(said()?.en).toBe("You hold the documents and the goods under the collection: they go to Kuwait Auto Parts once it pays, or as Siam Tyre Industry instructs you.");
    advise(set);
    // presented to the importer against payment: the bank delivers as it is paid
    expect(can()).toBe(true);
    COMMANDS.releaseGoods(st, bank, FILE, "QB-REL");
    expect(file().bankHold?.released?.ref).toBe("QB-REL");
  });

  it("holds the goods for the seller once the documents went unpaid, until the seller instructs delivery", () => {
    collection(false, "hold");
    const set = present();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    advise(set);
    COMMANDS.recordBankAct(st, bank, FILE, set, "unpaid", "QB-UNP");
    expect(can()).toBe(false);
    expect(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL")).toThrow(/collection isn't settled/);
    COMMANDS.instructCollection(st, seller, FILE, set, "hold");
    expect(can()).toBe(false);
    expect(said()?.en).toMatch(/^You hold the documents and the goods for Siam Tyre Industry on its instruction of .+\. If Kuwait Auto Parts pays, record the payment, then release\.$/);
    COMMANDS.instructCollection(st, seller, FILE, set, "deliver", "", { drawee: true });
    expect(can()).toBe(true);
  });

  it("under D/A, gives the goods with the documents on the importer's acceptance of the draft", () => {
    collection(true, "hold");
    const set = present();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    advise(set);
    expect(can()).toBe(false);
    expect(said()?.en).toBe("You hold the documents and the goods under the collection: they go to Kuwait Auto Parts once it accepts the draft, or as Siam Tyre Industry instructs you.");
    COMMANDS.recordBankAct(st, bank, FILE, set, "accepted", "QB-ACC", "", [], { maturity: "2027-12-30T09:00:00.000Z" } as never);
    // (the bill endorsed and handed over with the documents against the acceptance: one release, the acceptance's reference)
    expect(file().bankHold?.released?.ref).toBe("QB-ACC");
    expect(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL")).toThrow(/once/);
  });
});
