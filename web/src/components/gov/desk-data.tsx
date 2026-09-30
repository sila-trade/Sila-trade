"use client";
// Derived values for the customs desk (overview, queue, registers, statistics). Pure functions over
// the shared store state, plus a minute clock for SLA timers.
import { useSyncExternalStore } from "react";
import type { Bi, Lang } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { OFFICER, type Company, type Filing, type Verification } from "@/lib/mock";
import type { State } from "@/lib/store";

const b = (en: string, ar: string): Bi => ({ en, ar });
export const MIN = 60_000;
export const HOUR = 3_600_000;
export const DAY = 86_400_000;

// ------------------------------------------------------------------ clock

let nowVal = Date.now();
let timer: ReturnType<typeof setInterval> | undefined;
const subs = new Set<() => void>();
function subscribeClock(cb: () => void) {
  subs.add(cb);
  if (!timer) {
    nowVal = Date.now();
    timer = setInterval(() => {
      nowVal = Date.now();
      subs.forEach((f) => f());
    }, 20_000);
  }
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
/** Current time, refreshed every 20 s while any SLA timer is on screen. */
export function useNow() {
  return useSyncExternalStore(subscribeClock, () => nowVal, () => nowVal);
}

// Kuwait is UTC+3 all year (no daylight saving).
const KW = 3 * HOUR;
export const kwDay = (t: number) => new Date(t + KW).toISOString().slice(0, 10);
const loc = (lang: Lang) => (lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB");
export function fmtClock(t: number, lang: Lang) {
  return new Intl.DateTimeFormat(loc(lang), { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kuwait" }).format(t);
}
export function fmtDay(t: number, lang: Lang) {
  return new Intl.DateTimeFormat(loc(lang), { day: "numeric", month: "short", timeZone: "Asia/Kuwait" }).format(t);
}
export function fmtWeekday(t: number, lang: Lang) {
  return new Intl.DateTimeFormat(loc(lang), { weekday: "short", timeZone: "Asia/Kuwait" }).format(t);
}
export function fmtStamp(t: number) {
  const d = new Date(t + KW);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}`;
}

/** "42m", "26h 04m", "3d 5h" (Arabic: "42 د", "26 س 4 د", "3 يوم 5 س"). */
export function fmtDur(ms: number, lang: Lang) {
  const m = Math.max(0, Math.floor(ms / MIN));
  const ar = lang === "ar";
  if (m < 60) return ar ? `${m} د` : `${m}m`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h < 72) return ar ? `${h} س ${mm} د` : `${h}h ${String(mm).padStart(2, "0")}m`;
  const d = Math.floor(h / 24);
  return ar ? `${d} يوم ${h % 24} س` : `${d}d ${h % 24}h`;
}
/** "9.8 h" style average, or "—". */
export function fmtHours(ms: number | undefined, lang: Lang) {
  if (ms === undefined || Number.isNaN(ms)) return "—";
  const h = ms / HOUR;
  const v = h < 10 ? h.toFixed(1) : Math.round(h).toString();
  return lang === "ar" ? `${v} س` : `${v} h`;
}
/** "in 6 days", "today", "2 days ago". */
export function relDay(iso: string, now: number, lang: Lang) {
  const n = Math.round((Date.parse(kwDay(Date.parse(iso))) - Date.parse(kwDay(now))) / DAY);
  const ar = lang === "ar";
  if (n === 0) return ar ? "اليوم" : "today";
  if (n === 1) return ar ? "غداً" : "tomorrow";
  if (n === -1) return ar ? "أمس" : "yesterday";
  if (n > 0) return ar ? `بعد ${n} أيام` : `in ${n} days`;
  return ar ? `منذ ${-n} أيام` : `${-n} days ago`;
}

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, c) => a + c, 0) / xs.length : undefined);
export function median(xs: number[]) {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, c) => a - c);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export function percentile(xs: number[], p: number) {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, c) => a - c);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))];
}

// ------------------------------------------------------------------ filing state

export const OPEN: Filing["status"][] = ["submitted", "review", "rfi", "inspection"];
export const isOpen = (f: Filing) => OPEN.includes(f.status);
export const isDecided = (f: Filing) => f.status === "accepted" || f.status === "rejected";
export const isMine = (f: Filing) => f.assignee === OFFICER;
/** An information request is out and the filer has not answered yet. */
export const awaitingFiler = (f: Filing) => f.status === "rfi" && !f.rfi?.response;
/** The filer answered an information request and the case is back with customs. */
export const responseIn = (f: Filing) => !isDecided(f) && !!f.rfi?.response && (f.status === "rfi" || f.status === "review");

export const ageMs = (f: Filing, now: number) => Math.max(0, now - Date.parse(f.submitted));
export const decisionMs = (f: Filing) => (f.decision ? Math.max(0, Date.parse(f.decision.at) - Date.parse(f.submitted)) : undefined);

export const SLA_TARGET_H = 24;
export const SLA_BREACH_H = 48;
export function slaTone(ms: number): Tone {
  const h = ms / HOUR;
  return h > SLA_BREACH_H ? "bad" : h > SLA_TARGET_H ? "warn" : "neutral";
}
export const riskBand = (score: number): Tone => (score >= 60 ? "bad" : score >= 30 ? "warn" : "ok");
export const LANE: Record<"ok" | "warn" | "bad", Bi> = {
  ok: b("Green lane", "المسار الأخضر"),
  warn: b("Yellow lane", "المسار الأصفر"),
  bad: b("Red lane", "المسار الأحمر"),
};

/** A check that still counts against the filing after the officer's override. */
export const openConcern = (f: Filing) => f.checks.filter((c) => c.override === "flagged" || (c.result !== "pass" && c.override !== "confirmed"));

// ------------------------------------------------------------------ queue

export type QueueTab = "unassigned" | "mine" | "awaiting" | "responses" | "inspection" | "decided";
export const QUEUE_TABS: { value: QueueTab; label: Bi; hint: Bi; empty: Bi }[] = [
  { value: "unassigned", label: b("Unassigned", "غير مسندة"),
    hint: b("Submitted filings no officer has taken yet. Claim one to start the review.", "بيانات مقدّمة لم يتسلمها أي مراجع بعد. أسند بياناً لنفسك لبدء المراجعة."),
    empty: b("Every submitted filing has an officer", "كل البيانات المقدمة مسندة لمراجع") },
  { value: "mine", label: b("Mine", "المسندة إليّ"),
    hint: b(`Open cases assigned to ${OFFICER}.`, "القضايا المفتوحة المسندة إلى ن. المطيري."),
    empty: b("Nothing assigned to you", "لا توجد قضايا مسندة إليك") },
  { value: "awaiting", label: b("Awaiting filer", "بانتظار مقدم البيان"),
    hint: b("Information requested; the filer has not answered yet.", "طُلبت معلومات ولم يرد مقدم البيان بعد."),
    empty: b("No open information requests", "لا توجد طلبات معلومات مفتوحة") },
  { value: "responses", label: b("Responses received", "ردود مستلمة"),
    hint: b("The filer answered an information request. The case is back with customs.", "رد مقدم البيان على طلب المعلومات وعادت القضية إلى الجمارك."),
    empty: b("No responses waiting", "لا توجد ردود بانتظار المراجعة") },
  { value: "inspection", label: b("Inspection", "الفحص"),
    hint: b("Referred for documentary, physical or X-ray inspection; result not yet recorded.", "أحيلت للفحص المستندي أو المادي أو بالأشعة ولم تُسجل النتيجة بعد."),
    empty: b("No inspections pending", "لا توجد عمليات فحص معلّقة") },
  { value: "decided", label: b("Decided", "صدر القرار"),
    hint: b("Signed decisions on record: accepted and cleared, or rejected.", "قرارات موقّعة: مقبولة ومُفرج عنها أو مرفوضة."),
    empty: b("No decisions yet", "لا توجد قرارات بعد") },
];
export const isQueueTab = (v: string | null): v is QueueTab => !!v && QUEUE_TABS.some((t) => t.value === v);

export function inTab(f: Filing, tab: QueueTab) {
  switch (tab) {
    case "unassigned": return f.status === "submitted" && !f.assignee;
    case "mine": return isMine(f) && isOpen(f);
    case "awaiting": return awaitingFiler(f);
    case "responses": return responseIn(f);
    case "inspection": return f.status === "inspection";
    case "decided": return isDecided(f);
  }
}

export type QueueSort = "risk" | "age" | "eta";
export function sortQueue(rows: Filing[], sort: QueueSort) {
  const age = (a: Filing, c: Filing) => a.submitted.localeCompare(c.submitted);
  return [...rows].sort((a, c) =>
    sort === "risk" ? c.riskScore - a.riskScore || age(a, c)
      : sort === "age" ? age(a, c) || c.riskScore - a.riskScore
        : a.eta.localeCompare(c.eta) || c.riskScore - a.riskScore);
}

/** Actionable work for customs right now: open and not waiting on the filer, highest risk first. */
export const actionable = (filings: Filing[]) => sortQueue(filings.filter((f) => isOpen(f) && !awaitingFiler(f)), "risk");

// ------------------------------------------------------------------ alerts

export type Alert = { f: Filing; tone: Tone; reasons: { text: Bi; tone: Tone }[] };
const RANK: Record<Tone, number> = { bad: 0, warn: 1, mark: 2, info: 3, ok: 4, neutral: 5 };
export function alertsFor(filings: Filing[], now: number): Alert[] {
  const out: Alert[] = [];
  for (const f of filings) {
    if (!isOpen(f)) continue;
    const reasons: Alert["reasons"] = [];
    if (f.riskScore >= 60) reasons.push({ tone: "bad", text: b(`Risk score ${f.riskScore} — red lane`, `درجة المخاطر ${f.riskScore} — المسار الأحمر`) });
    for (const c of f.checks) {
      if (c.override === "flagged") reasons.push({ tone: "bad", text: b(`Flagged by officer: ${c.label.en}`, `ميّزه المراجع: ${c.label.ar}`) });
      else if (c.result === "fail" && c.override !== "confirmed") reasons.push({ tone: "bad", text: b(`Failed: ${c.label.en}`, `فشل: ${c.label.ar}`) });
    }
    if (f.inspection?.result === "discrepancy") reasons.push({ tone: "bad", text: b("Inspection found a discrepancy", "وجد الفحص اختلافاً") });
    const age = ageMs(f, now);
    if (age > SLA_BREACH_H * HOUR && !awaitingFiler(f)) reasons.push({ tone: "warn", text: b(`SLA breached — open ${fmtDur(age, "en")}`, `تجاوز مهلة الخدمة — مفتوح منذ ${fmtDur(age, "ar")}`) });
    if (!reasons.length) continue;
    const tone = reasons.reduce<Tone>((t, r) => (RANK[r.tone] < RANK[t] ? r.tone : t), "neutral");
    out.push({ f, tone, reasons });
  }
  return out.sort((a, c) => RANK[a.tone] - RANK[c.tone] || c.f.riskScore - a.f.riskScore);
}

// ------------------------------------------------------------------ companies

export type VerifState = "verified" | "update" | "pending" | "queued" | "rejected" | "unverified";
export const VERIF: Record<VerifState, { label: Bi; tone: Tone }> = {
  verified: { label: b("Verified", "موثّقة"), tone: "ok" },
  update: { label: b("Verified · update in review", "موثّقة · تحديث قيد المراجعة"), tone: "info" },
  pending: { label: b("Verification in review", "التحقق قيد المراجعة"), tone: "warn" },
  queued: { label: b("Re-verification queued", "إعادة التحقق مجدولة"), tone: "info" },
  rejected: { label: b("Verification rejected", "رُفض التحقق"), tone: "bad" },
  unverified: { label: b("Not verified", "غير موثّقة"), tone: "warn" },
};
export function verificationOf(s: State, id: string): { state: VerifState; record?: Verification } {
  const c = s.companies[id];
  const record = s.verifications.find((v) => v.company === id);
  if (record?.state === "rejected") return { state: "rejected", record };
  if (record?.state === "pending_review") return { state: c?.verified ? "update" : "pending", record };
  if (record?.state === "queued") return { state: c?.verified ? "queued" : "pending", record };
  return { state: c?.verified ? "verified" : "unverified", record };
}

export type Note = { text: Bi; tone: Tone };
export type Profile = {
  c: Company;
  verif: { state: VerifState; record?: Verification };
  filings: Filing[];
  declared: Filing[];
  asImporter: number;
  asExporter: number;
  asBroker: number;
  open: number;
  valueKwd: number;
  avgRisk?: number;
  accepted: number;
  rejected: number;
  ports: Bi[];
  lastActivity?: string;
  notes: Note[];
};

const plural = (n: number, en: string, enMany: string) => (n === 1 ? `${n} ${en}` : `${n} ${enMany}`);

export function profileOf(s: State, id: string): Profile | undefined {
  const c = s.companies[id];
  if (!c) return undefined;
  const all = s.filings.filter((f) => f.status !== "draft");
  const filings = all.filter((f) => f.importer === id || f.exporter === id || f.broker === id).sort((a, x) => x.submitted.localeCompare(a.submitted));
  const declared = filings.filter((f) => f.importer === id || f.exporter === id);
  const verif = verificationOf(s, id);
  const asExporter = filings.filter((f) => f.exporter === id).length;

  const stamps = [
    ...filings.flatMap((f) => [f.submitted, ...f.history.map((h) => h.at), f.rfi?.response?.at, f.decision?.at]),
    verif.record?.submitted, verif.record?.decidedAt,
  ].filter((x): x is string => !!x);
  const lastActivity = stamps.sort().at(-1);

  const ports: Bi[] = [];
  for (const f of declared) if (!ports.some((p) => p.en === f.port.en)) ports.push(f.port);

  const notes: Note[] = [];
  if (verif.state === "rejected") notes.push({ tone: "bad", text: b("Verification rejected by Sila operations", "رفض فريق صلة التحقق") });
  else if ((verif.state === "unverified" || verif.state === "pending") && asExporter) notes.push({ tone: "bad", text: b("Exporter not verified — filings default to the red lane", "مصدّر غير موثّق — تُوجَّه بياناته إلى المسار الأحمر") });
  else if (verif.state === "pending") notes.push({ tone: "warn", text: b("Verification under manual review", "التحقق قيد المراجعة اليدوية") });
  else if (verif.state === "update") notes.push({ tone: "info", text: b("Registry change under review", "تعديل في السجل قيد المراجعة") });

  const coo = filings.filter((f) => f.exporter === id && f.checks.some((k) => k.key === "coo" && (k.override === "flagged" || (k.result === "fail" && k.override !== "confirmed")))).length;
  if (coo) notes.push({ tone: "bad", text: b(`Certificate of origin failed authentication on ${plural(coo, "filing", "filings")}`, `فشل التحقق من شهادة المنشأ في ${coo} بيان`) });
  const weight = declared.filter((f) => f.checks.some((k) => k.key === "weight" && (k.override === "flagged" || (k.result !== "pass" && k.override !== "confirmed")))).length;
  if (weight) notes.push({ tone: "warn", text: b(`Weight or package discrepancy on ${plural(weight, "filing", "filings")}`, `اختلاف في الأوزان أو الطرود في ${weight} بيان`) });
  const disc = declared.filter((f) => f.inspection?.result === "discrepancy").length;
  if (disc) notes.push({ tone: "bad", text: b(`Inspection discrepancy on ${plural(disc, "filing", "filings")}`, `اختلاف عند الفحص في ${disc} بيان`) });
  const rejected = declared.filter((f) => f.status === "rejected").length;
  if (rejected) notes.push({ tone: "bad", text: b(`${plural(rejected, "filing", "filings")} rejected`, `رُفض ${rejected} بيان`) });
  const highOpen = declared.filter((f) => isOpen(f) && f.risk === "high").length;
  if (highOpen) notes.push({ tone: "bad", text: b(`${plural(highOpen, "open high-risk filing", "open high-risk filings")}`, `${highOpen} بيان مفتوح مرتفع المخاطر`) });
  const rfi = filings.filter((f) => f.importer === id && awaitingFiler(f)).length;
  if (rfi) notes.push({ tone: "warn", text: b(`${plural(rfi, "information request", "information requests")} awaiting response`, `${rfi} طلب معلومات بانتظار الرد`) });
  if (declared.some((f) => f.hs.some((h) => h.replace(/\D/g, "").startsWith("7216")))) notes.push({ tone: "mark", text: b("Trades a commodity on anti-dumping watch (HS 7216)", "يتعامل بسلعة على قائمة مراقبة مكافحة الإغراق (7216)") });

  const scores = declared.map((f) => f.riskScore);
  return {
    c, verif, filings, declared, asImporter: filings.filter((f) => f.importer === id).length, asExporter, asBroker: filings.filter((f) => f.broker === id).length,
    open: filings.filter(isOpen).length, valueKwd: declared.reduce((a, f) => a + f.valueKwd, 0), avgRisk: mean(scores),
    accepted: declared.filter((f) => f.status === "accepted").length, rejected, ports, lastActivity, notes,
  };
}

// ------------------------------------------------------------------ reference data

export const PORT_INFO: Record<string, { code: string; coords: string }> = {
  "Shuwaikh Port": { code: "KWSWK", coords: "29.3551° N · 47.9372° E" },
  "Shuaiba Port": { code: "KWSAA", coords: "29.0381° N · 48.1627° E" },
  "Kuwait International Airport": { code: "KWKWI", coords: "29.2266° N · 47.9689° E" },
  "Al-Nuwaiseeb border": { code: "KWNWS", coords: "28.5597° N · 48.3911° E" },
  "Al-Salmi border": { code: "KWSLM", coords: "29.0736° N · 46.7022° E" },
};
export const portCode = (p: Bi) => PORT_INFO[p.en]?.code ?? "KW---";

export const COUNTRY: Record<string, Bi> = {
  KW: b("Kuwait", "الكويت"), CN: b("China", "الصين"), IN: b("India", "الهند"), TR: b("Türkiye", "تركيا"),
  SA: b("Saudi Arabia", "السعودية"), AE: b("United Arab Emirates", "الإمارات"), US: b("United States", "الولايات المتحدة"),
};

/** GCC Common Customs Tariff chapter headings (abridged). */
export const HS_CHAPTER: Record<string, Bi> = {
  "04": b("Dairy produce, eggs, honey", "منتجات الألبان والبيض والعسل"),
  "07": b("Edible vegetables", "خضروات صالحة للأكل"),
  "08": b("Edible fruit and nuts", "فواكه وثمار قشرية"),
  "09": b("Coffee, tea and spices", "بن وشاي وتوابل"),
  "10": b("Cereals", "حبوب"),
  "15": b("Animal or vegetable fats and oils", "شحوم وزيوت حيوانية أو نباتية"),
  "17": b("Sugars and sugar confectionery", "سكر ومصنوعات سكرية"),
  "19": b("Cereal preparations; bakers' wares", "محضرات الحبوب؛ منتجات المخابز"),
  "20": b("Preparations of vegetables and fruit", "محضرات خضر وفواكه"),
  "21": b("Miscellaneous edible preparations", "محضرات غذائية متنوعة"),
  "22": b("Beverages and vinegar", "مشروبات وخل"),
  "30": b("Pharmaceutical products", "منتجات الصيدلة"),
  "33": b("Essential oils and cosmetics", "زيوت عطرية ومستحضرات تجميل"),
  "39": b("Plastics", "لدائن ومصنوعاتها"),
  "40": b("Rubber", "مطاط ومصنوعاته"),
  "52": b("Cotton", "قطن"),
  "54": b("Man-made filaments", "شعيرات تركيبية"),
  "61": b("Apparel, knitted", "ملابس من مصنرات"),
  "62": b("Apparel, not knitted", "ملابس من غير المصنرات"),
  "64": b("Footwear", "أحذية"),
  "69": b("Ceramic products", "منتجات خزفية"),
  "72": b("Iron and steel", "حديد وصلب"),
  "73": b("Articles of iron or steel", "مصنوعات من حديد أو صلب"),
  "76": b("Aluminium", "ألومنيوم ومصنوعاته"),
  "84": b("Machinery and mechanical appliances", "آلات وأجهزة آلية"),
  "85": b("Electrical machinery and equipment", "آلات وأجهزة كهربائية"),
  "87": b("Vehicles", "مركبات"),
  "90": b("Optical and medical instruments", "أدوات بصرية وطبية"),
  "94": b("Furniture and lighting", "أثاث وإنارة"),
  "95": b("Toys, games and sports goods", "لعب وأدوات رياضية"),
};
export type Chapter = { chapter: string; desc: Bi; lines: number; filings: number; valueKwd: number };
/** Tariff chapters across filings; a filing's declared value is split evenly across its lines. */
export function hsChapters(filings: Filing[]): Chapter[] {
  const map = new Map<string, Chapter>();
  for (const f of filings) {
    const codes = f.hs.map((h) => h.replace(/\D/g, "")).filter((h) => h.length >= 2);
    if (!codes.length) continue;
    const seen = new Set<string>();
    for (const code of codes) {
      const ch = code.slice(0, 2);
      const row = map.get(ch) ?? { chapter: ch, desc: HS_CHAPTER[ch] ?? b(`Chapter ${ch}`, `الفصل ${ch}`), lines: 0, filings: 0, valueKwd: 0 };
      row.lines += 1;
      row.valueKwd += f.valueKwd / codes.length;
      if (!seen.has(ch)) { row.filings += 1; seen.add(ch); }
      map.set(ch, row);
    }
  }
  return [...map.values()].sort((a, c) => c.valueKwd - a.valueKwd);
}

/** Clearance-time bands (hours from submission to signed decision). */
export const CLEAR_BANDS: { max: number; label: Bi }[] = [
  { max: 2, label: b("< 2 h", "< 2 س") },
  { max: 4, label: b("2–4 h", "2–4 س") },
  { max: 8, label: b("4–8 h", "4–8 س") },
  { max: 24, label: b("8–24 h", "8–24 س") },
  { max: 48, label: b("24–48 h", "24–48 س") },
  { max: Infinity, label: b("> 48 h", "> 48 س") },
];
export const bandOf = (ms: number) => CLEAR_BANDS.findIndex((x) => ms / HOUR < x.max);
/** National reference distribution, share of decisions per band (sample data, last 30 days). */
export const NATIONAL_CLEARANCE = [41, 23, 16, 12, 5, 3];

// ------------------------------------------------------------------ CSV

const FORMULA = /^[=+\-@\t\r]/;
function cell(v: string | number | undefined | null) {
  if (v === undefined || v === null) return "";
  if (typeof v === "number") return String(v);
  // neutralise spreadsheet formula injection, then quote when needed
  const s = FORMULA.test(v) ? `'${v}` : v;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCsv(rows: (string | number | undefined | null)[][]) {
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
export function downloadCsv(filename: string, csv: string) {
  // BOM so spreadsheet apps read Arabic text as UTF-8
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
