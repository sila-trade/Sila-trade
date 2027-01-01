import type { Lang } from "./i18n";
import { HOME, calendarDays } from "./sila/home";
import { latinDigits } from "./sila/paper-number";
import { MESSAGES, type MsgId } from "./sila/msg-catalogue";
import { formatMessage } from "./sila/msg-format";

/** A date word from the catalogue (straight through the formatter: msg.ts reads this file, so it can't be used here). */
const said = (id: MsgId, lang: Lang, n?: number) => formatMessage(MESSAGES[id][lang], lang, n === undefined ? {} : { n }, false);

// Arabic UI with Western digits, as is common in Kuwaiti business software.
const loc = (lang: Lang) => (HOME.locale[lang as "en" | "ar"]);

/**
 * Intl's formatters, each made once for its locale and options and kept. A formatter holds ICU memory outside the JS
 * heap, which the garbage collector doesn't weigh: made afresh on every call (kwDay runs in every rule on dates), they
 * grew a busy process by gigabytes before it collected them, and making one costs fifty times what using it does.
 */
const formatters = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions = {}): Intl.DateTimeFormat {
  const key = `date ${locale} ${JSON.stringify(options)}`;
  let f = formatters.get(key) as Intl.DateTimeFormat | undefined;
  if (!f) formatters.set(key, (f = new Intl.DateTimeFormat(locale, options)));
  return f;
}
export function numberFormat(locale: string, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = `number ${locale} ${JSON.stringify(options)}`;
  let f = formatters.get(key) as Intl.NumberFormat | undefined;
  if (!f) formatters.set(key, (f = new Intl.NumberFormat(locale, options)));
  return f;
}

/**
 * The time zone the viewer reads clock times in (the owner, 3 November): its browser's, or the one it chose in its
 * account; Kuwait's where none is set (the server: e-mails and PDFs, which carry dates, not clock times). Dates stay
 * Kuwait's days wherever the viewer is: deadlines are counted in them (banking days, customs), so a day stored as the
 * start of Kuwait's day (`kwStart`) stays that day.
 */
let viewZone: string | null = null;
const knownZone = (z: string) => { try { dateFormat("en-US", { timeZone: z }); return true; } catch { return false; } };
export function setViewZone(z?: string | null) { viewZone = z && knownZone(z) ? z : null; }
/** A document printed or saved as PDF carries Kuwait's clock, as the server's PDFs do, wherever it was saved (O9; audit
 * CR3-013): set while the print pages are on screen. */
let printing = false;
export function printInHomeZone(on: boolean) { printing = on; }
export const viewTimeZone = () => (printing ? HOME.timeZone : viewZone ?? HOME.timeZone);
/** The viewer's zone named where it isn't Kuwait's: in English its city ("New York"), as the zone's name gives it; in
 * Arabic as the browser names it ("توقيت نيويورك", or "توقيت الخليج" where its short name is Latin). */
