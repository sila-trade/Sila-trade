import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { canReceiveBills } from "@core/policy";
import { approveBlockers } from "@core/procedure";
import { seed } from "@core/seed";

// An original health certificate sent to the importer by courier, outside the banks (run 29): the broker reads where it
// is as it signs, with the courier and tracking number, and the importer records it received (OD-83).

describe("original certificates by courier (OD-83)", () => {
  it("the broker reads the courier and tracking as it signs, until they are recorded received", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    const who = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
    COMMANDS.sendOriginals(st, who(s.exporter), s.id, "DHL", "1234567890");
    const coming = () => approveBlockers(st, s, who(s.broker!)).find((b) => b.code === "originals_coming");
    expect(coming()?.reason.en).toMatch(/^The original health certificate is on its way to .* by DHL, tracking number 1234567890, not recorded arrived yet$/);
    // the importer records them received, as it would the bills; the agent has no bill to issue its order against
    expect(canReceiveBills(st, s, who(s.importer))).toBe(true);
    const seen = new Set(st.notices);
    COMMANDS.receiveBills(st, who(s.importer), s.id);
    expect(s.originals?.receivedAt).toBeTruthy();
    expect(coming()).toBeUndefined();
    if (s.agent) expect(st.notices.some((n) => !seen.has(n) && n.org === s.agent)).toBe(false);
  });
});
