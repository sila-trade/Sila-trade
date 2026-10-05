import forge from "node-forge";
import type { PDFDocument } from "pdf-lib";
import { pdflibAddPlaceholder } from "@signpdf/placeholder-pdf-lib";
import { P12Signer } from "@signpdf/signer-p12";
import signpdfModule from "@signpdf/signpdf";

// Sila's seal on the PDFs it makes (ADR 0020): a PDF signature with Sila's certificate, so a copy can be checked on
// its own in any PDF reader, not only against Sila. The certificate is a setting (SEAL_P12, a PKCS#12 file in base64,
// and SEAL_PASSPHRASE): an HSM or a qualified provider's is the owner's choice; without one the PDFs go unsealed.
// The seal is dated with the PDF's own date, so the same PDF always seals to the same bytes.

export type Seal = { p12: Buffer; passphrase: string; name: string; location: string };

// the package is CommonJS: its sign() hangs off the default export
const signpdf = ((signpdfModule as unknown as { default?: typeof signpdfModule }).default ?? signpdfModule) as { sign: (pdf: Buffer, signer: P12Signer, at?: Date) => Promise<Buffer> };

/** The seal from the settings, or none. A certificate that does not open is refused at start, not at the first PDF. */
export function sealFrom(c: { SEAL_P12?: string; SEAL_PASSPHRASE?: string; SEAL_NAME: string }): Seal | null {
  if (!c.SEAL_P12) return null;
  const p12 = Buffer.from(c.SEAL_P12, "base64"), passphrase = c.SEAL_PASSPHRASE ?? "";
  try {
    const opened = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(forge.util.createBuffer(p12.toString("binary"))), false, passphrase);
    const keys = opened.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] ?? [];
    const certs = opened.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] ?? [];
    if (!keys.length || !certs.length) throw new Error("it holds no key and certificate");
  } catch (e) {
    throw new Error(`SEAL_P12 does not open with SEAL_PASSPHRASE as a PKCS#12 key and certificate: ${(e as Error).message}`);
  }
  return { p12, passphrase, name: c.SEAL_NAME, location: "Kuwait" };
}

/** Save the PDF, sealed when there is a seal. */
export async function finish(pdf: PDFDocument, seal: Seal | null, at: Date, reason: string): Promise<Uint8Array> {
  if (!seal) return pdf.save({ useObjectStreams: false });
  pdflibAddPlaceholder({ pdfDoc: pdf, reason, contactInfo: "", name: seal.name, location: seal.location, signingTime: at, signatureLength: 16384, appName: "Sila" });
  const unsigned = Buffer.from(await pdf.save({ useObjectStreams: false }));
  return new Uint8Array(await signpdf.sign(unsigned, new P12Signer(seal.p12, { passphrase: seal.passphrase }), at));
}
