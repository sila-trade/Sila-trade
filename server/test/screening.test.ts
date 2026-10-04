import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import type { Pool } from "pg";
import { isSigned } from "@core/actions";
import { resetEnv } from "@core/env";
import { kybStatus } from "@core/kyb";
import type { Org, State } from "@core/types";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { importTariff } from "../src/reference/tariff";
import { parseEU, parseOFAC, parseUN } from "../src/screening/lists";
import { Index, score, skeleton, words } from "../src/screening/match";
import { refreshLists, screenDue, screeningFrom, type ScreeningCtx } from "../src/screening/screening";
import type { Getter } from "../src/lib/get";
import { freshDb } from "./db";

// Sanctions screening (research/18 §6): the UN, EU and US lists as their bodies publish them (entries cut from the real
// files), every company that trades on Sila and the people who sign for them screened against them, and a possible
// match raised once for Sila's reviewer to decide.

const PW = "fixture-password-2026";
const FX = path.join(__dirname, "fixtures", "sanctions");
const xml = (id: string) => fs.readFileSync(path.join(FX, `${id}.xml`), "utf8");
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const quiet = { info: () => {}, warn: () => {} };
/** the mirror, as a stand-in: each list's file, or what a test puts in its place */
const served: Record<string, string> = {};
const mirror: Getter = async (url) => {
  // the Global LEI register, as recorded from its API
  if (url.startsWith("https://api.gleif.org/")) {
    const f = url.includes("/registration-authorities/RA000420") ? "ra.json" : url.includes("fulltext%5D=agility") ? "search.json" : "";
    return f ? { status: 200, body: fs.readFileSync(path.join(__dirname, "fixtures", "gleif", f)), type: "application/vnd.api+json", url } : { status: 200, body: Buffer.from('{"data":[]}'), type: "application/vnd.api+json", url };
  }
  const id = path.basename(new URL(url).pathname, ".xml");
  const body = served[id] ?? xml(id);
  return { status: 200, body: Buffer.from(body), type: "application/xml", url };
};
const config = loadConfig({ ...process.env, SCREENING: "on", SANCTIONS_MIRROR: "http://mirror.test/lists" });
let ctx: ScreeningCtx;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  // as the server does when it starts: the tariff the rules read is the active version in the reference tables
  await importTariff(pool, tariffPath());
  await loadScenario(pool, "demo", { password: PW });
  ctx = screeningFrom(config, mirror)!;
  app = await buildApp(config, pool, undefined, null, null, ctx);
});
afterAll(async () => { await app.close(); await close(); });

class Browser {
  cookie = ""; csrf = ""; password = PW;
  async call(method: "GET" | "POST", url: string, payload?: unknown): Promise<LightMyRequestResponse> {
    const res = await app.inject({ method, url, payload: payload as never, headers: { ...(this.cookie ? { cookie: this.cookie } : {}), ...(this.csrf && method === "POST" ? { "x-sila-csrf": this.csrf } : {}) } });
    for (const c of [res.headers["set-cookie"]].flat().filter(Boolean) as string[]) { const [kv] = c.split(";"); this.cookie = kv.endsWith("=") ? "" : kv; }
    return res;
  }
  async login(email: string) { await this.call("POST", "/api/auth/login", { email, password: PW }); this.csrf = (await this.call("GET", "/api/auth/me")).json().csrf; }
  async cmd(name: string, args: unknown[]) {
    let signature: string | undefined;
    if (isSigned(name)) {
      const id = (await this.call("POST", "/api/sign/begin", { title: name, fields: [] })).json().id;
      signature = (await this.call("POST", "/api/sign/finish", { id, proof: { method: "password", password: this.password } })).json().signature;
    }
    return this.call("POST", `/api/commands/${name}`, { args, key: `k-${Math.random().toString(36).slice(2)}`, ...(signature ? { signature } : {}) });
  }
  async state() { return (await this.call("GET", "/api/state")).json().state as State; }
}

