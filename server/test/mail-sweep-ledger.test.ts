import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { sweepRetention } from "../src/ops/retention";
import { checkLedger } from "../src/ledger/check";
import { freshDb } from "./db";

// (audit SC-04, its proof test moved here) the e-mails Sila wrote are ledger-recorded rows (core/rows.ts, "mails"), each insert an event with the row's
// digest. sweepRetention deletes those older than twelve months with a plain `delete from mails`, with no ledger event
// (endFiles, beside it, writes one; so does the outbox's clean-up since CR2-001). From the first anniversary on, the
// ledger check (/api/ledger/check, the platform's tamper evidence) reports every swept e-mail as "in the ledger,
// missing from the data": the same words a row deleted behind Sila's back gets.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("SC-04 the e-mails swept after twelve months and the ledger check", () => {
  it("leaves the ledger check clean", async () => {
    expect((await checkLedger(pool)).problems).toEqual([]);
    // a year passes: the demo's e-mails are now thirteen months old
    const n = (await pool.query("update mails set at = now() - interval '13 months'")).rowCount;
    expect(n).toBeGreaterThan(0);
    expect((await sweepRetention(pool)).mails).toBe(n);
    const problems = (await checkLedger(pool)).problems;
    expect(problems.filter((p) => p.where.startsWith("mails:")).slice(0, 3)).toEqual([]);
  });
});
