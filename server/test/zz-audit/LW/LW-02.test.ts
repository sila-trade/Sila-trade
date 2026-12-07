import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// LW-02. The UN Security Council binds every Member State to prohibit the procurement from the DPRK of, among others,
// textiles (Res. 2375 (2017); its paragraph number to verify), seafood (Res. 2371 (2017) para. 9), iron and iron ore (Res. 2371 para. 8), and
// food and agricultural products (HS 07, 08, 12), machinery (84), electrical equipment (85), earth and stone (25), wood
// (44) and vessels (89) (Res. 2397 (2017) para. 6). Sila holds no measure on North Korean origin: such files open and
// show no ban and no condition. Fails on 7f1b7a95.

const AT = "2026-12-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });
const open = (code: string, country = "KP") => {
  try { return COMMANDS.createShipment(st, imp, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false } as never) as string; }
  catch (e) { return `refused:${(e as { code?: string }).code}`; }
};
const barred = (id: string) => id === "refused:prohibited" || runChecks(st, st.shipments.find((s) => s.id === id)!).some((c) => c.ban);

describe("LW-02 goods the UN bars from North Korea", () => {
  const cases: [string, string][] = [
    ["cotton T-shirts (Res. 2375 (2017), textiles)", "610910000001"],
    ["shrimps (Res. 2371 para. 9)", "030617000000"],
    ["iron ore (Res. 2371 para. 8)", "260111000001"],
    ["engines, HS 84 (Res. 2397 para. 6)", "840734100000"],
  ];
  for (const [what, code] of cases) it(`${what} of North Korean origin are barred`, () => expect(barred(open(code))).toBe(true));
  it("control: the same T-shirts of Chinese origin are not", () => expect(barred(open("610910000001", "CN"))).toBe(false));
});
