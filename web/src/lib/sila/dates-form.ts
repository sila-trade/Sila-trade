import type { Bi } from "../i18n";
import type { DayProblem } from "./day-typed";
import { SUBMIT_UI } from "./doc-ui";
import { FILE_UI } from "./file-ui";
import { needOf, UI } from "./ui-words";

/**
 * What the dates dialog's save waits for (file-view.tsx DatesModal), from the two days it holds and what each field says
 * is wrong with its text (date-field.tsx onProblem, day-typed.ts dayProblem): the arrival field refuses a day before the
 * departure (its `min`), and the dialog says so in the words the screen has for it, never "write the day as" for a day
 * written so (audit FC-108). Null when it may save.
 */
export function datesWait(o: { etd: string; eta: string; left: boolean; etdProblem?: DayProblem | null; etaProblem?: DayProblem | null; whyNeeded?: boolean }): Bi | null {
  const early = o.etaProblem === "before" || (!!o.etd && !!o.eta && o.eta < o.etd);
  return needOf([
    [!o.etd && !o.etdProblem, o.left ? FILE_UI.leftOn : FILE_UI.leavesAround],
    [!o.eta && !o.etaProblem, FILE_UI.arrivesAround],
    [early, SUBMIT_UI.theArrivalCanTBe, "said"],
    [!!o.etdProblem || (!!o.etaProblem && !early), UI.notADay, "said"],
    // (a ship date off the transport document's, with its reason: actions.ts updateDates, audit 228 KRL-09)
    [o.whyNeeded, FILE_UI.whyOffTheBill],
  ]);
}
