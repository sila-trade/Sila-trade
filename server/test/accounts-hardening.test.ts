import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { buildApp, logReq } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { allKcUsers, deleteKcUser, kcUser } from "../src/auth/kc-admin";
import { seal } from "../src/auth/crypto";
import { idpCheck } from "../src/auth/kc-session";
import { createSession, endSessionsWith, readSession } from "../src/auth/sessions";
import { browsers } from "./browser";
import { freshDb, lastSignCode } from "./db";
import { GTC_VERSION } from "@core/gtc";

// Accounts and sessions, past the happy path: the address changes only after its person signs in again; an account
// nobody confirmed is nobody's; a session that runs out ends at Keycloak too; sign-in tokens never reach the log.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const Browser = browsers(() => app, { password: PW, code: () => lastSignCode(pool) });

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  app = await buildApp(config, pool);
});
afterAll(async () => { endSessionsWith(null); await app.close(); await close(); });

const lastMail = async (to: string) => (await pool.query<{ payload: { template: string; data?: { url?: string } } }>(
  "select payload from outbox where kind = 'account' and lower(ref) = lower($1) order by id desc limit 1", [to])).rows[0]?.payload;

describe("changing the sign-in address", () => {
  it("takes signing in again, as the same person, before a link goes to the new address", async () => {
    const b = new Browser();
    expect((await b.login("fatima@gulfhorizon.example.com")).ok).toBe(true);
    await b.me();
    const asked = await b.call("POST", "/api/auth/email", { email: "fatima.new@gulfhorizon.example" });
    expect(asked.statusCode, asked.body).toBe(200);
    expect(await lastMail("fatima.new@gulfhorizon.example")).toBeUndefined();
    // a wrong password at Keycloak changes nothing
    const start = await b.call("GET", asked.json().reauth);
    expect((await b.throughKeycloak(start.headers.location as string, { username: "fatima@gulfhorizon.example.com", password: "not-her-password-1" })).ok).toBe(false);
    expect(await lastMail("fatima.new@gulfhorizon.example")).toBeUndefined();
    // signed in again: the link goes to the new address, and the account page says so
    const again = await b.call("POST", "/api/auth/email", { email: "fatima.new@gulfhorizon.example" });
    const r = await b.throughKeycloak((await b.call("GET", again.json().reauth)).headers.location as string, { username: "fatima@gulfhorizon.example.com", password: PW });
    expect(r.location).toBe("/account/?email=sent");
    expect((await lastMail("fatima.new@gulfhorizon.example"))?.template).toBe("emailChange");
    // nothing changed yet
    expect((await pool.query("select email from users where lower(email) = 'fatima@gulfhorizon.example.com'")).rowCount).toBe(1);
  });

  it("an address changed at Keycloak alone goes back to Sila's at the next sign-in", async () => {
    const kcId = (await pool.query<{ kc_id: string }>("select kc_id from users where lower(email) = 'khalid@mirqab.com.kw'")).rows[0]?.kc_id;
    if (!kcId) return;
    await (await import("../src/auth/kc-admin")).setKcEmail(config, kcId, "someone.else@elsewhere.example");
    const b = new Browser();
    // Keycloak signs in by username or e-mail: the changed one still finds the person once
    expect((await b.login("someone.else@elsewhere.example")).ok).toBe(true);
    expect((await kcUser(config, kcId)).email).toBe("khalid@mirqab.com.kw");
  });
});

