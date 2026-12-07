import type { Pool } from "pg";
import { hmac, randomToken, sha256hex } from "./crypto";

// Server-side sessions: the browser holds a random token in an HttpOnly cookie; the database holds its hash, the user,
// the seat in use, when it expires, and the Keycloak session it came from, checked to be alive there every few minutes
// (docs/adr/0015).

let cookie = "sila_session";
/**
 * The session cookie's name: `__Host-` where the site is on https, so the browser takes it only from this host, Secure,
 * on path / and with no domain, and no other host under the same domain can set or replace it (ASVS V3.4.4; audit
 * SEC-A024). Plain on a local http site, which a `__Host-` cookie can't be set on. The app sets it at start.
 */
export const sessionCookie = () => cookie;
export const secureSessionCookie = (secure: boolean) => { cookie = secure ? "__Host-sila_session" : "sila_session"; };
const HOURS = 3_600_000;

export type Session = {
  id: string; userId: string; person: string | null; expiresAt: string; lastSeenAt: string; idleSeconds: number; mfaAt: string | null;
  /** in a sandbox (ADR 0017): the Sila admin's own seat, when the seat in use is someone else's they opened */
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

/** Is the Keycloak session behind a Sila session still alive? (installed by the app when Keycloak is configured) */
export type IdpCheck = (s: { id: string; kcRefresh: string | null; kcCheckedAt: string | null; strict?: boolean }) => Promise<boolean>;
let idpCheck: IdpCheck | null = null;
export const checkSessionsWith = (f: IdpCheck | null) => { idpCheck = f; };
/** A session that ran out (idle or expired) ends at Keycloak too: its single sign-on can't sign the browser straight back in. */
export type IdpEnd = (kcRefresh: string) => Promise<void>;
let idpEnd: IdpEnd | null = null;
export const endSessionsWith = (f: IdpEnd | null) => { idpEnd = f; };

/**
 * The live session for a cookie's token, or null (expired, idle too long, unknown, or ended at Keycloak). Touches it at
 * most once a minute.
 */
export async function readSession(pool: Pool, token: string | undefined): Promise<Session | null> {
  if (!token || token.length > 100) return null;
  const id = sha256hex(token);
  const { rows } = await pool.query<{ id: string; user_id: string; person: string | null; expires_at: string; last_seen_at: string; idle_seconds: number; mfa_at: string | null; kc_refresh: string | null; kc_checked_at: string | null }>(
    "select id, user_id, person, expires_at, last_seen_at, idle_seconds, mfa_at, kc_refresh, kc_checked_at from sessions where id = $1", [id]);
  const r = rows[0];
  if (!r) return null;
  const now = Date.now();
  const ranOut = Date.parse(r.expires_at) < now || Date.parse(r.last_seen_at) + r.idle_seconds * 1000 < now;
  if (ranOut || (idpCheck && !(await idpCheck({ id, kcRefresh: r.kc_refresh, kcCheckedAt: r.kc_checked_at, strict: r.idle_seconds <= idleFor(true) })))) {
    await pool.query("delete from sessions where id = $1", [id]);
    if (ranOut && r.kc_refresh && idpEnd) await idpEnd(r.kc_refresh).catch(() => undefined);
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
/**
 * Every other session of the person ends, here and at Keycloak (its single sign-on can't sign that browser straight back
 * in); the one asking stays (audit SEC-A024). How many ended.
 */
export async function endOtherSessions(pool: Pool, userId: string, keep: string): Promise<number> {
  const { rows } = await pool.query<{ kc_refresh: string | null }>("delete from sessions where user_id = $1 and id <> $2 returning kc_refresh", [userId, keep]);
  if (idpEnd) for (const r of rows) if (r.kc_refresh) await idpEnd(r.kc_refresh).catch(() => undefined);
  return rows.length;
}
export async function sweepSessions(pool: Pool) { await pool.query("delete from sessions where expires_at < now()"); }
