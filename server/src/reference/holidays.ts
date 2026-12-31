import { OPERATOR } from "@core/gov";
import { canonDay, releaseHolidays, type Holiday } from "@core/home";
import type { Pool } from "pg";
import { execute, systemCaller } from "../core/execute";

// The holidays this release carries, published into Sila's calendar (the holidays table), which Sila's admin keeps from
// then on without a release (audit 228 KTF-03): a day new to the release added, a day it corrected updated, a day the
// admin set, moved or removed left as the admin left it; through the calendar's own action, so the change is audited
// and in the ledger. Run on start, whenever the calendar lacks a day of the release or holds an older form of one.

const SYSTEM = systemCaller();

/** The release's days the calendar doesn't hold as the release has them, where Sila's admin hasn't touched them. */
export async function holidaysDrift(pool: Pool) {
  const { rows } = await pool.query<{ id: string; data: Holiday }>("select id, data from holidays");
  const held = new Map(rows.map((r) => [r.id, r.data]));
  return releaseHolidays().filter((r) => { const h = held.get(r.day); return !h || (!h.edited && canonDay(h) !== canonDay(r)); }).map((r) => r.day);
}

export async function publishHolidays(pool: Pool) {
  // a database not set up yet takes its calendar with the base scenario (npm run db:seed)
  if (!(await pool.query("select 1 from orgs where id = $1", [OPERATOR])).rowCount) return { added: [] as string[], changed: [] as string[], waiting: true };
  if (!(await holidaysDrift(pool)).length) return { added: [] as string[], changed: [] as string[] };
  const out = await execute(pool, SYSTEM, "publishHolidays", [], `holidays:${new Date().toISOString()}`);
  return out.result as { added: string[]; changed: string[] };
}
