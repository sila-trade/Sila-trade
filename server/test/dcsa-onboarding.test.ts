import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freshDb } from "./db";

// The onboarding script acts on one partner at a time (audit CR11-013): a platform and a carrier sharing a code got
// every key given to one, so a signature by it counted as either's; now the script asks which, and acts on that one.

const here = path.resolve(import.meta.dirname, "..");
const run = (...args: string[]) => {
  try { return { out: execFileSync("npx", ["tsx", "scripts/dcsa.ts", ...args], { cwd: here, env: process.env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }), code: 0 }; }
  catch (e) { const x = e as { stdout?: string; stderr?: string; status?: number }; return { out: `${x.stdout ?? ""}${x.stderr ?? ""}`, code: x.status ?? 1 }; }
};
let pool: Pool, close: () => Promise<void>, dir: string;
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "dcsa-keys-"));
  await pool.query("insert into dcsa_partners (id, kind, name, platform) values ('abcd', 'platform', 'ABCD platform', 'ABCD'), ('c-abcd', 'carrier', 'ABCD line', null)");
});
afterAll(async () => { fs.rmSync(dir, { recursive: true, force: true }); await close(); });

const keys = async () => Object.fromEntries((await pool.query<{ id: string; n: number }>("select id, jsonb_array_length(keys) as n from dcsa_partners order by id")).rows.map((r) => [r.id, r.n]));

describe("onboarding a DCSA partner", () => {
  it("refuses a code that names a platform and a carrier, and gives the key to the one named", { timeout: 120_000 }, async () => {
    const key = path.join(dir, "k.pem");
    expect(run("new-key", key).code).toBe(0);
    const both = run("add-key", "ABCD", "--key", `${key}.pub.json`);
    expect(both.code).not.toBe(0);
    expect(both.out).toMatch(/names both a platform and a carrier/);
    expect(await keys()).toEqual({ abcd: 0, "c-abcd": 0 });
    expect(run("add-key", "ABCD", "--key", `${key}.pub.json`, "--carrier").code).toBe(0);
    expect(await keys()).toEqual({ abcd: 0, "c-abcd": 1 });
  });
});
