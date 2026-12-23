import type { Pool } from "pg";
import type { Config } from "../config";
import { tx } from "../db/q";
import { createAccount, giveSignIn, keycloakOn } from "./accounts";
import { appendEvents } from "../ledger/events";
import { OPERATOR } from "@core/gov";
import { argon2Credential, deleteKcUser, kcUser, KcError, setKcPassword, signOutKcUser, updateKcUser } from "./kc-admin";

/**
 * A Sila staff account: a user with a seat at Sila, an admin there (adds the heads of customs posts and agencies,
 * verifies companies), signing in through Keycloak (docs/adr/0015). The same e-mail again sets the name, username and
 * password again, and ends the sessions it had. The password is as typed (Keycloak's policy applies) or an argon2 hash
 * of it (staging's `ALLOW_ANY_PASSWORD`).
 */
// (`nameAr`: the person's name as Arabic writes it; without it every Arabic line about Sila's own staff read their Latin
// name, FL-05, and their initials in Latin, FL-02)
export async function createStaff(pool: Pool, config: Config, s: { email: string; name: string; nameAr?: string; username?: string; password?: string; passwordHash?: string }) {
  if (!keycloakOn(config)) throw new Error("Keycloak is not configured: KEYCLOAK_URL, KEYCLOAK_CLIENT_SECRET and KEYCLOAK_ADMIN_CLIENT_SECRET");
  if (!s.password && !s.passwordHash) throw new Error("a password, or its hash");
  const org = await pool.query<{ id: string }>("select id from orgs where kind = 'operator' limit 1");
  if (!org.rows[0]) throw new Error("no Sila organisation: load the base scenario first (npm run db:seed -- base)");
  const sila = org.rows[0].id;
  const email = s.email.trim().toLowerCase();
  const username = s.username?.toLowerCase();
  const credentials = s.passwordHash ? [argon2Credential(s.passwordHash)] : undefined;
  return tx(pool, async (q) => {
    const had = (await q.query<{ id: string; kc_id: string | null }>("select id, kc_id from users where lower(email) = $1", [email])).rows[0];
    let userId: string;
    if (!had) {
      userId = (await createAccount(q, config, { email, name: s.name, username, password: s.password, passwordHash: s.passwordHash, emailVerified: true })).id;
    } else {
      userId = had.id;
      const kc = had.kc_id ? await kcUser(config, had.kc_id).catch((e) => { if (e instanceof KcError && e.status === 404) return undefined; throw e; }) : undefined;
      if (kc && kc.username === (username ?? email)) {
        await updateKcUser(config, kc.id, { name: s.name, credentials });
        if (s.password) await setKcPassword(config, kc.id, s.password);
        await signOutKcUser(config, kc.id);
        await q.query("update users set name = $2, username = $3, email_verified_at = coalesce(email_verified_at, now()) where id = $1", [userId, s.name, username ?? null]);
      } else {
        // Keycloak keeps a username for life: a new one is a new sign-in
        if (kc) await deleteKcUser(config, kc.id);
        await q.query("update users set kc_id = null where id = $1", [userId]);
        await giveSignIn(q, config, userId, { email, name: s.name, username, password: s.password, passwordHash: s.passwordHash, emailVerified: true });
        await q.query("update users set name = $2, email_verified_at = coalesce(email_verified_at, now()) where id = $1", [userId, s.name]);
      }
      await q.query("delete from sessions where user_id = $1", [userId]);
    }
    const id = `p-${userId.slice(0, 8)}`;
    const person = { id, org: sila, name: { en: s.name, ar: s.nameAr?.trim() || s.name }, role: { en: "Sila staff", ar: "فريق صلة" }, admin: true, email };
    // (run again, its name is set again in both languages, as the script says; the rest of its seat stays)
    const row = (await q.query<{ data: unknown; made: boolean }>("insert into people (id, data, org, email, user_id) values ($1, $2, $3, $4, $5) on conflict (id) do update set data = jsonb_set(people.data, '{name}', excluded.data->'name') returning data, (xmax = 0) as made", [id, person, sila, email, userId])).rows[0];
    // (with its ledger event, as every row of a ledgered table: a seat added any other way is one no event records, FB-112)
    await appendEvents(q, { at: new Date().toISOString(), cmd: "createStaff", by: { org: OPERATOR, person: "", via: "system" }, changes: [{ table: "people", id, op: row.made ? "insert" : "update", row: row.data }] });
    return id;
  });
}
