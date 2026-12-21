import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { meets, REQUIREMENTS, type FileFacts, type TariffLine } from "@core/regulation";

// The narcotics, psychotropics and precursors permit (Law 159/2025) is offered on the tariff's lines where the schedules'
// substances sit (plants and extracts, chemicals, medicines), never on perfumery, cosmetics or soap, which the Ministry
// of Health's mark also covers (run C5, 14 December: lipsticks were offered the permit). Over every line of the tariff.

const tariff = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string, string, number, number, number[], number[], string, number][] };
const LINES: TariffLine[] = tariff.lines.map((l) => ({ code: l[0], agencies: l[5], prohibited: l[6] }));
const OUTSIDE: FileFacts = { originGroup: "other", mode: "sea" };

describe("the narcotics permit's lines", () => {
  it("every line under the Ministry's mark: offered in chapters 12, 13, 28, 29, 30 and 38, never in 33 or 34", () => {
    const rule = REQUIREMENTS.find((r) => r.id === "moh-controlled")!;
    const marked = LINES.filter((l) => l.agencies.includes(29));
    expect(marked.length).toBeGreaterThan(0);
    const on = marked.filter((l) => meets(rule.when, l, OUTSIDE) === true).map((l) => l.code);
    expect(on.length, "no line left for the permit").toBeGreaterThan(0);
    expect(on.filter((c) => /^3[34]/.test(c)), "perfumery, cosmetics or soap").toEqual([]);
    expect(on.every((c) => ["12", "13", "28", "29", "30", "38"].includes(c.slice(0, 2)))).toBe(true);
  });
});
