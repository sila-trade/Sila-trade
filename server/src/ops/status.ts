import type { Pool } from "pg";
import { readerFrom, slipping } from "../reader/reader";
import { servicesStatus } from "./services";
import type { Config } from "../config";
import { rulesDrift } from "../reference/rules";
import { SOURCES } from "../regulation/sources";
import { waitingForKuwait } from "../regulation/watch";
import { fatfAge, fatfLists } from "../../../web/src/lib/sila/diligence";
import { latestCountryRisk } from "../reference/country-risk";
import { benchmarksWaiting } from "../reference/comtrade";
import { arN } from "../../../web/src/lib/i18n";
import { fragment, msg } from "../../../web/src/lib/sila/msg";
import { fmtDate } from "../../../web/src/lib/format";
import { applicationComplete } from "../../../web/src/lib/sila/policy";
import { PERIODS } from "../../../web/src/lib/sila/periods";
import { releaseHolidays, type Holiday } from "../../../web/src/lib/sila/home";
import type { Doc, Org, Paper, Verification } from "../../../web/src/lib/sila/types";
import { STOP, WARN, storageUsed } from "./storage";
import { refusalsCheck, refusalsIn, WINDOW_MIN } from "./refusals";
import { keycloakOn } from "../auth/accounts";
import { loginErrorsSince } from "../auth/kc-admin";
import { RETENTION_LAST, type RetentionRun } from "./retention";
import { LEDGER_LAST, type LedgerRun } from "./ledger-check";

// Whether the background work is keeping up: e-mail, eBL transfers and readings waiting in the outbox, the ledger's
// batches and anchors, the sanctions lists, the valuation benchmarks and the government sources. For Sila's admin (`GET /api/ops`) and for an
// uptime monitor (`GET /api/health/jobs` answers 503 when something is stuck; `GET /api/health` reaches the database).

/** `detail` in English, `ar` the same in Arabic (Sila's admin reads either) */
export type Check = { name: string; ok: boolean; detail: string; ar: string };
// (`upSeconds`: how long the server has been up, its own by default: a job not run yet is starting for the first hour, keptUp)
export type Jobs = { anchoring: boolean; screening: boolean; benchmarks: boolean; fx?: boolean; screeningHours: number; regulationHours?: number; diligenceDays?: number; upSeconds?: number };

const ago = (iso: string | null | undefined) => (iso ? Math.round((Date.now() - Date.parse(iso)) / 60_000) : null);
/** A job's last run, `m` minutes ago, within `limit`: one not run yet is starting for the first hour the server is up, and
 * behind only after it (the simulation, SIM-S3-006: "2 of Sila's own jobs are behind" a minute after a start; the
 * country-risk check already allowed that hour) */
