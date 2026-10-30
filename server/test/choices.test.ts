import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { proformaPending } from "@core/bank";
import { stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { originalsOwed } from "@core/originals";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Every choice on a file, made by the party that makes it in practice and corrected after opening
// (docs/build/WORKFLOW-GAPS.md §6): how the goods travel (the mode and post, bulk on a chartered vessel, one multimodal
// bill by road), the telex release, drawing under a credit already issued, the payment to and from no commercial value,
// the country of origin, and leaving the clearance to another party.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const keyOf = (id: string, t: string) => item(id, t)!.key;
const asked = (id: string, org: string) => st.requests.filter((r) => r.shipment === id && r.to === org && r.state === "open").flatMap((r) => r.keys);
const personOf = (org: string) => Object.values(st.people).find((p) => p.org === org && !p.left)!.id;
const as = (org: string) => ({ org, person: personOf(org) });
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };
const open = (more: Partial<NewShipment> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
  codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30", ...more,
} as NewShipment) as string;
const proforma = (id: string) => COMMANDS.submitDocument(st, sup, id, keyOf(id, "PROFORMA"), pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", total: 9000 });
const told = (org: string, re: RegExp) => [...st.notices.filter((n) => n.org === org).map((n) => `${n.title.en} ${n.body.en}`), ...st.mails.filter((m) => m.to === org).map((m) => m.subject.en)].some((t) => re.test(t));

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); st.orgs.qibla = { ...st.orgs.qibla, member: true }; });

