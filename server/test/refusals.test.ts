import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { alertOps } from "../src/ops/alerts";
import { clearRefusals, LIMITS, noteRefusal, refusalsCheck, refusalsIn } from "../src/ops/refusals";
import { opsStatus, type Jobs } from "../src/ops/status";
import { freshDb } from "./db";

// Attacks reach Sila's admin (audit SEC-A023): refused requests (401, 403), requests over their limits (429) and failed
// sign-ins at Keycloak are counted over the last quarter of an hour; past a limit the monitoring check is red and the
// admin is told, as for any check.

const MIN = 60_000;
beforeEach(() => clearRefusals());

describe("counting refusals", () => {
  it("counts 401 and 403 as refused, 429 as over a limit, and nothing else", () => {
    const t = Date.parse("2026-12-07T10:00:30Z");
    for (const s of [200, 401, 403, 404, 429, 500, 403]) noteRefusal(s, t);
    expect(refusalsIn(t)).toEqual({ refused: 3, limited: 1 });
  });
  it("keeps the last quarter of an hour only", () => {
    const t = Date.parse("2026-12-07T10:00:30Z");
    noteRefusal(401, t);
    noteRefusal(401, t + 10 * MIN);
    expect(refusalsIn(t + 10 * MIN).refused).toBe(2);
    expect(refusalsIn(t + 15 * MIN).refused).toBe(1);
    expect(refusalsIn(t + 26 * MIN).refused).toBe(0);
  });
  it("is red past any limit, and says when Keycloak wasn't read", () => {
    expect(refusalsCheck({ refused: LIMITS.refused - 1, limited: 0 }, 0).ok).toBe(true);
    expect(refusalsCheck({ refused: LIMITS.refused, limited: 0 }, 0).ok).toBe(false);
    expect(refusalsCheck({ refused: 0, limited: LIMITS.limited }, 0).ok).toBe(false);
    expect(refusalsCheck({ refused: 0, limited: 0 }, LIMITS.signIns).ok).toBe(false);
    const quiet = refusalsCheck({ refused: 0, limited: 0 }, null);
    expect(quiet.ok).toBe(true);
    expect(quiet.detail).toMatch(/failed sign-ins not read from Keycloak/);
  });
});

describe("the admin told of a spike", () => {
  let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
  const config = { ...loadConfig(), LOG_LEVEL: "silent" as const };
  const jobs: Jobs = { anchoring: false, screening: false, benchmarks: false, screeningHours: 24 };
  beforeAll(async () => {
    resetEnv();
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo");
    app = await buildApp(config, pool);
  });
  afterAll(async () => { await app.close(); await close(); });

  // SIM-S3-010 (simulation, 22 December): four pages left open after their sessions ended, each asking for its event
  // stream again once a minute, turned the check red with no one attacking: 69 refusals in an hour, all GET /api/events
  it("a page left open after its session ended, asking for its event stream again, isn't counted as an attack", async () => {
    for (let i = 0; i < LIMITS.refused; i++) expect((await app.inject({ method: "GET", url: "/api/events" })).statusCode).toBe(401);
    expect(refusalsIn().refused).toBe(0);
  });

  it("requests refused past the limit turn the check red, and Sila's admin hears it once", async () => {
    const check = async () => (await opsStatus(pool, config, jobs)).checks.find((c) => c.name === "security:refusals")!;
    expect((await check()).ok).toBe(true);
    await alertOps(pool, config, jobs, () => {});
    // signed out, asking for the state again and again
    for (let i = 0; i < LIMITS.refused; i++) expect((await app.inject({ method: "GET", url: "/api/state" })).statusCode).toBe(401);
    expect((await check()).ok).toBe(false);
    expect(await alertOps(pool, config, jobs, () => {})).toContain("security:refusals");
    expect(await alertOps(pool, config, jobs, () => {})).not.toContain("security:refusals");
    const told = (await pool.query<{ title: string }>("select data->'title'->>'en' as title from notices where org = 'sila' and ws = 'admin' and data->'title'->>'en' like '%Refused requests%'")).rows;
    expect(told.map((x) => x.title)).toEqual(["Needs attention: Refused requests and failed sign-ins"]);
  });
});
