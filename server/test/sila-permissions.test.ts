import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { ensureOwner } from "../src/ops/owner";
import { freshDb } from "./db";

// Sila's admin routes ask for a named permission, not only Sila's workspace (audit SEC-02: the rules editor removed a
// company); Sila's staff hold no company's request links (SEC-03); and the first admin becomes the owner at a start.

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp({ ...loadConfig(), LOG_LEVEL: "silent" }, pool);
});
afterAll(async () => { await app.close(); await close(); });

/** A user holding this seat, signed in, with its cookie and CSRF token. */
async function seat(email: string, person: string) {
  const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, $1, now()) returning id", [email])).rows[0].id;
  await pool.query("update people set user_id = $1 where id = $2", [user, person]);
  const s = await createSession(pool, user, { mfaDone: true, person });
  const cookie = `sila_session=${s.token}`;
  const csrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json().csrf as string;
  return (method: "GET" | "POST", url: string, payload?: unknown) =>
    app.inject({ method, url, payload: payload as never, headers: { cookie, ...(method === "POST" ? { "x-sila-csrf": csrf } : {}) } });
}
const perms = (person: string, list: string[]) => pool.query("update people set data = data || jsonb_build_object('perms', $2::jsonb) where id = $1", [person, JSON.stringify(list)]);

describe("Sila's admin routes ask for their permission", () => {
  it("names the first admin owner at a start with none, once", async () => {
    expect(await ensureOwner(pool)).toBe("p-mariam");
    expect((await pool.query("select 1 from people where id = 'p-mariam' and (data->>'owner')::boolean")).rowCount).toBe(1);
    expect((await pool.query("select 1 from audit where data->'what'->>'en' = 'Mariam Al-Ali is Sila''s owner, as its first admin'")).rowCount).toBe(1);
    expect(await ensureOwner(pool)).toBeNull();
  });

  it("refuses the rules editor the routes the audit reached; allows the owner; a seat with one permission reaches that one", async () => {
    const omar = await seat("omar@perms.example", "p-omar"), mariam = await seat("mariam@perms.example", "p-mariam");
    const asks: [method: "GET" | "POST", url: string, body: unknown, perm: string][] = [
      ["POST", "/api/admin/companies/remove", { orgs: ["kap"], preview: true }, "remove"],
      ["POST", "/api/admin/partners/restore", { preview: true }, "partners"],
      ["POST", "/api/admin/people/delete", { person: "p-nobody", reason: "asked" }, "accounts"],
      ["GET", "/api/preview/desks", undefined, "preview"],
      ["GET", "/api/admin/mail", undefined, "mail"],
      ["GET", "/api/admin/mail/recent", undefined, "mail"],
      ["GET", "/api/ops", undefined, "ops"],
      ["GET", "/api/admin/chain", undefined, "ops"],
      ["GET", "/api/screening", undefined, "ops"],
      ["GET", "/api/reader/stats", undefined, "ops"],
      ["GET", "/api/admin/suggestions", undefined, "ops"],
      ["GET", "/api/ledger/check", undefined, "ops"],
    ];
    for (const [m, url, body] of asks) {
      const r = await omar(m, url, body);
      expect([url, r.statusCode, r.json().error ?? r.json().code]).toEqual([url, 403, "no_permission"]);
      const ok = await mariam(m, url, body);
      expect([url, ok.statusCode === 403]).toEqual([url, false]);
    }
    // the rules editor still reads the law watcher's page (its everyday work is the rules)
    expect((await omar("GET", "/api/regulation")).statusCode).toBe(200);
    // given "Sila's e-mail" alone, they read it, and still not operations
    await perms("p-omar", ["mail"]);
    expect((await omar("GET", "/api/admin/mail")).statusCode).toBe(200);
    expect((await omar("GET", "/api/ops")).statusCode).toBe(403);
    // and the desk preview opens only for a seat holding it
    const desk = (await pool.query<{ id: string }>("select p.id from people p join orgs o on o.id = p.org where o.kind = 'customs' and not p.\"left\" limit 1")).rows[0].id;
    expect((await omar("GET", `/api/state?preview=${desk}`)).statusCode).toBe(403);
    await perms("p-omar", ["preview"]);
    expect((await omar("GET", "/api/preview/desks")).statusCode).toBe(200);
    expect((await omar("GET", `/api/state?preview=${desk}`)).statusCode).toBe(200);
  });

  it("gives Sila's staff no company's request link, in the files or the e-mails", async () => {
    const staff = await seat("staff@perms.example", "p-mariam");
    const st = (await staff("GET", "/api/state")).json().state as { requests: { from: string; to: string; token?: string }[]; mails: { to: string; token?: string }[] };
    expect(st.requests.length).toBeGreaterThan(0);
    expect(st.requests.filter((r) => r.from !== "sila" && r.to !== "sila" && r.token)).toEqual([]);
    expect(st.mails.filter((m) => m.to !== "sila" && m.token)).toEqual([]);
    // (the links are still there for the companies they are between)
    expect((await pool.query("select 1 from requests")).rowCount).toBeGreaterThan(0);
  });
});
