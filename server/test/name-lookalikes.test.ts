import { describe, expect, it } from "vitest";
import { LOOKALIKE, nameKey } from "@core/review";
import { seed } from "@core/seed";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The reviewer's "same name on Sila" (review.ts sameNameOn), the supplier and carrier directories' own same-company
// reads: one key per name, whatever letters of another script are drawn in it like Latin ones (FD-105: "D2 Аl-Noor
// Тrading", with a Cyrillic А and Т, was another company than "D2 Al-Noor Trading"). Held over every company of the
// example scenario and every look-alike letter.
describe("a name keyed the same with look-alike letters (FD-105)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv();
  const names = Object.values(seed("2026-10-01T09:00:00.000Z").orgs).map((o) => o.name.en).filter((n) => /[A-Za-z]/.test(n));
  it(`${names.length} names, each look-alike in place of its Latin letter`, () => {
    const off: string[] = [];
    for (const n of names) for (const [other, latin] of Object.entries(LOOKALIKE)) if (n.includes(latin) && nameKey(n.split(latin).join(other)) !== nameKey(n)) off.push(`${n} with ${other}`);
    expect(off).toEqual([]);
  });
});
