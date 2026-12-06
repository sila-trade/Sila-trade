import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// A declaration number already recorded on another live file, on the server (audit DAT-05): the command loads that file
// from the database, however the number was typed, and the broker is refused.

const AT = "2026-10-01T09:00:00.000Z";
const OPEN = "SF-26-0398"; // prepared, waiting for the licensed broker's approval
const broker: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "broker", actor: { org: "mirqab", person: "p-khalid" } };

describe("a declaration number on two files, on the server", () => {
  let pool: Pool, close: () => Promise<void>;
  beforeAll(async () => {
    resetEnv();
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo", { at: AT });
  });
  afterAll(async () => { await close(); });

  it("finds the other file by the number and refuses it; a new number goes through", async () => {
    const other = (await pool.query<{ id: string }>("select id from shipments where id <> $1 and not cancelled and importer = 'gulf' order by id limit 1", [OPEN])).rows[0].id;
    await pool.query("update shipments set data = jsonb_set(data, '{declaration}', data->'declaration' || jsonb_build_object('state', 'filed', 'tempNo', 'IM-2026-118204')) where id = $1", [other]);
    await execute(pool, broker, "approveDeclaration", [OPEN], "a1");
    await expect(execute(pool, broker, "recordFiled", [OPEN, "im/2026/118204"], "r1")).rejects.toMatchObject({ status: 409, refused: "number_used" });
    await execute(pool, broker, "recordFiled", [OPEN, "IM-2026-118205"], "r2");
    const d = (await pool.query<{ data: { declaration: { tempNo: string } } }>("select data from shipments where id = $1", [OPEN])).rows[0].data.declaration;
    expect(d.tempNo).toBe("IM-2026-118205");
  });
});
