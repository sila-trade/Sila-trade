import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { loadConfig } from "../../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";
import { loadScenario } from "../../src/core/fixtures";
import { removeCompanies } from "../../src/ops/remove-companies";
import { freshDb } from "../db";

// Property 16 (retention and deletion as the law sets them), audit round 3, agent 6 (invariants.md I16-09, I16-10).
// "Removed for good" (POST /api/admin/companies/remove, ops/remove-companies.ts) is meant for companies made up in test
// runs; nothing in it or its route tells a made-up company from a real one. Run on a verified importer whose own files
// name a real supplier and a real brokerage, it must not take away the records the law has those other companies, and
// Sila for them, keep:
// - GCC Common Customs Law Art. 127 (web/public/law/gcc-ccl.json, provision 127): the natural and legal persons involved
//   in customs operations keep all documents relating to them for five years from the completion of the operation;
// - Decree-Law 68/1980 Art. 32 (kw-dl-68-1980.json, provision 32): the merchant keeps its correspondence and documents
//   five years; Sila's own period is ten years after the file closes (ops/retention.ts KEPT.tradeYears);
// - Law 106/2013 Art. 11(a) (kw-law-106-2013.json, provision 11): the due diligence records at least five years after
//   the business relationship ends, the period ops/retention.ts KEPT.screeningYears applies.

let pool: Pool, close: () => Promise<void>;
const config = { ...loadConfig(), KEYCLOAK_URL: "" };
const by = { org: "sila", person: "p-mariam" };
const rows = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // the importer as screened today (screening.ts screenDue writes this row for every company it screens)
  await pool.query("insert into screened (subject, org, name, lists, matches, at) values ('org:dhow', 'dhow', 'Dhow', 'v1', 0, now())");
});
afterAll(async () => { await close(); });

describe("I16-09, I16-10: removing a company for good keeps what the law keeps", () => {
  it("a verified importer's own files name a real supplier and a real brokerage, and the removal is refused", async () => {
    const files = await rows("select id, exporter, broker, decl_state from shipments where importer = 'dhow' order by id");
    expect(files.length).toBeGreaterThan(0);
    expect(files.every((f) => !!f.broker && !!f.exporter)).toBe(true);
    const r = await removeCompanies(pool, config, { orgs: ["dhow"], by, preview: true });
    // (its files carry the supplier's and the broker's documents: the removal stops there, ops/remove-companies.ts)
    expect(r.anomalies.some((x) => x.startsWith("another company's document on one of its files")), r.anomalies.join("; ")).toBe(true);
  });

  it("the files another company was party to stay, with their documents, for the years the law keeps them", async () => {
    const files = await rows("select id, exporter, broker, decl_state from shipments where importer = 'dhow' order by id");
    const docs = Number((await rows("select count(*) as n from docs where shipment = any($1)", [files.map((f) => f.id)]))[0].n);
    await removeCompanies(pool, config, { orgs: ["dhow"], by });
    const left = await rows("select id from shipments where id = any($1) order by id", [files.map((f) => f.id)]);
    const leftDocs = Number((await rows("select count(*) as n from docs where shipment = any($1)", [files.map((f) => f.id)]))[0].n);
    expect({ files: left.map((f) => f.id), docs: leftDocs }, `${files.map((f) => `${f.id} (supplier ${f.exporter}, broker ${f.broker}, declaration ${f.decl_state})`).join("; ")}`)
      .toEqual({ files: files.map((f) => f.id), docs });
  });

  it("its screening record stays five years after the relationship ends", async () => {
    expect((await rows("select subject from screened where org = 'dhow'")).map((r) => r.subject)).toEqual(["org:dhow"]);
  });
});
