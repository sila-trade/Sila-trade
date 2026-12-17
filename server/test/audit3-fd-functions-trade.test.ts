import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { orderOf } from "@core/engine";
import { endingOf } from "@core/ending";
import { resetEnv, setEnv } from "@core/env";
import { canDeclineRequest } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc, viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// FD, third audit: functions no suite ran as their party (FUN-016; docs/audit/3/functions-91.csv), each run here as its
// party: the importer, the supplier, the forwarder, the line, the broker and Sila itself. Belongs in: the core lane,
// beside the file each block names (order-change, run-fixes, insurance-buyer, send-doc, choices, filed, ending,
// decline-request, links-keys, appointment-standing).

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const heard = (org: string, id: string) => [...st.notices.filter((n) => n.org === org).map((n) => n.title.en), ...st.mails.filter((m) => m.to === org).map((m) => m.subject.en)].filter((t) => t.includes(id));
const open = (more: Partial<NewShipment> = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "advance", billKind: "paper", etd: "2026-10-20", eta: "2026-11-10", ...more } as NewShipment) as string;
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  return id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("the importer", () => {
  it("F1-IMP-022: changes an accepted order; the supplier accepts it; a second change is withdrawn", () => {
    const id = open();
    COMMANDS.answerOrder(st, seller, id, true);
    COMMANDS.correctDetails(st, imp, id, { payment: "open" });
    expect(file(id).payment).toBe("advance");
    expect(orderOf(file(id))?.change).toBeDefined();
    COMMANDS.answerOrderChange(st, seller, id, true);
    expect(file(id).payment).toBe("open");
    COMMANDS.correctDetails(st, imp, id, { terms: { rule: "CIF" } });
    expect(orderOf(file(id))?.change).toBeDefined();
    COMMANDS.withdrawOrderChange(st, imp, id);
    expect(orderOf(file(id))?.change).toBeUndefined();
    expect(file(id).incoterm).toBe("CFR Shuwaikh");
  });

  it("F1-IMP-023: accepts that the invoice's prices differ from the proforma by agreement", () => {
    const id = open({ payment: "open", incoterm: "CIF Shuwaikh", billKind: "swb" });
    const line = (price: number) => ({ desc: { en: "Coffee cups", ar: "أكواب" }, hs: "940542000000", qty: 24000, unit: "pcs", unitPrice: price, value: 24000 * price, netKg: 5, grossKg: 6, packages: 1, origin: "CN" });
    const pi = file(id).checklist.find((i) => i.type === "PROFORMA");
    if (pi && !pi.doc) FORM.submitDocument(st, seller, id, pi.key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", total: 20400, lines: [line(0.85)] } as never);
    FORM.submitDocument(st, seller, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1", currency: "USD", total: 24000 * 0.8, incoterm: "CIF Shuwaikh", marks: "GULF", date: AT, lines: [line(0.8)] } as never);
    const check = () => file(id).checks.find((c) => c.key === "proforma");
    expect(check()?.state).toBe("warn");
    expect(() => COMMANDS.confirmPriceChange(st, seller, id)).toThrow();
    COMMANDS.confirmPriceChange(st, imp, id);
    expect(check()?.state).toBe("pass");
  });

  it("F1-IMP-054: under CFR the importer adds its own cargo insurance; the risks covered are carried", () => {
    const id = open({ payment: "open", billKind: "swb" });
    const rule = st.rules.find((r) => r.id === "T-INSBUYER");
    expect(rule).toBeDefined();
    COMMANDS.askOptional(st, imp, id, "T-INSBUYER");
    const ins = file(id).checklist.find((i) => i.type === "INSCERT")!;
    expect(ins.owner).toBe("gulf");
    FORM.submitDocument(st, imp, id, ins.key, pdf("ins"), "member", undefined, { number: "POL-1", currency: "USD", total: 22000, cover: "ICC (A)" } as never);
    const d = st.docs[file(id).checklist.find((i) => i.type === "INSCERT")!.doc!];
    expect(d.submittedBy).toBe("gulf");
    expect(JSON.stringify(d)).toContain("ICC (A)");
  });

  it("F1-IMP-063: asks for a document good to add, with what it gets the importer (KUCAS's rule as listed)", () => {
    const id = open({ payment: "open", billKind: "swb" });
    const optional = st.rules.filter((r) => (r as { optional?: boolean }).optional || r.id.startsWith("T-")).map((r) => r.id);
    expect(optional).toContain("T-INSBUYER");
    const before = file(id).checklist.length;
    COMMANDS.askOptional(st, imp, id, "T-INSBUYER");
    expect(file(id).checklist.length).toBe(before + 1);
    expect(() => COMMANDS.askOptional(st, seller, id, "T-INSBUYER")).toThrow();
  });

  it("F1-IMP-065 and F1-CMP-001: sends a document on to another company on the file; adds one from the library; asks one of anyone", () => {
    const id = open({ payment: "open", billKind: "swb" });
    FORM.addDocument(st, imp, id, "SETTLE", pdf("tt"), { number: "TT-1", currency: "USD", total: 1000 } as never);
    const tt = file(id).docs.map((d) => st.docs[d]).find((d) => d?.type === "SETTLE")!;
    expect(seesDoc(st, file(id), "mirqab", tt.id)).toBe(false);
    COMMANDS.sendDoc(st, imp, id, tt.id, ["mirqab"]);
    expect(seesDoc(st, file(id), "mirqab", tt.id)).toBe(true);
    COMMANDS.askDocument(st, imp, id, "INSPECTION", { name: "Gulf Inspection Co", email: "ops@gulf-inspection.example", country: "KW" });
    expect(Object.values(st.orgs).some((o) => o.email === "ops@gulf-inspection.example")).toBe(true);
  });

  it("F1-IMP-066: adds any document from the library to the file", () => {
    const id = open({ payment: "open", billKind: "swb" });
    const n = file(id).docs.length;
    FORM.addDocument(st, imp, id, "CONTRACT" as never, pdf("contract"), { number: "SC-1" } as never);
    expect(file(id).docs.length).toBe(n + 1);
  });

  it("F1-IMP-067: opens what came in for an ask, so the step moves on; only the asker opens it", () => {
    const id = open({ payment: "open", billKind: "swb" });
    COMMANDS.askDocument(st, imp, id, "INSPECTION", { name: "Gulf Inspection Co", email: "ops@gulf-inspection.example", country: "KW" });
    const insp = Object.values(st.orgs).find((o) => o.email === "ops@gulf-inspection.example")!;
    const it0 = file(id).checklist.find((i) => i.owner === insp.id)!;
    FORM.submitDocument(st, actor(insp.id), id, it0.key, pdf("rep"), "link", undefined, { number: "REP-1", date: "2026-09-30" });
    expect(() => COMMANDS.openAsked(st, seller, id, it0.key)).toThrow();
    COMMANDS.openAsked(st, imp, id, it0.key);
    expect(file(id).checklist.find((i) => i.key === it0.key)!.opened).toMatchObject({ by: "p-fatima" });
  });

  it("F1-IMP-084: sees the carrier's free time from the delivery order (no charges after it are carried: partly)", () => {
    const id = open({ payment: "open", billKind: "swb", incoterm: "CIF Shuwaikh" });
    const bill = file(id).checklist.find((i) => ["BL", "EBL", "SWB"].includes(i.type))!;
    FORM.submitDocument(st, actor(bill.owner), id, bill.key, pdf("swb"), "member", undefined, { number: "SWB-1" });
    now = Date.parse("2026-11-11T09:00:00.000Z");
    const dOrder = item(id, "DO");
    const until = new Date(now + 5 * DAY).toISOString();
    FORM.submitDocument(st, actor(dOrder.owner), id, dOrder.key, pdf("do"), "member", undefined, { number: "DO-1", freeUntil: until });
    expect(viewFor(st, "gulf").shipments.find((x) => x.id === id)!.freeUntil?.slice(0, 10)).toBe(until.slice(0, 10));
  });

  it("F1-IMP-091: records customs' release, then the gate pass, goods collected (after filing on)", () => {
    setEnv({ agencies: true, afterFiling: true });
    const id = open({ payment: "open", billKind: "paper", incoterm: "CFR Shuwaikh", codes: ["940542000000"] });
    const s = file(id);
    s.declaration = { ...s.declaration, state: "filed", approvedAt: AT, approvedBy: "p-khalid", tempNo: "T-26-0001", filedAt: AT, duty: { amount: 120 } };
    now = Date.parse("2026-11-11T09:00:00.000Z");
    for (const x of endingOf(st, file(id)).filter((y) => y.id.startsWith("decision:"))) COMMANDS.recordStep(st, imp, id, x.id, { ref: "AG-R-26-1", kind: "released" });
    COMMANDS.recordRelease(st, imp, id, { ref: "REL-26-1" });
    expect(file(id).declaration.release).toMatchObject({ org: "gulf" });
    COMMANDS.recordStep(st, imp, id, "gate", { ref: "KPA-GP-26-1" });
    COMMANDS.recordStep(st, imp, id, "delivered", {});
    const steps = endingOf(st, file(id)).map((x) => `${x.id}:${x.state}`);
    expect(steps).toEqual(expect.arrayContaining(["gate:done", "delivered:done"]));
  });

  it("F1-IMP-097: records an agency's refusal from its notice (no re-export file follows: partly)", () => {
    setEnv({ agencies: true, afterFiling: true });
    const id = open({ payment: "open", billKind: "paper", codes: ["841810000000"], country: "IN" });
    const s = file(id);
    s.declaration = { ...s.declaration, state: "filed", approvedAt: AT, approvedBy: "p-khalid", tempNo: "T-26-0002", filedAt: AT, duty: { amount: 120 } };
    const dec = endingOf(st, file(id)).find((y) => y.id.startsWith("decision:"))!;
    COMMANDS.recordStep(st, imp, id, dec.id, { ref: "PAI-REF-26-1", kind: "refused" });
    expect(file(id).after?.[dec.id]).toMatchObject({ kind: "refused", org: "gulf" });
  });

  it("F1-CMP-004: comments on a document for a party on the file", () => {
    const id = open({ payment: "open", billKind: "swb" });
    COMMANDS.sendMessage(st, imp, "ningbo", { en: "The invoice's marks are wrong", ar: "العلامات خاطئة" }, id, "INV");
    expect((st.messages ?? []).find((m) => m.shipment === id && m.to === "ningbo")).toMatchObject({ from: "gulf", type: "INV" });
  });

  it("F1-CMP-011: the file's status comes from Sila's own acts (no port events: partly)", () => {
    const id = open({ payment: "open", billKind: "swb" });
    const events = file(id).events.length;
    COMMANDS.answerOrder(st, seller, id, true);
    expect(file(id).events.length).toBeGreaterThan(events);
  });
});

describe("the forwarder and the line", () => {
  it("F1-FWD-006: the forwarder declines a booking with its reason", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra", codes: ["100630000000"], payment: "open" });
    COMMANDS.appointBroker(st, imp, file(id).broker!, true, id);
    const wafra = actor("wafra");
    expect(canDeclineRequest(file(id), wafra)).toBe(true);
    COMMANDS.declineRequest(st, wafra, id, "No space this month");
    expect(file(id).turnedDown?.at(-1)).toMatchObject({ org: "wafra", as: "forwarder", reason: "No space this month" });
  });

  it("F1-FWD-008: the forwarder puts its booking confirmation on the file and sends it to the supplier", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra", codes: ["100630000000"], payment: "open" });
    const wafra = actor("wafra");
    FORM.addDocument(st, wafra, id, "BOOKING" as never, pdf("bk"), { number: "BK-1" } as never);
    const bk = file(id).docs.map((d) => st.docs[d]).find((d) => (d?.type as string | undefined) === "BOOKING")!;
    expect(bk.submittedBy).toBe("wafra");
    COMMANDS.sendDoc(st, wafra, id, bk.id, ["ningbo"]);
    expect(seesDoc(st, file(id), "ningbo", bk.id)).toBe(true);
  });

  it("F1-LIN-009: the line declines a request with its reason", () => {
    const id = open({ payment: "open", billKind: "swb", incoterm: "CIF Shuwaikh" });
    COMMANDS.askLine(st, seller, id, "pearl");
    COMMANDS.declineRequest(st, actor("pearl"), id, "We don't carry this cargo");
    expect(file(id).turnedDown?.at(-1)).toMatchObject({ org: "pearl", reason: "We don't carry this cargo" });
  });
});