describe("how the goods travel, after opening", () => {
  it("bulk: under C terms the seller charters, and says so from its link; the bill and the weight certificate follow, its request with them", () => {
    const id = open();
    proforma(id);
    expect(asked(id, "ningbo")).toContain(keyOf(id, "PL"));
    COMMANDS.setCarriage(st, sup, id, { bulk: true });
    expect(file(id).bulk).toBe(true);
    expect(item(id, "BL")?.label.en).toBe("Charter party bill of lading");
    expect(item(id, "PL")).toBeUndefined();
    expect(item(id, "WEIGHT")).toMatchObject({ owner: "ningbo" });
    expect(asked(id, "ningbo")).toContain(keyOf(id, "WEIGHT"));
    expect(asked(id, "ningbo")).not.toContain("PL");
    expect(told("gulf", /In bulk on a chartered vessel/)).toBe(true);
    // and back into containers, by the importer
    COMMANDS.setCarriage(st, imp, id, { bulk: false });
    expect(file(id).bulk).toBeUndefined();
    expect(item(id, "PL")).toBeDefined();
    expect(item(id, "WEIGHT")).toBeUndefined();
    expect(item(id, "BL")?.label.en).toBe("Bill of lading");
  });

  it("terms that name the arrival as the post did follow the post; a place the parties named stays", () => {
    const id = open({ incoterm: "CPT Shuwaikh Port" });
    COMMANDS.setCarriage(st, imp, id, { mode: "air", post: "airport" });
    expect(file(id)).toMatchObject({ incoterm: "CPT Kuwait International Airport", termsCode: "KWKWI" });
    expect(file(id).events.some((e) => /Terms: CPT Shuwaikh Port → CPT Kuwait International Airport/.test(e.action.en))).toBe(true);
    const other = open({ incoterm: "CPT Sulaibiya" });
    COMMANDS.setCarriage(st, imp, other, { mode: "air", post: "airport" });
    expect(file(other).incoterm).toBe("CPT Sulaibiya");
  });

  it("under F terms the buyer charters: the seller can't say so; nobody changes it once the bill is in", () => {
    const id = open({ incoterm: "FOB Ningbo" });
    expect(refusal(() => COMMANDS.setCarriage(st, sup, id, { bulk: true }))).toBe("not_yours");
    // a bulk cargo goes under a paper bill
    COMMANDS.correctDetails(st, imp, id, { billKind: "swb" });
    expect(refusal(() => COMMANDS.setCarriage(st, imp, id, { bulk: true }))).toBe("bulk_paper");
    COMMANDS.correctDetails(st, imp, id, { billKind: "paper" });
    COMMANDS.setCarriage(st, imp, id, { bulk: true });
    const bl = item(id, "BL")!;
    COMMANDS.submitDocument(st, as(bl.owner), id, bl.key, pdf("cpbl"), "link", undefined, { number: "CP-1", date: "2026-09-30", vessel: "MV Gulf Harvest", voyage: "12", consignee: "gulf", grossKg: 24_800_000 });
    expect(refusal(() => COMMANDS.setCarriage(st, imp, id, { bulk: false }))).toBe("transport_in");
  });

  it("one multimodal bill: the forwarder that issues the transport document says so from its link", () => {
    const id = open({ mode: "land", post: "nuwaiseeb", incoterm: "FCA Ningbo", forwarder: "wafra", billKind: undefined });
    expect(item(id, "CMR")).toMatchObject({ owner: "wafra" });
    COMMANDS.setCarriage(st, as("wafra"), id, { multimodal: true });
    expect(file(id).multimodal).toBe(true);
    expect(item(id, "CMR")).toBeUndefined();
    expect(item(id, "FBL")).toMatchObject({ owner: "wafra" });
    // (a sea file has no road leg)
    const sea = open();
    expect(refusal(() => COMMANDS.setCarriage(st, imp, sea, { multimodal: true }))).toBe("multimodal_road");
    // the supplier under F terms doesn't book it
    expect(refusal(() => COMMANDS.setCarriage(st, sup, id, { multimodal: false }))).toBe("not_yours");
  });

  it("the mode and the post: the importer moves the goods from sea to air before the bill is in", () => {
    const id = open({ incoterm: "CPT Kuwait" });
    proforma(id);
    COMMANDS.setCarriage(st, imp, id, { mode: "air", post: "airport" });
    const s = file(id);
    expect(s).toMatchObject({ mode: "air", post: "airport" });
    expect(s.billKind).toBeUndefined();
    expect(item(id, "BL")).toBeUndefined();
    expect(item(id, "AWB")).toMatchObject({ owner: "ningbo" });
    expect(asked(id, "ningbo")).toContain(keyOf(id, "AWB"));
    expect(asked(id, "ningbo")).not.toContain("BL");
    expect(item(id, "DO")).toBeDefined();
    // the post fits the mode; a rule for the sea alone keeps the goods at sea; the supplier doesn't change the mode
    expect(refusal(() => COMMANDS.setCarriage(st, imp, id, { mode: "sea", post: "airport" }))).toBe("post_mode");
    const cif = open({ incoterm: "CIF Shuwaikh" });
    expect(refusal(() => COMMANDS.setCarriage(st, imp, cif, { mode: "air", post: "airport" }))).toBe("terms_by_sea");
    expect(refusal(() => COMMANDS.setCarriage(st, sup, id, { mode: "sea", post: "shuwaikh" }))).toBe("not_yours");
  });

  it("under a credit already in, the transport document is the credit's: it changes by an amendment", () => {
    const id = open({ payment: "lc", incoterm: "CIF Shuwaikh" });
    COMMANDS.shareWithBank(st, imp, id, "qibla", [], [keyOf(id, "LC")]);
    COMMANDS.submitDocument(st, as(file(id).bank!), id, keyOf(id, "LC"), pdf("lc"), "link", undefined, { number: "ILC-1", currency: "USD", total: 9000, validUntil: "2027-04-30" });
    expect(refusal(() => COMMANDS.setCarriage(st, imp, id, { bulk: true }))).toBe("credit_in");
  });
});

describe("the telex release, after opening", () => {
  it("the importer agrees it with the supplier before the bill is in, and can withdraw it", () => {
    const id = open();
    COMMANDS.correctDetails(st, imp, id, { telex: true });
    expect(file(id).originals).toEqual({ how: "telex" });
    COMMANDS.correctDetails(st, imp, id, { telex: false });
    expect(file(id).originals).toBeUndefined();
    // not where a bank holds title through the bill
    const lc = open({ payment: "lc" });
    expect(refusal(() => COMMANDS.correctDetails(st, imp, lc, { telex: true }))).toBe("telex_banks");
  });

  it("the holder of the originals has the bill released by telex at release, in place of a courier", () => {
    const id = open();
    proforma(id);
    const bl = item(id, "BL")!;
    COMMANDS.submitDocument(st, sup, id, bl.key, pdf("bl"), "link", undefined, { number: "BL-1", date: "2026-09-30", vessel: "MSC Aurora", voyage: "1", consignee: "gulf", grossKg: 3200, packages: 120 });
    expect(originalsOwed(st, file(id))).toMatchObject({ bills: true, how: "courier", from: "ningbo" });
    // only whoever holds them
    expect(refusal(() => COMMANDS.releaseByTelex(st, imp, id, "TLX-1"))).toBe("not_yours");
    COMMANDS.releaseByTelex(st, sup, id, "TLX-88");
    expect(file(id).originals).toMatchObject({ how: "telex", ref: "TLX-88" });
    expect(originalsOwed(st, file(id))?.bills ?? false).toBe(false);
    expect(told("gulf", /released by telex/)).toBe(true);
    expect(refusal(() => COMMANDS.releaseByTelex(st, sup, id, "TLX-88"))).toBe("not_yours");
    // sent by courier already, the originals are on their way
    const sent = open();
    proforma(sent);
    COMMANDS.submitDocument(st, sup, sent, keyOf(sent, "BL"), pdf("bl2"), "link", undefined, { number: "BL-2", date: "2026-09-30", vessel: "MSC Aurora", voyage: "1", consignee: "gulf", grossKg: 3200, packages: 120 });
    COMMANDS.sendOriginals(st, sup, sent, "DHL", "123");
    expect(refusal(() => COMMANDS.releaseByTelex(st, sup, sent, "TLX-9"))).toBe("not_yours");
  });
});

