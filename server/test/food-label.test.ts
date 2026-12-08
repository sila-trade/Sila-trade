import { beforeAll, describe, expect, it } from "vitest";
import { requirementsAt } from "@core/regulation";
import { lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit LW-06, its proof test moved here) PAFN Resolution 6/2023 Art. 12: food must carry a label that meets the technical regulations and standards
// (GSO 9: in Arabic), written by the maker abroad before the food enters Kuwait; Art. 17: no release before the label is
// checked; Arts. 41-42: food that fails is re-exported or destroyed. Sila's registry names the label only among the
// tests PAFN's inspector makes at the border (regulation/tests.ts LABEL); no requirement asks the supplier, before
// shipping, to label the food so, and none cites Art. 12. Fails on 7f1b7a95.

describe("LW-06 the food label is the supplier's before shipping", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("biscuits (1905) bring in a PAFN requirement on the label, due before shipment, citing Resolution 6/2023 Art. 12", () => {
    const code = "190531000000";
    const t = lineOf(code)!;
    expect(t.agencies).toContain(2);
    const brought = requirementsAt("pafn", [{ code, agencies: t.agencies, prohibited: [] }], { originGroup: "other", origin: "TR", mode: "sea" });
    const label = brought.find(({ r }) => r.cite.some((c) => c.law === "pafn-res-6-2023" && c.art === "12"));
    expect(label, "no requirement cites PAFN Resolution 6/2023 Art. 12").toBeTruthy();
    expect(["before-shipment", "before-import"]).toContain(label!.r.stage);
    expect(label!.r.by).toBe("exporter");
  });
});
