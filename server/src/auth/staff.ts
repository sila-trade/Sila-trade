import type { Pool } from "pg";
import { hashPassword } from "./passwords";

/**
 * A Sila staff account: a user with a seat at Sila, an admin there (adds the heads of customs posts and agencies,
 * verifies companies). The same e-mail again sets the name, username and password again.
 */
export async function createStaff(pool: Pool, s: { email: string; name: string; username?: string; password: string }) {
  const org = await pool.query<{ id: string }>("select id from orgs where kind = 'operator' limit 1");
  if (!org.rows[0]) throw new Error("no Sila organisation: load the base scenario first (npm run db:seed -- base)");
  const sila = org.rows[0].id;
  const email = s.email.toLowerCase();
  const u = await pool.query<{ id: string }>(
    "insert into users (email, name, username, password_hash, email_verified_at) values ($1, $2, $3, $4, now()) on conflict ((lower(email))) do update set name = excluded.name, username = excluded.username, password_hash = excluded.password_hash, failed_logins = 0, locked_until = null returning id",
    [email, s.name, s.username?.toLowerCase() ?? null, await hashPassword(s.password)]);
  const id = `p-${u.rows[0].id.slice(0, 8)}`;
  const person = { id, org: sila, name: { en: s.name, ar: s.name }, role: { en: "Sila staff", ar: "فريق صلة" }, admin: true, email };
  await pool.query("insert into people (id, data, org, email, user_id) values ($1, $2, $3, $4, $5) on conflict (id) do nothing", [id, person, sila, email, u.rows[0].id]);
  return id;
}
