import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../../../src/app";
import { createSession, sessionCookie } from "../../../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { loadConfig } from "../../../src/config";
import { checkLedger } from "../../../src/ledger/check";
import { drainOutbox } from "../../../src/mail/outbox";
import { freshDb } from "../../db";

// Re-check of CR2-001 (first audit; fixed in cc88af18): an invitation's one-time link, cut from the sent e-mail, is a
// change the ledger check reads as Sila's own, never as tampering. Its proof in api.test.ts wipes every Keycloak user;
// this one signs the importer in by a session made in the database. Belongs in: server/test/api.test.ts (database lane).

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const config = loadConfig();
const quiet = { info: () => {}, warn: () => {}, error: () => {} };
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp({ ...config, LOG_LEVEL: "silent" }, pool);
});
afterAll(async () => { await app.close(); await close(); });

describe("CR2-001 an invitation's link cut once sent", () => {
  it("leaves the ledger check with nothing to report on that e-mail", async () => {
    const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('ps-cr2@example.com', 'x', now()) returning id")).rows[0].id;
    await pool.query("update people set user_id = $1 where id = 'p-fatima'", [user]);
    const cookie = `${sessionCookie()}=${(await createSession(pool, user, { mfaDone: true, person: "p-fatima" })).token}`;
    const csrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json().csrf;
    const r = await app.inject({ method: "POST", url: "/api/commands/inviteBroker", headers: { cookie, "x-sila-csrf": csrf }, payload: { args: ["Ledger Brokerage", "ops@ledger-brokerage.example.com"], key: "k-cr2-001" } });
    expect(r.statusCode, r.body).toBe(200);
    await drainOutbox(pool, { ...config, TEST_ROUTES: false, SANDBOX: "off" } as typeof config, quiet, 500);
    const mail = (await pool.query<{ id: string; data: { href: string } }>("select id, data from mails where data->>'email' = 'ops@ledger-brokerage.example.com'")).rows[0];
    expect(mail.data.href).toBe("/register/");
    expect((await checkLedger(pool)).problems.filter((x) => x.where === `mails:${mail.id}`)).toEqual([]);
  });
});
