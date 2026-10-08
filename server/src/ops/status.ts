import type { Pool } from "pg";
import type { Config } from "../config";
import { rulesDrift } from "../reference/rules";
import { SOURCES } from "../regulation/sources";

// Whether the background work is keeping up: e-mail, eBL transfers and readings waiting in the outbox, the ledger's
// batches and anchors, the sanctions lists, the valuation benchmarks, the government sources and the registry watch. For Sila's admin (`GET /api/ops`) and for an
// uptime monitor (`GET /api/health?deep=1` answers 503 when something is stuck).

export type Check = { name: string; ok: boolean; detail: string };
export type Jobs = { anchoring: boolean; screening: boolean; benchmarks: boolean; fx?: boolean; screeningHours: number; regulationHours?: number; registryHours?: number; diligenceDays?: number };

const ago = (iso: string | null | undefined) => (iso ? Math.round((Date.now() - Date.parse(iso)) / 60_000) : null);
const mins = (m: number | null) => (m === null ? "never" : m < 90 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`);

export async function opsStatus(pool: Pool, config: Config, jobs: Jobs) {
  const checks: Check[] = [];

  // the outbox: anything due for more than a quarter of an hour means a worker isn't draining it
  const box = (await pool.query<{ kind: string; status: string; n: number; due: string | null }>(
    "select kind, status, count(*)::int as n, min(next_at) filter (where status in ('pending', 'working')) as due from outbox where status in ('pending', 'working', 'failed') group by kind, status")).rows;
  for (const kind of [...new Set(box.map((r) => r.kind))].sort()) {
    const waiting = box.filter((r) => r.kind === kind && r.status !== "failed");
    const failed = box.find((r) => r.kind === kind && r.status === "failed")?.n ?? 0;
    const due = waiting.map((r) => r.due).filter(Boolean).sort()[0] ?? null;
    const late = due ? ago(due)! : 0;
    checks.push({ name: `outbox:${kind}`, ok: late < 15, detail: `${waiting.reduce((n, r) => n + r.n, 0)} waiting${due ? `, oldest due ${mins(late)}` : ""}${failed ? `, ${failed} failed for good` : ""}` });
  }

  // the ledger: events wait for a batch at most a few batch intervals; a batch waits for its anchor a few intervals
  if (config.LEDGER_BATCH_SECONDS > 0) {
    const e = (await pool.query<{ n: number; oldest: string | null }>("select count(*)::int as n, min(at) as oldest from ledger_events where batch is null")).rows[0];
    const late = ago(e.oldest) ?? 0;
    checks.push({ name: "ledger:batches", ok: late * 60 < 3 * config.LEDGER_BATCH_SECONDS + 300, detail: `${e.n} events waiting${e.oldest ? `, oldest from ${mins(late)}` : ""}` });
  }
  if (jobs.anchoring) {
    const b = (await pool.query<{ n: number; oldest: string | null; last: string | null }>(
      "select count(*) filter (where state <> 'anchored')::int as n, min(built_at) filter (where state <> 'anchored') as oldest, max(anchored_at) as last from ledger_batches")).rows[0];
    const late = ago(b.oldest) ?? 0;
    checks.push({ name: "ledger:anchors", ok: late * 60 < 3 * config.ANCHOR_INTERVAL_SECONDS + 600, detail: `${b.n} batches waiting for their anchor${b.oldest ? `, oldest built ${mins(late)}` : ""}; last anchored ${mins(ago(b.last))}` });
  }

  // the sanctions lists: each checked within twice its interval, without an error
  if (jobs.screening) {
    const lists = (await pool.query<{ id: string; checked_at: string | null; error: string | null }>("select id, checked_at, error from sanction_lists order by id")).rows;
    for (const id of ["un", "eu", "ofac", "uk", "us"]) {
      const l = lists.find((x) => x.id === id);
      const m = ago(l?.checked_at);
      checks.push({ name: `sanctions:${id}`, ok: m !== null && m < 2 * 60 * jobs.screeningHours && !l?.error, detail: `checked ${mins(m)}${l?.error ? `; last fetch failed: ${l.error}` : ""}` });
    }
  }
  if (jobs.benchmarks) {
    const b = (await pool.query<{ n: number; failed: number; none: number }>("select count(*)::int as n, count(*) filter (where error is not null)::int as failed, count(*) filter (where usd_kg is null and error is null)::int as none from ref_benchmarks")).rows[0];
    checks.push({ name: "benchmarks", ok: true, detail: `${b.n - b.failed - b.none} products and origins with a benchmark, ${b.none} with none on Comtrade, ${b.failed} to try again` });
  }
  // the exchange rates: the bank publishes on working days, so a table older than four days means the fetch is failing
  if (jobs.fx) {
    const r = (await pool.query<{ day: string | null; at: string | null; n: number }>("select max(day) as day, max(fetched_at) as at, count(*) filter (where day = (select max(day) from ref_fx_rates))::int as n from ref_fx_rates")).rows[0];
    const old = r.day ? Math.round((Date.now() - Date.parse(`${r.day}T00:00:00Z`)) / 86_400_000) : null;
    checks.push({ name: "reference:fx", ok: old !== null && old <= 4, detail: r.day ? `Central Bank of Kuwait, ${r.n} currencies for ${r.day}; fetched ${mins(ago(r.at))}` : "never fetched: estimates use round figures" });
  }
  // the regulation watcher: each source read within twice its interval, and the changes waiting for a reviewer
  if (jobs.regulationHours) {
    const src = (await pool.query<{ id: string; checked_at: string | null; error: string | null }>("select id, checked_at, error from reg_sources order by id")).rows;
    const open = (await pool.query<{ n: number; oldest: string | null }>("select count(*)::int as n, min(at) as oldest from reg_changes where state = 'open'")).rows[0];
    for (const s of SOURCES) {
      const r = src.find((x) => x.id === s.id);
      const m = ago(r?.checked_at);
      checks.push({ name: `regulation:${s.id}`, ok: m !== null && m < 2 * 60 * jobs.regulationHours && !r?.error, detail: `${s.title.en} (${s.publisher.en}): read ${mins(m)}${r?.error ? `; last read failed: ${r.error}` : ""}` });
    }
    checks.push({ name: "regulation:review", ok: true, detail: `${open.n} change${open.n === 1 ? "" : "s"} waiting for a reviewer${open.oldest ? `, the oldest found ${mins(ago(open.oldest))}` : ""}` });
  }
  // the registry watch: each company it reads, read again within twice its interval, the last read without an error
  const registryHours = jobs.registryHours;
  if (registryHours) {
    const rows = (await pool.query<{ org: string; checked_at: string | null; error: string | null; error_at: string | null }>(
      "select org, checked_at, error, error_at from registry_watch order by org")).rows;
    const failing = rows.filter((r) => r.error_at && (!r.checked_at || Date.parse(r.error_at) > Date.parse(r.checked_at)));
    const late = rows.filter((r) => !failing.includes(r) && (ago(r.checked_at) ?? Infinity) >= 2 * 60 * registryHours);
    const oldest = rows.map((r) => r.checked_at).filter((x): x is string => !!x).sort()[0];
    checks.push({ name: "registry:lei", ok: !failing.length && !late.length,
      detail: `${rows.length} compan${rows.length === 1 ? "y" : "ies"} read again at the Global LEI register${oldest ? `, the longest ago ${mins(ago(oldest))}` : ""}`
        + (failing.length ? `; last read failed for ${failing.map((r) => `${r.org} (${r.error})`).join(", ")}` : "")
        + (late.length ? `; overdue: ${late.map((r) => r.org).join(", ")}` : "") });
  }
  // due diligence on every party: each checked within its interval, and the sources that couldn't be read last time
  if (jobs.diligenceDays) {
    const d = (await pool.query<{ parties: number; checked: number; late: number; last: string | null; failing: string[] | null }>(
      `select (select count(*) from orgs where kind in ('trading', 'broker', 'carrier', 'bank'))::int as parties, count(r.org)::int as checked,
              count(*) filter (where r.at < now() - make_interval(days => $1 * 2))::int as late, max(r.at) as last,
              array_agg(distinct f) filter (where f is not null) as failing
         from diligence_runs r left join lateral unnest(string_to_array(r.failed, ',')) f on true`, [jobs.diligenceDays])).rows[0];
    const missing = d.parties - d.checked;
    checks.push({ name: "diligence", ok: !d.late && missing <= 4 && !(d.failing ?? []).length,
      detail: `${d.checked} of ${d.parties} parties checked (people in public office, the LEI register, ownership, the news, the e-mail domain, the papers); last run ${mins(ago(d.last))}`
        + (missing > 0 ? `; ${missing} waiting for their first check` : "") + (d.late ? `; ${d.late} overdue` : "") + ((d.failing ?? []).length ? `; couldn't read last time: ${d.failing!.join(", ")}` : "") });
  }
  // verification: what waits for a reviewer, and what the automatic checks refused in the last 30 days
  {
    const v = (await pool.query<{ waiting: number; oldest: string | null; refused: number }>(
      `select count(*) filter (where state = 'pending_review')::int as waiting, min(created_at) filter (where state = 'pending_review') as oldest,
              count(*) filter (where state = 'rejected' and (data->>'auto')::boolean and (data->>'decidedAt')::timestamptz > now() - interval '30 days')::int as refused
         from verifications`)).rows[0];
    // and the foreign suppliers they refused (from a link, or for giving nothing by the day)
    const sup = (await pool.query<{ n: number }>(
      "select count(*)::int as n from orgs where (data->'kyb'->'refused'->>'at')::timestamptz > now() - interval '30 days'")).rows[0].n;
    const old = ago(v.oldest) ?? 0;
    checks.push({ name: "verification", ok: old < 2 * 1440, detail: `${v.waiting} waiting for a reviewer${v.oldest ? `, the oldest ${mins(old)}` : ""}; ${v.refused + sup} refused by the automatic checks in the last 30 days${sup ? ` (${sup} of them foreign suppliers)` : ""}` });
  }
  // the tariff the rules check against: the active version, from which file and when it was retrieved
  // (KGAC and PAI change it a few times a year: a copy read more than four months ago is due a refresh)
  const t = (await pool.query<{ id: number; checksum: string; lines: number; source: { tariff?: string; asOf?: string }; imported_at: string }>("select id, checksum, lines, source, created_at as imported_at from ref_tariff_versions where active")).rows[0];
  const age = t?.source?.asOf ? Math.floor((Date.now() - Date.parse(`${t.source.asOf}T00:00:00Z`)) / 86_400_000) : null;
  checks.push(t ? { name: "reference:tariff", ok: age === null || age <= 120, detail: `version ${t.id}, ${t.lines} lines, imported ${mins(ago(t.imported_at))} (${t.checksum.slice(0, 12)})${t.source?.tariff ? `: ${t.source.tariff}` : ""}${age !== null && age > 120 ? `. Read ${age} days ago: refresh it (npm run ref:tariff)` : ""}` }
    : { name: "reference:tariff", ok: false, detail: "no active version: the look-ups find nothing" });
  // the document rules: every rule this release carries, as it carries it (the server publishes them on start)
  const r = await rulesDrift(pool);
  const stale = [...r.off, ...r.retire];
  checks.push({ name: "reference:rules", ok: !stale.length, detail: stale.length ? `${stale.length} rules differ from this release (${stale.join(", ")}): a restart publishes them`
    : `${r.rules} rules as this release carries them (${r.release.slice(0, 12)})${r.own ? `, and ${r.own} added by Sila's staff` : ""}` });
  return { ok: checks.every((c) => c.ok), at: new Date().toISOString(), checks };
}
