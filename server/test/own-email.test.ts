import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession, csrfFor } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { freshDb } from "./db";

// A person's e-mail is theirs alone: they ask for a new one from their account, it changes only once the link sent to
// the new address is opened, and then it is what Sila writes to at every company they work for. Nobody else sets it.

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

const lastMail = async (to: string) => (await pool.query<{ payload: { template: string; data: { url?: string; to?: string } } }>(
  "select payload from outbox where kind = 'account' and ref = $1 order by id desc limit 1", [to])).rows[0]?.payload;
const person = async (id: string) => (await pool.query<{ data: { email: string } }>("select data from people where id = $1", [id])).rows[0].data;

describe("a person's own e-mail", () => {
  it("changes once the new address is confirmed, on the account and at their company, and the old address hears of it", async () => {
    const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('khalid@own.example', 'Khalid', now()) returning id")).rows[0].id;
    await pool.query("update people set user_id = $1 where id = 'p-khalid'", [user]);
    const s = await createSession(pool, user, { mfaDone: true, person: "p-khalid" });
    const post = (url: string, body: unknown) => app.inject({ method: "POST", url, payload: body as object, cookies: { sila_session: s.token }, headers: { "x-sila-csrf": csrfFor(config.APP_SECRET, s.id) } });

    expect((await post("/api/auth/email", { email: "khalid@own.example" })).json()).toMatchObject({ error: "same_email" });
    const asked = await post("/api/auth/email", { email: "Khalid.New@Own.Example" });
    expect(asked.statusCode, asked.body).toBe(200);
    // nothing changes until the link is opened
    expect((await pool.query("select email from users where id = $1", [user])).rows[0].email).toBe("khalid@own.example");
    const mail = await lastMail("khalid.new@own.example");
    expect(mail.template).toBe("emailChange");
    const token = new URL(mail.data.url!).searchParams.get("change")!;

    const done = await app.inject({ method: "POST", url: "/api/auth/email/confirm", payload: { token } });
    expect(done.statusCode, done.body).toBe(200);
    expect((await pool.query("select email from users where id = $1", [user])).rows[0].email).toBe("khalid.new@own.example");
    expect((await person("p-khalid")).email).toBe("khalid.new@own.example");
    expect(await lastMail("khalid@own.example")).toMatchObject({ template: "emailChanged", data: { to: "khalid.new@own.example" } });
    // the link works once
    expect((await app.inject({ method: "POST", url: "/api/auth/email/confirm", payload: { token } })).statusCode).toBe(410);
  });

  it("is never another account's address", async () => {
    const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('reem@own.example', 'Reem', now()) returning id")).rows[0].id;
    await pool.query("insert into users (email, name, email_verified_at) values ('taken@own.example', 'Taken', now())");
    const s = await createSession(pool, user, { mfaDone: true });
    const r = await app.inject({ method: "POST", url: "/api/auth/email", payload: { email: "taken@own.example" }, cookies: { sila_session: s.token }, headers: { "x-sila-csrf": csrfFor(config.APP_SECRET, s.id) } });
    expect(r.statusCode).toBe(409);
  });

  it("is set by no one else: the command is the system's, after the link", async () => {
    const r = await app.inject({ method: "POST", url: "/api/commands/setOwnEmail", payload: { args: ["someone@else.example"], key: "x" } });
    expect(r.statusCode).not.toBe(200);
  });
});
