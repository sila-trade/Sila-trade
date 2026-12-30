import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { COMMANDS, type Entered } from "@core/actions";
import { runChecks } from "@core/engine";
import { flagsOnFile } from "@core/open";
import { packedLines } from "@core/filing";
import type { State } from "@core/types";
import { REGISTRY } from "../src/core/registry";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Round-3 audit, property 10 (bad and contradictory input). Invariants I1 to I14 (scratchpad
// audit-r3/5/invariants.md). Each mutation of a document's details, one field at a time, sent the way the seller sends
// it (the server's wall, then the command): it must be refused with its reason, or flagged by a check, never taken
// silently. A mutation that means the same thing (Arabic digits, a lower-case code) must give the same answer as the
// original.

const AT = "2026-12-24T09:00:00.000Z";
const OUT = process.env.AUDIT_OUT;
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
/** the demo's file made clean: its goods lines each a line of Kuwait's tariff, 100 pieces of each, so that no problem the
 *  demo plants on it hides one a mutation makes */
const start = () => { resetEnv(); installServerEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); setEnv({ fabricate: false });
  const s = file(); s.lines = s.lines.map((l) => ({ ...l, hs: "940542000000", qty: 100, unit: "PCE", origin: "CN" })); };
beforeEach(start);

const ownerOf = (type: string) => { const it = file().checklist.find((i) => i.type === type)!; return { it, by: { org: it.owner!, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id } }; };
/** the seller's invoice and packing list for the file as it opened: 100 of each line at 10 a piece, 100 kg net, 110 gross */
const goods = () => file().lines.map((l) => ({ desc: l.desc ?? { en: "Goods", ar: "بضاعة" }, hs: l.hs, qty: 100, unit: "PCE", unitPrice: 10, value: 1000, netKg: 100, grossKg: 110, packages: 10, origin: l.origin ?? file().origin.country }));
const invoice = (): Entered => { const ls = goods(); return { originCertified: true, number: "INV-2026-881", date: "2026-12-20", currency: "USD", incoterm: file().incoterm, lines: ls, total: ls.reduce((a, l) => a + l.value, 0), grossKg: 110 * ls.length, netKg: 100 * ls.length, packages: 10 * ls.length } as Entered; };
const packing = (): Entered => { const ls = goods(); return { number: "PL-2026-881", date: "2026-12-20", lines: ls, grossKg: 110 * ls.length, netKg: 100 * ls.length, packages: 10 * ls.length } as Entered; };

