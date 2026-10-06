import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { countryRisk, iban, riskOf } from "@core/diligence";
import type { Org, State } from "@core/types";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { diligenceDue, diligenceFrom, type DiligenceCtx } from "../src/diligence/diligence";
import { importTariff } from "../src/reference/tariff";
import { refreshLists, screeningFrom } from "../src/screening/screening";
import type { Getter } from "../src/lib/get";
import { allKcUsers, deleteKcUser } from "../src/auth/kc-admin";
import { browsers } from "./browser";
import { freshDb } from "./db";

// Due diligence on every party, by one method (docs/adr/0021): a company that comes into play is checked automatically
// against the public sources (Wikidata's public office holders, the Global LEI register and its parents, GDELT's news,
// RDAP), each as recorded from the source (the parent record and the people edited for the test); the risk follows from
// fixed rules, the findings are Sila's reviewers' alone, and a reviewer's call holds while the finding stays the same.

const PW = "fixture-password-2026";
const FX = path.join(__dirname, "fixtures");
const read = (f: string) => fs.readFileSync(path.join(FX, f));
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const quiet = { info: () => {}, warn: () => {} };
const asked: string[] = [];
/** each source as a stand-in, answering as the real one did */
let newsDown = false;
const sources: Getter = async (url) => {
  asked.push(url);
  const ok = (body: Buffer | string, type = "application/json") => ({ status: 200, body: Buffer.isBuffer(body) ? body : Buffer.from(body), type, url });
  const u = new URL(url);
  if (u.host === "mirror.test") {
    const file = path.basename(u.pathname);
    return ok(read(`sanctions/${file}`), file.endsWith(".csv") ? "text/csv" : "application/xml");
  }
  if (u.host === "wikidata.test") {
    const q = decodeURIComponent(u.searchParams.get("query") ?? "");
    return ok(/Khalid Al-Rashidi|خالد الرشيدي/.test(q) ? read("diligence/wikidata.json") : '{"head":{"vars":[]},"results":{"bindings":[]}}', "application/sparql-results+json");
  }
  if (u.host === "gleif.test") {
    if (u.pathname.endsWith("/direct-parent")) return u.pathname.includes("549300C16Q6C2NMAI063") ? ok(read("diligence/parent.json")) : { status: 404, body: Buffer.from("{}"), type: "application/json", url };
    if (u.pathname.endsWith("/ultimate-parent")) return { status: 404, body: Buffer.from("{}"), type: "application/json", url };
    if (u.pathname.includes("/registration-authorities/")) return ok(read("gleif/ra.json"));
    return ok(/agility/i.test(decodeURIComponent(u.search)) ? read("gleif/search.json") : '{"data":[]}');
  }
  if (u.host === "gdelt.test") {
    if (newsDown) return { status: 429, body: Buffer.from("Please limit requests to one every 5 seconds"), type: "text/plain", url };
    return ok(/agility/i.test(u.searchParams.get("query") ?? "") ? read("diligence/gdelt.json") : '{"articles":[]}');
  }
  if (u.host === "rdap.test") {
    if (u.pathname.endsWith("/agility-new.example")) return ok(read("diligence/rdap.json").toString().replace("REGISTERED", new Date(Date.now() - 40.5 * 86_400_000).toISOString()), "application/rdap+json");
    if (u.pathname.endsWith(".example")) return ok('{"events":[{"eventAction":"registration","eventDate":"2004-03-01T00:00:00Z"}]}', "application/rdap+json");
    return { status: 404, body: Buffer.from('{"errorCode":404}'), type: "application/rdap+json", url };
  }
  throw new Error(`no stand-in for ${url}`);
};
const config = loadConfig({
  ...process.env, SCREENING: "on", SANCTIONS_MIRROR: "http://mirror.test/lists", DILIGENCE: "on",
  WIKIDATA_SPARQL: "https://wikidata.test/sparql", GDELT_DOC: "https://gdelt.test/api/v2/doc/doc", RDAP_BASE: "https://rdap.test", GLEIF_BASE: "https://gleif.test/api/v1",
});
let ctx: DiligenceCtx;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await importTariff(pool, tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  const screening = screeningFrom(config, sources)!;
  await refreshLists(pool, screening, quiet);
  ctx = diligenceFrom(config, sources, async () => {})!;
  app = await buildApp(config, pool, undefined, null, null, screening, undefined, ctx);
});
afterAll(async () => { await app.close(); await close(); });

