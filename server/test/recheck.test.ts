import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { checkLedger } from "../src/ledger/check";
import { recheckOpenFiles } from "../src/ops/papers";
import { drainPages } from "../src/ops/pages";
import { freshDb } from "./db";

// After a release changes how a rule reads, files nobody has touched since show the rules as they read now.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("checks on live files after a release", () => {
  it("a check worded by an older release reads as the rules do now; nothing else changes, and the ledger checks out", async () => {
    // (queued once per release of Sila, and run a page at a time: ops/pages.ts)
    const changed = async () => Number((await pool.query<{ n: string }>("select coalesce(sum((result #>> '{}')::int), 0) as n from commands where name = 'recheckFiles' and status = 'changed'")).rows[0].n);
    await recheckOpenFiles(pool, "release-1");
    await drainPages(pool);
    const before = await changed();
    const row = (await pool.query<{ id: string; data: { checks: { key: string; detail: { en: string } }[] } }>(
      "select id, data from shipments where not cancelled and decl_state <> 'released' and jsonb_array_length(data->'checks') > 0 order by id limit 1")).rows[0];
    const now = row.data.checks[0].detail.en;
    await pool.query("update shipments set data = jsonb_set(data, '{checks,0,detail,en}', '\"worded by an older release\"') where id = $1", [row.id]);
    await recheckOpenFiles(pool, "release-2");
    expect(await drainPages(pool)).toBeGreaterThan(0);
    expect(await changed()).toBe(before + 1);
    const after = (await pool.query<{ data: { checks: { detail: { en: string } }[] } }>("select data from shipments where id = $1", [row.id])).rows[0].data;
    expect(after.checks[0].detail.en).toBe(now);
    // the same release again: nothing queued, nothing run
    await recheckOpenFiles(pool, "release-2");
    expect(await drainPages(pool)).toBe(0);
    expect((await checkLedger(pool)).problems).toEqual([]);
  });
});
