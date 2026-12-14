import { describe, expect, it } from "vitest";
import { releasesUnder } from "@core/doc-fields";
import { TRANSPORT_ITEMS as TRANSPORT } from "@core/catalog";
import { DOC } from "@core/catalog";

// A delivery order's field names the file's own transport document (run C3, 14 December: a sea waybill's file asked for
// the "Bill of lading it releases the goods under"). Every transport document, both languages.

describe("the delivery order's field names the file's transport document", () => {
  it("every transport document type", () => {
    for (const t of TRANSPORT) {
      const f = releasesUnder({ type: "DO", s: { checklist: [{ type: t }] } } as never), name = DOC[t].name;
      expect(f.en.toLowerCase(), t).toContain(name.en.toLowerCase());
      expect(f.ar, t).toContain(name.ar);
      if (!/bill of lading/i.test(name.en)) expect(f.en, t).not.toMatch(/bill of lading/i);
    }
  });
});