export function zoneName(lang: Lang = "en", z = viewTimeZone()) {
  if (z === HOME.timeZone) return "";
  if (lang !== "ar") return (z.split("/").pop() ?? z).replace(/_/g, " ");
  const part = (o: Intl.DateTimeFormatOptions["timeZoneName"]) => dateFormat("ar", { timeZone: z, timeZoneName: o }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value ?? "";
  const short = part("shortGeneric");
  return /[\u0600-\u06FF]/.test(short) ? short : part("longGeneric") || z;
}
const named = (x: string, lang: Lang) => { const n = zoneName(lang); return n ? `${x} (${n})` : x; };

/**
 * A time a formatter can read; undefined where there is none, or what it is given is no time (a form's field emptied
 * while what it shows is drawn: `${on}T12:00:00Z` with `on` "" brought the importer's page down on "Invalid time
 * value", audit FC-116). Every formatter of a time below says that as not known, never throws.
 */
const timeOf = (iso: string | number | undefined) => {
  if (iso === undefined || iso === "") return undefined;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

/** A date as people read it; a date not known yet (a shipment's, before it is booked) says so. With its time, the time
 * (and the day it falls on) is the viewer's, its zone named where it isn't Kuwait's. */
export function fmtDate(iso: string | undefined, lang: Lang, withTime = false) {
  const d = timeOf(iso);
  if (!d) return said("date.notKnown", lang);
  const out = dateFormat(loc(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: withTime ? viewTimeZone() : HOME.timeZone,
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
  return withTime ? named(out, lang) : out;
}

/** A message's time, as short as it can be: "07:00" today, "30 Sept, 11:23" this year, the full date before that (the
 * viewer's clock and days). */
export function fmtWhen(iso: string, lang: Lang, now = Date.now(), withTime = true) {
  const z = viewTimeZone();
  const day = (t: number | string) => dateFormat("en-CA", { timeZone: z }).format(new Date(t));
  const d = timeOf(iso);
  if (!d) return said("date.notKnown", lang);
  const time = dateFormat(loc(lang), { hour: "2-digit", minute: "2-digit", timeZone: z }).format(d);
  if (day(iso) === day(now)) return time;
  const sameYear = day(iso).slice(0, 4) === day(now).slice(0, 4);
  const date = dateFormat(loc(lang), { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }), timeZone: z }).format(d);
  return withTime ? `${date}, ${time}` : date;
}

/** The time of day on the viewer's clock, "07:00", its zone named where it isn't Kuwait's. */
export function fmtTime(iso: string, lang: Lang) {
  const d = timeOf(iso);
  if (!d) return said("date.notKnown", lang);
  return named(dateFormat(loc(lang), { hour: "2-digit", minute: "2-digit", timeZone: viewTimeZone() }).format(d), lang);
}

// (each instant's offset worked out once: Intl's formatToParts is slow, and a desk's view asks it for the same days
// again and again, audit SC-03)
const offsets = new Map<string, string>();
/** The home time zone's offset from UTC at a moment, as an ISO offset ("+03:00"), from HOME.timeZone. */
export function homeOffset(t: string | number = Date.now()) {
  const k = `${HOME.timeZone}\u0000${typeof t}\u0000${t}`, hit = offsets.get(k);
  if (hit !== undefined) return hit;
  const v = offsetAt(t);
  if (offsets.size >= 5000) offsets.clear();
  offsets.set(k, v);
  return v;
}
function offsetAt(t: string | number) {
  const zone = dateFormat("en-US", { timeZone: HOME.timeZone, timeZoneName: "longOffset" }).formatToParts(new Date(t)).find((p) => p.type === "timeZoneName")?.value ?? "";
  const m = zone.match(/GMT([+-]\d{2}):?(\d{2})?/);
  return m ? `${m[1]}:${m[2] ?? "00"}` : "Z";
}
/** A home day (YYYY-MM-DD) at a home time of day ("09:00"), as an ISO time. */
export const homeAt = (day: string, time = "00:00") => new Date(`${day}T${time}:00${homeOffset(`${day}T12:00:00Z`)}`).toISOString();
/** The home clock at a moment: its hour (0-23) and minute. */
export function homeClock(t: string | number = Date.now()) {
  const parts = dateFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: HOME.timeZone }).formatToParts(new Date(t));
  return { hour: Number(parts.find((p) => p.type === "hour")?.value ?? 0), minute: Number(parts.find((p) => p.type === "minute")?.value ?? 0) };
}
/** The moment a home day starts, as an ISO time (the day of `t`). */
export const dayStart = (t: string | number) => homeAt(kwDay(t));

/** The calendar day in Kuwait, "2026-10-01", for grouping by day. */
const days = new Map<string, string>();
export const kwDay = (t: string | number) => {
  // (each moment's day worked out once: every rule on dates asks, for every file at every step)
  const k = `${HOME.timeZone}\u0000${typeof t}\u0000${t}`;
  let d = days.get(k);
  if (d === undefined) { if (days.size >= 20000) days.clear(); d = dateFormat("en-CA", { timeZone: HOME.timeZone }).format(new Date(t)); days.set(k, d); }
  return d;
};
/** Whole Kuwait days from `from` to `to`: 0 on the same day whatever the hours, 1 the day after. Dates on Sila are
 * Kuwait's days, so every rule on dates (due, overdue, valid on arrival, shipped by, expired) counts with this or
 * compares `kwDay`s, never timestamps or UTC days. */
export const kwDays = (to: string | number, from: string | number) => Math.round((Date.parse(kwDay(to)) - Date.parse(kwDay(from))) / 86_400_000);
/** The Kuwait day of a date that may not be known yet: "" when it isn't (an empty date field). */
export const kwDayOf = (t?: string) => (t ? kwDay(t) : "");
/** Whether a report tested on a day is still valid on another, `years` calendar years from its test (KUCAS: "2 years
 * from testing, 3 from a CB report"), counted to the same day of the month, never as 365 days a year (audit CR6-001). */
