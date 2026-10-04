import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { compare, prefill, toolFor, type Reading } from "../src/reader/fields";
import { drainReads, stats, type ReaderCtx } from "../src/reader/reader";
import { freshDb } from "./db";

// The reader (research/21): it reads each document a sender states from an uploaded file in the background and is
// measured against what the sender signed; a type is read onto the form only after it clears the bar; the sender
// still confirms every field. The model here is a stand-in endpoint answering like Anthropic's Messages API.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const quiet = { info: () => {}, warn: () => {} };
const asked: { url: string; body: any }[] = [];
let answer: (type: string) => Reading = () => ({});
/** Anthropic's Messages API, as the stand-in: it records what it was sent and answers with a filled tool. */
const stub = (async (url: string, init: RequestInit) => {
  const body = JSON.parse(String(init.body));
  asked.push({ url, body });
  const type = /This is an? (.+?)\./.exec(body.messages[0].content[1].text)?.[1] ?? "";
  return new Response(JSON.stringify({ model: "claude-test", content: [{ type: "tool_use", id: "t1", name: "record_fields", input: answer(type) }], usage: { input_tokens: 1200, output_tokens: 300 } }), { status: 200 });
}) as unknown as typeof fetch;
const reader: ReaderCtx = { cfg: { apiKey: "test-key", model: "claude-test", baseUrl: "https://model.example", version: "v1" }, id: "claude:claude-test:v1", bar: 0.9, min: 2, checkBelow: 0.9, fetcher: stub };

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo", { password: PW });
  app = await buildApp(config, pool, undefined, null, reader);
});
afterAll(async () => { await app.close(); await close(); });

class Browser {
  cookie = ""; csrf = ""; link = ""; password = PW;
  async call(method: "GET" | "POST", url: string, payload?: unknown, type?: string): Promise<LightMyRequestResponse> {
    const res = await app.inject({ method, url, payload: payload as never, headers: { ...(type ? { "content-type": type } : {}), ...(this.cookie ? { cookie: this.cookie } : {}), ...(this.csrf && method === "POST" ? { "x-sila-csrf": this.csrf } : {}), ...(this.link ? { "x-sila-link": this.link } : {}) } });
    for (const c of [res.headers["set-cookie"]].flat().filter(Boolean) as string[]) { const [kv] = c.split(";"); this.cookie = kv.endsWith("=") ? "" : kv; }
    return res;
  }
  async login(email: string) { await this.call("POST", "/api/auth/login", { email, password: PW }); this.csrf = (await this.call("GET", "/api/auth/me")).json().csrf; }
  async upload(bytes: Buffer) { return (await this.call("POST", "/api/blobs", bytes, "application/pdf")).json() as { sha256: string; size: number }; }
  async signed(name: string, args: unknown[]) {
    const id = (await this.call("POST", "/api/sign/begin", { title: name, fields: [] })).json().id;
    await this.call("POST", "/api/sign/finish", { id, proof: this.link ? { method: "name", name: "Chen Wei" } : { method: "password", password: this.password } });
    return this.call("POST", `/api/commands/${name}`, { args, key: `k-${randomBytes(6).toString("hex")}`, signature: id });
  }
}
const pdf = (tag: string) => Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.from(`% ${tag} ${randomBytes(4).toString("hex")}\n%%EOF\n`)]);
const v = <T>(value: T, confidence = 0.97) => ({ value, confidence, page: 1 });

describe("what a reader reads", () => {
  it("asks only for the type's own fields, each with its confidence", () => {
    const t = toolFor("INV")!;
    expect(Object.keys(t.input_schema.properties)).toEqual(["number", "date", "currency", "incoterm", "total", "issuingBody", "lines"]);
    expect(toolFor("NOTE")).toBeNull();
  });
  it("is compared field by field with what the sender stated, and marks what to check", () => {
    const r: Reading = { number: v("NB-PL-1"), packages: v(120, 0.7), grossKg: v(2460.5), lines: [{ desc: v("LED panels"), packages: v(120), grossKg: v(2400) }] };
    const o = compare("PL", r, { number: "nb pl 1", packages: 118, grossKg: 2460.5, lines: [{ desc: { en: "LED panels", ar: "" }, hs: "940540", qty: 5, unit: "pcs", unitPrice: 3, value: 15, netKg: 0, grossKg: 2460.5, packages: 118, origin: "CN" }] });
    expect(o.fields).toMatchObject({ number: "agreed", packages: "corrected", grossKg: "agreed", "lines.0.desc": "agreed", "lines.0.packages": "corrected", "lines.0.grossKg": "corrected", "lines.0.hs": "missed" });
    // the invoice's quantity and value on the line aren't a packing list reader's to read
    expect(o.fields["lines.0.qty"]).toBeUndefined();
    expect(o).toMatchObject({ agreed: 3, total: 7 });
    expect(prefill(r, 0.9).doubt).toEqual(["packages"]);
  });
});

