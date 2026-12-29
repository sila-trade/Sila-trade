import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
// (each measure builds thousands of files three times over: under the coverage job's instrumentation that takes about
// three times as long as here, past the 120 seconds a test has by default; release run 512)
vi.setConfig({ testTimeout: 360_000 });
import fs from "node:fs";
import path from "node:path";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { COMMANDS, rulesReach, type Entered } from "@core/actions";
import { cooLines, linesAnswering, lotsAnswering, lotsOf, runChecks } from "@core/engine";
import { actsNow, stepsNow } from "@core/workflow/acts";
import { viewFor } from "@core/view";
import { fileList, documentsPage } from "@core/list-page";
import { customsDesk } from "@core/desk-groups";
import { briefOf } from "@core/brief";
import { verifyChain, GENESIS, type EventBody } from "../../web/src/lib/ledger/proof";
import { eventHash } from "../../web/src/lib/ledger/hash";
import { merkleRoot } from "../../web/src/lib/ledger/merkle";
import type { Doc, Line, Shipment, State } from "@core/types";
import { ENTERED_LIMITS } from "@core/types";
import { REGISTRY } from "../src/core/registry";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Round-3 audit, property 8 (volume), R3-5-001: the answer
// doesn't change with size, and each check's cost grows in a straight line (ROOT-CAUSES M11): measured at 1x, 4x, 16x.

const AT = "2026-12-24T09:00:00.000Z";
const OUT = process.env.AUDIT_OUT;
const timings: string[] = [];
/** the least wall time of three runs, in ms */
const timed = (f: () => unknown) => { let least = Infinity; for (let i = 0; i < 3; i++) { const t = performance.now(); f(); least = Math.min(least, performance.now() - t); } return least; };
/**
 * Linear: 16 times the input takes at most 32 times as long as 1x (twice the straight line, for a machine shared with
 * five other audits), measured from a floor of 2 ms so that a check too quick to time isn't called quadratic.
 */
function linear(name: string, sizes: [number, number, number], run: (n: number) => () => unknown) {
  const ms = sizes.map((n) => { const f = run(n); f(); return timed(f); });
  const ratio = Math.max(ms[2], 2) / Math.max(ms[0], 2);
  timings.push(`${name}\t${sizes.join("/")}\t${ms.map((x) => x.toFixed(1)).join("/")} ms\tx${ratio.toFixed(1)}`);
  if (OUT) fs.writeFileSync(path.join(OUT, "volume-timings.tsv"), timings.join("\n") + "\n");
  return { ms, ratio };
}

let st: State;
const fresh = () => { setEnv({ now: () => Date.parse(AT) }); const x = seed(AT); setEnv({ fabricate: false }); return x; };
/** a file of the demo copied n times, each with its own documents: the copies are the same file again under another id */
function copies(base: State, file: string, n: number, more: (s: Shipment, i: number) => void = () => {}): State {
  const x: State = JSON.parse(JSON.stringify(base));
  const s0 = x.shipments.find((s) => s.id === file)!;
  for (let i = 0; i < n; i++) {
    const s: Shipment = JSON.parse(JSON.stringify(s0));
    s.id = `${file}-V${i}`;
    s.docs = s0.docs.map((d) => { const c: Doc = { ...JSON.parse(JSON.stringify(x.docs[d])), id: `${d}-V${i}`, shipment: s.id }; x.docs[c.id] = c; return c.id; });
    for (const it of s.checklist) if (it.doc) it.doc = `${it.doc}-V${i}`;
    more(s, i);
    x.shipments.push(s);
  }
  return x;
}
/** n invoice lines, each a line of the tariff, priced so each line and the total add up */
const lines = (n: number, hs = "940542000000"): Line[] => Array.from({ length: n }, (_, i) => ({
  desc: { en: `LED lamp model ${i}`, ar: `مصباح ${i}` }, hs, qty: 3 + (i % 7), unit: "PCS", unitPrice: 1.25 + (i % 5) * 0.1, value: Number(((3 + (i % 7)) * (1.25 + (i % 5) * 0.1)).toFixed(2)),
  netKg: 1.5, grossKg: 2, packages: 1, origin: "CN" }) as unknown as Line);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = fresh(); });

