import { describe, expect, it } from "vitest";
import { databaseUrl, loadConfig, NETWORKS } from "../src/config";
import { readerFrom } from "../src/reader/reader";
import { dcsaFrom, interopOn } from "../src/dcsa/pint";

describe("configuration", () => {
  it("takes a provider's connection string as pasted, and DB_NAME picks the database", () => {
    expect(databaseUrl("postgresql+psycopg://u:p@h.example/neondb?sslmode=require", "sila")).toBe("postgresql://u:p@h.example/sila?sslmode=require");
    expect(databaseUrl("postgres://u:p@h.example/x", undefined)).toBe("postgres://u:p@h.example/x");
    expect(databaseUrl("postgresql://u:p@h.example:5432/neondb", "sila")).toBe("postgresql://u:p@h.example:5432/sila");
  });
  it("uses Render's own address when no public address is set", () => {
    const kc = { KEYCLOAK_URL: "https://id.sila.example", KEYCLOAK_CLIENT_SECRET: "c".repeat(32), KEYCLOAK_ADMIN_CLIENT_SECRET: "a".repeat(32) };
    const c = loadConfig({ DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), RENDER_EXTERNAL_URL: "https://sila-app.onrender.com", NODE_ENV: "production", SILA_ENV: "test", CLAMAV: "off", ...kc });
    expect(c.PUBLIC_URL).toBe("https://sila-app.onrender.com");
    expect(c.secure).toBe(true);
  });
  it("signs people in through Keycloak: in production it must be set, and its three settings go together", () => {
    const base = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), PUBLIC_URL: "https://sila.example" };
    expect(() => loadConfig({ ...base, NODE_ENV: "production", SILA_ENV: "test" })).toThrow(/Keycloak in production/);
    expect(() => loadConfig({ ...base, KEYCLOAK_URL: "https://id.sila.example" })).toThrow(/together/);
    expect(loadConfig({ ...base, KEYCLOAK_URL: "https://id.sila.example", KEYCLOAK_CLIENT_SECRET: "c".repeat(32), KEYCLOAK_ADMIN_CLIENT_SECRET: "a".repeat(32) })).toMatchObject({ KEYCLOAK_REALM: "sila", KEYCLOAK_CLIENT_ID: "sila-app", KEYCLOAK_ADMIN_CLIENT_ID: "sila-server" });
  });

  // (no model reads documents: the owner, 6 December; audit DR-12, its proof test moved here)
  it("has no model reader: no setting turns one on", () => {
    const env = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), PUBLIC_URL: "https://sila.example", READER_PROVIDER: "claude", ANTHROPIC_API_KEY: "test-key" };
    const r = readerFrom(loadConfig(env));
    expect(r.engine).toBe("rules");
    expect(r.id).toMatch(/^rules:/);
  });
  it("puts deliveries and titles on chain only with anchoring set up and a key seed", () => {
    const base = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), PUBLIC_URL: "https://sila.example" };
    expect(() => loadConfig({ ...base, CHAIN_DOCUMENTS: `0x${"1".repeat(40)}` })).toThrow(/Deliveries on chain need anchoring/);
    // (a public network carries the ledger's roots and nothing else, whatever else is set: audit 228 KCH-05)
    for (const [name, net] of Object.entries(NETWORKS)) for (const k of ["CHAIN_DOCUMENTS", "CHAIN_TITLES"]) {
      const env = { ...base, CHAIN_NETWORK: name, ANCHOR_RPC_URL: net.rpc, ANCHOR_CHAIN_ID: String(net.chainId), ANCHOR_CONTRACT: `0x${"2".repeat(40)}`, ANCHOR_KEY: `0x${"3".repeat(64)}`, CHAIN_KEY_SEED: "x".repeat(40), CHAIN_DOCUMENTS: `0x${"1".repeat(40)}`, [k]: `0x${"1".repeat(40)}` };
      if (net.chainId === NETWORKS.local.chainId) expect(() => loadConfig(env), name).not.toThrow(); else expect(() => loadConfig(env), name).toThrow(/local node only/);
    }
    expect(() => loadConfig({ ...base, ANCHOR_RPC_URL: "http://127.0.0.1:8545" })).toThrow(/together/);
  });

  it("scans uploads in production: the antivirus given, or turned off outright, never left out", () => {
    const base = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), PUBLIC_URL: "https://sila.example", NODE_ENV: "production", SILA_ENV: "test",
      KEYCLOAK_URL: "https://id.sila.example", KEYCLOAK_CLIENT_SECRET: "c".repeat(32), KEYCLOAK_ADMIN_CLIENT_SECRET: "a".repeat(32) };
    expect(() => loadConfig(base)).toThrow(/CLAMAV is needed in production/);
    expect(loadConfig({ ...base, CLAMAV: "clamav:3310" }).CLAMAV).toBe("clamav:3310");
    expect(loadConfig({ ...base, CLAMAV: "off" }).CLAMAV).toBeUndefined();
    expect(() => loadConfig({ ...base, CLAMAV: "no" })).toThrow(/host:port, or off/);
    // outside production, unset is no scan
    expect(loadConfig({ DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40) }).CLAMAV).toBeUndefined();
  });

  it("takes a variable left empty as not set, and wants eBL interop's code and key together", () => {
    const base = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40) };
    const c = loadConfig({ ...base, ANCHOR_RPC_URL: "", ANCHOR_CHAIN_ID: "", DCSA_PLATFORM: " ", DCSA_SIGNING_KEY: "" });
    expect(c.ANCHOR_RPC_URL).toBeUndefined();
    expect(c.DCSA_PLATFORM).toBeUndefined();
    expect(() => loadConfig({ ...base, DCSA_PLATFORM: "SILA" })).toThrow(/DCSA_PLATFORM and DCSA_SIGNING_KEY together/);
    expect(() => loadConfig({ ...base, DCSA_PLATFORM: "TOO-LONG", DCSA_SIGNING_KEY: "k" })).toThrow(/DCSA_PLATFORM/);
  });

  it("keeps eBL interop off until the setting turns it on (OD-25: off until a carrier or platform agrees a pilot)", async () => {
    const base = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40) };
    expect(interopOn(loadConfig(base))).toBe(false);
    expect(await dcsaFrom(loadConfig({ ...base, DCSA_PLATFORM: "SILA", DCSA_SIGNING_KEY: "not read while off" }))).toBeNull();
    expect(interopOn(loadConfig({ ...base, EBL_INTEROP: "on" }))).toBe(true);
    expect(() => loadConfig({ ...base, EBL_INTEROP: "yes" })).toThrow(/EBL_INTEROP/);
  });
});
