import fs from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { invoiceCurrency, isDeclared, isReleased, measureCovers, measuresOn } from "@core/engine";
import { clock } from "@core/env";
import { sheetDuty } from "@core/filing";
import { ANTI_DUMPING, type AntiDumping } from "@core/regulation/antidumping";
import { atRates } from "@core/tariff";
import type { Shipment, State } from "@core/types";
import { kwDay } from "../../../web/src/lib/format";

// Audit round 3, agent 2, property 12 over the generated walks (invariants.md I-22 to I-31). The walks are
// journeys.test.ts's own, run unchanged: every command they take is a step, and after each step a rule change is made on
// a copy of the state, never on the walk's own, and checked there:
// - it reaches each file it touches that is still open, once, and no other;
// - it never rewrites what was decided on a file before (a file released or cancelled; a declaration approved or filed);
// - the core (the command reaching every file in memory) and the server (the command on its own, then its page job over
//   the files ops/pages.ts selects, server/src/core/hooks.ts) leave every file the same.
// The kinds of change rotate step by step, so every kind is made at steps all through every walk. What breaks an
// invariant is counted by kind and invariant, with its first case, and asserted at the end.
//
// Run: cd server && nice -n 10 env SILA_WALKS=quick npx vitest run test/audit-r3-2/replay.test.ts --maxWorkers=2
// (SILA_FOCUS='[{"pay":"open","pace":"as-told"}]' for one walk; R3_REPLAY_OUT=<file> writes the tally as JSON)

type Kind = "ban" | "lift" | "regional-lift" | "withdraw" | "rule-added" | "rule-ended" | "ad-start" | "ad-end" | "rate" | "post-notice";
const KINDS: Kind[] = ["ban", "lift", "regional-lift", "withdraw", "rule-added", "rule-ended", "ad-start", "ad-end", "rate", "post-notice"];
type Tally = Record<string, { n: number; first: string }>;
const broke: Tally = {};
const made: Record<Kind, number> = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<Kind, number>;
const skipped: Record<string, number> = {};
let steps = 0;
let current: { st: State; args: unknown[]; name: string } | undefined;
const breach = (kind: Kind, inv: string, where: string) => {
  const k = `${kind} | ${inv}`;
  if (!broke[k] && process.env.R3_REPLAY_STATES && current) fs.writeFileSync(`${process.env.R3_REPLAY_STATES}/${kind}-${Object.keys(broke).length}.json`, JSON.stringify({ kind, inv, where, name: current.name, args: current.args, now: clock(), st: current.st }));
  broke[k] ??= { n: 0, first: where }; broke[k].n++;
};

const SILA = { org: "sila", person: "p-mariam" }, ADMIN = { org: "sila", person: "p-omar" };
const clone = (st: State): State => structuredClone(st);
const UNRELEASED = (s: Shipment) => !s.cancelled && s.declaration.state !== "released" && !s.declaration.release;
const UNDECLARED = (s: Shipment) => !s.cancelled && !["approved", "filed", "audited", "released"].includes(s.declaration.state);
const closed = (s: Shipment) => !!s.cancelled || isReleased(s);
/** What was decided on a file: kept as it was by any rule change once the file is released or cancelled. */
const decided = (s: Shipment) => JSON.stringify({ checks: s.checks, declaration: s.declaration, wentAhead: s.wentAhead ?? [], caught: s.caught ?? {}, checklist: s.checklist });
/** What a file is, as its parties see it: the history, the checks, the checklist; and the notices about it. */
const face = (st: State, s: Shipment) => JSON.stringify({
  ev: s.events.map((e) => e.action.en), checks: s.checks.map((c) => `${c.key}:${c.state}`), rows: s.checklist.map((i) => `${i.type}:${i.state}:${(i.rule ?? "").replace(/^R-.*/, "R-*")}`),
  told: st.notices.filter((n) => n.href.includes(s.id) || n.title.en.includes(s.id)).map((n) => `${n.org}:${n.title.en}`).sort(),
});
const heard = (s: Shipment, ref: string, from = 0) => s.events.slice(from).filter((e) => e.action.en.includes(ref)).length;

/** The server's way: the command with no file loaded, then the page job over the files `where` selects, each a command
 * (server/src/core/registry.ts measureReaches, liftReaches, withdrawReaches, rulesReach), run as the core runs every command. */
