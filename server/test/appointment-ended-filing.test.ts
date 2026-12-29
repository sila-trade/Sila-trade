import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { isLicensed } from "@core/roles";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { releasePlan } from "@core/view";
import { actsNow } from "@core/workflow/acts";
import { REGISTRY } from "../src/core/registry";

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

// A declared file stays with the broker that filed it after its appointment ends (audit t3b-03): the declaration is its
// act, and the file's release and customs' questions are its; the importer is never asked to send its documents and its
// appointment on to a brokerage whose appointment has ended.
describe("t3b-03: a broker whose appointment ended keeps the files it filed", () => {
  it("filed, then the brokerage ends its appointment: nothing is sent on to it again", () => {
    const s = st.shipments.find((x) => x.id === FILE)!;
    const lic = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p) && !p.left)!;
    const broker = { org: s.broker!, person: lic.id };
    // (as on a file opened in Sila: the appointment reaches its broker through the appointment itself, never a release)
    for (const r of s.releases ?? []) r.docs = r.docs.filter((d) => st.docs[d]?.type !== "MANDATE");
    COMMANDS.approveDeclaration(st, broker, FILE);
    COMMANDS.recordFiled(st, broker, FILE, "TD-26-778899");
    expect(s.declaration.state).toBe("filed");
    const before = releasePlan(st, s)?.to ?? [];
    expect(before).not.toContain(broker.org);
    const m = st.mandates.find((x) => x.importer === s.importer && x.broker === s.broker && x.state === "active")!;
    COMMANDS.endMandate(st, broker, m.id);
    expect(m.state).toBe("ended");
    expect(s.broker).toBe(broker.org);
    expect(releasePlan(st, s)?.to ?? []).not.toContain(broker.org);
    const sendOn = actsNow(st, s, Date.now()).find((a) => a.act.id === "documents.sendOn");
    expect(sendOn?.state ?? "none").not.toBe("open");
  });
});

// The server loads, for an ended appointment, every file the core takes the broker off: a file it left out kept its
// broker filing for a client that had ended it (audit KWF-02). Held over every declaration state.
describe("KWF-02: the server loads every file an ended appointment takes the broker off", () => {
  const STATES = ["not_ready", "draft", "approved", "filed", "audited", "released"] as const;
  const where = REGISTRY.endMandate!.need(["M-1"] as never, { org: "gulf", person: "p-fatima" } as never).filesWhere![0].where;
  for (const state of STATES) it(`a declaration ${state}`, () => {
    const s = st.shipments.find((x) => x.id === FILE)!;
    s.declaration = { ...s.declaration, state };
    const broker = s.broker!;
    const m = st.mandates.find((x) => x.importer === s.importer && x.broker === broker && x.state === "active")!;
    const imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id };
    COMMANDS.endMandate(st, imp, m.id);
    const loaded = !new RegExp(`decl_state not in \\([^)]*'${state}'`).test(where);
    // the core took the broker off: the server loaded the file for it
    expect(s.broker !== broker && !loaded, state).toBe(false);
  });
});
