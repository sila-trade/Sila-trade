import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Chargers on List (2) of the Gulf low-voltage regulation (audit DOP-09): PAI's list names "plugs, socket outlets,
// adaptors, cord extension sets and chargers" (category 12). Kuwait's 2025 tariff splits chargers into lines of their
// own: for mobile phones and tablets (8504.40.11), for laptop computers (8504.40.12), for dry batteries (8504.40.13).
// Each asks the Gulf type-examination certificate.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const asks = (code: string) => {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
    incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false } as never) as string;
  return st.shipments.find((s) => s.id === id)!.checklist.map((i) => i.type);
};

describe("chargers ask the G-mark certificate", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("for mobile phones and tablets, and for laptops: asked, as for dry batteries", () => {
    expect(asks("850440110000")).toContain("GTEC");
    expect(asks("850440120000")).toContain("GTEC");
    expect(asks("850440130000")).toContain("GTEC");
  });

  it("a desktop computer's power supply, not a charger: not asked", () => {
    expect(asks("850440140000")).not.toContain("GTEC");
  });
});