export const keptUp = (m: number | null, limit: number, upSeconds = process.uptime()) => (m === null ? upSeconds < 3600 : m < limit);
const mins = (m: number | null) => (m === null ? "not yet" : m < 90 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`);
const minsAr = (m: number | null) => (m === null ? "لم يحدث بعد" : m < 90 ? `منذ ${arN(m, ["دقيقة", "دقيقتين", "دقائق", "دقيقة"])}`
  : m < 2880 ? `منذ ${arN(Math.round(m / 60), ["ساعة", "ساعتين", "ساعات", "ساعة"])}` : `منذ ${arN(Math.round(m / 1440), ["يوم", "يومين", "أيام", "يوماً"])}`);

/**
 * FATF's lists the due diligence weighs countries by (server/src/reference/country-risk.ts). FATF revises them at each
 * plenary (February, June, October) and HM Treasury republishes them within days; Sila reads them daily, so their age is
 * the sources' pace, not a fault: red only when the daily read hasn't succeeded for three days (the owner, 31 December,
 * audit 228 KRC-06).
 */
export function countryRiskCheck(lists: { asOf: string; source: { en: string; ar: string } }, readAt: string | undefined, reading: boolean, now = Date.now(), upSeconds = process.uptime()): Check {
  const age = fatfAge(lists.asOf, now);
  const since = readAt ? Math.round((now - Date.parse(readAt)) / 60_000) : null;
  const stuck = reading && (since === null ? upSeconds > 3600 : since > 3 * 1440);
  return { name: "reference:country-risk", ok: !stuck,
    detail: `${lists.source.en}: ${age} days old; ${since !== null ? `read ${mins(since)}` : reading ? "not read yet" : "the daily read is off"}${stuck && since !== null ? ". The daily read has failed for three days: see the server's log" : ""}`,
    ar: `${lists.source.ar}: منذ ${arN(age, ["يوم", "يومين", "أيام", "يوماً"])}؛ ${since !== null ? `قُرئت ${minsAr(since)}` : reading ? "لم تُقرأ بعد" : "القراءة اليومية متوقفة"}${stuck && since !== null ? ". تتعذّر القراءة اليومية منذ ثلاثة أيام: راجعوا سجل الخادم" : ""}` };
}

/** The bank holidays the banks expect but nobody has announced yet (Sila's calendar, tentative): red from 60 days before
 * the first, so the Central Bank's announcement is read in time and a credit's dates aren't counted on a guess (audit 228
 * KTF-03). */
export const UNCONFIRMED_DAYS = 60;
/** Days between two checks of the whole tariff against customs' own search (audit 228 KDL-02: shorter than the four
 * months a copy was once kept; KGAC and PAI change lines a few times a year). */
export const TARIFF_DAYS = 90;
export function calendarCheck(now = Date.now(), calendar: readonly Holiday[] = releaseHolidays()): Check {
  const days = calendar.filter((h) => !h.off);
  const today = new Date(now).toISOString().slice(0, 10), until = new Date(now + UNCONFIRMED_DAYS * 86_400_000).toISOString().slice(0, 10);
  const soon = days.filter((h) => h.tentative && h.day >= today && h.day <= until).map((h) => h.day);
  const last = days.map((h) => h.day).sort().pop() ?? "";
  const w = fragment(soon.length ? msg("ops.calendarDue", { n: { n: UNCONFIRMED_DAYS }, days: { list: soon.map((d) => ({ code: d })) } }) : msg("ops.calendarClear", { n: { n: UNCONFIRMED_DAYS }, last: { code: last } }));
  return { name: "reference:calendar", ok: !soon.length, detail: w.en, ar: w.ar };
}

type BenchmarkCounts = { priced: number; none: number; failing: number; failing_since: string | null; oldest: string | null; tried: string | null };
/**
 * UN Comtrade's import prices (server/src/reference/comtrade.ts): red when a try has failed for over a day (the price
 * kept is no longer being refreshed), a price was answered over 45 days ago (the monthly refresh missed), or products on
 * files wait for their first fetch while nothing has been tried for a day (the job isn't running).
 */
export function benchmarksCheck(b: BenchmarkCounts & { waiting: number }, now = Date.now(), upSeconds = process.uptime()): Check {
  const days = (iso: string | null) => (iso ? (now - Date.parse(iso)) / 86_400_000 : null);
  // (never tried: stuck only once Sila has been up a day; a first run stopped by Comtrade's rate limit writes no try)
  const failing = (days(b.failing_since) ?? 0) > 1, old = (days(b.oldest) ?? 0) > 45, stuck = b.waiting > 0 && (days(b.tried) ?? (upSeconds > 86_400 ? Infinity : 0)) > 1;
  const m = (iso: string | null) => (iso ? Math.round((now - Date.parse(iso)) / 60_000) : null);
  return { name: "benchmarks", ok: !failing && !old && !stuck,
    detail: `${b.priced} ${b.priced === 1 ? "product and origin" : "products and origins"} priced, ${b.none} with none on Comtrade, ${b.failing} failing${b.failing ? ` (since ${mins(m(b.failing_since))})` : ""}, ${b.waiting} not fetched yet; the oldest price answered ${mins(m(b.oldest))}${failing ? ". Comtrade has failed for over a day: see the server's log" : ""}${old ? ". A price is over 45 days old: the monthly refresh missed it" : ""}${stuck ? ". Nothing tried for a day: the job isn't running" : ""}`,
    ar: `منتجات ومناشئ لها سعر: ${b.priced}؛ بلا سعر في كومتريد: ${b.none}؛ تتعذّر: ${b.failing}${b.failing ? ` (${minsAr(m(b.failing_since))})` : ""}؛ لم تُجلب بعد: ${b.waiting}؛ أقدم سعر أُجيب ${minsAr(m(b.oldest))}${failing ? ". يتعذّر كومتريد منذ أكثر من يوم: راجعوا سجل الخادم" : ""}${old ? ". سعر عمره أكثر من 45 يوماً: فاته التحديث الشهري" : ""}${stuck ? ". لم تُجرَ أي محاولة منذ يوم: المهمة لا تعمل" : ""}` };
}

/**
 * The retention sweep (ops/retention.ts): red when its last run failed in any part, or it hasn't run for two days while
 * Sila has been up that long (what is past its period would be kept, audit SC-02).
 */
export function retentionCheck(run: RetentionRun | undefined, now = Date.now(), upSeconds = process.uptime()): Check {
  const m = run ? Math.round((now - Date.parse(run.at)) / 60_000) : null;
  const late = m === null ? upSeconds > 2 * 86_400 : m > 2 * 1440;
  const failed = run?.errors ?? [];
  return { name: "retention", ok: !late && !failed.length,
    detail: `last swept ${mins(m)}${failed.length ? `; failed: ${failed.map((e) => `${e.part} (${e.error})`).join(", ")}` : ""}${late ? ". Not swept for two days: see the server's log" : ""}`,
    ar: `آخر تنظيف ${minsAr(m)}${failed.length ? `؛ تعذّر: ${failed.map((e) => `${e.part} (${e.error})`).join("، ")}` : ""}${late ? ". لم يُنظَّف منذ يومين: راجعوا سجل الخادم" : ""}` };
}

/** The ledger checked whole by the clock (ops/ledger-check.ts, FB-112): red when its last run named a problem or failed,
 * or none has run for two days. */
export function ledgerWholeCheck(run: LedgerRun | undefined, now = Date.now(), upSeconds = process.uptime()): Check {
  const known = run && Date.parse(run.at) > 0 ? run : undefined;
  const m = known ? Math.round((now - Date.parse(known.at)) / 60_000) : null;
  const late = m === null ? upSeconds > 2 * 86_400 : m > 2 * 1440;
  const first = known?.first[0];
  return { name: "ledger:whole", ok: !late && !known?.problems && !known?.error,
    ...((w) => ({ detail: w.en, ar: w.ar }))(fragment(msg("ops.ledgerWhole", { ago: { text: { en: mins(m), ar: minsAr(m) } },
      state: { key: known?.error ? "error" : known?.problems ? "problems" : known ? "whole" : "none" }, error: { code: known?.error ?? "" },
      problems: { code: String(known?.problems ?? "") }, where: { code: first?.where ?? "" }, why: { code: first?.why ?? "" },
      events: { code: String(known?.events ?? "") }, rows: { code: String(known?.rows ?? "") }, late: { key: late ? "yes" : "no" } }))) };
}

type DiligenceCounts = { parties: number; checked: number; late: number; last: string | null; failing: string[] | null };
/**
 * Due diligence on every party (diligence/diligence.ts): red when a party's check is overdue (twice its interval), a
 * source couldn't be read on the last run, or more than a few parties wait for their first check. Parties waiting for
 * their first check are the job starting, not behind, in the server's first hour, as every other job's first run is
 * (keptUp; the audit, FD-101: "1 of Sila's own jobs is behind" for the three minutes the first pass took after a start).
 */
export function diligenceCheck(d: DiligenceCounts, now = Date.now(), upSeconds = process.uptime()): Check {
  const missing = d.parties - d.checked, last = d.last ? Math.round((now - Date.parse(d.last)) / 60_000) : null;
  const waitingOk = missing <= 4 || keptUp(null, 0, upSeconds);
  return { name: "diligence", ok: !d.late && waitingOk && !(d.failing ?? []).length,
    detail: `${d.checked} of ${d.parties} parties checked (people in public office, the LEI register, ownership, the e-mail domain, the papers); last run ${mins(last)}`
      + (missing > 0 ? `; ${missing} waiting for their first check` : "") + (d.late ? `; ${d.late} overdue` : "") + ((d.failing ?? []).length ? `; couldn't read last time: ${d.failing!.join(", ")}` : ""),
    ar: `الأطراف المفحوصة: ${d.checked} من ${d.parties} (ذوو المناصب العامة، سجل LEI، الملكية، نطاق البريد، الأوراق)؛ آخر تشغيل ${minsAr(last)}`
      + (missing > 0 ? `؛ بانتظار فحصها الأول: ${missing}` : "") + (d.late ? `؛ متأخرة: ${d.late}` : "") + ((d.failing ?? []).length ? `؛ تعذّرت قراءتها آخر مرة: ${d.failing!.join("، ")}` : "") };
}