describe("an account nobody confirmed", () => {
  it("holds off a second registration while the first one's link lives; once it runs out, a registration with the same address takes it over (R2)", async () => {
    const reg = (password: string, company: string, name = "Thuraya Al-Sabah", lang?: "ar") => new Browser().call("POST", "/api/auth/register", {
      terms: GTC_VERSION, kind: "trading", company: { name: company, cr: `CR-${company.length}0077`, city: "Kuwait", email: `info@${company.split(" ")[0].toLowerCase()}.example`, licence: "IL-77", customsCode: "100077" },
      person: { name, role: "Owner", email: "thuraya@thuraya.example" }, password, ...(lang ? { lang } : {}),
    });
    // a trading company registers with its code in Kuwait Customs' system: the one its declarations are filed under
    const noCode = await new Browser().call("POST", "/api/auth/register", { terms: GTC_VERSION, kind: "trading", company: { name: "No Code Co", cr: "CR-1", city: "Kuwait", email: "info@nocode.example", licence: "IL-1" },
      person: { name: "Nawaf", role: "", email: "nawaf@nocode.example" }, password: "a-long-enough-password-1" });
    expect([noCode.statusCode, noCode.json().error]).toEqual([422, "customs_code_needed"]);
    // numbers that can't be a registration's, licence's or customs code's are refused, each with its reason (audit DAT-07)
    const bad = (company: Record<string, string>) => new Browser().call("POST", "/api/auth/register", { terms: GTC_VERSION, kind: "trading", company: { name: "Bad Numbers Co", cr: "CR 771099", city: "Kuwait", email: "info@badnumbers.example", licence: "IL-77099", customsCode: "100099", ...company },
      person: { name: "Thuraya Al-Sabah", role: "Owner", email: "owner@badnumbers.example" }, password: "a-long-enough-password-77" });
    for (const [company, error] of [[{ cr: "N/A" }, "cr_invalid"], [{ cr: "CR-1" }, "cr_invalid"], [{ licence: "none" }, "licence_invalid"], [{ customsCode: "-" }, "customs_code_invalid"],
      // one rule for each, digits as their papers print them; an address without a domain said by its field (audit C3, t1-05)
      [{ cr: "4A7B19" }, "cr_invalid"], [{ customsCode: "12A" }, "customs_code_invalid"], [{ email: "nasser@" }, "email_invalid"]] as const) {
      const r = await bad(company);
      expect([r.statusCode, r.json().error], JSON.stringify(company)).toEqual([422, error]);
    }
    expect((await reg("squatter-pass-2026-xx", "Squatter Co")).statusCode).toBe(201);
    // (no company until the address is confirmed: KON-02)
    const seats = async () => (await pool.query("select 1 from people p join users u on u.id = p.user_id where lower(u.email) = 'thuraya@thuraya.example'")).rowCount;
    expect(await seats()).toBe(0);
    const squatterLink = (await pool.query<{ url: string }>("select payload->'data'->>'url' as url from outbox where lower(payload->>'to') = 'thuraya@thuraya.example' order by id desc limit 1")).rows[0].url;
    // a second registration with the address is refused with the reason while the first one's link lives: it never takes
    // the first one's place (the owner, 1 January, R2)
    const held = await reg("owner-pass-2026-yyy", "Thuraya Trading", "Thuraya Salem Al-Sabah", "ar");
    expect([held.statusCode, held.json().error]).toEqual([409, "registration_waiting"]);
    // once that link has run out the account is nobody's: the owner of the address registers, and it is theirs to confirm
    await pool.query("update auth_tokens set expires_at = now() - interval '1 minute' where purpose = 'verify' and lower(email) = 'thuraya@thuraya.example'");
    expect((await reg("owner-pass-2026-yyy", "Thuraya Trading", "Thuraya Salem Al-Sabah", "ar")).statusCode).toBe(201);
    // the account is the new registrant's: its name and language, the ones the account page reads (audit t1-30)
    expect((await pool.query("select name, lang from users where lower(email) = 'thuraya@thuraya.example'")).rows[0]).toEqual({ name: "Thuraya Salem Al-Sabah", lang: "ar" });
    // the squatter's link is no longer good: its company is never made
    expect((await new Browser().call("POST", "/api/auth/verify", { token: decodeURIComponent(new URL(squatterLink).searchParams.get("token") ?? "") })).statusCode).toBe(410);
    expect(await seats()).toBe(0);
    const signIn = async (password: string) => { const b = new Browser(); const r = await b.login("thuraya@thuraya.example", password); return r; };
    // unconfirmed, nobody signs in; the squatter's password no longer works at Keycloak at all
    expect((await signIn("squatter-pass-2026-xx")).error ?? "").not.toBe("");
    expect((await lastMail("thuraya@thuraya.example"))?.template).toBe("verify");
  });
});

describe("registering from one address", () => {
  it("a room of companies registers at once from one network (a launch event, a large office): the limit holds off a script, not people", async () => {
    const room = "198.51.100.77";
    const codes: number[] = [];
    for (let i = 0; i < 12; i++) {
      const b = new Browser(); b.ip = room;
      codes.push((await b.call("POST", "/api/auth/register", { terms: GTC_VERSION, kind: "broker", company: { name: `Launch Day Brokerage ${i}`, cr: `CR ${551000 + i}`, city: "Kuwait", email: `info@launch${i}.example`, licence: `CB-LD-${i}` },
        person: { name: `Owner ${i}`, role: "Owner", email: `owner@launch${i}.example` }, password: `launch-day-pass-2026-${i}` })).statusCode);
    }
    expect(codes).toEqual(Array(12).fill(201));
  });
});

