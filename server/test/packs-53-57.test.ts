import { dueFrom } from "@core/bank";
import { appendFileSync } from "node:fs";
import { createRequire } from "node:module";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { runChecks } from "@core/engine";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The demo account's packs 53 to 57 replayed (the owner's packs 12 to 16 on the demo account's one company for each role).
// The manual-run packs replayed through Sila's rules (scripts/packs): each shipment opened as its select sheet says, each
// document sent with what the sheet has the sender type, the planted defect caught by the check the sheet names, its
// corrected copy clearing it, and nothing else failing. A rule that changes under a pack fails here, not in the owner's
// run. PACKS_LOG=<file> writes what each step asked and found.
const P = createRequire(import.meta.url)("../../scripts/packs/demo-53-57.cjs");
const OUT = process.env.PACKS_LOG;
const log = (x: string) => { if (OUT) appendFileSync(OUT, x + "\n"); };
const NOW = `${P.DAY}T08:00:00.000Z`;
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "jebel", person: "p-rashid" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const key = (id: string, t: string) => { const i = file(id).checklist.find((x) => x.type === t); if (!i) throw new Error(`${t} not asked: ${file(id).checklist.map((x) => x.type).join(",")}`); return i.key; };
const owner = (id: string, t: string) => file(id).checklist.find((x) => x.type === t)?.owner;
const check = (id: string, k: string) => runChecks(st, file(id)).filter((c) => c.key === k).map((c) => `${c.state}: ${c.label.en} :: ${c.detail?.en ?? ""}`);
const failing = (id: string) => runChecks(st, file(id)).filter((c) => c.state === "fail" || c.state === "warn").map((c) => `${c.key}: ${c.detail?.en}`);
const all = (id: string, tag: string) => log(`-- ${tag}\n` + runChecks(st, file(id)).map((c) => `   ${c.state} ${c.key}: ${c.label.en} :: ${c.detail?.en ?? ""}`).join("\n"));
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, a: typeof imp, t: string, e: Record<string, unknown>, tag = t, dates?: { etd?: string; eta: string }) => FORM.submitDocument(st, a, id, key(id, t), pdf(`${id}-${tag}`), "member", dates ? { dates } as never : undefined, e as never);
const lines = (f: Record<string, any>, keep: string[] = []) => f.lines.map((l: Record<string, any>) => ({
  desc: { en: l.desc, ar: l.desc }, hs: l.hs, qty: l.qty, unit: l.unit, unitPrice: l.price, value: Math.round(l.qty * l.price * 100) / 100,
  netKg: l.net, grossKg: l.gross, packages: l.packages, origin: l.origin, ...(keep.includes("model") ? { model: l.model } : {}),
  ...(keep.includes("batch") ? { batch: l.batch, produced: l.produced, expires: l.expires, packSize: l.packSize ?? "10 kg carton" } : {}) }));
const open = (f: Record<string, any>, more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, {
  country: f.lines[0].origin, from: f.lines[0].origin, exporter: "jebel", currency: f.currency, incoterm: f.incoterm, codes: [...new Set(f.lines.map((l: { hs: string }) => l.hs))] as string[],
  value: Math.round(f.total), share: true, broker: "mirqab", autoRelease: true, ...more } as NewShipment) as string;
const bank = { payBank: P.SUPPLIER.bank.name, payBic: P.SUPPLIER.bank.bic, payAccount: P.SUPPLIER.bank.account };
const proforma = (id: string, f: Record<string, any>, n: string, withBank = true) => send(id, sup, "PROFORMA", { number: n, date: f.dates.pi, currency: f.currency, incoterm: f.incoterm.split(" ")[0], total: f.total, lines: lines(f), ...(withBank ? bank : {}) });
const invoice = (id: string, f: Record<string, any>, keep: string[] = [], open = false) => send(id, sup, "INV", { originCertified: true, number: f.invoiceNo, date: f.dates.inv, currency: f.currency, incoterm: f.incoterm.split(" ")[0], total: f.total, marks: f.marks, lines: lines(f, keep), ...(open ? bank : {}) });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW);
});

