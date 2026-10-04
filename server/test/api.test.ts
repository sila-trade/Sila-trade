import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { verifyBundle } from "@ledger/index";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { isSigned } from "../src/core/registry";
import { codeAt, stepNow } from "../src/auth/totp";
import { drainOutbox } from "../src/mail/outbox";
import { freshDb } from "./db";

// The API as a browser uses it: accounts, sessions, the second factor, invitations, links, commands and uploads.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const quiet = { info: () => {}, warn: () => {}, error: () => {} };

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo", { password: PW });
  app = await buildApp(config, pool);
});
afterAll(async () => { await app.close(); await close(); });

/** A browser: keeps its cookie and the CSRF token from /me. */
class Browser {
  cookie = "";
  csrf = "";
  link = "";
  ip = "";
  async call(method: "GET" | "POST", url: string, payload?: unknown, headers: Record<string, string> = {}): Promise<LightMyRequestResponse> {
    const res = await app.inject({
      method, url, payload: payload as never, ...(this.ip ? { remoteAddress: this.ip } : {}),
      headers: { ...(this.cookie ? { cookie: this.cookie } : {}), ...(this.csrf && method === "POST" ? { "x-sila-csrf": this.csrf } : {}), ...(this.link ? { "x-sila-link": this.link } : {}), ...headers },
    });
    const set = res.headers["set-cookie"];
    for (const c of [set].flat().filter(Boolean) as string[]) {
      const [kv] = c.split(";");
      this.cookie = kv.endsWith("=") ? "" : kv;
    }
    return res;
  }
  async me() { const r = await this.call("GET", "/api/auth/me"); if (r.statusCode === 200) this.csrf = r.json().csrf; return r; }
  password = PW;
  async login(email: string, password = PW) { this.password = password; const r = await this.call("POST", "/api/auth/login", { email, password }); await this.me(); return r; }
  /** A command; a consequential one is signed first, as the screen's signing step does (the password, or a name on a link). */
  async cmd(name: string, args: unknown[], key = `k-${Math.random().toString(36).slice(2)}`) {
    let signature: string | undefined;
    if (isSigned(name)) {
      const begun = await this.call("POST", "/api/sign/begin", { title: name, fields: [{ label: "Details", value: JSON.stringify(args).slice(0, 2000) }] });
      if (begun.statusCode === 200) {
        const proof = this.link ? { method: "name", name: "Chen Wei" } : { method: "password", password: this.password };
        const done = await this.call("POST", "/api/sign/finish", { id: begun.json().id, proof });
        signature = done.json().signature;
      }
    }
    return this.call("POST", `/api/commands/${name}`, { args, key, ...(signature ? { signature } : {}) });
  }
}

/** The link in the last e-mail queued for an address. */
async function lastLink(to: string): Promise<string> {
  const { rows } = await pool.query<{ payload: { data?: { url?: string } } }>("select payload from outbox where lower(payload->>'to') = lower($1) order by id desc limit 1", [to]);
  return rows[0]?.payload.data?.url ?? "";
}
const tokenIn = (url: string) => decodeURIComponent(new URL(url).searchParams.get("token") ?? "");

describe("registration", () => {
  const email = "owner@newco.example";
  it("registers a company, confirms the e-mail and signs in", async () => {
    const b = new Browser();
    const r = await b.call("POST", "/api/auth/register", { kind: "trading", company: { name: "New Co Trading", cr: "CR-555123", city: "Kuwait City", email: "info@newco.example", licence: "IL-2026-77" }, person: { name: "Huda Al-Sabah", role: "Managing partner", email }, password: "a-long-new-password-1" });
    expect(r.statusCode, r.body).toBe(201);
    expect((await b.call("POST", "/api/auth/login", { email, password: "a-long-new-password-1" })).json().error).toBe("email_not_verified");
    const verify = await b.call("POST", "/api/auth/verify", { token: tokenIn(await lastLink(email)) });
    expect(verify.statusCode, verify.body).toBe(200);
    await b.me();
    const st = (await b.call("GET", "/api/state")).json();
    const org = Object.values(st.state.orgs as Record<string, { name: { en: string }; verified: string; id: string }>).find((o) => o.name.en === "New Co Trading")!;
    expect(org.verified).toBe("pending");
    expect(st.state.papers.length).toBe(2);
    // Sila's queue has it
    const admin = new Browser();
    await admin.login("mariam@sila.kw");
    const q = (await admin.call("GET", "/api/state")).json().state.verifications.filter((v: { org: string }) => v.org === org.id);
    expect(q.length).toBe(1);
  });
  it("refuses a weak password and a taken e-mail", async () => {
    const b = new Browser();
    const base = { kind: "trading", company: { name: "X Co", cr: "1", city: "", email: "x@x.example", licence: "" }, person: { name: "Xavier", role: "", email: "xavier@x.example" } };
    expect((await b.call("POST", "/api/auth/register", { ...base, password: "short" })).json().error).toBe("weak_password");
    expect((await b.call("POST", "/api/auth/register", { ...base, person: { ...base.person, email }, password: "another-long-password" })).json().error).toBe("email_taken");
  });
});

