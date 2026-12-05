import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { sweepBlobs } from "../src/core/blobs";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// The hourly clean-up of uploads nobody named (audit ARC-12): it searched the whole command log's text once for every
// old upload, so it slowed without limit as the log grew. A command now marks the files it names as it is logged, and
// the clean-up reads that mark through an index.

let pool: Pool, close: () => Promise<void>;
const fatima: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-0000000000aa", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-fatima" } };
const chen: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-0000000000cc", sessionId: "test", ws: "trade", actor: { org: "ningbo", person: "p-chen" } };
const sha = (c: string) => c.repeat(64);
const upload = (s: string, daysAgo: number) => pool.query("insert into blobs (sha256, size, mime, storage, created_by, created_at) values ($1, 1000, 'application/pdf', 'pg', 'user:test', now() - make_interval(days => $2))", [s, daysAgo]);
const kept = async (s: string) => (await pool.query("select 1 from blobs where sha256 = $1", [s])).rowCount === 1;
const SWEEP = fs.readFileSync(path.join(import.meta.dirname, "../src/core/blobs.ts"), "utf8").match(/with gone as \(([\s\S]*?)limit 200\)/)![1];

beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); await loadScenario(pool, "demo"); });
afterAll(async () => { await close(); });

describe("uploads nobody named", () => {
  it("a file a command names is kept; one nobody named is swept after two days", async () => {
    await upload(sha("a"), 3);
    await upload(sha("b"), 3);
    await upload(sha("c"), 1);
    const id = (await execute(pool, fatima, "createShipment", parseArgs("createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
      incoterm: "CFR", codes: ["940330100000"], payment: "open", billKind: "swb", share: true }], fatima).args, "sweep-open")).result as string;
    await execute(pool, chen, "submitDocument", parseArgs("submitDocument", [id, "PROFORMA", { name: "pi.pdf", size: 1000, sha256: sha("a") }, "member", undefined,
      { number: "PI-SWEEP-1", date: "2026-09-20", currency: "USD", total: 100,
      lines: [{ desc: { en: "Office desk", ar: "مكتب" }, hs: "940330100000", qty: 1, unit: "pcs", unitPrice: 100, value: 100, netKg: 20, grossKg: 25, packages: 1, origin: "CN" }] }], chen).args, "sweep-pi");
    expect((await pool.query("select named_at from blobs where sha256 = $1", [sha("a")])).rows[0].named_at).not.toBeNull();
    await sweepBlobs(pool);
    expect(await kept(sha("a"))).toBe(true);
    expect(await kept(sha("b"))).toBe(false);
    expect(await kept(sha("c"))).toBe(true);
  });

  it("files named before the change are marked from the log once, by the migration", async () => {
    await upload(sha("d"), 5);
    await pool.query("insert into commands (id, name, person, org, args, result, status, ms) values ('old-cmd-sweep', 'submitDocument', 'p-chen', 'ningbo', $1, 'null', 'changed', 1)",
      [JSON.stringify(["SF-26-0001", "PROFORMA", { name: "old.pdf", size: 1, sha256: sha("d") }])]);
    const backfill = fs.readFileSync(path.join(import.meta.dirname, "../drizzle/0040_blobs_named.sql"), "utf8").split("--> statement-breakpoint").at(-1)!;
    await pool.query(backfill);
    await sweepBlobs(pool);
    expect(await kept(sha("d"))).toBe(true);
  });

  it("reads no command log at all", async () => {
    const plan = (await pool.query(`explain select b.sha256 from blobs b ${SWEEP.replace(/^\s*select b\.sha256 from blobs b/, "")}`)).rows.map((r) => r["QUERY PLAN"]).join("\n");
    expect(plan).not.toMatch(/commands/);
  });
});
