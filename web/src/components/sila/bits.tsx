"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleAlert, FileText, Plane, Ship, Truck, type LucideIcon } from "lucide-react";
import { type Bi, type Lang, owns } from "@/lib/i18n";
import { COUNTRY, ITEM_STATE, MODE, OVERDUE, POSTS, STAGE } from "@/lib/sila/catalog";
import { DAY, hasArrived, isOverdue, progress, stage, waitsFor } from "@/lib/sila/engine";
import type { ChecklistItem, Mode, Org, Shipment, State } from "@/lib/sila/types";
import { KYB_STATUS, kybStatus } from "@/lib/sila/kyb";
import { fmtDate } from "@/lib/format";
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
 * When a document that can't be sent yet can be: after the report it is made from, when the goods arrive, or once
 * they are loaded. `short` for a line in a list ("once the goods are loaded"), otherwise a sentence start with the date.
 */
export function laterText(it: ChecklistItem, s: Shipment, st: Pick<State, "orgs">, lang: Lang, short = false) {
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const pre = waitsFor(it, s);
  if (pre) {
    const who = st.orgs[pre.owner]?.short ?? { en: "", ar: "" };
    const n = pre.label[lang];
    return tx(`${short ? "after" : "After"} ${owns(who.en)} ${n.charAt(0).toLowerCase()}${n.slice(1)}`, `بعد ${n} من ${who.ar}`);
  }
  if (it.type === "DO") return short ? tx("when the goods arrive", "عند وصول البضاعة") : tx(`When the goods arrive, around ${fmtDate(s.eta, "en")}`, `عند وصول البضاعة، نحو ${fmtDate(s.eta, "ar")}`);
  return short ? tx("once the goods are loaded", "بعد تحميل البضاعة") : tx(`Once the goods are loaded, around ${fmtDate(s.etd, "en")}`, `بعد تحميل البضاعة، نحو ${fmtDate(s.etd, "ar")}`);
}

export const MODE_ICON: Record<Mode, LucideIcon> = { sea: Ship, air: Plane, land: Truck };

