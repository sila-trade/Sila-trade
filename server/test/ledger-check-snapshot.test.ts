import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Pool } from "pg";
import { describe, expect, it } from "vitest";
import { checkLedger } from "../src/ledger/check";

// The ledger's check by hand and on the ops route (final audit FB-04, FB-05). Run while Sila works, it reads the events
// and the rows in one snapshot: a filing package the worker kept between the two reads is no row changed outside the
// rules (the stress run's end, 22 December: "row shipments:SF-26-01028: changed since its last recorded event", the
// package recorded 18 ms after the events were read). And a script that checks the ledger opens the sealed rows (a
// request's and an e-mail's link token) with the app's secret, as the server does: without it, 560 rows of a quiet
// database read as changed.

describe("the ledger check", () => {
  it("reads everything in one repeatable-read snapshot, on one connection", async () => {
    const said: string[] = [];
    let released = false;
    const client = { query: async (sql: string) => { said.push(sql.trim().split(/\s+/).slice(0, 4).join(" ").toLowerCase()); return { rows: [], rowCount: 0 }; }, release: () => { released = true; } };
    const pool = { connect: async () => client, query: async () => { throw new Error("read outside the snapshot"); } } as unknown as Pool;
    const r = await checkLedger(pool);
    expect(r.problems).toEqual([]);
    expect(said[0]).toBe("begin isolation level repeatable");
    expect(said[said.length - 1]).toBe("commit");
    expect(released).toBe(true);
  });

  it("every script that checks the ledger opens the sealed rows with the app's secret", () => {
    const dir = path.resolve(import.meta.dirname, "../scripts");
    const checking = readdirSync(dir).filter((f) => /\.(ts|mts)$/.test(f)).map((f) => [f, readFileSync(path.join(dir, f), "utf8")] as const).filter(([, s]) => /\bcheckLedger\(/.test(s));
    expect(checking.length).toBeGreaterThan(0);
    expect(checking.filter(([, s]) => !/\buseRowSecret\(/.test(s)).map(([f]) => f)).toEqual([]);
  });
});