describe("signing in", () => {
  it("answers the same for a wrong password and an unknown address, and locks after ten", async () => {
    const b = new Browser();
    expect((await b.call("POST", "/api/auth/login", { email: "nobody@nowhere.example", password: "whatever-password" })).json().error).toBe("wrong_email_or_password");
    for (let i = 0; i < 10; i++) await b.call("POST", "/api/auth/login", { email: "omar@sila.kw", password: "wrong-password-123" });
    const r = await b.call("POST", "/api/auth/login", { email: "omar@sila.kw", password: PW });
    expect([423, 429]).toContain(r.statusCode);
  });
  it("a staff account signs in with its username too", async () => {
    await pool.query("update users set username = 'admin' where lower(email) = 'mariam@sila.kw'");
    const b = new Browser();
    expect((await b.login("Admin")).statusCode).toBe(200);
    expect((await b.call("GET", "/api/state")).json().viewer.ws).toBe("admin");
  });
  it("needs a seat and the CSRF header to change anything; signing out ends it", async () => {
    const b = new Browser();
    await b.login("khalid@almirqab.com.kw");
    const csrf = b.csrf;
    b.csrf = "";
    const say = ["dhow", { en: "Filing today", ar: "نقدّم اليوم" }, "SF-26-0398"];
    expect((await b.cmd("sendMessage", say)).json().error).toBe("csrf");
    b.csrf = csrf;
    expect((await b.cmd("sendMessage", say)).json().changed).toBe(true);
    await b.call("POST", "/api/auth/logout");
    expect((await b.call("GET", "/api/state")).statusCode).toBe(401);
  });
  it("resets a forgotten password and signs every session out", async () => {
    const a = new Browser();
    await a.login("yousef@gulfhorizon.com.kw");
    const b = new Browser();
    await b.call("POST", "/api/auth/password/forgot", { email: "yousef@gulfhorizon.com.kw" });
    const token = tokenIn(await lastLink("yousef@gulfhorizon.com.kw"));
    expect((await b.call("POST", "/api/auth/password/reset", { token, password: "a-brand-new-password-9" })).statusCode).toBe(200);
    expect((await b.call("POST", "/api/auth/password/reset", { token, password: "a-brand-new-password-9" })).json().error).toBe("link_expired");
    expect((await a.call("GET", "/api/state")).statusCode).toBe(401);
    expect((await b.login("yousef@gulfhorizon.com.kw", "a-brand-new-password-9")).statusCode).toBe(200);
  });
});

describe("two-step sign-in", () => {
  it("sets up a code, asks for it at sign-in, refuses a replayed code, and takes a recovery code once", async () => {
    const b = new Browser();
    await b.login("mona@almirqab.com.kw");
    const { secret } = (await b.call("POST", "/api/auth/mfa/setup")).json();
    const step = stepNow();
    const on = await b.call("POST", "/api/auth/mfa/enable", { code: codeAt(secret, step) });
    expect(on.statusCode, on.body).toBe(200);
    const recovery: string[] = on.json().recovery;
    expect(recovery.length).toBe(10);

    const c = new Browser();
    expect((await c.login("mona@almirqab.com.kw")).json().mfa).toBe("required");
    expect((await c.call("GET", "/api/state")).json().error).toBe("second_factor_needed");
    expect((await c.call("POST", "/api/auth/mfa", { code: codeAt(secret, step) })).json().error).toBe("wrong_code");
    expect((await c.call("POST", "/api/auth/mfa", { code: codeAt(secret, step + 1) })).statusCode).toBe(200);
    await c.me();
    expect((await c.call("GET", "/api/state")).statusCode).toBe(200);

    const d = new Browser();
    await d.login("mona@almirqab.com.kw");
    expect((await d.call("POST", "/api/auth/mfa", { code: recovery[0] })).statusCode).toBe(200);
    const e = new Browser();
    await e.login("mona@almirqab.com.kw");
    expect((await e.call("POST", "/api/auth/mfa", { code: recovery[0] })).json().error).toBe("wrong_code");
  });
});

