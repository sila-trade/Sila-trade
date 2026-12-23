import type { Pool } from "pg";
import { tx } from "../db/q";
import { appendEvents } from "./events";

// A line of a company's history written beside the rules (an admin's view of a desk, a removal, an API key made): kept
// with its ledger event in the same transaction, as every row of a ledgered table is, so the ledger check reads a line
// added any other way as a row no event records (final audit round 2, FB-112).

export type AuditLine = { id: string; at: string; org: string; ws: string; post?: string | null; entry: Record<string, unknown> };

export async function writeAudit(pool: Pool, a: AuditLine, by: { org: string; person: string }) {
  await tx(pool, async (q) => {
    await q.query("insert into audit (id, at, org, ws, post, data) values ($1, $2, $3, $4, $5, $6)", [a.id, a.at, a.org, a.ws, a.post ?? null, a.entry]);
    await appendEvents(q, { at: a.at, cmd: "audit", by: { ...by, via: "seat" }, changes: [{ table: "audit", id: a.id, op: "insert", row: a.entry }] });
  });
}
