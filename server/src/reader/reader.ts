import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Pool } from "pg";
import type { Entered } from "@core/actions";
import { entryKind } from "@core/catalog";
import { DOC_TYPES, type Doc, type DocType } from "@core/types";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { readBlob } from "../core/blobs";
import { compare, prefill, scalarsOf, type Reading } from "./fields";
import type { OcrConfig } from "./ocr";
import { readerSourcesHash } from "../../scripts/reader-sources.mjs";
import { readWithRules, titleIn, TURNED, Unreadable, type Scanning } from "./rules";
import type { PdfText } from "./text";
import { LEASE, whileLeased } from "../ops/lease";
import { LANES } from "../ops/jobs";
import { forCompany } from "../ops/turns";

// The reader in Sila (research/21, docs/adr/0012). Sila's own reader reads a PDF's text, or a scan's through Sila's
// OCR, by fixed rules on its server (reader/rules.ts: nothing leaves it) onto the sender's form for every type, unless
// Sila sets a type back to the background. There is no model reader (the owner, 6 December). Every document a sender
// states from an uploaded file is read in the background and compared, field by field, with what the sender stated and
// signed: that is how the reader is measured. The sender asks for the reading (Autofill) and checks every field it
// fills; one read with low confidence is marked. Readings are kept by the file's fingerprint and the reader's version,
// so a file is read once.

/**
 * The reader's version: the fingerprint of its rules' sources and of the fields each document type asks of it, never a
 * number kept by hand. A change makes a new reader, its readings made and measured from scratch (run S1: a file read
 * before a rule change kept its old reading, the hand-kept version not raised).
 */
declare const __SILA_READER_SOURCES__: string | undefined;
const sources = typeof __SILA_READER_SOURCES__ === "string" ? __SILA_READER_SOURCES__ : readerSourcesHash(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));
export const READER_VERSION = createHash("sha256").update(sources).update(JSON.stringify(DOC_TYPES.map((t) => [t, scalarsOf(t)]))).digest("hex").slice(0, 10);
export type ReaderCtx = { engine: "rules"; ocr?: OcrConfig; id: string; bar: number; min: number; checkBelow: number; pagesPerDay?: number; fetcher?: typeof fetch };

export function readerFrom(c: Config): ReaderCtx {
  // with the OCR, a scan read before as unreadable is read again: the reader's name says it reads scans
  const ocr: OcrConfig | undefined = c.READER_OCR_URL ? { url: c.READER_OCR_URL, token: c.READER_OCR_TOKEN } : c.READER_OCR === "local" ? { local: true } : undefined;
  return { engine: "rules", ocr, id: rulesId(ocr), bar: c.READER_BAR, min: c.READER_MIN, checkBelow: c.READER_CHECK_BELOW, pagesPerDay: c.READER_PAGES_PER_DAY };
}

/**
 * A file's OCR, once (audit 228 KRD-17): kept by file and reader, whatever type it is read as next and whoever asks.
 * A scan for a sender counts its pages in the sender's last day; past `pagesPerDay` the sender's further scans wait for
 * tomorrow (the form says the file couldn't be read just now, and the sender types). Sila's own measuring counts for no one.
 */
export const scanOnce = (pool: Pool, r: ReaderCtx, sha256: string, by?: string): Scanning => async (pages, run) => {
  const kept = (await pool.query<{ text: PdfText }>("select text from scans where sha256 = $1 and reader = $2", [sha256, r.id])).rows[0];
  if (kept) return kept.text;
  if (by && r.pagesPerDay) {
    const used = Number((await pool.query<{ n: string }>("select coalesce(sum(pages), 0) as n from scans where by = $1 and created_at > now() - interval '1 day'", [by])).rows[0].n);
    if (used + pages > r.pagesPerDay) throw new HttpError(429, "pages_today", "Sila has read as many scanned pages for you as it does in a day. Type this one, or try again tomorrow.");
  }
  const t = await run();
  if (t) await pool.query("insert into scans (sha256, reader, text, pages, by) values ($1, $2, $3, $4, $5) on conflict do nothing", [sha256, r.id, t, pages, by ?? null]);
  return t;
};
const rulesId = (ocr?: OcrConfig) => `rules:${READER_VERSION}${ocr ? "+ocr" : ""}`;
/** Where a type's readings go unless Sila chose: Sila's own reader onto the form, a model's to the background. */
// Autofill is on for every document type from the first document, whatever reads it: the sender checks each field
// (research/21 §4); Sila may set a type back to measuring only
const byDefault = (_r: ReaderCtx) => "prefill" as const;

