import net from "node:net";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import zlib from "node:zlib";
import sharp from "sharp";
import { PNG_MAX_PIXELS, pngTooBig, sniff } from "./sniff";

// What an upload may carry. A trade document is a page to read: a PDF that runs code (JavaScript), starts a program
// (Launch), carries other files (embedded files), submits or imports data, or holds rich media or an XFA form is refused,
// whatever it says it is. Every object is read, those kept in compressed object streams included, so hiding a dictionary
// in one doesn't get it past; a file whose objects can't be read that way is refused, not passed. When an antivirus
// daemon (ClamAV's clamd) is configured, every upload is also scanned by it before it is kept, and refused if it finds
// anything or can't be reached.

/** The names that make a PDF do something rather than show something. */
// (each kind by one description, so a PDF that carries both names of one thing is told it once: audit run 2 t8-12)
const ACTIVE = new Map<string, string>([
  ["JavaScript", "JavaScript"], ["JS", "JavaScript"], ["Launch", "a launch action"], ["EmbeddedFile", "an embedded file"],
  ["EmbeddedFiles", "an embedded file"], ["RichMedia", "rich media"], ["XFA", "an XFA form"], ["SubmitForm", "a form that submits data"],
  ["ImportData", "a data import"], ["GoToE", "a link into an embedded file"],
]);

/**
 * Each name as the file may spell it: every letter as itself or its #xx escape, and the name ending there (not followed
 * by a letter or digit, written out or escaped). Read without unescaping a copy of the file first.
 */
