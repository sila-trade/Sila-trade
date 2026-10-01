"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleAlert, FileText, Plane, Ship, Truck, type LucideIcon } from "lucide-react";
import type { Bi, Lang } from "@/lib/i18n";
import { COUNTRY, ITEM_STATE, MODE, OVERDUE, POSTS, STAGE, STAGES } from "@/lib/sila/catalog";
import { DAY, isOverdue, progress, stage } from "@/lib/sila/engine";
import type { ChecklistItem, Mode, Org, Shipment, Stage, State } from "@/lib/sila/types";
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

/** Collecting → Ready → Declared → Released: a plain progress tracker, with problems shown on the current step. */
export function StageSteps({ s }: { s: Shipment }) {
  const { L } = useT();
  const cur = stage(s);
  const order: Stage[] = STAGES.filter((x) => x !== "problems");
  const idx = order.indexOf(cur === "problems" ? "collecting" : cur);
  return (
    <ol className="grid grid-cols-4 gap-2">
      {order.map((k, i) => {
        const done = i < idx, here = i === idx, bad = here && cur === "problems";
        return (
          <li key={k} className="min-w-0">
            <div className={cx("h-1 rounded-full", bad ? "bg-bad" : done || here ? "bg-sea-500" : "bg-line-strong")} />
            <div className={cx("mt-1.5 text-[12px] leading-tight sm:text-[12.5px]", here ? (bad ? "font-semibold text-bad" : "font-semibold text-fg") : done ? "text-muted" : "text-faint")}>
              {L(bad ? STAGE.problems.label : STAGE[k].label)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Progress({ s, className }: { s: Shipment; className?: string }) {
  const { done, total } = progress(s);
  const bad = s.checklist.some((i) => i.state === "needs_correction");
  return (
    <div className={cx("flex items-center gap-2.5", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div className={cx("h-full rounded-full", bad ? "bg-bad" : done === total ? "bg-ok" : "bg-sea-500")} style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
      </div>
      <span className="text-[11.5px] tabular-nums text-muted">{done}/{total}</span>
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
      <div className="flex min-w-0 items-center gap-1.5"><Flag cc={s.origin.country} /><span className="truncate">{L(s.origin.place)}</span></div>
      <div className="flex min-w-0 items-center gap-1.5"><Icon className="size-3.5 shrink-0 text-faint" /><Flag cc="KW" /><span className="truncate">{L(POSTS[s.post].name)}</span></div>
    </div>
  );
}

export function ItemBadge({ it }: { it: ChecklistItem }) {
  const { L } = useT();
  const now = useNow();
  if (isOverdue(it, now) && it.state === "to_submit") return <Badge tone={OVERDUE.tone}>{L(OVERDUE.label)}</Badge>;
  return <Badge tone={ITEM_STATE[it.state].tone}>{L(ITEM_STATE[it.state].label)}</Badge>;
}

export function OrgLine({ org, className }: { org?: Org; className?: string }) {
  const { L } = useT();
  if (!org) return <span className={className}>—</span>;
  return (
    <span className={cx("inline-flex min-w-0 items-center gap-1.5", className)}>
      <Flag cc={org.country} />
      <span className="truncate">{L(org.short)}</span>
      {org.verified !== "verified" && <CircleAlert className="size-3.5 shrink-0 text-warn" aria-label="not verified" />}
    </span>
  );
}

export function Parties({ s, st }: { s: Shipment; st: State }) {
  const { L } = useT();
  const tx = useTx();
  const rows: [string, string | undefined][] = [
    [tx("Importer", "المستورد"), s.importer], [tx("Exporter", "المصدّر"), s.exporter], [tx("Forwarder", "وكيل الشحن"), s.forwarder], [tx("Broker", "المخلّص"), s.broker],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
      {rows.filter(([, id]) => id).map(([k, id]) => (
        <div key={k} className="min-w-0">
          <dt className="subhead">{k}</dt>
          <dd className="mt-1 flex min-w-0 items-start gap-1.5 text-[13px] font-medium leading-snug text-fg"><Flag cc={st.orgs[id!]?.country ?? "KW"} /><span className="min-w-0">{L(st.orgs[id!]?.short ?? { en: "—", ar: "—" })}</span>{st.orgs[id!]?.verified !== "verified" && <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warn" aria-label="not verified" />}</dd>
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
          <div className="ltr text-start font-mono text-[11.5px] text-faint">{s.id}</div>
          <div className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-snug text-fg">{L(s.goods)}</div>
        </div>
        <StageBadge s={s} />
      </div>
      <div className="mt-2"><RouteLine s={s} compact /></div>
      <div className="mt-3 flex items-center gap-3">
        <Progress s={s} className="flex-1" />
        <span className="shrink-0 text-[11.5px] text-muted">{lang === "ar" ? "الوصول" : "ETA"} {rel(s.eta, lang)}</span>
      </div>
      {extra && <div className="mt-3 border-t border-line pt-3 text-[12px] text-muted">{extra}</div>}
    </Link>
  );
}
