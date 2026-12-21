import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { compare, prefill, type Reading } from "../src/reader/fields";
import { drainReads, stats, type ReaderCtx } from "../src/reader/reader";
import { allKcUsers, deleteKcUser } from "../src/auth/kc-admin";
import { browsers } from "./browser";
import { freshDb, lastSignCode } from "./db";
import { worker } from "./worker";

// The reader (research/21): Sila's own reader, fixed rules on the document's text, reads each document a sender states
// from an uploaded file in the background and is measured against what the sender signed; a type is read onto the form
// from the first document, Sila may set it back to measuring only; the sender still confirms every field.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>, jobs: ReturnType<typeof worker>;
const config = loadConfig();
const quiet = { info: () => {}, warn: () => {} };
const reader: ReaderCtx = { engine: "rules", id: "rules:test", bar: 0.9, min: 2, checkBelow: 0.9 };

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  app = await buildApp(config, pool, undefined, null, reader);
  // (a file read for the form by the worker: ops/jobs.ts)
  jobs = worker(pool, { reader });
});
afterAll(async () => { await jobs.stop(); await app.close(); await close(); });

class Browser extends browsers(() => app, { password: PW, code: () => lastSignCode(pool) }) {
  async upload(bytes: Buffer) { return (await this.call("POST", "/api/blobs", bytes, { "content-type": "application/pdf" })).json() as { sha256: string; size: number }; }
  async signed(name: string, args: unknown[]) {
    const { id } = await this.begin(name, [], { name, ...(typeof args[0] === "string" ? { subject: args[0] } : {}) });
    if (this.link) await this.finish(id, { method: "code", name: "Chen Wei", code: (await lastSignCode(pool))! });
    else { await this.signIdp(id); await this.finish(id, { method: "idp" }); }
    return this.call("POST", `/api/commands/${name}`, { args, key: `k-${randomBytes(6).toString("hex")}`, signature: id });
  }
}
/** A supplier's packing list of one line, as its PDF prints it (Helvetica, y from the top of an A4 page). */
async function pl(x: { number: string; date: string; desc?: string; hs?: string; packages: number; netKg?: number; grossKg: number }) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), page = d.addPage([595, 842]);
  const put = (px: number, y: number, s: string, size = 9) => page.drawText(s, { x: px, y: 842 - y, size, font: f });
  const n = (v?: number) => (v === undefined ? "" : v.toLocaleString("en"));
  put(48, 50, "Ningbo Everbright Lighting Co., Ltd", 14); put(48, 70, "Packing list", 16);
  put(48, 100, "Packing list no."); put(200, 100, "Date"); put(48, 114, x.number); put(200, 114, x.date);
  put(48, 170, "Description"); put(250, 170, "HS code"); put(330, 170, "Packages"); put(400, 170, "Net kg"); put(480, 170, "Gross kg");
  put(48, 190, x.desc ?? "LED lamps"); put(250, 190, x.hs ?? "940542000000"); put(330, 190, n(x.packages)); if (x.netKg !== undefined) put(400, 190, n(x.netKg)); put(480, 190, n(x.grossKg));
  return Buffer.from(await d.save());
}
/** Bytes with no text at all: nothing to read. */
const blank = () => Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.from(`% ${randomBytes(4).toString("hex")}\n%%EOF\n`)]);
const v = <T>(value: T, confidence = 0.97) => ({ value, confidence, page: 1 });

describe("what a reader reads", () => {
  it("is compared field by field with what the sender stated, and marks what to check", () => {
    const r: Reading = { number: v("NB-PL-1"), packages: v(120, 0.7), grossKg: v(2460.5), lines: [{ desc: v("LED panels"), packages: v(120), grossKg: v(2400) }] };
    const o = compare("PL", r, { number: "nb pl 1", packages: 118, grossKg: 2460.5, lines: [{ desc: { en: "LED panels", ar: "" }, hs: "940540", qty: 5, unit: "pcs", unitPrice: 3, value: 15, netKg: 0, grossKg: 2460.5, packages: 118, origin: "CN" }] });
    expect(o.fields).toMatchObject({ number: "agreed", "lines.0.desc": "agreed", "lines.0.packages": "corrected", "lines.0.grossKg": "corrected", "lines.0.hs": "missed" });
    // the invoice's quantity and value on the line aren't a packing list reader's to read; nor the list's totals, which
    // are its lines' added up on signing (doc-fields.ts: its table reads none)
    expect([o.fields["lines.0.qty"], o.fields.packages, o.fields.grossKg]).toEqual([undefined, undefined, undefined]);
    expect(o).toMatchObject({ agreed: 2, total: 5 });
    expect(prefill(r, 0.9).doubt).toEqual(["packages"]);
  });
});

