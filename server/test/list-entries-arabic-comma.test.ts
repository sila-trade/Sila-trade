import { describe, expect, it } from "vitest";
import { recheck } from "@core/engine";
import { resetEnv } from "@core/env";
import { listEntries } from "@core/entry-rules";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { scenarioState } from "../src/core/fixtures";

// Simulation SIM-S2-208: a Saudi health certificate prints its batches with the Arabic comma ("QS-2610-S، QS-2610-K");
// the supplier typed them as printed, the form kept them as one batch, and the certificate went back for correction as
// naming a batch not on the packing list while leaving out both of the packing list's.
describe("a list typed with the Arabic comma", () => {
  it("is split at the Arabic comma and semicolon, as at the Latin ones", () => {
    expect(listEntries("QS-2610-S، QS-2610-K")).toEqual(["QS-2610-S", "QS-2610-K"]);
    expect(listEntries("JD-AX5400؛ JD-AP3000")).toEqual(["JD-AX5400", "JD-AP3000"]);
    expect(listEntries("A-1, B-2;C-3\nD-4،")).toEqual(["A-1", "B-2", "C-3", "D-4"]);
  });
  it("a health certificate naming the packing list's batches with the Arabic comma passes", () => {
    resetEnv(); installServerEnv(); loadTariffFile(tariffPath());
    const st = scenarioState("demo", "2026-11-24T09:00:00.000Z");
    const s = st.shipments.find((x) => x.id === "SF-26-0418")!;
    const pl = st.docs[s.checklist.find((i) => i.type === "PL")!.doc!];
    // (two batches on the packing list, each its own line)
    const one = pl.lines![0];
    pl.lines = [{ ...one, batch: "PL-B-1" }, { ...one, batch: "PL-B-2" }];
    expect(pl.lines.length).toBe(2);
    const typed = pl.lines!.map((l) => l.batch).join("، ");
    st.docs["D-HC-T"] = { id: "D-HC-T", type: "HEALTH", number: "HC-1", date: "2026-10-17", submittedBy: s.exporter, at: "2026-10-17T08:00:00Z", covers: { batches: listEntries(typed) } } as never;
    const row = s.checklist.find((i) => i.type === "HEALTH");
    if (row) Object.assign(row, { state: "submitted", doc: "D-HC-T" });
    else s.checklist.push({ id: "it-hc", type: "HEALTH", owner: "exporter", state: "submitted", doc: "D-HC-T" } as never);
    s.etd = "2026-10-18";
    recheck(st, s);
    expect(s.checks.find((x) => x.key === "certificate-goods")?.state).toBe("pass");
    expect(s.checklist.find((i) => i.type === "HEALTH")?.state).not.toBe("needs_correction");
  });
});
