import { createCipheriv, createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { openAny, seal } from "../src/auth/crypto";
import { readBlob, rewrapFiles, storeBlob, useFilesKey } from "../src/core/blobs";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { openRow, resealTokens, sealOldTokens, useRowSecret } from "../src/core/sealed";
import { loadConfig } from "../src/config";
import { relockGmail } from "../src/mail/gmail";
import { keysHold, keysMessage } from "../src/ops/keys";
import { freshDb } from "./db";

// A change of the app's secret (a service made again, a move to another host, a rotation) loses nothing when the one
// before it is given as APP_SECRET_PREVIOUS: links, files, sign-ins and the Gmail connection open, and are moved to the
// new secret. Without it, Sila says so at start and stops before reading a row (audit ARC-01).

const A = "a".repeat(40), B = "b".repeat(40);
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const keys = (current: string, previous?: string) => { useFilesKey({ APP_SECRET: current, APP_SECRET_PREVIOUS: previous }); useRowSecret(current, previous); };
const lockedUnder = (secret: string, text: string) => {
  const iv = randomBytes(12), x = createCipheriv("aes-256-gcm", createHash("sha256").update(`gmail|${secret}`).digest(), iv);
  const data = Buffer.concat([x.update(text, "utf8"), x.final()]);
  return { iv: iv.toString("base64"), data: data.toString("base64"), tag: x.getAuthTag().toString("base64") };
};

let pool: Pool, close: () => Promise<void>;
const file = Buffer.concat([Buffer.from("%PDF-1.7\nkept under the first secret\n"), randomBytes(2048)]);
const links = async () => (await pool.query<{ data: Record<string, unknown> }>("select data from requests where data ? 'tokenSealed'")).rows;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // everything kept under the first secret: a document, the request links, the Gmail connection
  keys(A);
  await storeBlob(pool, sha(file), file, "application/pdf", "user:a");
  while ((await sealOldTokens(pool, 200)) > 0);
  await pool.query("insert into settings (key, value, updated_at) values ('gmail', $1, now())", [{ email: "sila@example.com", at: new Date().toISOString(), token: lockedUnder(A, "refresh-token-1") }]);
});
afterAll(async () => { keys(A); await close(); });

describe("a change of the app's secret", () => {
  it("with only the new secret, the start's check says so plainly and names the fix", async () => {
    keys(B);
    const r = await keysHold(pool);
    expect(r.wrongKey).toBe(true);
    expect(r.files.lost).toBe(r.files.sample);
    expect(r.links.lost).toBe(r.links.sample);
    expect(keysMessage(r)).toMatch(/APP_SECRET_PREVIOUS/);
    await expect(readBlob(pool, sha(file))).rejects.toThrow();
  });

  it("with the earlier one as APP_SECRET_PREVIOUS, everything opens", async () => {
    keys(B, A);
    const r = await keysHold(pool);
    expect(r.wrongKey).toBe(false);
    expect(r.files.lost).toBe(0);
    expect(r.links.lost).toBe(0);
    expect(r.links.previousOnly).toBeGreaterThan(0);
    expect((await readBlob(pool, sha(file)))!.bytes.equals(file)).toBe(true);
    for (const l of await links()) expect(typeof openRow("requests", l.data).token).toBe("string");
    // a sign-in kept under the earlier secret opens too
    expect(openAny([B, A], "kc-refresh", seal(A, "kc-refresh", "kc-token"))).toBe("kc-token");
  });

  it("the start's moves put everything under the new secret, so the earlier one can go", async () => {
    keys(B, A);
    const tokens = (await links()).map((l) => openRow("requests", l.data).token);
    let n = 0, k;
    while ((k = await resealTokens(pool, 50)) > 0) n += k;
    // (the links on the requests, and the same links on the e-mails that carried them)
    const mails = (await pool.query("select 1 from mails where data ? 'tokenSealed'")).rowCount ?? 0;
    expect(n).toBe(tokens.length + mails);
    while ((await rewrapFiles(pool, 50)) > 0);
    const cfg = { ...loadConfig(), APP_SECRET: B, APP_SECRET_PREVIOUS: A };
    expect(await relockGmail(pool, cfg)).toBe("moved");
    expect(await relockGmail(pool, cfg)).toBe("current");
    // the earlier secret removed: nothing is lost, every link opens to the same token
    keys(B);
    const r = await keysHold(pool);
    expect(r).toMatchObject({ wrongKey: false, files: { lost: 0 }, links: { lost: 0 } });
    expect((await readBlob(pool, sha(file)))!.bytes.equals(file)).toBe(true);
    expect((await links()).map((l) => openRow("requests", l.data).token)).toEqual(tokens);
    expect(await relockGmail(pool, { ...cfg, APP_SECRET_PREVIOUS: undefined })).toBe("current");
  });

  it("a Gmail connection under neither secret is reported, not guessed", async () => {
    await pool.query("update settings set value = $1 where key = 'gmail'", [{ email: "sila@example.com", at: new Date().toISOString(), token: lockedUnder("c".repeat(40), "x") }]);
    expect(await relockGmail(pool, { ...loadConfig(), APP_SECRET: B, APP_SECRET_PREVIOUS: A })).toBe("lost");
  });
});
