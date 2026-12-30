import { readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { activePdf, admissible, clamScan, pdfObjects } from "../src/lib/scan";

// What an upload may carry: a PDF that only shows pages passes; one that runs JavaScript, launches a program or carries
// another file is refused, however its objects are stored. And the antivirus daemon's answer is read as clamd gives it.

const plain = async () => { const d = await PDFDocument.create(); d.addPage().drawText("Commercial invoice INV-1"); return Buffer.from(await d.save()); };

describe("active content in PDFs", () => {
  it("passes a plain document", async () => {
    expect(await activePdf(await plain())).toEqual([]);
  });

  it("finds JavaScript, whether as a named script or an action on opening, stored plainly or in object streams", async () => {
    const d = await PDFDocument.create();
    d.addPage();
    d.addJavaScript("main", "app.alert('hi')");
    for (const objectStreams of [true, false]) expect(await activePdf(Buffer.from(await d.save({ useObjectStreams: objectStreams })))).toContain("JavaScript");
    const o = await PDFDocument.create();
    o.addPage();
    o.catalog.set(PDFName.of("OpenAction"), o.context.obj({ S: "Launch", F: PDFString.of("calc.exe") }));
    expect(await activePdf(Buffer.from(await o.save()))).toContain("a launch action");
  });

  it("finds a file carried inside", async () => {
    const d = await PDFDocument.create();
    d.addPage();
    await d.attach(Buffer.from("MZ not really a program"), "payload.exe", { mimeType: "application/octet-stream" });
    expect((await activePdf(Buffer.from(await d.save()))).join(" ")).toMatch(/embedded file/);
  });

  it("reads names written in hex escapes as what they spell", async () => {
    const d = await PDFDocument.create();
    d.addPage();
    const flat = Buffer.from(await d.save({ useObjectStreams: false })).toString("latin1");
    expect(flat).toMatch(/\/Type \/Catalog/);
    const raw = flat.replace("/Type /Catalog", "/Type /Catalog /OpenAction << /S /J#61vaScript /J#53 (app.alert(1)) >>");
    expect(await activePdf(Buffer.from(raw, "latin1"))).toContain("JavaScript");
    // the hex in either case; a name that goes on past one of them, written out or escaped, is another name
    expect(await activePdf(Buffer.from("%PDF-1.7\n /S /#4aS (app.alert(1))", "latin1"))).toEqual(["JavaScript"]);
    expect(await activePdf(Buffer.from("%PDF-1.7\n /JSX /JS#41 /Launch#30 /Launch#20", "latin1"))).toEqual(["a launch action"]);
  });

  it("judges a PDF it can't parse on its raw bytes", async () => {
    expect(await activePdf(Buffer.from("%PDF-1.7\n garbage /Launch /F (cmd) ", "latin1"))).toContain("a launch action");
    expect(await activePdf(Buffer.from("%PDF-1.7\n garbage only", "latin1"))).toEqual([]);
  });
});

describe("actions a PDF runs by itself", () => {
  // (audit SEC-A022, PS-05: a PDF that opened an outside address by itself was kept, its kind not on the list; for an
  // action run unasked the rule is turned round: only showing one of its own pages)
  const pdfWith = async (set: (d: PDFDocument) => void, objectStreams = false) => {
    const d = await PDFDocument.create();
    d.addPage([595, 842]).drawText("Commercial invoice INV-1", { x: 50, y: 780 });
    set(d);
    return Buffer.from(await d.save({ useObjectStreams: objectStreams }));
  };
  const outside = (d: PDFDocument) => d.context.obj({ S: "URI", URI: PDFString.of("https://attacker.example.com/track?doc=1") });

  it("refuses one on opening that opens an outside address, inline, by reference or packed in an object stream", async () => {
    for (const objectStreams of [false, true]) {
      expect(await admissible(await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), outside(d)), objectStreams))).toMatchObject({ ok: false, code: "active_content" });
      expect(await admissible(await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.register(outside(d))), objectStreams))).toMatchObject({ ok: false, code: "active_content" });
    }
    const flat = (await pdfWith(() => undefined)).toString("latin1").replace("/Type /Catalog", "/Type /Catalog /OpenAction << /S /URI /URI (https://attacker.example.com) >>");
    expect(await admissible(Buffer.from(flat, "latin1"))).toMatchObject({ ok: false, code: "active_content" });
  });

  it("refuses every kind the list doesn't name: another file, a menu command, a page shown and then more", async () => {
    for (const action of [{ S: "GoToR", F: PDFString.of("other.pdf"), D: [0, "Fit"] }, { S: "Named", N: "Print" }, { S: "ResetForm" }, { S: "Hide", T: PDFString.of("x") }]) {
      expect(await activePdf(await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj(action as never))))).toContain("an action that runs by itself");
    }
    const chained = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "GoTo", D: [d.getPage(0).ref, PDFName.of("Fit")], Next: outside(d) })));
    expect(await activePdf(chained)).toContain("an action that runs by itself");
  });

  // audit 4 PS-06: an action's type is its own /S entry; the words "/S /GoTo" anywhere else in it (in its address, in a
  // dictionary nested in it) make nothing a /GoTo. Every kind but /GoTo, every way the words can sit, inline and by
  // reference, plain and in object streams.
  it("reads an action's own type, never the words elsewhere in it", async () => {
    const kinds = [
      { S: "URI", URI: PDFString.of("https://outside.example.com/t?/S/GoTo") }, { S: "Launch", F: PDFString.of("calc.exe") },
      { S: "JavaScript", JS: PDFString.of("app.alert(1) // /S /GoTo") }, { S: "SubmitForm", F: PDFString.of("https://outside.example.com") },
      { S: "GoToR", F: PDFString.of("other.pdf"), D: [0, "Fit"] }, { S: "Named", N: "Print" },
    ];
    const hides: ((a: Record<string, unknown>) => Record<string, unknown>)[] = [
      (a) => a, (a) => ({ ...a, Y: { S: "GoTo" } }), (a) => ({ ...a, Y: [{ S: "GoTo" }] }), (a) => ({ ...a, T: PDFString.of("/S /GoTo") }),
    ];
    for (const objectStreams of [false, true]) for (const k of kinds) for (const hide of hides) for (const byRef of [false, true]) {
      const b = await pdfWith((d) => { const o = d.context.obj(hide(k) as never); d.catalog.set(PDFName.of("OpenAction"), byRef ? d.context.register(o) : o); }, objectStreams);
      expect(await admissible(b), `${k.S} ${objectStreams} ${byRef} ${hides.indexOf(hide)}`).toMatchObject({ ok: false, code: "active_content" });
    }
    // and a /GoTo with any of them after it, by /Next
    for (const k of kinds) {
      const b = await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "GoTo", D: [d.getPage(0).ref, PDFName.of("Fit")], Next: k } as never)));
      expect(await admissible(b), `GoTo then ${k.S}`).toMatchObject({ ok: false, code: "active_content" });
    }
  });

  it("refuses a trigger on a page or the document, whatever it does", async () => {
    expect(await admissible(await pdfWith((d) => d.getPage(0).node.set(PDFName.of("AA"), d.context.obj({ O: outside(d) }))))).toMatchObject({ ok: false, code: "active_content" });
    expect(await admissible(await pdfWith((d) => d.catalog.set(PDFName.of("AA"), d.context.obj({ WP: { S: "GoTo", D: [0, "Fit"] } }))))).toMatchObject({ ok: false, code: "active_content" });
  });

  it("keeps a PDF that opens on one of its pages, and a link the reader clicks", async () => {
    expect(await admissible(await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj([d.getPage(0).ref, PDFName.of("Fit")]))))).toMatchObject({ ok: true });
    expect(await admissible(await pdfWith((d) => d.catalog.set(PDFName.of("OpenAction"), d.context.obj({ S: "GoTo", D: [d.getPage(0).ref, PDFName.of("FitH"), 842] }))))).toMatchObject({ ok: true });
    const link = await pdfWith((d) => d.getPage(0).node.set(PDFName.of("Annots"), d.context.obj([{ Type: "Annot", Subtype: "Link", Rect: [50, 770, 200, 790], A: { S: "URI", URI: PDFString.of("https://www.example.com/terms") } }])));
    expect(await admissible(link)).toMatchObject({ ok: true });
    expect(await admissible(await pdfWith(() => undefined))).toMatchObject({ ok: true });
  });
});

