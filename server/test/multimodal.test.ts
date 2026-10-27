import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { billOn } from "@core/catalog";
import { bankDocsFor } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { originalsOwed } from "@core/originals";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// One multimodal transport document (docs/build/WORKFLOW-GAPS.md §5.2, row 14): goods from China by sea to Dammam, then
// by truck to Kuwait's border at Nuwaiseeb, under one multimodal bill of lading the forwarder issues at origin (FIATA
// FBL; UCP 600 Art. 19). It is the road file's transport document in place of the road consignment note, and a document
// of title: its originals go by courier or through the banks, not with the truck.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (more: Partial<NewShipment> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "land", country: "CN", post: "nuwaiseeb", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait",
  codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", multimodal: true, etd: "2026-10-05", eta: "2026-11-02", ...more,
} as NewShipment) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

describe("one multimodal bill from origin", () => {
  it("is the road file's transport document in place of the road consignment note", () => {
    const id = open();
    expect(file(id).multimodal).toBe(true);
    expect(item(id, "FBL")).toMatchObject({ owner: "ningbo" });
    expect(item(id, "CMR")).toBeUndefined();
    expect(billOn(file(id)).en).toBe("multimodal bill of lading");
    // a road file under the truck's own consignment note keeps it
    const r = open({ multimodal: false, country: "SA", exporter: "najd" });
    expect(item(r, "CMR")).toBeDefined();
    expect(item(r, "FBL")).toBeUndefined();
    // and only a file arriving by road takes one
    expect(() => open({ mode: "sea", post: "shuwaikh", billKind: "paper", incoterm: "CIF Shuwaikh" })).toThrow(expect.objectContaining({ code: "multimodal_road" }));
  });

  it("is a document of title: its originals go by courier, or through the banks under a credit", () => {
    const id = open();
    const fbl = item(id, "FBL")!;
    COMMANDS.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, fbl.key, pdf("fbl"), "link", undefined,
      { number: "FBL-26-0412", date: "2026-10-06", consignee: "gulf", vessel: "Maersk Dammam", voyage: "642W", plate: "SA 4417", grossKg: 3200, packages: 120 });
    expect(file(id).refs.bl).toBe("FBL-26-0412");
    expect(originalsOwed(st, file(id))).toMatchObject({ bills: true, how: "courier", to: "gulf" });
    // under a credit, the multimodal bill is the transport document it calls for
    const lc = open({ payment: "lc" });
    expect(bankDocsFor(file(lc))).toContain("FBL");
    expect(bankDocsFor(file(lc))).not.toContain("CMR");
  });
});
