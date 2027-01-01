import { randomUUID } from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";
import { LEASE, whileLeased } from "./lease";
import type { Pool } from "pg";
import { HttpError } from "../core/execute";
import { forCompany } from "./turns";

// Heavy work in the worker (audit t2-01, t4-01; scale plan 6). The PDFs Sila joins or draws, the reader's reading (OCR
// for scans), sanctions screening and the regulation watcher ran inside the request that asked for them, in the web
// process: one busy minute starved every page, and in Test's 512 MB the server went down. Now the web queues the work
// as a job in the outbox (kind "job", its key in `ref`) and wakes the worker; the worker (ROLE=worker, or the same
// process with ROLE=all) takes jobs one at a time, each leased while it runs, and keeps what it made in the job's row.
// The request waits a short while for it (the work is often quick), then answers 202 and the browser asks again with
// the same request id (web/src/lib/live/api.ts): the job is found by its key, never queued twice.

/**
 * A job's work, by name; what each carries is the worker's (ops/heavy.ts). `org`: the company whose work it is, whose
 * queue it waits in; `by`: who asked for it now and waits for it (none: made ahead, as a filing package, or Sila's own).
 */
export type Job = { job: JobName; org?: string; by?: string } & Record<string, unknown>;
type JobName = "set" | "package" | "record" | "read" | "declaration" | "screening" | "regulation";
/**
 * The worker's lanes, each with the engine its jobs use: documents read (the OCR, a page at a time in turns between
 * companies: ops/turns.ts) and PDFs made (the PDF thread, one at a time), with Sila's own work beside them. A document
 * read never waits behind a PDF being made (audit run 2 t8-03: a 26-minute package held every other company's reads).
 */
export const LANES = { read: ["read", "declaration"], make: ["set", "package", "record", "screening", "regulation"] } as const satisfies Record<string, readonly JobName[]>;
export type Lane = keyof typeof LANES;
/** The queue a job waits in, in SQL over the outbox: its company's, else its sender's, else its own. */
const QUEUE = "coalesce(payload->>'org', payload->>'by', id::text)";
/** Where a job stands: done with what it made, refused (an HttpError to answer with), or still waiting. */
export type Standing = { done: true; result: unknown } | { done: false };

/** tries before a job that keeps stopping is set aside (a refusal, such as too large to join, is final at once) */
const TRIES = 3;

/** The request id the browser sends with every try of one request (api.ts); a request without one is its own. */
export const requestOf = (req: FastifyRequest) => {
  const h = req.headers["x-sila-request"];
  return typeof h === "string" && /^[\w-]{8,64}$/.test(h) ? h : randomUUID();
};

type Row = { id: number; status: string; result: unknown; last_error: string | null; stale: boolean };
const latest = async (pool: Pool, key: string) =>
  (await pool.query<Row>("select id, status, payload->'result' as result, last_error, coalesce(sent_at < now() - interval '1 minute', false) as stale from outbox where kind = 'job' and ref = $1 order by id desc limit 1", [key])).rows[0];

/** A job refused for good, as the HttpError it ended with (kept as JSON), or Sila's own failure. */
const refusal = (r: Row) => {
  try {
    const e = JSON.parse(r.last_error ?? "") as { status?: number; code?: string; message?: string };
    if (typeof e.status === "number" && typeof e.code === "string") return new HttpError(e.status, e.code, e.message);
  } catch { /* not a refusal: a fault */ }
  return new HttpError(500, "not_made", "Sila couldn't finish this. Try again.");
};

/** Queue a job under its key, unless one with the key is waiting or running (then that one is the job): two requests
 * at once queue one job (an advisory lock on the key). */
export async function queueJob(pool: Pool, key: string, job: Job): Promise<number> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("select pg_advisory_xact_lock(hashtext('job:' || $1))", [key]);
    const on = (await client.query<{ id: number }>("select id from outbox where kind = 'job' and ref = $1 and status in ('pending', 'working') order by id desc limit 1", [key])).rows[0];
    const id = on?.id ?? (await client.query<{ id: number }>("insert into outbox (kind, ref, payload) values ('job', $1, $2) returning id", [key, job])).rows[0].id;
    await client.query("COMMIT");
    return id;
  } catch (e) { await client.query("ROLLBACK").catch(() => {}); throw e; } finally { client.release(); }
}

/**
 * The job under `key`: what it made if it is done (or as soon as it is, within `waitMs`), else not done yet. A job
 * refused throws its refusal. With no job under the key, or one that failed over a minute ago (the request that saw it
 * fail was told; this one asks anew), `job` is queued and `wake` tells the worker.
 */
export async function inWorker(pool: Pool, key: string, job: Job, wake: () => void, waitMs: number): Promise<Standing> {
  let row = await latest(pool, key);
  if (!row || (row.status === "failed" && row.stale)) {
    await queueJob(pool, key, job);
    wake();
    row = await latest(pool, key);
  }
  // (asked often at first, the work being often quick, then once a second: one indexed row each time)
  const until = Date.now() + waitMs;
  for (let n = 0; ; n++) {
    if (row.status === "sent") return { done: true, result: row.result };
    if (row.status === "failed") throw refusal(row);
    if (Date.now() >= until) return { done: false };
    await new Promise((ok) => setTimeout(ok, Math.min(until - Date.now(), n < 10 ? 100 : 1000)));
    row = (await latest(pool, key)) ?? row;
  }
}

