import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { subjects } from "../src/screening/screening";
import { freshDb } from "./db";

// Who sanctions and PEP screening reads (ADR 0021: "the company and everyone who acts for it"; the owner: anyone on the
// team signs). Round 2 FE-113: only admins were screened. Held over every person of every screened company of the demo.
let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv(); ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("everyone who acts for a screened company is screened (FE-113)", () => {
  it("every person still on a trading company's, a brokerage's, a carrier's or a bank's team is a subject", async () => {
    const people = await pool.query<{ id: string; org: string }>(
      `select p.id, p.org from people p join orgs o on o.id = p.org
       where o.kind = any($1) and p.data->>'left' is null and coalesce(p.data->'name'->>'en', p.data->'name'->>'ar', '') <> ''`,
      [["trading", "broker", "carrier", "bank"]]);
    expect(people.rows.length).toBeGreaterThan(0);
    const screened = new Set((await subjects(pool)).filter((s) => s.person).map((s) => s.person));
    expect(people.rows.filter((p) => !screened.has(p.id)).map((p) => `${p.id} (${p.org})`)).toEqual([]);
    // a person who left is screened no more
    const left = await pool.query<{ id: string }>("select id from people where data->>'left' is not null");
    expect(left.rows.filter((p) => screened.has(p.id))).toEqual([]);
  });
});
