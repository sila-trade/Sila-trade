import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { DocType } from "@core/types";
import { compare } from "../src/reader/fields";
import { readWithRules } from "../src/reader/rules";
import { engineHere } from "../src/reader/engine";

// The reader measured at every build on its labelled scan set (audit 228 KRD-06; test/fixtures/scans, made by
// scripts/scan-set.ts, real scans beside them welcome): every document read by Sila's own reader, its PDF from its own
// text and its scan by the OCR, each field compared with what the document states, counted by language and by method.
// A change that reads fewer fields right in any of them than the floor kept beside the set, or fills a wrong field as
// sure, fails; the floor only rises (floor.json; ADR 0023 quotes it).

const DIR = path.join(__dirname, "fixtures/scans");
const MIME = /\.(pdf|jpe?g|png)$/i;
const SURE = 0.9;
type Floor = Record<string, { agreed: number; total: number; share: number }>;
const floor = JSON.parse(fs.readFileSync(path.join(DIR, "floor.json"), "utf8")) as Floor;

describe("the reader on its labelled scan set", () => {
  it("reads each language each way at least as well as its floor, and fills no wrong field as sure", async () => {
    if (!(await engineHere())) return; // (CI installs the OCR; a machine without it measures nothing)
    const by: Floor = {}, sure: string[] = [], misses: string[] = [];
    for (const f of fs.readdirSync(DIR).filter((x) => MIME.test(x)).sort()) {
      const label = JSON.parse(fs.readFileSync(path.join(DIR, f.replace(MIME, ".json")), "utf8")) as { type: DocType; language: string; stated: never };
      const read = await readWithRules(label.type, fs.readFileSync(path.join(DIR, f)), { local: true });
      const o = compare(label.type, read.reading, label.stated, SURE);
      const k = `${label.language} ${read.method}`, b = (by[k] ??= { agreed: 0, total: 0, share: 0 });
      b.agreed += o.agreed; b.total += o.total; b.share = Math.round((1000 * b.agreed) / b.total) / 1000;
      for (const [field, v] of Object.entries(o.fields)) {
        if (v === "slipped") sure.push(`${f} ${field}`);
        if (v !== "agreed" && v !== "extra") misses.push(`${f} ${field} ${v} ${JSON.stringify(field.split(".").reduce<unknown>((x, p) => (x as Record<string, unknown> | undefined)?.[p], read.reading))}`);
      }
    }
    if (process.env.READER_MEASURE) fs.writeFileSync(process.env.READER_MEASURE, JSON.stringify({ by, misses }, null, 1));
    expect(sure).toEqual([]);
    expect(Object.entries(floor).filter(([k, f]) => (by[k]?.share ?? 0) < f.share).map(([k, f]) => `${k}: ${by[k]?.agreed}/${by[k]?.total}, floor ${f.share}`)).toEqual([]);
  }, 900_000);
});