describe("the supplier, the broker and Sila", () => {
  it("F1-SUP-019: the supplier messages the buyer and its broker about the file", () => {
    const id = open({ payment: "open", billKind: "swb" });
    COMMANDS.sendMessage(st, seller, "gulf", { en: "Shipped today", ar: "شُحنت اليوم" }, id);
    COMMANDS.sendMessage(st, seller, "mirqab", { en: "Marks corrected", ar: "صُحّحت" }, id);
    expect((st.messages ?? []).filter((m) => m.shipment === id && m.from === "ningbo").map((m) => m.to).sort()).toEqual(["gulf", "mirqab"]);
    expect(heard("gulf", id).length).toBeGreaterThan(0);
  });

  it("F1-BRK-010: the broker opens a file for a client whose appointment is in force, none for one still to sign (the owner, 17 December)", () => {
    const o = { mode: "sea", country: "CN", post: "shuwaikh", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["940542000000"], share: false } as const;
    const id = COMMANDS.createShipment(st, broker, { ...o, importer: "gulf" } as never) as string;
    expect(st.shipments.find((s) => s.id === id)).toMatchObject({ importer: "gulf", broker: "mirqab", createdBy: "mirqab" });
    // (Kuwait Auto Parts invited the brokerage, its appointment not signed yet)
    expect(() => COMMANDS.createShipment(st, broker, { ...o, importer: "kap" } as never)).toThrow(expect.objectContaining({ code: "client_opens" }));
  });

  it("F1-AUT-005: Sila carries a supplier's standing to every file it is on", () => {
    const o = st.orgs.ningbo;
    o.kyb!.given = { at: AT, extract: "DOC-EXTRACT", registryNo: "91330206MA2H7K4Q1X", authority: "SAMR", signatory: "Chen Wei", iban: "CN0012345678901234", bank: "Bank of Ningbo" };
    o.member = false;
    COMMANDS.giveKyb(st, seller, { registryNo: "91330206MA2H7K4Q1X", authority: "SAMR", signatory: "Chen Wei", iban: "CN9998887776665554", bank: "Bank of China" });
    COMMANDS.kybCarried(st, null, "ningbo");
    expect(o.kyb!.changed!.told).toBe(true);
    expect(st.notices.some((n) => n.org === "gulf" && /changed its bank account/i.test(n.title.en))).toBe(true);
  });
});