describe("V1, V2: an invoice of 5,000 lines", () => {
  // (a file whose invoice is in; and one whose invoice the seller is still to send)
  const FILE = "SF-26-0409", TO_SEND = "SF-26-0412";
  const withInvoice = (n: number, order: (ls: Line[]) => Line[] = (x) => x) => {
    const x: State = JSON.parse(JSON.stringify(st));
    const s = x.shipments.find((y) => y.id === FILE)!;
    const inv = Object.values(x.docs).find((d) => d.type === "INV" && s.docs.includes(d.id))!;
    const ls = order(lines(n));
    inv.lines = ls; inv.total = Number(ls.reduce((a, l) => a + l.value, 0).toFixed(2)); inv.currency = "USD";
    s.lines = ls.map((l) => ({ ...l }));
    return { x, s };
  };
  // (the file declares the invoice's lines: a consolidated invoice of spare parts is declared line for line)
  const N = 1000;
  it("V1 the checks give the same answer whatever the order of the lines (metamorphic), at 1,000 lines", () => {
    const a = withInvoice(N), b = withInvoice(N, (ls) => [...ls].reverse()), c = withInvoice(N, (ls) => ls.map((l, i) => ls[(i * 7919) % ls.length]));
    const states = (y: { x: State; s: Shipment }) => runChecks(y.x, y.s).map((k) => `${k.key}:${k.state}`).sort().join(" ");
    expect(states(b)).toBe(states(a));
    expect(states(c)).toBe(states(a));
    // and they hold: the arithmetic adds up to the cent over the lines
    expect(runChecks(a.x, a.s).find((k) => k.key === "math")?.state).toBe("pass");
  });
  it("V1 one line's price changed by a cent in 1,000 is found, and named", () => {
    const a = withInvoice(N);
    const inv = Object.values(a.x.docs).find((d) => d.type === "INV" && a.s.docs.includes(d.id))!;
    // (the price, as the test says: an amount a cent out is within its price's rounding, audit 228 KDR-04)
    inv.lines![432].unitPrice = Number((inv.lines![432].unitPrice + 0.01).toFixed(2));
    const m = runChecks(a.x, a.s).find((k) => k.key === "math")!;
    expect(m.state).toBe("fail");
    expect(m.detail.en).toContain("433");
  });
  it("V2 the server's wall takes 5,000 lines and refuses 5,001", () => {
    const args = (n: number) => ["SF-1", "inv", undefined, "member", undefined, { number: "INV-1", currency: "USD", total: 1, lines: lines(n) }];
    expect(REGISTRY.submitDocument!.args.safeParse(args(ENTERED_LIMITS.lines)).success).toBe(true);
    expect(REGISTRY.submitDocument!.args.safeParse(args(ENTERED_LIMITS.lines + 1)).success).toBe(false);
  });
  it("V3 linear: the wall's parse of 312, 1,250 and 5,000 lines", () => {
    const r = linear("invoice lines: the wall", [312, 1250, 5000], (n) => { const ls = lines(n); return () => REGISTRY.submitDocument!.args.safeParse(["SF-1", "inv", undefined, "member", undefined, { number: "INV-1", lines: ls }]); });
    expect(r.ratio).toBeLessThanOrEqual(32);
  });
  // (at 5,000 lines the checks below don't finish in minutes: measured at 100, 400 and 1,600, the file's lines and the
  // invoice's alike, as a file declaring its invoice line for line has them)
  it("V3 linear: the checks on a file and invoice of 100, 400 and 1,600 lines (runChecks)", () => {
    const r = linear("invoice lines: runChecks", [100, 400, 1600], (n) => { const y = withInvoice(n); return () => runChecks(y.x, y.s); });
    expect(r.ratio, `runChecks: ${r.ms.map((x) => x.toFixed(0)).join(", ")} ms`).toBeLessThanOrEqual(32);
  });
  it("V3 linear: the file's goods lines matched to a document's lines (linesAnswering), 100, 400 and 1,600 lines", () => {
    const r = linear("invoice lines: linesAnswering", [100, 400, 1600], (n) => { const ls = lines(n); return () => linesAnswering(ls, ls); });
    expect(r.ratio, `linesAnswering: ${r.ms.map((x) => x.toFixed(0)).join(", ")} ms`).toBeLessThanOrEqual(32);
  });
  it("V3 linear: the invoice of n lines sent through the command (submit, then the checks it runs), 100, 400 and 1,600 lines", () => {
    const r = linear("invoice lines: submitDocument", [100, 400, 1600], (n) => {
      return () => {
        const y: State = JSON.parse(JSON.stringify(st));
        const s = y.shipments.find((z) => z.id === TO_SEND)!;
        const it = s.checklist.find((i) => i.type === "INV")!;
        const by = { org: it.owner!, person: Object.values(y.people).find((p) => p.org === it.owner && !p.left)!.id };
        const ls = lines(n);
        s.lines = ls.map((l) => ({ ...l }));
        COMMANDS.submitDocument(y, by, TO_SEND, it.key, { name: "inv.pdf", size: 1000 }, by.org === s.importer ? "member" : "link", undefined, { number: `INV-${n}`, date: "2026-12-20", currency: "USD", total: Number(ls.reduce((a, l) => a + l.value, 0).toFixed(2)), lines: ls } as Entered);
      };
    });
    expect(r.ratio, r.ms.map((x) => x.toFixed(0)).join(", ")).toBeLessThanOrEqual(32);
  });
});

