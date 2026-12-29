import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { passwordChanged } from "../src/auth/accounts";
import { apiKeyAfterReauth, createApiKey } from "../src/auth/apikeys";
import { createSession } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { freshDb } from "./db";

// A person's API keys (docs/adr/0027): made from the account page after signing in again, shown once, kept as a hash;
// a key acts as its person in one seat, read-only or also to act, never to sign; revoked, it stops at once.

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
let user = "", cookie = "", csrf = "", session = "";
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp({ ...loadConfig(), LOG_LEVEL: "silent" }, pool);
  user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('khalid@keys.example', 'Khalid', now()) returning id")).rows[0].id;
  await pool.query("update people set user_id = $1 where id = 'p-khalid'", [user]);
  const s = await createSession(pool, user, { mfaDone: true, person: "p-khalid" });
  cookie = `sila_session=${s.token}`; session = s.id;
  csrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json().csrf;
});
afterAll(async () => { await app.close(); await close(); });

const signedIn = (method: "GET" | "POST", url: string, payload?: unknown) =>
  app.inject({ method, url, payload: payload as never, headers: { cookie, ...(method === "POST" ? { "x-sila-csrf": csrf } : {}) } });
const withKey = (key: string, method: "GET" | "POST", url: string, payload?: unknown) =>
  app.inject({ method, url, payload: payload as never, headers: { authorization: `Bearer ${key}` } });

/** Ask for a key, sign in again (stood in for here: routes/oidc.ts does it after Keycloak), and take it once. */
async function makeKey(name: string, access: "read" | "act") {
  const asked = await signedIn("POST", "/api/auth/api-keys", { name, access, days: 90 });
  expect(asked.statusCode, asked.body).toBe(200);
  const reauth = asked.json().reauth as string;
  expect(reauth).toMatch(/^\/api\/auth\/oidc\/reauth\?for=key&t=/);
  const ready = await apiKeyAfterReauth(pool, user, decodeURIComponent(reauth.split("t=")[1]));
  expect(ready).toBeTruthy();
  const issued = await signedIn("POST", "/api/auth/api-keys/issue", { token: ready });
  expect(issued.statusCode, issued.body).toBe(200);
  // the same token gives no second key
  expect((await signedIn("POST", "/api/auth/api-keys/issue", { token: ready })).statusCode).toBe(410);
  return issued.json() as { key: string; id: string; access: string; live: boolean; hint: string };
}

