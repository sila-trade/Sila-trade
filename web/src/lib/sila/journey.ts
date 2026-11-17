import type { Bi } from "../i18n";
import { kwDay } from "../format";
import { stageName } from "./catalog";
import { declarationOf, declStage, hasArrived, isDeclared, releaseOf, shippedBy } from "./engine";
import type { Shipment, State } from "./types";
import { rowDoc } from "./rows";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** One stage along the top of a file: its name as it stands, the moment it is dated by, and whether it has happened. */
export type JourneyStep = { label: Bi; at?: string; done: boolean; late?: boolean };

/**
 * The stages along the top of a file, in the order they happened: opened, shipped, arrived, and the declaration. The
 * declaration's stage is named as the file's status names it (catalog.ts stageName), never by a reading of its own: the
 * bar kept "Approved" after the goods were released while the status read "Released" (the review of 9 November, D314).
 * Dates are the moments the screen formats: a day the importer recorded (customs' release) stays a day.
 */
export function journeySteps(st: Pick<State, "docs">, s: Shipment, now: number): JourneyStep[] {
  const d = declarationOf(s);
  const past = (iso?: string) => !!iso && Date.parse(iso) <= now;
  const declared = isDeclared(s);
  // declared isn't arrived: a declaration can go in before the ship does
  const arrived = hasArrived(s, now);
  const shipped = shippedBy(s, now);
  // here before the arrival date: the day on the delivery order, issued once the goods are in (the day it came into the
  // file when it states none)
  const arrivedOn = arrived && !past(s.eta) ? (() => { const o = rowDoc(st, s.checklist.find((i) => i.type === "DO")); return o?.date || o?.at || s.eta; })() : s.eta;
  const steps: JourneyStep[] = [
    { label: b("Opened", "فُتح الملف"), at: s.createdAt, done: true },
    { label: shipped ? b("Shipped", "شُحنت") : past(s.etd) ? b("Due to ship", "موعد الشحن") : b("Ships", "تُشحن"), at: s.etd, done: shipped, late: !shipped && past(s.etd) },
    { label: arrived ? b("Arrived", "وصلت") : b("Arrives", "تصل"), at: arrivedOn, done: arrived },
    // (named as a step until it happens, so it never reads as a status the file hasn't reached)
    { label: declared ? stageName(s, "declared") : b("Declaration", "البيان الجمركي"),
      at: declared ? (releaseOf(s) ? releaseOf(s)!.on : declStage(s) === "approved" ? d.approvedAt : d.filedAt ?? d.approvedAt) : undefined, done: declared },
  ];
  // a file opened once the goods had left, or arrived, has those stages before its opening: in the order they happened
  const day = (iso?: string) => (iso ? kwDay(iso) : "");
  let k = 1;
  while (k < 3 && steps[k].done && !!steps[k].at && day(steps[k].at) !== day(s.createdAt) && steps[k].at! < s.createdAt) k++;
  if (k > 1) steps.splice(0, k, ...steps.slice(1, k), steps[0]);
  return steps;
}
