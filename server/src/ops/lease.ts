import type { Pool } from "pg";

// A worker's hold on a row of the outbox it took (a job, a read, a page of platform-wide work): short, and renewed
// while its work runs, so a process that stops in the middle (a restart, a deploy, kill -9) leaves the row to the next
// worker within a minute, never for the ten minutes a person waiting on a PDF or a reading gave up after (final audit
// round 2, FB-109). A row's lease is its `next_at`; its work's own end (done, failed, tried again later) is written by
// its caller after the work, and a renewal still in flight then matches nothing (`still`).

/** Seconds a taken row stays the taker's without a renewal. */
export const LEASE_SECONDS = 60;
/** The lease as SQL, for the statement that takes the row. */
export const LEASE = `now() + interval '${LEASE_SECONDS} seconds'`;

/** Run `work` on the row `id`, renewing its lease every third of it while `still` (SQL on the row) holds. */
export async function whileLeased<T>(pool: Pool, id: number, work: () => Promise<T>, still = "status = 'working'", params: unknown[] = []): Promise<T> {
  const renew = setInterval(() => {
    void pool.query(`update outbox set next_at = ${LEASE} where id = $1 and ${still}`, [id, ...params]).catch(() => undefined);
  }, (LEASE_SECONDS * 1000) / 3);
  try { return await work(); } finally { clearInterval(renew); }
}
