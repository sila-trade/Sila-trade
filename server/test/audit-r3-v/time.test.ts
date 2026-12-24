// Round-3 verifier: property 9 (time), called ready by auditor 5. Every rule on a date gives the same answer for the same
// Kuwait day, whatever hour a day is stored at or the round runs (ROOT-CAUSES M8; audit CR6-002). The daily round's
// reminder window (PERIODS.reminderWindowDays, two days) is counted in milliseconds at actions.ts:7794.
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const SILA = { org: "sila", person: "p-omar" };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

/** One open item the importer's side owes, due on Kuwait day 17 March 2027, stored as `stored`; the round at `round`. */
function reminded(stored: string, round: string): boolean {
  st = seed(AT);
  const s = st.shipments.find((x) => !x.cancelled && x.declaration.state === "not_ready" && x.checklist.some((i) => i.state === "to_submit" && !!i.owner && !!st.orgs[i.owner]?.member))!;
  const it = s.checklist.find((i) => i.state === "to_submit" && !!i.owner && !!st.orgs[i.owner]?.member)!;
  for (const i of s.checklist) { if (i !== it) i.dueAt = undefined; delete i.remindedAt; }
  it.dueAt = stored;
  s.eta = "2027-04-30T09:00:00.000Z"; s.etd = "2027-03-01T09:00:00.000Z";
  setEnv({ now: () => Date.parse(round) });
  try { COMMANDS.remindDue(st, SILA, [s.id]); } catch (e) { return (e as Error).message as unknown as boolean; }
  const after = st.shipments.find((x) => x.id === s.id)!.checklist.find((i) => i.key === it.key)!;
  return !!after.remindedAt;
}

describe("T1 (verifier): the reminder window by Kuwait day, whatever hour the due day is stored at", () => {
  it("an item due on 17 March 2027 is reminded the same day whether its due day is stored at Kuwait's midnight or at noon", () => {
    // the daily round at 07:00 Kuwait (PERIODS.dailyRoundHour) on 15 March, two Kuwait days ahead
    const round = "2027-03-15T04:00:00.000Z";
    const asDay = reminded("2027-03-16T21:00:00.000Z", round), asNoon = reminded("2027-03-17T09:00:00.000Z", round);
    expect({ asDay, asNoon }).toEqual({ asDay: asNoon, asNoon });
  });
});
