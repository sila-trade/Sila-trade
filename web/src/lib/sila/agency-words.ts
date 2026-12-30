import { countOf, msg, renderBi, fragment, counted, dotted, type Msg } from "./msg";
import { type Bi, listBi } from "../i18n";
import { agencyChecks, agencyGoods, agencyScope, BOOKING, checkSummary, finalFor, outcomeName, pathName, PLACES, regimeOf, releaseOf, type AgencyCheck } from "./agency";
import { againName, DOC, reissuedByIssuer } from "./catalog";
import { docOf, hasArrived, isOpen, isReleased } from "./engine";
import { isCancelled as cancelled } from "./stage";
import { afterFilingOn } from "./env";
import { releaseOf as customsRelease } from "./declared";
import { agencyDecides, outcomeBlockers } from "./procedure";
import type { AgencyPath, AgencySample, AgencySide, DocType, Line, Measure, Org, Outcome, Shipment, State } from "./types";
import { catalogued } from "./catalogued";
import { docIn } from "./rows";

// What the agency's desk says (components/sila/agency.tsx): where a file stands for the agency, what is wrong with its
// documents and what it asks for, its plan and its outcome, as functions of the file and of the agency reading it (the
// owner, 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const NO_NAME = b("", "");

/** A plan's short name, the part before its conditions ("Release; sample if…" → "Release"). */
export const pathShort = (o: Pick<Org, "id" | "agencies">, p: AgencyPath): Bi => {
  const n = pathName(o, p);
  return b(n.en.split(/[;؛،]/)[0], n.ar.split(/[;؛،]/)[0]);
};
/** An outcome's short name, the part before what follows it ("Re-export: within 30 days" → "Re-export"). */
export const outcomeShort = (o: Pick<Org, "id" | "agencies"> | undefined, k: Outcome): Bi => {
  const n = outcomeName(o, k);
  return b(n.en.split(":")[0], n.ar.split(":")[0]);
};

/** Where the agency checks the goods: the arrival post's inspection yard, or the importer's warehouse. */
export const placesFor = (s: Pick<Shipment, "post">, path?: AgencyPath): Bi[] => path === "quarantine"
  // live animals go to the post's veterinary quarantine (Decree 151/2015, Arts. 5, 7)
  ? [renderBi(msg("agency.quarantineAt", { post: { post: s.post } }))]
  : [renderBi(msg("agency.yardAt", { post: { post: s.post } })), PLACES[1]];

/** The checks by what they are about: each document in turn, then the goods themselves (shelf life, a measure). */
export type About = { key: string; name: Bi; doc?: DocType; checks: AgencyCheck[] };
export function byDocument(checks: AgencyCheck[]): About[] {
  const out = new Map<string, About>();
  for (const c of checks) {
    const goods = !c.doc || c.fixed === false;
    const key = goods ? "goods" : c.doc!;
    const a = out.get(key) ?? { key, name: goods ? catalogued("agencyWords.t1") : DOC[c.doc!].name, doc: goods ? undefined : c.doc, checks: [] };
    a.checks.push(c);
    out.set(key, a);
  }
  return [...out.values()];
}
/** The agency's request for a document, while the document it asked for is still owed (a reply in words doesn't settle it). */
export const askedFor = (s: Pick<Shipment, "customs" | "checklist">, org: string, doc?: DocType) =>
  s.customs.questions.find((q) => q.org === org && q.type === doc && s.checklist.some((i) => i.question === q.id && isOpen(i)));
/** The worst a document's checks found. */
/** The documents the checks wait for that aren't on the file yet. A check waiting on another fact (a certificate in,
 * the shipping date not known yet) waits for that fact, never for its document (the simulation, SIM-S3-014: PAAF read
 * "Not sent yet: phytosanitary certificate" with the certificate on the file). */
export const stillToComeOf = (s: Pick<Shipment, "checklist">, groups: About[]) =>
  groups.filter((g) => worst(g) === "pending" && !!g.doc && !s.checklist.some((i) => i.type === g.doc && docIn(i)));
export const worst = (a: About) => (a.checks.some((c) => c.state === "fail") ? "fail" : a.checks.some((c) => c.state === "warn") ? "warn" : a.checks.some((c) => c.state === "pending") ? "pending" : "pass");

/**
 * What an agency's rules find wrong on the documents a company sent, one sentence a document: what it found, what to
 * send instead, and that the agency may hold the goods as it is. Said to the sender at once, a warning never a hold, so
 * it is corrected before the agency reads it (audit 228 KRL-08: PAFN's grounds to hold food were said to PAFN alone).
 */
