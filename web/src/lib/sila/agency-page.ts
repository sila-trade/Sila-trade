import { decisionTone } from "./tones";
import { msg, fragment } from "./msg";
import { type Bi, listBi } from "../i18n";
import { kwDayOf } from "../format";
import { agencyOwnRecord, agencyChecks, agencyScope, BOOKING, checkSummary, deskActsFor, finalFor, outcomeName, pathName, releaseOf, sideSharedFor, suggestPath } from "./agency";
import { agencyStatusWords, arrivesAfterWords, byDocument, stillToComeOf, checkedCountWords, docProblemsWords, pathShort, termsOfSaleWords, yoursToCheckWords } from "./agency-words";
import { AG_SCREEN_UI } from "./agency-ui";
import { authority } from "./law";
import { docOn, termsWords } from "./catalog";
import { hasArrived } from "./engine";
import { deskWork } from "./conformity";
import { arrivalOf } from "./conformity";
import { isReleased } from "./engine";
import { onePage, pageNames, pageThings, type PageBlock, type PageStep } from "./page";
import { agencyDecides, flags, outcomeBlockers, refusals } from "./procedure";
import type { Org, Shipment, State } from "./types";
import { seesDoc } from "./view";

const b = (en: string, ar: string): Bi => ({ en, ar });

// The agency's file (agency/file/page.tsx) as data (page.ts): its steps on the goods, who is on the file, and the tabs
// after. The page draws it; the walks read it at every step of every generated file, in both languages, with the page
// checks (text-props.ts saidTwiceOnPage, dayTwice), and onePage says each thing once.

const CHECK = { name: b("Check the documents", "مراجعة المستندات"), done: b("Documents checked", "رُوجعت المستندات") };
const PLAN = { name: b("Plan on arrival", "الخطة عند الوصول"), done: b("Planned", "خُطّط لها") };
const OUTCOME = b("Outcome", "النتيجة");
const INSPECT = { name: b("Inspection", "المعاينة"), done: b("Inspected", "تمت المعاينة") };
const SAMPLES = { name: b("Samples", "العينات"), done: b("Samples drawn", "سُحبت العينات") };
const RESULTS = { name: b("Laboratory results", "نتائج المختبر"), done: b("Results in", "وردت النتائج") };

/** What a set of results says once all are in: conforms, or the tests the goods fail on. */
const verdict = (ts: { test: Bi; result?: { pass: boolean } }[]): Bi => ts.some((t) => t.result && !t.result.pass)
  ? fragment(msg("deskWork.failed", { tests: { list: ts.filter((t) => t.result && !t.result.pass).map((t) => ({ text: t.test, noun: true as const })) } }))
  : b("Conforms", "مطابقة");

/**
 * The agency's work on a shared file, as steps (agency.tsx AgencySteps): check the documents against its rules before the
 * goods land, plan what happens on arrival, and record the outcome its own system decided. Planning doesn't wait for the
 * documents, so more than one step can be in hand at once. `planning`: the agency opened the plan's form ahead of its
 * turn, or to change it.
 */
