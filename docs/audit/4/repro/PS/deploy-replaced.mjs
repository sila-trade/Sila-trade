// Audit 4, PS: scripts/deploy.mjs's decision on a commit, run on the real check runs of 4ec21b59 (release run 449, read
// with `gh api repos/sila-trade/Sila-trade/commits/<sha>/check-runs?per_page=100` into the file given), each case one
// change to them. The decision lines are scripts/deploy.mjs's own (jobs from ci.yml, ofJob, jobOf, replaced, last,
// missing, going, failed), copied unchanged. Nothing is deployed and nothing on GitHub is touched.
//   node docs/audit/4/repro/PS/deploy-replaced.mjs <check-runs.json>
import { readFileSync } from "node:fs";
const ci = readFileSync(new URL("../../../../../.github/workflows/ci.yml", import.meta.url), "utf8");
const jobs = [...ci.slice(ci.indexOf("\njobs:")).matchAll(/^ {2}([a-z][\w-]*):\s*$/gm)].map((m) => m[1]);
const ofJob = (name, job) => name === job || name.startsWith(`${job} (`);
const all = JSON.parse(readFileSync(process.argv[2], "utf8")).check_runs.filter((r) => r.app?.slug === "github-actions" && jobs.some((j) => ofJob(r.name, j)));
function decide(runs) {
  const last = new Map();
  const jobOf = (r) => jobs.find((j) => ofJob(r.name, j));
  const replaced = (r) => r.conclusion === "cancelled" && runs.some((x) => x !== r && jobOf(x) === jobOf(r) && x.conclusion !== "cancelled" && x.started_at > r.started_at);
  for (const r of runs.filter((x) => x.conclusion !== "skipped" && !replaced(x))) if (!last.has(r.name) || last.get(r.name).started_at < r.started_at) last.set(r.name, r);
  const missing = jobs.filter((j) => ![...last.keys()].some((n) => ofJob(n, j)));
  const going = [...last.values()].filter((r) => r.status !== "completed");
  const failed = [...last.values()].filter((r) => r.status === "completed" && r.conclusion !== "success");
  if (failed.length) return `refused: ${failed.map((r) => `${r.name} ${r.conclusion}`).join(", ")}`;
  if (!going.length && !missing.length) return "DEPLOYED (CI passed)";
  return `refused: missing ${missing.join(", ")} / going ${going.map((r) => r.name).join(", ")}`;
}
const with_ = (name, change) => all.map((r) => (r.name === name ? { ...r, ...change } : r));
const cases = [
  ["as recorded (run 449 passed)", all],
  ["walks (1 of 6) cancelled at its timeout (a sibling, walks (3 of 6), started a second later and passed)", with_("walks (1 of 6)", { conclusion: "cancelled" })],
  ["live (features) cancelled at its timeout (live (ebl) started a second later and passed)", with_("live (features)", { conclusion: "cancelled" })],
  ["server (2 of 2) cancelled, having started a second before server (1 of 2)", with_("server (2 of 2)", { conclusion: "cancelled", started_at: "2026-12-11T19:15:23Z" })],
  ["walks (3 of 6) cancelled (the last to start: control)", with_("walks (3 of 6)", { conclusion: "cancelled" })],
  ["live (ebl) failed (control)", with_("live (ebl)", { conclusion: "failure" })],
];
for (const [what, runs] of cases) console.log(`${decide(runs).padEnd(60)}  ${what}`);