describe("drawing under a credit already issued, after opening", () => {
  const first = () => {
    const id = open({ payment: "lc", incoterm: "CIF Shuwaikh" });
    COMMANDS.shareWithBank(st, imp, id, "qibla", [], [keyOf(id, "LC")]);
    COMMANDS.submitDocument(st, as(file(id).bank!), id, keyOf(id, "LC"), pdf("lc-1"), "link", undefined,
      { number: "ILC-26-9", currency: "USD", total: 30000, latestShipment: "2027-03-31", validUntil: "2027-04-30" });
    return id;
  };

  it("the importer draws a file opened under a credit on its credit to the same supplier, while the file's own isn't in", () => {
    const a = first(), b = open({ payment: "lc", incoterm: "CIF Shuwaikh" });
    expect(item(b, "PROFORMA")).toBeDefined();
    COMMANDS.correctDetails(st, imp, b, { credit: a });
    expect(file(b).drawnUnder).toEqual({ file: a, ref: "ILC-26-9" });
    expect(file(b).bank).toBe(file(a).bank);
    expect(item(b, "PROFORMA")).toBeUndefined();
    expect(item(b, "LC")?.doc).toBeTruthy();
    expect(asked(b, "ningbo")).toContain(keyOf(b, "INV"));
    // once the file has its own credit, or another supplier's
    expect(refusal(() => COMMANDS.correctDetails(st, imp, b, { credit: a }))).toBe("no_credit_to_draw");
    const other = open({ payment: "lc", incoterm: "CIF Shuwaikh", exporter: "mumbai" });
    expect(refusal(() => COMMANDS.correctDetails(st, imp, other, { credit: a }))).toBe("no_credit_to_draw");
  });

  it("a file a broker opened: the client names its supplier, then draws it; the broker doesn't", () => {
    const a = first();
    COMMANDS.appointBroker(st, imp, "mirqab", true);
    const b = COMMANDS.createShipment(st, as("mirqab"), { mode: "sea", country: "CN", post: "shuwaikh", importer: "gulf", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "lc", billKind: "paper" } as NewShipment) as string;
    COMMANDS.nameSupplier(st, imp, b, "ningbo");
    expect(refusal(() => COMMANDS.correctDetails(st, as("mirqab"), b, { credit: a }))).toBe("importer_draws");
    COMMANDS.correctDetails(st, imp, b, { credit: a });
    expect(file(b).drawnUnder?.ref).toBe("ILC-26-9");
  });
});

describe("the payment to and from no commercial value", () => {
  it("to a sale on open account: the deal comes first, so the supplier is asked for its proforma, the rest once it is in", () => {
    const id = open({ payment: "ncv" });
    expect(asked(id, "ningbo")).toContain(keyOf(id, "INV"));
    COMMANDS.correctDetails(st, imp, id, { payment: "open" });
    expect(item(id, "INV")?.label.en).toBe("Commercial invoice");
    expect(proformaPending(file(id))).toBe(true);
    expect(asked(id, "ningbo")).toEqual([keyOf(id, "PROFORMA")]);
    proforma(id);
    expect(asked(id, "ningbo")).toContain(keyOf(id, "INV"));
  });

  it("from a sale to no commercial value: no deal first, the supplier is asked at once for its proforma invoice for customs", () => {
    const id = open();
    expect(asked(id, "ningbo")).toEqual([keyOf(id, "PROFORMA")]);
    COMMANDS.correctDetails(st, imp, id, { payment: "ncv" });
    expect(item(id, "PROFORMA")).toBeUndefined();
    expect(item(id, "INV")?.label.en).toBe("Proforma invoice (no commercial value)");
    expect(asked(id, "ningbo")).toContain(keyOf(id, "INV"));
  });
});

