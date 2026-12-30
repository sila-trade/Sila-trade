import { msg, renderBi, fragment } from "./msg";
import { type Bi, listBi } from "../i18n";
import { isBill } from "./catalog";
import { importerSeat, agentPartOf, isOpen, underHouseBill } from "./engine";
import { laterWords } from "./item-words";
import type { BodyId } from "./law";
import { partyLabel } from "./plan";
import { canCorrect, clearanceOpen, isLive, releaseTargets, type Actor } from "./policy";
import { receivedWarnings } from "./doc-words";
import { agencyOf } from "./process";
import { termOf } from "./mode-words";
import { seesDoc } from "./view";
import type { ChecklistItem, Shipment, State } from "./types";
import { billAmending, billInDraft, billStage, eblHolderOf, eblOf, eblStage } from "./bills";
import { addedPoint, brokerAskOpen, brokerRequest, isRequested, keptByImporter, rowDoc, sentBack } from "./rows";
import { brokerAskedOn, brokerAwaited, clearanceParty } from "./stage";
import { catalogued } from "./catalogued";

// What the file's checklist says (checklist.tsx), as functions of the file and of who reads it: the screen lays these out
// and composes none of its own (the owner, 5 November). The walks call them at every step and hold them to what the file
// says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Where the broker's appointment stands for the file: the broker to choose, invited, on Sila with its appointment to
 * sign, asked, or in (the file is the broker's, under the appointment in force: one signature covers every shipment the
 * importer gives it, the owner, 7 November).
 */
export type AppointStage = "choose" | "invited" | "sign" | "asked" | "in";
export function appointStage(st: Pick<State, "orgs" | "mandates">, s: Shipment): AppointStage {
  if (s.broker) return "in";
  const br = brokerAwaited(s);
  if (!br) return "choose";
  if (brokerAskedOn(s) || st.mandates.some((m) => m.importer === s.importer && m.broker === br && m.state === "requested")) return "asked";
  return st.orgs[br]?.member ? "sign" : "invited";
}

/** The parties a document on the file reaches besides the importer (the importer sends each on: docs/adr/0014). */
export const seenByOrgs = (st: State, s: Shipment, a: Actor, doc: string) => releaseTargets(st, a, s).filter((o) => seesDoc(st, s, o, doc));

/**
 * A row of the checklist, under the document's name: who asked for it, where it stands (in, being corrected, the broker's
 * appointment at its stage, or when it can be sent), the eBL's title, who sees it, and where the bill prepared in Sila is.
 * `later`: not for now (item-words.ts notYet); `surrender`: the eBL the delivery order is issued against.
 */
