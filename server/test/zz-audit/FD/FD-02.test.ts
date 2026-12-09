// FD-02: a credit printed field by field with its SWIFT tag and a field name that wraps onto a second line (Sila's own
// manual-run packs 51 and 52, scripts/packs/vas-48-52.cjs): the reader misses the credit's expiry, its latest day to
// ship, its period for presentation and (51) the documents it calls for; its amendment (52) gives only its date.
// Fails on the audited commit for that reason.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readWithRules } from "../../../src/reader/rules";

const ROOT = path.resolve(__dirname, "../../../..");
let out = "";
const pdf = (dir: string, name: string) => fs.readFileSync(path.join(out, dir, name));

describe("FD-02: a credit's dates and documents read from Sila's own pack credits", () => {
  beforeAll(() => {
    out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "fd02-")), "pack");
    execFileSync("node", [path.join(ROOT, "scripts/packs/vas-48-52.cjs"), out], { cwd: ROOT, stdio: "ignore" });
  }, 120_000);

  it("51: the credit's expiry, latest day to ship, period for presentation and documents called for", async () => {
    const { reading: r } = await readWithRules("LC" as never, pdf("51-tableware-sea-credit-broker", "02 Letter of credit.pdf"));
    expect(String(r.number?.value)).toBe("STB-ILC-26-1251"); // read today: the layout is legible
    expect(String(r.validUntil?.value ?? "").slice(0, 10)).toBe("2026-12-15"); // 31D Date and place of / expiry
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-20"); // 44C Latest date of / shipment
    expect(r.presentationDays?.value).toBe(21); // 48 Period for / presentation
    expect(String(r.calls?.value ?? "")).toMatch(/packing list/i); // 46A Documents / required
  }, 120_000);

  it("52: the credit's expiry, latest day to ship and period for presentation", async () => {
    const { reading: r } = await readWithRules("LC" as never, pdf("52-luggage-air-credit-amendment", "02 Letter of credit.pdf"));
    expect(String(r.validUntil?.value ?? "").slice(0, 10)).toBe("2026-12-10");
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-06");
    expect(r.presentationDays?.value).toBe(15);
  }, 120_000);

  it("52: the amendment's credit number, its number and the new latest day to ship", async () => {
    const { reading: r } = await readWithRules("LCA" as never, pdf("52-luggage-air-credit-amendment", "03 Amendment no. 1 to the letter of credit.pdf"));
    expect(String(r.number?.value ?? "")).toBe("STB-ILC-26-1252");
    expect(String(r.amendment?.value ?? "")).toBe("1");
    expect(String(r.latestShipment?.value ?? "").slice(0, 10)).toBe("2026-11-20");
  }, 120_000);
});
