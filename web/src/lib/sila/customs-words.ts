import { countOf, msg, renderBi, fragment, edged } from "./msg";
import { type Bi, lowerFirst, noStop } from "../i18n";
import { fmtHomeAt } from "../format";
import { declarationOf, declStage, isDeclared, landIn, progress, releaseOf } from "./engine";
import type { Shipment, State } from "./types";
import { sentBack } from "./rows";

// What customs reads of a file (customs.tsx): where its documents stand, what is at stake, the value against the invoice,
// the export declaration, as functions of the file (the owner, 5 November: every sentence about a file is a function in
// the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const kwd = (n: number, whole = true): Bi => ({ en: fmtHomeAt(n, "en", whole ? 0 : undefined), ar: fmtHomeAt(n, "ar", whole ? 0 : undefined) });

/** Under the file's row on customs' desk: where its documents stand, and the declaration once filed. */
export function customsNotesWords(s: Shipment): Bi[] {
  const { done, total } = progress(s), fixing = s.checklist.filter((i) => sentBack(i)).length;
  const out: Bi[] = [];
  // what is in has passed Sila's checks, or how many are back with their senders
  if (fixing) out.push(renderBi(msg("customs.docsChecked", { done: { n: done }, total: { n: total }, fixing: { n: fixing } })));
  else if (done < total) out.push(renderBi(msg("customs.docsIn", { done: { n: done }, total: { n: total } })));
  if (isDeclared(s)) out.push(declarationOf(s).tempNo ? renderBi(msg("notice.recordFiled.2", { file: { code: `${declarationOf(s).tempNo}` } })) : b("Declaration approved", "البيان معتمد"));
  return out;
}

/** Duty at stake on a signal, on the value, or on a line the export declaration states otherwise. */
export const atStakeWords = (n: number): Bi => { const k = kwd(n); return edged(fragment(msg("customs.atStakeWords.1", { k: { text: k } })), " ", ""); };
export const dutyAtStakeWords = (n: number): Bi => { const k = kwd(n); return renderBi(msg("customs.dutyAtStakeWords.1", { k: { text: k } })); };
export const lineAtStakeWords = (n: number): Bi => { const k = kwd(n); return fragment(msg("customs.lineAtStakeWords.1", { k: { text: k } })); };
/** What a duty-free claim waives, or leaves at stake. */
export const claimStakeWords = (n: number, pass: boolean): Bi => { const k = kwd(n, false); return pass ? fragment(msg("customs.claimStakeWords.1", { k: { text: k } })) : fragment(msg("customs.claimStakeWords.2", { k: { text: k } })); };

/** Customs' request for proof of the price paid: answered, or asked on its day. */
export const remitAskedWords = (q: { state: string; at: string; answer?: { at: string } }): Bi => (q.state === "answered"
  ? renderBi(msg("customs.remit.in", { at: { date: q.answer?.at ?? q.at } }))
  : renderBi(msg("customs.remitAskedWords.1", { at: { date: q.at } })));

/** The value declared against the exporter's invoice. `gap`: the percentage below it (negative: above). */
export const declaredGapWords = (gap: number): Bi => (gap > 5 ? renderBi(msg("customs.declaredGapWords.1", { gap: { code: `${gap}` } }))
  : gap < -5 ? renderBi(msg("customs.declaredGapWords.2", { gap: { code: `${-gap}` } }))
  : b("Matches the exporter's invoice.", "يطابق فاتورة المصدّر."));

/** The producer a certificate of origin names, registered in a free zone. */
export const freeZoneWords = (zone: Bi): Bi => edged(fragment(msg("customs.freeZoneWords.1", { zone: { text: zone } })), " ", "");

