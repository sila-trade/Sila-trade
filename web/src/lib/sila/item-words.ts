import { msg, renderBi, fragment, type Msg } from "./msg";
import { type Bi } from "../i18n";

import { heldBack, heldForCredit, heldForOrder, heldForProforma } from "./bank";
import { availableFrom, billsAwaited, customsQuestions, fromFiling, gateOf, hasArrived, heldByBank, isLater, isOpen, ON_ARRIVAL, waitsFor } from "./engine";
import { TRANSPORT_ITEMS } from "./catalog";
import type { Actor } from "./policy";
import { submitBlockers } from "./procedure";
import type { ChecklistItem, Shipment, State } from "./types";
import { docIn, rowQuestion } from "./rows";

// What a document asked on a file says about when it can be sent, as a function of the file (the owner, 5 November:
// every sentence about a file is a function in the core, the screens lay it out). The checklist, the declaration sheet,
// a client's list, the guide and a party's page all say it from here.

const b = (en: string, ar: string): Bi => ({ en, ar });
// (what a step waits for: a tail of another sentence, or a line of its own with its capital)
const onceIn = (m: Msg, short: boolean | undefined, s?: Shipment): Bi => (short ? fragment(m, { s }) : renderBi(m, { s }));

/**
 * When a document that can't be sent yet can be: after the report it is made from, when the goods arrive, or once they
 * are loaded. `short` for a line in a list ("once the goods are loaded"), otherwise a sentence start with the date.
 */
/** (`viewer`: the company reading; its own documents read "your") */
export function laterWords(it: ChecklistItem, s: Shipment, st: Pick<State, "orgs" | "docs">, viewer: string | undefined, short = false): Bi {
  // not asked yet: under a credit, once it is in; paid in advance, once the seller has the money; by collection or on
  // open account, once the deal is (the proforma)
  if (isOpen(it) && heldBack(st, s, it)) return heldForCredit(st, s, it)
    ? onceIn(msg("item.onceIn", { doc: { docType: "LC" } }), short)
    : heldForProforma(s, it) ? onceIn(msg("item.onceIn", { doc: { docType: "PROFORMA" } }), short)
    : fragment(msg("item.laterWords.7", { v: { key: short ? "yes" : "no" } }));
  // (the supplier's, before it accepts the order: nothing is asked of it yet; manual run M276)
  if (isOpen(it) && heldForOrder(s, it)) return fragment(msg("item.laterWords.order", { v: { key: short ? "yes" : "no" } }));
  const pre = waitsFor(it, s);
  if (pre) {
    // (from the supplier, when the file doesn't name it yet)
    return fragment(msg("item.laterWords.1", { v: { key: short ? "yes" : "no" }, who: { org: pre.owner, owns: true, or: msg("part.supplier") }, label: { row: pre.key } }), { st, s, viewer });
  }
  // an agency's release, or a pre-clearance that follows the filing: given on the declaration, in the agency's own system
  if (gateOf(it) === "release") return short ? b("after the declaration", "بعد البيان الجمركي") : b("After the declaration, in the agency's own system", "بعد البيان الجمركي، في نظام الجهة");
  if (fromFiling(it)) return fragment(msg("item.laterWords.8", { v: { key: short ? "yes" : "no" } }));
  // what follows the transport document (engine.ts isActionable, in its order): what the carrier gives once the goods are
  // in, the freight invoice that follows the booking, the delivery order against the bill, a multimodal bill's declaration
  // at the first GCC port; then the delivery order on the bank's release, or an original bill (or the bank's guarantee)
  // (the delivery order waits for a bill not in yet; the freight invoice and the declaration for one not checked either)
  const transport = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && isOpen(i) && (it.type !== "DO" || !docIn(i)));
  const waitTransport = () => fragment(msg("item.laterWords.2", { v: { key: short ? "yes" : "no" }, t: { docType: transport!.type } }), { s });
  if (ON_ARRIVAL.includes(it.type) && (!s.eta || !hasArrived(s))) return short || !s.eta ? b(short ? "when the goods arrive" : "When the goods arrive", "عند وصول البضاعة") : renderBi(msg("item.laterWords.3", { eta: { date: s.eta } }));
  if (transport && (it.type === "DO" || it.type === "FREIGHT" || it.type === "ENTRYDECL")) return waitTransport();
  if (it.type === "DO" && heldByBank(s)) return fragment(msg("item.laterWords.9", { v: { key: short ? "yes" : "no" } }));
  if (it.type === "DO" && billsAwaited(s)) return onceIn(msg("item.onceOriginalIn", { bl: { docType: "BL" } }), short, s);
  // the transport document itself, and a multimodal bill's declaration before the goods sail: once the goods are loaded
  return short || !s.etd ? b(short ? "once the goods are loaded" : "Once the goods are loaded", "بعد تحميل البضاعة") : renderBi(msg("item.laterWords.4", { etd: { date: s.etd } }));
}

/**
 * Not for now: it can't be sent yet (isLater), or it isn't asked yet, held until the credit is in or the seller confirms
 * the payment reached it. Either way it is neither due nor reminded.
 */
// (a document already in, back for correction or waiting to be confirmed, is never "not due yet": it is what to look at
// now; audit SCR-007, customs read a flagged invoice under "Later")
export const notYet = (st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem, now: number) => !docIn(it) && (isLater(it, s, now) || (isOpen(it) && (heldBack(st, s, it) || heldForOrder(s, it))));

/**
 * Beside a document its party may send now all the same: when it is usually sent (its date, or what comes first), or
 * what the procedure still has open before it. The file records what was open when it went. Undefined when nothing is.
 */
export function usuallyWords(st: State, s: Shipment, a: Actor, it: ChecklistItem, now: number): Bi | undefined {
  if (isLater(it, s, now)) { const from = availableFrom(it, s); return from ? renderBi(msg("item.usuallyWords.1", { from: { date: from } })) : laterWords(it, s, st, a.org); }
  // (what a bank asked the importer for and is still out is said once, at the top)
  return submitBlockers(st, s, a, it).find((x) => x.code !== "already_in" && x.flag && x.code !== "asks_open")?.reason;
}

/** The tag on a document customs or an agency asked for: "Requested by customs", or by the agency ("Requested by PAFN"). */
export function questionTag(s: Pick<Shipment, "customs">, st: Pick<State, "orgs">, it: Pick<ChecklistItem, "question">): Bi {
  const org = customsQuestions(s).find((q) => q.id === rowQuestion(it))?.org;
  const a = org ? st.orgs[org]?.short : undefined;
  return renderBi(msg("item.requestedBy", { named: { key: a ? "yes" : "no" }, by: { org: org ?? "" } }), { st });
}
