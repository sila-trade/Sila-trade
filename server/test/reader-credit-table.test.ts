// A credit printed as a table of its SWIFT fields (tag, name, value), a name wrapping onto a second line, as Sila's own
// manual-run packs 51 and 52 print them (scripts/packs/vas-48-52.cjs): read field by field by its tag, as the message
// itself is (rules.ts swiftTable). Audit FD-02: the reader missed the credit's expiry, latest day to ship, days to
// present and the documents it calls for, and the amendment (a new version of the credit) gave only its date.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { readWithRules } from "../src/reader/rules";

// (the pack's PDFs as scripts/packs/vas-48-52.cjs prints them, kept as fixtures: the pack is drawn in a browser, which
// the server's CI jobs don't install; release run 433)
const FIX: Record<string, string> = {
  "51-tableware-sea-credit-broker/02 Letter of credit.pdf": "lc-table-51.pdf",
  "52-luggage-air-credit-amendment/02 Letter of credit.pdf": "lc-table-52.pdf",
  "52-luggage-air-credit-amendment/03 Amendment no. 1 to the letter of credit.pdf": "lc-table-52-amendment.pdf",
};
const pdf = (dir: string, name: string) => fs.readFileSync(path.join(__dirname, "fixtures/pdf", FIX[`${dir}/${name}`]));

describe("a credit printed as a table of its fields, as Sila's own pack credits print it", () => {
  it("51: the credit's expiry, latest day to ship, period for presentation and documents called for", async () => {
    const { reading: r } = await readWithRules("LC", pdf("51-tableware-sea-credit-broker", "02 Letter of credit.pdf"));
    expect(String(r.number?.value)).toBe("STB-ILC-26-1251"); 
    expect(String(r.validUntil?.value ?? "").slice(0, 10)).toBe("2026-12-15"); // 31D Date and place of / expiry
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-20"); // 44C Latest date of / shipment
    expect(r.presentationDays?.value).toBe(21); // 48 Period for / presentation
    expect(String(r.calls?.value ?? "")).toMatch(/packing list/i); // 46A Documents / required
  }, 120_000);

  it("52: the credit's expiry, latest day to ship and period for presentation", async () => {
    const { reading: r } = await readWithRules("LC", pdf("52-luggage-air-credit-amendment", "02 Letter of credit.pdf"));
    expect(String(r.validUntil?.value ?? "").slice(0, 10)).toBe("2026-12-10");
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-06");
    expect(r.presentationDays?.value).toBe(15);
  }, 120_000);

  it("52: the amendment (a new version of the credit): its credit number, its number and the new latest day to ship", async () => {
    const { reading: r } = await readWithRules("LC", pdf("52-luggage-air-credit-amendment", "03 Amendment no. 1 to the letter of credit.pdf"));
    expect(String(r.number?.value ?? "")).toBe("STB-ILC-26-1252");
    expect(String(r.amendment?.value ?? "")).toBe("1");
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-20");
  }, 120_000);
});
