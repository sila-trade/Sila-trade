import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { State } from "@core/types";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import type { Getter } from "../src/lib/get";
import { registryFrom, watchRegistry, type RegistryCtx } from "../src/registries/watch";
import { opsStatus } from "../src/ops/status";
import { freshDb } from "./db";

// The registry watch: a verified company whose registry check rests on its LEI is read again at the Global LEI register;
// the first read is the baseline, a change goes to Sila's reviewers as an alert that holds the registry check, and a
// record that can't be read is noted and tried again.

let pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const LEI = "529900T8BM49AURSDO55";
const admin: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "admin", actor: { org: "sila", person: "p-mariam" } };
const quiet = { info: () => {}, warn: () => {} };
const registryJob = async () => (await opsStatus(pool, config, { anchoring: false, screening: false, benchmarks: false, screeningHours: 24, registryHours: 24 })).checks.find((c) => c.name === "registry:lei")!;
const sila = async () => projection(pool, { kind: "seat", ws: "admin", org: "sila", person: "p-mariam" }) as Promise<State>;

// GLEIF's answer for the LEI, as its API gives it; `entity` and `registration` changed by each test
let entity = { legalName: { name: "Shree Annapurna Agro Exports Private Limited" }, legalAddress: { addressLines: ["Plot 14, GIDC"], city: "Gandhidham", postalCode: "370201", country: "IN" },
  registeredAt: { id: "RA000391" }, registeredAs: "U15310GJ2009PTC058812", status: "ACTIVE" };
let registration = { status: "ISSUED", lastUpdateDate: "2026-03-02T00:00:00Z" };
let down = false;
const asked: string[] = [];
const get: Getter = async (url) => {
  asked.push(url);
  if (down) throw new Error("connect ECONNREFUSED");
  if (url.includes("/registration-authorities/")) return { status: 200, body: Buffer.from(JSON.stringify({ data: { attributes: { internationalName: "Ministry of Corporate Affairs" } } })), type: "application/vnd.api+json", url };
  if (url.endsWith(`/lei-records/${LEI}`)) return { status: 200, body: Buffer.from(JSON.stringify({ data: { id: LEI, attributes: { entity, registration } } })), type: "application/vnd.api+json", url };
  return { status: 404, body: Buffer.from("{}"), type: "application/json", url };
};
const ctx: RegistryCtx = { everyHours: 24, base: "http://gleif.test/api/v1", get };

let org = "";
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  const st = await sila();
  org = Object.values(st.orgs).find((o) => o.kyb && o.kyb.checks.registry.state === "ok")!.id;
});
afterAll(async () => { await close(); });