/** "in 3 days", "2 days ago", "today" */
export function rel(iso: string, lang: Lang, now = nowCache) {
  const d = Math.round((new Date(iso).getTime() - now) / DAY);
  if (lang === "ar") {
    const n = Math.abs(d), unit = n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`;
    return d === 0 ? "اليوم" : d === 1 ? "غداً" : d === -1 ? "أمس" : d > 0 ? `خلال ${unit}` : `قبل ${unit}`;
  }
  return d === 0 ? "today" : d === 1 ? "tomorrow" : d === -1 ? "yesterday" : d > 0 ? `in ${d} days` : `${-d} days ago`;
}

export function useTx() {
  const { lang } = useT();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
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
  const d = s.declaration;
  const day = (iso?: string) => (iso ? new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");
  const past = (iso: string) => new Date(iso).getTime() <= now;
  const transport = s.checklist.find((i) => i.type === "BL" || i.type === "AWB" || i.type === "CMR");
  const declared = d.state === "filed" || d.state === "audited" || d.state === "released";
  const shipped = declared || (transport ? !!transport.doc || !isOpenItem(transport) : past(s.etd));
  // declared isn't arrived: a declaration can go in before the ship does
  const arrived = hasArrived(s, now);
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const steps: { label: string; when: string; done: boolean; late?: boolean }[] = [
    { label: t("Opened", "فُتح الملف"), when: day(s.createdAt), done: true },
    { label: shipped ? t("Shipped", "شُحنت") : past(s.etd) ? t("Due to ship", "موعد الشحن") : t("Ships", "تُشحن"), when: day(s.etd), done: shipped, late: !shipped && past(s.etd) },
    { label: arrived ? t("Arrived", "وصلت") : t("Arrives", "تصل"), when: day(s.eta), done: arrived },
    { label: t("Declared", "قُدّم البيان"), when: declared ? day(d.filedAt) : "", done: declared },
    { label: t("Released", "أُفرج عنها"), when: d.state === "released" ? day(d.releasedAt) : "", done: d.state === "released" },
    { label: t("Collected", "استُلمت"), when: s.port?.collectedAt ? day(s.port.collectedAt) : d.state === "released" && s.port?.freeUntil ? t(`by ${day(s.port.freeUntil)}`, `قبل ${day(s.port.freeUntil)}`) : "", done: !!s.port?.collectedAt },
  ];
  const cur = steps.findIndex((x) => !x.done);
  return (
    <ol className="grid grid-cols-6 gap-1.5 sm:gap-2" aria-label={t("Journey", "مسار الشحنة")}>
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
      <span className="truncate">{L(s.origin.place)}</span>
      <span className="inline-block text-faint rtl:-scale-x-100">→</span>
      <span className="truncate">{L(POSTS[s.post].name)}</span>
      {!compact && <span className="text-faint">· {L(MODE[s.mode])} · {lang === "ar" ? "الوصول" : "arrives"} {fmtDate(s.eta, lang)} ({rel(s.eta, lang)})</span>}
    </div>
  );
}

/** Route on two lines, for table cells: origin, then mode and the Kuwaiti post. */
export function RouteCell({ s }: { s: Shipment }) {
  const { L } = useT();
  const Icon = MODE_ICON[s.mode];
  return (
    <div className="min-w-0 space-y-0.5 text-[12px] text-muted">
      <div className="flex min-w-0 items-center gap-1.5"><Flag cc={s.origin.from ?? s.origin.country} /><span className="truncate">{L(s.origin.place)}</span></div>
      <div className="flex min-w-0 items-center gap-1.5"><Icon className="size-3.5 shrink-0 text-faint" /><Flag cc="KW" /><span className="truncate">{L(POSTS[s.post].name)}</span></div>
    </div>
  );
}

export function ItemBadge({ it, arrives }: { it: ChecklistItem; arrives?: string }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  if (isOverdue(it, now) && it.state === "to_submit") return <Badge tone={OVERDUE.tone}>{L(OVERDUE.label)}</Badge>;
  // customs (given the arrival date): a document not in yet is missing, except the arrival notice and delivery order,
  // which the shipping agent only issues once the goods land
  if (arrives && it.state === "to_submit") return (it.type === "ARRIVAL" || it.type === "DO") && new Date(arrives).getTime() > now
    ? <Badge tone="neutral">{tx("After arrival", "بعد الوصول")}</Badge>
    : <Badge tone="warn">{tx("Not in yet", "لم يصل بعد")}</Badge>;
  return <Badge tone={ITEM_STATE[it.state].tone}>{L(ITEM_STATE[it.state].label)}</Badge>;
}

/** The tag on a checklist item a question added: "Customs question", or the agency's ("PAFN question"). */
export function questionTag(s: Shipment, st: State, it: ChecklistItem): Bi {
  const org = s.customs.questions.find((q) => q.id === it.question)?.org;
  const a = org ? st.orgs[org]?.short : undefined;
  return a ? { en: `${a.en} question`, ar: `سؤال ${a.ar}` } : { en: "Customs question", ar: "سؤال الجمارك" };
}

/** A mark next to a company that isn't fully verified: amber while checks are still to make, red when on hold. */
export function TrustMark({ org, className }: { org?: Org; className?: string }) {
  const { L } = useT();
  const status = kybStatus(org);
  if (!org || status === "verified") return null;
  return <CircleAlert className={cx("size-3.5 shrink-0", status === "hold" ? "text-bad" : "text-warn", className)} aria-label={L(KYB_STATUS[status])} role="img" />;
}

/**
 * The two sides of a shipment, side by side: who sends it and from where (with the origin's flag), and who receives
 * it in Kuwait and where it lands (with the transport). `extra` goes under the receiving side, e.g. the broker.
 */
export function FromTo({ s, st, extra }: { s: Shipment; st: Pick<State, "orgs">; extra?: React.ReactNode }) {
  const { L } = useT();
  const Icon = MODE_ICON[s.mode];
  const party = (o?: Org) => (
    <div className="flex min-w-0 items-start gap-1 text-[12.5px] font-medium leading-snug text-fg"><span className="min-w-0 break-words">{L(o?.short ?? { en: "—", ar: "—" })}</span><TrustMark org={o} className="mt-0.5" /></div>
  );
  return (
    <div className="mt-1.5 grid max-w-[32rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-3 text-[12px]">
      <div className="min-w-0">
        {party(st.orgs[s.exporter])}
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-muted"><Flag cc={s.origin.from ?? s.origin.country} /><span className="truncate">{L(s.origin.place)}</span></div>
      </div>
      <span aria-hidden className="inline-block pt-px text-faint rtl:-scale-x-100">→</span>
      <div className="min-w-0">
        {party(st.orgs[s.importer])}
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-muted"><Icon className="size-3.5 shrink-0 text-faint" strokeWidth={1.75} /><span className="truncate">{L(POSTS[s.post].name)}</span></div>
        {extra}
      </div>
    </div>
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

export function Parties({ s, st }: { s: Shipment; st: State }) {
  const { L } = useT();
  const tx = useTx();
  const rows: [string, string | undefined][] = [
    [tx("Importer", "المستورد"), s.importer], [tx("Exporter", "المصدّر"), s.exporter], [tx("Forwarder", "وكيل الشحن"), s.forwarder], [tx("Shipping agent", "الوكيل الملاحي"), s.agent], [tx("Broker", "المخلّص"), s.broker],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
      {rows.filter(([, id]) => id).map(([k, id]) => (
        <div key={k} className="min-w-0">
          <dt className="subhead">{k}</dt>
          <dd className="mt-1 flex min-w-0 items-start gap-1.5 text-[13px] font-medium leading-snug text-fg"><Flag cc={st.orgs[id!]?.country ?? "KW"} /><span className="min-w-0">{L(st.orgs[id!]?.short ?? { en: "—", ar: "—" })}</span><TrustMark org={st.orgs[id!]} className="mt-0.5" /></dd>
        </div>
      ))}
    </dl>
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
