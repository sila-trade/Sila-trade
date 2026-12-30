import { parentPort } from "node:worker_threads";
import { PDFDocument } from "pdf-lib";

// Whether a PDF opens, on a thread of its own (lib/scan.ts fileOpens): its pages copied as the bank set and the filing
// package copy them (pdf/kit.ts documentPages), off the thread every request is answered on. A 25 MB file made of
// millions of names takes pdf-lib seconds to read; the server's thread meanwhile answers everyone else (audit 228
// KDR-03, FB-119).

const port = parentPort!;
port.on("message", (m: { id: number; bytes: Uint8Array }) => {
  void (async () => {
    let ok = false;
    try {
      const src = await PDFDocument.load(m.bytes, { ignoreEncryption: true, updateMetadata: false });
      ok = src.getPageCount() > 0 && (await (await PDFDocument.create()).copyPages(src, src.getPageIndices())).length > 0;
    } catch { ok = false; }
    port.postMessage({ id: m.id, ok });
  })();
});
