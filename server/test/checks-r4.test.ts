import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { searchTariff } from "@core/tariff";
import { FORM } from "./form";
import { billDraftOpen } from "@core/bills";
import { cooLines, docOf, proformaCheck, recheck, samePlace } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Doc, Line, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The checks the audit found wrong (CR12-002 to CR12-008): each now compares what its rule says, matches lines by their
// goods, and sends back what it fails to the document's sender.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const L = (desc: string, hs: string, extra: Partial<Line> = {}): Line => ({ desc: { en: desc, ar: desc }, hs, qty: 10, unit: "pcs", unitPrice: 10, value: 100, netKg: 1, grossKg: 1, packages: 1, origin: "CN", ...extra });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("the checks, as their rules say", () => {
  it("a delivery order for another air waybill goes back to its issuer (CR12-002)", () => {
    const s = file("SF-26-0398"), order = docOf(st, s, "DO")!;
    order.releases = "229-99999999";
    recheck(st, s);
    expect(s.checks?.find((c) => c.key === "delivery-order")?.state).toBe("fail");
    expect(s.checklist.find((i) => i.type === "DO")?.state).toBe("needs_correction");
  });

  it("food's expiry is read on the packing list line for the same goods, whatever the invoice's order (CR12-003)", () => {
    const s = st.shipments.find((x) => docOf(st, x, "PL")?.lines?.some((l) => !!l.expires))!;
    const pl = docOf(st, s, "PL")!, inv = docOf(st, s, "INV")!;
    // the invoice lists office desks first; the packing list keeps its own order, the food first, lapsed before arrival
    const desks = L("Office desks", "940330000000");
    inv.lines = [desks, ...(inv.lines ?? [])];
    s.lines = [desks, ...s.lines];
    // (the first food line alone lapses: read by place, it would be taken for the desks)
    const first = pl.lines!.findIndex((l) => !!l.expires);
    pl.lines = pl.lines!.map((l, i) => (i === first ? { ...l, expires: "2026-09-01" } : l.expires ? { ...l, expires: "2027-12-31" } : l));
    expect(first).toBe(0);
    recheck(st, s);
    expect(s.checks?.find((c) => c.key === "shelf-life")?.state).toBe("fail");
  });

  it("a certificate of origin's lines are matched by goods, not by place (CR12-004)", () => {
    const file = [L("Turmeric powder", "091030000000", { origin: "IN" }), L("Dried chillies", "090421000000", { origin: "LK" })];
    const coo = { lines: [L("Dried chillies", "090421000000", { origin: "LK" }), L("Turmeric powder", "091030000000", { origin: "IN" })] } as unknown as Doc;
    expect(cooLines(coo, file).map((l) => l?.origin)).toEqual(["IN", "LK"]);
    // a certificate that names no codes nor goods: by place, as before
    const bare = { lines: [L("", "", { origin: "IN" }), L("", "", { origin: "LK" })] } as unknown as Doc;
    expect(cooLines(bare, file).map((l) => l?.origin)).toEqual(["IN", "LK"]);
  });

  it("a country stands only for places in it; places sharing a common word are not the same (CR12-005)", () => {
    expect(samePlace("Shuwaikh Port", "China")).toBe(false);
    expect(samePlace("Shuwaikh Port", "Kuwait")).toBe(true);
    expect(samePlace("Hamburg, Germany", "Germany")).toBe(true);
    expect(samePlace("Hamburg, Germany", "China")).toBe(false);
    // a place whose country Sila can't tell may be in it
    expect(samePlace("Hamburg", "Germany")).toBe(true);
    expect(samePlace("Mina Abdullah", "Mina Al Ahmadi")).toBe(false);
    expect(samePlace("Jebel Ali", "Jebel Ali Port")).toBe(true);
  });

  it("an invoice line the proforma doesn't list is a difference (CR12-006)", () => {
    const pf = { id: "PF", type: "PROFORMA", currency: "USD", number: "PF-1", lines: [L("Office desks", "940330000000", { unitPrice: 118, value: 1180 })] } as unknown as Doc;
    const inv = { id: "I", type: "INV", currency: "USD", lines: [L("Office desks", "940330000000", { unitPrice: 118, value: 1180 }), L("Office chairs", "940130000000", { unitPrice: 999, value: 9990 })] } as unknown as Doc;
    const s = { id: "SF-X", checklist: [{ key: "pf", type: "PROFORMA", doc: "PF" }], docs: ["PF"] } as unknown as Shipment;
    const c = proformaCheck({ docs: { PF: pf, I: inv } } as unknown as State, s, [inv])!;
    expect(c.state).toBe("warn");
    expect(c.detail.en).toMatch(/Office chairs at USD 999.*not on the proforma/);
    // the same goods without codes on either: matched by their description, no difference
    const pf2 = { ...pf, lines: [L("Office desks", "", { unitPrice: 118 })] } as unknown as Doc, inv2 = { ...inv, lines: [L("Office desks", "", { unitPrice: 118 })] } as unknown as Doc;
    expect(proformaCheck({ docs: { PF: pf2 } } as unknown as State, s, [inv2])!.state).toBe("pass");
  });

  it("an import licence renewed clears the files being prepared too (CR12-007)", () => {
    const paper = Object.values(st.docs).find((d) => d.type === "IL" && d.number === "IL-2025-097311")!;
    paper.validUntil = "2026-09-30";
    const prepared = st.shipments.find((s) => s.importer === "dhow" && s.declaration.state === "draft" && !s.cancelled)!;
    expect(prepared, "a dhow file being prepared").toBeDefined();
    recheck(st, prepared);
    expect(prepared.checks?.find((c) => c.key === "licence")?.state).toBe("fail");
    COMMANDS.renewPaper(st, { org: "dhow", person: "p-saud" }, "IL", { name: "il.pdf", size: 1000 }, { number: "IL-2026-097311", date: "2026-09-29", validUntil: "2027-09-30" });
    expect(prepared.checks?.find((c) => c.key === "licence")?.state ?? "pass").not.toBe("fail");
  });

  it("a halal certificate dated after the goods shipped goes back to its sender, on the file (DOC-006)", () => {
    // frozen lamb from Australia, the halal certificate sent by the seller
    const code = searchTariff("020442").map((l) => l.code).find((c) => c.length === 12)!;
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "AU", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: [code], share: true, payment: "open", billKind: "swb" }) as string;
    const s = file(id);
    s.etd = "2026-09-20";
    const item = s.checklist.find((i) => i.type === "HALAL")!;
    expect(item, "a halal certificate asked").toBeDefined();
    FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, item.key, { name: "halal.pdf", size: 1000 }, "link", undefined, { number: "HAL-AU-26-0091", date: "2026-09-15" });
    const halal = docOf(st, s, "HALAL")!;
    recheck(st, s);
    expect(s.checks?.find((c) => c.key === "halal-dates")?.state).toBe("pass");
    halal.date = new Date(Date.parse(s.etd!) + 3 * 864e5).toISOString().slice(0, 10);
    recheck(st, s);
    expect(s.checks?.find((c) => c.key === "halal-dates")).toMatchObject({ state: "fail", detail: { en: expect.stringMatching(/after the goods shipped/) } });
    expect(s.checklist.find((i) => i.type === "HALAL")?.state).toBe("needs_correction");
  });

  it("insurance below the clauses the terms of sale set is flagged, never sent back (DOC-004, OD-49)", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIP Shuwaikh",
      codes: ["940542000000"], share: true, payment: "open", billKind: "swb" }) as string;
    const s = file(id), item = s.checklist.find((i) => i.type === "INSCERT" || i.type === "INSPOL")!;
    expect(item, "the insurance asked under CIP").toBeDefined();
    const send = (clauses: "A" | "C") => FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, item.key, { name: `ins-${clauses}.pdf`, size: 1000 }, "link", undefined,
      { number: `INS-26-${clauses}`, date: "2026-09-28", currency: "USD", total: 1100, clauses });
    send("C");
    expect(s.checks?.find((c) => c.key === "insurance-clauses")).toMatchObject({ state: "warn", detail: { en: expect.stringMatching(/\(C\); under CIP the seller insures on at least clauses \(A\)/) } });
    expect(s.checklist.find((i) => i.key === item.key)?.state).not.toBe("needs_correction");
    send("A");
    expect(s.checks?.find((c) => c.key === "insurance-clauses")?.state).toBe("pass");
  });

  // Incoterms 2020 CIF A5 and CIP A5: the seller insures at least the contract price plus 10 %, in the contract's
  // currency, whatever the payment; a cover at 100 % of the invoice passed every check (audit t5-05, t3b-04)
  it("insurance below 110 % of the invoice under CIP is flagged for the buyer, outside a credit too (t5-05, t3b-04)", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIP Shuwaikh",
      codes: ["940542000000"], share: true, payment: "open", billKind: "swb" }) as string;
    const s = file(id), ins = s.checklist.find((i) => i.type === "INSCERT" || i.type === "INSPOL")!, inv = s.checklist.find((i) => i.type === "INV")!;
    FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, inv.key, { name: "inv.pdf", size: 1000 }, "link", undefined,
      { number: "INV-26-55", date: "2026-09-27", currency: "USD", total: 26100, lines: [L("LED panel lights", "940542000000", { qty: 261, unitPrice: 100, value: 26100 })] });
    const send = (total: number, currency = "USD") => FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, ins.key, { name: `ins-${total}.pdf`, size: 1000 }, "link", undefined,
      { number: `INS-26-${total}-${currency}`, date: "2026-09-28", currency, total, clauses: "A" });
    send(26100);
    expect(s.checks?.find((c) => c.key === "insurance-clauses")).toMatchObject({ state: "warn", detail: { en: expect.stringMatching(/insures USD 26,100.*at least the contract price plus 10 %, USD 28,710/) } });
    expect(s.checklist.find((i) => i.key === ins.key)?.state).not.toBe("needs_correction");
    send(28710, "EUR");
    expect(s.checks?.find((c) => c.key === "insurance-clauses")).toMatchObject({ state: "warn", detail: { en: expect.stringMatching(/in EUR, the contract is in USD/) } });
    send(28710);
    expect(s.checks?.find((c) => c.key === "insurance-clauses")).toMatchObject({ state: "pass", detail: { en: expect.stringMatching(/USD 28,710, at least 110 %/) } });
  });

  it("a bill received for shipment is shipped on its on-board notation's day, which the credit's latest shipment is read against (DOC-005)", () => {
    const s = st.shipments.find((x) => x.payment === "lc" && !x.cancelled && docOf(st, x, "LC")?.latestShipment && (docOf(st, x, "BL") ?? docOf(st, x, "EBL")))!;
    const lc = docOf(st, s, "LC")!, tr = (docOf(st, s, "BL") ?? docOf(st, s, "EBL"))!;
    tr.date = lc.latestShipment!;
    delete tr.onBoard;
    recheck(st, s);
    const before = s.checks?.find((c) => c.key === "credit")?.detail.en ?? "";
    tr.boarding = "received";
    tr.onBoard = new Date(Date.parse(lc.latestShipment!) + 3 * 864e5).toISOString().slice(0, 10);
    recheck(st, s);
    const after = s.checks?.find((c) => c.key === "credit");
    expect(after?.state).not.toBe("pass");
    expect(after?.detail.en).not.toBe(before);
  });

  it("a bill can't be on board after its own arrival day (CR12-008)", () => {
    // the forwarder drafts its house bill with an arrival; a later change names only the day on board, after it
    const fwd = { org: "wafra", person: "p-bader" };
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB",
      codes: ["100630000000"], share: false, broker: "mirqab", payment: "open", billKind: "ebl" }) as string;
    COMMANDS.startBl(st, fwd, id, "form");
    COMMANDS.saveBl(st, fwd, id, { onBoard: "2026-09-20T06:00:00.000Z", eta: "2026-09-25T06:00:00.000Z" });
    const s = file(id), issuer = fwd, after = "2026-09-28T06:00:00.000Z";
    expect(billDraftOpen(s)).toBe(true);
    expect(() => COMMANDS.saveBl(st, issuer, s.id, { onBoard: after })).toThrow(/arrive after they are loaded/);
  });
});
