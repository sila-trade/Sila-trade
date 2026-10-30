import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { browserOf, ipAllowed, ipEntry, domainEntry } from "../src/auth/company-security";
import { storeBlob } from "../src/core/blobs";
import { createSession, csrfFor } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { freshDb } from "./db";

// A company's own security, set by its admins (as CargoX's company security settings): the idle time, the domains its
// team's addresses must be at, the addresses its people work from (admins from anywhere), signing everyone out, and its
// activity log with the sign-ins in it, to read and to download. Nobody else sets or reads any of it.

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const config = { ...loadConfig(), LOG_LEVEL: "silent" as const };
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp(config, pool);
});
afterAll(async () => { await app.close(); await close(); });

const signedIn = async (person: string, email: string) => {
  const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, $1, now()) on conflict ((lower(email))) do update set name = excluded.name returning id", [email])).rows[0].id;
  await pool.query("update people set user_id = $1 where id = $2", [user, person]);
  const s = await createSession(pool, user, { mfaDone: true, person });
  const headers = { "x-sila-csrf": csrfFor(config.APP_SECRET, s.id) };
  const call = (method: "GET" | "POST", url: string, body?: unknown, ip = "203.0.113.7") =>
    app.inject({ method, url, payload: body as object, cookies: { sila_session: s.token }, headers, remoteAddress: ip });
  return { user, session: s, call };
};

describe("addresses and domains as admins write them", () => {
  it("takes addresses and ranges, v4 and v6, and refuses anything else", () => {
    expect(ipEntry(" 203.0.113.7 ")).toBe("203.0.113.7");
    expect(ipEntry("203.0.113.0/24")).toBe("203.0.113.0/24");
    expect(ipEntry("2001:db8::/32")).toBe("2001:db8::/32");
    for (const bad of ["203.0.113.300", "203.0.113.0/33", "example.com", "1.2.3.4/24/1", ""]) expect(ipEntry(bad)).toBeNull();
    expect(ipAllowed([], "198.51.100.1")).toBe(true);
    expect(ipAllowed(["203.0.113.0/24"], "203.0.113.99")).toBe(true);
    expect(ipAllowed(["203.0.113.0/24"], "::ffff:203.0.113.99")).toBe(true);
    expect(ipAllowed(["203.0.113.0/24"], "198.51.100.1")).toBe(false);
    expect(ipAllowed(["2001:db8::/32"], "2001:db8::1")).toBe(true);
    expect(domainEntry("@GulfHorizon.com.kw")).toBe("gulfhorizon.com.kw");
    expect(domainEntry("not a domain")).toBeNull();
    const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
    expect(browserOf(chrome)).toBe("Chrome on Windows");
    expect(browserOf(chrome, "ar")).toBe("Chrome على Windows");
  });
});

