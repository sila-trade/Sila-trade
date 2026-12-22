import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { meets, REQUIREMENTS, type FileFacts, type TariffLine } from "@core/regulation";
import { IRAN_LISTED } from "@core/regulation/lists";
import { tariffPath } from "../src/core/env";

// The nuclear and missile items Iran may not export, nor any Member State procure from it (UN Security Council Res.
// 1737 (2006), para. 7, back in force since 27 September 2025): the owner's decision 17 makes it a condition on files from
// or through Iran for the headings where those items fall, said before the importer buys (final audit FA-04).

const lines = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { lines: [string, string, string, number, number, number[], number[]][] }).lines;
const line = (code: string): TariffLine => { const l = lines.find((x) => x[0].startsWith(code))!; return { code: l[0], agencies: l[5], prohibited: l[6] }; };
const rule = () => REQUIREMENTS.find((r) => r.id === "unsc-iran-listed")!;
const from = (origin: string, via?: string): FileFacts => ({ originGroup: "other", origin, from: via ?? origin, parties: [origin], mode: "sea" });

describe("the UN's nuclear and missile items from Iran", () => {
  it("a condition, citing Res. 1737 para. 7, on reactors and heavy water from or through Iran, never on other goods or origins", () => {
    expect(rule()).toMatchObject({ kind: "prohibition" });
    expect(JSON.stringify(rule().cite)).toMatch(/unsc-1737-2006/);
    expect((rule() as { full?: boolean }).full).toBeUndefined();
    for (const code of ["8401", "2845", "8806"]) {
      expect(meets(rule().when, line(code), from("IR")), code).toBe(true);
      expect(meets(rule().when, line(code), from("CN", "IR")), `${code} through Iran`).toBe(true);
      expect(meets(rule().when, line(code), from("CN")), `${code} from China`).toBe(false);
    }
    expect(meets(rule().when, line("0901"), from("IR"))).toBe(false);
  });
  it("every heading on the list is a line or a heading of the tariff", () => {
    expect(IRAN_LISTED.filter((p) => !lines.some(([c]) => c.startsWith(p)))).toEqual([]);
  });
});
