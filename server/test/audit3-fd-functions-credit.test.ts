import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { creditOf } from "@core/bank";
import { creditNote } from "@core/doc-words";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// FD, third audit: functions no suite ran as their party (FUN-016; docs/audit/3/functions-91.csv), each run here as that
// party on a letter of credit. Belongs in: the core lane, server/test/credit-order.test.ts.
//   F1-IMP-044 the importer asks its bank to amend or cancel the credit
//   F1-SUP-016 the supplier accepts or rejects an amendment, agrees to the credit's cancellation
//   F1-BNK-004 the bank declines to issue the credit, with its reason
//   F1-BNK-008 the bank declines an amendment; sends and records a cancellation

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "swb",
}) as string;
const bankOn = (id: string) => {
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [], [item(id, "LC").key]);
  const bank = file(id).bank!;
  return { bank, desk: { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id } };
};
const issued = (id: string, no: string) => {
  const { bank, desk } = bankOn(id);
  st.orgs[bank].verified = "verified";
  FORM.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: no, currency: "USD", total: 30000 });
  return { bank, desk };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true }); st = seed(AT); });

describe("F1-IMP-044: the importer asks its bank to amend or cancel the credit", () => {
  it("asks an amendment (UCP 600 Art. 10) and, cancelling the file, the credit's cancellation", () => {
    const id = open();
    issued(id, "FD-ILC-1");
    COMMANDS.askCreditAmendment(st, imp, id, item(id, "LC").key, { en: "Extend the latest shipment date", ar: "مدّدوا آخر موعد للشحن" });
    expect(item(id, "LC").amendAsked).toBeDefined();
    const id2 = open();
    issued(id2, "FD-ILC-2");
    COMMANDS.cancelShipment(st, imp, id2, "Our customer cancelled the order");
    expect(file(id2).creditCancel).toBeDefined();
    expect(file(id2).creditCancel?.sent).toBeUndefined();
  });
});

describe("F1-SUP-016: the supplier answers an amendment and the credit's cancellation", () => {
  it("accepts an amendment: the credit then stands amended; rejects one: it stands as it was", () => {
    const id = open();
    const { desk } = issued(id, "FD-ILC-3");
    FORM.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "FD-ILC-3", currency: "USD", total: 36000, amendment: "1" });
    expect(creditOf(st, file(id))?.amount).toBe(30000);
    COMMANDS.answerAmendment(st, supplier, id, item(id, "LC").doc!, true);
    expect(creditOf(st, file(id))?.amount).toBe(36000);
    FORM.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc3"), "link", undefined, { number: "FD-ILC-3", currency: "USD", total: 40000, amendment: "2" });
    COMMANDS.answerAmendment(st, supplier, id, item(id, "LC").doc!, false);
    expect(creditOf(st, file(id))?.amount).toBe(36000);
  });
  it("agrees to the cancellation its bank sent", () => {
    const id = open();
    const { desk } = issued(id, "FD-ILC-4");
    COMMANDS.cancelShipment(st, imp, id, "Our customer cancelled the order");
    COMMANDS.sendCreditCancel(st, desk, id, "FD-ILC-4/C1");
    COMMANDS.answerCreditCancel(st, supplier, id, true);
    expect(file(id).creditCancel?.answer?.accept).toBe(true);
    // never the importer's to answer for the beneficiary
    expect(() => COMMANDS.answerCreditCancel(st, imp, id, true)).toThrow();
  });
});

describe("F1-BNK-004: the bank declines to issue the credit, with its reason", () => {
  it("the decline goes back to the importer, the bank leaves the file", () => {
    const id = open();
    const { desk } = bankOn(id);
    expect(() => COMMANDS.declineCredit(st, imp, id, "X", "Y")).toThrow();
    COMMANDS.declineCredit(st, desk, id, "FD-DEC-1", "Limit not available");
    expect(item(id, "LC").owner).toBe("gulf");
    expect(file(id).bank).toBeUndefined();
    expect(st.notices.some((n) => n.org === "gulf" && /declined the letter of credit/.test(n.title.en))).toBe(true);
  });
});

describe("F1-BNK-008: the bank declines an amendment; sends and records a cancellation", () => {
  it("declines the amendment asked, under its reference", () => {
    const id = open();
    const { desk } = issued(id, "FD-ILC-5");
    COMMANDS.askCreditAmendment(st, imp, id, item(id, "LC").key, { en: "Raise the amount", ar: "زيدوا المبلغ" });
    COMMANDS.declineAmendment(st, desk, id, item(id, "LC").key, "FD-ILC-5/AR1", "Over the facility");
    expect(creditNote(st, file(id), item(id, "LC"))?.en).toContain("FD-ILC-5/AR1");
  });
  it("sends the cancellation and records it cancelled once the beneficiary agreed: the file closes", () => {
    const id = open();
    const { desk } = issued(id, "FD-ILC-6");
    COMMANDS.cancelShipment(st, imp, id, "Our customer cancelled the order");
    expect(() => COMMANDS.sendCreditCancel(st, imp, id, "X")).toThrow();
    COMMANDS.sendCreditCancel(st, desk, id, "FD-ILC-6/C1");
    expect(file(id).creditCancel?.sent?.ref).toBe("FD-ILC-6/C1");
    COMMANDS.answerCreditCancel(st, supplier, id, true);
    COMMANDS.recordCreditCancel(st, desk, id, true, "FD-ILC-6/C2");
    expect(file(id).creditCancel?.outcome?.cancelled).toBe(true);
    expect(file(id).cancelled).toBeDefined();
  });
});
