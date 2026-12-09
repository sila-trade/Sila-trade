import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { placeOn } from "@core/places";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A code carriers print for a Chinese port (CNNGB, CNSHA, CNTAO, CNXMN, CNDLC, CNSZX) is the port by sea and road, and
// UN/LOCODE's airport only by air (places.ts placeOn, CARRIER_PORTS; the owner, 8 November). Audit RL-04: the file's
// opening read the code through a second lookup that knew no carriage (placeOf), so a sea file opened at CNNGB left
// from "Ningbo Lishe International Airport" while its sea waybill read "Ningbo". That lookup is gone: a place a file
// names from a code is read by its carriage, as it opens and as its delivery terms are corrected.

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
const open = (mode: "sea" | "air", locode: string) => {
  const id = COMMANDS.createShipment(st, imp, { mode, country: "CN", locode, post: mode === "air" ? "airport" : "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: mode === "air" ? "FCA" : "FOB", codes: ["520821000000"], payment: "open", billKind: mode === "air" ? undefined : "swb", share: false } as never) as string;
  return st.shipments.find((s) => s.id === id)!;
};

describe("a sea file opened at a carrier's code for a Chinese port names the port", () => {
  for (const code of ["CNNGB", "CNSHA"]) it(`${code} by sea: the place is the port the documents name, ${placeOn(code, false)?.name}`, () => {
    expect(open("sea", code).origin.place?.en).toBe(placeOn(code, false)!.name);
  });
  it("by air the same code stays the airport (control)", () => expect(open("air", "CNSHA").origin.place?.en).toMatch(/Airport/));
});
