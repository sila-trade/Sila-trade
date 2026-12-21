import { createHash, randomBytes } from "node:crypto";
import { monitorEventLoopDelay } from "node:perf_hooks";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { PDFDocument, PDFName } from "pdf-lib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { reportIdOf } from "@core/filing";
import { buildApp } from "../src/app";
import { createSession } from "../src/auth/sessions";
import { storeBlob, useFilesKey } from "../src/core/blobs";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import { loadConfig } from "../src/config";
import { Bus } from "../src/http/bus";
import { freshDb } from "./db";
import { worker } from "./worker";

// Audit SC-08: the PDFs Sila joins are made on a thread of their own (pdf/worker.ts), the one every request is answered
// on free meanwhile; a download that would wait longer than PDF_WAIT_MS is answered 202, being made, and asks again;
// and a file's filing package is made ahead once its broker has prepared the declaration.

const BIG = "SF-26-0377", PREPARED = "SF-26-0398";
let pool: Pool, close: () => Promise<void>, app: FastifyInstance, jobs: ReturnType<typeof worker>;
const bus = new Bus();
async function scan(i: number) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const img = pdf.context.register(pdf.context.stream(randomBytes(20 * 1024 * 1024), { Type: "XObject", Subtype: "Image", Width: 4000, Height: 4000, ColorSpace: "DeviceRGB", BitsPerComponent: 8, Filter: "DCTDecode" }));
  page.node.setXObject(PDFName.of(`Im${i}`), img);
  return Buffer.from(await pdf.save());
}
async function sessionOf(person: string) {
  const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, $1, now()) returning id", [`${person}@worker.example`])).rows[0].id;
  await pool.query("update people set user_id = $1 where id = $2", [user, person]);
  return (await createSession(pool, user, { mfaDone: true, person })).token;
}
const held = async (file: string) => (await projection(pool, { kind: "seat", ws: "broker", org: "mirqab", person: "system" }, { files: [file] })).shipments.find((x) => x.id === file)!;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  useFilesKey(loadConfig());
  await loadScenario(pool, "demo");
  // seven of the large file's documents, each a 20 MB scan
  const docs = (await pool.query<{ id: string }>("select id from docs where shipment = $1 order by id limit 7", [BIG])).rows;
  for (const [i, d] of docs.entries()) {
    const b = await scan(i), sha = createHash("sha256").update(b).digest("hex");
    await storeBlob(pool, sha, b, "application/pdf", "user:test");
    await pool.query("update docs set blob = $2, data = jsonb_set(data, '{file}', jsonb_build_object('sha256', $2::text, 'size', $3::int, 'mime', 'application/pdf', 'name', 'scan.pdf')) where id = $1", [d.id, sha, b.length]);
  }
  // (no wait: every download of a package not yet kept is answered as being made)
  app = await buildApp({ ...loadConfig(), PDF_WAIT_MS: 0, PDF_AHEAD: true }, pool, bus);
  // (made by the worker, packages made ahead included: ops/heavy.ts)
  jobs = worker(pool, { bus, ahead: true });
}, 300_000);
afterAll(async () => { await jobs.stop(); await app.close(); await close(); });

describe("SC-08 the PDFs Sila joins, made on a thread of their own", () => {
  it("a large package is answered as being made, other requests answered meanwhile, then served in parts", async () => {
    const broker = await sessionOf("p-khalid");
    const get = (url: string) => app.inject({ method: "GET", url, cookies: { sila_session: broker } });
    const delay = monitorEventLoopDelay({ resolution: 10 });
    delay.enable();
    const first = await get(`/api/files/${BIG}/package`);
    expect(first.statusCode).toBe(202);
    expect(first.json()).toEqual({ making: true });
    // (while it is made, the server answers others at once)
    const health: number[] = [];
    let r = first;
    for (let i = 0; i < 600 && r.statusCode === 202; i++) {
      const t = Date.now();
      expect((await app.inject({ method: "GET", url: "/api/health" })).statusCode).toBeLessThan(500);
      health.push(Date.now() - t);
      await new Promise((ok) => setTimeout(ok, 250));
      r = await get(`/api/files/${BIG}/package`);
    }
    delay.disable();
    expect(r.statusCode).toBe(200);
    expect(health.length, "requests answered while the package was made").toBeGreaterThan(2);
    const s = await held(BIG);
    expect(s.declaration.package).toMatchObject({ report: reportIdOf(s) });
    expect(s.declaration.package!.parts!.length).toBeGreaterThanOrEqual(3);
    expect(r.headers["x-sila-sha256"]).toBe(s.declaration.package!.parts![0].sha256);
    expect((await get(`/api/files/${BIG}/package?part=3`)).statusCode).toBe(200);
    // (measured on 8 December, the package taking about 5 s: other requests answered in 3 to 7 ms, the request thread
    // never held longer than 66 to 79 ms; made on it, it was held for the whole build)
    expect(Math.max(...health), "the longest a request waited, ms").toBeLessThan(500);
    expect(Math.round(delay.max / 1e6), "the longest the request thread was held, ms").toBeLessThan(500);
  }, 600_000);

  it("a prepared declaration's filing package is made ahead, before anyone asks for it", async () => {
    const before = await held(PREPARED);
    expect(before.declaration.preparedAt).toBeTruthy();
    expect(before.declaration.package).toBeUndefined();
    bus.publish({ orgs: ["mirqab"], shipments: [PREPARED], tables: ["shipments"] });
    let s = before;
    for (let i = 0; i < 240 && !s.declaration.package; i++) { await new Promise((ok) => setTimeout(ok, 250)); s = await held(PREPARED); }
    expect(s.declaration.package).toMatchObject({ report: reportIdOf(s) });
  }, 120_000);
});
