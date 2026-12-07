import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// LW-05. The UN Security Council's ban on charcoal from Somalia (Res. 2036 (2012) para. 22, as Sila cites it with its
// renewal) admits no condition the goods can meet: wood charcoal (4402) of Somali origin, shipped from Somalia, is barred
// outright. Sila lists it only among "conditions" (state warn, no ban), so nothing stops the broker's approval (the owner,
// OD-04/OD-05: a full ban stops it). Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });
const open = (country: string, from?: string) => {
  try { return COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country, ...(from ? { from } : {}), post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["440290000001"], payment: "open", billKind: "swb", share: false } as never) as string; }
  catch (e) { return `refused:${(e as { code?: string }).code}`; }
};

describe("LW-05 Somali charcoal is a full ban", () => {
  it("charcoal of Somali origin shipped from Somalia is refused or held as a ban, not only named as a condition", () => {
    const id = open("SO");
    const held = id === "refused:prohibited" || runChecks(st, st.shipments.find((s) => s.id === id)!).some((c) => c.ban);
    expect(held).toBe(true);
  });
});
