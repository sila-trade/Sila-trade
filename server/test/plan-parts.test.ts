import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { agencyLines, planParts, regimeOf } from "@core/agency";
import { DESKS, bodyName, bodyShort, type BodyId } from "@core/law";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// One department's plan never becomes the file's (audit t7-08, and run 2 t7-02: bulbs, timber, semen and feed went to the
// live animals' quarantine because of one line of sheep). Over every desk and every goods line it releases: on a file
// with another line, the line keeps the plan it has alone, unless a step for the whole file (a food's risk, a KUCAS
// report) sets it; never a department's step, nor one for goods it names, that isn't its own.

const AT = "2026-10-01T09:00:00.000Z";
const NARROW = new Set(["live-animals", "germplasm"]);
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });
const desk = (body: string) => ({ id: body, kind: "agency", name: bodyName(body as BodyId), short: bodyShort(body as BodyId), agencies: DESKS[body as BodyId], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;
const file = (...codes: string[]) => ({ ...st.shipments[0], lines: codes.map((hs) => ({ ...(st.shipments[0].lines[0] ?? {}), hs, desc: { en: "goods", ar: "" }, origin: "CN" }) as Line) });
const sign = (p?: { step?: string; path?: string; set: boolean; cite: { law: string }[] }) => p && `${p.step} ${p.path} ${p.set} ${[...new Set(p.cite.map((c) => c.law))].sort().join(",")}`;

describe("each goods line's plan is its own department's", () => {
  it("keeps, beside any other line, the plan a line has alone, unless a step for the whole file sets it", () => {
    const codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]);
    const off: string[] = [];
    let pairs = 0;
    for (const body of Object.keys(DESKS)) {
      const o = desk(body), plan = regimeOf(o)?.plan ?? [];
      const wide = new Set(plan.filter((x) => !x.on && !NARROW.has(x.if)).map((x) => x.if));
      const mine = codes.filter((c) => agencyLines(st, file(c), o).length);
      const alone = new Map(mine.map((c) => [c, planParts(st, file(c), o)[0]]));
      // (one line for each plan a line can have alone: the partners)
      const partners = [...new Map(mine.map((c) => [sign(alone.get(c)), c])).values()];
      for (const c of mine) for (const p of partners) {
        if (p === c) continue;
        pairs++;
        const part = planParts(st, file(c, p), o).find((x) => x.lines?.some((l) => l.hs === c));
        if (sign(part) !== sign(alone.get(c)) && !wide.has(part?.step ?? "")) off.push(`${body} ${c} beside ${p}: ${sign(part)}, alone ${sign(alone.get(c))}`);
      }
    }
    expect(pairs).toBeGreaterThan(1000);
    expect(off.slice(0, 20)).toEqual([]);
  }, 600_000);
});
