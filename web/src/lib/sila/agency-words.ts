import { type Bi, arDocsOf, arN, arProblems, lowerFirst, owns, listIn } from "../i18n";
import { fmtDate } from "../format";
import { agencyChecks, agencyScope, BOOKING, checkSummary, finalFor, outcomeName, pathName, PLACES, regimeOf, releaseOf, type AgencyCheck } from "./agency";
import { againName, DOC, POSTS, reissuedByIssuer } from "./catalog";
import { hasArrived, isOpen } from "./engine";
import { partAr } from "./parties";
import { agencyDecides, outcomeBlockers } from "./procedure";
import type { AgencyPath, AgencySide, DocType, Measure, Org, Outcome, Shipment, State } from "./types";

// What the agency's desk says (components/sila/agency.tsx): where a file stands for the agency, what is wrong with its
// documents and what it asks for, its plan and its outcome, as functions of the file and of the agency reading it (the
// owner, 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const on = (iso: string) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));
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
  ? [b(`Veterinary quarantine, ${POSTS[s.post].name.en}`, `المحجر البيطري، ${POSTS[s.post].name.ar}`)]
  : [b(`Inspection yard, ${POSTS[s.post].name.en}`, `ساحة المعاينة، ${POSTS[s.post].name.ar}`), PLACES[1]];

/** The checks by what they are about: each document in turn, then the goods themselves (shelf life, a measure). */
export type About = { key: string; name: Bi; doc?: DocType; checks: AgencyCheck[] };
export function byDocument(checks: AgencyCheck[]): About[] {
  const out = new Map<string, About>();
  for (const c of checks) {
    const goods = !c.doc || c.fixed === false;
    const key = goods ? "goods" : c.doc!;
    const a = out.get(key) ?? { key, name: goods ? b("The goods", "البضاعة") : DOC[c.doc!].name, doc: goods ? undefined : c.doc, checks: [] };
    a.checks.push(c);
    out.set(key, a);
  }
  return [...out.values()];
}
/** The agency's request for a document, while the document it asked for is still owed (a reply in words doesn't settle it). */
export const askedFor = (s: Pick<Shipment, "customs" | "checklist">, org: string, doc?: DocType) =>
  s.customs.questions.find((q) => q.org === org && q.type === doc && s.checklist.some((i) => i.question === q.id && isOpen(i)));
/** The worst a document's checks found. */
export const worst = (a: About) => (a.checks.some((c) => c.state === "fail") ? "fail" : a.checks.some((c) => c.state === "warn") ? "warn" : a.checks.some((c) => c.state === "pending") ? "pending" : "pass");

/** What the agency asks for a document it found wrong: what it found, and a replacement (a certificate, from whoever
 * issued it) or an amended one (the supplier's own papers); before arrival, before the goods arrive. */
export function askAgainText(doc: DocType, found: AgencyCheck[], ahead: boolean): Bi {
  const said = found.filter((c) => c.state === "fail" || c.state === "warn");
  const en = said.map((c) => c.detail.en).join("; "), ar = said.map((c) => c.detail.ar).join("؛ ");
  const please = reissuedByIssuer(doc)
    ? b("Please send a replacement from the authority that issued it", "يرجى إرسال نسخة بديلة من الجهة التي أصدرتها")
    : b("Please send an amended one", "يرجى إرسال نسخة معدّلة");
  return ahead ? b(`${en}. ${please.en} before the goods arrive.`, `${ar}. ${please.ar} قبل وصول البضاعة.`) : b(`${en}. ${please.en}.`, `${ar}. ${please.ar}.`);
}
/** The press that asks for every document found wrong: one by its name, several by their count. */
export const askAgainWords = (docs: DocType[]): Bi => docs.length === 1
  ? b(`Ask for ${reissuedByIssuer(docs[0]) ? "a" : "an"} ${lowerFirst(againName(docs[0]).en)}`, `اطلبوا ${againName(docs[0]).ar}`)
  : b(`Ask for the ${docs.length} documents again`, `اطلبوا المستندات مجدداً (${docs.length})`);

