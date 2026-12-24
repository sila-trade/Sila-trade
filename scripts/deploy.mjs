#!/usr/bin/env node
// Deploys one commit to Render, and only a commit whose release run passed: every job of .github/workflows/ci.yml green
// on it. A push runs the quick checks only, the jobs it leaves out reported as skipped; the release run (started by
// hand, Run workflow) runs them all. A commit that changed only what CI skips (its paths-ignore: docs, notes) stands on
// the nearest commit before it that CI ran. GitHub is read with `gh api`; Render with RENDER_API_KEY, and RENDER_SERVICES names the services to deploy as
// name=service-id pairs ("sila=srv-…,sanad=srv-…").
//
//   node scripts/deploy.mjs <commit> [--wait] [--realm-applied] [name…]
//
// --wait waits for a CI run still going instead of refusing; names pick some of RENDER_SERVICES (all by default). The
// sign-in service ("signin=srv-…") deploys only when infra/keycloak changed since the commit it runs.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const wait = args.includes("--wait");
// (--realm-applied: the sign-in's realm change shown below is made in its admin console; Keycloak reads realm-sila.json
// on its first start only)
const realmApplied = args.includes("--realm-applied");
const [commit, ...names] = args.filter((a) => a !== "--wait" && a !== "--realm-applied");
const stop = (m) => { console.error(m); process.exit(1); };
if (!commit) stop("Usage: node scripts/deploy.mjs <commit> [--wait] [--realm-applied] [name…]");

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const gh = (path) => JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", maxBuffer: 1 << 26 }));
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

// the jobs a commit must pass, and the paths that start no run, as ci.yml has them
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
// (every job but those that run only on a change run, `covering`: the release run passes the others; scripts/promote.mjs)
const jobs = [...ci.slice(ci.indexOf("\njobs:")).matchAll(/^ {2}([a-z][\w-]*):\s*\n {4}(?:needs: [^\n]*\n {4})?(?:if: ([^\n]*))?/gm)]
  .filter((m) => (m[2] ?? "").trim() !== "github.event_name != 'workflow_dispatch'").map((m) => m[1]);
const ignore = JSON.parse(/push:[\s\S]*?paths-ignore:\s*(\[[^\]]*\])/.exec(ci)?.[1] ?? "[]");
const skipped = (file) => ignore.some((g) => g.startsWith("**/*") ? file.endsWith(g.slice(4)) : g.endsWith("/**") ? file.startsWith(g.slice(0, -2)) : file === g);
if (!jobs.length) stop("No jobs found in ci.yml");
/** A check run of this job: the job itself, or one of its matrix's parts ("live (features)"). */
const ofJob = (name, job) => name === job || name.startsWith(`${job} (`);

// (GH_REPO names it where origin still has the repository's old address: GitHub redirects a moved repository, and the
// session proxy refuses the redirect)
const repo = process.env.GH_REPO || (/github\.com[/:]([^/]+\/[^/.]+)/.exec(git("remote", "get-url", "origin"))?.[1] ?? stop("origin is not a GitHub repository"));
const sha = git("rev-parse", `${commit}^{commit}`);

/** The commit whose CI run decides this one's: itself, or the nearest before it when only skipped paths changed since. */
function judged(start) {
  for (let c = start; ; c = git("rev-parse", `${c}^`)) {
    const all = gh(`repos/${repo}/commits/${c}/check-runs?per_page=100`).check_runs.filter((r) => r.app?.slug === "github-actions" && jobs.some((j) => ofJob(r.name, j)));
    // only the runs started by hand decide: a push's quick checks are a part of the release run's, run beside it (its
    // own concurrency group, ci.yml), and its one server job, all the database tests at once, can outlast its time the
    // release run's two parts don't (run 457 beside release run 456, both on 9a553fb)
    const byHand = new Set(gh(`repos/${repo}/actions/runs?head_sha=${c}&event=workflow_dispatch&per_page=100`).workflow_runs.map((w) => w.check_suite_id));
    if (all.length) return { c, runs: all.filter((r) => byHand.has(r.check_suite?.id)) };
    const changed = git("diff", "--name-only", `${c}^`, c).split("\n").filter(Boolean);
    if (!changed.every(skipped)) stop(`CI has not run on ${c.slice(0, 7)}: push it to a branch CI runs on (ci.yml) first`);
  }
}