const hex = (c: string) => c.charCodeAt(0).toString(16).replace(/[a-f]/g, (h) => `[${h}${h.toUpperCase()}]`);
const ALNUM_ESCAPED = "#(?:3[0-9]|4[1-9A-Fa-f]|5[0-9Aa]|6[1-9A-Fa-f]|7[0-9Aa])";
const nameSrc = (name: string) => `/${[...name].map((c) => `(?:${c}|#${hex(c)})`).join("")}(?![A-Za-z0-9]|${ALNUM_ESCAPED})`;
const ACTIVE_NAMES = [...ACTIVE].map(([name, kind]) => ({ kind, re: new RegExp(nameSrc(name)) }));

// An action a PDF runs by itself, unasked: on opening the document (/OpenAction), or on a trigger of the document, a
// page or a field (/AA, additional actions: a page opened or closed, the file printed, a cursor passing over). The rule is
// turned round for these: on opening, only showing a page of the document itself may run (a destination, or a /GoTo
// action with nothing after it); additional actions are refused whatever they do (no trade document needs a trigger);
// every other kind is refused, named above or not. Audit SEC-A022, PS-05: the list of kinds
// above is what a PDF may not do at all, and an action of a kind it didn't name (/URI, opening an outside address by
// itself) was kept. A link the reader clicks (a link annotation's /A) is the reader's own act, and stays.
const SELF_RUNNING = "an action that runs by itself";
const AA = new RegExp(nameSrc("AA"));
/** an object stream named in a dictionary Sila can't read as one: refused, as one it can't open */
const FLATE = new RegExp(nameSrc("FlateDecode"));
const TYPE_OBJSTM = new RegExp(`${nameSrc("Type")}\\s*${nameSrc("ObjStm")}`);
const OPEN_ACTION = new RegExp(`${nameSrc("OpenAction")}\\s*(\\[|<<|(\\d+)\\s+(\\d+)\\s+R)`, "g");
/**
 * How far one action's text may run: an action is a few hundred bytes, and one that runs past this is unreadable (and so
 * refused). Unbounded, a file of many actions read the rest of the file for each one (audit FB-119).
 */
const ACTION_MAX = 64 * 1024;
/** A dictionary written inline from `at` (its opening "<<"), to its matching ">>"; undefined when that is past ACTION_MAX. */
const dictAt = (text: string, at: number) => {
  let depth = 0;
  const stop = Math.min(text.length - 1, at + ACTION_MAX);
  for (let i = at; i < stop; i++) {
    if (text[i] === "<" && text[i + 1] === "<") { depth++; i++; } else if (text[i] === ">" && text[i + 1] === ">") { depth--; i++; if (!depth) return text.slice(at, i + 1); }
  }
  return undefined;
};
/** A PDF name as it spells itself, its #xx escapes read. */
const nameOf = (raw: string) => raw.replace(/#([0-9A-Fa-f]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
/**
 * The entries of a dictionary written from its opening "<<", its own level only: each key (a name, escapes read) to its
 * value's text. Strings, hex strings, arrays and nested dictionaries are skipped whole, so a word written inside one is
 * never taken for an entry of the action (audit 4 PS-06: "/S /GoTo" inside the address of a /URI action, or in a
 * dictionary nested in it, passed for a /GoTo). Undefined when the text isn't one dictionary.
 */
const REF = /\d+\s+\d+\s+R\b/y;
function entries(body: string): Map<string, string> | undefined {
  const t = body.trimStart();
  if (!t.startsWith("<<")) return undefined;
  const out = new Map<string, string>();
  let i = 2, key: string | undefined;
  /** the end of the value (or key) starting at i */
  const skip = (at: number): number => {
    const c = t[at];
    if (c === "(") { // a string: nested brackets and backslash escapes
      let depth = 0;
      for (let k = at; k < t.length; k++) {
        if (t[k] === "\\") { k++; continue; }
        if (t[k] === "(") depth++; else if (t[k] === ")" && !--depth) return k + 1;
      }
      return t.length;
    }
    if (c === "<" && t[at + 1] === "<") { // a nested dictionary
      let depth = 0;
      for (let k = at; k < t.length; k++) {
        if (t[k] === "(") { k = skip(k) - 1; continue; }
        if (t[k] === "<" && t[k + 1] === "<") { depth++; k++; } else if (t[k] === ">" && t[k + 1] === ">") { depth--; k++; if (!depth) return k + 1; }
      }
      return t.length;
    }
    if (c === "<") { const e = t.indexOf(">", at); return e < 0 ? t.length : e + 1; } // a hex string
    if (c === "[") { // an array
      let depth = 0;
      for (let k = at; k < t.length; k++) {
        if (t[k] === "(" || (t[k] === "<")) { k = skip(k) - 1; continue; }
        if (t[k] === "[") depth++; else if (t[k] === "]" && !--depth) return k + 1;
      }
      return t.length;
    }
    if (c === "/") { let k = at + 1; while (k < t.length && !/[\s/<>[\]()%{}]/.test(t[k])) k++; return k; }
    // a number, a boolean, null, or a reference "n g R" (read as one value)
    REF.lastIndex = at;
    const ref = REF.exec(t);
    if (ref) return at + ref[0].length;
    let k = at; while (k < t.length && !/[\s/<>[\]()%]/.test(t[k])) k++; return Math.max(k, at + 1);
  };
  while (i < t.length) {
    while (i < t.length && /\s/.test(t[i])) i++;
    if (t.startsWith(">>", i)) return key === undefined ? out : undefined;
    const end = skip(i);
    const tok = t.slice(i, end);
    if (key === undefined) {
      if (!tok.startsWith("/")) return undefined;
      key = nameOf(tok.slice(1));
    } else { out.set(key, tok); key = undefined; }
    i = end;
  }
  return undefined;
}
/**
 * Each stream's own dictionary, wherever it starts (audit 228 KSEC-01: read in a window of the 4096 bytes before
 * "stream", an object stream whose dictionary was padded past it was never opened, and what it held was never checked):
 * the text from its object's "n g obj" to the stream, found among the objects' starts, which are read once.
 */
function streamDicts(raw: string) {
  const starts = [...raw.matchAll(/(?:^|[^0-9])\d+\s+\d+\s+obj\b/g)].map((m) => m.index! + m[0].length);
  return (at: number, from: number): string => {
    let lo = 0, hi = starts.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (starts[mid] < at) lo = mid + 1; else hi = mid; }
    return raw.slice(Math.max(lo > 0 ? starts[lo - 1] : from, from), at);
  };
}
/** A name entry's names in order, their escapes read ("/Fl#61teDecode" is /FlateDecode); [] when absent. */
const namesIn = (v: string | undefined) => v === undefined ? [] : [...v.matchAll(/\/[^\s/<>[\]()%{}]+/g)].map((m) => nameOf(m[0]));
/**
 * A compressed part's data as written before its predictor (/DecodeParms /Predictor): PNG's row filters (10 to 15) or
 * TIFF's (2, eight bits a sample). Read without it, an object stream written with one is scrambled, and its objects are
 * never checked (audit 228 KSEC-01). Undefined for a predictor Sila can't read: the part is then refused, not passed.
 */
function unpredict(data: Buffer, parms: Map<string, string> | undefined): Buffer | undefined {
  const num = (k: string, d: number) => { const v = parms?.get(k)?.trim(); return v === undefined ? d : /^\d+$/.test(v) ? Number(v) : NaN; };
  const predictor = num("Predictor", 1), colors = num("Colors", 1), bits = num("BitsPerComponent", 8), columns = num("Columns", 1);
  if (predictor === 1) return data;
  if (![colors, bits, columns].every((n) => Number.isInteger(n) && n > 0)) return undefined;
  const bpp = Math.max(1, Math.ceil((colors * bits) / 8)), row = Math.ceil((colors * bits * columns) / 8);
  if (predictor === 2) {
    if (bits !== 8) return undefined;
    const out = Buffer.from(data);
    for (let r = 0; r < out.length; r += row) for (let k = r + bpp; k < Math.min(r + row, out.length); k++) out[k] = (out[k] + out[k - bpp]) & 0xff;
    return out;
  }
  if (predictor < 10 || predictor > 15) return undefined;
  const rows = Math.floor(data.length / (row + 1)), out = Buffer.alloc(rows * row);
  for (let r = 0; r < rows; r++) {
    const f = data[r * (row + 1)], src = r * (row + 1) + 1, dst = r * row;
    if (f > 4) return undefined;
    for (let k = 0; k < row; k++) {
      const a = k >= bpp ? out[dst + k - bpp] : 0, b = r ? out[dst - row + k] : 0, c = r && k >= bpp ? out[dst - row + k - bpp] : 0, x = data[src + k];
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      out[dst + k] = (x + (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
    }
  }
  return out;
}
/**
 * An action run on opening that only shows a page of the document: a destination (an array), or an action whose own
 * type (its /S entry, read as a name) is /GoTo with no action after it (/Next). Anything else, or an action that can't
 * be read as one dictionary, runs something.
 */
const onlyShowsAPage = (body: string) => {
  if (/^\s*\[/.test(body)) return true;
  const e = entries(body);
  return !!e && nameOf(e.get("S") ?? "") === "/GoTo" && !e.has("Next");
};
/**
 * The objects written out in the file, read once however many references ask (audit FB-119: a search over the whole file
 * for each reference, and a parse of it for each one kept in an object stream, took time growing with their square):
 * each object's number to where its text runs, up to the first "endobj" after it, in the first part that writes it, the
 * last one written there (a file updated in place writes the object again after the first, and readers take the last).
 */
function writtenObjects(parts: string[]): Map<string, { part: string; from: number; to: number }> {
  const out = new Map<string, { part: string; from: number; to: number }>();
  for (const part of parts) {
    const ends = [...part.matchAll(/\bendobj/g)].map((m) => m.index!);
    const here = new Map<string, { part: string; from: number; to: number }>();
    for (const m of part.matchAll(/(?:^|[^0-9])(\d+)\s+(\d+)\s+obj\b/g)) {
      const from = m.index! + m[0].length;
      let lo = 0, hi = ends.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (ends[mid] < from) lo = mid + 1; else hi = mid; }
      if (lo < ends.length) here.set(`${Number(m[1])} ${Number(m[2])}`, { part, from, to: ends[lo] });
    }
    for (const [k, v] of here) if (!out.has(k)) out.set(k, v);
  }
  return out;
}
/**
 * The text of the object a reference names: written out in the file, or (kept in an object stream) as the parser reads
 * it; undefined when it can't be read or runs past ACTION_MAX. The file is indexed, and parsed, at most once.
 */
function objectReader(bytes: Buffer, parts: string[]) {
  let written: ReturnType<typeof writtenObjects> | undefined;
  let parsed: Promise<((n: number, g: number) => string | undefined) | undefined> | undefined;
  return async (n: string, g: string): Promise<string | undefined> => {
    written ??= writtenObjects(parts);
    const w = written.get(`${Number(n)} ${Number(g)}`);
    if (w) return w.to - w.from > ACTION_MAX ? undefined : w.part.slice(w.from, w.to);
    parsed ??= (async () => {
      try {
        const { PDFDocument, PDFRef } = await import("pdf-lib");
        const d = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false });
        return (a: number, b: number) => d.context.lookup(PDFRef.of(a, b))?.toString();
      } catch { return undefined; }
    })();
    const text = (await parsed)?.(Number(n), Number(g));
    return text !== undefined && text.length > ACTION_MAX ? undefined : text;
  };
}
/**
 * Whether the PDF runs an action by itself that does more than show one of its pages. The actions' texts read come to at
 * most twice the file and a megabyte (one document has an action on opening or a few, each a few hundred bytes); a file
 * whose actions take more, nested in each other or named over and over, can't be checked in its time, and is refused.
 */
async function runsByItself(bytes: Buffer, parts: string[]): Promise<boolean> {
  if (parts.some((p) => AA.test(p))) return true;
  const objectText = objectReader(bytes, parts);
  // (an object named again is judged once)
  const judged = new Set<string>();
  let budget = 2 * parts.reduce((n, p) => n + p.length, 0) + 1024 * 1024;
  for (const p of parts) {
    for (const m of p.matchAll(OPEN_ACTION)) {
      const ref = m[2] === undefined ? undefined : `${Number(m[2])} ${Number(m[3])}`;
      if (ref !== undefined && judged.has(ref)) continue;
      // (an action that can't be read is refused: what it does can't be checked)
      const body = m[1] === "[" ? "[" : m[1] === "<<" ? dictAt(p, m.index! + m[0].length - 2) : await objectText(m[2], m[3]);
      if (body === undefined || (budget -= body.length + m[0].length) < 0 || !onlyShowsAPage(body)) return true;
      if (ref !== undefined) judged.add(ref);
    }
  }
  return false;
}

/** what a PDF's object streams may come to, decompressed, before the file is refused rather than read */
const MAX_INFLATED = 16 * 1024 * 1024;

/**
 * The PDF's bytes outside stream data (binary there can spell anything), and the decompressed content of its object
 * streams, where objects can be kept compressed: one pass, linear in the file's size, each stream's data skipped to the
 * first `endstream` after it. An object stream that can't be read (encrypted, an unknown filter, or decompressing
 * past the cap) is a reason to refuse: what it holds can't be checked.
 */
function readable(bytes: Buffer): { parts: string[]; unreadable?: string } {
  const raw = bytes.toString("latin1");
  const re = /stream\r?\n/g;
  let out = "", i = 0, m: RegExpExecArray | null, inflated = 0;
  const inner: string[] = [];
  // (asked once: asked for each object stream, a file of many small ones took time growing with their square; FB-119)
  const protectedFile = /\/Encrypt\b/.test(raw);
  const dictOf = streamDicts(raw);
  while ((m = re.exec(raw))) {
    const end = raw.indexOf("endstream", re.lastIndex);
    // a stream that never ends: no PDF writer makes one, and parsers (pdf-lib's among them) take quadratic time on many
    if (end < 0) return { parts: [], unreadable: "an incomplete part (the file may be damaged)" };
    // (the stream's dictionary read as one, its names with their escapes read: "/Ty#70e /ObjStm" is an object stream)
    const dict = dictOf(m.index, i), e = entries(dict);
    const objStm = e ? nameOf(e.get("Type") ?? "") === "/ObjStm" : TYPE_OBJSTM.test(dict);
    if (objStm) {
      const data = bytes.subarray(re.lastIndex, end);
      if (protectedFile) return { parts: [], unreadable: "protected (encrypted) contents" };
      const filters = namesIn(e?.get("Filter"));
      if (!e || filters.length > 1 || filters.some((f) => f !== "/FlateDecode")) return { parts: [], unreadable: "compressed contents Sila can't read" };
      // (its predictor, written directly or as the one entry of a list; one Sila can't read is refused)
      const parmsText = e.get("DecodeParms")?.replace(/^\[\s*/, "");
      const parms = parmsText === undefined || /^null\b/.test(parmsText) ? undefined : entries(parmsText);
      if (parmsText !== undefined && !parms && !/^null\b/.test(parmsText)) return { parts: [], unreadable: "compressed contents Sila can't read" };
      let content: Buffer | undefined;
      try {
        const left = MAX_INFLATED - inflated;
        content = filters.length ? zlib.inflateSync(data, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: left }) : data;
      } catch (e) {
        return { parts: [], unreadable: (e as { code?: string }).code === "ERR_BUFFER_TOO_LARGE" ? "compressed contents too large to check" : "compressed contents Sila can't read" };
      }
      content = unpredict(content, parms);
      if (!content) return { parts: [], unreadable: "compressed contents Sila can't read" };
      inflated += content.length;
      inner.push(content.toString("latin1"));
    }
    out += raw.slice(i, m.index) + "stream endstream";
    i = re.lastIndex = end + 9;
  }
  return { parts: [`${out}${raw.slice(i)}`, ...inner] };
}

/** The active content a PDF holds, by kind; empty when it only shows pages. */
export async function activePdf(bytes: Buffer): Promise<string[]> {
  // the bytes outside stream data and inside object streams, names read with their #xx escapes as what they spell: what
  // the parser might miss or not reach
  const r = readable(bytes);
  if (r.unreadable) return [r.unreadable];
  const kinds = ACTIVE_NAMES.filter((n) => r.parts.some((p) => n.re.test(p))).map((n) => n.kind);
  if (await runsByItself(bytes, r.parts)) kinds.push(SELF_RUNNING);
  return [...new Set(kinds)];
}

export type Clamd = { host: string; port: number; timeoutMs: number };
/** clamd's address from the setting (CLAMAV, host:port). */
export const clamdAt = (clamav: string, timeoutMs: number): Clamd => { const [host, port] = clamav.split(":"); return { host, port: Number(port), timeoutMs }; };

/** Whether clamd answers (its PING): asked by the monitoring each minute (ops/services.ts; audit 228 KDR-12). */
export function clamPing(c: Clamd): Promise<boolean> {
  return new Promise((resolve) => {
    const sock = net.createConnection({ host: c.host, port: c.port });
    let answer = "";
    const done = (ok: boolean) => { sock.destroy(); resolve(ok); };
    sock.setTimeout(c.timeoutMs, () => done(false));
    sock.on("error", () => done(false));
    sock.on("data", (d) => { answer += d.toString("latin1"); if (answer.includes("PONG")) done(true); });
    sock.on("end", () => done(answer.includes("PONG")));
    sock.on("connect", () => sock.write("zPING\0"));
  });
}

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
 * fill the memory of whatever opens it), never a document. Read one part at a time, each stopped at its own limit, and
 * only counted as it is read, a piece at a time: a part is never held whole, so a bomb costs time, not memory.
 */