/** The problems on a file's documents, on the agency's list. */
export const docProblemsWords = (n: number): Bi => b(`${n} document problem${n === 1 ? "" : "s"}`, `${arProblems(n)} في المستندات`);
/** Where the documents stand, on the documents card: the problems, what is still to come, or all in order. */
export const docsStandWords = (sum: { fail: number; pending: number }, checked: boolean): Bi | undefined => sum.fail ? b(`${sum.fail} problem${sum.fail === 1 ? "" : "s"}`, arProblems(sum.fail))
  : sum.pending ? waitingForWords(sum.pending)
  : checked ? b("In order", "سليمة") : undefined;
const waitingForWords = (n: number): Bi => b(`Waiting for ${n} document${n === 1 ? "" : "s"}`, `بانتظار ${arDocsOf(n)}`);
/** Every check Sila ran on the documents, on demand. */
export const checkedCountWords = (n: number): Bi => b(`What Sila checked (${n})`, `ما فحصته صلة (${n})`);
/** When the agency asked for a document (or for proof) and is still owed it. */
export const requestedOnWords = (at: string): Bi => b(`Requested ${fmtDate(at, "en")}`, `طُلب ${fmtDate(at, "ar")}`);
export const askedOnWords = (at: string): Bi => b(`Asked ${fmtDate(at, "en")}`, `طُلب ${fmtDate(at, "ar")}`);
/** The documents a body whose rules Sila doesn't check has on the file: to check in its own terms, or only to read. */
export const yoursToCheckWords = (docs: Bi[]): Bi => b(`Yours to check, under Documents: ${listIn(docs.map((x) => x.en), "en", { and: false })}.`, `للمراجعة، في المستندات: ${listIn(docs.map((x) => x.ar), "ar", { and: false })}.`);
export const onFileWords = (docs: Bi[]): Bi => b(`On the file: ${listIn(docs.map((x) => x.en), "en", { and: false })}.`, `في الملف: ${listIn(docs.map((x) => x.ar), "ar", { and: false })}.`);
/** The arrival moved past the day planned: the goods aren't there on it. */
export const arrivesAfterWords = (eta: string): Bi => b(`The goods now arrive on ${fmtDate(eta, "en")}, after this day.`, `تصل البضاعة الآن في ${fmtDate(eta, "ar")}، بعد هذا اليوم.`);
/** Proof of conformity the agency asks the broker to add to the file. */
export const addProofText = (what: Bi, goods: Bi): Bi => b(`Please add the ${lowerFirst(what.en)} for the ${goods.en.toLowerCase()} to the file.`, `يرجى إضافة ${what.ar} الخاصة بـ${goods.ar} إلى الملف.`);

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
  const before = agencyDecides(s, org.id) && !releaseOf(s, org);
  const o = side?.outcome;
  // a re-test isn't the outcome yet: the agency records another once the result is in
  const final = o && finalFor(org, o.kind) ? o : undefined;
  if (final) { const n = outcomeShort(org, final.kind); return b(`${n.en} on ${fmtDate(final.at, "en")} · ${final.ref}`, `${n.ar} في ${fmtDate(final.at, "ar")} · ${final.ref}`); }
  // a release under undertaking or a re-test stands until the final outcome, even recorded before the goods arrived
  if (o) { const n = outcomeName(org, o.kind); return b(`${n.en} (${o.ref}). The final outcome is decided in your system. You may record it here`, `${n.ar} (${o.ref}). تُقرَّر النتيجة النهائية في نظامكم، ويمكنكم تسجيلها هنا`); }
  // what the outcome usually waits for (procedure.ts): the goods here
  if (!outcomeBlockers(st, s, org.id, "-").length) {
    const filed = s.declaration.finalNo ?? s.declaration.tempNo;
    return filed ? b(`Filed in the customs system as ${filed}. The outcome is decided in your system. You may record it here`, `قُدّم في النظام الجمركي برقم ${filed}. تُقرَّر النتيجة في نظامكم، ويمكنكم تسجيلها هنا`)
      : b("Arrived. The outcome is decided in your system. You may record it here", "وصلت البضاعة. تُقرَّر النتيجة في نظامكم، ويمكنكم تسجيلها هنا");
  }
  if (before) {
    // the problems it hasn't asked about yet, then what it asked for and is still owed
    const unasked = byDocument(checks).filter((g) => worst(g) === "fail" && (!g.doc || !askedFor(s, org.id, g.doc)));
    if (sum.fail && unasked.length) return b(`${sum.fail} problem${sum.fail === 1 ? "" : "s"} in the documents: ask for them to be put right before arrival`, `${arProblems(sum.fail)} في المستندات: اطلبوا تصحيحها قبل الوصول`);
    const owed = owedTo(s, org.id);
    if (owed.length) {
      const owing = (k: "en" | "ar", and: string) => [...new Set(owed.map((i) => (st.orgs[i.owner]?.short ?? NO_NAME)[k]))].join(and);
      return b(`Documents requested: waiting on ${owing("en", " and ")}, due ${fmtDate(owed[0].dueAt!, "en")}`, `طُلبت المستندات: بانتظار ${owing("ar", " و")}، الموعد ${fmtDate(owed[0].dueAt!, "ar")}`);
    }
    // a body without its own scheme here has no plan step: it decides in its own system
    const plans = (agencyScope(org)?.paths.length ?? 0) > 0;
    if (plans && !side?.plan) return hasArrived(s, now) ? b("To plan", "للتخطيط") : s.eta ? b(`To plan before arrival on ${fmtDate(s.eta, "en")}`, `للتخطيط قبل الوصول في ${fmtDate(s.eta, "ar")}`) : b("To plan before arrival", "للتخطيط قبل الوصول");
    if (!side?.checked) return sum.pending ? waitingForWords(sum.pending) : b("Documents to sign off", "مستندات للمراجعة");
  }
  if (s.eta && hasArrived(s, now)) {
    const booked = side?.booked ? { en: ` · ${BOOKING[side.booked.kind].en} on ${fmtDate(side.booked.on, "en")}`, ar: ` · ${BOOKING[side.booked.kind].ar} في ${fmtDate(side.booked.on, "ar")}` } : NO_NAME;
    return b(`Arrived on ${fmtDate(s.eta, "en")}${booked.en}`, `وصلت في ${fmtDate(s.eta, "ar")}${booked.ar}`);
  }
  return s.eta ? b(`Ready for arrival on ${fmtDate(s.eta, "en")}`, `جاهز للوصول في ${fmtDate(s.eta, "ar")}`) : b("Ready for arrival", "جاهز للوصول");
}