describe("a company's security, by its admins", () => {
  it("only the company's admin reads or changes it", async () => {
    const yousef = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    expect((await yousef.call("GET", "/api/company/security")).json()).toMatchObject({ error: "not_admin" });
    expect((await yousef.call("POST", "/api/company/security", { idleMinutes: 15, domains: [], ipAllow: [] })).statusCode).toBe(403);
    expect((await yousef.call("GET", "/api/company/activity")).statusCode).toBe(403);
    expect((await yousef.call("POST", "/api/company/sign-out")).statusCode).toBe(403);
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    const r = await fatima.call("GET", "/api/company/security");
    expect(r.statusCode, r.body).toBe(200);
    expect(r.json()).toMatchObject({ idleMinutes: null, domains: [], ipAllow: [], yourAddress: "203.0.113.7" });
    // nothing anyone else reads carries it
    const st = await fatima.call("GET", "/api/state");
    expect(st.statusCode, st.body.slice(0, 200)).toBe(200);
    expect(st.body).not.toMatch(/ipAllow|ip_allow|idleMinutes/);
  });

  it("refuses what isn't an address or a domain, and a domain list the team isn't at", async () => {
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    expect((await fatima.call("POST", "/api/company/security", { idleMinutes: 17, domains: [], ipAllow: [] })).statusCode).toBe(422);
    expect((await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: ["not a domain"], ipAllow: [] })).json()).toMatchObject({ error: "bad_domain" });
    expect((await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: [], ipAllow: ["10.0.0.0/40"] })).json()).toMatchObject({ error: "bad_address" });
    expect((await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: ["other.example"], ipAllow: [] })).json()).toMatchObject({ error: "team_outside_domains" });
  });

  it("an idle time shortens the sign-ins already open and every later one, and is on the activity log", async () => {
    const yousef = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    const r = await fatima.call("POST", "/api/company/security", { idleMinutes: 30, domains: ["gulfhorizon.com.kw"], ipAllow: [] });
    expect(r.statusCode, r.body).toBe(200);
    expect((await pool.query("select idle_seconds from sessions where id = $1", [yousef.session.id])).rows[0].idle_seconds).toBe(1800);
    // an hour idle: signed out
    await pool.query("update sessions set last_seen_at = now() - interval '31 minutes' where id = $1", [yousef.session.id]);
    expect((await yousef.call("GET", "/api/state")).statusCode).toBe(401);
    // choosing the seat again keeps to it
    const again = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    await pool.query("update sessions set person = null, idle_seconds = 43200 where id = $1", [again.session.id]);
    expect((await again.call("POST", "/api/auth/seat", { person: "p-yousef" })).statusCode).toBe(200);
    expect((await pool.query("select idle_seconds from sessions where id = $1", [again.session.id])).rows[0].idle_seconds).toBe(1800);
    const act = await fatima.call("GET", "/api/company/activity");
    expect(act.statusCode, act.body).toBe(200);
    const log = act.json().rows as { what: { en: string } }[];
    expect(log[0].what.en).toBe("Changed the sign-in rules: idle sign-out after 30 minutes; team addresses at gulfhorizon.com.kw");
  });

  it("team addresses at the company's domains only: an invitation elsewhere, or a sign-in address moved elsewhere, is refused", async () => {
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: ["gulfhorizon.com.kw"], ipAllow: [] });
    const add = (email: string) => fatima.call("POST", "/api/commands/addMember", { args: [{ name: "New Person", email }], key: `add-${email}` });
    const out = await add("someone@gmail.example");
    expect(out.statusCode).toBe(422);
    expect(out.json()).toMatchObject({ error: "email_domain" });
    expect((await pool.query("select count(*)::int as n from people where lower(email) = 'someone@gmail.example'")).rows[0].n).toBe(0);
    expect((await add("salem@gulfhorizon.com.kw")).statusCode).toBe(200);
    const yousef = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    expect((await yousef.call("POST", "/api/auth/email", { email: "yousef@gmail.example" })).json()).toMatchObject({ error: "email_domain" });
    expect((await yousef.call("POST", "/api/auth/email", { email: "yousef.h@gulfhorizon.com.kw" })).statusCode).toBe(200);
    await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: [], ipAllow: [] });
  });

  it("the company's people work only from its addresses; its admins from anywhere; an API key keeps to it too", async () => {
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    const set = await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: [], ipAllow: ["198.51.100.0/24"] }, "203.0.113.7");
    expect(set.json()).toMatchObject({ ipAllow: ["198.51.100.0/24"], youAreOutside: true });
    const yousef = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    expect((await yousef.call("GET", "/api/state", undefined, "203.0.113.7")).json()).toMatchObject({ error: "address_not_allowed" });
    expect((await yousef.call("GET", "/api/state", undefined, "198.51.100.20")).statusCode).toBe(200);
    // the admin, from the address outside it
    expect((await fatima.call("GET", "/api/state", undefined, "203.0.113.7")).statusCode).toBe(200);
    // another company is not touched by it
    const ahmad = await signedIn("p-mona", "mona@almirqab.com.kw");
    expect((await ahmad.call("GET", "/api/state", undefined, "203.0.113.7")).statusCode).toBe(200);
    await fatima.call("POST", "/api/company/security", { idleMinutes: null, domains: [], ipAllow: [] });
    expect((await yousef.call("GET", "/api/state", undefined, "203.0.113.7")).statusCode).toBe(200);
  });

  it("signs everyone at the company out but the admin doing it; other companies' sign-ins stay", async () => {
    const yousef = await signedIn("p-yousef", "yousef@gulfhorizon.com.kw");
    const ahmad = await signedIn("p-mona", "mona@almirqab.com.kw");
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    // Yousef works at a brokerage too, signed in there on another device: switching back would bring him in
    await pool.query("update people set user_id = $1 where id = 'p-ravi'", [yousef.user]);
    const there = await createSession(pool, yousef.user, { mfaDone: true, person: "p-ravi" });
    const r = await fatima.call("POST", "/api/company/sign-out");
    expect(r.statusCode, r.body).toBe(200);
    expect(r.json().ended).toBeGreaterThanOrEqual(2);
    expect((await yousef.call("GET", "/api/state")).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/state", cookies: { sila_session: there.token } })).statusCode).toBe(401);
    expect((await fatima.call("GET", "/api/state")).statusCode).toBe(200);
    expect((await ahmad.call("GET", "/api/state")).statusCode).toBe(200);
    const log = (await fatima.call("GET", "/api/company/activity")).json().rows as { what: { en: string } }[];
    expect(log[0].what.en).toMatch(/^Signed everyone out \(\d+ sign-ins? ended\)$/);
  });

  it("the activity log: the company's own lines only, searchable, and downloaded as a CSV a spreadsheet can't run", async () => {
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    await pool.query(`insert into audit (id, at, org, ws, post, data) values ('AU-x1', now(), 'gulf', 'trade', null, $1), ('AU-x2', now(), 'mirqab', 'broker', null, $2)`,
      [{ id: "AU-x1", at: new Date().toISOString(), who: { en: "=HYPERLINK(\"x\")", ar: "x" }, what: { en: "Opened SF-26-9999, \"urgent\"", ar: "فتح" }, ws: "trade", org: "gulf" },
        { id: "AU-x2", at: new Date().toISOString(), who: { en: "Ahmad", ar: "أحمد" }, what: { en: "Mirqab's own line", ar: "x" }, ws: "broker", org: "mirqab" }]);
    const rows = (await fatima.call("GET", "/api/company/activity")).json().rows as { what: { en: string } }[];
    expect(rows.some((x) => x.what.en === "Mirqab's own line")).toBe(false);
    const found = (await fatima.call("GET", "/api/company/activity?q=SF-26-9999")).json().rows as { what: { en: string } }[];
    expect(found.map((x) => x.what.en)).toEqual(["Opened SF-26-9999, \"urgent\""]);
    const csv = await fatima.call("GET", "/api/company/activity.csv");
    expect(csv.statusCode).toBe(200);
    expect(csv.headers["content-type"]).toMatch(/text\/csv/);
    expect(csv.headers["content-disposition"]).toMatch(/attachment; filename="sila-activity-gulf-/);
    expect(csv.body).toContain(`'=HYPERLINK(""x"")`);
    expect(csv.body).toContain(`"Opened SF-26-9999, ""urgent"""`);
    expect(csv.body).not.toContain("Mirqab's own line");
  });

  it("Sila's staff opening a company's document is on that company's activity log, once an hour", async () => {
    const bytes = Buffer.from("%PDF-1.7\nan invoice\n");
    const sha = (await import("node:crypto")).createHash("sha256").update(bytes).digest("hex");
    await storeBlob(pool, sha, bytes, "application/pdf", "user:someone");
    const doc = (await pool.query<{ id: string; submitted_by: string }>("select id, submitted_by from docs where shipment = 'SF-26-0361' and type = 'INV' limit 1")).rows[0];
    await pool.query("update docs set blob = $2 where id = $1", [doc.id, sha]);
    const mariam = await signedIn("p-mariam", "mariam@sila.kw");
    const r = await mariam.call("GET", `/api/blobs/${sha}`);
    expect(r.statusCode, r.body.slice(0, 200)).toBe(200);
    await mariam.call("GET", `/api/blobs/${sha}`);
    const lines = async (org: string) => (await pool.query<{ data: { who: { en: string }; what: { en: string } } }>("select data from audit where org = $1 and data->'who'->>'en' like '%Sila''s team%'", [org])).rows.map((x) => `${x.data.who.en}: ${x.data.what.en}`);
    expect(await lines("gulf")).toEqual(["Mariam Al-Ali (Sila's team): Opened Commercial invoice on SF-26-0361"]);
    if (doc.submitted_by !== "gulf") expect(await lines(doc.submitted_by)).toHaveLength((await pool.query("select 1 from orgs where id = $1 and data->>'kind' in ('trading', 'broker')", [doc.submitted_by])).rowCount ? 1 : 0);
  });

  it("the admin downloads everything the company holds as folders in one ZIP; documents come out as they went in", async () => {
    const mona = await signedIn("p-mona", "mona@almirqab.com.kw");
    expect((await mona.call("GET", "/api/company/export")).statusCode).toBe(403);
    const fatima = await signedIn("p-fatima", "fatima@gulfhorizon.com.kw");
    const bytes = Buffer.from("%PDF-1.7\nthe invoice, for the export\n");
    const sha = (await import("node:crypto")).createHash("sha256").update(bytes).digest("hex");
    await storeBlob(pool, sha, bytes, "application/pdf", "user:someone");
    const doc = (await pool.query<{ id: string }>("select id from docs where shipment = 'SF-26-0361' and type = 'INV' limit 1")).rows[0];
    // a number written with slashes, as invoices often are
    await pool.query(`update docs set blob = $2, data = jsonb_set(jsonb_set(data, '{file}', $3::jsonb), '{number}', '"INV/2026/014"') where id = $1`, [doc.id, sha, JSON.stringify({ name: "inv.pdf", size: bytes.length, sha256: sha })]);
    const r = await fatima.call("GET", "/api/company/export");
    expect(r.statusCode).toBe(200);
    expect(r.headers["content-type"]).toBe("application/zip");
    const zip = r.rawPayload;
    // the central directory: every entry's name, and where its bytes start
    const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    const count = zip.readUInt16LE(end + 10);
    let at = zip.readUInt32LE(end + 16);
    const entries = new Map<string, Buffer>();
    for (let k = 0; k < count; k++) {
      const n = zip.readUInt16LE(at + 28), off = zip.readUInt32LE(at + 42), size = zip.readUInt32LE(at + 20);
      const name = zip.subarray(at + 46, at + 46 + n).toString("utf8");
      const ln = zip.readUInt16LE(off + 26);
      entries.set(name, zip.subarray(off + 30 + ln, off + 30 + ln + size));
      at += 46 + n;
    }
    const names = [...entries.keys()];
    const top = names[0].split("/")[0];
    expect(top).toMatch(/\(gulf\)$/);
    for (const n of ["Company.json", "Team.csv", "Activity log.csv", "Files/SF-26-0361/File.json"]) expect(names).toContain(`${top}/${n}`);
    const inv = names.find((n) => n.startsWith(`${top}/Files/SF-26-0361/Documents/Commercial invoice INV-2026-014 v`))!;
    expect(inv).toMatch(/\.pdf$/);
    expect(entries.get(inv)!.equals(bytes)).toBe(true);
    expect(entries.get(`${top}/Team.csv`)!.toString()).toContain("fatima@gulfhorizon.com.kw");
    // nothing of a file the company isn't on
    const mine = (await pool.query<{ id: string }>("select id from shipments where 'gulf' = any(parties)")).rows.map((x) => x.id);
    expect(names.filter((n) => n.includes("/Files/")).every((n) => mine.includes(n.split("/")[2]))).toBe(true);
    // one an hour
    expect((await fatima.call("GET", "/api/company/export")).statusCode).toBe(429);
  });
});
