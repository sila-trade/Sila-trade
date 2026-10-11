import type { Bi } from "../i18n";
import { fmtDate } from "../format";
import { clock } from "./env";
import { DAY, docOf, exportGaps, gateOf, invoiceCurrency, isOpen, originClaim, postConfig, simFile } from "./engine";
import { isApproval } from "./process";
import { toKwd } from "./tariff";
import type { Shipment, State } from "./types";
import { KYB_NAME, kybStatus } from "./kyb";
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
export type Signal = { key: string; level: Level; text: Bi; stake?: number };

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
    const n = Math.round(stake).toLocaleString("en-GB");
    // a duty-free claim the certificate doesn't back weighs as a failed check, though it only flags
    const level = claim?.state === "fail" ? "high" : c.state === "warn" ? "medium" : c.key === "duplicate" || c.key === "math" || stake > 0 ? "high" : "medium";
    out.push({ key: `check-${c.key}`, level, ...(stake > 0
      ? { stake, text: b(`${c.detail.en}. Duty at stake: about KWD ${n}`, `${c.detail.ar}. الرسوم المعرّضة للخطر: نحو ${n} د.ك`) } : { text: c.detail }) });
  }
  // an agency has suspended imports of the goods
  for (const m of measuresFor(st, s).filter((x) => x.action === "ban")) {
    const o = st.orgs[m.org]?.short ?? b("An agency", "جهة");
    const t = measureText(st, m);
    out.push({ key: `measure-${m.id}`, level: "high", text: b(`${o.en} measure ${m.ref}: ${t.en}`, `إجراء ${o.ar} ${m.ref}: ${t.ar}`) });
  }
  // who sent it: its verification, kept up to date by monitoring
  const exp = st.orgs[s.exporter];
  const status = kybStatus(exp);
  if (exp?.suspended) out.push({ key: "unverified", level: "high", text: b(`${exp.short.en} is suspended on Sila`, `${exp.short.ar} معلّقة في صلة`) });
  else if (exp?.kyb?.refused) out.push({ key: "unverified", level: "high", text: b(`Sila couldn't verify ${exp.short.en}: ${exp.kyb.refused.reasons.map((r) => r.en).join("; ")}`, `تعذّر على صلة توثيق ${exp.short.ar}: ${exp.kyb.refused.reasons.map((r) => r.ar).join("؛ ")}`) });
  else if (exp?.kyb && status === "hold") {
    const alert = exp.kyb.alerts.find((a) => a.state === "open" && (a.kind === "sanctions" || a.kind === "registry"));
    out.push({ key: "unverified", level: "high", text: !alert && exp.kyb.checks.registry.state === "suspended"
      ? b(`${exp.short.en}: ${KYB_NAME.registry.en.toLowerCase()} changed and is being checked again`, `${exp.short.ar}: تغيّر ${KYB_NAME.registry.ar} ويُعاد التحقق منه`)
      : b(`${exp.short.en}: ${alert ? alert.text.en.charAt(0).toLowerCase() + alert.text.en.slice(1) : "verification on hold"}`, `${exp.short.ar}: ${alert ? alert.text.ar : "التوثيق معلّق"}`) });
  } else if (exp?.kyb && status !== "verified") {
    out.push({ key: "unverified", level: "medium", text: status === "review" ? b(`${exp.short.en}: Sila is verifying the company`, `${exp.short.ar}: تتحقق صلة من الشركة`) : b(`${exp.short.en} hasn't given what verifies it yet`, `${exp.short.ar} لم تقدّم ما يوثّقها بعد`) });
  } else if (exp && !exp.kyb && exp.verified !== "verified") out.push({ key: "unverified", level: "medium", text: b(`${exp.short.en}: company verification pending`, `${exp.short.ar}: توثيق الشركة قيد الإجراء`) });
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
    const others = st.shipments.filter((x) => x.id !== s.id && x.customs.shared && x.post === s.post).flatMap((x) => perKg(st, x));
    for (const l of mine) {
      const same = others.filter((o) => o.hs === l.hs).map((o) => o.kwd).sort((a, c) => a - c);
      if (same.length < 2) continue;
      const median = same[Math.floor(same.length / 2)];
      if (l.kwd < median * 0.5) out.push({ key: `value-${l.hs}`, level: "high", text: b(`${l.desc.en}: KWD ${l.kwd.toFixed(2)} a kilo, under half the KWD ${median.toFixed(2)} on other shipments of HS ${l.hs}`, `${l.desc.ar}: ${l.kwd.toFixed(2)} د.ك للكيلو، أقل من نصف ${median.toFixed(2)} د.ك في شحنات أخرى للرمز ${l.hs}`) });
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
  const want = postConfig(st, s.post, simFile(st, s))?.notice;
  const notice = s.eta ? Math.round((new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY) : Infinity;
  if (want && s.customs.shared && notice < want) out.push({ key: "notice", level: "low", text: notice > 0 ? b(`Sent to customs ${count(notice).en} before arrival; the post asks for ${count(want).en}`, `أُرسل إلى الجمارك قبل الوصول بـ${count(notice).ar}، ويطلب المركز ${count(want).ar}`) : b(`Sent to customs on or after arrival; the post asks for ${count(want).en} before`, `أُرسل إلى الجمارك عند الوصول أو بعده، ويطلب المركز إشعاراً قبل ${count(want).ar}`) });
  return out.sort((a, c) => RANK[a.level] - RANK[c.level]);
}

/** The duty at stake across a file's signals, in dinars. */
export const dutyAtStake = (sig: Signal[]) => Math.round(sig.reduce((a, x) => a + (x.stake ?? 0), 0));

/** How much a file needs an officer's attention: its highest signal. */
export const attentionOf = (signals: Signal[]): Level | undefined => signals[0]?.level;
export const ATTENTION_RANK = (l?: Level) => (l ? RANK[l] : 3);
