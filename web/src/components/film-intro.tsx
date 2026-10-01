"use client";
import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PORTRAIT, pick, SEA_REEL, type Reel, type Shape } from "./hero-video";
import { cx } from "./ui";

/** how long the words, the shading and the header take to come in */
const FADE = 700;
/**
 * After the gesture the page stays still at least this long, and until the flick's own momentum has died away (no wheel
 * or touch for QUIET), so one flick of a trackpad or a finger never carries past the hero; never longer than LOCK_MAX.
 */
const SETTLE_LOCK = FADE + 250;
const QUIET = 220;
const LOCK_MAX = 2000;
/** nothing has played by now (no file plays here): bring the hero in on its own */
const WATCHDOG = 12000;

/** intro: the film alone, full screen; leaving: the hero coming in over it; settled: an ordinary page */
type Phase = "intro" | "leaving" | "settled";

/**
 * The home page's opening. On arrival the film fills the whole screen, header included, and plays at its own speed on a
 * seamless loop while the page holds still. One action (a scroll, a swipe, a tap or a key) brings the header, the shading
 * and the hero's words in over the film, which keeps playing behind them, and the page scrolls from then on. With
 * reduced motion or data saver, or a link to a section further down, the hero opens settled, on the still.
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
  const vid = useRef<HTMLVideoElement>(null);
  const begun = useRef(false);
  const lastMove = useRef(0);
  const tried = useRef(new Set<string>());

  /** the one action: the hero comes in, then the page is released once the gesture is over */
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

  // the cut follows the screen's shape; reduced motion, data saver and deep links open settled
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
      || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const s: Shape = matchMedia(PORTRAIT).matches ? "phone" : "desk";
    const init = () => {
      setShape(s);
      if (still || location.hash.length > 1) open();
      if (!still) pick(reel[s]).then(setSrc);
    };
    init();
  }, [reel, open]);

  // until the hero is in, the page holds still and the first action brings it in
  const held = phase !== "settled";
  useEffect(() => {
    // opened settled (a deep link keeps the browser's own scroll to its section)
    if (!held || begun.current) return;
    window.scrollTo(0, 0);
    const b = document.body.style;
    const prev = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width, overflow: b.overflow };
    Object.assign(b, { position: "fixed", top: "0", left: "0", right: "0", width: "100%", overflow: "hidden" });

    const act = (e: Event) => { if (e.cancelable) e.preventDefault(); lastMove.current = performance.now(); begin(); };
    const key = (e: KeyboardEvent) => {
      if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      if ([" ", "PageDown", "ArrowDown", "ArrowUp", "PageUp", "Home", "End"].includes(e.key)) e.preventDefault();
      begin();
    };
    const opts = { passive: false } as const;
    addEventListener("wheel", act, opts);
    addEventListener("touchmove", act, opts);
    addEventListener("touchend", act, opts);
    addEventListener("keydown", key);
    const watchdog = setTimeout(() => { const v = vid.current; if (!v || v.currentTime < 0.05) begin(); }, WATCHDOG);
    return () => {
      removeEventListener("wheel", act);
      removeEventListener("touchmove", act);
      removeEventListener("touchend", act);
      removeEventListener("keydown", key);
      clearTimeout(watchdog);
      Object.assign(b, prev);
      window.scrollTo(0, 0);
    };
  }, [held, begin]);

  // start the chosen file; Safari plays muted video without a tap only when it is muted and on screen
  useEffect(() => {
    const v = vid.current;
    if (!v || !src) return;
    v.muted = true;
    v.setAttribute("muted", "");
    v.play().catch((e: DOMException) => { if (e?.name === "NotAllowedError") begin(); });
  }, [src, begin]);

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
  return (
    <section ref={box} className={cx("relative isolate overflow-hidden", className)}>
      {/* the film alone covers the screen: the header waits until the hero comes in */}
      {intro && <style>{".site-header{opacity:0;pointer-events:none}"}</style>}

      <div aria-hidden onClick={begin} className={cx("overflow-hidden", intro ? "fixed inset-0 z-0 cursor-pointer" : "absolute inset-0 -z-10")}>
        <picture>
          <source media={PORTRAIT} srcSet={reel.phone.poster} />
          <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        </picture>
        {src && (
          <video ref={vid} key={src} src={src} poster={c.poster} muted autoPlay loop playsInline preload="auto"
            onCanPlay={(e) => { const v = e.currentTarget; if (v.paused && phase !== "settled") v.play().catch(() => {}); }}
            onError={() => {
              const other = src === c.h264 ? c.av1 : c.h264;
              tried.current.add(src);
              if (!tried.current.has(other)) setSrc(other); else { setSrc(null); begin(); }
            }}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: pos }} />
        )}
        <div className={cx("transition-opacity ease-out", intro ? "opacity-0" : "opacity-100")} style={{ transitionDuration: `${FADE}ms` }}>{veil}</div>
      </div>

      <div aria-hidden className={cx("absolute inset-0 -z-10 transition-opacity ease-out", intro ? "opacity-0" : "opacity-100")} style={{ transitionDuration: `${FADE}ms` }}>{shade}</div>
      <div className={cx("film-words relative flex flex-1 flex-col transition-[opacity,transform] ease-out", intro ? "pointer-events-none translate-y-6 opacity-0" : "translate-y-0 opacity-100")}
        style={{ transitionDuration: `${FADE}ms` }}>
        {children}
      </div>

      {/* scroll to go on */}
      {held && (
        <div aria-hidden className={cx("pointer-events-none fixed inset-x-0 bottom-7 z-[1] flex justify-center transition-opacity duration-300", intro ? "opacity-100" : "opacity-0")}>
          <span className="film-cue grid size-11 place-items-center rounded-full border border-white/50 bg-[rgb(8_28_56/0.2)] text-white backdrop-blur-sm">
            <ChevronDown className="size-5" strokeWidth={1.75} />
          </span>
        </div>
      )}
      <noscript><style>{".film-words{opacity:1!important;transform:none!important;pointer-events:auto!important}.site-header{opacity:1!important;pointer-events:auto!important}"}</style></noscript>
    </section>
  );
}
