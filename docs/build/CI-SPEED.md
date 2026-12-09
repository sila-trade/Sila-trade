# Prompt: make Sila's release run fast, and never restart all of it for one failure

You are working on Sila's CI (`.github/workflows/ci.yml`, `server/scripts/test.mjs`, `scripts/deploy.mjs`). You have the
repository. The owner's complaint, in their words: "Your release runs are shit", about speed and efficiency: one failure
means a full restart. Your job is to fix that, measure it, and report in plain words.

Read `CLAUDE.md` first; its rules bind you. The ones that matter here:
- Actions minutes are paid for. One release at a time. `main` and Production only on the owner's explicit word.
- Never skip, disable or quarantine a test to get green. A failing live check is never a flake by default.
- No subagents unless the owner asks.
- The release procedure written in `CLAUDE.md` ("One release at a time…") and `docs/build/RELEASES.md` must be updated
  to match whatever you change, and a change to that procedure is the owner's to approve: propose it, build it on the
  work branch, show the measurements, then ask.
- The repository is `sila-trade/Sila-trade`; call `gh api repos/sila-trade/Sila-trade/...`. `scripts/deploy.mjs` needs
  `GH_REPO=sila-trade/Sila-trade`.

## 1. What happened (8 December, the release of batch KK)

1. Release run 429 (dispatched 21:21 UTC) failed one check in one live suite (`live (features)`, `reader.cjs`) at
   21:29, **8 minutes in**. The job carried on to its end; nobody looked until 21:53, **32 minutes in**.
2. The fix was a few lines in one screen file (`web/src/components/sila/entry.tsx`). Run 429 was cancelled, the fix
   pushed, and **every job ran again from zero** (run 431, 43 minutes), then the deploy.
3. From first dispatch to live on Test: about **100 minutes**, for one small screen fix. The server tests, the four walk
   parts, the contracts and the coverage all ran twice on code the fix didn't touch.

## 2. Where the time goes (release run 431, measured from the jobs API)

| Job | Minutes | Of which |
|---|---|---|
| walks (4 of 4) | **43.1** | tests 2,550 s: the run's critical path |
| walks (3 of 4) | 34.1 | tests 2,017 s |
| walks (1 of 4) | 32.5 | tests 1,918 s |
| walks (2 of 4) | 29.1 | tests 1,686 s |
| server | 24.6 | db lane 1,345 s |
| coverage | 22.4 | the core lane **again**, with coverage, 1,300 s |
| live × 8 | 13.5 to 19.7 | each: web build 64 to 89 s, Keycloak 47 to 54 s, Playwright install, OCR apt install, then the suites 604 to 945 s |
| web | 3.8 | |
| contracts | 1.6 | |

- Wall clock: **43 minutes**, set by the slowest walk part. The four parts are dealt by `server/test/weights.json`
  (`server/scripts/test.mjs`, `dealt`), but the weights are stale: 29 to 43 minutes, a spread of 14.
- Billed: about **340 runner-minutes** per release run (17 jobs, each rounded up). At $0.006 a minute on a 2-core
  Linux runner that is about $2 a run. The money is small; **the waiting is the cost.**
- Repeated setup: the same web build 8 times (~10 minutes billed), Keycloak started 9 times (~8 minutes), Playwright
  and its system packages 8 times, the OCR packages 6 times, `npm ci` in every job.

## 3. What best practice says (sources at the end)