export function agencyFindings(st: State, s: Shipment, org: string): Msg[] {
  if (cancelled(s) || isReleased(s)) return [];
  const out: Msg[] = [];
  // (every agency the goods need, its desk on Sila or not: its rules hold either way)
  for (const o of Object.values(st.orgs).filter((x) => x.kind === "agency" && agencyGoods(st, s, x))) {
    const found = agencyChecks(st, s, o).filter((c) => (c.state === "fail" || c.state === "warn") && !!c.doc && c.fixed !== false);
    for (const a of byDocument(found)) {
      const d = a.doc ? docOf(st, s, a.doc) : undefined;
      if (!a.doc || d?.submittedBy !== org) continue;
      const please = { key: reissuedByIssuer(a.doc) ? "replace" : "amend" };
      out.push(msg("agency.toSender", { agency: { org: o.id }, doc: { docType: a.doc }, found: { list: a.checks.map((c) => ({ text: c.detail })), join: "semi" }, please }));
    }
  }
  return out;
}

/** What the agency asks for a document it found wrong: what it found, and a replacement (a certificate, from whoever
 * issued it) or an amended one (the supplier's own papers); before arrival, before the goods arrive. */
export function askAgainText(doc: DocType, found: AgencyCheck[], ahead: boolean): Bi {
  const said = found.filter((c) => c.state === "fail" || c.state === "warn");
  const please = { key: reissuedByIssuer(doc) ? "replace" : "amend" }, when = { key: ahead ? "yes" : "no" };
  // (with nothing it found to cite, only what it asks for: never a sentence that opens on a stop)
  return renderBi(said.length ? msg("agency.askAgain.found", { found: { list: said.map((c) => ({ text: c.detail })), join: "semi" }, please, ahead: when }) : msg("agency.askAgain.ask", { please, ahead: when }));
}
/** The press that asks for every document found wrong: one by its name, several by their count. */
export const askAgainWords = (docs: DocType[]): Bi => docs.length === 1
  ? renderBi(msg("agency.askAgainWords.1", { docs: { key: reissuedByIssuer(docs[0]) ? "yes" : "no" }, docs2: { text: againName(docs[0]), noun: true } }))
  : renderBi(msg("agency.askAgainMany", { count: counted("document", docs.length, "obj") }));

/** The problems on a file's documents, on the agency's list. */
export const docProblemsWords = (n: number): Bi => countOf("docProblem", n);
/** Where the documents stand, on the documents card: the problems, the remarks, what is still to come, or all in order;
 * "In order" only when no check fails or warns (audit 228 KGV-15). */
export const docsStandWords = (sum: { fail: number; warn: number; pending: number }, coming: number, checked: boolean): Bi | undefined => sum.fail ? countOf("problem", sum.fail)
  : sum.warn ? countOf("remark", sum.warn)
  : coming ? waitingForWords(coming)
  : checked && !sum.pending ? catalogued("agencyWords.t2") : undefined;
const waitingForWords = (n: number): Bi => renderBi(msg("lead.planOf.453", { anOriginal: counted("document", n, "of") }));
/** Every check Sila ran on the documents, on demand. */
export const checkedCountWords = (n: number): Bi => renderBi(msg("agency.checkedCountWords.1", { n: { n: n } }));
/** When the agency asked for a document (or for proof) and is still owed it. */
export const requestedOnWords = (at: string): Bi => renderBi(msg("agency.requestedOnWords.1", { at: { date: at } }));
export const askedOnWords = (at: string): Bi => renderBi(msg("bank.askVsInvoiceWords.2", { at: { date: at } }));
/** The documents a body whose rules Sila doesn't check has on the file: to check in its own terms, or only to read. */
export const yoursToCheckWords = (docs: Bi[]): Bi => renderBi(msg("agency.yoursToCheck", { docs: { list: docs.map((x) => ({ text: x })), join: "bare" } }));
export const onFileWords = (docs: Bi[]): Bi => renderBi(msg("agency.onFile", { docs: { list: docs.map((x) => ({ text: x })), join: "bare" } }));
/** The arrival moved past the day planned: the goods aren't there on it. */
export const arrivesAfterWords = (eta: string): Bi => renderBi(msg("agency.arrivesAfterWords.1", { eta: { date: eta } }));
/** Proof of conformity the agency asks the broker to add to the file. */
export const addProofText = (what: Bi, goods: Bi): Bi => renderBi(msg("agency.addProof", { what: { text: what, noun: true }, goods: { text: goods, noun: true } }));

