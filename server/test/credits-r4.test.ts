import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { creditDetails } from "@core/credit";
import { searchTariff } from "@core/tariff";
import { ownFilePage } from "@core/own-page";
import { partyFilePage } from "@core/file-page";
import { collectionTermsLine } from "@core/bank-words";
import { itemFor } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// The credits (audit R4.3): a bank's own document is the bank's to put on the file (ACT-001).

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0418";
const imp = { org: "gulf", person: "p-fatima" }, clerk = { org: "mirqab", person: "p-mona" };
const BANK = { name: "Burgan Bank", email: "tf@burgan.example", country: "KW" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const credit = () => file().checklist.find((i) => i.type === "LC")!;
const LC = { number: "LC-26-0001", date: "2026-09-30", currency: "USD", total: 10000, latestShipment: "2026-11-10", validUntil: "2026-12-10" };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); st = seed(AT); setEnv({ fabricate: false });
  const s = file();
  s.payment = "lc";
  s.checklist.push(itemFor(st.rules.find((r) => r.id === "P-LC")!, s));
  const sent = s.checklist.find((i) => i.doc && i.type !== "MANDATE")!.doc!;
  COMMANDS.nameBank(st, imp, FILE, BANK);
  COMMANDS.shareWithBank(st, imp, FILE, BANK, [sent], [credit().key]);
});
const add = (a: { org: string; person: string }) => () => FORM.submitDocument(st, a, FILE, credit().key, { name: "lc.pdf", size: 1000 }, "member", undefined, LC);

describe("a bank's own document", () => {
  it("the broker never adds the credit in the issuing bank's place (ACT-001)", () => {
    expect(add(clerk)).toThrow(expect.objectContaining({ code: "not_yours" }));
  });

  it("the importer adds it only while the bank works outside Sila", () => {
    const bank = credit().owner!;
    // the bank joined: it opened its request
    st.orgs[bank].member = true;
    expect(add(imp)).toThrow(expect.objectContaining({ code: "not_yours" }));
    st.orgs[bank].member = false;
    for (const r of st.requests) if (r.to === bank) delete (r as { opened?: unknown }).opened;
    expect(add(imp)).not.toThrow();
  });
});

describe("an eBL's title moves only as the rules let it (CR5-004, CR5-005)", () => {
  const withEbl = () => {
    const doc = Object.values(st.docs).find((d) => !!d.ebl)!;
    const s = st.shipments.find((x) => x.id === doc.shipment)!;
    doc.ebl!.state = "active"; doc.ebl!.holder = s.importer;
    // (the holder verified for eBLs: the moves are its to make, but for the rule under test)
    st.orgs[s.importer].verified = "verified"; delete (st.orgs[s.importer] as { kyb?: unknown }).kyb;
    return { s, doc, me: { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id } };
  };

  it("no move of title while an amendment is asked: to paper, or to another platform", () => {
    const { s, doc, me } = withEbl();
    s.bl!.amend = { at: AT, by: me.person, what: "consignee" } as never;
    expect(() => COMMANDS.eblToPaper(st, me, s.id, doc.id)).toThrow(expect.objectContaining({ code: "amendment_open" }));
    expect(() => COMMANDS.sendEblAway(st, me, s.id, doc.id, { name: "Wave Trade Bank", platform: "WAVE", code: "wtb", codeList: "WAVE" })).toThrow(expect.objectContaining({ code: "amendment_open" }));
  });

  it("an eBL from another platform is surrendered for delivery on the same terms as one in Sila", () => {
    const { s, doc, me } = withEbl();
    doc.ebl!.dcsa = { carrier: { name: "Ocean Line", platform: "WAVE", code: "ocl", codeList: "WAVE" } } as never;
    s.bl!.amend = { at: AT, by: me.person, what: "consignee" } as never;
    expect(() => COMMANDS.surrenderElsewhere(st, me, s.id, doc.id)).toThrow(expect.objectContaining({ code: "amendment_open" }));
  });
});

describe("a bank's side of a file", () => {
  it("a bank can't close its account while its credit still runs on a file (CR12-010)", () => {
    const s = st.shipments.find((x) => x.bank === "qibla" && x.payment === "lc" && !x.cancelled)!;
    expect(s, "a credit Qibla Bank issued").toBeDefined();
    expect(() => COMMANDS.closeCompany(st, { org: "qibla", person: "p-dalal" })).toThrow(expect.objectContaining({ code: "files_in_progress" }));
  });

  it("the collection instruction says it is subject to URC 522 (INT-008)", () => {
    const s = st.shipments.find((x) => x.payment === "cad")!;
    s.collectionTerms = { account: "KW81 CBKU 0000 0000 0000 1234 5601 01", charges: "drawee", protest: false, onUnpaid: "hold", at: AT, by: "p-emre" } as never;
    const line = collectionTermsLine(s)!;
    expect(line.en).toMatch(/Subject to the ICC Uniform Rules for Collections \(URC 522\)\.$/);
    expect(line.ar).toMatch(/URC 522/);
  });
});

