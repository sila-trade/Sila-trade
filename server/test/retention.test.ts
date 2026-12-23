import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { endFiles, sweepRetention } from "../src/ops/retention";
import { destroyOldKeys, forgetKeys, openYearly, sealYearly } from "../src/auth/yearly";
import { execute, type Caller } from "../src/core/execute";
import { freshDb } from "./db";

// How long Sila keeps what (OD-73): the e-mails Sila wrote 12 months (PST-005), suggestions 5 years (PST-006); the LEI
// table nothing read is gone (PST-007).

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("what Sila keeps, and for how long", () => {
  it("an e-mail older than twelve months is gone; a newer one stays", async () => {
    const mail = (id: string, at: string) => pool.query("insert into mails (id, data, to_org, at) values ($1, $2, 'gulf', $3)", [id, { id, to: "gulf", subject: { en: "s", ar: "s" } }, at]);
    await mail("ML-old", new Date(Date.now() - 13 * 30 * 86_400_000).toISOString());
    await mail("ML-new", new Date(Date.now() - 11 * 30 * 86_400_000).toISOString());
    const out = await sweepRetention(pool);
    expect(out.mails).toBeGreaterThanOrEqual(1);
    const left = (await pool.query<{ id: string }>("select id from mails where id in ('ML-old', 'ML-new')")).rows.map((r) => r.id);
    expect(left).toEqual(["ML-new"]);
  });

  it("a suggestion older than five years is gone; a newer one stays", async () => {
    const add = (text: string, years: number) => pool.query("insert into suggestions (text, page, lang, org, at) values ($1, '/trade/', 'en', 'gulf', now() - make_interval(years => $2))", [text, years]);
    await add("an old suggestion", 6);
    await add("a recent suggestion", 4);
    await sweepRetention(pool);
    const left = (await pool.query<{ text: string }>("select text from suggestions where text like '% suggestion'")).rows.map((r) => r.text);
    expect(left).toEqual(["a recent suggestion"]);
  });

  // (sanctions screening and due diligence: five years after the relationship ends, a company removed five years ago;
  // round 2 FB-106)
  it("a removed company's screening rows go five years after its removal; a later removal's stay", async () => {
    const removed = (org: string, years: number) => pool.query("update orgs set data = jsonb_set(data, '{removed}', jsonb_build_object('at', (now() - make_interval(years => $2))::text, 'reason', 'closed')) where id = $1", [org, years]);
    await removed("ningbo", 6);
    await removed("najd", 4);
    for (const org of ["ningbo", "najd"]) await pool.query("insert into screened (subject, org, name, lists, matches) values ($1, $2, $3, 'un', 0) on conflict do nothing", [`org:${org}:r2`, org, org]);
    const out = await sweepRetention(pool);
    expect(out.screening).toBeGreaterThanOrEqual(1);
    expect((await pool.query<{ org: string }>("select org from screened where subject like '%:r2'")).rows.map((r) => r.org)).toEqual(["najd"]);
  });
  it("a company without an account on no file changed in five years: its screening rows go; one on a newer file stays", async () => {
    await pool.query("insert into orgs (id, data, kind, country, member, verified, created_at) values ('lk-old', '{\"id\":\"lk-old\"}', 'trading', 'CN', false, 'unverified', now() - interval '7 years'), ('lk-new', '{\"id\":\"lk-new\"}', 'trading', 'CN', false, 'unverified', now() - interval '7 years') on conflict do nothing");
    // (lk-new is on a file changed this year; lk-old on none)
    await pool.query("update shipments set data = jsonb_set(data, '{r2party}', '\"lk-new\"') where id = (select id from shipments order by id limit 1)");
    for (const org of ["lk-old", "lk-new"]) await pool.query("insert into screened (subject, org, name, lists, matches) values ($1, $2, $3, 'un', 0) on conflict do nothing", [`org:${org}:r2b`, org, org]);
    await sweepRetention(pool);
    expect((await pool.query<{ org: string }>("select org from screened where subject like '%:r2b'")).rows.map((r) => r.org)).toEqual(["lk-new"]);
  });

  it("the LEI records nothing read are gone with their table", async () => {
    expect((await pool.query("select to_regclass('registry_watch') as t")).rows[0].t).toBeNull();
  });
});

