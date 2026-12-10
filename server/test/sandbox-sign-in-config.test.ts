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
