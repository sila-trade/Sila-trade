import fs from "node:fs";
import path from "node:path";
import { Writable } from "node:stream";
import Fastify, { type FastifyBaseLogger } from "fastify";
import { describe, expect, it } from "vitest";
import { LOG_REDACT } from "../src/app";

// The log never writes a person's e-mail address (app.ts LOG_REDACT, the server's one logger). Audit SEC-A008, PS-07: the
// log transport wrote each recipient and the subject to the host's log, and the fix changed a health line instead; the
// rule is now the logger's, for every line, and the log transport names the outbox row alone.

// (the logger as the server makes it: Fastify's, with app.ts's redaction)
const lines = (write: (log: FastifyBaseLogger) => void) => {
  const out: string[] = [];
  const app = Fastify({ logger: { level: "info", redact: LOG_REDACT, stream: new Writable({ write(c, _e, cb) { out.push(String(c)); cb(); } }) } });
  write(app.log);
  return out.join("");
};

describe("the server's log", () => {
  it("never writes an e-mail address, whatever name a line carries it by", () => {
    const said = lines((log) => {
      log.info({ to: "fatima@example.com", subject: "x" }, "e-mail");
      log.info({ email: "khalid@example.com", cc: "a@example.com", bcc: ["b@example.com"], recipient: "c@example.com" }, "one");
      log.warn({ user: { email: "noura@example.com" }, mail: { to: "d@example.com" } }, "nested");
      log.info({ emails: ["e@example.com"] }, "many");
    });
    expect(said).toMatch(/"msg":"nested"/);
    expect(said).not.toContain("@");
  });

  it("the log transport names the outbox row, never the address or the subject", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../src/mail/outbox.ts"), "utf8");
    const transport = src.split("\n").filter((l) => /log\.(info|warn|debug)\(/.test(l) && /log transport/.test(l));
    expect(transport.length).toBe(2);
    for (const l of transport) { expect(l).toMatch(/\{ outbox: (r|lead)\.id\b/); expect(l).not.toMatch(/\bto:|subject:|\.to\b/); }
  });
});