describe("personal data kept five years, then erased by destroying its year's key (SEC-A013, PST-006)", () => {
  const yousef: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-yousef" } };
  const words = { en: "Our margin on this order is eleven percent", ar: "هامشنا في هذا الطلب أحد عشر بالمئة" };

  it("a command's arguments are written sealed under the year's key, and the same command sent again is still answered", async () => {
    const first = await execute(pool, yousef, "sendMessage", ["sila", words], "retention-1");
    const row = (await pool.query<{ args: unknown }>("select args from commands where name = 'sendMessage' order by created_at desc limit 1")).rows[0];
    expect(typeof row.args).toBe("string");
    expect(String(row.args)).toMatch(/^y1\.\d{4}\./);
    expect(JSON.stringify(row.args)).not.toContain("eleven percent");
    expect(JSON.parse((await openYearly(pool, row.args as string))!)).toEqual(["sila", words]);
    const again = await execute(pool, yousef, "sendMessage", ["sila", words], "retention-1");
    expect(again).toMatchObject({ replay: true, result: first.result });
  });

  it("a signature's address and browser are sealed the same way", async () => {
    const ip = await sealYearly(pool, "203.0.113.7"), ua = await sealYearly(pool, "Mozilla/5.0 (Test)");
    expect(ip).not.toContain("203.0.113.7");
    expect(await openYearly(pool, ip)).toBe("203.0.113.7");
    expect(await openYearly(pool, ua)).toBe("Mozilla/5.0 (Test)");
  });

  it("past its five years the year's key is destroyed: what it sealed can't be read again", async () => {
    const year = new Date().getUTCFullYear(), sealed = await sealYearly(pool, "203.0.113.7");
    // five years on, kept
    expect(await destroyOldKeys(pool, new Date(Date.UTC(year + 5, 11, 31)))).toEqual([]);
    expect(await openYearly(pool, sealed)).toBe("203.0.113.7");
    // in the sixth year after it, destroyed, here and once the keys are read again
    expect(await destroyOldKeys(pool, new Date(Date.UTC(year + 6, 0, 1)))).toEqual([String(year)]);
    expect(await openYearly(pool, sealed)).toBeNull();
    forgetKeys();
    expect(await openYearly(pool, sealed)).toBeNull();
    expect((await pool.query("select sealed, destroyed_at from retention_keys where period = $1", [String(year)])).rows[0]).toMatchObject({ sealed: null, destroyed_at: expect.anything() });
  });

  it("what was written in the clear before the keys is emptied at the same age; a newer row keeps it", async () => {
    const add = (id: string, years: number) => pool.query("insert into commands (id, name, person, org, args, result, status, created_at) values ($1, 'sendMessage', 'p-yousef', 'gulf', $2, 'null', 'changed', now() - make_interval(years => $3))", [id, JSON.stringify(["sila", words]), years]);
    await add("old-clear", 6); await add("new-clear", 4);
    await destroyOldKeys(pool);
    const rows = Object.fromEntries((await pool.query<{ id: string; args: unknown }>("select id, args from commands where id in ('old-clear', 'new-clear')")).rows.map((r) => [r.id, r.args]));
    expect(rows["old-clear"]).toBeNull();
    expect(rows["new-clear"]).toEqual(["sila", words]);
  });
});

describe("trade records ten years after the file closes", () => {
  it("a file declared or cancelled more than ten years ago ends, with what it carries; a newer one, or one changed since, stays", async () => {
    const files = (await pool.query<{ id: string }>("select id from shipments order by id limit 3")).rows.map((r) => r.id);
    const [old, recent, touched] = files;
    const age = (id: string, closed: number, changed: number) => pool.query(
      "update shipments set data = jsonb_set(data, '{cancelled}', jsonb_build_object('at', (now() - make_interval(years => $2))::text, 'by', 'p-yousef', 'reason', jsonb_build_object('en', 'x', 'ar', 'x'))), updated_at = now() - make_interval(years => $3) where id = $1",
      [id, closed, changed]);
    await age(old, 11, 11); await age(recent, 9, 9); await age(touched, 11, 2);
    const docsOf = async (id: string) => Number((await pool.query("select count(*) from docs where shipment = $1", [id])).rows[0].count);
    const before = await docsOf(old);
    const events = Number((await pool.query("select count(*) from ledger_events")).rows[0].count);
    expect(await endFiles(pool)).toEqual([old]);
    expect((await pool.query("select id from shipments where id = any($1)", [files])).rows.map((r) => r.id).sort()).toEqual([recent, touched].sort());
    expect(await docsOf(old)).toBe(0);
    expect(await docsOf(recent)).toBeGreaterThanOrEqual(0);
    // the ending is recorded in the ledger, in each history it belongs to
    expect(before).toBeGreaterThan(0);
    expect(Number((await pool.query("select count(*) from ledger_events")).rows[0].count)).toBeGreaterThan(events);
    expect(await endFiles(pool)).toEqual([]);
  });
});

