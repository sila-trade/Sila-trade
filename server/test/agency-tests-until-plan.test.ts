import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { testsOwed } from "@core/conformity";
import { resetEnv, setEnv } from "@core/env";
import { atCustoms } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit AG-05, its proof test moved here. What was wrong: OD-56 (OWNER-ANSWERS, decided by the audit): the importer and its broker read PAFN's sampling line ("PAFN takes
// samples from this shipment and holds the food until the results"), as they act on it. It comes from conformity.ts
// testsOwed, which leaves out every body whose desk is on Sila (deskOn); the importer's agencies card (agency.tsx
// AgenciesCard) then shows that body's own side only on a file that reached customs (atCustoms). On 7f1b7a95, with PAFN's
// desk acting, a first import of beef the importer hasn't sent to customs carries no word of PAFN's samples or hold.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const beef = () => COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", payment: "open",
  billKind: "paper", codes: ["020110000001"], share: false, broker: "mirqab", etd: "2026-11-10T09:00:00.000Z", eta: "2026-11-30T09:00:00.000Z" } as never) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const sampling = /\(PAFN\): Samples for the lab/;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("AG-05 PAFN's sampling line once its desk acts", () => {
  it("is read by the importer and its broker whether or not the file reached PAFN", () => {
    setEnv({ now: () => Date.parse(AT) });
    const off = beef();
    expect(testsOwed(st, file(off)).some((t) => sampling.test(t.en))).toBe(true);
    resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT), agencyDesks: { pafn: "act" } });
    const on = beef();
    // (not at customs: the agencies card shows no desk's side on it)
    expect(atCustoms(file(on))).toBe(false);
    expect(file(on).agencies).toBeUndefined();
    expect(testsOwed(st, file(on)).map((t) => t.en), "the line the importer and broker read").toEqual(expect.arrayContaining([expect.stringMatching(sampling)]));
  });
});
