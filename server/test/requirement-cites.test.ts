import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { lineReference } from "@core/kb";
import { lineCard } from "@core/library-page";
import { REQUIREMENT } from "@core/regulation";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A requirement's row in the library says what follows where it is unmet, beside "the articles each rests on": those
// articles include the ones that set what follows (the import licence's "Customs may not release the goods; the
// importer re-exports them within a month" is Law 43/1964 Art. 6, not Arts. 1-2: audit r2 FG-115). Held over every
// tariff line's card.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); });

describe("the articles beside a requirement and its otherwise (r2 FG-115)", () => {
  it("every row of every line's card cites what its otherwise rests on", () => {
    const codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]);
    const off = new Set<string>();
    for (const code of codes) {
      const ref = lineReference(code);
      if (!ref) continue;
      for (const row of lineCard(ref).requirements.rows) {
        const r = REQUIREMENT[row.data.id];
        for (const c of [...(r?.cite ?? []), ...(r?.unmet?.cite ?? [])])
          if (!row.data.cite.some((x) => x.law === c.law && x.art === c.art && x.item === c.item)) off.add(`${row.data.id} ${c.law} ${c.art ?? ""}`);
      }
    }
    expect([...off]).toEqual([]);
  });
});
