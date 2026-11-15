import { type Bi, arDocs, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { actName, actTo, adviceTotal, collectionDue, financedBy, presentationDue, presentBy, refIn, requestName } from "./bank";
import { toBank, toBankYou } from "./bank-words";
import { originalsLine } from "./bills";
import { availableFrom, collectingOf, isLater, isOpen } from "./engine";
import { DUTY_BASIS, inSentence } from "./exemptions";
import { CUSTOMS } from "./gov";
import { laterWords, notYet } from "./item-words";
import { govName } from "./law";
import { partAr } from "./parties";
import { UNNAMED_AGENT, type Step } from "./process";
import type { ChecklistItem, Shipment, State } from "./types";

// What the file's guide says at each step of the import (guide.tsx): where the money stands, where the goods and the
// original bills are, the declaration, and each document's line, as functions of the file and of who reads it (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out). The walks call them at
// every step (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** The goods in: where the original bills of lading are (bills.ts, one answer for every screen). */
export function arrivedWords(st: Parameters<typeof originalsLine>[0], s: Shipment, org: string): Bi {
  const line = originalsLine(st, s, org);
  return line ? b(`The goods are in, and ${line.en}.`, `وصلت البضاعة، و${line.ar}.`) : b("The goods are in.", "وصلت البضاعة.");
}

/** The declaration step to the broker, with documents in the importer hasn't sent it yet. */
export const brokerWaitsWords = (st: Pick<State, "orgs">, s: Shipment): Bi => { const n = short(st, s.importer, b("the importer", "المستورد")); return b(`Starts once ${n.en} sends you the documents.`, `يبدأ بعد أن يرسل إليكم ${n.ar} المستندات.`); };

/** The shipment's exemption from duty, under the body's decision and its reference; and PAI's industrial exemption the
 * importer's certificate covers, to record. */
export function dutyExemptWords(s: Shipment): Bi | undefined {
  const ex = s.dutyExempt;
  if (!ex) return undefined;
  const n = DUTY_BASIS[ex.basis].name;
  return b(`Under ${inSentence(n.en)} ${ex.ref}.`, `بموجب ${n.ar} ${ex.ref}.`);
}
export const industryCoverWords = (n: number): Bi => b(`Your PAI certificate covers ${n} of the goods lines.`, `تشمل شهادة الإعفاء الصناعي ${n} من بنود البضاعة.`);

/** A step's documents, folded: how many, all in; or what happens, with how many. */
export const stepDocsWords = (n: number) => ({
  allIn: b(`${n} document${n === 1 ? "" : "s"}, all in`, `${arDocs(n)}، ${n === 1 ? "مقدّم" : n === 2 ? "كلاهما مقدّم" : "كلها مقدّمة"}`),
  whatHappens: n ? b(`What happens, ${n} document${n === 1 ? "" : "s"}`, `ما يحدث، ${arDocs(n)}`) : b("What happens", "ما يحدث"),
});

/**
 * A document's line under its step: who asked for it again (customs or an agency, named in full), who issues it or sends
 * it where that isn't the step's own party, and when (from its date, after what it waits for, or due). Undefined when the
 * row says nothing more than its name.
 */
export function guideItemLine(st: State, s: Shipment, it: ChecklistItem, org: string, step: Pick<Step, "who" | "when">, now: number): Bi | undefined {
  const wait = notYet(st, s, it, now), from = isLater(it, s, now) ? availableFrom(it, s) : undefined;
  // (the broker appointment the importer's standing one covers: the file takes its copy once the broker accepts the
  // shipment, actions.ts attachAppointment; manual runs M5 and M6 F48, 12 November: the row read "From you" as if owed)
  const broker = s.awaitingBroker ?? s.broker;
  const standing = it.type === "MANDATE" && isOpen(it) && !it.doc && org === s.importer && broker
    ? (st.mandates ?? []).find((m) => m.importer === s.importer && m.broker === broker && m.state === "active") : undefined;
  // (that the broker hasn't accepted yet is the page's lead, said once: run 1 of the manual runs, 15 November, read it
  // three times on one overview)
  if (standing) return b(`Covered by your appointment of ${short(st, broker!).en}`, `يغطّيه تفويضكم لـ${short(st, broker!).ar}`);
  const parts: Bi[] = [];
  // asked for by customs or an agency: who asked
  if (it.question && isOpen(it)) { const o = st.orgs[s.customs.questions.find((q) => q.id === it.question)?.org ?? CUSTOMS]; if (o) { const n = govName(o); parts.push(b(`Asked by the ${n.en}`, `بطلب من ${n.ar}`)); } }
  // a request the importer holds names who issues it; the step names who sends, a row only when it is someone else
  if (it.from && it.owner === org && st.orgs[it.from]) parts.push(b(`Issued by ${st.orgs[it.from].short.en}`, `يصدره ${partAr(s, it.from, st.orgs[it.from].kind)} ${st.orgs[it.from].short.ar}`));
  else if (!(step.who.length === 1 && (step.who[0] === it.owner || step.who[0] === UNNAMED_AGENT))) parts.push(it.owner === org ? b("From you", "منكم") : short(st, it.owner));
  // (the step's date is the row's unless it has its own)
  if (isOpen(it) && (wait || it.dueAt) && !(!wait && it.dueAt === step.when))
    parts.push(wait && from ? b(`from ${fmtDate(from, "en")}`, `من ${fmtDate(from, "ar")}`) : wait ? laterWords(it, s, st, true) : b(`due ${fmtDate(it.dueAt, "en")}`, `الموعد ${fmtDate(it.dueAt, "ar")}`));
  const shown = parts.filter((x) => x.en);
  return shown.length ? b(shown.map((x) => x.en).join(" · "), shown.map((x) => x.ar).join(" · ")) : undefined;
}

/**
 * Where the money stands on the payment step (guide.tsx paying): the supplier's to present, the bank's to decide, or what
 * the bank decided, as this party reads it. `open`: the bank's documents to open, with no more said (what the importer
 * settles is its next step's at the top of the file: a status shows once); `ask`: what the bank asks the importer, with
 * the documents to open beside it.
 */
/** Financed by the bank, the importer pays nothing now: what it marked is the trust receipt signed, or the Murabaha sale agreed. */
function financedWords(s: Shipment, bank: Bi, said: { on?: string; at: string }): Bi | undefined {
  const fin = financedBy(s), on = said.on ?? said.at;
  return fin === "trust_receipt" ? b(`You marked its trust receipt signed on ${fmtDate(on, "en")}. ${upperFirst(bank.en)} releases the documents against it`, `علّمتم إيصال الأمانة موقّعاً في ${fmtDate(on, "ar")}، ويفرج ${bank.ar} عن المستندات مقابله`)
    : fin === "murabaha" ? b(`You marked its Murabaha sale agreed on ${fmtDate(on, "en")}. ${upperFirst(bank.en)} records its sale to you, then releases the documents`, `علّمتم بيع المرابحة موافقاً عليه في ${fmtDate(on, "ar")}، ويسجّل ${bank.ar} بيعه لكم ثم يفرج عن المستندات`)
    : undefined;
}

export function paymentStepWords(st: State, s: Shipment, org: string, nowIso: string): { text?: Bi; open?: string; ask?: string } | undefined {
  const seller = short(st, s.exporter), bank = short(st, s.bank, org === s.importer ? b("your bank", "بنككم") : b("the importer's bank", "بنك المستورد"));
  const importer = short(st, s.importer, b("the importer", "المستورد"));
  // released by a bank not on Sila, in its own system: the bank's act, as the importer recorded it with its reference
  const r = s.bankRelease;
  if (r) return { text: org === s.importer
    ? b(`${bank.en} released the documents on ${fmtDate(r.on, "en")}${refIn(r.ref)}, as you recorded it`, `أفرج ${bank.ar} عن المستندات في ${fmtDate(r.on, "ar")}${refIn(r.ref)}، كما سجّلتموه`)
    : b(`${bank.en} released the documents on ${fmtDate(r.on, "en")}${refIn(r.ref)}, as ${importer.en} recorded it`, `أفرج ${bank.ar} عن المستندات في ${fmtDate(r.on, "ar")}${refIn(r.ref)}، كما سجّله المستورد ${importer.ar}`) };
  const presented = (st.bankSets ?? []).filter((x) => x.shipment === s.id && !!x.to && !!x.presentedAt && !x.replacedBy).sort((a, c) => a.presentedAt!.localeCompare(c.presentedAt!));
  const last = presented.at(-1);
  if (!last) {
    const by = s.payment === "lc" ? presentBy(st, s) : undefined;
    const due = presentationDue(st, s, nowIso);
    if (due?.held.length) return { text: b(`All in. Held before ${bank.en} on Sila's check, for ${seller.en} to decide`, `اكتملت، وأُوقفت قبل ${bank.ar} على فحص صلة لتقرّر ${seller.ar}`) };
    if (due) return { text: b(`${owns(seller.en)} documents are ready for ${bank.en}`, `مستندات ${seller.ar} جاهزة لـ${bank.ar}`) };
    // a collection: the bank takes it on first, and the documents go to it with the last of them (URC 522 Art. 1(c))
    if (s.payment === "cad") return { text: collectingOf(s)?.answer === "accepted"
      ? b(`${owns(seller.en)} documents go to ${bank.en} with the last one in. The bank then presents them to ${org === s.importer ? "you" : importer.en}`, `تُرسل مستندات ${seller.ar} إلى ${bank.ar} مع آخرها، ثم يقدّمها البنك ${org === s.importer ? "إليكم" : `إلى ${importer.ar}`}`)
      : b(`${bank.en} agrees to handle the collection first. ${upperFirst(owns(seller.en))} documents then go to it with the last one in`, `يقبل ${bank.ar} التحصيل أولاً، ثم تُرسل إليه مستندات ${seller.ar} مع آخرها`) };
    return { text: b(`The documents go to ${bank.en} as they come in, and are presented with the last one${by ? ` (last day ${fmtDate(by, "en")})` : ""}`, `تصل المستندات إلى ${bank.ar} عند ورودها، وتُقدَّم مع آخرها${by ? ` (آخر يوم ${fmtDate(by, "ar")})` : ""}`) };
  }
  const act = last.acts?.at(-1);
  // a credit's complying documents, or an accepted draft falling due: to the importer, what it pays and where it stands
  if (act && org === s.importer && ((s.payment === "lc" && act.kind === "complying") || (s.payment === "cad" && s.collection === "da" && act.kind === "accepted"))) {
    const lc = s.payment === "lc", said = lc ? last.drawee : last.atMaturity;
    if (said?.pay) return { text: financedWords(s, bank, said) ?? b(`You marked it paid. ${upperFirst(bank.en)} confirms it${lc ? " and releases the documents" : ""}`, `علّمتموه مسدّداً، ويؤكّده ${bank.ar}${lc ? " ويفرج عن المستندات" : ""}`) };
    if (!last.advice && lc) return { text: b(`Waiting for ${owns(bank.en)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank.ar}`) };
    if (said) return { text: b(`You told ${bank.en} you won't pay the draft`, `أبلغتم ${bank.ar} أنكم لن تسدّدوا الكمبيالة`) };
    return { open: last.id };
  }
  // a collection presented to the importer: to it, what it pays and where its answer stands
  if (act && s.payment === "cad" && org === s.importer && (act.kind === "presented" || act.kind === "unpaid")) {
    const da = s.collection === "da", said = last.drawee;
    if (said?.pay) return { text: (da ? undefined : financedWords(s, bank, said)) ?? (da ? b(`You marked the draft accepted on ${fmtDate(said.on ?? said.at, "en")}. ${upperFirst(bank.en)} releases the documents`, `علّمتم الكمبيالة مقبولة في ${fmtDate(said.on ?? said.at, "ar")}، ويفرج ${bank.ar} عن المستندات`)
      : b(`You marked it paid on ${fmtDate(said.on ?? said.at, "en")}. ${upperFirst(bank.en)} releases the documents once it has the funds`, `علّمتموه مسدّداً في ${fmtDate(said.on ?? said.at, "ar")}، ويفرج ${bank.ar} عن المستندات بعد وصول المبلغ`)) };
    if (!last.advice && act.kind === "presented") return { text: b(`Waiting for ${owns(bank.en)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank.ar}`) };
    if (act.kind === "unpaid") { const n = actTo(actName(s, act.kind), "importer"); return { text: b(`${bank.en}: ${n.en}${refIn(act.ref)}`, `${bank.ar}: ${n.ar}${refIn(act.ref)}`) }; }
    if (said) return { text: da ? b("You refused to accept the draft", "رفضتم قبول الكمبيالة") : b("You refused the documents", "رفضتم المستندات") };
    // what the bank asks, and for how much, once: here unless the step at the top of the file says it
    const due = last.advice ? adviceTotal(last.advice) : collectionDue(st, last);
    return { ask: last.id, text: da ? b(`${bank.en} asks you to accept the draft${due ? ` for ${due}` : ""}`, `يطلب ${bank.ar} قبولكم الكمبيالة${due ? ` بمبلغ ${due}` : ""}`) : b(`${bank.en} asks you to pay${due ? ` ${due}` : ""}`, `يطلب ${bank.ar} سداد${due ? ` ${due}` : " المبلغ"}`) };
  }
  // (the bank reading it is "you": its own acts need no name; and the importer or the seller its act names reads "you")
  const mine = org === s.bank, reader = org === s.importer ? "importer" as const : org === s.exporter ? "seller" as const : undefined;
  if (act) { const n = actTo(actName(s, act.kind, last.acts), reader); return { text: b(`${mine ? "" : `${bank.en}: `}${n.en}${refIn(act.ref)}`, `${mine ? "" : `${bank.ar}: `}${n.ar}${refIn(act.ref)}`) }; }
  const w = mine ? toBankYou(s) : toBank(s, bank);
  return { text: b(`${w.en} on ${fmtDate(last.presentedAt!, "en")}`, `${w.ar} في ${fmtDate(last.presentedAt!, "ar")}`) };
}