export function agencyStepList(st: State, s: Shipment, org: Org, now: number, planning = false): PageStep[] {
  const side = s.agencies?.[org.id];
  const checks = agencyChecks(st, s, org), sum = checkSummary(checks);
  const released = releaseOf(s, org);
  const before = agencyDecides(s, org.id, st) && !released;
  // what the agency's outcome usually waits for (procedure.ts): the goods here. The decision is the agency's: it may
  // record it before, and the file records what was open
  const toDecide = outcomeBlockers(st, s, org.id, "-");
  const who = (p?: string) => st.people[p ?? ""]?.name;
  const o = side?.outcome;
  // a re-test isn't the outcome yet: the agency records another once the result is in
  const final = o && finalFor(org, o.kind) ? o : undefined;
  const relDoc = released?.doc ? st.docs[released.doc] : undefined;
  // a body without its own scheme here has no plan step: it decides in its own system
  const plans = (agencyScope(org)?.paths.length ?? 0) > 0;
  const ahead = before && !hasArrived(s, now);
  const yours = s.checklist.filter((i) => i.doc && seesDoc(st, s, org.id, i.doc)).map((i) => docOn(s, i.type));
  const checked = checks.length ? checkedCountWords(checks.length) : undefined;
  const check: PageStep = side?.checked ? { key: "check", ...CHECK, state: "done", meta: { who: who(side.checked.by), at: side.checked.at, extra: checked } }
    : before ? { key: "check", ...CHECK, state: "current", form: true,
      text: [checks.length ? undefined
        // a body whose rules Sila doesn't check: the documents it has on the file, to check in its own terms
        : yours.length ? yoursToCheckWords(yours) : b("Nothing to check on the documents for these goods.", "لا شيء يُفحص في مستندات هذه البضاعة."),
        sum.fail ? b("You mark them checked once they're put right.", "تعلّمونها مراجَعةً بعد تصحيحها.") : stillToComeOf(s, byDocument(checks)).length ? b("You mark them checked once they're all in.", "تعلّمونها مراجَعةً بعد وصولها كلها.") : undefined].filter((t): t is Bi => !!t) }
    : { key: "check", ...CHECK, state: "skipped", meta: { status: released ? b("Not checked here before your certificate was issued", "لم تُراجع هنا قبل إصدار شهادتكم") : b("Not checked before the declaration", "لم تُراجع قبل تقديم البيان"), extra: checked } };
  const booked = side?.booked;
  const plan: PageStep | undefined = !plans ? undefined
    : side?.plan && !planning ? { key: "plan", ...PLAN, state: "done", form: before ? true : undefined,
      meta: { status: pathName(org, side.plan.path), who: who(side.plan.by),
        // (the appointment as the agency's system made it; the importer and broker see it only where the agency's work is shared)
        extra: listBi([...(booked ? [fragment(msg("agency.agencyStatusWords.1", { n: { text: BOOKING[booked.kind] }, at: { date: booked.on }, ref: { text: booked.place } })),
          ...(booked.ref ? [fragment(msg("deskWork.booking", { ref: { code: booked.ref } }))] : []), ...(booked.units?.length ? [listBi(booked.units.map((u) => b(u, u)), { and: false })] : []),
          ...(booked.inspector ? [fragment(msg("deskWork.inspector", { who: { person: booked.inspector } }), { st })] : []), ...(booked.cold ? [b("Cold storage", "تخزين مبرّد")] : []), ...(booked.until ? [fragment(msg("deskWork.until", { on: { date: booked.until } }))] : [])] : []),
          ...(sideSharedFor(org) ? [b("the importer and broker see it", "يراه المستورد والمخلّص")] : [])], { and: false }) },
      // the arrival moved past the day planned: the goods aren't there on it
      warn: before && booked && s.eta && kwDayOf(booked.on) < kwDayOf(s.eta) ? arrivesAfterWords(s.eta) : undefined }
    : before && (side?.checked || planning || !ahead) ? { key: "plan", ...PLAN, state: "current", form: true }
    // one step at a time: the plan follows the documents, unless the agency plans ahead of them
    : before ? { key: "plan", ...PLAN, state: "later", hint: b("Once the documents are checked.", "بعد مراجعة المستندات."), form: true }
    : { key: "plan", ...PLAN, state: "skipped", meta: { status: released ? b("Your certificate was issued: nothing to plan", "صدرت شهادتكم: لا شيء للتخطيط") : b("Not planned before the declaration", "لم يُخطط قبل تقديم البيان") } };
  // an outcome recorded that isn't final yet (a re-test): what it was, on its own line
  const earlier = o && !final ? fragment(msg("agencyPage.agencyStepList.1", { kind: { text: outcomeName(org, o.kind) }, ref: { code: `${o.ref}` }, at: { date: o.at } })) : undefined;
  const outcome: PageStep = final ? { key: "outcome", name: OUTCOME, done: outcomeName(org, final.kind), state: "done",
      meta: { status: b("decided", "صدر"), ref: final.ref, who: who(final.by), at: final.at,
        extra: final.note || (relDoc && relDoc.number !== final.ref) ? listBi([...(final.note ? [b(final.note, final.note)] : []), ...(relDoc && relDoc.number !== final.ref ? [fragment(msg("agencyPage.agencyStepList.2", { label: { name: released!.label }, number: { code: `${relDoc.number}` } }))] : [])], { and: false }) : undefined } }
    : !toDecide.length ? { key: "outcome", name: OUTCOME, done: OUTCOME, state: "current", form: true, text: earlier ? [earlier] : [] }
    // (the goods not here yet: the agency may record its decision before, and the file records what was open)
    : !refusals(toDecide).length ? { key: "outcome", name: OUTCOME, done: OUTCOME, state: "later", form: true,
      hint: earlier ? fragment(msg("check.validity.pass", { certs: { list: [{ text: earlier }, { text: flags(toDecide)[0].reason }], join: "stop" } })) : flags(toDecide)[0].reason }
    : { key: "outcome", name: OUTCOME, done: OUTCOME, state: "later", hint: toDecide[0].reason };
  // the desk's own work on the goods, under its plan: the inspection at the goods (any plan with a day and place), the
  // samples drawn and what the laboratory found on them (a plan for samples)
  const work = deskWork(st, s, org), open = !final && before;
  const reportOf = (ts: { result?: { report: string; by: string; at: string } }[]) => ts.map((t) => t.result).filter((r) => !!r).at(-1);
  const inspected = reportOf(work.inspection);
  const inspection: PageStep | undefined = !work.inspection.length ? undefined
    : work.inspection.every((t) => t.result) ? { key: "inspection", ...INSPECT, state: "done", ...(open ? { form: true as const } : {}),
      meta: { status: verdict(work.inspection), ref: inspected!.report, who: who(inspected!.by), at: inspected!.at } }
    : open ? { key: "inspection", ...INSPECT, state: "current", form: true }
    : { key: "inspection", ...INSPECT, state: "skipped", meta: { status: b("Not recorded here", "لم تُسجّل هنا") } };
  const sampling = side?.plan?.path === "sample";
  const samples: PageStep | undefined = !sampling ? undefined
    : work.samples.length ? { key: "samples", ...SAMPLES, state: "done", ...(open ? { form: true as const } : {}),
      meta: { who: who(work.samples.at(-1)!.sample.by), at: work.samples.at(-1)!.sample.at } }
    : open ? { key: "samples", ...SAMPLES, state: "current", form: true }
    : { key: "samples", ...SAMPLES, state: "skipped", meta: { status: b("Not recorded here", "لم تُسجّل هنا") } };
  const labTests = work.samples.flatMap((x) => x.tests), lab = reportOf(labTests);
  const results: PageStep | undefined = !sampling ? undefined
    : labTests.length && labTests.every((t) => t.result) ? { key: "results", ...RESULTS, state: "done", ...(open ? { form: true as const } : {}),
      meta: { status: verdict(labTests), who: who(lab!.by), at: lab!.at } }
    : open && labTests.length ? { key: "results", ...RESULTS, state: "current", form: true }
    : open ? { key: "results", ...RESULTS, state: "later", hint: b("Once samples are drawn.", "بعد سحب العينات.") }
    : { key: "results", ...RESULTS, state: "skipped", meta: { status: b("Not recorded here", "لم تُسجّل هنا") } };
  // (what is still to come from the laboratory and the inspector, beside the outcome that usually waits for it)
  const toCome = open && (inspection || samples) && work.pending ? fragment(msg("deskWork.toCome", { n: { n: work.pending } })) : undefined;
  const decide = toCome && outcome.state === "current" ? { ...outcome, text: [...(outcome.text ?? []), toCome] } : outcome;
  return [check, ...(plan ? [plan] : []), ...(inspection ? [inspection] : []), ...(samples ? [samples] : []), ...(results ? [results] : []), decide];
}