1. **Re-run only what failed.** GitHub keeps every job's result per attempt: "Re-run failed jobs" (`gh run rerun ID
   --failed`, or `POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun-failed-jobs`) runs the failed jobs again and
   the passed ones keep their results; only re-run minutes are billed. It uses the **same commit**, so it serves a
   failure that isn't the code's (a runner lost, a download cut off). At most 50 re-runs per run.
2. **For a fix commit: skip jobs whose inputs didn't change.** Hash each job's real inputs (`git ls-files --stage` over
   its pathspecs, plus the workflow file and lockfiles); when the job passes, save an empty cache marker under that
   hash; the next run with the same hash skips the job's steps, so the job, and its check, still pass. This is per job,
   so it survives a cancelled or failed run, unlike reusing a whole green run. Patterns: Dryft-AI/supersonic-ci, the
   `ci-pass` composite action (VoiceStudio), Nx and Turborepo task caches. The danger is a key that misses an input (a
   green check on code it never tested), so make keys broad rather than narrow.
3. **Balance shards by measured time, not by count or stale weights.** The longest shard is the run. Sort files by
   duration, give each to the lightest shard (LPT greedy: within 4/3 of optimal), refresh the timings from every run.
   Teams report 46 to 26 minutes and 80 to 35 minutes from this alone. Split the few longest files: no shard can be
   shorter than its longest file.
4. **Fail fast where it is decisive, run everything where it informs.** Cheap deterministic gates first
   (types, lint, build: minutes), expensive suites after them with `needs`. Inside a release run keep
   `fail-fast: false`, so one run reports every failure at once, but surface the first failure immediately (job
   annotations, and someone watching).
5. **Build once, share by artifact.** A job builds the web app once and uploads it; the live jobs download it. Caches
   are for things that may be missing (dependency downloads); artifacts are for a run's own outputs.
6. **Make the runner image carry the tools** (Tesseract, poppler, the Playwright system packages, Keycloak's image),
   for example a CI image built once on GHCR and used as `container:`, or at least `actions/cache` for the `.deb`
   files. Playwright's own docs say caching the browser saves little next to installing its OS packages, so the image
   is the bigger win.
7. **Run first what the change can break.** `vitest --changed`, `playwright --only-changed`, an import-graph map from
   changed files to suites. It is a heuristic for an early signal, never a replacement for the full run.
8. **Cap every job** with `timeout-minutes` (default 360 minutes; a hang bills hours).
9. **Larger runners only where measured to pay.** A 4-core Linux runner is $0.012 a minute (2x); it pays when the job
   uses the cores (the walk parts run test files side by side). Larger runners need a Team or Enterprise plan: check
   the organisation's plan first.

## 4. What to build, in order (each one measured before the next)

### 4.1 No full restart after one failure (the owner's complaint; do this first)
1. **A pass marker per job** (point 3.2). Add a composite action, e.g. `.github/actions/pass-cache`, used as the first
   and last steps of `server`, `coverage`, `walks`, `contracts`, `web` and each `live` group. Inputs per job, broad:
   - `walks`, `coverage`, `server`: `server/**`, `web/src/lib/**`, `research/**` if the tests read it (check), the
     lockfiles, `.github/workflows/ci.yml`, the action itself.
   - `web`: `web/**`, `server/scripts/check-*.mjs`, `docs/build/*-baseline.json` and the other files those checks read.
   - `contracts`: `contracts/**`, the chain tests in `server/`.
   - `live (group)`: everything the app and its suites read: `web/**`, `server/**`, `infra/keycloak/**`,
     `contracts/**`, the workflow. (Most fixes touch these, so the live groups will usually run; the saving is in the
     walks, coverage and server jobs, about 70% of the billed minutes.)
   - Write a test that fails if a job's input list misses a directory its steps read (VoiceStudio checks its gates
     the same way).
   - Markers saved only after every step passed, only on `workflow_dispatch` with `release` (the run that gates a
     deploy), readable by later release runs on `sila-redesign`.
2. **Don't cancel a failing run.** With markers, let the green jobs finish so they record their passes; fix while they
   run. Cancel only when the failure means every other job's result is void (a broken build).
3. **Same commit, not the code's fault** (runner lost, a download cut off, Keycloak didn't start): `gh run rerun <id>
   --failed`, at most once (the project's rule on re-runs stands).
4. `scripts/deploy.mjs` keeps its rule: every job green on this commit. A job that skipped by its marker is green, so
   nothing changes there; say so in its header comment.
- **Target:** a fix to one screen after a live failure costs the `web` job and the live groups only:
  about 20 minutes wall clock and under 150 billed minutes, instead of 43 and 340.

### 4.2 Know at once
1. In the live step, on the first `FAIL` line print `::error` at once (it already does at the end) and write the
   failing check to `$GITHUB_STEP_SUMMARY`, so it shows on the run page while the job runs.
2. The person or session running the release polls the jobs every 2 to 3 minutes
   (`gh api repos/sila-trade/Sila-trade/actions/runs/<id>/jobs`) and reads a failed job's log the moment it fails:
   `gh api repos/sila-trade/Sila-trade/actions/jobs/<job id>/logs | grep -E "^FAIL|^ERROR"`.

### 4.3 Even walk parts (the critical path)
1. Each part already writes its file timings (`${tmpdir()}/sila-part-N.json`, `server/scripts/test.mjs`). Upload them
   as an artifact; add a script that merges a run's four into `server/test/weights.json`; refresh it at every release.
2. Split the longest walk files so none is over about a quarter of a part.
3. Then try 5 or 6 parts if the spread is still wide (each part pays ~2 minutes of setup).
- **Target:** every part within 2 minutes of the others; the walks' wall clock about 25 minutes.

### 4.4 Stop paying twice for the same work
1. **Coverage**: 22 minutes re-running the core lane. Collect V8 coverage inside the four walk parts (or the server
   job's quick lane) and merge the reports in a small job after them, then drop the separate core run. Measure that
   coverage doesn't slow the walks more than it saves.
2. **Build the live web once**: a `build-live` job (`NEXT_PUBLIC_SILA_MODE=live npm run build`) uploads `out-live`;
   the eight live jobs `needs:` it and download it.
3. **Start Keycloak in the background first** in every job that uses it, and wait for it just before it's needed,
   so its ~50 s overlaps `npm ci` and the build.
4. **A CI image** with Tesseract (Arabic and English), poppler and Playwright's Chromium and system packages, built
   from a Dockerfile in the repo and pushed to GHCR when that Dockerfile changes; jobs use it as `container:`. If
   that's too much at first, cache the apt `.deb` files and use Playwright's `install-deps` only.
5. **`timeout-minutes`** on every job: about twice its normal time (walks 60, live 30, server 40, web 10).

### 4.5 Check the change before the 45-minute round trip
Before dispatching a release run, run locally the live suite(s) that assert the screens the batch changed, against the
local stack (Postgres and Keycloak in Docker, the server, the live web build). Run 429's failure was in `reader.cjs`,
a suite the batch's own commit had edited: a 5-minute local run would have caught it. **This changes the owner's rule of
1 November ("the owner dropped running it on the machine first") for one targeted suite, not the whole run: ask the
owner before adopting it.**

## 5. How to work and report
1. Branch from `wip/r0-2026-12-06`. CI changes are tested by dispatching the workflow on the work branch
   (`-f ref=<branch>`), which costs minutes: batch your changes, measure each with one run, don't iterate push by push.
2. Record a baseline (run 431 above) and each change's result: wall clock, the slowest job, billed minutes (sum of the
   jobs' minutes rounded up), and, for 4.1, a deliberate one-line screen fix after a green run, showing which jobs
   skipped.
3. Never weaken a check to save time: every walk, every live suite and the contracts still run for every release; the
   markers only skip a job whose exact inputs already passed.
4. Report to the owner short and plain, numbered, no jargon, no em dashes: before and after minutes, what a failure
   now costs, and the one decision you need from them (4.5, and the procedure text in `CLAUDE.md`).

## 6. Sources
- GitHub: re-running workflows and jobs; the REST endpoints for workflow runs (`rerun-failed-jobs`, job `rerun`); the
  50 re-run limit (changelog, 10 April 2026); actions runner pricing; workflow syntax (`fail-fast`, `continue-on-error`,
  `timeout-minutes`); storing and sharing data with artifacts; dependency caching; "Recommendations for effective CI"
  (GitHub Well-Architected, November 2026).
- GitHub Blog, "Save time with partial re-runs in GitHub Actions" (2022).
- Per-job pass caches: github.com/Dryft-AI/supersonic-ci; the `ci-pass` composite action in debpalash/VoiceStudio;
  Nx "Cache task results", "Run only tasks affected", "Monorepo CI best practices"; TanStack "Skip a slow step".
- Balanced sharding: Playwright "Sharding"; Currents "Balanced sharding"; kickflow Tech Blog (80 to 35 minutes, LPT
  bin packing, March 2026); zenn.dev nishi0001 (46 to 26 minutes, November 2026); Depot "Split tests by timing";
  BuildPulse "Vitest sharding"; CircleCI "Test splitting and parallelism".
- Affected tests: Vitest "Running only affected tests" (`--changed`, `--since-last-run`, `--last-failed`); Playwright
  CI "Fail-fast" (`--only-changed`, a heuristic before the full run); CircleCI test impact analysis.
- Fail fast and gates: OneUptime "Fail fast or run every check?" (July 2026); UCL "Using continuous integration
  efficiently"; Avrea "How to reduce CI costs" (November 2026); Passing Build "How to reduce GitHub Actions minutes".
- Playwright CI: "Caching browsers" (not recommended over installing; OS packages aren't cacheable).
