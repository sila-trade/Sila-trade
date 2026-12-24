import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { reusedOn } from "@core/engine";
import type { Doc, Shipment, State } from "@core/types";

// Audit R3-4-008: a carrier's bill or air waybill number on another importer's file from another supplier is the same
// paper. Sila records the supplier who sent a bill as its sender, never the carrier, so the carrier is read from what the
// bill states: an air waybill's number (its prefix names the airline), a bill's vessel and voyage, a road note's truck.
const AT = "2026-12-24T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); setEnv({ fabricate: false }); });

/** a file of the demo with a transport document of its own, and another importer's file from another supplier with a copy */
function twoFiles(type: Doc["type"], said: Partial<Doc>, copy: Partial<Doc> = said) {
  const a = st.shipments.find((s) => !s.cancelled && st.shipments.some((o) => !o.cancelled && o.importer !== s.importer && o.exporter !== s.exporter))!;
  const other = st.shipments.find((o) => o !== a && !o.cancelled && o.importer !== a.importer && o.exporter !== a.exporter)!;
  const put = (s: Shipment, id: string, at: string, d: Partial<Doc>) => {
    st.docs[id] = { id, type, number: "MEDU1234567", at, date: at, version: 1, issuer: s.exporter, submittedBy: s.exporter, person: "", fingerprint: id, shipment: s.id, ...d } as Doc;
    s.docs.push(id);
    s.checklist.push({ key: `T-${id}`, type, label: { en: type, ar: type }, owner: s.exporter, due: "before_arrival", state: "submitted", doc: id } as never);
  };
  put(a, "R-1", "2026-12-01T09:00:00.000Z", said);
  put(other, "R-2", "2026-12-02T09:00:00.000Z", copy);
  return { a, other };
}

describe("a transport document's number on another importer's file from another supplier", () => {
  it("a bill of the same vessel and voyage is the same bill", () => {
    const { other } = twoFiles("BL", { vessel: "MSC AURORA", voyage: "AR241E" });
    expect(reusedOn(st, other).map((x) => x.doc.id)).toContain("R-2");
  });
  it("an air waybill's number is its airline's: the same number is the same waybill", () => {
    const { other } = twoFiles("AWB", { number: "176-10000071" });
    expect(reusedOn(st, other).map((x) => x.doc.id)).toContain("R-2");
  });
  it("a bill of another vessel or voyage, as a forwarder's house bill numbered as another's, is another bill", () => {
    const { other } = twoFiles("BL", { vessel: "MSC AURORA", voyage: "AR241E" }, { vessel: "MAERSK KOWLOON", voyage: "312W" });
    expect(reusedOn(st, other).map((x) => x.doc.id)).not.toContain("R-2");
  });
});