/** The answer to a request whose job isn't done yet: 202, being made, with when to ask again. */
export const notYet = (reply: FastifyReply, body: Record<string, unknown> = { making: true }) =>
  reply.code(202).header("retry-after", "3").header("cache-control", "no-store").send(body);

export type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void };

/**
 * The worker's side: jobs that are due, one at a time, each leased while it runs (a minute, renewed while it runs: a job that stopped
 * the process with it is taken again a minute after, and set aside after TRIES; ops/lease.ts). What a job made is kept in its row; a refusal
 * (HttpError) ends it at once, kept as JSON for the request to answer with; any other fault is tried again later.
 */
export async function drainJobs(pool: Pool, run: (job: Job) => Promise<unknown>, log: Log, max = 5, stop: () => boolean = () => false, lane?: Lane): Promise<number> {
  await pool.query(`update outbox set status = 'failed', last_error = 'the work stopped before it finished, ${TRIES} times', sent_at = now() where kind = 'job' and status = 'working' and attempts >= ${TRIES} and next_at <= now()`);
  // (what a job made is read by the requests that wait on it, within minutes: a day on, its row goes)
  await pool.query("delete from outbox where kind = 'job' and status in ('sent', 'failed') and sent_at < now() - interval '1 day'");
  let n = 0;
  for (; n < max && !stop(); n++) {
    const row = await nextJob(pool, lane);
    if (!row) break;
    const t = Date.now();
    try {
      // (held while it runs, a minute at a time: a worker that stops leaves it to the next within a minute, FB-109)
      // (as its company's work: what it asks of a shared engine takes that company's turns, ops/turns.ts)
      const result = await whileLeased(pool, row.id, () => forCompany(row.queue, () => run(row.payload)));
      await pool.query("update outbox set status = 'sent', sent_at = now(), last_error = null, payload = payload || $2 where id = $1", [row.id, { result: result ?? null }]);
      log.info({ job: row.payload.job, ref: row.ref, ms: Date.now() - t }, "job");
    } catch (e) {
      const refused = e instanceof HttpError;
      const msg = refused ? JSON.stringify({ status: e.status, code: e.code, message: e.message }) : String((e as Error).message).slice(0, 500);
      // (a job's sent_at is when it ended, done or failed: inWorker asks anew after a failure a minute old)
      await pool.query("update outbox set status = $2, last_error = $3, next_at = now() + ($4 || ' seconds')::interval, sent_at = case when $2 = 'failed' then now() end where id = $1",
        [row.id, refused || row.attempts >= TRIES ? "failed" : "pending", msg, String(Math.min(600, 2 ** row.attempts * 15))]);
      log.warn({ job: row.payload.job, ref: row.ref, err: msg, attempts: row.attempts }, "job");
    }
  }
  return n;
}

/**
 * The next job of the lane (every lane's where none is named), taken for this worker and leased: a queue per company
 * (QUEUE), fair between companies, so a company's job waits only behind its own company's (audit run 2 t8-03; between
 * senders before, audit 228 KRD-17):
 * - a company with a job of the lane running (its lease live) waits for it: its jobs go one at a time, in its order;
 * - what someone asked for now goes before what is made ahead (a filing package made as the declaration is prepared);
 * - among those, the first waiting job of every company before anyone's second, and among firsts the company served
 *   longest ago (never served: first).
 * Taken one at a time for the lane (an advisory lock), so two workers never take two jobs of one company at once.
 */
async function nextJob(pool: Pool, lane?: Lane) {
  const names: readonly string[] = lane ? LANES[lane] : Object.values(LANES).flat();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("select pg_advisory_xact_lock(hashtext($1))", [`jobs:${lane ?? "all"}`]);
    const row = (await client.query<{ id: number; ref: string; payload: Job; attempts: number; queue: string }>(
      `with lane as (select id, status, next_at, sent_at, attempts, ${QUEUE} as c, payload->>'by' is null as ahead from outbox where kind = 'job' and payload->>'job' = any($1)),
        turn as (select id, next_at, c, ahead, row_number() over (partition by c, ahead order by id) as k from lane where status in ('pending', 'working') and attempts < ${TRIES}),
        running as (select distinct c from lane where status = 'working' and next_at > now()),
        served as (select c, max(case when status = 'working' then now() else sent_at end) as at from lane where status in ('working', 'sent', 'failed') group by 1)
      update outbox set status = 'working', attempts = attempts + 1, next_at = ${LEASE}
        where id = (select o.id from outbox o join turn using (id) left join served using (c) where turn.next_at <= now() and turn.c not in (select c from running)
          order by turn.ahead, turn.k, served.at nulls first, o.id limit 1 for update of o skip locked)
        returning id, ref, payload, attempts, ${QUEUE} as queue`, [names])).rows[0];
    await client.query("COMMIT");
    return row;
  } catch (e) { await client.query("ROLLBACK").catch(() => {}); throw e; } finally { client.release(); }
}