export const validYearsFrom = (tested: string, years: number, on: string | number) => {
  const t = kwDay(tested), [y, m, d] = t.split("-").map(Number);
  // (a test on 29 February runs to 28 February in a year without one)
  const until = new Date(Date.UTC(y + years, m - 1, d)).getUTCMonth() === m - 1 ? `${y + years}-${t.slice(5)}` : `${y + years}-02-28`;
  return kwDay(on) <= until;
};
/** Whether Kuwait's banks and offices are closed on the day: the weekend, or an official holiday in Sila's calendar (home.ts calendarDays).
 * `offices`: the government's working days, without the days only the banks have announced. */
export const closedOn = (t: string | number, offices = false) => {
  const day = kwDay(t);
  return HOME.weekend.includes(new Date(`${day}T12:00:00Z`).getUTCDay()) || calendarDays().some((h) => h.day === day && !h.off && !(offices && h.banks));
};
/** A day picked in a date field (YYYY-MM-DD), as the moment it starts in Kuwait: dates on Sila are Kuwait's. */
export const kwStart = (day: string) => homeAt(day);

// a figure that can't be worked out (an amount in a currency without a rate) shows as a dash, never as NaN
export function fmtNum(n: number, lang: Lang) {
  return Number.isFinite(n) ? numberFormat(loc(lang)).format(n) : "—";
}

/** A currency's smallest unit, as decimals (ISO 4217: 2 for the dollar, 3 for the dinar, 0 for the yen); 2 for a code
 * Intl doesn't know. */
