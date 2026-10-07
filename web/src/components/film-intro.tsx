"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { PORTRAIT, pick, SEA_REEL, type Reel, type Shape, watchStart } from "./hero-video";
import { cx } from "./ui";

/** seconds of film, at its own speed, before the site slides up over it by itself */
const INTRO = 1;
/** whatever happens, the slide starts by now (a film still loading, a still): the site is never kept waiting */
const CEILING = 1800;
/** how long the site takes to slide up over the film */
const SLIDE = 1200;
/** how much of the slide before the header comes in */
const HEADER_AT = 0.8;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The home page's opening, as a curtain. The sea film fills the first screen on its own (no header, no words over it)
 * and stays pinned while the site, a sheet of paper, slides up over it: by itself after INTRO seconds of film, or as
 * soon as the visitor scrolls, which is the same movement by hand; whatever the film does, the site is in view within
 * about three seconds. The film eases larger and darker as it is covered and pauses once it is; the header comes in
 * when the sheet has nearly arrived. A scroll, a touch or a key during the
 * slide hands the page back at once. Every browser gets the <video> first; if it is refused (iOS Low Power Mode refuses
 * any <video>), the same film plays as an animated image, the same way: INTRO seconds of it before the slide, larger and
 * darker as it is covered, stopped once it is. With reduced motion or data saver nothing moves by itself, and a link to
 * a section further down opens there.
 */
