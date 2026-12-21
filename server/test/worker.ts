import type { Pool } from "pg";
import { loadConfig } from "../src/config";
import type { Bus } from "../src/http/bus";
import { drainJobs } from "../src/ops/jobs";
import { heavyWork, packagesAheadOn, type HeavyCtx } from "../src/ops/heavy";

// The worker beside a test's app (the app is the web role alone: buildApp): the jobs a request queued taken as they come,
// as main.ts takes them with ROLE=worker or ROLE=all (ops/jobs.ts, ops/heavy.ts; audit t2-01).

const quiet = { info: () => {}, warn: () => {} };

export function worker(pool: Pool, o: Partial<Omit<HeavyCtx, "pool">> & { bus?: Bus; ahead?: boolean } = {}) {
  const w = heavyWork({ pool, config: o.config ?? loadConfig(), publish: o.publish ?? ((c) => o.bus?.publish(c)), reader: o.reader ?? null,
    screening: o.screening ?? null, regulation: o.regulation ?? null, log: o.log ?? quiet });
  let busy: Promise<unknown> | null = null;
  const drain = () => { busy ??= drainJobs(pool, w.run, quiet).catch(() => 0).finally(() => { busy = null; }); };
  const tick = setInterval(drain, 50);
  if (o.ahead && o.bus) packagesAheadOn(pool, o.bus, drain, quiet);
  return { stop: async () => { clearInterval(tick); await busy; await w.close(); } };
}
