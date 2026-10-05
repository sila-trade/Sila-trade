import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool, PoolClient } from "pg";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import { freshDb } from "./db";

// A viewer's state is read in one snapshot: a command that commits while the state is being read shows either whole or
// not at all. Read query by query, an eBL attached to a file could show on it while the file, read a moment before,
// still had its bill of lading missing.

let pool: Pool, close: () => Promise<void>;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("the state a viewer reads", () => {
  it("is one snapshot: a change committed between its reads doesn't show in it", async () => {
    const d = (await pool.query<{ id: string; number: string }>("select id, data->>'number' as number from docs where shipment = 'SF-26-0377' order by id limit 1")).rows[0];
    expect(d).toBeTruthy();
    // right after the files are read, another connection changes one of their documents and commits
    let changed = false;
    const watching = {
      connect: async () => {
        const c: PoolClient = await pool.connect();
        const query = c.query.bind(c) as (text: string, params?: unknown[]) => Promise<unknown>;
        (c as unknown as { query: unknown }).query = async (text: string, params?: unknown[]) => {
          const r = await query(text, params);
          if (!changed && /from shipments/.test(text)) {
            changed = true;
            await pool.query(`update docs set data = jsonb_set(data, '{number}', '"CHANGED-MEANWHILE"') where id = $1`, [d.id]);
          }
          return r;
        };
        return c;
      },
    };
    const st = await projection(watching as unknown as Pool, { kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" });
    expect(changed).toBe(true);
    expect(st.docs[d.id]?.number).toBe(d.number);
    // the next read sees it
    const next = await projection(pool, { kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" });
    expect(next.docs[d.id]?.number).toBe("CHANGED-MEANWHILE");
  });
});
