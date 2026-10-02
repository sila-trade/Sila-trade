import type { Bi } from "../i18n";
import { DAY, docOf, isOpen } from "./engine";
import { isApproval } from "./process";
import { toKwd } from "./tariff";
import type { Shipment, State } from "./types";
import { DOC } from "./catalog";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Sila's signals on a file shared with customs (research/10 A7): what its checks found, plus what an officer would
 * want to look at first. Advisory only: the decision stays in MicroClear, and a signal never shows another trader's
 * file, only that a match exists.
 */
export type Level = "high" | "medium" | "low";
export type Signal = { key: string; level: Level; text: Bi };

const RANK: Record<Level, number> = { high: 0, medium: 1, low: 2 };

/** "1 day", "5 days"; "يوم واحد", "يومين", "5 أيام", "12 يوماً" */
const count = (n: number) => b(`${n} day${n === 1 ? "" : "s"}`, n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`);

/** Value per kilo of each invoice line, in dinars, keyed by the 6-digit HS code. */
function perKg(st: Pick<State, "docs">, s: Shipment) {
  const inv = docOf(st, s, "INV");
  const lines = inv?.lines ?? s.lines;
  return lines.filter((l) => l.grossKg > 0 && l.value > 0).map((l) => ({ hs: l.hs.replace(/\D/g, "").slice(0, 6), desc: l.desc, kwd: toKwd(l.value, inv?.currency ?? s.currency) / l.grossKg }));
}

export function signalsOf(st: State, s: Shipment, now = Date.now()): Signal[] {
  const out: Signal[] = [];
  // what the checks found
  for (const c of s.checks) if (c.state === "fail") out.push({ key: `check-${c.key}`, level: c.key === "duplicate" || c.key === "math" ? "high" : "medium", text: c.detail });
  // who sent it
  const exp = st.orgs[s.exporter];
  if (exp && exp.verified !== "verified") out.push({ key: "unverified", level: "medium", text: b(`${exp.short.en} isn't verified by Sila yet`, `${exp.short.ar} غير موثّقة من صلة بعد`) });
  // value per kilo far below other shipments of the same code
  const mine = perKg(st, s);
  if (mine.length) {
    const others = st.shipments.filter((x) => x.id !== s.id).flatMap((x) => perKg(st, x));
    for (const l of mine) {
      const same = others.filter((o) => o.hs === l.hs).map((o) => o.kwd).sort((a, c) => a - c);
      if (same.length < 2) continue;
      const median = same[Math.floor(same.length / 2)];
      if (l.kwd < median * 0.5) out.push({ key: `value-${l.hs}`, level: "high", text: b(`${l.desc.en}: KWD ${l.kwd.toFixed(2)} a kilo, under half the KWD ${median.toFixed(2)} on other shipments of HS ${l.hs}`, `${l.desc.ar}: ${l.kwd.toFixed(2)} د.ك للكيلو، أقل من نصف ${median.toFixed(2)} د.ك في شحنات أخرى للرمز ${l.hs}`) });
    }
  }
  // origin on the invoice lines against what the certificate of origin says
  const coo = docOf(st, s, "COO");
  const said = new Set((coo?.lines ?? []).map((l) => l.origin).filter(Boolean));
  if (said.size) {
    const odd = [...new Set((docOf(st, s, "INV")?.lines ?? s.lines).map((l) => l.origin).filter((o) => o && !said.has(o)))];
    if (odd.length) out.push({ key: "origin", level: "medium", text: b(`Invoice lines show origin ${odd.join(", ")}; the certificate of origin says ${[...said].join(", ")}`, `بنود الفاتورة تُظهر المنشأ ${odd.join("، ")}، وشهادة المنشأ تقول ${[...said].join("، ")}`) });
  }
  // an approval still missing close to arrival
  const days = Math.round((new Date(s.eta).getTime() - now) / DAY);
  const when = days < 0 ? b("the goods were due already", "وقد حلّ موعد وصول البضاعة") : days === 0 ? b("the goods arrive today", "والبضاعة تصل اليوم") : days === 1 ? b("the goods arrive tomorrow", "والبضاعة تصل غداً") : b(`the goods arrive in ${count(days).en}`, `والبضاعة تصل خلال ${count(days).ar}`);
  for (const it of s.checklist) if (isApproval(it.type) && isOpen(it) && days <= 7) out.push({ key: `approval-${it.type}`, level: "medium", text: b(`${DOC[it.type].name.en} not in yet; ${when.en}`, `${DOC[it.type].name.ar} لم تصل بعد، ${when.ar}`) });
  // less notice than the post asks for
  const want = st.posts?.[s.post]?.notice;
  const notice = Math.round((new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY);
  if (want && s.customs.shared && notice < want) out.push({ key: "notice", level: "low", text: notice > 0 ? b(`Shared ${count(notice).en} before arrival; the post asks for ${count(want).en}`, `شورك قبل الوصول بـ${count(notice).ar}، ويطلب المركز ${count(want).ar}`) : b(`Shared on or after arrival; the post asks for ${count(want).en} before`, `شورك عند الوصول أو بعده، ويطلب المركز إشعاراً قبل ${count(want).ar}`) });
  return out.sort((a, c) => RANK[a.level] - RANK[c.level]);
}

/** How much a file needs an officer's attention: its highest signal. */
export const attentionOf = (signals: Signal[]): Level | undefined => signals[0]?.level;
export const ATTENTION_RANK = (l?: Level) => (l ? RANK[l] : 3);
