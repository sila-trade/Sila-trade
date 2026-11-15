import { type Bi, arN, lowerFirst, noStop } from "../i18n";
import { fmtDate, fmtNum } from "../format";
import { isDeclared, land, landIn, progress } from "./engine";
import { HOME } from "./home";
import type { Shipment, State } from "./types";

// What customs reads of a file (customs.tsx): where its documents stand, what is at stake, the value against the invoice,
// the export declaration, as functions of the file (the owner, 5 November: every sentence about a file is a function in
// the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const kwd = (n: number) => b(`${HOME.currency.code} ${fmtNum(Math.round(n), "en")}`, `${fmtNum(Math.round(n), "ar")} ${HOME.currency.ar}`);

/** Under the file's row on customs' desk: where its documents stand, and the declaration once filed. */
export function customsNotesWords(s: Shipment): Bi[] {
  const { done, total } = progress(s), fixing = s.checklist.filter((i) => i.state === "needs_correction").length;
  const out: Bi[] = [];
  // what is in has passed Sila's checks, or how many are back with their senders
  if (fixing) out.push(b(`${done} of ${total} documents checked · ${fixing} being corrected`, `${done} من ${total} مستندات مفحوصة · ${fixing} قيد التصحيح`));
  else if (done < total) out.push(b(`${done} of ${total} documents in and checked`, `${done} من ${total} مستندات مقدّمة ومفحوصة`));
  if (isDeclared(s)) out.push(s.declaration.tempNo ? b(`Filed in the customs system · ${s.declaration.tempNo}`, `قُدّم في النظام الجمركي · ${s.declaration.tempNo}`) : b("Declaration approved", "البيان معتمد"));
  return out;
}

/** Duty at stake on a signal, on the value, or on a line the export declaration states otherwise. */
export const atStakeWords = (n: number): Bi => { const k = kwd(n); return b(` · about ${k.en} at stake`, ` · نحو ${k.ar} معرّضة للخطر`); };
export const dutyAtStakeWords = (n: number): Bi => { const k = kwd(n); return b(`Duty at stake: about ${k.en}`, `الرسوم المعرّضة للخطر: نحو ${k.ar}`); };
export const lineAtStakeWords = (n: number): Bi => { const k = kwd(n); return b(`about ${k.en} of duty at stake`, `نحو ${k.ar} من الرسوم معرّضة للخطر`); };
/** What a duty-free claim waives, or leaves at stake. */
export const claimStakeWords = (n: number, pass: boolean): Bi => { const k = b(`${HOME.currency.code} ${fmtNum(n, "en")}`, `${fmtNum(n, "ar")} ${HOME.currency.ar}`); return pass ? b(`${k.en} waived`, `${k.ar} معفاة`) : b(`${k.en} at stake`, `${k.ar} معرّضة للخطر`); };

/** Customs' request for proof of the price paid: answered, or asked on its day. */
export const remitAskedWords = (q: { state: string; at: string; answer?: { at: string } }): Bi => (q.state === "answered"
  ? b(`Proof of the price paid is in, ${fmtDate(q.answer?.at ?? q.at, "en")}.`, `وصل إثبات الثمن المدفوع، ${fmtDate(q.answer?.at ?? q.at, "ar")}.`)
  : b(`Proof of the price paid asked for on ${fmtDate(q.at, "en")}.`, `طُلب إثبات الثمن المدفوع في ${fmtDate(q.at, "ar")}.`));

/** The value declared against the exporter's invoice. `gap`: the percentage below it (negative: above). */
export const declaredGapWords = (gap: number): Bi => (gap > 5 ? b(`Declared ${gap}% below the exporter's invoice. Possible undervaluation.`, `مصرّح به أقل بنسبة ${gap}% من فاتورة المصدّر. احتمال تخفيض القيمة.`)
  : gap < -5 ? b(`Declared ${-gap}% above the invoice. Freight or insurance may be included.`, `مصرّح به أعلى بنسبة ${-gap}% من الفاتورة. قد يشمل الشحن أو التأمين.`)
  : b("Matches the exporter's invoice.", "يطابق فاتورة المصدّر."));

/** The producer a certificate of origin names, registered in a free zone. */
export const freeZoneWords = (zone: Bi): Bi => b(` in the ${zone.en}`, ` في ${zone.ar}`);

