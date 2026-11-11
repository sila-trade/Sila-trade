import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { creditOf } from "@core/bank";
import { amendmentCard } from "@core/bank-card";
import { askedItemLine } from "@core/link-words";
import { amendmentWaiting, isActionable } from "@core/engine";
import { fromPrevious } from "@core/entry-rules";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc, viewFor } from "@core/view";
import { prepareBlockers, submitBlockers } from "@core/procedure";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Under a letter of credit the order is the trade's: the supplier's proforma first, the importer applies to its bank
// with it, the bank issues the credit, and only then is the supplier asked for what it ships and presents under it. A
// credit counts once its bank uploads it (the beneficiary's own bank authenticates it when advising, outside Sila); an amendment binds the supplier once it accepts it; the bank may
// decline. The credit and its papers stay between the sale's parties and their banks. The delivery order comes after
// the goods arrive.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const asked = (id: string) => st.requests.find((r) => r.shipment === id && r.to === "ningbo");
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "swb",
}) as string;
/** the importer's bank, on its link, asked for the credit */
const bankOn = (id: string) => {
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [], [item(id, "LC").key]);
  const bank = file(id).bank!;
  return { bank, desk: { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id } };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

describe("under a letter of credit", () => {
  it("the supplier is asked for its proforma first, and for nothing else until the credit is in", () => {
    const id = open();
    expect(asked(id)?.keys).toEqual([item(id, "PROFORMA").key]);
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1" });
    expect(item(id, "PROFORMA").doc).toBeDefined();
    // nobody asks it for the rest meanwhile: not the importer's reminder, not Sila's
    expect(() => COMMANDS.requestItems(st, imp, id, "ningbo", [item(id, "INV").key])).toThrow(expect.objectContaining({ code: "wait_for_credit" }));
    for (const i of file(id).checklist) if (i.owner === "ningbo") i.dueAt = "2026-10-02T09:00:00.000Z";
    COMMANDS.remindDue(st, { org: "sila", person: "system" });
    expect(asked(id)?.keys).toEqual([item(id, "PROFORMA").key]);
    // sending before the credit is the seller's call: a flag, kept with the banks' steps
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" });
    expect(file(id).wentAhead?.some((w) => w.step === "credit:early")).toBe(true);
    const broker = viewFor(st, "mirqab").shipments.find((x) => x.id === id)!;
    expect(broker.wentAhead?.some((w) => w.step === "credit:early")).toBeFalsy();
  });

  it("once the credit counts the proforma is no longer asked for, and the supplier is asked for the rest", () => {
    const id = open();
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-9", currency: "USD", total: 30000 });
    expect(file(id).checklist.some((i) => i.type === "PROFORMA")).toBe(false);
    expect(file(id).creditAskedAt).toBeDefined();
    expect(asked(id)!.keys).toEqual(expect.arrayContaining([item(id, "INV").key]));
  });

  it("a credit counts as soon as the bank uploads it: Sila doesn't vouch for the bank, the supplier's own bank does", () => {
    setEnv({ sandbox: true });
    const id = open();
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1" });
    const { desk } = bankOn(id);
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-1", currency: "USD", total: 30000 });
    expect(file(id).creditAskedAt).toBeDefined();
    expect(asked(id)!.keys).toEqual(expect.arrayContaining([item(id, "INV").key]));
  });

  it("rechecking the files on a restart asks no one and e-mails no one, even where a credit came in and the supplier wasn't asked", () => {
    setEnv({ sandbox: true });
    const id = open();
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1" });
    const { desk } = bankOn(id);
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-1", currency: "USD", total: 30000 });
    // as a file held under an earlier rule stood: the credit in, the supplier never asked under it
    delete file(id).creditAskedAt;
    const r = asked(id)!; r.keys = [item(id, "PROFORMA").key];
    const before = { requests: JSON.stringify(st.requests), mails: st.mails.length };
    COMMANDS.recheckFiles(st, { org: "sila", person: "system" });
    expect(file(id).creditAskedAt).toBeUndefined();
    expect(JSON.stringify(st.requests)).toBe(before.requests);
    expect(st.mails.length).toBe(before.mails);
  });

  it("once the credit counts, the supplier is asked once for everything, and sees the credit; the importer never sends it on", () => {
    const id = open();
    // the importer's own signed copy of the credit counts
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-1", currency: "USD", total: 30000 });
    const r = asked(id)!;
    expect(r.keys).toEqual(expect.arrayContaining([item(id, "INV").key, item(id, "PL").key]));
    expect(seesDoc(st, file(id), "ningbo", item(id, "LC").doc!)).toBe(true);
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" });
    // the credit is no one's to be sent: not the broker's, not customs', not an agency's
    for (const org of ["mirqab", "kgac", "pafn", "pai"]) expect(seesDoc(st, file(id), org, item(id, "LC").doc!)).toBe(false);
  });

  it("the broker, customs and the agencies see no step of the banking, and the history still checks", () => {
    const id = open();
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-2", currency: "USD", total: 30000 });
    for (const org of ["mirqab", "kgac"]) {
      const v = viewFor(st, org).shipments.find((x) => x.id === id)!;
      expect(v.checklist.some((i) => i.type === "LC")).toBe(false);
      expect(JSON.stringify(v.events)).not.toContain("ILC-26-2");
      expect(v.events.every((e) => !e.withheld)).toBe(true);
      // a step after one left out carries that step's fingerprint
      for (const e of v.events) if (e.prev) expect(file(id).events.find((x) => x.seq === e.seq - 1)?.hash).toBe(e.prev);
    }
  });

  it("an amendment binds the supplier only once it accepts it", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    st.orgs[bank].verified = "verified";
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-2", currency: "USD", total: 30000 });
    expect(creditOf(st, file(id))?.amount).toBe(30000);
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "STB-ILC-2", currency: "USD", total: 36000, amendment: "1" });
    // pending: the credit stands as it was
    expect(creditOf(st, file(id))?.amount).toBe(30000);
    const amended = item(id, "LC").doc!;
    COMMANDS.answerAmendment(st, supplier, id, amended, true);
    expect(creditOf(st, file(id))?.amount).toBe(36000);
  });

  it("the bank may decline to issue the credit: it is the importer's to arrange again", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { desk } = bankOn(id);
    COMMANDS.declineCredit(st, desk, id, "STB-DEC-1", "Limit not available");
    expect(item(id, "LC").owner).toBe("gulf");
    expect(st.notices.some((n) => n.org === "gulf" && /declined the letter of credit/.test(n.title.en))).toBe(true);
  });

  it("a bank that declines is no longer the file's bank: its space closes and the importer names another", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    COMMANDS.declineCredit(st, desk, id, "STB-DEC-2", "Limit not available");
    expect(file(id).bank).toBeUndefined();
    expect(st.requests.some((r) => r.shipment === id && r.to === bank && r.state === "open")).toBe(false);
    // the decline is between the importer and that bank: not the supplier's to read
    const sup = viewFor(st, "ningbo").shipments.find((x) => x.id === id)!;
    expect(JSON.stringify(sup.events)).not.toContain("STB-DEC-2");
  });

  it("an amendment asked of the bank leaves the credit standing: one at a time, from the credit in force", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    st.orgs[bank].verified = "verified";
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-3", currency: "USD", total: 30000 });
    COMMANDS.returnItem(st, imp, id, item(id, "LC").key, { en: "Extend the latest shipment date", ar: "مدّدوا آخر موعد للشحن" });
    expect(item(id, "LC").state).toBe("checked");
    expect(item(id, "LC").amendAsked).toBeDefined();
    // an issued credit isn't declined
    expect(() => COMMANDS.declineCredit(st, desk, id, "X", "Y")).toThrow();
    // what the importer asked its bank stays between them
    expect(viewFor(st, "ningbo").shipments.find((x) => x.id === id)!.checklist.find((i) => i.type === "LC")?.amendAsked).toBeUndefined();
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "STB-ILC-3", currency: "USD", total: 36000, amendment: "1" });
    expect(item(id, "LC").amendAsked).toBeUndefined();
    expect(() => COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc3"), "link", undefined, { number: "STB-ILC-3", currency: "USD", total: 30000, amendment: "2" }))
      .toThrow(expect.objectContaining({ code: "amendment_open" }));
    // nor does an upload without its number replace it while it waits: the bank is bound by it (UCP 600, Art. 10(b); D438)
    expect(() => COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "STB-ILC-3", currency: "USD", total: 30000 }))
      .toThrow(expect.objectContaining({ code: "amendment_open" }));
    expect(st.docs[item(id, "LC").doc!].amendment?.state).toBe("pending");
    // the bank's form starts its correction from the amendment that waits, under its number
    expect(amendmentWaiting(st, file(id))?.id).toBe(item(id, "LC").doc);
    expect(fromPrevious({}, amendmentWaiting(st, file(id))!)).toMatchObject({ amendment: "1", total: 36000 });
    COMMANDS.answerAmendment(st, supplier, id, item(id, "LC").doc!, false);
    expect(creditOf(st, file(id))?.amount).toBe(30000);
  });

  it("an amendment that only allows partial shipments: an amendment, never a correction, and the supplier reads what it changes (B1)", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    st.orgs[bank].verified = "verified";
    const lc = { number: "STB-ILC-5", currency: "USD", total: 37400, tolerance: 5, partials: "not allowed" as const };
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, lc);
    // the same credit with partial shipments allowed changes its terms (field 43P): it goes as an amendment
    expect(() => COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { ...lc, partials: "allowed" }))
      .toThrow(expect.objectContaining({ code: "terms_changed" }));
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { ...lc, partials: "allowed", amendment: "01" });
    const card = amendmentCard(st, file(id), supplier)!;
    expect(card.changes.map((c) => `${c.label.en}: ${c.was.en} → ${c.now.en}`)).toEqual(["Partial shipments: Not allowed → Allowed"]);
    // on the bank's own row it reads as amended, not corrected
    const row = askedItemLine(st, file(id), item(id, "LC"), st.orgs[bank], { open: false, now: Date.parse(AT) });
    expect(row?.en).toMatch(/^Amended /);
  });

  it("a credit its bank took up the documents under and released is used: nothing of it is amended after", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    st.orgs[bank].verified = "verified";
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-4", currency: "USD", total: 30000 });
    // (the bank's release of the documents settles its part: banking acts set it)
    file(id).bankSettled = AT;
    expect(() => COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "STB-ILC-4", currency: "USD", total: 36000, amendment: "1" }))
      .toThrow(expect.objectContaining({ code: "credit_used" }));
    // and the bank's link offers no new version of it (the run on hosted, 30 October: "Send a corrected version" stayed)
    expect(submitBlockers(st, file(id), desk, item(id, "LC")).map((b) => b.code)).toContain("credit_used");
  });

  it("the credit's terms never reach the declaration, nor the broker's or customs' view", () => {
    const id = open();
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-5", currency: "USD", total: 30000 });
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-5", currency: "USD", total: 31000 });
    expect(file(id).checks.find((c) => c.key === "credit")?.state).toBe("fail");
    for (const org of ["mirqab", "kgac"]) {
      const v = viewFor(st, org);
      const x = v.shipments.find((y) => y.id === id)!;
      expect(JSON.stringify(x)).not.toMatch(/ILC-26-5|30,000/);
      expect(x.bank).toBeUndefined();
      expect(v.requests.some((r) => r.shipment === id && st.orgs[r.to]?.kind === "bank")).toBe(false);
    }
    const broker = { org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab")!.id };
    expect(JSON.stringify(prepareBlockers(st, file(id), broker))).not.toMatch(/credit/i);
  });

  it("a credit sent to the broker before stays out of its view", () => {
    const s = file("SF-26-0415");
    const lc = s.checklist.find((i) => i.type === "LC")!.doc!;
    s.releases = [...(s.releases ?? []), { id: "RL-old", at: AT, org: s.importer, by: "p-kap", to: [s.broker!], docs: [lc] }];
    expect(seesDoc(st, s, s.broker!, lc)).toBe(false);
    expect(viewFor(st, s.broker!).shipments.find((x) => x.id === s.id)!.checklist.some((i) => i.type === "LC")).toBe(false);
  });

  it("the delivery order waits for the goods to arrive", () => {
    const id = open();
    const s = file(id);
    s.eta = "2026-10-20T09:00:00.000Z";
    expect(isActionable(item(id, "DO"), s, Date.parse("2026-10-19T09:00:00.000Z"))).toBe(false);
  });
});
