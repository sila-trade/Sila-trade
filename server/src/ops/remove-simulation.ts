import type { Pool } from "pg";
import type { Config } from "../config";
import { keycloakOn } from "../auth/accounts";
import { deleteKcUser } from "../auth/kc-admin";
import type { Change } from "../core/persist";
import { COLLS } from "../core/rows";
import { REAL_GOV_PERSON, REAL_ORG } from "../core/world";
import { tx, type Q } from "../db/q";
import { appendEvents } from "../ledger/events";

// The workflow simulation taken out of Sila for good (docs/adr/0017, superseded): its companies, their people, the
// simulation's officers at customs and the agencies, the files its importers opened, and everything those brought in:
// documents, papers, appointments, links, notices, e-mails, messages, sign-ins and bytes. Only what is the simulation's
// goes; everything else stays as it is (the real companies, their files, the real officers, Sila's own people, its rules
// and reference data). The append-only evidence stays too: the ledger (each row it records goes with an event that says
// so, in the history it belongs to, so every history still checks out and no proof given for a real file changes), the
// log and the signatures. A body's log lists what its own people did, so the simulation's officers' lines drop out of
// sight with them.

const SIMULATION = "simulation";
type Row = { id: string; data: unknown };
export type Removal = {
  orgs: { id: string; name: string; kind: string }[];
  people: { id: string; name: string; org: string }[];
  files: string[];
  /** rows taken out, by table */
  counts: Record<string, number>;
  /** ledger events written for them */
  events: number;
  /** what would tie the real world to the simulation: any of these stops the removal */
  anomalies: string[];
  startingPoints: string[];
  signInsRemoved: number;
};

class DryRun extends Error { constructor(public report: Removal) { super("dry run"); } }

/** What the simulation brought in, as temporary tables of ids (core/world.ts decides what is real). */
async function mark(q: Q) {
  await q.query(`create temp table sim_orgs on commit drop as select id from orgs where kind not in ('customs', 'agency', 'operator') and not ${REAL_ORG()}`);
  await q.query("create temp table gov_orgs on commit drop as select id from orgs where kind in ('customs', 'agency')");
  await q.query("create temp table sila_orgs on commit drop as select id from orgs where kind = 'operator'");
  await q.query(`create temp table sim_people on commit drop as select id from people where org in (select id from sim_orgs)
    or (org in (select id from gov_orgs) and not ${REAL_GOV_PERSON()})`);
  await q.query("create temp table sim_files on commit drop as select id from shipments where importer in (select id from sim_orgs)");
}

/** The rows each ledger-recorded table loses (a WHERE over the table's own columns). */
const WHERE: Record<string, string> = {
  orgs: "id in (select id from sim_orgs)",
  people: "id in (select id from sim_people)",
  shipments: "id in (select id from sim_files)",
  docs: `shipment in (select id from sim_files) or (shipment is null and (submitted_by in (select id from sim_orgs) or data->>'issuer' in (select id from sim_orgs)
    or data->>'holder' in (select id from sim_orgs) or data->'ebl'->>'holder' in (select id from sim_orgs)))`,
  papers: "org in (select id from sim_orgs)",
  mandates: "importer in (select id from sim_orgs) or broker in (select id from sim_orgs)",
  requests: "shipment in (select id from sim_files) or from_org in (select id from sim_orgs) or to_org in (select id from sim_orgs)",
  verifications: "org in (select id from sim_orgs) or data->>'person' in (select id from sim_people)",
  reviews: "shipment in (select id from sim_files)",
  bank_sets: "shipment in (select id from sim_files) or org in (select id from sim_orgs)",
  measures: "data->>'by' in (select id from sim_people)",
  // at customs, an agency or Sila: the notices about the simulation's files or companies, or for its officers
  notices: `org in (select id from sim_orgs) or person in (select id from sim_people) or data->>'sim' = 'true'
    or (org in (select id from gov_orgs union select id from sila_orgs) and (data->>'file' in (select id from sim_files)
      or substring(data->>'href' from '[?&]id=([^&#]+)') in (select id from sim_files union select id from sim_orgs)))`,
  messages: "shipment in (select id from sim_files) or from_org in (select id from sim_orgs) or to_org in (select id from sim_orgs)",
  mails: `shipment in (select id from sim_files) or to_org in (select id from sim_orgs) or data->>'person' in (select id from sim_people)
    or (to_org in (select id from sila_orgs) and substring(data->>'href' from '[?&]id=([^&#]+)') in (select id from sim_files union select id from sim_orgs))`,
};

