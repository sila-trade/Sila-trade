import type { Pool } from "pg";
import { execute, systemCaller } from "../core/execute";

/**
 * Sila has one owner, who holds every permission and can't be removed (the owner, 5 December). A deployment from before
 * there were permissions has none: its first admin, the seat at Sila made earliest with the admin switch on and no list
 * of permissions, becomes it (actions.ts fillOwner), once, in the history. The owner's id when one was named now.
 */
export async function ensureOwner(pool: Pool): Promise<string | null> {
  const at = `from people p join orgs o on o.id = p.org where o.kind = 'operator' and not p."left"`;
  if ((await pool.query(`select 1 ${at} and (p.data->>'owner')::boolean`)).rowCount) return null;
  const first = (await pool.query<{ id: string }>(`select p.id ${at} and (p.data->>'admin')::boolean and p.data->'perms' is null order by p.created_at, p.id limit 1`)).rows[0];
  if (!first) return null;
  await execute(pool, systemCaller(), "fillOwner", [first.id], `fill-owner:${first.id}`);
  return first.id;
}
