import type { Lang } from "@/lib/i18n";
import { cx } from "./ui";

// The Sila crescent: two wave crescents that flow into one S (see brand/logo/marks.py).
// The brand mark is the cut-crystal render of that exact outline (brand/blender/sila_assets.py → emblem-mark),
// framed like the SVG viewBox (100 × 122) so it can stand in for the vector one-for-one.
const CRESCENT = "M72.553,28.792 A24.0,24.0 0 1,0 50.000,61.000 A20.01707547449172,20.01707547449172 0 1,1 72.553,28.792 Z";

export function Mark({ className, tone = "crystal", id = "sila" }: { className?: string; tone?: "crystal" | "navy" | "white"; id?: string }) {
  if (tone === "crystal") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/3d/logo-emblem-mark.png" alt="" aria-hidden draggable={false} className={cx("aspect-[100/122] h-8 w-auto select-none", className)} />;
  }
  const fill = tone === "navy" ? "#0e2a4f" : "#ffffff";
  return (
    <svg viewBox="0 0 100 122" className={cx("h-8 w-auto", className)} aria-hidden data-id={id}>
      <path d={CRESCENT} fill={fill} />
      <path d={CRESCENT} fill={fill} transform="rotate(180 50 61)" />
    </svg>
  );
}

export function Logo({ lang, className, light = false, size = "md", arabic = false }: { lang: Lang; className?: string; light?: boolean; size?: "sm" | "md" | "lg"; arabic?: boolean }) {
  const h = size === "lg" ? "h-14" : size === "sm" ? "h-8" : "h-10";
  const t = size === "lg" ? "text-[34px]" : size === "sm" ? "text-[19px]" : "text-[23px]";
  return (
    <div className={cx("flex items-center gap-3", className)}>
      <Mark className={h} />
      <span className={cx("h-7 w-px", light ? "bg-white/30" : "bg-navy-800/15")} />
      <div className="leading-none">
        <div className={cx("font-medium tracking-[0.24em]", t, light ? "text-white" : "text-navy-800")} style={{ fontFamily: "var(--font-display)" }}>
          SILA
        </div>
        {(arabic || lang === "ar") && (
          <div className={cx("mt-1 text-[15px] font-bold", light ? "text-sea-300" : "text-sea-500")} style={{ fontFamily: "var(--font-arabic-display)" }}>صلة</div>
        )}
      </div>
    </div>
  );
}