for (;;) {
  const { c, runs } = judged(sha);
  // the latest run of each job on that commit (a job a push's quick checks left out doesn't count as run)
  const last = new Map();
  // (a run CI cancelled because a later run replaced it, as a release run started again cancels the one before it,
  // doesn't count either: the same check, by its own name, run again in another run of the workflow. Never a
  // sibling part of the same run: the parts of one matrix start seconds apart, and a cancelled part's share never ran
  // (audit 4 PS-01: "walks (1 of 6)" cancelled was taken as replaced by "walks (3 of 6)", started a second later)
  const replaced = (r) => r.conclusion === "cancelled" && runs.some((x) => x !== r && x.name === r.name && x.check_suite?.id !== r.check_suite?.id && x.conclusion !== "cancelled" && x.started_at > r.started_at);
  for (const r of runs.filter((x) => x.conclusion !== "skipped" && !replaced(x))) if (!last.has(r.name) || last.get(r.name).started_at < r.started_at) last.set(r.name, r);
  const missing = jobs.filter((j) => ![...last.keys()].some((n) => ofJob(n, j)));
  const going = [...last.values()].filter((r) => r.status !== "completed");
  const failed = [...last.values()].filter((r) => r.status === "completed" && r.conclusion !== "success");
  const on = c === sha ? sha.slice(0, 7) : `${c.slice(0, 7)} (${sha.slice(0, 7)} changed only what CI skips)`;
  if (failed.length) stop(`CI failed on ${on}: ${failed.map((r) => `${r.name} ${r.conclusion}`).join(", ")}. Not deployed.`);
  if (!going.length && !missing.length) { console.log(`CI passed on ${on}: ${jobs.join(", ")}`); break; }
  if (!going.length) stop(`The release run hasn't run on ${on} (${missing.join(", ")}): start CI by hand on its branch (Run workflow, release ticked). Not deployed.`);
  if (!wait) stop(`CI is still running on ${on} (${going.map((r) => r.name).join(", ")}). Not deployed; --wait waits for it.`);
  await sleep(60);
}

const key = process.env.RENDER_API_KEY ?? stop("RENDER_API_KEY is not set");
const services = Object.fromEntries((process.env.RENDER_SERVICES ?? "").split(",").filter(Boolean).map((p) => p.split("=").map((x) => x.trim())));
const chosen = names.length ? names : Object.keys(services);
if (!chosen.length) stop("RENDER_SERVICES is not set");
for (const n of chosen) if (!services[n]) stop(`${n} is not in RENDER_SERVICES`);

async function render(method, path, body) {
  const r = await fetch(`https://api.render.com/v1${path}`, { method, headers: { authorization: `Bearer ${key}`, accept: "application/json", "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`Render ${method} ${path}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? {} : r.json();
}

// a service built from one folder (the sign-in service, Keycloak, from infra/keycloak) goes with a release only when what
// it is built from changed since the commit it runs (a theme's wording reaches people with the release that carries it;
// a note in the folder restarts nothing). The realm is not one of them: Keycloak imports realm-sila.json on its first
// start only, so a realm change reaches people only when it is made in the sign-in's admin console; the script shows
// it and refuses until --realm-applied says it was (audit 4 PS-19)
const FOLDER = { signin: { dir: "infra/keycloak", realm: "infra/keycloak/realm-sila.json", notes: /(^|\/)README\.md$/ } };
async function unchanged(n) {
  const f = FOLDER[n];
  if (!f) return false;
  const live = (await render("GET", `/services/${services[n]}/deploys?limit=20`)).map((x) => x.deploy).find((d) => d.status === "live")?.commit?.id;
  if (!live) return false;
  let changed;
  try { changed = git("diff", "--name-only", live, sha, "--", f.dir).split("\n").filter(Boolean); }
  catch { return false; } // (its commit isn't here: deployed)
  if (changed.includes(f.realm) && !realmApplied) {
    console.log(git("diff", live, sha, "--", f.realm));
    stop(`${f.realm} changed since ${live.slice(0, 7)} (above). Keycloak reads it on its first start only: make the change in the sign-in's admin console, then run again with --realm-applied. Not deployed.`);
  }
  // (the realm once applied still goes: the image carries it for a sign-in started on an empty database)
  const built = changed.filter((x) => !f.notes.test(x));
  if (built.length) return false;
  console.log(`${n}: nothing it is built from changed since ${live.slice(0, 7)}, not deployed`);
  return true;
}
const started = {};
for (const n of chosen) if (!(await unchanged(n))) started[n] = (await render("POST", `/services/${services[n]}/deploys`, { commitId: sha })).id;
console.log(`Deploying ${sha.slice(0, 7)}: ${Object.keys(started).join(", ") || "nothing"}`);
const done = new Set(["live", "build_failed", "update_failed", "canceled", "deactivated", "pre_deploy_failed"]);
const left = new Set(Object.keys(started));
let bad = false;
for (let i = 0; i < 120 && left.size; i++) {
  for (const n of [...left]) {
    const st = await render("GET", `/services/${services[n]}/deploys/${started[n]}`).then((d) => d.status, () => "unknown");
    if (done.has(st)) { console.log(`${n} ${st}`); left.delete(n); bad ||= st !== "live"; }
  }
  if (left.size) await sleep(20);
}
for (const n of left) console.log(`${n} still deploying`);
process.exit(bad || left.size ? 1 : 0);
