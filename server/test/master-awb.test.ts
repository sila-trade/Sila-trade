import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { awbSlip, runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// (audit DR-10, its proof test moved here) the master air waybill number a waybill names, which the declaration sheet carries beside the house one
// (OD-79), is never checked against its IATA check digit: neither on the form (awbSlip is shown only for the number of an
// air waybill) nor by the transport references check.
const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const f = (id: string) => st.shipments.find((x) => x.id === id)!;
describe("DR-10 the master air waybill's check digit", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); });
  it("a master number that fails its check digit is said, as the waybill's own is", () => {
    expect(awbSlip("176-12345670")).toBeDefined(); // the rule exists: 1234567 mod 7 is 5, not 0
    const id = COMMANDS.createShipment(st, importer, { mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport", payment: "open", share: true,
      etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["940542000000"] }) as string;
    FORM.submitDocument(st, supplier, id, f(id).checklist.find((i) => i.type === "AWB")!.key, { name: "AWB.pdf", size: 1000 }, "link", undefined,
      { number: "176-12345675", masterNo: "176-12345670", consignee: "gulf" });
    const refs = runChecks(st, f(id)).find((c) => c.key === "references");
    expect(Object.values(st.docs).find((d) => d.type === "AWB" && d.shipment === id)?.masterNo).toBe("176-12345670");
    // today: pass, "Air waybill 176-12345675: check digits hold", the master number not looked at
    expect(refs?.detail.en).toContain("12345670");
  });
});
