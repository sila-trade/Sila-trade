import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { DATED, stillNeeded } from "@core/doc-fields";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A document's date is the one printed on it, never the day it was sent (audit DCT-02): the invoice, the packing list,
// the transport document and the delivery order are refused without it, so the declaration never prints the upload day
// as the invoice date, and a credit's periods never count from it.

const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
const LINES = [{ desc: { en: "Cotton towels", ar: "مناشف قطنية" }, hs: "630260000000", qty: 500, unit: "pcs", unitPrice: 3, value: 1500, netKg: 400, grossKg: 450, packages: 50, origin: "CN" }];
let st: State;
const open = () => COMMANDS.createShipment(st, importer, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "paper", share: true, etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["630260000000"] }) as string;
const f = (id: string) => st.shipments.find((x) => x.id === id)!;
const row = (id: string, type: string) => f(id).checklist.find((i) => i.type === type && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a").slice(0, 64) });
const invoice = (date?: string) => ({ number: "NB-INV-7731", currency: "USD", incoterm: "CFR Shuwaikh", total: 1500, lines: LINES, ...(date ? { date } : {}) });

describe("the date printed on the document", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); setEnv({ fabricate: false, now: () => Date.parse("2026-11-04T08:00:00.000Z") }); });

  it("the invoice, the packing list, the transport documents and the delivery order ask for it", () => {
    for (const t of ["INV", "PROFORMA", "PL", "WEIGHT", "BL", "SWB", "EBL", "AWB", "HAWB", "CMR", "DO"] as const) expect(DATED).toContain(t);
    expect(stillNeeded({ type: "BL", value: { number: "GRL26DMM0533" } }).map((x) => x.key)).toContain("date");
    // a certificate's form doesn't, yet
    expect(stillNeeded({ type: "COO", value: { number: "CCPIT-26-1" } }).map((x) => x.key)).not.toContain("date");
  });

  it("an invoice sent without its date is refused, in both languages", () => {
    const id = open();
    // (COMMANDS itself: the test form fills what the form requires)
    expect(() => COMMANDS.submitDocument(st, supplier, id, row(id, "INV").key, pdf("inv1"), "link", undefined, invoice()))
      .toThrow("Enter the date printed on the document.");
    let refused: unknown;
    try { COMMANDS.submitDocument(st, supplier, id, row(id, "INV").key, pdf("inv1"), "link", undefined, invoice()); } catch (e) { refused = e; }
    expect(refused).toMatchObject({ code: "incomplete", reason: { ar: "أدخلوا التاريخ المطبوع على المستند." } });
    expect(row(id, "INV").doc).toBeUndefined();
  });

  it("a bill of lading without its date is refused", () => {
    const id = open();
    expect(() => COMMANDS.submitDocument(st, supplier, id, row(id, "BL").key, pdf("bl1"), "link", undefined, { number: "GRL26DMM0533", consignee: "gulf" }))
      .toThrow("Enter the date printed on the document.");
  });

  it("with its date, the document keeps the date printed on it, not the day it was sent", () => {
    const id = open();
    FORM.submitDocument(st, supplier, id, row(id, "INV").key, pdf("inv2"), "link", undefined, invoice("2026-10-02"));
    expect(st.docs[row(id, "INV").doc!].date.slice(0, 10)).toBe("2026-10-02");
  });
});