export async function pdfExpands(bytes: Buffer): Promise<boolean> {
  const raw = bytes.toString("latin1");
  const re = /stream\r?\n/g;
  let m: RegExpExecArray | null, total = 0, i = 0, inline = 0, since = performance.now();
  const dictOf = streamDicts(raw);
  while ((m = re.exec(raw))) {
    const end = raw.indexOf("endstream", re.lastIndex);
    if (end < 0) break;
    // (the other parties' requests answered between, every 50 ms)
    if (performance.now() - since > 50) { await new Promise((ok) => setImmediate(ok)); since = performance.now(); }
    const dict = dictOf(m.index, i);
    const data = bytes.subarray(re.lastIndex, end);
    if (FLATE.test(dict)) {
      const most = Math.max(16 * 1024 * 1024, data.length * 100);
      // (a small part read at once, the parts read so at most 16 MB in all: read each as a stream of its own, a file of
      // many small parts took the server's thread some seconds; audit FB-119)
      const small = inline < SMALL_INFLATED ? inflatedAtOnce(data) : undefined;
      if (small !== undefined) inline += small;
      const n = small ?? await inflatedSize(data, Math.min(most, 1536 * 1024 * 1024 - total));
      if (n > most) return true;
      total += n;
      if (total > 1536 * 1024 * 1024) return true;
    }
    i = re.lastIndex = end + 9;
  }
  return false;
}

