import { createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import { PDFDocument, PDFName } from "pdf-lib";
import v8 from "node:v8";
import vm from "node:vm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import { readBlob, storeBlob, useFilesKey } from "../src/core/blobs";
import { loadConfig } from "../src/config";
import { filingPdf } from "../src/pdf/filing";
import { freshDb } from "./db";

// Audit SC-08, its proof test moved here. What was wrong: the filing package and the bank set join every document's PDF in the server's memory (pdf/kit.ts
// documentPages: PDFDocument.load, copyPages, then save), up to JOIN_BYTES = 150 MB of documents (routes/api.ts). On
// the stand, one package of seven scanned PDFs of 20 MB each (140 MB, under the cap) took the server from 366 MB to
// 670 MB resident. Sila runs on Render instances of 512 MB (docs/audit/HOSTED-SETTINGS.md): one broker downloading
// such a package may take the instance past its memory, and every party's requests with it.

const FILE = "SF-26-0377";
let pool: Pool, close: () => Promise<void>;
async function scan(i: number) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const img = pdf.context.register(pdf.context.stream(randomBytes(20 * 1024 * 1024), { Type: "XObject", Subtype: "Image", Width: 4000, Height: 4000, ColorSpace: "DeviceRGB", BitsPerComponent: 8, Filter: "DCTDecode" }));
  page.node.setXObject(PDFName.of(`Im${i}`), img);
  return Buffer.from(await pdf.save());
}
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  useFilesKey(loadConfig());
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // seven of the file's documents, each a 20 MB scan (as uploaded: 25 MB is the upload limit)
  const docs = (await pool.query<{ id: string }>("select id from docs where shipment = $1 order by id limit 7", [FILE])).rows;
  for (const [i, d] of docs.entries()) {
    const b = await scan(i), sha = createHash("sha256").update(b).digest("hex");
    await storeBlob(pool, sha, b, "application/pdf", "user:test");
    await pool.query("update docs set blob = $2, data = jsonb_set(data, '{file}', jsonb_build_object('sha256', $2::text, 'size', $3::int, 'mime', 'application/pdf', 'name', 'scan.pdf')) where id = $1", [d.id, sha, b.length]);
  }
}, 300_000);
afterAll(async () => { await close(); });

describe("SC-08 a filing package of large scans", () => {
  it("is built within a fraction of a 512 MB instance's memory", async () => {
    const held = await projection(pool, { kind: "seat", ws: "broker", org: "mirqab", person: "system" }, { files: [FILE] });
    const s = held.shipments.find((x) => x.id === FILE)!;
    const sizes = Number((await pool.query("select sum(b.size) as n from docs d join blobs b on b.sha256 = d.blob where d.shipment = $1", [FILE])).rows[0].n);
    expect(sizes).toBeLessThan(150 * 1024 * 1024);
    // (what the build takes, sampled as it runs against the memory just before it: the lifetime peak would count this
    // test's own setup, its seven scans made in memory)
    v8.setFlagsFromString("--expose-gc"); (vm.runInNewContext("gc") as () => void)();
    const rss = process.memoryUsage().rss;
    let top = rss;
    const sample = setInterval(() => { top = Math.max(top, process.memoryUsage().rss); }, 10);
    // (each part handed on as it is finished, as the server stores it: none held with the next)
    const parts: { size: number; pages: number }[] = [];
    const made = await filingPdf(held, s, held.orgs[s.broker!], (h) => readBlob(pool, h), "http://localhost:8080", null, undefined, async (b, pages) => { parts.push({ size: b.length, pages }); });
    clearInterval(sample);
    const peak = top - rss;
    // (in numbered parts of at most 50 MB of documents each, every document's pages there: audit SC-08)
    expect(parts.length).toBeGreaterThanOrEqual(3);
    expect(parts.reduce((n, p) => n + p.size, 0)).toBeGreaterThan(100 * 1024 * 1024);
    expect(parts.reduce((n, p) => n + p.pages, 0)).toBe(made.pages);
    // (measured: 112 to 199 MB in parts, 389 to 399 MB as one PDF, 8 December)
    expect(Math.round(peak / 1024 / 1024), "MB taken while the package was built").toBeLessThan(250);
  }, 300_000);
});
