import net from "node:net";
import zlib from "node:zlib";
import { pngTooBig, sniff } from "./sniff";

// What an upload may carry. A trade document is a page to read: a PDF that runs code (JavaScript), starts a program
// (Launch), carries other files (embedded files), submits or imports data, or holds rich media or an XFA form is refused,
// whatever it says it is. Every object is read, those kept in compressed object streams included, so hiding a dictionary
// in one doesn't get it past; a file whose objects can't be read that way is refused, not passed. When an antivirus
// daemon (ClamAV's clamd) is configured, every upload is also scanned by it before it is kept, and refused if it finds
// anything or can't be reached.

/** The names that make a PDF do something rather than show something. */
const ACTIVE = new Map<string, string>([
  ["JavaScript", "JavaScript"], ["JS", "JavaScript"], ["Launch", "a launch action"], ["EmbeddedFile", "an embedded file"],
  ["EmbeddedFiles", "embedded files"], ["RichMedia", "rich media"], ["XFA", "an XFA form"], ["SubmitForm", "a form that submits data"],
  ["ImportData", "a data import"], ["GoToE", "a link into an embedded file"],
]);

/** what a PDF's object streams may come to, decompressed, before the file is refused rather than read */
const MAX_INFLATED = 64 * 1024 * 1024;

/**
 * The PDF's bytes outside stream data (binary there can spell anything), and the decompressed content of its object
 * streams, where objects can be kept compressed: one pass, linear in the file's size, each stream's data skipped to the
 * first `endstream` after it. An object stream that can't be read (encrypted, an unknown filter, or decompressing
 * past the cap) is a reason to refuse: what it holds can't be checked.
 */
function readable(bytes: Buffer): { text: string; unreadable?: string } {
  const raw = bytes.toString("latin1");
  const re = /stream\r?\n/g;
  let out = "", i = 0, m: RegExpExecArray | null, inflated = 0;
  const inner: string[] = [];
  while ((m = re.exec(raw))) {
    const end = raw.indexOf("endstream", re.lastIndex);
    // a stream that never ends: no PDF writer makes one, and parsers (pdf-lib's among them) take quadratic time on many
    if (end < 0) return { text: "", unreadable: "an incomplete part (the file may be damaged)" };
    const head = raw.slice(Math.max(i, m.index - 4096), m.index);
    const dict = head.slice(head.lastIndexOf("obj"));
    if (/\/Type\s*\/ObjStm\b/.test(dict)) {
      const data = bytes.subarray(re.lastIndex, end);
      if (/\/Encrypt\b/.test(raw)) return { text: "", unreadable: "protected (encrypted) contents" };
      if (/\/Filter/.test(dict) && !/\/Filter\s*(\[\s*)?\/FlateDecode\s*\]?\s*[/>]/.test(dict)) return { text: "", unreadable: "compressed contents Sila can't read" };
      let content: Buffer;
      try {
        const left = MAX_INFLATED - inflated;
        content = /\/FlateDecode/.test(dict) ? zlib.inflateSync(data, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: left }) : data;
      } catch (e) {
        return { text: "", unreadable: (e as { code?: string }).code === "ERR_BUFFER_TOO_LARGE" ? "compressed contents too large to check" : "compressed contents Sila can't read" };
      }
      inflated += content.length;
      inner.push(content.toString("latin1"));
    }
    out += raw.slice(i, m.index) + "stream endstream";
    i = re.lastIndex = end + 9;
  }
  return { text: `${out}${raw.slice(i)}\n${inner.join("\n")}` };
}

/** The active content a PDF holds, by kind; empty when it only shows pages. */
export async function activePdf(bytes: Buffer): Promise<string[]> {
  const found = new Set<string>();
  const note = (name: string) => { const k = ACTIVE.get(name); if (k) found.add(k); };
  // the bytes outside stream data and inside object streams, with names' #xx escapes read as what they spell: what the
  // parser might miss or not reach
  const r = readable(bytes);
  if (r.unreadable) return [r.unreadable];
  const raw = r.text.replace(/\/((?:[A-Za-z0-9]|#[0-9A-Fa-f]{2})+)/g, (_, n: string) => `/${n.replace(/#([0-9A-Fa-f]{2})/g, (_m, h: string) => String.fromCharCode(parseInt(h, 16)))}`);
  for (const name of ACTIVE.keys()) if (new RegExp(`/${name}(?![A-Za-z0-9])`).test(raw)) note(name);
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

/**
 * Whether a PDF's compressed parts stay within reason when read: a part may grow to 16 MB, or to 100 times its own
 * size, and all of them together to 1.5 GB. A part that grows past that is a bomb (a little compressed data made to
 * fill the memory of whatever opens it), never a document. Read one part at a time, each stopped at its own limit.
 */
export function pdfExpands(bytes: Buffer): boolean {
  const raw = bytes.toString("latin1");
  const re = /stream\r?\n/g;
  let m: RegExpExecArray | null, total = 0, i = 0;
  while ((m = re.exec(raw))) {
    const end = raw.indexOf("endstream", re.lastIndex);
    if (end < 0) break;
    const dict = raw.slice(Math.max(i, m.index - 4096), m.index);
    const data = bytes.subarray(re.lastIndex, end);
    if (/\/FlateDecode/.test(dict.slice(dict.lastIndexOf("obj")))) {
      const most = Math.max(16 * 1024 * 1024, data.length * 100);
      try { total += zlib.inflateSync(data, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: most }).length; }
      catch (e) { if ((e as { code?: string }).code === "ERR_BUFFER_TOO_LARGE") return true; }
      if (total > 1536 * 1024 * 1024) return true;
    }
    i = re.lastIndex = end + 9;
  }
  return false;
}

/** Why a file isn't kept: a type Sila doesn't take, a PDF that does something, or what the antivirus says. */
export type Refusal = { code: "unsupported_file" | "active_content" | "too_complex" | "image_too_large" | "infected" | "scan_unavailable"; status: number; message: string; signature?: string };

/**
 * Whether a file may be kept, wherever it comes from (an upload, a partner platform's eBL, a carrier's issuance): what
 * its bytes are, never what it claims; a PDF with active content refused; the antivirus, when configured, has the
 * last word and refuses when it can't be reached.
 */
export async function admissible(bytes: Buffer, clamav?: string): Promise<{ ok: true; mime: string } | ({ ok: false } & Refusal)> {
  const mime = sniff(bytes);
  if (!mime) return { ok: false, code: "unsupported_file", status: 415, message: "PDF, PNG, JPEG, TIFF or WebP" };
  if (mime === "application/pdf") {
    const active = await activePdf(bytes);
    if (active.length) return { ok: false, code: "active_content", status: 422, message: `The PDF carries ${active.join(", ")}. Save it as a plain PDF (print to PDF) and upload that.` };
    if (pdfExpands(bytes)) return { ok: false, code: "too_complex", status: 422, message: "The PDF can't be read safely. Save it as a plain PDF (print to PDF) and upload that." };
  }
  if (mime === "image/png" && pngTooBig(bytes)) return { ok: false, code: "image_too_large", status: 422, message: "This image is too large to take. Save it as a JPEG, or smaller." };
  if (clamav) {
    const [host, port] = clamav.split(":");
    const v = await clamScan({ host, port: Number(port), timeoutMs: 15_000 }, bytes).catch(() => null);
    if (!v) return { ok: false, code: "scan_unavailable", status: 503, message: "The file can't be scanned right now. Try again in a moment." };
    if (!v.clean) return { ok: false, code: "infected", status: 422, message: "The antivirus found something in this file; it wasn't kept.", signature: v.signature };
  }
  return { ok: true, mime };
}
