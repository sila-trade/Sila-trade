import { describe, expect, it } from "vitest";
import { EBL_RULEBOOK } from "../../web/src/lib/legal-ebl";
import { eblTitleWords } from "@core/ebl-words";
import { seed } from "@core/seed";
import { resetEnv, setEnv } from "@core/env";
import type { Doc } from "@core/types";

// Under the Maritime Commercial Law a bill made out to a named person passes by endorsement (Art. 178(2)); only one that
// states on its face, prominently and clearly, that it may not be transferred does not (Art. 178(4)). Sila's straight eBL
// is that bill: the Rulebook defines it so, and its card states it (round 2 FA-114).
describe("a straight eBL states that it may not be transferred (FA-114)", () => {
  it("the Rulebook defines it by the statement, and a named bill without it passes by endorsement", () => {
    const dl = EBL_RULEBOOK.sections.flatMap((s) => s.blocks).flatMap((b) => ("dl" in b ? b.dl : []));
    const def = dl.find(([term]) => term.en === "Straight eBL")![1];
    expect(def.en).toMatch(/states on its face, prominently and clearly, that it may not be negotiated or assigned/);
    expect(def.en).toMatch(/Art\. 178\(4\)/);
    expect(def.en).toMatch(/without that statement passes by endorsement \(Art\. 178\(2\)\)/);
    expect(def.en).not.toMatch(/, or marked not negotiable/);
  });
  it("the card of a straight eBL says it is not negotiable; one to order says nothing of it", () => {
    resetEnv(); setEnv({ fabricate: false }); const st = seed("2026-10-01T09:00:00.000Z");
    const base = Object.values(st.docs)[0];
    const ebl = (form: "to_order" | "straight"): Doc => ({ ...base, id: `d-${form}`, type: "EBL", ebl: { carrier: "pearl", form, state: "active", holder: "siam", platform: { en: "Sila", ar: "صلة" }, steps: [] } } as Doc);
    expect(eblTitleWords(st, ebl("straight")).notNegotiable?.en).toMatch(/^Not negotiable: it passes only to the consignee it names \(Maritime Commercial Law, Art\. 178\(4\)\)$/);
    expect(eblTitleWords(st, ebl("straight")).notNegotiable?.ar).toContain("غير قابل للتداول");
    expect(eblTitleWords(st, ebl("to_order")).notNegotiable).toBeUndefined();
  });
});
