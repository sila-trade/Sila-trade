import { kwDay, kwDays, kwStart } from "../format";
import { clock } from "./env";
import { rowDoc } from "./rows";
import type { Shipment, State } from "./types";

// When the goods are here, and whether a file's dates run in order: one reading for every reader (the engine, the
// desks, the steps, the documents a file can take, customs' brief), never the expected date compared on the spot
// (the audit of 9 November found it compared in 13 places). Kept apart from the engine so the catalogue's own modules
// can read it too.

/** The expected arrival day has come in Kuwait (the day itself counts). */
export const arrivalCome = (eta: string | undefined, now: number | string = clock()) => !!eta && kwDay(eta) <= kwDay(now);
/** The arrival is still to come, or today: no date known counts as to come. */
export const arrivalAhead = (eta: string | undefined, now: number | string = clock()) => !eta || kwDay(eta) >= kwDay(now);
/**
 * The goods are in: their arrival day has come in Kuwait. Only while the file knows no arrival date does the delivery
 * order stand for it: an agent may issue one before the ship berths, once the bill is surrendered and its charges paid,
 * and the arrival date its carrier or agent gave is the better word.
 */
export function hasArrived(s: Pick<Shipment, "eta" | "checklist">, now: number | string = clock()) {
  if (s.eta) return arrivalCome(s.eta, now);
  const order = s.checklist.find((i) => i.type === "DO");
  return !!order && (order.state === "checked" || order.state === "in_review");
}
/**
 * The goods are in by the carrier's own word, not by their expected day: the delivery order, or the carrier's arrival
 * notice, is on the file (checked or with its checker). From then the arrival is a day past, and moves only earlier
 * (the owner's decision on audit 228 KWF-06: a declaration approved, then the arrival moved ahead, read "not arrived").
 */
export const arrivedInFact = (s: Pick<Shipment, "checklist">) =>
  s.checklist.some((i) => (i.type === "DO" || i.type === "ARRIVAL") && (i.state === "checked" || i.state === "in_review"));
/** Two dates of a file run in order: the later one is not before the earlier (arrival after departure, after loading). */
export const datesInOrder = (first?: string, then?: string) => !first || !then || kwDay(first) <= kwDay(then);
/** A day of sailing or arrival within two years from today: a later one is a year mistyped (9999, or a Hijri year left
 * Gregorian), and every deadline counted from it would never come (audit 228 KDR-09). */
export const DATES_AHEAD_DAYS = 731;
export const datesInReach = (days: (string | undefined)[], now: number | string = clock()) => days.every((d) => !d || kwDays(d, now) <= DATES_AHEAD_DAYS);
/** Days from today to the expected arrival in Kuwait (negative once it is past); none while no date is known. */
export const daysToArrival = (eta: string | undefined, now: number | string = clock()) => (eta ? kwDays(eta, now) : undefined);
/** The expected arrival falls within so many days from today (a day already past counts); no date known: not. */
export const arrivesWithin = (eta: string | undefined, days: number, now: number | string = clock()) => !!eta && kwDays(eta, now) <= days;
/**
 * The day the goods arrived, or are expected: the expected date; where they are here with none known, the day on the
 * delivery order, issued once the goods are in (the day it came into the file when it states none).
 */
export function arrivalDayOf(st: Pick<State, "docs">, s: Pick<Shipment, "eta" | "checklist">, now: number | string = clock()) {
  if (s.eta || !hasArrived(s, now)) return s.eta;
  const o = rowDoc(st, s.checklist.find((i) => i.type === "DO"));
  return o?.date || o?.at;
}
/** The planned sailing (or departure) day has come in Kuwait (the day itself counts). */
export const departureCome = (etd: string | undefined, now: number | string = clock()) => !!etd && kwDay(etd) <= kwDay(now);
/** Before the planned sailing day: the goods are not due to be loaded yet (no date known: not). */
export const departureAhead = (etd: string | undefined, now: number | string = clock()) => !!etd && kwDay(now) < kwDay(etd);
/** The planned sailing day has passed (the day itself doesn't count). */
export const departurePassed = (etd: string | undefined, now: number | string = clock()) => !!etd && kwDay(etd) < kwDay(now);

/**
 * The arrival day a new sailing day moves the file's arrival to, by the same days: what the dates card shows in its arrival
 * field once the sailing is moved, and sends where the party sees no arrival field (audit CR7-001). None known: the
 * arrival as it is.
 */
export function movedArrival(s: { etd?: string; eta?: string }, etd: string): string {
  return s.etd && s.eta && etd ? kwDay(new Date(Date.parse(s.eta) + kwDays(etd, s.etd) * 86_400_000).toISOString()) : s.eta ? kwDay(s.eta) : "";
}

/**
 * The dates a change of the file's dates sends, as the dates card sets them: each day the form gives at the hour the file
 * had. A party that sees only the sailing (a supplier under C or D terms) moves the arrival by the same days, so it can
 * move the sailing past the old arrival (audit CR7-001); one that sees the arrival field sends the day the field shows,
 * which moves with the sailing on screen (movedArrival): it sent 16 Sept while its field read 15 Sept (run C15, N182).
 */
export function datesToSend(s: { etd?: string; eta?: string }, etd: string, eta: string, arrivalShown = false): { etd?: string; eta?: string; ok: boolean } {
  const at = (iso: string | undefined, day: string) => (iso ? new Date(Date.parse(iso) + kwDays(day, iso) * 86_400_000).toISOString() : kwStart(day));
  const shift = !arrivalShown && s.etd && s.eta && etd && eta === kwDay(s.eta) ? kwDays(etd, s.etd) : 0;
  const out = { etd: etd ? at(s.etd, etd) : undefined, eta: shift ? new Date(Date.parse(s.eta!) + shift * 86_400_000).toISOString() : eta ? at(s.eta, eta) : undefined };
  // (sendable: the arrival sent is not before the sailing sent)
  return { ...out, ok: !out.eta || !out.etd || kwDay(out.eta) >= kwDay(out.etd) };
}