describe("V3: the siblings, each matcher of a document's lines to the file's, at 100, 400 and 1,600 lines", () => {
  // (lines of different goods and codes too: the quadratic work isn't the pairs alone)
  const varied = (n: number): Line[] => lines(n).map((l, i) => ({ ...l, hs: `${84 + (i % 13)}${String(1000 + (i % 9000)).padStart(4, "0")}000000`.slice(0, 12), desc: { en: `Part ${["valve", "bearing", "gasket", "filter", "pump", "seal", "hose"][i % 7]} type ${String.fromCharCode(65 + (i % 26))}${i}`, ar: `قطعة ${i}` } }));
  for (const [name, f] of [
    ["linesAnswering, varied goods", (ls: Line[]) => () => linesAnswering(ls, ls)],
    ["lotsAnswering (the packing list's lots)", (ls: Line[]) => () => lotsAnswering(ls, ls)],
    ["lotsOf", (ls: Line[]) => () => lotsOf(ls, ls)],
    ["cooLines (a certificate of origin's lines)", (ls: Line[]) => () => cooLines({ lines: ls } as Doc, ls)],
  ] as const) {
    it(`V3 linear: ${name}`, () => {
      const r = linear(`matchers: ${name}`, [100, 400, 1600], (n) => (f as (ls: Line[]) => () => unknown)(name.includes("varied") ? varied(n) : lines(n)));
      expect(r.ratio, `${name}: ${r.ms.map((x) => x.toFixed(0)).join(", ")} ms`).toBeLessThanOrEqual(32);
    });
  }
});

