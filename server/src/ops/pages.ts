import type { Pool } from "pg";
import { type CommandName, IDLE_MONTHS } from "@core/actions";
import type { Q } from "../db/q";
import { execute, systemCaller } from "../core/execute";
import { LEASE, whileLeased } from "./lease";
import { DECLARED, UNRELEASED } from "../core/rows";

// Work over every file, a page at a time (audit t8-02: a ban recorded inside the reviewer's request loaded every open file
// at once, 142 seconds and 2.4 GB; the start's recheck held the server off for a minute and a gigabyte). An act over the
// rules or the bans records itself at once, and queues its reach here: a job in the outbox (kind "pages") the worker
// takes a page at a time, each page its own command over its files' ids, in order of id, so a restart picks it up at
// the page it reached and a page run twice is the same page (its key carries the job's key and the last id before it).
// The daily reminders go the same way (ops/round.ts).

/** Files to a page. */
export const PAGE = 200;

/** Which files a job reaches, by name (never SQL carried in a job's payload). */
const WHERE = {
  // every file whose goods aren't released: a ban after the approval holds the filing and the release (audit HRD-03)
  unreleased: UNRELEASED,
  // the files still being prepared: the rules and the tariff reach them
  undeclared: `not cancelled and decl_state not in ${DECLARED}`,
  // the files still being prepared that nothing has changed for IDLE_MONTHS: Sila closes them (audit 228 KBS-10)
  // the files waiting for a broker named for them by the party the clearance was left to (actions.ts lapseNamedBrokers)
  named: `not cancelled and awaiting_broker is not null and data->'clearance'->'named' is not null`,
  idle: `not cancelled and decl_state not in ${DECLARED} and updated_at < now() - make_interval(months => ${IDLE_MONTHS})`,
} as const;
export type Reach = keyof typeof WHERE;

/** A job: the command each page runs, with the page's ids first and these after them. */
export type PagesJob = { command: CommandName; args: unknown[]; where: Reach; key: string };

/** Queue a job (once by its key: the same act or the same start never queues it twice). */
export async function queuePages(q: Q, job: PagesJob) {
  await q.query("insert into outbox (kind, ref, payload) select 'pages', $1, $2 where not exists (select 1 from outbox where kind = 'pages' and ref = $1)", [job.key, { ...job, after: "" }]);
}

/**
 * What a page reached and changed, as a command's outcome says it (core/execute.ts): the companies and files it wrote,
 * for the screens open on them, and whether the change is a quiet one (read or marked) that only the reads kept hear.
 */
export type PageOut = { files: string[]; shipments: string[]; orgs: string[]; tables?: string[]; gone?: string[]; changed: boolean; quiet: boolean };

/**
 * One page of the oldest job waiting: its files after the last one reached, through its command; the job ends with a page
 * shorter than PAGE. Returns the files the page reached and what it changed, or null when no job waits.
 */
export async function drainPage(pool: Pool, ctx: { publicUrl: string } = { publicUrl: "" }, size = PAGE): Promise<PageOut | null> {
  const client = await pool.connect();
  let job: { id: number; payload: PagesJob & { after: string } } | undefined;
  try {
    await client.query("BEGIN");
    job = (await client.query<{ id: number; payload: PagesJob & { after: string } }>("select id, payload from outbox where kind = 'pages' and status = 'pending' and next_at <= now() order by id limit 1 for update skip locked")).rows[0];
    // (held while its page runs: a second worker takes the next job, never the same page)
    if (job) await client.query(`update outbox set next_at = ${LEASE}, attempts = attempts + 1 where id = $1`, [job.id]);
    await client.query("COMMIT");
  } catch (e) { await client.query("ROLLBACK").catch(() => {}); throw e; } finally { client.release(); }
  if (!job) return null;
  const { command, args, where, key, after } = job.payload;
  const ids = (await pool.query<{ id: string }>(`select id from shipments where (${WHERE[where]}) and id > $1 order by id limit $2`, [after, size])).rows.map((r) => r.id);
  try {
    // (held while the page runs, a minute at a time, while it is still this page: ops/lease.ts, FB-109)
    const out = ids.length ? await whileLeased(pool, job.id, () => execute(pool, systemCaller("system"), command, [ids, ...args], `${key}:after:${after}`, ctx), "status = 'pending' and payload->>'after' = $2", [after]) : undefined;
    const last = ids.at(-1) ?? after;
    if (ids.length < size) await pool.query("update outbox set status = 'sent', sent_at = now(), payload = payload || $2 where id = $1", [job.id, { after: last }]);
    else await pool.query("update outbox set next_at = now(), payload = payload || $2 where id = $1", [job.id, { after: last }]);
    return { files: ids, shipments: out?.shipments ?? [], orgs: out?.orgs ?? [], tables: out?.tables, gone: out?.gone, changed: !!out?.changed, quiet: out?.quiet ?? true };
  } catch (e) {
    // a page that fails is tried again after a while, from the same file; after six tries it stops and the status page says so
    await pool.query("update outbox set last_error = $2, next_at = now() + interval '5 minutes', status = case when attempts >= 6 then 'failed' else status end where id = $1", [job.id, (e as Error).message.slice(0, 500)]);
    throw e;
  }
}

/** Every page of every job waiting, until none is left (tests, and a worker catching up). */
export async function drainPages(pool: Pool, ctx: { publicUrl: string } = { publicUrl: "" }, size = PAGE) {
  let pages = 0;
  for (let out = await drainPage(pool, ctx, size); out; out = await drainPage(pool, ctx, size)) pages++;
  return pages;
}
