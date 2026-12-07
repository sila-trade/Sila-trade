import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { isLicensed } from "@core/roles";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// The importer ends its broker's appointment after the declaration was approved and before it was filed: the approval comes off with the broker, which can no longer record the filing, and the file waits for another broker (audit FL-02, its proof test moved here). The audit found: the importer ends its broker's appointment after the broker approved the declaration and before it is filed:
// the broker stays on the file and records the filing; the importer can't give the file to another broker
// (actions.ts brokerOff skips declared files; procedure.ts fileBlockers doesn't read the appointment).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0398";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("FL-02: an appointment the importer ended authorises no filing", () => {
  it("approved, then the appointment ended: the ended broker can't record the filing", () => {
    const s = st.shipments.find((x) => x.id === FILE)!;
    const lic = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p) && !p.left)!;
    const broker = { org: s.broker!, person: lic.id };
    COMMANDS.approveDeclaration(st, broker, FILE);
    expect(s.declaration.state).toBe("approved");
    const imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id };
    const m = st.mandates.find((x) => x.importer === s.importer && x.broker === s.broker && x.state === "active")!;
    COMMANDS.endMandate(st, imp, m.id);
    expect(m.state).toBe("ended");
    expect(() => COMMANDS.recordFiled(st, broker, FILE, "TD-26-778899")).toThrow();
    expect(s.declaration.state).not.toBe("filed");
    // the file waits for another broker, its approval gone with the one before
    expect(s.broker).toBeUndefined();
    expect([s.declaration.state, s.declaration.approvedBy, s.declaration.rates]).toEqual(["not_ready", undefined, undefined]);
  });
});
