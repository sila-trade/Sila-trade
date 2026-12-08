import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { loadConfig } from "../src/config";
import { drainOutbox } from "../src/mail/outbox";
import { opsStatus } from "../src/ops/status";
import { freshDb } from "./db";

// Audit UI-06, its proof test moved here. What was wrong: an e-mail that waited past FRESH_FOR (2 hours) is set to `expired` and never sent. The audit's decision
// OD-20 (planned in R4, recorded in OWNER-ANSWERS "Decided by the audit" 4) and CR11-008 ask that it be counted on the
// health page and told to the person on screen. Fails on 7f1b7a95: the health page's outbox check reads only pending,
// working, sending, failed and unsure rows, so an expired invitation leaves it green with no count.

let pool: Pool, close: () => Promise<void>;
const config = { ...loadConfig(), MAIL_TRANSPORT: "log" as const, SANDBOX: "off" as const, TEST_ROUTES: false };
const quiet = { info: () => {}, warn: () => {}, error: () => {} };

beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close(); });

describe("an invitation e-mail that timed out", () => {
  it("is counted on the health page", async () => {
    // an invitation queued three hours ago that never left (the provider down, no account connected)
    await pool.query("insert into outbox (kind, ref, payload, created_at, next_at) values ('account', 'new.colleague@example.com', $1, now() - interval '3 hours', now() - interval '3 hours')",
      [{ to: "new.colleague@example.com", template: "invite", data: { url: "http://localhost/accept/?token=x", org: { en: "Example Co", ar: "Example Co" }, by: { en: "Admin", ar: "Admin" } }, lang: "en" }]);
    await drainOutbox(pool, config, quiet);
    const status = (await pool.query<{ status: string }>("select status from outbox where ref = 'new.colleague@example.com'")).rows[0].status;
    expect(status).toBe("expired");
    const s = await opsStatus(pool, config, { anchoring: false, screening: false, benchmarks: false, screeningHours: 24 });
    const mail = s.checks.filter((c) => c.name.startsWith("outbox:"));
    // the decision: the e-mail that never went is counted where Sila's admin looks
    expect(mail.map((c) => c.detail).join(" "), JSON.stringify(mail)).toMatch(/expired|not sent|timed out/i);
  });
  it("an e-mail waiting for its batch is said as when it is due, never as a time past", async () => {
    await pool.query("insert into outbox (kind, ref, payload, next_at) values ('mail', 'later@example.com', $1, now() + interval '4 minutes')",
      [{ to: "later@example.com", template: "invite", data: {}, lang: "en" }]);
    const s = await opsStatus(pool, config, { anchoring: false, screening: false, benchmarks: false, screeningHours: 24 });
    const mail = s.checks.find((c) => c.name === "outbox:mail")!;
    expect(mail.detail).toMatch(/next due in [45] min/);
    expect(mail.detail).not.toMatch(/-\d+ min/);
    expect(mail.ar).toMatch(/التالي مستحق بعد/);
  });
});
