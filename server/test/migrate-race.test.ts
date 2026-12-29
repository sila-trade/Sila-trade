import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connect } from "../src/db/client";
import { migrate, migrationsFolder } from "../src/db/migrate";

// Instances that start at once on a database with migrations to apply (two web instances and a worker after a release,
// a service scaled out) each migrate, one at a time: the migrator takes no lock of its own, and the second used to
// stop on the first missing migration, "duplicate key value violates unique constraint" (final audit round 2, FB-114).
// A database test: it makes its own empty database beside the test one, and drops it after.

const base = new URL(process.env.DATABASE_URL ?? "postgresql://sila:sila@127.0.0.1:5432/sila_test");
const PROBE = `${base.pathname.slice(1)}_migrace`.replace(/[^a-z0-9_]/g, "_");
const at = (db: string) => { const u = new URL(base); u.pathname = `/${db}`; return u.toString(); };
const sql = async (db: string, q: string) => { const c = await connect(at(db), "pg", 1); try { return (await c.pool.query(q)).rows; } finally { await c.close(); } };
const journal = (JSON.parse(fs.readFileSync(path.join(migrationsFolder(), "meta/_journal.json"), "utf8")) as { entries: unknown[] }).entries.length;

beforeAll(async () => {
  await sql("postgres", `drop database if exists ${PROBE}`);
  await sql("postgres", `create database ${PROBE}`);
});
afterAll(async () => { await sql("postgres", `drop database if exists ${PROBE}`); });

describe("FB-114: instances migrating one database at once", () => {
  for (const [n, size] of [[2, 1], [4, 5]] as const) it(`${n} at once, each with a pool of ${size}: every one finishes, every migration applied once`, async () => {
    await sql(PROBE, "drop schema if exists drizzle cascade; drop schema public cascade; create schema public");
    const conns = await Promise.all(Array.from({ length: n }, () => connect(at(PROBE), "pg", size)));
    try {
      const done = await Promise.allSettled(conns.map((c) => migrate(c.db, "pg")));
      expect(done.map((d) => (d.status === "rejected" ? String((d.reason as Error).message).slice(0, 200) : "ok"))).toEqual(conns.map(() => "ok"));
      const rows = await sql(PROBE, "select hash, count(*)::int as n from drizzle.__drizzle_migrations group by hash");
      expect(rows.length).toBe(journal);
      expect(rows.every((r: { n: number }) => r.n === 1)).toBe(true);
    } finally { await Promise.all(conns.map((c) => c.close())); }
  });

  // (the migrator applies only migrations newer than the last applied: one older that never ran is skipped without a word,
  // so the start refuses, naming it; audit 228 KAR-01)
  it("a migration older than the last applied that never ran: the start refuses, naming it", async () => {
    const c = await connect(at(PROBE), "pg", 2);
    try {
      await migrate(c.db, "pg");
      const first = (await sql(PROBE, "select created_at from drizzle.__drizzle_migrations order by created_at limit 1"))[0] as { created_at: string };
      await sql(PROBE, `delete from drizzle.__drizzle_migrations where created_at = ${Number(first.created_at)}`);
      await expect(migrate(c.db, "pg")).rejects.toThrow(/migrations skipped, older than the last applied: /);
    } finally { await c.close(); }
  });
});
