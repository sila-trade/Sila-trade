import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { bankAsks, creditDetails, sellerInsures } from "@core/credit";
import { paperOf, stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { prepareBlockers, submitBlockers } from "@core/procedure";
import { permitsFirst, stepRank, stepsOf } from "@core/process";
import { govShare, seesDoc, toRelease, usersOf, viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The importer asks its bank for a credit with what the file already holds: the supplier's pro-forma, its own import
// licence and the credit's details. The bank asks for anything else it needs through its link; the importer's upload
// goes to it, and nobody else on the file sees the ask.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
// the broker takes on the shipment its client asked it to clear
const take = (id: string) => { const s = st.shipments.find((x) => x.id === id)!; if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, { org: s.awaitingBroker, person: Object.values(st.people).find((p) => p.org === s.awaitingBroker && !p.left)!.id }, id); return id; };
const open = (incoterm = "CFR Shuwaikh") => take(COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm,
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "paper",
}) as string);
// the supplier's pro-forma in, then the importer names its bank and asks for the credit with it
const asked = (incoterm?: string) => {
  const id = open(incoterm);
  COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA")!.key, pdf("pf"), "link", undefined, { number: "PI-1", currency: "USD", total: 30000 });
  const pf = item(id, "PROFORMA")!.doc!;
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [pf], [item(id, "LC")!.key]);
  const bank = file(id).bank!;
  const desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
  return { id, bank, desk };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true }); st = seed(AT); });

describe("goods that need an import permit before they ship, under a credit", () => {
  // live turkeys: PAAF's import permit, applied for with the proforma; the bank opens the credit against it
  const turkeys = () => take(COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "SA", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Dammam",
    codes: ["010512000000"], share: true, broker: "mirqab", payment: "lc", billKind: "swb",
  }) as string);

  it("the permit comes after the proforma and before the credit, in the importer's order and in the steps", () => {
    const id = turkeys();
    const permit = permitsFirst(file(id));
    expect(permit.map((i) => i.type)).toEqual(["PAAF"]);
    expect(stepRank(item(id, "PROFORMA")!)).toBeLessThan(stepRank(permit[0]));
    expect(stepRank(permit[0])).toBeLessThan(stepRank(item(id, "LC")!));
    const steps = stepsOf(file(id), Date.parse(AT)), keys = steps.map((x) => x.key);
    // the proforma in a step of its own, before the permit; the credit after it
    expect(keys.indexOf("proforma")).toBeLessThan(keys.indexOf("approvals"));
    expect(keys.indexOf("approvals")).toBeLessThan(keys.indexOf("credit"));
    expect(steps.find((x) => x.key === "proforma")!.items.map((i) => i.type)).toEqual(["PROFORMA"]);
    expect(steps.find((x) => x.key === "credit")!.items.map((i) => i.type)).not.toContain("PROFORMA");
    // the freight invoice goes with the carriage, not among the supplier's documents; the payment under the credit
    // shows after loading and before arrival even while no bank is named yet
    expect(steps.find((x) => x.key === "shipping")!.items.map((i) => i.type)).toContain("FREIGHT");
    expect(steps.find((x) => x.key === "supplier")!.items.map((i) => i.type)).not.toContain("FREIGHT");
    expect(file(id).bank).toBeUndefined();
    expect(keys.indexOf("shipping")).toBeLessThan(keys.indexOf("payment"));
    expect(steps.find((x) => x.key === "payment")!.who).toEqual(["ningbo"]);
  });

  it("the permit goes to the supplier: its country's certificate is issued to the permit's conditions", () => {
    const id = turkeys();
    expect(usersOf(st, file(id), "PAAF")).toContain("ningbo");
    COMMANDS.submitDocument(st, imp, id, item(id, "PAAF")!.key, pdf("paaf"), "member", undefined, { number: "PAAF-AH-26-2" });
    const permit = item(id, "PAAF")!.doc!;
    expect(seesDoc(st, file(id), "ningbo", permit) || toRelease(st, file(id)).some((r) => r.doc === permit && r.to.includes("ningbo"))).toBe(true);
  });

  it("asked before the permit is in, the file says so; once it is in, it goes to the bank with the request", () => {
    const id = turkeys();
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA")!.key, pdf("pf"), "link", undefined, { number: "PI-1", currency: "USD", total: 30000 });
    const pf = item(id, "PROFORMA")!.doc!;
    COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [pf], [item(id, "LC")!.key]);
    expect(file(id).wentAhead?.some((w) => w.step === "bank:permit" && w.open.some((o) => o.code === "no_permit"))).toBe(true);
    // another file: the permit first, then the credit
    const id2 = turkeys();
    COMMANDS.submitDocument(st, supplier, id2, item(id2, "PROFORMA")!.key, pdf("pf2"), "link", undefined, { number: "PI-2", currency: "USD", total: 30000 });
    COMMANDS.submitDocument(st, imp, id2, item(id2, "PAAF")!.key, pdf("paaf"), "member", undefined, { number: "PAAF-AH-26-1" });
    const permitDoc = item(id2, "PAAF")!.doc!;
    expect(permitDoc).toBeTruthy();
    COMMANDS.shareWithBank(st, imp, id2, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [item(id2, "PROFORMA")!.doc!], [item(id2, "LC")!.key]);
    expect(file(id2).wentAhead?.some((w) => w.step === "bank:permit")).toBeFalsy();
    expect(seesDoc(st, file(id2), file(id2).bank!, permitDoc)).toBe(true);
  });
});

