import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Run C9 (14 December): Al-Sour Insurance, asked for its certificate by the importer, is shown nothing of the seller,
// and its file card read "—" where the seller's name goes. The side reads its place alone.
describe("a side of the shipment whose company a party is not shown", () => {
  it("shows the place, never a dash for the name", () => {
    expect(readFileSync(new URL("../../web/src/components/sila/bits.tsx", import.meta.url), "utf8")).toMatch(/\{o && <div className="flex min-w-0 items-start gap-1 text-\[12\.5px\]/);
  });
});

// Run C10 (14 December): Pompe Adriatiche's home read "Your shipments to Kuwait": the product is never framed as one
// country's, and a heading needs none.
describe("a trading company's home heading", () => {
  it("names no country", () => {
    const ui = readFileSync(new URL("../../web/src/lib/sila/trade-ui.ts", import.meta.url), "utf8");
    expect(ui).not.toMatch(/shipments to Kuwait/i);
  });
});