function serverWay(st: State, run: (x: State) => unknown, reach: (x: State, ids: string[], out: unknown) => void, where: (s: Shipment) => boolean) {
  const files = st.shipments;
  st.shipments = [];
  let out: unknown;
  try { out = run(st); } finally { st.shipments = files; }
  const ids = files.filter(where).map((s) => s.id);
  if (ids.length) reach(st, ids, out);
  return out;
}
/** Core against server: every file the same after the change made each way. */
function agree(kind: Kind, a: State, b: State, where: string) {
  for (const s of a.shipments) {
    const t = b.shipments.find((x) => x.id === s.id);
    if (!t) continue;
    if (face(a, s) !== face(b, t)) {
      const x = JSON.parse(face(a, s)) as Record<string, string[]>, y = JSON.parse(face(b, t)) as Record<string, string[]>;
      const diff = Object.keys(x).filter((key) => JSON.stringify(x[key]) !== JSON.stringify(y[key])).map((key) => `${key}: core [${x[key].filter((v) => !y[key].includes(v)).join("; ")}] server [${y[key].filter((v) => !x[key].includes(v)).join("; ")}]`).join(" / ");
      breach(kind, "core and server leave the file differently", `${where}: ${s.id} (${s.declaration.state}${s.declaration.release ? ", released" : ""}${s.cancelled ? ", cancelled" : ""}) ${diff}`.slice(0, 600));
    }
  }
}

/** The file the step was about: the one the command named, else the newest. */
function fileOf(st: State, args: unknown[]): Shipment | undefined {
  const id = args.find((x) => typeof x === "string" && st.shipments.some((s) => s.id === x)) as string | undefined;
  return id ? st.shipments.find((s) => s.id === id) : st.shipments.at(-1);
}
const codeOf = (s: Shipment) => { const l = s.lines.find((x) => (x.hs ?? "").replace(/\D/g, "").length >= 6); return l ? { hs: l.hs.replace(/\D/g, "").slice(0, 6), country: l.origin || s.origin.country } : undefined; };
const BAN = (hs: string, country: string, ref: string, extra: Record<string, unknown> = {}) => ({ body: "kgac", ref, issued: new Date(clock()).toISOString(), product: { en: "Goods under audit", ar: "بضائع قيد التدقيق" },
  hazard: { en: "an audit replay", ar: "إعادة تدقيق" }, hs: [hs], countries: [country], ...extra });

const RAW = Object.fromEntries(Object.entries(COMMANDS)) as Record<string, (...a: unknown[]) => unknown>;
const C = RAW as unknown as typeof COMMANDS;

