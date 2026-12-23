import { setViewZone } from "./format";

/**
 * The time zone this viewer reads clock times in (the owner, 3 November): the one it chose on its account page, kept in
 * this browser, else its device's. A display choice only: dates and deadlines stay Kuwait's days (format.ts).
 */
const KEY = "sila.timeZone";
export function chosenZone(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
export function deviceZone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; }
}
export function applyZone() {
  if ("window" in globalThis) setViewZone(chosenZone() || deviceZone());
}
export function chooseZone(z: string | null) {
  try { if (z) localStorage.setItem(KEY, z); else localStorage.removeItem(KEY); } catch { /* the device's zone stays */ }
  applyZone();
}
/** Every zone the browser knows, for the choice (empty where it lists none). */
export function allZones(): string[] {
  try { return (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? []; } catch { return []; }
}
/** A zone as its reader names it: the zone's own name in the reader's language (the browser's, Intl), and its city as
 * the zone's identifier gives it in English only (audit SCR-012: 891 Latin words on the Arabic account page). */
// (and where the browser has no Arabic name for a zone, its offset as Arabic writes it, "غرينتش-٠٥:٠٠", never the
// identifier's Latin city: "Eirunepe", "Godthab", "Troll" read on the Arabic account page, FC-06)
export function zoneLabel(z: string, lang: "en" | "ar"): string {
  const city = z.split("/").pop()!.replace(/_/g, " ");
  const named = (style: "longGeneric" | "longOffset") => {
    try { return new Intl.DateTimeFormat(lang, { timeZone: z, timeZoneName: style }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value; } catch { return undefined; }
  };
  const name = named("longGeneric");
  // (Arabic letters alone: a browser with a smaller zone table names a zone "توقيت Eirunepe", half Latin, FF-101)
  if (lang === "ar") return name && /[\u0600-\u06FF]/.test(name) && !/[A-Za-z]/.test(name) ? name : named("longOffset") ?? city;
  return name && name !== z ? `${city} · ${name}` : city;
}
