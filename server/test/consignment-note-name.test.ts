import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LIBRARY } from "../../web/src/lib/sila/library";

// A document has one Arabic name, the library's (WORDING-ARCHITECTURE.md). The road consignment note is
// "بوليصة الشحن البري" (audit 228 KDT-10, the owner); "إشعار الشحن" is the shipping advice's name, so a CMR called that names another document (audit r2
// FF-110: "إشعار شحن الشاحنة", "إشعار الشحن البري" and "الشاحنة أو إشعار الشحن" beside the note's name). Over every
// bilingual pair in the web's sources: a line about the consignment note (not the rail's) carries the CMR's Arabic, and
// the shipping advice's Arabic sits only on a line about the shipping advice.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);
const PAIR = /\bb\(\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"|\ben:\s*"((?:[^"\\]|\\.)*)"\s*,\s*ar:\s*"((?:[^"\\]|\\.)*)"/g;
const pairs = files(WEB).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(PAIR)]
  .map((m) => ({ en: m[1] ?? m[3], ar: m[2] ?? m[4], at: path.relative(WEB, f) })));
const name = (type: string) => LIBRARY.find((e) => e.type === type)!.short;

describe("the road consignment note has one Arabic name", () => {
  it("is the library's", () => {
    expect(name("CMR").ar).toBe("بوليصة الشحن البري");
    expect(name("SHIPADV").ar).toBe("إشعار الشحن");
  });
  it("every line about it uses that name, and no line names it as the shipping advice", () => {
    const cmr = name("CMR").ar, advice = name("SHIPADV").ar;
    const bad = pairs.filter(({ en, ar }) =>
      (/consignment note/i.test(en) && !/rail|CIM|SMGS/i.test(en) && !ar.includes(cmr))
      || ((ar.includes(advice) || ar.includes("إشعار شحن")) && !/shipping advice/i.test(en)));
    expect(bad).toEqual([]);
  });
});

// A road consignment note is named "CMR" only where its sender ticked that it is on the CMR form; every other document,
// ticked or not, keeps the library's name (audit 228 KDT-10). Over every document type, both forms of its name.
describe("a document's name on the CMR form", () => {
  it("is the CMR's only for a road consignment note on the form", async () => {
    const { docNamed, docOn } = await import("@core/catalog");
    const { CMR_FORM } = await import("@core/library");
    const { DOC_TYPES } = await import("@core/types");
    for (const type of DOC_TYPES)
      for (const cmrForm of [undefined, false, true])
        for (const form of ["name", "short"] as const)
          expect(docNamed(undefined, { type, cmrForm }, form), `${type} ${cmrForm} ${form}`)
            .toEqual(type === "CMR" && cmrForm ? CMR_FORM[form] : docOn(undefined, type, form));
  });
});
