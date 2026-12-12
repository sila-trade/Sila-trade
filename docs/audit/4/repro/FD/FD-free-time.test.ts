import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD audit 4, OO-14: the carrier's free time running out is told three days ahead and the day before (actions.ts
// remindDue). A delivery order that comes with two days or fewer left, or a round that does not run on the day, and
// with the free time ending today, no warning is ever given.
const AT = "2026-12-07T05:00:00.000Z", DAY = 86_400_000;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
const sys = { org: "sila", person: "system" };

describe("FD audit 4: the free-time warning, by days left when the round runs", () => {
  for (const left of [5, 4, 3, 2, 1, 0]) it(`${left} days left: warned`, () => {
    resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const st = seed(AT), s = st.shipments.find((x) => x.id === "SF-26-0412")!;
    delete (s as { releasedAt?: string }).releasedAt;
    s.freeUntil = new Date(Date.parse(AT) + left * DAY).toISOString();
    const before = st.notices.length;
    COMMANDS.remindDue(st, sys);
    const fresh = st.notices.slice(before); const warned = fresh.some((n) => /free time/i.test(JSON.stringify(n.title))) || st.mails.some((m) => /free time/i.test(JSON.stringify(m.subject)));
    console.log(`${left} days left: warned ${warned}`);
    if (left <= 3) expect(warned).toBe(true);
  });
});
