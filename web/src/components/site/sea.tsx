"use client";
import { HeroVideo, SEA_REEL } from "../hero-video";
import { cx } from "../ui";

/** The band's film: the laptop cut on every screen, so the crop keeps to the sky and water above the film's lettering. */
const BAND_REEL = { desk: SEA_REEL.desk, phone: SEA_REEL.desk };

/**
 * Sea horizon (the owner, 21 December): the sea as one light, rounded band set 12px in from the page, a veil over its
 * text side. On the home page the film plays in it; elsewhere it is the film's still. What the band holds is its
 * children; the header lies over its top.
 */
export function SeaBand({ film = false, className, children }: { film?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <section className={cx("sea-band", className)}>
      {film
        ? <HeroVideo reel={BAND_REEL} className="sea-film" focus={{ desk: "37% 0%", phone: "58% 0%" }} />
        // the film's still, covering the band whatever its height, cropped as the film is
        : (
          <div aria-hidden className="sea-film">
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the still is served as it is */}
            <img src={SEA_REEL.desk.poster} alt="" className="h-full w-full object-cover object-[37%_0%] max-md:object-[58%_0%]" />
          </div>
        )}
      <div aria-hidden className="sea-veil" />
      {children}
    </section>
  );
}

/**
 * A window on the sea: a panel of the sea still, reaching the page's edge on the far side, with the window (a product
 * screen or an example) standing on it and hanging off its near side, the way the Sea horizon direction shows the
 * product. `side` is where the stage sits in its row: "end" (the window on the right of a left-to-right page) or
 * "start".
 */
export function SeaStage({ side = "end", children, className }: { side?: "start" | "end"; children: React.ReactNode; className?: string }) {
  const end = side === "end";
  return (
    <div className={cx("sea-stage relative pb-10 pt-10 md:pb-16 md:pt-[52px]", className)}>
      <div aria-hidden className={cx("sea-panel top-0 bottom-16 md:bottom-24",
        end ? "start-10 end-[calc(-1*var(--bleed))] md:start-[120px]" : "end-10 start-[calc(-1*var(--bleed))] md:end-[120px] [transform:scaleX(-1)]")} />
      <div className={cx("relative", end ? "me-6 md:me-0" : "ms-6 md:ms-0 md:me-9")}>{children}</div>
    </div>
  );
}
