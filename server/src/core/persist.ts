import type { Shipment, State } from "@core/types";
import { Conflict, type Q } from "../db/q";
import { COLLS, fileParties, rowsOf, type Coll } from "./rows";
import type { Slice } from "./slice";
import { CUSTOMS, OPERATOR } from "@core/gov";

// Write what a command changed: the slice before and after, compared row by row. New rows are inserted; changed rows
// are updated only if nobody changed them since they were read (`version`); removed rows are deleted the same way.

/** A row a command changed: its new content, or for a delete what it was (the ledger files it under its history). */
export type Change = { table: string; id: string; op: "insert" | "update" | "delete"; row?: unknown; was?: unknown };
export type Written = { changes: Change[]; orgs: string[]; shipments: string[]; mails: string[] };

export function diff(before: State, after: State, slice: Slice): Change[] {
  const out: Change[] = [];
  for (const coll of COLLS) {
    const a = rowsOf(before, coll), b = rowsOf(after, coll);
    for (const [id, row] of b) {
      const prev = a.get(id);
      if (prev === undefined) { out.push({ table: coll.table, id, op: "insert", row }); continue; }
      if (JSON.stringify(prev) === JSON.stringify(row)) continue;
      if (coll.appendOnly) throw new Error(`${coll.table} is append-only: ${id} changed`);
      if (slice.readonly.has(`${coll.table}:${id}`)) throw new Error(`${coll.table}:${id} was loaded to read only, and the command changed it`);
      out.push({ table: coll.table, id, op: "update", row });
    }
    for (const id of a.keys()) {
      if (b.has(id)) continue;
      if (coll.appendOnly) throw new Error(`${coll.table} is append-only: ${id} removed`);
      out.push({ table: coll.table, id, op: "delete", was: a.get(id) });
    }
  }
  return out;
}

const byTable = Object.fromEntries(COLLS.map((x) => [x.table, x])) as Record<string, Coll>;

export async function write(q: Q, changes: Change[], slice: Slice, after: State): Promise<Written> {
  const ctx = { st: after };
  const orgs = new Set<string>(), shipments = new Set<string>(), mails: string[] = [];
  for (const ch of changes) {
    const coll = byTable[ch.table];
    const version = slice.versions.get(`${ch.table}:${ch.id}`);
    if (ch.op === "delete") {
      const r = await q.query(`delete from ${ch.table} where id = $1 and version = $2`, [ch.id, version]);
      if (r.rowCount !== 1) throw new Conflict(`${ch.table}:${ch.id} changed since it was read`);
      // whoever saw the row hears it is gone (a deleted file leaves its parties' screens)
      touched({ ...ch, row: ch.was }, orgs, shipments);
      continue;
    }
    const cols = coll.cols(ch.row as never, ctx);
    const names = Object.keys(cols);
    const quoted = names.map((n) => `"${n}"`);
    if (ch.table === "audit") {
      await q.query(`insert into audit (${["id", "data", ...quoted].join(", ")}) values (${["$1", "$2", ...names.map((_, i) => `$${i + 3}`)].join(", ")})`, [ch.id, ch.row, ...Object.values(cols)]);
    } else if (ch.op === "insert") {
      await q.query(`insert into ${ch.table} (${["id", "data", ...quoted].join(", ")}) values (${["$1", "$2", ...names.map((_, i) => `$${i + 3}`)].join(", ")})`, [ch.id, ch.row, ...Object.values(cols)]);
    } else {
      const set = quoted.map((n, i) => `${n} = $${i + 4}`).join(", ");
      const r = await q.query(`update ${ch.table} set data = $3, version = version + 1, updated_at = now()${set ? `, ${set}` : ""} where id = $1 and version = $2`, [ch.id, version, ch.row, ...Object.values(cols)]);
      if (r.rowCount !== 1) throw new Conflict(`${ch.table}:${ch.id} changed since it was read`);
    }
    touched(ch, orgs, shipments);
    if (ch.table === "mails" && ch.op === "insert") mails.push(ch.id);
  }
  return { changes, orgs: [...orgs], shipments: [...shipments], mails };
}

/** Who should hear that something changed: the companies whose screens show the row. */
function touched(ch: Change, orgs: Set<string>, shipments: Set<string>) {
  const r = ch.row as Record<string, unknown> | undefined;
  if (!r) return;
  const add = (x: unknown) => { if (typeof x === "string" && x) orgs.add(x); };
  switch (ch.table) {
    case "shipments": {
      shipments.add(ch.id);
      // the companies the file is shown to, the banks among them (one list with the index: rows.ts)
      for (const o of fileParties(r as unknown as Shipment)) add(o);
      if ((r.customs as { shared?: boolean } | undefined)?.shared) orgs.add(CUSTOMS);
      for (const k of Object.keys((r.agencies as object) ?? {})) add(k);
      // whoever a release names (customs is the file's post, added above once shared)
      for (const x of (r.releases as { to?: string[] }[] | undefined) ?? []) for (const o of x.to ?? []) add(o);
      break;
    }
    case "docs": case "requests": case "reviews": case "bank_sets": if (typeof r.shipment === "string") shipments.add(r.shipment); add(r.from); add(r.to); add(r.org); break;
    case "notices": add(r.org); break;
    case "messages": add(r.from); add(r.to); break;
    case "orgs": add(r.id); break;
    case "people": add(r.org); break;
    case "mandates": add(r.importer); add(r.broker); break;
    case "verifications": add(r.org); orgs.add(OPERATOR); break;
    case "reg_changes": orgs.add(OPERATOR); break;
    case "briefs": orgs.add(CUSTOMS); orgs.add(OPERATOR); break;
    case "measures": add(r.org); break;
    case "rules": case "posts": orgs.add("*"); break;
  }
}
