"use client";
import { useT } from "../i18n-provider";
import { cx } from "../ui";
import { SCENES, sceneSrc, type Scene, type SceneId } from "@/lib/scenes";

/**
 * A real screen of Sila on the public site (lib/scenes.ts): the product page itself, opened in a frame as the person it
 * belongs to, on the platform's example scenario. Drawn by the product, so it shows the product as it is today. A
 * picture to look at: it can't be clicked into or tabbed into, and it loads when it comes into view.
 */
export function ProductShot({ scene, className, bare = false }: { scene: SceneId; className?: string; bare?: boolean }) {
  const { L, lang } = useT();
  const s: Scene = SCENES[scene];
  const h = s.height ?? 560;
  return (
    <figure className={cx("overflow-hidden bg-white", !bare && "rounded-2xl border border-line shadow-float", className)}>
      {/* bare: the screen alone, in a frame of the page's own (the home page's hero); the title is the frame's name */}
      <figcaption className={cx("flex items-center justify-between gap-3 border-b border-line px-5 py-3", bare && "sr-only")}>
        <span className="min-w-0 truncate text-[13.5px] font-semibold text-fg">{L(s.title)}</span>
        <span className="shrink-0 text-micro text-faint">{lang === "ar" ? "مثال" : "Example"}</span>
      </figcaption>
      <div className="relative bg-ice" style={{ ["--h" as string]: `${h}px`, ["--hp" as string]: `${s.phoneHeight ?? Math.min(h, 560)}px` }}>
        <iframe src={sceneSrc(scene)} title={L(s.title)} loading="lazy" inert tabIndex={-1}
          className="pointer-events-none block h-[var(--hp)] w-full border-0 sm:h-[var(--h)]" />
        {/* the frame's foot fades out, so the screen reads as cut off rather than ending */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />
      </div>
    </figure>
  );
}
