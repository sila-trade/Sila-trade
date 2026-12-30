import { describe, expect, it } from "vitest";
import { loadConfig, onProduction } from "../src/config";
import { keycloakPasswordMatches } from "../src/auth/keycloak-db";
import { kcCredential } from "./kc-credential";

// The sandbox's own sign-in (routes/test-sign-in.ts) is a setting only a test platform holds: refused outside a sandbox,
// and on Production's address or database whatever else its settings say; and it checks everyone's own password as
// Keycloak keeps it (the owner, 30 November).

const TEST = { ...process.env, SANDBOX: "on", TEST_SIGN_IN: "on", PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/sila?sslmode=require" };

describe("the sandbox's own sign-in", () => {
  it("is taken on a sandbox that isn't Production", () => {
    expect(loadConfig(TEST).TEST_SIGN_IN).toBe("on");
    expect(loadConfig(TEST).TEST_SIGN_IN_SCHEMA).toBe("keycloak");
  });

  it("is refused outside a sandbox", () => {
    expect(() => loadConfig({ ...TEST, SANDBOX: "off" })).toThrow(/needs SANDBOX=on/);
  });

  it("is refused on Production's addresses, whatever else the settings say", () => {
    for (const url of ["https://sila-trading.com", "https://www.sila-trading.com", "https://sila-production.onrender.com", "https://SILA-TRADING.COM/"])
      expect(() => loadConfig({ ...TEST, PUBLIC_URL: url }), url).toThrow(/refused on Production/);
  });

  it("is refused on Production's database, by its URL or by DB_NAME", () => {
    expect(() => loadConfig({ ...TEST, DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/sila_production?sslmode=require" })).toThrow(/refused on Production/);
    expect(() => loadConfig({ ...TEST, DB_NAME: "sila_production" })).toThrow(/refused on Production/);
  });

  it("takes only a schema's plain name", () => {
    expect(() => loadConfig({ ...TEST, TEST_SIGN_IN_SCHEMA: "keycloak; drop table users" })).toThrow(/TEST_SIGN_IN_SCHEMA/);
  });

  it("tells Production by its address or its database, and the test platform apart", () => {
    expect(onProduction({ PUBLIC_URL: "https://sila-trading.com", DATABASE_URL: "postgresql://h/sila" })).toBe(true);
    expect(onProduction({ PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://h/sila_production" })).toBe(true);
    expect(onProduction({ PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://h/sila" })).toBe(false);
    // (a host that only ends like Production's is not it)
    expect(onProduction({ PUBLIC_URL: "https://notsila-trading.com", DATABASE_URL: "postgresql://h/sila" })).toBe(false);
  });
});

describe("a password as Keycloak keeps it", () => {
  it("matches the person's own password, and nothing else", async () => {
    const c = await kcCredential("fixture-password-2026");
    expect(await keycloakPasswordMatches(c, "fixture-password-2026")).toBe(true);
    expect(await keycloakPasswordMatches(c, "fixture-password-2027")).toBe(false);
    expect(await keycloakPasswordMatches(c, "")).toBe(false);
  });

  it("reads the credential's own parameters", async () => {
    const c = await kcCredential("another-password-99", { memory: 8192, iterations: 3 });
    expect(await keycloakPasswordMatches(c, "another-password-99")).toBe(true);
  });

  it("answers no for any other kind of hash, or a credential it can't read", async () => {
    const c = await kcCredential("fixture-password-2026");
    expect(await keycloakPasswordMatches({ ...c, credential_data: c.credential_data.replace('"argon2"', '"pbkdf2-sha512"') }, "fixture-password-2026")).toBe(false);
    expect(await keycloakPasswordMatches({ secret_data: "not json", credential_data: "{}" }, "x")).toBe(false);
    // (a parameter that isn't a plain number never reaches the hash's own string)
    expect(await keycloakPasswordMatches({ ...c, credential_data: c.credential_data.replace('"hashIterations":5', '"hashIterations":"5,p=9"') }, "fixture-password-2026")).toBe(false);
  });
});

describe("the payment simulation (the owner, 10 December)", () => {
  const SIM = { ...process.env, PAYMENTS: "sim", PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/sila?sslmode=require" };
  it("is taken on Test and refused on Production's address or database", () => {
    expect(loadConfig(SIM).PAYMENTS).toBe("sim");
    expect(() => loadConfig({ ...SIM, PUBLIC_URL: "https://sila-trading.com" })).toThrow(/refused on Production/);
    expect(() => loadConfig({ ...SIM, DB_NAME: "sila_production" })).toThrow(/refused on Production/);
  });
});

// Final audit B, FB-02: the sandbox (ADR 0017: Sila's admins open any seat and read every e-mail; anyone acts through
// another's link) and the test routes are for test data only; on Production's address or database they are refused by
// the configuration itself, as the sandbox's sign-in and the payment simulation are, never only by its settings kept by hand.
describe("the sandbox and the test routes on Production (final audit FB-02)", () => {
  // (what Production needs of its own wherever it runs: its e-mail sent, its files under their own key; audit 228 KAR-12, KAR-23)
  const T = { ...process.env, TEST_ROUTES: "false", PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/sila?sslmode=require",
    MAIL_TRANSPORT: "smtp", SMTP_URL: "smtp://mail.example:587", FILES_KEY: "ab".repeat(32), IDLE_AFTER_MINUTES: "0" };
  it("the sandbox is taken on Test and refused on Production's address or database", () => {
    expect(loadConfig({ ...T, SANDBOX: "on" }).SANDBOX).toBe("on");
    expect(() => loadConfig({ ...T, SANDBOX: "on", PUBLIC_URL: "https://sila-trading.com" })).toThrow(/SANDBOX.*refused on Production/);
    expect(() => loadConfig({ ...T, SANDBOX: "on", DB_NAME: "sila_production" })).toThrow(/SANDBOX.*refused on Production/);
    expect(loadConfig({ ...T, SANDBOX: "off", PUBLIC_URL: "https://sila-trading.com" }).SANDBOX).toBe("off");
  });
  it("the test routes are refused on Production's address or database, whatever NODE_ENV says", () => {
    expect(loadConfig({ ...T, NODE_ENV: "development", TEST_ROUTES: "true" }).TEST_ROUTES).toBe(true);
    expect(() => loadConfig({ ...T, NODE_ENV: "development", TEST_ROUTES: "true", PUBLIC_URL: "https://sila-trading.com" })).toThrow(/TEST_ROUTES.*refused on Production/);
    expect(() => loadConfig({ ...T, NODE_ENV: "development", TEST_ROUTES: "true", DB_NAME: "sila_production" })).toThrow(/TEST_ROUTES.*refused on Production/);
  });
  // every switch for test data only, each taken on Test and refused on Production's address or database (round 2, FB-103:
  // the agencies' preview desks started on Production)
  const TEST_ONLY: Record<string, string>[] = [{ SANDBOX: "on" }, { TEST_ROUTES: "true" }, { SANDBOX: "on", TEST_SIGN_IN: "on" }, { PAYMENTS: "sim" }, { AGENCY_PREVIEW: "on" }];
  for (const sw of TEST_ONLY) it(`${Object.entries(sw).map(([k, v]) => `${k}=${v}`).join(" ")}: on Test, never on Production`, () => {
    expect(() => loadConfig({ ...T, NODE_ENV: "development", ...sw })).not.toThrow();
    for (const prod of [{ PUBLIC_URL: "https://sila-trading.com" }, { PUBLIC_URL: "https://sila-production.onrender.com" }, { DB_NAME: "sila_production" }])
      expect(() => loadConfig({ ...T, NODE_ENV: "development", ...sw, ...prod }), JSON.stringify(prod)).toThrow(new RegExp(`(${Object.keys(sw).join("|")}).*refused on Production`));
  });
  // what Production never runs without, on each of the marks it is known by, and what Test may
  const PROD_NEEDS: [Record<string, string>, RegExp][] = [[{ IDLE_AFTER_MINUTES: "10" }, /IDLE_AFTER_MINUTES is refused/], [{ MAIL_TRANSPORT: "log" }, /MAIL_TRANSPORT=log is refused/], [{ FILES_KEY: "" }, /FILES_KEY is needed/]];
  for (const [sw, says] of PROD_NEEDS) it(`${Object.entries(sw).map(([k, v]) => `${k}=${v}`).join(" ")}: on Test, never on Production`, () => {
    const set = (x: Record<string, string>) => Object.fromEntries(Object.entries({ ...T, NODE_ENV: "development", ...x }).filter(([, v]) => v !== ""));
    expect(() => loadConfig(set(sw))).not.toThrow();
    for (const prod of [{ PUBLIC_URL: "https://sila-trading.com" }, { PUBLIC_URL: "https://sila-production.onrender.com" }, { DB_NAME: "sila_production" }] as Record<string, string>[])
      expect(() => loadConfig(set({ ...sw, ...prod })), JSON.stringify(prod)).toThrow(says);
  });
});
