import { BRAND } from "@/lib/brand";
import type { Lang } from "@/lib/i18n";
import { cx } from "./ui";

export function LogoMark({ className }: { className?: string }) {
  // Two interlocking squares: a sealed document handed from one party to another.
  return (
    <svg viewBox="0 0 32 32" className={cx("size-8", className)} aria-hidden>
      <rect x="3" y="3" width="17" height="17" rx="4" fill="currentColor" opacity="0.35" />
      <rect x="12" y="12" width="17" height="17" rx="4" fill="currentColor" />
      <path d="M16.5 20.5l2.5 2.5 5-5" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ lang, className, light }: { lang: Lang; className?: string; light?: boolean }) {
  return (
    <div className={cx("flex items-center gap-2.5", className)}>
      <LogoMark className={light ? "text-white" : "text-brand-600"} />
      <div className="leading-tight">
        <div className={cx("text-lg font-semibold tracking-tight", light ? "text-white" : "text-ink")}>{BRAND.name[lang]}</div>
        <div className={cx("text-[11px]", light ? "text-white/70" : "text-muted")}>{BRAND.tagline[lang]}</div>
      </div>
    </div>
  );
}
