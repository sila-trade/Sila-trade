"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { PORTRAIT, pick, SEA_REEL, type Reel, type Shape } from "./hero-video";
import { useT } from "./i18n-provider";
import { cx } from "./ui";

/**
 * Timing after ameen-ae.com's film: the film plays once at twice its speed, any activity (wheel, swipe, key, click)
 * takes it to four times, and once it has ended the page is released after a short hold, or at once on activity.
 */
const BASE_RATE = 2;
const RATE_MAX = 4;
const HOLD_AFTER = 1400;
/** nothing has played by now (autoplay refused and no touch, or no file plays): release the page */
const WATCHDOG = 12000;
/** a film that stalls part-way never keeps the page locked longer than this */
const CEILING = 25000;
const FADE = 700;

type Phase = "intro" | "settled";

/** A link, a control, or the header: activity there is the visitor using the page, not asking the film to move on. */
function interactive(t: EventTarget | null) {
  for (let n = t instanceof Element ? t : null; n && n !== document.body; n = n.parentElement) {
    if (n.matches("a, button, input, select, textarea, summary, label, header, nav, [role=dialog]")) return true;
  }
  return false;
}

/**
 * The home page's opening, with ameen-ae.com's mechanics: on arrival the film fills the screen and the page holds still
 * while it plays; activity speeds it up; when it ends (or on Skip film, or Escape) it settles into the hero as its last
 * frame, the hero's words and shading fade in, and the page scrolls. With reduced motion or data saver the hero opens
 * settled, on the still.
 */