describe("the request for a credit", () => {
  it("carries the pro-forma and the importer's import licence, and the licence goes nowhere else", () => {
    const { id, bank } = asked();
    const il = paperOf(st, "gulf", "IL")!;
    expect(seesDoc(st, file(id), bank, il.id)).toBe(true);
    expect(seesDoc(st, file(id), bank, item(id, "PROFORMA")!.doc!)).toBe(true);
    // not sent on to customs, the agencies or the supplier with the file's documents
    expect(toRelease(st, file(id)).some((r) => r.doc === il.id)).toBe(false);
    expect(govShare(st, file(id), "gulf").docs).not.toContain(il.id);
    expect(seesDoc(st, file(id), "ningbo", il.id)).toBe(false);
  });

  it("states the credit as the file has it, for the bank's form", () => {
    const { id } = asked();
    const rows = creditDetails(st, file(id));
    const row = (k: string) => rows.find((r) => r.k.en === k)?.v.en ?? "";
    expect(row("Applicant")).toMatch(/import licence IL-2026-118834/);
    expect(row("Amount")).toMatch(/^USD 30,000/);
    expect(row("Delivery terms")).toBe("CFR Shuwaikh (Incoterms 2020)");
    // the buyer insures under CFR, the policy to its bank in the bank's favour (the goods are its security)
    expect(row("Insurance")).toBe("By Gulf Horizon Trading; the policy to Sila Test Bank, in its favour");
    // under Murabaha the goods are the bank's while it owns them: insured for it
    file(id).financing = { kind: "murabaha", at: file(id).createdAt } as never;
    expect(creditDetails(st, file(id)).find((r) => r.k.en === "Insurance")?.v.en).toBe("By Gulf Horizon Trading for Sila Test Bank, while the bank owns the goods");
    // what the credit calls for is the beneficiary's, presented after shipment: not the import papers. The invoice states
    // each line's origin, so no certificate of origin (rice from India: no duty-free origin); rice is food, so its
    // packing list, for the batches and expiry (Customs Instruction 43/2024; the owner, 31 October)
    expect(row("Documents to call for")).toMatch(/ presents them after shipment: Commercial invoice stating each line's origin; packing list; bill of lading to the order of Sila Test Bank$/);
    // no bank on the pro-forma: no row made up
    expect(row("Beneficiary's bank (advising bank)")).toBe("");
  });

  it("lists the goods the pro-forma offers, with the file's codes and origin, and says an eBL is presented electronically", () => {
    const id = open();
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA")!.key, pdf("pf"), "link", undefined, { number: "PI-2", currency: "USD", total: 30000,
      lines: [{ desc: { en: "Basmati rice, 1121 steam", ar: "أرز بسمتي 1121" }, hs: "", qty: 500, unit: "bag", unitPrice: 60, value: 30000, origin: "", packages: 0, netKg: 0, grossKg: 0 }] } as never);
    // the pro-forma gives neither the code nor the origin: the file's stand in (TRADE-FLOWS S3)
    const goods = creditDetails(st, file(id)).filter((r) => r.k.en === "Goods").map((r) => r.v.en);
    expect(goods).toHaveLength(1);
    expect(goods[0]).toBe("Basmati rice, 1121 steam · HS 100630000000 · 500 bag at USD 60 · origin India");
    // an eBL is presented electronically, so the credit says so in its rules (eUCP 2.1)
    expect(creditDetails(st, file(id)).find((r) => r.k.en === "Applicable rules (field 40E)")).toBeUndefined();
    file(id).billKind = "ebl";
    expect(creditDetails(st, file(id)).find((r) => r.k.en === "Applicable rules (field 40E)")?.v.en)
      .toBe("EUCP LATEST VERSION: the bill of lading is an eBL, presented electronically");
  });

  it("names the beneficiary's bank as its pro-forma states it: where the credit is advised and paid", () => {
    const { id } = asked();
    Object.assign(st.docs[item(id, "PROFORMA")!.doc!], { payBank: "Ningbo Commercial Bank", payBic: "nbcbcnbn", payAccount: "CN-0012-3456-7890" });
    const rows = creditDetails(st, file(id));
    expect(rows.find((r) => r.k.en === "Beneficiary's bank (advising bank)")?.v.en).toBe("Ningbo Commercial Bank · SWIFT NBCBCNBN · account CN-0012-3456-7890");
  });
});

