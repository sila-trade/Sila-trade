import { verify } from "@node-rs/argon2";
import type { Pool } from "pg";

// A person's password as Keycloak keeps it, read from Keycloak's own tables where they share the app's database (the
// test platform: its realm in the schema `keycloak` of the database `sila`), for the sandbox's own sign-in when Keycloak
// is asleep or off (routes/test-sign-in.ts; the owner, 30 November: nobody changes their e-mail or password).
// Read only: Sila never writes Keycloak's tables.

/** One password credential as Keycloak's argon2 provider stores it: the hash and salt in base64, its parameters apart. */
export type KcCredential = { secret_data: string; credential_data: string };

const IDENT = /^[a-z_][a-z0-9_]{0,62}$/;
const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const whole = (x: unknown) => { const n = Number(x); return Number.isInteger(n) && n > 0 && n < 2 ** 32 ? n : undefined; };
const unpadded = (x: string) => x.replace(/=+$/, "");

/** Whether `password` is the one this credential holds. Only Keycloak's argon2 (argon2id, version 1.3, its default since
 * Keycloak 24, as every password on the test platform is): any other kind answers no, never a guess. */
export async function keycloakPasswordMatches(c: KcCredential, password: string): Promise<boolean> {
  let secret: { value?: unknown; salt?: unknown };
  let data: { algorithm?: unknown; hashIterations?: unknown; additionalParameters?: Record<string, unknown[]> };
  try { secret = JSON.parse(c.secret_data); data = JSON.parse(c.credential_data); } catch { return false; }
  if (data.algorithm !== "argon2" || typeof secret.value !== "string" || typeof secret.salt !== "string") return false;
  if (!B64.test(secret.value) || !B64.test(secret.salt)) return false;
  const p = data.additionalParameters ?? {};
  const one = (k: string, d: string) => String((p[k] ?? [d])[0]);
  if (one("type", "id") !== "id" || one("version", "1.3") !== "1.3") return false;
  const m = whole(one("memory", "7168")), t = whole(data.hashIterations), par = whole(one("parallelism", "1"));
  if (!m || !t || !par) return false;
  // (the PHC string argon2 libraries read: base64 without its padding)
  const phc = `$argon2id$v=19$m=${m},t=${t},p=${par}$${unpadded(secret.salt)}$${unpadded(secret.value)}`;
  try { return await verify(phc, password); } catch { return false; }
}

/** The password credential Keycloak holds for one of its users, where that user is enabled; null otherwise. */
export async function keycloakCredential(pool: Pool, schema: string, kcId: string): Promise<KcCredential | null> {
  if (!IDENT.test(schema)) throw new Error(`not a schema name: ${schema}`);
  const r = await pool.query<KcCredential>(
    `select c.secret_data, c.credential_data from "${schema}".credential c join "${schema}".user_entity u on u.id = c.user_id
      where c.user_id = $1 and c.type = 'password' and u.enabled order by c.priority nulls last, c.created_date desc nulls last limit 1`, [kcId]);
  return r.rows[0] ?? null;
}
