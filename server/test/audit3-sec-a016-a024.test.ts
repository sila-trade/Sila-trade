import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession, secureSessionCookie, sessionCookie } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { freshDb } from "./db";

// Re-check of SEC-A016 (CSRF compared in constant time; sign-out takes the CSRF header) and SEC-A024 (the __Host- cookie;
// one's other sessions ended), fixed in 8eb13a6a and a114b40a. Their own proof (accounts-hardening.test.ts) wipes every
// Keycloak user, which this audit may not run on the shared Keycloak; this one makes its sessions in the database.
// Belongs in: server/test/accounts-hardening.test.ts (database lane), as a part that needs no Keycloak.

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const config = loadConfig();
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp({ ...config, LOG_LEVEL: "silent" }, pool);
});
afterAll(async () => { await app.close(); await close(); });

let n = 0;
const browser = async (person = "p-fatima") => {
  const email = `ps-a016-${++n}@example.com`;
  let user = (await pool.query<{ user_id: string }>("select user_id from people where id = $1 and user_id is not null", [person])).rows[0]?.user_id;
  if (!user) {
    user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, 'x', now()) returning id", [email])).rows[0].id;
    await pool.query("update people set user_id = $1 where id = $2", [user, person]);
  }
  const cookie = `${sessionCookie()}=${(await createSession(pool, user, { mfaDone: true, person })).token}`;
  const me = await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } });
  return { cookie, csrf: me.json().csrf as string };
};

describe("SEC-A016 sign-out and the CSRF header", () => {
  it("another site's sign-out (no header, or a wrong one) ends nothing; the session's own does", async () => {
    const b = await browser();
    // (an HMAC-SHA256 in base64url, crypto.ts: 43 of A-Z a-z 0-9 _ -; "\w{16,}" failed when a "-" fell every 14 or fewer, release run 478)
    expect(b.csrf).toMatch(/^[\w-]{43}$/);
    expect((await app.inject({ method: "POST", url: "/api/auth/logout", headers: { cookie: b.cookie } })).statusCode).toBe(403);
    expect((await app.inject({ method: "POST", url: "/api/auth/logout", headers: { cookie: b.cookie, "x-sila-csrf": "not-the-session-s" } })).statusCode).toBe(403);
    expect((await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: b.cookie } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/auth/logout", headers: { cookie: b.cookie, "x-sila-csrf": b.csrf } })).statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: b.cookie } })).statusCode).toBe(401);
  });
});

describe("SEC-A024 sessions", () => {
  it("one's other sessions end, this one stays; refused without the CSRF header", async () => {
    const here = await browser("p-yousef"), there = await browser("p-yousef");
    expect((await app.inject({ method: "POST", url: "/api/auth/sessions/end-others", payload: {}, headers: { cookie: here.cookie } })).statusCode).toBe(403);
    const r = await app.inject({ method: "POST", url: "/api/auth/sessions/end-others", payload: {}, headers: { cookie: here.cookie, "x-sila-csrf": here.csrf } });
    expect(r.statusCode, r.body).toBe(200);
    expect(r.json().ended).toBeGreaterThanOrEqual(1);
    expect((await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: here.cookie } })).statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: there.cookie } })).statusCode).toBe(401);
  });
  it("the cookie is __Host- on an https site", () => {
    secureSessionCookie(true);
    expect(sessionCookie()).toBe("__Host-sila_session");
    secureSessionCookie(config.secure);
  });
});
