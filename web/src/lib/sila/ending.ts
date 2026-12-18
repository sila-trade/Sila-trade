import { msg, renderBi, fragment } from "./msg";
import { spellOut, spelled } from "./spell";
import type { Bi } from "../i18n";
import { closedOn } from "../format";
import { afterFilingOn, clock } from "./env";
import { deciders, decisionOf, finalAt, isRefusal, outcomeAt, sideSharedFor } from "./agency";
import { DESK } from "./desk";
import { type Cite, cite } from "./law";
import { addDays, isDeclared, hasArrived } from "./engine";
import { termOf } from "./mode-words";
import { docOn } from "./catalog";
import { lineOf } from "./tariff";
import type { Outcome, Shipment, State } from "./types";

// What follows the declaration, to the goods free to sell (docs/build/STAGE-B-PLAN.md §4.3, decided 26 October): each
// body's decision, customs' release (the duty paid in the customs system with it: Sila only estimates it, before the
// filing) and the gate pass, delivery, then the holds that outlast the release and the dated obligations of the bodies
// that act once the goods are here. Each step is recorded with the reference the body or system gave it. A body decides in its own system, and Sila is not its platform: the broker or the importer
// records its decision from its notice, and a body that works on Sila may record it first on its desk. Nothing waits on
// a body acting on Sila, and what a decision means (a hold after it) is the body's law, whoever recorded it. Nothing
// here decides: the file says where the goods stand.

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

/** What the broker or the importer may record of a body's decision or hold, from its notice. */
export type Recorded = "released" | "refused" | "temporary";
/** A step recorded on the file by the broker or the importer, with the reference it has in the system that gave it. */
export type StepRecord = { ref?: string; on: string; by: string; org: string; at: string; kind?: Recorded; note?: string };

/**
 * A step of the ending. `who`: whose to record. `state`: done; `now`, the one in hand; `held`, waiting on a body's
 * next decision in its own system, recorded from its notice when it comes; `later`. `keep`: a standing obligation that doesn't hold the goods (CITRA's records).
 */
export type EndStep = {
  id: string;
  name: Bi; done: Bi;
  who: "broker" | "importer";
  state: "done" | "now" | "held" | "later";
  rec?: { ref?: string; on: string; by?: string; org?: string; what?: Bi };
  due?: string;
  hint?: Bi;
  cite?: Cite[];
  keep?: true;
  /** a body's decision or hold: what its notice may say, in its own terms, as the broker or the importer records it */
  says?: { kind: Recorded; name: Bi }[];
  /** a body's decision: the body (its authority) and, where it works on Sila, its agency */
  body?: string; org?: string;
};

/** The day `n` working days after `iso`: neither the weekend nor an official holiday (home.ts; audit DEF-008). */
export function workingDaysAfter(iso: string, n: number): string {
  let d = iso, left = n;
  while (left > 0) { d = addDays(d, 1); if (!closedOn(d)) left--; }
  return d;
}

/** The steps the broker or the importer may record (a body's decision as `decision:<body>`, its hold as `hold:<body>`). */
export const RECORDED = ["gate", "delivered", "deposit", "antiquity"] as const;
export const recordable = (step: string) => (RECORDED as readonly string[]).includes(step) || step.startsWith("decision:") || step.startsWith("hold:");
const REFUSED = { kind: "refused" as const, name: b("Refused", "مرفوضة") };

const numbersOn = (s: Shipment) => new Set(s.lines.flatMap((l) => lineOf(l.hs)?.agencies ?? []));
/** a release kind: the body lets the goods go (under undertaking, or to the licensed warehouse, they stay held after) */
const lets = (k?: Outcome) => !!k && ["released", "temporary", "circulation"].includes(k);

/**
 * The file's ending, in order, from the declaration on. Empty before the declaration is approved. The broker's and the
 * importer's records are on `s.after`; the declaration's own (the duty, the release, the disposal) on `s.declaration`.
 */
