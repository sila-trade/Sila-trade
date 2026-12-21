import { numberTyped, parseAmount } from "../../web/src/lib/format";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { guideBy, guideSteps } from "@core/file-page";
import { viewFor } from "@core/view";
import { planFor } from "@core/plan";
import { brokerAsked } from "@core/stage";
import { linesAnswering, lotsAnswering, madeOutOf, orderBill, originClaim, runChecks } from "@core/engine";
import { dutySaid, packedLines } from "@core/filing";
import { FORM } from "./form";
import { certBody } from "@core/originals";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { ACTS, STAGES, stepOfAct, type ActNow } from "@core/workflow/acts";
import { stepOfEvent } from "@core/process";
import { shownRows, stillNeeded } from "@core/doc-fields";
import { asksLineCode, entryMissing } from "@core/entry-rules";
import type { Shipment } from "@core/types";
import { originalsWhat } from "@core/originals";
import { billsReachedWords, recordReceivedWords } from "@core/file-words";
import { fragment, msg, renderBi } from "@core/msg";

// Fixes from the by-hand runs on Test with the demo account (the owner, 10 December), each held here.

describe("an act's step is its event's, by the one rule that also orders the steps (run 1, R1-12; the owner, 11 December)", () => {
  // (each act carried its step typed by hand beside the rule that places its event, with nothing holding the two together:
  // the documents sent on sat in "The customs broker" and reopened it once the delivery order came in; the bank's link
  // sat in the order's step and reopened it once the importer asked its bank for the credit)
  const steps = STAGES.map((key) => ({ key, items: [] }));
  const now = (id: string): ActNow => ({ act: ACTS.find((x) => x.id === id)!, state: "open", on: [] });
  it("no act is typed in a step its event falls outside, but the bank's link, whose step is the file's", () => {
    const off = ACTS.filter((a) => { const k = a.done.split("|").map((e) => stepOfEvent(e, steps)).find(Boolean); return !!k && k !== a.stage; });
    expect(off.map((a) => a.id)).toEqual(["bank.link"]);
    expect(ACTS.find((x) => x.id === "documents.sendOn")?.stage).toBe("declaration");
  });
  it("the bank's link comes with the credit where there is one, with the order under a collection", () => {
    const credit = [now("credit.apply"), now("bank.link")], collection = [now("collection.bank"), now("bank.link")];
    expect(stepOfAct(credit, credit[1])).toBe("credit");
    expect(stepOfAct(collection, collection[1])).toBe("proforma");
    // (the collecting bank named and taking on the collection: the deal's, URC 522 Art. 3; the original bill: the loading's)
    expect(stepOfAct(collection, collection[0])).toBe("proforma");
    const bills = [now("originals.send"), now("originals.receive")];
    expect(bills.map((a) => stepOfAct(bills, a))).toEqual(["shipping", "shipping"]);
  });
});

describe("a sea waybill isn't asked whether it is to order (run 2, R2-3)", () => {
  it("the bill's row on a file agreed as a sea waybill shows no \"To order or straight\", nor needs it under a bank", () => {
    // (the row stays the bill's, named for the waybill: catalog.ts billForm)
    const at = (billKind: Shipment["billKind"], payment: Shipment["payment"]) =>
      ({ type: "BL" as const, value: {}, payment, s: { mode: "sea", billKind, payment } as Shipment });
    expect(shownRows(at("swb", "open")).map((r) => r.key)).not.toContain("madeOut");
    expect(stillNeeded(at("swb", "lc")).map((x) => x.key)).not.toContain("madeOut");
    // a paper bill still asks it, and under a credit needs it
    expect(shownRows(at("paper", "open")).map((r) => r.key)).toContain("madeOut");
    expect(stillNeeded(at("paper", "lc")).map((x) => x.key)).toContain("madeOut");
  });
});

describe("the originals received are named for what they are (run 2, R2-5)", () => {
  it("a waybill file's original health certificate isn't called the bills of lading", () => {
    const s = { mode: "sea", billKind: "swb", payment: "open" } as Shipment;
    const t = recordReceivedWords(originalsWhat(s, { bills: false, certs: ["HEALTH"] }));
    expect(t.en).toBe("Record the original health certificate received");
    expect(t.en).not.toMatch(/bill/);
    expect(t.ar).toMatch(/^سجّلوا استلام /);
  });
});