describe("packs 53 to 57 through Sila's rules", () => {
  it("53: routers by air, open account: CITRA's type approval missing a model", () => {
    const f = P.S53;
    const id = open(f, { mode: "air", post: "airport", payment: "open" });
    COMMANDS.answerOrder(st, sup, id, true);
    expect([owner(id, "TYPE"), owner(id, "AGENCY")]).toEqual(["gulf", "gulf"]);
    proforma(id, f, "PI-JAD-26-0753", false);
    invoice(id, f, ["model"], true);
    const types = file(id).checklist.map((i) => i.type);
    log(`53 asked: ${file(id).checklist.map((i) => `${i.type}(${i.owner})`).join(", ")}`);
    expect(types).not.toContain("PL"); expect(types).not.toContain("COO");
    send(id, sup, "AWB", { number: f.awb, date: f.dates.awb, flight: f.flight, packages: f.packages, grossKg: f.gross, pol: "Shenzhen", polCode: "CNSZX", pod: "Kuwait International Airport", podCode: "KWKWI", consignee: "gulf" }, "AWB", { etd: f.dates.awb, eta: f.dates.eta });
    send(id, imp, "AGENCY", { number: f.moi.number, date: f.moi.date });
    send(id, imp, "TYPE", { number: f.citra.number, date: f.citra.date, validUntil: f.citra.until, covers: { models: ["JD-AX5400"] } }, "type-v1");
    const v1 = check(id, "type-approval"); log(`53 v1 ${v1}`);
    expect(v1[0]).toMatch(/^fail: .*JD-AP3000/);
    send(id, imp, "TYPE", { number: f.citra.number, date: f.citra.date, validUntil: f.citra.until, covers: { models: ["JD-AX5400", "JD-AP3000"] } }, "type-v2");
    expect(check(id, "type-approval")[0]).toMatch(/^pass/);
    send(id, imp, "DO", { number: "SAC-DO-26-41207", against: "original", date: f.dates.do });
    all(id, "53 at the end");
    expect(file(id).checklist.filter((i) => !i.doc && i.type !== "MANDATE").map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });

  it("54: chicken by sea, paid on the buyer's word: the health certificate names another batch", () => {
    const f = P.S54;
    const id = open(f, { mode: "sea", post: "shuwaikh", payment: "advance", billKind: "paper" });
    COMMANDS.answerOrder(st, sup, id, true);
    proforma(id, f, "PI-JAD-26-0754");
    COMMANDS.markPaid(st, imp, id);
    COMMANDS.confirmPayment(st, sup, id);
    expect(file(id).advanceReceived).toBeTruthy();
    invoice(id, f, ["batch"]);
    log(`54 asked: ${file(id).checklist.map((i) => `${i.type}(${i.owner})`).join(", ")}`);
    send(id, sup, "PL", { number: "JAD-PL-26-2054", date: f.dates.inv, lines: lines(f, ["batch"]) });
    send(id, sup, "HEALTH", { number: f.health.number, date: f.health.date, verifyRef: f.health.verify, produced: f.lines[1].produced, covers: { batches: ["SA-2611-B", "SA-2601-T"] } }, "hc-v1");
    send(id, sup, "BL", { number: f.bl, date: f.dates.bl, vessel: f.vessel, voyage: f.voyage, container: f.container, packages: f.packages, grossKg: f.gross, pol: "Santos", polCode: "BRSSZ", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" }, "BL", { etd: f.dates.bl, eta: f.dates.eta });
    const v1 = check(id, "certificate-goods"); log(`54 v1 ${v1}`);
    expect(v1[0]).toMatch(/^fail: .*SA-2601-T/);
    send(id, sup, "HEALTH", { number: f.health.fixed.number, date: f.health.date, verifyRef: f.health.fixed.verify, produced: f.lines[1].produced, covers: { batches: ["SA-2611-B", "SA-2611-T"] } }, "hc-v2");
    expect(check(id, "certificate-goods")[0]).toMatch(/^pass/);
    expect(check(id, "shelf-life")[0]).toMatch(/^pass/);
    send(id, sup, "COO", { number: f.coo.number, date: f.coo.date, issuedIn: "BR", issuingBody: f.coo.chamber, lines: lines(f) });
    send(id, sup, "HALAL", { number: f.halal.number, date: f.halal.date, issuingBody: f.halal.body });
    COMMANDS.updateDates(st, imp, id, file(id).etd, NOW);
    send(id, imp, "TEMP", { number: "PGL-TR-26-05521", date: f.dates.temp });
    send(id, imp, "DO", { number: "GMA-DO-26-9214", against: "original", date: f.dates.inv });
    all(id, "54 at the end");
    expect(file(id).checklist.filter((i) => !i.doc && i.type !== "MANDATE").map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });

  it("55: air conditioners by sea, D/P through Qibla Bank: the G-mark certificate ran out", () => {
    const f = P.S55;
    const id = open(f, { mode: "sea", post: "shuwaikh", payment: "cad", collection: "dp", billKind: "paper" });
    COMMANDS.answerOrder(st, sup, id, true);
    expect([owner(id, "GTEC"), owner(id, "CHEM")]).toEqual(["jebel", "gulf"]);
    proforma(id, f, "PI-JAD-26-0755", false);
    invoice(id, f, ["model"]);
    send(id, sup, "GTEC", { number: f.gmark.number, date: f.gmark.date, validUntil: f.gmark.lapsed, issuingBody: f.gmark.body, verifyRef: f.gmark.gcts, covers: { models: ["JD-18K-T3", "JD-24K-T3"] } }, "gtec-v1");
    const v1 = check(id, "gmark"); log(`55 v1 ${v1}`);
    expect(v1[0]).toMatch(/^fail/);
    send(id, sup, "GTEC", { number: f.gmark.renewed.number, date: f.gmark.renewed.date, validUntil: f.gmark.renewed.until, issuingBody: f.gmark.body, verifyRef: f.gmark.renewed.gcts, covers: { models: ["JD-18K-T3", "JD-24K-T3"] } }, "gtec-v2");
    expect(check(id, "gmark")[0]).toMatch(/^pass/);
    send(id, imp, "CHEM", { number: f.epa.number, date: f.epa.date });
    COMMANDS.nameBank(st, imp, id, "qibla");
    send(id, sup, "BL", { number: f.bl, date: f.dates.bl, vessel: f.vessel, voyage: f.voyage, container: f.container, packages: f.packages, grossKg: f.gross, pol: "Ningbo", polCode: "CNNGB", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "qibla" }, "BL", { etd: f.dates.bl, eta: f.dates.eta });
    expect(check(id, "consignee")[0]).toMatch(/^pass/);
    COMMANDS.updateDates(st, imp, id, file(id).etd, NOW);
    // (the documents with the collecting bank and paid against before the goods go: URC 522 Art. 7, 10; audit t4-02, t4-03)
    const banker = { org: "qibla", person: "p-dalal" }, docOf55 = (t: string) => file(id).checklist.find((i) => i.type === t)!.doc!;
    COMMANDS.answerCollection(st, banker, id, true, "QB-COL-55");
    COMMANDS.setCollectionTerms(st, sup, id, { account: "AE12", charges: "drawee", protest: false, onUnpaid: "hold" });
    const set55 = COMMANDS.makeBankSet(st, sup, id, [docOf55("INV"), docOf55("BL")], { bank: "Remitting bank", ref: "" })!;
    COMMANDS.presentBankSet(st, sup, id, set55, "");
    COMMANDS.receiveOriginals(st, banker, id, set55, "QB-IN-55");
    { const x = (st.bankSets ?? []).find((y) => y.id === set55)!, d = dueFrom(st, x);
      COMMANDS.sendAdvice(st, banker, id, set55, undefined, { number: "QB-ADV-55", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 }); }
    if (!file(id).bankHold?.released) COMMANDS.releaseGoods(st, banker, id, f.collection.release);
    send(id, imp, "DO", { number: "GMA-DO-26-9231", against: "original", date: f.dates.do });
    all(id, "55 at the end");
    expect(file(id).checklist.filter((i) => !i.doc && i.type !== "MANDATE").map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });

  it("56: Chinese goods by road from the Jebel Ali free zone: the consignment note counts 30 cartons short", () => {
    const f = P.S56;
    const id = open(f, { mode: "land", post: "nuwaiseeb", payment: "open", from: "AE", freeZone: true });
    COMMANDS.answerOrder(st, sup, id, true);
    proforma(id, f, "PI-JAD-26-0756", false);
    invoice(id, f, [], true);
    log(`56 asked: ${file(id).checklist.map((i) => `${i.type}(${i.owner})`).join(", ")}`);
    expect(file(id).checklist.map((i) => i.type)).not.toContain("PL");
    send(id, sup, "CMR", { number: f.cmr, date: f.dates.cmr, plate: "47-81253", packages: f.packages - f.short, grossKg: f.gross, consignee: "gulf" }, "cmr-v1", { etd: f.dates.cmr, eta: f.dates.eta });
    const v1 = check(id, "weights"); log(`56 v1 ${v1}`);
    expect(v1[0]).toMatch(/^fail/);
    send(id, sup, "CMR", { number: f.cmr, date: f.dates.cmr, plate: "47-81253", packages: f.packages, grossKg: f.gross, consignee: "gulf" }, "cmr-v2", { etd: f.dates.cmr, eta: f.dates.eta });
    expect(check(id, "weights")[0]).toMatch(/^pass/);
    // crossing Saudi Arabia in transit, the duty suspended there: Kuwait collects it
    expect(owner(id, "ENTRYDECL")).toBe("jebel");
    send(id, sup, "ENTRYDECL", { number: f.transit.number, date: f.transit.date, issuedIn: "SA", issuingBody: f.transit.office, dutyPaid: false });
    // the inspection company asked by e-mail: on the file only by what it was asked
    COMMANDS.askDocument(st, imp, id, "OTHER", { name: f.inspector.name, email: "inspect@eqs.example", country: "AE" }, "Pre-shipment inspection report");
    const eqs = Object.values(st.orgs).find((o) => o.email === "inspect@eqs.example")!;
    const it = file(id).checklist.find((i) => i.owner === eqs.id)!;
    expect(it.asker).toBe("gulf");
    FORM.submitDocument(st, { org: eqs.id, person: Object.values(st.people).find((p) => p.org === eqs.id)!.id }, id, it.key, pdf("eqs"), "link", undefined, { number: f.inspector.report, date: f.inspector.date } as never);
    expect(file(id).checklist.find((i) => i.key === it.key)?.doc).toBeTruthy();
    all(id, "56 at the end");
    expect(file(id).checklist.filter((i) => !i.doc && i.type !== "MANDATE").map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });

  it("57: cookware by sea, paid in advance: the transfer went to another account", () => {
    const f = P.S57;
    const id = open(f, { mode: "sea", post: "shuwaikh", payment: "advance", billKind: "paper" });
    COMMANDS.answerOrder(st, sup, id, true);
    proforma(id, f, "PI-JAD-26-0757");
    send(id, imp, "SETTLE", { number: f.transfer.ref, date: f.transfer.date, currency: "USD", total: f.total, payAccount: P.OTHER_ACCOUNT.account }, "mt-v1");
    const v1 = check(id, "transfer"); log(`57 v1 ${v1}`);
    expect(v1[0]).toMatch(/^warn/);
    send(id, imp, "SETTLE", { number: f.transfer.fixed, date: f.transfer.date, currency: "USD", total: f.total, payAccount: P.SUPPLIER.bank.account }, "mt-v2");
    expect(check(id, "transfer")[0] ?? "pass").toMatch(/^pass/);
    COMMANDS.confirmPayment(st, sup, id);
    invoice(id, f);
    send(id, sup, "BL", { number: f.bl, date: f.dates.bl, vessel: f.vessel, voyage: f.voyage, container: f.container, packages: f.packages, grossKg: f.gross, pol: "Mersin", polCode: "TRMER", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" }, "BL", { etd: f.dates.bl, eta: f.dates.eta });
    expect(file(id).checklist.map((i) => i.type)).not.toContain("PL");
    COMMANDS.updateDates(st, imp, id, file(id).etd, NOW);
    send(id, imp, "DO", { number: "GMA-DO-26-9248", against: "original", date: f.dates.bl });
    all(id, "57 at the end");
    expect(file(id).checklist.filter((i) => !i.doc && i.type !== "MANDATE").map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });
});