/** One change, made on a copy of the walk's state after a step, and checked. */
function replay(kind: Kind, st0: State, args: unknown[], where: string) {
  const f = fileOf(st0, args);
  const code = f ? codeOf(f) : undefined;
  const at = `${where} [${kind}]`;
  const covered = (st: State, ids: string[]) => st.shipments.filter((s) => (st.measures ?? []).some((m) => ids.includes(m.id) && measureCovers(st, s, m)));
  switch (kind) {
    case "ban": {
      if (!code) { skipped[`${kind}: no code`] = (skipped[`${kind}: no code`] ?? 0) + 1; return; }
      const a = clone(st0), was = new Map(a.shipments.map((s) => [s.id, { n: s.events.length, d: decided(s) }]));
      const ids = C.publishBan(a, SILA, BAN(code.hs, code.country, "R3-B-1")) as string[];
      for (const s of covered(a, ids)) {
        const w = was.get(s.id)!, n = heard(s, "R3-B-1", w.n);
        if (UNRELEASED(s) && n !== 1) breach(kind, "an open file it covers hears it once", `${at}: ${s.id} heard ${n} (${s.declaration.state})`);
        if (!UNRELEASED(s) && n !== 0) breach(kind, "a released or cancelled file hears nothing", `${at}: ${s.id} heard ${n}`);
        if (closed(s) && decided(s) !== w.d) breach(kind, "a released or cancelled file keeps what was decided", `${at}: ${s.id}`);
      }
      const b = clone(st0);
      serverWay(b, (x) => C.publishBan(x, SILA, BAN(code.hs, code.country, "R3-B-1")), (x, pids, out) => C.measureReaches(x, null, pids, out as string[]), UNRELEASED);
      agree(kind, a, b, at);
      break;
    }
    case "lift": case "withdraw": case "regional-lift": {
      if (!code) { skipped[`${kind}: no code`] = (skipped[`${kind}: no code`] ?? 0) + 1; return; }
      const regional = kind === "regional-lift";
      const base = clone(st0);
      const extra = regional ? { regions: [{ en: "North District", ar: "المنطقة الشمالية" }, { en: "South District", ar: "المنطقة الجنوبية" }], countries: [code.country] } : {};
      const ids = C.publishBan(base, SILA, BAN(code.hs, code.country, "R3-B-2", extra)) as string[];
      const reached = new Set(covered(base, ids).filter((s) => heard(s, "R3-B-2") > 0).map((s) => s.id));
      const was = new Map(base.shipments.map((s) => [s.id, { n: s.events.length, d: decided(s), pre: decided(st0.shipments.find((x) => x.id === s.id) ?? s) }]));
      const a = clone(base), b = clone(base);
      const change = (x: State) => kind === "withdraw" ? C.withdrawMeasure(x, SILA, { body: "kgac", ref: "R3-B-2", why: "Entered on the wrong goods" })
        : C.liftBan(x, SILA, { body: "kgac", lifts: ["R3-B-2"], ref: "R3-L-2", issued: new Date(clock()).toISOString(), ...(regional ? { countries: [code.country], regions: [{ en: "North District", ar: "المنطقة الشمالية" }] } : {}) });
      change(a);
      const word = kind === "withdraw" ? "R3-B-2" : "R3-L-2";
      for (const s of a.shipments.filter((x) => reached.has(x.id) || was.has(x.id))) {
        const w = was.get(s.id); if (!w) continue;
        const n = s.events.slice(w.n).filter((e) => e.action.en.includes(word) || (kind === "withdraw" && /withdr/i.test(e.action.en))).length;
        if (regional) {
          if (reached.has(s.id) && n !== 0) breach(kind, "a file the rest of the ban still reaches hears nothing", `${at}: ${s.id} heard ${n}`);
          if (reached.has(s.id) && !measuresOn(a, s).some((m) => m.ref === "R3-B-2" && (m.regions ?? []).some((r) => r.en === "South District") && !(m.regions ?? []).some((r) => r.en === "North District")))
            breach(kind, "the ban stays on the regions the lift leaves", `${at}: ${s.id}`);
        } else if (reached.has(s.id) && UNRELEASED(s) && n !== 1) breach(kind, "every file the ban reached and still open hears it once", `${at}: ${s.id} heard ${n} (${s.declaration.state})`);
        if (closed(s) && decided(s) !== w.d) breach(kind, "a released or cancelled file keeps what was decided", `${at}: ${s.id} (${s.declaration.state}${s.cancelled ? ", cancelled" : ""})`);
      }
      // the server: the change with no file loaded, then its page job over the unreleased files
      serverWay(b, (x) => change(x), (x, pids, o) => {
        if (kind === "withdraw") {
          const gone = (base.measures ?? []).filter((m) => m.org === "kgac" && m.ref === "R3-B-2" && !m.lifted).map((m) => ({ hs: m.hs, ...(m.country ? { country: m.country } : {}) }));
          C.withdrawReaches(x, null, pids, gone, "kgac", "R3-B-2", "Entered on the wrong goods");
        } else { const r = o as { lifted: string[]; kept: string[] }; C.liftReaches(x, null, pids, r.lifted, r.kept, "R3-L-2", "kgac"); }
      }, UNRELEASED);
      agree(kind, a, b, at);
      break;
    }
    case "rule-added": case "rule-ended": {
      const a = clone(st0);
      let ruleId: string | undefined;
      const rule = { layer: "goods" as const, type: "SDS" as const, owner: "exporter" as const, due: "before_shipping" as const, when: {}, source: { en: "Audit", ar: "تدقيق" }, note: { en: "Audit", ar: "تدقيق" } };
      if (kind === "rule-ended") {
        // a rule the step's file asks, nothing sent for it yet
        ruleId = f?.checklist.find((i) => i.addedBy === "rules" && !i.doc && i.rule && st0.rules.some((r) => r.id === i.rule && r.active && r.layer !== "baseline"))?.rule;
        if (!ruleId) { skipped[`${kind}: no open rule row`] = (skipped[`${kind}: no open rule row`] ?? 0) + 1; return; }
      }
      const was = new Map(a.shipments.map((s) => [s.id, { d: decided(s), rows: JSON.stringify(s.checklist) }]));
      const change = (x: State) => kind === "rule-added" ? C.addRule(x, ADMIN, rule) : C.toggleRule(x, ADMIN, ruleId!, false);
      change(a);
      const added = kind === "rule-added" ? a.rules.at(-1)!.id : ruleId!;
      for (const s of a.shipments) {
        const w = was.get(s.id); if (!w) continue;
        if (!UNDECLARED(s) && JSON.stringify(s.checklist) !== w.rows) breach(kind, "a declared or cancelled file's checklist stays as it was", `${at}: ${s.id} (${s.declaration.state})`);
        if (closed(s) && decided(s) !== w.d) breach(kind, "a released or cancelled file keeps what was decided", `${at}: ${s.id}`);
        if (kind === "rule-added" && UNDECLARED(s) && !s.checklist.some((i) => i.rule === added)) breach(kind, "every file still being prepared takes the new rule", `${at}: ${s.id} (${s.declaration.state})`);
        if (kind === "rule-ended" && UNDECLARED(s) && s.checklist.some((i) => i.rule === added && !i.doc && i.addedBy === "rules")) breach(kind, "the ended rule's unsent row leaves the files still being prepared", `${at}: ${s.id}`);
      }
      const b = clone(st0), wasRules = JSON.parse(JSON.stringify({ rules: b.rules, posts: b.posts }));
      serverWay(b, change, (x, pids) => C.rulesReach(x, null, pids, wasRules), UNDECLARED);
      agree(kind, a, b, at);
      break;
    }
    case "ad-start": case "ad-end": {
      if (!code || !f) { skipped[`${kind}: no code`] = (skipped[`${kind}: no code`] ?? 0) + 1; return; }
      const today = kwDay(clock()), day = (n: number) => new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
      // a measure starting today, or one that ended yesterday, on the step's goods and origin, at 10%
      const m: AntiDumping = { law: "kgac-instr-16-2025", goods: { en: "Audit goods", ar: "بضائع التدقيق" }, hs: [code.hs], from: kind === "ad-start" ? today : day(-400), ...(kind === "ad-end" ? { until: day(-1) } : {}),
        origins: { [code.country]: { named: [], others: 10 } } };
      const before = new Map(st0.shipments.map((s) => [s.id, adOn(st0, s)]));
      ANTI_DUMPING.unshift(m);
      try {
        for (const s of st0.shipments) {
          if (!s.lines.some((l) => l.hs.replace(/\D/g, "").startsWith(code.hs))) continue;
          const now = adOn(st0, s), was = before.get(s.id)!;
          if (now < 0 || was < 0 || !hasValue(st0, s) || s.cancelled) continue;
          const dayOf = kwDay(s.declaration.filedAt ?? s.declaration.approvedAt ?? clock());
          const inForce = dayOf >= m.from && (!m.until || dayOf <= m.until);
          if (isDeclared(s) && inForce && !(now > was)) breach(kind, "a declaration registered while the duty was in force carries it", `${at}: ${s.id} (${s.declaration.state}, declared ${dayOf})`);
          if (isDeclared(s) && !inForce && now !== was) breach(kind, "a declaration registered outside the duty's days doesn't carry it", `${at}: ${s.id} (${s.declaration.state}, declared ${dayOf})`);
          if (!isDeclared(s) && inForce && !(now > was)) breach(kind, "a file still being prepared takes the duty in force today", `${at}: ${s.id} had ${was}, has ${now}`);
          if (!isDeclared(s) && !inForce && now !== was) breach(kind, "a file still being prepared takes no duty that has ended", `${at}: ${s.id} had ${was}, has ${now}`);
        }
      } finally { ANTI_DUMPING.splice(ANTI_DUMPING.indexOf(m), 1); }
      break;
    }
    case "rate": {
      // the step's currency at a rate, then 25% higher: a declaration keeps the rates it was approved or filed at
      // (filing.ts sheetDuty at the declaration's kept rates; customs converts at the registration day's rate)
      const cur = f ? invoiceCurrency(st0, f) : "USD", table = (r: number) => ({ kwd: { USD: 0.307, EUR: 0.335, GBP: 0.39, SAR: 0.0818, AED: 0.0836, CNY: 0.0425, [cur]: r }, date: kwDay(clock()), source: "Audit replay" });
      const base = cur === "USD" ? 0.307 : 0.1;
      const before = new Map(st0.shipments.map((s) => [s.id, atRates(table(base), () => cifOf(st0, s))]));
      for (const s of st0.shipments) {
        const was = before.get(s.id), now = atRates(table(base * 1.25), () => cifOf(st0, s));
        if (was === undefined || now === undefined || s.cancelled) continue;
        if (isDeclared(s) && now !== was) breach(kind, "a declaration approved or filed keeps the rates it was made at", `${at}: ${s.id} (${s.declaration.state}${s.declaration.rates?.date ? `, rates kept ${s.declaration.rates.date}` : ", no rates kept"}) ${was} -> ${now}`);
        if (!isDeclared(s) && now === was && invoiceCurrency(st0, s) === cur) breach(kind, "a file still being prepared takes the new rate", `${at}: ${s.id}`);
      }
      break;
    }
    case "post-notice": {
      if (!f) return;
      const head = Object.values(st0.people).find((p) => p.post === f.post && p.admin && !p.left);
      if (!head) { skipped[`${kind}: no head at ${f.post}`] = (skipped[`${kind}: no head at ${f.post}`] ?? 0) + 1; return; }
      const a = clone(st0), was = new Map(a.shipments.map((s) => [s.id, { d: decided(s), n: s.postNotice, rows: JSON.stringify(s.checklist.map((i) => i.dueAt)) }]));
      const notice = (st0.posts[f.post]?.notice ?? 0) === 9 ? 8 : 9;
      C.setPostConfig(a, { org: head.org, person: head.id }, f.post, { notice });
      for (const s of a.shipments) {
        const w = was.get(s.id)!;
        if (s.post === f.post && UNDECLARED(s) && s.postNotice !== notice) breach(kind, "every file at the post still being prepared keeps to the new notice", `${at}: ${s.id}`);
        if (!UNDECLARED(s) && (s.postNotice !== w.n || JSON.stringify(s.checklist.map((i) => i.dueAt)) !== w.rows)) breach(kind, "a declared or cancelled file stays as it was", `${at}: ${s.id}`);
        if (closed(s) && decided(s) !== w.d) breach(kind, "a released or cancelled file keeps what was decided", `${at}: ${s.id}`);
      }
      break;
    }
  }
  made[kind]++;
}
/** The anti-dumping duty a file's sheet counts, as the declaration sheet states it. */
function adOn(st: State, s: Shipment): number { try { return sheetDuty(st, s).antiDumpingKwd ?? 0; } catch { return -1; } }
function hasValue(st: State, s: Shipment) { try { return sheetDuty(st, s).each.some((x) => x.cifKwd > 0); } catch { return false; } }
function cifOf(st: State, s: Shipment): number | undefined { try { const d = sheetDuty(st, s); return d.cifKwd || undefined; } catch { return undefined; } }

