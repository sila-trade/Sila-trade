import type { Pool, PoolClient } from "pg";
import type { Config } from "../config";
import { allKcUsers, deleteKcUser } from "../auth/kc-admin";
import { keycloakOn } from "../auth/accounts";

// The workflow simulation, in a sandbox (docs/adr/0017): its imaginary parties are set up once and that state is saved
// as the simulation's start; Sila's admin then works as each party, and one button resets it: everything done since is undone.
// The start is a copy of every one of Sila's tables in its own schema of the same database (the files' bytes included,
// since they live in Postgres); resetting the simulation clears Sila's tables and fills them from the copy, in one
// transaction, then removes the sign-ins at Keycloak that no account in the start holds. The tariff's versions are
// reference data and stay as they are. Signed-in sessions stay too, each back in its own seat.

const SCHEMA = (id: string) => `sp_${id}`;
/** the simulation's start is the starting point of this id */
export const SIMULATION = "simulation";
const ident = (x: string) => `"${x.replace(/"/g, '""')}"`;

export type StartingPoint = { id: string; name: string; at: string; by: string; tables: number; rows: number };

/** Sila's own tables: the public schema, but for the tariff's versions, the sessions and the starting points' list. */
export async function silaTables(q: Pool | PoolClient, schema = "public") {
  const { rows } = await q.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = $1 and tablename not like 'ref\\_tariff\\_%' and tablename not in ('sila_starting_points', 'sessions', '_sequences') order by tablename", [schema]);
  return rows.map((r) => r.tablename);
}

async function ensureList(q: Pool | PoolClient) {
  await q.query("create table if not exists sila_starting_points (id text primary key, name text not null, at timestamptz not null default now(), by text not null, tables int not null, rows bigint not null)");
}

/** A name as an identifier: lower case letters, digits and underscores. */
export const startingPointId = (name: string) => name.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "start";

export async function getStartingPoint(pool: Pool, id: string): Promise<StartingPoint | null> {
  await ensureList(pool);
  return (await pool.query<StartingPoint>("select id, name, at, by, tables, rows::int as rows from sila_starting_points where id = $1", [id])).rows[0] ?? null;
}

/** Save the state as it is now under `name` (a starting point of the same name is replaced). */
export async function saveStartingPoint(pool: Pool, name: string, by: string): Promise<StartingPoint> {
  const id = startingPointId(name), schema = ident(SCHEMA(id));
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await ensureList(c);
    await c.query(`drop schema if exists ${schema} cascade`);
    await c.query(`create schema ${schema}`);
    let rows = 0;
    const tables = await silaTables(c);
    for (const t of tables) {
      const r = await c.query(`create table ${schema}.${ident(t)} as table public.${ident(t)}`);
      rows += r.rowCount ?? 0;
    }
    await c.query(`create table ${schema}._sequences as select sequencename as name, last_value from pg_sequences where schemaname = 'public'`);
    const sp = (await c.query<StartingPoint>(
      `insert into sila_starting_points (id, name, by, tables, rows) values ($1, $2, $3, $4, $5)
       on conflict (id) do update set name = excluded.name, at = now(), by = excluded.by, tables = excluded.tables, rows = excluded.rows
       returning id, name, at, by, tables, rows::int as rows`, [id, name.trim(), by, tables.length, rows])).rows[0];
    await c.query("COMMIT");
    return sp;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/**
 * Go back to a starting point: Sila's tables as they were saved (a table added since starts empty; a column added since
 * takes its default), the sequences where they stood, and Keycloak holding only the sign-ins of the restored accounts.
 * Sessions whose account no longer exists end; every session goes back to its own seat.
 */
export async function restoreStartingPoint(pool: Pool, config: Config, id: string) {
  const sp = await getStartingPoint(pool, id);
  if (!sp) return null;
  const schema = ident(SCHEMA(sp.id));
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const tables = await silaTables(c);
    const saved = new Set(await silaTables(c, SCHEMA(sp.id)));
    // the audit refuses being emptied any other way: its guard is lifted for this one statement
    const plain = tables.filter((t) => t !== "audit");
    if (plain.length) await c.query(`truncate ${plain.map((t) => `public.${ident(t)}`).join(", ")} restart identity`);
    if (tables.includes("audit")) {
      await c.query("alter table audit disable trigger audit_append_only");
      await c.query("delete from audit");
      await c.query("alter table audit enable trigger audit_append_only");
    }
    for (const t of tables.filter((x) => saved.has(x))) {
      const cols = (await c.query<{ column_name: string }>(
        `select a.column_name from information_schema.columns a join information_schema.columns b on b.column_name = a.column_name and b.table_schema = $2 and b.table_name = a.table_name
         where a.table_schema = 'public' and a.table_name = $1 and a.is_generated = 'NEVER' order by a.ordinal_position`, [t, SCHEMA(sp.id)])).rows.map((r) => ident(r.column_name));
      if (cols.length) await c.query(`insert into public.${ident(t)} (${cols.join(", ")}) select ${cols.join(", ")} from ${schema}.${ident(t)}`);
    }
    for (const s of (await c.query<{ name: string; last_value: string | null }>(`select name, last_value from ${schema}._sequences`)).rows) {
      const here = (await c.query("select 1 from pg_sequences where schemaname = 'public' and sequencename = $1", [s.name])).rowCount;
      if (!here) continue;
      if (s.last_value === null) await c.query(`select setval('public.${ident(s.name)}', (select start_value from pg_sequences where schemaname = 'public' and sequencename = $1), false)`, [s.name]);
      else await c.query(`select setval('public.${ident(s.name)}', $1, true)`, [s.last_value]);
    }
    // sessions: an account gone takes its sessions with it; the rest go back to their own seat
    await c.query("delete from sessions where user_id not in (select id from users)");
    await c.query("update sessions set sandbox_by = null, person = (select p.id from people p where p.user_id = sessions.user_id and not p.\"left\" order by p.id limit 1)");
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
  return { ...sp, removed: await keepOnlyRestoredSignIns(pool, config) };
}

/** Keycloak keeps the sign-ins of the accounts the state holds; any other (made since) goes, but Sila's own clients'. */
export async function keepOnlyRestoredSignIns(pool: Pool, config: Config) {
  if (!keycloakOn(config)) return 0;
  const held = new Set((await pool.query<{ kc_id: string }>("select kc_id from users where kc_id is not null")).rows.map((r) => r.kc_id));
  let removed = 0;
  for (const u of await allKcUsers(config)) {
    if (u.username.startsWith("service-account-") || held.has(u.id)) continue;
    await deleteKcUser(config, u.id);
    removed++;
  }
  return removed;
}