type Outcome = { at: "wall" | "command" | "flagged" | "same" | "taken"; why: string };
/** what the file says after the documents: its checks, the items' states and the flags */
const said = () => {
  const s = file();
  return JSON.stringify({ checks: runChecks(st, s).map((c) => [c.key, c.state, c.state === "pass" ? "" : c.detail?.en]).sort(), stored: (s.checks ?? []).map((c) => [c.key, c.state]).sort(), items: s.checklist.map((i) => [i.type, i.state]), flags: flagsOnFile(st, s).map((f) => [f.check.key, f.kind]).sort() });
};
/** send the invoice then the packing list, as their owner sends them through the server's wall */
function send(inv: Entered, pl: Entered): Outcome {
  for (const [type, e] of [["INV", inv], ["PL", pl]] as const) {
    if (!file().checklist.some((i) => i.type === type && i.state === "to_submit")) return { at: "taken", why: `no ${type} asked after the invoice` };
    const { it, by } = ownerOf(type);
    const args = [FILE, it.key, { name: `${type}.pdf`, size: 1000 }, by.org === file().importer ? "member" : "link", undefined, e];
    const wall = REGISTRY.submitDocument!.args.safeParse(args);
    if (!wall.success) return { at: "wall", why: wall.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ").slice(0, 160) };
    try { COMMANDS.submitDocument(st, by, FILE, it.key, { name: `${type}.pdf`, size: 1000 }, by.org === file().importer ? "member" : "link", undefined, wall.data[5] as Entered); }
    catch (e) { return { at: "command", why: String((e as { code?: string }).code ?? (e as Error).message).slice(0, 160) }; }
  }
  return { at: "taken", why: "" };
}

const BASE = () => { const x = send(invoice(), packing()); if (x.at !== "taken") throw new Error(`the unmutated documents are refused: ${x.why}`); return said(); };
/** each mutation: what it changes, and whether it means the same as the original ("same") or is wrong ("bad") */
type Mut = { name: string; inv?: (e: Entered) => Entered; pl?: (e: Entered) => Entered; kind: "same" | "bad" | "open" };
const line0 = (e: Entered, f: (l: NonNullable<Entered["lines"]>[number]) => object) => ({ ...e, lines: e.lines!.map((l, i) => (i ? l : { ...l, ...f(l) })) }) as Entered;
const MUTATIONS: Mut[] = [
  // I3 currency
  { name: "I3 invoice in a currency not on ISO 4217 (XYZ)", inv: (e) => ({ ...e, currency: "XYZ" }), kind: "bad" },
  { name: "I3 invoice currency in lower case (usd)", inv: (e) => ({ ...e, currency: "usd" }), kind: "same" },
  // I6 figures
  { name: "I6 a negative total", inv: (e) => ({ ...e, total: -1000 }), kind: "bad" },
  { name: "I6 a total that is not a number", inv: (e) => ({ ...e, total: Number.NaN }), kind: "bad" },
  { name: "I6 an infinite quantity", inv: (e) => line0(e, () => ({ qty: Number.POSITIVE_INFINITY })), kind: "bad" },
  { name: "I6 a total above the largest amount", inv: (e) => ({ ...e, total: 1e13 }), kind: "bad" },
  { name: "I6 a fraction of a package", inv: (e) => ({ ...e, packages: 10.5 }), kind: "bad" },
  { name: "I6 a negative net weight on a line", inv: (e) => line0(e, () => ({ netKg: -5 })), kind: "bad" },
  // I10 arithmetic
  { name: "I10 a line's amount not its quantity times its price", inv: (e) => line0(e, () => ({ value: 1050 })), kind: "bad" },
  { name: "I10 lines not making the total", inv: (e) => ({ ...e, total: (e.total ?? 0) + 1 }), kind: "bad" },
  { name: "I10 a line priced at zero with an amount", inv: (e) => line0(e, () => ({ unitPrice: 0 })), kind: "bad" },
  // I9 weights
  { name: "I9 the invoice's net weight above its gross", inv: (e) => ({ ...e, netKg: 999_999 }), kind: "bad" },
  { name: "I9 a line's net weight above its gross", inv: (e) => line0(e, () => ({ netKg: 500 })), pl: (e) => line0(e, () => ({ netKg: 500 })), kind: "bad" },
  { name: "I9 the packing list's net weight above its gross", pl: (e) => ({ ...e, netKg: (e.grossKg ?? 0) * 3 }), kind: "bad" },
  { name: "I9 the packing list's net weight not the sum of its lines' (the declaration's total)", pl: (e) => ({ ...e, netKg: (e.netKg ?? 0) * 10, grossKg: (e.grossKg ?? 0) * 10 }), kind: "bad" },
  // I12 contradiction across documents
  { name: "I12 the packing list's gross weight differs from the invoice's", pl: (e) => ({ ...e, grossKg: (e.grossKg ?? 0) * 2 }), kind: "bad" },
  { name: "I12 the packing list's packages differ from the invoice's", pl: (e) => ({ ...e, packages: (e.packages ?? 0) + 7 }), kind: "bad" },
  { name: "I12 the packing list's quantity on a line differs from the invoice's", pl: (e) => line0(e, () => ({ qty: 70, value: 700 })), kind: "bad" },
  // I13 tariff code
  // (a supplier's shorter code that agrees with the file's line takes the file's line: the classification is the file's,
  // the owner, 8 November; engine.ts runChecks "hs")
  { name: "I13 a code of 11 digits agreeing with the file's line", inv: (e) => line0(e, (l) => ({ hs: l.hs.slice(0, 11) })), kind: "same" },
  { name: "I13 a 12-digit code that is no line of Kuwait's tariff", inv: (e) => line0(e, () => ({ hs: "999999999999" })), kind: "bad" },
  // (the screens read Arabic digits before sending, entry.tsx typedDigits; at the wall, an API client's are refused with the
  // pattern, not read: left open, to-verify.md)
  { name: "I7 a tariff code in Arabic-Indic digits", inv: (e) => line0(e, (l) => ({ hs: l.hs.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) })), kind: "open" },
  // I4 origin and places
  { name: "I4 a line's origin that is no ISO 3166 country (ZZ)", inv: (e) => line0(e, () => ({ origin: "ZZ" })), kind: "bad" },
  { name: "I4 a line's origin that is no ISO 3166 country (XK is a user-assigned code)", inv: (e) => line0(e, () => ({ origin: "QQ" })), kind: "bad" },
  { name: "I4 a line's origin in lower case (cn)", inv: (e) => line0(e, () => ({ origin: "cn" })), kind: "open" },
  // I5 units
  // (left open: whether a unit outside UN/ECE Rec. 20 must be refused is property 15's, to-verify.md)
  { name: "I5 a unit that is no unit (banana)", inv: (e) => line0(e, () => ({ unit: "banana" })), kind: "open" },
  // I8 days
  { name: "I8 an impossible day (31 February)", inv: (e) => ({ ...e, date: "2026-02-31" }), kind: "bad" },
  { name: "I8 an invoice dated after today (a year ahead)", inv: (e) => ({ ...e, date: "2027-12-20" }), kind: "bad" },
  { name: "I8 an invoice dated in the year 1000", inv: (e) => ({ ...e, date: "1000-01-01" }), kind: "bad" },
  { name: "I8 a line whose goods expire before they were made", inv: (e) => line0(e, () => ({ produced: "2026-11-01", expires: "2026-10-01" })), kind: "open" },
  // incoterm
  { name: "an Incoterms rule that is none (XYZ)", inv: (e) => ({ ...e, incoterm: "XYZ Shuwaikh" }), kind: "bad" },
  { name: "an Incoterms rule other than the file's", inv: (e) => ({ ...e, incoterm: "EXW Ningbo" }), kind: "bad" },
  // I7 numbers
  { name: "I7 the invoice number in Arabic-Indic digits", inv: (e) => ({ ...e, number: "INV-٢٠٢٦-٨٨١" }), kind: "same" },
];

