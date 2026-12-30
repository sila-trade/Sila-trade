import { appendFileSync } from "node:fs";
import { createRequire } from "node:module";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { againstTerms } from "@core/bank";
import { goodsAtBankCard } from "@core/file-page";
import { runChecks } from "@core/engine";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The demo account's pack 58 replayed (scripts/packs/demo-58.cjs): basmati rice by sea under Qibla Bank's letter of
// credit, as packs-53-57 does for the other five. The shipment opened as its select sheet says, each document sent with
// what the sheet has the sender type, the planted defect (a bill to the shipper's order where the credit calls for the
// issuing bank's) caught by the credit's terms, its corrected copy clearing it, and nothing else failing. PACKS_LOG=<file>
// writes what each step asked and found.
const P = createRequire(import.meta.url)("../../scripts/packs/demo-58.cjs");
const OUT = process.env.PACKS_LOG;
const log = (x: string) => { if (OUT) appendFileSync(OUT, x + "\n"); };
const NOW = `${P.DAY}T08:00:00.000Z`;
type A = { org: string; person: string };
const imp: A = { org: "gulf", person: "p-fatima" }, sup: A = { org: "jebel", person: "p-rashid" }, qibla: A = { org: "qibla", person: "p-dalal" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const asked = (id: string) => file(id).checklist.map((i) => `${i.type}(${i.owner}${i.doc ? "" : ", open"})`).join(", ");
const item = (id: string, t: string) => { const i = [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t); if (!i) throw new Error(`${t} not asked: ${asked(id)}`); return i; };
const failing = (id: string) => runChecks(st, file(id)).filter((c) => c.state === "fail" || c.state === "warn").map((c) => `${c.key}: ${c.detail?.en}`);
const all = (id: string, tag: string) => log(`-- ${tag}\n` + runChecks(st, file(id)).map((c) => `   ${c.state} ${c.key}: ${c.label.en} :: ${c.detail?.en ?? ""}`).join("\n"));
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, a: A, t: string, e: Record<string, unknown>, tag = t, dates?: { etd?: string; eta: string }) =>
  FORM.submitDocument(st, a, id, item(id, t).key, pdf(`${id}-${tag}`), "member", dates ? { dates } as never : undefined, e as never);
type F = Record<string, any>;
const lines = (f: F) => f.lines.map((l: F) => ({ desc: { en: l.desc, ar: l.desc }, hs: l.hs, qty: l.qty, unit: l.unit, unitPrice: l.price, value: Math.round(l.qty * l.price * 100) / 100,
  netKg: l.net, grossKg: l.gross, packages: l.packages, origin: l.origin, batch: l.batch, produced: l.produced, expires: l.expires, packSize: l.packSize }));
const pay = { payBank: P.SUPPLIER.bank.name, payBic: P.SUPPLIER.bank.bic, payAccount: P.SUPPLIER.bank.account };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

describe("pack 58 through Sila's rules", () => {
  it("58: basmati rice by sea under Qibla Bank's credit: the bill to the shipper's order", () => {
    const f = P.S58, c = f.credit;
    const id = COMMANDS.createShipment(st, imp, { country: "IN", from: "IN", exporter: "jebel", currency: f.currency, incoterm: f.incoterm, codes: ["100630000000"],
      value: Math.round(f.total), share: true, broker: "mirqab", autoRelease: true, mode: "sea", post: "shuwaikh", payment: "lc", billKind: "paper" } as NewShipment) as string;
    COMMANDS.answerOrder(st, sup, id, true);
    log(`58 asked: ${asked(id)}`);
    send(id, sup, "PROFORMA", { number: f.proformaNo, date: f.dates.pi, currency: f.currency, incoterm: "CFR", total: f.total, lines: lines(f) });
    send(id, imp, "PAAF", { number: f.permit.number, date: f.permit.date, validUntil: f.permit.until });
    COMMANDS.shareWithBank(st, imp, id, "qibla", [item(id, "PROFORMA").doc!], [item(id, "LC").key]);
    send(id, qibla, "LC", { number: c.number, date: c.date, currency: f.currency, total: f.total, latestShipment: c.latest, validUntil: c.expiry,
      availableWith: "Any bank", presentationDays: c.days, calls: ["INV", "PL", "BL", "COO", "HEALTH", "PHYTO"], consigneeAsked: "order_issuing_bank" });
    send(id, sup, "INV", { originCertified: true, number: f.invoiceNo, date: f.dates.inv, currency: f.currency, incoterm: f.incoterm, total: f.total, marks: f.marks, lines: lines(f), ...pay, creditRef: c.number });
    send(id, sup, "PL", { number: f.plNo, date: f.dates.inv, lines: lines(f) });
    send(id, sup, "HEALTH", { number: f.health.number, date: f.health.date, verifyRef: f.health.verify, issuingBody: f.health.body, produced: f.lines[0].produced, covers: { batches: f.lines.map((l: F) => l.batch) } });
    send(id, sup, "PHYTO", { number: f.phyto.number, date: f.phyto.date, issuingBody: f.phyto.body });
    send(id, sup, "COO", { number: f.coo.number, date: f.coo.date, issuedIn: "IN", issuingBody: f.coo.chamber, lines: lines(f) });
    const bl = (consignee: string, tag: string) => send(id, sup, "BL", { number: f.bl, date: f.dates.bl, vessel: f.vessel, voyage: f.voyage, container: f.container, packages: f.packages, grossKg: f.gross,
      pol: "Mundra", polCode: "INMUN", pod: "Shuwaikh Port", podCode: "KWSWK", consignee }, tag, { etd: f.dates.bl, eta: f.dates.eta });
    const asks = () => againstTerms(st, file(id)).find((r) => r.label.en === "Consignee the credit asks for");
    bl("jebel", "bl-v1");
    const v1 = asks(); log(`58 v1 ${v1?.ok} ${v1?.detail.en}`);
    expect(v1?.ok).toBe(false);
    bl("qibla", "bl-v2");
    const v2 = asks(); log(`58 v2 ${v2?.ok} ${v2?.detail.en}`);
    expect(v2?.ok).toBe(true);
    // (the bank's card of the goods it holds says the bill is made out to its order, not that it names the bank as
    // consignee: run on Test, 20 December)
    expect(goodsAtBankCard(st, file(id), "qibla", qibla)?.sub?.en).toBe("The transport document is made out to your order.");
    log(`58 bank rows: ${againstTerms(st, file(id)).map((r) => `${r.ok} ${r.label.en}: ${r.detail.en}`).join(" | ")}`);
    expect(againstTerms(st, file(id)).filter((r) => r.ok === false).map((r) => `${r.label.en}: ${r.detail.en}`)).toEqual([]);
    all(id, "58 at the end");
    log(`58 open: ${asked(id)}`);
    expect(file(id).checklist.filter((i) => !i.doc && !["MANDATE", "DO"].includes(i.type)).map((i) => i.type)).toEqual([]);
    expect(failing(id)).toEqual([]);
  });
});