type Row = { id: string; reading: Reading | null; error: string | null };

/** The file read as this type: from the readings already made, or read now (and kept). */
export async function readFile(pool: Pool, r: ReaderCtx, sha256: string, type: DocType, by?: string): Promise<Row> {
  const kept = (await pool.query<Row>("select id, reading, error from readings where sha256 = $1 and type = $2 and reader = $3", [sha256, type, r.id])).rows[0];
  if (kept) return kept;
  const file = await readBlob(pool, sha256);
  if (!file) throw new HttpError(404, "not_found");
  const id = randomUUID();
  try {
    const read = await readWithRules(type, file.bytes, r.ocr, r.fetcher, scanOnce(pool, r, sha256, by));
    await pool.query("insert into readings (id, sha256, type, reader, reading, ms, language, method) values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict do nothing", [id, sha256, type, r.id, read.reading, read.ms, read.language, read.method]);
  } catch (e) {
    // a file the reader can't take is kept as such (and not tried again); anything else is tried again later
    if (!(e instanceof Unreadable)) throw e;
    await pool.query("insert into readings (id, sha256, type, reader, error) values ($1, $2, $3, $4, $5) on conflict do nothing", [id, sha256, type, r.id, e.message]);
  }
  return (await pool.query<Row>("select id, reading, error from readings where sha256 = $1 and type = $2 and reader = $3", [sha256, type, r.id])).rows[0];
}

/** What a stored document states, in the form's terms (what the sender confirmed and signed). */
const stated = (d: Doc): Entered => ({ ...d, issuingBody: d.issuingBody?.en, pol: d.pol?.en, pod: d.pod?.en } as unknown as Entered);

/** The background job for a document just stated from a file: read the file, compare, keep the outcome. */
export async function measure(pool: Pool, r: ReaderCtx | null, docId: string): Promise<string> {
  if (!r) return "OFF";
  const d = (await pool.query<{ data: Doc }>("select data from docs where id = $1", [docId])).rows[0]?.data;
  if (!d?.file?.sha256 || !entryKind(d.type)) return "SKIP";
  const row = await readFile(pool, r, d.file.sha256, d.type);
  if (!row.reading) return "UNREADABLE";
  const o = compare(d.type, row.reading, stated(d), r.checkBelow);
  await pool.query("update readings set doc = $2, outcome = $3, agreed = $4, total = $5, compared_at = now() where id = $1", [row.id, docId, o.fields, o.agreed, o.total]);
  return `${o.agreed}/${o.total}`;
}

/** The documents of a type read in one language one way (audit 228 KRD-16): an Arabic scan apart from an English PDF. */
export type SliceStats = { language: string | null; method: string | null; documents: number; agreed: number; total: number; slipped: number; rate: number | null };
export type TypeStats = { type: string; mode: "shadow" | "prefill"; documents: number; agreed: number; total: number; slipped: number; rate: number | null; cleared: boolean; slices: SliceStats[] };

type Counted = { type: string; language: string | null; method: string | null; documents: number; agreed: number; total: number; slipped: number };
/** The readings compared, counted by type, language and method (since `since`, where given). */
async function counted(pool: Pool, reader: string, since?: string): Promise<Counted[]> {
  return (await pool.query<Counted>(
    `select type, language, method, count(*)::int as documents, coalesce(sum(agreed), 0)::int as agreed, coalesce(sum(total), 0)::int as total,
      coalesce(sum((select count(*) from jsonb_each_text(outcome) e where e.value = 'slipped')), 0)::int as slipped
      from readings where reader = $1 and compared_at is not null${since ? " and compared_at > $2" : ""} group by type, language, method order by type, language, method`,
    since ? [reader, since] : [reader])).rows;
}
const sum = (xs: Counted[]) => xs.reduce((a, x) => ({ documents: a.documents + x.documents, agreed: a.agreed + x.agreed, total: a.total + x.total, slipped: a.slipped + x.slipped }), { documents: 0, agreed: 0, total: 0, slipped: 0 });