export function endingOf(st: Pick<State, "docs" | "orgs" | "people">, s: Shipment, now = clock()): EndStep[] {
  // (none in the MVP: the file's part ends with the declaration filed in the customs system)
  if (!afterFilingOn() || !isDeclared(s) || s.cancelled) return [];
  const d = s.declaration, after = s.after ?? {};
  const filed = d.state !== "approved";
  const out: EndStep[] = [];
  const rec = (r?: StepRecord) => (r ? { ref: r.ref, on: r.on, by: r.by, org: r.org } : undefined);
  // a step Sila fixes itself, in the catalogue's words: its name, what it reads once done, its hint
  const w = (step: string, part: "name" | "done" | "hint") => renderBi(msg("ending.step", { step: { key: step }, part: { key: part }, gate: { docType: "GATE", short: true } }), { s });
  /** refused goods: never released or free to sell. What becomes of them (re-export, destruction, abandonment) is
   * customs' and the broker's, in customs' system; the file's broker or importer closes the file (policy.ts
   * closesUncleared; audit SCN-003, the owner, 9 December), nothing of it recorded */
  const disposal = (): EndStep => ({ id: "close", name: w("close", "name"), done: w("close", "done"), who: "broker", state: "now", hint: w("close", "hint") });

  // each body's decision, in its own system (decisionOf)
  const bodies = deciders(st, s);
  const decisions = new Map(bodies.map((x) => [x.id, decisionOf(st, s, x)]));
  let refused: EndStep | undefined;
  for (const x of bodies) {
    const r = decisions.get(x.id), k = r?.kind, name = x.name;
    const what = k ? outcomeAt(x.id, k) : undefined;
    const refusal = !!k && isRefusal(k);
    // decided: it let the goods go (under undertaking, or to the licensed warehouse, a hold follows), or refused them; a
    // hold in quarantine, a treatment or a re-test keeps them held until its next decision
    const done = !!k && (lets(k) || refusal || finalAt(x.id, k));
    // (a desk may record its own first only where it acts on Sila and its work is shared)
    const atDesk = !!x.org && sideSharedFor(x.org) && s.customs.shared && !!s.customs.agencies?.includes(x.org.id);
    const step: EndStep = {
      id: `decision:${x.id}`, body: x.id, org: x.org?.id, who: "broker",
      name: spelled(fragment(msg("ending.endingOf.1", { v: { text: name } }))), done: fragment(msg("check.place.same", { doc: { text: name }, here: { text: what ?? { en: "", ar: "" } } })),
      state: done ? "done" : k ? "held" : filed ? "now" : "later",
      rec: r ? { ref: r.ref, on: r.on, by: r.by, org: r.org, what } : undefined,
      // a release under undertaking where its law has one
      says: [{ kind: "released", name: outcomeAt(x.id, "released") }, ...(DESK[x.id]?.outcomes.temporary ? [{ kind: "temporary" as const, name: outcomeAt(x.id, "temporary") }] : []), REFUSED],
      hint: atDesk ? spelled(renderBi(msg("ending.endingOf.2", { v: { text: name } })))
        : w("decision", "hint"),
    };
    out.push(step);
    if (refusal) refused = step;
  }

  // refused: the goods are re-exported or destroyed, not released
  if (refused) {
    out.push(disposal());
    return out;
  }

  // customs releases once every body has let the goods go (the duty is paid in the customs system, part of its release)
  const decided = out.filter((x) => x.id.startsWith("decision:")).every((x) => x.state === "done");
  const released = !!d.release;
  // (each step by its document's name, as the library has it: the gate pass read "تصريح الخروج" here, "تصريح البوابة"
  // wherever the document was named)
  out.push({ id: "release", name: docOn(s, "RELEASE"), done: w("release", "done"), who: "broker",
    state: released ? "done" : decided ? "now" : "later", rec: d.release ? { ref: d.release.ref, on: d.release.on, by: d.release.by, org: d.release.org } : undefined,
    hint: w("release", "hint") });
  out.push({ id: "gate", name: docOn(s, "GATE", "short"), done: w("gate", "done"), who: "broker",
    state: after.gate ? "done" : released ? "now" : "later", rec: rec(after.gate),
    hint: renderBi(msg("ending.gateHint", { terminal: termOf(s, "terminal"), do: { docType: "DO" } }), { s }) });
  out.push({ id: "delivered", name: w("delivered", "name"), done: w("delivered", "done"), who: "importer",
    state: after.delivered ? "done" : after.gate ? "now" : "later", rec: rec(after.delivered),
    hint: w("delivered", "hint") });

  // the holds a decision leaves, by the body's law: the Ministry of Health's release to the licensed warehouse until its
  // permission to circulate, a release under undertaking until the results. Lifted as the decision was recorded: from
  // the body's notice, or by the body on its desk (its permission to circulate)
  for (const x of bodies) {
    const r = decisions.get(x.id), k = r?.kind;
    const lifted = after[`hold:${x.id}`] ?? (k === "circulation" && r ? { ...r, kind: "released" as const } : undefined);
    if (!lifted && !(k && lets(k) && !finalAt(x.id, k))) continue;
    const circulate = !!DESK[x.id]?.outcomes.circulation && k !== "temporary";
    const no = lifted?.kind === "refused";
    const step: EndStep = {
      id: `hold:${x.id}`, body: x.id, org: x.org?.id, who: "broker", state: lifted ? "done" : "held",
      name: circulate ? w("circulate", "name") : spelled(fragment(msg("ending.endingOf.3", { v: { text: x.name } }))),
      done: no ? spelled(fragment(msg("ending.endingOf.4", { v: { text: x.name } }))) : circulate ? w("circulate", "done") : spelled(fragment(msg("ending.endingOf.5", { v: { text: x.name } }))),
      rec: lifted ? { ref: lifted.ref, on: lifted.on, by: lifted.by, org: lifted.org } : undefined,
      says: [{ kind: "released", name: circulate ? w("circulate", "done") : w("undertaking", "done") }, REFUSED],
      hint: circulate ? w("circulate", "hint") : w("undertaking", "hint"),
    };
    out.push(step);
    // the results refused the goods: re-exported or destroyed, never free to sell
    if (no) {
      out.push(disposal());
      return out;
    }
  }

  // the dated obligations of the bodies that act once the goods are here
  const n = numbersOn(s);
  const arrived = s.eta && hasArrived(s, now) ? s.eta : undefined;
  if (n.has(7)) {
    const from = after.delivered?.on;
    out.push({ id: "deposit", name: w("deposit", "name"), done: w("deposit", "done"), who: "importer",
      state: after.deposit ? "done" : after.delivered ? "now" : "later", rec: rec(after.deposit), due: from ? workingDaysAfter(from, 10) : undefined, cite: cite("moinfo-62-2023", "4"),
      hint: w("deposit", "hint") });
  }
  if (n.has(19)) {
    out.push({ id: "antiquity", name: w("antiquity", "name"), done: w("antiquity", "done"), who: "importer",
      state: after.antiquity ? "done" : arrived ? "now" : "later", rec: rec(after.antiquity), due: s.eta ? addDays(s.eta, 3) : undefined, cite: cite("kw-amiri-11-1960", "22"),
      hint: w("antiquity", "hint") });
  }
  // CITRA: the records kept for it, a standing obligation that doesn't hold the goods
  if (n.has(28)) out.push({ id: "records", keep: true, name: w("records", "name"), done: w("records", "done"), who: "importer", state: "later",
    cite: cite("citra-153-2021", "15"), hint: w("records", "hint") });

  // free to sell: released, received, every hold lifted and every dated obligation met
  const free = out.filter((x) => !x.keep).every((x) => x.state === "done");
  out.push({ id: "free", name: w("free", "name"), done: w("free", "done"), who: "importer", state: free ? "done" : "later", hint: w("free", "hint") });
  return out;
}

/** The step in hand: the first not done that isn't waiting on a body. */
export const stepNow = (steps: EndStep[]) => steps.find((x) => x.state === "now");