describe("invitations", () => {
  it("an admin adds a colleague, who sets a password from the e-mail and works in the same company", async () => {
    const admin = new Browser();
    await admin.login("fatima@gulfhorizon.com.kw");
    const r = await admin.cmd("addMember", [{ name: "Noor Al-Rashed", email: "noor@gulfhorizon.com.kw", title: "Logistics" }]);
    expect(r.json().changed).toBe(true);
    const token = tokenIn(await lastLink("noor@gulfhorizon.com.kw"));
    const noor = new Browser();
    expect((await noor.call("GET", `/api/auth/invite?token=${encodeURIComponent(token)}`)).json().org.en).toMatch(/Gulf Horizon/);
    const ok = await noor.call("POST", "/api/auth/invite/accept", { token, password: "harbour-lights-2026-x" });
    expect(ok.statusCode, ok.body).toBe(200);
    await noor.me();
    const st = (await noor.call("GET", "/api/state")).json();
    expect(st.me.org).toBe("gulf");
    expect((await noor.cmd("joined", [])).json().changed).toBe(true);
  });
  it("Sila adds the head of a customs post", async () => {
    const admin = new Browser();
    await admin.login("mariam@sila.kw");
    const r = await admin.cmd("addPersonAt", ["kgac", { name: "Salem Al-Ajmi", email: "s.alajmi@customs.gov.kw", post: "shuaiba" }]);
    expect(r.json().changed, r.body).toBe(true);
    const token = tokenIn(await lastLink("s.alajmi@customs.gov.kw"));
    const head = new Browser();
    await head.call("POST", "/api/auth/invite/accept", { token, password: "post-head-password-2026" });
    await head.me();
    const st = (await head.call("GET", "/api/state")).json();
    expect(st.viewer).toMatchObject({ ws: "customs", post: "shuaiba" });
    expect(st.state.shipments.every((s: { post: string; customs: { shared: boolean } }) => s.post === "shuaiba" && s.customs.shared)).toBe(true);
  });
});

describe("request links", () => {
  it("a supplier works its file through its link, and only that file", async () => {
    const s = new Browser();
    s.link = "t-0412";
    const st = (await s.call("GET", "/api/state")).json().state;
    expect(st.shipments.map((x: { id: string }) => x.id)).toEqual(["SF-26-0412"]);
    expect((await s.cmd("submitDocument", ["SF-26-0412", "COO"])).json().error).toBe("invalid_arguments");
    expect((await s.cmd("submitDocument", ["SF-26-0412", "COO", null, null, null, { number: "CCPIT-NB-26-1", issuedIn: "CN", form: "general" }])).json().changed).toBe(true);
    expect((await s.cmd("confirmCodes", ["SF-26-0412"])).json().error).toBe("not_from_a_link");
    expect((await s.cmd("updateDates", ["SF-26-0361", "2026-10-06T06:00:00.000Z", "2026-10-26T06:00:00.000Z"])).json().error).toBe("outside_the_link");
    s.link = "t-not-a-real-link";
    expect((await s.call("GET", "/api/state")).statusCode).toBe(404);
  });
  it("an address guessing at links is held off; one working on real links is not", async () => {
    const s = new Browser();
    s.ip = "203.0.113.7"; s.link = "t-0412";
    for (let i = 0; i < 40; i++) expect((await s.call("GET", "/api/state")).statusCode).toBe(200);
    s.link = "t-a-guess";
    const codes: number[] = [];
    for (let i = 0; i < 31; i++) codes.push((await s.call("GET", "/api/state")).statusCode);
    expect(codes.slice(0, 30).every((c) => c === 404)).toBe(true);
    expect(codes[30]).toBe(429);
    s.link = "t-0412";
    expect((await s.call("GET", "/api/state")).statusCode).toBe(429);
    const other = new Browser();
    other.ip = "203.0.113.8"; other.link = "t-0412";
    expect((await other.call("GET", "/api/state")).statusCode).toBe(200);
  });
  it("a new supplier finishes sign-up from its link and then signs in like anyone", async () => {
    const imp = new Browser();
    await imp.login("talal@kap.com.kw");
    const org = (await imp.cmd("inviteOrg", ["Bangkok Rubber Ltd", "TH", "sales@bkkrubber.example", "exporter"])).json().result as string;
    const made = await imp.cmd("createShipment", [{ goods: { en: "Tyres", ar: "إطارات" }, category: "regulated", mode: "sea", country: "TH", place: { en: "Laem Chabang", ar: "ليم تشابانغ" }, post: "shuwaikh", etd: "2026-10-12T06:00:00.000Z", eta: "2026-11-05T06:00:00.000Z", exporter: org, broker: "bahar", currency: "USD", incoterm: "FOB Laem Chabang", share: false, payment: "open" }]);
    const file = made.json().result as string;
    expect(file).toMatch(/^SF-\d{2}-\d{5}$/);
    const link = ((await imp.call("GET", "/api/state")).json().state.requests as { shipment: string; to: string; token: string }[]).find((r) => r.shipment === file && r.to === org)!.token;
    expect(link.length).toBeGreaterThanOrEqual(20);
    const s = new Browser();
    const r = await s.call("POST", "/api/auth/claim", { link, name: "Somsak Chai", password: "rubber-trade-pass-2026" });
    expect(r.statusCode, r.body).toBe(200);
    await s.me();
    const st = (await s.call("GET", "/api/state")).json();
    expect(st.me.org).toBe(org);
    expect(st.state.orgs[org].member).toBe(true);
    expect(st.state.shipments.map((x: { id: string }) => x.id)).toContain(file);
    expect((await new Browser().call("POST", "/api/auth/claim", { link, name: "Someone Else", password: "another-strong-pass-1" })).json().error).toBe("already_claimed");
    expect((await new Browser().login("sales@bkkrubber.example", "rubber-trade-pass-2026")).statusCode).toBe(200);
  });
});

