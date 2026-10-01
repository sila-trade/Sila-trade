"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FilmProbe, imageFilmUrl, PORTRAIT, pick, SEA_REEL, START_WAIT, type Reel, type Shape, useImageFilm } from "./hero-video";
import { cx } from "./ui";

/** seconds of film, at its own speed, before the hero comes in by itself */
const INTRO = 5.5;
/** whatever happens, the hero is in by now */
const CEILING = 11000;
/** how long the hero takes to come in */
const ENTER = 900;
/**
 * After the hero starts coming in, the page stays still at least this long, and until a scroll in progress has died away
 * (no wheel or touch for QUIET), so a flick never carries past the hero; never longer than LOCK_MAX.
 */
const SETTLE_LOCK = ENTER + 150;
const QUIET = 220;
const LOCK_MAX = 3000;

/** intro: the film alone, full screen; leaving: the hero coming in over it; settled: an ordinary page */
type Phase = "intro" | "leaving" | "settled";

/**
 * The home page's opening. On arrival the film fills the whole screen, header included, and plays by itself at its own
 * speed while the page holds still. After INTRO seconds of film the header, the shading and the hero's words come in over
 * it in one movement, the film carries on behind them, and the page scrolls. Nothing needs pressing; a scroll or a swipe
 * during the film just brings the hero in sooner. Every browser gets the <video> first, which loops and pauses off screen.
 * If it is refused (iOS Low Power Mode refuses any <video>), Safari plays the same film as an image at an address of its
 * own, so a refresh starts it again; elsewhere the still stays. With reduced motion or data saver, or a link to a section
 * further down, the hero opens settled.
 */
