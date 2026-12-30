import { describe, expect, it } from "vitest";
import { docsStandWords } from "@core/agency-words";
import { noSignalsWords } from "@core/customs-words";

// A heading that says a file's documents are in order, on an agency's desk or customs' screen, says so only when no check
// fails or warns: a remark is counted, never covered by "In order" or "No signals" (audit 228 KGV-15). Over every case.

describe("in order", () => {
  it("is said on the desk only with nothing failed, warned, pending or to come", () => {
    for (const fail of [0, 1, 2]) for (const warn of [0, 1, 3]) for (const pending of [0, 1]) for (const coming of [0, 1]) for (const checked of [false, true]) {
      const w = docsStandWords({ fail, warn, pending }, coming, checked);
      const ok = !fail && !warn && !coming && checked && !pending;
      expect(w?.en === "In order", `${fail} ${warn} ${pending} ${coming} ${checked}`).toBe(ok);
      if (!fail && warn) expect(w?.en).toMatch(/remark/);
    }
  });
  it("customs never reads no signals over a remark", () => {
    for (const n of [0, 1, 2, 5]) {
      const w = noSignalsWords(0, 6, Array.from({ length: n }, (_, i) => ({ en: `Note ${i}.`, ar: `ملاحظة ${i}.` })));
      expect(/no signals/i.test(w.en), `${n}`).toBe(n === 0);
      if (n) expect(w.en).toMatch(/remark/);
    }
  });
});
