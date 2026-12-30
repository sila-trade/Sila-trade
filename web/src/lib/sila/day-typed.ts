import { HOME } from "./home";
import { ENTERED_LIMITS } from "./types";
import { latinDigits } from "./paper-number";

// A day as people type it in a date field (OD-66: date fields write the day as Sila does): "4 Dec 2026", "4 December
// 2026", "٤ ديسمبر ٢٠٢٦", day first with slashes, dots or dashes ("4/12/2026", Kuwait's order), or the ISO form. Read
// into the ISO day the rest of Sila keeps ("2026-12-04"), or null when it isn't a day.

type Lang = "en" | "ar";
let MONTHS: Map<string, number> | null = null;
/** Each month's names, long and short, in both languages, as Sila writes them (format.ts fmtDate), with "Sept" and
 * "Sep" both, and without the full stop some short forms carry. */
function months() {
  if (MONTHS) return MONTHS;
  const m = new Map<string, number>();
  for (const lang of ["en", "ar"] as Lang[]) for (const style of ["long", "short"] as const) {
    const f = new Intl.DateTimeFormat(HOME.locale[lang], { month: style, timeZone: "UTC" });
    for (let i = 0; i < 12; i++) m.set(f.format(new Date(Date.UTC(2026, i, 15))).toLowerCase().replace(/\.$/, ""), i + 1);
  }
  for (const [k, i] of [["sep", 9], ["sept", 9], ["june", 6], ["july", 7]] as const) m.set(k, i);
  MONTHS = m;
  return m;
}

const iso = (y: number, mo: number, d: number) => {
  if (y < ENTERED_LIMITS.dayYearMin || y > ENTERED_LIMITS.dayYearMax || mo < 1 || mo > 12 || d < 1) return null;
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};
const year = (y: string) => (y.length === 2 ? 2000 + Number(y) : Number(y));

/**
 * A day in the Hijri calendar as Saudi Arabia and the Gulf date their papers (Umm al-Qura), as the Gregorian day it is:
 * 15/06/1448 is 25 Nov 2026 (audit 228 KDR-09). Found by the calendar's own reckoning (Intl, islamic-umalqura) around
 * the mean length of its year; null for no such day.
 */
export function fromHijri(y: number, mo: number, d: number): string | null {
  if (y < ENTERED_LIMITS.hijriYearMin || y > ENTERED_LIMITS.hijriYearMax || mo < 1 || mo > 12 || d < 1 || d > 30) return null;
  const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
  const of = (t: number) => Object.fromEntries(f.formatToParts(new Date(t)).filter((p) => p.type !== "literal").map((p) => [p.type, Number.parseInt(p.value, 10)]));
  // (1 Muharram 1 AH is 19 July 622 in the Gregorian calendar; a Hijri year is 354.367 days on average, a month 29.531)
  const guess = Date.UTC(622, 6, 19) + Math.round((y - 1) * 354.36667 + (mo - 1) * 29.53059 + (d - 1)) * 86_400_000;
  for (let k = 0; k <= 6; k++) for (const t of k ? [guess + k * 86_400_000, guess - k * 86_400_000] : [guess]) {
    const p = of(t);
    // (a day before the years Sila takes, 1990, is none here either)
    if (p.year === y && p.month === mo && p.day === d) return new Date(t).getUTCFullYear() >= ENTERED_LIMITS.dayYearMin ? new Date(t).toISOString().slice(0, 10) : null;
  }
  return null;
}
/** A typed day whose year is a Hijri one (day, month, year in figures): read as Hijri, its Gregorian day kept. */
const numeric = (y: number, mo: number, d: number) => (y >= ENTERED_LIMITS.hijriYearMin && y <= ENTERED_LIMITS.hijriYearMax ? fromHijri(y, mo, d) : iso(y, mo, d));
/** Whether a typed day is a Hijri one, read as its Gregorian day: the field says so beside it. */
export function typedHijri(typed: string): boolean {
  const x = latinDigits(typed.normalize("NFKC")).trim();
  const m = /^(\d{4})-\d{1,2}-\d{1,2}$/.exec(x) ?? /^\d{1,2}\s*[/.\-]\s*\d{1,2}\s*[/.\-]\s*(\d{4})$/.exec(x);
  return !!m && Number(m[1]) >= ENTERED_LIMITS.hijriYearMin && Number(m[1]) <= ENTERED_LIMITS.hijriYearMax && !!dayFromTyped(typed);
}

/** A typed day with its whole year (four digits): what a field takes while it is typed; "4/12/20" on the way to
 * "4/12/2026" is no day yet (audit UI-02). */
export const wholeYear = (typed: string) => /(^|\D)\d{4}(\D|$)/.test(latinDigits(typed.normalize("NFKC")));
/** The ISO day a typed day stands for, or null. */
export function dayFromTyped(typed: string): string | null {
  const x = latinDigits(typed.normalize("NFKC")).trim().toLowerCase().replace(/[،,]/g, " ").replace(/\s+/g, " ");
  if (!x) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(x);
  if (m) return numeric(Number(m[1]), Number(m[2]), Number(m[3]));
  // day first, as Kuwait writes it (a Hijri year, as a Saudi paper dates it, read as its Gregorian day)
  m = /^(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{4}|\d{2})$/.exec(x);
  if (m) return numeric(year(m[3]), Number(m[2]), Number(m[1]));
  // the month by name: "4 Dec 2026", or "Dec 4 2026"
  m = /^(\d{1,2}) ([^\d\s]+?)\.? (\d{4})$/.exec(x);
  if (m) { const mo = months().get(m[2]); return mo ? iso(Number(m[3]), mo, Number(m[1])) : null; }
  m = /^([^\d\s]+?)\.? (\d{1,2}) (\d{4})$/.exec(x);
  if (m) { const mo = months().get(m[1]); return mo ? iso(Number(m[3]), mo, Number(m[2])) : null; }
  return null;
}

/** An ISO day as Sila writes it, in the reader's language ("4 Dec 2026"); "" for none. */
export function dayWritten(day: string, lang: Lang): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return "";
  return new Intl.DateTimeFormat(HOME.locale[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
}

/**
 * The day a date field holds for what is typed in it: the day, where the text reads as one within the dates allowed;
 * else none (""). Never the day it held before: a day the field refuses (not a day, before `min`, after `max`) left the
 * old value standing, and a form saved it unseen (the release marked on today for "25 Dec 2026" typed in the future:
 * readiness audit ws5-01, ws4-13, 21 December). `whole`: only a day typed with its whole year (while typing; on leaving
 * the field a two-digit year is read too).
 */
export function dayHeld(typed: string, o: { min?: string; max?: string; whole?: boolean } = {}): string {
  if (!typed.trim() || (o.whole && !wholeYear(typed))) return "";
  return dayProblem(typed, o) ? "" : dayFromTyped(typed)!;
}

/** What is wrong with a typed day, the one answer a field and its form read (audit FC-108): not a day, a day before
 * `min`, a day after `max`, or nothing (none typed, or a day within them). A form says the problem the field has, never
 * "write the day as" for a day written so but out of range. */
export type DayProblem = "day" | "before" | "after";
export function dayProblem(typed: string, o: { min?: string; max?: string } = {}): DayProblem | null {
  if (!typed.trim()) return null;
  const d = dayFromTyped(typed);
  if (!d) return "day";
  if (o.min && d < o.min.slice(0, 10)) return "before";
  if (o.max && d > o.max.slice(0, 10)) return "after";
  return null;
}
