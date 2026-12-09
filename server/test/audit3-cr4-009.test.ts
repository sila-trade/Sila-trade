import { spawnSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connect } from "../src/db/client";

// FD, third audit, re-check of CR4-009: `db:reset` refuses a database named for Production, whatever the shell's
// NODE_ENV. A database test: it creates its own probe database on the test Postgres and drops it after.

const base = new URL(process.env.DATABASE_URL ?? "postgresql://sila:sila@127.0.0.1:5432/sila_test");
const PROBE = "sila_production_fdprobe";
const at = (db: string) => { const u = new URL(base); u.pathname = `/${db}`; return u.toString(); };
const sql = async (db: string, q: string) => { const c = await connect(at(db), "pg", 1); try { return (await c.pool.query(q)).rows; } finally { await c.close(); } };

beforeAll(async () => {
  await sql("postgres", `drop database if exists ${PROBE}`);
  await sql("postgres", `create database ${PROBE}`);
  await sql(PROBE, "create table canary (x int)");
});
afterAll(async () => { await sql("postgres", `drop database if exists ${PROBE}`); });

describe("CR4-009", () => {
  it("db-reset refuses sila_production* with NODE_ENV unset, and the canary table survives", async () => {
    const env = { ...process.env, DATABASE_URL: at(PROBE), DB_DRIVER: "pg" } as NodeJS.ProcessEnv;
    delete env.NODE_ENV;
    const r = spawnSync("npx", ["tsx", "scripts/db-reset.ts"], { cwd: new URL("../", import.meta.url).pathname, env, encoding: "utf8" });
    expect(r.status).not.toBe(0);
    expect(`${r.stderr}${r.stdout}`).toMatch(/Production's/);
    expect(await sql(PROBE, "select 1 from information_schema.tables where table_name='canary'")).toHaveLength(1);
  }, 120_000);
});
