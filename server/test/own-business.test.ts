import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { renderBi } from "@core/msg";
import { roleOn } from "@core/parties-card";
import { seed } from "@core/seed";
import { sheetWords } from "@core/sheet-words";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { leadWords } from "@core/workflow/act-words";
import { dueFrom } from "@core/bank";
import { FORM } from "./form";
import { emptyForm, wizardModel, wizardUiFor } from "@core/wizard-page";
import { supplierChoices } from "@core/engine";
import { planFor } from "@core/plan";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A party's page shows its own business (A to Z audit B8): each company reads its own role, its own steps and what is
// owed to it, never another party's open steps or the importer's seat taken for its name.

const AT = "2026-10-01T09:00:00.000Z";
const broker = { org: "mirqab", person: "p-mona" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

/** A client off Sila the broker recorded from its authorization, and a file the broker opened for it. */
const offSila = () => {
  const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", nameAr: "شركة الريان للتجارة العامة", cr: "561207", licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734",
    authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
  const id = COMMANDS.createShipment(st, broker, { ...FILE, importer: client }) as string;
  COMMANDS.nameSupplier(st, broker, id, "ningbo");
  return { client, s: file(id) };
};

describe("a client off Sila's file, as its broker and everyone else reads it", () => {
  it("names the client the importer and the brokerage its customs broker, to every reader (t5-02)", () => {
    const { client, s } = offSila();
    expect(s.clientOff).toBeTruthy();
    expect(roleOn(st, s, "mirqab").en).toBe("Customs broker");
    expect(roleOn(st, s, client).en).toBe("Importer");
  });

  it("tells the broker the client's open documents are its own step, never to wait for the client (t5-07)", () => {
    const { client, s } = offSila();
    const row = s.checklist.find((i) => i.owner === client && i.type !== "MANDATE" && i.state === "to_submit")!;
    expect(row, s.checklist.map((i) => `${i.type}:${i.owner}:${i.state}`).join(" ")).toBeDefined();
    const w = sheetWords(st, s, row, broker, Date.parse(AT));
    expect(w.now?.en).toMatch(/^Your step/);
    // sent back for correction, the correction is its own too
    Object.assign(row, { state: "needs_correction", reason: "Wrong freight", returnedBy: "mirqab", returnedAt: AT });
    const back = sheetWords(st, s, row, broker, Date.parse(AT));
    expect(back.now?.en).toBe("Returned to you. Send a corrected version.");
    expect(JSON.stringify(back)).not.toMatch(/nothing for you to do/);
    // (the lead already said so: the act falls to the broker, the client not being on Sila)
    const v = viewFor(st, "mirqab"), vs = v.shipments.find((x) => x.id === s.id)!;
    expect(renderBi(leadWords(v, vs, Date.parse(AT), "mirqab").title, { st: v }).en).toMatch(/^Correct the /);
  });
});

describe("a brokerage only asked to take a file on (t4-14)", () => {
  it("hears its request alone, never the file's progress, until it accepts", () => {
    const imp = { org: "gulf", person: "p-fatima" };
    const id = COMMANDS.createShipment(st, imp, { ...FILE, exporter: "ningbo", broker: "mirqab" }) as string;
    expect(file(id).awaitingBroker).toBe("mirqab");
    const before = st.notices.length, mails = st.mails.length;
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, true);
    const told = [...st.notices.slice(0, st.notices.length - before), ...st.mails.slice(0, st.mails.length - mails)].filter((n) => ("org" in n ? n.org : n.to) === "mirqab");
    expect(told.map((n) => ("title" in n ? n.title.en : n.subject.en))).toEqual([]);
    // the importer still hears it
    expect(st.notices.slice(0, st.notices.length - before).some((n) => n.org === "gulf")).toBe(true);
  });
});