// every command the walks take, wrapped: the command first, then one change replayed on a copy of the state
let inside = 0, k = 0;
for (const [name, fn] of Object.entries(RAW)) {
  (COMMANDS as unknown as Record<string, unknown>)[name] = (...a: unknown[]) => {
    if (inside) return fn(...a);
    inside++;
    let out: unknown;
    try { out = fn(...a); } finally { inside--; }
    const st = a[0] as State;
    if (st && Array.isArray(st.shipments) && st.shipments.length) {
      steps++;
      const kind = KINDS[k++ % KINDS.length];
      inside++;
      current = { st, args: a.slice(2), name };
      try { replay(kind, st, a.slice(2), `step ${steps}, after ${name}`); } catch (e) { const why = `${kind}: refused ${(e as { code?: string }).code ?? (e as Error).message}`.slice(0, 120); skipped[why] = (skipped[why] ?? 0) + 1; }
      finally { inside--; }
    }
    return out;
  };
}

// (a share of the walks, as the share files beside journeys.test.ts set it: R3_PART="turns:1/8", "pairs:2/6")
if (process.env.R3_PART) (globalThis as { journeys?: string }).journeys = process.env.R3_PART;
await import("../journeys.test");

describe("a rule change replayed at every step of the walks (I-22 to I-31)", () => {
  afterAll(() => { if (process.env.R3_REPLAY_OUT) fs.writeFileSync(process.env.R3_REPLAY_OUT, JSON.stringify({ steps, made, skipped, broke }, null, 1)); });
  it("was made at steps of the walks", () => expect(steps).toBeGreaterThan(0));
  // (open: R3-2-015, a declaration made while no rate table is loaded keeps none; the walks load none)
  // (the rate kind with no table on the server: R3-2-015, set aside by the owner, 24 December 2026)
  for (const kind of KINDS.filter((k) => k !== "rate")) it(`${kind}: reaches each open file once, rewrites nothing decided, the core and the server agree`, () => {
    const mine = Object.fromEntries(Object.entries(broke).filter(([x]) => x.startsWith(`${kind} |`)));
    expect(mine).toEqual({});
  });
});
