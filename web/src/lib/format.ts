import type { Lang } from "./i18n";

// Arabic UI with Western digits, as is common in Kuwaiti business software.
const loc = (lang: Lang) => (lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB");

export function fmtDate(iso: string, lang: Lang, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  return new Intl.DateTimeFormat(loc(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuwait" } : {}),
  }).format(d);
}

export function fmtNum(n: number, lang: Lang) {
  return new Intl.NumberFormat(loc(lang)).format(n);
}

export function fmtKwd(n: number, lang: Lang) {
  return new Intl.NumberFormat(loc(lang), { style: "currency", currency: "KWD", maximumFractionDigits: 0 }).format(n);
}

export function short(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}
