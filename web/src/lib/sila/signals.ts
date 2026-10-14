import type { Bi } from "../i18n";
import { HOME } from "./home";
import { POSTS } from "./catalog";
import { atCustoms } from "./policy";
import { fmtDate } from "../format";
import { clock } from "./env";
import { DAY, docOf, exportGaps, gateOf, invoiceCurrency, isOpen, land, originClaim } from "./engine";
import { isApproval } from "./process";
import { hasRate, toKwd } from "./tariff";
import type { Line, Shipment, State } from "./types";
import { openAlerts } from "./kyb";
import { measuresFor, measureText, sidesFor } from "./agency";
import { LOOK_CLOSELY, valuationOf, valuationText, WORTH_A_CHECK } from "./valuation";
import { customsValue, valueUplift } from "./value";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Sila's signals on a file shared with customs (research/10 A7): what its checks found, plus what an officer would
 * want to look at first. Advisory only: the decision stays in MicroClear, and a signal never shows another trader's
 * file, only that a match exists.
 */
export type Level = "high" | "medium" | "low";
/** `stake`: the duty, in dinars, a value well under Kuwait's imports of the same goods would carry */
/** `text`: one line, for a list; `more`: what is behind it, with its legal basis, for the file. */
export type Signal = { key: string; level: Level; text: Bi; more?: Bi; stake?: number };

const RANK: Record<Level, number> = { high: 0, medium: 1, low: 2 };

