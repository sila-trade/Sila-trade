import { describe, expect, it } from "vitest";
import { loadConfig, onProduction } from "../src/config";

// The sandbox's own sign-in (routes/test-sign-in.ts) is a setting only a test platform holds: refused outside a sandbox,
// and on Production's address or database whatever else its settings say (the owner, 30 November).

const CODE = "sandbox-code-for-the-tests-0123456789";
const TEST = { ...process.env, SANDBOX: "on", TEST_SIGN_IN_CODE: CODE, PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/sila?sslmode=require" };

describe("the sandbox's own sign-in", () => {
  it("is taken on a sandbox that isn't Production", () => {
    expect(loadConfig(TEST).TEST_SIGN_IN_CODE).toBe(CODE);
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

  it("takes no short code: one a person could guess", () => {
    expect(() => loadConfig({ ...TEST, TEST_SIGN_IN_CODE: "short-code" })).toThrow(/TEST_SIGN_IN_CODE/);
  });

  it("tells Production by its address or its database, and the test platform apart", () => {
    expect(onProduction({ PUBLIC_URL: "https://sila-trading.com", DATABASE_URL: "postgresql://h/sila" })).toBe(true);
    expect(onProduction({ PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://h/sila_production" })).toBe(true);
    expect(onProduction({ PUBLIC_URL: "https://sila-iyj8.onrender.com", DATABASE_URL: "postgresql://h/sila" })).toBe(false);
    // (a host that only ends like Production's is not it)
    expect(onProduction({ PUBLIC_URL: "https://notsila-trading.com", DATABASE_URL: "postgresql://h/sila" })).toBe(false);
  });
});
