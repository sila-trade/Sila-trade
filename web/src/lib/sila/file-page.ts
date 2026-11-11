import { listBi, type Bi } from "../i18n";
import { creditConfirmed, creditPending, heldForAdvance, heldForProforma } from "./bank";
import { amendmentCard, collectionStepList, comingCard, presentCard, presentedCard } from "./bank-card";
import { guaranteeLine } from "./bills";
import { docAs, isBill } from "./catalog";
import { agentOf, isDeclared, isOpen, orderOf } from "./engine";
import { clock } from "./env";
import { arrivedWords, brokerWaitsWords, dutyExemptWords, guideItemLine, industryCoverWords, paymentStepWords } from "./guide-words";
import { pageNames, pageThings, type PageBlock, type PageStep } from "./page";
export { pageNames, pageThings };
import { canAcceptOrder, canAnswerOrderChange, canRecordGuarantee, canRecordIndustry, declinedOrder, industryLines, type Actor } from "./policy";
import { stepsOf, stepTitle, UNNAMED_AGENT, type Step } from "./process";
import { amendmentNote, ownWarnings } from "./doc-words";
import { askedByWords, askedDueWords, askedItemLine, askedWords, draftCheckWords } from "./link-words";
import { sendsFor } from "./procedure";
import type { ChecklistItem, Doc, Shipment, State } from "./types";
import { eblCardWords, eblGoesTo } from "./bank-words";
import { bankSpace } from "./view";
import { usersOf } from "./view";
import { leftToSay } from "./workflow/text-props";

const b = (en: string, ar: string): Bi => ({ en, ar });

// The file's page as a party on it reads it (party-screen.tsx PartyScreen), as data (page.ts): the step that leads it,
// then the blocks under it in the page's order, each shown or not by the same rule the page uses. The walks read it at
// every step of every generated file (journeys.test.ts), with the page checks (text-props.ts saidTwiceOnPage, dayTwice).
// Blocks join it as their page moves onto it: first the collecting bank's step list, where a status was said twice (run
// K3 on Test, 10 November).

/** The collecting bank's page shows the collection as its step list (party-screen.tsx: bank, under a collection it runs). */
export const collectsHere = (st: Pick<State, "orgs">, s: Shipment, org: string) => st.orgs[org]?.kind === "bank" && s.payment === "cad" && s.bank === org;

/** The lead step is the collection's step in hand (plan.ts Plan.step): the list leads the page then, its step in hand
 * saying the lead's lines, and no step above it names that step again (the agencies' and the broker's declaration
 * pages lead with their step lists the same way). */
export function stepsLead(st: State, s: Shipment, org: string, a: Actor, step?: string): boolean {
  if (!step || !collectsHere(st, s, org)) return false;
  return !!collectionStepList(st, s, org, a)?.some((x) => x.key === step && x.state === "current");
}

export function partyFilePage(st: State, s: Shipment, org: string, a: Actor, lead?: { title: Bi; body: Bi; step?: string; links?: string[] }, now = clock()): PageBlock[] {
  const steps = collectsHere(st, s, org) ? collectionStepList(st, s, org, a) : undefined;
  const led = !!lead && stepsLead(st, s, org, a, lead.step);
  // (the step in hand headed by where it stands, as the lead said it, and opening with its lines)
  // (with the lead's links to where its act is taken elsewhere, unless the step carries its own form: bank-acts.tsx
  // CollectionSteps, D449)
  const list = led ? steps?.map((x) => x.state === "current" ? { ...x, name: lead!.title,
    text: [...(lead!.body.en ? [lead!.body] : []), ...(x.text ?? []).map((t) => leftUnderLead(st, s, lead!, t)).filter((t): t is Bi => !!t)], links: linksInStep(x.form, lead!.links ?? []) } : x) : steps;
  const own = fileViewHere(s, org);
  // (a party on its link's page: what it is asked for, unless its order waits on its answer or it declined it)
  const asked = own ? undefined : askedList(st, s, org, now);
  return [
    { id: "the step leading the page", shown: !!lead && !led, title: lead?.title, line: lead?.body },
    { id: "the collection's steps", shown: !!list, steps: list },
    amendmentBlock(st, s, org, a),
    presentBlock(st, s, org, a, now),
    comingBlock(st, s, org),
    presentedBlock(st, s, org),
    // (its links to a set's documents, as the page reads them: the step leading it already opens them)
    { id: "how this import goes", shown: own, steps: own ? guideStepList(st, s, org, a, now, lead) : undefined },
    draftBlock(st, s, org),
    eblBlock(st, s, org, a, now),
    askedBlock(st, s, org, a, now, asked),
    { id: "what it asked for", shown: requestedBy(s, org).length > 0, title: REQUESTED_BY_YOU, rows: requestedBy(s, org).map((i) => ({ heading: i.label })) },
    { id: "what it sent of its own", shown: sentOfOwn(st, s, org).length > 0, title: ALSO_SENT_BY_YOU, rows: sentOfOwn(st, s, org).map((d) => ({ heading: docAs(s, d, d.type) })) },
  ];
}

