"use client";
import { useEffect, useState } from "react";
import { cx } from "./ui";

type Master = { mp4: string; webm: string; poster: string };
export type HeroSources = { landscape: Master; portrait: Master };
type Shape = keyof HeroSources;

// Two art-directed renders of the same scene (brand/blender/sila_assets.py → hero-anim): a 16:9 master
// for laptops and a 9:16 master for phones. The shape of the viewport picks one, and rotating the device
// swaps it. A matching still paints first (and stays, for reduced motion or data saver).
const PORTRAIT = "(max-aspect-ratio: 1/1)";

export function HeroVideo({ sources, className, focus = { landscape: "30% 55%", portrait: "50% 50%" } }: {
  sources: HeroSources;
  className?: string;
  focus?: Record<Shape, string>;
}) {
  const [shape, setShape] = useState<Shape | null>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const shapeQ = window.matchMedia(PORTRAIT);
    const motionQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const apply = () => {
      setShape(shapeQ.matches ? "portrait" : "landscape");
      setStill(motionQ.matches || saveData);
    };
    apply();
    shapeQ.addEventListener("change", apply);
    motionQ.addEventListener("change", apply);
    return () => {
      shapeQ.removeEventListener("change", apply);
      motionQ.removeEventListener("change", apply);
    };
  }, []);

  return (
    <div className={cx("overflow-hidden", className)} aria-hidden>
      {/* first paint, before JS: the right still for the viewport's shape */}
      <picture>
        <source media={PORTRAIT} srcSet={sources.portrait.poster} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sources.landscape.poster} alt="" className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: shape ? focus[shape] : undefined }} />
      </picture>
      {shape && !still && (
        <video key={shape} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus[shape] }}
          autoPlay muted loop playsInline preload="auto" poster={sources[shape].poster}>
          <source src={sources[shape].mp4} type="video/mp4" />
          <source src={sources[shape].webm} type="video/webm" />
        </video>
      )}
    </div>
  );
}
