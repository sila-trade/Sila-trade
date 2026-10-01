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

/** a transparent pixel: what browsers that can't play an MP4 as an image show in its place */
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** a one-frame MP4 (1.5 KB): Safari takes it as an image source, other browsers skip it */
const PROBE = "/media/reel/probe.mp4";
/** how long a <video> may take to start before we treat autoplay as refused (iOS Low Power Mode) */
export const START_WAIT = 2000;

/**
 * Asks the browser, without downloading the film, whether it can play an MP4 as an image. Safari can, even in Low Power
 * Mode where it refuses to autoplay any <video> (Apple's "Use MP4 video instead of animated GIFs"); other browsers skip
 * the source. Hidden; with reduced motion every browser skips it.
 */
export function FilmProbe({ imgRef }: { imgRef: React.RefObject<HTMLImageElement | null> }) {
  return (
    <picture aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
      <source media="(prefers-reduced-motion: no-preference)" type="video/mp4" srcSet={PROBE} />
      <img ref={imgRef} src={NOTHING} alt="" />
    </picture>
  );
}

/** Whether this browser can play the film as an image; null until it has chosen a source for the probe. */
export function useImageFilm(probe: React.RefObject<HTMLImageElement | null>) {
  const [can, setCan] = useState<boolean | null>(null);
  useEffect(() => {
    let tries = 0, t = 0;
    const check = () => {
      const src = probe.current?.currentSrc ?? "";
      if (src) { setCan(/\.mp4($|\?)/.test(src)); return; }
      if (++tries < 20) t = window.setTimeout(check, 25); else setCan(false);
    };
    check();
    return () => clearTimeout(t);
  }, [probe]);
  return can;
}

/**
 * The film's address for playing it as an image, unique to this showing. Safari keeps one playback position per image
 * address, so the same address would come back already played through after a refresh; a fresh one starts the film
 * from the beginning. Called from effects and handlers, never while rendering.
 */
export const imageFilmUrl = (c: Cut) => `${c.h264}?play=${Date.now().toString(36)}`;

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

  const probe = useRef<HTMLImageElement>(null);
  const imageOk = useImageFilm(probe);
  /** the film as an image, when the browser refused the <video> and can play one (Safari in Low Power Mode) */
  const [image, setImage] = useState<string | null>(null);

  // choose the file for this cut
  useEffect(() => {
    if (!shape || still) return;
    let live = true;
    const load = () => { setSrc(null); setImage(null); tried.current.clear(); pick(reel[shape]).then((u) => { if (live) setSrc(u); }); };
    load();
    return () => { live = false; };
  }, [shape, still, reel]);

  // play only while on screen; if it hasn't started shortly after, autoplay was refused: the image, or the still
  useEffect(() => {
    const v = vid.current, el = box.current;
    if (!v || !el || !src || !shape) return;
    const refuse = () => { if (imageOk) { v.pause(); setImage(imageFilmUrl(reel[shape])); } };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch((x: DOMException) => { if (x?.name === "NotAllowedError") refuse(); }); else v.pause(); }, { threshold: 0 });
    io.observe(el);
    const check = setTimeout(() => { if (v.paused || v.currentTime < 0.05) refuse(); }, START_WAIT);
    return () => { io.disconnect(); clearTimeout(check); };
  }, [src, imageOk, shape, reel]);

  const c = shape ? reel[shape] : reel.desk;
  return (
    <div ref={box} className={cx("overflow-hidden", className)} aria-hidden>
      <picture>
        <source media={PORTRAIT} srcSet={reel.phone.poster} />
        <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: shape ? focus[shape] : undefined }} />
      </picture>
      <FilmProbe imgRef={probe} />
      {shape && !still && src && !image && (
        <video ref={vid} key={src} src={src} poster={c.poster} muted loop playsInline autoPlay preload="auto" disablePictureInPicture
          onError={() => { if (!tried.current.has(src === c.h264 ? c.av1 : c.h264)) { tried.current.add(src); setSrc(src === c.h264 ? c.av1 : c.h264); } }}
          className="film-video absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: focus[shape] }} />
      )}
      {shape && image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus[shape] }} />}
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
