import { type Bi } from "../i18n";
import { atCustoms } from "./policy";
import { arrivalAhead, type CountStage, countStage, customsReview, customsSide, docOf, goodsLines, isDone, noticeDays, reachedCustomsAt } from "./engine";
import { kybStatus } from "./kyb";
import { dutyAtStake, signalsOf } from "./signals";
import type { Shipment, State } from "./types";
import { HOME } from "./home";
import { kwDay } from "../format";
import { isCancelled } from "./stage";

// The integrity brief for the head of a post (07 §8.2): what the files shared with the post show, counted from the
// files themselves. The head's page counts the post's current files; each month Sila keeps the month's brief, counted
// from the files shared during it (`server/src/ops/briefs.ts`).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The problems the checks catch, as the brief names them. */
export const PROBLEMS = {
  weights: b("Weights or packages disagree", "عدم تطابق الأوزان أو الطرود"),
  hs: b("HS code not in Kuwait's tariff, or goods prohibited", "رمز غير موجود في التعرفة الكويتية أو بضاعة ممنوعة"),
  math: b("Invoice doesn't add up", "خطأ في حساب الفاتورة"),
  consignee: b("Consignee isn't the licence holder", "المرسل إليه ليس صاحب الرخصة"),
  duplicate: b("Documents reused from another file", "مستندات مكررة من ملف آخر"),
  declared: b("Documents differ from what the file declares", "مستندات تخالف ما يصرّح به الملف"),
  origin: b("Origin disagrees, or a duty-free origin isn't backed", "منشأ غير متطابق أو منشأ معفى غير مُثبت"),
  export: b("Invoice under the export declaration", "فاتورة دون بيان التصدير"),
  issuer: b("Sender not yet verified", "مرسل غير موثّق بعد"),
} satisfies Record<string, Bi>;
export type Problem = keyof typeof PROBLEMS;

/** The signals on shared files, as the brief names them. */
export const SIGNALS = {
  valuation: b("Value well under Kuwait's imports of the same goods", "قيمة دون واردات الكويت من السلع نفسها"),
  overvalue: b("Value far above Kuwait's imports of the same goods", "قيمة تفوق كثيراً واردات الكويت من السلع نفسها"),
  antidumping: b("Goods under a GCC anti-dumping duty", "بضاعة يشملها رسم خليجي لمكافحة الإغراق"),
  supplier: b("Supplier on a sanctions list or changed in its registry", "مورد في قائمة عقوبات أو تغيّر في سجله التجاري"),
  approval: b("Approval missing near arrival", "موافقة ناقصة قرب الوصول"),
  notice: b("Sent later than the post asks", "أُرسل متأخراً عمّا يطلبه المركز"),
  check: b("A check failed", "فحص لم ينجح"),
} satisfies Record<string, Bi>;
export type SignalKind = keyof typeof SIGNALS;

export type BriefFigures = {
  /** files counted, and how many customs reviewed before arrival */
  files: number;
  reviewed: number;
  /** days between sharing and arrival, on average */
  noticeDays: number;
  /** files with each problem the checks caught, and the total */
  problems: Record<Problem, number>;
  caught: number;
  /** files carrying each signal */
  signals: Record<SignalKind, number>;
  /** duty at stake in dinars, and on how many files */
  stake: number;
  staked: number;
  /** files by country of origin, most first */
  origins: [string, number][];
  /** files by product, the tariff's chapter of their goods (a file in each chapter it carries), most first, the ten
   * most: [chapter, files, files a check or a signal flagged]. Absent on briefs made before (the owner, 11 December) */
  products?: [string, number, number][];
  /** invoices on the files, and how many a verified exporter signed */
  invoices: number;
  signedByVerified: number;
  /** exporters whose verification is on hold */
  onHold: string[];
  /** files by stage */
  // (a file held by a body's ban counts with the problems: a check it failed)
  stages: Record<Exclude<CountStage, "cancelled" | "held">, number>;
};