describe("the country of origin", () => {
  it("the importer corrects it before the declaration: the certificate of origin's form follows", () => {
    const id = open({ incoterm: "CPT Kuwait" });
    // (from China, none: the invoice states the origin, Customs Instruction 43/2024; from the UAE, the GCC certificate for
    // duty-free entry)
    expect(item(id, "COO")).toBeUndefined();
    COMMANDS.correctDetails(st, imp, id, { origin: "AE" });
    expect(file(id).origin.country).toBe("AE");
    expect(item(id, "COO")?.rule).toBe("O-COO-GCC");
    expect(file(id).lines.every((l) => l.origin === "AE")).toBe(true);
    expect(told("ningbo", /Country of origin: China → United Arab Emirates|origin/i)).toBe(true);
  });
});

describe("leaving the clearance to another party, after opening", () => {
  it("the importer leaves it to its forwarder while the file has no broker", () => {
    const id = open({ broker: undefined, share: false });
    COMMANDS.arrangeClearance(st, imp, id, { as: "forwarder", org: "wafra" });
    expect(file(id).clearance).toMatchObject({ by: "wafra", as: "forwarder" });
    expect(told("wafra", /asks you to arrange the customs clearance/)).toBe(true);
    expect(refusal(() => COMMANDS.arrangeClearance(st, imp, id, { as: "forwarder", org: "wafra" }))).toBe("arranged");
    // a file with its broker isn't left to anyone
    const other = open();
    expect(refusal(() => COMMANDS.arrangeClearance(st, imp, other, { as: "forwarder", org: "wafra" }))).toBe("has_broker");
  });
});

describe("found walking every configuration against practice (WORKFLOW-GAPS §7)", () => {
  it("under EXW the buyer's own carrier issues the transport document to the buyer; under FOB the seller, as shipper, has it", () => {
    const exw = open({ incoterm: "EXW Ningbo" });
    expect(item(exw, "BL")?.owner).toBe("gulf");
    expect(asked(exw, "ningbo")).not.toContain("BL");
    const fob = open({ incoterm: "FOB Ningbo" });
    expect(item(fob, "BL")?.owner).toBe("ningbo");
    // the terms corrected to EXW before the bill is in: it moves to the buyer
    COMMANDS.correctDetails(st, imp, fob, { terms: { rule: "EXW", place: "Ningbo" } });
    expect(item(fob, "BL")?.owner).toBe("gulf");
    // a forwarder named issues it, whatever the terms
    const fwd = open({ incoterm: "EXW Ningbo", forwarder: "wafra" });
    expect(item(fwd, "BL")?.owner).toBe("wafra");
  });

  it("the supplier hands its document request to the very forwarder the importer named", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra" });
    proforma(id);
    COMMANDS.handOver(st, sup, id, "wafra");
    expect(file(id).handedTo?.[0]).toMatchObject({ from: "ningbo", to: "wafra" });
    expect(asked(id, "wafra")).toEqual(expect.arrayContaining([keyOf(id, "BL"), keyOf(id, "INV"), keyOf(id, "PL")]));
    COMMANDS.submitDocument(st, as("wafra"), id, keyOf(id, "INV"), pdf("inv"), "link", undefined, { number: "INV-1", currency: "USD", total: 9000 });
    expect(st.docs[item(id, "INV")!.doc!]).toMatchObject({ issuer: "ningbo", submittedBy: "wafra" });
    // and taking it back leaves the forwarder its own: the bill and, as the agent at arrival in Kuwait, the delivery order
    COMMANDS.takeBack(st, sup, id);
    expect(asked(id, "wafra")).toEqual([keyOf(id, "BL"), keyOf(id, "DO")]);
  });
});

