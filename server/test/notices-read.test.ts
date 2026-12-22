import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv } from "@core/env";
import { installServerEnv } from "../src/core/env";
import { seed } from "@core/seed";
import type { Notice, State } from "@core/types";

// The bell marks read what it showed, never a notice it didn't (audit t8-08): a broker with many files must not lose
// a notice past the bell's latest 30 by opening the bell once.

let st: State;
beforeEach(() => { resetEnv(); st = seed("2026-10-01T09:00:00.000Z"); installServerEnv(); });

describe("marking notices read", () => {
  it("marks 30 of 50 read and leaves the other 20 unread", () => {
    const person = st.people["p-kap"]!, org = person.org;
    st.notices = st.notices.filter((n) => !(n.org === org && n.ws === "trade"));
    const made: Notice[] = Array.from({ length: 50 }, (_, i) => ({ id: `n-${i}`, ws: "trade", org, at: "2026-10-01T09:00:00.000Z", title: { en: "t", ar: "t" }, body: { en: "b", ar: "b" }, href: "/trade/", read: false }));
    st.notices.push(...made);
    const shown = made.slice(0, 30).map((n) => n.id);
    COMMANDS.markRead(st, { org, person: person.id }, "trade", shown);
    const mine = st.notices.filter((n) => n.org === org && n.ws === "trade");
    expect(mine.filter((n) => n.read).map((n) => n.id).sort()).toEqual([...shown].sort());
    expect(mine.filter((n) => !n.read)).toHaveLength(20);
  });
});