describe("the supplier is told the agency takes the original certificate, as the importer is (run 2, R2-4)", () => {
  it("never \"customs accepts it only as an original\"", () => {
    const t = renderBi(msg("lead.originals.why.cert", { n: { n: 1 }, named: { key: "no" }, body: { text: { en: "", ar: "" } } }));
    expect(t.en).toBe("The agency accepts it only as an original");
    expect(t.ar).not.toMatch(/الجمارك/);
  });
  // (run C29: the file knows the body, PAFN for a food health certificate: named, never "the agency")
  it("names the one body that takes them, where the file's rows name it", () => {
    const body = certBody({ checklist: [{ type: "HEALTH", agencies: [2] }] } as never, ["HEALTH"]);
    expect(body?.en).toBe("PAFN");
    const t = renderBi(msg("lead.originals.why.cert", { n: { n: 1 }, named: { key: "yes" }, body: { text: body! } }));
    expect(t.en).toBe("PAFN accepts it only as an original");
    expect(certBody({ checklist: [{ type: "HEALTH", agencies: [2] }, { type: "PHYTO", agencies: [1] }] } as never, ["HEALTH", "PHYTO"])).toBeUndefined();
  });
});

describe("the brokerage a file waits for is named in the importer's own view (run 2, R2-2)", () => {
  it("\"The customs broker · By Al-Bahar Clearing\", never \"By you\", while it is the brokerage's to accept", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const p = (org: string) => ({ org, person: Object.values(st.people).find((x) => x.org === org && !x.left)!.id });
    // (opened as the new-file form does it: the file, then the appointment signed for the brokerage named by its e-mail)
    const id = COMMANDS.createShipment(st, p("dhow"), { mode: "sea", country: "IN", post: "shuaiba", exporter: "mumbai", currency: "USD", incoterm: "CFR",
      codes: ["090411000000"], billKind: "swb", payment: "open", share: true, autoRelease: true } as never) as string;
    COMMANDS.appointBrokerByEmail(st, p("dhow"), "ops@albaharclearing.example.com", true, id);
    const v = viewFor(st, "dhow") as never as typeof st, s = v.shipments.find((x) => x.id === id)!;
    const by = (k: string) => { const x = guideSteps(v, s, "dhow", now).find((y) => y.key === k)!; return guideBy(v, s, "dhow", x as never)?.en; };
    expect(by("papers")).toBe("By Al-Bahar Clearing");
    expect(by("declaration")).toBe("By Al-Bahar Clearing and you");
  });
});

describe("a number field keeps only what can make a number (run 3, R3-1)", () => {
  it("\"80 bundles\" reads 80, not a figure shown as typed and saved as none", () => {
    expect(numberTyped("80 bundles")).toBe("80 ");
    expect(parseAmount(numberTyped("80 bundles"))).toBe(80);
    // an Arabic keyboard's digits and separators stay (audit DAT-12)
    expect(parseAmount(numberTyped("١٣٬٦٠٠٫٥ كغ"))).toBe(13600.5);
    expect(numberTyped("-1,250.75")).toBe("-1,250.75");
  });
});

describe("a brokerage named by the arranger isn't waited on before the importer signs its appointment (run 4, R4-1)", () => {
  it("the importer's file says nothing of waiting for the brokerage to accept until it has signed", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const gulf = { org: "gulf", person: "p-fatima" };
    const id = COMMANDS.createShipment(st, gulf, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR",
      codes: ["940330100000"], billKind: "swb", payment: "open", share: false, clearance: { as: "forwarder", org: "wafra" } } as never) as string;
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, true);
    // (Bahar: a brokerage Gulf Horizon hasn't appointed, so naming it leaves the importer to sign)
    COMMANDS.nameBroker(st, { org: "wafra", person: "p-bader" }, id, "bahar");
    const said = () => {
      const v = viewFor(st, "gulf") as never as typeof st, me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: gulf, admin: true, licensed: true, st: v };
      return JSON.stringify(planFor(v.shipments.find((x) => x.id === id)!, me as never, now, { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never));
    };
    // (its own step leads: to sign the appointment)
    expect(brokerAsked(st, st.shipments.find((x) => x.id === id)!)).toBe(false);
    expect(said()).not.toMatch(/Waiting for Al-Bahar Clearing to accept the file/);
    expect(said()).toMatch(/"title":"Appoint your customs broker"/);
    // signed, the brokerage is asked, and from then on waited on
    COMMANDS.appointBroker(st, gulf, "bahar", true, id);
    expect(brokerAsked(st, st.shipments.find((x) => x.id === id)!)).toBe(true);
  });
});

