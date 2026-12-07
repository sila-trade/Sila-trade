import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { sweepRetention } from "../src/ops/retention";
import { freshDb } from "./db";

// How long Sila keeps what (OD-73): the e-mails Sila wrote 12 months (PST-005), suggestions 5 years (PST-006); the LEI
// table nothing read is gone (PST-007).

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("what Sila keeps, and for how long", () => {
  it("an e-mail older than twelve months is gone; a newer one stays", async () => {
    const mail = (id: string, at: string) => pool.query("insert into mails (id, data, to_org, at) values ($1, $2, 'gulf', $3)", [id, { id, to: "gulf", subject: { en: "s", ar: "s" } }, at]);
    await mail("ML-old", new Date(Date.now() - 13 * 30 * 86_400_000).toISOString());
    await mail("ML-new", new Date(Date.now() - 11 * 30 * 86_400_000).toISOString());
    const out = await sweepRetention(pool);
    expect(out.mails).toBeGreaterThanOrEqual(1);
    const left = (await pool.query<{ id: string }>("select id from mails where id in ('ML-old', 'ML-new')")).rows.map((r) => r.id);
    expect(left).toEqual(["ML-new"]);
  });

  it("a suggestion older than five years is gone; a newer one stays", async () => {
    const add = (text: string, years: number) => pool.query("insert into suggestions (text, page, lang, org, at) values ($1, '/trade/', 'en', 'gulf', now() - make_interval(years => $2))", [text, years]);
    await add("an old suggestion", 6);
    await add("a recent suggestion", 4);
    await sweepRetention(pool);
    const left = (await pool.query<{ text: string }>("select text from suggestions where text like '% suggestion'")).rows.map((r) => r.text);
    expect(left).toEqual(["a recent suggestion"]);
  });

  it("the LEI records nothing read are gone with their table", async () => {
    expect((await pool.query("select to_regclass('registry_watch') as t")).rows[0].t).toBeNull();
  });
});
