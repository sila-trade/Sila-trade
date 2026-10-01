"use client";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { Tone } from "@/lib/labels";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const TONES: Record<Tone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info",
  mark: "bg-mark-soft text-mark",
  neutral: "bg-surface-2 text-muted",
};
const DOT: Record<Tone, string> = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info", mark: "bg-mark", neutral: "bg-faint" };

export function Badge({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium", TONES[tone], className)}>
      <span className={cx("size-1.5 rounded-full", DOT[tone])} />
      {children}
    </span>
  );
}

export function Icon3D({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/3d/icon-${name}.png`} alt={alt} draggable={false} className={cx("select-none object-contain", className)} />;
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("glass min-w-0 rounded-2xl shadow-[0_1px_0_rgb(255_255_255/0.5)_inset,0_12px_40px_-24px_rgb(6_18_42/0.35)]", className)}>{children}</div>;
}

export function CardHeader({ title, action, sub, eyebrow }: { title: React.ReactNode; action?: React.ReactNode; sub?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-1 text-faint">{eyebrow}</div>}
        <h2 className="text-[14px] font-semibold text-fg">{title}</h2>
        {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Dots({ n = 5, active = 0, className }: { n?: number; active?: number; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5", className)} aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={cx("rounded-full bg-current", i === active ? "size-1.5 opacity-90" : "size-1 opacity-35")} />
      ))}
    </span>
  );
}

export function PageHeader({ title, sub, actions, eyebrow, icon }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode; icon?: string }) {
  return (
    <div className="rise mb-8">
      <div className="mb-5 flex items-center gap-4 text-faint">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <span className="h-px flex-1 bg-line" />
        <Dots />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          {icon && <Icon3D name={icon} className="hidden size-16 shrink-0 sm:block" />}
          <div className="min-w-0">
            <h1 className="display text-[34px] uppercase text-fg sm:text-[40px]">{title}</h1>
            {sub && <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-muted">{sub}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

const TONE_TEXT: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-muted" };

export function Stat({ label, value, hint, icon, tone }: { label: React.ReactNode; value: React.ReactNode; hint?: React.ReactNode; icon?: string; tone?: Tone }) {
  return (
    <Card className="relative overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="eyebrow text-faint">{label}</div>
          <div className="display mt-2.5 text-[32px] leading-none lining-nums tabular-nums text-fg sm:mt-3 sm:text-[40px]">{value}</div>
          {hint && <div className={cx("mt-2 text-xs", tone ? TONE_TEXT[tone] : "text-muted")}>{hint}</div>}
        </div>
        {icon && <Icon3D name={icon} className="-me-1 -mt-1 hidden size-16 shrink-0 sm:block" />}
      </div>
    </Card>
  );
}

const base = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45";
export const btn = {
  primary: cx(base, "bg-accent text-accent-fg shadow-[0_8px_24px_-12px_rgb(6_18_42/0.6)] hover:bg-accent-hover"),
  secondary: cx(base, "glass text-fg hover:border-line-strong"),
  ghost: cx(base, "px-3 text-muted hover:bg-surface-2 hover:text-fg"),
  danger: cx(base, "border border-bad/30 bg-bad-soft text-bad hover:border-bad/60"),
  ok: cx(base, "bg-ok text-white hover:opacity-90"),
};

export const field = "block w-full rounded-xl border border-line bg-surface-solid/70 px-3.5 py-2.5 text-[13.5px] text-fg outline-none transition placeholder:text-faint focus:border-sea-400 focus:ring-4 focus:ring-sea-400/15";
export const label = "mb-1.5 block text-[12px] font-medium text-muted";

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cx("eyebrow px-4 py-3 text-start font-medium text-faint", className)}>{children}</th>;
}
export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cx("px-4 py-3.5 align-middle text-[13.5px]", className)}>{children}</td>;
}

export function Flag({ cc }: { cc: string }) {
  const f = cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  return <span aria-hidden className="text-base leading-none">{f}</span>;
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: React.ReactNode; count?: number }[] }) {
  return (
    <div className="glass inline-flex flex-wrap gap-1 rounded-xl p-1">
      {items.map((it) => (
        <button key={it.value} onClick={() => onChange(it.value)}
          className={cx("inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition", value === it.value ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>
          {it.label}
          {it.count !== undefined && <span className={cx("rounded-full px-1.5 text-[11px] tabular-nums", value === it.value ? "bg-white/20" : "bg-surface-2")}>{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal className={cx("rise relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-surface-solid text-fg shadow-2xl sm:rounded-2xl", wide ? "sm:max-w-4xl" : "sm:max-w-lg")}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Close"><X className="size-4" /></button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Empty({ icon, title, sub }: { icon: string; title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Icon3D name={icon} className="size-24 opacity-90" />
      <div className="mt-4 text-[15px] font-semibold">{title}</div>
      {sub && <p className="mt-1 max-w-sm text-sm text-muted">{sub}</p>}
    </div>
  );
}