/** The supplier's order changed after it accepted it, for it to answer (party-screen.tsx OrderChange). */
export const orderChangeToAnswer = (s: Shipment, a: Actor) => { const ch = orderOf(s)?.change; return ch && canAnswerOrderChange(s, a) ? ch : undefined; };
/** The file's eBL as this party's card shows it (party-screen.tsx EblHeld): the bill issued, and what it says to this
 * party, or nothing where the party has no part in it. */
export function eblHeldCard(st: State, s: Shipment, org: string, a: Actor, now = clock()): { doc: Doc; words: NonNullable<ReturnType<typeof eblCardWords>> } | undefined {
  const it = s.checklist.find((i) => isBill(i.type) && i.doc);
  const doc = it?.doc ? st.docs[it.doc] : undefined;
  if (!doc?.ebl) return undefined;
  const words = eblCardWords(st, s, doc, org, eblGoesTo(st, s, a, new Date(now).toISOString()));
  return words ? { doc, words } : undefined;
}
/** What the party asked another for on the file (party-screen.tsx RequestedByYou): in, or still to come. */
export const requestedBy = (s: Shipment, org: string) => s.checklist.filter((i) => i.addedBy === "asked" && i.asker === org && (!!i.doc || isOpen(i)));
/** What the party sent of its own, beyond what it is asked for (party-screen.tsx SentByYou): its latest versions, latest first. */
export const sentOfOwn = (st: Pick<State, "docs">, s: Shipment, org: string): Doc[] => s.docs.map((id) => st.docs[id]).filter((d): d is Doc => !!d && d.submittedBy === org
  && !s.checklist.some((i) => i.doc === d.id) && !s.docs.some((x) => st.docs[x]?.supersedes === d.id)).sort((a, z) => z.at.localeCompare(a.at));
export const REQUESTED_BY_YOU: Bi = b("Requested by you", "طلبتموه");
export const ALSO_SENT_BY_YOU: Bi = b("Also sent by you", "أرسلتموه أيضاً");

/** An amendment to the credit for the seller to answer (bank-acts.tsx AmendmentAnswer): what it is, what it changes. */
function amendmentBlock(st: State, s: Shipment, org: string, a: Actor): PageBlock {
  const m = org === s.exporter ? amendmentCard(st, s, a) : undefined;
  return { id: "the amendment to answer", shown: !!m, title: m?.words.title, line: m?.words.body,
    rows: m?.changes.map((c) => ({ heading: c.label, line: b(`${c.was.en} → ${c.now.en}`, `${c.was.ar} → ${c.now.ar}`) })) };
}

/** The seller's documents for the bank (bank-present.tsx PresentToBank): where they stand, and what Sila's check holds
 * before they are presented, each with what it found, then what the seller may do. */
function presentBlock(st: State, s: Shipment, org: string, a: Actor, now: number): PageBlock {
  const m = presentCard(st, s, org, a, new Date(now).toISOString()), held = m && !m.words.presented ? m.due?.held ?? [] : [];
  return { id: "the documents for the bank", shown: !!m, title: m?.words.title, line: m?.words.sub,
    rows: held.map((r) => ({ heading: r.label, line: r.detail })), text: m && !m.words.presented && m.words.heldWhat ? [m.words.heldWhat] : undefined };
}

/** The buyer's bank under a credit before anything is presented to it (bank-present.tsx ComingToBank): the documents the
 * credit calls for, each in or still to come (a collecting bank reads its collection's steps instead). */
function comingBlock(st: State, s: Shipment, org: string): PageBlock {
  const m = s.payment === "lc" ? comingCard(st, s, org) : undefined;
  return { id: "the documents coming to the bank", shown: !!m, title: m?.words.title, line: m?.words.sub,
    rows: m?.calls.map((c) => ({ heading: docAs(s, c.call.doc, c.call.type), line: c.status })) };
}

