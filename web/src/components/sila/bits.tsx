"use client";
import { BANK_DOCS } from "@/lib/sila/bank";
import { spellOut } from "@/lib/sila/spell";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleAlert, FileText, Plane, Ship, Truck, type LucideIcon } from "lucide-react";
import { type Bi, type Lang, owns, tidy, lowerFirst } from "@/lib/i18n";
import { COUNTRY, ITEM_STATE, OVERDUE, POSTS, STAGE } from "@/lib/sila/catalog";
import { gateOf, hasArrived, isDeclared, isOverdue, kybNeed, leavesFrom, progress, stage, waitsFor } from "@/lib/sila/engine";
import type { ChecklistItem, Mode, Org, Shipment, State } from "@/lib/sila/types";
import { KYB_STATUS, kybStatus } from "@/lib/sila/kyb";
import { flags, refusals, submitBlockers } from "@/lib/sila/procedure";
import type { Blocker } from "@/lib/sila/refuse";
import { awaitsVerification, papersWhy, type Actor } from "@/lib/sila/policy";
import { useSila } from "@/lib/sila/store";
import { useMe } from "@/lib/sila/me";
import { fmtDate, kwDays } from "@/lib/format";
import { useT } from "../i18n-provider";
import { Badge, cx, Flag } from "../ui";

// A clock that ticks once a minute, so renders stay pure (React compiler) and "overdue" stays current.
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;
let nowCache = minute();
function subscribeNow(cb: () => void) {
  const t = setInterval(() => { nowCache = minute(); cb(); }, 30_000);
  return () => clearInterval(t);
}
export function useNow() {
  return useSyncExternalStore(subscribeNow, () => nowCache, () => nowCache);
}
/** The same minute clock, read once: for counts worked out outside a component (menu badges). */
export const nowMinute = () => nowCache;

/**
 * When a document that can't be sent yet can be: after the report it is made from, when the goods arrive, or once they
 * are loaded. `short` for a line in a list ("once the goods are loaded"), otherwise a sentence start with the date.
 */
export function laterText(it: ChecklistItem, s: Shipment, st: Pick<State, "orgs">, lang: Lang, short = false) {
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const pre = waitsFor(it, s);
  if (pre) {
    const who = st.orgs[pre.owner]?.short ?? { en: "", ar: "" };
    const n = pre.label[lang];
    return tx(`${short ? "after" : "After"} ${owns(who.en)} ${lowerFirst(n)}`, `بعد ${n} من ${who.ar}`);
  }
  // an agency's release: given on the declaration, in the agency's own system
  if (gateOf(it) === "release") return short ? tx("after the declaration", "بعد البيان الجمركي") : tx("After the declaration, in the agency's own system", "بعد البيان الجمركي، في نظام الجهة");
  if (it.type === "DO") return short || !s.eta ? tx(short ? "when the goods arrive" : "When the goods arrive", "عند وصول البضاعة") : tx(`When the goods arrive, around ${fmtDate(s.eta, "en")}`, `عند وصول البضاعة، نحو ${fmtDate(s.eta, "ar")}`);
  // the transport document: once the goods are loaded
  return short || !s.etd ? tx(short ? "once the goods are loaded" : "Once the goods are loaded", "بعد تحميل البضاعة") : tx(`Once the goods are loaded, around ${fmtDate(s.etd, "en")}`, `بعد تحميل البضاعة، نحو ${fmtDate(s.etd, "ar")}`);
}

/** Why `actor` can't send this checklist item (procedure.ts refusals: the file was cancelled). Nothing when it can. */
export const submitWhy = (st: State, s: Shipment, actor: Actor, it: ChecklistItem): Bi | undefined =>
  it.owner === actor.org ? refusals(submitBlockers(st, s, actor, it)).find((x) => x.code !== "already_in")?.reason : undefined;

/**
 * What is still open before this item (procedure.ts flags): what it is made from isn't in, the declaration isn't filed
 * for an agency's release, the delivery order waits for the charges or the bill. Said beside it; sending it anyway is
 * the sender's call, and the file records what was open.
 */
export const submitOpen = (st: State, s: Shipment, actor: Actor, it: ChecklistItem): Blocker[] =>
  it.owner === actor.org ? flags(submitBlockers(st, s, actor, it)) : [];

