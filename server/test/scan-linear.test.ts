import { monitorEventLoopDelay } from "node:perf_hooks";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName } from "pdf-lib";
import { activePdf, admissible, pdfObjects, pdfTooComplex } from "../src/lib/scan";

// The upload check runs on the server's one thread before a file is kept, so its time follows the file's size, whatever
// the file is made of (audit FB-119: read again for each thing found in it, a 576 KB PDF stopped every party's requests
// for 13 s). Each shape below is one that some read of the check went over once per thing it found: every check that an
// upload or the reader runs, on a file of each shape and on one four times its size.

const head = "%PDF-1.7\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [] /Count 0 >> endobj\n";
const z = zlib.deflateSync(Buffer.from("1 0 << >>"));
const pdf = (parts: (string | Buffer)[]) => Buffer.concat([Buffer.from(head, "latin1"), ...parts.map((p) => typeof p === "string" ? Buffer.from(p, "latin1") : p), Buffer.from("trailer << /Root 1 0 R >>\n%%EOF\n", "latin1")]);
const goTo = "<< /S /GoTo /D [3 0 R /Fit] >>";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** n of each thing: a file whose size grows with n */
const SHAPES: Record<string, (n: number) => Buffer | Promise<Buffer>> = {
  // (readable(): the whole file asked for /Encrypt once per object stream)
  "many object streams": (n) => pdf(range(n).flatMap((i) => [`${i + 9} 0 obj << /Type /ObjStm /N 1 /First 4 /Filter /FlateDecode /Length ${z.length} >> stream\n`, z, "\nendstream endobj\n"])),
  "many object streams with no number of their own": (n) => pdf(range(n).flatMap(() => [`endobj << /Type /ObjStm /N 0 /First 4 /Filter /FlateDecode /Length ${z.length} >> stream\n`, z, "\nendstream\n"])),
  // (objectText(): the whole file searched for each reference)
  "one object named by many actions": (n) => pdf([`5 0 obj ${goTo} endobj\n6 0 obj << ${"/OpenAction 5 0 R\n".repeat(n)}>> endobj\n`]),
  "many actions each naming its own object": (n) => pdf([`6 0 obj << ${range(n).map((i) => `/OpenAction ${i + 10} 0 R\n`).join("")}>> endobj\n`, range(n).map((i) => `${i + 10} 0 obj ${goTo} endobj\n`).join("")]),
  // (the file parsed again for each reference to an object kept in an object stream)
  "many actions naming objects kept in object streams": async (n) => {
    const d = await PDFDocument.create();
    const page = d.addPage();
    for (let i = 0; i < n; i++) d.context.register(d.context.obj({ OpenAction: d.context.register(d.context.obj({ S: "GoTo", D: [page.ref, PDFName.of("Fit")] })) }));
    return Buffer.from(await d.save({ useObjectStreams: true }));
  },
  // (dictAt() and entries(): each action read to its end, the ones nested in it again)
  "actions nested in each other": (n) => pdf([`6 0 obj ${"/OpenAction << /S /GoTo /D [3 0 R /Fit] /X ".repeat(n)}${">> ".repeat(n)}endobj\n`]),
  "actions that never close": (n) => pdf([`6 0 obj ${"/OpenAction << /S /GoTo ".repeat(n)}endobj\n`]),
  // (pdfObjects(): a run of digits, or a count with no ">" after it, read again from each of its characters)
  "a run of digits": (n) => pdf([`7 0 obj << /Length ${n * 20} >> stream\n${"1".repeat(n * 20)}\nendstream endobj\n`]),
  "counts with no end": (n) => pdf([`7 0 obj << /Length ${n * 20} >> stream\n${"/N 1 /Type /ObjSt ".repeat(n)}\nendstream endobj\n`]),
  "types with no end": (n) => pdf([`7 0 obj << /Length ${n * 20} >> stream\n${"/Type /ObjStm /M 1 ".repeat(n)}\nendstream endobj\n`]),
};
const CHECKS: Record<string, (b: Buffer) => Promise<unknown>> = {
  admissible: (b) => admissible(b),
  activePdf: (b) => activePdf(b),
  pdfTooComplex: (b) => pdfTooComplex(b),
  pdfObjects: async (b) => pdfObjects(b),
};
/**
 * The time the server's thread spends on a check (its event loop busy, not waiting on zlib's or the parser's turns): the
 * time no other party's request is answered. The least of five tries, against a machine busy with other tests (two let
 * one loaded run through at nine times: the full check of 23 December).
 */
