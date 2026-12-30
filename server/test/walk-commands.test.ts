import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { actedOnLink, COMMANDS, type CommandName, isSigned, noteWork, type SignedAct } from "@core/actions";
import { statementOf } from "@core/statement";
import { GTC_EARLIER, GTC_MATERIAL, GTC_VERSION } from "@core/gtc";
import { inReleaseOrder } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import type { Actor } from "@core/policy";
import type { State, Ws } from "@core/types";
import { execute, parseArgs, statementFor, systemCaller, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadState } from "../src/core/fixtures";
import { REGISTRY } from "../src/core/registry";
import { freshDb } from "./db";
import { byId, dbState } from "./state";
import { drainPages } from "../src/ops/pages";
import { hashReplaced } from "../src/core/sealed";

// Every command the rules' tests use, the walks' among them, as the server runs it: the state a test had just before the
// command's first use is loaded into the database, then the command runs twice from it, by the server on the slice it
// loads (execute.ts) and by the rules on the whole state in memory, with the same clock and identifiers. Both must end in
// exactly the same state and answer the same (docs/adr/0003). A slice that leaves out something a rule reads shows up
// here, for every command a test reaches and not only the ones commands.test.ts sets up by hand. The rules' lane records
// those states once (test/record-setup.ts, SILA_RECORD), here into a temporary folder, or from SILA_RECORDED if a run
// kept them.

const DIR = process.env.SILA_RECORDED ?? fs.mkdtempSync(path.join(os.tmpdir(), "sila-walk-commands-"));
let pool: Pool, close: () => Promise<void>;
let n = 0, run = 0, nextRef: string | undefined, at = 0;

type Recorded = { name: string; actor: Actor | null; args: unknown[]; now: number; env: Record<string, boolean>; state: State };

// (recorded before the tests are listed: one test a command)
if (!fs.readdirSync(DIR).length) {
  // the rules' lane as before a commit (the quick walks, every core test): about three minutes, every command they use
  // recorded once
  const r = spawnSync("node", ["scripts/test.mjs", "core"], { cwd: path.join(import.meta.dirname, ".."), env: { ...process.env, SILA_WALKS: "quick", SILA_RECORD: DIR }, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`the rules' lane didn't run: ${(r.stdout + r.stderr).slice(-2000)}`);
}

beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
});
afterAll(async () => { await close?.(); resetEnv(); if (!process.env.SILA_RECORDED) fs.rmSync(DIR, { recursive: true, force: true }); });

function deterministic(e: Record<string, boolean>) {
  setEnv({
    ...e,
    now: () => at,
    id: (p) => `${p}-W${run}X${(n++).toString(36).toUpperCase()}`,
    token: () => `tok-w${run}x${(n++).toString(36)}`,
    digest: (s) => createHash("sha256").update(s).digest("hex"),
    fileRef: () => { const r = nextRef; nextRef = undefined; return r; },
    begin: () => { n = 0; },
  });
}

const APPEND_ONLY = ["audit", "ledger_events", "ledger_batches", "signatures", "charges"];
/** Empty every table but the reference data, as a fresh database (routes/test.ts reset). */
async function wipe() {
  const tables = (await pool.query<{ tablename: string }>("select tablename from pg_tables where schemaname = 'public' and tablename not like 'ref\\_%' and tablename not like '\\_\\_%'")).rows.map((r) => r.tablename);
  // (the evidence's guards lifted for the wipe alone, as the test reset does)
  for (const t of APPEND_ONLY) await pool.query(`alter table "${t}" disable trigger user`);
  await pool.query(`truncate ${tables.map((t) => `"${t}"`).join(", ")} restart identity cascade`);
  for (const t of APPEND_ONLY) await pool.query(`alter table "${t}" enable trigger user`);
  await pool.query("alter sequence file_seq restart with 1001");
}

const DESK: Record<string, Ws> = { broker: "broker", customs: "customs", agency: "agency", operator: "admin" };
/** Who calls it, as the screens do: the server for its own jobs; a company with an account at its desk, one without on
 * its link to the file (its request's link) */
function callerOf(st: State, name: string, a: Actor | null, args: unknown[]): Caller {
  const spec = REGISTRY[name as CommandName]!;
  // (the server's own jobs act as Sila, or for the company or person they serve: an account claimed, an e-mail set)
  if (!a) return systemCaller();
  if (spec.system) return { kind: "system", actor: a };
  const org = st.orgs[a.org];
  const file = typeof args[0] === "string" && st.shipments.some((s) => s.id === args[0]) ? (args[0] as string) : undefined;
  const seat: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: DESK[org?.kind ?? ""] ?? "trade", actor: a };
  const link: Caller = { kind: "link", requestId: `REQ-${a.org}`, shipment: file ?? "", actor: a };
  const first = org?.member || !spec.link || !file ? seat : link;
  try { parseArgs(name, args, first); return first; } catch { return first === seat && spec.link && file ? link : seat; }
}

