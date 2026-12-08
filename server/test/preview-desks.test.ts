import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { previewDesk } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { fillAgencyDesks } from "../src/ops/columns";
import { freshDb } from "./db";

// The preview's agency desks on a database written before it was on (ops/columns.ts fillAgencyDesks): on start, each
// file shared with customs is written as reaching the desks its goods are for, so their desks list it; nothing else of
// the file moves.

let pool: Pool, close: () => Promise<void>, world: State;
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  world = await loadScenario(pool, "demo", { at: "2026-10-01T09:00:00.000Z" });
});
afterAll(async () => { resetEnv(); await close(); });

describe("the preview's desks on files saved before it", () => {
  it("off: the desks acting as the rules give them, and nothing more to write (audit AG-04)", async () => {
    await pool.query("update shipments set agency_orgs = '{}', agencies_live = '{}'");
    await fillAgencyDesks(pool);
    expect(await fillAgencyDesks(pool)).toBe(0);
    await pool.query("update shipments set agency_orgs = '{}', agencies_live = '{}'");
  });
  it("on: each shared file reaches the desks its goods are for, and only its columns change", async () => {
    setEnv({ agencyPreview: true });
    const want = world.shipments.filter((s) => Object.values(world.orgs).some((o) => previewDesk(world, s, o)));
    expect(want.length).toBeGreaterThan(0);
    const before = (await pool.query<{ id: string; data: unknown; version: number }>("select id, data, version from shipments order by id")).rows;
    expect(await fillAgencyDesks(pool)).toBe(want.length);
    const { rows } = await pool.query<{ id: string; agency_orgs: string[] }>("select id, agency_orgs from shipments where cardinality(agency_orgs) > 0 order by id");
    expect(rows.map((r) => r.id)).toEqual(want.map((s) => s.id).sort());
    for (const s of want) expect(rows.find((r) => r.id === s.id)!.agency_orgs.sort()).toEqual(Object.values(world.orgs).filter((o) => previewDesk(world, s, o)).map((o) => o.id).sort());
    expect((await pool.query("select id, data, version from shipments order by id")).rows).toEqual(before);
    // (run again: nothing left to write)
    expect(await fillAgencyDesks(pool)).toBe(0);
  });
});