describe("a house air waybill is numbered by its forwarder (run 4, R4-4)", () => {
  it("\"WAF-HAWB-26-30417\" under master 157-48213362 isn't told it lacks the airline's prefix and serial", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const st = seed("2026-10-01T09:00:00.000Z");
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport", payment: "open", share: true,
      etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["940542000000"] } as never) as string;
    const f = () => st.shipments.find((x) => x.id === id)!;
    FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, f().checklist.find((i) => i.type === "AWB")!.key, { name: "AWB.pdf", size: 1000 }, "link", undefined,
      { number: "WAF-HAWB-26-30417", masterNo: "157-48213362", consignee: "gulf" });
    const refs = runChecks(st, f()).find((c) => c.key === "references");
    expect(refs?.state).toBe("pass");
    expect(refs?.detail.en ?? "").not.toMatch(/three-digit prefix/);
    // (the master still holds its own check digit: 157-48213365 is said)
    const awb = Object.values(st.docs).find((d) => d.type === "AWB" && d.shipment === id)!;
    awb.masterNo = "157-48213365";
    expect(runChecks(st, f()).find((c) => c.key === "references")?.detail.en).toMatch(/48213365/);
  });
});

describe("a packing list may pack one goods line in several batches (run 5, R5-1)", () => {
  it("two lots of the cheese invoiced on one line agree with it, their weights added, each lot's expiry read", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "SA", post: "nuwaiseeb", exporter: "najd", currency: "SAR", incoterm: "DAP",
      payment: "open", share: true, etd: "2026-12-13T06:00:00.000Z", eta: "2026-12-15T06:00:00.000Z", codes: ["040630000010"] } as never) as string;
    const f = () => st.shipments.find((x) => x.id === id)!;
    const najd = { org: "najd", person: "p-qahtani" };
    const send = (type: string, entered: Record<string, unknown>) => FORM.submitDocument(st, najd, id, f().checklist.find((i) => i.type === type)!.key, { name: `${type}.pdf`, size: 1000 }, "link", undefined, entered as never);
    const line = { hs: "040630000010", desc: { en: "Processed cheese slices, 200 g packs", ar: "Processed cheese slices, 200 g packs" }, qty: 3600, unit: "ctn", unitPrice: 24, value: 86400, origin: "SA", packages: 3600, netKg: 17280, grossKg: 18720 };
    send("INV", { number: "NFI-CI-26-0431", date: "2026-12-10", currency: "SAR", incoterm: "DAP Shuwaikh Industrial, Kuwait", total: 86400, producerName: "Najd Food Industries", lines: [line] });
    const lot = (n: number, packages: number, netKg: number, grossKg: number, expires: string) => ({ desc: { en: `Processed cheese slices 200 g, batch ${n}`, ar: `Processed cheese slices 200 g, batch ${n}` }, hs: "", qty: 0, unit: "", unitPrice: 0, value: 0, origin: "",
      packages, kind: "CT", netKg, grossKg, batch: `NFI-B26-120${n}`, produced: "2026-12-01", expires, packSize: "200 g" });
    send("PL", { number: "NFI-PL-26-0431", date: "2026-12-10", lines: [lot(1, 2000, 9600, 10400, "2027-06-01"), lot(2, 1600, 7680, 8320, "2027-06-03")] });
    const declared = runChecks(st, f()).find((c) => c.key === "declared");
    expect(declared?.state, declared?.detail.en).toBe("pass");
    // (the declaration sheet's packages and weights for the line are the two lots' together)
    expect(packedLines(st, f(), f().lines).lines[0]).toMatchObject({ packages: 3600, netKg: 17280, grossKg: 18720, kind: "CT" });
    // (a second lot that runs out before the goods arrive is read as food too, and said)
    const pl = Object.values(st.docs).find((d) => d.type === "PL" && d.shipment === id)!;
    pl.lines![1].expires = "2026-12-14";
    expect(runChecks(st, f()).find((c) => c.key === "shelf-life")?.state).toBe("fail");
    // (lots that don't add up to the invoice's line are still said)
    pl.lines![1].expires = "2027-06-03"; pl.lines![1].packages = 1500;
    expect(runChecks(st, f()).find((c) => c.key === "declared")?.detail.en).toMatch(/3,?600/);
  });
});

describe("the originals that go with the truck are asked as a sentence (run 5, R5-3)", () => {
  it("\"Send the original health certificate with the truck.\", never a sentence starting \"the original…\"", () => {
    // (the act's line is drawn as a fragment under the lead "Send the originals to …", so it never had its first letter raised)
    const what = { list: [{ text: { en: "the original health certificate", ar: "أصل الشهادة الصحية" } }] };
    const line = fragment(msg("lead.planOf.875", { length: { key: "yes" }, what }));
    expect(line.en).toBe("Send the original health certificate with the truck. Record it once it is on board.");
    expect(line.ar.startsWith("أرسلوا")).toBe(true);
  });
});

