import { beforeAll, describe, expect, it } from "vitest";
import { agencyDesksFrom, loadConfig, onProduction } from "../../src/config";
import { agencyPreview, deskPreview, resetEnv, setEnv, withEnv, fabricating, eblOn } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";
import { COMMANDS } from "@core/actions";
import { seed } from "@core/seed";
import { permsOf } from "@core/roles";
import { banksHere, TEST_BANK } from "@core/banks";

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

// Property 17 (launch configuration), audit round 3, agent 6. Production's settings as LAUNCH.md and RELEASES.md give
// them (never read from Production): render.yaml's values, PUBLIC_URL sila-trading.com, the database sila_production,
// SANDBOX off ("same settings as Test but SANDBOX", RELEASES.md, 7 Nov), PAYMENTS off (sim is refused there and Tap's
// account isn't open), AGENCY_PREVIEW and AGENCY_DESKS unset.

const SECRET = "x".repeat(40);
const PRODUCTION: NodeJS.ProcessEnv = {
  NODE_ENV: "production", SILA_ENV: "production", DATABASE_URL: "postgresql://u:p@ep-example.eu-central-1.aws.neon.tech/neondb?sslmode=require", DB_NAME: "sila_production",
  DB_DRIVER: "pg", DB_POOL: "5", PUBLIC_URL: "https://sila-trading.com", APP_SECRET: SECRET, CHAIN_KEY_SEED: SECRET,
  KEYCLOAK_URL: "https://sila-production-signin.onrender.com", KEYCLOAK_CLIENT_SECRET: "c".repeat(20), KEYCLOAK_ADMIN_CLIENT_SECRET: "a".repeat(20),
  CLAMAV: "off", SCREENING: "on", DILIGENCE: "on", BENCHMARKS: "on", FX_RATES: "on", REGULATION_WATCH: "off",
  EBL: "on", TRUST_PROXY: "2",
  // (what Production needs to start, where Test's blueprint has its own: its e-mail sent, its files' own key, its
  // background work never resting; config.ts, audit 228 KAR-12, KAR-23)
  MAIL_TRANSPORT: "brevo", BREVO_API_KEY: "b".repeat(32), FILES_KEY: "ab".repeat(32), IDLE_AFTER_MINUTES: "0",
};
const load = (extra: NodeJS.ProcessEnv = {}, base = PRODUCTION) => loadConfig({ ...base, ...extra });
const refused = (extra: NodeJS.ProcessEnv, base = PRODUCTION) => { try { load(extra, base); return null; } catch (e) { return (e as Error).message; } };

