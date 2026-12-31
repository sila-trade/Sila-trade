#!/usr/bin/env node
// The server tests in two lanes that run at the same time: the core tests (the rules, in memory) with their files in
// parallel, and the database tests (each wipes the one test database, so one file at a time) beside them.
//   node scripts/test.mjs            both lanes
//   node scripts/test.mjs core       the core lane only (no Postgres or Keycloak needed)
//   node scripts/test.mjs db         the database lane only
//   node scripts/test.mjs core -t "advice"   anything after the lane goes to vitest as it is
// The core lane walks every configuration without the checks on every party's screen at every step (SILA_WALKS=quick),
// on every core; SILA_WALKS=full (scripts/check.sh --full, the release gate) adds them, as CI runs them.
// The database lane checks Postgres and Keycloak first and stops at once, saying which is down, rather than failing
// forty files one by one.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import net from "node:net";
import { availableParallelism } from "node:os";
import { usesDatabase } from "./lanes.mjs";

const here = new URL("..", import.meta.url).pathname;
// (scripts/check.sh names the lane "both"; anything else after the lane goes to vitest)
const named = ["core", "db", "both"].includes(process.argv[2]);
const lane = named ? process.argv[2] : "both";
const extra = process.argv.slice(named ? 3 : 2);
const files = readdirSync(`${here}test`).filter((f) => f.endsWith(".test.ts"));
// (a file that wipes the test database, or connects to Postgres itself)
// (read in the folders under test/ too: a database test there ran in the core lane, with no Postgres, release run 510)
const db = readdirSync(`${here}test`, { recursive: true }).map(String).filter((f) => f.endsWith(".test.ts"))
  .filter((f) => usesDatabase(readFileSync(`${here}test/${f}`, "utf8"))).map((f) => `test/${f}`);

// SILA_PART=k/n (CI's release run, its walks in n jobs side by side): this part's share of the core files, the walks
// dealt apart from the rest, so each part has its share of both
const part = /^(\d+)\/(\d+)$/.exec(process.env.SILA_PART ?? "");
const core = files.map((f) => `test/${f}`).filter((f) => !db.includes(f)).sort();
// (dealt by what each file takes, test/weights.json written by scripts/weights.mjs from a full run: the heaviest first,
// each to the part with the least so far, so the parts end together. A file not weighed yet counts as the middle weight.)
const weights = existsSync(`${here}test/weights.json`) ? JSON.parse(readFileSync(`${here}test/weights.json`, "utf8")) : {};
const middle = Object.values(weights).sort((a, b) => a - b)[Math.floor(Object.keys(weights).length / 2)] ?? 1;
const weigh = (f) => weights[f] ?? middle;
const dealt = (xs, p = part) => {
  const n = Number(p[2]), load = Array(n).fill(0), mine = [];
  for (const f of [...xs].sort((a, b) => weigh(b) - weigh(a) || a.localeCompare(b))) {
    const k = load.indexOf(Math.min(...load));
    load[k] += weigh(f);
    if (k === Number(p[1]) - 1) mine.push(f);
  }
  return mine;
};
const share = part ? [...dealt(core.filter((f) => f.startsWith("test/journeys"))), ...dealt(core.filter((f) => !f.startsWith("test/journeys")))] : [];

const up = (port) => new Promise((ok) => { const s = net.connect(port, "127.0.0.1"); s.once("connect", () => { s.end(); ok(true); }); s.once("error", () => ok(false)); });
const run = (name, args, env = {}) => new Promise((done) => {
  const t = Date.now();
  const p = spawn("npx", ["vitest", "run", ...args, ...extra], { cwd: here, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...env } });
  let out = "";
  p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
  p.on("close", (code) => {
    // the summary and every failure; the passing files stay quiet
    const lines = out.split("\n").filter((l) => /FAIL|✗|×|Error:|AssertionError|Test Files|Tests  |expected/.test(l));
    console.log(`\n── ${name}: ${code === 0 ? "passed" : "FAILED"} in ${Math.round((Date.now() - t) / 1000)}s`);
    // a lane that stops before any test runs says why (the summary lines above would be empty)
    console.log((lines.length || code === 0 ? lines : out.trim().split("\n").slice(-15)).slice(0, 60).join("\n"));
    done(code ?? 1);
  });
});

