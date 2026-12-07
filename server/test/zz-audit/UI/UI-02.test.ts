import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { dayFromTyped } from "@core/day-typed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// UI audit: the date field (web/src/components/date-field.tsx `typed`) makes every prefix that reads as a day the
// field's value while it is typed. Typing "4/12/2026", the field passes through "4/12/20", read as 4 Dec 2020
// (day-typed.ts takes a two-digit year); a year left one digit short ("4/12/202") stays 4 Dec 2020 when Save is pressed,
// and Sila takes it: updateDates refuses nothing years before the file opened. Seen on the stand: SF-26-0409's
// departure saved as 4 Dec 2020 (docs/audit/2/shots/UI/date-partial-year-en-saved.png).

const AT = "2026-12-07T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("a departure date typed with its year cut short", () => {
  it("a prefix of a typed day is not already a day", () => {
    // on its way to "4/12/2026" the text is "4/12/20": the field takes it as the value at once
    expect(dayFromTyped("4/12/20")).toBe("2020-12-04");
    // the fix keeps two-digit years for the field's commit on leaving it, never while typing: here only the rule that
    // the server refuses such a date is asserted (below)
  });
  it("is refused by the server when it falls years before the file was opened", () => {
    const s = st.shipments.find((x) => x.id === "SF-26-0409")!;
    const hamad = { org: "sahara", person: "p-hamad" };
    let refused = false;
    try { COMMANDS.updateDates(st, hamad, s.id, "2020-12-04T07:37:00.000Z", s.eta); } catch { refused = true; }
    expect(refused, `etd now ${s.etd}`).toBe(true);
  });
});
