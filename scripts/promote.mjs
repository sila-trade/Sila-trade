#!/usr/bin/env node
// Brings one commit of a work branch into sila-redesign, and only a commit whose change run passed: every job ci.yml
// runs on a push (the quick checks, the covering walks with each party's screens, the coverage floor) green on it, and
// sila-redesign already inside it (a fast-forward: what was checked is what joins). With --release, the release run is
// started on it at once (scripts/deploy.mjs then deploys it once that passed).
//
//   node scripts/promote.mjs <commit or branch> [--release] [--wait]
//
// Why (the owner, 24 December): changes met the full suite for the first time in the release run, which found them one
// at a time, 30 minutes each (release runs 510 to 516). Each change now passes its own run before it joins.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const release = args.includes("--release"), wait = args.includes("--wait");
const [ref] = args.filter((a) => !a.startsWith("--"));
const stop = (m) => { console.error(m); process.exit(1); };
if (!ref) stop("Usage: node scripts/promote.mjs <commit or branch> [--release] [--wait]");
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const gh = (path, ...more) => JSON.parse(execFileSync("gh", ["api", ...more, path], { encoding: "utf8", maxBuffer: 1 << 26 }) || "{}");
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const repo = process.env.GH_REPO || (/github\.com[/:]([^/]+\/[^/.]+)/.exec(git("remote", "get-url", "origin"))?.[1] ?? stop("origin is not a GitHub repository"));
const sha = git("rev-parse", `${ref}^{commit}`);

// the jobs a push runs, as ci.yml has them: every job but the release run's own (walks, contracts, live)
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
const jobs = [...ci.slice(ci.indexOf("\njobs:")).matchAll(/^ {2}([a-z][\w-]*):\s*\n {4}(?:needs: [^\n]*\n {4})?(?:if: ([^\n]*))?/gm)]
  .filter((m) => (m[2] ?? "").trim() !== "github.event_name == 'workflow_dispatch' && inputs.release").map((m) => m[1]);
const ofJob = (name, job) => name === job || name.startsWith(`${job} (`);

git("fetch", "-q", "origin", "sila-redesign");
try { git("merge-base", "--is-ancestor", "origin/sila-redesign", sha); }
catch { stop(`sila-redesign isn't inside ${sha.slice(0, 7)}: merge it into the work branch, push, and wait for that change run.`); }
if (git("rev-parse", "origin/sila-redesign") === sha) stop(`sila-redesign is ${sha.slice(0, 7)} already.`);

for (;;) {
  const pushes = new Set(gh(`repos/${repo}/actions/runs?head_sha=${sha}&event=push&per_page=100`).workflow_runs.map((w) => w.check_suite_id));
  const runs = gh(`repos/${repo}/commits/${sha}/check-runs?per_page=100`).check_runs
    .filter((r) => r.app?.slug === "github-actions" && pushes.has(r.check_suite?.id) && jobs.some((j) => ofJob(r.name, j)) && r.conclusion !== "skipped");
  const last = new Map();
  for (const r of runs) if (!last.has(r.name) || last.get(r.name).started_at < r.started_at) last.set(r.name, r);
  const missing = jobs.filter((j) => ![...last.keys()].some((n) => ofJob(n, j)));
  const going = [...last.values()].filter((r) => r.status !== "completed");
  const failed = [...last.values()].filter((r) => r.status === "completed" && r.conclusion !== "success");
  if (failed.length) stop(`The change run failed on ${sha.slice(0, 7)}: ${failed.map((r) => `${r.name} ${r.conclusion}`).join(", ")}. Not promoted.`);
  if (!going.length && !missing.length) { console.log(`Change run passed on ${sha.slice(0, 7)}: ${[...last.keys()].sort().join(", ")}`); break; }
  if (!going.length) stop(`No change run on ${sha.slice(0, 7)} (${missing.join(", ")}): push it to its wip/ branch first. Not promoted.`);
  if (!wait) stop(`The change run is still going on ${sha.slice(0, 7)} (${going.map((r) => r.name).join(", ")}); --wait waits for it.`);
  await sleep(60);
}

execFileSync("git", ["push", "origin", `${sha}:refs/heads/sila-redesign`], { stdio: "inherit" });
console.log(`sila-redesign is ${sha.slice(0, 7)}.`);
if (release) {
  execFileSync("gh", ["api", "-X", "POST", `repos/${repo}/actions/workflows/ci.yml/dispatches`, "-f", "ref=sila-redesign", "-F", "inputs[release]=true"], { stdio: "inherit" });
  console.log("The release run is started on it; scripts/deploy.mjs deploys it once it passed.");
}
