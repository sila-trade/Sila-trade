import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The carrier's free time running out (actions.ts remindDue): over every day the file can first be seen by the daily
// round (a delivery order coming late) and every day after it, the importer is warned once while three or two days are
// left and once on the last day or the day before, never above three days or after it ran out (audit 4 FD-06: warned
// only on exactly 3 and 1 days left, so a file first seen with 2 or 0 days missed its warning).
const AT = Date.parse("2026-12-07T05:00:00.000Z"), DAY = 86_400_000;
const sys = { org: "sila", person: "system" };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the free-time warning, from whatever day the round first sees the file", () => {
  for (const first of [6, 5, 4, 3, 2, 1, 0, -1]) it(`first seen with ${first} days left`, () => {
    let now = AT;
    resetEnv(); setEnv({ fabricate: false, now: () => now });
    const st = seed(new Date(AT).toISOString()), s = st.shipments.find((x) => x.id === "SF-26-0412")!;
    delete (s as { releasedAt?: string }).releasedAt;
    s.freeUntil = new Date(AT + first * DAY).toISOString();
    const warned: number[] = [];
    for (let left = first; left >= -2; left--) {
      now = AT + (first - left) * DAY;
      // (each warning the round gives is kept on the file, the importer's and its broker's notice with it)
      const before = s.freeWarned;
      COMMANDS.remindDue(st, sys);
      if (s.freeWarned !== before) warned.push(left);
    }
    const soon = warned.filter((l) => l === 2 || l === 3), last = warned.filter((l) => l === 0 || l === 1);
    expect(warned.filter((l) => l > 3 || l < 0)).toEqual([]);
    expect(soon.length).toBe(first >= 2 ? 1 : 0);
    expect(last.length).toBe(first >= 0 ? 1 : 0);
  });
});