describe("the bank asks the importer for documents", () => {
  it("puts them on the importer's list, sends each to the bank as it is uploaded, and keeps the ask between them", () => {
    const { id, bank, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["INSPOL"]);
    const ask = file(id).checklist.find((i) => i.askedBy === bank)!;
    expect(ask).toMatchObject({ type: "INSPOL", owner: "gulf", addedBy: "bank", state: "to_submit" });
    // the supplier and the broker don't see what the bank asked of the importer
    for (const org of ["ningbo", "mirqab"]) expect(viewFor(st, org).shipments.find((s) => s.id === id)?.checklist.some((i) => i.askedBy) ?? false).toBe(false);
    expect(viewFor(st, bank).shipments.find((s) => s.id === id)!.checklist.some((i) => i.askedBy === bank)).toBe(true);
    COMMANDS.submitDocument(st, imp, id, ask.key, pdf("ins"), "member", undefined, { number: "POL-77" });
    expect(seesDoc(st, file(id), bank, file(id).checklist.find((i) => i.key === ask.key)!.doc!)).toBe(true);
  });

  it("sits with the credit in the importer's steps, not among the supplier's documents, and doesn't hold the supplier back", () => {
    const { id, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["CONTRACT", "PO"]);
    const lc = item(id, "LC")!;
    COMMANDS.submitDocument(st, desk, id, lc.key, pdf("lc"), "link", undefined, { number: "LC-1", currency: "USD", total: 30000 });
    const steps = stepsOf(file(id), Date.parse(AT));
    const of = (k: string) => steps.find((x) => x.key === k)!.items.map((i) => i.type);
    // (rice needs PAAF's import permit: the proforma it is applied for with has a step of its own, before it)
    expect(of("proforma")).toEqual(["PROFORMA"]);
    expect(of("credit")).toEqual(expect.arrayContaining(["LC", "CONTRACT", "PO"]));
    expect(of("supplier")).not.toContain("CONTRACT");
    expect(of("supplier")).not.toContain("PO");
    // the credit is in: the supplier's step is under way, whatever the bank still waits for from the importer
    expect(steps.find((x) => x.key === "supplier")!.state).not.toBe("upcoming");
    // and the credit's own step is done: the bank's asks stay listed, but hold nothing
    expect(steps.find((x) => x.key === "credit")!.state).toBe("done");
  });

  it("never holds the declaration: a file with everything in but the bank's asks is ready to declare, once the bank releases the documents", () => {
    const { id, desk, bank } = asked();
    COMMANDS.askImporter(st, desk, id, ["CONTRACT", "PO"]);
    const all = { ...file(id), checklist: file(id).checklist.map((i) => (i.askedBy ? i : { ...i, state: "checked" as const })) };
    expect(all.checklist.filter((i) => i.state !== "checked").map((i) => i.type).sort()).toEqual(["CONTRACT", "PO"]);
    expect(stage(all)).toBe("ready");
    // the documents reach the importer from its bank, once honoured and settled: the declaration follows that
    expect(stepsOf(all, Date.parse(AT)).find((x) => x.key === "declaration")!.state).toBe("upcoming");
    const released = [{ id: "BS-1", shipment: id, to: bank, presentedAt: AT, acts: [{ kind: "complying" as const, ref: "R-1", at: AT, by: "p" }, { kind: "released" as const, ref: "R-2", at: AT, by: "p" }] }];
    expect(stepsOf(all, Date.parse(AT), true, released).find((x) => x.key === "declaration")!.state).toBe("now");
    // anything else still out does hold it
    const short = { ...all, checklist: all.checklist.map((i) => (i.type === "INV" ? { ...i, state: "to_submit" as const } : i)) };
    expect(stage(short)).not.toBe("ready");
  });

  it("follows the payment under the credit: the supplier presents once its documents and the bill are in, then the bank decides", () => {
    const { id, bank } = asked();
    const at = (s: ReturnType<typeof file>) => stepsOf(s, Date.parse(AT), true, sets).find((x) => x.key === "payment")!;
    let sets: Parameters<typeof stepsOf>[3] = [];
    expect(at(file(id))).toMatchObject({ state: "upcoming", who: ["ningbo", bank], items: [] });
    // everything in: the supplier's turn to present
    const all = { ...file(id), checklist: file(id).checklist.map((i) => ({ ...i, state: "checked" as const })) };
    expect(at(all).state).toBe("now");
    // presented: the bank's turn; honoured and released: done
    sets = [{ id: "BS-1", shipment: id, to: bank, presentedAt: "2026-10-20T08:00:00.000Z", acts: [] }];
    expect(at(all)).toMatchObject({ state: "now", when: "2026-10-20T08:00:00.000Z" });
    sets = [{ ...sets[0], acts: [{ kind: "complying", ref: "R-1", at: "2026-10-22T08:00:00.000Z", by: "p" }, { kind: "released", ref: "R-2", at: "2026-10-22T09:00:00.000Z", by: "p" }] }];
    expect(at(all).state).toBe("done");
    // a file paid on open account has no such step
    expect(stepsOf({ ...all, payment: "open" }, Date.parse(AT), true, sets).some((x) => x.key === "payment")).toBe(false);
  });

  it("offers only what fits the file: insurance where the buyer insures, and the deal's papers", () => {
    const { id: cfr } = asked();
    expect(bankAsks(st, file(cfr)).map((x) => x.type)).toEqual(["INSPOL", "CONTRACT", "PO"]);
    expect(sellerInsures(st, file(cfr))).toBeUndefined();
    // under CIF the seller insures and presents the certificate: the importer isn't asked for insurance
    const { id: cif, desk } = asked("CIF Shuwaikh");
    expect(bankAsks(st, file(cif)).map((x) => x.type)).toEqual(["CONTRACT", "PO"]);
    expect(sellerInsures(st, file(cif))?.en).toMatch(/insures the goods under CIF/);
    // its certificate is among the documents the credit calls for, not a field of the applicant's
    const rows = creditDetails(st, file(cif));
    expect(rows.some((r) => r.k.en === "Insurance")).toBe(false);
    expect(rows.find((r) => r.k.en === "Documents to call for")!.v.en).toMatch(/insurance certificate for at least 110% of the CIF value/);
    expect(() => COMMANDS.askImporter(st, desk, cif, ["INSPOL"])).toThrow(expect.objectContaining({ code: "not_askable" }));
    expect(() => COMMANDS.askImporter(st, desk, cif, ["PAAF"])).toThrow(expect.objectContaining({ code: "not_askable" }));
  });

  it("says what is still out when the bank issues its credit, without stopping it, and keeps the ask from the broker", () => {
    const { id, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["INSPOL"]);
    expect(file(id).checklist.find((i) => i.askedBy)!.askedAt).toBeTruthy();
    const lc = item(id, "LC")!;
    const open = submitBlockers(st, file(id), desk, lc);
    expect(open.find((x) => x.code === "asks_open")).toMatchObject({ flag: true });
    expect(open.some((x) => !x.flag)).toBe(false);
    const before = prepareBlockers(st, file(id), { org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab")!.id });
    expect(before.some((x) => x.code === "missing")).toBe(true);
    expect(before.some((x) => /for Sila Test Bank/.test(x.reason.en))).toBe(false);
  });

  it("is the importer's bank's alone, and only what the list offers", () => {
    const { id, desk } = asked();
    expect(() => COMMANDS.askImporter(st, supplier, id, ["INSPOL"])).toThrow(expect.objectContaining({ code: "not_the_bank" }));
    expect(() => COMMANDS.askImporter(st, desk, id, ["INV"])).toThrow(expect.objectContaining({ code: "not_askable" }));
    // a collection's bank asks the importer too: its own asks, which never hold the file
    file(id).payment = "cad";
    COMMANDS.askImporter(st, desk, id, ["PO"]);
    expect(file(id).checklist.some((i) => i.askedBy === desk.org && i.type === "PO" && i.owner === file(id).importer)).toBe(true);
    file(id).payment = "lc";
    COMMANDS.askImporter(st, desk, id, ["CONTRACT"]);
    expect(() => COMMANDS.askImporter(st, desk, id, ["CONTRACT"])).toThrow(expect.objectContaining({ code: "already_asked" }));
  });
});
