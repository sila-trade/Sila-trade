"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

/** One cut of the film: H.264 for every browser, AV1 where it decodes smoothly, and the first frame as a still. */
type Cut = { h264: string; av1: string; poster: string; w: number; h: number };
/** The film in two art-directed cuts: 16:9 for laptops, 9:16 for phones (brand/film/encode_reel.py). */
export type Reel = { desk: Cut; phone: Cut };
export type Shape = keyof Reel;

const cut = (name: string, w: number, h: number): Cut => ({ h264: `/media/reel/${name}.mp4`, av1: `/media/reel/${name}.av1.mp4`, poster: `/media/reel/${name}.jpg`, w, h });
/** The sea film behind the home page and sign-in. */
export const SEA_REEL: Reel = { desk: cut("sea-desk", 1920, 1080), phone: cut("sea-phone", 1080, 1920) };

export const PORTRAIT = "(max-aspect-ratio: 1/1)";
const AV1 = 'video/mp4; codecs="av01.0.08M.08"';

/**
 * AV1 only where the device says it decodes it smoothly and efficiently (hardware), as ameen-ae.com does;
 * everywhere else H.264, which every browser plays. Answers within 600 ms either way.
 */
export function pick(c: Cut): Promise<string> {
  const probe = document.createElement("video");
  const mc = (navigator as Navigator & { mediaCapabilities?: { decodingInfo: (cfg: object) => Promise<{ supported: boolean; smooth: boolean; powerEfficient: boolean }> } }).mediaCapabilities;
  if (!probe.canPlayType(AV1) || !mc) return Promise.resolve(c.h264);
  return Promise.race([
    mc.decodingInfo({ type: "file", video: { contentType: AV1, width: c.w, height: c.h, bitrate: 1_500_000, framerate: 24 } })
      .then((r) => (r.supported && r.smooth && r.powerEfficient ? c.av1 : c.h264))
      .catch(() => c.h264),
    new Promise<string>((ok) => setTimeout(() => ok(c.h264), 600)),
  ]);
}

/**
 * The film as a full-bleed background. The still paints first and the video starts over it with the same still as its
 * poster, so nothing flashes; the video is never hidden while it starts, because Safari will not autoplay hidden video. It pauses when scrolled out of view, and stays a still for
 * reduced motion or data saver.
 */
export function HeroVideo({ reel = SEA_REEL, className, focus = { desk: "30% 55%", phone: "50% 50%" } }: {
  reel?: Reel;
  className?: string;
  focus?: Record<Shape, string>;
}) {
  const [shape, setShape] = useState<Shape | null>(null);
  const [still, setStill] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  // files that failed to play here; the other format is tried once, then the still stays
  const tried = useRef(new Set<string>());

  // the cut follows the screen's shape, and rotating the device swaps it
  useEffect(() => {
    const shapeQ = window.matchMedia(PORTRAIT);
    const motionQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const apply = () => {
      setShape(shapeQ.matches ? "phone" : "desk");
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

  // choose the file for this cut
  useEffect(() => {
    if (!shape || still) return;
    let live = true;
    const load = () => { setSrc(null); tried.current.clear(); pick(reel[shape]).then((u) => { if (live) setSrc(u); }); };
    load();
    return () => { live = false; };
  }, [shape, still, reel]);

  // play only while on screen
  // where autoplay is refused (iOS Low Power Mode), Safari still plays the same file as an image
  const [asImage, setAsImage] = useState(false);
  useEffect(() => {
    const v = vid.current, el = box.current;
    if (!v || !el || !src || asImage) return;
    const refuse = (e: DOMException) => { if (e?.name === "NotAllowedError") setAsImage(true); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(refuse); else v.pause(); }, { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [src, asImage]);

  const c = shape ? reel[shape] : reel.desk;
  return (
    <div ref={box} className={cx("overflow-hidden", className)} aria-hidden>
      <picture>
        <source media={PORTRAIT} srcSet={reel.phone.poster} />
        <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: shape ? focus[shape] : undefined }} />
      </picture>
      {shape && !still && src && !asImage && (
        <video ref={vid} key={src} src={src} poster={c.poster} muted loop playsInline autoPlay preload="auto" disablePictureInPicture
          onError={() => { if (!tried.current.has(src === c.h264 ? c.av1 : c.h264)) { tried.current.add(src); setSrc(src === c.h264 ? c.av1 : c.h264); } }}
          className="film-video absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: focus[shape] }} />
      )}
      {shape && asImage && (
        <img src={c.h264} alt="" onError={() => setAsImage(false)} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus[shape] }} />
      )}
    </div>
  );
}

/** The film's still, for a second appearance further down a page (one film playing per page). */
export function ReelStill({ reel = SEA_REEL, className, focus = { desk: "50% 55%", phone: "50% 40%" } }: { reel?: Reel; className?: string; focus?: Record<Shape, string> }) {
  return (
    <div className={className} aria-hidden>
      <picture>
        <source media={PORTRAIT} srcSet={reel.phone.poster} />
        <img src={reel.desk.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus.desk }} />
      </picture>
    </div>
  );
}