/** The brief's figures over the files given (shared with the post), as they stand now. */
export function briefOf(st: State, files: Shipment[], now: number): BriefFigures {
  // the notice customs had: from sharing to the arrival date, on the files whose arrival date is known
  const notice = files.map(noticeDays).filter((n): n is number => n !== undefined);
  // a problem the checks found (failed) before the file was declared, put right since or not; not a warning
  const flagged = (k: string) => files.filter((s) => !!s.caught?.[k] || s.checks.some((c) => c.key === k && c.state === "fail")).length;
  const problems = Object.fromEntries(Object.keys(PROBLEMS).map((k) => [k, flagged(k)])) as Record<Problem, number>;
  const all = files.map((s) => signalsOf(st, s, now));
  const kinds = all.map((x) => x.map((y) => y.key.replace(/-.*/, "")));
  const signals = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, kinds.filter((x) => x.includes(k)).length])) as Record<SignalKind, number>;
  const origins = Object.entries(files.reduce<Record<string, number>>((a, s) => ({ ...a, [s.origin.country]: (a[s.origin.country] ?? 0) + 1 }), {})).sort((a, c) => c[1] - a[1]);
  const invoices = files.map((s) => docOf(st, s, "INV")).filter((d) => !!d);
  const byChapter = new Map<string, [number, number]>();
  files.forEach((s, i) => {
    const hit = all[i].length > 0 || Object.keys(PROBLEMS).some((k) => !!s.caught?.[k] || s.checks.some((c) => c.key === k && c.state === "fail"));
    for (const ch of new Set(goodsLines(st, s).map((l) => l.hs.replace(/\D/g, "").slice(0, 2)).filter((c) => c.length === 2))) {
      const [n, f] = byChapter.get(ch) ?? [0, 0];
      byChapter.set(ch, [n + 1, f + (hit ? 1 : 0)]);
    }
  });
  const products = [...byChapter].map(([ch, [n, f]]) => [ch, n, f] as [string, number, number]).sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0])).slice(0, 10);
  const count = (x: CountStage) => files.filter((s) => countStage(s) === x).length;
  return {
    files: files.length,
    reviewed: files.filter((s) => customsReview(s)).length,
    noticeDays: Math.round(notice.reduce((a, x) => a + x, 0) / Math.max(1, notice.length)),
    problems, caught: Object.values(problems).reduce((a, n) => a + n, 0),
    signals,
    stake: all.reduce((a, x) => a + dutyAtStake(x), 0), staked: all.filter((x) => dutyAtStake(x) > 0).length,
    origins, products,
    invoices: invoices.length,
    // verified now: every check made and nothing found since (an exporter on hold doesn't count)
    signedByVerified: invoices.filter((d) => kybStatus(st.orgs[d.issuer]) === "verified").length,
    onHold: [...new Set(invoices.map((d) => d.issuer))].filter((id) => kybStatus(st.orgs[id]) === "hold"),
    stages: { collecting: count("collecting"), problems: count("problems") + count("held"), ready: count("ready"), approved: count("approved"), declared: count("declared") },
  };
}

/** The files arriving at the posts given that customs can't open (State.noAccess): never shared, or withdrawn. */
export const noAccessAt = (st: State, posts: string | string[]) => {
  const set = new Set(Array.isArray(posts) ? posts : [posts]);
  return (st.noAccess ?? []).filter((w) => set.has(w.post));
};

/** Of them, those whose importer withdrew customs' access after they reached it (audit PRC-02, the owner, 5 December). */
export const withdrawnAt = (st: State, posts: string | string[]) =>
  noAccessAt(st, posts).filter((w) => !!w.withdrawnAt).map((w) => ({ id: w.id, post: w.post, at: w.withdrawnAt }));

/** Shipments the trader shared with customs, for the posts given (need to know, 07 §4). */
export const sharedAt = (st: State, posts: string | string[]) => {
  const set = new Set(Array.isArray(posts) ? posts : [posts]);
  // (a file its importer cancelled leaves customs' desk: the owner, 31 October)
  return st.shipments.filter((s) => atCustoms(s) && !isCancelled(s) && set.has(s.post));
};

/**
 * A file on customs' pre-arrival desk: shared with it, not done (cancelled or released: engine.ts isDone), and its goods
 * not in yet (arriving today or later, or no arrival date yet). Once they are in it leaves the desk; look-up still finds
 * it. The server counts the same (core/projection.ts postCounts).
 */
export const isOpenForCustoms = (s: Shipment) => !isDone(s) && arrivalAhead(s.eta);

/** The month a moment falls in, at home, as YYYY-MM. */
export const monthOf = (at: string | number) => kwDay(at).slice(0, 7);
/** The month before the one given. */
export const monthBefore = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};
/** A month's name: "September 2026". */
export const monthName = (month: string, lang: "en" | "ar" = "en") =>
  new Date(`${month}-15T00:00:00Z`).toLocaleDateString(HOME.locale[lang as "en" | "ar"], { month: "long", year: "numeric", timeZone: "UTC" });

/** The files shared with the post during the month, in Kuwait time (not cancelled). */
export const sharedIn = (st: State, post: string, month: string) =>
  sharedAt(st, post).filter((s) => !isCancelled(s) && monthOf(reachedCustomsAt(s) ?? customsSide(s).sharedAt ?? s.createdAt) === month);
