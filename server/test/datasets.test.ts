import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DATASETS, pastRefresh } from "../src/reference/datasets";
import { HOLIDAYS } from "@core/home";

// Every dataset Sila's rules depend on names its source, its owner, the day it was read and how it is kept up; every data
// file is one of them; one past its refresh is said (round 2, M12: FA-108's 2027 holidays, FA-115, FG-114).
const ROOT = path.resolve(import.meta.dirname, "../..");
describe("the reference data: each with its source, owner, day read and refresh (M12)", () => {
  it("each dataset has all four, and the places it is kept exist", () => {
    for (const d of DATASETS) {
      expect([d.id, !!d.source.trim(), !!d.owner.trim(), /^\d{4}-\d{2}-\d{2}$/.test(d.read), !!d.refresh]).toEqual([d.id, true, true, true, true]);
      for (const w of d.where) expect(fs.existsSync(path.join(ROOT, w)), `${d.id}: ${w}`).toBe(true);
    }
    expect(new Set(DATASETS.map((d) => d.id)).size).toBe(DATASETS.length);
  });
  it("every data file the build serves is a dataset's", () => {
    const named = DATASETS.flatMap((d) => d.where);
    const files = fs.readdirSync(path.join(ROOT, "web/public/data")).map((f) => `web/public/data/${f}`);
    expect(files.filter((f) => !named.some((w) => f === w || f.startsWith(`${w}/`)))).toEqual([]);
  });
  it("the holidays held run a year ahead of the day they were read", () => {
    const d = DATASETS.find((x) => x.id === "holidays")!;
    const year = Number(d.read.slice(0, 4)) + (Number(d.read.slice(5, 7)) >= 11 ? 1 : 0);
    // (the religious holidays above all, which move each year: the old table held 2027 to February only, FA-108)
    for (const eid of ["Eid al-Fitr", "Eid al-Adha", "Hijri New Year", "The Prophet's Birthday", "Isra' and Mi'raj"])
      expect(HOLIDAYS.some((h) => h.day.startsWith(`${year}-`) && h.name.en.startsWith(eid)), `${eid} ${year}`).toBe(true);
  });
  it("says each dataset past its refresh", () => {
    const today = new Date().toISOString().slice(0, 10);
    const late = DATASETS.filter((d) => pastRefresh(d, today)).map((d) => `${d.id} (read ${d.read})`);
    if (late.length) console.warn(`reference data past its refresh: ${late.join(", ")}`);
    expect(pastRefresh({ ...DATASETS[0], read: "2026-01-01", refresh: { by: "announcement", days: 30, watched: false } }, "2026-03-01")).toBe(true);
  });
});