const recorded = () => fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
const DAY = 86_400_000;
/** The walk's day moved to today, whole days, every date in the state with it: the server's own reads by the database's
 * clock (the newest notices for a digest, the files arriving soon) then read the walk's file as the walk had it. */
const TERMS_VERSIONS = new Set<string>([GTC_VERSION, GTC_MATERIAL, ...GTC_EARLIER]);
function today(text: string, from: number) {
  const days = Math.round((Date.now() - from) / DAY);
  const moved = text.replace(/"(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?"/g, (all, d: string, t?: string) => {
    // (a version of the GT&C is named by its day, but is a name, never a date to move: gtc.ts)
    if (!t && TERMS_VERSIONS.has(d)) return all;
    const ms = Date.parse(d + (t ?? "T00:00:00Z"));
    if (Number.isNaN(ms)) return all;
    const x = new Date(ms + days * DAY).toISOString();
    return `"${t ? x : x.slice(0, 10)}"`;
  });
  return { text: moved, at: from + days * DAY };
}
/** an invitation's link carries the token the server makes for it (core/hooks.ts companyInvite), not the rules' stand-in */
const tokens = (x: unknown) => JSON.parse(JSON.stringify(x).replace(/invite=[\w-]+/g, "invite=…"));

describe("every command the walks use, run by the server from its database as by the rules in memory", () => {
  it("the walks recorded the commands they use", () => {
    // (the rest are the server's own jobs, Sila's desk, the switched-off agencies' and after-filing acts, and the eBL
    // exchange with other platforms: commands.test.ts and the database tests take those)
    expect(recorded().length).toBeGreaterThan(170);
  });
  for (const f of fs.existsSync(DIR) ? recorded() : []) {
    it(f.replace(/\.json$/, ""), async () => {
      const raw = fs.readFileSync(path.join(DIR, f), "utf8");
      const t = today(raw, (JSON.parse(raw) as Recorded).now);
      const r = JSON.parse(t.text) as Recorded;
      await wipe();
      at = t.at; deterministic(r.env);
      await loadState(pool, r.state);
      const caller = callerOf(r.state, r.name, r.actor, r.args);
      const parsed = parseArgs(r.name, r.args, caller);
      if (r.name === "createShipment") {
        const { rows } = await pool.query<{ last_value: number; is_called: boolean }>("select last_value, is_called from file_seq");
        const yy = Number(new Intl.DateTimeFormat("en-GB", { year: "2-digit", timeZone: "Asia/Kuwait" }).format(new Date()));
        nextRef = `SF-${yy}-${String(rows[0].is_called ? rows[0].last_value + 1 : rows[0].last_value).padStart(5, "0")}`;
      }
      run++;
      const start = await dbState(pool);
      // a signed act: what its signer is shown is built by the server on the records the act reads, the same as on the
      // whole state (audit 228 KSEC-02)
      if (isSigned(parsed.name) && caller.kind !== "system") {
        expect(await statementFor(pool, caller, parsed.name as CommandName, parsed.args)).toEqual(statementOf(start, caller.actor, { name: parsed.name, args: parsed.args } as SignedAct, new Date(at).toISOString()));
      }
      const memory = structuredClone(start);
      // (the rules as the server hands them out, in the release's order: projection.ts, slice.ts)
      memory.rules = inReleaseOrder(memory.rules);
      n = 0;
      const ref = nextRef;
      // (as the server does before an act on a link: the party accepts the GT&C in force by acting, execute.ts)
      if (caller.kind === "link" && !caller.sandbox && parsed.name !== "openedLink") actedOnLink(memory, caller.actor);
      const expected = (COMMANDS[parsed.name] as (st: State, a: Actor | null, ...x: unknown[]) => unknown)(memory, caller.actor, ...parsed.args);
      // (and, as the server does after a person's command, who works the file it named: execute.ts)
      if (caller.kind === "seat") noteWork(memory, caller.actor, [parsed.args[0], expected]);
      nextRef = ref;
      const out = await execute(pool, caller, parsed.name as CommandName, parsed.args, `w${run}`);
      // (an act over the bans or the rules reaches the files a page at a time after it, each page a command of its own
      // numbering what it makes from its own start: compared without the numbers; ops/pages.ts)
      const paged = await drainPages(pool);
      expect(out.result ?? null).toEqual(JSON.parse(JSON.stringify(expected ?? null)));
      // (a request's replaced links, as the server stores them: their hashes only, sealed.ts hashReplaced; final audit FB-11)
      for (const r of memory.requests) hashReplaced("requests", r);
      const a = tokens(byId(await dbState(pool))), m = tokens(byId(memory));
      const canon = (v: unknown) => JSON.stringify(v, (_k, y) => (y && typeof y === "object" && !Array.isArray(y) ? Object.fromEntries(Object.entries(y).sort(([p], [q]) => (p < q ? -1 : 1))) : y));
      const bare = (x: unknown) => (paged ? Object.values((x ?? {}) as Record<string, unknown>).map((v) => canon(v).replace(/\b([A-Z]{1,4})-(?:[A-Z0-9]{8,}|[A-Z]\d+X[A-Z0-9]+)\b/g, "$1-#")).sort() : x);
      for (const k of Object.keys(m)) expect([k, bare(a[k])]).toEqual([k, bare(m[k])]);
    });
  }
});

