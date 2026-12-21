import type { Bi } from "../i18n";
import { kwDay } from "../format";
import { stageName } from "./catalog";
import { declarationOf, declStage, hasArrived, isDeclared, releaseOf, shippedBy } from "./engine";
import type { Shipment, State } from "./types";
import { arrivalDayOf, departurePassed } from "./arrival";
import { catalogued } from "./catalogued";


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
  const declared = isDeclared(s);
  // declared isn't arrived: a declaration can go in before the ship does
  const arrived = hasArrived(s, now);
  const shipped = shippedBy(s, now);
  const arrivedOn = arrivalDayOf(st, s, now);
  const steps: JourneyStep[] = [
    { label: catalogued("journey.t1"), at: s.createdAt, done: true },
    { label: shipped ? catalogued("journey.t2") : departurePassed(s.etd, now) ? catalogued("journey.t3") : catalogued("journey.t4"), at: s.etd, done: shipped, late: !shipped && departurePassed(s.etd, now) },
    { label: arrived ? catalogued("customsCard.t21") : catalogued("journey.t5"), at: arrivedOn, done: arrived },
    // (named as a step until it happens, so it never reads as a status the file hasn't reached)
    { label: declared ? stageName(s, "declared") : catalogued("journey.t6"),
      at: declared ? (releaseOf(s) ? releaseOf(s)!.on : declStage(s) === "approved" ? d.approvedAt : d.filedAt ?? d.approvedAt) : undefined, done: declared },
  ];
  // a file opened once the goods had left, or arrived, has those stages before its opening: in the order they happened
  const day = (iso?: string) => (iso ? kwDay(iso) : "");
  let k = 1;
  while (k < 3 && steps[k].done && !!steps[k].at && day(steps[k].at) !== day(s.createdAt) && steps[k].at! < s.createdAt) k++;
  if (k > 1) steps.splice(0, k, ...steps.slice(1, k), steps[0]);
  return steps;
}
