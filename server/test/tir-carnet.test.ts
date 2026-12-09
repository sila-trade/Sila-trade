import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { CARRIAGE_TYPES, entryKind } from "@core/catalog";
import { docFields, TRANSPORT } from "@core/doc-fields";
import { readWithRules } from "../src/reader/rules";

// A TIR carnet is a customs transit document under guarantee, the haulier its holder (TIR Convention 1975, Annex 1),
// not a document of carriage (audit DOC-010: it was in the road group with the CMR note, so its form asked a consignee,
// a freight and an arrival, and its reader read it as a transport document).

type Put = { x: number; y: number; s: string; size?: number };
async function pdf(puts: Put[]) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
  for (const x of puts) p.drawText(x.s, { x: x.x, y: 842 - x.y, size: x.size ?? 9, font: f });
  return Buffer.from(await d.save());
}
const row = (y: number, cells: [number, string][]): Put[] => cells.map(([x, s]) => ({ x, y, s }));

describe("a TIR carnet", () => {
  it("is a transit document of its own, not a document of carriage", () => {
    expect(entryKind("TIR")).toBe("transit");
    expect(entryKind("CMR")).toBe("transport");
    expect(TRANSPORT).not.toContain("TIR");
    expect(CARRIAGE_TYPES).not.toContain("TIR");
  });

  it("asks its holder, vehicle, seals and customs offices, never a consignee or an arrival", () => {
    const keys = docFields("TIR").map((r) => r.key);
    for (const k of ["number", "issuingBody", "haulier", "validUntil", "plate", "seals", "pol", "pod", "packages", "grossKg"]) expect(keys).toContain(k);
    for (const k of ["consignee", "eta", "freight", "onBoard", "vessel", "originals"]) expect(keys).not.toContain(k);
    // a road note keeps its own
    expect(docFields("CMR").map((r) => r.key)).toContain("consignee");
  });

  it("is read by its own boxes", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "TIR CARNET", size: 16 },
      ...row(90, [[48, "Carnet no."], [300, "Issuing association"]]), ...row(104, [[48, "XC 71234567"], [300, "Turkish Union of Chambers (TOBB)"]]),
      ...row(130, [[48, "Holder"], [300, "Seals affixed"]]), ...row(144, [[48, "Anadolu Lojistik A.S. TUR/012/3456"], [300, "2 seals TR-55120, TR-55121"]]),
      ...row(170, [[48, "Valid until"], [300, "Truck plate"]]), ...row(184, [[48, "31 December 2026"], [300, "34 ABC 123"]]),
    ]);
    const { reading } = await readWithRules("TIR", bytes);
    expect(reading.number?.value).toBe("XC 71234567");
    expect(reading.haulier?.value).toMatch(/^Anadolu Lojistik/);
    expect(reading.seals?.value).toMatch(/TR-55120/);
    expect(reading.validUntil?.value).toBe("2026-12-31");
    expect(reading.consigneeName).toBeUndefined();
  });
});
