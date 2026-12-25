import { describe, expect, it } from "vitest";
import { readWithRules } from "../src/reader/rules";
import { PDFDocument, StandardFonts } from "pdf-lib";

// Simulation SIM-S2-204. What was wrong: a GCC certificate of origin's producer box, the name over two lines as Sila's
// own vas-14 pack prints it ("Al-Yamamah Plastic" over "Industries Factory"), was read sure as "Al-Yamamah Plastic":
// the name's second line was joined only when it was a legal form ("Co.", "W.L.L."), and the name cut short was put at
// 0.9, for the sender to sign as read.
async function pdf(puts: { x: number; y: number; s: string; size?: number }[]) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
  for (const x of puts) p.drawText(x.s, { x: x.x, y: 842 - x.y, size: x.size ?? 9, font: f });
  return Buffer.from(await d.save());
}
const row = (y: number, cells: [number, string][]) => cells.map(([x, s]) => ({ x, y, s }));
const coo = (second: string, third = "") => pdf([
  { x: 83, y: 50, s: "Ministry of Industry and Mineral Resources", size: 12 },
  { x: 83, y: 66, s: "Certificate of origin for national products of the GCC states" },
  ...row(120, [[48, "Certificate no."], [250, "Date of issue"]]),
  ...row(134, [[48, "RC-GCC-26-31544"], [250, "2027-01-06"]]),
  ...row(160, [[48, "Exporter"], [175, "Producer"], [304, "Consignee"]]),
  ...row(172, [[48, "Fawaz & co"], [175, "Al-Yamamah Plastic"], [304, "Vas & co"]]),
  ...row(184, [[48, "Al Sulay Industrial Area,"], [175, second], [304, "Al-Rai Industrial Area,"]]),
  ...(third ? row(196, [[48, "Street 112"], [175, third], [304, "Kuwait"]]) : []),
]);

describe("SIM-S2-204 a producer's name over two lines", () => {
  it("the second line of the name is part of it", async () => {
    const { reading: r } = await readWithRules("COO", await coo("Industries Factory"));
    expect(r.producerName?.value).toBe("Al-Yamamah Plastic Industries Factory");
  });
  it("a name whose bracket the line broke inside is left for the sender", async () => {
    const { reading: r } = await readWithRules("COO", await coo("Industries Factory)", "Riyadh, Saudi Arabia").then(() => pdf([
      ...row(160, [[48, "Exporter"], [175, "Producer"], [304, "Consignee"]]),
      ...row(172, [[48, "Fawaz & co"], [175, "Eastern Furniture (Eastern"], [304, "Vas & co"]]),
      ...row(184, [[48, "Riyadh"], [175, "Furniture Factory)"], [304, "Kuwait"]]),
    ])));
    expect(r.producerName?.confidence ?? 0).toBeLessThan(0.9);
  });
  it("an address under the name is not", async () => {
    const { reading: r } = await readWithRules("COO", await coo("Second Industrial City, Street 41", "Riyadh, Saudi Arabia"));
    expect(r.producerName?.value).toBe("Al-Yamamah Plastic");
  });
});
