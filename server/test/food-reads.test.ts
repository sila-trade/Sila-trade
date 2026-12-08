import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { readWithRules } from "../src/reader/rules";

// A health certificate's weights, each by its own label (audit DOC-007). PAFN Resolution 6/2023 Art. 19 asks the
// total weight: a certificate printing "Gross weight 18,450 kg" before "Net weight 18,000 kg" was read as 18,450 net.
async function pdf(lines: string[]) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
  lines.forEach((s, i) => p.drawText(s, { x: 48, y: 792 - i * 18, size: 10, font: f }));
  return Buffer.from(await d.save());
}

describe("DOC-007 a health certificate's weights", () => {
  it("reads the net as net and the gross as gross, when the gross is printed first", async () => {
    const { reading } = await readWithRules("HEALTH", await pdf(["Veterinary health certificate", "Certificate no. HC-77", "Date: 15/11/2026",
      "Gross weight 18,450 kg Net weight 18,000 kg", "Packages: 1,200 cartons"]));
    expect(reading.covers?.netKg?.value).toBe(18000);
    expect(reading.covers?.grossKg?.value).toBe(18450);
  });

  it("reads a weight written after its figure, '18,000 kg net'", async () => {
    const { reading } = await readWithRules("HEALTH", await pdf(["Health certificate", "Certificate no. HC-78", "1,200 cartons, 18,000 kg net, 18,450 kg gross"]));
    expect(reading.covers?.netKg?.value).toBe(18000);
    expect(reading.covers?.grossKg?.value).toBe(18450);
  });

  it("reads only the gross where that is all it states", async () => {
    const { reading } = await readWithRules("HEALTH", await pdf(["Health certificate", "Certificate no. HC-79", "Total gross weight: 9,600 kg"]));
    expect(reading.covers?.netKg).toBeUndefined();
    expect(reading.covers?.grossKg?.value).toBe(9600);
  });
});

describe("DOC-008 a food packing list's package size and container per item", () => {
  it("reads both columns where the list prints them", async () => {
    const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
    const put = (x: number, y: number, s: string) => p.drawText(s, { x, y: 842 - y, size: 9, font: f });
    put(48, 50, "Packing list"); put(48, 70, "Packing list no. PL-88"); put(300, 70, "Date: 10/11/2026");
    const cols = [48, 170, 240, 310, 400, 460];
    ["Description", "Batch", "Pack size", "Container", "Cartons", "Net weight"].forEach((h, i) => put(cols[i], 120, h));
    [["Frozen chicken cuts", "B-1", "10 x 1 kg", "MSKU1234565", "1000", "10,000 kg"], ["Frozen chicken wings", "B-2", "12 x 1 kg", "TGHU1234560", "800", "9,600 kg"]]
      .forEach((r, j) => r.forEach((s, i) => put(cols[i], 136 + j * 16, s)));
    const { reading } = await readWithRules("PL", Buffer.from(await d.save()));
    expect(reading.lines?.map((l) => [l.packSize?.value, l.container?.value])).toEqual([["10 x 1 kg", "MSKU1234565"], ["12 x 1 kg", "TGHU1234560"]]);
  });
});

describe("DOC-009 a medical or cosmetic invoice's local agent", () => {
  it("reads the agent or distributor the invoice names", async () => {
    const { reading } = await readWithRules("INV", await pdf(["Commercial invoice", "Invoice no. INV-5501", "Date: 10/11/2026", "Manufacturer: Riyadh Pharma Co", "Local agent: Al-Shifa Medical Co", "Total USD 12,000.00"]));
    expect(reading.agentName?.value).toBe("Al-Shifa Medical Co");
  });
});
