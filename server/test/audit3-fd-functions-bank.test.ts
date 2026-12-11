import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dueFrom } from "@core/bank";
import { canMakeBankSet } from "@core/policy";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { cooIn, cooOff } from "./coo-last";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// FD, third audit: functions no suite ran as their party (FUN-016; docs/audit/3/functions-91.csv), on the seed's file
// SF-26-0415 (Kuwait Auto Parts buying tyres from Siam Tyre, its bank Qibla Bank). Belongs in: the core lane,
// server/test/bank-flow.test.ts (collections) and server/test/bank-present.test.ts (credits).
//   F1-IMP-047 importer records its bank's release when the bank is not on Sila
//   F1-IMP-074 importer answers its broker's ask for a corrected document under a credit
//   F1-SUP-017 supplier gives the collection instruction and instructs the bank when the buyer doesn't pay
//   F1-SUP-019 supplier messages the buyer and its broker about the file
//   F1-BRK-019 broker asks the importer for a corrected copy of a document presented to the bank
//   F1-BRK-020 broker makes a document set for a bank (refused: the owner's decision, OWNER-DECISIONS.md:526)
//   F1-BNK-005 bank sends the advice of documents arrived
//   F1-BNK-009 bank records the originals received under its reference
//   F1-BNK-010 bank releases goods consigned to it
//   F1-BNK-015 bank asks the importer questions

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, imp = { org: "kap", person: "p-kap" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
const actorOf = (org: string) => ({ org, person: Object.values(st.people).find((x) => x.org === org && !x.left)!.id });
const words = (org: string) => [...st.notices.filter((n) => n.org === org).map((n) => n.title.en), ...st.mails.filter((m) => m.to === org).map((m) => m.subject.en)];

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) + 86_400_000 }); });

