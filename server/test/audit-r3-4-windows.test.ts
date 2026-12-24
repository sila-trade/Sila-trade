// Round-3 audit, agent 4 (order and concurrency, property 7). Over the walks (share 1 of 4 of the picked walks, or
// AUDIT4_WALKS):
// - the stale version: every command that takes the version its sender read (returnItem's document, updateDates' dates)
//   is given again with a version older than the one the file now holds, and must be refused;
// - with AUDIT4_WINDOWS=<dir>: the windows of two and three consecutive acts on one file by different companies (or two
//   people of one company), each with the state before the first, written for audit-r3-4-interleave.test.ts to run at
//   once on the server.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { clock } from "@core/env";
import type { Actor } from "@core/policy";
import type { State } from "@core/types";
import { isOpen } from "@core/engine";
import { Refused } from "../../web/src/lib/sila/refuse";
import { REGISTRY } from "../src/core/registry";

const OUT = process.env.AUDIT4_WINDOWS;
const PER_WALK = Number(process.env.AUDIT4_PER_WALK ?? 12);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const stale = new Set<string>(), hanging = new Set<string>();
const probes: Record<string, number> = {};
const tried = (k: string) => { probes[k] = (probes[k] ?? 0) + 1; };
const run = (f: () => unknown) => { try { f(); return "ok"; } catch (e) { return e instanceof Refused ? e.code : `crash: ${(e as Error).message}`; } };

type Cmd = { name: string; actor: Actor; args: unknown[] };
const recent = new Map<string, { before: State; now: number; cmd: Cmd }[]>();
let written = 0;
const perWalk = new WeakMap<State, number>();
const SKIP = new Set(["markRead", "readMessages", "setDigest", "joined", "viewPack", "viewAgencyFile"]);

let depth = 0;
for (const [name, fn] of Object.entries(COMMANDS)) {
  const spec = REGISTRY[name as keyof typeof REGISTRY];
  (COMMANDS as Record<string, unknown>)[name] = (st: State, a: Actor, ...rest: unknown[]) => {
    if (depth || !a) return (fn as (...x: unknown[]) => unknown)(st, a, ...rest);
    depth++;
    try {
      const file = typeof rest[0] === "string" && st.shipments.some((s) => s.id === rest[0]) ? (rest[0] as string) : undefined;
      const before = file && OUT && spec && !spec.system && !SKIP.has(name) ? structuredClone(st) : undefined;
      const now = clock();
      const out = (fn as (...x: unknown[]) => unknown)(st, a, ...rest);
      const s = file ? st.shipments.find((x) => x.id === file) : undefined;
      // the stale version
      if (s && name === "returnItem") {
        const it = s.checklist.find((i) => i.key === rest[1]);
        const older = Object.values(st.docs).find((d) => d.shipment === s.id && !!it?.doc && d.id !== it.doc && st.docs[it.doc]?.supersedes === d.id);
        if (older) { tried("returnItem"); const r = run(() => (fn as (...x: unknown[]) => unknown)(structuredClone(st), a, ...rest.slice(0, 3), older.id)); if (r === "ok") stale.add(`${s.id}: returnItem with an older version than the row holds is not refused`); }
      }
      if (s && name === "updateDates") {
        tried("updateDates");
        const seen = { etd: "2026-01-01T00:00:00.000Z", eta: "2026-01-09T00:00:00.000Z" };
        const r = run(() => (fn as (...x: unknown[]) => unknown)(structuredClone(st), a, s.id, s.etd ? new Date(Date.parse(s.etd) + 86_400_000).toISOString() : undefined, s.eta ? new Date(Date.parse(s.eta) + 86_400_000).toISOString() : undefined, seen));
        if (r === "ok") stale.add(`${s.id}: updateDates on dates other than the file's is not refused`);
      }
      // a request whose every row is in stays open only until its sender's last act: whoever filled the last row, the
      // request closes as it does when its own party sends it (actions.ts submitDocument: "req.keys.every(... !isOpen)")
      if (s) for (const r of st.requests.filter((x) => x.shipment === s.id && x.state === "open" && !x.until && x.to !== s.importer && x.keys.length)) {
        tried("hanging");
        const rows = r.keys.map((k) => s.checklist.find((i) => i.key === k));
        if (rows.every((i) => !!i && !isOpen(i))) hanging.add(`${name} by ${a.org} leaves ${r.to}'s request open with every row it asks for in (${r.keys.join(", ")})`);
      }
      // the windows
      if (before && s) {
        if (!perWalk.has(st)) { perWalk.set(st, 0); recent.clear(); }
        const xs = [...(recent.get(file!) ?? []), { before, now, cmd: { name, actor: a, args: structuredClone(rest) } }].slice(-3);
        recent.set(file!, xs);
        for (const n of [2, 3]) {
          const w = xs.slice(-n);
          if (w.length < n || perWalk.get(st)! >= PER_WALK) continue;
          const orgs = new Set(w.map((x) => x.cmd.actor.org)), people = new Set(w.map((x) => x.cmd.actor.person));
          // different companies, or two people of one company (people differ)
          if (orgs.size < n && !(n === 2 && orgs.size === 1 && people.size === 2)) continue;
          fs.writeFileSync(path.join(OUT!, `w${String(written++).padStart(4, "0")}-${n}.json`), JSON.stringify({ now: w[0].now, file, cmds: w.map((x) => x.cmd), state: w[0].before }));
          perWalk.set(st, perWalk.get(st)! + 1);
        }
      }
      return out;
    } finally { depth--; }
  };
}

(globalThis as { journeys?: string }).journeys = process.env.AUDIT4_WALKS ?? "picked:1/4";
await import("./journeys.test");

it("windows: the probes ran", () => expect(Object.keys(probes).length).toBeGreaterThan(0));
it("a command given on a version older than the file holds is refused", () => expect([...stale]).toEqual([]));
it("a request with every row it asks for in is closed, whoever sent the last one", () => expect([...hanging]).toEqual([]));
