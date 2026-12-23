import { describe, expect, it } from "vitest";
import { initialsOf } from "../../web/src/lib/i18n";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// An avatar's initials never join into an Arabic word (round 2 FF-103: "مص" for مريم صالح, "ما"): over every person's and
// every company's Arabic name of the example scenario, the letters stand apart, and a Latin name's stay as they were.
describe("initials stand apart in Arabic (FF-103)", () => {
  resetEnv(); setEnv({ fabricate: false });
  const st = seed("2026-10-01T09:00:00.000Z");
  const names = [...Object.values(st.people).map((p) => p.name), ...Object.values(st.orgs).map((o) => o.name)];
  it(`${names.length} names: two Arabic letters are kept apart; Latin ones are two plain letters`, () => {
    const off: string[] = [];
    for (const n of names) {
      const ar = initialsOf(n.ar, true), en = initialsOf(n.en, true);
      if (/[\u0600-\u06FF]/.test(ar) && [...ar.replace(/\u200c/g, "")].length === 2 && !ar.includes("\u200c")) off.push(`${n.ar}: ${ar}`);
      if (/^[A-Za-z]/.test(n.en) && /\u200c/.test(en)) off.push(`${n.en}: ${en}`);
    }
    expect(off).toEqual([]);
  });
});