export function FilmHero({ reel = SEA_REEL, focus, veil, shade, children, className }: {
  reel?: Reel;
  focus: Record<Shape, string>;
  /** always over the film (keeps the header legible) */
  veil?: React.ReactNode;
  /** over the film once it has settled, behind the hero's words */
  shade?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const { lang } = useT();
  const [phase, setPhase] = useState<Phase>("intro");
  const [shape, setShape] = useState<Shape | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const done = useRef(false);
  const ended = useRef(false);
  const blocked = useRef(false);
  const rate = useRef(BASE_RATE);
  const tried = useRef(new Set<string>());
  const hold = useRef(0);

  const settle = useCallback(() => {
    if (done.current) return;
    done.current = true;
    clearTimeout(hold.current);
    vid.current?.pause();
    setPhase("settled");
  }, []);

  // the cut follows the screen's shape; reduced motion and data saver open on the still
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
      || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const s: Shape = matchMedia(PORTRAIT).matches ? "phone" : "desk";
    const start = () => {
      setShape(s);
      if (still) { settle(); return; }
      pick(reel[s]).then((u) => { if (!done.current) setSrc(u); });
    };
    start();
  }, [reel, settle]);

  // while the film plays the page holds still, and activity moves the film on
  useEffect(() => {
    if (phase !== "intro") return;
    // the film opens the page from the top, as on a first visit
    const y = 0;
    window.scrollTo(0, 0);
    const b = document.body.style;
    const prev = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width, overflow: b.overflow };
    Object.assign(b, { position: "fixed", top: `-${y}px`, left: "0", right: "0", width: "100%", overflow: "hidden" });

    const start = () => {
      const v = vid.current;
      if (!v) return;
      v.playbackRate = rate.current;
      v.play().then(() => { blocked.current = false; }, (e: DOMException) => { if (e?.name === "NotAllowedError") blocked.current = true; });
    };
    const gesture = (e?: Event) => {
      if (done.current) return;
      if (e && interactive(e.target)) return;
      if (e?.cancelable) e.preventDefault();
      if (blocked.current) { start(); return; }
      if (ended.current) { settle(); return; }
      rate.current = RATE_MAX;
      if (vid.current) vid.current.playbackRate = RATE_MAX;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { settle(); return; }
      if (interactive(e.target)) return;
      if ([" ", "PageDown", "ArrowDown", "Enter"].includes(e.key)) gesture(e);
    };
    const click = (e: MouseEvent) => gesture(e);
    const opts = { passive: false } as const;
    addEventListener("wheel", gesture, opts);
    addEventListener("touchmove", gesture, opts);
    addEventListener("touchend", gesture, opts);
    addEventListener("keydown", key);
    addEventListener("click", click);
    const watchdog = setTimeout(() => { const v = vid.current; if (!v || v.currentTime < 0.05) settle(); }, WATCHDOG);
    const ceiling = setTimeout(settle, CEILING);
    return () => {
      removeEventListener("wheel", gesture);
      removeEventListener("touchmove", gesture);
      removeEventListener("touchend", gesture);
      removeEventListener("keydown", key);
      removeEventListener("click", click);
      clearTimeout(watchdog);
      clearTimeout(ceiling);
      Object.assign(b, prev);
      window.scrollTo(0, y);
    };
  }, [phase, settle]);

  // play the chosen file once it is set
  useEffect(() => {
    const v = vid.current;
    if (!v || !src || done.current) return;
    // Safari plays muted video without a tap only when it is muted and on screen: never hide it while it starts
    v.muted = true;
    v.setAttribute("muted", "");
    v.defaultPlaybackRate = BASE_RATE;
    v.playbackRate = rate.current;
    v.play().catch((e: DOMException) => { if (e?.name === "NotAllowedError") blocked.current = true; });
  }, [src]);

  const c = shape ? reel[shape] : reel.desk;
  const pos = shape ? focus[shape] : undefined;
  const intro = phase === "intro";
  return (
    <section className={cx("relative isolate overflow-hidden", className)}>
      <div aria-hidden className={cx("overflow-hidden", intro ? "fixed inset-0 z-0" : "absolute inset-0 -z-10")}>
        <picture>
          <source media={PORTRAIT} srcSet={reel.phone.poster} />
          <img src={reel.desk.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        </picture>
        {src && (
          <video ref={vid} key={src} src={src} poster={c.poster} muted autoPlay playsInline preload="auto"
            onPlay={(e) => { e.currentTarget.playbackRate = rate.current; }}
            onCanPlay={(e) => { const v = e.currentTarget; if (v.paused && !done.current && !ended.current && !blocked.current) v.play().catch(() => {}); }}
            onEnded={() => { ended.current = true; hold.current = window.setTimeout(settle, HOLD_AFTER / (rate.current / BASE_RATE)); }}
            onError={() => {
              const other = src === c.h264 ? c.av1 : c.h264;
              tried.current.add(src);
              if (!tried.current.has(other) && !done.current) setSrc(other); else settle();
            }}
            className={cx("absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out", intro ? "opacity-100" : "opacity-0")}
            style={{ objectPosition: pos }} />
        )}
        {veil}
      </div>

      <div aria-hidden className={cx("absolute inset-0 -z-10 transition-opacity ease-out", intro ? "opacity-0" : "opacity-100")} style={{ transitionDuration: `${FADE}ms` }}>{shade}</div>
      <div className={cx("film-words relative flex flex-1 flex-col transition-[opacity,transform] ease-out", intro ? "pointer-events-none translate-y-3 opacity-0" : "translate-y-0 opacity-100")}
        style={{ transitionDuration: `${FADE}ms` }}>
        {children}
      </div>

      {intro && (
        <button type="button" onClick={settle}
          className="fixed bottom-5 end-5 z-[60] rounded-lg border border-white/40 bg-[rgb(8_28_56/0.35)] px-3.5 py-2 text-small font-medium text-white backdrop-blur-sm transition hover:bg-[rgb(8_28_56/0.5)]">
          {lang === "ar" ? "تخطّي الفيلم" : "Skip film"}
        </button>
      )}
      <noscript><style>{".film-words{opacity:1!important;transform:none!important;pointer-events:auto!important}"}</style></noscript>
    </section>
  );
}