describe("the reader in Sila", () => {
  const sup = new Browser(); sup.link = "t-0412";
  const admin = new Browser();
  beforeAll(async () => { await admin.login("mariam@sila.example.com"); });

  it("reads each document stated from a file in the background, and is measured against it", async () => {
    const f = await sup.upload(await pl({ number: "NB-PL-0001", date: "2026-10-01", packages: 120, netKg: 2200, grossKg: 2460 }));
    expect((await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl.pdf", size: f.size, sha256: f.sha256 }, { number: "NB-PL-0001", date: "2026-10-01T06:00:00.000Z", packages: 120, grossKg: 2460, netKg: 2210, lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 2210, grossKg: 2460, packages: 120, origin: "" }] }])).json().changed).toBe(true);
    expect(await drainReads(pool, reader, quiet)).toBe(1);
    const row = (await pool.query("select reader, agreed, total, outcome, doc from readings where sha256 = $1", [f.sha256])).rows[0];
    // (a packing list's totals are its lines' added up on signing: its form has none, and the measure reads none of them;
    // doc-fields.ts, D856)
    // (the net weight read as sure, 2,200, and corrected by its sender to 2,210: a missed error, counted apart; DOC-012)
    expect(row).toMatchObject({ reader: "rules:test", agreed: 6, total: 7, outcome: { number: "agreed", date: "agreed", "lines.0.hs": "agreed", "lines.0.packages": "agreed", "lines.0.grossKg": "agreed", "lines.0.netKg": "slipped" } });
    expect([row.outcome.packages, row.outcome.grossKg, row.outcome.netKg]).toEqual([undefined, undefined, undefined]);
  });

  it("reads every type onto the form from the first document; Sila may set one back to measuring only", async () => {
    const turn = (mode: string) => admin.call("POST", "/api/reader/mode", { type: "PL", mode });
    expect((await turn("shadow")).statusCode).toBe(200);
    // set back, the form gets nothing from the reader
    const f0 = await sup.upload(await pl({ number: "NB-PL-0010", date: "2026-10-01", packages: 10, grossKg: 100 }));
    expect((await sup.call("POST", "/api/reader/read", { sha256: f0.sha256, type: "PL" })).json()).toEqual({ mode: "shadow" });
    // a second document read right
    const f = await sup.upload(await pl({ number: "NB-PL-0002", date: "2026-10-01", packages: 80, netKg: 1400, grossKg: 1500 }));
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl2.pdf", size: f.size, sha256: f.sha256 }, { number: "NB-PL-0002", date: "2026-10-01T06:00:00.000Z", packages: 80, grossKg: 1500, netKg: 1400, lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 1400, grossKg: 1500, packages: 80, origin: "" }] }]);
    await drainReads(pool, reader, quiet);
    const pl2 = (await admin.call("GET", "/api/reader/stats")).json().types.find((t: { type: string }) => t.type === "PL");
    expect(pl2).toMatchObject({ mode: "shadow", documents: 2, agreed: 13, total: 14, cleared: true });
    // a third, read right, keeps it there
    const f3 = await sup.upload(await pl({ number: "NB-PL-0003", date: "2026-10-01", packages: 60, netKg: 850, grossKg: 900 }));
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl3.pdf", size: f3.size, sha256: f3.sha256 }, { number: "NB-PL-0003", date: "2026-10-01T06:00:00.000Z", packages: 60, grossKg: 900, netKg: 850, lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 850, grossKg: 900, packages: 60, origin: "" }] }]);
    await drainReads(pool, reader, quiet);
    expect((await stats(pool, reader)).types.find((t) => t.type === "PL")).toMatchObject({ documents: 3, agreed: 20, total: 21, cleared: true });
    // on again: no accuracy bar to clear first
    expect((await turn("prefill")).statusCode).toBe(200);

    // (its date printed day and month either way round: the field read with low confidence, marked)
    const f4 = await sup.upload(await pl({ number: "NB-PL-0004", date: "01/10/2026", packages: 42, grossKg: 700 }));
    const read = (await sup.call("POST", "/api/reader/read", { sha256: f4.sha256, type: "PL" })).json();
    expect(read).toMatchObject({ mode: "prefill", entered: { number: "NB-PL-0004", date: "2026-10-01", lines: [{ packages: 42, grossKg: 700 }] }, doubt: ["date"] });
    // read once: stating the document later compares the same reading, without reading the file again
    const before = (await pool.query("select id from readings where sha256 = $1", [f4.sha256])).rows;
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl4.pdf", size: f4.size, sha256: f4.sha256 }, { number: "NB-PL-0004", date: "2026-10-01T06:00:00.000Z", packages: 42, grossKg: 700, lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 700, packages: 42, origin: "" }] }]);
    await drainReads(pool, reader, quiet);
    const after = (await pool.query("select id, outcome from readings where sha256 = $1", [f4.sha256])).rows;
    expect(after.map((x) => x.id)).toEqual(before.map((x) => x.id));
    expect(after[0].outcome).toMatchObject({ date: "agreed", "lines.0.packages": "agreed", "lines.0.grossKg": "agreed" });
  });

  it("a file with no text to read: the form says Sila couldn't read it, and the sender types the fields", async () => {
    const f = await sup.upload(blank());
    const res = await sup.call("POST", "/api/reader/read", { sha256: f.sha256, type: "PL" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ mode: "prefill", unreadable: true });
  });

  it("reads only files the caller uploaded, and keeps nobody but Sila in its statistics", async () => {
    const other = new Browser(); await other.login("fatima@gulfhorizon.example.com");
    const f = await sup.upload(blank());
    expect((await other.call("POST", "/api/reader/read", { sha256: f.sha256, type: "PL" })).statusCode).toBe(404);
    expect((await other.call("GET", "/api/reader/stats")).statusCode).toBe(403);
  });
});
