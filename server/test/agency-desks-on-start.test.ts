import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv, setEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { postCounts, projection } from "../src/core/projection";
import { fillAgencyDesks } from "../src/ops/columns";
import { freshDb } from "./db";

// Audit AG-04, its proof test moved here. What was wrong: TEST_DATABASE_URL=.../sila_test_ag): a deployment runs PAFN's desk in preview (AGENCY_DESKS=pafn=preview,
// AGENCY_PREVIEW off, as outside the sandbox), then sets it to act for the pilot (pafn=act), the path audit R8 and OD-22
// set. In preview every food file customs has is written as reaching PAFN (core/rows.ts agencyOrgsOf, column agency_orgs).
// Acting, a file reaches PAFN only once the importer sends it the documents it uses (policy.ts atAgency). On start the
// server writes the column again only while some desk is in preview (ops/columns.ts fillAgencyDesks); on 7f1b7a95 it
// is left as the preview wrote it, and the acting desk reads, and counts, files nobody sent it.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { resetEnv(); ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); });
afterAll(async () => { resetEnv(); await close(); });

describe("AG-04 a desk moved from preview to acting", () => {
  it("reads only the files the importer sent it", async () => {
    setEnv({ agencyDesks: { pafn: "preview" } });
    await loadScenario(pool, "demo");
    const person = (await pool.query<{ id: string }>(`select id from people where org = 'pafn' and not "left" order by id limit 1`)).rows[0].id;
    const desk = { kind: "seat" as const, ws: "agency" as const, org: "pafn", person };
    // (in preview, PAFN sees the two food files customs has)
    const previewed = (await projection(pool, desk)).shipments.map((s) => s.id).sort();
    expect(previewed).toEqual(["SF-26-0389", "SF-26-0398"]);
    // the server starts again with PAFN acting: what it does on start for the agencies' columns
    setEnv({ agencyDesks: { pafn: "act" } });
    await fillAgencyDesks(pool);
    const st = await projection(pool, desk);
    // neither file was sent to PAFN: no importer released a document to it
    for (const s of st.shipments) expect(s.customs.agencies ?? [], s.id).toContain("pafn");
    expect(st.shipments.map((s) => s.id), "files PAFN's acting desk reads").toEqual([]);
    expect(Object.values((await postCounts(pool, desk)) ?? {}).reduce((a, n) => a + n, 0), "files PAFN's desk counts").toBe(0);
  });
});
