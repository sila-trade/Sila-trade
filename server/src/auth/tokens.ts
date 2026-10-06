import type { Q } from "../db/q";
import { randomToken, sha256hex } from "./crypto";

// One-time links for e-mail: confirming an address, a person's new address, resetting a password, accepting an
// invitation, a client's invitation to register; and a passkey's registration challenge. Stored hashed; each works once and expires.

export type Purpose = "verify" | "email" | "reset" | "invite" | "client-invite" | "passkey";
/** a passkey's registration challenge lives five minutes */
const TTL_HOURS: Record<Purpose, number> = { verify: 24, email: 24, reset: 1, invite: 24 * 7, "client-invite": 24 * 30, passkey: 1 / 12 };

export async function createAuthToken(q: Q, purpose: Purpose, about: { userId?: string; email?: string; person?: string; data?: Record<string, unknown> }) {
  const token = randomToken(32);
  await q.query("insert into auth_tokens (id, purpose, user_id, email, person, data, expires_at) values ($1, $2, $3, $4, $5, $6, now() + ($7 || ' hours')::interval)",
    [sha256hex(token), purpose, about.userId ?? null, about.email?.toLowerCase() ?? null, about.person ?? null, about.data ?? null, String(TTL_HOURS[purpose])]);
  return token;
}

export type AuthToken = { id: string; purpose: Purpose; user_id: string | null; email: string | null; person: string | null; data: Record<string, unknown> | null };

/** Look a token up without using it (to show who an invitation is for). */
export async function peekAuthToken(q: Q, purpose: Purpose, token: string): Promise<AuthToken | null> {
  if (!token || token.length > 100) return null;
  const { rows } = await q.query<AuthToken>("select id, purpose, user_id, email, person, data from auth_tokens where id = $1 and purpose = $2 and used_at is null and expires_at > now()", [sha256hex(token), purpose]);
  return rows[0] ?? null;
}

/** Use a token once: null if unknown, used or expired. */
export async function useAuthToken(q: Q, purpose: Purpose, token: string): Promise<AuthToken | null> {
  if (!token || token.length > 100) return null;
  const { rows } = await q.query<AuthToken>("update auth_tokens set used_at = now() where id = $1 and purpose = $2 and used_at is null and expires_at > now() returning id, purpose, user_id, email, person, data", [sha256hex(token), purpose]);
  return rows[0] ?? null;
}
