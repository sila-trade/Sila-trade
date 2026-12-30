import { beforeAll, describe, expect, it } from "vitest";
import { banGroup, goodsName, lineOf } from "@core/tariff";
import { bannedWords } from "@core/watch-words";
import fs from "node:fs";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Every line of Kuwait's tariff, named (MVP-PLAN Step 3.3): a file's goods read as the tariff names them, in English and
// in Arabic, so no line may come out as a word that names nothing ("Other", "غيرها"), without Arabic, or (in English) cut
// mid-bracket. The Arabic is the government's published text (officialAr).

const VAGUE_EN = /^(other|others|other than .{0,3}|solid|liquid|in aqueous solution|n\.?e\.?s\.?|parts?|of a kind used .{0,20})$/i;
const VAGUE_AR = /^(غيرها|غيره|أخرى|أخر|غير ذلك|سواها|أجزاء|جامدة?|سائلة?)$/;

let codes: string[] = [];
beforeAll(() => {
  installServerEnv(); loadTariffFile(tariffPath());
  codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]);
});

describe("every line of the tariff", () => {
  // (a ban says what it bans, in the trade's words, and never reads as a permit to get: audit 228 KRG-13)
  it("a line Kuwait prohibits says what it is banned as", () => {
    const banned = codes.map((c) => lineOf(c)!).filter((l) => l && l.prohibited.length);
    expect(banned.filter((l) => !banGroup(l)).map((l) => l.code)).toEqual([]);
    // (and says it in both languages, its group named: no word left out of the sentence)
    const said = (l: (typeof banned)[number]) => { const w = bannedWords(banGroup(l)!); return !!w.en.trim() && /[؀-ۿ]/.test(w.ar) && !/[{}]/.test(w.en + w.ar); };
    expect(banned.filter((l) => banGroup(l) && !said(l)).map((l) => l.code)).toEqual([]);
  });

  it("has a name in English and in Arabic that names the goods", () => {
    const bad: string[] = [];
    for (const code of codes) {
      const l = lineOf(code);
      if (!l) { bad.push(`${code}: not found`); continue; }
      const n = goodsName([l]), en = n.en.trim(), ar = n.ar.trim();
      if (!en || VAGUE_EN.test(en)) bad.push(`${code}: "${en}"`);
      if (!/[؀-ۿ]/.test(ar) || VAGUE_AR.test(ar)) bad.push(`${code}: "${ar}"`);
      // (the English's brackets balanced; the Arabic is the government's text as published, its brackets with it)
      if ((en.match(/\(/g)?.length ?? 0) !== (en.match(/\)/g)?.length ?? 0)) bad.push(`${code}: unbalanced "${en}"`);
    }
    expect(bad.slice(0, 60), `${bad.length} lines`).toEqual([]);
  });

  it("has its own short name in English, where KGAC's copy gives it in Arabic only: from the tariff's full name", () => {
    expect(codes.filter((c) => !lineOf(c)?.desc.en.trim())).toEqual([]);
    expect(lineOf("380110100000")?.desc.en).toBe("Nuclear-grade artificial graphite");
  });
});
