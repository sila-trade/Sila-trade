import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// The same command sent twice at once under one key (audit DAT-13): exactly one change was made, but the requests that
// lost the race were answered "the file changed while saving; try again", and a key sent again with other arguments was
// answered as done with the first one's result. The command log is now read before every attempt, so a duplicate gets
// the first one's result; a key sent again with other arguments, on the command endpoint, is refused.

const AT = "2026-10-01T09:00:00.000Z";
let pool: Pool, close: () => Promise<void>;
const seat: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-0000000000aa", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-fatima" } };
const opening = (post: string) => parseArgs("createShipment", [{ mode: "sea", country: "CN", post, exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["940330100000"],
  payment: "open", billKind: "swb", share: false }], seat).args;

beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo", { at: AT }); });
afterAll(async () => { await close(); });

describe("one command, one key", () => {
  it("sent four times at once: one file, and every request answered with it", async () => {
    const before = (await pool.query("select count(*)::int as n from shipments")).rows[0].n as number;
    const outs = await Promise.all([1, 2, 3, 4].map(() => execute(pool, seat, "createShipment", opening("shuwaikh"), "open-once", { strictKey: true })));
    const ids = outs.map((o) => o.result);
    expect(new Set(ids).size).toBe(1);
    expect(outs.filter((o) => !o.replay)).toHaveLength(1);
    expect((await pool.query("select count(*)::int as n from shipments")).rows[0].n).toBe(before + 1);
  });

  it("sent again with other arguments: refused, nothing answered as done", async () => {
    await expect(execute(pool, seat, "createShipment", opening("shuaiba"), "open-once", { strictKey: true })).rejects.toMatchObject({ status: 422, code: "key_reused" });
    // (the same arguments again: the first result)
    expect((await execute(pool, seat, "createShipment", opening("shuwaikh"), "open-once", { strictKey: true })).replay).toBe(true);
  });
});
