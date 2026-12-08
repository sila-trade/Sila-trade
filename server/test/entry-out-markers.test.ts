import { describe, expect, it } from "vitest";
import { entryOut } from "@core/entry-rules";
import type { Line } from "@core/types";

// A correction starts from the earlier document's lines, and those carry what Sila marked on them itself: the file's code
// given to a line the document left uncoded (fileCode, audit DCT-07). The server's line schema is strict and refused the
// corrected invoice whole ("Something entered isn't in the form Sila expects": release run 425's live suites). The form
// sends the sender's statements only.
describe("the stated fields as the server takes them", () => {
  it("leave out what Sila marks on a line itself", () => {
    const line = { desc: { en: "LED panels", ar: "" }, hs: "940542000000", fileCode: true, part: 2, currency: "EUR", qty: 10, unit: "PCE", unitPrice: 5, value: 50, netKg: 1, grossKg: 2, packages: 1, origin: "CN" } as Line;
    const out = JSON.parse(JSON.stringify(entryOut({ number: "INV-1", lines: [line] }, "INV")));
    expect(Object.keys(out.lines[0])).not.toContain("fileCode");
    expect(Object.keys(out.lines[0])).not.toContain("part");
    expect(Object.keys(out.lines[0])).not.toContain("currency");
    expect(out.lines[0]).toMatchObject({ hs: "940542000000", qty: 10, origin: "CN" });
  });
});
