import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { extrasFor } from "@core/library";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The importer adds any document of the library it holds, under its name (Sila's specification, research/22 section 4,
// F1-IMP-066; audit RUN-004: the dialog offered four types, and a weight certificate could only go in as "Other
// document"). Not what starts another party's step, what a Kuwaiti agency decides in its own system, or what a carrier,
// a bank, customs or a registry issues.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

const offered = (id: string, role: "importer" | "exporter") => {
  const s = st.shipments.find((x) => x.id === id)!;
  return { s, types: extrasFor(s, role, Date.parse(AT)).map((e) => e.type) };
};

describe("the importer adds a document of the library", () => {
  it("is offered the trade papers it holds, each under its own name", () => {
    const { s, types } = offered("SF-26-0398", "importer");
    const listed = new Set(s.checklist.map((i) => i.type));
    for (const t of ["WEIGHT", "CONTRACT", "WARRANTY", "CHARTER", "INSPECTION"] as const) if (!listed.has(t)) expect(types).toContain(t);
    if (!listed.has("COO")) expect(types).toContain("COO");
  });

  it("is not offered what another party starts or issues", () => {
    const { types } = offered("SF-26-0398", "importer");
    for (const t of ["INV", "PL", "PROFORMA", "ORSP", "BENCERT", "FOOD", "PAAF", "MOH", "BL", "AWB", "DO", "LC", "SETTLE", "CR", "DECL", "RELEASE"]) expect(types).not.toContain(t);
  });

  it("the supplier's list is its own, as before", () => {
    const { types } = offered("SF-26-0398", "exporter");
    expect(types).not.toContain("PO");
    expect(types).not.toContain("CLAIM");
  });
});