describe("a national invoice bears out the duty-free claim it stands in for (run 5, R5-4)", () => {
  it("Saudi cheese invoiced by its Saudi producer: the claim passes and the duty reads none, never \"once the certificate of origin backs it\"", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "SA", post: "nuwaiseeb", exporter: "najd", currency: "SAR", incoterm: "DAP", origin: "SA",
      payment: "open", share: true, etd: "2026-12-10T06:00:00.000Z", eta: "2026-12-11T06:00:00.000Z", codes: ["040630000010"] } as never) as string;
    const f = () => st.shipments.find((x) => x.id === id)!;
    const line = { hs: "040630000010", desc: { en: "Processed cheese slices", ar: "Processed cheese slices" }, qty: 3600, unit: "ctn", unitPrice: 24, value: 86400, origin: "SA", packages: 3600, netKg: 17280, grossKg: 18720 };
    FORM.submitDocument(st, { org: "najd", person: "p-qahtani" }, id, f().checklist.find((i) => i.type === "INV")!.key, { name: "INV.pdf", size: 1000 }, "link", undefined,
      { number: "NFI-CI-26-0431", date: "2026-12-10", currency: "SAR", incoterm: "DAP Shuwaikh Industrial, Kuwait", total: 86400, producerName: "Najd Food Industries", lines: [line] } as never);
    // (the invoice stood for the GCC certificate: its row went)
    expect(f().gccInvoice).toBe(true);
    expect(f().checklist.some((i) => i.type === "COO")).toBe(false);
    expect(originClaim(st, f())?.state).toBe("pass");
    const duty = dutySaid(st, f(), { L: (x) => x.en, tx: (en) => en, lang: "en" });
    expect(duty).toMatch(/^None, as the goods are of GCC origin/);
    expect(duty).not.toMatch(/certificate of origin/);
  });
});

describe("the original certificate on its way is named, and counted (run 5, R5-5)", () => {
  it("\"Najd … sent the original health certificate on …\", never \"the original certificates\" of one", () => {
    installServerEnv(); resetEnv(); const st = seed("2026-12-10T09:00:00.000Z");
    const one = renderBi(msg("plan.originals.receiveCerts.body", { name: { org: "najd" }, what: { text: { en: "the original health certificate", ar: "أصل الشهادة الصحية" } }, n: { n: 1 }, courier: { code: "none" }, truck: { key: "no" }, day: { date: "2026-12-10T09:00:00.000Z" }, ref: { code: "none" }, named: { key: "no" }, body: { text: { en: "", ar: "" } } }), { st });
    expect(one.en).toMatch(/sent the original health certificate on 10 Dec 2026\. Once it reaches you, record it: the agency takes it as an original\.$/);
    expect(one.ar).toMatch(/أصلاً\.$/);
    const two = renderBi(msg("plan.originals.receiveCerts.body", { name: { org: "najd" }, what: { text: { en: "the original health certificate and the original halal certificate", ar: "x" } }, n: { n: 2 }, courier: { code: "DHL" }, truck: { key: "no" }, day: { date: "2026-12-10T09:00:00.000Z" }, ref: { code: "1Z9" }, named: { key: "no" }, body: { text: { en: "", ar: "" } } }), { st });
    expect(two.en).toMatch(/by DHL on 10 Dec 2026, tracking number 1Z9\. Once they reach you, record them: the agency takes them as originals\.$/);
  });
});

describe("an original that came without a courier reached the importer in one clause (run 5, R5-6)", () => {
  it("\"The original health certificate reached you from Najd Food Industries.\", no comma before the verb", () => {
    const w = billsReachedWords({ en: "the original health certificate", ar: "أصل الشهادة الصحية" }, "Najd Food Industries", { courier: "", ref: "" } as never);
    expect(w.en).toBe("The original health certificate reached you from Najd Food Industries.");
    expect(w.ar).toBe("وصلتكم أصل الشهادة الصحية من Najd Food Industries.");
  });
});

describe("an agency's desk is told who records its decision as the MVP has it (run 5, R5-8)", () => {
  it("with nothing recorded after the filing, never \"The broker records your decision here\"", async () => {
    const { decisionRecordWords } = await import("@core/agency-words");
    installServerEnv(); resetEnv(); const st = seed("2026-12-10T09:00:00.000Z");
    const s = st.shipments[0];
    setEnv({ afterFiling: false } as never);
    expect(decisionRecordWords(st, s).en).toBe("You decide in your own system; Sila doesn't record your decision. The importer marks the goods released once customs releases them.");
    setEnv({ afterFiling: true } as never);
    expect(decisionRecordWords(st, s).en).toMatch(/The broker records your decision here/);
    resetEnv();
  });
});