class Browser extends browsers(() => app, { password: PW }) {
  async state() { return (await this.call("GET", "/api/state")).json().state as State; }
}

describe("the rules", () => {
  it("an IBAN by its own digits, and the country it is in", () => {
    expect(iban("IBAN KW81 CBKU 0000 0000 0000 1234 5601 01 at Gulf Bank")).toEqual({ iban: "KW81CBKU0000000000001234560101", country: "KW", valid: true });
    expect(iban("GB82 WEST 1234 5698 7654 33")?.valid).toBe(false);
    expect(iban("Account 12345 at Bank of China")).toBeUndefined();
  });
  it("country risk: FATF's lists and comprehensive embargoes; Sila's home jurisdiction is its own assessment's", () => {
    expect(countryRisk("IR")).toBe("embargo");
    expect(countryRisk("MM")).toBe("callForAction");
    expect(countryRisk("LB")).toBe("monitored");
    expect(countryRisk("KW")).toBeUndefined();
    expect(countryRisk("DE")).toBeUndefined();
  });
  it("a party with nothing against it is low risk; a government body isn't checked", () => {
    const o = { id: "x", kind: "trading", country: "DE", email: "a@b.de", name: { en: "X", ar: "X" } } as Org;
    expect(riskOf(o)).toEqual({ risk: "low", level: "standard", factors: [] });
    expect(riskOf({ ...o, kind: "customs" })).toBeUndefined();
  });
});