describe("the check's own cost and blind spots", () => {
  it("refuses a PDF of more objects than any document holds, written out or packed in object streams", async () => {
    // once: 950,000 tiny objects in 25 MB took some 260 MB to open when a filing package was built
    const objects = (n: number) => {
      // (a document of one page, as every file Sila takes opens to: scan.ts fileOpens)
      const parts = ["%PDF-1.7\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 10 10] >> endobj\n"];
      for (let i = 4; i <= n; i++) parts.push(`${i} 0 obj ${i} endobj\n`);
      return Buffer.from(`${parts.join("")}trailer << /Root 1 0 R >>\n%%EOF\n`, "latin1");
    };
    expect(pdfObjects(objects(1000))).toBe(1000);
    expect(await admissible(objects(1000))).toMatchObject({ ok: true });
    expect(await admissible(objects(100_001))).toMatchObject({ ok: false, code: "too_complex" });
    const packed = zlib.deflateSync(Buffer.from("2 0 3 2 1 2", "latin1"));
    const claims = Buffer.concat([Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Type /ObjStm /N 150000 /First 12 /Length ${packed.length} /Filter /FlateDecode >>\nstream\n`), packed, Buffer.from("\nendstream\nendobj\n%%EOF\n")]);
    // (the object written out, the stream counted once more as itself, and the 150,000 it says it carries)
    expect(pdfObjects(claims)).toBe(150_002);
    expect(await admissible(claims)).toMatchObject({ ok: false, code: "too_complex" });
  });

  it("reads compressed objects full of names in little time and memory, and refuses more than it can check", async () => {
    // once: a 90 KB upload whose object stream held 63 MB of names took 22 seconds and 3 GB to check (the server has 512 MB)
    const objStm = (mb: number) => {
      const content = Buffer.alloc(mb * 1024 * 1024);
      for (let i = 0; i + 8 <= content.length; i += 8) content.write("/AB /CD ", i, "latin1");
      const z = zlib.deflateSync(content);
      return Buffer.concat([Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Type /ObjStm /N 1 /First 0 /Length ${z.length} /Filter /FlateDecode >>\nstream\n`), z, Buffer.from("\nendstream\nendobj\n%%EOF\n")]);
    };
    const t = Date.now();
    expect(await activePdf(objStm(15))).toEqual([]);
    expect(Date.now() - t).toBeLessThan(2000);
    expect(await activePdf(objStm(17))).toEqual(["compressed contents too large to check"]);
  });

  it("refuses a file of stream starts with no ends, in linear time", async () => {
    // once quadratic: about 3 minutes at 2 MB, hours at the 25 MB upload limit, the whole server stalled meanwhile; and
    // kept, it would stall the PDF builds that read it later
    const bomb = Buffer.from("%PDF-1.4\n" + "stream\n".repeat(400_000), "latin1");
    const t = Date.now();
    expect(await activePdf(bomb)).toEqual(["an incomplete part (the file may be damaged)"]);
    expect(Date.now() - t).toBeLessThan(3000);
  });

  it("refuses an object stream that decompresses past the cap, without decompressing it all", async () => {
    const data = zlib.deflateSync(Buffer.alloc(80 * 1024 * 1024));
    const pdf = Buffer.concat([Buffer.from("%PDF-1.5\n4 0 obj\n<< /Type /ObjStm /N 1 /First 4 /Filter /FlateDecode /Length " + data.length + " >>\nstream\n", "latin1"), data, Buffer.from("\nendstream\nendobj\n%%EOF\n", "latin1")]);
    expect(await activePdf(pdf)).toEqual(["compressed contents too large to check"]);
  });

  it("finds a script kept in an object stream even where the PDF can't be parsed whole", async () => {
    const inner = zlib.deflateSync(Buffer.from("5 0 << /S /JavaScript /JS (app.alert(1)) >>", "latin1"));
    const pdf = Buffer.concat([Buffer.from("%PDF-1.5\n4 0 obj\n<< /Type /ObjStm /N 1 /First 4 /Filter /FlateDecode >>\nstream\n", "latin1"), inner, Buffer.from("\nendstream\nendobj\ntrailer garbage", "latin1")]);
    expect(await activePdf(pdf)).toContain("JavaScript");
  });

  // (audit 228 KSEC-01, both ways past found: the object stream's dictionary padded past the 4096 bytes before its
  // data, and its data written with a predictor; with the names escaped too. Every predictor a writer uses, every row
  // filter, any padding: what it holds is read as the viewer reads it)
  it("reads an object stream however its dictionary is padded or spelt, and whatever predictor its data is written with", async () => {
    const plain = Buffer.from("5 0 << /S /JavaScript /JS (app.alert(1)) >>", "latin1");
    const columns = 7;
    const png = (f: number) => {
      const rows: Buffer[] = [], padded = Buffer.concat([plain, Buffer.alloc((columns - (plain.length % columns)) % columns, 0x20)]);
      for (let r = 0; r * columns < padded.length; r++) {
        const row = padded.subarray(r * columns, (r + 1) * columns), up = r ? padded.subarray((r - 1) * columns, r * columns) : Buffer.alloc(columns);
        const enc = Buffer.alloc(columns);
        for (let k = 0; k < columns; k++) {
          const a = k ? row[k - 1] : 0, b = up[k], c = k && r ? up[k - 1] : 0, pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
          enc[k] = (row[k] - (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
        }
        rows.push(Buffer.from([f]), enc);
      }
      return Buffer.concat(rows);
    };
    const tiff = () => { const out = Buffer.from(plain); for (let r = 0; r < out.length; r += columns) for (let k = Math.min(r + columns, out.length) - 1; k > r; k--) out[k] = (out[k] - out[k - 1]) & 0xff; return out; };
    const writes = [
      { parms: "", data: plain },
      ...[0, 1, 2, 3, 4].map((f) => ({ parms: ` /DecodeParms << /Predictor 12 /Columns ${columns} >>`, data: png(f) })),
      { parms: ` /DecodeParms [<< /Predictor 15 /Columns ${columns} >>]`, data: png(4) },
      { parms: ` /DecodeParms << /Predictor 2 /Columns ${columns} >>`, data: tiff() },
    ];
    for (const w of writes) for (const pad of [0, 5000, 100_000]) for (const spelt of ["/Type /ObjStm /Filter /FlateDecode", "/Ty#70e /Obj#53tm /Filter [/Fl#61teDecode]"]) {
      const z = zlib.deflateSync(w.data);
      const pdf = Buffer.concat([Buffer.from(`%PDF-1.5\n4 0 obj\n<< ${spelt} /N 1 /First 4${w.parms} /Length ${z.length}${" ".repeat(pad)} >>\nstream\n`, "latin1"), z, Buffer.from("\nendstream\nendobj\ntrailer garbage", "latin1")]);
      expect(await activePdf(pdf), JSON.stringify({ parms: w.parms, pad, spelt })).toContain("JavaScript");
    }
    // a predictor Sila can't read is refused, not passed
    const z = zlib.deflateSync(plain);
    const odd = Buffer.concat([Buffer.from(`%PDF-1.5\n4 0 obj\n<< /Type /ObjStm /N 1 /First 4 /Filter /FlateDecode /DecodeParms << /Predictor 7 >> /Length ${z.length} >>\nstream\n`, "latin1"), z, Buffer.from("\nendstream\nendobj\n", "latin1")]);
    expect(await activePdf(odd)).toEqual(["compressed contents Sila can't read"]);
  });

  it("refuses a PDF whose object streams are encrypted: what they hold can't be checked", async () => {
    // AES-128, its JavaScript inside the encrypted object streams: passed before
    const pdf = readFileSync(path.join(import.meta.dirname, "fixtures/pdf/secured-aes128-script.pdf"));
    expect(await activePdf(pdf)).toEqual(["protected (encrypted) contents"]);
  });
});

