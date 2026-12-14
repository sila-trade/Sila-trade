import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A sentence naming the file's bill is rendered with the file: its name is the file's ("Charter party bill of lading" on
// a bulk file, "Sea waybill", a multimodal bill; catalog.ts docOn). Run C7 (14 December): the importer read "Give it an
// original bill of lading endorsed by you" on a charter party bill, the line rendered with the state alone (bills.ts),
// as four of the banks' lines were (bank-words.ts).

const CORE = join(import.meta.dirname, "../../web/src/lib/sila");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith(".ts") ? [join(dir, e.name)] : []);

describe("a sentence naming the file's bill knows the file", () => {
  it("never rendered with the state alone", () => {
    const bad = files(CORE).flatMap((f) => readFileSync(f, "utf8").split("\n").map((l, i) => ({ f, i: i + 1, l })))
      .filter(({ l }) => /renderBi\(msg\(/.test(l) && /docType: (?:"(?:BL|EBL)"|billType\(s\))/.test(l) && /\}\), \{ st \}\)/.test(l))
      .map(({ f, i }) => `${f.slice(CORE.length + 1)}:${i}`);
    expect(bad).toEqual([]);
  });
});