export function FilmCurtain({ reel = SEA_REEL, focus, label, children }: {
  reel?: Reel;
  focus: Record<Shape, string>;
  /** the cue's name for screen readers: where it takes the visitor */
  label: string;
  /** the sheet: the page's first section, which slides up over the film */
  children: React.ReactNode;
}) {
  const [shape, setShape] = useState<Shape | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [covered, setCovered] = useState(false);
  const [cue, setCue] = useState(false);
  const [refusedVideo, setRefusedVideo] = useState(false);
  /** the film as an image, when the browser refused the <video> */
  const [image, setImage] = useState<string | null>(null);
  const film = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const img = useRef<HTMLImageElement>(null);
  /** the image film's INTRO seconds, counted from when it shows */
  const intro = useRef(0);
  const tried = useRef(new Set<string>());
  /** reduced motion or data saver: nothing moves by itself */
  const calm = useRef(false);
  /** the slide ran, or the visitor moved the page first: either way it doesn't start by itself again */
  const done = useRef(false);
  const sliding = useRef<number | null>(null);

  const refused = useCallback(() => { vid.current?.pause(); setSrc(null); setRefusedVideo(true); }, []);

  /** the site slides up over the film, unless the visitor is already on the move */
  const slide = useCallback((byHand = false) => {
    if ((done.current && !byHand) || !sheet.current) return;
    done.current = true;
    const from = window.scrollY, to = sheet.current.getBoundingClientRect().top + window.scrollY;
    if (calm.current || to <= from) { window.scrollTo(0, to); return; }
    const t0 = performance.now();
    const stop = () => { if (sliding.current !== null) cancelAnimationFrame(sliding.current); sliding.current = null; off(); };
    const off = () => { removeEventListener("wheel", stop); removeEventListener("touchstart", stop); removeEventListener("keydown", stop); removeEventListener("mousedown", stop); };
    addEventListener("wheel", stop, { passive: true }); addEventListener("touchstart", stop, { passive: true }); addEventListener("keydown", stop); addEventListener("mousedown", stop);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / SLIDE);
      window.scrollTo(0, from + (to - from) * ease(t));
      if (t < 1) sliding.current = requestAnimationFrame(step); else stop();
    };
    sliding.current = requestAnimationFrame(step);
  }, []);

  // the cut follows the screen's shape; reduced motion and data saver stay still; a deep link has moved already
  useEffect(() => {
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches
      || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (location.hash.length > 1 || window.scrollY > 0) done.current = true;
    const s = window.setTimeout(() => setShape(matchMedia(PORTRAIT).matches ? "phone" : "desk"), 0);
    const c = window.setTimeout(() => setCue(true), 1500);
    const ceiling = window.setTimeout(() => { if (!calm.current && window.scrollY < 8) slide(); }, CEILING);
    return () => { clearTimeout(s); clearTimeout(c); clearTimeout(ceiling); clearTimeout(intro.current); };
  }, [slide]);

  // the <video> first, everywhere (not for a still opening)
  useEffect(() => {
    if (!shape || calm.current) return;
    pick(reel[shape]).then(setSrc);
  }, [shape, reel]);

  // refused: the film as an animated image (if that fails too, the still stays)
  useEffect(() => {
    if (!refusedVideo || !shape) return;
    const t = window.setTimeout(() => setImage(reel[shape].moving), 0);
    return () => clearTimeout(t);
  }, [refusedVideo, shape, reel]);

  // start the chosen file; if the browser won't play it, the film as an image
  useEffect(() => {
    const v = vid.current;
    if (!v || !src) return;
    v.muted = true;
    v.setAttribute("muted", "");
    v.play().catch((e: DOMException) => { if (e?.name === "NotAllowedError") refused(); });
    return watchStart(v, refused);
  }, [src, refused]);

  // the film eases larger and darker as the sheet covers it, and pauses once it is covered; a scroll by the
  // visitor before the slide means they're on their way: the slide won't start by itself
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      if (window.scrollY > 8 && sliding.current === null) done.current = true;
      if (film.current && !calm.current) {
        film.current.style.transform = `scale(${1 + 0.06 * p})`;
        film.current.style.filter = `brightness(${1 - 0.3 * p})`;
      }
      // the sheet's top corners square off as it arrives, so none of the film shows under the header
      if (sheet.current) sheet.current.style.setProperty("--lift", String(Math.min(1, (1 - p) * 4)));
      setCovered(p >= HEADER_AT);
      const v = vid.current;
      if (v) { if (p >= 1 && !v.paused) v.pause(); else if (p < 1 && v.paused && v.currentTime > 0) v.play().catch(() => {}); }
      // an image can't pause: it stops being drawn while covered, which stops its frames
      if (img.current) img.current.style.visibility = p >= 1 ? "hidden" : "";
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); if (frame) cancelAnimationFrame(frame); };
  }, []);

  const c = shape ? reel[shape] : reel.desk;
  const pos = shape ? focus[shape] : undefined;
  return (
    <div className="relative">
      {/* the film alone while it fills the screen: the header waits for the sheet */}
      {!covered && <style>{".site-header{opacity:0;visibility:hidden;transform:translateY(-12px);pointer-events:none}"}</style>}
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#0d2a4d]">
        <div ref={film} aria-hidden className="absolute inset-0 origin-[50%_60%] will-change-transform">
          <picture>
            <source media={PORTRAIT} srcSet={reel.phone.poster} />
            <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
          </picture>
          {image && <img ref={img} src={image} alt="" onError={() => setImage(null)}
            onLoad={(e) => {
              // already covered: not drawn; otherwise INTRO seconds of it, then the slide, as the video does
              e.currentTarget.style.visibility = window.scrollY >= window.innerHeight ? "hidden" : "";
              clearTimeout(intro.current);
              intro.current = window.setTimeout(() => { if (!calm.current && window.scrollY < 8) slide(); }, INTRO * 1000);
            }}
            className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />}
          {src && (
            <video ref={vid} key={src} src={src} poster={c.poster} muted autoPlay loop playsInline preload="auto" disablePictureInPicture
              onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= INTRO && !calm.current && window.scrollY < 8) slide(); }}
              onError={() => {
                const other = src === c.h264 ? c.av1 : c.h264;
                tried.current.add(src);
                if (!tried.current.has(other)) setSrc(other); else refused();
              }}
              className="film-video absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: pos }} />
          )}
        </div>
        <button type="button" onClick={() => slide(true)} aria-label={label}
          className={cx("absolute inset-x-0 bottom-7 mx-auto grid size-11 place-items-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-sm transition duration-700 hover:bg-white/25",
            cue ? "opacity-100" : "translate-y-2 opacity-0")}>
          <ChevronDown className="size-5 motion-safe:animate-[nudge_2.4s_ease-in-out_infinite]" />
        </button>
      </div>
      {/* the sheet: the site, sliding up over the film */}
      <div ref={sheet} className="relative z-10 rounded-t-[calc(28px*var(--lift,1))] bg-[#f7f9fc] shadow-[0_-30px_60px_-36px_rgb(8_28_56/0.55)] sm:rounded-t-[calc(40px*var(--lift,1))]">
        {children}
      </div>
      <noscript><style>{".site-header{opacity:1!important;visibility:visible!important;transform:none!important;pointer-events:auto!important}"}</style></noscript>
    </div>
  );
}
