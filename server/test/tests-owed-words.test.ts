import { describe, expect, it } from "vitest";
import { testsOwed } from "@core/conformity";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// Run C7 (14 December): customs read PAAF's plan for bulk wheat as "Declared and inspected at the point of entry, or at its
// destination under seal; or Samples for the lab; goods held until the results, where the inspection finds a pest or a
// sign of disease": the other plan capitalised mid-sentence, the condition it holds on trailing after the hold.

describe("an agency's other plan, said after the condition it holds on", () => {
  it("every line of tests owed on the seeded files reads '; or, <condition>, <plan>' in lower case", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const lines = st.shipments.flatMap((s) => testsOwed(st, s));
    const alts = lines.filter((l) => l.en.includes("; or"));
    expect(alts.length).toBeGreaterThan(0);
    for (const l of alts) {
      expect(l.en).toMatch(/; or, (?:where|when|if|unless)\b[^,]*(?:,[^,]*)*?, \p{Ll}/u);
      expect(l.en).not.toMatch(/; or \p{Lu}/u);
    }
  });
});
