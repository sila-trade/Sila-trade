import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { measureReaches, liftReaches } from "@core/actions";
import type { Doc, Measure, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Round-3 audit, property 8 (volume), R3-5-007: a ban and its lift over many open files, at 1x, 4x and 16x,
// with time and memory. Time: the least of three runs. Memory: the heap the result keeps after a collection (run with
// --pool=forks --execArgv=--expose-gc; without gc exposed, memory is not asserted). The answer must not change with size
// (the base file's own entry is the same at every size) and the cost must grow in a straight line: at 16x at most 32x
// the cost at 1x, from floors of 2 ms and 1 MB.

const AT = "2026-12-24T09:00:00.000Z";
const OUT = process.env.AUDIT_OUT;
const gc = (globalThis as { gc?: () => void }).gc;
const rows: string[] = [];
const heap = () => { gc!(); gc!(); return process.memoryUsage().heapUsed; };

type Run = { fresh?: () => unknown; run: (x: unknown) => unknown | Promise<unknown> };
/** time (least of three, each on a fresh input where the work changes its input) and retained heap of one shape */
async function cost(r: Run) {
  let least = Infinity, kept = 0;
  for (let i = 0; i < 3; i++) {
    const x = r.fresh?.();
    const t = performance.now();
    await r.run(x);
    least = Math.min(least, performance.now() - t);
  }
  if (gc) {
    const x = r.fresh?.();
    const before = heap();
    const out = await r.run(x);
    kept = Math.max(0, heap() - before);
    void out;
  }
  return { ms: least, mb: kept / 1e6 };
}
async function linear(name: string, sizes: [number, number, number], make: (n: number) => Run | Promise<Run>) {
  const at: { ms: number; mb: number }[] = [];
  for (const n of sizes) { const r = await make(n); await r.run(r.fresh?.()); at.push(await cost(r)); }
  const t = Math.max(at[2].ms, 2) / Math.max(at[0].ms, 2), m = Math.max(at[2].mb, 1) / Math.max(at[0].mb, 1);
  rows.push(`${name}\t${sizes.join("/")}\t${at.map((x) => x.ms.toFixed(1)).join("/")} ms\tx${t.toFixed(1)}\t${gc ? at.map((x) => x.mb.toFixed(1)).join("/") + " MB" : "-"}\t${gc ? "x" + m.toFixed(1) : "-"}`);
  if (OUT) fs.writeFileSync(path.join(OUT, "volume2-timings.tsv"), "shape\tsizes\ttime\ttime ratio\tretained heap\theap ratio\n" + rows.join("\n") + "\n");
  return { t, m, at };
}
const isLinear = (name: string, r: { t: number; m: number; at: { ms: number; mb: number }[] }) => {
  expect(r.t, `${name} time: ${r.at.map((x) => x.ms.toFixed(0)).join(", ")} ms`).toBeLessThanOrEqual(32);
  if (gc) expect(r.m, `${name} heap: ${r.at.map((x) => x.mb.toFixed(1)).join(", ")} MB`).toBeLessThanOrEqual(32);
};

let st: State;
const fresh = () => { setEnv({ now: () => Date.parse(AT) }); const x = seed(AT); setEnv({ fabricate: false }); return x; };
const clone = <T,>(x: T): T => structuredClone(x);
/** a file of the demo copied n times, each with its own documents */
function copies(base: State, file: string, n: number): State {
  const x: State = clone(base);
  const s0 = x.shipments.find((s) => s.id === file)!;
  for (let i = 0; i < n; i++) {
    const s: Shipment = clone(s0);
    s.id = `${file}-V${i}`;
    s.docs = s0.docs.map((d) => { const c: Doc = { ...clone(x.docs[d]), id: `${d}-V${i}`, shipment: s.id, number: `${x.docs[d].number}-V${i}` }; x.docs[c.id] = c; return c.id; });
    for (const it of s.checklist) if (it.doc) it.doc = `${it.doc}-V${i}`;
    x.shipments.push(s);
  }
  return x;
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = fresh(); });

describe("V10: a ban over 125, 500 and 2,000 open files, and its lift", () => {
  const FILE = "SF-26-0398";
  /** a ban on the base file's first goods line from its origin, as publishBan records it */
  const banned = (x: State): Measure => {
    const s = x.shipments.find((y) => y.id === FILE)!;
    const body = Object.values(x.orgs).find((o) => o.kind === "agency" || o.kind === "customs")!;
    return { id: "PM-AUDIT", org: body.id, ref: "AUDIT/1", hs: s.lines[0].hs.slice(0, 6), product: { en: "Audit goods", ar: "بضاعة" }, country: s.origin.country, action: "ban", hazard: { en: "audit", ar: "تدقيق" }, since: AT, by: "p-sila", circular: {} } as unknown as Measure;
  };
  const hit = (x: State) => x.shipments.filter((s) => s.id.startsWith(`${FILE}-V`) && s.events.some((e) => /AUDIT\/1/.test(e.action.en))).length;
  it("V10 linear: the ban's reach (measureReaches)", async () => {
    const r = await linear("ban: measureReaches", [125, 500, 2000], (n) => { const x = copies(st, FILE, n); return { fresh: () => { const y = clone(x); y.measures = [...(y.measures ?? []), banned(y)]; return y; }, run: (y) => measureReaches(y as State, null, undefined, ["PM-AUDIT"]) }; });
    isLinear("measureReaches", r);
  });
  it("V10 linear: the lift (liftReaches)", async () => {
    const r = await linear("ban: liftReaches", [31, 125, 500], (n) => {
      const x = copies(st, FILE, n); x.measures = [...(x.measures ?? []), banned(x)]; measureReaches(x, null, undefined, ["PM-AUDIT"]);
      return { fresh: () => { const y = clone(x); const m = y.measures!.find((k) => k.id === "PM-AUDIT")!; (m as { lifted?: unknown }).lifted = { at: AT, by: "p-sila", ref: "AUDIT/2" }; return y; },
        run: (y) => liftReaches(y as State, null, undefined, ["PM-AUDIT"], [], "AUDIT/2", banned(y as State).org) };
    });
    isLinear("liftReaches", r);
  });
  it("V10 the ban reaches every copy of the file at either size", () => {
    for (const n of [125, 500]) { const x = copies(st, FILE, n); x.measures = [...(x.measures ?? []), banned(x)]; measureReaches(x, null, undefined, ["PM-AUDIT"]); expect(hit(x), `${n} files`).toBe(n); }
  });
});