export function checklistRowWords(st: State, s: Shipment, it: ChecklistItem, a: Actor, { later, surrender }: { later?: boolean; surrender?: string } = {}) {
  const org = a.org, doc = rowDoc(st, it), isImporter = importerSeat(s, org), ctx = { st, s, viewer: org };
  const awaited = { org: brokerAwaited(s) ?? "", or: msg("part.broker") };
  const arranger = { org: clearanceParty(s) ?? "", or: msg("part.clearanceArranger") };
  // the broker's appointment is signed in Sila, never uploaded: where it stands, and the importer's step on it
  const stage = it.type === "MANDATE" && isOpen(it) ? appointStage(st, s) : undefined;
  const signedOn = stage === "asked" ? st.mandates.find((m) => m.importer === s.importer && m.broker === brokerAwaited(s) && m.state === "requested")?.from : undefined;
  // (the appointment's copy on the file is dated as the appointment was signed)
  // (the Arabic verb agrees with the document's name, as in its notices, D80: "قُدّمت" under "الفاتورة التجارية"; the
  // row read "قُدّم" for every document, audit of 15 November)
  const status = doc && !isOpen(it) ? renderBi(msg("checklist.row.status", { signed: { key: it.type === "MANDATE" ? "yes" : "no" }, doc: { docType: it.type }, on: { date: it.type === "MANDATE" ? doc.date : doc.at } }), ctx)
    // with the importer, not sent on yet: a party it isn't sent to sees only that its sender is correcting it
    : keptByImporter(it) ? (sentBack(it) ? catalogued("checklistWords.t1") : undefined)
    // (left to another party until it names the brokerage: the importer may still choose one itself)
    : stage === "choose" && clearanceOpen(s) ? (org === clearanceParty(s) ? catalogued("checklistWords.t2")
      : isImporter ? renderBi(msg("checklist.checklistRowWords.1", { arranger }), { st })
      : renderBi(msg("checklist.checklistRowWords.2", { arranger }), { st }))
    : stage === "choose" ? (isImporter ? catalogued("checklistWords.t3") : renderBi(msg("checklist.checklistRowWords.3", { importer: { org: s.importer, or: msg("part.importer") } }), { st }))
    : stage === "invited" ? renderBi(msg("checklist.checklistRowWords.4", { awaited }), { st })
    : stage === "sign" ? (isImporter ? fragment(msg("checklist.checklistRowWords.5", { awaited: { org: brokerAwaited(s) ?? "", or: msg("part.broker") } }), ctx) : renderBi(msg("checklist.checklistRowWords.6", { importer: { org: s.importer, or: msg("part.importer") } }), { st }))
    : stage === "asked" ? fragment(msg("checklist.checklistRowWords.7", { signedOn: { date: signedOn }, awaited: { org: brokerAwaited(s) ?? "", or: msg("part.broker") } }), ctx)
    : later ? laterWords(it, s, st, org) : undefined;
  const e = eblOf(doc), eStage = eblStage(doc), held = eblHolderOf(doc);
  const ebl = !e ? undefined : renderBi(msg("checklist.row.ebl", { stage: { key: eStage ?? "paper" }, holder: { org: held ?? "" }, platform: { code: e.dcsa?.to?.platform ?? "" } }), ctx);
  // who else sees it: the importer sends each document on to the parties, while the file is live (a finished or
  // cancelled file sends nothing on, and its documents say nothing of it)
  const seen = doc && isImporter && !isOpen(it) && isLive(s) ? seenByOrgs(st, s, a, doc.id).map((o) => partyLabel(st, s, o)) : undefined;
  // the bill prepared in Sila, where it stands: drafted, with the shipper, approved, or being amended by its issuer
  const bl = isBill(it.type) ? billInDraft(s) : undefined;
  return {
    requested: isRequested(it) && it.asker ? (it.asker === org ? catalogued("checklistWords.t4") : renderBi(msg("checklist.checklistRowWords.8", { asker: { org: it.asker } }), { st, s })) : undefined,
    // while the agencies aren't on Sila, customs gets the goods' own documents: the agency each is for
    requiredBy: agencyOf(it) ? renderBi(msg("checklist.row.requiredBy", { agency: { text: agencyOf(it)! } })) : undefined,
    status,
    // (what the checks flag on a document another company sent, to the importer or broker that can send it back)
    warnings: isImporter || org === s.broker ? receivedWarnings(s, it, org, canCorrect(st, a, s, it)) : [],
    ebl,
    seenBy: seen ? (seen.length ? renderBi(msg("fileWords.seenBy", { names: { list: seen.map((x) => ({ text: x })) } })) : catalogued("checklistWords.t5")) : undefined,
    // (the party that is the reader is "you", and its verb is yours: "You issue it next", "تصدرونه تالياً")
    draft: !bl ? undefined : billAmending(s) ? renderBi(msg("checklist.checklistRowWords.9", { issuer: { org: bl.issuer } }), ctx)
      : billStage(s) === "checking" ? renderBi(msg("checklist.checklistRowWords.10", { shipper: { org: bl.shipper } }), ctx)
      : billStage(s) === "changes" ? renderBi(msg("plan.bl.changes", { shipper: { org: bl.shipper } }), ctx)
      : billStage(s) === "approved" ? renderBi(msg("checklist.row.draftApproved", { issuer: { org: bl.issuer } }), ctx)
      : renderBi(msg("checklist.checklistRowWords.12", { issuer: { org: bl.issuer } }), ctx),
    surrender: surrender && isOpen(it) ? renderBi(msg("checklist.row.issuesOnSurrender", { owner: { org: it.owner, role: true } }), ctx) : undefined,
    // the invoice's paper original, to the importer's side and its broker: customs sees it only on request, received by
    // the broker where it marked it (audit 228 KDT-13)
    original: it.type === "INV" && !!doc && !isOpen(it) && !!s.broker && (isImporter || org === s.broker)
      ? renderBi(msg("checklist.row.original", { got: { key: s.invoiceOriginal ? "yes" : "no" }, broker: { org: s.broker, role: true }, on: { date: s.invoiceOriginal?.at ?? "" } }), ctx) : undefined,
  };
}

/** The checklist's head: how many are in, what waits for the reader, and what is with the importer, not sent on yet. */
export function checklistHeadWords(st: Pick<State, "orgs">, s: Shipment, { in: n, open, toConfirm, mineNow, answering = 0 }: { in: number; open: number; toConfirm: number; mineNow: number; answering?: number }) {
  // (the documents to send, and those the broker asked about that wait on the importer's answer: checklist-card.ts)
  const sends = mineNow - answering;
  return {
    count: open ? fragment(msg("checklist.checklistHeadWords.1", { n: { n: n }, length: { n: s.checklist.length } })) : catalogued("checklistWords.t6"),
    toConfirm: fragment(msg("checklist.checklistHeadWords.2", { toConfirm: { n: toConfirm } })),
    mineNow: listBi([...(sends ? [fragment(msg("checklist.checklistHeadWords.3", { mineNow: { n: sends } }))] : []),
      ...(answering ? [fragment(msg("checklist.checklistHeadWords.5", { n: { code: `${answering}` } }))] : [])]),
    withImporter: renderBi(msg("bills.originalsWhere.2", { bank: { org: s.importer, or: msg("part.importer") } }), { st }),
  };
}

