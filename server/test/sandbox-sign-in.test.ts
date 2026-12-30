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
import { kcCredential } from "./kc-credential";

// The sandbox's own sign-in (routes/test-sign-in.ts): on a test platform whose Keycloak is asleep or off, everyone signs
// in with their own e-mail and password, checked against the password Keycloak keeps for them (here a schema shaped as
// Keycloak's, as the test platform's database holds one); the session signs as it signed in. Without the setting, the
// route isn't there.

const PW = "fixture-password-2026";
const SCHEMA = "kc_sandbox";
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
  // Keycloak's two tables as its schema holds them, with Fatima's password as Keycloak's argon2 provider writes it
  await pool.query(`drop schema if exists ${SCHEMA} cascade`);
  await pool.query(`create schema ${SCHEMA}`);
  await pool.query(`create table ${SCHEMA}.user_entity (id varchar(36) primary key, email varchar(255), enabled boolean not null default true)`);
  await pool.query(`create table ${SCHEMA}.credential (id varchar(36) primary key, type varchar(255), user_id varchar(36), created_date bigint, secret_data text, credential_data text, priority int)`);
  const u = (await pool.query<{ kc_id: string }>("select kc_id from users where email = 'fatima@gulfhorizon.example.com'")).rows[0];
  await pool.query(`insert into ${SCHEMA}.user_entity (id, email) values ($1, 'fatima@gulfhorizon.example.com')`, [u.kc_id]);
  const c = await kcCredential(PW);
  await pool.query(`insert into ${SCHEMA}.credential (id, type, user_id, created_date, secret_data, credential_data, priority) values ('c1', 'password', $1, 1, $2, $3, 10)`, [u.kc_id, c.secret_data, c.credential_data]);
  off = await buildApp(config, pool);
  on = await buildApp({ ...config, SANDBOX: "on", TEST_SIGN_IN: "on", TEST_SIGN_IN_SCHEMA: SCHEMA }, pool);
});
afterAll(async () => { await pool.query(`drop schema if exists ${SCHEMA} cascade`); await off.close(); await on.close(); await close(); });

describe("the sandbox's own sign-in", () => {
  it("isn't there without its setting", async () => {
    const b = new Off();
    expect((await b.call("GET", "/api/auth/test-sign-in")).json()).toEqual({ on: false });
    expect((await b.call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.example.com", password: PW })).statusCode).toBe(404);
  });

  it("opens nothing on a wrong password, or an address with no account", async () => {
    const b = new On();
    expect((await b.call("GET", "/api/auth/test-sign-in")).json()).toEqual({ on: true });
    const wrong = await b.call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.example.com", password: `${PW}x` });
    expect([wrong.statusCode, wrong.json().error]).toEqual([401, "wrong_password"]);
    const nobody = await b.call("POST", "/api/auth/test-sign-in", { email: "nobody@example.com", password: PW });
    expect([nobody.statusCode, nobody.json().error]).toEqual([401, "wrong_password"]);
    expect((await b.me()).statusCode).toBe(401);
  });

  it("signs in with the person's own e-mail and password, and signs a statement as it signed in", async () => {
    const b = new On();
    const r = await b.call("POST", "/api/auth/test-sign-in", { email: "Fatima@gulfhorizon.example.com", password: PW });
    expect(r.statusCode).toBe(200);
    expect(r.json().home).toMatch(/^\/(trade|workspaces)\/$/);
    expect((await b.me()).statusCode).toBe(200);
    // (no Keycloak session behind it: the statement signs at once, recorded as the sandbox's)
    const begun = await b.begin("A test statement", [], { name: "addDocument", args: ["SF-26-0412", "NOTE", { name: "document.pdf", size: 1, sha256: "0".repeat(64) }, { number: "N-SANDBOX" }] });
    expect(begun.confirmed).toBeTruthy();
    const done = await b.finish(begun.id, { method: "idp" });
    expect(done.statusCode).toBe(200);
    expect((await pool.query("select method from signatures where id = $1", [begun.id])).rows[0].method).toBe("sandbox");
  });

  it("signs in with an account's username in place of its e-mail (the demo account)", async () => {
    await pool.query("update users set username = 'fatima' where email = 'fatima@gulfhorizon.example.com'");
    const r = await new On().call("POST", "/api/auth/test-sign-in", { email: "Fatima", password: PW });
    expect(r.statusCode).toBe(200);
    const wrong = await new On().call("POST", "/api/auth/test-sign-in", { email: "fatima", password: `${PW}x` });
    expect([wrong.statusCode, wrong.json().error]).toEqual([401, "wrong_password"]);
    await pool.query("update users set username = null where email = 'fatima@gulfhorizon.example.com'");
  });

  it("counts wrong passwords against an account, not good sign-ins (a shared demo account isn't shut by its use)", async () => {
    const tries = async (password: string, n: number) => {
      const codes: number[] = [];
      for (let i = 0; i < n; i++) {
        // (the address's own limit, 30 in 15 minutes, held apart: this is about the account's)
        await pool.query("delete from rate_limits where key like 'testsignin:%' and key not like 'testsignin:account:%'");
        codes.push((await new On().call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.example.com", password })).statusCode);
      }
      return codes;
    };
    await pool.query("delete from rate_limits where key like 'testsignin:%'");
    expect(new Set(await tries(PW, 12))).toEqual(new Set([200]));
    expect(await tries(`${PW}x`, 11)).toEqual([...Array(10).fill(401), 429]);
    expect(await tries(PW, 1)).toEqual([429]);
    await pool.query("delete from rate_limits where key like 'testsignin:%'");
  });

  it("opens nothing for a person Keycloak has switched off", async () => {
    await pool.query(`update ${SCHEMA}.user_entity set enabled = false`);
    const r = await new On().call("POST", "/api/auth/test-sign-in", { email: "fatima@gulfhorizon.example.com", password: PW });
    expect([r.statusCode, r.json().error]).toEqual([401, "wrong_password"]);
    await pool.query(`update ${SCHEMA}.user_entity set enabled = true`);
  });
});
