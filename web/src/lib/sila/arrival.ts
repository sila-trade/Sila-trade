import { kwDay } from "../format";
import { clock } from "./env";
import type { Shipment } from "./types";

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
/** Two dates of a file run in order: the later one is not before the earlier (arrival after departure, after loading). */
export const datesInOrder = (first?: string, then?: string) => !first || !then || kwDay(first) <= kwDay(then);