describe("the registry watch", () => {
  it("is off unless set, and reads each record a day apart, from GLEIF unless told otherwise", () => {
    expect(registryFrom(config)).toBeNull();
    const on = registryFrom({ ...config, REGISTRY_WATCH: "on" })!;
    expect(on.everyHours).toBe(24);
    expect(on.base).toBe("https://api.gleif.org/api/v1");
  });

  it("reads only companies whose registry check names an LEI", async () => {
    expect(await watchRegistry(pool, ctx, quiet)).toEqual({ changed: [], failed: [], first: [] });
    // the reviewer makes the registry check on the company's record at the register
    await execute(pool, admin, "makeCheck", [org, "registry", "Ministry of Corporate Affairs: Shree Annapurna Agro Exports Private Limited, Gandhidham, IN. LEI issued (GLEIF)", `LEI ${LEI}`], "check-1");
    expect((await sila()).orgs[org].kyb!.checks.registry).toMatchObject({ state: "ok", ref: `LEI ${LEI}` });
  });

  it("takes the first read as the baseline, and raises nothing while the record stays the same", async () => {
    expect(await watchRegistry(pool, ctx, quiet)).toEqual({ changed: [], failed: [], first: [org] });
    expect(asked.some((u) => u.startsWith("http://gleif.test/api/v1/lei-records/"))).toBe(true);
    // not due again for a day; read on demand, the same record raises nothing
    expect(await watchRegistry(pool, ctx, quiet)).toEqual({ changed: [], failed: [], first: [] });
    expect(await watchRegistry(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [], first: [] });
    expect((await sila()).orgs[org].kyb!.alerts.filter((a) => a.kind === "registry")).toEqual([]);
    // the screens say when it was last read again
    expect((await sila()).registryWatch?.orgs[org]).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("notes a record it can't read, keeps the last good one, and raises nothing", async () => {
    down = true;
    expect(await watchRegistry(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [org], first: [] });
    down = false;
    const row = (await pool.query("select record, error from registry_watch where org = $1", [org])).rows[0];
    expect(row.error).toMatch(/ECONNREFUSED/);
    expect(row.record.legalName).toBe("Shree Annapurna Agro Exports Private Limited");
    expect((await sila()).orgs[org].kyb!.checks.registry.state).toBe("ok");
    // the job monitor says so (an uptime monitor gets a 503 on /api/health/jobs)
    expect(await registryJob()).toMatchObject({ ok: false, detail: expect.stringMatching(/last read failed for .*ECONNREFUSED/) });
  });

  it("raises one alert when what the reviewer relied on changes, holding the registry check", async () => {
    entity = { ...entity, status: "INACTIVE", legalAddress: { ...entity.legalAddress, city: "Kandla" } };
    registration = { ...registration, status: "LAPSED" };
    const r = await watchRegistry(pool, ctx, quiet, true);
    expect(r).toEqual({ changed: [org], failed: [], first: [] });
    expect(await registryJob()).toMatchObject({ ok: true, detail: expect.stringMatching(/^1 company read again at the Global LEI register, the longest ago \d+ min ago$/) });
    const st = await sila();
    const o = st.orgs[org];
    expect(o.kyb!.checks.registry).toMatchObject({ state: "suspended", ref: `LEI ${LEI}` });
    const alerts = o.kyb!.alerts.filter((a) => a.kind === "registry" && a.state === "open");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ check: "registry" });
    expect(alerts[0].text.en).toContain("legal address");
    expect(alerts[0].text.en).toContain("entity status ACTIVE → INACTIVE");
    expect(alerts[0].text.en).toContain("LEI status ISSUED → LAPSED");
    expect(st.notices.some((n) => n.ws === "admin" && /Registry record changed/.test(n.title.en))).toBe(true);
    // read again unchanged: nothing more
    expect(await watchRegistry(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [], first: [] });
    expect((await sila()).orgs[org].kyb!.alerts.filter((a) => a.kind === "registry")).toHaveLength(1);
  });

  it("is the watch's to send: nobody else raises a registry change, and it says what changed", () => {
    const change = { lei: LEI, changes: [{ field: "status", was: "ACTIVE", now: "INACTIVE" }] };
    expect(() => parseArgs("registryChanged", [org, change], admin)).toThrow();
    expect(() => parseArgs("registryChanged", [org, change], { kind: "seat", userId: admin.userId, sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-fatima" } })).toThrow();
    const system: Caller = { kind: "system", actor: { org: "sila", person: "" } };
    expect(() => parseArgs("registryChanged", [org, change], system)).not.toThrow();
    expect(() => parseArgs("registryChanged", [org, { lei: LEI, changes: [] }], system)).toThrow();
    expect(() => parseArgs("registryChanged", [org, { lei: "not-an-lei", changes: change.changes }], system)).toThrow();
  });

  it("clears with the reviewer, who makes the check again", async () => {
    const o = (await sila()).orgs[org];
    const alert = o.kyb!.alerts.find((a) => a.kind === "registry" && a.state === "open")!;
    await execute(pool, admin, "decideAlert", [org, alert.id, true, "MCA21: the company moved to Kandla; LEI renewal under way. Still active at the registry."], "clear-1");
    const after = (await sila()).orgs[org];
    expect(after.kyb!.checks.registry.state).toBe("ok");
    expect(after.kyb!.alerts.find((a) => a.id === alert.id)!.state).toBe("cleared");
  });

  it("takes a registry check made again on another LEI as a new baseline", async () => {
    await execute(pool, admin, "makeCheck", [org, "registry", "Companies registry extract", "CIN U15310GJ2009PTC058812"], "check-2");
    expect(await watchRegistry(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [], first: [] });
  });
});