/** The draft eBL its shipper checks (party-screen.tsx DraftCheck): the draft itself, and where it differs from the
 * shipper's own packing list or invoice (the lead says to check it and from whom: D473). */
function draftBlock(st: State, s: Shipment, org: string): PageBlock {
  const w = s.bl?.shipper === org && s.bl.state === "checking" ? draftCheckWords(st, s, org) : undefined;
  return { id: "the draft eBL to check", shown: !!w, title: w?.title, line: w?.sub, text: w?.differs.length ? w.differs : undefined };
}

/** The eBL's card (party-screen.tsx EblHeld): who holds it and what this party does with it. */
function eblBlock(st: State, s: Shipment, org: string, a: Actor, now: number): PageBlock {
  const c = eblHeldCard(st, s, org, a, now);
  return { id: "the eBL", shown: !!c, title: c?.words.title, line: c?.words.sub };
}

/** "Asked of you" on a party's link (party-screen.tsx): its documents, each with its line and what it says under it. */
function askedBlock(st: State, s: Shipment, org: string, a: Actor, now: number, asked = fileViewHere(s, org) ? undefined : askedList(st, s, org, now)): PageBlock {
  const bank = st.orgs[org]?.kind === "bank";
  return { id: "what it is asked for", shown: !!asked && (!bank || asked.items.length > 0) && !declinedOrder(s, a) && !(org === s.exporter && canAcceptOrder(s, a)),
    title: asked?.words.title, line: asked?.words.sub, rows: asked?.items.map((it) => ({ heading: it.label, line: asked.rowLine(it), more: rowNotes(st, s, it, org) })) };
}

/** What a row of "Asked of you" says under its line (party-screen.tsx): the amendment asked of a credit, a warning on the
 * party's own document, and why a document is sent back or what customs or an agency asks of it. */
export function rowNotes(st: State, s: Shipment, it: ChecklistItem, org: string): Bi[] {
  const q = askedByWords(st, s, it, org);
  const reason = it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) ? (q ? b(`${q.en}${it.reason.en}`, `${q.ar}${it.reason.ar}`) : it.reason) : undefined;
  return [...(it.amendAsked ? [it.amendAsked.reason] : []), ...ownWarnings(s, it, org), ...(reason ? [reason] : [])];
}

/** The sets presented to a bank, or through it (bank-acts.tsx PresentedToYou): each by its number, its documents and
 * where it stands, and what it asks of the bank now. */
function presentedBlock(st: State, s: Shipment, org: string): PageBlock {
  // (a collecting bank reads its collection's steps in its place: party-screen.tsx)
  const m = st.orgs[org]?.kind === "bank" && !collectsHere(st, s, org) ? presentedCard(st, s, org) : undefined;
  return { id: "the sets at the bank", shown: !!m, title: m?.title,
    rows: m?.sets.flatMap((x) => [{ heading: b(x.set.id, x.set.id), line: b(`${x.count.en} · ${x.standing.en}`, `${x.count.ar} · ${x.standing.ar}`) },
      ...(x.todo ? [{ heading: x.todo, sentence: true as const }] : [])]) };
}

/** What the page shows under its lead that the lead doesn't say again (plan.ts): the collecting bank's list, while the
 * lead isn't its step in hand; the amendment the seller answers, and its documents for the bank (run L1 on Test, 11
 * November: the lead said each card's sentences over it); the sets presented to a bank (run 355). */
export function underLead(st: State, s: Shipment, org: string, a: Actor, step?: string, now = clock()): PageBlock[] {
  const list = collectsHere(st, s, org) && !stepsLead(st, s, org, a, step) ? collectionStepList(st, s, org, a) : undefined;
  // (the sets presented to a bank too, each row with its last act and reference: the lead said a returned set's act
  // over its row, run 355, D470)
  return [{ id: "the collection's steps", shown: !!list?.length, steps: list }, amendmentBlock(st, s, org, a), presentBlock(st, s, org, a, now), comingBlock(st, s, org), presentedBlock(st, s, org), draftBlock(st, s, org), askedBlock(st, s, org, a, now)].filter((x) => x.shown);
}

/** The file's own page (file-view.tsx), for the importer and its broker: the step leading it, then the import step by
 * step (guide.tsx Guide). */
export const fileViewHere = (s: Shipment, org: string) => org === s.importer || org === s.broker;

/**
 * "How this import goes" (guide.tsx Guide), as the page lays it out: each step's title with its day beside it, who does
 * it, the line on where it stands, and, while it is under way, its documents each with its line. The Guide draws its
 * lines from here; its buttons stay its own.
 */
