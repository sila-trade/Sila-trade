import { type Bi, lowerFirst, owns } from "../i18n";
import { fmtDate } from "../format";
import { heldBack, heldForCredit, heldForProforma } from "./bank";
import { availableFrom, billsAwaited, fromFiling, gateOf, hasArrived, heldByBank, isLater, isOpen, ON_ARRIVAL, waitsFor } from "./engine";
import { docOn, TRANSPORT_ITEMS } from "./catalog";
import type { Actor } from "./policy";
import { submitBlockers } from "./procedure";
import type { ChecklistItem, Shipment, State } from "./types";

// What a document asked on a file says about when it can be sent, as a function of the file (the owner, 5 November:
// every sentence about a file is a function in the core, the screens lay it out). The checklist, the declaration sheet,
// a client's list, the guide and a party's page all say it from here.

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * When a document that can't be sent yet can be: after the report it is made from, when the goods arrive, or once they
 * are loaded. `short` for a line in a list ("once the goods are loaded"), otherwise a sentence start with the date.
 */
export function laterWords(it: ChecklistItem, s: Shipment, st: Pick<State, "orgs" | "docs">, short = false): Bi {
  // not asked yet: under a credit, once it is in; paid in advance, once the seller has the money; by collection or on
  // open account, once the deal is (the proforma)
  if (isOpen(it) && heldBack(st, s, it)) return heldForCredit(st, s, it)
    ? b(`${short ? "once" : "Once"} the letter of credit is in`, "بعد ورود الاعتماد المستندي")
    : heldForProforma(s, it) ? b(`${short ? "once" : "Once"} the proforma invoice is in`, "بعد ورود الفاتورة المبدئية")
    : b(`${short ? "once" : "Once"} the payment is confirmed`, "بعد تأكيد وصول الدفعة");
  const pre = waitsFor(it, s);
  if (pre) {
    // (from the supplier, when the file doesn't name it yet)
    const who = st.orgs[pre.owner]?.short ?? { en: "the supplier", ar: "المورد" };
    return b(`${short ? "after" : "After"} ${owns(who.en)} ${lowerFirst(pre.label.en)}`, `بعد ${pre.label.ar} من ${who.ar}`);
  }
  // an agency's release, or a pre-clearance that follows the filing: given on the declaration, in the agency's own system
  if (gateOf(it) === "release") return short ? b("after the declaration", "بعد البيان الجمركي") : b("After the declaration, in the agency's own system", "بعد البيان الجمركي، في نظام الجهة");
  if (fromFiling(it)) return b(`${short ? "after" : "After"} the declaration`, "بعد البيان الجمركي");
  // what follows the transport document (engine.ts isActionable, in its order): what the carrier gives once the goods are
  // in, the freight invoice that follows the booking, the delivery order against the bill, a multimodal bill's declaration
  // at the first GCC port; then the delivery order on the bank's release, or an original bill (or the bank's guarantee)
  // (the delivery order waits for a bill not in yet; the freight invoice and the declaration for one not checked either)
  const transport = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && isOpen(i) && (it.type !== "DO" || !i.doc));
  const waitTransport = () => { const t = docOn(s, transport!.type); return b(`${short ? "once" : "Once"} the ${lowerFirst(t.en)} is in`, `بعد ورود ${t.ar}`); };
  if (ON_ARRIVAL.includes(it.type) && (!s.eta || !hasArrived(s))) return short || !s.eta ? b(short ? "when the goods arrive" : "When the goods arrive", "عند وصول البضاعة") : b(`When the goods arrive, around ${fmtDate(s.eta, "en")}`, `عند وصول البضاعة، نحو ${fmtDate(s.eta, "ar")}`);
  if (transport && (it.type === "DO" || it.type === "FREIGHT" || it.type === "ENTRYDECL")) return waitTransport();
  if (it.type === "DO" && heldByBank(s)) return b(`${short ? "once" : "Once"} the bank releases the documents`, "بعد أن يفرج البنك عن المستندات");
  if (it.type === "DO" && billsAwaited(s)) return b(`${short ? "once" : "Once"} an original bill of lading, or the bank's shipping guarantee, is handed in`, "بعد تسليم أصل سند الشحن أو خطاب الضمان الملاحي من البنك");
  // the transport document itself, and a multimodal bill's declaration before the goods sail: once the goods are loaded
  return short || !s.etd ? b(short ? "once the goods are loaded" : "Once the goods are loaded", "بعد تحميل البضاعة") : b(`Once the goods are loaded, around ${fmtDate(s.etd, "en")}`, `بعد تحميل البضاعة، نحو ${fmtDate(s.etd, "ar")}`);
}

/**
 * Not for now: it can't be sent yet (isLater), or it isn't asked yet, held until the credit is in or the seller confirms
 * the payment reached it. Either way it is neither due nor reminded.
 */
export const notYet = (st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem, now: number) => isLater(it, s, now) || (isOpen(it) && heldBack(st, s, it));

/**
 * Beside a document its party may send now all the same: when it is usually sent (its date, or what comes first), or
 * what the procedure still has open before it. The file records what was open when it went. Undefined when nothing is.
 */
export function usuallyWords(st: State, s: Shipment, a: Actor, it: ChecklistItem, now: number): Bi | undefined {
  if (isLater(it, s, now)) { const from = availableFrom(it, s); return from ? b(`Usually from ${fmtDate(from, "en")}`, `عادةً من ${fmtDate(from, "ar")}`) : laterWords(it, s, st); }
  // (what a bank asked the importer for and is still out is said once, at the top)
  return submitBlockers(st, s, a, it).find((x) => x.code !== "already_in" && x.flag && x.code !== "asks_open")?.reason;
}

/** The tag on a document customs or an agency asked for: "Requested by customs", or by the agency ("Requested by PAFN"). */
export function questionTag(s: Pick<Shipment, "customs">, st: Pick<State, "orgs">, it: Pick<ChecklistItem, "question">): Bi {
  const org = s.customs.questions.find((q) => q.id === it.question)?.org;
  const a = org ? st.orgs[org]?.short : undefined;
  return a ? { en: `Requested by ${a.en}`, ar: `بطلب من ${a.ar}` } : { en: "Requested by customs", ar: "بطلب من الجمارك" };
}