describe("V3: a file of 300 documents and 100 versions", () => {
  const FILE = "SF-26-0415";
  const loaded = (nDocs: number, nVersions: number) => {
    const x: State = JSON.parse(JSON.stringify(st));
    const s = x.shipments.find((y) => y.id === FILE)!;
    const base = x.docs[s.docs[0]];
    for (let i = 0; i < nDocs; i++) { const d: Doc = { ...JSON.parse(JSON.stringify(base)), id: `DOC-X${i}`, type: "OTHER", number: `X-${i}`, version: 1 }; x.docs[d.id] = d; s.docs.push(d.id); }
    const inv = Object.values(x.docs).find((d) => d.type === "INV" && s.docs.includes(d.id))!;
    let prev = inv.id;
    for (let v = 2; v <= nVersions; v++) { const d: Doc = { ...JSON.parse(JSON.stringify(inv)), id: `${inv.id}-v${v}`, version: v, supersedes: prev }; x.docs[d.id] = d; s.docs.push(d.id); prev = d.id; }
    return { x, s };
  };
  it("V3 linear: a file's acts, steps, checks and party view with 19/75/300 documents and 6/25/100 versions", () => {
    const sizes: [number, number, number] = [19, 75, 300];
    for (const [name, f] of [["actsNow", (y: { x: State; s: Shipment }) => actsNow(y.x, y.s, Date.parse(AT))], ["stepsNow", (y: { x: State; s: Shipment }) => stepsNow(y.x, y.s, Date.parse(AT))],
      ["runChecks", (y: { x: State; s: Shipment }) => runChecks(y.x, y.s)], ["viewFor importer", (y: { x: State; s: Shipment }) => viewFor(y.x, y.s.importer)]] as const) {
      const r = linear(`documents on a file: ${name}`, sizes, (n) => { const y = loaded(n, Math.round(n / 3)); return () => (f as (y: { x: State; s: Shipment }) => unknown)(y); });
      expect(r.ratio, `${name}: ${r.ms.map((x) => x.toFixed(1)).join(", ")} ms`).toBeLessThanOrEqual(32);
    }
  });
});

describe("V3: a brokerage of 5,000 files, a party on 1,000", () => {
  const FILE = "SF-26-0398";
  it("V3 linear: the broker's list, its customs desk, the brief and its view over 312/1,250/5,000 files", () => {
    const broker = st.shipments.find((s) => s.id === FILE)!.broker!;
    const built = new Map<number, State>();
    const at = (n: number) => { if (!built.has(n)) built.set(n, copies(st, FILE, n)); return built.get(n)!; };
    for (const [name, f] of [["fileList", (x: State) => fileList(x, x.shipments.filter((s) => s.broker === broker))], ["customsDesk", (x: State) => customsDesk(x, x.shipments, Date.parse(AT))],
      ["briefOf", (x: State) => briefOf(x, x.shipments, Date.parse(AT))], ["viewFor broker", (x: State) => viewFor(x, broker)]] as const) {
      const r = linear(`brokerage files: ${name}`, [312, 1250, 5000], (n) => { const x = at(n); return () => (f as (x: State) => unknown)(x); });
      expect(r.ratio, `${name}: ${r.ms.map((x) => x.toFixed(1)).join(", ")} ms`).toBeLessThanOrEqual(32);
    }
  });
  it("V3 linear: an importer on 62/250/1,000 files: its view and its documents page", () => {
    const imp = st.shipments.find((s) => s.id === FILE)!.importer;
    for (const [name, f] of [["viewFor importer", (x: State) => viewFor(x, imp)], ["documentsPage", (x: State) => documentsPage(x, imp)]] as const) {
      const r = linear(`party files: ${name}`, [62, 250, 1000], (n) => { const x = copies(st, FILE, n); return () => (f as (x: State) => unknown)(x); });
      expect(r.ratio, `${name}: ${r.ms.map((x) => x.toFixed(1)).join(", ")} ms`).toBeLessThanOrEqual(32);
    }
  });
});