const lanes = [];
// Both lanes, every core test on the quick walks: the core lane records the states walk-commands.test.ts runs every
// command from (SILA_RECORD), and that file runs on them once the lanes end (SILA_RECORDED), instead of running the
// whole core lane a second time beside the first while it is collected (a push's server job: the core lane 2098 seconds
// with that second one beside it, run 457, and the job stopped at its 40 minutes)
const WALK_COMMANDS = "test/walk-commands.test.ts";
const recorded = lane === "both" && !part && !extra.length && (process.env.SILA_WALKS ?? "quick") === "quick" && db.includes(WALK_COMMANDS)
  ? mkdtempSync(path.join(tmpdir(), "sila-recorded-")) : undefined;
// (a part of CI's release run says which of its files took longest, so test/weights.json can be brought up to date: a
// part runs its files side by side on its cores, so it ends with its longest file or its whole share over its cores;
// release run 363 had two parts at 23 and 25 minutes, two at 12)
const timings = part ? `${tmpdir()}/sila-part-${part[1]}.json` : undefined;
if (lane !== "db") lanes.push(run(`core${process.env.SILA_WALKS === "full" ? ", every step's screens checked" : ""}${part ? `, part ${part[1]} of ${part[2]}` : ""}`,
  ["--fileParallelism", `--maxWorkers=${availableParallelism()}`, ...db.map((f) => `--exclude=${f}`), ...share,
    ...(timings ? ["--reporter=default", "--reporter=json", `--outputFile.json=${timings}`] : [])], { SILA_WALKS: process.env.SILA_WALKS ?? "quick", ...(recorded ? { SILA_RECORD: recorded } : {}) })
  .then((code) => {
    if (timings && existsSync(timings)) {
      const r = JSON.parse(readFileSync(timings, "utf8")).testResults ?? [];
      const slow = r.map((x) => ({ f: x.name.split("/test/").pop(), s: Math.round((x.endTime - x.startTime) / 1000) })).sort((a, b) => b.s - a.s).slice(0, 12);
      console.log(`\n── the part's slowest files (seconds, on ${availableParallelism()} cores):\n${slow.map((x) => `   ${String(x.s).padStart(5)}  ${x.f}`).join("\n")}`);
    }
    return code;
  }));
if (lane !== "core") {
  const [pg, kc] = await Promise.all([up(5432), up(8180)]);
  if (!pg || !kc) { console.log(`\n── db: not run: ${[!pg && "Postgres (:5432)", !kc && "Keycloak (:8180)"].filter(Boolean).join(" and ")} not running`); lanes.push(Promise.resolve(1)); }
  // (SILA_DB_PART=k/n, CI's release run: its database tests in n jobs side by side, each with its own database, the
  // files dealt by what each takes, as the walks are (test/weights.json, the parts' reports kept with the run). Dealt in
  // turn by name, part 1 took 20.6 to 27.8 minutes and part 2 4.4 to 6.8: audit 4 PS-05)
  else {
    const dp = /^(\d+)\/(\d+)$/.exec(process.env.SILA_DB_PART ?? "");
    const mine = dp ? dealt(db, dp) : db;
    const dbTimings = dp ? `${tmpdir()}/sila-db-part-${dp[1]}.json` : undefined;
    const coreLane = lanes[0];
    lanes.push(run(`db${dp ? `, part ${dp[1]} of ${dp[2]}` : ""}`, ["--no-file-parallelism", ...mine.filter((f) => !recorded || f !== WALK_COMMANDS),
      ...(dbTimings ? ["--reporter=default", "--reporter=json", `--outputFile.json=${dbTimings}`] : [])])
      // (then walk-commands on what the core lane recorded; on its own recording if the core lane failed part way)
      .then(async (code) => {
        if (!recorded) return code;
        const ok = (await coreLane) === 0;
        const last = await run(`db, ${WALK_COMMANDS} on the core lane's recording`, ["--no-file-parallelism", WALK_COMMANDS], ok ? { SILA_RECORDED: recorded } : {});
        rmSync(recorded, { recursive: true, force: true });
        return code || last;
      }));
  }
}
const codes = await Promise.all(lanes);
process.exit(codes.some((c) => c !== 0) ? 1 : 0);