describe("every party that comes into play", () => {
  const admin = new Browser();
  const imp = new Browser();
  beforeAll(async () => { await admin.login("mariam@sila.kw"); await imp.login("fatima@gulfhorizon.com.kw"); });

  it("is checked automatically: people, registry, ownership, news and domain, each with where the check was made", async () => {
    const reg = await new Browser().call("POST", "/api/auth/register", { kind: "trading", company: { name: "Agility Public Warehousing Company", cr: "CR-28925", city: "Kuwait City", email: "trade@agility-new.example", licence: "IL-2026-77" }, person: { name: "Khalid Al-Rashidi", role: "Director", email: "khalid@agility-new.example" }, password: "a-long-new-password-1" });
    expect(reg.statusCode).toBe(201);
    const run = await diligenceDue(pool, ctx, quiet, undefined, 50);
    const st = await admin.state();
    const o = Object.values(st.orgs).find((x) => x.name.en === "Agility Public Warehousing Company")!;
    expect(run.checked).toContain(o.id);
    const c = Object.fromEntries(o.dd!.checks.map((x) => [x.key, x]));
    // a minister of commerce today; the namesakes whose offices ended long ago are not
    expect(c.pep).toMatchObject({ state: "found", items: [{ label: "Khalid Al-Rashidi: Khalid Al-Rashidi (Q90000001)", detail: "Minister of Commerce and Industry of Kuwait (2022–)", url: "https://www.wikidata.org/wiki/Q90000001" }] });
    expect(c.registry).toMatchObject({ state: "clear", lei: "549300C16Q6C2NMAI063", entity: "ACTIVE", registration: "ISSUED", note: { en: expect.stringMatching(/^LEI 549300C16Q6C2NMAI063: AGILITY PUBLIC WAREHOUSING COMPANY KPSC, registered at Kuwait Chamber of Commerce and Industry \(KCCI\) as 28925/) } });
    // its parent, screened: on the EU and US lists, and in a country under embargo
    expect(c.ownership).toMatchObject({ state: "found", countries: ["IR"], items: [{ label: "MAHAN AIR (IR)", detail: expect.stringMatching(/^Possible match: .*(EU\.12240\.1|SDN-12927)/) }] });
    expect(c.media).toMatchObject({ state: "found", items: [{ label: "Customs inquiry names Agility Public Warehousing in fraud case", detail: "news.example · 2026-09-15" }, expect.anything()] });
    expect(c.domain).toMatchObject({ state: "found", ageDays: 40 });
    expect(Object.values(c).every((x) => x.source.en.length > 0)).toBe(true);
    // the risk, by fixed rules: high, enhanced diligence, each factor said
    const r = riskOf(o)!;
    expect(r).toMatchObject({ risk: "high", level: "enhanced" });
    expect(r.factors.map((f) => `${f.risk}:${f.on}`)).toEqual(["high:pep", "high:ownership", "high:ownership", "medium:media", "medium:domain"]);
    // Sila's reviewers hear once
    expect(st.notices.some((n) => n.title.en === "Due diligence found something: Agility Public Warehousing Company" && /people, ownership, adverse media, contact domain/i.test(n.body.en))).toBe(true);
  });

  it("the findings and the risk are Sila's reviewers' alone: the company and its counterparties never see them", async () => {
    const theirs = await imp.state();
    expect(Object.values(theirs.orgs).some((x) => x.dd)).toBe(false);
    expect(JSON.stringify(theirs)).not.toMatch(/Q90000001|Customs inquiry names|Minister of Commerce/);
    // Sila's own reviewers see every party's
    expect(Object.values((await admin.state()).orgs).filter((x) => x.dd).length).toBeGreaterThan(5);
  });

  it("the reviewer decides each finding, signed and with a reason; the risk follows from what is left", async () => {
    const id = Object.values((await admin.state()).orgs).find((x) => x.name.en === "Agility Public Warehousing Company")!.id;
    expect((await admin.cmd("reviewFinding", [id, "pep", false, ""])).statusCode).toBe(409);
    expect((await admin.cmd("reviewFinding", [id, "pep", false, "A different Khalid Al-Rashidi: date of birth and civil ID don't match the minister's"])).json().changed).toBe(true);
    expect((await admin.cmd("reviewFinding", [id, "ownership", false, "GLEIF's parent record for this LEI was corrected; the parent is Agility Global Holdings"])).json().changed).toBe(true);
    expect((await admin.cmd("reviewFinding", [id, "media", false, "The articles concern a different warehousing contractor"])).json().changed).toBe(true);
    // nobody but Sila's staff reviews
    expect((await imp.cmd("reviewFinding", [id, "domain", false, "fine"])).statusCode).toBe(403);
    let o = (await admin.state()).orgs[id];
    // the parent's country still counts, and the new domain
    expect(riskOf(o)?.factors.map((f) => `${f.risk}:${f.on}`)).toEqual(["high:ownership", "medium:domain"]);
    // checked again (Sila's admin asks): the same findings keep the reviewer's call
    const again = await admin.call("POST", "/api/diligence/run", { org: id });
    expect(again.statusCode).toBe(200);
    o = (await admin.state()).orgs[id];
    expect(o.dd!.checks.find((c) => c.key === "pep")?.review).toMatchObject({ relevant: false, note: expect.stringMatching(/^A different Khalid/) });
    expect((await imp.call("POST", "/api/diligence/run", { org: id })).statusCode).toBe(403);
  });

  it("a supplier the importer names is checked the same way; a source that can't be read is said, and tried again", async () => {
    newsDown = true;
    const org = (await imp.cmd("inviteOrg", ["Shenzhen Brightway Lighting", "CN", "brightway.sales@163.com", "exporter"])).json().result as string;
    // not due again for 30 days, unless it changes; the new supplier is due now
    const run = await diligenceDue(pool, ctx, quiet, undefined, 50);
    expect(run.checked).toEqual([org]);
    expect(run.failed).toEqual([org]);
    const o = (await admin.state()).orgs[org];
    const c = Object.fromEntries(o.dd!.checks.map((x) => [x.key, x]));
    expect(c.domain).toMatchObject({ state: "found", freeMail: true });
    expect(c.media).toMatchObject({ state: "failed", note: { en: expect.stringMatching(/^Couldn't be read: GDELT answered 429/) } });
    expect(c.registry.state).toBe("none");
    expect(riskOf(o)).toMatchObject({ risk: "medium", factors: [{ on: "domain" }] });
    // a failed source is tried again after DILIGENCE_RETRY_HOURS, not straight away
    newsDown = false;
    expect((await diligenceDue(pool, ctx, quiet, undefined, 50)).checked).toEqual([]);
    await pool.query("update diligence_runs set at = now() - interval '7 hours' where org = $1", [org]);
    expect((await diligenceDue(pool, ctx, quiet, undefined, 50)).checked).toEqual([org]);
    expect((await admin.state()).orgs[org].dd!.checks.find((x) => x.key === "media")?.state).toBe("clear");
  });

  it("customs and the agencies are never checked; every trading, broking, carrying and banking party is", async () => {
    const kinds = (await pool.query<{ kind: string; n: number; done: number }>(
      "select o.kind, count(*)::int as n, count(d.org)::int as done from orgs o left join diligence_runs d on d.org = o.id group by o.kind")).rows;
    for (const k of kinds) expect(k.done).toBe(["trading", "broker", "carrier", "bank"].includes(k.kind) ? k.n : 0);
  });
});
