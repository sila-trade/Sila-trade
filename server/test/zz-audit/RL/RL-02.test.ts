import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// RL-02: the UN's ban on procuring arms and related materiel from Iran, back in force since the "snapback" of 27-28
// September 2025 (Res. 1747 (2007), para. 5: "all States shall prohibit the procurement of such items from Iran ...
// whether or not originating in the territory of Iran"), is not in Sila: a file of pistols made in Iran, or shipped
// from Iran, opens (only the Minister of Interior's licence is asked). The fix makes it a full ban, as the DPRK's arms
// ban (unsc-dprk) is. Fails on the audited commit: each opening returns a file number, not "refused:prohibited".

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
const opening = (code: string, x: Record<string, unknown> = {}) => {
  try { return COMMANDS.createShipment(st, imp, { mode: "sea", country: "IR", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false, ...x } as never) as string; }
  catch (e) { return `refused:${(e as { code?: string }).code}`; }
};

describe("RL-02 arms and related materiel from Iran (UNSC Res. 1747, para. 5)", () => {
  it("refuses pistols made in Iran", () => expect(opening("930200000001")).toBe("refused:prohibited"));
  it("refuses sporting rifles shipped from Iran whatever their origin", () => expect(opening("930330000000", { country: "TR", from: "IR" })).toBe("refused:prohibited"));
  it("opens Iranian goods the resolution doesn't name, and the same rifles from Turkey (controls)", () => {
    expect(opening("080410290000")).toMatch(/^SF-/);
    expect(opening("930330000000", { country: "TR" })).toMatch(/^SF-/);
  });
});
