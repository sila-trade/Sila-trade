import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { COLLS } from "../src/core/rows";
import { checkLedger } from "../src/ledger/check";
import { writeAudit } from "../src/ledger/audit-row";
import { adoptUnrecorded, checkLedgerDaily, LEDGER_LAST, type LedgerRun } from "../src/ops/ledger-check";
import { ledgerWholeCheck } from "../src/ops/status";
import { freshDb } from "./db";

// The ledger check names a row of any ledgered table that no event records (final audit round 2, FB-112: a verified
// company's check inserted by SQL read as whole), and it runs by the clock with its result on the monitoring page.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close?.(); });

/** a copy of one of the table's rows under a new id, written by SQL as a person at the database would */
async function copyBySql(table: string): Promise<string | null> {
  const id = (await pool.query<{ id: string }>(`select id from ${table} order by id limit 1`)).rows[0]?.id;
  if (!id) return null;
  const fresh = `${id}-B2SQL`;
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`create temp table b2copy on commit drop as select * from ${table} where id = $1`, [id]);
    await c.query("update b2copy set id = $1", [fresh]);
    // (a column the table holds unique besides its id is made the copy's own)
    for (const col of (await c.query<{ attname: string }>(`select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
        where i.indrelid = $1::regclass and i.indisunique and not i.indisprimary`, [table])).rows) await c.query(`update b2copy set "${col.attname}" = "${col.attname}" || '-b2'`).catch(() => undefined);
    await c.query(`insert into ${table} select * from b2copy`);
    await c.query("commit");
    return fresh;
  } catch { await c.query("rollback"); return null; } finally { c.release(); }
}

describe("FB-112: the ledger check against rows added outside the rules", () => {
  it("a demo database checks whole, and so does a history line written beside the rules", async () => {
    await writeAudit(pool, { id: "AU-B2-BESIDE", at: new Date().toISOString(), org: "sila", ws: "admin", entry: { id: "AU-B2-BESIDE", at: new Date().toISOString(), who: { en: "x", ar: "x" }, what: { en: "y", ar: "y" }, ws: "admin", org: "sila" } }, { org: "sila", person: "p-mariam" });
    expect((await checkLedger(pool)).problems).toEqual([]);
  });
  it("names every row a person adds by SQL, in every ledgered table that holds one", async () => {
    const added: string[] = [], held: string[] = [];
    for (const coll of COLLS) {
      if ((await pool.query(`select 1 from ${coll.table} limit 1`)).rowCount) held.push(coll.table);
      const id = await copyBySql(coll.table);
      if (id) added.push(`${coll.table}:${id}`);
    }
    // (every table the demo holds a row in: the check reads every table alike, the empty ones too)
    expect(added.map((k) => k.split(":")[0])).toEqual(held);
    expect(held.length).toBeGreaterThan(10);
    const named = (await checkLedger(pool)).problems.filter((p) => p.why === "in the data, no event records it").map((p) => p.where);
    expect(named.sort()).toEqual(added.sort());
  });
  it("adopts once what was written beside the rules before (history lines, Sila's seats), and nothing else", async () => {
    const before = (await checkLedger(pool)).problems.map((p) => p.where);
    const sila = new Set((await pool.query<{ id: string }>("select id from people where org = 'sila'")).rows.map((r) => `people:${r.id}`));
    const beside = (w: string) => w.startsWith("audit:") || sila.has(w);
    expect(await adoptUnrecorded(pool)).toBe(before.filter(beside).length);
    const after = (await checkLedger(pool)).problems.map((p) => p.where);
    expect(after.sort()).toEqual(before.filter((w) => !beside(w)).sort());
    expect(await adoptUnrecorded(pool)).toBe(0);
  });
  it("runs once a day by the clock, and the monitoring page is red while it names a problem", async () => {
    const r = await checkLedgerDaily(pool);
    expect(r?.problems).toBeGreaterThan(0);
    expect(await checkLedgerDaily(pool)).toBeNull();
    const kept = (await pool.query<{ value: LedgerRun }>("select value from settings where key = $1", [LEDGER_LAST])).rows[0].value;
    expect(ledgerWholeCheck(kept).ok).toBe(false);
    expect(ledgerWholeCheck({ ...kept, problems: 0, first: [] }).ok).toBe(true);
    expect(ledgerWholeCheck(undefined, Date.now(), 3 * 86_400).ok).toBe(false);
  });
});