/** The export declaration, not on the file: asked of the importer (and passed to the supplier), or what it would show. */
export function exportDeclWords(st: Pick<State, "orgs">, s: Shipment, asked?: { at: string }, passed = false): Bi {
  const imp = st.orgs[s.importer]?.short ?? b("the importer", "المستورد"), exp = st.orgs[s.exporter]?.short ?? b("", ""), where = s.origin.from ?? s.origin.country;
  return asked ? b(`Asked of ${imp.en} on ${fmtDate(asked.at, "en")}${passed ? `, passed to ${exp.en}` : ""}`, `طُلب من ${imp.ar} في ${fmtDate(asked.at, "ar")}${passed ? `، وأحالته إلى ${exp.ar}` : ""}`)
    : b(`Not on the file. The export declaration filed in ${landIn(where).en} states the goods and their value on leaving.`, `ليس في الملف. يذكر بيان التصدير المقدّم في ${land(where).ar} البضاعة وقيمتها عند المغادرة.`);
}

/** The customs pack's head (customs/pack/page.tsx): where the file stands in one line, and what the broker does next. */
export function packWords(st: Pick<State, "orgs">, s: Shipment, { arrived, reviewed, open }: { arrived: boolean; reviewed: boolean; open: number }) {
  const d = s.declaration, broker = st.orgs[s.broker ?? ""]?.short ?? b("the broker", "المخلّص");
  return {
    title: d.release ? (d.release.ref ? b(`Released · ${d.release.ref}`, `أُفرج عنها · ${d.release.ref}`) : b(`Released on ${fmtDate(d.release.on, "en")}`, `أُفرج عنها في ${fmtDate(d.release.on, "ar")}`))
      : d.tempNo ? b(`Filed in the customs system · ${d.tempNo}`, `قُدّم في النظام الجمركي · ${d.tempNo}`)
      : d.state === "approved" ? b("Declaration approved, to be filed in the customs system", "البيان معتمد، ويُقدَّم في النظام الجمركي")
      : d.state === "draft" ? b("Declaration prepared, waiting for the licensed broker's approval", "البيان مُعدّ، بانتظار اعتماد المخلّص المرخّص")
      : arrived ? b("Arrived, not declared yet", "وصلت، ولم يُقدَّم البيان بعد")
      : reviewed ? b("Reviewed before arrival", "رُوجع قبل الوصول") : b("Pre-arrival review", "المراجعة قبل الوصول"),
    preparing: open ? b(`${broker.en} prepares the declaration from the documents: ${open} still open.`, `يُعدّ ${broker.ar} البيان من المستندات: ${open} لم تكتمل بعد.`) : b(`Every document is in: ${broker.en} prepares the declaration.`, `اكتملت المستندات: يُعدّ ${broker.ar} البيان.`),
    files: b(`${broker.en} files it in the customs system and records its number here.`, `يقدّمه ${broker.ar} في النظام الجمركي ويسجّل رقمه هنا.`),
  };
}
/** How many of the file's documents are in. */
export const docsInWords = (done: number, total: number): Bi => b(`${done} of ${total}`, `${done} من ${total}`);
/** The officer's ask (questions.tsx): a question in words, or with it the documents picked (askDocuments). */
export const askSendWords = (n: number): Bi => (n === 0 ? b("Send", "أرسلوا") : n === 1 ? b("Ask for this document", "اطلبوا هذا المستند")
  : b(`Ask for these ${n} documents`, `اطلبوا هذه المستندات (${n})`));
/** The notice customs had before arrival, in days. */
export const noticeDaysWords = (n: number): Bi => b(`${n} days`, n <= 10 ? `${n} أيام` : `${n} يوماً`);
/** The duty at stake across the signals, and a signal's own beside others'. */
export const signalsStakeWords = (n: number): Bi => b(`Duty at stake: about ${HOME.currency.code} ${n.toLocaleString("en-GB")}`, `الرسوم المعرّضة للخطر: نحو ${n.toLocaleString("en-GB")} ${HOME.currency.ar}`);
export const signalStakeWords = (n: number): Bi => b(` · about ${HOME.currency.code} ${Math.round(n).toLocaleString("en-GB")}`, ` · نحو ${Math.round(n).toLocaleString("en-GB")} ${HOME.currency.ar}`);
/** No signals: the checks still waiting for documents, or what they note. */
export function noSignalsWords(waiting: number, checks: number, noted: Bi[]): Bi {
  if (waiting) return b(`No signals so far. ${waiting} of the ${checks} checks ${waiting === 1 ? "is" : "are"} waiting for documents.`, `لا مؤشرات حتى الآن. ${waiting} من ${arN(checks, ["فحص واحد", "فحصين", "فحوص", "فحصاً"])} بانتظار المستندات.`);
  if (noted.length) return b(`No signals. ${noted.length === 1 ? "One check notes" : `${noted.length} checks note`}: ${noted.map((c) => lowerFirst(noStop(c.en))).join("; ")}.`, `لا مؤشرات. ${noted.length === 1 ? "فحص واحد يلاحظ" : `${noted.length} فحوص تلاحظ`}: ${noted.map((c) => noStop(c.ar)).join("؛ ")}.`);
  return b("No signals. The checks pass.", "لا مؤشرات. الفحوصات سليمة.");
}
