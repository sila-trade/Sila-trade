import { describe, expect, it } from "vitest";
import { DOC_TYPES } from "@core/types";
import { docFields } from "@core/doc-fields";
import { entryMissing, lineNeeds } from "@core/entry-rules";

// A box is required on a document's form for a reason that document's own rules give: the rule that requires it, or the
// check or filing that reads it. Never because a feature once wanted it (the owner, 11 December: an HS code was required
// on a packing list, the commercial invoice and the certificate of origin, and a bank on every proforma).
describe("every required box on a document's form names why the document must state it", () => {
  it("each row with a requirement carries its reason", () => {
    const bare = DOC_TYPES.flatMap((type) => docFields(type).filter((r) => r.need && !r.why?.trim()).map((r) => `${type}.${r.key}`));
    expect(bare).toEqual([]);
  });
  // (and every goods-line box the signature needs, coded line or not: audit 4 FD-07)
  it("each goods-line requirement carries its reason, and is the one the form marks", () => {
    const bare: string[] = [], unmarked: string[] = [];
    for (const type of DOC_TYPES) for (const codes of [[], ["841451100001"]]) {
      const needs = lineNeeds(type, codes, 0);
      bare.push(...needs.filter((n) => !n.why.trim()).map((n) => `${type}.lines.${n.key}`));
      const empty = { desc: { en: "", ar: "" }, hs: "", qty: 0, unit: "", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "" };
      const marked = entryMissing(type, { number: "", lines: [empty] } as never, codes).filter((k) => k.startsWith("lines.0."));
      unmarked.push(...needs.filter((n) => n.missing(empty as never) && !marked.includes(`lines.0.${n.box}`)).map((n) => `${type}.lines.${n.key}`));
    }
    expect(bare).toEqual([]);
    expect(unmarked).toEqual([]);
  });
});
