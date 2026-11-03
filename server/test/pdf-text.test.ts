import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { plain } from "../src/pdf/kit";

// Text in the PDFs Sila makes, drawn with the standard PDF fonts (ADR 0020): a name in a Latin script the fonts don't
// carry whole is written as bank messages carry it, letter for letter without the accent, never as question marks.

describe("text in Sila's PDFs", () => {
  it("writes a Latin letter the standard fonts lack as its plain letter; what has no Latin letter, as ?", async () => {
    const f = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica);
    expect(plain(f, "Anadolu Trafo Elektrik Sanayi A.Ş.")).toBe("Anadolu Trafo Elektrik Sanayi A.S.");
    expect(plain(f, "Ege Beyaz Eşya, Iğdır, İzmir, Łódź, Plzeň, Constanța")).toBe("Ege Beyaz Esya, Igdir, Izmir, Lódz, Plzen, Constanta");
    // what the fonts carry stays as it is
    expect(plain(f, "Türkiye · Société Générale · Straße")).toBe("Türkiye · Société Générale · Straße");
    expect(plain(f, "صلة")).toBe("???");
  });
});