/** "1 day", "5 days"; "يوم واحد", "يومين", "5 أيام", "12 يوماً" */
const count = (n: number) => b(`${n} day${n === 1 ? "" : "s"}`, n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`);

/** Value per kilo of each invoice line, in dinars, keyed by the 6-digit HS code. */
/**
 * What a line's value is compared at: its share of the file's CIF value, as customs values it and as the benchmarks
 * are; none until that value is complete (an FOB or EXW price waits for its freight invoice).
 */
export function cifUplift(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): number | undefined {
  const v = customsValue(st, s);
  return v.complete && v.rated ? valueUplift(v) : undefined;
}

function perKg(st: Pick<State, "docs">, s: Shipment) {
  const inv = docOf(st, s, "INV");
  const uplift = cifUplift(st, s);
  if (uplift === undefined) return [];
  const lines = inv?.lines ?? s.lines;
  return lines.filter((l) => l.grossKg > 0 && l.value > 0).map((l) => ({ hs: l.hs.replace(/\D/g, "").slice(0, 6), desc: l.desc, kwd: (toKwd(l.value, inv?.currency ?? s.currency) * uplift) / l.grossKg })).filter((x) => Number.isFinite(x.kwd));
}

/** One comparison of a declared value: what it found (in line, worth a check, well under), or why there was none. */
export type ValueFinding = { state: "ok" | "warn" | "bad" | "none"; text: Bi; stake?: number };

/**
 * What Sila compared the declared value with, line by line, as customs reads it on the file: Kuwait's import prices
 * for the product from that country (UN Comtrade), the other shipments of the same code at the post, and the export
 * declaration. Each says what it found, or why there was nothing to compare with, so the officer sees what was checked,
 * not only what was flagged. Advisory: the customs value is decided in MicroClear (WTO Valuation Agreement).
 */
export function valueReview(st: State, s: Shipment) {
  const inv = docOf(st, s, "INV");
  if (!inv?.lines?.length) return undefined;
  const currency = invoiceCurrency(st, s), uplift = cifUplift(st, s);
  const n = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (x: number) => b(`${HOME.currency.code} ${n(x)}`, `${n(x)} ${HOME.currency.ar}`);
  const post = POSTS[s.post] ? b(`at ${POSTS[s.post].name.en}`, `في ${POSTS[s.post].name.ar}`) : b("at this post", "في هذا المركز");
  const exported = exportGaps(st, s);
  const priced = new Set(exported?.under.map((g) => g.hs) ?? []);
  // the other files at the post, per kilo, by code (another trader's file is never shown, only the median)
  const others = st.shipments.filter((x) => x.id !== s.id && atCustoms(x) && x.post === s.post).flatMap((x) => perKg(st, x));
  const mine = new Map(perKg(st, s).map((x) => [x.hs, x.kwd]));
  const lines = inv.lines.map((l: Line) => {
    const hs6 = l.hs.replace(/\D/g, "").slice(0, 6);
    const from = land(l.origin);
    let bench: ValueFinding;
    if (uplift === undefined) bench = { state: "none", text: b("Compared once the freight invoice is in: the benchmark is a CIF price", "يُقارن حين تصل فاتورة الشحن: السعر المرجعي سعر CIF") };
    else if (!hasRate(currency)) bench = { state: "none", text: b(`No exchange rate for ${currency}`, `لا سعر صرف لعملة ${currency}`) };
    else if (!l.netKg) bench = { state: "none", text: b("No net weight on the invoice line to compare a price per kilo", "لا وزن صافياً في بند الفاتورة لمقارنة السعر للكيلو") };
    else {
      const v = valuationOf(l, { currency, uplift }, st.benchmarks);
      if (!v) bench = { state: "none", text: b(`No reference price: Kuwait's import statistics (UN Comtrade) have no imports of HS ${hs6} from ${from.en}`, `لا سعر مرجعي: لا تذكر إحصاءات واردات الكويت (UN Comtrade) واردات من الرمز ${hs6} من ${from.ar}`) };
      else {
        const state = v.ratio < LOOK_CLOSELY ? "bad" as const : v.ratio < WORTH_A_CHECK ? "warn" as const : "ok" as const;
        const at = b(`${money(v.declared).en} ${v.per.en}; Kuwait's imports from ${from.en}: ${money(v.benchmark).en} (UN Comtrade, ${v.years}, CIF), ${Math.round(v.ratio * 100)}%`,
          `${money(v.declared).ar} ${v.per.ar}؛ واردات الكويت من ${from.ar}: ${money(v.benchmark).ar} (UN Comtrade، ${v.years}، CIF)، ${Math.round(v.ratio * 100)}%`);
        // the export declaration, when it prices the line, gives the duty at stake instead
        const stake = state !== "ok" && !priced.has(hs6) && v.stake > 0 ? v.stake : undefined;
        bench = { state, text: stake ? b(`${at.en}. About ${money(stake).en} of duty at stake`, `${at.ar}. نحو ${money(stake).ar} من الرسوم معرّضة للخطر`) : at, ...(stake ? { stake } : {}) };
      }
    }
    let peers: ValueFinding;
    const own = mine.get(hs6);
    const same = others.filter((o) => o.hs === hs6).map((o) => o.kwd).sort((a, c) => a - c);
    if (own === undefined) peers = { state: "none", text: uplift === undefined ? b("Compared once the freight invoice is in", "يُقارن حين تصل فاتورة الشحن") : b("No gross weight on the invoice line", "لا وزن قائماً في بند الفاتورة") };
    else if (same.length < 2) peers = { state: "none", text: b(`Fewer than two other shipments of HS ${hs6} ${post.en} to compare with`, `أقل من شحنتين أخريين للرمز ${hs6} ${post.ar} للمقارنة`) };
    else {
      const median = same[Math.floor(same.length / 2)];
      const text = b(`${money(own).en} a kilo; the middle of ${same.length} other shipments ${post.en}: ${money(median).en}`, `${money(own).ar} للكيلو؛ والوسيط في ${same.length} شحنات أخرى ${post.ar}: ${money(median).ar}`);
      peers = { state: own < median * 0.5 ? "bad" : "ok", text };
    }
    return { line: l, bench, peers };
  });
  const exportStake = Math.round((exported?.under.reduce((a, g) => a + g.stake, 0) ?? 0) * 1000) / 1000;
  const exportFinding: ValueFinding = !exported ? { state: "none", text: b("Not on the file", "ليس في الملف") }
    : exported.under.length ? { state: "bad", text: b(`The invoice is lower than the export declaration ${exported.doc.number}${exportStake ? `: about ${money(exportStake).en} of duty at stake` : ""}`, `الفاتورة أقل من بيان التصدير ${exported.doc.number}${exportStake ? `: نحو ${money(exportStake).ar} من الرسوم معرّضة للخطر` : ""}`), ...(exportStake ? { stake: exportStake } : {}) }
      : { state: "ok", text: b(`Matches the invoice (${exported.doc.number})`, `يطابق الفاتورة (${exported.doc.number})`) };
  const stake = Math.round((lines.reduce((a, x) => a + (x.bench.stake ?? 0), 0) + exportStake) * 1000) / 1000;
  return { lines, export: exportFinding, stake };
}

