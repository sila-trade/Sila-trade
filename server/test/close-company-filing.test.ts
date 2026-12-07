import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { isDeclared } from "@core/engine";
import { isLicensed } from "@core/roles";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// A company closing keeps its approved declarations to file (audit FL-02's check by the verifier, moved here): the owner decided (batch 2, OD-18; actions.ts closeCompany) that a company may close its
// account with declarations approved and still to file, its appointments ended, and the broker files them. A fix that
// refuses recordFiled whenever the appointment is "ended" (FL-02's fileBlockers line as written) would refuse this too.
// This test passes on 7f1b7a95 and must still pass after FL-02 is fixed.

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0398";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("VF on FL-02: an importer that closes its account leaves its approved declaration to be filed (OD-18)", () => {
  it("the broker still records the filing after the importer closed its company", () => {
    const s = st.shipments.find((x) => x.id === FILE)!;
    const lic = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p) && !p.left)!;
    const broker = { org: s.broker!, person: lic.id };
    COMMANDS.approveDeclaration(st, broker, FILE);
    expect(s.declaration.state).toBe("approved");
    // (the importer's other files in progress set aside, as closeCompany asks: only this approved one is waiting)
    for (const x of st.shipments) if (x.id !== FILE && x.importer === s.importer && !isDeclared(x)) x.cancelled = { at: AT, by: s.importer, reason: "vf" } as never;
    const admin = Object.values(st.people).find((p) => p.org === s.importer && !p.left && (p as { admin?: boolean }).admin) ?? Object.values(st.people).find((p) => p.org === s.importer && !p.left)!;
    COMMANDS.closeCompany(st, { org: s.importer, person: admin.id });
    const m = st.mandates.find((x) => x.importer === s.importer && x.broker === s.broker)!;
    expect(m.state).toBe("ended");
    COMMANDS.recordFiled(st, broker, FILE, "TD-26-778899");
    expect(s.declaration.state).toBe("filed");
  });
});