// A used signature made before the year keys, its address and browser in the clear: the guard refused emptying them, the
// sweep threw there, and nothing after it ran, so no file ever ended (audit SC-02, its proof test moved here).
describe("the retention sweep and used signatures made before the year keys", () => {
  it("erases a six-year-old used signature's address and browser, and still ends an eleven-year-old file", async () => {
    await pool.query(`insert into signatures (id, state, method, created_at, signed_at, used_at, org, title, fields, digest, nonce, ip, user_agent, command)
      values ('00000000-0000-4000-8000-0000000000a1', 'used', 'idp', now() - interval '6 years', now() - interval '6 years', now() - interval '6 years', 'gulf', 'An invoice', '{}', $1, 'n', '203.0.113.7', 'Mozilla/5.0 (old)', 'x:y')`, ["e".repeat(64)]);
    const old = (await pool.query<{ id: string }>("select id from shipments order by id limit 1")).rows[0].id;
    await pool.query("update shipments set data = jsonb_set(data, '{cancelled}', jsonb_build_object('at', (now() - interval '11 years')::text, 'by', 'p-yousef', 'reason', jsonb_build_object('en', 'x', 'ar', 'x'))), updated_at = now() - interval '11 years' where id = $1", [old]);
    const out = await sweepRetention(pool);
    expect(out.errors).toEqual([]);
    expect((await pool.query("select ip, user_agent from signatures where id = '00000000-0000-4000-8000-0000000000a1'")).rows[0]).toEqual({ ip: null, user_agent: null });
    expect((await pool.query("select 1 from shipments where id = $1", [old])).rowCount).toBe(0);
  });

  it("still refuses any other change to a used signature, or putting an address back", async () => {
    const refused = (sql: string) => pool.query(sql).then(() => "changed", (e: Error) => e.message);
    await pool.query(`insert into signatures (id, state, method, created_at, signed_at, used_at, org, title, fields, digest, nonce, ip, user_agent, command)
      values ('00000000-0000-4000-8000-0000000000a2', 'used', 'idp', now(), now(), now(), 'gulf', 'An invoice', '{}', $1, 'n', null, null, 'x:z')`, ["f".repeat(64)]);
    const id = "'00000000-0000-4000-8000-0000000000a2'";
    expect(await refused(`update signatures set ip = '198.51.100.1' where id = ${id}`)).toMatch(/does not change/);
    expect(await refused(`update signatures set command = 'other' where id = ${id}`)).toMatch(/does not change/);
    expect(await refused(`update signatures set evidence = '{}'::jsonb where id = ${id}`)).toMatch(/does not change/);
  });

  it("records each run, and a part that fails leaves the others done and shows red on the status page", async () => {
    const { retentionCheck } = await import("../src/ops/status");
    await pool.query("alter table suggestions rename to suggestions_away");
    try {
      const out = await sweepRetention(pool);
      expect(out.errors.map((e) => e.part)).toEqual(["suggestions"]);
    } finally { await pool.query("alter table suggestions_away rename to suggestions"); }
    const run = (await pool.query("select value from settings where key = 'retention_last'")).rows[0].value;
    expect(retentionCheck(run).ok).toBe(false);
    await sweepRetention(pool);
    const again = (await pool.query("select value from settings where key = 'retention_last'")).rows[0].value;
    expect(retentionCheck(again).ok).toBe(true);
    // (not run for two days while Sila has been up that long: red)
    expect(retentionCheck({ at: new Date(Date.now() - 3 * 86_400_000).toISOString(), errors: [] }).ok).toBe(false);
    expect(retentionCheck(undefined, Date.now(), 60).ok).toBe(true);
  });
});
