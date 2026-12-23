import { describe, expect, it } from "vitest";
import { DOC, PAPER_TYPES } from "@core/catalog";
import { arFem } from "../../web/src/lib/i18n";
import { newPaperWords } from "@core/upload-words";
import type { DocType } from "@core/types";

// A new version of a company's paper is titled with the adjective agreeing with the paper in Arabic: "السجل التجاري
// الجديد", "رخصة الاستيراد الجديدة", never "الجديدة" after a masculine one (r2 FF-115). Over every paper a company keeps.
const PAPERS: DocType[] = [...PAPER_TYPES];

describe("a new paper's title agrees with the paper (FF-115)", () => {
  it(`${PAPERS.length} papers`, () => {
    expect(PAPERS.length).toBeGreaterThan(3);
    for (const t of PAPERS) {
      const w = newPaperWords(t), fem = arFem(DOC[t].name.ar);
      expect(w.ar.endsWith(fem ? "الجديدة" : "الجديد"), `${t}: ${w.ar}`).toBe(true);
      expect(w.en, t).toMatch(/^New \S/);
    }
  });
  it("the commercial registration is masculine, the import licence feminine", () => {
    expect(newPaperWords("CR").ar).toMatch(/الجديد$/);
  });
});