describe("the antivirus daemon", () => {
  /** a stand-in clamd: reads the INSTREAM chunks and answers as clamd does */
  const clamd = (verdict: (bytes: Buffer) => string) => new Promise<net.Server>((resolve) => {
    const srv = net.createServer((s) => {
      let buf = Buffer.alloc(0);
      s.on("data", (d) => {
        buf = Buffer.concat([buf, d]);
        const head = buf.indexOf(0) + 1;
        if (!head) return;
        let i = head; const parts: Buffer[] = [];
        while (i + 4 <= buf.length) { const n = buf.readUInt32BE(i); if (n === 0) { s.end(`stream: ${verdict(Buffer.concat(parts))}\0`); return; } if (i + 4 + n > buf.length) return; parts.push(buf.subarray(i + 4, i + 4 + n)); i += 4 + n; }
      });
    }).listen(0, () => resolve(srv));
  });

  it("says clean, or names what it found, and fails when it can't be reached", async () => {
    const srv = await clamd((b) => (b.includes("EICAR") ? "Eicar-Test-Signature FOUND" : "OK"));
    const port = (srv.address() as net.AddressInfo).port;
    expect(await clamScan({ host: "127.0.0.1", port, timeoutMs: 5000 }, Buffer.alloc(200_000, 1))).toEqual({ clean: true });
    expect(await clamScan({ host: "127.0.0.1", port, timeoutMs: 5000 }, Buffer.from("X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR"))).toEqual({ clean: false, signature: "Eicar-Test-Signature" });
    srv.close();
    await expect(clamScan({ host: "127.0.0.1", port, timeoutMs: 2000 }, Buffer.from("x"))).rejects.toThrow();
  });

  // an upload as the server takes it with the antivirus set (CLAMAV, as on Production): a clean file kept, one the
  // antivirus names refused with what it found, and none taken while it can't be reached (the gap audit of 7 November)
  it("decides an upload: clean taken, infected refused naming it, and nothing taken while it is down", async () => {
    const srv = await clamd((b) => (b.includes("EICAR") ? "Eicar-Test-Signature FOUND" : "OK"));
    const at = `127.0.0.1:${(srv.address() as net.AddressInfo).port}`;
    // (a one-pixel PNG)
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    expect(await admissible(png, at)).toMatchObject({ ok: true, mime: "image/png" });
    expect(await admissible(Buffer.concat([png, Buffer.from("X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR")]), at)).toMatchObject({ ok: false, code: "infected", status: 422, signature: "Eicar-Test-Signature" });
    srv.close();
    expect(await admissible(png, at)).toMatchObject({ ok: false, code: "scan_unavailable", status: 503 });
  });
});

