import type { Pool } from "pg";
import { destroyOldKeys } from "../auth/yearly";
import type { Change } from "../core/persist";
import { tx } from "../db/q";
import { appendEvents } from "../ledger/events";
import { OPERATOR } from "@core/gov";
import { IDLE_GRACE_DAYS } from "@core/actions";
import { queuePages } from "./pages";

// How long Sila keeps what (OD-73, the owner's answer of 6 December; counsel to confirm the periods against the
// Commercial Law, Decree-Law 68/1980 Art. 32, and the AML Law 106/2013 Art. 11): trade records 10 years after the file
// closes; personal data in the command log and signature metadata 5 years, then erased by destroying its key; the
// e-mails Sila wrote 12 months; suggestions sent from Sila's screens 5 years. The privacy notice says the same
// (docs/compliance/isms/privacy.md). Run with the other sweeps.

export const KEPT = { mailMonths: 12, personalYears: 5, tradeYears: 10, suggestionYears: 5, screeningYears: 5 } as const;

/** Where the last sweep's outcome is kept (settings), for the status page (ops/status.ts retentionCheck). */
export const RETENTION_LAST = "retention_last";
export type RetentionRun = { at: string; errors: { part: string; error: string }[] };

/**
 * What is past its period, gone: the e-mails Sila wrote, the suggestions, the years' keys, and ended files. Each part
 * runs on its own, so one that fails leaves the others done, and the run is recorded with what failed: a sweep failing
 * in silence would keep everything for ever (audit SC-02).
 */
export async function sweepRetention(pool: Pool, now = new Date()): Promise<{ mails: number; suggestions: number; screening: number; keys: string[]; files: string[]; errors: RetentionRun["errors"] }> {
  const errors: RetentionRun["errors"] = [];
  const part = async <T>(name: string, f: () => Promise<T>, none: T): Promise<T> => { try { return await f(); } catch (e) { errors.push({ part: name, error: (e as Error).message }); return none; } };
  // (each e-mail's row deleted with a ledger event saying so, as a file's rows are: a row gone without one reads as
  // tampering to the ledger check, audit SC-04)
  const mails = await part("mails", () => tx(pool, async (q) => {
    const rows = (await q.query<{ id: string; data: unknown }>("select id, data from mails where at < now() - make_interval(months => $1)", [KEPT.mailMonths])).rows;
    if (!rows.length) return 0;
    await appendEvents(q, { at: now.toISOString(), cmd: "sweepMails", by: { org: OPERATOR, person: "", via: "system" }, changes: rows.map((r) => ({ table: "mails", id: r.id, op: "delete" as const, was: r.data })) });
    await q.query("delete from mails where id = any($1)", [rows.map((r) => r.id)]);
    return rows.length;
  }), 0);
  const suggestions = await part("suggestions", async () => (await pool.query("delete from suggestions where at < now() - make_interval(years => $1)", [KEPT.suggestionYears])).rowCount ?? 0, 0);
  // sanctions screening and due diligence: five years after the business relationship ends or the transaction (Law
  // 106/2013 Art. 11(a); privacy.md): a company Sila removed five years ago, and one without an account (a supplier, a
  // line, a bank on a request link) on no file changed in five years, its transactions being its files (round 2 FB-106)
  const screening = await part("screening", () => tx(pool, async (q) => {
    const cutoff = "$1::timestamptz - make_interval(years => $2)";
    const gone = `org in (select o.id from orgs o where (o.data->'removed'->>'at')::timestamptz < ${cutoff}
      or (not o.member and o.data->'removed' is null and o.created_at < ${cutoff} and not exists (select 1 from shipments s where s.updated_at >= ${cutoff}
        and (o.id in (s.importer, s.exporter, s.broker, s.forwarder, s.agent) or strpos(s.data::text, '"' || o.id || '"') > 0))))`;
    let n = 0;
    for (const t of ["sanction_hits", "screened", "diligence_runs"]) n += (await q.query(`delete from ${t} where ${gone}`, [now.toISOString(), KEPT.screeningYears])).rowCount ?? 0;
    return n;
  }), 0);
  // personal data in the command log and signatures: each year's key destroyed once it is past its five years
  const keys = await part("keys", () => destroyOldKeys(pool, now), [] as string[]);
  // the files nothing was done on for IDLE_MONTHS, with no declaration: closed, their parties told (audit 228 KBS-10)
  await part("idle", () => queuePages(pool, { command: "closeIdleFiles", args: [], where: "idle", key: `idle-files:${now.toISOString().slice(0, 10)}` }), undefined);
  // the brokers named for a file that didn't register in time: that party names another (decision 9)
  await part("named", () => queuePages(pool, { command: "lapseNamedBrokers", args: [], where: "named", key: `named-brokers:${now.toISOString().slice(0, 10)}` }), undefined);
  // trade records: ten years after the file closes; a file Sila closed for nothing done on it, IDLE_GRACE_DAYS after
  const files = await part("files", () => endFiles(pool, now), [] as string[]);
  const run: RetentionRun = { at: now.toISOString(), errors };
  await pool.query("insert into settings (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value, updated_at = now()", [RETENTION_LAST, run]);
  return { mails, suggestions, screening, keys, files, errors };
}

