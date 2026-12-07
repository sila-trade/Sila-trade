import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config";
import { launchSettings } from "../src/ops/status";
import { freshDb } from "./db";

// The settings a host runs Sila with for real companies' data, each said where it isn't so (audit SEC-A005 to
// SEC-A008), on the platform's health page.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close(); });

describe("the launch settings", () => {
  it("names each one missing, and each one set", async () => {
    const bare = await launchSettings(pool, loadConfig({ ...process.env, MAIL_TRANSPORT: "log", CLAMAV: "off", FILES_KEY: "" }));
    expect(Object.fromEntries(bare.map((c) => [c.name, c.ok]))).toMatchObject({ "setting:files-key": false, "setting:antivirus": false, "setting:mail": false });
    expect(bare.find((c) => c.name === "setting:db-login")).toBeDefined();
    const set = await launchSettings(pool, loadConfig({ ...process.env, MAIL_TRANSPORT: "smtp", SMTP_URL: "smtp://mail.example:587", CLAMAV: "clamav:3310", FILES_KEY: "a-files-key-apart-from-the-app-secret-0001" }));
    expect(Object.fromEntries(set.map((c) => [c.name, c.ok]))).toMatchObject({ "setting:files-key": true, "setting:antivirus": true, "setting:mail": true });
    for (const c of [...bare, ...set]) expect(c.ar.length).toBeGreaterThan(0);
  });
});