/** Where the file stands while agencies only view on Sila, before its decision is recorded: filed, arrived, arriving. */
export function agencyViewWords(s: Shipment, now: number | string): Bi {
  const filed = s.declaration.finalNo ?? s.declaration.tempNo;
  if (filed) return b(`Filed in the customs system as ${filed}`, `قُدّم في النظام الجمركي برقم ${filed}`);
  if (!s.eta) return b("Arrival date not known yet", "لم يُعرف موعد الوصول بعد");
  const d = on(s.eta);
  return hasArrived(s, now) ? b(`Arrived on ${d.en}`, `وصلت في ${d.ar}`) : b(`Arrives on ${d.en}`, `تصل في ${d.ar}`);
}
/** Who records the agency's decision: the broker or the importer, from its notice; once recorded, who did. */
export function decisionRecordWords(st: Pick<State, "orgs">, s: Shipment, rec?: { org?: string }): Bi {
  if (!rec) return b("You decide in your own system. The broker records your decision here, with its reference, from your notice.", "تبتّون في نظامكم، ويسجّل المخلّص قراركم هنا بمرجعه من إشعاركم.");
  const who = st.orgs[rec.org ?? ""]?.short ?? NO_NAME;
  return b(`Recorded by ${who.en} from your notice.`, `سجّلها ${partAr(s, rec.org, st.orgs[rec.org ?? ""]?.kind)} ${who.ar} من إشعاركم.`);
}
/** Who recorded a body's decision from its notice: the person, or its company where the reader doesn't see its people. */
export const recordedByWords = (st: Pick<State, "people" | "orgs">, by: string, org: string): Bi => {
  const n = st.people[by]?.name ?? st.orgs[org]?.short ?? NO_NAME;
  return b(`recorded by ${n.en}`, `سجّله ${n.ar}`);
};