/** How the reader performs, per document type and, within it, per language and method: documents compared, fields agreed
 * of all, and whether the type cleared the bar. */
export async function stats(pool: Pool, r: ReaderCtx | null): Promise<{ on: boolean; reader: string | null; bar: number; min: number; types: TypeStats[] }> {
  const rows = r ? await counted(pool, r.id) : [];
  const modes = new Map((await pool.query<{ type: string; mode: "shadow" | "prefill" }>("select type, mode from reader_types")).rows.map((x) => [x.type, x.mode]));
  const bar = r?.bar ?? 1, min = r?.min ?? 1;
  const types = [...new Set([...rows.map((x) => x.type), ...modes.keys()])].sort().map((type) => {
    const mine = rows.filter((x) => x.type === type), s = sum(mine);
    const rate = s.total ? s.agreed / s.total : null;
    const slices = mine.map(({ language, method, ...n }) => ({ language, method, ...n, rate: n.total ? n.agreed / n.total : null }));
    return { type, mode: modes.get(type) ?? (r ? byDefault(r) : "shadow"), ...s, rate, cleared: rate !== null && rate >= bar && s.documents >= min, slices };
  });
  return { on: !!r, reader: r?.id ?? null, bar, min, types };
}

/** Of the last week's readings, the shares of fields read as sure and corrected by their senders, by type, language and
 * method, over `limit` and on at least `fields` fields: the team is told (ops/status.ts), nothing is switched off (audit
 * 228 KRD-16, the owner). */
export async function slipping(pool: Pool, readerId: string, now: number, limit = 0.01, fields = 50): Promise<(Counted & { share: number })[]> {
  const week = new Date(now - 7 * 86_400_000).toISOString();
  return (await counted(pool, readerId, week)).filter((x) => x.total >= fields && x.slipped / x.total > limit).map((x) => ({ ...x, share: x.slipped / x.total }));
}

/** Sila sets a type back to measuring only, or onto senders' forms again (where every type starts). */
export async function setMode(pool: Pool, _r: ReaderCtx | null, type: DocType, mode: "shadow" | "prefill", by: string) {
  if (!entryKind(type)) throw new HttpError(422, "nothing_to_read");
  await pool.query("insert into reader_types (type, mode, changed_by) values ($1, $2, $3) on conflict (type) do update set mode = $2, changed_by = $3, changed_at = now()", [type, mode, by]);
}

/** Whether a type is read onto the sender's form: no reader ("off"), measured only ("shadow"), or onto it ("prefill"). */
export async function formMode(pool: Pool, r: ReaderCtx | null, type: DocType): Promise<"off" | "shadow" | "prefill"> {
  // (Sila's own rules read any type, one with no form of its own for its number and date)
  if (!r) return "off";
  const mode = (await pool.query<{ mode: string }>("select mode from reader_types where type = $1", [type])).rows[0]?.mode ?? byDefault(r);
  return mode === "prefill" ? "prefill" : "shadow";
}

/** For the sender's form: the file read as this type when the type is read onto the form; nothing otherwise. */
export async function forForm(pool: Pool, r: ReaderCtx | null, sha256: string, type: DocType, by?: string) {
  const mode = await formMode(pool, r, type);
  if (mode !== "prefill" || !r) return { mode: mode === "off" ? "off" as const : "shadow" as const };
  const row = await readFile(pool, r, sha256, type, by);
  if (!row.reading) return { mode: "prefill" as const, unreadable: true, ...(row.error === TURNED ? { turned: true } : {}) };
  // (the document's own title, for the form to say when the file names another document: rules.ts titleOf)
  // (kept with the reading since audit 228 KRD-10; a reading kept before it, from the file's own text)
  const blob = row.reading.title ? null : await readBlob(pool, sha256).catch(() => null);
  const title = row.reading.title ?? (blob ? await titleIn(blob.bytes).catch(() => undefined) : undefined);
  // (the documents the file holds, where more than one: the form says which is on which pages; rules.ts documentsIn)
  return { mode: "prefill" as const, reading: row.id, ...prefill(row.reading, r.checkBelow), ...(title ? { title } : {}), ...(row.reading.parts ? { parts: row.reading.parts } : {}),
    // (a column of figures in its goods table under a heading Sila doesn't know: the form says so; rules.ts table)
    ...(row.reading.unreadColumns?.length ? { unreadColumns: row.reading.unreadColumns.length } : {}),
    // (figures on its Arabic pages Sila couldn't read: the form says to type them; rules.ts asShown)
    ...(row.reading.unreadFigures ? { unreadFigures: true } : {}) };
}