/** The reader's check: the slices of the last week whose fields slipped past their senders' eyes over the limit. */
export function readerCheck(slip: Awaited<ReturnType<typeof slipping>>): Check {
  const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
  const slices = slip.map((x) => ({ msg: msg("ops.readerSlice", { type: { code: x.type }, language: { key: x.language ?? "none" }, method: { key: x.method ?? "none" }, share: { code: pct(x.share) } }) }));
  const w = fragment(slip.length ? msg("ops.readerSlipped", { slices: { list: slices } }) : msg("ops.readerClear"));
  return { name: "reader:slipped", ok: !slip.length, detail: w.en, ar: w.ar };
}

export async function opsStatus(pool: Pool, config: Config, jobs: Jobs) {
  const checks: Check[] = [];

  // the outbox: anything due for more than a quarter of an hour means a worker isn't draining it
  const box = (await pool.query<{ kind: string; status: string; n: number; due: string | null }>(
    // (and, of the last day, the e-mails that never went: past their time, or held; an account e-mail past its time, an
    // invitation or a confirmation nobody received, turns the check amber: audit UI-06, OD-20)
    `select kind, status, count(*)::int as n, min(next_at) filter (where status in ('pending', 'working')) as due from outbox
      where status in ('pending', 'working', 'sending', 'failed', 'unsure') or (status in ('expired', 'held') and created_at > now() - interval '1 day') group by kind, status`)).rows;
  const QUIET = ["failed", "unsure", "expired", "held"];
  for (const kind of [...new Set(box.map((r) => r.kind))].sort()) {
    const waiting = box.filter((r) => r.kind === kind && !QUIET.includes(r.status));
    const n = (status: string) => box.find((r) => r.kind === kind && r.status === status)?.n ?? 0;
    const failed = n("failed"), expired = n("expired"), held = n("held");
    // e-mail the provider may have taken without answering: not sent again (mail/once.ts)
    const unsure = n("unsure");
    const due = waiting.map((r) => r.due).filter(Boolean).sort()[0] ?? null;
    // (an e-mail held for its batch is due later: said as when it is due, never as a time past: audit UI-06's screen)
    const late = due ? ago(due)! : 0;
    checks.push({ name: `outbox:${kind}`, ok: late < 15 && !(kind === "account" && expired), detail: `${waiting.reduce((s, r) => s + r.n, 0)} waiting${due ? (late >= 0 ? `, oldest due ${mins(late)}` : `, the next due in ${Math.max(1, -late)} min`) : ""}${failed ? `, ${failed} failed for good` : ""}${unsure ? `, ${unsure} not confirmed by the provider (not sent again)` : ""}${expired ? `, ${expired} not sent in time in the last day (expired)` : ""}${held ? `, ${held} held in the last day` : ""}`,
      ar: `بالانتظار: ${waiting.reduce((s, r) => s + r.n, 0)}${due ? (late >= 0 ? `؛ أقدمها مستحق ${minsAr(late)}` : `؛ التالي مستحق بعد ${arN(Math.max(1, -late), ["دقيقة", "دقيقتين", "دقائق", "دقيقة"])}`) : ""}${failed ? `؛ تعذّر نهائياً: ${failed}` : ""}${unsure ? `؛ لم يؤكدها المزوّد ولا تُرسل مجدداً: ${unsure}` : ""}${expired ? `؛ لم تُرسل في وقتها خلال اليوم الأخير: ${expired}` : ""}${held ? `؛ محجوزة خلال اليوم الأخير: ${held}` : ""}` });
  }

  // the ledger: events wait for a batch at most a few batch intervals; a batch waits for its anchor a few intervals
  if (config.LEDGER_BATCH_SECONDS > 0) {
    const e = (await pool.query<{ n: number; oldest: string | null }>("select count(*)::int as n, min(at) as oldest from ledger_events where batch is null")).rows[0];
    const late = ago(e.oldest) ?? 0;
    checks.push({ name: "ledger:batches", ok: late * 60 < 3 * config.LEDGER_BATCH_SECONDS + 300, detail: `${e.n} event${e.n === 1 ? "" : "s"} waiting${e.oldest ? `, oldest from ${mins(late)}` : ""}`,
      ar: `أحداث بالانتظار: ${e.n}${e.oldest ? `؛ أقدمها ${minsAr(late)}` : ""}` });
  }
  if (jobs.anchoring) {
    const b = (await pool.query<{ n: number; oldest: string | null; last: string | null }>(
      "select count(*) filter (where state <> 'anchored')::int as n, min(built_at) filter (where state <> 'anchored') as oldest, max(anchored_at) as last from ledger_batches")).rows[0];
    const late = ago(b.oldest) ?? 0;
    checks.push({ name: "ledger:anchors", ok: late * 60 < 3 * config.ANCHOR_INTERVAL_SECONDS + 600, detail: `${b.n} batch${b.n === 1 ? "" : "es"} waiting for their anchor${b.oldest ? `, oldest built ${mins(late)}` : ""}; last anchored ${mins(ago(b.last))}`,
      ar: `دفعات بانتظار تثبيتها: ${b.n}${b.oldest ? `؛ أقدمها بُنيت ${minsAr(late)}` : ""}؛ آخر تثبيت ${minsAr(ago(b.last))}` });
  }

  // the sanctions lists: each checked within twice its interval, without an error
  if (jobs.screening) {
    const lists = (await pool.query<{ id: string; checked_at: string | null; error: string | null }>("select id, checked_at, error from sanction_lists order by id")).rows;
    for (const id of ["un", "eu", "ofac", "uk", "us"]) {
      const l = lists.find((x) => x.id === id);
      const m = ago(l?.checked_at);
      checks.push({ name: `sanctions:${id}`, ok: keptUp(m, 2 * 60 * jobs.screeningHours, jobs.upSeconds) && !l?.error, detail: `checked ${mins(m)}${l?.error ? `; last fetch failed: ${l.error}` : ""}`,
        ar: `آخر فحص ${minsAr(m)}${l?.error ? `؛ تعذّر آخر جلب: ${l.error}` : ""}` });
    }
  }
  if (jobs.benchmarks) {
    const b = (await pool.query<BenchmarkCounts>(`select count(*) filter (where usd_kg is not null)::int as priced, count(*) filter (where usd_kg is null and error is null)::int as none,
      count(*) filter (where error is not null)::int as failing, min(failed_since) as failing_since, min(fetched_at) filter (where error is null) as oldest, max(checked_at) as tried from ref_benchmarks`)).rows[0];
    checks.push(benchmarksCheck({ ...b, waiting: (await benchmarksWaiting(pool)).length }));
  }
  // the exchange rates: the bank publishes on working days, so a table older than four days means the fetch is failing
  if (jobs.fx) {
    const r = (await pool.query<{ day: string | null; at: string | null; n: number }>("select max(day) as day, max(fetched_at) as at, count(*) filter (where day = (select max(day) from ref_fx_rates))::int as n from ref_fx_rates")).rows[0];
    const old = r.day ? Math.round((Date.now() - Date.parse(`${r.day}T00:00:00Z`)) / 86_400_000) : null;
    checks.push({ name: "reference:fx", ok: old === null ? keptUp(null, 0, jobs.upSeconds) : old <= 4, detail: r.day ? `Central Bank of Kuwait's table via Frankfurter, ${r.n} currencies for ${r.day}; fetched ${mins(ago(r.at))}` : "never fetched: no duty estimates or value comparisons until it is",
      ar: r.day ? `بنك الكويت المركزي، العملات: ${r.n} ليوم ${r.day}؛ جُلبت ${minsAr(ago(r.at))}` : "لم تُجلب بعد: لا تقدير للرسوم ولا مقارنة للقيمة حتى تُجلب" });
  }
  // the regulation watcher: each source read within twice its interval, and the changes waiting for a reviewer
  if (jobs.regulationHours) {
    const src = (await pool.query<{ id: string; checked_at: string | null; error: string | null }>("select id, checked_at, error from reg_sources order by id")).rows;
    const open = (await pool.query<{ n: number; oldest: string | null }>("select count(*)::int as n, min(at) as oldest from reg_changes where state = 'open'")).rows[0];
    for (const s of SOURCES) {
      if (waitingForKuwait(s.id)) { checks.push({ name: `regulation:${s.id}`, ok: true, detail: `${s.title.en} (${s.publisher.en}): answers only from Kuwait; read once Sila runs there`,
        ar: `${s.title.ar} (${s.publisher.ar}): لا يجيب إلا من داخل الكويت؛ يُقرأ حين تعمل صلة هناك` }); continue; }
      const r = src.find((x) => x.id === s.id);
      const m = ago(r?.checked_at);
      checks.push({ name: `regulation:${s.id}`, ok: keptUp(m, 2 * 60 * jobs.regulationHours, jobs.upSeconds) && !r?.error, detail: `${s.title.en} (${s.publisher.en}): read ${mins(m)}${r?.error ? `; last read failed: ${r.error}` : ""}`,
        ar: `${s.title.ar} (${s.publisher.ar}): آخر قراءة ${minsAr(m)}${r?.error ? `؛ تعذّرت آخر قراءة: ${r.error}` : ""}` });
    }
    checks.push({ name: "regulation:review", ok: true, detail: `${open.n} change${open.n === 1 ? "" : "s"} waiting for a reviewer${open.oldest ? `, the oldest found ${mins(ago(open.oldest))}` : ""}`,
      ar: `تغييرات بانتظار المراجعة: ${open.n}${open.oldest ? `؛ أقدمها رُصد ${minsAr(ago(open.oldest))}` : ""}` });
  }
  // the bodies' bans and measures in force, as Sila's reviewer recorded them, and the decisions read from research still
  // waiting for the reviewer (regulation/research.ts): a platform with none in force has had the researched bans never
  // recorded, and a decision left waiting a week reaches no file (audit t6-01)
  {
    const m = (await pool.query<{ org: string; n: number }>("select org, count(*)::int as n from measures where data->'lifted' is null group by org order by org")).rows;
    const r = (await pool.query<{ n: number; oldest: string | null }>("select count(*)::int as n, min(at) as oldest from reg_changes where source = 'research' and state = 'open'")).rows[0];
    const inForce = m.reduce((s, x) => s + x.n, 0), late = r.oldest ? (ago(r.oldest) ?? 0) > 7 * 24 * 60 : false;
    // the day the list was last checked against the publishers' own lists: its newest measure's (audit 228 KRC-08)
    const on = (await pool.query<{ on: string | null }>("select max(data->>'checked') as on from measures")).rows[0]?.on ?? null;
    const stale = !on || (Date.now() - Date.parse(on)) / 86_400_000 > PERIODS.banListDays + 1;
    const checked = fragment(msg("ops.banListChecked", { never: { key: on ? "no" : "yes" }, day: { code: on ?? "" }, stale: { key: stale ? "yes" : "no" }, days: { n: PERIODS.banListDays } }));
    const by = m.map((x) => `${x.org.toUpperCase()} ${x.n}`).join(", ");
    checks.push({ name: "regulation:measures", ok: !late && inForce > 0 && !stale,
      detail: (inForce ? `${inForce} in force (${by})` : "none in force: the researched bans and measures are not recorded") + `; ${r.n} decision${r.n === 1 ? "" : "s"} from research waiting for the reviewer${r.oldest ? `, the oldest loaded ${mins(ago(r.oldest))}` : ""}${checked.en}`,
      ar: (inForce ? `السارية: ${inForce} (${by})` : "لا شيء سارٍ: لم تُسجّل قرارات الحظر والتدابير المبحوثة") + `؛ قرارات من البحث بانتظار المراجعة: ${r.n}${r.oldest ? `؛ أقدمها حُمّل ${minsAr(ago(r.oldest))}` : ""}${checked.ar}` });
  }
  // due diligence on every party: each checked within its interval, and the sources that couldn't be read last time
  if (jobs.diligenceDays) {
    const d = (await pool.query<DiligenceCounts>(
      `select (select count(*) from orgs where kind in ('trading', 'broker', 'carrier', 'bank'))::int as parties, count(r.org)::int as checked,
              count(*) filter (where r.at < now() - make_interval(days => $1 * 2))::int as late, max(r.at) as last,
              array_agg(distinct f) filter (where f is not null) as failing
         from diligence_runs r left join lateral unnest(string_to_array(r.failed, ',')) f on true`, [jobs.diligenceDays])).rows[0];
    checks.push(diligenceCheck(d, Date.now(), jobs.upSeconds));
  }
  // verification: what waits for a reviewer, as the reviewer's list holds it (policy.ts reviewQueue): complete
  // applications only. One still being completed is the company's to finish, however old, and a company Sila removed
  // waits for nobody
  {
    const pending = (await pool.query<{ data: Verification; created_at: string }>(
      "select data, created_at from verifications where state = 'pending_review' and org not in (select id from orgs where data->'removed' is not null)")).rows;
    const ids = [...new Set(pending.map((r) => r.data.org))];
    const orgs = Object.fromEntries((await pool.query<{ id: string; data: Org }>("select id, data from orgs where id = any($1)", [ids])).rows.map((r) => [r.id, r.data]));
    const papers = (await pool.query<{ data: Paper }>("select data from papers where org = any($1)", [ids])).rows.map((r) => r.data);
    const docs = Object.fromEntries((await pool.query<{ id: string; data: Doc }>("select id, data from docs where id = any($1)", [papers.map((p) => p.doc)])).rows.map((r) => [r.id, r.data]));
    const queued = pending.filter((r) => applicationComplete({ orgs, papers, docs }, r.data));
    const oldest = queued.map((r) => r.created_at).sort()[0] ?? null, completing = pending.length - queued.length;
    const old = ago(oldest) ?? 0;
    checks.push({ name: "verification", ok: old < 2 * 1440,
      detail: `${queued.length} waiting for a reviewer${oldest ? `, the oldest ${mins(old)}` : ""}${completing ? `; ${completing} still completing their application` : ""}`,
      ar: `بانتظار المراجعة: ${queued.length}${oldest ? `؛ أقدمها ${minsAr(old)}` : ""}${completing ? `؛ لا تزال تستكمل طلبها: ${completing}` : ""}` });
  }
  // the tariff the rules check against: the active version, from which file and when it was retrieved
  // (KGAC and PAI change it a few times a year: a copy read more than four months ago is due a refresh)
  const t = (await pool.query<{ id: number; checksum: string; lines: number; source: { tariff?: string; asOf?: string; checked?: string }; imported_at: string }>("select id, checksum, lines, source, created_at as imported_at from ref_tariff_versions where active")).rows[0];
  // (dated by its last check of every line against customs' search where it has one, else the day it was read; the
  // check is due every TARIFF_DAYS, by the procedure in docs/build/TARIFF-REFRESH.md: audit 228 KDL-02)
  const read = t?.source?.checked ?? t?.source?.asOf;
  const age = read ? Math.floor((Date.now() - Date.parse(`${read}T00:00:00Z`)) / 86_400_000) : null;
  const due = read ? new Date(Date.parse(`${read}T00:00:00Z`) + TARIFF_DAYS * 86_400_000).toISOString().slice(0, 10) : null;
  checks.push(t ? { name: "reference:tariff", ok: age === null || age <= TARIFF_DAYS, detail: `version ${t.id}, ${t.lines} lines, imported ${mins(ago(t.imported_at))} (${t.checksum.slice(0, 12)})${t.source?.tariff ? `: ${t.source.tariff}` : ""}${read ? `. Checked against customs' search on ${read}, next check due by ${due}` : ""}${age !== null && age > TARIFF_DAYS ? `: ${age} days ago, check it now (docs/build/TARIFF-REFRESH.md)` : ""}`,
    // (the source's own note is in English: the Arabic names it, and the day it was read)
    ar: `الإصدار ${t.id}، البنود: ${t.lines}، استُورد ${minsAr(ago(t.imported_at))} (${t.checksum.slice(0, 12)}): التعريفة الجمركية الكويتية المتكاملة (12 رقماً)${read ? `، رُوجعت مع بحث الجمارك في ${fmtDate(read, "ar")}، والمراجعة التالية بحلول ${fmtDate(due!, "ar")}` : ""}${age !== null && age > TARIFF_DAYS ? `: منذ ${arN(age, ["يوم", "يومين", "أيام", "يوماً"])}، راجعوها الآن (docs/build/TARIFF-REFRESH.md)` : ""}` }
    : { name: "reference:tariff", ok: false, detail: "no active version: the look-ups find nothing", ar: "لا إصدار فعّال: لا تجد عمليات البحث شيئاً" });
  checks.push(countryRiskCheck(fatfLists(), (await latestCountryRisk(pool))?.fetchedAt, config.COUNTRY_RISK === "on"));
  // (the calendar the database holds, which Sila's admin keeps: audit 228 KTF-03)
  { const held = (await pool.query<{ data: Holiday }>("select data from holidays")).rows.map((r) => r.data); checks.push(calendarCheck(Date.now(), held.length ? held : undefined)); }
  // what is kept past its period: the retention sweep's last run (audit SC-02)
  checks.push(retentionCheck((await pool.query<{ value: RetentionRun }>("select value from settings where key = $1", [RETENTION_LAST])).rows[0]?.value));
  // the ledger checked by the clock (ops/ledger-check.ts, FB-112)
  checks.push(ledgerWholeCheck((await pool.query<{ value: LedgerRun }>("select value from settings where key = $1", [LEDGER_LAST])).rows[0]?.value));
  // the document rules: every rule this release carries, as it carries it (the server publishes them on start)
  const r = await rulesDrift(pool);
  const stale = [...r.off, ...r.retire, ...r.back];
  checks.push({ name: "reference:rules", ok: !stale.length, detail: stale.length ? `${stale.length} rules differ from this release (${stale.join(", ")}): a restart publishes them`
    : `${r.rules} rules as this release carries them (${r.release.slice(0, 12)})${r.own ? `, and ${r.own} added by Sila's staff` : ""}`,
    ar: stale.length ? `قواعد تختلف عن هذا الإصدار: ${stale.length} (${stale.join("، ")})؛ ينشرها إعادة تشغيل الخادم`
      : `القواعد كما يحملها هذا الإصدار: ${r.rules} (${r.release.slice(0, 12)})${r.own ? `، وأضاف فريق صلة: ${r.own}` : ""}` });
  // the database's storage, uploads included, against the plan's (STORAGE_LIMIT_MB): warned from 80%, uploads stop at 95%
  const st = await storageUsed(pool, true), limit = config.STORAGE_LIMIT_MB;
  const mb = (n: number) => Math.round(n / 1024 ** 2), share = limit ? st.bytes / (limit * 1024 ** 2) : 0;
  checks.push({ name: "storage", ok: share < WARN,
    detail: `${mb(st.bytes)} MB${limit ? ` of ${limit} MB (${Math.round(share * 100)}%)` : ""}; uploads ${mb(st.uploads)} MB in ${st.files} files`
      + (!limit ? "; the plan's limit isn't set (STORAGE_LIMIT_MB)" : share >= STOP ? ". Full: uploads have stopped; raise the plan's storage" : share >= WARN ? ". Nearly full: uploads stop at 95%; raise the plan's storage" : ""),
    ar: `${mb(st.bytes)} ميغابايت${limit ? ` من ${limit} (${Math.round(share * 100)}%)` : ""}؛ الملفات المرفوعة: ${st.files}، بحجم ${mb(st.uploads)} ميغابايت`
      + (!limit ? "؛ لم يُحدَّد حدّ الخطة (STORAGE_LIMIT_MB)" : share >= STOP ? ". ممتلئة: توقف الرفع؛ ارفعوا سعة التخزين في الخطة" : share >= WARN ? ". توشك على الامتلاء: يتوقف الرفع عند 95%؛ ارفعوا سعة التخزين في الخطة" : "") });
  // attacks: refused requests, limits reached and failed sign-ins in the last quarter of an hour (audit SEC-A023); Keycloak
  // read where Sila's admin client may (view-events), otherwise said so
  const since = Date.now() - WINDOW_MIN * 60_000;
  const signIns = keycloakOn(config) ? await loginErrorsSince(config, since).catch(() => null) : null;
  checks.push(refusalsCheck(refusalsIn(), signIns));
  // (the services uploads depend on, as they answer now: ops/services.ts, audit 228 KDR-12)
  checks.push(...(await servicesStatus(config)));
  // the reader: no type, language and method with more than 1% of the last week's fields read as sure and corrected by
  // their senders; told, never switched off (audit 228 KRD-16, the owner)
  checks.push(readerCheck(await slipping(pool, readerFrom(config).id, Date.now())));
  return { ok: checks.every((c) => c.ok), at: new Date().toISOString(), checks, settings: await launchSettings(pool, config) };
}