/** On an approval, for the importer and the broker: what the agency plans, the day expected, and its documents checked. */
export function agencyNoteWords(o: Pick<Org, "id" | "agencies" | "short">, side: AgencySide): Bi | undefined {
  const parts: Bi[] = [];
  if (side.plan) { const p = pathShort(o, side.plan.path); parts.push(b(`${o.short.en}: ${p.en}`, `${o.short.ar}: ${p.ar}`)); }
  if (side.booked) parts.push(b(`${BOOKING[side.booked.kind].en} expected ${fmtDate(side.booked.on, "en")}, ${side.booked.place.en}`, `${BOOKING[side.booked.kind].ar} متوقعة ${fmtDate(side.booked.on, "ar")}، ${side.booked.place.ar}`));
  if (side.checked) parts.push(b(`${o.short.en} checked the documents`, `راجعت ${o.short.ar} المستندات`));
  return parts.length ? b(parts.map((x) => x.en).join(" · "), parts.map((x) => x.ar).join(" · ")) : undefined;
}

/** What a refusal does to the supplier: it goes on its record; under the food scheme two make its food high risk. */
export function refusalRecordWords(org: Pick<Org, "id" | "agencies">, supplier?: Bi): Bi {
  const exp = supplier ?? b("the supplier", "المورد");
  return regimeOf(org)?.scheme === "food"
    ? b(`A refusal goes on ${owns(exp.en)} record. Two refusals make its food high risk.`, `يُسجَّل الرفض في سجل ${exp.ar}. ورفضان يجعلان أغذيته عالية الخطورة.`)
    : b(`A refusal goes on ${owns(exp.en)} record, shown on its next files.`, `يُسجَّل الرفض في سجل ${exp.ar}، ويظهر في ملفاته التالية.`);
}
/** How often the agency refused the supplier's consignments. */
export const refusedTimesWords = (n: number): Bi => b(`Refused by you ${n === 1 ? "once" : `${n} times`}`, `رفضتم شحناته ${arN(n, ["مرة واحدة", "مرتين", "مرات", "مرة"])}`);
/** When a measure was lifted, and by which circular. */
export const liftedWords = (lifted: NonNullable<Measure["lifted"]>): Bi => lifted.circular
  ? b(`lifted by ${lifted.circular.ref}, ${fmtDate(lifted.circular.issued ?? lifted.at, "en")}`, `رُفع بالتعميم ${lifted.circular.ref}، ${fmtDate(lifted.circular.issued ?? lifted.at, "ar")}`)
  : b(`lifted ${fmtDate(lifted.at, "en")}`, `رُفع ${fmtDate(lifted.at, "ar")}`);

/** The days the agency waits before its backstop: set, or the default. */
export const backstopSetWords = (days: number, dflt: number): Bi => b(`Set to ${days}. Clear it to go back to ${dflt}.`, `محدَّد بـ${days}. امسحوه للعودة إلى ${dflt}.`);
export const backstopDefaultWords = (dflt: number): Bi => b(`Not set: ${dflt} days.`, `غير محدَّد: ${dflt} أيام.`);
/** The terms of sale, with their named place. */
export const termsOfSaleWords = (terms: Bi): Bi => b(`Terms of sale: ${terms.en}`, `شروط البيع: ${terms.ar}`);