describe("documents beyond the law's", () => {
  it("the importer asks a party for a document the law doesn't require: on the list as asked by it, never holding up the declaration", () => {
    const id = open();
    proforma(id);
    COMMANDS.askDocument(st, imp, id, "INSPECTION", "ningbo");
    const it = file(id).checklist.find((i) => i.addedBy === "asked")!;
    expect(it).toMatchObject({ type: "INSPECTION", owner: "ningbo", asker: "gulf" });
    expect(asked(id, "ningbo")).toContain(it.key);
    expect(told("ningbo", /asks you for a document .*Inspection certificate, for/i)).toBe(true);
    // everything else in, the file is ready to declare without it
    const s = structuredClone(file(id));
    for (const i of s.checklist) if (i.addedBy !== "asked") i.state = "checked";
    expect(stage(s)).toBe("ready");
    // one Sila doesn't know, by its name; not twice, not a company's papers, not by the supplier
    COMMANDS.askDocument(st, imp, id, "OTHER", "ningbo", "Photos of the loading");
    expect(file(id).checklist.some((i) => i.label.en === "Photos of the loading")).toBe(true);
    expect(refusal(() => COMMANDS.askDocument(st, imp, id, "INSPECTION", "ningbo"))).toBe("already_asked");
    expect(refusal(() => COMMANDS.askDocument(st, imp, id, "CR", "ningbo"))).toBe("company_paper");
    // the supplier sends it; the other is withdrawn while not sent
    COMMANDS.submitDocument(st, sup, id, it.key, pdf("insp"), "link", undefined, { number: "INSP-1", date: "2026-09-30" });
    expect(file(id).checklist.find((i) => i.key === it.key)?.doc).toBeTruthy();
    const photos = file(id).checklist.find((i) => i.label.en === "Photos of the loading")!;
    expect(refusal(() => COMMANDS.withdrawAsk(st, sup, id, photos.key))).toBe("not_yours");
    COMMANDS.withdrawAsk(st, imp, id, photos.key);
    expect(file(id).checklist.some((i) => i.key === photos.key)).toBe(false);
    expect(asked(id, "ningbo")).not.toContain(photos.key);
  });

  it("any company on the file requests a document of any other, at any stage; whoever asked sees what is sent (owner, 29 October)", () => {
    const id = open();
    proforma(id);
    // the supplier asks the importer: on the importer's list, as asked by the supplier, and the importer is told
    COMMANDS.askDocument(st, sup, id, "OTHER", "gulf", "Copy of the import licence");
    const it = file(id).checklist.find((i) => i.addedBy === "asked" && i.owner === "gulf")!;
    expect(it).toMatchObject({ label: { en: "Copy of the import licence" }, asker: "ningbo" });
    expect(told("gulf", /Everbright|asks you for a document/i)).toBe(true);
    // not of itself, not of customs
    expect(refusal(() => COMMANDS.askDocument(st, sup, id, "OTHER", "ningbo", "Anything"))).toBe("not_on_file");
    expect(refusal(() => COMMANDS.askDocument(st, sup, id, "OTHER", "kgac", "Anything"))).toBe("not_on_file");
    // the importer sends it, and the supplier that asked sees it
    COMMANDS.submitDocument(st, imp, id, it.key, pdf("lic"), "member", undefined, { number: "IL-1" });
    const doc = file(id).checklist.find((i) => i.key === it.key)!.doc!;
    expect(seesDoc(st, file(id), "ningbo", doc)).toBe(true);
    // the supplier withdraws what it asked while nothing is sent; the importer can't
    COMMANDS.askDocument(st, sup, id, "OTHER", "gulf", "Photos of the warehouse");
    const photos = file(id).checklist.find((i) => i.label.en === "Photos of the warehouse")!;
    expect(refusal(() => COMMANDS.withdrawAsk(st, imp, id, photos.key))).toBe("not_yours");
    COMMANDS.withdrawAsk(st, sup, id, photos.key);
    expect(file(id).checklist.some((i) => i.key === photos.key)).toBe(false);
    // a file declared (closed in Sila) or cancelled asks nothing more
    const cancelled = open();
    COMMANDS.cancelShipment(st, imp, cancelled, "test");
    expect(refusal(() => COMMANDS.askDocument(st, imp, cancelled, "OTHER", "ningbo", "More photos"))).toBe("cancelled");
  });

  it("a credit calling for the beneficiary's certificate and the shipping advice asks the seller for them", () => {
    const id = open({ payment: "lc", incoterm: "CIF Shuwaikh" });
    COMMANDS.shareWithBank(st, imp, id, "qibla", [], [keyOf(id, "LC")]);
    COMMANDS.submitDocument(st, as(file(id).bank!), id, keyOf(id, "LC"), pdf("lc"), "link", undefined,
      { number: "ILC-7", currency: "USD", total: 9000, validUntil: "2027-04-30", calls: ["INV", "PL", "BL", "COO", "INSCERT", "BENCERT", "SHIPADV"] });
    expect(file(id).checklist.filter((i) => i.addedBy === "credit").map((i) => i.type)).toEqual(expect.arrayContaining(["BENCERT", "SHIPADV"]));
    expect(item(id, "BENCERT")).toMatchObject({ owner: "ningbo", label: { en: "Beneficiary's certificate" } });
  });
});
