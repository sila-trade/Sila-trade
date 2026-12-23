import { describe, expect, it } from "vitest";
import { datesWait } from "@core/dates-form";
import { dayHeld, dayProblem, dayWritten } from "@core/day-typed";
import { SUBMIT_UI } from "@core/doc-ui";
import { UI } from "@core/ui-words";

// The dates dialog (file-view.tsx DatesModal) says what is wrong with the two days it holds in the words the screen has
// for it (audit FC-108): an arrival before the departure is "The arrival can't be before the departure.", never "Write
// the day as 4 Dec 2026" for a day written so. Held over every pair the dialog checks: the departure missing, not a day
// or a day; the arrival missing, not a day, before, on or after the departure; typed in either language and form.

const AT = "2027-01-12";
const shift = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
// what each field holds and says once its text is left, as date-field.tsx does: the arrival's `min` is the departure
const field = (typed: string, min?: string) => ({ day: dayHeld(typed, { min }), problem: dayProblem(typed, { min }) });

describe("the dates dialog says the problem each pair has (FC-108)", () => {
  const departures = ["", "not a day", ...["en", "ar"].map((l) => dayWritten(AT, l as "en" | "ar")), "12/1/2027"];
  const arrivals = (etd: string) => ["", "soon", ...[-30, -1, 0, 1, 30].flatMap((n) => etd ? [dayWritten(shift(etd, n), "en"), dayWritten(shift(etd, n), "ar")] : [dayWritten(shift(AT, n), "en")])];
  for (const left of [false, true]) for (const d of departures) {
    const dep = field(d);
    for (const a of arrivals(dep.day)) it(`departure "${d}", arrival "${a}"${left ? ", left" : ""}`, () => {
      const arr = field(a, dep.day || undefined);
      const wait = datesWait({ etd: dep.day, eta: arr.day, left, etdProblem: dep.problem, etaProblem: arr.problem });
      const before = !!dep.day && arr.problem === "before";
      if (before) expect(wait).toEqual(SUBMIT_UI.theArrivalCanTBe);
      else if (dep.problem || arr.problem) expect(wait).toEqual(UI.notADay);
      else if (!dep.day || !arr.day) expect(wait?.en).toMatch(/^Still needed/);
      else expect(wait).toBeNull();
      // (and never "write the day as" for a day written as one)
      if (dayHeld(a) && dayHeld(d)) expect(wait).not.toEqual(UI.notADay);
    });
  }
});
