import { describe, expect, it } from "vitest";
import { DOC_TYPES } from "@core/types";
import { docFields } from "@core/doc-fields";

// A box is required on a document's form for a reason that document's own rules give: the rule that requires it, or the
// check or filing that reads it. Never because a feature once wanted it (the owner, 11 December: an HS code was required
// on a packing list, the commercial invoice and the certificate of origin, and a bank on every proforma).
describe("every required box on a document's form names why the document must state it", () => {
  it("each row with a requirement carries its reason", () => {
    const bare = DOC_TYPES.flatMap((type) => docFields(type).filter((r) => r.need && !r.why?.trim()).map((r) => `${type}.${r.key}`));
    expect(bare).toEqual([]);
  });
});
