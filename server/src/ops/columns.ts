import type { Pool } from "pg";
import { agencyLive } from "@core/agency";
import type { Doc, Org, Shipment, State } from "@core/types";
import { agencyOrgsOf, agenciesLiveOf } from "../core/rows";

// A column written from the rules on every save, filled on start for the files saved before it existed (a file isn't
// changed by it: no version, no history).

/** Each file's agencies still acting on it (core/rows.ts): the files with agencies that don't say yet. */
export async function fillAgenciesLive(pool: Pool): Promise<number> {
  const orgs = new Map((await pool.query<{ id: string; data: Org }>("select id, data from orgs where kind = 'agency'")).rows.map((r) => [r.id, { ...r.data, id: r.id }]));
  let n = 0;
  for (;;) {
    const { rows } = await pool.query<{ id: string; data: Shipment; agency_orgs: string[] }>("select id, data, agency_orgs from shipments where agencies_live is null order by id limit 200");
    if (!rows.length) return n;
    for (const r of rows) {
      const live = r.agency_orgs.filter((id) => orgs.has(id) && agencyLive(r.data, orgs.get(id)!));
      await pool.query("update shipments set agencies_live = $2 where id = $1 and agencies_live is null", [r.id, live]);
    }
    n += rows.length;
  }
}

/**
 * The agency desks each file shared with customs reaches (core/rows.ts agencyOrgsOf), written again on every start
 * wherever they differ: a desk reads exactly the files the rules give it, in the preview (env.ts agencyPreview) or
 * acting, and a desk moved from one to the other keeps none of the other's (audit AG-04).
 */
export async function fillAgencyDesks(pool: Pool): Promise<number> {
  const orgs = Object.fromEntries((await pool.query<{ id: string; data: Org }>("select id, data from orgs where kind = 'agency'")).rows.map((r) => [r.id, { ...r.data, id: r.id }]));
  const { rows } = await pool.query<{ id: string; data: Shipment; agency_orgs: string[]; agencies_live: string[] | null }>("select id, data, agency_orgs, agencies_live from shipments where shared and not cancelled");
  let n = 0;
  for (const r of rows) {
    const docs = Object.fromEntries((await pool.query<{ id: string; data: Doc }>("select id, data from docs where shipment = $1", [r.id])).rows.map((d) => [d.id, d.data]));
    const ctx = { st: { orgs, docs } as unknown as State };
    const at = agencyOrgsOf(r.data, ctx), live = agenciesLiveOf(r.data, ctx);
    if (at.join() === r.agency_orgs.join() && live.join() === (r.agencies_live ?? []).join()) continue;
    await pool.query("update shipments set agency_orgs = $2, agencies_live = $3 where id = $1", [r.id, at, live]);
    n++;
  }
  return n;
}
