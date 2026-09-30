"use client";
// Small building blocks shared by the customs desk pages.
import { useCallback, useEffect, useRef, useState } from "react";
import { CircleCheck, Clock, Plane, Search, Ship, Truck, X, type LucideIcon } from "lucide-react";
import type { Tone } from "@/lib/labels";
import { RISK } from "@/lib/labels";
import { OFFICER, type Filing } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Badge, Dots, Icon3D, cx, field } from "@/components/ui";
import {
  HOUR, SLA_BREACH_H, SLA_TARGET_H, ageMs, awaitingFiler, decisionMs, fmtClock, fmtDur, isDecided, riskBand, slaTone,
} from "./desk-data";

export const MODE_ICON: Record<Filing["mode"], LucideIcon> = { sea: Ship, air: Plane, land: Truck };

const TEXT: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-fg" };
const FILL: Record<Tone, string> = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info", mark: "bg-mark", neutral: "bg-sea-500" };
export const toneText = (t: Tone) => TEXT[t];
export const toneFill = (t: Tone) => FILL[t];

/** Hours since submission against the 24 h target and 48 h breach line. */
export function SlaTimer({ f, now }: { f: Filing; now: number }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  if (isDecided(f)) {
    const ms = decisionMs(f) ?? 0;
    return (
      <div className="whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium tabular-nums text-muted">
          <CircleCheck className="size-3.5 text-ok" />{fmtDur(ms, lang)}
        </div>
        <div className="mt-0.5 text-[11px] text-faint">{tx("to decision", "حتى القرار")}</div>
      </div>
    );
  }
  const ms = ageMs(f, now);
  const tone = slaTone(ms);
  const pct = Math.min(100, (ms / (SLA_BREACH_H * HOUR)) * 100);
  const withFiler = awaitingFiler(f) && f.rfi ? Math.max(0, now - Date.parse(f.rfi.at)) : undefined;
  return (
    <div className="min-w-[112px] whitespace-nowrap" title={tx(`Target ${SLA_TARGET_H} h · breach ${SLA_BREACH_H} h`, `الهدف ${SLA_TARGET_H} ساعة · التجاوز ${SLA_BREACH_H} ساعة`)}>
      <div className={cx("inline-flex items-center gap-1.5 text-[12.5px] font-semibold tabular-nums", TEXT[tone])}>
        <Clock className="size-3.5" />{fmtDur(ms, lang)}
      </div>
      <div className="relative mt-1.5 h-1 w-24 rounded-full bg-sea-200/45">
        <span className="absolute inset-y-0 start-1/2 w-px bg-line-strong" aria-hidden />
        <div className={cx("h-1 rounded-full", tone === "neutral" ? "bg-sea-400" : FILL[tone])} style={{ width: `${pct}%` }} />
      </div>
      {withFiler !== undefined && <div className="mt-1 text-[11px] text-faint">{tx("With filer", "لدى مقدم البيان")} · {fmtDur(withFiler, lang)}</div>}
    </div>
  );
}

/** Risk score 0–100 with its band. */
export function RiskCell({ f }: { f: Filing }) {
  const { L } = useT();
  const tone = riskBand(f.riskScore);
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap">
      <span className="ltr w-6 text-end font-mono text-[13px] font-medium tabular-nums text-fg">{f.riskScore}</span>
      <span className="h-1 w-12 rounded-full bg-sea-200/45" aria-hidden>
        <span className={cx("block h-1 rounded-full", FILL[tone])} style={{ width: `${Math.max(4, f.riskScore)}%` }} />
      </span>
      <Badge tone={RISK[f.risk].tone}>{L(RISK[f.risk].label)}</Badge>
    </div>
  );
}

export function ModeGlyph({ mode, className }: { mode: Filing["mode"]; className?: string }) {
  const I = MODE_ICON[mode];
  return (
    <span className={cx("grid size-8 shrink-0 place-items-center rounded-full border border-line bg-white/60 text-sea-600", className)}>
      <I className="size-4" />
    </span>
  );
}

