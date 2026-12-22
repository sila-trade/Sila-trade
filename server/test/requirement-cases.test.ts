import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { fileMeets, REQUIREMENTS, type FileFacts } from "@core/regulation";
import { lineOf, tariffLines } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The registry's requirements (regulation/requirements.ts), one case each: goods and the file's facts that bring the
// requirement in. Adding a requirement adds its row to fixtures/requirement-cases.json; the walks test the ways through
// Sila, never which rule each goods line brings in.

type Case = { hs?: string; facts: FileFacts };
const CASES = JSON.parse(fs.readFileSync(new URL("./fixtures/requirement-cases.json", import.meta.url), "utf8")) as Record<string, Case>;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("every requirement of the registry, by its own case", () => {
  it("every requirement has a case, and every case names a requirement", () => {
    expect(REQUIREMENTS.filter((r) => !CASES[r.id]).map((r) => r.id)).toEqual([]);
    expect(Object.keys(CASES).filter((id) => !REQUIREMENTS.some((r) => r.id === id))).toEqual([]);
  });
  it("each case's goods are a line of the tariff", () => {
    expect(Object.entries(CASES).filter(([, c]) => c.hs && !lineOf(c.hs)).map(([id]) => id)).toEqual([]);
  });
  for (const r of REQUIREMENTS) it(`${r.id} is brought in by its case`, () => {
    const c = CASES[r.id];
    expect(c, `no case for ${r.id}`).toBeDefined();
    expect(fileMeets(r.when, c.hs ? tariffLines([{ hs: c.hs }]) : undefined, c.facts)).toBe(true);
  });
});
