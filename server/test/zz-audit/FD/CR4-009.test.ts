import { execFileSync, spawnSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// FD, third audit, re-check of CR4-009: `db:reset` refuses a database named for Production, whatever the shell's
// NODE_ENV. A database test (it creates its own probe database on the local Postgres and drops it after).
// Run: TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_fd SILA_AUDIT=1 npx vitest run test/zz-audit/FD/CR4-009.test.ts
// Belongs in: the database lane, beside server/test/after-commit.test.ts.

const base = new URL(process.env.TEST_DATABASE_URL ?? "postgresql://sila:sila@127.0.0.1:5432/sila_test_fd");
const PROBE = "sila_production_fdprobe";
const at = (db: string) => { const u = new URL(base); u.pathname = `/${db}`; return u.toString(); };
const psql = (db: string, sql: string) => execFileSync("psql", [at(db), "-Atc", sql], { encoding: "utf8" }).trim();

beforeAll(() => {
  psql("postgres", `drop database if exists ${PROBE}`);
  psql("postgres", `create database ${PROBE}`);
  psql(PROBE, "create table canary (x int)");
});
afterAll(() => { psql("postgres", `drop database if exists ${PROBE}`); });

describe("CR4-009", () => {
  it("db-reset refuses sila_production* with NODE_ENV unset, and the canary table survives", () => {
    const env = { ...process.env, DATABASE_URL: at(PROBE), DB_DRIVER: "pg" } as NodeJS.ProcessEnv;
    delete env.NODE_ENV;
    const r = spawnSync("npx", ["tsx", "scripts/db-reset.ts"], { cwd: new URL("../../../", import.meta.url).pathname, env, encoding: "utf8" });
    expect(r.status).not.toBe(0);
    expect(`${r.stderr}${r.stdout}`).toMatch(/Production's/);
    expect(psql(PROBE, "select count(*) from information_schema.tables where table_name='canary'")).toBe("1");
  }, 120_000);
});