export function signalsOf(st: State, s: Shipment, now = clock()): Signal[] {
  const out: Signal[] = [];
  // what the checks found; a duty-free origin that isn't backed, or an invoice under the export declaration, with the
  // duty at stake
  const exported = exportGaps(st, s);
  for (const c of s.checks) {
    // (a duty-free origin sold out of a free zone is worth a check even when the check only warns)
    if (c.state !== "fail" && !(c.state === "warn" && c.key === "origin")) continue;
    const claim = c.key === "origin" ? originClaim(st, s) : undefined;
    const stake = claim?.state === "fail" || claim?.state === "warn" ? claim.stake : c.key === "export" ? Math.round((exported?.under.reduce((a, g) => a + g.stake, 0) ?? 0) * 1000) / 1000 : 0;
    // a duty-free claim the certificate doesn't back weighs as a failed check, though it only flags
    const level = claim?.state === "fail" ? "high" : c.state === "warn" ? "medium" : c.key === "duplicate" || c.key === "math" || stake > 0 ? "high" : "medium";
    // a duty-free claim reads in one line; what isn't met, and why in law, is on the file
    const head = claim ? (claim.state === "fail" ? b("Duty-free origin claim not met", "لم يثبت الإعفاء بالمنشأ") : b("Duty-free origin claim not shown", "الإعفاء بالمنشأ غير مُثبت")) : undefined;
    out.push({ key: `check-${c.key}`, level, text: head ?? c.detail, ...(head ? { more: c.detail } : {}), ...(stake > 0 ? { stake } : {}) });
  }
  // an agency has suspended imports of the goods
  for (const m of measuresFor(st, s).filter((x) => x.action === "ban")) {
    const o = st.orgs[m.org]?.short ?? b("An agency", "جهة");
    const t = measureText(st, m);
    out.push({ key: `measure-${m.id}`, level: "high", text: b(`${o.en} measure ${m.ref}: ${t.en}`, `إجراء ${o.ar} ${m.ref}: ${t.ar}`) });
  }
  // the supplier: only what outside sources found on it, a change in its registry nobody has cleared yet, or a sanctions
  // match Sila's reviewer confirmed (a possible match it hasn't looked at is name likeness, not a finding); how far Sila's
  // own verification of it has got is not customs' concern
  const exp = st.orgs[s.exporter];
  const confirmed = [...(exp?.kyb?.alerts ?? []), ...(exp?.alerts ?? [])].filter((x) => x.kind === "sanctions" && x.state === "confirmed");
  for (const a of exp ? [...openAlerts(exp).filter((x) => x.kind === "registry"), ...confirmed] : []) {
    const sure = a.state === "confirmed" ? b(". Sila's reviewer confirmed it", ". أكّده مراجع صلة") : b("", "");
    out.push({ key: `supplier-${a.id}`, level: "high", text: b(`${exp!.short.en}, the supplier: ${a.text.en.charAt(0).toLowerCase()}${a.text.en.slice(1)}${sure.en}`, `${exp!.short.ar}، المورد: ${a.text.ar}${sure.ar}`) });
  }
  // the invoice's values against Kuwait's imports of the same product from the same country: the duty at stake
  // (not for a product the export declaration already prices: that is the stronger evidence)
  const valued = new Set<string>();
  const priced = new Set(exported?.under.map((g) => g.hs) ?? []);
  const uplift = cifUplift(st, s);
  for (const l of uplift === undefined ? [] : docOf(st, s, "INV")?.lines ?? []) {
    if (priced.has(l.hs.replace(/\D/g, "").slice(0, 6))) { valued.add(l.hs); continue; }
    const v = valuationOf(l, { currency: invoiceCurrency(st, s), uplift }, st.benchmarks);
    if (!v || v.ratio >= WORTH_A_CHECK || v.stake <= 0) continue;
    valued.add(l.hs);
    out.push({ key: `valuation-${l.hs}`, level: v.ratio < LOOK_CLOSELY ? "high" : "medium", text: valuationText(l, v), stake: v.stake });
  }
  // value per kilo far below other shipments of the same code (unless the benchmark already says so)
  const mine = perKg(st, s).filter((l) => !valued.has(l.hs));
  if (mine.length) {
    // only files shared with customs at the same post: one trader's prices are not shown against another's otherwise
    const others = st.shipments.filter((x) => x.id !== s.id && atCustoms(x) && x.post === s.post).flatMap((x) => perKg(st, x));
    for (const l of mine) {
      const same = others.filter((o) => o.hs === l.hs).map((o) => o.kwd).sort((a, c) => a - c);
      if (same.length < 2) continue;
      const median = same[Math.floor(same.length / 2)];
      if (l.kwd < median * 0.5) out.push({ key: `value-${l.hs}`, level: "high", text: b(`${l.desc.en}: ${HOME.currency.code} ${l.kwd.toFixed(2)} a kilo, under half the ${HOME.currency.code} ${median.toFixed(2)} on other shipments of HS ${l.hs}`, `${l.desc.ar}: ${l.kwd.toFixed(2)} ${HOME.currency.ar} للكيلو، أقل من نصف ${median.toFixed(2)} ${HOME.currency.ar} في شحنات أخرى للرمز ${l.hs}`) });
    }
  }
  // an approval still missing close to arrival
  // (only once the arrival date is known)
  const days = s.eta ? Math.round((new Date(s.eta).getTime() - now) / DAY) : Infinity;
  const when = days < 0 ? b("the goods were due already", "وقد حلّ موعد وصول البضاعة") : days === 0 ? b("the goods arrive today", "والبضاعة تصل اليوم") : days === 1 ? b("the goods arrive tomorrow", "والبضاعة تصل غداً") : b(`the goods arrive in ${count(days).en}`, `والبضاعة تصل خلال ${count(days).ar}`);
  // (not when the agency has booked its inspection or sampling: the approval follows that, after arrival; nor an agency's
  // release, which it gives on the filed declaration, after arrival)
  // (one the broker applied for says so, with the agency's reference)
  for (const it of s.checklist) if (isApproval(it.type) && gateOf(it) === "declaration" && isOpen(it) && days <= 7 && !sidesFor(st, s, it).some((x) => x.side.booked)) {
    const ap = it.progress, ref = ap?.ref ? ` (${ap.ref})` : "";
    out.push({ key: `approval-${it.type}`, level: "medium", text: ap
      ? b(`${it.label.en} applied for on ${fmtDate(ap.appliedAt, "en")}${ref}, not in yet; ${when.en}`, `قُدّم طلب ${it.label.ar} في ${fmtDate(ap.appliedAt, "ar")}${ref} ولم يصل بعد، ${when.ar}`)
      : b(`${it.label.en} not in yet; ${when.en}`, `لم يصل بعد: ${it.label.ar}، ${when.ar}`) });
  }
  // less notice than the post asks for
  const want = st.posts?.[s.post]?.notice;
  const notice = s.eta ? Math.round((new Date(s.eta).getTime() - new Date(s.customs.reachedAt ?? s.customs.sharedAt ?? s.createdAt).getTime()) / DAY) : Infinity;
  if (want && atCustoms(s) && notice < want) out.push({ key: "notice", level: "low", text: notice > 0 ? b(`Sent to customs ${count(notice).en} before arrival; the post asks for ${count(want).en}`, `أُرسل إلى الجمارك قبل الوصول بـ${count(notice).ar}، ويطلب المركز ${count(want).ar}`) : b(`Sent to customs on or after arrival; the post asks for ${count(want).en} before`, `أُرسل إلى الجمارك عند الوصول أو بعده، ويطلب المركز إشعاراً قبل ${count(want).ar}`) });
  return out.sort((a, c) => RANK[a.level] - RANK[c.level]);
}

/** The duty at stake across a file's signals, in dinars. */
export const dutyAtStake = (sig: Signal[]) => Math.round(sig.reduce((a, x) => a + (x.stake ?? 0), 0));

/** How much a file needs an officer's attention: its highest signal. */
export const attentionOf = (signals: Signal[]): Level | undefined => signals[0]?.level;
