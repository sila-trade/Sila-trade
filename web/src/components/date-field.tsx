"use client";
import { clock } from "@/lib/sila/env";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { cx, field as fieldClass, iconTap, onePress } from "@/components/ui";
import { dayFromTyped, dayHeld, dayProblem, dayWritten, typedHijri, type DayProblem } from "@/lib/sila/day-typed";
import { HOME } from "@/lib/sila/home";
import { UI } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

// A date field that writes the day as Sila does, "4 Dec 2026" in either language, instead of the browser's own (which
// showed 12/04/2026 on a US-English browser: OD-66). The day is typed (any of the forms day-typed.ts reads, Kuwait's
// day-first order among them) or picked from the month; the value in and out is the ISO day, "2026-12-04", or "".

type Props = {
  id?: string; value: string; onChange: (day: string) => void; min?: string; max?: string;
  /** told what is wrong while the field holds text that isn't the day it keeps (day-typed.ts dayProblem), or null: the
   * form's save waits while it does, and says that problem */
  onProblem?: (problem: DayProblem | null) => void;
  className?: string; disabled?: boolean; required?: boolean; "aria-label"?: string;
};

// (Sila's day, never the device's: a sandbox's clock moved on for a run shows its own today; run C19b, "Not after 16 Dec
// 2026" on a file whose clock was in 2028)
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: HOME.timeZone }).format(new Date(clock()));
const addMonths = (ym: string, n: number) => { const [y, m] = ym.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 7); };
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function DateField({ id, value, onChange, min, max, className, disabled, required, onProblem, "aria-label": aria }: Props) {
  const { lang } = useT();
  const L = lang === "ar" ? "ar" : "en";
  const day = /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "";
  const [text, setText] = useState(() => dayWritten(day, L));
  const [problem, setProblem] = useState<string | null>(null);
  // (a day typed with a Hijri year, as typed: said beside the Gregorian day the field writes for it)
  const [hijri, setHijri] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => (day || min || today()).slice(0, 7));
  const [focus, setFocus] = useState("");
  const wrap = useRef<HTMLDivElement>(null), toggle = useRef<HTMLButtonElement>(null), grid = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<React.CSSProperties>({});
  const uid = useId(), errId = `${uid}-err`;
  // the value or the language changed from outside: written again (adjusted while rendering, as React advises)
  const [seen, setSeen] = useState(`${day}|${L}`);
  if (seen !== `${day}|${L}`) { setSeen(`${day}|${L}`); setText(dayWritten(day, L)); setProblem(null); setHijri(null); }
  const said = (p: DayProblem) => (p === "before" ? `${UI.notBefore[L]} ${dayWritten(min!.slice(0, 10), L)}` : p === "after" ? `${UI.notAfter[L]} ${dayWritten(max!.slice(0, 10), L)}` : UI.notADay[L]);
  // (a day of the month outside `min` and `max`, by the same rule)
  const outside = (d: string) => dayProblem(d, { min, max }) !== null;
  // (a day it refuses leaves it holding none, never the day it held: the form's own check then holds its button, dayHeld)
  const drop = () => { if (day) { setSeen(`|${L}`); onChange(""); } };
  const commit = () => {
    if (!text.trim()) { setProblem(null); if (day) onChange(""); return; }
    const d = dayFromTyped(text), p = dayProblem(text, { min, max });
    if (p) { setProblem(said(p)); drop(); return; }
    setProblem(null); setHijri(typedHijri(text) ? text.trim() : null); setText(dayWritten(d!, L));
    if (d !== day) { setSeen(`${d}|${L}`); onChange(d!); }
  };
  // a day the text already reads as, within the dates allowed, is the value at once: a form saved straight after typing
  // has it, and the text is written Sila's way on leaving the field
  // (only with its whole year: a two-digit year is taken on leaving the field, never on the way to four; audit UI-02)
  const typed = (t: string) => {
    setText(t); setHijri(typedHijri(t) ? t.trim() : null);
    const d = dayHeld(t, { min, max, whole: true });
    if (d) { setProblem(null); if (d !== day) { setSeen(`${d}|${L}`); onChange(d); } }
    else drop();
  };
  // the form hears what is wrong while the text isn't a day it may save (none typed, or the day it holds): the field's
  // own problem, or "not a day" for text on its way to one (`onProblem`)
  const wrong: DayProblem | null = !text.trim() || (!problem && dayFromTyped(text) === day) ? null : dayProblem(text, { min, max }) ?? "day";
  useEffect(() => { onProblem?.(wrong); }, [wrong, onProblem]);
  const pick = (d: string) => { setProblem(null); setText(dayWritten(d, L)); if (d !== day) onChange(d); setOpen(false); toggle.current?.focus(); };
  // closed on a click outside it
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node) && !pop.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);
  // the month over the page, beside the field (a dialog's body would cut it off): below it, or above where there is no
  // room, its edge on the field's start; placed again as the page scrolls or resizes
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const W = 280, rtl = getComputedStyle(wrap.current!).direction === "rtl";
      const left = Math.max(8, Math.min(window.innerWidth - W - 8, rtl ? r.right - W : r.left));
      const room = window.innerHeight - r.bottom;
      setAt(room >= 340 || room >= r.top ? { left, top: r.bottom + 4 } : { left, bottom: window.innerHeight - r.top + 4 });
    };
    place();
    window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open]);
  // opened: on the chosen day, today, or the first day allowed; the focus moves into the month
  const openIt = () => { const at = day || (min && today() < min.slice(0, 10) ? min.slice(0, 10) : today()); setMonth(at.slice(0, 7)); setFocus(at); setOpen(true); };
  useEffect(() => { if (open && focus) grid.current?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`)?.focus(); }, [open, focus, month]);
  // the month's weeks, Sunday first as Kuwait's week runs
  const weeks = useMemo(() => {
    const first = new Date(`${month}-01T12:00:00Z`), lead = first.getUTCDay();
    const start = addDays(`${month}-01`, -lead);
    return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i))).filter((wk) => wk.some((d) => d.startsWith(month)));
  }, [month]);
  const title = new Intl.DateTimeFormat(HOME.locale[L], { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-15T12:00:00Z`));
  const weekday = (d: string) => new Intl.DateTimeFormat(HOME.locale[L], { weekday: L === "ar" ? "narrow" : "short", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
  const full = (d: string) => new Intl.DateTimeFormat(HOME.locale[L], { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: L === "ar" ? 1 : -1, ArrowRight: L === "ar" ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[e.key as "ArrowLeft"];
    // (Escape closes the month, not the dialog it may be in)
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); toggle.current?.focus(); return; }
    if (!step || !focus) return;
    e.preventDefault();
    const next = addDays(focus, step);
    setFocus(next); if (!next.startsWith(month)) setMonth(next.slice(0, 7));
  };
  return (
    <div ref={wrap} className="relative">
      <div className="relative">
        <input maxLength={TEXT_MAX.day} id={id} type="text" data-date-field="" inputMode="text" autoComplete="off" value={text} disabled={disabled} required={required} aria-label={aria}
          placeholder={UI.dayExample[L]} aria-invalid={problem ? true : undefined} aria-describedby={problem ? errId : undefined}
          onChange={(e) => typed(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
          className={cx(className ?? fieldClass, "pe-10", problem && "border-bad")} />
        <button ref={toggle} type="button" disabled={disabled} onClick={onePress(() => (open ? setOpen(false) : openIt()))} aria-label={UI.pickADay[L]} aria-expanded={open}
          className="absolute inset-y-0 end-0 grid w-9 place-items-center text-muted hover:text-fg disabled:opacity-50"><CalendarDays className="size-4" /></button>
      </div>
      {problem && <p id={errId} className="mt-1 text-[12px] text-bad">{problem}</p>}
      {!problem && day && hijri && <p className="mt-1 text-[12px] text-muted"><bdi>{hijri}</bdi>: {UI.readAsHijri[L]} {dayWritten(day, L)}</p>}
      {open && createPortal(
        <div ref={pop} role="dialog" aria-label={UI.pickADay[L]} dir={L === "ar" ? "rtl" : "ltr"} onKeyDown={keys} style={{ position: "fixed", ...at }} className="z-[60] w-[17.5rem] rounded-xl border border-line bg-surface-solid p-3 text-fg shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => setMonth(addMonths(month, -1))} aria-label={UI.previousMonth[L]} className={cx(iconTap, "grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2")}><ChevronLeft className="size-4 rtl:rotate-180" /></button>
            <div className="text-[13px] font-semibold" aria-live="polite">{title}</div>
            <button type="button" onClick={() => setMonth(addMonths(month, 1))} aria-label={UI.nextMonth[L]} className={cx(iconTap, "grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2")}><ChevronRight className="size-4 rtl:rotate-180" /></button>
          </div>
          <div ref={grid} role="grid" aria-label={title}>
            <div role="row" className="grid grid-cols-7 text-center text-[11px] text-faint">{weeks[0].map((d) => <div role="columnheader" key={d} className="py-1">{weekday(d)}</div>)}</div>
            {weeks.map((wk) => (
              <div role="row" key={wk[0]} className="grid grid-cols-7">
                {wk.map((d) => {
                  const here = d.startsWith(month), off = !!outside(d), chosen = d === day, now = d === today();
                  return (
                    <div role="gridcell" key={d} aria-selected={chosen || undefined}>
                      <button type="button" data-day={d} tabIndex={d === focus ? 0 : -1} disabled={off} onClick={() => pick(d)} onFocus={() => setFocus(d)} aria-label={full(d)}
                        className={cx("grid h-8 w-full place-items-center rounded-lg text-[12.5px] tabular-nums", !here && "text-faint", chosen ? "bg-accent text-white" : "hover:bg-surface-2", now && !chosen && "font-semibold text-accent-text", off && "cursor-not-allowed opacity-35 hover:bg-transparent")}>
                        {Number(d.slice(8))}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>, document.body)}
    </div>
  );
}
