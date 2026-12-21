"use client";
import { useT } from "../i18n-provider";
import { cx } from "../ui";
import { SCENES, sceneSrc, type SceneId } from "@/lib/scenes";

/** the size a small screen is drawn at before it is scaled down: a laptop's, and a phone's at twice its pixels */
const MINI = { w: 1280, h: 800 };
const PHONE = { w: 780, h: 1440 };
/** on a phone the screen shows the still's top; a scene whose point is lower on the page starts there instead (its tabs,
 * or the part the scene opens at), by a share of the still's height */
const PHONE_FROM: Partial<Record<SceneId, string>> = {
  documents: "max-md:-translate-y-[30%]", duty: "max-md:-translate-y-[30%]", checks: "max-md:-translate-y-[32%]",
  pack: "max-md:-translate-y-[8.5%]", history: "max-md:-translate-y-[8.5%]",
};

/**
 * A real screen of Sila on the public site (lib/scenes.ts), small: a still of the product page itself, as the person it
 * belongs to sees it on the platform's example scenario, taken at a laptop's size and at a phone's by scripts/screens.cjs
 * from the page at `/show/` (named here, so the script and the scenes test find it). On a phone the site shows the
 * phone's still in the same window: a laptop's screen made that small cannot be read. It loads with the page.
 */
export function ScreenMini({ scene, className }: { scene: SceneId; className?: string }) {
  const { L, lang } = useT();
  const still = `/media/screens/${scene}-${lang === "ar" ? "ar" : "en"}`;
  // A white window, no bezel (the Sea horizon direction, the owner, 21 December): on a laptop the screen at a size its
  // text reads at, cropped to its top and its start side, where the page's point is. On a phone (the owner, 21 December:
  // "clanky, oversized") the phone's still small and quiet, a slim screen rising from a panel of sea, as product pages
  // show a phone on a phone; inside the sea band the band is its sea.
  return (
    <div className="shot-stage">
      <figure className={cx("shot window relative w-full md:aspect-[764/440]", className)}>
        <picture>
          <source media="(max-width: 767px)" srcSet={`${still}-phone.webp`} width={PHONE.w} height={PHONE.h} />
          <img src={`${still}.webp`} data-show-src={sceneSrc(scene)} alt={L(SCENES[scene].title)}
            width={MINI.w} height={MINI.h} loading="eager" decoding="async" draggable={false}
            className={cx("absolute start-0 top-0 block h-auto w-full max-w-none select-none md:w-[max(117.3%,840px)]", PHONE_FROM[scene])} />
        </picture>
      </figure>
    </div>
  );
}
