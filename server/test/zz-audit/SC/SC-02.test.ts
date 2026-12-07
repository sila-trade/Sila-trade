import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { sweepRetention } from "../../../src/ops/retention";
import { freshDb } from "../../db";

// SC-02: the retention sweep stops at the first signature written in the clear more than five years ago, because the
// signatures' guard refuses any change to a used signature ("a used signature does not change"). Every signature made
// before the year keys (everything on Test and Production before 7 December 2026) is "used" and in the clear: from late
// 2031 the sweep throws there every hour, the IP addresses and browsers are never erased, and endFiles never runs, so no
// file ever ends. main.ts swallows the error (`void f(pool).catch(() => {})`).

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("SC-02 the retention sweep and used signatures written before the year keys", () => {
  it("erases a six-year-old used signature's address and browser, and still ends an eleven-year-old file", async () => {
    // a used signature from before the keys: its address and browser in the clear, six years old
    await pool.query(`insert into signatures (id, state, method, created_at, signed_at, used_at, org, title, fields, digest, nonce, ip, user_agent, command)
      values ('00000000-0000-4000-8000-0000000000a1', 'used', 'idp', now() - interval '6 years', now() - interval '6 years', now() - interval '6 years', 'gulf', 'An invoice', '{}', $1, 'n', '203.0.113.7', 'Mozilla/5.0 (old)', 'x:y')`, ["e".repeat(64)]);
    // a file cancelled eleven years ago and not changed since: past its ten years
    const old = (await pool.query<{ id: string }>("select id from shipments order by id limit 1")).rows[0].id;
    await pool.query("update shipments set data = jsonb_set(data, '{cancelled}', jsonb_build_object('at', (now() - interval '11 years')::text, 'by', 'p-yousef', 'reason', jsonb_build_object('en', 'x', 'ar', 'x'))), updated_at = now() - interval '11 years' where id = $1", [old]);

    let error: string | undefined;
    try { await sweepRetention(pool); } catch (e) { error = (e as Error).message; }
    // the sweep runs to its end
    expect(error).toBeUndefined();
    const sig = (await pool.query("select ip, user_agent from signatures where id = '00000000-0000-4000-8000-0000000000a1'")).rows[0];
    expect(sig).toEqual({ ip: null, user_agent: null });
    expect((await pool.query("select 1 from shipments where id = $1", [old])).rowCount).toBe(0);
  });
});