/** The agency's file, tab by tab, for the agency reading it; each tab a page of its own, said once. */
export function agencyFilePage(st: State, s: Shipment, org: Org, now: number, planning = false): Record<"review" | "documents" | "goods" | "questions" | "history", PageBlock[]> {
  const acts = deskActsFor(org), one = (bs: PageBlock[]) => onePage(bs, pageNames(st, s), pageThings(s));
  return {
    review: one([
      // its steps where agencies act on Sila (env.ts); else where its decision stands (agency.tsx AgencyDecision)
      acts ? { id: "the steps", shown: true, title: b("Steps", "الخطوات"), line: agencyStatusWords(st, s, org, now), steps: agencyStepList(st, s, org, now, planning), act: true }
        : { id: "the decision", shown: true },
      // (the tests the shipment calls for, right under where it stands: conformity.ts arrivalOf; gone once the goods are
      // released: the decision says it)
      ((c) => ({ id: "the tests", shown: !!c && !isReleased(s), card: c ? [c] : [] }))(arrivalOf(st, s, org)),
      // (the documents as Sila checked them against the desk's rules, where the steps don't carry them)
      { id: "the documents", shown: !acts },
      { id: "who's on the file", shown: true, title: b("Who's on the file", "أطراف الملف"), line: termsOfSaleWords(termsWords(s)) },
    ]),
    documents: one([{ id: "the checklist", shown: true }]),
    goods: one([{ id: "the goods", shown: true }]),
    questions: one([{ id: "the questions", shown: acts }]),
    history: one([{ id: "the timeline", shown: true, title: b("Timeline", "السجل الزمني") }, { id: "on the chain", shown: true }, { id: "who viewed it", shown: true }]),
  };
}