export function FilmHero({ reel = SEA_REEL, focus, veil, shade, children, className }: {
  reel?: Reel;
  focus: Record<Shape, string>;
  /** over the film once the header is in (keeps the header legible) */
  veil?: React.ReactNode;
  /** over the film once it has settled, behind the hero's words */
  shade?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [shape, setShape] = useState<Shape | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  const probe = useRef<HTMLImageElement>(null);
  const imageOk = useImageFilm(probe);
  /** the video was refused; then the film plays as an image if the browser can */
  const [refusedVideo, setRefusedVideo] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const still = useRef(false);
  const vid = useRef<HTMLVideoElement>(null);
  const begun = useRef(false);
  const lastMove = useRef(0);
  const tried = useRef(new Set<string>());

  /** the hero comes in, then the page is released once any scroll in progress is over */
  const begin = useCallback(() => {
    if (begun.current) return;
    begun.current = true;
    setPhase("leaving");
    const t0 = performance.now();
    const release = () => {
      const now = performance.now();
      const wait = Math.max(SETTLE_LOCK - (now - t0), QUIET - (now - lastMove.current));
      if (wait <= 0 || now - t0 >= LOCK_MAX) setPhase("settled"); else window.setTimeout(release, wait);
    };
    window.setTimeout(release, SETTLE_LOCK);
  }, []);
  const open = useCallback(() => { begun.current = true; setPhase("settled"); }, []);
  const refused = useCallback(() => { vid.current?.pause(); setSrc(null); setRefusedVideo(true); }, []);

  // the cut follows the screen's shape; reduced motion, data saver and deep links open settled
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
      || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const s: Shape = matchMedia(PORTRAIT).matches ? "phone" : "desk";
    const init = () => {
      setShape(s);
      still.current = calm;
      if (calm || location.hash.length > 1) open();
    };
    init();
  }, [open]);

  // the <video> first, everywhere
  useEffect(() => {
    if (!shape || still.current) return;
    pick(reel[shape]).then(setSrc);
  }, [shape, reel]);

  // refused: the film as an image where the browser can play one (its hero timing starts when it loads), else the still
  useEffect(() => {
    if (!refusedVideo || imageOk === null || !shape) return;
    if (!imageOk) { const t = window.setTimeout(begin, 1200); return () => clearTimeout(t); }
    // the image shows its first frames before it has fully loaded: time the hero from now, or from the load if sooner
    const t = window.setTimeout(() => setImage(imageFilmUrl(reel[shape])), 0);
    const h = window.setTimeout(begin, (INTRO + 1) * 1000);
    return () => { clearTimeout(t); clearTimeout(h); };
  }, [refusedVideo, imageOk, shape, reel, begin]);

  // until the hero is in, the page holds still; a scroll or swipe brings it in sooner
  const held = phase !== "settled";
  useEffect(() => {
    // opened settled (a deep link keeps the browser's own scroll to its section)
    if (!held || begun.current) return;
    window.scrollTo(0, 0);
    const b = document.body.style;
    const prev = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width, overflow: b.overflow };
    Object.assign(b, { position: "fixed", top: "0", left: "0", right: "0", width: "100%", overflow: "hidden" });

    const move = (e: Event) => { if (e.cancelable) e.preventDefault(); lastMove.current = performance.now(); begin(); };
    const key = (e: KeyboardEvent) => {
      if (![" ", "PageDown", "ArrowDown", "End", "Enter", "Escape"].includes(e.key)) return;
      e.preventDefault();
      begin();
    };
    const opts = { passive: false } as const;
    addEventListener("wheel", move, opts);
    addEventListener("touchmove", move, opts);
    addEventListener("keydown", key);
    const ceiling = setTimeout(begin, CEILING);
    return () => {
      removeEventListener("wheel", move);
      removeEventListener("touchmove", move);
      removeEventListener("keydown", key);
      clearTimeout(ceiling);
      Object.assign(b, prev);
      window.scrollTo(0, 0);
    };
  }, [held, begin]);

  // start the chosen file; if it hasn't moved shortly after, autoplay was refused
  useEffect(() => {
    const v = vid.current;
    if (!v || !src) return;
    v.muted = true;
    v.setAttribute("muted", "");
    v.play().catch((e: DOMException) => { if (e?.name === "NotAllowedError") refused(); });
    const check = setTimeout(() => { if (v.paused || v.currentTime < 0.05) refused(); }, START_WAIT);
    return () => clearTimeout(check);
  }, [src, refused]);

  // once the page scrolls, the film plays only while the hero is on screen
  useEffect(() => {
    if (phase !== "settled" || !box.current) return;
    const io = new IntersectionObserver(([en]) => {
      const v = vid.current;
      if (!v) return;
      if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
    });
    io.observe(box.current);
    return () => io.disconnect();
  }, [phase, src]);

  const c = shape ? reel[shape] : reel.desk;
  const pos = shape ? focus[shape] : undefined;
  const intro = phase === "intro";
  const ease = { transitionDuration: `${ENTER}ms`, transitionTimingFunction: "cubic-bezier(0.2, 0.7, 0.2, 1)" };
  return (
    <section ref={box} className={cx("relative isolate overflow-hidden", className)}>
      {/* the film alone covers the screen: the header waits until the hero comes in */}
      {intro && <style>{".site-header{opacity:0;transform:translateY(-12px);pointer-events:none}"}</style>}

      <div aria-hidden className={cx("overflow-hidden", intro ? "fixed inset-0 z-0" : "absolute inset-x-0 top-0 -z-10 h-full portrait:h-[100svh]")}>
        <picture>
          <source media={PORTRAIT} srcSet={reel.phone.poster} />
          <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        </picture>
        <FilmProbe imgRef={probe} />
        {image && <img src={image} alt="" onLoad={() => window.setTimeout(begin, INTRO * 1000)} onError={() => { setImage(null); window.setTimeout(begin, 1200); }} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />}
        {src && (
          <video ref={vid} key={src} src={src} poster={c.poster} muted autoPlay loop playsInline preload="auto" disablePictureInPicture
            onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= INTRO) begin(); }}
            onError={() => {
              const other = src === c.h264 ? c.av1 : c.h264;
              tried.current.add(src);
              if (!tried.current.has(other)) setSrc(other); else refused();
            }}
            className="film-video absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: pos }} />
        )}
        <div className={cx("transition-opacity", intro ? "opacity-0" : "opacity-100")} style={ease}>{veil}</div>
      </div>

      <div aria-hidden className={cx("absolute inset-0 -z-10 transition-opacity", intro ? "opacity-0" : "opacity-100")} style={ease}>{shade}</div>
      <div className={cx("film-words relative flex flex-1 flex-col transition-[opacity,transform]", intro ? "pointer-events-none translate-y-[14vh] opacity-0" : "translate-y-0 opacity-100")}
        style={ease}>
        {children}
      </div>
      <noscript><style>{".film-words{opacity:1!important;transform:none!important;pointer-events:auto!important}.site-header{opacity:1!important;transform:none!important;pointer-events:auto!important}"}</style></noscript>
    </section>
  );
}
