import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { checkSources, type RegulationCtx } from "../../../src/regulation/watch";
import { freshDb } from "../../db";

// DT-04 (first audit CR2-002, still open on 7f1b7a95, and the watcher is now on at launch: OD-29, the owner's batch 3):
// the watcher sends each change to the rules under the key reg:<source>:<digest of the new text>; a page that goes A, B,
// A, B again is recorded as changed at every read, but the fourth read's change (back to B) is answered from the command
// log: no reg_changes row, no notice to Sila's reviewer. Run on its own database:
// TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_dt npx vitest run test/zz-audit/DT/DT-04.test.ts

const quiet = { info: () => {}, warn: () => {} };
let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo"); });
afterAll(async () => { await close(); });

describe("DT-04 the regulation watcher, a text that comes back", () => {
  it("reports every change it finds to Sila's reviewer: A, B, A, B is three changes", async () => {
    const pages = ["A", "B", "A", "B"].map((x) => `<html><body><main><h1>Start</h1><p>Decision line ${x}</p><p>Another line</p><h2>End</h2></main></body></html>`);
    let i = 0;
    const ctx: RegulationCtx = {
      everyHours: 1, urlOf: (s) => s.url, waiting: new Set(),
      sources: [{ id: "dt-probe-src", publisher: { en: "Probe", ar: "Probe" }, title: { en: "Probe page", ar: "Probe page" }, url: "https://probe.example/page", rules: [], from: /^Start$/, until: /^End$/ }],
      get: async (url) => ({ status: 200, body: Buffer.from(pages[i++]), type: "text/html", url }),
    };
    const count = async () => Number((await pool.query<{ n: string }>("select count(*) as n from reg_changes where source = 'dt-probe-src'")).rows[0].n);
    const runs: { changed: number; changes: number }[] = [];
    for (let k = 0; k < 4; k++) { const r = await checkSources(pool, ctx, quiet, true, () => {}); runs.push({ changed: r.changed.length, changes: await count() }); }
    // the watcher says the page changed at reads 2, 3 and 4
    expect(runs.map((r) => r.changed)).toEqual([0, 1, 1, 1]);
    // each of them reaches the reviewer (today: [0, 1, 2, 2], the fourth replayed from the command log)
    expect(runs.map((r) => r.changes)).toEqual([0, 1, 2, 3]);
  });
});
