import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// A company's papers running out: its people hear it 60, 30 and 7 days ahead and on the day, once each, the round's
// e-mail with it; a renewed paper starts again (audit t8-11).

const AT = Date.parse("2026-10-01T09:00:00.000Z"), DAY = 86_400_000;
let st: State, now = AT;
const sys = { org: "sila", person: "system" };
beforeEach(() => { resetEnv(); now = AT; st = seed(new Date(AT).toISOString()); setEnv({ fabricate: false, now: () => now }); });
const told = () => st.notices.filter((n) => n.org === "dhow" && /^Import licence runs out/.test(n.title.en));

describe("a company's paper running out", () => {
  it("is told ahead and on the day, once each step, by notice and e-mail", () => {
    const il = st.papers.find((p) => p.org === "dhow" && p.type === "IL")!;
    il.validUntil = new Date(AT + 30 * DAY).toISOString();
    delete il.told;
    const mails = st.mails.length;
    COMMANDS.remindDue(st, sys, undefined, true);
    expect(told().map((n) => n.title.en)).toEqual([expect.stringMatching(/^Import licence runs out in 30 days, on /)]);
    expect(st.mails.length).toBeGreaterThan(mails);
    // the next day: nothing again
    now += DAY;
    COMMANDS.remindDue(st, sys, undefined, true);
    expect(told()).toHaveLength(1);
    // a week ahead, and on the day
    now = AT + 23 * DAY;
    COMMANDS.remindDue(st, sys, undefined, true);
    now = AT + 30 * DAY;
    COMMANDS.remindDue(st, sys, undefined, true);
    expect(told().map((n) => n.title.en.replace(/, on .*/, ""))).toEqual(["Import licence runs out today", "Import licence runs out in 7 days", "Import licence runs out in 30 days"]);
    expect(told()[0].title.ar).toMatch(/اليوم/);
    // renewed: told again only as the new validity comes near
    il.validUntil = new Date(AT + 400 * DAY).toISOString();
    now += DAY;
    COMMANDS.remindDue(st, sys, undefined, true);
    expect(told()).toHaveLength(3);
  });
});
