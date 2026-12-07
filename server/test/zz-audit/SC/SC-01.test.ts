import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { forgetKeys, openYearly, useSecrets } from "../../../src/auth/yearly";
import { resealTokens, useRowSecret } from "../../../src/core/sealed";
import { keysHold } from "../../../src/ops/keys";
import { useFilesKey } from "../../../src/core/blobs";
import { execute, type Caller } from "../../../src/core/execute";
import { freshDb } from "../../db";

// SC-01: the year keys (auth/yearly.ts) are sealed under APP_SECRET, but a change of secret done as
// docs/build/MOVING-SERVERS.md says (new APP_SECRET, old one as APP_SECRET_PREVIOUS, start, check-keys, remove the
// previous) never moves them: main.ts reseals links, files and Gmail, and keysHold (check-keys) never looks at
// retention_keys. Once APP_SECRET_PREVIOUS is removed, the year's key no longer opens and every command fails, for
// every party, because every command seals its arguments under that key (core/execute.ts).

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
afterAll(async () => { useSecrets(OLD); forgetKeys(); await close(); });

const yousef: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-yousef" } };
const words = { en: "A question about the invoice", ar: "سؤال عن الفاتورة" };

describe("SC-01 a change of APP_SECRET, done as the runbook says", () => {
  it("leaves the commands working once APP_SECRET_PREVIOUS is removed", async () => {
    // before: the year's key is made under the old secret by the first command
    useSecrets(OLD); useRowSecret(OLD); useFilesKey({ APP_SECRET: OLD }); forgetKeys();
    await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-before");
    const before = (await pool.query<{ args: string }>("select args from commands where id like '%:sc01-before'")).rows[0].args;

    // step 1 and 2: the new secret, the old one beside it; the start's moves run (main.ts: resealTokens), and Sila works
    useSecrets(NEW, OLD); useRowSecret(NEW, OLD); useFilesKey({ APP_SECRET: NEW, APP_SECRET_PREVIOUS: OLD }); forgetKeys();
    while ((await resealTokens(pool, 200)) > 0);
    await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-during");

    // step 3: check-keys says nothing is left under the previous value (keysHold never reads retention_keys)
    useRowSecret(NEW); useFilesKey({ APP_SECRET: NEW });
    const k = await keysHold(pool);
    expect(k.wrongKey).toBe(false);
    expect(k.links.previousOnly).toBe(0);

    // so APP_SECRET_PREVIOUS is removed and Sila starts again
    useSecrets(NEW); forgetKeys();
    let error: string | undefined;
    try { await execute(pool, yousef, "sendMessage", ["sila", words], "sc01-after"); } catch (e) { error = (e as Error).message; }
    // every command still works, and what the year's key sealed before the change still opens
    expect(error).toBeUndefined();
    expect(await openYearly(pool, before)).toContain("A question about the invoice");
  });
});