/** What the agency asked for on the file and is still owed. */
const owedTo = (s: Shipment, org: string) => s.checklist.filter((i) => i.question && isOpen(i) && s.customs.questions.some((q) => q.id === i.question && q.org === org));

/**
 * Where the file stands for the agency, in one line: the final outcome; an interim one standing until it; the outcome
 * to record once the goods are here; then, while it still acts before them, the problems to ask about, the documents
 * asked for and who owes them, the plan to make, the documents to come or to sign off; and last, arrival.
 */
export function agencyStatusWords(st: State, s: Shipment, org: Org, now: number | string): Bi {
  const side = s.agencies?.[org.id];
  const checks = agencyChecks(st, s, org);
  const sum = checkSummary(checks);
  const before = agencyDecides(s, org.id, st) && !releaseOf(s, org);
  const o = side?.outcome;
  // a re-test isn't the outcome yet: the agency records another once the result is in
  const final = o && finalFor(org, o.kind) ? o : undefined;
  if (final) { const n = outcomeShort(org, final.kind); return fragment(msg("agency.agencyStatusWords.1", { n: { text: n }, at: { date: final.at }, ref: { text: { en: String(final.ref), ar: String(final.ref) } } })); }
  // a release under undertaking or a re-test stands until the final outcome, even recorded before the goods arrived
  if (o) { const n = outcomeName(org, o.kind); return fragment(msg("agency.agencyStatusWords.2", { n: { text: n }, ref: { code: `${o.ref}` } })); }
  // what the outcome usually waits for (procedure.ts): the goods here
  if (!outcomeBlockers(st, s, org.id, "-").length) {
    const filed = s.declaration.finalNo ?? s.declaration.tempNo;
    return filed ? renderBi(msg("agency.agencyStatusWords.3", { filed: { code: `${filed}` } }))
      : catalogued("agencyWords.t3");
  }
  if (before) {
    // the problems it hasn't asked about yet, then what it asked for and is still owed
    const unasked = byDocument(checks).filter((g) => worst(g) === "fail" && (!g.doc || !askedFor(s, org.id, g.doc)));
    if (sum.fail && unasked.length) return renderBi(msg("agency.problemsToFix", { n: { n: sum.fail } }));
    const owed = owedTo(s, org.id);
    if (owed.length) {
      const owing = [...new Map(owed.map((i) => st.orgs[i.owner]?.short ?? NO_NAME).map((x) => [x.en, x])).values()];
      return renderBi(msg("agency.requestedWaiting", { who: { list: owing.map((x) => ({ text: x })) }, due: { date: owed[0].dueAt } }));
    }
    // a body without its own scheme here has no plan step: it decides in its own system
    const plans = (agencyScope(org)?.paths.length ?? 0) > 0;
    if (plans && !side?.plan) return hasArrived(s, now) ? catalogued("agencyWords.t4") : s.eta ? renderBi(msg("agency.agencyStatusWords.4", { eta: { date: s.eta } })) : catalogued("agencyWords.t5");
    const coming = stillToComeOf(s, byDocument(checks)).length;
    if (!side?.checked) return coming ? waitingForWords(coming) : catalogued("agencyWords.t6");
  }
  if (s.eta && hasArrived(s, now)) {
    return renderBi(msg("agency.agencyStatusWords.5", { eta: { date: s.eta }, has: { key: side?.booked ? "yes" : "no" }, kind: { text: side?.booked ? BOOKING[side.booked.kind] : NO_NAME }, on: { date: side?.booked?.on } }));
  }
  return s.eta ? renderBi(msg("agency.agencyStatusWords.6", { eta: { date: s.eta } })) : catalogued("agencyWords.t7");
}