/**
 * The objects a PDF may hold: far past any document (one of a thousand pages holds some tens of thousands), short of
 * what opening it takes (pdf-lib holds each: 100,000 tiny objects take 28 MB and two seconds, a million more than the
 * server has).
 */
const MAX_OBJECTS = 100_000;

/**
 * How many objects a PDF holds: those written out, each object stream once more as itself (one written with no number
 * of its own is read as much as one with), and those its object streams say they carry (an object stream's /Type
 * /ObjStm and its /N, either first, with no ">" between them). One pass each (audit FB-119: a run of digits, or a /N
 * with no ">" after it, was read again from each of its characters; and object streams with no number were uncounted).
 */
export function pdfObjects(bytes: Buffer): number {
  const raw = bytes.toString("latin1");
  let n = 0;
  const written = /(?<![0-9])\d+\s+\d+\s+obj\b/g;
  while (written.exec(raw)) n++;
  // (each mark in order: a type waiting for its count, or a count waiting for its type, until a ">" ends the dictionary)
  const mark = /\/Type\s*\/ObjStm\b|\/N\s+(\d+)|>/g;
  let waiting: "type" | number | undefined;
  for (let m; (m = mark.exec(raw));) {
    if (m[0] === ">") waiting = undefined;
    else if (m[1] === undefined) { n++; if (typeof waiting === "number") { n += waiting; waiting = undefined; } else waiting ??= "type"; }
    else if (waiting === "type") { n += Number(m[1]); waiting = undefined; } else waiting ??= Number(m[1]);
  }
  return n;
}

