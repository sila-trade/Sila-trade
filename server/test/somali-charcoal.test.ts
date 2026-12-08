import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Charcoal from Somalia (audit EAA-04): the UN Security Council's ban binds every Member State, Kuwait included, to
// prevent the direct or indirect import of charcoal from Somalia, whether or not it originated there (resolution 2036
// (2012), para. 22, reaffirmed by resolutions 2776 (2025) and 2806 (2025), para. 14). A full ban (the owner, 7 December;
// audit LW-05): no file opens for it, and one whose goods turn out to be shipped from Somalia is held.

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
const CHARCOAL = "440290000001", BAMBOO = "440210000001", TEA = "090230100000";

const opening = (code: string, country: string) => { try { return file(code, country); } catch (e) { return (e as { code?: string }).code; } };
const origin = (s: Shipment) => runChecks(st, s).find((c) => c.key === "origin");

describe("charcoal from Somalia", () => {
  it("of Somali origin: no file opens for it", () => {
    expect(opening(CHARCOAL, "SO")).toBe("prohibited");
  });

  it("of another origin, shipped from Somalia: held by a ban that names the resolutions", () => {
    const c = origin(file(BAMBOO, "IN", "SO"))!;
    expect([c.state, c.ban]).toEqual(["fail", true]);
    expect(c.detail.en).toContain("Charcoal from Somalia may not be imported, whether or not it originated there");
    expect(c.detail.en).toMatch(/2036 \(2012\)/);
    expect(c.detail.en).toMatch(/2806 \(2025\)/);
  });

  it("neither of Somali origin nor shipped from there, or not charcoal: no ban", () => {
    expect(origin(file(CHARCOAL, "IN"))?.ban).toBeFalsy();
    expect(origin(file(TEA, "SO"))?.ban).toBeFalsy();
  });
});
