import type { Pool } from "pg";

// Fixed-window counters in Postgres, so a limit holds across every instance of the server.

export type Limit = { key: string; max: number; windowSeconds: number };

/** Count one more attempt; true while still within the limit. */
export async function hit(pool: Pool, { key, max, windowSeconds }: Limit): Promise<boolean> {
  const window = new Date(Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const { rows } = await pool.query<{ count: number }>(
    "insert into rate_limits (key, \"window\", count) values ($1, $2, 1) on conflict (key, \"window\") do update set count = rate_limits.count + 1 returning count",
    [key, window],
  );
  return rows[0].count <= max;
}

export const LIMITS = {
  loginIp: (ip: string): Limit => ({ key: `login:ip:${ip}`, max: 30, windowSeconds: 900 }),
  loginEmail: (email: string): Limit => ({ key: `login:email:${email}`, max: 10, windowSeconds: 900 }),
  mfa: (session: string): Limit => ({ key: `mfa:${session}`, max: 8, windowSeconds: 900 }),
  register: (ip: string): Limit => ({ key: `register:${ip}`, max: 10, windowSeconds: 3600 }),
  mail: (email: string): Limit => ({ key: `mail:${email}`, max: 5, windowSeconds: 3600 }),
  /** links that don't exist, per address */
  link: (ip: string): Limit => ({ key: `link:${ip}`, max: 30, windowSeconds: 900 }),
  upload: (who: string): Limit => ({ key: `upload:${who}`, max: 120, windowSeconds: 3600 }),
  commands: (who: string): Limit => ({ key: `cmd:${who}`, max: 600, windowSeconds: 60 }),
  /** files read onto a form, per uploader */
  read: (who: string): Limit => ({ key: `read:${who}`, max: 60, windowSeconds: 3600 }),
  /** attempts to sign (a password, a code, a passkey), per signer */
  sign: (who: string): Limit => ({ key: `sign:${who}`, max: 20, windowSeconds: 900 }),
  /** other eBL platforms calling Sila (DCSA PINT), per address */
  dcsa: (ip: string): Limit => ({ key: `dcsa:${ip}`, max: 600, windowSeconds: 300 }),
  /** the public verifier's look-ups, per address */
  proof: (ip: string): Limit => ({ key: `proof:${ip}`, max: 120, windowSeconds: 300 }),
};

/** Where a limit stands, without counting an attempt: true while more are allowed. */
export async function within(pool: Pool, { key, max, windowSeconds }: Limit): Promise<boolean> {
  const window = new Date(Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const { rows } = await pool.query<{ count: number }>("select count from rate_limits where key = $1 and \"window\" = $2", [key, window]);
  return (rows[0]?.count ?? 0) < max;
}

export async function sweepRateLimits(pool: Pool) {
  await pool.query("delete from rate_limits where \"window\" < now() - interval '1 day'");
}
