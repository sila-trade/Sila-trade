import { spawn } from "node:child_process";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// The stack's monitor (infra/stack/monitor/monitor.mjs) logs, and does not post, what is wrong in the grace after a
// start; a check still wrong when the grace ends is posted then, once. Before, its alert counted as told when it was
// only logged, and a check wrong from the start (a deploy that left the sign-in down) reached the hook an hour later
// (final audit round 2, FB-115). Here every check is wrong (nothing of the stack answers): each one the monitor logs
// wrong is posted once, after the grace, and nothing during it.

const MONITOR = fileURLToPath(new URL("../../infra/stack/monitor/monitor.mjs", import.meta.url));

it("posts every check wrong from the start once the grace ends, once, and nothing during it", async () => {
  const posts: { at: number; text: string }[] = [];
  const hook = http.createServer((req, res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { posts.push({ at: Date.now(), text: (JSON.parse(b) as { text: string }).text }); res.end("ok"); }); });
  await new Promise<void>((ok) => hook.listen(0, "127.0.0.1", ok));
  const GRACE = 2_000, started = Date.now();
  const m = spawn(process.execPath, [MONITOR], { env: { ...process.env, ALERT_WEBHOOK: `http://127.0.0.1:${(hook.address() as AddressInfo).port}`, MONITOR_GRACE_SECONDS: String(GRACE / 1000), MONITOR_EVERY_SECONDS: "1", WEB_EXPECTED: "1" } });
  let out = "";
  m.stdout.on("data", (c) => (out += c));
  const wrong = () => [...new Set(out.split("\n").flatMap((l) => { try { return [JSON.parse(l) as { check?: string; ok?: boolean }]; } catch { return []; } }).filter((l) => l.check && l.ok === false).map((l) => l.check!))];
  try {
    // until every check logged wrong has been posted, a few rounds past the grace (a slow lookup of the stack's names
    // makes a round long), then two rounds more to see none posted twice
    for (let t = Date.now(); Date.now() - t < 50_000; await new Promise((r) => setTimeout(r, 250))) {
      const w = wrong();
      if (Date.now() - started > GRACE && w.length && w.every((c) => posts.some((p) => p.text.includes(` ${c} `)))) break;
    }
    await new Promise((r) => setTimeout(r, 2_500));
  } finally { m.kill(); hook.close(); }
  const w = wrong();
  expect(w.length).toBeGreaterThan(0);
  for (const c of w) expect(posts.filter((p) => p.text.startsWith(`Sila: ${c} `)).length, c).toBe(1);
  expect(posts.every((p) => p.at - started >= GRACE)).toBe(true);
}, 60_000);
