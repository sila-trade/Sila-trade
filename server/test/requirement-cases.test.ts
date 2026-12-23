import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { fileMeets, REQUIREMENTS, type FileFacts } from "@core/regulation";
import { lineOf, tariffLines } from "@core/tariff";
import { BY_REQUIREMENT, sheetAs } from "@core/guide";
import { lineReference } from "@core/kb";
import { lineCard } from "@core/library-page";
import { askedHere } from "@core/engine";
import { RULES } from "@core/catalog";
import type { DocType, Shipment } from "@core/types";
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

// (the document a requirement asks reads as that requirement says on its own case's file, citing what the registry cites,
// and with every requirement's list where several ask it: guide.ts sheetAs; the walks no longer carry every goods line)
describe("the document a requirement asks, as its sheet reads on that requirement's case", () => {
  const fileOf = (c: Case) => ({ mode: c.facts.mode ?? "sea", lines: [{ hs: c.hs! }], origin: { country: c.facts.origin ?? "CN", from: c.facts.from ?? c.facts.origin ?? "CN" } }) as unknown as Shipment;
  const read: string[] = [];
  for (const [type, variants] of Object.entries(BY_REQUIREMENT) as [DocType, Record<string, { what?: { en: string }; shows?: { en: string }[] }>][]) {
    const rule = RULES.find((r) => r.layer === "goods" && r.type === type && r.law && r.law.length > 1);
    for (const [id, v] of Object.entries(variants)) it(`${type} where ${id} asks it`, () => {
      const c = CASES[id];
      expect(c?.hs, `no goods case for ${id}`).toBeDefined();
      const s = fileOf(c), here = rule ? askedHere(rule, s).filter((q) => variants[q.id]).map((q) => q.id) : [];
      // (a case whose facts the file can't carry, a first import or another party's country, brings in no requirement here)
      if (!here.includes(id)) return;
      read.push(id);
      const g = sheetAs(s, type)!;
      expect(g, `${type} has no sheet`).toBeDefined();
      if (here.length === 1 && v.what) expect(g.what.en.startsWith(v.what.en.replace(/\.$/, ""))).toBe(true);
      for (const x of v.shows ?? []) expect(g.shows?.map((y) => y.en)).toContain(x.en);
    });
  }
  it("most requirements with a sheet of their own are read on their case", () => {
    const all = Object.values(BY_REQUIREMENT).flatMap((v) => Object.keys(v ?? {}));
    expect(read.length).toBeGreaterThan(all.length / 2);
  });
});

// (who issues the certificate of origin, by where the goods were made and shipped from: guide.ts cooIssuer)
describe("the certificate of origin's issuer on each requirement's case", () => {
  for (const [id, c] of Object.entries(CASES).filter(([, x]) => x.hs)) it(`on ${id}'s case`, () => {
    const g = sheetAs({ mode: c.facts.mode ?? "sea", lines: [{ hs: c.hs! }], origin: { country: c.facts.origin ?? "CN", from: c.facts.from ?? "CN" } } as unknown as Shipment, "COO");
    expect(g?.who.en).toBeTruthy();
    expect(g?.who.ar).toBeTruthy();
  });
});

// (the library's card for a line lists each requirement its goods bring in: kb.ts lineReference, library-page.ts lineCard;
// only those every import or an origin alone brings in are on no line's card)
describe("the library's card for each case's line", () => {
  const FILE_WIDE = ["declaration", "invoice", "origin-proof", "gcc-origin", "boycott", "free-zone"];
  it("lists the requirement its case's goods bring in, each row said in both languages", () => {
    const off: string[] = [];
    for (const r of REQUIREMENTS) {
      const c = CASES[r.id];
      if (!c?.hs) continue;
      const card = lineCard(lineReference(c.hs, "2026-12-22")!);
      for (const x of card.requirements.rows) expect(x.line.en && x.line.ar && x.what.en && x.what.ar, `${c.hs} ${x.data.id}`).toBeTruthy();
      if (!card.requirements.rows.some((x) => x.data.id === r.id)) off.push(r.id);
    }
    expect(off.sort()).toEqual([...FILE_WIDE].sort());
  });
});
