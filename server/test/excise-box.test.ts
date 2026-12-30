import { beforeAll, describe, expect, it } from "vitest";
import { sheetRows } from "@core/filing";
import { goodsLines } from "@core/engine";
import { EXCISE } from "@core/home";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Excise on the declaration sheet (the owner's decision on audit 228 KDL-06): Kuwait approved the GCC agreement and
// announced neither its start, its goods nor its rates, so box 48B says it isn't levied yet, with its source and the
// day Sila checked, never an empty box or another state's rate; and it names exactly the lines of the goods the
// agreement covers. Held over every seeded file.

const AT = "2026-11-01T09:00:00.000Z";
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("box 48B, excise", () => {
  it("is not levied until announced, with its source, on the lines of the goods it covers", () => {
    const st = seed(AT);
    for (const s of st.shipments) {
      const broker = st.orgs[s.broker ?? ""] ?? st.orgs.mirqab;
      const row = sheetRows(st, s, broker, en).find((r) => r.box?.includes("48B"));
      if (!row) continue;
      expect(row.v, s.id).toMatch(/^Not levied until Kuwait announces it/);
      expect(row.v, s.id).toContain("Decree-Law 140/2026");
      expect(row.v).not.toMatch(/%/);
      const at = goodsLines(st, s).flatMap((l, i) => (EXCISE.expected.some((h) => l.hs.replace(/\D/g, "").startsWith(h)) ? [i + 1] : []));
      if (at.length) expect(row.v, s.id).toMatch(new RegExp(`expected on lines? ${at.join(".*")}$`));
      else expect(row.v, s.id).not.toMatch(/expected on/);
    }
  });
});