describe("uploads", () => {
  // every test signs in from the same address: the per-address sign-in limit is not what these test
  beforeEach(async () => { await pool.query("delete from rate_limits where key like 'login:ip:%'"); });
  const pdf = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n");
  it("a new company uploads its papers; Sila's reviewer opens each one beside the case", async () => {
    const b = new Browser();
    await b.login("owner@newco.example", "a-long-new-password-1");
    const cr = Buffer.concat([pdf, Buffer.from("% cr\n")]);
    const { sha256 } = (await b.call("POST", "/api/blobs", cr, { "content-type": "application/pdf" })).json();
    // a paper needs its file and its number
    expect((await b.cmd("addPaper", ["CR", null, { number: "CR-555123" }])).statusCode).toBe(422);
    const r = await b.cmd("addPaper", ["CR", { name: "cr.pdf", size: cr.length, sha256 }, { number: "CR-555123", issuingBody: "Ministry of Commerce and Industry", validUntil: "2027-06-30T06:00:00.000Z" }]);
    expect(r.json().changed, r.body).toBe(true);
    const kcci = Buffer.concat([pdf, Buffer.from("% kcci\n")]);
    const k = (await b.call("POST", "/api/blobs", kcci, { "content-type": "application/pdf" })).json();
    expect((await b.cmd("addPaper", ["KCCI", { name: "kcci.pdf", size: kcci.length, sha256: k.sha256 }, { number: "KCCI-88120" }])).json().changed).toBe(true);
    const mine = (await b.call("GET", "/api/state")).json().state;
    const paper = mine.papers.find((p: { type: string }) => p.type === "CR");
    expect([paper.number, paper.validUntil, mine.docs[paper.doc].file.sha256]).toEqual(["CR-555123", "2027-06-30T06:00:00.000Z", sha256]);

    const admin = new Browser();
    await admin.login("mariam@sila.kw");
    const st = (await admin.call("GET", "/api/state")).json().state;
    const v = st.verifications.find((x: { org: string }) => x.org === paper.org || st.docs[paper.doc]?.holder === x.org);
    const line = v.evidence.find((e: { label: { en: string } }) => e.label.en === "Commercial registration");
    expect(st.docs[line.doc].file.sha256).toBe(sha256);
    expect(v.evidence.some((e: { doc?: string }) => e.doc && st.docs[e.doc].type === "KCCI")).toBe(true);
    expect((await admin.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(200);
    const stranger = new Browser();
    await stranger.login("talal@kap.com.kw");
    expect((await stranger.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(404);
  });
  it("a company's renewed paper opens for the broker on the files that carry it, and for no one else", async () => {
    const imp = new Browser();
    await imp.login("fatima@gulfhorizon.com.kw");
    const il = Buffer.concat([pdf, Buffer.from("% il renewed\n")]);
    const { sha256 } = (await imp.call("POST", "/api/blobs", il, { "content-type": "application/pdf" })).json();
    expect((await imp.cmd("addPaper", ["IL", { name: "il.pdf", size: il.length, sha256 }, { number: "IL-2026-4471", validUntil: "2027-09-30T06:00:00.000Z" }])).json().changed).toBe(true);
    const broker = new Browser();
    await broker.login("khalid@almirqab.com.kw");
    expect((await broker.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(200);
    const stranger = new Browser();
    await stranger.login("talal@kap.com.kw");
    expect((await stranger.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(404);
  });
  it("stores a file by its SHA-256, uses it as the document's fingerprint, and shows it only to the file's parties", async () => {
    const s = new Browser();
    s.link = "t-0412";
    const up = await s.call("POST", "/api/blobs", pdf, { "content-type": "application/pdf" });
    expect(up.statusCode, up.body).toBe(201);
    const { sha256 } = up.json();
    expect(sha256).toMatch(/^[0-9a-f]{64}$/);
    expect((await s.cmd("submitDocument", ["SF-26-0412", "BL", { name: "bl.pdf", size: pdf.length, sha256 }, null, null, { number: "COSU6123456780", vessel: "COSCO Taurus", voyage: "041W" }])).json().changed).toBe(true);
    const doc = (await pool.query("select data from docs where blob = $1", [sha256])).rows[0]?.data;
    expect(doc?.fingerprint).toBe(sha256);

    const importer = new Browser();
    await importer.login("fatima@gulfhorizon.com.kw");
    const got = await importer.call("GET", `/api/blobs/${sha256}`);
    expect(got.statusCode).toBe(200);
    expect(got.rawPayload.equals(pdf)).toBe(true);
    const stranger = new Browser();
    await stranger.login("talal@kap.com.kw");
    expect((await stranger.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(404);
    // it reaches the importer first (docs/adr/0014): the broker gets it once the importer releases it
    const broker = new Browser();
    await broker.login("khalid@almirqab.com.kw");
    expect((await broker.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(404);
    const before = (await broker.call("GET", "/api/state")).json().state;
    expect(before.docs[doc.id]).toBeUndefined();
    expect(before.shipments.find((x: { id: string }) => x.id === "SF-26-0412").checklist.find((i: { type: string }) => i.type === "BL")).toMatchObject({ held: true });
    const r = await importer.cmd("releaseDocuments", ["SF-26-0412", ["mirqab"], [doc.id]]);
    expect(r.json().changed, r.body).toBe(true);
    expect((await broker.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(200);
    expect((await broker.call("GET", "/api/state")).json().state.docs[doc.id]?.number).toBe("COSU6123456780");
    // the broker may not release on to the supplier: only to customs and the agencies, with the appointment's consent
    expect((await broker.cmd("releaseDocuments", ["SF-26-0412", ["ningbo"], [doc.id]])).json().changed).toBe(false);
    // customs still doesn't have it
    const officer = new Browser();
    await officer.login("f.alrashidi@customs.gov.kw");
    expect((await officer.call("GET", `/api/blobs/${sha256}`)).statusCode).toBe(404);
  });
  it("refuses what isn't a document, and a file someone else uploaded", async () => {
    const s = new Browser();
    s.link = "t-0412";
    expect((await s.call("POST", "/api/blobs", Buffer.from("MZ executable"), { "content-type": "application/octet-stream" })).statusCode).toBe(415);
    const other = new Browser();
    await other.login("fatima@gulfhorizon.com.kw");
    const up = (await other.call("POST", "/api/blobs", Buffer.concat([pdf, Buffer.from("x")]), { "content-type": "application/pdf" })).json();
    const r = await s.cmd("submitDocument", ["SF-26-0412", "PL", { name: "pl.pdf", size: 10, sha256: up.sha256 }, null, null, { number: "PL-1" }]);
    expect(r.json().error, r.body).toBe("unknown_file");
  });
});

describe("ledger", () => {
  beforeEach(async () => { await pool.query("delete from rate_limits where key like 'login:ip:%'"); });
  it("proves a file to anyone holding it, no account needed; the file's history is for its parties", async () => {
    const pdf = Buffer.from("%PDF-1.7\n% ledger api\n%%EOF\n");
    const s = new Browser();
    s.link = "t-0412";
    const { sha256 } = (await s.call("POST", "/api/blobs", pdf, { "content-type": "application/pdf" })).json();
    expect((await s.cmd("submitDocument", ["SF-26-0412", "PL", { name: "pl.pdf", size: pdf.length, sha256 }, null, null, { number: "NB-PL-LEDGER" }])).json().changed).toBe(true);

    const anyone = new Browser();
    const pending = (await anyone.call("GET", `/api/ledger/proof?file=${sha256}`)).json();
    expect(pending.proofs).toEqual([expect.objectContaining({ pending: true })]);
    // only Sila builds a batch on demand
    const imp = new Browser();
    await imp.login("fatima@gulfhorizon.com.kw");
    expect((await imp.call("POST", "/api/ledger/batch")).statusCode).toBe(403);
    const admin = new Browser();
    await admin.login("mariam@sila.kw");
    expect((await admin.call("POST", "/api/ledger/batch")).json().batch.n).toBeGreaterThan(0);
    const { proofs } = (await anyone.call("GET", `/api/ledger/proof?file=${sha256}`)).json();
    expect(verifyBundle(proofs[0], sha256).map((c) => c.ok)).toEqual([true, true, true, null]);
    expect((await anyone.call("GET", "/api/ledger/batches")).json().batches.length).toBeGreaterThan(0);
    expect((await anyone.call("GET", "/api/ledger/proof?file=nope")).statusCode).toBe(422);

    // the file's history: its importer yes, another company no, Sila yes
    const h = (await imp.call("GET", "/api/ledger/history/file:SF-26-0412")).json();
    expect(h.verified.ok).toBe(true);
    expect(h.events.at(-1).body.docs[0].fp).toBe(sha256);
    const stranger = new Browser();
    await stranger.login("talal@kap.com.kw");
    expect((await stranger.call("GET", "/api/ledger/history/file:SF-26-0412")).statusCode).toBe(404);
    expect((await admin.call("GET", "/api/ledger/check")).json().problems).toEqual([]);
    expect((await imp.call("GET", "/api/ledger/check")).statusCode).toBe(403);
  });
});

describe("public verification", () => {
  it("by the file: who sent and signed it; by the number: only that it came through Sila, from whom", async () => {
    const pdf = Buffer.from("%PDF-1.7\n% verify api\n%%EOF\n");
    const s = new Browser();
    s.link = "t-0412";
    const { sha256 } = (await s.call("POST", "/api/blobs", pdf, { "content-type": "application/pdf" })).json();
    expect((await s.cmd("addDocument", ["SF-26-0412", "NOTE", { name: "note.pdf", size: pdf.length, sha256 }, { number: "NB-VERIFY-0001" }])).json().changed).toBe(true);
    const anyone = new Browser();
    const byFile = (await anyone.call("GET", `/api/verify?q=${sha256}`)).json();
    expect(byFile).toMatchObject({ by: "file", docs: [{ type: "NOTE", number: "NB-VERIFY-0001", fingerprint: sha256, sender: { verified: true }, signer: expect.objectContaining({ en: expect.any(String) }) }] });
    const byNumber = (await anyone.call("GET", "/api/verify?q=nb-verify-0001")).json();
    expect(byNumber.by).toBe("number");
    expect(byNumber.docs[0]).toMatchObject({ type: "NOTE", number: "NB-VERIFY-0001" });
    expect(byNumber.docs[0].signer).toBeUndefined();
    expect(byNumber.docs[0].fingerprint).toBeUndefined();
    expect((await anyone.call("GET", "/api/verify?q=NOT-A-REAL-NUMBER")).json().docs).toEqual([]);
    expect((await anyone.call("GET", "/api/verify?q=")).statusCode).toBe(422);
    const chain = (await anyone.call("GET", "/api/ledger/chain")).json();
    expect(chain).toEqual({ chainId: null, contract: null, rpc: null, explorer: null });
  });
});

describe("e-mail", () => {
  it("renders and records what is due", async () => {
    const n = await drainOutbox(pool, config, quiet, 500);
    expect(n).toBeGreaterThan(0);
    const { rows } = await pool.query("select payload from outbox where status = 'sent' and kind = 'mail' limit 1");
    expect(rows[0].payload.rendered.text).toContain("/request/?t=");
  });
});