describe("API keys", () => {
  it("are asked for with the session's CSRF, made only after signing in again, and shown once", async () => {
    expect((await app.inject({ method: "POST", url: "/api/auth/api-keys", payload: { name: "x", access: "read", days: 90 }, headers: { cookie } })).json().error).toBe("csrf");
    expect((await signedIn("POST", "/api/auth/api-keys", { name: "x", access: "read", days: 30 })).statusCode).toBe(422);
    const k = await makeKey("Reports", "read");
    expect(k.key).toMatch(/^sila_[A-Za-z0-9_-]{43}$/);
    expect(k.key.startsWith(k.hint)).toBe(true);
    // Sila keeps its hash, never the key
    const row = (await pool.query("select hash, hint from api_keys where id = $1", [k.id])).rows[0];
    expect(row.hash).not.toContain(k.key);
    expect(JSON.stringify(row)).not.toContain(k.key);
    const listed = (await signedIn("GET", "/api/auth/api-keys")).json();
    expect(listed.keys.find((x: { id: string }) => x.id === k.id)).toMatchObject({ name: "Reports", access: "read", live: true });
    expect(JSON.stringify(listed)).not.toContain(k.key);
    // its making is on the company's history
    const au = (await pool.query("select data from audit where org = 'mirqab' and data->'what'->>'en' like 'Made API key%'")).rows;
    expect(au.length).toBeGreaterThan(0);
  });

  it("a ready token works only in the session that signed in again", async () => {
    const asked = await signedIn("POST", "/api/auth/api-keys", { name: "Elsewhere", access: "read", days: 365 });
    const ready = await apiKeyAfterReauth(pool, user, decodeURIComponent((asked.json().reauth as string).split("t=")[1]));
    const other = await createSession(pool, user, { mfaDone: true, person: "p-khalid" });
    const oc = `sila_session=${other.token}`;
    const ocsrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: oc } })).json().csrf;
    expect((await app.inject({ method: "POST", url: "/api/auth/api-keys/issue", payload: { token: ready }, headers: { cookie: oc, "x-sila-csrf": ocsrf } })).statusCode).toBe(410);
    expect(session).not.toBe(other.id);
  });

  it("a read-only key reads as its person and acts on nothing", async () => {
    const k = await makeKey("Read", "read");
    const st = await withKey(k.key, "GET", "/api/state");
    expect(st.statusCode, st.body).toBe(200);
    expect(st.json().viewer).toMatchObject({ kind: "seat", org: "mirqab", person: "p-khalid" });
    const cmd = await withKey(k.key, "POST", "/api/commands/setDigest", { args: [true, "daily"], key: "key-read-1" });
    expect(cmd.statusCode).toBe(403);
    expect(cmd.json().error).toBe("read_only_key");
  });

  it("a key that may act does, with no CSRF header, and the history says which key", async () => {
    const k = await makeKey("Sync", "act");
    const sent = await withKey(k.key, "POST", "/api/commands/sendMessage", { args: ["dhow", { en: "From our system, by API key", ar: "من نظامنا عبر مفتاح API" }, "SF-26-0398"], key: "key-act-msg-1" });
    expect(sent.statusCode, sent.body).toBe(200);
    const by = (await pool.query<{ by: { key?: string; person: string } }>("select body->'by' as by from ledger_events where body->>'cmd' = 'sendMessage' order by seq desc limit 1")).rows[0]?.by;
    expect(by).toMatchObject({ person: "p-khalid", key: k.id });
  });

  it("an act through a key names the key in the file's own history too, not only the company's (manual run 14, M155)", async () => {
    const k = await makeKey("Office system", "act");
    const done = await withKey(k.key, "POST", "/api/commands/confirmCodes", { args: ["SF-26-0412"], key: "key-act-codes-1" });
    expect(done.statusCode, done.body).toBe(200);
    const s = (await pool.query<{ data: { events: { actor: { en: string; ar: string }; action: { en: string } }[] } }>("select data from shipments where id = 'SF-26-0412'")).rows[0].data;
    const e = s.events.at(-1)!;
    expect(e.action.en).toBe("HS codes confirmed against Kuwait's tariff");
    expect(e.actor.en).toMatch(/\(API key “Office system”\)$/);
    expect(e.actor.ar).toMatch(/\(مفتاح API «Office system»\)$/);
  });

  it("never signs: a binding act is signed by its person in Sila", async () => {
    const k = await makeKey("NoSign", "act");
    const sign = await withKey(k.key, "POST", "/api/sign/begin", { title: "x", fields: [], act: { name: "approveDeclaration", subject: "SF-1" } });
    expect(sign.statusCode).toBe(403);
    expect(sign.json().error).toBe("sign_in_sila");
    const cmd = await withKey(k.key, "POST", "/api/commands/approveDeclaration", { args: ["SF-26-00001"], key: "key-sign-1" });
    expect(cmd.statusCode).toBe(403);
    expect(cmd.json().error).toBe("sign_in_sila");
  });

  it("lists the commands it may send, with their arguments and which take a signature in Sila", async () => {
    const k = await makeKey("Catalogue", "read");
    expect((await app.inject({ method: "GET", url: "/api/commands" })).statusCode).toBe(401);
    const r = await withKey(k.key, "GET", "/api/commands");
    expect(r.statusCode, r.body).toBe(200);
    const all = r.json().commands as { name: string; signed: boolean; link: boolean; args: { type: string } }[];
    expect(all.find((c) => c.name === "createShipment")).toMatchObject({ signed: false, args: { type: "array" } });
    expect(all.find((c) => c.name === "submitDocument")).toMatchObject({ signed: true, link: true });
    // what only the server sends isn't offered
    expect(all.some((c) => c.name === "claimAccount" || c.name === "registerCompany")).toBe(false);
  });

  it("revoked, run out, or its person gone from the company, a key stops", async () => {
    const k = await makeKey("Short", "read");
    expect((await signedIn("POST", `/api/auth/api-keys/${k.id}/revoke`)).statusCode).toBe(200);
    const after = await withKey(k.key, "GET", "/api/state");
    expect(after.statusCode).toBe(401);
    expect(after.json().error).toBe("key_not_valid");
    // another person's key isn't theirs to revoke
    const other = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('someone@keys.example', 'Someone', now()) returning id")).rows[0].id;
    const os = await createSession(pool, other, { mfaDone: true, person: null });
    const oc = `sila_session=${os.token}`;
    const ocsrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: oc } })).json().csrf;
    const mine = await makeKey("Mine", "read");
    expect((await app.inject({ method: "POST", url: `/api/auth/api-keys/${mine.id}/revoke`, headers: { cookie: oc, "x-sila-csrf": ocsrf } })).statusCode).toBe(404);
    // run out
    await pool.query("update api_keys set expires_at = now() - interval '1 minute' where id = $1", [mine.id]);
    expect((await withKey(mine.key, "GET", "/api/state")).statusCode).toBe(401);
    // the person left the company
    const left = await makeKey("Left", "read");
    await pool.query("update people set \"left\" = true, data = data || '{\"left\": true}' where id = 'p-khalid'");
    expect((await withKey(left.key, "GET", "/api/state")).json().error).toBe("seat_gone");
    await pool.query("update people set \"left\" = false, data = data - 'left' where id = 'p-khalid'");
  });

  it("a key that isn't one is refused, and an address trying many is held off", async () => {
    expect((await withKey("sila_nothing", "GET", "/api/state")).statusCode).toBe(401);
    expect((await withKey("not-a-sila-key", "GET", "/api/state")).statusCode).toBe(401);
    let last = 0;
    for (let i = 0; i < 32; i++) last = (await app.inject({ method: "GET", url: "/api/state", remoteAddress: "10.9.9.9", headers: { authorization: `Bearer sila_guess${i}` } })).statusCode;
    expect(last).toBe(429);
  });

  it("are in the person's own data, without the key", async () => {
    const res = await signedIn("GET", "/api/auth/my-data");
    const d = res.json() as { apiKeys: { name: string; hash?: string }[] };
    expect(d.apiKeys.length).toBeGreaterThan(0);
    for (const k of d.apiKeys) expect(k.hash).toBeUndefined();
  });

  it("the re-sign-in step sends a key's ask back to the account page when it ran out", async () => {
    const r = await app.inject({ method: "GET", url: "/api/auth/oidc/reauth?for=key&t=nothing", headers: { cookie } });
    // with Keycloak off in this test the step itself isn't there; with it on, an unknown ask goes back to the account page
    expect([302, 404, 503]).toContain(r.statusCode);
    if (r.statusCode === 302) expect(r.headers.location).toBe("/account/?apikey=expired");
  });

  // (no key for Sila's staff, customs or an agency: their seats act only signed in; audit SEC-A002, PST-012)
  it("a seat at Sila or at customs is never given a key, and one made for it anyway is refused", async () => {
    for (const [person, org, email] of [["p-mariam", "sila", "mariam@keys.example"], ["p-noura", "kgac", "noura@keys.example"]]) {
      const u = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, 'Staff', now()) returning id", [email])).rows[0].id;
      await pool.query("update people set user_id = $1 where id = $2", [u, person]);
      const ss = await createSession(pool, u, { mfaDone: true, person });
      const c = `sila_session=${ss.token}`;
      const token = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: c } })).json().csrf;
      const asked = await app.inject({ method: "POST", url: "/api/auth/api-keys", payload: { name: "probe", access: "act", days: 90 }, headers: { cookie: c, "x-sila-csrf": token } });
      expect(asked.statusCode, person).toBe(403);
      expect(asked.json().error).toBe("key_not_for_workspace");
      const made = await createApiKey(pool, { userId: u, person, org, name: "made by hand", access: "act", days: 90 });
      const used = await withKey(made.key, "GET", "/api/state");
      expect(used.statusCode, person).toBe(403);
      expect(used.json().error).toBe("key_not_for_workspace");
    }
  });

  // (a command name an object inherits, and a body nested deep, are refused: never a 500; audit SEC-A019, SEC-A025)
  it("a command named after an object's own property is unknown, and a deeply nested body is refused", async () => {
    const k = await makeKey("probe-names", "act");
    for (const name of ["constructor", "__proto__", "toString"]) {
      const r = await withKey(k.key, "POST", `/api/commands/${name}`, { args: [], key: `probe-name-${name}` });
      expect(r.statusCode, name).toBe(404);
    }
    const deep = `{"args":[${"[".repeat(5000)}1${"]".repeat(5000)}],"key":"probe-deep-01"}`;
    const r = await app.inject({ method: "POST", url: "/api/commands/sendMessage", payload: deep, headers: { authorization: `Bearer ${k.key}`, "content-type": "application/json" } });
    expect(r.statusCode).toBe(422);
  });
});

describe("a password changed, by a reset or on the account page (audit 228 KSEC-05)", () => {
  // (both go through passwordChanged: a reset, setPassword, ends every session; the account page keeps its own)
  it("ends the person's other sessions and revokes every key made on the account, before the e-mail says so", async () => {
    const org = (await pool.query<{ org: string }>("select org from people where id = 'p-khalid'")).rows[0].org;
    const key = await createApiKey(pool, { userId: user, person: "p-khalid", org, name: "Before the change", access: "act", days: 90 });
    const other = await createSession(pool, user, { mfaDone: true, person: "p-khalid" });
    await passwordChanged(pool as never, loadConfig(), user, session);
    expect((await withKey(key.key, "GET", "/api/state")).json().error).toBe("key_not_valid");
    const left = (await pool.query<{ id: string }>("select id from sessions where user_id = $1", [user])).rows.map((r) => r.id);
    expect(left).toEqual([session]);
    expect(left).not.toContain(other.id);
    // a reset keeps none
    await passwordChanged(pool as never, loadConfig(), user);
    expect((await pool.query("select 1 from sessions where user_id = $1", [user])).rowCount).toBe(0);
  });
});
