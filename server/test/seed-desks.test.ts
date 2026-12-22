import { afterEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv } from "../src/core/env";

// The world Sila's scenarios load is built the same whatever agency desks the server sets: with PAI's desk in preview
// (AGENCY_DESKS=pai=preview), the history's own record of PAI's release was refused and the base scenario failed to
// load (the final simulation's stack, 22 December 2026).

afterEach(() => { resetEnv(); installServerEnv(); });

describe("the seeded world and the server's agency desks", () => {
  it("builds with every desk in preview: the same files, and no agency's decision recorded on a desk that only views", () => {
    installServerEnv();
    const plain = seed("2026-10-01T09:00:00.000Z");
    setEnv({ agencyDesks: { pafn: "preview", pai: "preview", paaf: "preview", moh: "preview", epa: "preview", citra: "preview" } });
    const withDesks = seed("2026-10-01T09:00:00.000Z");
    expect(withDesks.shipments.map((s) => s.id)).toEqual(plain.shipments.map((s) => s.id));
    const pai = (st: typeof plain) => JSON.stringify(st.shipments.find((s) => s.id === "SF-26-0353")).includes("PAI-COC-26-11820");
    expect(pai(plain)).toBe(true);
    expect(pai(withDesks)).toBe(false);
  });
});
