import { describe, expect, it } from "vitest";
import { COMMANDS, IDLE_MONTHS } from "@core/actions";
import { isDeclared } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { OPERATOR } from "@core/gov";
import { type Actor, actsForImporter, canRestoreFile } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file with no declaration and nothing done on it for IDLE_MONTHS Sila closes (actions.ts closeIdleFiles; audit 228
// KBS-10, the owner: 3 months): every such file of the example scenario, and no other; each one the importer's side
// restores, and no one else on it.

const SYSTEM: Actor = { org: OPERATOR, person: "" };
const last = (st: State, id: string) => { const s = st.shipments.find((x) => x.id === id)!; return s.events.at(-1)?.at ?? s.createdAt; };
const shift = (iso: string, months: number, days = 0) => { const d = new Date(iso); d.setUTCMonth(d.getUTCMonth() + months); d.setUTCDate(d.getUTCDate() + days); return d.getTime(); };

describe("a file nothing is done on", () => {
  it("closes once IDLE_MONTHS have passed with no declaration, and only then; its importer's side restores it", () => {
    installServerEnv(); loadTariffFile(tariffPath()); resetEnv();
    const AT = "2026-10-01T09:00:00.000Z";
    setEnv({ now: () => Date.parse(AT) });
    // (every file as it is, and the same file with no history, dated by its opening alone)
    const seeded = seed(AT), bare = structuredClone(seeded);
    for (const s of bare.shipments) { s.events = []; s.createdAt = AT; }
    const off: string[] = [];
    let closed = 0;
    for (const base of [seeded, bare]) {
    for (const s of base.shipments) {
      const open = !s.cancelled && !isDeclared(s);
      for (const [label, at] of [["a day before", shift(last(base, s.id), IDLE_MONTHS, -1)], ["a day after", shift(last(base, s.id), IDLE_MONTHS, 1)]] as const) {
        const st = structuredClone(base);
        setEnv({ now: () => at });
        const n = COMMANDS.closeIdleFiles(st, SYSTEM, [s.id]);
        const want = open && label === "a day after";
        if (n !== (want ? 1 : 0)) off.push(`${s.id} ${label}: closed ${n}`);
        if (!want) continue;
        closed++;
        const f = st.shipments.find((x) => x.id === s.id)!;
        if (!f.cancelled?.idle) { off.push(`${s.id}: not marked closed for nothing done`); continue; }
        for (const p of Object.values(st.people)) {
          const a: Actor = { org: p.org, person: p.id };
          if (canRestoreFile(st, f, a) !== actsForImporter(st, f, a)) off.push(`${s.id}: ${p.id} restores ${canRestoreFile(st, f, a)}`);
        }
        const by = Object.values(st.people).find((p) => actsForImporter(st, f, { org: p.org, person: p.id }));
        if (by) { COMMANDS.restoreCancelled(st, { org: by.org, person: by.id }, s.id, "We are carrying on with this shipment"); if (st.shipments.find((x) => x.id === s.id)!.cancelled) off.push(`${s.id}: not restored`); }
      }
    }
    }
    resetEnv();
    expect(off).toEqual([]);
    expect(closed).toBeGreaterThan(0);
  });
});