/** Where the file stands while agencies only view on Sila, before its decision is recorded: filed, arrived, arriving. */
export function agencyViewWords(s: Shipment, now: number | string, st?: Pick<State, "orgs">): Bi {
  // (released by customs, as the importer marked it: the file's customs part ended, never "filed" still; run C16)
  const out = customsRelease(s);
  if (out) return renderBi(msg("lead.planOf.478", { part2: { org: out.org, or: msg("part.importer") }, day: { date: out.on }, ref: { code: out.ref || "none" }, checked: { key: out.customs ? "yes" : "no" } }), { ...(st ? { st } : {}), s });
  const filed = s.declaration.finalNo ?? s.declaration.tempNo;
  if (filed) return renderBi(msg("agency.agencyViewWords.1", { filed: { code: `${filed}` } }));
  if (!s.eta) return catalogued("agencyWords.t8");
  return hasArrived(s, now) ? renderBi(msg("agency.agencyViewWords.2", { d: { date: s.eta } })) : renderBi(msg("agency.agencyViewWords.3", { d: { date: s.eta } }));
}
/** Who records the agency's decision: the broker or the importer, from its notice; once recorded, who did. */
export function decisionRecordWords(st: Pick<State, "orgs">, s: Shipment, rec?: { org?: string }): Bi {
  // (with nothing recorded after the filing, the MVP's file ends with the declaration filed: no one records the decision
  // here, the importer marks the goods released; demo run 5, 10 December, PAFN's desk was told the broker would)
  // (and once the importer has marked them released, the file's customs part is done: no one records a decision on it
  // after, whoever would have; never told it will, run C16)
  if (!rec && customsRelease(s)) return catalogued("agencyWords.t9");
  if (!rec && !afterFilingOn()) return catalogued("agencyWords.t10");
  if (!rec) return catalogued("agencyWords.t11");
  return renderBi(msg("agency.recordedBy", { who: { org: rec.org ?? "", role: true } }), { st: { ...st, docs: {} }, s });
}
/** Who recorded a body's decision from its notice: the person, or its company where the reader doesn't see its people. */
export const recordedByWords = (st: Pick<State, "people" | "orgs">, by: string, org: string): Bi => {
  return fragment(msg("agency.recordedByWords.1", { n: { person: by, org } }), { st });
};

/** On an approval, for the importer and the broker: what the agency plans, the day expected, and its documents checked. */
export function agencyNoteWords(st: Pick<State, "orgs">, o: Pick<Org, "id" | "agencies" | "short">, side: AgencySide): Bi | undefined {
  const parts: Bi[] = [];
  if (side.plan) { const p = pathShort(o, side.plan.path); parts.push(fragment(msg("line.orgSays", { org: { org: o.id }, said: { text: p } }), { st })); }
  if (side.booked) parts.push(fragment(msg("agency.bookedExpected", { kind: { text: BOOKING[side.booked.kind] }, on: { date: side.booked.on }, place: { text: side.booked.place } })));
  if (side.checked) parts.push(fragment(msg("title.markAgencyChecked.1", { o: { org: o.id } }), { st }));
  return parts.length ? dotted(parts) : undefined;
}

/** What a refusal does to the supplier: it goes on its record; under the food scheme two make its food high risk. */
export function refusalRecordWords(st: Pick<State, "orgs">, org: Pick<Org, "id" | "agencies">, supplier?: string): Bi {
  const exp = { org: supplier ?? "", owns: true as const, or: msg("part.supplier") };
  return regimeOf(org)?.scheme === "food"
    ? renderBi(msg("agency.refusalRecordWords.1", { exp }), { st })
    : renderBi(msg("agency.refusalRecordWords.2", { exp }), { st });
}
/** How often the agency refused the supplier's consignments. */
export const refusedTimesWords = (n: number): Bi => renderBi(msg("agency.refusedTimes", { n: { n } }));
/** When a measure was lifted, and by which circular. */
export const liftedWords = (lifted: NonNullable<Measure["lifted"]>): Bi => lifted.circular
  ? fragment(msg("agency.liftedBy", { ref: { code: `${lifted.circular.ref}` }, at: { date: lifted.circular.issued ?? lifted.at } }))
  : fragment(msg("agency.liftedWords.1", { at: { date: lifted.at } }));

/** The terms of sale, with their named place. */
export const termsOfSaleWords = (terms: Bi): Bi => renderBi(msg("agency.termsOfSaleWords.1", { terms: { text: terms } }));

/** A sample drawn, as the desk lists it (conformity.ts deskWork): its number and goods, then the batch, how much, the
 * seal and the laboratory, joined as one value's parts. */
export function sampleWords(x: { sample: AgencySample; line?: Line }): { title: Bi; line: Bi } {
  const v = x.sample;
  return { title: fragment(msg("deskWork.sample", { no: { code: `${v.no}` }, goods: { goods: x.line ?? { desc: NO_NAME } } })),
    line: listBi([...(v.batch ? [fragment(msg("deskWork.batch", { v: { code: v.batch } }))] : []), b(v.qty, v.qty), fragment(msg("deskWork.seal", { v: { code: v.seal } })), b(v.lab, v.lab)], { and: false }) };
}
/** A result's report, as the desk lists it beside the test. */
export const reportWords = (report: string) => fragment(msg("deskWork.report", { v: { code: report } }));
