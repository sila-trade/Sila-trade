/**
 * A PDF the upload check takes (lib/scan.ts admissible): one blank page, which opens and copies as the bank set and the
 * filing package copy it; `tag` makes its bytes, and so its fingerprint, its own (audit 228 KDR-03).
 */
export const onePagePdf = (tag = "") => Buffer.from(`%PDF-1.7\n% ${tag}\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n`, "latin1");
