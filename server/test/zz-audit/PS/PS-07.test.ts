import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// PS-07 (reopens SEC-A008 in part): SEC-A008 found the log transport writing each recipient's address and subject to
// the host's log, and its fix asked to "log the outbox id, never the address and subject", guarded by "a test that the
// log transport's line carries no @". bba083d4 added the health page's "mail not set up" line (launch-settings.test.ts);
// the log line was left as it was, and render.yaml still runs MAIL_TRANSPORT=log until a transport is set up.
// Fails on fbaa3707: outbox.ts:283 and :314 log { to, subject }; the stand's server.log holds 14 such lines (addresses and company names in the subject).
// Belongs in: server/test/outbox.test.ts (db lane), capturing the logger, once fixed.

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../../src/mail/outbox.ts"), "utf8");

describe("PS-07 the log transport's line", () => {
  it("names the outbox row, never the address or the subject", () => {
    const lines = src.split("\n").map((l, i) => [i + 1, l.trim()] as const).filter(([, l]) => /log\.(info|warn|debug)\(/.test(l) && /log transport/.test(l));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter(([, l]) => /\bto:\s*o\.to\b|\bsubject:/.test(l)).map(([n]) => `outbox.ts:${n}`)).toEqual([]);
  });
});