/** Asking the party that issues a document for it (a document customs asked for again, or one to add to the list). */
export const askForWords = (st: Pick<State, "orgs">, by: string | undefined): Bi => renderBi(msg("sheetWords.sheetWords.25", { agentName: { org: by ?? "", or: msg("part.supplier") } }), { st });
/** Asking each company a document good to add would come from (several suppliers, each for its own goods). */
export const askEachForWords = (st: Pick<State, "orgs">, by: string[]): Bi => {
  if (by.length < 2) return askForWords(st, by[0]);
  return renderBi(msg("checklist.askEachForWords.1", { names: { list: by.map((o) => ({ org: o, or: msg("part.supplier") })) } }), { st });
};
/** Taking an invoice not sent yet off the file. */
/** A further health certificate for goods its first doesn't cover, and one nobody sent taken off again (KRL-01). */
export const addCertificateWords = (): Bi => renderBi(msg("checklist.addCertificate", { cert: { docType: "HEALTH" } }));
export const addLorryWords = (): Bi => renderBi(msg("checklist.addLorry", { note: { docType: "CMR" } }));
export const dropCertificateWords = (label: Bi): Bi => renderBi(msg("checklist.dropCertificate", { label: { name: label } }));
export const dropInvoiceWords = (n: string | number): Bi => renderBi(msg("checklist.dropInvoiceWords.1", { n: { code: `${n}` } }));
/** Sharing a document received on the file with another company on it. */
export const shareTitle = (label: Bi): Bi => renderBi(msg("checklist.shareTitle.1", { v: { text: label, noun: true } }));

/** A document its body may lift for these goods, and the body's decisions recorded on the file: who, when, the reference. */
// (the button asks, as the body's decision is the importer's to record: "PAAF exempted these goods from it" under a
// document still asked read as if it already had, 9 November)
export const exemptWords = (body: BodyId) => ({ button: renderBi(msg("checklist.exemptWords.1", { n: { body } })), ref: fragment(msg("checklist.exemptWords.2", { n: { body, owns: true } })) });
export const exemptionLine = (x: { label: Bi; body: string; on: string; ref: string }): Bi => fragment(msg("checklist.exemptionLine.1", { label: { name: x.label }, n: { body: x.body as BodyId }, on: { date: x.on }, ref: { code: `${x.ref}` } }));

/** Naming the agent at arrival that issues the delivery order. */
export const nameAgentWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist">): Bi => renderBi(msg("checklist.nameAgentWords.1", { as: { msg: agentPartOf(st, s) } }));
/** The agent picker's heading on the delivery order's row: the carrier's agent, or the forwarder's under its house bill. */
// (by the file's mode: a file by road read "the shipping line's agent at the port of discharge")
// (a chartered vessel has no line: its agent at the port is the ship's, appointed for the call; run C18)
export const agentPickerWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist"> & Partial<Pick<Shipment, "bulk">>): Bi =>
  renderBi(msg("checklist.agentAt", { house: { key: underHouseBill(st, s) ? "yes" : "no" }, agent: termOf(s, "agent"), where: termOf(s, "arrivalAt") }));

/**
 * Under a credit, the broker's request to the importer on a document presented to the bank (policy.ts canAskImporter):
 * what its row says to the broker (asked, then how the importer answered) and to the importer (the request, and its two
 * answers' labels); and the point the importer added to the seller's correction, said to the seller.
 */
export function brokerAskWords(st: Pick<State, "orgs">, s: Shipment, it: ChecklistItem, org: string) {
  const importer = { org: s.importer, or: msg("part.importer") }, broker = { org: s.broker ?? "", or: msg("part.yourBroker") };
  const seller = { org: it.owner, or: msg("part.supplier") }, ask = brokerRequest(it), also = addedPoint(it);
  const note = !ask ? undefined
    : org === s.broker ? (!ask.answer ? renderBi(msg("row.brokerAsk.asked", { importer, reason: { text: ask.reason } }), { st })
      : ask.answer.seller ? renderBi(msg("row.brokerAsk.seller", { importer, seller }), { st })
      : renderBi(msg("row.brokerAsk.words", { importer, text: { text: b(ask.answer.text ?? "", ask.answer.text ?? "") } }), { st }))
    : importerSeat(s, org) && brokerAskOpen(it) ? renderBi(msg("row.brokerAsk.toImporter", { broker, reason: { text: ask.reason } }), { st })
    : undefined;
  return {
    note,
    // the seller correcting what the bank refused: the importer's own point beside the bank's
    also: also && org === it.owner ? renderBi(msg("row.alsoAsked", { importer, reason: { text: also.reason } }), { st }) : undefined,
    button: renderBi(msg("row.brokerAsk.button", { importer }), { st }),
    hint: renderBi(msg("row.brokerAsk.hint", { importer }), { st }),
    askSeller: renderBi(msg("row.brokerAsk.askSeller", { seller }), { st }),
    answer: renderBi(msg("row.brokerAsk.answer", { broker }), { st }),
  };
}
