import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { AuditEntry, Mandate } from "@core/types";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { allKcUsers, deleteKcUser } from "../src/auth/kc-admin";
import { startSimulation } from "../src/ops/simulation";
import { browsers } from "./browser";
import { freshDb } from "./db";

// A sandbox (docs/adr/0017): Sila's admin opens any party's seat and works in it, signed with their own sign-in and
// recorded as theirs; reads the mail Sila sent. Nowhere else: off unless SANDBOX=on, and only for Sila's admins.

const PW = "fixture-password-2026";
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
  on = await buildApp({ ...config, SANDBOX: "on" }, pool);
});
afterAll(async () => { await off.close(); await on.close(); await close(); });

describe("a sandbox", () => {
  it("isn't there unless the deployment is one", async () => {
    const b = new Off();
    expect((await b.login("mariam@sila.kw")).ok).toBe(true);
    expect((await b.call("GET", "/api/sandbox/parties")).statusCode).toBe(404);
    expect((await b.me()).json().sandbox).toBeUndefined();
  });

  it("is Sila's admins' only", async () => {
    const b = new On();
    expect((await b.login("fatima@gulfhorizon.com.kw")).ok).toBe(true);
    expect((await b.me()).json().sandbox).toBeUndefined();
    expect((await b.call("GET", "/api/sandbox/parties")).json().error).toBe("sila_admins_only");
    expect((await b.call("POST", "/api/sandbox/open", { person: "p-mariam" })).json().error).toBe("sila_admins_only");
  });

  it("lets Sila's admin open a trader's seat, work in it, sign as themselves, and come back", async () => {
    const b = new On();
    expect((await b.login("mariam@sila.kw")).ok).toBe(true);
    expect((await b.me()).json().sandbox).toEqual({ acting: null });
    const parties = (await b.call("GET", "/api/sandbox/parties")).json().orgs as { id: string; people: { id: string; account: boolean }[] }[];
    expect(parties.find((o) => o.id === "gulf")?.people.find((p) => p.id === "p-fatima")?.account).toBe(true);

    const opened = await b.call("POST", "/api/sandbox/open", { person: "p-fatima" });
    expect(opened.json()).toEqual({ ok: true, ws: "trade" });
    const me = (await b.me()).json();
    expect([me.seat, me.sandbox.acting.person, me.sandbox.acting.ws]).toEqual(["p-fatima", "p-fatima", "trade"]);
    // what Fatima sees, and nothing of Sila's
    const st = (await b.call("GET", "/api/state")).json().state;
    expect(st.verifications).toEqual([]);
    const mandate = (st.mandates as Mandate[]).find((m) => m.importer === "gulf" && m.state === "active")!;

    // an act in her seat: done through the rules as Gulf Horizon's, recorded as the admin's
    const r = await b.cmd("setMandateSharing", [mandate.id, !mandate.shareWithCustoms]);
    expect(r.statusCode, r.body).toBe(200);
    const audit = (await pool.query<{ data: AuditEntry }>("select data from audit where org = 'gulf' order by at desc limit 1")).rows[0].data;
    expect(audit.who.en).toMatch(/^Fatima Al-Mutawa \(Gulf Horizon[^)]*\) · opened by Mariam Al-Ali \(Sila\) in the sandbox$/);
    const cmd = (await pool.query<{ user_id: string; person: string }>("select user_id, person from commands where name = 'setMandateSharing' order by created_at desc limit 1")).rows[0];
    expect(cmd.person).toBe("p-fatima");
    expect(cmd.user_id).toBe((await pool.query<{ id: string }>("select id from users where lower(email) = 'mariam@sila.kw'")).rows[0].id);
    const opens = (await pool.query<{ data: AuditEntry }>("select data from audit where org = 'sila' order by at desc limit 1")).rows[0].data;
    expect(opens.what.en).toMatch(/^Opened Fatima Al-Mutawa's seat at Gulf Horizon[^ ]* ?\w* in the sandbox$/);

    // a signature in her seat is the admin's own sign-in at Keycloak, and says so
    const begun = await b.begin("Appoint a broker");
    expect((await b.signIdp(begun.id)).ok).toBe(true);
    expect((await b.finish(begun.id, { method: "idp" })).statusCode).toBe(200);
    const sig = (await pool.query<{ user_id: string; person: string }>("select user_id, person from signatures where id = $1", [begun.id])).rows[0];
    expect(sig).toEqual({ user_id: cmd.user_id, person: "p-fatima" });

    // the ledger keeps who was at the keys
    const ev = (await pool.query<{ body: { by: { person: string; sandbox?: string } } }>("select body from ledger_events where cmd = 'setMandateSharing' order by seq desc limit 1")).rows[0];
    expect(ev.body.by).toMatchObject({ person: "p-fatima", sandbox: "p-mariam" });

    // and back
    expect((await b.call("POST", "/api/sandbox/back")).json()).toEqual({ ok: true, ws: "admin" });
    const back = (await b.me()).json();
    expect([back.seat, back.sandbox.acting]).toEqual(["p-mariam", null]);
    expect((await b.call("GET", "/api/state")).json().state.verifications.length).toBeGreaterThan(0);
  });

  it("stops at the seat once the deployment isn't a sandbox any more", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    await b.call("POST", "/api/sandbox/open", { person: "p-fatima" });
    const same = new Off(); same.cookie = b.cookie; same.csrf = b.csrf;
    expect((await same.call("GET", "/api/state")).json().error).toBe("seat_gone");
  });

  it("shows the mail Sila sent, with its links", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    await pool.query("insert into outbox (kind, ref, payload, status) values ('account', 'x@y.example', $1, 'sent')",
      [{ to: "x@y.example", template: "invite", data: {}, lang: "en", rendered: { to: "x@y.example", subject: "You're invited", text: "Accept: http://localhost:8080/accept/?token=abc\n" } }]);
    const m = (await b.call("GET", "/api/sandbox/mail")).json();
    expect(m.mails[0]).toMatchObject({ to: "x@y.example", subject: "You're invited", links: ["http://localhost:8080/accept/?token=abc"] });
  });

  it("deletes the workflow simulation with one button: back to its parties, nothing else", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    expect((await b.call("GET", "/api/sandbox/simulation")).json()).toEqual({ start: null });
    expect((await b.call("POST", "/api/sandbox/simulation/delete")).json().error).toBe("no_simulation_start");

    // the imaginary parties in, through the commands production uses, and the start saved
    const { added } = await startSimulation(pool, { ...config, SANDBOX: "on" });
    expect(added).toHaveLength(9);
    expect((await startSimulation(pool, { ...config, SANDBOX: "on" })).added).toEqual([]);
    const count = async (sql: string) => Number((await pool.query<{ n: string }>(sql)).rows[0].n);
    const files = await count("select count(*) as n from shipments"), people = await count("select count(*) as n from people");
    const broker = (await pool.query<{ id: string }>("select id from people where data->>'email' = 'hamad@rassalmiya.example'")).rows[0].id;
    expect((await count("select count(*) as n from outbox where payload->>'to' like '%customs.example'"))).toBe(0);

    // the admin works as the imaginary broker: it opens without a sign-in of its own
    expect((await b.call("POST", "/api/sandbox/open", { person: broker })).json()).toEqual({ ok: true, ws: "broker" });
    expect((await b.cmd("inviteClient", ["Al-Waha Trading Co.", "info@alwaha.example"])).statusCode).toBe(200);
    expect(await count("select count(*) as n from orgs where data->>'email' = 'info@alwaha.example'")).toBe(1);
    await pool.query("delete from shipments where id = (select id from shipments order by id limit 1)");

    const gone = await b.call("POST", "/api/sandbox/simulation/delete");
    expect(gone.statusCode, gone.body).toBe(200);
    expect(await count("select count(*) as n from shipments")).toBe(files);
    expect(await count("select count(*) as n from people")).toBe(people);
    expect(await count("select count(*) as n from orgs where data->>'email' = 'info@alwaha.example'")).toBe(0);
    // the admin is still signed in, back in their own seat, and the deletion is in the audit
    const me = (await b.me()).json();
    expect([me.seat, me.sandbox.acting]).toEqual(["p-mariam", null]);
    const last = (await pool.query<{ data: AuditEntry }>("select data from audit where org = 'sila' order by at desc limit 1")).rows[0].data;
    expect(last.what.en).toBe("Deleted the workflow simulation: everything done since its start");
    // not where the deployment isn't a sandbox
    const off = new Off(); await off.login("mariam@sila.kw");
    expect((await off.call("POST", "/api/sandbox/simulation/delete")).statusCode).toBe(404);
  });
});
