import { afterEach, describe, expect, it } from "vitest";
import { deskActs, resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv } from "../src/core/env";

// The world Sila's scenarios load is built the same whatever agency desks the server sets: with PAI's desk in preview
// (AGENCY_DESKS=pai=preview), the history's own record of PAI's release was refused and the base scenario failed to
// load (the final simulation's stack, 22 December 2026). And Sila records no agency's decision, plan or check for a desk
// that doesn't act on Sila (the owner, 11 December): judged by the desk's effective mode, never by how its setting is
// spelled (FE-107, FG-113: under the server's default AGENCY_PREVIEW=sandbox, PAI's release was recorded).

afterEach(() => { resetEnv(); installServerEnv(); });

const AT = "2026-10-01T09:00:00.000Z";
const BODIES = ["pafn", "pai", "paaf", "moh", "epa", "citra"] as const;
/** Every setting the server can take for the desks: the switches, and each body's own desk acting, in preview or unset. */
const SETTINGS = [false, true].flatMap((agencyPreview) => [false, true].flatMap((agenciesAct) =>
  [undefined, ...BODIES.flatMap((b) => (["act", "preview"] as const).map((m) => ({ [b]: m })))].map((agencyDesks) => ({ agencyPreview, agenciesAct, agencyDesks }))));

describe("the seeded world and the server's agency desks", () => {
  it("builds under every setting: the same files", () => {
    installServerEnv();
    const plain = seed(AT).shipments.map((s) => s.id);
    for (const e of SETTINGS) { resetEnv(); installServerEnv(); setEnv(e); expect(seed(AT).shipments.map((s) => s.id), JSON.stringify(e)).toEqual(plain); }
  });
  it("under every setting, no agency's outcome, plan, booking or check, and no act of its desk, for a body whose desk doesn't act", () => {
    let recorded = 0;
    for (const e of SETTINGS) {
      resetEnv(); installServerEnv(); setEnv(e);
      const st = seed(AT), tag = JSON.stringify(e);
      for (const s of st.shipments) for (const [body, a] of Object.entries(s.agencies ?? {})) {
        if (deskActs(body)) { recorded += a.outcome ? 1 : 0; continue; }
        expect({ outcome: a.outcome, plan: a.plan, booked: a.booked, checked: a.checked }, `${tag} ${s.id} ${body}`).toEqual({ outcome: undefined, plan: undefined, booked: undefined, checked: undefined });
      }
      for (const r of st.audit) if (r.ws === "agency") expect(deskActs(r.org), `${tag} ${r.org}: ${r.what.en}`).toBe(true);
    }
    // (and where PAI's desk acts, its release on the tiles is there: the guard reads real records)
    expect(recorded, "no outcome under any setting").toBeGreaterThan(0);
  });
});