/**
 * The settings a host runs Sila with for real companies' data, each said where it isn't so (audit SEC-A005 to SEC-A008).
 * Read by Sila's staff on the platform's health page; they never make the uptime probe fail, as a host's settings
 * change only on the owner's word.
 */
export async function launchSettings(pool: Pool, config: Config): Promise<Check[]> {
  const owns = (await pool.query<{ owns: boolean }>("select tableowner = current_user as owns from pg_tables where tablename = 'audit' limit 1").catch(() => ({ rows: [] as { owns: boolean }[] }))).rows[0]?.owns ?? false;
  return [
    { name: "setting:db-login", ok: !owns,
      detail: owns ? "The app's database login owns the tables, so it can lift the audit's and the ledger's append-only guards. Run the app as its own login (APP_DB_ROLE), migrations as the owner." : "The app runs as its own database login: the append-only guards hold against it.",
      ar: owns ? "حساب قاعدة البيانات الذي يعمل به التطبيق يملك الجداول، فيستطيع رفع حماية الإضافة فقط عن السجل والدفتر. شغّلوا التطبيق بحسابه الخاص (APP_DB_ROLE)، والترحيلات بحساب المالك." : "يعمل التطبيق بحساب قاعدة بيانات خاص به: تصمد حماية الإضافة فقط أمامه." },
    { name: "setting:files-key", ok: !!config.FILES_KEY,
      detail: config.FILES_KEY ? "Files are sealed under their own key, apart from the app's secret." : "No FILES_KEY: files, links and sign-in tokens are all sealed under the one app secret. Set FILES_KEY apart and rewrap the files.",
      ar: config.FILES_KEY ? "تُختم الملفات بمفتاحها الخاص، منفصلاً عن سرّ التطبيق." : "لا يوجد FILES_KEY: تُختم الملفات والروابط ورموز الدخول جميعها بسرّ التطبيق الواحد. اضبطوا FILES_KEY منفصلاً وأعيدوا ختم الملفات." },
    { name: "setting:antivirus", ok: !!config.CLAMAV && config.CLAMAV !== "off",
      detail: config.CLAMAV && config.CLAMAV !== "off" ? "Uploads are scanned by the antivirus." : "No antivirus: uploads are checked for their type and active content only. Run ClamAV beside the app and set CLAMAV.",
      ar: config.CLAMAV && config.CLAMAV !== "off" ? "تُفحص الملفات المرفوعة بمضاد الفيروسات." : "لا يوجد مضاد فيروسات: تُفحص الملفات المرفوعة لنوعها ومحتواها النشط فقط. شغّلوا ClamAV بجانب التطبيق واضبطوا CLAMAV." },
    { name: "setting:mail", ok: config.MAIL_TRANSPORT !== "log",
      detail: config.MAIL_TRANSPORT !== "log" ? `E-mail goes out through ${config.MAIL_TRANSPORT}.` : "Mail transport is log: nothing is delivered. Connect a sender on an authenticated domain.",
      ar: config.MAIL_TRANSPORT !== "log" ? `يُرسل البريد عبر ${config.MAIL_TRANSPORT}.` : "ناقل البريد هو السجل: لا يُسلَّم شيء. اربطوا مُرسلاً على نطاق موثّق." },
  ];
}