/**
 * A file closes when its declaration is filed (approved, where the filing isn't recorded) or it is cancelled; its trade
 * records end ten years after that and after its last change, whichever is later. Each row goes with a ledger event
 * saying so (the ledger keeps hashes only), with its readings, its stored files nothing else uses, the e-mails about it
 * and its marks on the public chain. Which files ended.
 */
const ENDED = `select id from shipments where (updated_at < $1::timestamptz - make_interval(years => $2) and coalesce(
    data->'cancelled'->>'at', data->'declaration'->>'filedAt', data->'declaration'->>'approvedAt')::timestamptz < $1::timestamptz - make_interval(years => $2))
  or (data->'cancelled'->>'idle' = 'true' and updated_at < $1::timestamptz - make_interval(days => $3)
    and (data->'cancelled'->>'at')::timestamptz < $1::timestamptz - make_interval(days => $3))`;
/** The rows of the ledger-recorded tables an ended file takes with it. */
const OF_FILE: [string, string][] = [
  ["shipments", "id in (select id from ended_files)"],
  ["docs", "shipment in (select id from ended_files)"],
  ["requests", "shipment in (select id from ended_files)"],
  ["reviews", "shipment in (select id from ended_files)"],
  ["bank_sets", "shipment in (select id from ended_files)"],
  ["messages", "shipment in (select id from ended_files)"],
  ["mails", "shipment in (select id from ended_files)"],
  ["notices", "substring(data->>'href' from '[?&]id=([^&#]+)') in (select id from ended_files)"],
  // (who did what on it: the audit lines that name the file, exactly; audit SC-05)
  ["audit", `exists (select 1 from ended_files e where audit.data::text ~ (e.id || '(?![0-9])'))`],
];

export async function endFiles(pool: Pool, now = new Date()): Promise<string[]> {
  return tx(pool, async (q) => {
    // (the audit log and the signatures are kept against any change, but not past their file's ten years: this
    // transaction alone may delete their rows, migration 0044; audit SC-05)
    await q.query("select set_config('sila.retention', 'on', true)");
    await q.query(`create temp table ended_files on commit drop as ${ENDED}`, [now.toISOString(), KEPT.tradeYears, IDLE_GRACE_DAYS]);
    const files = (await q.query<{ id: string }>("select id from ended_files order by id")).rows.map((r) => r.id);
    if (!files.length) return [];
    const changes: Change[] = [], ids: Record<string, string[]> = {};
    for (const [table, where] of OF_FILE) {
      const rows = (await q.query<{ id: string; data: unknown }>(`select id, data from ${table} where ${where}`)).rows;
      ids[table] = rows.map((r) => r.id);
      for (const r of rows) changes.push({ table, id: r.id, op: "delete", was: r.data });
    }
    await appendEvents(q, { at: now.toISOString(), cmd: "endFiles", by: { org: OPERATOR, person: "", via: "system" }, changes });
    const docs = changes.filter((c) => c.table === "docs").map((c) => c.was);
    for (const [table, list] of Object.entries(ids)) if (list.length) await q.query(`delete from ${table} where id = any($1)`, [list]);
    // what the ledger doesn't hold: the readings, the bytes nothing else uses, the record of sending the e-mails, the chain's marks
    await q.query("delete from readings where doc = any($1)", [ids.docs ?? []]);
    await q.query(`create temp table ended_blobs on commit drop as select sha256 from blobs b
        where sha256 in (select data->'file'->>'sha256' from jsonb_array_elements($1::jsonb) as d(data) union select data->>'blob' from jsonb_array_elements($1::jsonb) as d(data))
          and not exists (select 1 from docs d where d.blob = b.sha256 or d.data->'file'->>'sha256' = b.sha256)
          and not exists (select 1 from papers x where strpos(x.data::text, b.sha256) > 0)
          and not exists (select 1 from bank_sets x where strpos(x.data::text, b.sha256) > 0)
          and not exists (select 1 from briefs x where strpos(x.data::text, b.sha256) > 0)`, [JSON.stringify(docs)]);
    for (const t of ["readings", "blob_chunks", "blob_uploads", "blobs"]) await q.query(`delete from ${t} where sha256 in (select sha256 from ended_blobs)`);
    await q.query("delete from outbox where kind = 'mail' and ref = any($1)", [ids.mails ?? []]);
    await q.query("delete from chain_acts where shipment = any($1)", [files]);
    await q.query("delete from chain_files where shipment = any($1)", [files]);
    // what was signed on the file: the statements that name it, with their evidence (the ledger keeps their hashes
    // only; the owner, 7 December, round 1, Q5)
    await q.query(`delete from signatures where exists (select 1 from ended_files e where signatures.title ~ (e.id || '(?![0-9])') or signatures.fields::text ~ (e.id || '(?![0-9])'))`);
    return files;
  });
}