/** The export declaration, not on the file: asked of the importer (and passed to the supplier), or what it would show. */
export function exportDeclWords(st: Pick<State, "orgs">, s: Shipment, asked?: { at: string }, passed = false): Bi {
  const where = s.origin.from ?? s.origin.country;
  return asked ? renderBi(msg("customs.exportDeclWords.1", { imp: { org: s.importer, or: msg("part.importer") }, at: { date: asked.at }, exp: { org: s.exporter }, passed: { key: passed ? "yes" : "no" } }), { st })
    : renderBi(msg("customs.exportDecl.notOnFile", { decl: { docType: "EXPORTDECL" }, land: { text: landIn(where) } }), { s });
}

/** The customs pack's head (customs/pack/page.tsx): where the file stands in one line, and what the broker does next. */
export function packWords(st: Pick<State, "orgs">, s: Shipment, { arrived, reviewed, open }: { arrived: boolean; reviewed: boolean; open: string[] }) {
  const d = declarationOf(s);
  return {
    title: releaseOf(s) ? (releaseOf(s)!.ref ? renderBi(msg("customs.packWords.1", { ref: { code: `${releaseOf(s)!.ref}` } })) : renderBi(msg("customs.packWords.2", { on: { date: releaseOf(s)!.on } })))
      : d.tempNo ? renderBi(msg("notice.recordFiled.2", { file: { code: `${d.tempNo}` } }))
      : declStage(s) === "approved" ? b("Declaration approved, to be filed in the customs system", "البيان معتمد، ويُقدَّم في النظام الجمركي")
      : declStage(s) === "draft" ? b("Declaration prepared, waiting for the licensed broker's approval", "البيان مُعدّ، بانتظار اعتماد المخلّص المرخّص")
      : arrived ? b("Arrived, not declared yet", "وصلت، ولم يُقدَّم البيان بعد")
      : reviewed ? b("Reviewed before arrival", "رُوجع قبل الوصول") : b("Pre-arrival review", "المراجعة قبل الوصول"),
    // (the documents still to come, named: "one is still open" left customs to find which; manual run M275)
    preparing: open.length ? renderBi(msg("desk.preparing", { broker: { org: s.broker ?? "", or: msg("part.broker") }, open: { list: open.map((row) => ({ row })) } }), { st, s }) : renderBi(msg("customs.packWords.4", { broker: { org: s.broker ?? "", or: msg("part.broker") } }), { st }),
    files: fragment(msg("customs.packWords.5", { broker: { org: s.broker ?? "", or: msg("part.broker") } }), { st }),
  };
}
/** How many of the file's documents are in. */
export const docsInWords = (done: number, total: number): Bi => fragment(msg("fileWords.partyLinkWords.2", { n: { n: done }, same: { n: total } }));
/** The officer's ask (questions.tsx): a question in words, or with it the documents picked (askDocuments). */
export const askSendWords = (n: number): Bi => (n === 0 ? b("Send", "أرسلوا") : n === 1 ? b("Ask for this document", "اطلبوا هذا المستند")
  : renderBi(msg("customs.askThese", { n: { n } })));
/** The notice customs had before arrival, in days. */
export const noticeDaysWords = (n: number): Bi => countOf("day", n);
/** The duty at stake across the signals, and a signal's own beside others'. */
export const signalsStakeWords = (n: number): Bi => renderBi(msg("customs.dutyAtStakeWords.1", { k: { text: kwd(n, false) } }));
export const signalStakeWords = (n: number): Bi => edged(fragment(msg("customs.signalStake", { k: { text: kwd(n) } })), " ", "");
/** No signals: the checks still waiting for documents, or what they note. */
export function noSignalsWords(waiting: number, checks: number, noted: Bi[]): Bi {
  if (waiting) return renderBi(msg("customs.noSignals.waiting", { waiting: { n: waiting }, checks: { n: checks } }));
  if (noted.length) return renderBi(msg("customs.noSignals.noted", { head: { msg: msg("customs.checksNote", { n: { n: noted.length } }) }, notes: { list: noted.map((c) => ({ text: { en: lowerFirst(noStop(c.en)), ar: noStop(c.ar) } })), join: "semi" } }));
  return b("No signals. The checks pass.", "لا مؤشرات. الفحوصات سليمة.");
}
