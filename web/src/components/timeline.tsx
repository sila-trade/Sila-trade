"use client";
import {
  ArrowRightLeft, FileBadge, Gavel, ListChecks, MessageSquareWarning, Reply, ScanSearch, Send, StickyNote, UserCheck, type LucideIcon,
} from "lucide-react";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "./i18n-provider";
import { cx } from "./ui";

export type TimelineKind = "submit" | "claim" | "check" | "rfi" | "response" | "inspection" | "decision" | "note" | "transfer" | "issue";
export type TimelineItem = { at: string; title: Bi | string; actor?: Bi | string; note?: string; tone?: Tone; kind?: TimelineKind };

const KIND: Record<TimelineKind, { icon: LucideIcon; tone: Tone; label: Bi }> = {
  submit: { icon: Send, tone: "info", label: { en: "Submission", ar: "تقديم" } },
  claim: { icon: UserCheck, tone: "neutral", label: { en: "Assignment", ar: "إسناد" } },
  check: { icon: ListChecks, tone: "info", label: { en: "Check", ar: "فحص" } },
  rfi: { icon: MessageSquareWarning, tone: "warn", label: { en: "Information request", ar: "طلب معلومات" } },
  response: { icon: Reply, tone: "info", label: { en: "Response", ar: "رد" } },
  inspection: { icon: ScanSearch, tone: "mark", label: { en: "Inspection", ar: "فحص ميداني" } },
  decision: { icon: Gavel, tone: "ok", label: { en: "Decision", ar: "قرار" } },
  note: { icon: StickyNote, tone: "neutral", label: { en: "Note", ar: "ملاحظة" } },
  transfer: { icon: ArrowRightLeft, tone: "info", label: { en: "Transfer", ar: "نقل" } },
  issue: { icon: FileBadge, tone: "ok", label: { en: "Issued", ar: "إصدار" } },
};

const RING: Record<Tone, string> = {
  ok: "border-ok/30 bg-ok-soft text-ok",
  warn: "border-warn/30 bg-warn-soft text-warn",
  bad: "border-bad/30 bg-bad-soft text-bad",
  info: "border-info/25 bg-info-soft text-info",
  mark: "border-mark/25 bg-mark-soft text-mark",
  neutral: "border-line-strong bg-surface-solid text-muted",
};
const TEXT: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-faint" };

/** Chronological activity log (case history, eBL title history). Oldest first, as given. */
export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  const { L, lang } = useT();
  const txt = (v: Bi | string | undefined) => (v === undefined ? "" : typeof v === "string" ? v : L(v));
  if (!items.length) {
    return <p className="px-5 py-8 text-center text-[13px] text-muted">{lang === "ar" ? "لا توجد أحداث بعد." : "No events yet."}</p>;
  }
  return (
    <ol className={cx("relative px-5 py-5", className)}>
      {items.map((it, i) => {
        const k = KIND[it.kind ?? "note"];
        const tone = it.tone ?? k.tone;
        const Icon = k.icon;
        const last = i === items.length - 1;
        return (
          <li key={`${it.at}-${i}`} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span aria-hidden className="absolute start-[15px] top-9 bottom-1 w-px bg-line" />}
            <span className={cx("relative z-[1] grid size-[31px] shrink-0 place-items-center rounded-full border", RING[tone])}>
              <Icon className="size-[15px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="text-[13.5px] font-semibold leading-snug text-fg">{txt(it.title)}</div>
                <time dateTime={it.at} className="ltr shrink-0 font-mono text-[11px] text-faint">{fmtDate(it.at, lang, true)}</time>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted">
                <span className={cx("eyebrow text-[9.5px]!", TEXT[tone])}>{L(k.label)}</span>
                {it.actor && <><span className="size-[3px] rounded-full bg-faint/60" /><span>{txt(it.actor)}</span></>}
              </div>
              {it.note && (
                <p className="mt-2.5 rounded-xl border border-line bg-surface-solid/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-fg/85">
                  {it.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
