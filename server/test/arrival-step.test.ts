import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { stepsOf } from "@core/process";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A road file under a credit has no document of its own for the goods' arrival: its step is the act table's, the bank's
// release of goods consigned to it, and is dated by the arrival as any file's (run C17: "Arrival at the border, by Qibla
// Bank" with no day, the goods in and released on 4 Oct).

const DAY = 86_400_000, AT = Date.parse("2026-10-01T09:00:00.000Z");
const iso = (t: number) => new Date(t).toISOString();
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => AT }); st = seed(iso(AT)); });

describe("the arrival step with no document of its own", () => {
  it("is dated by the arrival where the act table has it", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "SA", post: "nuwaiseeb", exporter: "ningbo", currency: "USD", incoterm: "DAP Shuwaikh",
      codes: ["040120910000"], share: true, broker: "mirqab", payment: "lc", etd: iso(AT + 2 * DAY), eta: iso(AT + 3 * DAY) } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    const arrival = stepsOf(s, AT, true, [], st.docs, new Map([["arrival", "done"]])).find((x) => x.key === "arrival");
    expect(arrival?.when).toBe(s.eta);
  });
});
