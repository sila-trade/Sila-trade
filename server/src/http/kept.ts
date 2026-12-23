import type { Pool } from "pg";
import { CUSTOMS } from "@core/gov";
import type { State } from "@core/types";
import { deskPosts, personal, projectionSince, type Reach, type Viewer } from "../core/projection";
import type { Bus, Change } from "./bus";

// A company's people at one desk read the same state but for each one's notices and messages and a head of post's
// integrity briefs (core/projection.ts, personal). A whole read is kept for the desk and handed to its next person, with that person's
// own part read for them, for a minute at most, while the desk has heard of no change: none published (every instance
// hears every change, quiet ones too, at once where it was made: bus.ts), and no command touching it written after the
// read was taken, from whatever process (the command log, by its transaction) (ARCHITECTURE.md §5).

const KEEP_MS = 60_000, KEPT_MAX = 16, SWEEP_MS = 10_000;
/** what the kept reads may hold in all, as text: a whole read is megabytes (Sila's staff, every file: 5.6 MB on Test,
 * 21 December), and a server has 512 MB */
const KEPT_BYTES = 24 * 1024 * 1024;
/** whole reads made at once: each is several times its text while it is read and turned into text, so seven desks
 * reading together ran a 512 MB server out of memory (Test, 21 December); the rest wait their turn */
const MAKING_MAX = 2;
/** what is read for each person (projection.ts, personal): a message may be written to one person only */
const PERSONAL = new Set(["notices", "briefs", "messages"]);
/**
 * What every desk may show of other companies: the directory (a company's name, whether it is registered or verified,
 * its people), their papers, the agencies' measures, Sila's rules and the posts. A change to them is told only to the
 * company it is, so it reads every desk's kept state again; so does a document of no file (a paper, an eBL not on a
 * file yet), and a change that doesn't say what it wrote.
 */
const SHARED = ["orgs", "people", "papers", "measures", "rules", "posts"];
const everyone = (e: Change) => !e.tables || e.tables.some((t) => SHARED.includes(t)) || (e.tables.includes("docs") && !e.shipments.length);
/** A whole read as kept: its text alone, made once when it is read (never the state itself, several times bigger) */
type Read = { cursor: string; snap: string; bytes: Buffer };
/** A read as the route sends it: its JSON as bytes, made from the desk's kept bytes and the person's own part (the
 * desk's are made once per kept read, not once per person: turning a busy brokerage's megabytes into text and bytes for
 * every request was most of a server's time under load, audit SEC-A021). */
export type Sent = { cursor: string; snap: string; json: () => Buffer };
/** the JSON of an object (its bytes) and the person's own lists, joined without making the object's again */
export const joined = (shared: Buffer, own: object) => {
  const o = JSON.stringify(own);
  if (o === "{}") return shared;
  if (shared.length === 2) return Buffer.from(o);
  return Buffer.concat([shared.subarray(0, shared.length - 1), Buffer.from(`,${o.slice(1)}`)]);
};
const withoutOwn = (st: State) => { const { notices: _n, messages: _m, briefs: _b, ...rest } = st; return rest; };
type Seat = Extract<Viewer, { kind: "seat" }>;

/** At most `max` of the jobs run at once; the rest wait, first come first served. */
export class Gate {
  private running = 0;
  private waiting: (() => void)[] = [];
  constructor(private max: number) {}
  async run<T>(job: () => Promise<T>): Promise<T> {
    if (this.running >= this.max) await new Promise<void>((go) => this.waiting.push(go));
    else this.running++;
    try { return await job(); } finally { const next = this.waiting.shift(); if (next) next(); else this.running--; }
  }
}

export class KeptReads {
  private kept = new Map<string, { at: number; heard: number; read: Promise<Read>; size?: number }>();
  private making = new Gate(MAKING_MAX);
  /** changes heard, by company ("*": everyone's), and in all */
  private heard = new Map<string, number>();
  private all = 0;

  /** reads past their minute let go, whether or not a desk asks again (a whole read is megabytes: an admin's, every file) */
  private sweeper: ReturnType<typeof setInterval>;

  constructor(bus: Bus) {
    bus.onChange((e) => this.hear(e));
    this.sweeper = setInterval(() => this.sweep(), SWEEP_MS);
    this.sweeper.unref();
  }

  /** Each read kept past its minute, let go: none is handed out again once it is that old. */
  sweep(at = Date.now()) {
    for (const [key, k] of this.kept) if (at - k.at > KEEP_MS) this.kept.delete(key);
  }

  /** The server stopping: nothing kept, nothing swept. */
  stop() { clearInterval(this.sweeper); this.kept.clear(); }

