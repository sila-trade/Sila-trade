import { COMMANDS } from "@core/actions";
import type { Actor } from "@core/policy";
import { docsOn } from "@core/view";
import type { State } from "@core/types";
import { Refused } from "../../../web/src/lib/sila/refuse";

// Round-3 audit, agent 4 (order and concurrency, property 7): the acts a second press, a second tab or a colleague at the
// same moment sends again (web/src/lib/live/keys.ts answers the same act from one tab within five seconds; anything
// else reaches the rules), and a stale screen's list of documents. Each probe runs on a copy of the state, at the
// moment the walk gives the command.
// - sendAdvice: the bank's advice sent again, the same number and file, is no new advice;
// - askDocuments: customs (or an agency) asking again for what it asked is not a second request;
// - makeBankSet: a set made again with the same documents is not a second set; a set is made of exactly the documents
//   its maker picked, or refused (one picked that it can't put in, a replaced version of a document, is said, never
//   left out silently).

export const found: Record<string, Set<string>> = { advice: new Set(), asks: new Set(), setTwice: new Set(), setExact: new Set() };
export const probes: Record<string, number> = {};
const tried = (k: string) => { probes[k] = (probes[k] ?? 0) + 1; };
const run = (f: () => unknown) => { try { return { ok: true, out: f() }; } catch (e) { if (e instanceof Refused) return { ok: false, out: e.code }; throw e; } };

let depth = 0;
const wrap = (name: keyof typeof COMMANDS, probe: (before: State, after: State, a: Actor, rest: unknown[], out: unknown) => void) => {
  const fn = COMMANDS[name] as unknown as (st: State, a: Actor, ...r: unknown[]) => unknown;
  (COMMANDS as Record<string, unknown>)[name] = (st: State, a: Actor, ...rest: unknown[]) => {
    if (depth) return fn(st, a, ...rest);
    depth++;
    try {
      const before = structuredClone(st);
      const out = fn(st, a, ...rest);
      probe(before, st, a, rest, out);
      return out;
    } finally { depth--; }
  };
};

export function install() {
  wrap("sendAdvice", (_b, after, a, rest) => {
    tried("advice");
    const [file, setId] = rest as [string, string];
    const copy = structuredClone(after), n = Object.keys(copy.docs).length;
    const r = run(() => (COMMANDS.sendAdvice as unknown as (...x: unknown[]) => unknown)(copy, a, ...rest));
    if (r.ok && Object.keys(copy.docs).length > n) found.advice.add(`${file}: the bank's advice on set ${setId}, sent again as it was, is a new version of it`);
  });
  wrap("askDocuments", (_b, after, a, rest) => {
    tried("asks");
    const [file] = rest as [string];
    const copy = structuredClone(after), s = copy.shipments.find((x) => x.id === file)!, n = s.checklist.length;
    const r = run(() => (COMMANDS.askDocuments as unknown as (...x: unknown[]) => unknown)(copy, a, ...rest));
    if (r.ok && copy.shipments.find((x) => x.id === file)!.checklist.length > n) found.asks.add(`${file}: customs' request for the same documents, sent again, puts each on the checklist a second time`);
  });
  wrap("makeBankSet", (before, after, a, rest, out) => {
    const [file, docs] = rest as [string, string[], unknown];
    tried("setTwice");
    const copy = structuredClone(after), n = (copy.bankSets ?? []).length;
    const r = run(() => (COMMANDS.makeBankSet as unknown as (...x: unknown[]) => unknown)(copy, a, ...rest));
    if (r.ok && (copy.bankSets ?? []).length > n) found.setTwice.add(`${file}: the same set made again is a second set beside the first`);
    // the set holds what was picked
    const made = (after.bankSets ?? []).find((x) => x.id === out);
    if (made && made.docs.length !== new Set(docs).size) found.setExact.add(`${file}: a set picked with ${new Set(docs).size} documents is made with ${made.docs.length}, the others left out unsaid`);
    // and one picked with a document it can't hold: a replaced version, or one that is no bank document (the appointment)
    tried("setExact");
    const s = before.shipments.find((x) => x.id === file)!;
    const odd = Object.values(before.docs).find((d) => d.shipment === file && Object.values(before.docs).some((x) => x.supersedes === d.id))?.id
      ?? docsOn(s).find((id) => before.docs[id]?.type === "MANDATE");
    if (!odd) return;
    const c2 = structuredClone(before), r2 = run(() => (COMMANDS.makeBankSet as unknown as (...x: unknown[]) => unknown)(c2, a, file, [...docs, odd], ...rest.slice(2)));
    const m2 = r2.ok ? (c2.bankSets ?? []).find((x) => x.id === r2.out) : undefined;
    if (m2 && !m2.docs.includes(odd)) found.setExact.add(`${file}: a set picked with the ${before.docs[odd].type}${Object.values(before.docs).some((x) => x.supersedes === odd) ? " in a replaced version" : ""} is made without it, unsaid`);
  });
}