/** Anything real that points at the simulation: the worlds never deal with each other, so this should find nothing. */
async function anomalies(q: Q): Promise<string[]> {
  const out: string[] = [];
  const found = async (what: string, sql: string) => { for (const r of (await q.query<{ id: string }>(sql)).rows) out.push(`${what}: ${r.id}`); };
  await found("real file with a party of the simulation", "select id from shipments where id not in (select id from sim_files) and parties && (select array_agg(id) from sim_orgs)");
  await found("real file's document sent by the simulation", "select id from docs where shipment is not null and shipment not in (select id from sim_files) and submitted_by in (select id from sim_orgs)");
  await found("simulation file of a real importer", "select id from shipments where id in (select id from sim_files) and importer not in (select id from sim_orgs)");
  await found("real company's appointment with the simulation", "select id from mandates where (importer in (select id from sim_orgs)) <> (broker in (select id from sim_orgs))");
  return out;
}

export async function removeSimulation(pool: Pool, config: Config, o: { by: { org: string; person: string }; dryRun?: boolean }): Promise<Removal> {
  // no workflow simulation was ever started here: nothing is its
  if (!(await pool.query("select 1 from pg_tables where schemaname = 'public' and tablename = 'sila_simulation'")).rowCount) throw new Error("no_simulation");
  let kcIds: string[] = [];
  let report: Removal;
  try {
    report = await tx(pool, async (q) => {
      await mark(q);
      const r: Removal = { orgs: [], people: [], files: [], counts: {}, events: 0, anomalies: await anomalies(q), startingPoints: [], signInsRemoved: 0 };
      r.orgs = (await q.query<{ id: string; name: string; kind: string }>("select id, data->'name'->>'en' as name, kind from orgs where id in (select id from sim_orgs) order by id")).rows;
      r.people = (await q.query<{ id: string; name: string; org: string }>("select id, data->'name'->>'en' as name, org from people where id in (select id from sim_people) order by org, id")).rows;
      r.files = (await q.query<{ id: string }>("select id from sim_files order by id")).rows.map((x) => x.id);
      if ((await q.query("select 1 from pg_tables where schemaname = 'public' and tablename = 'sila_starting_points'")).rowCount)
        r.startingPoints = (await q.query<{ id: string }>("select id from sila_starting_points order by id")).rows.map((x) => x.id);
      if (r.anomalies.length) throw new DryRun(r);

      // the ledger first: one event per history, each row it loses recorded as deleted
      const changes: Change[] = [];
      const ids: Record<string, string[]> = {};
      for (const coll of COLLS) {
        const where = WHERE[coll.table];
        if (!where) continue;
        const rows = (await q.query<Row>(`select id, data from ${coll.table} where ${where}`)).rows;
        ids[coll.table] = rows.map((x) => x.id);
        r.counts[coll.table] = rows.length;
        for (const x of rows) changes.push({ table: coll.table, id: x.id, op: "delete", was: x.data });
      }
      if (changes.length) r.events = (await appendEvents(q, { at: new Date().toISOString(), cmd: "removeSimulation", by: { ...o.by, via: "system" }, changes })).length;
      // their sign-ins (an account goes only when nobody else's seat is on it) and addresses, before their people go
      const users = (await q.query<{ id: string; kc_id: string | null }>(`select id, kc_id from users where id in (select user_id from people where id = any($1) and user_id is not null)
        and id not in (select user_id from people where user_id is not null and not (id = any($1)))`, [ids.people ?? []])).rows;
      const emails = (await q.query<{ e: string }>(`select distinct lower(email) as e from people where id = any($1) and email is not null
        and lower(email) not in (select lower(email) from people where email is not null and not (id = any($1)))`, [ids.people ?? []])).rows.map((x) => x.e);
      for (const [table, list] of Object.entries(ids)) if (list.length) await q.query(`delete from ${table} where id = any($1)`, [list]);

      // what the ledger doesn't hold
      const userIds = users.map((u) => u.id);
      kcIds = users.map((u) => u.kc_id).filter((x): x is string => !!x);
      const del = async (table: string, where: string, params: unknown[] = []) => { r.counts[table] = (await q.query(`delete from ${table} where ${where}`, params)).rowCount ?? 0; };
      // an admin working in one of the simulation's seats goes back to their own
      await q.query(`update sessions set sandbox_by = null, person = (select p.id from people p where p.user_id = sessions.user_id and not p."left" order by p.id limit 1)
        where person = any($1)`, [ids.people ?? []]);
      await del("sessions", "user_id = any($1::uuid[])", [userIds]);
      await del("passkeys", "user_id = any($1::uuid[])", [userIds]);
      await del("oidc_flows", "user_id = any($1::uuid[])", [userIds]);
      await del("auth_tokens", "user_id = any($1::uuid[]) or person = any($2) or data->>'org' in (select id from sim_orgs)", [userIds, ids.people ?? []]);
      await del("users", "id = any($1::uuid[])", [userIds]);
      // e-mail to the simulation still to go
      await del("outbox", `status not in ('sent', 'skipped') and ((kind = 'mail' and ref = any($1)) or (kind = 'account' and lower(coalesce(payload->'rendered'->>'to', payload->>'to')) = any($2)))`,
        [ids.mails ?? [], emails]);
      // what Sila read from its documents, and the documents' bytes nothing kept uses
      await del("readings", "doc = any($1)", [ids.docs ?? []]);
      await q.query(`create temp table gone_blobs on commit drop as select sha256 from blobs b where (created_by in (select id from sim_orgs) or created_by = any($1)
          or sha256 in (select data->'file'->>'sha256' from jsonb_array_elements($2::jsonb) as d(data)))
        and not exists (select 1 from docs d where d.blob = b.sha256 or d.data->'file'->>'sha256' = b.sha256)
        and not exists (select 1 from bank_sets x where strpos(x.data::text, b.sha256) > 0)
        and not exists (select 1 from briefs x where strpos(x.data::text, b.sha256) > 0)
        and not exists (select 1 from papers x where strpos(x.data::text, b.sha256) > 0)`,
        [ids.people ?? [], JSON.stringify(changes.filter((c) => c.table === "docs").map((c) => c.was))]);
      await del("blob_chunks", "sha256 in (select sha256 from gone_blobs)");
      await del("blob_uploads", "sha256 in (select sha256 from gone_blobs)");
      await del("blobs", "sha256 in (select sha256 from gone_blobs)");
      // the chain plug-in's records, the checks run on its companies
      await del("chain_tokens", "from_org in (select id from sim_orgs) or to_org in (select id from sim_orgs)");
      await del("chain_acts", "from_org in (select id from sim_orgs) or shipment in (select id from sim_files)");
      await del("chain_files", "shipment in (select id from sim_files)");
      await del("chain_keys", "org in (select id from sim_orgs) or person = any($1)", [ids.people ?? []]);
      await del("chain_companies", "org in (select id from sim_orgs)");
      for (const t of ["diligence_runs", "registry_watch", "screened", "sanction_hits"]) await del(t, "org in (select id from sim_orgs)");
      // its start, saved for resets
      if (r.startingPoints.includes(SIMULATION)) {
        await q.query(`drop schema if exists sp_${SIMULATION} cascade`);
        await q.query("delete from sila_starting_points where id = $1", [SIMULATION]);
      }
      if (o.dryRun) throw new DryRun(r);
      return r;
    });
  } catch (e) {
    if (e instanceof DryRun) return e.report;
    throw e;
  }
  // the simulation's sign-ins at Keycloak, once the database no longer holds them
  if (keycloakOn(config)) for (const id of kcIds) { await deleteKcUser(config, id).catch(() => {}); report.signInsRemoved++; }
  return report;
}
