import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { admissible } from "../../../src/lib/scan";

// PS-05 (reopens SEC-A022 in part): SEC-A022 found "a PDF whose open action is /URI to an outside address" kept; its
// fix asked to refuse "open actions of any kind". bba083d4 refused polyglots and the ACTIVE names (JavaScript, Launch,
// embedded files…), not /URI nor /OpenAction, and scan.test.ts tests no /URI sample.
// Fails on fbaa3707: a PDF that opens an outside address on opening, or on a page's open (/AA), is admissible.

const pdfWith = async (set: (d: PDFDocument) => void) => {
  const d = await PDFDocument.create();
  d.addPage([595, 842]).drawText("Commercial invoice INV-1", { x: 50, y: 780 });
  set(d);
  return Buffer.from(await d.save({ useObjectStreams: false }));
};

describe("PS-05 a PDF that opens an outside address by itself", () => {
  it("on opening the document (/OpenAction /URI) is refused", async () => {
    const bytes = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "URI", URI: PDFString.of("https://attacker.example.com/track?doc=1") })));
    expect(await admissible(bytes)).toMatchObject({ ok: false, code: "active_content" });
  });
  it("on opening a page (/AA /O /URI) is refused", async () => {
    const bytes = await pdfWith((d) => d.getPage(0).node.set(PDFName.of("AA"), d.context.obj({ O: { S: "URI", URI: PDFString.of("https://attacker.example.com/p") } })));
    expect(await admissible(bytes)).toMatchObject({ ok: false, code: "active_content" });
  });
  it("a plain PDF is kept", async () => {
    expect(await admissible(await pdfWith(() => undefined))).toMatchObject({ ok: true });
  });
});
