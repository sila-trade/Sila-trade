import type { Pool } from "pg";
import { OPERATOR } from "@core/gov";
import { tx } from "../db/q";
import { checkLedger } from "../ledger/check";
import { appendEvents } from "../ledger/events";
import type { Change } from "../core/persist";

// The ledger checked by the clock (research/23 step 2.6: "a chain check runs nightly"; final audit round 2, FB-112): once
// a day the whole check runs, its result is kept in the settings, and the monitoring page shows it, red while it names
// a problem, so Sila's admin is told by the alerts (ops/alerts.ts) as for any check that goes red.

export const LEDGER_LAST = "ledger_check";
export type LedgerRun = { at: string; events: number; rows: number; problems: number; first: { kind: string; where: string; why: string }[]; error?: string };

/** The day's check, at most once in twenty hours, across every instance (the settings row is the claim). */
export async function checkLedgerDaily(pool: Pool, now = new Date()): Promise<LedgerRun | null> {
  const claimed = await pool.query(
    `insert into settings (key, value, updated_at) values ($1, $2, now())
       on conflict (key) do update set value = settings.value || jsonb_build_object('claimed', $3::text), updated_at = now()
       where coalesce((settings.value->>'claimed')::timestamptz, (settings.value->>'at')::timestamptz) < $4::timestamptz - interval '20 hours'
     returning key`, [LEDGER_LAST, { at: "1970-01-01T00:00:00Z", claimed: now.toISOString(), events: 0, rows: 0, problems: 0, first: [] }, now.toISOString(), now.toISOString()]);
  if (!claimed.rowCount) return null;
  let run: LedgerRun;
  try {
    const r = await checkLedger(pool);
    run = { at: now.toISOString(), events: r.events, rows: r.rows, problems: r.problems.length, first: r.problems.slice(0, 20) };
  } catch (e) {
    run = { at: now.toISOString(), events: 0, rows: 0, problems: 0, first: [], error: (e as Error).message.slice(0, 300) };
  }
  await pool.query("update settings set value = $2, updated_at = now() where key = $1", [LEDGER_LAST, run]);
  return run;
}

/**
 * Once, on a deployment from before this check: the history lines and Sila's staff seats written beside the rules
 * without their event (the only rows written so: ledger/audit-row.ts, auth/staff.ts now write theirs) are recorded as
 * found, so the check after names only what is added outside the rules from now on. Returns how many.
 */
export async function adoptUnrecorded(pool: Pool): Promise<number> {
  const KEY = "ledger_adopted";
  if ((await pool.query("select 1 from settings where key = $1", [KEY])).rowCount) return 0;
  return tx(pool, async (q) => {
    await q.query("select pg_advisory_xact_lock(7317005)");
    if ((await q.query("select 1 from settings where key = $1", [KEY])).rowCount) return 0;
    const recorded = new Set((await q.query<{ k: string }>(
      "select distinct (r->>'t') || ':' || (r->>'id') as k from ledger_events e, jsonb_array_elements(e.body->'rows') r where r->>'t' in ('audit', 'people')")).rows.map((r) => r.k));
    const found = [
      ...(await q.query<{ id: string; data: unknown }>("select id, data from audit")).rows.map((r) => ({ table: "audit", ...r })),
      ...(await q.query<{ id: string; data: unknown }>(`select id, data from people where org = $1`, [OPERATOR])).rows.map((r) => ({ table: "people", ...r })),
    ].filter((r) => !recorded.has(`${r.table}:${r.id}`));
    const changes: Change[] = found.map((r) => ({ table: r.table, id: r.id, op: "insert", row: r.data }));
    if (changes.length) await appendEvents(q, { at: new Date().toISOString(), cmd: "adopt", by: { org: OPERATOR, person: "", via: "system" }, changes });
    await q.query("insert into settings (key, value, updated_at) values ($1, $2, now())", [KEY, { at: new Date().toISOString(), rows: changes.length }]);
    return changes.length;
  });
}