export type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void };

/** Measure the documents that are due, one at a time, each leased while it runs. Off: they are set aside as skipped. */
export async function drainReads(pool: Pool, r: ReaderCtx | null, log: Log, max = 5): Promise<number> {
  let n = 0;
  // a read leased six times that never came back (it stopped the process each time) is set aside, not tried forever
  await pool.query("update outbox set status = 'failed', last_error = 'the read stopped before it finished, six times' where kind = 'reader' and status = 'working' and attempts >= 6 and next_at <= now()");
  // (a file's kept OCR goes a week on: what it was read as stays in readings; scanOnce)
  await pool.query("delete from scans where created_at < now() - interval '7 days'");
  for (; n < max; n++) {
    // (Sila's own measuring waits for what a sender is waiting on: a file read for a form, a set to download; audit 228
    // KRD-17. The worker's tick brings it back.)
    // (a document read for a form or a declaration's number waits on nothing of Sila's own: ops/jobs.ts LANES)
    if ((await pool.query("select 1 from outbox where kind = 'job' and status = 'pending' and next_at <= now() and payload->>'job' = any($1) limit 1", [LANES.read])).rowCount) break;
    // (fair between companies, as the worker's jobs are, audit run 2 t8-03: the first waiting document of every company
    // before anyone's second, among firsts the company served longest ago; a document queued before companies were
    // named is its own)
    const row = (await pool.query<{ id: number; ref: string; attempts: number; queue: string }>(
      `with waiting as (select id, next_at, coalesce(payload->>'org', id::text) as c, row_number() over (partition by coalesce(payload->>'org', id::text) order by id) as k
          from outbox where kind = 'reader' and status in ('pending', 'working') and attempts < 6),
        served as (select coalesce(payload->>'org', id::text) as c, max(case when status = 'working' then now() else sent_at end) as at
          from outbox where kind = 'reader' and status in ('working', 'sent', 'skipped', 'failed') group by 1)
      update outbox set status = 'working', attempts = attempts + 1, next_at = ${LEASE}
        where id = (select o.id from outbox o join waiting using (id) left join served using (c) where waiting.next_at <= now()
          order by waiting.k, served.at nulls first, o.id limit 1 for update of o skip locked)
        returning id, ref, attempts, coalesce(payload->>'org', id::text) as queue`)).rows[0];
    if (!row) break;
    try {
      // (held while it runs, a minute at a time: ops/lease.ts, FB-109; as its company's work, in that company's turns of
      // the OCR: ops/turns.ts)
      const code = await whileLeased(pool, row.id, () => forCompany(row.queue, () => measure(pool, r, row.ref)));
      await pool.query("update outbox set status = $2, sent_at = now(), last_error = null, payload = payload || $3 where id = $1", [row.id, code === "OFF" ? "skipped" : "sent", { code }]);
      if (code !== "OFF") log.info({ doc: row.ref, code }, "reader");
    } catch (e) {
      const msg = String((e as Error).message).slice(0, 500);
      await pool.query("update outbox set status = $2, last_error = $3, next_at = now() + ($4 || ' seconds')::interval where id = $1", [row.id, row.attempts >= 6 ? "failed" : "pending", msg, String(Math.min(3600, 2 ** row.attempts * 30))]);
      log.warn({ doc: row.ref, err: msg, attempts: row.attempts }, "reader");
    }
  }
  return n;
}
