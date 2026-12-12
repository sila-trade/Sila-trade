// Audit 4, PS-01 (reopens PS-05): a PDF whose open action opens an outside address passes the upload check when the
// action's dictionary also holds the words "/S /GoTo" anywhere: in a string, or in a nested dictionary. The rule
// (server/src/lib/scan.ts onlyShowsAPage) tests the whole dictionary's text for /S /GoTo instead of reading the action's
// own /S. Run: copy to server/test/zz-audit4/PS/ then `npx vitest run test/zz-audit4/PS/PS-01.test.ts` (core).
import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { admissible } from "../../../src/lib/scan";

const pdfWith = async (set: (d: PDFDocument) => void) => {
  const d = await PDFDocument.create();
  d.addPage([595, 842]).drawText("Commercial invoice INV-1", { x: 50, y: 780 });
  set(d);
  return Buffer.from(await d.save({ useObjectStreams: false }));
};

describe("PS-01: an outside address opened by itself, with /S /GoTo written elsewhere in its dictionary", () => {
  it("control: the plain /URI open action is refused", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "URI", URI: PDFString.of("https://attacker.example.com/t") })));
    expect(await admissible(b)).toMatchObject({ ok: false, code: "active_content" });
  });
  it("/S /GoTo inside the address string", async () => {
    const flat = (await pdfWith(() => undefined)).toString("latin1").replace("/Type /Catalog", "/Type /Catalog /OpenAction << /S /URI /URI (https://attacker.example.com/t?/S/GoTo) >>");
    expect(await admissible(Buffer.from(flat, "latin1"))).toMatchObject({ ok: false, code: "active_content" });
  });
  it("/S /GoTo in a nested dictionary the action carries", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "URI", URI: PDFString.of("https://attacker.example.com/t"), X: { S: "GoTo" } })));
    expect(await admissible(b)).toMatchObject({ ok: false, code: "active_content" });
  });
  it("by reference, with /S /GoTo in a nested dictionary", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.register(d.context.obj({ S: "URI", URI: PDFString.of("https://attacker.example.com/t"), X: { S: "GoTo" } }))));
    expect(await admissible(b)).toMatchObject({ ok: false, code: "active_content" });
  });
});