describe("I17-05: under Production's settings no test or demo path starts", () => {
  it("Production's settings load, and are Production", () => {
    const c = load();
    expect(onProduction(c)).toBe(true);
    expect(c.SANDBOX).toBe("off");
    expect(c.TEST_ROUTES).toBe(false);
    expect(c.PAYMENTS).toBe("off");
  });
  // (audit 228 KSEC-04: the deployment says what it is, on any address; the address and database are the net under it)
  it("a built server names its deployment, Production by that name refuses every test path wherever it runs, and no other name is taken on Production's address or database", () => {
    expect(refused({ SILA_ENV: undefined })).toEqual(expect.stringMatching(/SILA_ENV is needed/));
    const elsewhere = { PUBLIC_URL: "https://sila-gov.example.kw", DB_NAME: "sila_live" };
    expect(onProduction(load(elsewhere))).toBe(true);
    for (const extra of [{ SANDBOX: "on" }, { PAYMENTS: "sim" }, { TEST_SIGN_IN: "on", SANDBOX: "on" }, { TEST_ROUTES: "true" }, { AGENCY_PREVIEW: "on" }])
      expect(refused({ ...elsewhere, ...extra }), JSON.stringify(extra)).not.toBeNull();
    for (const env of ["test", "development"]) {
      expect(refused({ SILA_ENV: env })).toEqual(expect.stringMatching(/refused on Production's address or database/));
      expect(refused({ SILA_ENV: env, PUBLIC_URL: "https://sila-iyj8.onrender.com", PRODUCTION_HOSTS: "sila-iyj8.onrender.com", DB_NAME: "sila" })).toEqual(expect.stringMatching(/refused on Production's address/));
    }
  });
  // (audit 228 KRC-04: the sanctions lists load on every deploy without a setting of their own; Production can't switch
  // screening off, a developer's machine fetches nothing unasked)
  it("a deployed server screens unless switched off, Production refuses it off, and an undeployed one doesn't", () => {
    expect(load({ SCREENING: undefined }).SCREENING).toBe("on");
    expect(refused({ SCREENING: "off" })).toEqual(expect.stringMatching(/SCREENING=off is refused on Production/));
    const test = { SILA_ENV: "test", PUBLIC_URL: "https://sila-iyj8.onrender.com", DB_NAME: "sila" };
    expect(load({ ...test, SCREENING: undefined }).SCREENING).toBe("on");
    expect(load({ ...test, SCREENING: "off" }).SCREENING).toBe("off");
    expect(load({ SCREENING: undefined, SILA_ENV: undefined, NODE_ENV: "development", PUBLIC_URL: "http://localhost:3000", DB_NAME: "sila_dev" }).SCREENING).toBe("off");
  });
  it("the test routes, the sandbox, the payment simulation, the sandbox's sign-in and the agencies' preview are each refused", () => {
    expect(refused({ TEST_ROUTES: "true" })).toEqual(expect.stringMatching(/TEST_ROUTES/));
    expect(refused({ SANDBOX: "on" })).toEqual(expect.stringMatching(/SANDBOX=on is refused on Production/));
    expect(refused({ PAYMENTS: "sim" })).toEqual(expect.stringMatching(/simulation is refused on Production/));
    expect(refused({ TEST_SIGN_IN: "on" })).toEqual(expect.stringMatching(/TEST_SIGN_IN/));
    expect(refused({ AGENCY_PREVIEW: "on" })).toEqual(expect.stringMatching(/AGENCY_PREVIEW=on is refused on Production/));
    expect(refused({ PAYMENTS: "tap", TAP_SECRET_KEY: "sk_test_abcdefgh123" })).toEqual(expect.stringMatching(/test key is refused on Production/));
  });
  it("outside a sandbox the sandbox's own acts are refused: starting the trial again, Sila's test bank", () => {
    resetEnv(); installServerEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    const sila = Object.values(st.people).find((p) => p.org === "sila" && permsOf(p, "operator").includes("ops"))!;
    expect(() => COMMANDS.clearFiles(st, { org: "sila", person: sila.id }, "Starting the trial again")).toThrow(expect.objectContaining({ code: "not_sandbox" }));
    expect(banksHere().some((b) => b.id === TEST_BANK.id)).toBe(false);
    expect(withEnv({ sandbox: true }, () => banksHere().some((b) => b.id === TEST_BANK.id))).toBe(true);
  });
  it("the demo's made-up data is off in the server (ADR 0007)", () => {
    resetEnv(); installServerEnv();
    expect(fabricating()).toBe(false);
  });
});

describe("I17-07: a desk's preview, by whichever setting it is spelled (FB-103's sibling)", () => {
  // AGENCY_PREVIEW=on is refused on Production: "the agencies' preview desks are for test data only" (config.ts:262).
  // AGENCY_DESKS=pafn=preview opens the same preview desk (core env.ts deskPreview / agencyPreview), through another
  // setting, and Production takes it.
  it("AGENCY_DESKS naming a desk in preview is the same preview the refused AGENCY_PREVIEW=on opens", () => {
    const desks = agencyDesksFrom("pafn=preview");
    expect(withEnv({ agencyDesks: desks }, () => [agencyPreview(), deskPreview("pafn")])).toEqual([true, true]);
    expect(withEnv({ agencyPreview: true }, () => [agencyPreview(), deskPreview("pafn")])).toEqual([true, true]);
  });
  it("so Production refuses it too", () => {
    expect(refused({ AGENCY_DESKS: "pafn=preview" })).toEqual(expect.stringMatching(/refused on Production/));
  });
});

describe("I17-06: Production known by what it is, not by today's address", () => {
  // LAUNCH.md §3: the domain sila.kw (step 3), hosting in Kuwait with a CITRA-licensed provider (step 5); MOVING-SERVERS.md
  // moves the database as it is. config.ts:229 PRODUCTION_HOSTS names Render's and Wix's addresses only, and the database
  // by a name containing "production".
  const MOVED = { ...PRODUCTION, PUBLIC_URL: "https://sila.kw", DB_NAME: "sila" };
  it("a Production on its Kuwaiti host still refuses the sandbox, the simulation and the preview desks", () => {
    expect(refused({ SANDBOX: "on" }, MOVED)).toEqual(expect.stringMatching(/refused on Production/));
    expect(refused({ PAYMENTS: "sim" }, MOVED)).toEqual(expect.stringMatching(/refused on Production/));
    expect(refused({ AGENCY_PREVIEW: "on" }, MOVED)).toEqual(expect.stringMatching(/refused on Production/));
  });
});

describe("I17-08: a switch's default is what its documentation says Production runs", () => {
  // config.ts:153 "production keeps them off until Sila's eBL rulebook is in force"; LAUNCH.md §3 step 7: counsel writes
  // the eBL rulebook, the product carries placeholders until then. With EBL unset, a deployment issues eBLs.
  // (held for the owner: R3-6-004, the eBL's default; it matters only if Production leaves EBL unset)
  it("EBL left unset is off where real companies work (the owner, 24 December)", () => {
    const { EBL: _e, ...unset } = PRODUCTION;
    expect(load({}, unset).EBL).toBe("off");
  });
  it("(the core's default is the same: on unless set off)", () => {
    resetEnv();
    expect(eblOn()).toBe(true);
    setEnv({ ebl: false });
    expect(eblOn()).toBe(false);
    resetEnv();
  });
});