export const MODE_ICON: Record<Mode, LucideIcon> = { sea: Ship, air: Plane, land: Truck };

/** "in 3 days", "2 days ago", "today" */
export function rel(iso: string | undefined, lang: Lang, now = nowCache) {
  if (!iso) return lang === "ar" ? "لم يُعرف بعد" : "not known yet";
  // calendar days in Kuwait, as dates are shown: a date due this morning is "today" all day, not "yesterday" by noon
  const d = kwDays(iso, now);
  if (lang === "ar") {
    const n = Math.abs(d), unit = n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`;
    return d === 0 ? "اليوم" : d === 1 ? "غداً" : d === -1 ? "أمس" : d > 0 ? `خلال ${unit}` : `قبل ${unit}`;
  }
  return d === 0 ? "today" : d === 1 ? "tomorrow" : d === -1 ? "yesterday" : d > 0 ? `in ${d} days` : `${-d} days ago`;
}

export function useTx() {
  const { lang } = useT();
  // a name that ends in a full stop ("Pvt. Ltd.") at the end of a sentence doesn't get a second one; a body's
  // initials are spelled out the first time a text uses them (spell.ts)
  return (en: string, ar: string) => tidy(lang === "ar" ? ar : spellOut(en));
}

export function StageBadge({ s, className }: { s: Shipment; className?: string }) {
  const { L } = useT();
  const k = stage(s);
  return <Badge tone={STAGE[k].tone} className={className}>{L(STAGE[k].label)}</Badge>;
}

/**
 * The shipment's journey, the way people think of it: opened, shipped, arrived, declared, released, each with its date.
 * A step is done when the file shows it (the transport document is in, the declaration number is recorded) or, for
 * shipping and arrival, when its date has passed. A date that passed without the step happening shows as late.
 */
export function Journey({ s }: { s: Shipment }) {
  const { lang } = useT();
  const now = useNow();
  const st = useSila();
  const d = s.declaration;
  const day = (iso?: string) => (iso ? new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");
  const past = (iso?: string) => !!iso && new Date(iso).getTime() <= now;
  const transport = s.checklist.find((i) => i.type === "BL" || i.type === "AWB" || i.type === "CMR");
  const declared = isDeclared(s);
  const shipped = declared || (transport ? !!transport.doc || !isOpenItem(transport) : past(s.etd));
  // declared isn't arrived: a declaration can go in before the ship does
  const arrived = hasArrived(s, now);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const steps: { label: string; when: string; done: boolean; late?: boolean }[] = [
    { label: t("Opened", "فُتح الملف"), when: day(s.createdAt), done: true },
    { label: shipped ? t("Shipped", "شُحنت") : past(s.etd) ? t("Due to ship", "موعد الشحن") : t("Ships", "تُشحن"), when: day(s.etd), done: shipped, late: !shipped && past(s.etd) },
    // here before the arrival date: the day on the delivery order, issued once the goods are in (the day it came into
    // the file when it states none)
    { label: arrived ? t("Arrived", "وصلت") : t("Arrives", "تصل"), when: day(arrived && !past(s.eta) ? (() => { const o = st.docs[s.checklist.find((i) => i.type === "DO")?.doc ?? ""]; return o?.date || o?.at || s.eta; })() : s.eta), done: arrived },
    { label: t("Declared", "قُدّم البيان"), when: declared ? day(d.approvedAt ?? d.filedAt) : "", done: declared },
  ];
  const cur = steps.findIndex((x) => !x.done);
  return (
    <ol className="grid grid-cols-4 gap-1.5 sm:gap-2" aria-label={t("Journey", "مسار الشحنة")}>
      {steps.map((x, i) => (
        <li key={i} className="min-w-0">
          <div className={cx("h-1 rounded-full", x.done ? "bg-sea-500" : i === cur ? (x.late ? "bg-warn" : "bg-sea-300") : "bg-line-strong")} />
          <div className={cx("mt-1.5 truncate text-[12px] leading-tight sm:text-[12.5px]", i === cur ? "font-semibold text-fg" : x.done ? "text-muted" : "text-faint")}>{x.label}</div>
          {x.when && <div className={cx("truncate text-[12px] leading-tight", x.late ? "font-medium text-warn" : "text-faint")}>{x.when}</div>}
        </li>
      ))}
    </ol>
  );
}
const isOpenItem = (it: ChecklistItem) => it.state === "to_submit" || it.state === "needs_correction";

export function Progress({ s, className }: { s: Shipment; className?: string }) {
  const { done, total } = progress(s);
  const bad = s.checklist.some((i) => i.state === "needs_correction");
  return (
    <div className={cx("flex items-center gap-2.5", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div className={cx("h-full rounded-full", bad ? "bg-bad" : done === total ? "bg-ok" : "bg-sea-500")} style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
      </div>
      <span className="text-[12px] tabular-nums text-muted">{done}/{total}</span>
    </div>
  );
}

export function RouteLine({ s, compact }: { s: Shipment; compact?: boolean }) {
  const { L, lang } = useT();
  const Icon = MODE_ICON[s.mode];
  return (
    <div className={cx("flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted", compact ? "text-[12.5px]" : "text-[13.5px]")}>
      <Icon className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
      <span className="truncate">{L(leavesFrom(s))}</span>
      <span className="inline-block text-faint rtl:-scale-x-100">→</span>
      {/* the arrival runs on after a comma, so a line that wraps never starts with a separator (the icon says the mode) */}
      <span className="truncate">{L(POSTS[s.post].name)}{!compact && s.eta ? (lang === "ar" ? "،" : ",") : ""}</span>
      {!compact && s.eta && <span className="text-faint">{lang === "ar" ? "الوصول" : "arrives"} {fmtDate(s.eta, lang)} ({rel(s.eta, lang)})</span>}
    </div>
  );
}

export function ItemBadge({ it, arrives, quiet }: { it: ChecklistItem; arrives?: string; quiet?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  if (isOverdue(it, now) && it.state === "to_submit") return <Badge tone={OVERDUE.tone}>{L(OVERDUE.label)}</Badge>;
  // customs (given the arrival date): a document not in yet is missing, except the delivery order, which the shipping
  // agent only issues once the goods land, and an agency's release, given on the declaration
  if (arrives && it.state === "to_submit") return gateOf(it) === "release"
    ? <Badge tone="neutral">{tx("After the declaration", "بعد البيان")}</Badge>
    : it.type === "DO" && new Date(arrives).getTime() > now
      ? <Badge tone="neutral">{tx("After arrival", "بعد الوصول")}</Badge>
      : <Badge tone="warn">{tx("Not in yet", "لم يصل بعد")}</Badge>;
  // `quiet`: where a heading or the row's own button already says it's still to come, only a real status shows
  if (quiet && it.state === "to_submit") return null;
  // a credit in force with an amendment asked of its bank: it stands as issued until an amendment is accepted
  if (it.amendAsked) return <Badge tone="warn">{tx("Amendment asked", "طُلب تعديل")}</Badge>;
  // sent back by someone (the importer, the broker, the bank) rather than flagged by a check: say so (a credit is
  // amended, never corrected)
  if (it.state === "needs_correction" && it.returnedBy) return it.type === "LC" ? <Badge tone="warn">{tx("Amendment asked", "طُلب تعديل")}</Badge> : <Badge tone="bad">{tx("Returned for correction", "أُعيد للتصحيح")}</Badge>;
  // a bank's own paper (the credit it issued) isn't Sila's to check: it is in, as the bank issued it
  if (it.state === "checked" && BANK_DOCS.includes(it.type)) return <span className="text-[12px] text-muted">{tx("In", "ورد")}</span>;
  // an agency's release applied for: with the agency now, not waiting to be submitted
  if (it.state === "to_submit" && it.progress) return <Badge tone="neutral">{tx("Applied", "قُدّم الطلب")}</Badge>;
  return <Badge tone={ITEM_STATE[it.state].tone}>{L(ITEM_STATE[it.state].label)}</Badge>;
}

/** The tag on a document customs or an agency asked for: "Requested by customs", or by the agency ("Requested by PAFN"). */
export function questionTag(s: Shipment, st: State, it: ChecklistItem): Bi {
  const org = s.customs.questions.find((q) => q.id === it.question)?.org;
  const a = org ? st.orgs[org]?.short : undefined;
  return a ? { en: `Requested by ${a.en}`, ar: `بطلب من ${a.ar}` } : { en: "Requested by customs", ar: "بطلب من الجمارك" };
}

/** A mark next to a company that isn't fully verified: amber while checks are still to make, red when on hold or refused. */
export function TrustMark({ org, className }: { org?: Org; className?: string }) {
  const { L } = useT();
  const me = useMe();
  const status = kybStatus(org);
  // how far Sila's own verification of a company has got is for the companies dealing with it, not customs or an agency
  if (!org || status === "verified" || me?.ws === "customs" || me?.ws === "agency") return null;
  // a company no file asks to verify isn't marked for it: only a hold or a refusal shows then
  if (status !== "hold" && status !== "refused" && !(me && (kybNeed(me.st, org.id) || awaitsVerification(me.st, org.id) || papersWhy(me.st, org.id)))) return null;
  return <CircleAlert className={cx("size-3.5 shrink-0", status === "hold" || status === "refused" ? "text-bad" : "text-warn", className)} aria-label={L(KYB_STATUS[status])} role="img" />;
}

/** A party by name, or "You" for the company looking; its verification mark when it isn't verified. */
function partyName(o: Org | undefined, self: string | undefined, L: (b: Bi) => string, lang: Lang) {
  return o && o.id === self ? (lang === "ar" ? "أنتم" : "You") : L(o?.short ?? { en: "—", ar: "—" });
}
/** A party by name that opens its profile (`onParty`), where one is shown. */
function PartyName({ o, self, onParty }: { o?: Org; self?: string; onParty?: (id: string) => void }) {
  const { L, lang } = useT();
  const name = partyName(o, self, L, lang);
  return o && onParty && o.id !== self
    ? <button type="button" onClick={() => onParty(o.id)} className="text-start underline decoration-sea-300 underline-offset-2 hover:text-sea-600">{name}</button>
    : <>{name}</>;
}

/**
 * One side of a shipment: who sends it and from where (with the origin's flag), or who receives it in Kuwait and where
 * it lands (with the transport). `self` is the company looking, shown as "You".
 */
export function ShipSide({ s, st, side, self, extra, onParty }: { s: Shipment; st: Pick<State, "orgs">; side: "from" | "to"; self?: string; extra?: React.ReactNode; onParty?: (id: string) => void }) {
  const { L } = useT();
  const Icon = MODE_ICON[s.mode];
  const o = st.orgs[side === "from" ? s.exporter : s.importer];
  return (
    <div className="min-w-0 text-[12px]">
      <div className="flex min-w-0 items-start gap-1 text-[12.5px] font-medium leading-snug text-fg"><span className="min-w-0 break-words"><PartyName o={o} self={self} onParty={onParty} /></span>{o?.id !== self && <TrustMark org={o} className="mt-0.5" />}</div>
      <div className="mt-0.5 flex min-w-0 items-start gap-1.5 text-muted">
        {side === "from" ? <Flag cc={s.origin.from ?? s.origin.country} /> : <Icon className="size-3.5 shrink-0 text-faint" strokeWidth={1.75} />}
        <span className="min-w-0 break-words">{side === "from" ? L(leavesFrom(s)) : L(POSTS[s.post].name)}</span>
      </div>
      {extra}
    </div>
  );
}

/** The two sides of a shipment side by side, one arrow between. `extra` goes under the receiving side, e.g. the broker. */
export function FromTo({ s, st, self, extra, onParty }: { s: Shipment; st: Pick<State, "orgs">; self?: string; extra?: React.ReactNode; onParty?: (id: string) => void }) {
  return (
    <div className="mt-1.5 grid max-w-[32rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-3">
      <ShipSide s={s} st={st} side="from" self={self} onParty={onParty} />
      <span aria-hidden className="inline-block pt-px text-[12px] text-faint rtl:-scale-x-100">→</span>
      <ShipSide s={s} st={st} side="to" self={self} extra={extra} onParty={onParty} />
    </div>
  );
}

/** The two sides in one line, for narrow lists: "Ningbo Everbright Lighting → You". */
export function PartiesLine({ s, st, self, className }: { s: Shipment; st: Pick<State, "orgs">; self?: string; className?: string }) {
  const { L, lang } = useT();
  const exp = st.orgs[s.exporter], imp = st.orgs[s.importer];
  return (
    <span className={cx("flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12.5px] leading-snug text-muted", className)}>
      <span className="inline-flex items-center gap-1">{partyName(exp, self, L, lang)}{exp?.id !== self && <TrustMark org={exp} />}</span>
      {/* the arrow travels with the receiver, so a wrapped line starts "→ …" */}
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block text-faint rtl:-scale-x-100">→</span>{partyName(imp, self, L, lang)}</span>
    </span>
  );
}

/** A company by its short name, with its country's flag (unless the line already says where) and its verification mark. */
export function OrgLine({ org, className, flag = true }: { org?: Org; className?: string; flag?: boolean }) {
  const { L } = useT();
  if (!org) return <span className={className}>—</span>;
  return (
    <span className={cx("inline-flex min-w-0 items-center gap-1.5", className)}>
      {flag && <Flag cc={org.country} />}
      <span className="truncate">{L(org.short)}</span>
      <TrustMark org={org} />
    </span>
  );
}

/**
 * Who's on the file: its two sides (the sender and origin, the receiver and port), then the others who work on it,
 * each by role. `self` is the company looking, shown as "You".
 */
export function Parties({ s, st, self, onParty }: { s: Shipment; st: State; self?: string; onParty?: (id: string) => void }) {
  const tx = useTx();
  // a forwarder that also handles the arrival is one row, not two
  const both = !!s.forwarder && s.agent === s.forwarder;
  const others: [string, string | undefined][] = [
    [both ? tx("Forwarder and shipping agent", "وكيل الشحن والوكيل الملاحي") : tx("Forwarder", "وكيل الشحن"), s.forwarder], [tx("Shipping agent", "الوكيل الملاحي"), both ? undefined : s.agent], [tx("Broker", "المخلّص"), s.broker],
    // the importer's bank, under a credit or a collection
    [s.payment === "lc" ? tx("Issuing bank", "البنك المُصدِر") : tx("Collecting bank", "البنك المحصِّل"), s.payment === "lc" || s.payment === "cad" ? s.bank : undefined],
  ];
  const shown = others.filter(([, id]) => id && st.orgs[id]);
  return (
    <div>
      <FromTo s={s} st={st} self={self} onParty={onParty} />
      {shown.length > 0 && (
        <dl className="mt-3.5 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
          {shown.map(([k, id]) => (
            <div key={k} className="flex min-w-0 items-baseline gap-3">
              <dt className="w-28 shrink-0 text-muted">{k}</dt>
              <dd className="flex min-w-0 items-center gap-1 font-medium text-fg"><span className="min-w-0 break-words"><PartyName o={st.orgs[id!]} self={self} onParty={onParty} /></span>{id !== self && <TrustMark org={st.orgs[id!]} />}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function DocIcon({ className }: { className?: string }) {
  return <FileText className={cx("size-4 text-sea-600", className)} strokeWidth={1.6} />;
}

export function countryName(cc: string, L: (b: Bi) => string) {
  return COUNTRY[cc] ? L(COUNTRY[cc]) : cc;
}

/** A shipment card used on the homes and the desk. */
export function ShipmentCard({ s, href, extra }: { s: Shipment; href: string; extra?: React.ReactNode }) {
  const { L, lang } = useT();
  return (
    <Link href={href} className="glass group block min-w-0 rounded-xl p-4 shadow-[0_1px_2px_rgb(6_18_42/0.05)] transition hover:border-line-strong hover:bg-white">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div>
          <div className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-snug text-fg">{L(s.goods)}</div>
        </div>
        <StageBadge s={s} />
      </div>
      <div className="mt-2"><RouteLine s={s} compact /></div>
      <div className="mt-3 flex items-center gap-3">
        <Progress s={s} className="flex-1" />
        <span className="shrink-0 text-[12px] text-muted">{lang === "ar" ? "الوصول" : "ETA"} {rel(s.eta, lang)}</span>
      </div>
      {extra && <div className="mt-3 border-t border-line pt-3 text-[12px] text-muted">{extra}</div>}
    </Link>
  );
}
