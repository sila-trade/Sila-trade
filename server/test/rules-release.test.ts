import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { RULES } from "@core/catalog";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { publishRules, rulesDrift } from "../src/reference/rules";
import { freshDb } from "./db";

// Kuwait's document rules as each release carries them, published into a database that already runs: what changed
// reaches new files without a reset, and what Sila's staff decided (a rule off, a rule of their own) stays.

let pool: Pool, close: () => Promise<void>;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
});
afterAll(async () => { await close(); });

describe("the document rules, release by release", () => {
  it("waits for a database that isn't set up yet", async () => {
    expect(await publishRules(pool)).toMatchObject({ waiting: true, added: [] });
    expect((await pool.query("select count(*)::int as n from rules")).rows[0].n).toBe(0);
  });

  it("starts production with the release's rules and no head's signature at any post", async () => {
    await loadScenario(pool, "base");
    const posts = (await pool.query<{ id: string; data: { approved?: unknown } }>("select id, data from posts order by id")).rows;
    expect(posts.map((p) => p.id)).toEqual(["airport", "nuwaiseeb", "shuaiba", "shuwaikh"]);
    expect(posts.filter((p) => p.data.approved)).toEqual([]);
    expect(await rulesDrift(pool)).toMatchObject({ rules: RULES.length, off: [], own: 0 });
    // the release is already there: nothing to publish
    expect(await publishRules(pool)).toMatchObject({ added: [], changed: [], retired: [] });
  });

  it("brings an older database up to this release, keeping what Sila's staff decided", async () => {
    const rule = (id: string) => pool.query<{ data: { note: { en: string }; when: object; active: boolean }; active: boolean }>("select data, active from rules where id = $1", [id]).then((r) => r.rows[0]);
    // Shuwaikh's head signed the rules there, under the older release
    await pool.query(`update posts set data = jsonb_set(data, '{approved}', $1) where id = 'shuwaikh'`, [{ at: "2026-10-01T08:00:00.000Z", by: "p-head", rules: RULES.filter((r) => r.id !== "G-GTEC").map((r) => r.id) }]);
    // as an older release left it: a rule it didn't have yet, one worded and scoped differently, one since retired
    await pool.query("delete from rules where id = 'G-GTEC'");
    await pool.query(`update rules set data = jsonb_set(jsonb_set(data, '{note,en}', '"Older wording"'), '{when}', '{"goods": ["meat"]}'), version = version + 1 where id = 'G-HALAL'`);
    await pool.query(`insert into rules (id, data, active) values ('G-OLD', $1, true)`, [{ ...RULES.find((r) => r.id === "G-SDS"), id: "G-OLD" }]);
    // and what Sila's staff did: a rule of their own, and a published rule turned off
    await pool.query(`insert into rules (id, data, active) values ('R-ab12c', $1, true)`, [{ ...RULES.find((r) => r.id === "G-SDS"), id: "R-ab12c" }]);
    await pool.query(`update rules set data = jsonb_set(data, '{active}', 'false'), active = false where id = 'G-CHEM'`);
    await pool.query(`update rules set data = jsonb_set(jsonb_set(data, '{note,en}', '"Older wording"'), '{active}', 'false'), active = false where id = 'G-TYPE'`);
    expect(await rulesDrift(pool)).toMatchObject({ off: ["G-HALAL", "G-TYPE", "G-GTEC"].sort((x, y) => RULES.findIndex((r) => r.id === x) - RULES.findIndex((r) => r.id === y)), retire: ["G-OLD"], own: 1 });

    const r = await publishRules(pool);
    expect(r).toMatchObject({ added: ["G-GTEC"], changed: ["G-HALAL", "G-TYPE"], retired: ["G-OLD"] });
    expect(await rulesDrift(pool)).toMatchObject({ off: [], retire: [], own: 1 });
    const halal = RULES.find((x) => x.id === "G-HALAL")!;
    expect(await rule("G-HALAL")).toMatchObject({ active: true, data: { note: halal.note, when: halal.when } });
    expect(await rule("G-GTEC")).toMatchObject({ active: true });
    expect(await rule("G-OLD")).toMatchObject({ active: false });
    // turned off by Sila's staff, it stays off, in the release's wording
    expect(await rule("G-CHEM")).toMatchObject({ active: false });
    expect(await rule("G-TYPE")).toMatchObject({ active: false, data: { note: RULES.find((x) => x.id === "G-TYPE")!.note } });
    expect(await rule("R-ab12c")).toMatchObject({ active: true });

    // the new rule waits at Shuwaikh for the head's signature, and the post hears so
    const notices = (await pool.query<{ data: { post?: string; ws: string; title: { en: string }; body: { en: string }; href: string } }>("select data from notices")).rows.map((r) => r.data);
    expect(notices).toEqual([expect.objectContaining({ ws: "customs", post: "shuwaikh", href: "/customs/post/", title: expect.objectContaining({ en: "1 new document rule to sign" }),
      body: expect.objectContaining({ en: "Sila published Gulf type-examination certificate (G-mark). It applies to new files at Shuwaikh Port once the post's rules are signed again." }) })]);
    // audited as Sila, and in the ledger
    const audit = (await pool.query<{ data: { who: { en: string }; what: { en: string } } }>("select data from audit order by at desc limit 1")).rows[0].data;
    expect(audit.who.en).toBe("Sila");
    expect(audit.what.en).toBe("Sila's document rules published: added G-GTEC; updated G-HALAL, G-TYPE; retired G-OLD (applies to new files)");
    expect((await pool.query("select count(*)::int as n from ledger_events where cmd = 'publishRules'")).rows[0].n).toBeGreaterThan(0);

    // published, there's nothing more to publish
    const events = (await pool.query("select count(*)::int as n from ledger_events")).rows[0].n;
    expect(await publishRules(pool)).toMatchObject({ added: [], changed: [], retired: [] });
    expect((await pool.query("select count(*)::int as n from ledger_events")).rows[0].n).toBe(events);
  });
});
