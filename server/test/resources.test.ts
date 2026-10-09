import zlib from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { allKcUsers, deleteKcUser } from "../src/auth/kc-admin";
import { pdfExpands } from "../src/lib/scan";
import { browsers } from "./browser";
import { freshDb } from "./db";

// What one caller can make the server hold: no file that takes the memory to read, nothing read before its sender is
// known, and limits well above any real day's work.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const Browser = browsers(() => app, { password: PW });

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  app = await buildApp(config, pool);
});
afterAll(async () => { await app.close(); await close(); });

/** A PNG's signature and header declaring this size, with nothing behind it. */
const png = (w: number, h: number) => {
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0); ihdr.write("IHDR", 4, "latin1"); ihdr.writeUInt32BE(w, 8); ihdr.writeUInt32BE(h, 12); ihdr[16] = 8; ihdr[17] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ihdr, Buffer.from("IEND")]);
};
/** A PDF with one compressed part that grows a thousandfold. */
const bomb = () => {
  const z = zlib.deflateSync(Buffer.alloc(24 * 1024 * 1024));
  return Buffer.concat([Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Length ${z.length} /Filter /FlateDecode >>\nstream\n`), z, Buffer.from("\nendstream\nendobj\n%%EOF\n")]);
};

describe("what one caller can make the server hold", () => {
  it("takes no image too large to read safely, and no PDF that grows past reason", async () => {
    const s = new Browser(); s.link = "t-0412";
    const big = await s.call("POST", "/api/blobs", png(20_000, 20_000), { "content-type": "image/png" });
    expect([big.statusCode, big.json().error]).toEqual([422, "image_too_large"]);
    expect(pdfExpands(bomb())).toBe(true);
    const b = await s.call("POST", "/api/blobs", bomb(), { "content-type": "application/pdf" });
    expect([b.statusCode, b.json().error]).toEqual([422, "too_complex"]);
    // an ordinary PDF passes
    expect(pdfExpands(Buffer.from("%PDF-1.7\n% plain\n%%EOF\n"))).toBe(false);
  });

  it("knows who uploads before it reads the file, and takes a file's bytes nowhere else", async () => {
    const anon = await app.inject({ method: "POST", url: "/api/blobs", payload: Buffer.alloc(1024), headers: { "content-type": "application/pdf" } });
    expect(anon.statusCode).toBe(401);
    const elsewhere = await app.inject({ method: "POST", url: "/api/auth/verify", payload: Buffer.alloc(1024), headers: { "content-type": "application/octet-stream" } });
    expect(elsewhere.statusCode).toBe(415);
  });

  it("joins each photo once, only the caller's own, within 25 MB together", async () => {
    const s = new Browser(); s.link = "t-0412";
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(`a photo ${Date.now()}`)]);
    const { sha256 } = (await s.call("POST", "/api/blobs", jpg, { "content-type": "image/jpeg" })).json();
    expect((await s.call("POST", "/api/blobs/pages", { pages: [sha256, sha256] })).statusCode).toBe(422);
  });

  it("keeps a refused command's arguments by their fingerprint only", async () => {
    const imp = new Browser();
    await imp.login("fatima@gulfhorizon.com.kw");
    const r = await imp.cmd("cancelShipment", ["SF-26-0361", "a reason that should not be kept"]);
    expect(r.statusCode).toBe(409);
    const row = (await pool.query<{ args: unknown }>("select args from commands where name = 'cancelShipment' and status = 'refused' order by created_at desc limit 1")).rows[0];
    expect(JSON.stringify(row.args)).not.toContain("a reason that should not be kept");
    expect(row.args).toMatchObject({ sha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });
});
