import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { endFiles } from "../src/ops/retention";
import { freshDb } from "./db";

// (audit SC-05, its proof test moved here) the privacy policy (web/src/lib/legal.ts) says a shipment file "with its documents, messages and signatures"
// is deleted ten years after it closes, and that "security and audit data follows the record it belongs to". endFiles
// (ops/retention.ts) never touches the signatures or the audit log: both are guarded append-only, and OF_FILE does not
// name them. A file's signatures (the statement signed, the signer's typed name, the mailbox the code went to, the
// ID token with the person's e-mail) and its audit lines (who did what on it) stay for ever.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("SC-05 what a file leaves behind ten years after it closes", () => {
  it("ends the file's signatures and its audit lines with it", async () => {
    // the demo file with the most audit lines naming it
    const old = (await pool.query<{ id: string }>(`select s.id from shipments s order by (select count(*) from audit a where a.data::text like '%' || s.id || '%') desc, s.id limit 1`)).rows[0].id;
    const request = (await pool.query<{ id: string }>("select id from requests where shipment = $1 limit 1", [old])).rows[0]?.id ?? null;
    // a signature made on the file: the statement names it, the evidence names the signer and the mailbox
    await pool.query(`insert into signatures (id, request, org, title, fields, digest, nonce, state, method, evidence, created_at, signed_at, used_at, command)
      values ('00000000-0000-4000-8000-0000000000c3', $1, 'gulf', $2, $3, $4, 'n', 'used', 'code', $5, now() - interval '11 years', now() - interval '11 years', now() - interval '11 years', 'x')`,
      [request, `Commercial invoice on ${old}`, JSON.stringify([{ label: "File", value: old }]), "c".repeat(64), { name: "Wei Zhang", mailbox: "wei.zhang@example.com" }]);
    await pool.query("update shipments set data = jsonb_set(data, '{cancelled}', jsonb_build_object('at', (now() - interval '11 years')::text, 'by', 'p-yousef', 'reason', jsonb_build_object('en', 'x', 'ar', 'x'))), updated_at = now() - interval '11 years' where id = $1", [old]);
    const auditBefore = Number((await pool.query("select count(*) from audit where data::text like '%' || $1 || '%'", [old])).rows[0].count);
    expect(auditBefore).toBeGreaterThan(0);

    expect(await endFiles(pool)).toContain(old);
    // the file is gone ...
    expect((await pool.query("select 1 from shipments where id = $1", [old])).rowCount).toBe(0);
    // ... and so is what was signed on it, and who did what on it
    expect.soft((await pool.query("select id from signatures where title like '%' || $1 || '%' or fields::text like '%' || $1 || '%'", [old])).rows).toEqual([]);
    expect.soft(Number((await pool.query("select count(*) from audit where data::text like '%' || $1 || '%'", [old])).rows[0].count)).toBe(0);
  });
});
