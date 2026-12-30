import { describe, expect, it } from "vitest";
import { actedOnLink, COMMANDS } from "@core/actions";
import { setEnv } from "@core/env";
import { acceptedGtc, GTC_EARLIER, GTC_VERSION } from "@core/gtc";
import { claimsAccount } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Whoever comes into Sila holds the version of the GT&C in force, and their company with them (gtc.ts; audit 228
// KBS-12): every person of the example scenario, by each way in (registering, the account asked for from a link,
// accepting it in the app, acting on a link); a version not in force is refused, and one accepted before the last
// material change no longer counts.

const AT = "2026-12-30T09:00:00.000Z";
const blank = () => {
  const st = seed(AT);
  for (const p of Object.values(st.people)) delete p.accepted;
  for (const o of Object.values(st.orgs)) delete o.accepted;
  return st;
};
const holds = (st: State, person: string) => acceptedGtc(st.people[person]) && acceptedGtc(st.orgs[st.people[person].org]);

describe("the GT&C accepted", () => {
  it("every person, accepting in the app or acting on a link, holds the version in force, and their company with them", () => {
    setEnv({ fabricate: false, now: () => Date.parse(AT) });
    for (const way of ["app", "link"] as const) {
      const st = blank();
      for (const p of Object.values(st.people)) {
        const a = { org: p.org, person: p.id };
        if (way === "app") {
          if (p.left) { expect(() => COMMANDS.acceptTerms(st, a, GTC_VERSION)).toThrow(); continue; }
          expect(() => COMMANDS.acceptTerms(st, a, GTC_EARLIER[0])).toThrow();
          COMMANDS.acceptTerms(st, a, GTC_VERSION);
        } else actedOnLink(st, a);
        expect(holds(st, p.id) || !!p.left).toBe(true);
      }
    }
  });

  it("a registration and an account asked for from a link hold the version ticked; an earlier one doesn't count", () => {
    setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const st = blank(), accepted = { version: GTC_VERSION, at: AT };
    const reg = { kind: "broker" as const, name: "Khaleej Clearing Co. W.L.L.", cr: "CR 778812", city: "Shuwaikh, Kuwait", email: "info@khaleej.example", licence: "CB-2019-0412",
      person: { name: "Yousef Al-Ajmi", role: "Licensed broker", email: "yousef@khaleej.example" }, accepted };
    const { person } = COMMANDS.registerCompany(st, null, reg) as { person: string };
    expect(holds(st, person)).toBe(true);
    const claimable = Object.values(st.orgs).filter((o) => !o.member && claimsAccount(o));
    expect(claimable.length).toBeGreaterThan(0);
    for (const o of claimable) {
      const p = Object.values(st.people).find((x) => x.org === o.id);
      if (!p) continue;
      COMMANDS.claimAccount(st, { org: o.id, person: p.id }, o.id, "Contact Name", accepted);
      expect(holds(st, p.id)).toBe(true);
      st.people[p.id].accepted = { version: GTC_EARLIER[0], at: AT };
      expect(acceptedGtc(st.people[p.id])).toBe(false);
    }
  });
});
