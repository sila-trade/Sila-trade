import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { codeName } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A subheading is named at the same level in both languages (round 2, FA-118, after FC-20): where Sila holds the
// subheading's own Arabic (the GCC tariff book, levelsAr), its name in Arabic is that, never its heading's, which can
// name every spice where the English names turmeric. Held over every subheading of the tariff.
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
describe("a subheading's name in both languages", () => {
  it("every subheading with its own Arabic is named by it", () => {
    const d = JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { subheadings: Record<string, string>; levelsAr?: Record<string, string>; lines: [string][] };
    const held = new Set(d.lines.map((l) => l[0].slice(0, 6)));
    const wrong = Object.keys(d.subheadings).filter((p) => held.has(p) && d.levelsAr?.[p] && codeName(p)?.ar !== d.levelsAr[p]);
    expect(wrong).toEqual([]);
  });
});
