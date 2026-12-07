import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../../../src/app";
import { createAccount } from "../../../src/auth/accounts";
import { createApiKey } from "../../../src/auth/apikeys";
import { deleteKcUser } from "../../../src/auth/kc-admin";
import { createAuthToken } from "../../../src/auth/tokens";
import { createSession } from "../../../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { loadConfig } from "../../../src/config";
import { freshDb } from "../../db";

// SC-06: taking an account back (a password reset from the e-mailed link, or the old address reverting a change of
// address) ends every session, here and at Keycloak, but leaves the account's API keys working: a key someone made
// while they held the password goes on reading and acting for the company for up to a year (auth/apikeys.ts DAYS).
// Uses the shared Keycloak with one user of its own (@example.com), deleted at the end.

const config = { ...loadConfig(), LOG_LEVEL: "silent" as const };
let pool: Pool, close: () => Promise<void>, app: FastifyInstance, kcId = "", user = "";
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp(config, pool);
  const made = await createAccount(pool, config, { email: `sc06-${Date.now()}@example.com`, name: "SC-06 Audit", password: "an-Old-passphrase-0001", emailVerified: true });
  kcId = made.kcId; user = made.id;
  await pool.query("update people set user_id = $1 where id = 'p-yousef'", [user]);
});
afterAll(async () => { if (kcId) await deleteKcUser(config, kcId).catch(() => undefined); await app.close(); await close(); });

describe("SC-06 an account taken back by a password reset", () => {
  it("ends its API keys along with its sessions", async () => {
    // someone holding the password made a key (and has a session)
    const { key } = await createApiKey(pool, { userId: user, person: "p-yousef", org: "gulf", name: "Theirs", access: "act", days: 365 });
    await createSession(pool, user, { mfaDone: true, person: "p-yousef" });
    const withKey = () => app.inject({ method: "GET", url: "/api/state", headers: { authorization: `Bearer ${key}` } });
    expect((await withKey()).statusCode).toBe(200);

    // the owner of the mailbox resets the password from the e-mailed link
    const token = await createAuthToken(pool, "reset", { userId: user });
    const reset = await app.inject({ method: "POST", url: "/api/auth/password/reset", payload: { token, password: "a-New-passphrase-after-0002" } });
    expect(reset.statusCode, reset.body).toBe(200);
    expect(Number((await pool.query("select count(*) from sessions where user_id = $1", [user])).rows[0].count)).toBe(0);

    // the key made before goes with the sessions
    expect((await withKey()).statusCode).toBe(401);
  });
});