/**
 * A file's row on an agency's desk (agency/page.tsx, agency.tsx AgencyRow): the problems Sila found on its documents
 * while the file is the agency's to decide; then where it stands for the agency, the first that holds: released, its
 * plan (and the sampling or inspection booked), the decision the broker recorded from the agency's notice, or the plan
 * the agency's rules give (shown while agencies only view, or marked "To plan" off the to-do list); and its documents
 * still to come. The screen lays it out; the walks read it.
 */
export function agencyRowCard(st: State, s: Shipment, o: Org, inTodo = false) {
  const side = s.agencies?.[o.id], open = agencyDecides(s, o.id, st), checks = agencyChecks(st, s, o), c = checkSummary(checks);
  const decided = s.after?.[`decision:${authority(o)}`], plan = open ? suggestPath(st, s, o) : undefined, suggested = plan?.path;
  const mark: { tone: "ok" | "bad" | "warn" | "plain" | "muted"; text: Bi; booked?: { kind: Bi; on: string } } | undefined =
    // (what the importer's side recorded for it, from its notice, says so: audit KWF-01)
    (releaseOf(s, o) || decided) && !agencyOwnRecord(st, s, o) ? { tone: "plain", text: AG_SCREEN_UI.recordedForYou }
    : releaseOf(s, o) ? { tone: "ok", text: AG_SCREEN_UI.released }
    : side?.plan ? { tone: "plain", text: pathShort(o, side.plan.path), ...(side.booked ? { booked: { kind: BOOKING[side.booked.kind], on: side.booked.on } } : {}) }
    : decided ? { tone: decisionTone(decided.kind === "refused", decided.kind !== "refused"), text: decided.kind === "refused" ? AG_SCREEN_UI.refused : AG_SCREEN_UI.released }
    : suggested && !deskActsFor(o) ? { tone: "muted", text: pathShort(o, suggested) }
    // (goods that go to different plans leave the file's to the inspector: still to plan; agency.ts planParts)
    : (suggested || plan?.parts) && deskActsFor(o) && !inTodo ? { tone: "warn", text: AG_SCREEN_UI.toPlan } : undefined;
  return { problems: open && c.fail > 0 ? docProblemsWords(c.fail) : undefined, mark,
    toCome: open && !c.fail && stillToComeOf(s, byDocument(checks)).length > 0 && !side?.plan ? AG_SCREEN_UI.documentsToCome : undefined };
}
