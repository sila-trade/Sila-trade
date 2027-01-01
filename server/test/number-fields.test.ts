import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A figure typed on an Arabic keyboard is read as typed: "١٤" is 14, "١٠٫٥" is 10.5 (audit DAT-12; audit run 2 t2-10,
// t2-11: the top-up amount read "١٠" as no number and rounded "10.1234" to 10.123; a credit's days dropped Arabic digits).
// The rule is two readers': an amount or a count goes through NumberField (format.ts amountText, parseAmount, filsTyped),
// a code or a number made of digits through typedDigits (paper-number.ts). Over every screen file: a field with a number
// keyboard (inputMode decimal or numeric) is a NumberField, or its typing goes through typedDigits.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);

describe("a number field reads what an Arabic keyboard types", () => {
  it("every field with a number keyboard is a NumberField or reads through typedDigits", () => {
    const off: string[] = [];
    for (const f of files(WEB).filter((x) => !x.endsWith("number-field.tsx"))) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/<(input)\b((?:[^>"{]|"[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*)\/?>/g)) {
        const attrs = m[2];
        if (/inputMode="(decimal|numeric)"/.test(attrs) && !/typedDigits\(/.test(attrs)) off.push(`${path.relative(WEB, f)}: ${attrs.trim().slice(0, 90)}`);
      }
    }
    expect(off).toEqual([]);
  });
});