const busy = async (f: () => Promise<unknown>) => {
  let least = Infinity;
  for (let i = 0; i < 5; i++) {
    const e = performance.eventLoopUtilization();
    await f();
    least = Math.min(least, performance.eventLoopUtilization(e).active);
  }
  return least;
};

/**
 * The two files' times taken in turn, the least of each over seven rounds: both see the same load, so a busy moment on
 * the machine falls on both or neither (measured one after the other, a spike during the small file's runs made 15 ms
 * against 125 ms for four times the file: the full check of 23 December, evening).
 */
const busyPair = async (f: () => Promise<unknown>, g: () => Promise<unknown>) => {
  let a = Infinity, b = Infinity;
  for (let i = 0; i < 7; i++) {
    let e = performance.eventLoopUtilization();
    await f();
    a = Math.min(a, performance.eventLoopUtilization(e).active);
    e = performance.eventLoopUtilization();
    await g();
    b = Math.min(b, performance.eventLoopUtilization(e).active);
  }
  return [a, b] as const;
};

describe("the upload check takes time in proportion to the file", () => {
  for (const [shape, make] of Object.entries(SHAPES)) {
    it(shape, async () => {
      const small = await make(4000), large = await make(16000);
      for (const [name, check] of Object.entries(CHECKS)) {
        const [a, b] = await busyPair(() => check(small), () => check(large));
        // four times the file: within eight times the time (the square was sixteen)
        expect(b, `${name}: ${Math.round(a)} ms, then ${Math.round(b)} ms for four times the file (${large.length} bytes)`).toBeLessThan(Math.max(8 * a, 100));
      }
    }, 120_000);
  }

  // (the most a file may be: an upload's 25 MB, and, for a shape made of objects, just under the objects a PDF may hold)
  const MB25 = 25 * 1024 * 1024;
  const AT_OBJECT_LIMIT: Record<string, number> = {
    "many object streams": 33_000, "many object streams with no number of their own": 49_000,
    "many actions each naming its own object": 99_000, "many actions naming objects kept in object streams": 30_000,
  };
  for (const [shape, make] of Object.entries(SHAPES)) {
    it(`${shape}, at the most a file may be: the server's thread held for seconds, never minutes`, async () => {
      const one = (await make(1000)).length;
      const sizes = [...(shape in AT_OBJECT_LIMIT ? [AT_OBJECT_LIMIT[shape]] : []), ...(shape.includes("kept in object streams") ? [] : [Math.floor(1000 * MB25 / one)])];
      for (const n of sizes) {
        const b = await make(n);
        const delay = monitorEventLoopDelay({ resolution: 10 });
        delay.enable();
        const spent = await busy(() => admissible(b));
        delay.disable();
        // (measured on 23 December on a quiet machine: held 0.1 to 0.7 s, busy 0.2 to 0.9 s in all, the 25 MB files most of
        // that reading them once; beside the whole core lane, up to 1.5 s and 2.6 s. Read once per thing found, these files
        // took minutes to hours: the bounds hold the class with room for a busy machine)
        expect(Math.round(delay.max / 1e6), `${b.length} bytes: the longest the thread was held, ms`).toBeLessThan(3000);
        expect(Math.round(spent), `${b.length} bytes: the thread's time in all, ms`).toBeLessThan(5000);
      }
    }, 120_000);
  }

  it("still passes what only shows a page, however many times it is named", async () => {
    for (const shape of ["one object named by many actions", "many actions each naming its own object", "many actions naming objects kept in object streams"]) {
      expect(await activePdf(await SHAPES[shape](400)), shape).toEqual([]);
    }
  });
});
