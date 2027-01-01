import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { billOn, docOn } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Bulk on a chartered vessel (docs/build/WORKFLOW-GAPS.md §5.2, row 13): grain, cement or steel carried in bulk, under
// a charter party bill of lading (UCP 600 Art. 22) on paper, with no containers. The seller's weight certificate (draft
// survey or weighbridge) stands in for a packing list. Under a credit, the bill says it is subject to a charter party;
// the banks don't examine the charter party itself.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const open = (more: Partial<NewShipment> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuaiba", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuaiba",
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", bulk: true, etd: "2026-10-10", eta: "2026-10-30", ...more,
} as NewShipment) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); st.orgs.qibla = { ...st.orgs.qibla, member: true }; });

describe("bulk on a chartered vessel", () => {
  it("travels under a charter party bill of lading, with the seller's weight certificate instead of a packing list", () => {
    const id = open();
    const s = file(id);
    expect(s.bulk).toBe(true);
    expect(item(id, "BL")?.label.en).toBe("Charter party bill of lading");
    expect(docOn(s, "BL", "short").en).toBe("Charter party B/L");
    expect(billOn(s).en).toBe("charter party bill of lading");
    expect(item(id, "PL")).toBeUndefined();
    expect(item(id, "WEIGHT")).toMatchObject({ owner: "ningbo" });
    // packed goods in containers keep their packing list
    const p = open({ bulk: false });
    expect(item(p, "PL")).toBeDefined();
    expect(item(p, "WEIGHT")).toBeUndefined();
  });

  it("goes by sea, on the bill the parties agreed: a charter party bill, a sea waybill or an eBL (UCP 600 Art. 22)", () => {
    for (const billKind of ["swb", "ebl"] as const) {
      const x = open({ billKind });
      expect(file(x).bulk).toBe(true);
      expect(item(x, "WEIGHT")).toBeDefined();
    }
    expect(() => open({ mode: "air", billKind: undefined, post: "airport", incoterm: "CPT Kuwait" })).toThrow(expect.objectContaining({ code: "bulk_sea" }));
    const id = open();
    COMMANDS.correctDetails(st, imp, id, { billKind: "swb" });
    expect(file(id).bulk).toBe(true);
  });
});
