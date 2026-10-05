import type { Pool } from "pg";
import type { Config } from "../config";
import { tx } from "../db/q";
import { giveSignIn, keycloakOn } from "./accounts";
import { open } from "./crypto";

// Moving the accounts Sila held before Keycloak (docs/adr/0015, `npm run kc:import`): each user without a Keycloak
// sign-in gets one with the same address and username, the same password (Keycloak checks the argon2 hash Sila kept)
// and the same authenticator app, so nobody resets anything. Passkeys don't move: they belong to Sila's old address,
// and are added again at Keycloak from the account page. Running it again moves only who is left.

type Old = { id: string; email: string; name: string; username: string | null; lang: string; email_verified_at: string | null; password_hash: string | null; totp_secret: string | null; totp_enabled_at: string | null };

export async function importAccounts(pool: Pool, config: Config, o: { dryRun?: boolean; log?: (line: string) => void } = {}) {
  if (!keycloakOn(config)) throw new Error("Keycloak is not configured: KEYCLOAK_URL, KEYCLOAK_CLIENT_SECRET, KEYCLOAK_ADMIN_CLIENT_SECRET");
  const users = (await pool.query<Old>("select id, email, name, username, lang, email_verified_at, password_hash, totp_secret, totp_enabled_at from users where kc_id is null order by created_at")).rows;
  const passkeys = (await pool.query<{ n: number }>("select count(*)::int as n from passkeys p join users u on u.id = p.user_id where u.kc_id is null")).rows[0].n;
  const r = { accounts: 0, codes: 0, noPassword: 0, passkeys };
  for (const u of users) {
    const otp = u.totp_enabled_at && u.totp_secret ? open(config.APP_SECRET, "totp", u.totp_secret) : undefined;
    o.log?.(`${o.dryRun ? "would move" : "moving"} ${u.email}${u.username ? ` (${u.username})` : ""}${u.password_hash ? "" : ", no password"}${otp ? ", with the authenticator" : ""}`);
    r.accounts++; if (otp) r.codes++; if (!u.password_hash) r.noPassword++;
    if (o.dryRun) continue;
    await tx(pool, async (q) => {
      await giveSignIn(q, config, u.id, { email: u.email, name: u.name, username: u.username ?? undefined, lang: u.lang, emailVerified: !!u.email_verified_at, passwordHash: u.password_hash ?? undefined, otpSecret: otp });
      if (otp) await q.query("update users set mfa_on = true where id = $1", [u.id]);
    });
  }
  return r;
}
