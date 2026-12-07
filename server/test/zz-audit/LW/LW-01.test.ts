import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// LW-01. Law 21/1964 (the Unified Law for the Boycott of Israel), Art. 2: goods "re-shipped from Israel" are deemed
// Israeli, whether they come from Israel directly or indirectly; Art. 1: no agreement with persons resident in Israel.
// Sila bars only a file whose stated origin is Israel (engine.ts barredOrigin reads the origin country alone): cotton
// fabric of Chinese origin loaded at Haifa, or bought from a supplier in Israel, opens and passes as any other file.
// Each test fails on 7f1b7a95.

const AT = "2026-12-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });
const open = (x: Record<string, unknown>) => {
  try { return COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["520821000000"], payment: "open", billKind: "swb", share: false, ...x } as never) as string; }
  catch (e) { return `refused:${(e as { code?: string }).code}`; }
};
const barred = (id: string) => id === "refused:prohibited" || runChecks(st, st.shipments.find((s) => s.id === id)!).some((c) => c.ban);

describe("LW-01 the boycott law reaches goods re-shipped from Israel and suppliers in Israel", () => {
  it("control: goods of Israeli origin are refused at opening (holds today)", () => {
    expect(open({ country: "IL" })).toBe("refused:prohibited");
  });
  it("goods of another origin loaded at Haifa (shipped from Israel) are barred", () => {
    expect(barred(open({ country: "CN", from: "IL", locode: "ILHFA" }))).toBe(true);
  });
  it("goods bought from a supplier established in Israel are barred", () => {
    const il = COMMANDS.inviteOrg(st, imp, "Haifa Trading", "IL", "sales@example.com");
    expect(barred(open({ country: "CN", exporter: il }))).toBe(true);
  });
});