/** Whether a PDF would take more than its reading is worth: too many objects, or parts that grow past reason. */
export async function pdfTooComplex(bytes: Buffer): Promise<boolean> {
  return pdfObjects(bytes) > MAX_OBJECTS || await pdfExpands(bytes);
}

/** how much a part read at once may come to, and all parts read so together */
const SMALL_PART = 64 * 1024;
const SMALL_INFLATED = 16 * 1024 * 1024;
/** What deflated data comes to when that is at most SMALL_PART; undefined when it is more, or damaged (read as a stream). */
function inflatedAtOnce(data: Buffer): number | undefined {
  try { return zlib.inflateSync(data, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: SMALL_PART }).length; } catch { return undefined; }
}
/** What deflated data comes to, counted as it is read, never held: past `stop`, reading stops (and a size past it is given). */
function inflatedSize(data: Buffer, stop: number): Promise<number> {
  return new Promise((resolve) => {
    const z = zlib.createInflate({ finishFlush: zlib.constants.Z_SYNC_FLUSH, chunkSize: 64 * 1024 });
    let n = 0, done = false;
    const finish = () => { if (!done) { done = true; resolve(n); } };
    z.on("data", (c: Buffer) => { n += c.length; if (n > stop) { finish(); z.destroy(); } });
    // damaged data counts for what was read before it (the reader or the PDF library refuses the rest)
    z.on("end", finish); z.on("error", finish); z.on("close", finish);
    z.end(data);
  });
}

