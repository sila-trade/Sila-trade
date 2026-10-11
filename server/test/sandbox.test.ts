import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { AuditEntry, Mandate } from "@core/types";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { execute } from "../src/core/execute";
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

  it("records the admin at the keys when they act through a party's link", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    b.link = "t-0412";
    const r = await b.cmd("submitDocument", ["SF-26-0412", "COO", null, null, null, { number: "CCPIT-NB-26-SBX", issuedIn: "CN", form: "general" }]);
    expect(r.statusCode, r.body).toBe(200);
    const cmd = (await pool.query<{ user_id: string | null; person: string; request: string | null }>("select user_id, person, request from commands where name = 'submitDocument' order by created_at desc limit 1")).rows[0];
    expect(cmd.request).toBe("REQ-0412");
    expect(cmd.user_id).toBe((await pool.query<{ id: string }>("select id from users where lower(email) = 'mariam@sila.kw'")).rows[0].id);
    const ev = (await pool.query<{ body: { by: { via: string; sandbox?: string } } }>("select body from ledger_events where cmd = 'submitDocument' order by seq desc limit 1")).rows[0];
    expect(ev.body.by).toMatchObject({ via: "link", sandbox: "p-mariam" });
  });

  it("lets one tester signed in at a company act through another party's link, recorded at the keys; only in a sandbox", async () => {
    const off1 = new Off();
    await off1.login("fatima@gulfhorizon.com.kw");
    off1.link = "t-0412";
    const looked = await off1.cmd("submitDocument", ["SF-26-0412", "PL", null, null, null, { number: "NB-PL-26-OFF", packages: 450, grossKg: 10900 }]);
    expect([looked.statusCode, looked.json().error]).toEqual([403, "preview_only"]);
    const b = new On();
    await b.login("fatima@gulfhorizon.com.kw");
    b.link = "t-0412";
    const r = await b.cmd("submitDocument", ["SF-26-0412", "PL", null, null, null, { number: "NB-PL-26-TST", packages: 450, grossKg: 10900 }]);
    expect(r.statusCode, r.body).toBe(200);
    const ev = (await pool.query<{ body: { by: { via: string; org: string; sandbox?: string } } }>("select body from ledger_events where cmd = 'submitDocument' order by seq desc limit 1")).rows[0];
    expect(ev.body.by).toMatchObject({ via: "link", org: "ningbo", sandbox: "p-fatima" });
    const audit = (await pool.query<{ data: AuditEntry }>("select data from audit where org = 'ningbo' order by at desc limit 1")).rows[0].data;
    expect(audit.who.en).toMatch(/ · opened by Fatima [^(]+\(Gulf Horizon[^)]*\) in the sandbox$/);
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
    const to = "fatima@gulfhorizon.com.kw";
    await pool.query("insert into outbox (kind, ref, payload, status) values ('account', $1, $2, 'sent')",
      [to, { to, template: "invite", data: {}, lang: "en", rendered: { to, subject: "You're invited", text: "Accept: http://localhost:8080/accept/?token=abc\n" } }]);
    const m = (await b.call("GET", "/api/sandbox/mail")).json();
    expect(m.mails[0]).toMatchObject({ to, subject: "You're invited", links: ["http://localhost:8080/accept/?token=abc"] });
  });

  it("keeps Sila's own people out of it: no colleague's seat, no colleague's mail, no mail to an address on no seat", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    expect((await b.call("POST", "/api/sandbox/open", { person: "p-omar" })).json().error).toBe("real_company");
    expect(((await b.call("GET", "/api/sandbox/parties")).json().orgs as { id: string; people: { id: string }[] }[]).flatMap((o) => o.people.map((p) => p.id))).not.toContain("p-omar");
    expect((await b.call("POST", "/api/auth/password/forgot", { email: "omar@sila.kw" })).statusCode).toBe(200);
    for (const to of ["omar@sila.kw", "someone.new@else.example"]) await pool.query("insert into outbox (kind, ref, payload, status) values ('account', $1, $2, 'sent')",
      [to, { to, template: "reset", data: {}, lang: "en", rendered: { to, subject: "Reset", text: "http://localhost:8080/reset-password/?token=x\n" } }]);
    const tos = ((await b.call("GET", "/api/sandbox/mail")).json().mails as { to: string }[]).map((m) => m.to);
    expect(tos).not.toContain("omar@sila.kw");
    expect(tos).not.toContain("someone.new@else.example");
  });

  it("resets the workflow simulation with one button: back to its parties, nothing else", async () => {
    const b = new On();
    await b.login("mariam@sila.kw");
    expect((await b.call("GET", "/api/sandbox/simulation")).json()).toEqual({ start: null });
    expect((await b.call("POST", "/api/sandbox/simulation/reset")).json().error).toBe("no_simulation_start");

    // the imaginary parties in, through the commands production uses, and the start saved
    const { added } = await startSimulation(pool, { ...config, SANDBOX: "on" });
    // the two companies and the seven officers, and the papers each company registered with (four each), made up for it
    expect(added.filter((x) => !/: /.test(x))).toHaveLength(9);
    expect(added.filter((x) => /: /.test(x) && !/: verified$/.test(x))).toHaveLength(8);
    // and Sila verified each of the two companies
    expect(added.filter((x) => /: verified$/.test(x))).toHaveLength(2);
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

    const gone = await b.call("POST", "/api/sandbox/simulation/reset");
    expect(gone.statusCode, gone.body).toBe(200);
    expect(await count("select count(*) as n from shipments")).toBe(files);
    expect(await count("select count(*) as n from people")).toBe(people);
    expect(await count("select count(*) as n from orgs where data->>'email' = 'info@alwaha.example'")).toBe(0);
    // the admin is still signed in, back in their own seat, and the reset is in the audit
    const me = (await b.me()).json();
    expect([me.seat, me.sandbox.acting]).toEqual(["p-mariam", null]);
    const last = (await pool.query<{ data: AuditEntry }>("select data from audit where org = 'sila' order by at desc limit 1")).rows[0].data;
    expect(last.what.en).toBe("Reset the workflow simulation to its start");
    // not where the deployment isn't a sandbox
    const off = new Off(); await off.login("mariam@sila.kw");
    expect((await off.call("POST", "/api/sandbox/simulation/reset")).statusCode).toBe(404);
  });

  it("keeps the real world apart from the workflow simulation, and through its reset", async () => {
    const admin = new On();
    await admin.login("mariam@sila.kw");
    const count = async (sql: string, p: unknown[] = []) => Number((await pool.query<{ n: string }>(sql, p)).rows[0].n);
    const signUp = async (b: InstanceType<typeof On>, reg: object, email: string, pw: string) => {
      const r = await b.call("POST", "/api/auth/register", { ...reg, password: pw });
      expect(r.statusCode, r.body).toBe(201);
      const verify = (await pool.query<{ url: string }>("select payload->'data'->>'url' as url from outbox where lower(payload->>'to') = $1 order by id desc limit 1", [email])).rows[0].url;
      expect((await b.call("POST", "/api/auth/verify", { token: decodeURIComponent(new URL(verify).searchParams.get("token")!) })).statusCode).toBe(200);
      expect((await b.login(email, pw)).ok).toBe(true);
    };

    // a brokerage registers itself on the site: a real company
    const email = "yousef@real-clearing.example", pw = "real-clearing-2026-x";
    const real = new On();
    await signUp(real, { kind: "broker", company: { name: "Real Clearing Co.", cr: "CR-771020", city: "Shuwaikh", email: "office@real-clearing.example", licence: "CB-2026-771" }, person: { name: "Yousef Al-Ali", role: "Licensed broker", email } }, email, pw);
    const org = (await pool.query<{ id: string; data: { sim?: boolean } }>("select id, data from orgs where data->>'email' = 'office@real-clearing.example'")).rows[0];
    expect(org.data.sim).toBeUndefined();
    const person = (await pool.query<{ id: string }>("select id from people where org = $1", [org.id])).rows[0].id;

    // not one of the simulation's parties: not listed, its seat not opened, its mail not read
    expect(((await admin.call("GET", "/api/sandbox/parties")).json().orgs as { id: string }[]).some((o) => o.id === org.id)).toBe(false);
    expect((await admin.call("POST", "/api/sandbox/open", { person })).json().error).toBe("real_company");
    expect(((await admin.call("GET", "/api/sandbox/mail")).json().mails as { to: string }[]).some((m) => m.to === email)).toBe(false);

    // the worlds don't see each other: the real brokerage sees customs, not the simulation's brokerages
    const seen = (await real.call("GET", "/api/state")).json().state as { orgs: Record<string, { kind: string }>; people: Record<string, { org: string }> };
    expect(seen.orgs.kgac).toBeDefined();
    expect(Object.values(seen.orgs).filter((o) => o.kind === "broker").map((o) => (o as { id?: string }).id)).toEqual([org.id]);
    expect(Object.values(seen.people).some((p) => p.org === "kgac")).toBe(false);
    // and a simulated importer can't appoint it
    expect((await admin.call("POST", "/api/sandbox/open", { person: "p-fatima" })).json().ok).toBe(true);
    const refused = await admin.cmd("appointBroker", [org.id, true]);
    expect([refused.statusCode, refused.json().refused]).toEqual([409, "other_world"]);

    // what a simulated importer brings in is the simulation's: the brokerage it invites registers into it
    const sim = (await admin.cmd("inviteBroker", ["Sim Clearing", "desk@sim-clearing.example"])).json().result as string;
    expect(await count("select count(*) as n from orgs where id = $1 and data->>'sim' = 'true'", [sim])).toBe(1);
    const href = (await pool.query<{ href: string }>("select data->>'href' as href from mails where to_org = $1 and data->>'kind' = 'invite_broker' order by at desc limit 1", [sim])).rows[0].href;
    await signUp(new On(), { kind: "broker", company: { name: "Sim Clearing", cr: "CR-771021", city: "Shuwaikh", email: "desk@sim-clearing.example", licence: "CB-2026-772" },
      person: { name: "Salem Al-Enezi", role: "Licensed broker", email: "salem@sim-clearing.example" }, invite: decodeURIComponent(href.replace("/register/?invite=", "")) }, "salem@sim-clearing.example", "sim-clearing-2026-x");
    expect(await count("select count(*) as n from orgs where id = $1 and data->>'sim' = 'true' and (data->>'member')::boolean", [sim])).toBe(1);
    await admin.call("POST", "/api/sandbox/back");
    expect(((await admin.call("GET", "/api/sandbox/parties")).json().orgs as { id: string }[]).some((o) => o.id === sim)).toBe(true);

    // the real brokerage works on its own: a colleague at once; a client once its papers are in and Sila has verified it
    expect((await real.cmd("addMember", [{ name: "Huda Al-Ali", email: "huda@real-clearing.example", title: "Clearance", admin: false }])).statusCode).toBe(200);
    expect((await real.cmd("inviteClient", ["Real Trading Co.", "info@real-trading.example"])).json().refused).toBe("papers_missing");
    const seat = { kind: "seat" as const, userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "broker" as const, actor: { org: org.id, person } };
    for (const t of ["CR", "CBL", "SIG", "KCCI"])
      await execute(pool, seat, "addPaper", [t, { name: `${t}.pdf`, size: 40_000, sha256: t.toLowerCase().padEnd(64, "0").replace(/[^0-9a-f]/g, "a") }, { number: `${t}-771020`, validUntil: new Date(Date.now() + 300 * 864e5).toISOString() }], `real-paper-${t}`);
    expect((await real.cmd("inviteClient", ["Real Trading Co.", "info@real-trading.example"])).json().refused).toBe("not_verified");
    const v = (await pool.query<{ id: string }>("select id from verifications where org = $1 and state = 'pending_review' and data->>'person' is null", [org.id])).rows[0].id;
    expect((await admin.cmd("decideVerification", [v, true, "Papers match their issuers"])).statusCode).toBe(200);
    const client = (await real.cmd("inviteClient", ["Real Trading Co.", "info@real-trading.example"])).json().result as string;
    expect(await count("select count(*) as n from orgs where id = $1 and data->>'sim' is null", [client])).toBe(1);

    // the real company's history is in a batch before the reset (a reset never touches a batched event)
    expect((await admin.call("POST", "/api/ledger/batch")).statusCode).toBe(200);

    // the reset puts the simulation back and leaves the real world as it is
    const reset = await admin.call("POST", "/api/sandbox/simulation/reset");
    expect(reset.statusCode, reset.body).toBe(200);
    expect(await count("select count(*) as n from orgs where id = any($1)", [[org.id, client]])).toBe(2);
    expect(await count("select count(*) as n from people where org = $1", [org.id])).toBe(2);
    expect(await count("select count(*) as n from mandates where broker = $1 and importer = $2", [org.id, client])).toBe(1);
    expect(await count("select count(*) as n from orgs where id = $1", [sim])).toBe(0);
    expect((await new On().login(email, pw)).ok).toBe(true);
    expect((await admin.call("GET", "/api/ledger/check")).json().problems).toEqual([]);

    // again: the admin's trail (each seat opened, each reset) outlives every reset
    expect((await admin.call("POST", "/api/sandbox/simulation/reset")).statusCode).toBe(200);
    const trail = (await pool.query<{ en: string }>("select data->'what'->>'en' as en from audit where ws = 'admin' and org = 'sila'")).rows.map((r) => r.en);
    expect(trail.filter((t) => /^Opened .*'s seat/.test(t ?? "")).length).toBeGreaterThan(0);
    expect(trail.filter((t) => t === "Reset the workflow simulation to its start").length).toBeGreaterThanOrEqual(2);
    expect((await admin.call("GET", "/api/ledger/check")).json().problems).toEqual([]);
  });
});
