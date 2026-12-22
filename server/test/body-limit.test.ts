import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { ENTERED_LIMITS, LINE_MAX } from "@core/types";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv } from "../src/core/env";
import { COMMAND_BODY_LIMIT } from "../src/core/registry";
import { freshDb } from "./db";

// What the schema allows a command to carry is what its route takes: a file of 5,000 lines with descriptions of 500
// characters in both languages; past it, a refusal the screens word (audit t8-12: 4 MB, and Fastify's English 413).

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const config = { ...loadConfig(), LOG_LEVEL: "silent" as const };
beforeAll(async () => { resetEnv(); ({ pool, close } = await freshDb()); installServerEnv(); app = await buildApp(config, pool); });
afterAll(async () => { await app.close(); await close(); });

describe("a command's body", () => {
  it("takes every line the schema allows, and refuses a larger one by its own code", async () => {
    const desc = { en: "x".repeat(LINE_MAX.desc), ar: "س".repeat(LINE_MAX.desc) };
    const lines = Array.from({ length: ENTERED_LIMITS.lines }, () => ({ desc, hs: "940330100000", qty: 1, unit: "pcs", unitPrice: 1, value: 1, netKg: 1, grossKg: 1, packages: 1, origin: "CN" }));
    const body = JSON.stringify({ args: [{ lines }], key: "k-body-limit" });
    expect(body.length).toBeGreaterThan(4 * 1024 * 1024);
    const ok = await app.inject({ method: "POST", url: "/api/commands/createShipment", headers: { "content-type": "application/json" }, payload: body });
    expect(ok.statusCode).not.toBe(413);
    const big = await app.inject({ method: "POST", url: "/api/commands/createShipment", headers: { "content-type": "application/json" }, payload: `{"args":["${"x".repeat(COMMAND_BODY_LIMIT)}"]}` });
    expect([big.statusCode, big.json().error]).toEqual([413, "body_too_large"]);
  });
});
