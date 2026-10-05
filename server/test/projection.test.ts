import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool, PoolClient } from "pg";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { olderFiles, projection } from "../src/core/projection";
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
        const own = c.query, release = c.release;
        const query = c.query.bind(c) as (text: string, params?: unknown[]) => Promise<unknown>;
        // the connection goes back to the pool as it came
        (c as unknown as { release: unknown }).release = (...a: unknown[]) => { c.query = own; c.release = release; return (release as (...x: unknown[]) => void).apply(c, a); };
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

  it("carries the files still moving and the recently finished, and older ones only when asked for", async () => {
    const gulf = { kind: "seat" as const, ws: "trade" as const, org: "gulf", person: "p-fatima" };
    // a file released more than 90 days ago
    const old = (await pool.query<{ id: string }>("select id from shipments where 'gulf' = any(parties) and decl_state = 'released' order by id limit 1")).rows[0].id;
    await pool.query("update shipments set updated_at = now() - interval '120 days' where id = $1", [old]);
    const current = await projection(pool, gulf);
    expect(current.shipments.some((s) => s.id === old)).toBe(false);
    expect(current.shipments.length).toBeGreaterThan(0);
    expect(Object.values(current.docs).some((d) => d.shipment === old)).toBe(false);
    expect(await olderFiles(pool, gulf)).toBe(1);
    // opened by its address, or the whole history asked for: it is there, with its documents
    const opened = await projection(pool, gulf, { files: [old] });
    expect(opened.shipments.some((s) => s.id === old)).toBe(true);
    expect(Object.values(opened.docs).some((d) => d.shipment === old)).toBe(true);
    expect((await projection(pool, gulf, { history: true })).shipments.some((s) => s.id === old)).toBe(true);
    // asking for a file by its address reaches no further than the viewer may read
    const other = (await pool.query<{ id: string }>("select id from shipments where not ('gulf' = any(parties)) limit 1")).rows[0]?.id;
    if (other) expect((await projection(pool, gulf, { files: [other] })).shipments.some((s) => s.id === other)).toBe(false);
  });
});
