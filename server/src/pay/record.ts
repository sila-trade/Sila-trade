import type { Pool } from "pg";
import type { Config } from "../config";
import { execute, systemCaller } from "../core/execute";
import type { Bus } from "../http/bus";
import { changeOf } from "../http/refresh";
import type { Gateway, Method, Payment } from "./gateway";

// Every payment Sila starts is written down before the payer goes to the gateway's page (audit 228 KBS-02: a payer who
// paid and closed the tab before the notice came had no record anywhere, the money taken and no balance). Its company,
// person, amount and page to come back to are Sila's own row, never what the gateway hands back. The payer's return, the
// gateway's notice and the sweep all end it the same way: read from the gateway, credited once when paid.

/** A payment as Sila wrote it when it started. */
export type Started = { id: string; gateway: string; org: string; person: string; amount: number; method: Method; back: string };

/** A pending payment is first read again after ten minutes; one still pending after a day did not go through. */
export const RECHECK_AFTER_MS = 10 * 60_000;
export const GIVE_UP_AFTER_MS = 24 * 3_600_000;

export async function recordStart(pool: Pool, p: Started) {
  await pool.query("insert into payments (id, gateway, org, person, amount, method, back) values ($1, $2, $3, $4, $5, $6, $7) on conflict (id) do nothing",
    [p.id, p.gateway, p.org, p.person, p.amount, p.method, p.back]);
}

type Row = { id: string; org: string; person: string; amount: number; method: Method; back: string; state: string; started: string };

/**
 * The payment as the gateway holds it now, set against Sila's row: credited once to the row's company when the gateway
 * says it is paid, in dinars, for the row's amount; the row ended as failed when the gateway says so, or when it is still
 * pending a day after it started. "paid" only once the balance has it.
 */
/** Where a payment Sila started stands, before the gateway is asked about it: none for an id Sila never started, which
 * is never read from the gateway, so notices for made-up payments can't use up Sila's requests to it (audit 228 KBS-14). */
export async function startedHere(pool: Pool, id: string): Promise<{ state: string; back: string } | undefined> {
  return (await pool.query<{ state: string; back: string }>("select state, back from payments where id = $1", [id])).rows[0];
}

export async function settle(pool: Pool, config: Config, bus: Bus, read: Payment): Promise<{ state: "paid" | "pending" | "failed"; back?: string }> {
  const row = (await pool.query<Row>("select id, org, person, amount, method, back, state, started from payments where id = $1", [read.id])).rows[0];
  if (!row) return { state: "failed" };
  if (row.state === "paid") return { state: "paid", back: row.back };
  const paid = read.state === "paid" && read.currency === "KWD" && read.amount === row.amount;
  if (paid) {
    const out = await execute(pool, systemCaller(row.person), "toppedUp",
      [row.org, { ref: row.id, amount: row.amount, method: read.method ?? row.method, ...(read.receipt ? { receipt: read.receipt.slice(0, 80) } : {}), by: row.person }],
      `pay:${row.id}`, { publicUrl: config.PUBLIC_URL, config });
    if (out.changed) bus.publish(changeOf(out));
    await pool.query("update payments set state = 'paid', receipt = $2, checked = now(), ended = now() where id = $1", [row.id, read.receipt?.slice(0, 80) ?? null]);
    return { state: "paid", back: row.back };
  }
  // (paid in another currency or for another amount is not this payment paid: it stays for Sila's staff to look at)
  const late = Date.now() - new Date(row.started).getTime() > GIVE_UP_AFTER_MS;
  const failed = read.state === "failed" || (read.state === "pending" && late);
  await pool.query(`update payments set state = $2, checked = now()${failed ? ", ended = now()" : ""} where id = $1 and state <> 'paid'`, [row.id, failed ? "failed" : row.state]);
  return { state: failed ? "failed" : "pending", back: row.back };
}

/** The payments sweep: each payment still pending ten minutes after it started, and not read in the last ten, read again. */
export async function recheckPayments(pool: Pool, config: Config, bus: Bus, g: Gateway): Promise<number> {
  const due = (await pool.query<{ id: string }>(
    "select id from payments where state = 'pending' and gateway = $1 and started < now() - make_interval(secs => $2) and (checked is null or checked < now() - make_interval(secs => $2)) order by started limit 50",
    [g.name, RECHECK_AFTER_MS / 1000])).rows;
  for (const { id } of due) await settle(pool, config, bus, await g.read(id));
  return due.length;
}