describe("the reader in Sila", () => {
  const sup = new Browser(); sup.link = "t-0412";
  const admin = new Browser();
  beforeAll(async () => { await admin.login("mariam@sila.kw"); });

  it("reads each document stated from a file in the background, and is measured against it", async () => {
    answer = () => ({ number: v("NB-PL-0001"), date: v("2026-10-01"), packages: v(120), grossKg: v(2460), netKg: v(2200, 0.6) });
    const f = await sup.upload(pdf("pl"));
    expect((await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl.pdf", size: f.size, sha256: f.sha256 }, { number: "NB-PL-0001", date: "2026-10-01T06:00:00.000Z", packages: 120, grossKg: 2460, netKg: 2210 }])).json().changed).toBe(true);
    expect(await drainReads(pool, reader, quiet)).toBe(1);
    // the model got the file itself and the type's tool, and nothing else
    expect(asked).toHaveLength(1);
    expect(asked[0].url).toBe("https://model.example/v1/messages");
    expect(asked[0].body).toMatchObject({ model: "claude-test", tool_choice: { type: "tool", name: "record_fields" }, messages: [{ content: [{ type: "document", source: { media_type: "application/pdf" } }, { type: "text" }] }] });
    const row = (await pool.query("select reader, agreed, total, outcome, doc from readings where sha256 = $1", [f.sha256])).rows[0];
    expect(row).toMatchObject({ reader: "claude:claude-test:v1", agreed: 4, total: 5, outcome: { number: "agreed", date: "agreed", packages: "agreed", grossKg: "agreed", netKg: "corrected" } });
  });

  it("reads onto the form only a type that cleared the bar, when Sila turns it on", async () => {
    const turnOn = () => admin.call("POST", "/api/reader/mode", { type: "PL", mode: "prefill" });
    expect((await turnOn()).statusCode).toBe(409);
    // until then the form gets nothing from the reader
    const f0 = await sup.upload(pdf("pl-0"));
    expect((await sup.call("POST", "/api/reader/read", { sha256: f0.sha256, type: "PL" })).json()).toEqual({ mode: "shadow" });
    // a second document read right: 2 documents, 9 of 10 fields
    answer = () => ({ number: v("NB-PL-0002"), date: v("2026-10-01"), packages: v(80), grossKg: v(1500), netKg: v(1400) });
    const f = await sup.upload(pdf("pl-2"));
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl2.pdf", size: f.size, sha256: f.sha256 }, { number: "NB-PL-0002", date: "2026-10-01T06:00:00.000Z", packages: 80, grossKg: 1500, netKg: 1400 }]);
    await drainReads(pool, reader, quiet);
    const pl = (await admin.call("GET", "/api/reader/stats")).json().types.find((t: { type: string }) => t.type === "PL");
    expect(pl).toMatchObject({ mode: "shadow", documents: 2, agreed: 9, total: 10, cleared: true });
    // a third, read right, keeps it there
    answer = () => ({ number: v("NB-PL-0003"), date: v("2026-10-01"), packages: v(60), grossKg: v(900), netKg: v(850) });
    const f3 = await sup.upload(pdf("pl-3"));
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl3.pdf", size: f3.size, sha256: f3.sha256 }, { number: "NB-PL-0003", date: "2026-10-01T06:00:00.000Z", packages: 60, grossKg: 900, netKg: 850 }]);
    await drainReads(pool, reader, quiet);
    expect((await stats(pool, reader)).types.find((t) => t.type === "PL")).toMatchObject({ documents: 3, agreed: 14, total: 15, cleared: true });
    expect((await turnOn()).statusCode).toBe(200);

    answer = () => ({ number: v("NB-PL-0004"), date: v("2026-10-01"), packages: v(40, 0.62), grossKg: v(700) });
    const f4 = await sup.upload(pdf("pl-4"));
    const read = (await sup.call("POST", "/api/reader/read", { sha256: f4.sha256, type: "PL" })).json();
    expect(read).toMatchObject({ mode: "prefill", entered: { number: "NB-PL-0004", packages: 40, grossKg: 700 }, doubt: ["packages"] });
    // read once: stating the document later compares the same reading, without asking the model again
    const before = asked.length;
    await sup.signed("addDocument", ["SF-26-0412", "PL", { name: "pl4.pdf", size: f4.size, sha256: f4.sha256 }, { number: "NB-PL-0004", date: "2026-10-01T06:00:00.000Z", packages: 42, grossKg: 700 }]);
    await drainReads(pool, reader, quiet);
    expect(asked.length).toBe(before);
    expect((await pool.query("select outcome from readings where sha256 = $1", [f4.sha256])).rows[0].outcome).toMatchObject({ packages: "corrected", grossKg: "agreed" });
  });

  it("reads only files the caller uploaded, and keeps nobody but Sila in its statistics", async () => {
    const other = new Browser(); await other.login("fatima@gulfhorizon.com.kw");
    const f = await sup.upload(pdf("theirs"));
    expect((await other.call("POST", "/api/reader/read", { sha256: f.sha256, type: "PL" })).statusCode).toBe(404);
    expect((await other.call("GET", "/api/reader/stats")).statusCode).toBe(403);
  });
});