/** The officer's duty line: who is signed in, shift, Kuwait time, station coordinates. */
export function DutyStrip({ now, extra }: { now: number; extra?: React.ReactNode }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const Item = ({ k, v, className }: { k: string; v: React.ReactNode; className?: string }) => (
    <div className={cx("flex items-baseline gap-2", className)}>
      <span className="eyebrow text-faint">{k}</span>
      <span className="text-[12.5px] font-medium text-fg">{v}</span>
    </div>
  );
  return (
    <div className="glass rise mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl px-5 py-3">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok/50" />
        <span className="relative inline-flex size-2 rounded-full bg-ok" />
      </span>
      <Item k={tx("On duty", "المناوب")} v={lang === "ar" ? "ن. المطيري · مراجِعة جمركية" : `${OFFICER} · customs reviewer`} />
      <span className="hidden h-4 w-px bg-line sm:block" />
      <Item k={tx("Shift", "الوردية")} v={<span className="ltr tabular-nums">07:00–15:00</span>} />
      <span className="hidden h-4 w-px bg-line sm:block" />
      <Item k={tx("Kuwait time", "توقيت الكويت")} v={<span className="ltr tabular-nums">{fmtClock(now, lang)} AST</span>} />
      {extra}
      <span className="ltr ms-auto hidden font-mono text-[11px] tracking-wider text-faint lg:block">29.3759° N · 47.9774° E</span>
    </div>
  );
}

/** Transient confirmation at the bottom of the screen. */
export function useToast() {
  const [toast, setToast] = useState<{ n: number; node: React.ReactNode } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const flash = useCallback((node: React.ReactNode) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ n: Date.now(), node });
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);
  const el = toast ? (
    <div key={toast.n} role="status" className="rise fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-line bg-surface-solid px-4 py-3 text-[13px] text-fg shadow-[0_24px_60px_-20px_rgb(6_18_42/0.45)]">
      <CircleCheck className="size-4 shrink-0 text-ok" />
      <div className="min-w-0 flex-1">{toast.node}</div>
      <button onClick={() => setToast(null)} className="rounded-lg p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Dismiss"><X className="size-3.5" /></button>
    </div>
  ) : null;
  return [el, flash] as const;
}

export function SearchField({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={cx("relative", className)}>
      <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cx(field, "ps-10", value && "pe-9")} type="search" />
      {value && (
        <button onClick={() => onChange("")} className="absolute inset-y-0 end-2 my-auto grid size-6 place-items-center rounded-md text-faint hover:text-fg" aria-label="Clear">
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function Select<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; className?: string }) {
  return (
    <label className={cx("relative block", className)}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={cx(field, "cursor-pointer appearance-none pe-9")} aria-label={label}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <svg viewBox="0 0 12 12" className="pointer-events-none absolute inset-y-0 end-3.5 my-auto size-3 text-faint" aria-hidden><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </label>
  );
}

/** Segmented control for small option sets (sort order, chart/table). */
export function Segmented<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { value: T; label: React.ReactNode }[]; label?: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      {label && <span className="eyebrow text-faint">{label}</span>}
      <div className="inline-flex rounded-xl border border-line bg-white/50 p-0.5" role="radiogroup" aria-label={label}>
        {items.map((it) => (
          <button key={it.value} role="radio" aria-checked={value === it.value} onClick={() => onChange(it.value)}
            className={cx("rounded-[10px] px-2.5 py-1 text-[12px] font-medium transition", value === it.value ? "bg-navy-800 text-white" : "text-muted hover:text-fg")}>
            {it.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Title with a small 3D marker, for card headers. */
export function Marked({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Icon3D name={icon} className="-my-1.5 size-8" />
      {children}
    </span>
  );
}

/** Eyebrow + hairline + dots, the deck's section rule. */
export function Rule({ label, className }: { label: React.ReactNode; className?: string }) {
  return (
    <div className={cx("mb-4 mt-10 flex items-center gap-4 text-faint", className)}>
      <span className="eyebrow">{label}</span>
      <span className="h-px flex-1 bg-line" />
      <Dots n={3} />
    </div>
  );
}