describe("the lists, as their bodies publish them", () => {
  it("reads the UN, EU and US lists: who, every strong name, the original script, the kind", () => {
    const un = parseUN(xml("un")), eu = parseEU(xml("eu")), ofac = parseOFAC(xml("ofac"));
    expect(un.published).toMatch(/^2026-10-03T/);
    expect(un.entries.find((e) => e.ref === "IQi.001")).toMatchObject({ kind: "person", names: expect.arrayContaining(["SADDAM HUSSEIN AL-TIKRITI", "صدام حسين التكريتي"]) });
    expect(un.entries.find((e) => e.ref === "QDe.005")).toMatchObject({ kind: "entity", programs: ["Al-Qaida"] });
    // the UN marks some aliases low quality: too broad to screen on
    const low = [...xml("un").matchAll(/<QUALITY>Low<\/QUALITY>\s*<ALIAS_NAME>([^<]+)</g)].map((m) => m[1]);
    expect(low.length).toBeGreaterThan(0);
    for (const n of low) expect(un.entries.flatMap((e) => e.names)).not.toContain(n);
    expect(eu.entries.find((e) => e.ref === "EU.12240.1")?.names).toContain("Mahan Air");
    expect(ofac.published).toBe("2026-10-02");
    expect(ofac.entries.find((e) => e.ref === "SDN-4238")?.kind).toBe("vessel");
    expect(() => parseOFAC(xml("un"))).toThrow(/not the SDN list/);
  });
});

describe("matching a name", () => {
  const index = new Index([{ list: "un", entries: parseUN(xml("un")).entries }, { list: "eu", entries: parseEU(xml("eu")).entries }, { list: "ofac", entries: parseOFAC(xml("ofac")).entries }]);
  it("finds a listed name under another transliteration, word order or legal form", () => {
    expect(skeleton("muhammad")).toBe(skeleton("mohammed"));
    expect(skeleton("usama")).toBe(skeleton("osama"));
    // different names, not spellings of one
    expect(skeleton("hassan")).not.toBe(skeleton("hussein"));
    expect(index.screen({ kind: "person", name: "Osama Bin Laden" })[0]).toMatchObject({ list: "ofac", ref: "SDN-6365", score: 1 });
    expect(index.screen({ kind: "person", name: "Al-Zawahiri Ayman" }).map((h) => h.ref)).toContain("QDi.006");
    expect(index.screen({ kind: "person", name: "صدام حسين التكريتي" })[0]).toMatchObject({ ref: "IQi.001", score: 1 });
    expect(index.screen({ kind: "company", name: "Mahan Air Co. Ltd" }).map((h) => `${h.list}:${h.ref}`).sort()).toEqual(["eu:EU.12240.1", "ofac:SDN-12927"]);
    expect(index.screen({ kind: "company", name: "Al-Rasheed Trust" })[0]).toMatchObject({ ref: "QDe.005" });
  });
  it("doesn't match on legal forms, common company words, or a person's single name", () => {
    expect(words("Gulf Horizon Trading Co. W.L.L.")).toEqual(["gulf", "horizon", "trading"]);
    expect(score("company", words("General Trading Company"), words("General Trading Est."))).toBeNull();
    expect(index.screen({ kind: "company", name: "Gulf Horizon Trading Co. W.L.L." })).toEqual([]);
    expect(index.screen({ kind: "company", name: "Melli Logistics" })).toEqual([]);
    expect(index.screen({ kind: "person", name: "Usama" })).toEqual([]);
    // a listed person's name isn't a company's
    expect(index.screen({ kind: "company", name: "Usama bin Ladin" })).toEqual([]);
  });
});