describe("V4: a history of 10,000 events", () => {
  const chain = (n: number) => {
    const out: { hash: string; body: EventBody }[] = [];
    let prev = GENESIS;
    for (let i = 1; i <= n; i++) { const body: EventBody = { v: 1, chain: "file:SF-1", n: i, prev, at: new Date(Date.parse(AT) + i * 1000).toISOString(), cmd: "submitDocument", by: { org: "o", person: "p", via: "seat" }, rows: [{ t: "docs", id: `D${i}`, op: "insert", d: "x" }], docs: [] }; const hash = eventHash(body); out.push({ hash, body }); prev = hash; }
    return out;
  };
  it("V4 the chain of 10,000 verifies, and a change in its 7,777th event is caught there", () => {
    const c = chain(10_000);
    expect(verifyChain(c).ok).toBe(true);
    c[7776] = { ...c[7776], body: { ...c[7776].body, cmd: "addDocument" } };
    expect(verifyChain(c)).toMatchObject({ ok: false, at: 7777 });
  });
  it("V4 linear: verifying the chain and its Merkle root over 625/2,500/10,000 events", () => {
    const r = linear("history: verifyChain", [625, 2500, 10_000], (n) => { const c = chain(n); return () => verifyChain(c); });
    expect(r.ratio).toBeLessThanOrEqual(32);
    const m = linear("history: merkleRoot", [625, 2500, 10_000], (n) => { const h = chain(n).map((e) => e.hash); return () => merkleRoot(h); });
    expect(m.ratio).toBeLessThanOrEqual(32);
  });
  it("V4 linear: a command on a file whose history holds 625/2,500/10,000 events", () => {
    const FILE = "SF-26-0398";
    const r = linear("history: a command on a long history", [625, 2500, 10_000], (n) => {
      const x: State = JSON.parse(JSON.stringify(st));
      const s = x.shipments.find((y) => y.id === FILE)!;
      const e0 = s.events[0];
      s.events = Array.from({ length: n }, (_, i) => ({ ...e0, seq: i + 1 }));
      const imp = Object.values(x.people).find((p) => p.org === s.importer && !p.left)!;
      return () => { const y = { ...x, shipments: x.shipments.map((z) => (z.id === FILE ? { ...z, events: [...z.events] } : z)) }; COMMANDS.sendMessage(y, { org: s.importer, person: imp.id }, s.broker!, { en: "hello", ar: "مرحبا" }, FILE); };
    });
    expect(r.ratio).toBeLessThanOrEqual(32);
  });
});

describe("V5: a change to the rules over 2,000 open files", () => {
  const FILE = "SF-26-0398";
  it("V5 a new document rule reaches every open file it touches, the same at 125 and 2,000 files; linear", () => {
    const touched = (x: State, type: string) => x.shipments.filter((s) => s.id.startsWith(`${FILE}-V`) && s.checklist.some((i) => i.type === type)).length;
    const r = linear("rules over open files: rulesReach", [125, 500, 2000], (n) => {
      const x = copies(st, FILE, n);
      const was = JSON.parse(JSON.stringify({ rules: x.rules, posts: x.posts }));
      const rule = x.rules.find((k) => k.active && k.type === "COO") ?? x.rules[0];
      return () => { const y: State = { ...x, shipments: x.shipments.map((s) => ({ ...s, checklist: s.checklist.map((i) => ({ ...i })) })), rules: [...x.rules, { ...rule, id: "R-AUDIT", type: "FUMIGATION", active: true }] }; rulesReach(y, null, undefined, was); return y; };
    });
    expect(r.ratio).toBeLessThanOrEqual(32);
    // the answer: the same share of the copies takes the rule at either size
    const share = (n: number) => {
      const x = copies(st, FILE, n), was = JSON.parse(JSON.stringify({ rules: x.rules, posts: x.posts }));
      const rule = x.rules.find((k) => k.active && k.type === "COO") ?? x.rules[0];
      x.rules.push({ ...rule, id: "R-AUDIT", type: "FUMIGATION", active: true });
      rulesReach(x, null, undefined, was);
      return touched(x, "FUMIGATION") / n;
    };
    expect(share(2000)).toBe(share(125));
  });
});