describe("I: mutated details, one field at a time, on the seller's invoice and packing list", () => {
  const results: string[] = [];
  it.each(MUTATIONS.map((m) => [m.name, m] as const))("%s", (_n, m) => {
    // the original, on a state of its own
    const base = BASE();
    start();
    const out = send(m.inv ? m.inv(invoice()) : invoice(), m.pl ? m.pl(packing()) : packing());
    const now = out.at === "taken" ? said() : "";
    const got: Outcome = out.at === "taken" ? (now === base ? { at: "same", why: "" } : { at: "flagged", why: diff(base, now) }) : out;
    results.push(`${m.name}\t${m.kind}\t${got.at}\t${got.why}`);
    if (OUT) fs.writeFileSync(path.join(OUT, "input-mutations.tsv"), results.join("\n") + "\n");
    if (m.kind === "open") return;
    if (m.kind === "same") expect(got.at, `${m.name}: means the same as the original, ${got.why}`).toBe("same");
    else expect(got.at, `${m.name}: wrong, and taken as if right`).not.toBe("same");
  });
});

function diff(a: string, b: string) {
  const x = JSON.parse(a), y = JSON.parse(b);
  const out: string[] = [];
  for (const k of Object.keys(x)) {
    const xs = new Set((x[k] as unknown[]).map((v) => JSON.stringify(v))), ys = new Set((y[k] as unknown[]).map((v) => JSON.stringify(v)));
    for (const v of ys) if (!xs.has(v)) out.push(`${k}+${v}`);
  }
  return out.join(" ").slice(0, 200);
}

describe("I9: the declaration's weights from a packing list stating a net weight above its gross", () => {
  it("I9 the declaration sheet's total net weight is never above its gross", () => {
    // the packing list's header states 990 kg net against 330 kg gross; its lines 100 net and 110 gross each
    const out = send(invoice(), { ...packing(), netKg: 990 });
    // (refused as it is sent, it never reaches the declaration: entry-rules.ts, the document's totals as each line's)
    if (out.at === "wall" || out.at === "command") return;
    const total = packedLines(st, file(), file().lines).total;
    expect(total.netKg ?? 0, `declared net ${total.netKg} kg, gross ${total.grossKg} kg`).toBeLessThanOrEqual(total.grossKg ?? 0);
  });
});