// Who may: every command the walks use, from the state just before its first use, sent again by one person of each kind
// of company Sila has in that state, each by its part in the file the command names (importer, supplier, broker, the
// banks, customs, an agency, a company with no part in it), an administrator and a member. What each gets is the table
// docs/build/WHO-MAY.md, written on asking and reviewed. A company with no part in the file never acts on it (round 2, M2: a role read from a broader attribute than the one that decides
// it; FD-118's supplier abroad topping up, FE-113, FB-116).
const KIND_OF: Record<string, string> = { trading: "trader" };
function partIn(st: State, s: State["shipments"][number] | undefined, org: string): string {
  const o = st.orgs[org];
  const kind = o?.kind === "trading" ? o.profile ?? "trader" : KIND_OF[o?.kind ?? ""] ?? o?.kind ?? "?";
  if (!s) return kind;
  const parts: [string, unknown][] = [["importer", s.importer], ["supplier", s.exporter], ["broker", s.broker], ["forwarder", s.forwarder], ["agent", s.agent], ["line", s.line],
    ["issuer", s.bl?.issuer], ["bank", s.bank], ["seller's bank", s.sellerBank], ["holding bank", s.bankHold?.bank],
    ["broker invited", s.awaitingBroker], ["clears for the importer", s.clearance?.by], ["broker named by who clears", s.clearance?.named?.broker]];
  const on = parts.find(([, id]) => id === org)?.[0] ?? (s.suppliers?.includes(org) ? "another supplier" : s.handedTo?.some((h) => h.to === org) ? "sends for a party" : undefined);
  return on ? `${on} (${kind})` : `${kind}, no part in the file`;
}
/** A company with no part in the file, not the authorities that act on any file (customs, an agency, Sila's desk). */
const outsider = (part: string) => part.endsWith("no part in the file") && !/^(customs|agency|operator)/.test(part);

describe("who may: every recorded command, sent by each kind of company on the file", () => {
  const rows: string[] = [];
  const wrongs: string[] = [];
  for (const f of fs.existsSync(DIR) ? recorded() : []) {
    it(`who may ${f.replace(/\.json$/, "")}`, () => {
      const r = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Recorded;
      if (!r.actor || REGISTRY[r.name as CommandName]?.system) return;
      const file = typeof r.args[0] === "string" ? r.state.shipments.find((s) => s.id === r.args[0]) : undefined;
      // one person of each part, administrator and member, the first of each in the state's order
      const seen = new Map<string, Actor>(), parts = new Map<string, string>();
      for (const p of Object.values(r.state.people)) {
        const o = r.state.orgs[p.org];
        if (!o || o.removed || p.left) continue;
        const label = `${partIn(r.state, file, p.org)}, ${p.admin ? "admin" : "member"}`;
        if (!seen.has(label)) seen.set(label, { org: p.org, person: p.id });
        parts.set(label, partIn(r.state, file, p.org));
      }
      const got: string[] = [];
      for (const [label, a] of [...seen].sort(([x], [y]) => x.localeCompare(y))) {
        const st = structuredClone(r.state);
        at = r.now; deterministic(r.env);
        let out: string;
        try {
          const caller = callerOf(st, r.name, a, r.args);
          const parsed = parseArgs(r.name, r.args, caller);
          (COMMANDS[parsed.name] as (st: State, a: Actor | null, ...x: unknown[]) => unknown)(st, caller.actor, ...parsed.args);
          out = "acts";
        } catch (e) {
          out = (e as { code?: string; error?: string }).code ?? (e as { error?: string }).error ?? "refused";
        }
        got.push(`${label}: ${out}`);
        if (out === "acts" && file && outsider(parts.get(label)!)) wrongs.push(`${r.name} by ${label} (${a.org})`);
      }
      rows.push(`## ${r.name}\n\n${got.map((g) => `- ${g}`).join("\n")}\n`);
    });
  }
  // (the table is written on asking, SILA_WHO_MAY=write, and reviewed: which test first used a command, and so the state
  // it is replayed from, differs from machine to machine, so it isn't compared on every run; the rule below is)
  it("a company with no part in the file never acts on it", async () => {
    expect(wrongs).toEqual([]);
    if (process.env.SILA_WHO_MAY !== "write") return;
    fs.writeFileSync(path.resolve(import.meta.dirname, "../../docs/build/WHO-MAY.md"), ["# Who may send each command, by its part in the file", "",
      "Generated by `server/test/walk-commands.test.ts` from the walks' recorded commands: each sent again, from the state",
      "just before its first use, by one person of each kind of company in that state. A change here is a change to who may",
      "act, reviewed before it is committed (SILA_WHO_MAY=write rewrites this file).", "", ...rows.sort()].join("\n"));
  });
});