/** Why a file isn't kept: a type Sila doesn't take, a PDF that does something, or what the antivirus says. */
export type Refusal = { code: "unsupported_file" | "active_content" | "too_complex" | "image_too_large" | "damaged_file" | "infected" | "scan_unavailable"; status: number; message: string; signature?: string };

/** A PDF protected with a security handler: its trailer names an /Encrypt dictionary. */
export const encrypted = (bytes: Buffer) => /\/Encrypt\s*(?:\d+\s+\d+\s+R|<<)/.test(bytes.toString("latin1"));

/** Markup a document or an image never holds as itself, and how far past a PDF's last end marker a file may run. */
const MARKUP = /<(?:script|html|iframe|svg|object|embed)[\s>/]/i;
const PAST_EOF = 2048;
export function polyglot(bytes: Buffer, mime: string): boolean {
  if (MARKUP.test(bytes.toString("latin1"))) return true;
  if (mime === "application/pdf") {
    const end = bytes.lastIndexOf("%%EOF");
    if (end >= 0 && bytes.length - end - 5 > PAST_EOF) return true;
  }
  return false;
}

/**
 * Whether a file may be kept, wherever it comes from (an upload, a partner platform's eBL, a carrier's issuance): what
 * its bytes are, never what it claims; a PDF with active content refused; the antivirus, when configured, has the
 * last word and refuses when it can't be reached.
 */
/** Whether a file opens as what it says it is: a PDF with at least one page, an image whose picture reads to its end. */
export async function fileOpens(bytes: Buffer, mime: string): Promise<boolean> {
  try {
    // (its pages copied as the bank set and the filing package copy them, on a thread of its own: lib/opens-worker.ts)
    if (mime === "application/pdf") return await pdfOpens(bytes);
    // (every pixel read, as a page of the PDF draws it: a photo cut off on its way reads its header, not its picture)
    const { info } = await sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS, sequentialRead: true, failOn: "error" }).resize(64, 64, { fit: "inside" }).raw().toBuffer({ resolveWithObject: true });
    return info.width > 0 && info.height > 0;
  } catch { return false; }
}

