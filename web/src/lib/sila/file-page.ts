import { listBi, type Bi } from "../i18n";
import { creditPending } from "./bank";
import { collectionStepList } from "./bank-card";
import { guaranteeLine } from "./bills";
import { agentOf, isDeclared } from "./engine";
import { clock } from "./env";
import { arrivedWords, brokerWaitsWords, dutyExemptWords, guideItemLine, industryCoverWords, paymentStepWords } from "./guide-words";
import type { PageBlock, PageStep } from "./page";
import { canRecordGuarantee, canRecordIndustry, industryLines, type Actor } from "./policy";
import { stepsOf, stepTitle, UNNAMED_AGENT, type Step } from "./process";
import type { Shipment, State } from "./types";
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
  const list = led ? steps?.map((x) => x.state === "current" ? { ...x, text: [...(lead!.body.en ? [lead!.body] : []), ...(x.text ?? [])] } : x) : steps;
  const own = fileViewHere(s, org);
  return [
    { id: "the step leading the page", shown: !!lead && !led, title: lead?.title, line: lead?.body },
    { id: "the collection's steps", shown: !!list, steps: list },
    // (its links to a set's documents, as the page reads them: the step leading it already opens them)
    { id: "how this import goes", shown: own, steps: own ? guideStepList(st, s, org, a, now, lead) : undefined },
  ];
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

/** The line under a step of the Guide on where it stands, where there is one (guide.tsx status). */
export function guideStatus(st: State, s: Shipment, org: string, a: Actor, x: Step, now: number, lead?: { title: Bi; body?: Bi; links?: string[] }): Bi | undefined {
  const said = stepStatus(st, s, org, a, x, now, lead);
  if (!said || !lead) return said;
  // (said once on the page: what the step leading it says already is left to it, sentence by sentence, by the walks'
  // own measure of two sentences saying the same: text-props.ts leftToSay)
  const names = Object.values(st.orgs).flatMap((o) => [o.name.en, o.short.en, o.name.ar, o.short.ar]);
  const left = (l: "en" | "ar") => leftToSay(said[l], `${lead.title[l]}\n${lead.body?.[l] ?? ""}`, names);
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
