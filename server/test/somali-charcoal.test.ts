import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Charcoal from Somalia (audit EAA-04): the UN Security Council's ban binds every Member State, Kuwait included, to
// prevent the direct or indirect import of charcoal from Somalia, whether or not it originated there (resolution 2036
// (2012), para. 22, renewed by resolution 2776 (2025), para. 14). Sila names it among the conditions the law sets on
// the goods, with the resolutions, for the broker and customs; customs decides.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

function file(code: string, country: string, from?: string): Shipment {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD",
    incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  if (from) s.origin.from = from;
  return s;
}
const said = (s: Shipment) => runChecks(st, s).find((c) => c.key === "conditions");
const CHARCOAL = "440290000001", BAMBOO = "440210000001", TEA = "090230100000";

describe("charcoal from Somalia", () => {
  it("of Somali origin: named among the conditions, with the resolutions", () => {
    const c = said(file(CHARCOAL, "SO"))!;
    expect(c.state).toBe("warn");
    expect(c.ban).toBeFalsy();
    expect(c.detail.en).toContain("Charcoal from Somalia may not be imported, whether or not it originated there");
    expect(c.detail.en).toMatch(/2036 \(2012\)/);
    expect(c.detail.en).toMatch(/2776 \(2025\)/);
  });

  it("of another origin, shipped from Somalia: named too", () => {
    expect(said(file(BAMBOO, "IN", "SO"))?.detail.en).toContain("Charcoal from Somalia");
  });

  it("neither of Somali origin nor shipped from there, or not charcoal: not named", () => {
    expect(said(file(CHARCOAL, "IN"))?.detail.en ?? "").not.toContain("Somalia");
    expect(said(file(TEA, "SO"))?.detail.en ?? "").not.toContain("Charcoal");
  });
});
