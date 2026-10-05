import { createHash } from "node:crypto";
import type { Pool } from "pg";
import type { Config } from "../config";
import { execute, type Caller } from "../core/execute";
import type { Q } from "../db/q";
import type { Change } from "../http/bus";
import { get as httpGet, type Getter } from "../lib/get";
import { lookUpLei, type LeiRecord } from "./gleif";

// The registry watch: every verified company whose registry check Sila's reviewer made on its record at the Global LEI
// register is read there again every `everyHours` (a day unless set). What the reviewer relied on (the legal name and
// address, where and under what number it is registered, whether it is active, whether its LEI is kept up) is compared
// with the last read; a change goes to Sila's reviewers through the rules (`registryChanged`), which holds the registry
// check until a reviewer clears the alert or suspends the company. The first read is the baseline. A record that can't
// be read keeps its last good copy, with the error noted, and is tried again sooner.

const SYSTEM: Caller = { kind: "system", actor: { org: "sila", person: "" } };
type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void };
/** a record that couldn't be read is tried again after this long, or its usual interval when that is shorter */
const RETRY_HOURS = 6;

export type RegistryCtx = { everyHours: number; base: string; get: Getter };

export function registryFrom(config: Config, get: Getter = httpGet): RegistryCtx | null {
  if (config.REGISTRY_WATCH !== "on") return null;
  return { everyHours: config.REGISTRY_WATCH_EVERY_HOURS, base: config.GLEIF_BASE, get };
}

/** What the reviewer relied on, field by field. */
export type Watched = { legalName: string; address: string; registeredAt: string; registeredAs: string; status: string; lei: string };
export const FIELDS = ["legalName", "address", "registeredAt", "registeredAs", "status", "lei"] as const satisfies readonly (keyof Watched)[];
const watched = (r: LeiRecord): Watched => ({
  legalName: r.legalName, address: r.address, registeredAt: r.registeredAt?.code ?? "", registeredAs: r.registeredAs ?? "", status: r.status, lei: r.registration.status,
});

/** The companies the watch reads: verified foreign companies whose registry check carries an LEI. */
async function subjects(q: Q | Pool) {
  const rows = (await (q as Q).query<{ id: string; ref: string | null; state: string | null }>(
    "select id, data->'kyb'->'checks'->'registry'->>'ref' as ref, data->'kyb'->'checks'->'registry'->>'state' as state from orgs where data ? 'kyb'")).rows;
  const out: { org: string; lei: string }[] = [];
  for (const r of rows) {
    const lei = /^LEI\s+([A-Z0-9]{18}[0-9]{2})$/.exec(r.ref?.trim() ?? "")?.[1];
    if (lei && (r.state === "ok" || r.state === "suspended")) out.push({ org: r.id, lei });
  }
  return out;
}

type Row = { org: string; lei: string; record: Partial<Watched>; checked_at: string | null; error_at: string | null };
const hoursSince = (iso: string | null) => (iso ? (Date.now() - Date.parse(iso)) / 3_600_000 : Infinity);
const due = (r: Row | undefined, every: number) =>
  !r || (r.error_at && (!r.checked_at || Date.parse(r.error_at) > Date.parse(r.checked_at)) ? hoursSince(r.error_at) >= Math.min(every, RETRY_HOURS) : hoursSince(r.checked_at) >= every);

export async function watchRegistry(pool: Pool, ctx: RegistryCtx, log: Log, force = false, publish?: (c: Change) => void) {
  const rows = new Map((await pool.query<Row>("select org, lei, record, checked_at, error_at from registry_watch")).rows.map((r) => [r.org, r]));
  const changed: string[] = [], failed: string[] = [], first: string[] = [];
  for (const s of await subjects(pool)) {
    const was = rows.get(s.org);
    if (!force && !due(was, ctx.everyHours)) continue;
    try {
      const found = (await lookUpLei(s.lei, ctx.get, ctx.base)).find((r) => r.lei === s.lei);
      if (!found) throw new Error(`the register has no record for LEI ${s.lei}`);
      const now = watched(found);
      // a new company, one never read before (its first read failed), or a registry check made again on another LEI:
      // this read is its baseline
      if (!was || was.lei !== s.lei || !was.checked_at) {
        await pool.query(
          `insert into registry_watch (org, lei, record, checked_at, error, error_at) values ($1, $2, $3, now(), null, null)
           on conflict (org) do update set lei = excluded.lei, record = excluded.record, checked_at = now(), changed_at = null, error = null, error_at = null`,
          [s.org, s.lei, now]);
        first.push(s.org);
        continue;
      }
      const changes = FIELDS.filter((f) => (was.record[f] ?? "") !== now[f]).map((f) => ({ field: f, was: String(was.record[f] ?? "").slice(0, 500), now: now[f].slice(0, 500) }));
      if (!changes.length) {
        await pool.query("update registry_watch set checked_at = now(), error = null, error_at = null where org = $1", [s.org]);
        continue;
      }
      const key = `registry:${s.org}:${createHash("sha256").update(JSON.stringify(now)).digest("hex").slice(0, 16)}`;
      const out = await execute(pool, SYSTEM, "registryChanged", [s.org, { lei: s.lei, changes }], key);
      if (out.changed) publish?.({ orgs: [...out.orgs, "sila"], shipments: out.shipments });
      await pool.query("update registry_watch set record = $2, checked_at = now(), changed_at = now(), error = null, error_at = null where org = $1", [s.org, now]);
      changed.push(s.org);
      log.info({ org: s.org, lei: s.lei, changed: changes.map((c) => c.field) }, "registry record changed");
    } catch (e) {
      const why = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      await pool.query(
        `insert into registry_watch (org, lei, record, error, error_at) values ($1, $2, '{}'::jsonb, $3, now())
         on conflict (org) do update set error = excluded.error, error_at = now()`,
        [s.org, s.lei, why]);
      failed.push(s.org);
      log.warn({ org: s.org, lei: s.lei, error: why }, "registry record not read");
    }
  }
  return { changed, failed, first };
}

/** For the screens: when each company in view was last read again at the register (only those the watch reads). */
export async function registryState(q: Q | Pool, orgs: string[]): Promise<NonNullable<import("@core/types").State["registryWatch"]>> {
  if (!orgs.length) return { orgs: {} };
  const rows = (await (q as Q).query<{ org: string; at: string }>("select org, checked_at as at from registry_watch where org = any($1) and checked_at is not null", [orgs])).rows;
  return { orgs: Object.fromEntries(rows.map((r) => [r.org, new Date(r.at).toISOString()])) };
}
