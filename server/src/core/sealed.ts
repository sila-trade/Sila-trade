import { open, openAny, seal, sha256hex } from "../auth/crypto";
import type { Q } from "../db/q";

// A request link's token, kept sealed where it is stored (SECURITY_BACKLOG.md O2): on its request, and on the e-mail
// that carries it. The rules, the screens and the ledger's digests read the row as it is, the token in it; only the
// stored JSON holds it sealed under the app's secret, so a copy of the database opens no file through its links. The
// token's hash stays a column for looking a link up (rows.ts).

/** the tables whose rows keep a link's token sealed: read only through openRow, never by a query on the stored JSON
 * (server/test/sealed-reads.test.ts holds every query to it) */
export const SEALED_TABLES = ["requests", "mails"] as const;
const IN = new Set<string>(SEALED_TABLES);
let secret: string | null = null;
/** the app's secret before this one, while a change of secret settles: what it sealed still opens (resealTokens moves it) */
let previous: string | undefined;
export const useRowSecret = (s: string, before?: string) => { secret = s; previous = before; };

type Row = Record<string, unknown>;

/** The row as it is stored: its token sealed. */
export function sealRow<T>(table: string, row: T): T {
  const r = row as Row | undefined;
  if (!secret || !IN.has(table) || !r || typeof r.token !== "string") return row;
  const { token, ...rest } = r;
  return { ...rest, tokenSealed: seal(secret, "link-token", token as string) } as T;
}
/**
 * A request's replaced links, kept as their hashes only, in the row itself before it is diffed, digested and stored: they
 * open nothing, and say only that they were replaced (audit t3-26).
 */
export function hashReplaced(table: string, row: unknown) {
  const r = row as { replaced?: { token?: string; hash?: string; at: string }[] } | undefined;
  if (table !== "requests" || !r?.replaced?.some((x) => x.token !== undefined)) return;
  r.replaced = r.replaced.map((x) => ({ hash: x.hash ?? sha256hex(x.token ?? ""), at: x.at }));
}

/** The row as the rules read it: its token opened. */
export function openRow<T>(table: string, data: T): T {
  const r = data as Row | undefined;
  if (!secret || !IN.has(table) || !r || typeof r.tokenSealed !== "string") return data;
  const { tokenSealed, ...rest } = r;
  return { ...rest, token: openAny([secret, previous], "link-token", tokenSealed as string) } as T;
}

/**
 * Tokens stored before they were sealed, sealed now, up to `n` rows a table: the row's content is the same to the
 * rules and the ledger, so its version and history don't move. Returns how many; run until it returns 0.
 */
export async function sealOldTokens(pool: Q, n = 200) {
  if (!secret) return 0;
  let done = 0;
  for (const table of IN) {
    // only a token that is text is sealed (sealRow leaves any other as it is), so only those are picked: a row left
    // unchanged would come back on every round and the caller's loop would never end
    const rows = (await pool.query<{ id: string; data: Row }>(`select id, data from ${table} where jsonb_typeof(data->'token') = 'string' limit $1`, [n])).rows;
    for (const r of rows) done += (await pool.query(`update ${table} set data = $2 where id = $1 and jsonb_typeof(data->'token') = 'string'`, [r.id, sealRow(table, r.data)])).rowCount ?? 0;
  }
  return done;
}

/** Whether a token, as stored, opens under the current secret alone. */
const opensNow = (sealed: unknown) => { if (typeof sealed !== "string" || !secret) return true; try { open(secret, "link-token", sealed); return true; } catch { return false; } };

/**
 * After a change of secret: tokens sealed under the previous one, sealed again under the current one, up to `n` rows a
 * table (the row's content is the same to the rules and the ledger). Returns how many; run until it returns 0. A token
 * neither secret opens is left as it is and counted in `left` (keysHold reports it).
 */
export async function resealTokens(pool: Q, n = 200) {
  if (!secret || !previous) return 0;
  let done = 0;
  for (const table of IN) {
    const rows = (await pool.query<{ id: string; data: Row }>(`select id, data from ${table} where data ? 'tokenSealed'`)).rows;
    for (const r of rows) {
      if (done >= n) return done;
      if (opensNow(r.data.tokenSealed)) continue;
      let token: string;
      try { token = open(previous, "link-token", r.data.tokenSealed as string); } catch { continue; }
      const { tokenSealed: _, ...rest } = r.data;
      done += (await pool.query(`update ${table} set data = $2 where id = $1`, [r.id, { ...rest, tokenSealed: seal(secret, "link-token", token) }])).rowCount ?? 0;
    }
  }
  return done;
}

/** Stored tokens that open under neither secret Sila holds, and how many still need the previous one (ops/keys.ts). */
export async function tokensHeld(pool: Q): Promise<{ lost: number; previousOnly: number; sample: number }> {
  let lost = 0, previousOnly = 0, sample = 0;
  if (!secret) return { lost, previousOnly, sample };
  for (const table of IN) {
    const rows = (await pool.query<{ data: Row }>(`select data from ${table} where data ? 'tokenSealed' limit 500`)).rows;
    for (const r of rows) {
      sample++;
      if (opensNow(r.data.tokenSealed)) continue;
      try { if (previous) { open(previous, "link-token", r.data.tokenSealed as string); previousOnly++; continue; } } catch { /* neither */ }
      lost++;
    }
  }
  return { lost, previousOnly, sample };
}
