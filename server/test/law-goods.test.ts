import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BODY } from "@core/law";
import { fileMeets, REQUIREMENTS, type FileFacts, type TariffLine } from "@core/regulation";
import { FOR_SOWING, onList } from "@core/regulation/lists";
import { LAW_GOODS } from "@core/regulation/requirements";

// A body's requirement applies only to the goods its law covers, not to every line the tariff names the body on (audit
// run 2, t6-06 and t7-06: PAFN's food rules on chemical pulp and the Fire Force's "fire equipment approval" on methanol).
// Swept over every tariff line: no requirement of such a body on a line outside its law's goods, and every such line
// still under customs' own rule that restricted goods need the competent authority's approval.

const tariff = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string, string, number, number, number[], number[], string, number][]; decrees: string[] };
const LINES: TariffLine[] = tariff.lines.map((l) => ({ code: l[0], desc: { ar: l[2] }, agencies: l[5], prohibited: l[6], ...(l[8] >= 0 ? { decree: tariff.decrees[l[8]] } : {}) }));
const FACTS: FileFacts[] = [{ originGroup: "other", mode: "sea" }, { originGroup: "gcc", mode: "land" }, { originGroup: "arab", mode: "air" }];

describe("each body's requirements on its law's goods", () => {
  it("asks nothing of its own on a line the tariff marks for it outside its law's goods; customs' rule still holds there", () => {
    const off: string[] = [];
    let outside = 0;
    for (const [body, law] of Object.entries(LAW_GOODS)) {
      const marks = BODY[body as keyof typeof BODY].kgac ?? [];
      const own = REQUIREMENTS.filter((r) => r.body === body);
      for (const l of LINES) {
        if (!l.agencies.some((a) => marks.includes(a)) || FACTS.some((f) => fileMeets(law!.goods, [l], f) === true)) continue;
        outside++;
        for (const f of FACTS) for (const r of own) if (fileMeets(r.when, [l], f) === true) off.push(`${body} ${r.id} ${l.code}`);
        const restricted = REQUIREMENTS.find((r) => r.id === "restricted")!;
        if (fileMeets(restricted.when, [l], FACTS[0]) !== true) off.push(`restricted ${l.code}`);
      }
    }
    expect(outside).toBeGreaterThan(0);
    expect(off.slice(0, 20)).toEqual([]);
  });

  it("takes the goods for sowing from the tariff's own words", () => {
    const says = (l: TariffLine) => /للبذار|^تقاوي/.test(l.desc!.ar);
    const food = LINES.filter((l) => l.agencies.includes(2));
    expect(food.filter((l) => says(l) !== onList(FOR_SOWING, l.code)).map((l) => `${l.code} ${l.desc!.ar}`)).toEqual([]);
  });
});
