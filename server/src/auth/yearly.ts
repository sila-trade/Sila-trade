import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import type { Q } from "../db/q";
import { loadConfig } from "../config";
import { open, openAny, seal } from "./crypto";

// Personal data kept for a period, then erased by destroying its key (OD-73, audit SEC-A013): the arguments of the
// command log and the address and browser a signature was made from are written sealed under the key of the year they
// were written in. A year's key is destroyed in the sixth year after it, so everything is kept at least five years, and
// what it sealed can't be read again anywhere, in the database or in a backup of it. The key itself is kept sealed with
// the app's secret (and opens with the one before it while the secret is rotated).


const PURPOSE = "retention-key";
/** A value sealed under a year's key: "y1.<year>.<iv>.<body>.<tag>". */
const SEALED = /^y1\.(\d{4})\.([\w-]+)\.([\w-]*)\.([\w-]+)$/;
export const KEPT_YEARS = 5;

let secrets: (string | undefined)[] | null = null;
/** The app's secrets, the current one first (set at start; read from the settings where a test runs without the app). */
export const useSecrets = (current: string, previous?: string) => { secrets = [current, previous]; };
const app = () => secrets ?? (() => { const c = loadConfig(); return [c.APP_SECRET, c.APP_SECRET_PREVIOUS]; })();

const cache = new Map<string, Buffer | null>();
/** A year's key, made the first time it is needed; null once destroyed. Made through the pool, never inside a command's
 * transaction: one rolled back would leave a key kept in memory that no database holds, and what it sealed unreadable
 * after a restart (audit SC-09). */
async function keyOf(q: Q, year: string, make: boolean): Promise<Buffer | null> {
  if (cache.has(year)) return cache.get(year)!;
  if (make) await q.query("insert into retention_keys (period, sealed) values ($1, $2) on conflict (period) do nothing", [year, seal(app()[0]!, PURPOSE, randomBytes(32).toString("base64url"))]);
  const r = (await q.query<{ sealed: string | null }>("select sealed from retention_keys where period = $1", [year])).rows[0];
  const k = r?.sealed ? Buffer.from(openAny(app(), PURPOSE, r.sealed), "base64url") : null;
  if (k || r) cache.set(year, k);
  return k;
}

/** A value sealed under this year's key (`pool`: the key is made, if it must be, outside any transaction). */
export async function sealYearly(pool: Pool, plain: string, at = new Date()): Promise<string> {
  const year = String(at.getUTCFullYear()), k = (await keyOf(pool, year, true))!;
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv);
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `y1.${year}.${iv.toString("base64url")}.${body.toString("base64url")}.${c.getAuthTag().toString("base64url")}`;
}

export const isYearly = (v: unknown): v is string => typeof v === "string" && SEALED.test(v);
/** The value again, or null once its year's key is destroyed. A value not sealed (written before) comes back as it is. */
export async function openYearly(q: Q, v: string | null | undefined): Promise<string | null> {
  if (v == null) return null;
  const m = SEALED.exec(v);
  if (!m) return v;
  const k = await keyOf(q, m[1], false);
  if (!k) return null;
  const d = createDecipheriv("aes-256-gcm", k, Buffer.from(m[2], "base64url"));
  d.setAuthTag(Buffer.from(m[4], "base64url"));
  return Buffer.concat([d.update(Buffer.from(m[3], "base64url")), d.final()]).toString("utf8");
}

/**
 * The years past their period: each key destroyed (its row kept, empty, saying when), and what was written before the
 * keys, in the clear, emptied at the same age. Which years were destroyed.
 */
export async function destroyOldKeys(pool: Pool, now = new Date()): Promise<string[]> {
  const last = now.getUTCFullYear() - KEPT_YEARS - 1;
  const gone = (await pool.query<{ period: string }>("update retention_keys set sealed = null, destroyed_at = now() where period::int <= $1 and sealed is not null returning period", [last])).rows.map((r) => r.period);
  for (const y of gone) cache.set(y, null);
  // (rows written in the clear before the keys: the same five years, counted from the row's own day)
  await pool.query("update commands set args = 'null'::jsonb where status <> 'refused' and args <> 'null'::jsonb and not (jsonb_typeof(args) = 'string' and args #>> '{}' like 'y1.%') and created_at < $1::timestamptz - make_interval(years => $2)", [now.toISOString(), KEPT_YEARS]);
  await pool.query("update signatures set ip = null, user_agent = null where (ip is not null or user_agent is not null) and coalesce(ip, '') not like 'y1.%' and coalesce(user_agent, '') not like 'y1.%' and created_at < $1::timestamptz - make_interval(years => $2)", [now.toISOString(), KEPT_YEARS]);
  return gone;
}
/**
 * After a change of APP_SECRET: the year keys sealed under the previous one, sealed again under the current one, up to
 * `n`; how many moved. A key that opens under neither is left as it is (keysHold names it). Without the year keys moved,
 * removing APP_SECRET_PREVIOUS would stop every command, each sealing its arguments under its year's key (audit SC-01).
 */
export async function resealYearKeys(pool: Pool, n = 200): Promise<number> {
  const [now, previous] = app();
  if (!now || !previous) return 0;
  const rows = (await pool.query<{ period: string; sealed: string }>("select period, sealed from retention_keys where sealed is not null order by period")).rows;
  let moved = 0;
  for (const r of rows) {
    if (moved >= n) break;
    try { open(now, PURPOSE, r.sealed); continue; } catch { /* not under the current secret */ }
    let key: string;
    try { key = open(previous, PURPOSE, r.sealed); } catch { continue; }
    // (only the row still as read: another instance may have moved it)
    const u = await pool.query("update retention_keys set sealed = $2 where period = $1 and sealed = $3", [r.period, seal(now, PURPOSE, key), r.sealed]);
    moved += u.rowCount ?? 0;
  }
  if (moved) cache.clear();
  return moved;
}

/** The year keys kept: how many, how many open under neither secret, and how many only under the previous one. */
export async function yearKeysHeld(pool: Pool): Promise<{ sample: number; lost: number; previousOnly: number }> {
  const [now, previous] = app();
  const rows = (await pool.query<{ sealed: string }>("select sealed from retention_keys where sealed is not null")).rows;
  let lost = 0, previousOnly = 0;
  for (const r of rows) {
    try { open(now!, PURPOSE, r.sealed); continue; } catch { /* not under the current secret */ }
    try { if (previous) { open(previous, PURPOSE, r.sealed); previousOnly++; continue; } } catch { /* neither */ }
    lost++;
  }
  return { sample: rows.length, lost, previousOnly };
}

/** (tests: forget the keys read) */
export const forgetKeys = () => cache.clear();
