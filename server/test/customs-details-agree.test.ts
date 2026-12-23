import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { settingsPage } from "@core/settings-page";

// The customs details a company holds (its customs code, its AEO certificate, PAI's industrial exemption): the rows its
// settings page shows and the commands that set them say the same, for every seeded company's admin (round 2 M2: the
// page hid a Kuwaiti forwarder's AEO and industrial exemption, the commands took them from any Kuwaiti trading company).
const SETS: [string, string, (st: ReturnType<typeof seed>, a: { org: string; person: string }) => unknown][] = [
  ["customs", "setCustomsCode", (st, a) => COMMANDS.setCustomsCode(st, a, "123456")],
  ["aeo", "setAeo", (st, a) => COMMANDS.setAeo(st, a, "KW-AEO-1234", "KW")],
  ["industry", "setIndustry", (st, a) => COMMANDS.setIndustry(st, a, { ref: "PAI-1", on: "2026-09-01", codes: ["390110"] })],
];

describe("a company's settings rows and the commands that set them agree (M2)", () => {
  it("for every seeded company's admin", () => {
    resetEnv(); setEnv({ fabricate: false });
    const base = seed("2026-10-01T09:00:00.000Z");
    const off: string[] = [];
    for (const o of Object.values(base.orgs)) {
      const admin = Object.values(base.people).find((p) => p.org === o.id && p.admin && !p.left);
      if (!admin || !o.member) continue;
      const rows = new Set(settingsPage(o).rows.map((r) => r.key));
      for (const [row, name, run] of SETS) {
        const st = structuredClone(base);
        let acts = true;
        try { run(st, { org: o.id, person: admin.id }); } catch { acts = false; }
        if (acts !== rows.has(row as never)) off.push(`${o.id} (${o.kind}${o.profile ? ` ${o.profile}` : ""}, ${o.country}): the page ${rows.has(row as never) ? "shows" : "hides"} ${row}, ${name} ${acts ? "takes it" : "refuses it"}`);
      }
    }
    expect(off).toEqual([]);
  });
});