/** a collection against payment, the set presented and received by the collecting bank */
const collection = (onUnpaid: "protest" | "hold" = "protest") => {
  Object.assign(file(), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" }, bankHold: { bank: "qibla" } });
  COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
  COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawer", protest: true, onUnpaid });
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  return set;
};

describe("the collecting bank and the seller (URC 522)", () => {
  it("F1-SUP-017: the seller's collection instruction is on the file; F1-BNK-009: the bank records the originals under its reference", () => {
    const set = collection();
    expect(file().collectionTerms ?? (file() as { collectionInstruction?: unknown }).collectionInstruction).toBeTruthy();
    expect(() => COMMANDS.receiveOriginals(st, imp, FILE, set, "X")).toThrow();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-FD");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!;
    expect(JSON.stringify(x)).toContain("QB-IN-FD");
  });

  it("F1-BNK-005: the bank sends its advice of the documents arrived (its own document, to the importer)", () => {
    const set = collection();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    const before = Object.keys(st.docs).length;
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ADV-FD-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    expect(Object.keys(st.docs).length).toBe(before + 1);
    const adv = Object.values(st.docs).find((dd) => dd.number === "ADV-FD-1")!;
    expect(adv.shipment).toBe(FILE);
    expect(adv.issuer ?? adv.submittedBy).toBe("qibla");
  });

  it("F1-SUP-017 and F1-BNK-010: unpaid and returned, the seller instructs the bank on the goods consigned to it and the bank releases them where named", () => {
    const set = collection();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "PAY-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.recordBankAct(st, bank, FILE, set, "unpaid", "QB-UNP");
    COMMANDS.recordBankAct(st, bank, FILE, set, "returned", "QB-PRT");
    expect(() => COMMANDS.instructBankOnGoods(st, imp, FILE, "keep")).toThrow();
    COMMANDS.instructBankOnGoods(st, seller, FILE, "release", "Al Rawdah Foods, Kuwait");
    expect(() => COMMANDS.releaseGoods(st, seller, FILE, "X", "Al Rawdah Foods, Kuwait")).toThrow();
    COMMANDS.releaseGoods(st, bank, FILE, "QB-REL-FD", "Al Rawdah Foods, Kuwait");
    expect(file().bankHold?.released).toMatchObject({ ref: "QB-REL-FD", to: "Al Rawdah Foods, Kuwait" });
  });

  it("F1-SUP-017: on a draft unpaid, the seller instructs the collecting bank to return the documents", () => {
    const set = collection("hold");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "PAY-2", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.recordBankAct(st, bank, FILE, set, "unpaid", "QB-UNP2");
    expect(() => COMMANDS.instructCollection(st, imp, FILE, set, "return")).toThrow();
    COMMANDS.instructCollection(st, seller, FILE, set, "return");
    expect(JSON.stringify((st.bankSets ?? []).find((y) => y.id === set))).toMatch(/return/);
  });
});

describe("the importer's bank not on Sila", () => {
  it("F1-IMP-047: the importer records its bank's release under the bank's reference", () => {
    expect(st.orgs[file().bank!].member).toBe(false);
    expect(() => COMMANDS.recordBankRelease(st, imp, FILE, " ")).toThrow(expect.objectContaining({ code: "no_ref" }));
    COMMANDS.recordBankRelease(st, imp, FILE, "QB-REL-FD1");
    expect(file().bankRelease?.ref).toBe("QB-REL-FD1");
  });
});

describe("under a credit, the broker and the importer on a corrected document", () => {
  it("F1-BRK-019 and F1-IMP-074: the broker asks the importer; the importer asks the seller, which gets the point", () => {
    cooOff(st); cooIn(st);
    const first = (st.bankSets ?? []).filter((x) => x.shipment === FILE)[0];
    COMMANDS.receiveOriginals(st, bank, FILE, first.id, "BK-REF-1");
    COMMANDS.recordBankAct(st, bank, FILE, first.id, "discrepant", "QB-DISC-FD", "The invoice doesn't state the credit number", [itemOf("INV").doc!], { disposal: "holding" });
    const broker = actorOf(file().broker!), importer = actorOf(file().importer);
    COMMANDS.askImporter(st, broker, FILE, itemOf("INV").key, { en: "The marks differ from the packing list", ar: "العلامات تختلف عن قائمة التعبئة" });
    expect(itemOf("INV").brokerAsk).toBeDefined();
    COMMANDS.answerBrokerAsk(st, importer, FILE, itemOf("INV").key, { seller: true });
    expect(itemOf("INV").state).toBe("needs_correction");
    expect(JSON.stringify(itemOf("INV"))).toContain("The marks differ from the packing list");
  });

  it("F1-BRK-020: the broker makes no set for the bank (the beneficiary presents: UCP 600 Art. 2; owner's decision)", () => {
    const broker = actorOf(file().broker!);
    expect(canMakeBankSet(st, file(), broker)).toBe(false);
    expect(() => COMMANDS.makeBankSet(st, broker, FILE, [itemOf("INV").doc!])).toThrow();
  });
});

describe("messages on the file", () => {
  it("F1-SUP-019: the supplier messages the buyer and its broker; F1-BNK-015: the bank asks the importer", () => {
    const broker = file().broker!;
    COMMANDS.sendMessage(st, seller, "kap", { en: "Vessel delayed two days", ar: "تأخرت السفينة يومين" }, FILE);
    COMMANDS.sendMessage(st, seller, broker, { en: "Marks corrected on the invoice", ar: "صُحّحت العلامات" }, FILE);
    COMMANDS.sendMessage(st, bank, "kap", { en: "Please confirm the account to debit", ar: "يرجى تأكيد الحساب" }, FILE);
    const inbox = (org: string) => (st.messages ?? []).filter((m) => m.to === org && m.shipment === FILE).map((m) => m.text.en);
    expect(inbox("kap")).toEqual(expect.arrayContaining(["Vessel delayed two days", "Please confirm the account to debit"]));
    expect(inbox(broker)).toContain("Marks corrected on the invoice");
    // the bank's question is addressed to the importer alone (the server's projection serves a company its own messages)
    expect((st.messages ?? []).find((m) => /account to debit/.test(m.text.en))).toMatchObject({ from: "qibla", to: "kap" });
    expect(words("kap").length).toBeGreaterThan(0);
  });
});
