import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { OPERATOR } from "@core/gov";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { scenarioState } from "../src/core/fixtures";
import { diff, write } from "../src/core/persist";
import { emptyState } from "../src/core/rows";
import { Slice } from "../src/core/slice";
import { projection } from "../src/core/projection";
import { appendEvents } from "../src/ledger/events";
import { tx } from "../src/db/q";
import { freshDb } from "./db";

// A large desk's state is built without holding the server's thread for a second (audit SC-03, its proof test moved here). The audit found: a desk's whole state is built in the server's one JavaScript thread. With 2,000 current
// files (a large brokerage's 90 days; Sila's admin and a busy customs post see as many on a small platform), one read
// is about 30 MB and holds that thread for 12 to 15 seconds (stand: GET /api/state 14.6 s while an unrelated public
// request waited 14.0 s). Every other party's request waits behind it, and the kept read lasts a minute at most.

const ORG = "mirqab", FILES = 2000;
const renamed = <T>(x: T, ids: Map<string, string>): T => JSON.parse(JSON.stringify(x).replace(/"([^"\\]{3,80})"/g, (m, s: string) => (ids.has(s) ? `"${ids.get(s)}"` : m)));
/** the demo with Al-Mirqab's own files copied to FILES (as scripts/scale.ts grows it) */
function grow(st: State): State {
  const own = st.shipments.filter((s) => s.broker === ORG);
  const lists = ["requests", "reviews", "notices", "messages", "mails", "audit", "bankSets"] as const;
  for (let n = 1; st.shipments.filter((s) => s.broker === ORG).length < FILES; n++) {
    for (const s of own) {
      if (st.shipments.filter((x) => x.broker === ORG).length >= FILES) break;
      const ids = new Map<string, string>([[s.id, `SF-26-${String(10000 + n * 100 + own.indexOf(s)).padStart(5, "0")}`]]);
      const docs = Object.values(st.docs).filter((d) => d.shipment === s.id);
      for (const d of docs) ids.set(d.id, `${d.id}-L${n}`);
      const linked = Object.fromEntries(lists.map((k) => [k, ((st[k] ?? []) as { id: string }[]).filter((x) => JSON.stringify(x).includes(`"${s.id}"`))]));
      for (const k of lists) for (const x of linked[k]) ids.set(x.id, `${x.id}-L${n}`);
      st.shipments.push(renamed(s, ids));
      for (const d of docs) { const c = renamed(d, ids); st.docs[c.id] = c; }
      for (const k of lists) {
        const copies = linked[k].map((x) => renamed(x, ids));
        if (k === "requests") for (const r of copies as State["requests"]) r.token = `${r.token}L${n}`;
        (st[k] as { id: string }[] | undefined)?.push(...copies);
      }
    }
  }
  return st;
}

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  const st = grow(scenarioState("demo"));
  await tx(pool, async (q) => {
    const slice = new Slice(q);
    const changes = diff(emptyState(), st, slice);
    await write(q, changes, slice, st);
    await appendEvents(q, { at: new Date().toISOString(), cmd: "import", by: { org: OPERATOR, person: "", via: "system" }, changes });
  });
}, 600_000);
afterAll(async () => { await close(); });

describe("SC-03 a large brokerage's whole state", () => {
  it("never holds the server's thread for more than a second", async () => {
    const person = (await pool.query<{ id: string }>("select id from people where org = $1 and not \"left\" order by id limit 1", [ORG])).rows[0].id;
    // the time the thread was held: its own CPU time between two ticks of a timer that should fire every 50 ms (not the
    // clock between them, which counts the time the machine gave other work: 1407 ms on CI's two cores with both test
    // lanes running, push run 475, where this machine reads under 200)
    const used = () => { const u = (process as unknown as { threadCpuUsage?: () => NodeJS.CpuUsage }).threadCpuUsage?.() ?? process.cpuUsage(); return (u.user + u.system) / 1000; };
    let last = used(), worst = 0;
    const tick = setInterval(() => { const now = used(); worst = Math.max(worst, now - last); last = now; }, 50);
    const st = await projection(pool, { kind: "seat", ws: "broker", org: ORG, person });
    clearInterval(tick);
    expect(st.shipments.length).toBeGreaterThanOrEqual(FILES);
    expect(Math.round(worst)).toBeLessThan(1000);
  }, 600_000);
});
