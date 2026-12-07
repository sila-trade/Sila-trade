import { describe, expect, it } from "vitest";
import type { Me } from "@core/types";
import { partnersPage } from "@core/partners-page";
import { seed } from "@core/seed";

// Ending a broker's appointment is confirmed and signed, as it was signed, with the open files it leaves without a broker
// and who is told (audit SCR-013; the owner, batch 2).

describe("ending a broker's appointment (SCR-013)", () => {
  it("names the open files that lose their broker, and that the broker is told", () => {
    const st = seed("2026-10-01T09:00:00.000Z");
    const me = { st, org: st.orgs.gulf, person: st.people["p-fatima"], ws: "trade", actor: { org: "gulf", person: "p-fatima" } } as unknown as Me;
    const row = partnersPage(me).brokers!.find((r) => r.data.state === "active")!;
    const open = st.shipments.filter((s) => s.importer === "gulf" && s.broker === row.data.broker && !s.cancelled && !["approved", "filed", "audited", "released"].includes(s.declaration.state)).map((s) => s.id);
    expect(open.length).toBeGreaterThan(0);
    expect(row.ending?.files.sort()).toEqual(open.sort());
    expect(row.ending?.title.en).toMatch(/^End .+'s appointment$/);
    expect(row.ending?.what.en).toMatch(new RegExp(`^These files lose their broker, and you name another for each: .*${open[0]}.*\\. .+ is told its appointment ended\\.$`));
  });
});