export function guideStepList(st: State, s: Shipment, org: string, a: Actor, now: number, lead?: { title: Bi; body?: Bi; links?: string[] }): PageStep[] {
  const sale = org === s.importer || org === s.exporter || st.orgs[org]?.kind === "bank" || st.orgs[org]?.kind === "operator";
  const steps = stepsOf(s, now, !creditPending(st, s), st.bankSets ?? [], st.docs)
    .filter((x) => (x.key !== "papers" || org === s.importer || org === s.broker || st.orgs[org]?.kind === "operator") && (x.key !== "payment" || sale));
  const who = (x: Step) => guideBy(st, s, org, x);
  return steps.map((x): PageStep => {
    const line = guideStatus(st, s, org, a, x, now, lead);
    // (only the step under way opens its documents; the rest fold to their line and open on a tap)
    const rows = x.state === "now" ? x.items.map((it) => ({ heading: it.label, line: guideItemLine(st, s, it, org, x, now) })) : [];
    const title = stepTitle(s, x.key);
    return { key: x.key, name: title, done: title, state: x.state === "done" ? "done" : x.state === "now" ? "current" : "later", day: x.when,
      by: who(x), text: line ? [line] : [], always: true, rows };
  });
}

/** Who does a step of the Guide, one line under its title ("By Ningbo Brightway and you"). */
export function guideBy(st: State, s: Shipment, org: string, x: Pick<Step, "who">): Bi | undefined {
  // (a party not named yet, the supplier of a file a broker opened, is no one to show; the agent before the file names
  // it, as the file's bill makes it: engine.ts agentOf)
  const xs = x.who.filter(Boolean).map((o) => (o === org ? b("you", "أنتم") : o === UNNAMED_AGENT ? agentOf(st, s) : st.orgs[o]?.short ?? b(o, o)));
  if (!xs.length) return undefined;
  const l = listBi(xs);
  return b(`By ${l.en}`, `المسؤول: ${l.ar}`);
}

/**
 * The lead's links a step in hand shows: all of them, except, where the step carries its act's own form, the link to the
 * set's own page, which only offers that act again (D449). A link that takes the act elsewhere stays: an eBL is passed
 * on the titles page, never by the form that records a refusal (D456).
 */
export const linksInStep = (form: boolean | undefined, links: string[]): string[] => form ? links.filter((h) => !h.includes("set=")) : links;

/**
 * A line of the step in hand, under the lead that heads it (the collecting bank's list, file-page.ts stepsLead): what the
 * lead says already is left to it, sentence by sentence, by the walks' own measure (text-props.ts leftToSay), as the
 * Guide's lines are. Run by the full walks, 11 November: "Gulf Horizon Trading marked it paid on 23 Nov 2026" in the
 * bank's lead and again on the step under it; "Return the documents to …" over "… instruction: return the documents"
 * (D455). Undefined when nothing is left, in either language.
 */
export function leftUnderLead(st: Pick<State, "orgs">, s: Shipment, lead: { title: Bi; body: Bi }, line: Bi): Bi | undefined {
  const names = pageNames(st, s), things = pageThings(s);
  const left = (l: "en" | "ar") => leftToSay(line[l], `${lead.title[l]}\n${lead.body[l]}`, names, things);
  const en = left("en"), ar = left("ar");
  return en && ar ? { en, ar } : undefined;
}

