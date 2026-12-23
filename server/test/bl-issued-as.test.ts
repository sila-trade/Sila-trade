import { describe, expect, it } from "vitest";
import { blKindName } from "@core/bl-words";
import { msg, renderBi } from "@core/msg";

// The form a bill was issued in is one catalogue message, its English and Arabic side by side, and its Arabic is the
// bill's own name in that form (blKindName), so the two halves can't drift (r2 FF-120).
const FORMS = [["ebl", true, "eblOrder", "as an eBL to order"], ["ebl", false, "ebl", "as a straight eBL"], ["swb", true, "swb", "as a sea waybill"], ["paper", true, "paper", "as a paper bill of lading"]] as const;

describe("a bill's form, issued (FF-120)", () => {
  for (const [kind, toOrder, form, en] of FORMS) it(form, () => {
    const w = renderBi(msg("bl.issuedAs", { form: { key: form }, swb: { docType: "SWB" }, bl: { docType: "BL" } }));
    // (mid-sentence, after "Issued")
    expect(w.en.charAt(0).toLowerCase() + w.en.slice(1)).toBe(en);
    if (kind !== "paper") expect(w.ar).toBe(blKindName(kind, toOrder).ar);
    else expect(w.ar).toMatch(/الورقي$/);
  });
});
