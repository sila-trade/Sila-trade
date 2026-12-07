import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { forgetKeys, openYearly, sealYearly } from "../../../src/auth/yearly";
import { tx } from "../../../src/db/q";
import { freshDb } from "../../db";

// SC-09: a year's key is made inside the command's transaction (core/execute.ts seals the arguments just before the
// command's row is written) and kept in the process's cache at once (auth/yearly.ts keyOf), before the transaction
// commits. When that transaction rolls back (a unique key taken by the same command sent twice at once, a conflict,
// the database lost at COMMIT), the key is gone from retention_keys but stays in the cache: every command the process
// writes afterwards in that year is sealed under a key no database holds. After a restart (or on another instance) the
// year's key is made again, different, and what was sealed reads as erased: a retried command's arguments no longer
// match (key_reused), and the person's export shows nothing.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); forgetKeys(); });
afterAll(async () => { forgetKeys(); await close(); });

describe("SC-09 the year's key made in a transaction that rolls back", () => {
  it("is never used for anything kept", async () => {
    const at = new Date(Date.UTC(2099, 0, 1, 0, 0, 5));
    // the first command of the year, rolled back after its arguments were sealed
    await tx(pool, async (q) => { await sealYearly(q, "the first command of the year", at); throw new Error("rolled back"); }).catch(() => undefined);
    expect((await pool.query("select 1 from retention_keys where period = '2099'")).rowCount).toBe(0);
    // the next command in the same process commits
    const kept = await sealYearly(pool, "203.0.113.7", at);
    // a restart: the keys are read again from the database
    forgetKeys();
    expect(await openYearly(pool, kept)).toBe("203.0.113.7");
  });
});
