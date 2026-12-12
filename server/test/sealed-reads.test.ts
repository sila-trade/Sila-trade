import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SEALED_TABLES } from "../src/core/sealed";

// A link's token is stored sealed (core/sealed.ts): a rule reads the row as the rules see it, its token opened
// (openRow), never the stored JSON. Over every source file of the server: no query reads the token out of the stored
// data (audit 4 PS-02: the failed-e-mail lookup matched `data->>'token'`, which no stored mail has, so it never matched).
const SRC = path.join(import.meta.dirname, "../src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.(ts|mjs|js)$/.test(e.name) ? [path.join(dir, e.name)] : []);

describe("sealed tokens are read only through openRow", () => {
  it("no query reads a token out of the stored JSON", () => {
    // (core/sealed.ts itself excepted: the one module that handles the stored form, sealing the tokens stored before)
    const bad = files(SRC).filter((f) => path.relative(SRC, f) !== path.join("core", "sealed.ts")).flatMap((f) => fs.readFileSync(f, "utf8").split("\n").map((l, i) => ({ f, i, l })))
      .filter(({ l }) => /->>?\s*'token(Sealed)?'|#>>?\s*'\{token/.test(l))
      .map(({ f, i, l }) => `${path.relative(SRC, f)}:${i + 1}: ${l.trim().slice(0, 120)}`);
    expect(bad).toEqual([]);
  });
  it("the sealed tables are the requests and the mails", () => {
    expect([...SEALED_TABLES].sort()).toEqual(["mails", "requests"]);
  });
});
