import { describe, expect, it } from "vitest";
import { LIBRARY } from "@core/library";
import { docFields } from "@core/doc-fields";

// A house bill of lading and a charter-party bill (BIMCO CONGENBILL) are bills of title in the library: made out to
// order, they pass title by endorsement as a bill of lading does (UCP 600 Arts. 20, 22; ISBP 821 E5, E6). Their forms
// asked nothing of it (audit DOC-016). Their originals stay the file's bill's to state, in its sending step: neither is
// ever the file's checklist bill.

describe("a bill of title's form", () => {
  it("asks to order or straight on every paper bill the library holds as a bill of title", () => {
    for (const t of ["BL", "FBL", "HBL", "BIMCO"] as const) {
      expect(LIBRARY.find((e) => e.type === t)!.handling === "title" || t === "BL", t).toBe(true);
      expect(docFields(t).map((r) => r.key), t).toContain("madeOut");
    }
  });

  it("and on no waybill, which carries no title", () => {
    for (const t of ["SWB", "AWB", "HAWB", "CMR"] as const) expect(docFields(t).map((r) => r.key), t).not.toContain("madeOut");
  });
});
