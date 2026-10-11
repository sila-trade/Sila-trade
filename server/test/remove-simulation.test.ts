import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { execute, type Caller } from "../src/core/execute";
import { loadScenario } from "../src/core/fixtures";
import { loadRealSince, setRealSince } from "../src/core/world";
import { checkLedger } from "../src/ledger/check";
import { removeSimulation } from "../src/ops/remove-simulation";
import { freshDb } from "./db";

// The workflow simulation taken out for good: everything it brought in goes, the real world stays as it is, and the
// append-only evidence (the ledger, the log, the signatures) stays whole and checks out.

let pool: Pool, close: () => Promise<void>;
const config = { ...loadConfig(), KEYCLOAK_URL: "" };
const admin: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws: "admin", actor: { org: "sila", person: "p-mariam" } };
const by = { org: "sila", person: "p-mariam" };
const n = async (sql: string, p: unknown[] = []) => Number((await pool.query<{ n: string }>(sql, p)).rows[0].n);
let line = "", officer = "";

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  // the demo's companies and files are the simulation's: made before the real world began
  await loadScenario(pool, "demo");
  await new Promise((r) => setTimeout(r, 20));
  await loadRealSince(pool);
  // since: a line Sila adds to its directory, and an officer it adds at customs
  line = (await execute(pool, admin, "addOrg", [{ kind: "carrier", name: { en: "Real Line", ar: "Real Line" }, email: "ops@real-line.example", country: "KW" }], "rs1")).result as string;
  officer = (await execute(pool, admin, "addPersonAt", ["kgac", { name: "Real Officer", email: "real.officer@customs.example", post: "shuwaikh" }, false], "rs2")).result as string;
});
afterAll(async () => { setRealSince(null); await close(); });

describe("removing the workflow simulation", () => {
  it("says first what would go, and changes nothing", async () => {
    const before = await n("select count(*) as n from orgs");
    const r = await removeSimulation(pool, config, { by, dryRun: true });
    expect(r.anomalies).toEqual([]);
    expect(r.orgs.map((o) => o.id)).toContain("gulf");
    expect(r.orgs.map((o) => o.id)).not.toContain(line);
    expect(r.orgs.some((o) => ["kgac", "pafn", "pai", "sila"].includes(o.id))).toBe(false);
    expect(r.people.map((p) => p.id)).toEqual(expect.arrayContaining(["p-fahad", "p-fatima"]));
    expect(r.people.map((p) => p.id)).not.toContain(officer);
    expect(r.people.some((p) => p.id === "p-mariam")).toBe(false);
    expect(r.files.length).toBeGreaterThan(5);
    expect(await n("select count(*) as n from orgs")).toBe(before);
  });

  it("takes out everything the simulation brought in, and nothing real", async () => {
    const audit = await n("select count(*) as n from audit"), events = await n("select count(*) as n from ledger_events");
    const r = await removeSimulation(pool, config, { by });
    expect(r.events).toBeGreaterThan(0);
    expect(await n("select count(*) as n from shipments")).toBe(0);
    expect(await n("select count(*) as n from docs where shipment is not null")).toBe(0);
    expect((await pool.query<{ id: string }>("select id from orgs order by id")).rows.map((x) => x.id).sort()).toEqual(["kgac", line, "pafn", "pai", "sila"].sort());
    // Sila's own people and the real officer stay; the simulation's officers go
    expect(await n("select count(*) as n from people where id = $1", [officer])).toBe(1);
    expect(await n("select count(*) as n from people where id = 'p-mariam'")).toBe(1);
    expect(await n("select count(*) as n from people where id in ('p-fahad', 'p-noura', 'p-fatima')")).toBe(0);
    // nothing left that speaks of its files or its people
    expect(await n("select count(*) as n from notices where person is not null and person not in (select id from people)")).toBe(0);
    expect(await n("select count(*) as n from mails where shipment is not null")).toBe(0);
    expect(await n("select count(*) as n from messages")).toBe(0);
    expect(await n("select count(*) as n from requests")).toBe(0);
    expect(await n("select count(*) as n from mandates")).toBe(0);
    // the evidence: the log and the ledger whole, the ledger one event further per history, and every history checks out
    expect(await n("select count(*) as n from audit")).toBe(audit);
    expect(await n("select count(*) as n from ledger_events")).toBe(events + r.events);
    expect((await checkLedger(pool)).problems).toEqual([]);
  });

  it("finds nothing more the second time", async () => {
    const r = await removeSimulation(pool, config, { by, dryRun: true });
    expect([r.orgs.length, r.people.length, r.files.length]).toEqual([0, 0, 0]);
  });
});