export function minorUnits(currency: string) {
  try { return numberFormat("en", { style: "currency", currency: currency.trim().toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2; } catch { return 2; }
}

/** An amount to its currency's smallest unit, half up (3 decimals for the dinar, 2 for the dollar: audit CR1-004,
 * DEF-002); read at twelve significant digits first, so 7 x 1.2345 is 8.642, not the float's 8.641. */
export function roundTo(currency: string | undefined, n: number) {
  const f = 10 ** minorUnits(currency ?? "");
  return Math.round(Number((n * f).toPrecision(12))) / f;
}

/** Half the currency's smallest unit: two amounts closer than it are the same amount once written (half a fils for the
 * dinar, half a cent for the dollar; a fixed half cent let a dinar invoice 4 fils over its credit pass, audit R3-3-006). */
export const halfUnit = (currency?: string) => 0.5 / 10 ** minorUnits(currency ?? "");

/** An amount in a currency as documents write it: whole, or with the currency's own decimals once it has a fraction
 * ("EUR 11,640", "EUR 3,166.40", never "3,166.4"; manual run 11, M145). A dinar's amount (three decimals: the fils, the
 * baisa) always to its smallest unit, whole or not: "KWD 1,250.500", "KWD 1,250.000" (audit 228 KUX-04, the dinar
 * written four ways, some to one decimal). */
export function fmtAmount(n: number, currency: string, lang: Lang) {
  if (!Number.isFinite(n)) return "—";
  const digits = minorUnits(currency);
  return numberFormat(loc(lang), Number.isInteger(n) && digits !== 3 ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** A price for one unit as documents write it: whole, or with at least the currency's decimals and as many more as the
 * price carries, to four ("USD 9.60", "USD 0.085", never "9.6"; manual run 13, M148). */
export function fmtPrice(n: number, currency: string, lang: Lang) {
  if (!Number.isFinite(n)) return "—";
  const digits = minorUnits(currency);
  return numberFormat(loc(lang), Number.isInteger(n) ? {} : { minimumFractionDigits: digits, maximumFractionDigits: Math.max(digits, 4) }).format(n);
}

/** A figure and its currency, as each language writes money: the ISO code ahead of it in English ("USD 48,600"), the
 * currency's Arabic name after it in Arabic ("48,600 دولار أمريكي", "1,250.500 د.ك"; audit ws3-07, ws2-24). The one
 * way an amount and its currency are put together. */
const withCurrency = (figure: string, code: string, lang: Lang) =>
  !code ? figure : lang === "en" ? `${code} ${figure}` : `${figure} ${formatMessage(MESSAGES["money.currency"].ar, "ar", { code }, false)}`;

/** The amount with its currency, as every screen, notice and e-mail writes money ("USD 48,600", "KWD 1,250.500";
 * "48,600 دولار أمريكي"); the figure alone where no currency is known. */
export function fmtMoney(n: number, currency: string | undefined, lang: Lang) {
  const c = (currency ?? "").trim().toUpperCase();
  return withCurrency(fmtAmount(n, c, lang), c, lang);
}

/** The home currency to its smallest unit (dinars to the fils), as agents and customs quote them: "KWD 10.000",
 * "10.000 د.ك", never Intl's "د.ك.‏" with its stop before a comma (audit ws2-24). */
export function fmtFils(n: number, lang: Lang) {
  return Number.isFinite(n) ? withCurrency(fmtFilsNum(n, lang), HOME.currency.code, lang) : "—";
}

/** The home currency, its code before the figure in English and its name after it in Arabic: to the fils
 * ("KWD 1,250.500", "1,250.500 د.ك"), or rounded where `digits` says so (customs' figures at stake, to the dinar), and
 * then marked as rounded ("≈ KWD 1,250", "≈ 1,250 د.ك"; audit 228 KUX-04). */
export function fmtHomeAt(n: number, lang: Lang, digits?: number) {
  const full = HOME.currency.decimals;
  if (!Number.isFinite(n)) return "—";
  if (digits === undefined || digits >= full) return withCurrency(fmtFilsNum(n, lang), HOME.currency.code, lang);
  const x = numberFormat(loc(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(digits === 0 ? Math.round(n) : n);
  return `≈ ${withCurrency(x, HOME.currency.code, lang)}`;
}

/** The same, where the heading already names the currency. */
export function fmtFilsNum(n: number, lang: Lang) {
  return Number.isFinite(n) ? numberFormat(loc(lang), { minimumFractionDigits: HOME.currency.decimals, maximumFractionDigits: HOME.currency.decimals }).format(n) : "—";
}

export function short(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

/** "in 3 days", "2 days ago", "today": calendar days in Kuwait, at `now` (a date due this morning is "today" all day) */
export function relDays(iso: string | undefined, lang: "en" | "ar", now: number) {
  if (!iso || !timeOf(iso)) return said("date.notKnown", lang);
  const d = kwDays(iso, now);
  return d === 0 ? said("lead.asksOf.3", lang) : d === 1 ? said("date.tomorrow", lang) : d === -1 ? said("date.yesterday", lang)
    : said(d > 0 ? "date.inDays" : "date.daysAgo", lang, Math.abs(d));
}

/** lines run on as sentences, each ended once: a line that ends a sentence of its own (a reason someone typed, "…week.")
 * takes no second stop */
export function sentences(lines: string[]): string {
  return lines.map((x) => x.trim()).filter(Boolean).map((x) => (/[.!?؟。]$/.test(x) ? x : `${x}.`)).join(" ");
}

/** An amount as typed, in Western digits with a full stop for its decimals (audit DAT-12): Arabic-Indic and Persian
 * digits read as 0-9, the Arabic decimal separator (٫) as the full stop, and thousands separators (٬, the comma, spaces)
 * dropped. "١٣٬٦٠٠٫٥٠٠" reads "13600.500". */
export const amountText = (typed: string) => latinDigits(typed.normalize("NFKC")).replace(/٫/g, ".").replace(/[٬,\s]/g, "");
/** What a number field keeps of what was typed: digits in any script, the decimal and thousands separators, spaces and
 * the minus sign. A word typed beside the figure ("80 bundles") comes off as it is typed, so the field never shows text it
 * then reads as no number at all (demo run 3: an invoice's packages read 0 and the packing list stayed asked). */
export const numberTyped = (typed: string) => typed.replace(/[^\p{Nd}.,٫٬\s-]/gu, "");
/** An amount in dinars as typed, in fils: none when it isn't a number or has more than 3 decimals, since a dinar has 1,000
 * fils; never rounded to the nearest fils (audit run 2 t2-11: "10.1234" was paid as 10.123). */
export function filsTyped(typed: string): number | undefined {
  const t = amountText(typed);
  return /^\d+(\.\d{0,3})?$|^\.\d{1,3}$/.test(t) ? Math.round(Number(t) * 1000) : undefined;
}
/** An amount as typed, as a number: none when empty or not a number. */
export function parseAmount(typed: string): number | undefined {
  const t = amountText(typed);
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : undefined;
}
