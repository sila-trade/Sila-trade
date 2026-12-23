"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { cx, onePress } from "../ui";

/**
 * A file's goods as a heading or a card names them: whole in the page, shown on two lines, the rest a tap away. The
 * Arabic is the government's own tariff words, never cut or reworded (tariff.ts officialAr; the owner, 10 November), and a
 * heading's whole text ran to eleven lines at the top of every Arabic screen on a phone (run C1, N20): the words stay
 * whole, only how many lines show at first is set.
 */
export function GoodsName({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false), [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !open) setLong(el.scrollHeight > el.clientHeight + 1);
  }, [text, open]);
  // (line-clamp sets its own display: never "block" beside it, which undoes the clamp)
  const words = <span ref={ref} className={open ? "block" : "line-clamp-2"}>{text}</span>;
  // (a tap unfolds it, and folds it again; the whole name is its accessible name either way)
  return long || open
    ? <button type="button" aria-expanded={open} onClick={onePress(() => setOpen(!open))} className={cx("block w-full cursor-pointer text-start", className)}>{words}</button>
    : <span className={cx("block", className)}>{words}</span>;
}
