import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../../../src/app";
import { installServerEnv } from "../../../src/core/env";
import { loadConfig } from "../../../src/config";
import { freshDb } from "../../db";

// Re-check of SEC-A017 (first audit; 8eb13a6a narrowed it, 70abc434 removed the public verify page, the owner's round
// 3 Q10): nobody signed out learns from Sila who sent a document, when, or who signed it. The routes a signed-out
// visitor can still reach about documents (the ledger's) say nothing of a sender or a signer.
// Belongs in: server/test/api.test.ts (database lane).

let app: FastifyInstance, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  const db = await freshDb();
  close = db.close;
  installServerEnv();
  const pool = db.pool;
  app = await buildApp({ ...loadConfig(), LOG_LEVEL: "silent" }, pool);
  await app.ready();
});
afterAll(async () => { await app.close(); await close(); });

describe("SEC-A017 a document described to anyone", () => {
  it("the verify route is gone: a number or a fingerprint answers 404 to a signed-out visitor", async () => {
    for (const q of ["PGLU2690550", "a".repeat(64), "CR 412086"]) {
      const r = await app.inject({ method: "GET", url: `/api/verify?q=${encodeURIComponent(q)}` });
      expect(r.statusCode).toBe(404);
    }
  });
  it("the ledger's event and history routes ask for a session", async () => {
    expect((await app.inject({ method: "GET", url: `/api/ledger/event/${"a".repeat(64)}` })).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/ledger/history/file:x" })).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/lookup?q=PGLU2690550" })).statusCode).toBe(401);
  });
});