describe("sessions", () => {
  it("a session that ran out ends at Keycloak too", async () => {
    const ended: string[] = [];
    endSessionsWith(async (kc) => { ended.push(kc); });
    const user = (await pool.query<{ id: string }>("select id from users limit 1")).rows[0].id;
    const s = await createSession(pool, user, { mfaDone: true, strict: true });
    await pool.query("update sessions set kc_refresh = 'sealed-refresh', last_seen_at = now() - interval '31 minutes' where id = $1", [s.id]);
    expect(await readSession(pool, s.token)).toBeNull();
    expect(ended).toEqual(["sealed-refresh"]);
    endSessionsWith(null);
  });

  it("a Keycloak token Sila can't open any more ends the session", async () => {
    const check = idpCheck(pool, config);
    expect(await check({ id: "x", kcRefresh: seal("another-secret-entirely-xxxxxxxxxxxxxxx", "kc-refresh", "t"), kcCheckedAt: null })).toBe(false);
  });

  // (Keycloak unreachable: every seat works on a while; a strict one, customs or Sila's staff, ends 15 minutes past its
  // last good check, so a person disabled there never works on through an outage; audit SEC-A010)
  it("a strict seat's session ends past the grace while Keycloak can't be reached", async () => {
    const down = idpCheck(pool, { ...config, KEYCLOAK_URL: "http://127.0.0.1:1" });
    const rt = seal(config.APP_SECRET, "kc-refresh", "refresh-token");
    const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
    expect(await down({ id: "x", kcRefresh: rt, kcCheckedAt: ago(10), strict: true })).toBe(true);
    expect(await down({ id: "x", kcRefresh: rt, kcCheckedAt: ago(20), strict: true })).toBe(false);
    expect(await down({ id: "x", kcRefresh: rt, kcCheckedAt: ago(20), strict: false })).toBe(true);
  });

  it("signing out ends Sila's session even when Keycloak can't be reached", async () => {
    const b = new Browser();
    expect((await b.login("fatima@gulfhorizon.example.com")).ok).toBe(true);
    await b.me();
    // a refresh token sealed under another key: Keycloak's half fails, Sila's still ends
    await pool.query("update sessions set kc_refresh = $1", [seal("another-secret-entirely-xxxxxxxxxxxxxxx", "kc-refresh", "t")]);
    // (another site's sign-out, without the session's own CSRF header, ends nothing: audit SEC-A016)
    expect((await b.call("POST", "/api/auth/logout", undefined, { "x-sila-csrf": "not-the-session-s" })).statusCode).toBe(403);
    expect((await b.call("GET", "/api/auth/me")).statusCode).toBe(200);
    expect((await b.call("POST", "/api/auth/logout")).statusCode).toBe(200);
    expect((await b.call("GET", "/api/auth/me")).statusCode).toBe(401);
    // (asked quietly, as a page anyone may read asks: signed out is an answer, not a 401; audit OD-90)
    const quiet = await b.call("GET", "/api/auth/me?quiet=1");
    expect(quiet.statusCode).toBe(200);
    expect(quiet.json()).toEqual({ signedOut: true });
  });
});

describe("the request log", () => {
  it("keeps a request's path and the names of its query values, never the values", () => {
    expect(logReq({ method: "GET", url: "/request/?t=SECRET-TOKEN&lang=ar", ip: "1.2.3.4" } as never)).toEqual({ method: "GET", url: "/request/?t=-&lang=-" });
    expect(JSON.stringify(logReq({ method: "GET", url: "/api/auth/oidc/callback?code=abc&state=def" }))).not.toMatch(/abc|def/);
  });
});

describe("one's other sessions (audit SEC-A024)", () => {
  it("signs out on every other device and keeps this one; each other browser is signed out", async () => {
    const here = new Browser(), there = new Browser(), third = new Browser();
    for (const b of [here, there, third]) expect((await b.login("fatima@gulfhorizon.example.com")).ok).toBe(true);
    await here.me();
    const r = await here.call("POST", "/api/auth/sessions/end-others", {});
    expect(r.statusCode, r.body).toBe(200);
    expect(r.json().ended).toBeGreaterThanOrEqual(2);
    expect((await here.call("GET", "/api/auth/me")).statusCode).toBe(200);
    for (const b of [there, third]) expect((await b.call("GET", "/api/auth/me")).statusCode).toBe(401);
    // asked again: nothing else to end
    expect((await here.call("POST", "/api/auth/sessions/end-others", {})).json().ended).toBe(0);
  });

  it("is refused without the session's CSRF header", async () => {
    const b = new Browser();
    expect((await b.login("fatima@gulfhorizon.example.com")).ok).toBe(true);
    const r = await app.inject({ method: "POST", url: "/api/auth/sessions/end-others", payload: {}, headers: { cookie: b.cookie } });
    expect(r.statusCode).toBe(403);
  });

  it("the cookie takes the __Host- prefix on an https site, and stays plain on a local http one", async () => {
    const { secureSessionCookie, sessionCookie } = await import("../src/auth/sessions");
    secureSessionCookie(true);
    expect(sessionCookie()).toBe("__Host-sila_session");
    secureSessionCookie(config.secure);
    expect(sessionCookie()).toBe(config.secure ? "__Host-sila_session" : "sila_session");
  });
});
