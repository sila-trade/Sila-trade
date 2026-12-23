import { describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// The demo world holds together (audit W1-010, WRD-007 to WRD-009): the films, the tour and the manual runs show it, so a
// message names only a filing its file has, a maker sells the goods of its trade, and an agency's release follows the
// declaration filed in the customs system.

const st = seed("2026-10-01T09:00:00.000Z");

// the chapters each seeded maker's goods fall in, by what its name says it makes
const MAKES: Record<string, string[]> = {
  ningbo: ["85", "94"], mumbai: ["09"], izmir: ["72", "73"], najd: ["08", "17", "20"], hansa: ["84"], siam: ["40"], levante: ["69"], shaoxing: ["52"],
};

describe("the demo world holds together", () => {
  it("a message naming a temporary declaration names one its file has filed", () => {
    const said = (st.messages ?? []).flatMap((m) => [...`${m.text.en}`.matchAll(/\bTD-\d{2}-\d+\b/g)].map((x) => ({ no: x[0], file: m.shipment })));
    expect(said.length).toBeGreaterThan(0);
    for (const x of said) {
      const s = st.shipments.find((y) => y.id === x.file || y.declaration.tempNo === x.no);
      expect(s?.declaration, x.no).toMatchObject({ state: "filed", tempNo: x.no });
    }
  });

  it("a carrier or agent states the modes it works in, and a file names one of its mode (run C22: a maritime agency offered as an airline's)", () => {
    for (const o of Object.values(st.orgs).filter((x) => x.kind === "carrier")) expect(o.modes?.length, o.id).toBeGreaterThan(0);
    for (const s of st.shipments.filter((x) => x.agent && st.orgs[x.agent]?.kind === "carrier")) expect(st.orgs[s.agent!].modes, s.id).toContain(s.mode);
  });

  it("a maker sells the goods of its trade", () => {
    for (const s of st.shipments.filter((x) => st.orgs[x.exporter]?.activity === "maker")) {
      expect(MAKES[s.exporter], `${s.exporter} has no trade in the table`).toBeDefined();
      for (const l of s.lines) expect(MAKES[s.exporter], `${s.id}: ${s.exporter} selling ${l.hs}`).toContain(l.hs.replace(/\D/g, "").slice(0, 2));
    }
  });

  // (a release is in the world only where the agency's desk acts on Sila: the owner, 11 December; FE-107, FG-113)
  it("an agency's release follows the declaration filed in the customs system", () => {
    let seen = 0;
    resetEnv(); setEnv({ fabricate: false, agenciesAct: true });
    const acting = seed("2026-10-01T09:00:00.000Z");
    resetEnv(); setEnv({ fabricate: false });
    for (const s of acting.shipments) for (const [org, a] of Object.entries(s.agencies ?? {})) {
      if (!a.outcome) continue;
      seen++;
      expect(s.declaration.state, `${s.id} ${org}`).toBe("filed");
      expect(s.declaration.filedAt! <= a.outcome.at, `${s.id} ${org}: released before filing`).toBe(true);
    }
    expect(seen).toBeGreaterThan(0);
  });
});
