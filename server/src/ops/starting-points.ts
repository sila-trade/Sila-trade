import type { Pool, PoolClient } from "pg";
import type { Config } from "../config";
import { allKcUsers, deleteKcUser } from "../auth/kc-admin";
import { keycloakOn } from "../auth/accounts";
import { COLLS } from "../core/rows";
import { REAL_GOV_PERSON, REAL_ORG } from "../core/world";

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
    "select tablename from pg_tables where schemaname = $1 and tablename not like 'ref\\_tariff\\_%' and tablename not in ('sila_starting_points', 'sila_simulation', 'sessions', '_sequences') order by tablename", [schema]);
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
 * What a reset keeps: the real world's part of the state (core/world.ts) is no part of the simulation. Their own histories in the evidence ledger (each real company's, and each file a real importer
 * opened), every row those histories record, as it is now, and what the ledger doesn't hold: their accounts and
 * passkeys, sign-in and invitation links, signatures, keys on the chain, the files' bytes, screening and registry
 * checks, and e-mail still to go out. Copied aside before the tables are cleared; `putBack` returns them after.
 */
const KEPT = "keep__";
/** The append-only evidence: its guards refuse a truncate, a delete or a change outside a reset. */
export const GUARDED = ["audit", "ledger_events", "ledger_batches", "signatures"];
async function keepReal(c: PoolClient): Promise<string[]> {
  // no real world before the rule came in: then the whole state is the simulation's
  if (!(await c.query("select 1 from pg_tables where schemaname = 'public' and tablename = 'sila_simulation'")).rowCount) return [];
  await c.query(`create temp table real_orgs on commit drop as select id from orgs where ${REAL_ORG()}`);
  // real officers at customs and the agencies, and Sila's own people whenever they were added (one removed stays removed)
  await c.query(`create temp table real_people on commit drop as select id from people where ${REAL_GOV_PERSON()}
    or org in (select id from orgs where kind = 'operator')`);
  if (!(await c.query("select 1 from real_orgs union all select 1 from real_people limit 1")).rowCount) return [];
  await c.query("create temp table real_files on commit drop as select id from shipments where importer in (select id from real_orgs)");
  // Sila's own history too: its rules and its decisions on companies are no part of the simulation
  await c.query(`create temp table real_chains on commit drop as select 'org:' || id as chain from real_orgs union select 'file:' || id from real_files
    union select 'org:' || id from orgs where kind = 'operator'`);
  // every row the real histories record, by its last word on it
  await c.query(`create temp table real_rows on commit drop as
    select distinct on (r->>'t', r->>'id') r->>'t' as t, r->>'id' as id, r->>'op' as op
      from ledger_events e, jsonb_array_elements(e.body->'rows') r where e.chain in (select chain from real_chains) order by r->>'t', r->>'id', e.seq desc`);
  const kept: string[] = [];
  const keep = async (table: string, where: string) => {
    await c.query(`create temp table ${KEPT}${table} on commit drop as select * from public.${ident(table)} where ${where}`);
    kept.push(table);
  };
  const recorded = (t: string) => `id in (select id from real_rows where t = '${t}' and op <> 'delete')`;
  // what the ledger holds: the real histories, and the rows they record or that are the real companies' own
  await keep("ledger_events", "chain in (select chain from real_chains)");
  await keep("ledger_heads", "chain in (select chain from real_chains)");
  const own: Record<string, string> = {
    orgs: "id in (select id from real_orgs)",
    people: "org in (select id from real_orgs) or id in (select id from real_people)",
    shipments: "id in (select id from real_files)",
    docs: "shipment in (select id from real_files) or (shipment is null and (submitted_by in (select id from real_orgs) or data->>'issuer' in (select id from real_orgs) or data->>'holder' in (select id from real_orgs)))",
    papers: "org in (select id from real_orgs)",
    mandates: "importer in (select id from real_orgs) and broker in (select id from real_orgs)",
    requests: "shipment in (select id from real_files)",
    verifications: "org in (select id from real_orgs)",
    reviews: "shipment in (select id from real_files)",
    bank_sets: "shipment in (select id from real_files)",
    notices: "org in (select id from real_orgs)",
    messages: "shipment in (select id from real_files) or (from_org in (select id from real_orgs) and to_org in (select id from real_orgs))",
    mails: "shipment in (select id from real_files) or (shipment is null and to_org in (select id from real_orgs))",
    // with Sila's own trail: seat openings, resets, its decisions
    audit: "org in (select id from real_orgs) or org in (select id from orgs where kind = 'operator')",
    // Sila's rules, the posts' settings and the regulation changes are the real world's, whoever changed them
    rules: "true",
    posts: "true",
    reg_changes: "true",
  };
  for (const coll of COLLS) await keep(coll.table, [own[coll.table], recorded(coll.table)].filter(Boolean).map((w) => `(${w})`).join(" or "));
  // what the ledger doesn't hold
  await keep("users", "id in (select user_id from keep__people where user_id is not null)");
  await keep("passkeys", "user_id in (select id from keep__users)");
  await keep("auth_tokens", "user_id in (select id from keep__users) or person in (select id from keep__people) or data->>'org' in (select id from real_orgs)");
  await keep("signatures", "user_id in (select id from keep__users) or org in (select id from real_orgs)");
  await keep("commands", "org in (select id from real_orgs) or org in (select id from orgs where kind = 'operator') or user_id in (select user_id from keep__people where user_id is not null and org in (select id from orgs where kind = 'operator'))");
  // what the simulation never owns: partner platforms and their keys, eBLs on their way, Sila's settings and sources
  for (const t of ["dcsa_partners", "dcsa_envelopes", "dcsa_requests", "settings", "reg_sources"]) await keep(t, "true");
  await keep("chain_companies", "org in (select id from real_orgs)");
  await keep("chain_keys", "org in (select id from real_orgs)");
  await keep("chain_acts", "from_org in (select id from real_orgs) or shipment in (select id from real_files)");
  await keep("chain_tokens", "from_org in (select id from real_orgs) or to_org in (select id from real_orgs)");
  await keep("chain_files", "shipment in (select id from real_files)");
  for (const t of ["diligence_runs", "registry_watch", "screened", "sanction_hits"]) await keep(t, "org in (select id from real_orgs)");
  await keep("readings", "doc in (select id from keep__docs)");
  await keep("blobs", "sha256 in (select blob from keep__docs where blob is not null) or sha256 in (select data->'file'->>'sha256' from keep__docs) or created_by in (select id from real_orgs) or created_by in (select id from keep__people)");
  await keep("blob_chunks", "sha256 in (select sha256 from keep__blobs)");
  await keep("blob_uploads", "sha256 in (select sha256 from keep__blobs)");
  await keep("outbox", "(kind = 'mail' and ref in (select id from keep__mails)) or (kind = 'account' and lower(payload->>'to') in (select lower(email) from keep__people where email is not null)) or kind in ('pint', 'dcsa')");
  return kept;
}

