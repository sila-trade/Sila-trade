import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { freshDb } from "./db";

// The Kuwait readiness audit (21 December 2026) on the database: what a command reads before it writes.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo"); });
afterAll(async () => { await close(); });

const seatOf = async (org: string): Promise<Caller> => {
  const p = (await pool.query<{ id: string }>("select id from people where data->>'org' = $1 order by id limit 1", [org])).rows[0].id;
  return { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws: "broker", actor: { org, person: p } };
};

describe("ws2-29: a second brokerage records a client another one recorded first", () => {
  it("both record it, the same client, its licence copy replaced, never \"Someone changed this at the same time\"", async () => {
    const client = { name: "Al-Rayyan General Trading Co.", cr: "CR 561207", licence: "IL-2026-561207", customsCode: "118734", address: "Block 3, Street 12, Shuwaikh Industrial", authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } };
    const copy = { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" };
    const run = async (org: string, n: number) => { const c = await seatOf(org); return execute(pool, c, "recordClient", parseArgs("recordClient", [client, copy], c).args, `kw-rc-${n}`); };
    const first = await run("mirqab", 1), second = await run("bahar", 2);
    expect(second.result).toBe(first.result);
    const m = (await pool.query("select data->>'broker' b from mandates where data->>'importer' = $1 and data->>'state' = 'active' order by 1", [first.result])).rows.map((r) => r.b);
    expect(m).toEqual(["bahar", "mirqab"]);
  });
});