// (a file that is two things at once is refused, a plain one kept: audit SEC-A022)
describe("files that are two things at once", () => {
  it("refuses a PDF with a web page in it or something after its end, and an image with script in it", async () => {
    const pdf = await plain();
    expect((await admissible(pdf)).ok).toBe(true);
    expect(await admissible(Buffer.concat([Buffer.from("%PDF-1.4\n<html><script>alert(1)</script></html>\n"), pdf]))).toMatchObject({ ok: false, code: "active_content" });
    expect(await admissible(Buffer.concat([pdf, Buffer.from("PK\u0003\u0004"), Buffer.alloc(4096, 7)]))).toMatchObject({ ok: false, code: "active_content" });
    const tiff = Buffer.concat([Buffer.from([0x49, 0x49, 0x2a, 0x00]), Buffer.alloc(64), Buffer.from("<html><body><script>x()</script>")]);
    expect(await admissible(tiff)).toMatchObject({ ok: false, code: "active_content" });
  });
});

// (a protected PDF is refused with what to do: audit CR4-002, SCR-017)
describe("a protected PDF", () => {
  it("is refused at upload, a plain one kept", async () => {
    const pdf = await plain();
    const locked = Buffer.concat([pdf, Buffer.from("\ntrailer\n<< /Encrypt 9 0 R >>\n%%EOF\n")]);
    expect(locked.toString("latin1")).toContain("/Encrypt 9 0 R");
    expect(await admissible(locked)).toMatchObject({ ok: false, status: 422, message: expect.stringMatching(/protected/) });
    expect((await admissible(pdf)).ok).toBe(true);
  });
});