describe("the line reader: codes by their digits, goods by their words, lots by their count (the owner, 11 December)", () => {
  const L = (en: string, hs = "", packages = 0, qty = 0, ar = "") => ({ desc: { en, ar }, hs, packages, qty });
  it("reads a code however it is written, and a description through a lot's batch and dates", () => {
    expect(linesAnswering([L("Processed cheese slices 200 g", "040630000010")], [L("Slices, batch NFI-B26-1201, best before 2027-06-30", "0406.30.00")])).toEqual([0]);
    expect(linesAnswering([L("Processed cheese slices 200 g")], [L("Processed cheese slices, batch NFI-B26-1201, best before 2027-06-30")])).toEqual([0]);
  });
  it("reads the Arabic description where no English is given", () => {
    expect(linesAnswering([L("", "", 0, 0, "جبن مطبوخ شرائح")], [L("", "", 0, 0, "شرائح جبن مطبوخ دفعة ٢")])).toEqual([0]);
  });
  it("places lots that name only their batch by their count: two lots making up the line's cartons are that line", () => {
    const goods = [L("UHT milk 1 L", "040110", 2000), L("Butter 200 g", "040510", 500)];
    const pl = [L("UHT milk 1 L", "040110", 1200), L("Lot B", "", 800), L("Butter 200 g", "040510", 500)];
    expect(lotsAnswering(goods, pl)).toEqual([0, 0, 1]);
  });
  it("never takes a lot of another heading, and leaves goods the file doesn't declare unplaced", () => {
    const goods = [L("UHT milk 1 L", "040110", 2000)];
    expect(lotsAnswering(goods, [L("UHT milk 1 L", "040110", 1200), L("Rice 5 kg", "100630", 800)])).toEqual([0, undefined]);
  });
});

describe("how a bill is made out, one answer for every reader (R1-7, the owner, 11 December)", () => {
  const s = { billKind: "paper", bl: undefined } as never;
  it("a paper bill stated straight is no bill to order, and passes by no endorsement", () => {
    const bl = { id: "D1", type: "BL", madeOut: "straight" } as never;
    expect(madeOutOf(bl, s)).toBe("straight");
    expect(orderBill(bl, s)).toBe(false);
    expect(orderBill({ id: "D2", type: "BL", madeOut: "to_order" } as never, s)).toBe(true);
  });
});

describe("a document's form asks a tariff code only where the document states one by what it is (R5-2; the owner, 11 December)", () => {
  it("never a packing list or a certificate of origin, nor an invoice's line the file codes: the file's codes are recorded at its opening", () => {
    const cheese = "040630000000";
    for (const type of ["PL", "WEIGHT", "COO", "PROFORMA"] as const)
      expect([0, 1].map((i) => asksLineCode(type, [cheese], [{ hs: "" }, { hs: "" }], i))).toEqual([false, false]);
    // (an invoice's lines are the declaration's goods lines: a line beyond the file's codes is coded on it, release run 442)
    expect([0, 1].map((i) => asksLineCode("INV", [cheese], [{ hs: "" }, { hs: "" }], i))).toEqual([false, true]);
    // (an export declaration, filed under the exporting country's tariff, still asks a line the file has no code for)
    expect(asksLineCode("EXPORTDECL", [cheese], [{ hs: cheese }, { hs: "" }], 1)).toBe(true);
  });
  it("an invoice line with no code signs; a certificate of origin's too", () => {
    const line = { desc: { en: "Cheddar cheese", ar: "" }, hs: "", qty: 10, unit: "kg", value: 100, unitPrice: 10, origin: "IE" };
    for (const type of ["INV", "COO"] as const)
      expect(entryMissing(type, { lines: [line] } as never, ["040630000000"]).filter((k) => k.endsWith(".hs"))).toEqual([]);
  });
  it("the seller's bank is required on an invoice paid on open account, never on a proforma", () => {
    const keys = (type: "INV" | "PROFORMA", payment: "open" | "advance" | "lc") => stillNeeded({ type, payment, value: {} as never }).map((x) => x.key);
    expect(keys("INV", "open").some((k) => /bank|swift|account/i.test(k))).toBe(true);
    for (const payment of ["advance", "lc"] as const) expect(keys("PROFORMA", payment).some((k) => /bank|swift|account/i.test(k))).toBe(false);
  });
});