/** The thread PDFs are opened on (one, started when first needed, its heap capped), and the answers it owes. */
const OPENS_HEAP_MB = 256;
let opener: Worker | undefined, asked = 0;
const owed = new Map<number, (ok: boolean) => void>();
function pdfOpens(bytes: Buffer): Promise<boolean> {
  if (!opener) {
    // the bundle's own file beside the server's (dist/opens-worker.js); from the source, through tsx (dev, tests)
    const fromSource = import.meta.url.endsWith(".ts");
    const file = fileURLToPath(new URL(fromSource ? "./opens-worker.ts" : "./opens-worker.js", import.meta.url));
    const w = new Worker(file, { resourceLimits: { maxOldGenerationSizeMb: OPENS_HEAP_MB }, ...(fromSource ? { execArgv: ["--import", "tsx"] } : {}) });
    w.on("message", (m: { id: number; ok: boolean }) => { owed.get(m.id)?.(m.ok); owed.delete(m.id); });
    // (a thread that stopped, past its memory on a file: that file doesn't open, and the next starts afresh)
    const gone = () => { for (const [id, done] of owed) { done(false); owed.delete(id); } if (opener === w) opener = undefined; };
    w.on("error", gone);
    w.on("exit", gone);
    w.unref();
    opener = w;
  }
  const id = ++asked, own = new Uint8Array(bytes);
  return new Promise<boolean>((done) => { owed.set(id, done); opener!.postMessage({ id, bytes: own }, [own.buffer as ArrayBuffer]); });
}

export async function admissible(bytes: Buffer, clamav?: string): Promise<{ ok: true; mime: string } | ({ ok: false } & Refusal)> {
  const mime = sniff(bytes);
  if (!mime) return { ok: false, code: "unsupported_file", status: 415, message: "PDF, PNG, JPEG, TIFF or WebP (a phone's HEIC photo: save it as JPEG first)" };
  // (a file that is two things at once: a PDF or an image with a web page or script in it, or something appended after a
  // PDF's end; audit SEC-A022)
  if (polyglot(bytes, mime)) return { ok: false, code: "active_content", status: 422, message: "The file carries more than its document. Save it again as a plain PDF or image and upload that." };
  if (mime === "application/pdf") {
    // (a protected PDF, even one that opens without a password, copies blank into the bank set and the filing package:
    // refused with what to do; audit CR4-002, SCR-017)
    if (encrypted(bytes)) return { ok: false, code: "unsupported_file", status: 422, message: "This PDF is protected. Save it without protection (print to PDF) and upload that." };
    // (counted before anything else is read: a file past the limit costs nothing more)
    if (pdfObjects(bytes) > MAX_OBJECTS) return { ok: false, code: "too_complex", status: 422, message: "The PDF can't be read safely. Save it as a plain PDF (print to PDF) and upload that." };
    const active = await activePdf(bytes);
    if (active.length) return { ok: false, code: "active_content", status: 422, message: `The PDF carries ${active.join(", ")}. Save it as a plain PDF (print to PDF) and upload that.` };
    if (await pdfTooComplex(bytes)) return { ok: false, code: "too_complex", status: 422, message: "The PDF can't be read safely. Save it as a plain PDF (print to PDF) and upload that." };
  }
  if (mime === "image/png" && pngTooBig(bytes)) return { ok: false, code: "image_too_large", status: 422, message: "This image is too large to take. Save it as a JPEG, or smaller." };
  // (opened once here, as the bank set and the filing package will open it: a damaged file is said at once, never taken
  // and later left out of the set as "too large"; audit 228 KDR-03)
  if (!(await fileOpens(bytes, mime))) return { ok: false, code: "damaged_file", status: 422, message: "The file is damaged. Save or scan it again and upload that." };
  if (clamav) {
    // (asked three times, a second and three apart, before the upload is refused as not scanned: a scanner
    // reloading its signatures misses an answer or two; audit 228 KDR-12)
    let v: Awaited<ReturnType<typeof clamScan>> | null = null;
    for (const wait of [0, 1000, 3000]) {
      if (wait) await new Promise((ok) => setTimeout(ok, wait));
      v = await clamScan(clamdAt(clamav, 15_000), bytes).catch(() => null);
      if (v) break;
    }
    if (!v) return { ok: false, code: "scan_unavailable", status: 503, message: "The file can't be scanned right now. Try again in a moment." };
    if (!v.clean) return { ok: false, code: "infected", status: 422, message: "The antivirus found something in this file; it wasn't kept.", signature: v.signature };
  }
  return { ok: true, mime };
}
