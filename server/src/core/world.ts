import type { Pool } from "pg";
import type { Org, Person, Shipment, State } from "@core/types";
import type { Q } from "../db/q";
import type { Change } from "./persist";
import { fileParties } from "./rows";

// The workflow simulation is a world of its own inside Sila (docs/adr/0017): its imaginary parties, worked by Sila's
// admins from each party's seat, and whatever they bring in. Everything else is real. What was there when this rule
// came in is the simulation's (no company could tell then); since, a company registering by itself is real, and a
// record takes the world of whoever made it (an invitation from a simulated importer brings in a simulated broker).
// A real company and a simulated one never deal with each other, and resetting the simulation leaves the real world
// as it is. Only in a sandbox; anywhere else every company is real.

const GOV = new Set<Org["kind"]>(["customs", "agency", "operator"]);
/** a government body or Sila itself: in both worlds, its people one or the other */
export const shared = (o?: Pick<Org, "kind">) => !!o && GOV.has(o.kind);

let since: Date | null = null;
/** When the real world began: records made before it are the simulation's. Null outside a sandbox. */
export const realSince = () => since;
export const setRealSince = (d: Date | null) => { since = d; };

/** Kept apart from Sila's tables, so a reset of the simulation never moves it. */
export async function loadRealSince(pool: Pool): Promise<Date> {
  await pool.query("create table if not exists sila_simulation (id int primary key default 1, real_since timestamptz not null default now(), check (id = 1))");
  await pool.query("insert into sila_simulation (id) values (1) on conflict (id) do nothing");
  // timestamps come back as text here (db/q)
  const d = new Date((await pool.query<{ real_since: Date | string }>("select real_since from sila_simulation where id = 1")).rows[0].real_since);
  setRealSince(d);
  return d;
}

/**
 * A company or person read from the database: one made before the real world began is the simulation's. A person's
 * world is their company's, but at a government body (customs, an agency), whose officers are one or the other; Sila's
 * own people (its admins, who open the simulation's seats) are real.
 */
export function annotate<T extends Org | Person>(table: "orgs" | "people", data: T, createdAt: Date | string | undefined, orgKind?: Org["kind"]): T {
  if (!since || !createdAt || (data as { sim?: true }).sim) return data;
  if (new Date(createdAt).getTime() >= since.getTime()) return data;
  if (table === "orgs" && !shared(data as Org)) return { ...data, sim: true };
  if (table === "people" && (orgKind === "customs" || orgKind === "agency")) return { ...data, sim: true };
  return data;
}

/** SQL: a company of the real world (a trader, brokerage, carrier or bank, made since, and not by the simulation). */
export const REAL_ORG = (alias = "") => `(${alias}kind in ('trading', 'broker', 'carrier', 'bank') and (${alias}data->>'sim') is distinct from 'true' and ${alias}created_at >= (select real_since from sila_simulation where id = 1))`;
/** SQL: a customs or agency officer of the real world (made since, not by the simulation). */
export const REAL_GOV_PERSON = (alias = "") => `(${alias}org in (select id from orgs where kind in ('customs', 'agency')) and (${alias}data->>'sim') is distinct from 'true'
  and ${alias}created_at >= (select real_since from sila_simulation where id = 1))`;
/** SQL: a customs or agency officer of the real world, also where no workflow simulation was ever started. */
export const REAL_DESK = (alias = "") => `(${alias}org in (select id from orgs where kind in ('customs', 'agency')) and (${alias}data->>'sim') is distinct from 'true'${
  since ? ` and ${alias}created_at >= '${since.toISOString()}'::timestamptz` : ""})`;
/** SQL: a government body's officer of the real world (made since, not by the simulation), or one of Sila's own people. */
export const REAL_OFFICER = (alias = "") => `(${alias}org in (select id from orgs where kind in ('customs', 'agency', 'operator')) and (${alias}data->>'sim') is distinct from 'true'
  and (${alias}created_at >= (select real_since from sila_simulation where id = 1) or ${alias}org in (select id from orgs where kind = 'operator')))`;

/** The companies a changed row ties together: a file's parties, an appointment, a message, a link, an eBL's holder. */
function linked(ch: Change): string[] {
  const r = ch.row as Record<string, unknown> | undefined;
  if (!r || ch.op === "delete") return [];
  if (ch.table === "shipments") { const s = r as unknown as Shipment; return [...fileParties(s), s.bl?.issuer, s.bl?.shipper, s.bl?.consignee].filter((x): x is string => !!x); }
  if (ch.table === "mandates") return [r.importer, r.broker] as string[];
  if (ch.table === "messages" || ch.table === "requests") return [r.from, r.to] as string[];
  if (ch.table === "docs") { const e = (r as { ebl?: { holder?: string } }).ebl; return [r.submittedBy as string, e?.holder].filter((x): x is string => !!x); }
  return [];
}

/**
 * A change that would tie a company of the workflow simulation to one of the real world is refused: they never deal
 * with each other. A government body or Sila is in both; companies the command didn't load are read for their world.
 */
export async function checkWorlds(q: Q, st: State, changes: Change[]): Promise<boolean> {
  if (!since) return true;
  const sets = changes.map(linked).filter((l) => l.length > 1);
  if (!sets.length) return true;
  const ids = [...new Set(sets.flat())];
  const away = ids.filter((id) => !st.orgs[id]);
  const read = away.length ? (await q.query<{ id: string; data: Org; created_at: Date }>("select id, data, created_at from orgs where id = any($1)", [away])).rows : [];
  const orgs = new Map<string, Org>([...ids.filter((id) => st.orgs[id]).map((id) => [id, st.orgs[id]] as const), ...read.map((r) => [r.id, annotate("orgs", r.data, r.created_at)] as const)]);
  return sets.every((l) => new Set(l.map((id) => orgs.get(id)).filter((o): o is Org => !!o && !shared(o)).map((o) => !!o.sim)).size <= 1);
}
