// Audit 4, VF: PS-01 replayed. scripts/deploy.mjs's own lines 52-60 (jobOf, replaced, last, missing, going, failed) are
// extracted from the file at run time (not copied by hand) and run on the real check runs of 4ec21b59 (fetched by VF with
// `gh api repos/sila-trade/Sila-trade/commits/<sha>/check-runs?per_page=100`), each case one change.
//   node docs/audit/4/repro/VF/VF-deploy-gate.mjs
import { readFileSync } from "node:fs";
const root = new URL("../../../../../", import.meta.url);
const src = readFileSync(new URL("scripts/deploy.mjs", root), "utf8");
const ci = readFileSync(new URL(".github/workflows/ci.yml", root), "utf8");
// the jobs, as deploy.mjs reads them
const jobsLine = src.split("\n").find((l) => l.includes("const jobs ="));
const ofJob = (name, job) => name === job || name.startsWith(`${job} (`);
const jobs = new Function("ci", `${jobsLine.replace("const jobs =", "return")}`)(ci);
const body = src.slice(src.indexOf("  const last = new Map();"), src.indexOf("  const on = c === sha"));
const decide = new Function("runs", "jobs", "ofJob", `${body}\n return failed.length ? "refused: " + failed.map((r) => r.name + " " + r.conclusion).join(", ") : !going.length && !missing.length ? "DEPLOYED" : "refused: missing " + missing.join(",") + " going " + going.map((r) => r.name).join(",");`);
const all = JSON.parse(readFileSync(new URL("check-runs-4ec21b59.json", import.meta.url), "utf8")).check_runs.filter((r) => r.app?.slug === "github-actions" && jobs.some((j) => ofJob(r.name, j)));
const set = (name, change) => all.map((r) => (r.name === name ? { ...r, ...change } : r));
console.log("jobs:", jobs.join(", "));
for (const [what, runs] of [
  ["as recorded", all],
  ["walks (1 of 6) cancelled", set("walks (1 of 6)", { conclusion: "cancelled" })],
  ["walks (6 of 6) cancelled", set("walks (6 of 6)", { conclusion: "cancelled" })],
  ["server (2 of 2) cancelled", set("server (2 of 2)", { conclusion: "cancelled" })],
  ["live (turns) cancelled", set("live (turns)", { conclusion: "cancelled" })],
  ["walks (3 of 6) cancelled (it started last of the walks)", set("walks (3 of 6)", { conclusion: "cancelled" })],
  ["coverage cancelled (no sibling)", set("coverage", { conclusion: "cancelled" })],
  ["walks (1 of 6) timed_out", set("walks (1 of 6)", { conclusion: "timed_out" })],
]) console.log(`${decide(runs, jobs, ofJob).padEnd(50)} ${what}`);
