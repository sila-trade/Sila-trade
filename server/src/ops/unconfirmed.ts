import type { Pool } from "pg";
import { UNCONFIRMED_DAYS } from "@core/actions";
import { execute, systemCaller } from "../core/execute";
import type { Config } from "../config";
import { deleteAccount } from "../auth/account-deletion";

const SYSTEM = systemCaller();

/**
 * Registrations nobody confirmed within UNCONFIRMED_DAYS go (audit 228 KON-02, the owner), with the hourly sweeps: a
 * company made before its address had to be confirmed (expireUnconfirmed, each once), and a sign-in made with an address
 * no one confirmed and no seat at any company, its registration never made. How many of each went.
 */
export async function sweepUnconfirmed(pool: Pool, config: Config): Promise<{ orgs: number; accounts: number }> {
  const orgs = (await pool.query<{ id: string }>(`select id from orgs where data->>'unconfirmed' is not null and data->'removed' is null
    and (data->>'unconfirmed')::timestamptz <= now() - make_interval(days => $1) order by id`, [UNCONFIRMED_DAYS])).rows;
  for (const o of orgs) await execute(pool, SYSTEM, "expireUnconfirmed", [o.id], `expire-unconfirmed:${o.id}`);
  const accounts = (await pool.query<{ id: string }>(`select id from users u where email_verified_at is null and created_at <= now() - make_interval(days => $1)
    and not exists (select 1 from people p where p.user_id = u.id) order by id`, [UNCONFIRMED_DAYS])).rows;
  for (const u of accounts) await deleteAccount(pool, config, u.id);
  return { orgs: orgs.length, accounts: accounts.length };
}