/** The real companies' rows, back over what the start holds of them; their histories re-batched where their batch went. */
async function putBack(c: PoolClient, kept: string[]) {
  for (const table of kept) {
    const pk = (await c.query<{ col: string }>(
      `select a.attname as col from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
        where i.indrelid = $1::regclass and i.indisprimary`, [`public.${table}`])).rows.map((r) => ident(r.col));
    if (pk.length) await c.query(`delete from public.${ident(table)} p using ${KEPT}${table} k where ${pk.map((k) => `p.${k} = k.${k}`).join(" and ")}`);
    await c.query(`insert into public.${ident(table)} select * from ${KEPT}${table}`);
  }
  if (!kept.length) return;
  // a batch built since the start is gone: its real events wait for the next batch
  await c.query("update ledger_events set batch = null, leaf = null where batch is not null and batch not in (select n from ledger_batches)");
  // the counters move past the rows that came back
  for (const s of (await c.query<{ t: string; col: string; seq: string }>(
    `select table_name as t, column_name as col, pg_get_serial_sequence('public.' || quote_ident(table_name), column_name) as seq
       from information_schema.columns where table_schema = 'public' and column_default like 'nextval%'`)).rows) {
    if (!s.seq || !kept.includes(s.t)) continue;
    await c.query(`select setval($1, m) from (select max(${ident(s.col)}) as m from public.${ident(s.t)}) x where m is not null and m > (select last_value from ${s.seq})`, [s.seq]);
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
    const kept = await keepReal(c);
    // the evidence refuses being emptied or changed any other way: its guards are lifted inside this transaction only
    const guarded = GUARDED.filter((t) => tables.includes(t));
    for (const t of guarded) await c.query(`alter table public.${ident(t)} disable trigger user`);
    if (tables.length) await c.query(`truncate ${tables.map((t) => `public.${ident(t)}`).join(", ")} restart identity`);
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
    await putBack(c, kept);
    for (const t of guarded) await c.query(`alter table public.${ident(t)} enable trigger user`);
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