  /** How many reads are kept. */
  get size() { return this.kept.size; }

  /** A change heard: what was kept for a desk that hears of it is read again (but a change of a person's own notices
   * or briefs alone, which are read for each person). */
  private hear(e: Change) {
    if (e.tables?.length && e.tables.every((t) => PERSONAL.has(t))) return;
    this.all++;
    for (const o of new Set(everyone(e) ? ["*"] : e.orgs)) this.heard.set(o, (this.heard.get(o) ?? 0) + 1);
  }

  /** How many changes the desk has heard of (who hears what: bus.ts, hears). */
  private heardBy(v: Seat) {
    if (v.ws === "admin") return this.all;
    return (this.heard.get("*") ?? 0) + (this.heard.get(v.org) ?? 0) + (v.ws === "customs" || v.ws === "agency" ? this.heard.get(CUSTOMS) ?? 0 : 0);
  }

  /** Whether a command that changed what the desk reads was written after the read (who hears what: bus.ts, hears;
   * what every desk shows of other companies: SHARED; a person's own notices or briefs alone aren't the desk's). */
  private async since(pool: Pool, v: Seat, r: Read) {
    const orgs = v.ws === "admin" ? null : ["*", v.org, ...(v.ws === "customs" || v.ws === "agency" ? [CUSTOMS] : [])];
    return !!(await pool.query(`select 1 from commands where created_at > $1 and status = 'changed' and not pg_visible_in_snapshot(xact, $2::pg_snapshot)
      and not coalesce(changed->'tables' <@ $4::jsonb, false)
      and ($3::text[] is null or changed->'orgs' ?| $3::text[] or changed->'tables' is null or changed->'tables' ?| $5::text[]
        or (changed->'tables' ? 'docs' and jsonb_array_length(coalesce(changed->'shipments', '[]'::jsonb)) = 0)) limit 1`,
    [r.cursor, r.snap, orgs, JSON.stringify([...PERSONAL]), SHARED])).rowCount;
  }

  /** The viewer's state (a change's files alone, and a link's, are read each time). */
  async read(pool: Pool, v: Viewer, reach: Reach): Promise<Sent> {
    if (v.kind !== "seat" || reach.only) {
      const r = reach.only ? await projectionSince(pool, v, reach) : await this.making.run(() => projectionSince(pool, v, reach));
      const bytes = Buffer.from(JSON.stringify(r.st));
      return { cursor: r.cursor, snap: r.snap, json: () => bytes };
    }
    // (customs' read depends on its person too: an officer reads only the join links it made and none of the asks, its
    // heads all of them, projection.ts; one person's read handed to another showed an officer the asks and hid them from
    // a head for a minute, final audit round 2 FB-111)
    const key = `${v.ws}|${v.org}|${v.post ?? ""}|${(reach.files ?? []).join(",")}|${reach.history ? 1 : 0}|${deskPosts(v, reach)?.join(",") ?? ""}|${v.ws === "customs" ? v.person : ""}`;
    const n = this.heardBy(v), k = this.kept.get(key);
    const fresh = k && k.heard === n && Date.now() - k.at <= KEEP_MS ? await k.read.then((r) => this.since(pool, v, r).then((x) => (x ? null : r)), () => null) : null;
    const read = fresh ? Promise.resolve(fresh) : this.take(key, n, this.making.run(async () => {
      const r = await projectionSince(pool, v, reach);
      return { cursor: r.cursor, snap: r.snap, bytes: Buffer.from(JSON.stringify(withoutOwn(r.st))) };
    }));
    const [r, own] = await Promise.all([read, personal(pool, v)]);
    return { cursor: r.cursor, snap: r.snap, json: () => joined(r.bytes, own) };
  }

  private take(key: string, heard: number, read: Promise<Read>) {
    const made: { at: number; heard: number; read: Promise<Read>; size?: number } = { at: Date.now(), heard, read };
    this.kept.delete(key);
    this.sweep();
    this.kept.set(key, made);
    read.then((r) => { made.size = r.bytes.length; this.trim(); }, () => { if (this.kept.get(key) === made) this.kept.delete(key); });
    this.trim();
    return read;
  }

  /** The oldest reads let go while there are more than KEPT_MAX, or more text than KEPT_BYTES (the newest is kept). */
  private trim() {
    let bytes = 0;
    for (const k of this.kept.values()) bytes += k.size ?? 0;
    for (const [key, k] of this.kept) {
      if (this.kept.size <= 1 || (this.kept.size <= KEPT_MAX && bytes <= KEPT_BYTES)) break;
      this.kept.delete(key); bytes -= k.size ?? 0;
    }
  }
}
