import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LEASE_SECONDS } from "../src/ops/lease";

// A worker's hold on an outbox row it took is short and renewed while its work runs (ops/lease.ts): a process that
// stops in the middle leaves a person's PDF, reading or a page of platform-wide work to the next worker within a
// minute. Before, each claim held its row for ten minutes, and a package asked for across a restart answered "being
// made" until the browser gave up (final audit round 2, FB-109). Every statement in the server that takes an outbox row
// as its worker's takes the shared lease; the e-mail outbox is apart: its claim is at most once (a row past its lease is
// marked unsure, never sent again: mail/outbox.ts), and the eBL transfers are switched off with interop (EBL_INTEROP).

const SRC = path.join(import.meta.dirname, "../src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".ts") ? [path.join(dir, e.name)] : []));
const APART: Record<string, string> = {
  "mail/outbox.ts": "an e-mail is sent at most once: past its lease it is unsure, never sent again",
  "dcsa/worker.ts": "eBL transfers with other platforms, switched off with interop",
  "mail/burst.ts": "a file's e-mails waiting together for one address (a batch window), no worker's hold",
};
/** each statement that holds an outbox row for a while: a claim to 'working', or a page's hold, by its next_at (its
 * `where` on the same line or the next: a statement laid out over lines is held all the same) */
const holds = files(SRC).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/update outbox set (?:status = 'working', )?(?:attempts = attempts \+ 1, )?next_at = ([^,\n]+?)(?:,|\s+where)/g)]
  .map((m) => ({ at: path.relative(SRC, f), lease: m[1].trim() })))
  // (a row let go for the next worker at once, `now()`, is no hold)
  .filter((h) => h.lease !== "now()");

describe("FB-109: a worker's hold on an outbox row is the short lease, renewed while it works", () => {
  it("the lease is a minute or less", () => expect(LEASE_SECONDS).toBeLessThanOrEqual(60));
  it("the scan finds the holds", () => expect(holds.filter((h) => !APART[h.at]).length).toBeGreaterThanOrEqual(3));
  for (const h of holds.filter((x) => !APART[x.at])) it(`${h.at}: ${h.lease}`, () => expect(h.lease).toBe("${LEASE}"));
});
