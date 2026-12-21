"use client";
import { preload } from "react-dom";
import { useT } from "../i18n-provider";
import { cx } from "../ui";
import { SCENES, sceneSrc, type SceneId } from "@/lib/scenes";

/** the size a screen is drawn at before it is scaled down: a laptop's */
const MINI = { w: 1280, h: 800 };

/**
 * A real screen of Sila on the public site (lib/scenes.ts): a still of the product page itself, as the person it belongs
 * to sees it on the platform's example scenario, taken at a laptop's size by scripts/screens.cjs from the page at
 * `/show/` (named here, so the script and the scenes test find it). A computer's screen on every device (the owner,
 * 21 December: "computer screens across all the screens ... more elegant and professional"): on a laptop at a size its
 * text reads at, cropped to its top and its start side; on a phone smaller, on a panel of sea. The screen at the head of a
 * page (`priority`) is fetched first, with the page; the others as they come into view.
 */
export function ScreenMini({ scene, className, priority = false }: { scene: SceneId; className?: string; priority?: boolean }) {
  const { L, lang } = useT();
  const src = `/media/screens/${scene}-${lang === "ar" ? "ar" : "en"}.webp`;
  if (priority) preload(src, { as: "image", fetchPriority: "high" });
  return (
    <div className="shot-stage">
      <figure className={cx("shot window relative w-full md:aspect-[764/440]", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a still of the product, already sized by the script */}
        <img src={src} data-show-src={sceneSrc(scene)} alt={L(SCENES[scene].title)}
          width={MINI.w} height={MINI.h} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
          decoding="async" draggable={false}
          className="absolute start-0 top-0 block h-auto w-[max(150%,540px)] max-w-none select-none md:w-[max(117.3%,840px)]" />
      </figure>
    </div>
  );
}
