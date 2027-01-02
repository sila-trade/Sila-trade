import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { execute, systemCaller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import { freshDb } from "./db";

// A recorded client that registers itself takes up its broker's record (recorded-client-registers.test): its files open
// to it only once Sila has verified it, so registering by a client's commercial registration opens nothing (the owner's
// decision 7).

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { resetEnv(); ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo"); });
afterAll(async () => { resetEnv(); await close(); });

const seat = (ws: "broker" | "trade", org: string, person: string) => ({ kind: "seat" as const, userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws, actor: { org, person } });

describe("the record's files, before and after Sila verifies the company", () => {
  it("none before; all of them once verified", async () => {
    const broker = seat("broker", "mirqab", "p-mona");
    const client = (await execute(pool, broker, "recordClient", [{ name: "Al-Rayyan General Trading Co.", cr: "561207", licence: "IL-2026-561207", customsCode: "118734", address: "Block 3, Street 12, Shuwaikh Industrial",
      authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } },
      { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }], "rc-1")).result as string;
    const file = (await execute(pool, broker, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Ningbo",
      codes: ["940330100000"], payment: "open", billKind: "swb", share: false, importer: client }], "rc-2")).result as string;
    const reg = (await execute(pool, systemCaller("system"), "registerCompany", [{ kind: "trading", name: "Al-Rayyan General Trading Co.", cr: "561207", city: "Kuwait",
      email: "info@alrayyan.example", licence: "IL-2026-561207", customsCode: "118734", person: { name: "Faisal Al-Rayyan", role: "Director", email: "faisal@alrayyan.example" } }], "rc-3")).result as { org: string; person: string };
    expect(reg.org).toBe(client);
    const sees = async () => (await projection(pool, { kind: "seat", ws: "trade", org: reg.org, person: reg.person })).shipments.map((s) => s.id);
    expect(await sees()).toEqual([]);
    // (the broker still has its client's file)
    expect((await projection(pool, { kind: "seat", ws: "broker", org: "mirqab", person: "p-mona" })).shipments.map((s) => s.id)).toContain(file);
    // verified by Sila's reviewer: the record's files are the company's own
    await pool.query("update orgs set data = jsonb_set(data, '{verified}', '\"verified\"') where id = $1", [reg.org]);
    expect(await sees()).toContain(file);
  });
});
