import type { Lang } from "./i18n";
import { HOME } from "./sila/home";

// Arabic UI with Western digits, as is common in Kuwaiti business software.
const loc = (lang: Lang) => (HOME.locale[lang as "en" | "ar"]);

/** A date as Kuwait has it, wherever the viewer is: a day stored as the start of Kuwait's day (`kwStart`) stays that day. */
/** A date as people read it; a date not known yet (a shipment's, before it is booked) says so. */
export function fmtDate(iso: string | undefined, lang: Lang, withTime = false) {
  if (!iso) return lang === "ar" ? "لم يُعرف بعد" : "not known yet";
  const d = new Date(iso);
  return new Intl.DateTimeFormat(loc(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: HOME.timeZone,
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
}

/** A message's time, as short as it can be: "07:00" today, "30 Sept, 11:23" this year, the full date before that. */
export function fmtWhen(iso: string, lang: Lang, now = Date.now(), withTime = true) {
  const day = (t: number | string) => new Intl.DateTimeFormat("en-CA", { timeZone: HOME.timeZone }).format(new Date(t));
  const d = new Date(iso);
  const time = new Intl.DateTimeFormat(loc(lang), { hour: "2-digit", minute: "2-digit", timeZone: HOME.timeZone }).format(d);
  if (day(iso) === day(now)) return time;
  const sameYear = day(iso).slice(0, 4) === day(now).slice(0, 4);
  const date = new Intl.DateTimeFormat(loc(lang), { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }), timeZone: HOME.timeZone }).format(d);
  return withTime ? `${date}, ${time}` : date;
}

/** The time of day in Kuwait, "07:00". */
export function fmtTime(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(loc(lang), { hour: "2-digit", minute: "2-digit", timeZone: HOME.timeZone }).format(new Date(iso));
}

/** The moment a home day starts, as an ISO time (the day of `t`). */
export function dayStart(t: string | number) {
  const zone = new Intl.DateTimeFormat("en-US", { timeZone: HOME.timeZone, timeZoneName: "longOffset" }).formatToParts(new Date(t)).find((p) => p.type === "timeZoneName")?.value ?? "";
  const m = zone.match(/GMT([+-]\d{2}):?(\d{2})?/);
  return new Date(`${kwDay(t)}T00:00:00${m ? `${m[1]}:${m[2] ?? "00"}` : "Z"}`).toISOString();
}

/** The calendar day in Kuwait, "2026-10-01", for grouping by day. */
export const kwDay = (t: string | number) => new Intl.DateTimeFormat("en-CA", { timeZone: HOME.timeZone }).format(new Date(t));
/** Whole Kuwait days from `from` to `to`: 0 on the same day whatever the hours, 1 the day after. Dates on Sila are
 * Kuwait's days, so every rule on dates (due, overdue, valid on arrival, shipped by, expired) counts with this or
 * compares `kwDay`s, never timestamps or UTC days. */
export const kwDays = (to: string | number, from: string | number) => Math.round((Date.parse(kwDay(to)) - Date.parse(kwDay(from))) / 86_400_000);
/** The Kuwait day of a date that may not be known yet: "" when it isn't (an empty date field). */
export const kwDayOf = (t?: string) => (t ? kwDay(t) : "");
/** A day picked in a date field (YYYY-MM-DD), as the moment it starts in Kuwait: dates on Sila are Kuwait's. */
export const kwStart = (day: string) => new Date(`${day}T00:00:00+03:00`).toISOString();

// a figure that can't be worked out (an amount in a currency without a rate) shows as a dash, never as NaN
export function fmtNum(n: number, lang: Lang) {
  return Number.isFinite(n) ? new Intl.NumberFormat(loc(lang)).format(n) : "—";
}

export function fmtKwd(n: number, lang: Lang) {
  return Number.isFinite(n) ? new Intl.NumberFormat(loc(lang), { style: "currency", currency: "KWD", maximumFractionDigits: 0 }).format(n) : "—";
}

/** Kuwaiti dinars to the fils, as agents and customs quote them. */
export function fmtFils(n: number, lang: Lang) {
  return Number.isFinite(n) ? new Intl.NumberFormat(loc(lang), { style: "currency", currency: "KWD", minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n) : "—";
}

/** Kuwaiti dinars to the fils, where the heading already names the currency. */
export function fmtFilsNum(n: number, lang: Lang) {
  return Number.isFinite(n) ? new Intl.NumberFormat(loc(lang), { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n) : "—";
}

export function short(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

/** "in 3 days", "2 days ago", "today": calendar days in Kuwait, at `now` (a date due this morning is "today" all day) */
export function relDays(iso: string | undefined, lang: "en" | "ar", now: number) {
  if (!iso) return lang === "ar" ? "لم يُعرف بعد" : "not known yet";
  const d = kwDays(iso, now);
  if (lang === "ar") {
    const n = Math.abs(d), unit = n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`;
    return d === 0 ? "اليوم" : d === 1 ? "غداً" : d === -1 ? "أمس" : d > 0 ? `خلال ${unit}` : `قبل ${unit}`;
  }
  return d === 0 ? "today" : d === 1 ? "tomorrow" : d === -1 ? "yesterday" : d > 0 ? `in ${d} days` : `${-d} days ago`;
}