describe("the file's payment account (CR8-005)", () => {
  const setUp = () => {
    const s = st.shipments.find((x) => x.payment === "cad" && !x.cancelled && !(st.bankSets ?? []).some((b) => b.shipment === x.id && b.presentedAt))!;
    const o = st.orgs[s.exporter!], seller = { org: o.id, person: Object.values(st.people).find((p) => p.org === o.id)!.id };
    o.kyb = { ...(o.kyb ?? {}), checks: { ...(o.kyb?.checks ?? {}), bank: { state: "ok" } }, given: { ...(o.kyb?.given ?? {}), iban: "TH11ACCOUNTONE" },
      accounts: [{ iban: "TH22ACCOUNTTWO", check: { state: "ok" } }] } as never;
    s.sellerAccount = "TH11ACCOUNTONE";
    s.collectionTerms = { account: "TH11ACCOUNTONE", charges: "drawee", protest: false, onUnpaid: "hold", at: AT, by: seller.person } as never;
    return { s, seller };
  };

  it("another account for the file changes the instruction with it, and the importer hears", () => {
    const { s, seller } = setUp();
    const before = st.notices.filter((n) => n.org === s.importer).length;
    COMMANDS.pickAccount(st, seller, s.id, "TH22ACCOUNTTWO");
    expect([s.sellerAccount, s.collectionTerms!.account]).toEqual(["TH22ACCOUNTTWO", "TH22ACCOUNTTWO"]);
    const told = st.notices.filter((n) => n.org === s.importer).slice(0, st.notices.filter((n) => n.org === s.importer).length - before);
    expect(told.length).toBeGreaterThan(0);
    expect(st.notices.some((n) => n.org === s.importer && /named another account for this file's payments/.test(n.title.en))).toBe(true);
  });

  it("refused on a cancelled file", () => {
    const { s, seller } = setUp();
    s.cancelled = { at: AT, by: "p-fatima", reason: { en: "x", ar: "x" } };
    expect(() => COMMANDS.pickAccount(st, seller, s.id, "TH22ACCOUNTTWO")).toThrow(expect.objectContaining({ code: "cancelled" }));
  });
});

describe("an issued credit governs the delivery terms (SCN-002)", () => {
  it("the importer can't change them on the file: the credit is amended, and they change with it", () => {
    const s = file2("SF-26-0415");
    const kap = { org: "kap", person: Object.values(st.people).find((p) => p.org === "kap")!.id };
    expect(() => COMMANDS.correctDetails(st, kap, s.id, { terms: { rule: "CIF" } })).toThrow(expect.objectContaining({ code: "credit_issued" }));
  });
});
const file2 = (id: string) => st.shipments.find((s) => s.id === id)!;

describe("the credit's cancellation where each party works (RUN-005)", () => {
  it("the importer's and the beneficiary's pages carry it to answer, and drop it once the bank records the outcome", () => {
    const s = file2("SF-26-0415"), kap = { org: "kap", person: "p-kap" }, siam = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
    // (the importer asked its bank to cancel the credit, closing the file: cancelShipment's own record)
    s.creditCancel = { reason: { en: "The buyer's order fell through", ar: "أُلغي طلب المشتري" }, at: AT, by: kap.person } as never;
    expect(s.creditCancel).toBeDefined();
    const own = () => ownFilePage(st, s, "kap", kap).overview.find((x) => x.id === "the credit's cancellation");
    expect(own()?.shown).toBe(true);
    COMMANDS.sendCreditCancel(st, bank, s.id, "QB-CAN-1");
    const seller = () => partyFilePage(st, s, "siam", siam).find((x) => x.id === "the credit's cancellation");
    expect(seller()?.card).toBeDefined();
    COMMANDS.recordCreditCancel(st, bank, s.id, false, "QB-CAN-1");
    expect(own()?.shown).toBe(false);
    expect(seller()?.card).toBeUndefined();
  });
});

describe("the credit application's documents (OD-52)", () => {
  it("offers the other documents the file asks of the seller, for the bank to call for or not", () => {
    const code = searchTariff("020442").map((l) => l.code).find((c) => c.length === 12)!;
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "AU", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: [code], share: true, payment: "lc", billKind: "paper" }) as string;
    const s = file2(id);
    const row = creditDetails(st, s).find((r) => /for the bank to call for or not/.test(r.k.en));
    expect(row?.v.en).toMatch(/[Hh]alal/);
  });
});

describe("the seller's standing consent to presentation (OD-13)", () => {
  it("is recorded once, with its first own document on a file paid through banks", () => {
    const s = file();
    delete s.presentConsent;
    const item = s.checklist.find((i) => i.owner === s.exporter && !i.doc && ["PL", "COO", "WEIGHT"].includes(i.type)) ?? s.checklist.find((i) => i.owner === s.exporter && i.type === "INV")!;
    FORM.submitDocument(st, { org: s.exporter!, person: Object.values(st.people).find((p) => p.org === s.exporter)!.id }, s.id, item.key, { name: "pl.pdf", size: 1000 }, "link", undefined, {});
    expect(s.presentConsent).toBeDefined();
    expect(s.events.filter((h) => /consented to Sila presenting its documents to the bank under the credit/.test(h.action.en))).toHaveLength(1);
  });
});

describe("EXW paid through the banks (OD-48, INT-004)", () => {
  it("the credit's draft doesn't ask the seller for a transport document its buyer's carrier issues", () => {
    const s = file(), docs = () => creditDetails(st, s).find((r) => r.k.en === "Documents to call for")!.v.en;
    expect(docs()).toMatch(/bill of lading/i);
    s.incoterm = "EXW Ningbo";
    expect(docs()).not.toMatch(/bill of lading/i);
    expect(docs()).toMatch(/invoice/i);
  });
});
