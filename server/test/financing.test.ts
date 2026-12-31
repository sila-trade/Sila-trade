import { beforeEach, describe, expect, it } from "vitest";
import { presentationAnswerWords } from "@core/bank-words";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { dueFrom, heldBy } from "@core/bank";
import { financingWords } from "@core/acts-words";
import { anotherBankFor, canReplace } from "@core/policy";
import { originalsOwed } from "@core/originals";
import { docOn } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { paymentStepWords } from "@core/guide-words";
import { seed } from "@core/seed";
import type { FinancingProduct, State } from "@core/types";
import { FINANCING_PRODUCTS } from "@core/types";
import { financingProduct, promiseBy } from "@core/money";
import { seesDoc, viewFor } from "@core/view";
import { ownFilePage } from "@core/own-page";
import { ACTS } from "@core/workflow/acts";
import { actMsg } from "@core/workflow/act-words";
import { renderBi } from "@core/msg";

// The bank financing the goods (docs/build/READY-PLAN.md step 4), one choice beside the payment through the banks: an
// import loan against a trust receipt, or Murabaha. The importer asks; the bank decides under its own reference (or the
// importer records the bank's decision from its letter); under an Islamic financing the bank's sale is its own, concluded
// in its system, and its one step on the file is passing the documents (the owner, audit 228 KTF-14).

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0415";
const imp = { org: "kap", person: "p-kap" }, seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = (id = FILE) => st.shipments.find((s) => s.id === id)!;
const itemOf = (type: string) => file().checklist.find((i) => i.type === type)!;
// the financing chosen as the file opened (it stays fixed after: the owner, 3 November)
const financed = (kind: "trust_receipt" | "murabaha") => { file().financing = { kind, at: AT, by: "p-kap" }; };
const code = (f: () => unknown) => { try { f(); return "none"; } catch (e) { return (e as { code?: string }).code; } };
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
function planOf(org: string, id = FILE) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, Date.parse(AT), words as never);
}
// the seller presents, the bank takes the documents up and sends its advice
const takenUp = () => {
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
  COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1");
  const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
  COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ADV-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
  COMMANDS.honourCollection(st, imp, FILE, set, undefined, "TR-SIGNED");
  return set;
};

beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("financing by the importer's bank", () => {
  // what the importer's file asks of it about the financing is on the tab that asks it: its file said "If it has approved
  // it already, add its approval letter here" over an overview whose only card for it sat on the Documents tab (manual run
  // E7). The card is drawn under the step while it carries an act of the importer's, its record on Documents once decided.
  it("the importer's financing card is under its step while it acts on it, on Documents once decided", () => {
    financed("trust_receipt");
    const tabOf = () => { const v = viewFor(st, "kap"), s = v.shipments.find((x) => x.id === FILE)!, pg = ownFilePage(v, s, "kap", imp);
      return (Object.keys(pg) as (keyof typeof pg)[]).filter((t) => pg[t].some((b) => b.id === "the financing" && b.shown)); };
    expect(tabOf()).toEqual(["overview"]);
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-TR-2610", "2027-01-29");
    expect(tabOf()).toEqual(["documents"]);
  });

  it("honoured, the bank is asked for its trust receipt by that name (B6, 8 Nov: not \"Send your request\")", () => {
    financed("trust_receipt");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-TR-2610", "2027-01-29");
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1");
    expect(planOf("qibla")?.primary).toMatchObject({ kind: "link", label: "Send the trust receipt" });
  });

  it("an import loan against a trust receipt: asked, granted under the bank's reference, the documents released against it", () => {
    financed("trust_receipt");
    expect(file().financing).toMatchObject({ kind: "trust_receipt", by: "p-kap" });
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Grant or decline the financing Kuwait Auto Parts asked for" });
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-TR-2610", "2027-01-29");
    expect(file().financing?.answer).toMatchObject({ granted: true, ref: "QB-TR-2610", recordedBy: "qibla" });
    expect(st.notices.some((n) => n.org === "kap" && /grants the financing/.test(n.title.en))).toBe(true);
    // granted, it stays: the importer can't change it any more
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, "murabaha"))).toBe("not_now");
    // what the importer hears from its bank is the trust receipt to sign, never a request to settle
    const heard = () => st.notices.filter((n) => n.org === "kap").slice(0, 2).map((n) => `${n.title.en} ${n.body.en}`).join(" | ");
    const set = takenUp();
    expect(heard()).toMatch(/sign its trust receipt for .*Sign the trust receipt at .*, then mark it signed in Sila, and the bank releases the documents to you against it\. You repay the loan by 29 Jan 2027\./);
    expect(heard()).toMatch(/It sends you its trust receipt, and releases the documents to you once you have signed it\./);
    expect(heard()).not.toMatch(/request for payment|settle/);
    // signed: the bank releases the documents against it, with no funds to wait for
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Release the documents to Kuwait Auto Parts" });
    expect(planOf("qibla")?.body).toMatch(/marked your trust receipt signed on .*against the trust receipt/);
    expect(planOf("qibla")?.body).not.toMatch(/funds|paid/);
    // the bank holds the documents until it releases them against the trust receipt, not until it is repaid (B6, 8 Nov)
    expect(heldBy(st, file(), "qibla").en).toBe("Held by Qibla Bank until it releases the documents to Kuwait Auto Parts");
    // the importer's step reads what it marked: the trust receipt signed, never a payment (B6, 8 Nov)
    expect(paymentStepWords(st, file(), "kap", AT)?.text?.en).toMatch(/^You marked its trust receipt signed on .*\. Qibla Bank releases the documents against it$/);
    expect(paymentStepWords(st, file(), "kap", AT)?.text?.ar).toMatch(/^علّمتم إيصال الأمانة موقّعاً في /);
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-1");
    expect(file().bankSettled).toBeTruthy();
  });

  it("Murabaha: the bank's one step is passing the documents, its sale its own; its product and the promise to purchase kept with its decision (audit 228 KTF-14)", () => {
    financed("murabaha");
    setEnv({ now: () => Date.parse(AT) });
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-77", "2027-03-31", undefined, "musawama", "2026-10-20T09:00:00.000Z");
    expect(file().financing?.answer).toMatchObject({ product: "musawama", promiseBy: "2026-10-20T09:00:00.000Z" });
    const set = takenUp();
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-1");
    expect(file().bankSettled).toBeTruthy();
  });

  it("Murabaha: the contract, once the importer agreed it, is never replaced (manual run 19)", () => {
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-77", "2027-03-31");
    takenUp();
    const contract = st.docs[(st.bankSets ?? []).find((x) => x.shipment === FILE)!.advice!.doc!];
    expect(contract.type).toBe("BANKADV");
    // the importer agreed it: no "New version" for the bank, and the server refuses one
    expect(canReplace(st, file(), bank, contract)).toBe(false);
    expect(code(() => COMMANDS.addDocument(st, bank, FILE, "BANKADV", undefined, { number: "ADV-2", currency: "USD", total: 1000 }, contract.id))).not.toBe("none");
  });

  it("Murabaha: granted, its day is the price's; the goods consigned to the bank released as the bank decides (audit 228 KTF-14)", () => {
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-80", "2027-03-31");
    // granted: its day is the Murabaha price's, payable (a deferred sale), not a loan's repaid
    expect(file().events.at(-1)?.action.en).toMatch(/granted Murabaha \(QB-MRB-80\), its price payable by 31 Mar 2027/);
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    file().bankHold = { bank: "qibla" };
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-80");
    COMMANDS.releaseGoods(st, bank, FILE, "QB-REL-80");
    expect(file().bankHold?.released).toBeTruthy();
  });

  it("the financing is the importer's and its bank's; the guarantee, theirs and the agent's and broker's", () => {
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-81", "2027-03-31");
    file().guarantee = { bank: "qibla", ref: "QB-SG-81", on: AT, at: AT, by: "p-kap" };
    const fin = (org: string) => viewFor(st, org).shipments.find((x) => x.id === FILE);
    expect(fin("kap")?.financing?.answer?.ref).toBe("QB-MRB-81");
    expect(fin("qibla")?.financing?.answer?.ref).toBe("QB-MRB-81");
    for (const org of [file().broker, file().forwarder].filter((x): x is string => !!x)) {
      expect(fin(org)?.financing, org).toBeUndefined();
    }
    // the supplier: only that its order is bought through the buyer's bank, and that the bank agreed (never its terms)
    expect(fin(file().exporter)?.financing).toMatchObject({ kind: "murabaha", answer: { granted: true, ref: "" } });
    expect(fin(file().exporter)?.financing?.answer?.due).toBeUndefined();
    expect(fin(file().exporter)?.guarantee).toBeUndefined();
    if (file().broker) expect(fin(file().broker!)?.guarantee).toMatchObject({ ref: "QB-SG-81", bank: undefined });
  });

  it("Murabaha, the goods in before the originals: the importer collects them against the bank's shipping guarantee as its agent", () => {
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-83", "2027-03-31");
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    // the goods arrive first: the importer records the bank's guarantee, taking delivery as the bank's agent
    setEnv({ now: () => Date.parse("2026-10-08T09:00:00.000Z") });
    COMMANDS.recordGuarantee(st, imp, FILE, "QB-SG-83");
    expect(file().events.at(-1)?.action.en).toMatch(/takes delivery as Qibla Bank's agent: the goods are the bank's until it sells them/);
    // the delivery order issued against it: the goods are collected, held by the bank through its agent
    FORM.submitDocument(st, { org: "bahar", person: "p-ali" }, FILE, itemOf("DO").key, { name: "DO-83.pdf", size: 1000 }, "member", undefined, { number: "DO-83" });
    expect(file().guarantee?.delivered).toBeTruthy();
    // and the importer, going on with what it does next, is told the goods are the bank's until it sells them
    expect(planOf("kap").body).toMatch(/The goods are Qibla Bank's until it sells them to you under its Murabaha: don't use or sell them before\.$/);
  });

  it("financed under a credit, the bank's document is its Murabaha contract (or its trust receipt), not a request for payment", () => {
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-82", "2027-03-31");
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-82");
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-82");
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Send Kuwait Auto Parts your Murabaha contract" });
    expect(planOf("qibla")?.body).toMatch(/agrees it with you here, then you release the documents/);
    // and the document is named so wherever it shows (the file's documents, the public verification)
    expect(docOn(file(), "BANKADV")).toEqual({ en: "Murabaha contract", ar: "عقد المرابحة" });
    expect(docOn({ ...file(), financing: { ...file().financing!, kind: "trust_receipt" } }, "BANKADV").en).toBe("Trust receipt");
    expect(docOn({ ...file(), financing: undefined }, "BANKADV").en).toBe("Bank's request for payment");
  });

  it("a bank not working on Sila: the importer records its decision from its letter", () => {
    // (the bank never opened its link, nor sent or did anything on the file)
    st.orgs.qibla.member = false;
    for (const r of st.requests) if (r.to === "qibla") delete r.opened;
    for (const id of file().docs) if (st.docs[id]?.submittedBy === "qibla") st.docs[id].submittedBy = "kap";
    financed("murabaha");
    expect(code(() => COMMANDS.answerFinancing(st, imp, FILE, true, ""))).toBe("no_ref");
    // declined: the bank's to record; the importer names another bank instead (OD-11)
    expect(code(() => COMMANDS.answerFinancing(st, imp, FILE, false, "QB-1", undefined, "No"))).toBe("bank_declines");
    expect(file().financing?.answer).toBeUndefined();
    // granted: from the bank's letter, added first (signed on upload, as every document)
    expect(code(() => COMMANDS.answerFinancing(st, imp, FILE, true, "QB-MRB-9"))).toBe("no_letter");
    FORM.addDocument(st, imp, FILE, "FINLETTER", { name: "QB-MRB-9.pdf", size: 1000 }, { number: "QB-MRB-9" });
    COMMANDS.answerFinancing(st, imp, FILE, true, "QB-MRB-9");
    expect(file().financing?.answer?.recordedBy).toBe("kap");
    // with the bank's letter, issued by it: the importer's and its bank's only (its price and profit are theirs)
    const letter = file().docs.map((id) => st.docs[id]).find((d) => d?.type === "FINLETTER")!;
    expect(letter).toMatchObject({ number: "QB-MRB-9", issuer: "qibla", submittedBy: "kap" });
    expect(seesDoc(st, file(), "kap", letter.id)).toBe(true);
    expect(seesDoc(st, file(), "qibla", letter.id)).toBe(true);
    for (const org of [file().exporter, file().broker, file().agent].filter((x): x is string => !!x)) expect(seesDoc(st, file(), org, letter.id), org).toBe(false);
    // once, under the bank's reference: no second decision
    expect(code(() => COMMANDS.answerFinancing(st, bank, FILE, false, "QB-FIN-2", undefined, "No"))).toBe("not_now");
  });

  it("declined: the financing stays as chosen; the importer names another bank, which is asked afresh", () => {
    financed("murabaha");
    // (a bank's decision, granted or declined, under its own reference: audit 4 FD-03)
    expect(code(() => COMMANDS.answerFinancing(st, bank, FILE, false, ""))).toBe("no_bank_ref");
    expect(code(() => COMMANDS.answerFinancing(st, bank, FILE, false, "QB-FIN-3"))).toBe("no_reason");
    COMMANDS.answerFinancing(st, bank, FILE, false, "QB-FIN-3", undefined, "The facility limit is used");
    expect(file().financing?.answer).toMatchObject({ granted: false, reason: "The facility limit is used" });
    // nothing to ask again or change on this file: it was chosen as the file opened (the owner, 3 November)
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, "trust_receipt"))).toBe("not_now");
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, null))).toBe("not_now");
    // (under Murabaha the bank decides before it issues the credit: none issued yet, so another bank may be named)
    const lc = itemOf("LC"); if (lc) { file().docs = file().docs.filter((id) => id !== lc.doc); delete lc.doc; }
    st.orgs.burgan = { ...st.orgs.qibla, id: "burgan", name: { en: "Burgan Bank K.S.C.", ar: "بنك برقان" }, short: { en: "Burgan Bank", ar: "بنك برقان" } };
    COMMANDS.nameBank(st, imp, FILE, "burgan");
    expect(file().bank).toBe("burgan");
    expect(file().financing).toMatchObject({ kind: "murabaha" });
    expect(file().financing?.answer).toBeUndefined();
  });

  it("declined under the bank's reference: every line gives it, the key fact says it, another bank only while none is bound (B1)", () => {
    financed("trust_receipt");
    COMMANDS.answerFinancing(st, bank, FILE, false, "QB-FIN-0877", undefined, "No import loan on this facility.");
    // the reference the bank gave is on the history, the importer's notice and the card, as a declined credit's is
    expect(file().events.at(-1)?.action.en).toBe("Qibla Bank declined an import loan against a trust receipt (QB-FIN-0877): No import loan on this facility.");
    expect(st.notices.find((n) => n.org === "kap" && /declines the financing/.test(n.title.en))?.body.en).toBe("Reference QB-FIN-0877: No import loan on this facility. You settle with the bank yourselves.");
    expect(financingWords(st, file(), "kap").where?.en).toBe("Declined by Qibla Bank (QB-FIN-0877): No import loan on this facility.");
    // said to the bank, its own decision is its own
    expect(financingWords(st, file(), "qibla").where?.en).toBe("You declined it (QB-FIN-0877): No import loan on this facility.");
    // the file's key fact says where it stands, not only what was asked
    expect(financingWords(st, file(), "kap").fact?.en).toBe("Import loan against a trust receipt · declined by Qibla Bank");
    // the credit Qibla issued binds it (UCP 600 Art. 7(b)): no other bank is offered, and naming one says why
    expect(anotherBankFor(st, file(), imp)).toBeUndefined();
    st.orgs.burgan = { ...st.orgs.qibla, id: "burgan", email: "tf@burgan.com", name: { en: "Burgan Bank K.S.C.", ar: "بنك برقان" }, short: { en: "Burgan Bank", ar: "بنك برقان" } };
    expect(code(() => COMMANDS.nameBank(st, imp, FILE, "burgan"))).toBe("credit_issued");
    // before the credit is issued, with the request still out with Qibla: asked afresh of another bank, the first withdrawn
    const lc = itemOf("LC"); file().docs = file().docs.filter((id) => id !== lc.doc); delete lc.doc; lc.state = "to_submit";
    expect(anotherBankFor(st, file(), imp)).toBe("ask");
    // with no request out, a bank is simply named
    lc.owner = "kap";
    expect(anotherBankFor(st, file(), imp)).toBe("name");
  });

  it("granted: the key fact gives the bank's reference", () => {
    financed("trust_receipt");
    expect(financingWords(st, file(), "kap").fact?.en).toBe("Import loan against a trust receipt");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-TR-2610", "2027-01-29");
    expect(financingWords(st, file(), "kap").fact?.en).toBe("Import loan against a trust receipt · granted by Qibla Bank (QB-TR-2610)");
    expect(financingWords(st, file(), "qibla").where?.en).toBe("You granted it, reference QB-TR-2610, repaid by 29 Jan 2027.");
  });

  it("chosen once: as the file opens, or on a file its broker opened, by the importer before the supplier answers the order", () => {
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, "murabaha"))).toBe("not_now");
    file().createdBy = "bahar";
    delete file().order;
    financed("murabaha");
    expect(file().financing?.kind).toBe("murabaha");
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, "trust_receipt"))).toBe("not_now");
  });

  it("under a collection, the bank named decides the financing before it takes the collection on", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "TH", post: "shuwaikh", exporter: "siam", currency: "USD", incoterm: "FOB Bangkok",
      codes: ["940542000000"], share: false, billKind: "paper", payment: "cad", collection: "dp", financing: "murabaha" } as NewShipment) as string;
    COMMANDS.nameBank(st, imp, id, "qibla");
    expect(planOf("qibla", id)).toMatchObject({ tone: "do", title: "Grant or decline the financing Kuwait Auto Parts asked for" });
    const desk = { org: "qibla", person: Object.values(st.people).find((p) => p.org === "qibla")!.id };
    COMMANDS.answerFinancing(st, desk, id, true, "QB-MRB-C", "2027-05-01");
    expect(planOf("qibla", id)).toMatchObject({ tone: "do", title: "Handle the collection, or decline it" });
  });

  it("financed under a collection against payment: the bank sends its Murabaha contract, never a request for payment, and title doesn't skip it", () => {
    Object.assign(file(), { payment: "cad", collection: "dp" });
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-90", "2027-03-31");
    COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL-90");
    COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12 3456", charges: "drawee", protest: false, onUnpaid: "hold" });
    expect(docOn(file(), "BANKADV")).toEqual({ en: "Murabaha contract", ar: "عقد المرابحة" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-90");
    expect(planOf("qibla")?.body).toMatch(/Upload the Murabaha contract your system issued\. Uploading it is your presentation/);
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "MRB-90", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    expect(st.notices.some((n) => n.org === "kap" && /buys the goods on .* documents: agree its Murabaha sale/.test(n.title.en))).toBe(true);
    // the importer pays nothing now: its step is the bank's sale to agree, said once (R5 by hand on Test, 4 November)
    const p = planOf("kap");
    expect(p).toMatchObject({ tone: "do", title: "Agree Qibla Bank's Murabaha sale" });
    // (the bank has bought the goods by now, with the documents it took up: run C19)
    const said = presentationAnswerWords(st, st.shipments.find((y) => y.id === FILE)!, x)?.what;
    expect(said?.en).toMatch(/The bank, having bought the goods with the documents, sells them to you/);
    expect(said?.en).not.toMatch(/The bank buys/);
    expect(p?.body).not.toMatch(/\bPay\b|pay Qibla/);
    // (the title names the bank: its line says "the bank's Murabaha", once; D570)
    expect(p?.body.match(/Under the bank's Murabaha/g)).toHaveLength(1);
    // (in the order the acts come: agree, mark it agreed, then the bank releases; manual run 19)
    expect(p?.body).toMatch(/payable by 31 Mar 2027\. Agree the sale with the bank, then mark it agreed on the contract, and it releases the documents\.$/);
    COMMANDS.honourCollection(st, imp, FILE, set, undefined, "MRB-AGREED");
    // (the bank's one step after: passing the documents, its sale concluded in its own system; audit 228 KTF-14)
    expect(planOf("kap")).toMatchObject({ tone: "wait", title: "Waiting for Qibla Bank to release the documents" });
    expect(planOf("kap")?.body).toMatch(/^You marked its Murabaha sale agreed on .*\. The bank then releases the documents to you\.$/);
    // released, the bank pays the seller for the goods it bought: the importer paid nothing
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-90");
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Remit the proceeds to Siam Tyre Industry" });
    expect(planOf("qibla")?.body).toMatch(/^You bought the goods on the seller's documents and sold them to Kuwait Auto Parts under Murabaha \(QB-REL-90\)\. Remit the proceeds/);
  });

  it("under a collection, the seller with its documents in waits on the bank taking the collection on", () => {
    Object.assign(file(), { payment: "cad", collection: "da", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
    for (const i of file().checklist) if (i.owner === "siam" && i.state !== "checked") Object.assign(i, { state: "checked" });
    // (what Sila read with low confidence, confirmed)
    COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12 3456", charges: "drawee", protest: true, onUnpaid: "hold", tenor: { days: 30, from: "bl" } });
    expect(planOf("siam")?.body).toMatch(/^Your documents are in\. They go to it for collection once it agrees to handle it, and it presents them to Kuwait Auto Parts for acceptance of your draft\.$/);
  });

  it("under a collection with no bank named yet, the seller's documents wait on the bank the importer names, never 'the importer takes it from here' (B2)", () => {
    Object.assign(file(), { payment: "cad", collection: "da", bank: undefined, collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
    for (const i of file().checklist) if (i.owner === "siam" && i.state !== "checked") Object.assign(i, { state: "checked" });
    // the bill is in: its originals go through the bank, never by courier to the buyer before one is named
    expect(itemOf("BL").doc).toBeTruthy();
    expect(originalsOwed(st, file(), "siam")).toBeUndefined();
    expect(planOf("siam")?.body).toBe("Your documents are in. They go for collection, with your collection instruction, to the bank it names, once that bank agrees to handle it, and the bank presents them to it for acceptance of your draft.");
    // the importer's lead is naming its bank, the one the documents go to
    expect(planOf("kap")?.title).toBe("Name your bank for the collection");
    // and its act at the bank names what it does there: under D/A it accepts the draft, it doesn't "settle"
    const settle = { act: ACTS.find((a) => a.id === "bank.settle")!, org: "kap", state: "open", on: [] } as never;
    const named = { ...file(), bank: "qibla" };
    expect(renderBi(actMsg(named, settle, "do", st), { st, s: named, viewer: "kap" }).en).toBe("Accept the draft at Qibla Bank to receive the documents");
  });

  it("only through the banks against payment, and only the importer asks", () => {
    const open = (more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "TH", post: "shuwaikh", exporter: "siam", currency: "USD", incoterm: "FOB Bangkok",
      codes: ["940542000000"], share: false, billKind: "paper", ...more } as NewShipment) as string;
    const da = open({ payment: "cad", collection: "da" });
    expect(code(() => COMMANDS.askFinancing(st, imp, da, "trust_receipt"))).toBe("not_now");
    const oa = open({ payment: "open", financing: "murabaha" });
    expect(file(oa).financing).toBeUndefined();
    // asked at opening; the payment moved to open account takes it off
    const lc = open({ payment: "lc", financing: "trust_receipt" });
    expect(file(lc).financing?.kind).toBe("trust_receipt");
    COMMANDS.correctDetails(st, imp, lc, { payment: "open" });
    expect(file(lc).financing).toBeUndefined();
    expect(code(() => COMMANDS.askFinancing(st, seller, FILE, "trust_receipt"))).toBe("not_now");
  });
});

describe("an Islamic financing's product and the importer's promise to purchase (audit 228 KTF-14)", () => {
  // (held over every case: the financing asked, the product named or not, the promise's day none, inside the reminder
  // window, past it or gone, the documents passed or not)
  const DAY = 86_400_000;
  const CASES = (["murabaha", "trust_receipt"] as const).flatMap((kind) => [undefined, ...FINANCING_PRODUCTS].flatMap((product) =>
    ([undefined, 1, 10, -1] as const).flatMap((days) => [false, true].map((passed) => ({ kind, product: product as FinancingProduct | undefined, days, passed })))));
  it.each(CASES)("%o", ({ kind, product, days, passed }) => {
    setEnv({ now: () => Date.parse(AT) });
    financed(kind);
    const promise = days === undefined ? undefined : new Date(Date.parse(AT) + days * DAY).toISOString();
    const takes = (!product || kind === "murabaha") && (!promise || (kind === "murabaha" && days! > 0));
    const got = code(() => COMMANDS.answerFinancing(st, bank, FILE, true, "QB-FIN-90", "2027-03-31", undefined, product, promise));
    expect(got).toBe(takes ? "none" : product && kind !== "murabaha" ? "bad_product" : "bad_day");
    // (kept as the bank granted it, said with its decision; nothing of it before or without one)
    expect(financingProduct(file())).toBe(takes ? product : undefined);
    expect(promiseBy(file())).toBe(takes ? promise : undefined);
    const said = financingWords(st, file(), "kap").where?.en ?? "";
    if (takes && product) expect(said).toMatch(new RegExp(` as ${product[0].toUpperCase()}${product.slice(1)},`));
    if (takes && promise) expect(said).toMatch(/The promise to purchase stands until /);
    // (the importer reminded once within the window, while the bank hasn't passed the documents)
    if (passed) file().bankRelease = { at: AT, by: "p-dalal", ref: "QB-REL-90" } as never;
    const told = () => st.notices.filter((n) => n.org === "kap" && /Your promise to purchase stands until/.test(n.title.en)).length;
    COMMANDS.remindDue(st, { org: "sila", person: "" }, undefined, true);
    COMMANDS.remindDue(st, { org: "sila", person: "" }, undefined, true);
    expect(told()).toBe(takes && days === 1 && !passed ? 1 : 0);
  });
  it("is cleared with the decision when the importer names another bank", () => {
    setEnv({ now: () => Date.parse(AT) });
    financed("murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, false, "QB-FIN-91", undefined, "The facility limit is used");
    expect(financingProduct(file())).toBeUndefined();
    expect(promiseBy(file())).toBeUndefined();
  });
});
