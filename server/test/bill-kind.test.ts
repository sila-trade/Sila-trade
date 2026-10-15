import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// By sea, the bill of lading is what the buyer and seller agreed in their contract: paper or a sea waybill. The importer
// records it when it opens the file (nothing is assumed) and may change it until the bill is in; the line or forwarder
// uploads the bill as it issued it, never made in Sila (carriers.test.ts).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const fwd = { org: "wafra", person: "p-bader" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const bill = (id: string) => file(id).checklist.find((i) => i.type === "BL" || i.type === "EBL")!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "open", ...more,
}) as string;
// the forwarder uploads its house bill as it issued it
const uploaded = (id: string) => COMMANDS.submitDocument(st, fwd, id, bill(id).key, { name: "bl.pdf", size: 1000 }, "member",
  { dates: { etd: "2026-09-30T06:00:00.000Z", eta: "2026-10-20T06:00:00.000Z" } }, { number: "WAF-26-0042" });

describe("the bill of lading the buyer and seller agreed", () => {
  it("is recorded when the file opens, never assumed, and only by sea", () => {
    expect(file(open({ billKind: "paper" })).billKind).toBe("paper");
    expect(file(open()).billKind).toBeUndefined();
    expect(() => open({ mode: "air", billKind: "paper" })).toThrow(expect.objectContaining({ code: "not_by_sea" }));
  });

  it("a sea waybill is called what it is on the file", () => {
    expect(bill(open({ billKind: "swb" })).label.en).toBe("Sea waybill");
    expect(bill(open({ billKind: "paper" })).label.en).toBe("Bill of lading");
  });

  it("the importer changes it until the bill is in; everyone on the file is told", () => {
    const id = open({ billKind: "paper" });
    COMMANDS.correctDetails(st, imp, id, { billKind: "swb" });
    expect(file(id).billKind).toBe("swb");
    expect(bill(id).label.en).toBe("Sea waybill");
    expect(file(id).events.some((e) => /Details corrected: transport document/.test(e.action.en))).toBe(true);
    COMMANDS.correctDetails(st, imp, id, { billKind: "paper" });
    uploaded(id);
    expect(() => COMMANDS.correctDetails(st, imp, id, { billKind: "swb" })).toThrow(expect.objectContaining({ code: "bill_in" }));
  });

  it("a paper bill's originals travel by courier unless the banks are paid through", () => {
    const id = open({ billKind: "paper" });
    uploaded(id);
    expect(file(id).originals).toEqual({ how: "courier" });
    const sw = open({ billKind: "swb" });
    uploaded(sw);
    expect(file(sw).originals).toBeUndefined();
  });
});
