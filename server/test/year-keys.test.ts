import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { forgetKeys, openYearly, resealYearKeys, sealYearly, useSecrets } from "../src/auth/yearly";
import { resealTokens, useRowSecret } from "../src/core/sealed";
import { keysHold } from "../src/ops/keys";
import { useFilesKey } from "../src/core/blobs";
import { execute, type Caller } from "../src/core/execute";
import { tx } from "../src/db/q";
import { freshDb } from "./db";

// The year keys (auth/yearly.ts) the command log and the signatures are sealed under (OD-73). A change of APP_SECRET done
// as docs/build/MOVING-SERVERS.md says moves them with the links (audit SC-01, its proof test moved here); a year's key
// made by a command that rolls back is still kept, never only in memory (audit SC-09, its proof test moved here).

const OLD = "test-secret-test-secret-test-secret-0123456789";
const NEW = "a-new-secret-after-an-incident-0123456789abcdef";
let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { useSecrets(OLD); useRowSecret(OLD); useFilesKey({ APP_SECRET: OLD }); forgetKeys(); await close(); });

const yousef: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-yousef" } };
const words = { en: "A question about the invoice", ar: "سؤال عن الفاتورة" };

describe("a change of APP_SECRET, done as the runbook says", () => {
  it("moves the year keys at start, says so in check-keys, and leaves every command working once the previous one is removed", async () => {
    // before: the year's key is made under the old secret by the first command
    useSecrets(OLD); useRowSecret(OLD); useFilesKey({ APP_SECRET: OLD }); forgetKeys();
    await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-before");
    const before = (await pool.query<{ args: string }>("select args from commands where id like '%:sc01-before'")).rows[0].args;

    // steps 1 and 2: the new secret, the old one beside it; check-keys names the year key still under the previous one
    useSecrets(NEW, OLD); useRowSecret(NEW, OLD); useFilesKey({ APP_SECRET: NEW, APP_SECRET_PREVIOUS: OLD }); forgetKeys();
    expect((await keysHold(pool)).years).toMatchObject({ lost: 0, previousOnly: 1 });
    // the start's moves (main.ts): the links, then the year keys
    while ((await resealTokens(pool, 200)) > 0);
    let moved = 0, k: number;
    while ((k = await resealYearKeys(pool, 200)) > 0) moved += k;
    expect(moved).toBe(1);
    await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-during");

    // step 3: check-keys says nothing is left under the previous value
    const held = await keysHold(pool);
    expect(held.wrongKey).toBe(false);
    expect([held.links.previousOnly, held.years.previousOnly, held.years.lost]).toEqual([0, 0, 0]);

    // so APP_SECRET_PREVIOUS is removed and Sila starts again: every command works, and what was sealed before opens
    useSecrets(NEW); useRowSecret(NEW); useFilesKey({ APP_SECRET: NEW }); forgetKeys();
    await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-after");
    expect(await openYearly(pool, before)).toContain("A question about the invoice");
  });

  it("calls a year key that opens under neither secret a wrong key", async () => {
    useSecrets("some-third-secret-that-sealed-nothing-0123456789"); forgetKeys();
    const r = await keysHold(pool);
    expect(r.years.lost).toBe(r.years.sample);
    expect(r.wrongKey).toBe(true);
    useSecrets(NEW); forgetKeys();
  });
});

describe("the year's key made while a command rolls back", () => {
  it("is kept in the database, so what the next command seals under it opens after a restart", async () => {
    useSecrets(NEW); forgetKeys();
    const at = new Date(Date.UTC(2099, 0, 1, 0, 0, 5));
    // the first command of the year, rolled back after its arguments were sealed (core/execute.ts seals through the pool)
    await tx(pool, async () => { await sealYearly(pool, "the first command of the year", at); throw new Error("rolled back"); }).catch(() => undefined);
    expect((await pool.query("select 1 from retention_keys where period = '2099'")).rowCount).toBe(1);
    const kept = await sealYearly(pool, "203.0.113.7", at);
    forgetKeys();
    expect(await openYearly(pool, kept)).toBe("203.0.113.7");
  });
});