describe("the collecting bank's page: its collection, not the agencies' (ws3-04, ws3-14, ws3-15)", () => {
  const FILE15 = "SF-26-0415", seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, kap = { org: "kap", person: "" };
  const itemOf = (t: string) => file(FILE15).checklist.find((i) => i.type === t)!;
  const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
  const planOf = (org: string) => {
    const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE15)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
    return planFor(s, { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, Date.parse(AT), words as never);
  };
  // (a D/P collection presented to Qibla Bank, its advice sent to the importer)
  const presented = () => {
    Object.assign(file(FILE15), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
    COMMANDS.answerCollection(st, bank, FILE15, true, "QB-COL");
    COMMANDS.setCollectionTerms(st, seller, FILE15, { account: "TH12", charges: "drawer", protest: false, onUnpaid: "hold" });
    const set = COMMANDS.makeBankSet(st, seller, FILE15, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE15, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE15, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE15, set, undefined, { number: "PAY-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    return set;
  };

  it("the importer's refusal, with its reason, is on the bank's step that records the documents unpaid (ws3-14)", () => {
    const set = presented();
    kap.person = Object.values(st.people).find((p) => p.org === "kap" && !p.left)!.id;
    COMMANDS.refuseCollection(st, kap, FILE15, set, "The goods were not as ordered");
    const p = planOf("qibla");
    expect(p?.title).toMatch(/unpaid/);
    expect(p?.body).toMatch(/refused to pay on .+: The goods were not as ordered\./);
  });
});

describe("the collecting bank's lead and its steps taken past something open (ws3-04, ws3-15)", () => {
  beforeEach(() => { setEnv({ now: () => Date.parse(AT), fabricate: false, sandbox: true }); });
  const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
  const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
  it("names only the documents the collection calls for, and none of the importer's permits", () => {
    const imp = { org: "gulf", person: "p-fatima" }, supplier = seat("ningbo");
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["100630000000"], share: true, payment: "cad", collection: "dp", billKind: "swb" } as never) as string;
    const s = file(id);
    FORM.submitDocument(st, supplier, id, s.checklist.find((i) => i.type === "PROFORMA")!.key, pdf("P"), "link", undefined, { number: "PI-1", date: AT.slice(0, 10), currency: "USD", total: 30000 });
    COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" });
    const bank = s.bank!; st.orgs[bank].verified = "verified";
    COMMANDS.setCollectionTerms(st, supplier, id, { account: "IN12", charges: "drawer", protest: false, onUnpaid: "hold" } as never);
    COMMANDS.answerCollection(st, seat(bank), id, true, "C-1");
    // the supplier sends what it can: a certificate made from the importer's permit, before the permit is in
    for (const i of s.checklist.filter((x) => x.owner === "ningbo" && x.state === "to_submit" && !["BL", "INV"].includes(x.type))) FORM.submitDocument(st, supplier, id, i.key, pdf(i.type), "link", undefined, { number: `${i.type}-1`, currency: "USD", total: 30000 });
    expect(s.wentAhead?.map((w) => w.step)).toContain("submit:PHYTO");
    const v = viewFor(st, bank), vs = v.shipments.find((x) => x.id === id)!;
    const lead = leadWords(v, vs, Date.parse(AT), bank);
    const body = renderBi(lead.body!, { st: v }).en;
    // (what it still waits for from the seller is what it collects; the importer's own permits aren't its business)
    expect(body).toMatch(/commercial invoice/);
    expect(body).not.toMatch(/Also waiting for/);
    // (the certificate sent before the importer's permit: the importer's side reads it, the bank doesn't)
    expect((vs.wentAhead ?? []).map((w) => w.step)).not.toContain("submit:PHYTO");
    expect((viewFor(st, "gulf").shipments.find((x) => x.id === id)!.wentAhead ?? []).map((w) => w.step)).toContain("submit:PHYTO");
  });
});

describe("the broker's new file for its client (t5-08)", () => {
  it("names a client on Sila for what the client gives, and its appointment; for a client off Sila it does the client's part", () => {
    const sup = supplierChoices(st, "gulf").find((o) => o.country === "CN")!;
    const f = { ...emptyForm(), exporter: sup.id, codes: ["100630000000"], mode: "sea", incoterm: "CIF", payment: "open", bill: "paper", post: "shuwaikh" } as never;
    const m = wizardModel(st, "gulf", f, "", undefined, "mirqab");
    const theirs = m.checklist.filter((i) => i.owner === "gulf" && i.type !== "MANDATE");
    expect(theirs.length).toBeGreaterThan(0);
    for (const i of theirs) expect(m.senderOfDraft(i)).toEqual({ org: "gulf" });
    expect(wizardUiFor(st, "gulf", "mirqab").coveredByYourAppointmentOf.en).toBe("Covered by your client's authorization, signed in Sila, to");
    // the importer's own form: its documents are its own
    const own = wizardModel(st, "gulf", f, "", undefined, "gulf");
    expect(own.senderOfDraft(theirs[0])).toEqual({ you: true });
    expect(wizardUiFor(st, "gulf", "gulf").coveredByYourAppointmentOf.en).toBe("Authorized for this shipment as the file opens:");
    // a client off Sila: the broker does its part, under its authorization signed outside Sila
    const { client } = offSila();
    expect(wizardUiFor(st, client, "mirqab").coveredByYourAppointmentOf.en).toBe("Covered by your client's authorization to");
    const off = wizardModel(st, client, f, "", undefined, "mirqab");
    const row = off.checklist.find((i) => i.owner === client && i.type !== "MANDATE")!;
    expect(off.senderOfDraft(row)).toEqual({ you: true });
  });
});
