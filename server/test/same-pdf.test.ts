import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { recheck, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The same uploaded PDF as two papers (audit DAT-04): the invoice of two shipments under two numbers, or one PDF sent as
// both the invoice and the bill of lading. The seller's invoice and packing list may be one PDF (a combined commercial
// invoice and packing list).

const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
const PDF = { name: "NEL-6CFIK.pdf", size: 48_000, sha256: "e1965610".repeat(8) };
const LINES = [{ desc: { en: "Cotton towels", ar: "مناشف قطنية" }, hs: "630260000000", qty: 500, unit: "pcs", unitPrice: 3, value: 1500, netKg: 0, grossKg: 0, packages: 0, origin: "CN" }];
let st: State;
const at = (iso: string) => setEnv({ now: () => Date.parse(iso) });
const open = (by = importer) => COMMANDS.createShipment(st, by, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "paper", share: true, etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["630260000000"] }) as string;
const f = (id: string) => st.shipments.find((x) => x.id === id)!;
const row = (id: string, type: string) => f(id).checklist.find((i) => i.type === type)!;
const send = (id: string, type: string, entered: Record<string, unknown>, file: { name: string; size: number; sha256?: string } = PDF) =>
  FORM.submitDocument(st, supplier, id, row(id, type).key, file, "link", undefined, entered);
const inv = (number: string) => ({ number, currency: "USD", incoterm: "CFR Shuwaikh", lines: LINES });
const dup = (id: string) => runChecks(st, f(id)).find((c) => c.key === "duplicate")!;

describe("the same PDF as two papers", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); });

  it("one PDF as the invoice of two shipments under two numbers: the second is told, and sends the one for its shipment", () => {
    at("2026-10-02T08:00:00.000Z"); const a = open(); const b = open();
    at("2026-10-03T08:00:00.000Z"); send(a, "INV", inv("NEL-6CFIK-A"));
    at("2026-10-04T08:00:00.000Z"); send(b, "INV", inv("NEL-6CFIK-B"));
    expect(dup(a).state).toBe("pass");
    expect(dup(b)).toMatchObject({ state: "fail", detail: { en: `Invoice NEL-6CFIK-B was sent as the same PDF as invoice NEL-6CFIK-A on file ${a}` } });
    expect(dup(b).detail.ar).toContain(`في الملف ${a}`);
    // its row goes back to be replaced, as a paper on another file is
    f(b).checks = [dup(b)]; recheck(st, f(b));
    expect(row(b, "INV").state).toBe("needs_correction");
    expect(dup(b).reused).toEqual([row(b, "INV").doc]);
    // another PDF for it: all well
    send(b, "INV", inv("NEL-6CFIK-B"), { ...PDF, sha256: "0f".repeat(32) });
    expect(dup(b).state).toBe("pass");
  });

  it("one PDF as the invoice and as the bill of lading of one shipment: the bill is told", () => {
    const a = open();
    at("2026-10-03T08:00:00.000Z"); send(a, "INV", inv("NEL-6CFIK-A"));
    at("2026-10-04T08:00:00.000Z"); send(a, "BL", { number: "GRL26DMM0533", consignee: "gulf" });
    const c = dup(a);
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/^Bill of lading GRL26DMM0533 was sent as the same PDF as invoice NEL-6CFIK-A$/);
    expect(c.docs).toEqual([row(a, "BL").doc]);
    // on this file, it isn't a paper from another file: a correction, not a replacement
    expect(c.reused).toBeUndefined();
  });

  it("one PDF as the invoice and the packing list (a combined commercial invoice and packing list): no flag", () => {
    const a = open();
    send(a, "INV", inv("NEL-6CFIK-A"));
    send(a, "PL", { number: "NEL-6CFIK-A", lines: LINES.map((l) => ({ ...l, unitPrice: 0, value: 0 })) });
    expect(dup(a).state).toBe("pass");
  });

  it("another importer's file: the file isn't named", () => {
    const a = open(), b = open({ org: "sahara", person: "p-hamad" });
    at("2026-10-03T08:00:00.000Z"); send(a, "INV", inv("NEL-6CFIK-A"));
    at("2026-10-04T08:00:00.000Z"); send(b, "INV", inv("NEL-6CFIK-B"));
    expect(dup(b).detail.en).toBe("Invoice NEL-6CFIK-B was sent as the same PDF as invoice NEL-6CFIK-A on another importer's file");
  });
});