/** The line under a step of the Guide on where it stands, where there is one (guide.tsx status). */
export function guideStatus(st: State, s: Shipment, org: string, a: Actor, x: Step, now: number, lead?: { title: Bi; body?: Bi; links?: string[] }): Bi | undefined {
  const said = stepStatus(st, s, org, a, x, now, lead);
  if (!said || !lead) return said;
  // (said once on the page: what the step leading it says already is left to it, sentence by sentence, by the walks'
  // own measure of two sentences saying the same: text-props.ts leftToSay)
  const names = pageNames(st, s), things = pageThings(s);
  const left = (l: "en" | "ar") => leftToSay(said[l], `${lead.title[l]}\n${lead.body?.[l] ?? ""}`, names, things);
  const en = left("en"), ar = left("ar");
  return en && ar ? { en, ar } : undefined;
}
function stepStatus(st: State, s: Shipment, org: string, a: Actor, x: Step, now: number, lead?: { links?: string[] }): Bi | undefined {
  const leadLinks = (set: string) => !!lead?.links?.some((h) => h.includes(`set=${set}`));
  if (x.key === "payment") {
    if (x.state === "upcoming") return undefined;
    const w = paymentStepWords(st, s, org, new Date(now).toISOString());
    if (!w || w.open) return undefined;
    // (a link to the documents only, where the step leading the page links to them already)
    if (w.ask && leadLinks(w.ask)) return undefined;
    return w.text;
  }
  if (x.key === "arrival" && s.guarantee) return guaranteeLine(st, s, org);
  if (x.key === "arrival" && canRecordGuarantee(st, s, a)) return arrivedWords(st, s, org);
  if (x.key !== "declaration") return undefined;
  const d = s.declaration, isBroker = org === s.broker;
  const held = s.checklist.filter((i) => i.held && i.state !== "needs_correction" && (!s.broker || usersOf(st, s, i.type).includes(s.broker)));
  const base = d.state === "draft" ? (isBroker ? undefined : preparedWords)
    : d.state === "approved" || isDeclared(s) ? undefined
    : x.state === "now" && isBroker && held.length ? brokerWaitsWords(st, s) : undefined;
  const ind = s.dutyExempt && (org === s.importer || isBroker) ? dutyExemptWords(s)
    : canRecordIndustry(st, s, a) ? industryCoverWords(s.lines.filter((l) => industryLines(st, s).includes(l.hs)).length) : undefined;
  return base && ind ? b(`${base.en} ${ind.en}`, `${base.ar} ${ind.ar}`) : base ?? ind;
}

/** The declaration prepared by an unlicensed hand, waiting on the licensed broker (guide.tsx). */
export const preparedWords: Bi = b("Prepared, waiting for the licensed broker's approval.", "مُعدّ، بانتظار اعتماد المخلّص المرخّص.");

/**
 * What a party's link page lists as asked of it (party-screen.tsx, its "asked" card): everything it owes on the file,
 * its forwarder's too, in the order they are sent (the proforma, then the commercial invoice, which says whether the
 * packing list and the certificate of origin are still asked under Customs Instruction 43/2024, then the rest); under a
 * credit the seller's wait on it, all but the proforma; what the list says; each document's line, the day most are due
 * said once above them.
 */
export function askedList(st: State, s: Shipment, org: string, now: number) {
  const o = st.orgs[org];
  const creditWait = org === s.exporter && s.payment === "lc" && !creditConfirmed(st, s);
  const first = (i: ChecklistItem) => (i.type === "PROFORMA" ? 0 : i.type === "INV" ? 1 : 2);
  const owed = s.checklist.filter((i) => i.owner === org || sendsFor(s, { org, person: "" }, i));
  const items = owed.filter((i) => (!creditWait || i.type === "PROFORMA") && !heldForAdvance(s, i) && !heldForProforma(s, i)).sort((a, b) => first(a) - first(b));
  // nothing asked yet: what its documents wait for (the payment, or the supplier's proforma invoice)
  const held = items.length ? undefined : owed.some((i) => heldForAdvance(s, i)) ? "advance" as const : owed.some((i) => heldForProforma(s, i)) ? "proforma" as const : undefined;
  const left = items.filter(isOpen).length, fixes = items.filter((i) => isOpen(i) && i.state === "needs_correction").length;
  const counts = new Map<string, number>();
  for (const i of items) if (isOpen(i) && i.dueAt && i.addedBy !== "credit") counts.set(i.dueAt, (counts.get(i.dueAt) ?? 0) + 1);
  // (two days with as many: the sooner leads, so a document due today is never under a later date)
  const oneDue = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
  const space = bankSpace(st, s, org);
  const words = askedWords(st, s, o, { space, items: items.length, held, left, fixes, oneDue, dueCount: oneDue ? counts.get(oneDue) : undefined, now });
  const line = (it: ChecklistItem) => askedItemLine(st, s, it, o, { space: o.kind === "bank" ? space : undefined, open: isOpen(it), now });
  // (a document's own line; still to send, the day it is due unless that is the day said above the list)
  // (sent, with where a credit's amendment stands for whoever didn't add it)
  const rowLine = (it: ChecklistItem): Bi | undefined => {
    const l = line(it);
    if (!l) return oneDue && it.dueAt === oneDue ? undefined : askedDueWords(st, s, it, now);
    const d = !isOpen(it) && it.doc ? st.docs[it.doc] : undefined, am = d && d.addedFor !== org ? amendmentNote(d) : undefined;
    return am ? b(`${l.en} · ${am.en}`, `${l.ar} · ${am.ar}`) : l;
  };
  return { items, held, left, fixes, oneDue, words, line, rowLine };
}
