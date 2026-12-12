// VF (audit 4): PS-06 reproduced from the card alone. An open action whose own /S is /URI (opens an outside address)
// passes the upload scan when the words "/S /GoTo" sit elsewhere in its dictionary. Each case below should be refused.
import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { admissible } from "../../../src/lib/scan";

const pdfWith = async (set: (d: PDFDocument) => void) => {
  const d = await PDFDocument.create();
  d.addPage([595, 842]).drawText("Commercial invoice INV-VF", { x: 50, y: 780 });
  set(d);
  return Buffer.from(await d.save({ useObjectStreams: false }));
};
const uri = (d: PDFDocument, extra: Record<string, unknown> = {}) => d.context.obj({ S: "URI", URI: PDFString.of("https://outside.example.com/x"), ...extra } as never);

describe("VF PS-06", () => {
  it("control: a /GoTo open action passes", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "GoTo", D: [d.getPage(0).ref, "Fit"] } as never)));
    expect(await admissible(b)).toMatchObject({ ok: true });
  });
  it("control: a plain /URI open action is refused", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), uri(d)));
    expect(await admissible(b)).toMatchObject({ ok: false });
  });
  it("/URI with a nested dictionary holding /S /GoTo is refused", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), uri(d, { Y: { S: "GoTo" } })));
    expect(await admissible(b)).toMatchObject({ ok: false });
  });
  it("/URI by reference, nested /S /GoTo, is refused", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.register(uri(d, { Y: { S: "GoTo" } }))));
    expect(await admissible(b)).toMatchObject({ ok: false });
  });
  it("/Launch with /S /GoTo in a nested dictionary is refused", async () => {
    const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "Launch", F: PDFString.of("calc.exe"), Y: { S: "GoTo" } } as never)));
    expect(await admissible(b)).toMatchObject({ ok: false });
  });
});
