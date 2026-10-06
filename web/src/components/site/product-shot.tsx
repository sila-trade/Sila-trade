"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n-provider";
import { cx } from "../ui";
import { SCENES, sceneSrc, type SceneId } from "@/lib/scenes";

/** the size a small screen is drawn at before it is scaled down: a laptop's */
const MINI = { w: 1280, h: 800 };

/**
 * A real screen of Sila on the public site (lib/scenes.ts), small: the product page itself, opened in a frame as the
 * person it belongs to on the platform's example scenario, drawn at a laptop's size and scaled down to the width it is
 * given. A picture to look at: it can't be clicked into or tabbed into, and it loads when it comes into view.
 */
export function ScreenMini({ scene, className }: { scene: SceneId; className?: string }) {
  const { L } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / MINI.w);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <figure className={cx("rounded-[14px] bg-[linear-gradient(155deg,#16406f_0%,#0d2a4d_55%,#0a1f3b_100%)] p-1.5 shadow-float sm:p-2.5", className)}>
      <figcaption className="sr-only">{L(SCENES[scene].title)}</figcaption>
      <div ref={box} dir="ltr" className="relative overflow-hidden rounded-[9px] bg-ice" style={{ aspectRatio: `${MINI.w} / ${MINI.h}` }}>
        {/* in the page from the start (the site's own HTML names every screen it shows), shown once it is sized */}
        <iframe src={sceneSrc(scene)} title={L(SCENES[scene].title)} loading="lazy" inert tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: MINI.w, height: MINI.h, transform: `scale(${scale || 0.01})`, visibility: scale ? "visible" : "hidden" }} />
      </div>
    </figure>
  );
}
