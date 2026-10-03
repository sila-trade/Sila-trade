import type { Pool } from "pg";
import { hmac, randomToken, sha256hex } from "./crypto";

// Server-side sessions: the browser holds a random token in an HttpOnly cookie; the database holds its hash, the user,
// the seat in use, when it expires, and whether the second factor was given (docs/adr/0004).

export const COOKIE = "sila_session";
const HOURS = 3_600_000;

export type Session = {
  id: string; userId: string; person: string | null; expiresAt: string; lastSeenAt: string; idleSeconds: number; mfaAt: string | null;
};

/** Customs and Sila staff time out after 30 idle minutes; everyone after 12 hours. */
export const idleFor = (strict: boolean) => (strict ? 30 * 60 : 12 * 3600);

export async function createSession(pool: Pool, userId: string, opts: { mfaDone: boolean; ip?: string; userAgent?: string; person?: string | null; strict?: boolean }) {
  const token = randomToken(32);
  const id = sha256hex(token);
  const expires = new Date(Date.now() + 12 * HOURS).toISOString();
  await pool.query(
    "insert into sessions (id, user_id, person, expires_at, idle_seconds, mfa_at, ip, user_agent) values ($1, $2, $3, $4, $5, $6, $7, $8)",
    [id, userId, opts.person ?? null, expires, idleFor(!!opts.strict), opts.mfaDone ? new Date().toISOString() : null, opts.ip ?? null, opts.userAgent?.slice(0, 300) ?? null],
  );
  return { token, id, expires };
}

/** The live session for a cookie's token, or null (expired, idle too long, or unknown). Touches it at most once a minute. */
export async function readSession(pool: Pool, token: string | undefined): Promise<Session | null> {
  if (!token || token.length > 100) return null;
  const id = sha256hex(token);
  const { rows } = await pool.query<{ id: string; user_id: string; person: string | null; expires_at: string; last_seen_at: string; idle_seconds: number; mfa_at: string | null }>(
    "select id, user_id, person, expires_at, last_seen_at, idle_seconds, mfa_at from sessions where id = $1", [id]);
  const r = rows[0];
  if (!r) return null;
  const now = Date.now();
  if (Date.parse(r.expires_at) < now || Date.parse(r.last_seen_at) + r.idle_seconds * 1000 < now) {
    await pool.query("delete from sessions where id = $1", [id]);
    return null;
  }
  if (now - Date.parse(r.last_seen_at) > 60_000) await pool.query("update sessions set last_seen_at = now() where id = $1", [id]);
  return { id: r.id, userId: r.user_id, person: r.person, expiresAt: r.expires_at, lastSeenAt: r.last_seen_at, idleSeconds: r.idle_seconds, mfaAt: r.mfa_at };
}

export const csrfFor = (secret: string, sessionId: string) => hmac(secret, "csrf", sessionId);

export async function endSession(pool: Pool, id: string) { await pool.query("delete from sessions where id = $1", [id]); }
export async function endAllSessions(pool: Pool, userId: string, except?: string) {
  await pool.query("delete from sessions where user_id = $1 and ($2::text is null or id <> $2)", [userId, except ?? null]);
}
export async function sweepSessions(pool: Pool) { await pool.query("delete from sessions where expires_at < now()"); }
