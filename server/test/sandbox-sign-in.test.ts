import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { allKcUsers, deleteKcUser } from "../src/auth/kc-admin";
import { browsers } from "./browser";
import { freshDb } from "./db";

// The sandbox's own sign-in (routes/test-sign-in.ts): on a test platform whose Keycloak is asleep or off, an account's
// e-mail and the code only its settings hold open a session, which signs as it signed in. Without the setting, the route
// isn't there.

const PW = "fixture-password-2026";
const CODE = "sandbox-code-for-the-tests-0123456789";
let off: FastifyInstance, on: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const Off = browsers(() => off, { password: PW });
const On = browsers(() => on, { password: PW });

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  off = await buildApp(config, pool);
  on = await buildApp({ ...config, SANDBOX: "on", TEST_SIGN_IN_CODE: CODE }, pool);
});
afterAll(async () => { await off.close(); await on.close(); await close(); });

describe("the sandbox's own sign-in", () => {
  it("isn't there without its setting", async () => {
    const b = new Off();
    expect((await b.call("GET", "/api/auth/test-sign-in")).json()).toEqual({ on: false });
    expect((await b.call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.com.kw", code: CODE })).statusCode).toBe(404);
  });

  it("opens nothing on a wrong code or an address with no account", async () => {
    const b = new On();
    expect((await b.call("GET", "/api/auth/test-sign-in")).json()).toEqual({ on: true });
    const wrong = await b.call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.com.kw", code: `${CODE}x` });
    expect([wrong.statusCode, wrong.json().error]).toEqual([401, "wrong_code"]);
    const nobody = await b.call("POST", "/api/auth/test-sign-in", { email: "nobody@example.com", code: CODE });
    expect([nobody.statusCode, nobody.json().error]).toEqual([401, "no_account"]);
    expect((await b.me()).statusCode).toBe(401);
  });

  it("signs in by the account's e-mail and the code, and signs a statement as it signed in", async () => {
    const b = new On();
    const r = await b.call("POST", "/api/auth/test-sign-in", { email: "Fatima@GulfHorizon.com.kw", code: CODE });
    expect(r.statusCode).toBe(200);
    expect(r.json().home).toMatch(/^\/(trade|workspaces)\/$/);
    expect((await b.me()).statusCode).toBe(200);
    // (no Keycloak session behind it: the statement signs at once, recorded as the sandbox's)
    const begun = await b.begin("A test statement");
    expect(begun.confirmed).toBeTruthy();
    const done = await b.finish(begun.id, { method: "idp" });
    expect(done.statusCode).toBe(200);
    expect((await pool.query("select method from signatures where id = $1", [begun.id])).rows[0].method).toBe("sandbox");
  });
});
