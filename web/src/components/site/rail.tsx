"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "../ui";

/** Statements on a thin rail, read top to bottom; a statement's dot fills once it has been read into view. `after` sets a view beneath one. */
export function Rail({ items }: { items: { title: React.ReactNode; body: React.ReactNode; after?: React.ReactNode }[] }) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setSeen((n) => Math.max(n, Number((e.target as HTMLElement).dataset.i) + 1));
    }, { rootMargin: "0px 0px -35% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="relative ps-8 sm:ps-16">
      <span aria-hidden className="absolute bottom-6 start-[5px] top-3 w-px bg-[rgb(6_18_42/0.14)] sm:start-[21px]" />
      {items.map((it, i) => (
        <div key={i}>
          {i > 0 && <div aria-hidden className="rule-fade my-14 max-w-[44rem] sm:my-20" />}
          <article ref={(el) => { refs.current[i] = el; }} data-i={i} className="reveal relative max-w-[44rem]">
            <span aria-hidden className={cx("absolute -start-8 top-[0.55em] size-[11px] rounded-full border transition-colors duration-500 sm:-start-[49px]",
              i < seen ? "border-sea-600 bg-sea-600" : "border-[rgb(6_18_42/0.25)] bg-[#f7f9fc]")} />
            <h2 className="story-h text-fg">{it.title}</h2>
            <p className="story-p mt-5 text-fg/75">{it.body}</p>
          </article>
          {it.after && <div className="reveal mt-10 max-w-[46rem]">{it.after}</div>}
        </div>
      ))}
      <div className="h-16 sm:h-24" />
    </div>
  );
}
