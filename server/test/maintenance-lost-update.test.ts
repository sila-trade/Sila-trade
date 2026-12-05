import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { restorePartners } from "../src/ops/restore-partners";
import { freshDb } from "./db";

// A maintenance job writing a company or a file while a command changes it (audit DAT-15): the job read the row, changed
// it in memory and wrote it back with no version check, so a command committed between its read and its write was lost
// (its ledger event kept, the row without it). The jobs now lock the rows they read: a command holding one makes the job
// wait, and the job then works on what the command wrote.

const AT = "2026-10-01T09:00:00.000Z";
let pool: Pool, close: () => Promise<void>;

beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo", { at: AT }); });
afterAll(async () => { await close(); });

describe("restoring partners while a command changes the company", () => {
  it("the company's change, committed while the job runs, is kept, with the partners added", async () => {
    await pool.query("update orgs set data = data - 'partners' where id = 'gulf'");
    // a command's change to the importer, made and not yet committed
    const cmd = await pool.connect();
    try {
      await cmd.query("begin");
      await cmd.query(`update orgs set data = jsonb_set(data, '{website}', '"https://gulf-horizon.example"'), version = version + 1 where id = 'gulf'`);
      const job = restorePartners(pool, { by: { org: "sila", person: "p-mariam" } });
      await new Promise((r) => setTimeout(r, 400));
      await cmd.query("commit");
      const done = await job;
      expect(done.orgs.map((o) => o.id)).toContain("gulf");
    } finally { cmd.release(); }
    const row = (await pool.query<{ data: { website?: string; partners?: string[] } }>("select data from orgs where id = 'gulf'")).rows[0].data;
    expect(row.website).toBe("https://gulf-horizon.example");
    expect(row.partners).toEqual(expect.arrayContaining(["ningbo", "mirqab"]));
  });
});
