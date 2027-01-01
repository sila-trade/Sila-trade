import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { barredBy, lineOf } from "@core/tariff";
import { MOH_OH_RELEASE } from "@core/regulation/lists";
import { INSTRUMENT } from "@core/law";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Kuwait customs' own tariff, as its HS search gives it, over Sila's (scripts/tariff/kgac-read.py; audit t6-11, t6-07,
// t6-08): the code set, duty and Arabic follow customs; a line is barred only by customs' list of prohibited goods or a
// law naming the goods, and says which.

describe("Kuwait customs' own tariff", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

  it("adds the lines customs lists that Sila lacked, with customs' duty, its whole Arabic, and the agencies of the line they divide", () => {
    // juices divided by their added sugar (customs' search cuts the words at 100 characters: the line's own page gives them whole)
    const juice = lineOf("200912200004")!;
    expect(juice.desc.ar).toMatch(/أكبر من أو يساوي 8 جم\/100مل$/);
    expect(juice.desc.en).toBe("Orange juice not frozen, of Brix value not exceeding 20, with added sugar or non-artificial sweeteners, 8 g per 100 ml or more");
    expect(juice.rate).toBe(5);
    // precursors of narcotics, split out under their own lines
    expect(lineOf("293220200000")!.desc.en).toBe("Gamma-butyrolactone (GBL)");
    // the lines customs added in October stay, with their English
    expect(lineOf("870129000001")).toMatchObject({ rate: 5, desc: { en: "Semi-knocked-down (SKD) tractors" } });
    expect(lineOf("980200100001")).toMatchObject({ rate: 0, heading: { en: "Goods for embassies, consulates and international organisations" } });
  });

  it("keeps a line customs lists in parts, marked, for the files that cite it", () => {
    expect(lineOf("870129000000")!.unlisted).toBe("2026-12");
    expect(lineOf("870129000001")!.unlisted).toBeUndefined();
  });

  it("takes customs' Arabic where Sila's named other goods (a name repeated down the copy)", () => {
    expect(lineOf("010599100000")!.desc.ar).toContain("بط");
    expect(lineOf("010599200000")!.desc.ar).toContain("رومي");
  });

  it("keeps customs' Arabic exactly on every line customs gives it whole: its hyphens and commas, and the goods an \"other\" line names", () => {
    // (audit run 2, t6-07 and t6-08: a rule that kept Sila's copy where it differed only in punctuation, or where it was
    // customs' words cut short, lost "هيليوم-3" and left "غيرها" bare where customs says "غيرها من مشروبات أساسها الحليب")
    const tsv = (f: string) => fs.readFileSync(path.join(__dirname, "../../scripts/tariff", f), "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("code\t")).map((l) => l.split("\t"));
    const detail = new Map(tsv("kgac-hs-detail-2026-12.tsv").filter((r) => r[1] && r[1] !== "MISSING").map((r) => [r[0], r[1]]));
    const clean = (ar: string) => ar.split(";")[0].trim().replace(/^[-ـ ]+/, "").trim().replace(/\s+/g, " ");
    // (the file as it holds them: the screens set its brackets and commas in Arabic type as they show it, tariff.ts arStops)
    const held = new Map((JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { lines: string[][] }).lines.map((l) => [l[0], l[2]]));
    let n = 0;
    for (const [code, , description] of tsv("kgac-hs-read-2026-12.tsv")) {
      const ar = detail.get(code) ?? (description.length < 98 ? description : undefined);
      if (!ar || !held.has(code)) continue;
      expect(held.get(code), code).toBe(clean(ar));
      n++;
    }
    expect(n).toBeGreaterThan(12000);
  });

  it("bars a line only by an instrument, and says which", () => {
    const by = (code: string) => lineOf(code)!.barred ?? [];
    // customs' list: pork, and the goods HS 2022 moved (cocaine to 2939.72, asbestos articles to 6812.91 and .99)
    expect(by("020311000000")).toContain("kgac-prohibited-list");
    expect(by("293972100000")).toEqual(expect.arrayContaining(["kgac-prohibited-list", "kw-dl-159-2025"]));
    expect(by("681291000001")).toEqual(expect.arrayContaining(["kgac-prohibited-list", "kw-decree-26-1995"]));
    // a law naming the goods: wine in 2 to 10 litre containers (the Penal Code), khat (the narcotics law)
    expect(by("220422000000")).toEqual(["kw-penal-206"]);
    expect(by("121190910000")).toEqual(["kw-dl-159-2025"]);
    // every barred line names its instruments, each one Sila holds
    const file = JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { lines: [string, string, string, number, number, number[], number[]][]; barred: Record<string, string[]> };
    for (const l of file.lines) {
      if (!l[6].length) continue;
      expect(file.barred[l[0]], l[0]).toBeTruthy();
      for (const id of file.barred[l[0]]) expect(INSTRUMENT[id], `${l[0]} ${id}`).toBeTruthy();
      expect(barredBy(lineOf(l[0])!).length, l[0]).toBeGreaterThan(0);
    }
  });

  it("bars nothing no list or law bars: tobacco and e-cigarettes are the Ministry of Health's to release", () => {
    for (const code of ["240399100000", "240399300000", "854340100000", "110100100000", "121190810000", "020680200000"]) expect(lineOf(code)!.prohibited, code).toEqual([]);
    // a line on the Ministry of Health's release list (Customs Instruction 26/2026) is barred only by a law naming its
    // goods (chewing tobacco: Ministerial Resolution 41/1986), never by customs' list alone
    for (const code of MOH_OH_RELEASE) if (lineOf(code)?.prohibited.length) expect(lineOf(code)!.barred, code).toEqual(["kw-mr-41-1986"]);
  });
});

describe("the tariff's sources", () => {
  it("say where each part of a line comes from, the agencies on it included (audit run 2, t6-04)", () => {
    const src = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { source: Record<string, string> }).source;
    for (const k of ["tariff", "gcc", "kgac", "agencies"]) expect(src[k]?.length ?? 0, k).toBeGreaterThan(40);
  });
});
