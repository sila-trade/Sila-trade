import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COLLS } from "../../src/core/rows";

// Property 18 (continuity of data), audit round 3, agent 6: nothing writes a ledgered table outside the commands. The
// ledger check (server/src/ledger/check.ts) reads a row no event records as "added outside the rules", and one whose
// content differs from its last event as "changed since its last recorded event". So every SQL statement in the server,
// its scripts and its migrations that inserts, deletes or changes the `data` of a table in rows.ts COLLS must go with a
// ledger event (appendEvents) in the same function, or be the command path itself (core/persist.ts, whose events
// execute.ts appends), or say why the content the ledger digests doesn't move.

const ROOT = path.resolve(import.meta.dirname, "../..");
const TABLES = COLLS.map((c) => c.table);
const files = (dir: string, ext: RegExp): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (e.name === "node_modules" || e.name === "meta" ? [] : files(path.join(dir, e.name), ext)) : ext.test(e.name) ? [path.join(dir, e.name)] : []);

type Site = { file: string; line: number; table: string; op: "insert" | "update" | "delete"; sql: string; dataTouched: boolean; evented: boolean };

/** Each SQL write to a ledgered table, with whether it moves what the ledger digests (a row, or its `data`). */
function sites(): Site[] {
  const out: Site[] = [];
  // a table named in the SQL, or one put in at run time (`${table}`), which may be any of them
  const re = new RegExp(String.raw`\b(insert\s+into|update|delete\s+from)\s+("?(?:${TABLES.join("|")})"?\b|\$\{[^}]+\})`, "gi");
  for (const f of [...files(path.join(ROOT, "src"), /\.ts$/), ...files(path.join(ROOT, "scripts"), /\.(ts|mjs)$/), ...files(path.join(ROOT, "drizzle"), /\.sql$/)]) {
    const text = fs.readFileSync(f, "utf8");
    const lines = text.split("\n");
    for (const m of text.matchAll(re)) {
      const at = text.slice(0, m.index).split("\n").length;
      const op = /^insert/i.test(m[1]) ? "insert" : /^update/i.test(m[1]) ? "update" : "delete";
      // the statement up to its end: the closing quote or the SQL's semicolon
      const rest = text.slice(m.index!, m.index! + 900);
      const sql = rest.slice(0, Math.max(rest.search(/["`];?\s*,|`\)|";|;\s*(--|$)/m), 60)).replace(/\s+/g, " ");
      // (an update of index columns only, or of the sign-in a seat is linked to: the ledger digests `data` alone)
      const dataTouched = op !== "update" || /\bset\s+"?data"?\s*=|"data"\s*=|data\s*=\s*jsonb_set|\bdata\s*=\s*\$/i.test(sql);
      // the function around it: from the nearest line above that starts a function to the next one
      let from = at - 1; while (from > 0 && !/^(export\s+)?(async\s+)?function\b|^export const \w+ = async|^\s*const \w+ = async \(|^-- /.test(lines[from])) from--;
      let to = at; while (to < lines.length && !/^(export\s+)?(async\s+)?function\b|^export const \w+ = async/.test(lines[to])) to++;
      const evented = /appendEvents\(/.test(lines.slice(from, to).join("\n"));
      out.push({ file: path.relative(ROOT, f), line: at, table: m[2].replace(/"/g, "").toLowerCase(), op, sql: sql.slice(0, 160), dataTouched, evented });
    }
  }
  return out;
}

/** Writes that need no event of their own, each with why. */
const WHY: Record<string, string> = {
  // the command path: execute.ts appends the events for every change persist.ts writes, in the same transaction
  "src/core/persist.ts": "the command path (execute.ts appends its events)",
  // a token sealed in place: the rules and the ledger read the row through openRow, token opened, so the digest is the same
  "src/core/sealed.ts": "a link's token sealed in place: the content the ledger digests (openRow) doesn't move",
  // (its del() helper deletes the tables the ledger doesn't hold: sessions, outbox, readings, blobs, the chain's, screening)
  "src/ops/remove-companies.ts:116": "the tables outside the ledger, each named where del() is called",
  // two migrations from before every write went with its event, applied on Test and Production as they are: the ledger
  // check lists what they wrote (ledger/check.ts). A new one is held to the rule (audit R3-6-005)
  "drizzle/0013_directory_contacts.sql": "applied before the rule: its rows are listed by the ledger check",
  "drizzle/0027_reached.sql": "applied before the rule: its rows are listed by the ledger check",
};

describe("I18-05, I18-06: every write to a ledgered table carries its ledger event", () => {
  const all = sites();
  it("finds the write paths (the scan works)", () => {
    if (process.env.R3_DUMP) for (const s of all) console.log(`${s.dataTouched ? "D" : "-"}${s.evented ? "E" : "-"} ${s.file}:${s.line} ${s.op} ${s.table}`);
    expect(all.length).toBeGreaterThan(10);
    expect(all.some((s) => s.file === "src/ops/retention.ts" && s.table === "mails")).toBe(true);
  });
  it("each one that moves a ledgered row's content goes with appendEvents, or is the command path", () => {
    const bare = all.filter((s) => s.dataTouched && !s.evented && !WHY[s.file] && !WHY[`${s.file}:${s.line}`]);
    expect(bare.map((s) => `${s.file}:${s.line} ${s.op} ${s.table}: ${s.sql}`)).toEqual([]);
  });
});