describe("screening on Sila", () => {
  const admin = new Browser();
  const imp = new Browser();
  beforeAll(async () => { await admin.login("mariam@sila.kw"); await imp.login("fatima@gulfhorizon.com.kw"); });

  it("fetches the lists, and screens every company and signatory against them", async () => {
    expect(await refreshLists(pool, ctx, quiet)).toEqual({ changed: ["un", "eu", "ofac"], failed: [] });
    const lists = (await pool.query("select id, entries, published from sanction_lists order by id")).rows;
    expect(lists).toEqual([{ id: "eu", entries: 2, published: expect.stringMatching(/^2026-09-22/) }, { id: "ofac", entries: 7, published: "2026-10-02" }, { id: "un", entries: 3, published: expect.stringMatching(/^2026-10-03/) }]);
    // not due again until a day has passed
    expect(await refreshLists(pool, ctx, quiet)).toEqual({ changed: [], failed: [] });
    const run = await screenDue(pool, quiet);
    const companies = Number((await pool.query("select count(*) from orgs where kind in ('trading', 'broker', 'carrier', 'bank')")).rows[0].count);
    expect(run.screened).toBeGreaterThan(companies);
    expect(run.raised).toBe(0);
    // and nobody again until something changes
    expect(await screenDue(pool, quiet)).toEqual({ screened: 0, raised: 0 });
    // every viewer sees which lists, and when the companies in view were screened
    const st = await imp.state();
    expect(st.screening?.lists.map((l) => l.id)).toEqual(["un", "eu", "ofac"]);
    expect(st.screening?.orgs.gulf).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("a company registering is screened onto the evidence Sila's reviewer decides on", async () => {
    const reg = (name: string, email: string) => new Browser().call("POST", "/api/auth/register", { kind: "trading", company: { name, cr: `CR-${email.length}77`, city: "Kuwait City", email: `info@${email}`, licence: "IL-2026-01" }, person: { name: "Huda Al-Sabah", role: "Owner", email: `owner@${email}` }, password: "a-long-new-password-1" });
    expect((await reg("Al Rasheed Trust Co.", "rasheed.example")).statusCode).toBe(201);
    expect((await reg("Blue Pearl Foodstuff", "bluepearl.example")).statusCode).toBe(201);
    expect((await screenDue(pool, quiet)).raised).toBe(1);
    const st = await admin.state();
    const line = (name: string) => st.verifications.find((v) => st.orgs[v.org]?.name.en === name)!.evidence.find((e) => e.label.en === "Sanctions lists");
    expect(line("Al Rasheed Trust Co.")).toMatchObject({ ok: false, note: { en: expect.stringMatching(/^Possible match with (AL RASHID TRUST|Al-Rasheed Trust|Al Rasheed Trust) on the UN Security Council list \(QDe\.005\)/) } });
    expect(line("Blue Pearl Foodstuff")).toMatchObject({ ok: true, note: { en: "No match on the lists" } });
  });

  it("a supplier the importer adds is monitored: a possible match holds it until a reviewer decides, and is raised once", async () => {
    const org = (await imp.cmd("inviteOrg", ["Mahan Air", "IR", "cargo@mahan.example", "exporter"])).json().result as string;
    let o = (await admin.state()).orgs[org];
    // its four checks wait for Sila to make them
    expect(Object.values(o.kyb!.checks).map((c) => c.state)).toEqual(["missing", "missing", "missing", "missing"]);
    expect((await screenDue(pool, quiet)).raised).toBe(1);
    o = (await admin.state()).orgs[org];
    const alert = o.kyb!.alerts[0];
    expect(alert).toMatchObject({ kind: "sanctions", state: "open", text: { en: expect.stringMatching(/^Possible match with (Mahan Air|MAHAN AIR) on the /) } });
    expect(alert.matches!.map((m) => `${m.list}:${m.ref}`).sort()).toEqual(["eu:EU.12240.1", "ofac:SDN-12927"]);
    expect(kybStatus(o)).toBe("hold");
    // the reviewer decides: a different company
    expect((await admin.cmd("decideAlert", [org, alert.id, true, "A different company: registration and address don't match."])).json().changed).toBe(true);
    // the lists change: everyone is screened again, and what was decided isn't raised again
    served.ofac = `${xml("ofac")}\n<!-- republished -->\n`;
    expect((await refreshLists(pool, ctx, quiet, true)).changed).toEqual(["ofac"]);
    const again = await screenDue(pool, quiet);
    expect(again.screened).toBeGreaterThan(10);
    expect(again.raised).toBe(0);
    expect((await admin.state()).orgs[org].kyb!.alerts.filter((a) => a.kind === "sanctions")).toHaveLength(1);
  });

  it("the person who signs for a company is screened too; a company Sila doesn't verify as foreign carries the alert itself", async () => {
    expect((await imp.cmd("addMember", [{ name: "Usama Bin Ladin", email: "u.bl@gulfhorizon.com.kw", title: "Director", admin: true }])).json().changed).toBe(true);
    expect((await screenDue(pool, quiet)).raised).toBe(1);
    const st = await admin.state();
    const gulf = st.orgs.gulf as Org;
    expect(gulf.kyb).toBeUndefined();
    expect(gulf.alerts?.[0]).toMatchObject({ kind: "sanctions", state: "open", text: { en: expect.stringMatching(/^Usama Bin Ladin, who signs for the company, may be .* on the US SDN list \(SDN-6365\)/) } });
    expect(kybStatus(gulf)).toBe("hold");
    expect(st.notices.some((n) => n.title.en === "Possible sanctions match: Gulf Horizon Trading")).toBe(true);
    // who it might be, and on which list, is for Sila's reviewers: the company itself (and anyone it deals with) sees only that there is a possible match
    const own = (await imp.state()).orgs.gulf;
    expect(own.alerts?.[0]).toMatchObject({ kind: "sanctions", state: "open", text: { en: "Possible match with a name on a sanctions list" } });
    expect(own.alerts?.[0].matches).toBeUndefined();
    const reg = new Browser(); await reg.login("fatima@gulfhorizon.com.kw");
    expect(JSON.stringify(await reg.state())).not.toMatch(/SDN-6365|BIN LADIN/);
  });

  it("the registry check: the reviewer looks the company up in the Global LEI register and records the record", async () => {
    const r = (await admin.call("GET", "/api/registries/lei?q=agility%20public%20warehousing")).json();
    expect(r.records[0]).toMatchObject({ lei: "549300C16Q6C2NMAI063", legalName: "AGILITY PUBLIC WAREHOUSING COMPANY KPSC", country: "KW", registeredAt: { code: "RA000420", name: "Kuwait Chamber of Commerce and Industry (KCCI)" }, registeredAs: "28925", status: "ACTIVE", registration: { status: "ISSUED" } });
    expect((await admin.call("GET", "/api/registries/lei?q=nobody%20by%20this%20name")).json()).toEqual({ records: [] });
    expect((await imp.call("GET", "/api/registries/lei?q=agility")).statusCode).toBe(403);
    const org = Object.values((await admin.state()).orgs).find((o) => o.name.en === "Mahan Air")!.id;
    expect((await admin.cmd("makeCheck", [org, "registry", "Kuwait Chamber of Commerce and Industry (KCCI): registered as 28925 (GLEIF)", "LEI 549300C16Q6C2NMAI063"])).json().changed).toBe(true);
    expect((await admin.state()).orgs[org].kyb!.checks.registry).toMatchObject({ state: "ok", ref: "LEI 549300C16Q6C2NMAI063" });
  });

  it("keeps the last good list when a download is cut off, and shows Sila's admin why", async () => {
    served.ofac = xml("ofac").replace(/<sdnEntry>[\s\S]*<\/sdnEntry>/, (all) => all.split("</sdnEntry>")[0] + "</sdnEntry>");
    expect(await refreshLists(pool, ctx, quiet, true)).toEqual({ changed: [], failed: ["ofac"] });
    const s = (await admin.call("GET", "/api/screening")).json();
    expect(s.lists.find((l: { id: string }) => l.id === "ofac")).toMatchObject({ entries: 7, error: "only 1 listed (was 7)" });
    // Al Rasheed Trust (UN), Mahan Air (EU and US), Usama Bin Ladin (US)
    expect(s).toMatchObject({ on: true, hits: 4 });
    expect((await imp.call("GET", "/api/screening")).statusCode).toBe(403);
  });

  it("an uptime monitor sees a job that isn't keeping up; Sila's admin sees each check", async () => {
    // the US list's last fetch failed (above): the monitor hears it, without the details
    const h = await new Browser().call("GET", "/api/health/jobs");
    expect(h.statusCode).toBe(503);
    expect(h.json()).toEqual({ ok: false, stuck: ["sanctions:ofac"] });
    const ops = (await admin.call("GET", "/api/ops")).json();
    expect(ops.checks.find((c: { name: string }) => c.name === "sanctions:ofac")).toMatchObject({ ok: false, detail: expect.stringMatching(/last fetch failed: only 1 listed/) });
    // e-mail waiting in the outbox (the registrations' confirmations), due just now
    const box = ops.checks.filter((c: { name: string }) => c.name.startsWith("outbox:"));
    expect(box.length).toBeGreaterThan(0);
    expect(box.every((c: { ok: boolean }) => c.ok)).toBe(true);
    // and the tariff the rules read, by version; read more than four months ago, it's due a refresh
    const asOf = (days: number) => pool.query("update ref_tariff_versions set source = jsonb_set(source, '{asOf}', to_jsonb($1::text)) where active", [new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)]);
    await asOf(10);
    const fresh = (await admin.call("GET", "/api/ops")).json();
    expect(fresh.checks.find((c: { name: string }) => c.name === "reference:tariff")).toMatchObject({ ok: true, detail: expect.stringMatching(/^version \d+, 13412 lines, imported .*hscode-kw\.com[^:]*: duty, unit[^.]*$/) });
    await asOf(200);
    const old = (await admin.call("GET", "/api/ops")).json();
    expect(old.checks.find((c: { name: string }) => c.name === "reference:tariff")).toMatchObject({ ok: false, detail: expect.stringMatching(/Read 200 days ago: refresh it \(npm run ref:tariff\)$/) });
    await asOf(10);
    expect((await admin.call("GET", "/api/ref/tariff-version")).json()).toMatchObject({ lines: 13412, imported_at: expect.any(String) });
    expect((await imp.call("GET", "/api/ops")).statusCode).toBe(403);
    // the list comes back: all well again
    delete served.ofac;
    await refreshLists(pool, ctx, quiet, true);
    expect((await new Browser().call("GET", "/api/health/jobs")).json()).toEqual({ ok: true, stuck: [] });
  });
});
