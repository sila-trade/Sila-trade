import net from "node:net";
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFStream } from "pdf-lib";

// What an upload may carry. A trade document is a page to read: a PDF that runs code (JavaScript), starts a program
// (Launch), carries other files (embedded files), submits or imports data, or holds rich media or an XFA form is refused,
// whatever it says it is. The objects are read as the PDF defines them, compressed object streams included, so hiding a
// dictionary in one doesn't get it past. When an antivirus daemon (ClamAV's clamd) is configured, every upload is also
// scanned by it before it is kept, and refused if it finds anything or can't be reached.

/** The names that make a PDF do something rather than show something. */
const ACTIVE = new Map<string, string>([
  ["JavaScript", "JavaScript"], ["JS", "JavaScript"], ["Launch", "a launch action"], ["EmbeddedFile", "an embedded file"],
  ["EmbeddedFiles", "embedded files"], ["RichMedia", "rich media"], ["XFA", "an XFA form"], ["SubmitForm", "a form that submits data"],
  ["ImportData", "a data import"], ["GoToE", "a link into an embedded file"],
]);

/** The active content a PDF holds, by kind; empty when it only shows pages. */
export async function activePdf(bytes: Buffer): Promise<string[]> {
  const found = new Set<string>();
  const note = (name: string) => { const k = ACTIVE.get(name); if (k) found.add(k); };
  // the raw bytes outside stream data (binary there can spell anything), with names' #xx escapes read as what they
  // spell: what the parser might miss or not reach
  const raw = bytes.toString("latin1").replace(/stream\r?\n[\s\S]*?endstream/g, "stream endstream").replace(/\/((?:[A-Za-z0-9]|#[0-9A-Fa-f]{2})+)/g, (_, n: string) => `/${n.replace(/#([0-9A-Fa-f]{2})/g, (_m, h: string) => String.fromCharCode(parseInt(h, 16)))}`);
  for (const name of ACTIVE.keys()) if (new RegExp(`/${name}(?![A-Za-z0-9])`).test(raw)) note(name);
  // and every object as the PDF defines it, compressed object streams included
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false });
  } catch { return [...found]; }
  const visit = (o: unknown, depth = 0) => {
    if (depth > 12 || !o) return;
    if (o instanceof PDFDict || o instanceof PDFStream) {
      const dict = o instanceof PDFStream ? o.dict : o;
      for (const [k, v] of dict.entries()) {
        note(k.decodeText());
        if (v instanceof PDFName) note(v.decodeText());
        visit(v, depth + 1);
      }
    } else if (o instanceof PDFArray) {
      for (const v of o.asArray()) { if (v instanceof PDFName) note(v.decodeText()); visit(v, depth + 1); }
    }
  };
  for (const [, obj] of doc.context.enumerateIndirectObjects()) visit(obj instanceof PDFRawStream ? obj.dict : obj);
  visit(doc.catalog);
  return [...found];
}

export type Clamd = { host: string; port: number; timeoutMs: number };

/** ClamAV's verdict on the bytes (clamd INSTREAM): clean, or the signature it found. Throws when clamd can't answer. */
export function clamScan(c: Clamd, bytes: Buffer): Promise<{ clean: true } | { clean: false; signature: string }> {
  return new Promise((resolve, reject) => {
    const sock = net.createConnection({ host: c.host, port: c.port });
    let answer = "";
    const fail = (e: Error) => { sock.destroy(); reject(e); };
    sock.setTimeout(c.timeoutMs, () => fail(new Error("clamd timed out")));
    sock.on("error", fail);
    sock.on("data", (d) => { answer += d.toString("latin1"); });
    sock.on("end", () => {
      const line = answer.replace(/\0/g, "").trim();
      if (/:\s*OK$/.test(line)) resolve({ clean: true });
      else if (/FOUND$/.test(line)) resolve({ clean: false, signature: line.replace(/^.*?:\s*/, "").replace(/\s*FOUND$/, "") });
      else reject(new Error(`clamd: ${line || "no answer"}`));
    });
    sock.on("connect", () => {
      sock.write("zINSTREAM\0");
      const CHUNK = 64 * 1024;
      for (let i = 0; i < bytes.length; i += CHUNK) {
        const part = bytes.subarray(i, i + CHUNK);
        const len = Buffer.alloc(4);
        len.writeUInt32BE(part.length);
        sock.write(len);
        sock.write(part);
      }
      sock.end(Buffer.alloc(4));
    });
  });
}
