import { modeTerms, travelsBy } from "./mode-words";
import { type Bi, arFem, kgIn, listBi, lowerFirst, upperFirst, listIn } from "../i18n";
import { billIssuedOnce, billIssuer, billShipper, billStage, draftBill, eblIssuerOf, originalsRecord, telexRelease } from "./bills";
import { fmtDate, kwDay, relDays } from "../format";
import { counted, msg, renderBi, fragment, edged } from "./msg";
import { COUNTRY, docOn, MILESTONE, POSTS, TRANSPORT_ITEMS, billType } from "./catalog";
import { sellerCarries } from "./incoterms";
import { govName } from "./law";
import { originalsFor, originalsSentBy, originalsWhat, sentSet } from "./originals";
import { partAr } from "./parties";
import { declinableAs } from "./policy";
import { creditOf, presentBy, refIn } from "./bank";
import { agentOf, customsQuestions, deadlineLapsed, docOf, dueOf, houseBillExpected, isReleased, orderOf, rowDueWords, underHouseBill } from "./engine";
import { CUSTOMS } from "./gov";
import { bookedOn, RELEASED } from "./desk-card";
import type { ChecklistItem, Doc, Org, Shipment, State } from "./types";
import { creditCalls, dueReason, fromQuestion, refusingBank, rowAskedAt, rowDoc, rowDocId, rowQuestion, sentBack, sentBackBy, toSend } from "./rows";
import { cancellationOf, clearanceNaming, clearanceParty, isCancelled, namedBroker, openedShipped, orderAnswer } from "./stage";
import { actsOf, amendmentOf, bankSettledAt, financingGranted, financingKind, replacementOf } from "./money";
import { setStandingWords } from "./bank-words";
import { placeInArabic } from "./places";

// What a party's page on a file says (party-screen.tsx), as functions of the file and of the party reading it: the
// screen lays these out and composes none of its own (the owner, 5 November). The walks call them for every party at
// every step and hold them to what the file says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Why a party the file's eBL passes through registers, by what it does with the eBL: its issuer issues it, the shipper
 * has it issued to it, any other receives it (run F, 10 November: a supplier read "before you issue" an eBL the line
 * issues).
 */
export function eblRegisterWords(s: Shipment, org: string): Bi {
  // (the eBL named once in full, then as the eBL: never a bill of lading as well, D491)
  // its issuer has nothing it can send before it registers: its document is the eBL itself (manual run 10, M138: the line
  // read "Send your documents now" above "Register before you issue the eBL")
  if (org === eblIssuerOf(s)) return b("This shipment's transport document is an electronic bill of lading (eBL): it is issued, held and passed only between companies registered on Sila. Register before you issue the eBL.",
    "سند شحن هذه الشحنة إلكتروني: لا يُصدر ولا يُحمل ولا ينتقل إلا بين شركات مسجّلة في صلة. سجّلوا قبل أن تصدروا سند الشحن.");
  const lead = b("This shipment's transport document is an electronic bill of lading (eBL): it is issued, held and passed only between companies registered on Sila. Send your documents now.",
    "سند شحن هذه الشحنة إلكتروني: لا يُصدر ولا يُحمل ولا ينتقل إلا بين شركات مسجّلة في صلة. أرسلوا مستنداتكم الآن،");
  const act = org === (billShipper(s) ?? s.exporter) ? b("Register before the eBL is issued to you.", "وسجّلوا قبل أن يصدر سند الشحن إليكم.")
    : b("Register before the eBL reaches you.", "وسجّلوا قبل أن يصل إليكم سند الشحن.");
  return fragment(msg("link.eblRegisterWords.1", { lead: { text: lead }, act: { text: act } }));
}
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** A cancelled file's link: who cancelled it, when, and why, as the server answers the link (http/caller.ts liveLink;
 * manual run M8 F111, 13 November: the link said only "This shipment was cancelled"). */
export const cancelledLinkSub = (buyer: Bi, s: Pick<Shipment, "cancelled">): Bi | undefined => !isCancelled(s) ? undefined
  : renderBi(msg("link.cancelled.sub", { buyer: { text: buyer }, at: { date: cancellationOf(s)!.at }, reason: { text: cancellationOf(s)!.reason, clause: true } }));

/** A bank's part on the file ended with its credit or collection (view.ts bankRole): what it last did there, once. */
function bankPartDone(st: Pick<State, "orgs" | "docs"> & Partial<Pick<State, "bankSets">>, s: Shipment, bank: string) {
  if (!bankSettledAt(s) || (s.bank !== bank && s.sellerBank !== bank)) return undefined;
  const set = (st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === bank || x.via === bank) && !replacementOf(x)).at(-1);
  const last = actsOf(set)?.at(-1);
  return { title: renderBi(msg("lead.planOf.451")), sub: set && last
    ? renderBi(msg("link.partDone", { what: { text: setStandingWords(st, s, set, bank) }, at: { date: last.at } }))
    : renderBi(msg("bank.importerBankRow.2", { bankSettled: { date: bankSettledAt(s) } })) };
}

/** The page when it can't open on the file: the company suspended, the file cancelled, or the company signed out. */
export function linkClosedWords(st: Pick<State, "orgs" | "docs"> & Partial<Pick<State, "bankSets">>, s: Shipment, org: Org) {
  const why = (l: "en" | "ar") => (isCancelled(s) ? cancellationOf(s)!.reason[l].replace(/[.\s]+$/, "") : "");
  return {
    suspended: org.suspended ? fragment(msg("link.linkClosedWords.1", { reason: { code: `${org.suspended.reason}` } })) : undefined,
    cancelled: isCancelled(s) ? {
      title: renderBi(msg("link.linkClosedWords.2", { at: { date: cancellationOf(s)!.at } })),
      sub: renderBi(msg("link.cancelled.closed", { buyer: { org: s.importer }, why: { text: { en: why("en"), ar: why("ar") } } }), { st }),
    } : undefined,
    // not signed in: the company's account, where this file is
    // (read by the company the link is for: its own account, never named as someone else's)
    signedOut: { title: b("Open it in your Sila account", "افتحوه من حسابكم في صلة"), sub: renderBi(msg("link.linkClosedWords.3", { id: { code: `${s.id}` } })) },
    // a bank's space closed: the importer may send the file again; or the bank's part ended with the credit or the
    // collection, said once with its last act and reference, and nothing to send again (manual run C26: Qibla Bank,
    // the proceeds remitted, read "Gulf Horizon Trading can send you the file again")
    spaceClosed: bankPartDone(st, s, org.id) ?? {
      title: b("This space is closed", "هذه المساحة مغلقة"),
      sub: fragment(msg("link.linkClosedWords.4", { buyer: { org: s.importer } }), { st }),
    },
  };
}

/** A shipping agent asked for nothing but the delivery order and its arrival notice: everything asked of it, sent or not. */
const agentOnly = (s: Shipment, org: string) => {
  const asked = s.checklist.filter((i) => i.owner === org);
  return org === s.agent && asked.some((i) => i.type === "DO" || i.type === "ARRIVAL") && asked.every((i) => i.type === "DO" || i.type === "ARRIVAL");
};
/**
 * The head of a party's page on a file (party-screen.tsx): whose page it is, what it is for this party (a bank's page is
 * named for the customer and what it runs for it), its space's last day, the order's acceptance, where the goods are
 * in time, and the draft bill the shipper answered. `from`: who sent the link; `space`: a bank's exchange space.
 */
export function linkHeadWords(st: Pick<State, "orgs">, s: Shipment, org: Org, { from, space, now }: { from?: string; space?: { from?: string; until?: string }; now: number }) {
  const bank = org.kind === "bank", order = orderOf(s);
  const issuer = (or: string) => short(st, billIssuer(s), b(or, "المُصدِر"));
  const day = (iso: string) => kwDay(iso) <= kwDay(now);
  return {
    preview: renderBi(msg("link.linkHeadWords.1", { v: { org: org.id }, id: { code: `${s.id}` } }), { st: { docs: {}, ...st } }),
    acting: renderBi(msg("link.linkHeadWords.2", { v: { org: org.id }, id: { code: `${s.id}` } }), { st: { docs: {}, ...st } }),
    secure: renderBi(msg("link.linkHeadWords.3", { v: { org: org.id } }), { st: { docs: {}, ...st } }),
    title: bank ? org.id === s.bank && s.payment === "lc" ? fragment(msg("link.linkHeadWords.4", { doc: { docType: "LC" }, buyer: { org: s.importer, owns: true } }), { st })
      : org.id === s.bank && s.payment === "cad" ? fragment(msg("link.linkHeadWords.5", { buyer: { org: s.importer, owns: true } }), { st })
      : renderBi(msg("link.linkHeadWords.sharedBy", { org: { org: space?.from ?? s.importer } }), { st })
      // the shipping agent asked only for the delivery order (and its arrival notice) is titled by it: never a forwarder
      // that gives it with its own transport document and freight invoice, whatever it has still to send (manual run 5,
      // M70: the forwarder's page turned "The delivery order" once only that was left)
      : agentOnly(s, org.id) ? b("The delivery order", "إذن التسليم")
      : renderBi(msg("link.linkHeadWords.documentsFor", { org: { org: from && st.orgs[from] ? from : s.importer } }), { st }),
    openUntil: space?.until ? renderBi(msg("link.linkHeadWords.6", { until: { date: space.until } })) : undefined,
    accepted: org.id === s.exporter && order && orderAnswer(s) === "accepted" ? order.sent ? renderBi(msg("link.linkHeadWords.7", { at: { date: order.at } }))
      : renderBi(msg("link.linkHeadWords.8", { at: { date: order.at } })) : undefined,
    // the broker it named, where the importer left the clearance to it (manual run M5 F51: no line said so)
    named: clearanceParty(s) === org.id && clearanceNaming(s) ? renderBi(msg("link.linkHeadWords.9", { broker: { org: namedBroker(s) ?? "" }, at: { date: clearanceNaming(s)!.at } }), { st }) : undefined,
    // (the day the line under it counts from: the arrival, never once the goods are released, when "73 days ago" would
    // read as the release's day; run C24)
    whenDay: isReleased(s) ? undefined : s.eta,
    when: isReleased(s) ? RELEASED : s.eta ? day(s.eta) ? renderBi(msg("link.linkHeadWords.10", { eta: { date: s.eta } })) : renderBi(msg("link.linkHeadWords.11", { eta: { date: s.eta } }))
      : s.etd ? day(s.etd) ? renderBi(msg("link.linkHeadWords.12", { etd: { date: s.etd } })) : renderBi(msg("deskCard.whereNow.1", { etd: { date: s.etd } }))
      : bookedOn(s) ?? b("Not booked yet", "لم تُحجز بعد"),
    // the shipper answered the draft bill: where it stands until it is issued
    draft: billShipper(s) === org.id && !billIssuedOnce(s) && (billStage(s) === "changes" || billStage(s) === "approved") ? billStage(s) === "changes"
      // (a draft in Sila is an eBL's, said so as the lead says it; the eBL issued is masculine in Arabic, D463, D473)
      ? { title: b("You asked for a change to the draft eBL", "طلبتم تعديلاً على مسودة سند الشحن الإلكتروني"), sub: renderBi(msg("link.draft.next", { issuer: { text: { en: issuer("The issuer").en, ar: issuer("المُصدِر").ar } }, changes: { key: "yes" } })) }
      // (said as the wait it is: under a lead that waits on the issue too, the page says it once, page.ts onePage)
      : { title: b("You approved the draft eBL", "اعتمدتم مسودة سند الشحن الإلكتروني"), sub: renderBi(msg("link.draft.next", { issuer: { text: { en: issuer("the issuer").en, ar: issuer("المُصدِر").ar } }, changes: { key: "no" } })) } : undefined,
  };
}

/** The seller's line on its transport document when the line or forwarder it named issues it (party-screen.tsx). */
export function lineIssuesWords(st: Pick<State, "orgs">, s: Shipment, owner: string): Bi {
  // (an eBL is issued in Sila, its draft checked by the shipper first; a paper bill or sea waybill is sent as issued)
  return s.billKind === "ebl" ? fragment(msg("link.lineIssuesWords.1", { line: { org: owner, or: msg("lead.planOf.191", { part2: { text: modeTerms(s).carrier } }) } }), { st })
    // (by the document's own gender: "سند الشحن … يرسلها" under a bill of lading, audit of 15 November)
    : renderBi(msg("link.lineIssuesWords.sends", { line: { org: owner, or: msg("lead.planOf.191", { part2: { text: modeTerms(s).carrier } }) }, fem: { key: arFem(docOn(s, "BL").ar) ? "yes" : "no" } }), { st });
}

/** The list of what is asked of this party: its title, and how much is left (one due day said once when most share it). */
export function askedWords(st: Pick<State, "orgs">, s: Shipment, org: Org, { space, items, held, left, fixes, oneDue, dueCount, now }: { space?: { from?: string }; items: number; held?: "credit" | "advance" | "proforma"; left: number; fixes: number; oneDue?: string; dueCount?: number; now: number }) {
  return {
    title: org.kind === "bank" ? renderBi(msg("link.askedWords.1", { by: { org: space?.from ?? s.importer } }), { st }) : b("Asked of you", "المطلوب منكم"),
    // nothing asked yet: its documents wait for the payment or the supplier's proforma invoice
    sub: org.kind === "bank" ? undefined : !items ? held === "advance" ? b("Nothing yet. Your documents are asked once the supplier confirms the payment reached it.", "لا شيء بعد. تُطلب مستنداتكم بعد أن يؤكّد المورد وصول الدفعة إليه.")
      : held === "proforma" ? b("Nothing yet. Your documents are asked once the supplier's proforma invoice is in.", "لا شيء بعد. تُطلب مستنداتكم بعد ورود الفاتورة المبدئية من المورد.")
      : held === "credit" ? renderBi(msg("link.askedWords.heldCredit", { credit: { docType: "LC" } }))
      // (the list holds documents: a party asked only to act, as an agent naming the broker, read "Nothing asked of
      // you yet" under a lead asking it to, and again once it had; manual run 4, M52)
      : b("No documents asked of you", "لا مستندات مطلوبة منكم")
      : !left ? b("All submitted", "قُدّمت كلها")
      // (said of every item the list holds, an eBL the line issues among them: "not submitted yet", as "All submitted"
      // says once they are in, never "to upload", manual run 4, M38)
      : oneDue && !fixes ? renderBi(msg("link.asked.left", { left: { n: left }, items: { code: `${items}` }, some: { key: dueCount! < left ? "yes" : "no" }, due: { code: `${dueCount}` }, date: { date: oneDue }, rel: { text: { en: relDays(oneDue, "en", now), ar: relDays(oneDue, "ar", now) } } }))
      : fixes === left ? fragment(msg("link.askedWords.2", { fixes: { n: fixes } }))
      : fixes ? fragment(msg("link.askedWords.3", { fixes: { n: left - fixes }, items: { n: items }, fixes2: { n: fixes } }))
      : fragment(msg("link.askedWords.4", { left: { n: left }, items: { n: items } })),
  };
}

/**
 * The line under a document asked of this party (party-screen.tsx): sent (or added for it by the importer, as received
 * outside Sila), for the credit with its day to present, asked of a bank, or returned by the bank with the last day to
 * present again. Undefined where the row shows when it is due instead.
 */
export function askedItemLine(st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem, org: Org, { space, open, now }: { space?: { at: string }; open: boolean; now: number }): Bi | undefined {
  const d = !open && rowDoc(st, it), fem = arFem(it.label.ar);
  if (d) return d.addedFor === org.id
    // the importer or its broker added it, as it had it from this party outside Sila
    ? renderBi(msg("link.askedItemLine.2", { fem: { key: fem ? "yes" : "no" }, submittedBy: { org: d.submittedBy }, at: { date: d.at } }), { st })
    // (the verb agrees with the document's Arabic name: «الفاتورة التجارية · أُرسلت»)
    // a credit's new version that amends it, by its bank: amended, not corrected (UCP 600 Art. 10)
    : amendmentOf(d) ? renderBi(msg("link.askedItemLine.3", { fem: { key: fem ? "yes" : "no" }, at: { date: d.at }, number: { code: d.number ? `${d.number}` : "" } }))
    : d.version > 1 ? renderBi(msg("link.askedItemLine.4", { fem: { key: fem ? "yes" : "no" }, at: { date: d.at }, number: { code: d.number ? `${d.number}` : "" } }))
    : renderBi(msg("link.askedItemLine.5", { fem: { key: fem ? "yes" : "no" }, at: { date: d.at }, number: { code: d.number ? `${d.number}` : "" } }));
  // one the letter of credit calls for: presented to the bank, by the last day to present
  if (creditCalls(it)) return renderBi(msg("link.due.credit", { credit: { docType: "LC" }, ref: { code: creditOf(st, s)?.ref ?? "" }, due: { date: dueOf(it) }, rel: { text: dueOf(it) ? { en: relDays(dueOf(it), "en", now), ar: relDays(dueOf(it), "ar", now) } : b("", "") } }));
  // asked of a bank: when, not the importer's own milestone
  if (org.kind === "bank" && space && open) return renderBi(msg("bank.askVsInvoiceWords.2", { at: { date: space.at } }));
  // returned by the bank as refused: who returned it, and the last day to present again under the credit (not its first
  // milestone, long past: the owner, 3 November)
  if (refusingBank(it) && sentBack(it)) {
    const last = presentBy(st, s);
    return renderBi(msg("link.due.returned", { bank: { org: refusingBank(it) ?? "", or: msg("part.bank") }, fem: { key: fem ? "yes" : "no" }, last: { date: last }, rel: { text: last ? { en: relDays(last, "en", now), ar: relDays(last, "ar", now) } : b("", "") } }), { st });
  }
  return undefined;
}

/**
 * When a document still to send is due, on its row: what a credit calls for by the credit's last day to present (UCP 600
 * Art. 14(c)), said so, never "Before shipping" beside a day after the goods ship (run F, 10 November: the insurance
 * certificate read "Before shipping · 21 Jan 2027" under a credit to ship by 31 Dec); any other by its milestone and day.
 */
export function askedDueWords(st: Pick<State, "docs">, s: Shipment, it: ChecklistItem, now: number): Bi | undefined {
  // (sent back for correction once its deadline had passed: none of it left to say, engine.ts dueOf; manual run E1)
  if (deadlineLapsed(it)) return undefined;
  const at = dueOf(it);
  const day = (l: "en" | "ar") => (at ? `${fmtDate(at, l)} (${relDays(at, l, now)})` : "");
  // (its day as the one formula set it and why, actions.ts redue: by the credit's last day to present, the seller's to
  // meet, said so, as for a line or forwarder issuing it for the seller (runs C15, N180, N183); by the credit's latest
  // shipment date (MT700 44C); before arrival, where customs needs it before its own milestone (manual run 14, M153);
  // else its milestone)
  const fem = arFem(it.label.ar);
  // (a company the credit isn't shown to, the line issuing the bill, reads the day as needed by, never the credit's
  // latest shipment date it doesn't see: view.ts, run C15, N183)
  if (at && (dueReason(it) === "presentBy" || (dueReason(it) === "shipBy" && s.payment !== "lc"))) return renderBi(msg("link.due.by", { seller: { key: it.owner === s.exporter ? "yes" : "no" }, fem: { key: fem ? "yes" : "no" }, day: { text: { en: day("en"), ar: day("ar") } } }));
  const m = at && dueReason(it) === "shipBy" ? renderBi(msg("link.due.shipBy")) : at && dueReason(it) === "arrival" ? MILESTONE.before_arrival.label : rowDueWords(s, it, now);
  const parts = (l: "en" | "ar") => [m?.[l] ?? "", day(l)].filter(Boolean).join(" · ");
  return m || at ? b(parts("en"), parts("ar")) : undefined;
}

/** A forwarder, line or agent asked on a file declines what it was asked, saying why (party-screen.tsx DeclineAsked):
 * the party that names it (the seller where it contracts the carriage, the importer otherwise) names another. */
export function declineAskedWords(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string) {
  const as = declinableAs(s, org);
  if (!as) return undefined;
  const { namer } = namerOf(st, s, as);
  // the agent acts for whoever issues the bill: the carrier, or under a forwarder's own house bill the forwarder (run J,
  // 10 November: "If you don't act for the carrier of these goods" to the agent a forwarder's air waybill named)
  const fwd = as !== "forwarder" && as !== "line" && s.forwarder && houseBillExpected(st, s) ? st.orgs[s.forwarder]?.short : undefined;
  return {
    title: as === "forwarder" ? renderBi(msg("link.declineBooking", { booking: { text: modeTerms(s).booking } })) : as === "line" ? renderBi(msg("link.declineAskedWords.1", { billOn: { docType: billType(s) } }), { s }) : b("Decline the delivery order", "اعتذروا عن إذن التسليم"),
    body: renderBi(msg("link.decline.body", { carrier: { text: modeTerms(s).carrier }, as: { key: as === "forwarder" ? "forwarder" : as === "line" ? "line" : fwd ? "fwdAgent" : "agent" }, them: { org: namer, role: true }, fwd: { text: fwd ?? b("", "") } }), { st, s }),
    why: renderBi(msg("decline.why", { who: { org: namer, role: true } }), { st, s }),
    // once declined: the link closes, and the page says so instead of the link's end
    done: declinedWords(st, s, as),
  };
}
/** The party that names the next forwarder, line or agent: the seller where it contracts the carriage, the importer otherwise. */
function namerOf(st: Pick<State, "orgs">, s: Shipment, as: "forwarder" | "line" | "agent") {
  const namer = as === "line" || (as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
  const them = short(st, namer);
  // (the subject of an Arabic sentence: its part on the file, then its name)
  return { namer, them, themAr: `${partAr(s, namer, st.orgs[namer]?.kind)} ${them.ar}` };
}
/** What the page of a forwarder, line or agent says once it declined what it was asked on the file (its link closes). */
export function declinedWords(st: Pick<State, "orgs">, s: Shipment, as: "forwarder" | "line" | "agent") {
  const { namer } = namerOf(st, s, as);
  return {
    title: as === "forwarder" ? renderBi(msg("link.declinedBooking", { booking: { text: modeTerms(s).booking } })) : as === "line" ? renderBi(msg("link.declinedWords.1", { billOn: { docType: billType(s) } }), { s }) : b("You declined the delivery order", "اعتذرتم عن إذن التسليم"),
    sub: renderBi(msg("link.declined.sub", { carrier: { text: modeTerms(s).carrier }, them: { org: namer, role: true }, as: { key: as }, id: { code: s.id } }), { st: st as never, s }),
  };
}

/** The supplier's answer to the order (party-screen.tsx OrderAnswer): goods shipped before the file opened (only a
 * supplier named wrongly declines), the order to read, a Murabaha purchase through the buyer's bank, the route. */
export function orderAnswerWords(st: Pick<State, "orgs">, s: Shipment) {
  // (the place, and its country where the place doesn't already end in it; listed in the reader's language: audit SCR-006)
  const from = (l: "en" | "ar") => { const place = s.origin.place ? placeInArabic(s.origin.place, s.origin.locode)[l] : "", c = COUNTRY[s.origin.from ?? s.origin.country]?.[l] ?? "";
    return listIn([place, place.trim().endsWith(c) ? "" : c].filter(Boolean), l, { and: false }); };
  const made = (l: "en" | "ar") => (s.origin.from && s.origin.from !== s.origin.country && COUNTRY[s.origin.country] ? COUNTRY[s.origin.country][l] : "");
  const post = (l: "en" | "ar") => (POSTS[s.post] ? POSTS[s.post].name[l] : s.post);
  return {
    shipped: renderBi(msg("link.orderAnswerWords.1", { buyer: { org: s.importer } }), { st }),
    title: fragment(msg("lead.planOf.658", { owns: { org: s.importer, owns: true } }), { st }),
    // under Murabaha the buyer's bank buys: accepted subject to its financing, firm once it agrees (the owner, 3 November)
    murabaha: financingKind(s) === "murabaha" && !financingGranted(s) ? fragment(msg("link.orderAnswerWords.3", { buyer: { org: s.importer } }), { st }) : undefined,
    route: renderBi(msg("link.route", { by: { text: travelsBy(s) }, hasFrom: { key: from("en") ? "yes" : "no" }, from: { text: { en: from("en"), ar: from("ar") } }, post: { text: { en: post("en"), ar: post("ar") } }, hasMade: { key: made("en") ? "yes" : "no" }, made: { text: { en: made("en"), ar: made("ar") } } })),
    why: renderBi(msg("decline.why", { who: { org: s.importer, role: true } }), { st: st as never, s }),
  };
}

/** A change to the accepted order, put to the supplier (party-screen.tsx OrderChange). */
export function orderChangeWords(st: Pick<State, "orgs">, s: Shipment) {
  return {
    title: fragment(msg("link.orderChangeWords.1", { buyer: { org: s.importer } }), { st }),
    why: renderBi(msg("decline.why", { who: { org: s.importer, role: true } }), { st: st as never, s }),
  };
}

/** Who asked again for a document, named in full before the reason on its row: a supplier abroad doesn't know the
 * initials (party-screen.tsx). Undefined for a document not asked by a question. */
/**
 * Who asked for what a document's row says under it, as `org` reads it: customs' question (questionByWords), or the
 * party that sent the document back for correction ("Al-Waha Customs Clearance asked for the correction: …"). A bank's
 * return names the bank in its reason, and Sila's own checks say what failed. The lead leaves the reason to the row
 * (D447), so the row says who asked (the live suite "defects", release run 348; D457).
 */
export function askedByWords(st: Pick<State, "orgs" | "people">, s: Shipment, it: ChecklistItem, org: string): Bi | undefined {
  const q = questionByWords(st, s, it);
  if (q || !sentBack(it) || !sentBackBy(it) || refusingBank(it)) return q;
  const o = st.people[sentBackBy(it)!]?.org;
  return !o ? undefined : o === org ? b("You asked for the correction: ", "طلبتم التصحيح: ") : st.orgs[o] ? edged(fragment(msg("link.askedByWords.1", { n: { org: o } }), { st }), "", " ") : undefined;
}
export function questionByWords(st: Pick<State, "orgs">, s: Shipment, it: ChecklistItem): Bi | undefined {
  if (!fromQuestion(it)) return undefined;
  const o = st.orgs[customsQuestions(s).find((q) => q.id === rowQuestion(it))?.org ?? CUSTOMS];
  if (!o) return undefined;
  const n = govName(o);
  return edged(renderBi(msg("link.questionByWords.1", { n: { text: n } })), "", " ");
}

/** A document the supplier's forwarder sends for it (the seller contracting the carriage): who sends it, or sent it, or
 *  is correcting it (sent back: manual run 8, M123, read "Sent by" while it was out for correction). The state is the
 *  item's: the document itself may be one the seller doesn't see. */
export function forwarderSendsLine(st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem): Bi {
  const d = rowDoc(st, it);
  if (sentBack(it)) return renderBi(msg("bank.callStatus.1", { who: { org: s.forwarder ?? "" } }), { st });
  // (sent, where the seller may not open it, its view holding the row's state without the document: the declaration at
  // the first point of entry is the broker's and customs'; manual run 8, M125, read "Asked of your forwarder" for one in)
  if (!d && !toSend(it)) return renderBi(msg("row.fwdSent", { name: { org: s.forwarder ?? "" } }), { st });
  return d ? renderBi(msg("link.forwarderSendsLine.2", { fwd: { org: s.forwarder ?? "" }, at: { date: d.at }, number: { code: d.number ? `${d.number}` : "" } }), { st })
    : renderBi(msg("link.forwarderSendsLine.1", { fwd: { org: s.forwarder ?? "" } }), { st });
}

/** A document this party asked another company for has come in (party-screen.tsx CameIn). */
export function cameInWords(st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem) {
  const d = rowDoc(st, it), what = it.type === "OTHER" ? it.label : docOn(s, it.type);
  return {
    title: renderBi(msg("link.cameIn.title", { from: { org: it.owner, role: true }, what: { text: { en: lowerFirst(what.en), ar: what.ar } } }), { st: st as never, s }),
    received: d ? renderBi(msg("link.cameInWords.1", { at: { date: d.at } })) : undefined,
  };
}

/** A document this party asked of another company: asked, or once in, from whom and when (party-screen.tsx RequestedByYou). */
export function requestedLine(st: Pick<State, "orgs" | "docs">, it: ChecklistItem): Bi {
  const d = rowDoc(st, it);
  return d ? renderBi(msg("link.requestedLine.1", { from: { org: it.owner }, at: { date: d.at } }), { st }) : renderBi(msg("link.requestedLine.2", { from: { org: it.owner } }), { st });
}

/**
 * The documents released to this party by another company on the file (party-screen.tsx ReleasedToYou): the card for the
 * company they came from, what this bank asked the importer for, and each document's line.
 */
export const sentFromTitle = (st: Pick<State, "orgs">, from: string): Bi => { const n = short(st, from); return renderBi(msg("bank.callStatus.3", { who: { text: n } })); };
export const youAskedLine = (it: ChecklistItem): Bi => (rowAskedAt(it) ? renderBi(msg("link.requestedLine.4", { askedAt: { date: rowAskedAt(it) } })) : b("You asked for it", "طلبتموه"));
export function releasedDocWords(st: Pick<State, "orgs">, s: Shipment, d: Doc, from: string, at: string) {
  // issued by another company than the one that sent it here (a supplier's pro-forma the importer sent on)
  const by = d.issuer && d.issuer !== from && st.orgs[d.issuer] ? short(st, d.issuer) : undefined;
  // (one issued by a body the document names, a chamber, an authority, a surveyor: issued by it, never by its sender;
  // doc-words.ts issuedByOf, N223)
  const body = !TRANSPORT_ITEMS.includes(d.type) && d.issuingBody?.en?.trim() ? d.issuingBody : undefined;
  return {
    // (a transport document is the carrier's: the company it was sent for is its shipper, never its issuer)
    line: body ? fragment(msg("link.doc.issuedByBody", { numbered: { key: d.number ? "yes" : "no" }, by: { text: body }, date: { date: d.date }, when: { date: at } }))
      : by ? fragment(msg("link.doc.issuedBy", { transport: { key: TRANSPORT_ITEMS.includes(d.type) ? "yes" : "no" }, numbered: { key: d.number ? "yes" : "no" }, by: { org: d.issuer!, role: true }, date: { date: d.date }, when: { date: at } }), { st: st as never, s })
      : fragment(msg("link.releasedDocWords.2", { number: { key: d.number ? "yes" : "no" }, when: { date: at } })),
    // sent back to its sender for correction: this copy is the one being put right
    returned: s.checklist.some((i) => rowDocId(i) === d.id && sentBack(i)) ? renderBi(msg("link.releasedDocWords.1", { submittedBy: { org: d.submittedBy } }), { st: { docs: {}, ...st } }) : undefined,
    // the credit, to its beneficiary: a copy for reference; the operative one is what its own bank advised (UCP 600, Art. 9)
    creditCopy: d.type === "LC" ? renderBi(msg("link.creditCopy", { bank: { org: d.submittedBy ?? "", or: msg("part.issuingBank") } }), { st }) : undefined,
  };
}

/** The ship and arrival dates as the file has them, beside the form that moves them (party-screen.tsx DatesUpdate): a
 * day passed reads as done, as the header says it. `today`: the Kuwait day. */
/** What the dates card says under its title: that the new dates were saved. The dates themselves are in its fields and in
 * the shipment's header above it (the agent's page said "Arrived 11 Nov 2026" three times, run L6 on Test, D453). */
export const datesNowWords = (saved: boolean): Bi | undefined => saved ? b("Saved. Everyone on the file is told.", "حُفظت، وأُبلغ كل من على الملف.") : undefined;

/** The originals on paper this party sends (party-screen.tsx OriginalsCard): to whom, and how they went or go. */
export function originalsCardWords(st: Pick<State, "orgs" | "docs" | "bankSets">, s: Shipment, org: string) {
  // surrendered at origin and released by telex: the shipper's card says so, with the carrier's reference, where it had
  // simply gone (B4, 8 November)
  if (telexRelease(s) && org === s.exporter) return { telex: true as const, title: b("The original bills of lading", "أصول سندات الشحن"),
    sent: renderBi(msg("link.telex.sent", { ref: { code: refIn(originalsRecord(s)?.ref) }, agent: { text: { en: upperFirst(agentOf(st, s).en), ar: agentOf(st, s).ar } } })),
    how: b("", "") };
  const owed = originalsFor(st, s, org);
  if (!owed || owed.from !== org || owed.how === "bank") return undefined;
  const sent = originalsSentBy(s, org), what = originalsWhat(s, sent ? sentSet(sent, owed) : owed);
  return {
    title: renderBi(msg("link.originalsCardWords.1", { to: { org: owed.to } }), { st }),
    // (what went and how, never "Sent (ref) on day" alone: under the CMR's own row saying it was sent that day with that
    // number, the page took it for said and left the card a bare heading; manual run 6, M92)
    sent: sent ? renderBi(msg("link.originals.sent", { what: { text: what }, truck: { key: owed.how === "truck" ? "yes" : "no" }, courier: { code: sent.courier ?? "" }, ref: { code: refIn(sent.ref) }, at: { date: sent.at } })) : undefined,
    how: renderBi(msg("link.originals.how", { what: { text: what }, truck: { key: owed.how === "truck" ? "yes" : "no" } })),
    // a paper bill surrendered at origin instead, at the office of whoever issued it: under a forwarder's house bill the
    // forwarder's, which releases it to its own agent at the port (run I, 10 November: "the carrier's office")
    ...(underHouseBill(st, s)
      ? { surrender: b("Or surrender them at the forwarder's office at origin.", "أو سلّموها في مكتب وكيل الشحن في بلد الشحن."), releaseRef: b("Forwarder's release reference (optional)", "مرجع إفراج وكيل الشحن (اختياري)") }
      : { surrender: b("Or surrender them at the carrier's office at origin.", "أو سلّموها في مكتب الناقل في بلد الشحن."), releaseRef: b("Carrier's release reference (optional)", "مرجع إفراج الناقل (اختياري)") }),
  };
}

/** A bill drafted in Sila: always an eBL (actions.ts draftBl, upload_only otherwise), named so wherever its draft is. */
export const DRAFT_EBL: Bi = b("The draft eBL", "مسودة سند الشحن الإلكتروني");

/** The shipper checks the draft eBL (party-screen.tsx DraftCheck): what to check, and where the draft's packages or
 * gross weight differ from what the shipper's own packing list and invoice state (from whom the lead says). */
export function draftCheckWords(st: State, s: Shipment, org: string) {
  const f = draftBill(s);
  if (!f) return undefined;
  const bill = { packages: f.goods.reduce((n, g) => n + (g.packages || 0), 0), grossKg: f.goods.reduce((n, g) => n + (g.grossKg || 0), 0) };
  const own = (["PL", "INV"] as const).map((t) => docOf(st, s, t)).filter((d): d is NonNullable<typeof d> => !!d && (d.addedFor ?? d.submittedBy) === org);
  const sum = (d: (typeof own)[number], k: "packages" | "grossKg") => d[k] || (d.lines ?? []).reduce((n, l) => n + (l[k] || 0), 0);
  const n = (x: number) => x.toLocaleString("en-GB");
  return {
    // (the draft itself, under the lead that says to check it and from whom: a bill drafted in Sila is always an eBL, D473)
    title: DRAFT_EBL,
    sub: b("Check the names, the goods, the weights and the marks before it's issued.", "راجعوا الأسماء والبضاعة والأوزان والعلامات قبل إصداره."),
    // (one sentence: the draft's figures once, then what the shipper's own documents state; each said apart ended on the
    // same "The draft states …", D478)
    differs: (() => {
      const off = (d: (typeof own)[number]) => (["packages", "grossKg"] as const).filter((k) => sum(d, k) > 0 && bill[k] > 0 && Math.abs(sum(d, k) - bill[k]) > (k === "grossKg" ? 0.5 : 0));
      const docs = own.map((d) => ({ d, ks: off(d) })).filter((x) => x.ks.length);
      if (!docs.length) return [];
      const ks = (["packages", "grossKg"] as const).filter((k) => docs.some((x) => x.ks.includes(k)));
      const en = (k: "packages" | "grossKg", v: number) => (k === "packages" ? `${n(v)} packages` : `${n(v)} kg gross`);
      const ar = (k: "packages" | "grossKg", v: number) => (k === "packages" ? `عدد الطرود ${n(v)}` : `الوزن الإجمالي ${n(v)} كغ`);
      const figures = (f: (k: "packages" | "grossKg") => number, kinds: readonly ("packages" | "grossKg")[]) => listBi(kinds.map((k) => b(en(k, f(k)), ar(k, f(k)))));
      const theirs = listBi(docs.map((x, i) => {
        const said = figures((k) => sum(x.d, k), x.ks);
        return fragment(msg("link.draftCheckWords.3", { i: { key: i ? "yes" : "no" }, type: { docType: x.d.type, short: true }, number: { code: `${x.d.number}` }, said: { text: said } }), { st, s });
      }));
      const draft = figures((k) => bill[k], ks);
      return [renderBi(msg("link.draftCheckWords.1", { draft: { text: draft }, theirs: { text: theirs } }))];
    })(),
  };
}

/** An eBL's packages and gross weight, as its particulars list them. */
export const packagesWeight = (d: Pick<Doc, "packages" | "grossKg">): Bi =>
  // (the count grouped as the weight beside it, and as the eBL itself prints it: it read "1520 packages · 38,456 kg";
  // audit of 15 November)
  fragment(msg("check.validity.pass", { certs: { list: [...(d.packages !== undefined ? [counted("package", d.packages)] : []),
    ...(d.grossKg !== undefined ? [{ text: { en: kgIn(d.grossKg.toLocaleString("en-GB"), "en"), ar: kgIn(d.grossKg.toLocaleString("en-GB"), "ar") } }] : [])], join: "dot" } }));

/** A company that claimed its account from a link: where Sila sent the link to set its password. */
export const claimedWords = (org: Pick<Org, "email">): Bi => renderBi(msg("link.draftCheckWords.2", { email: { code: `${org.email}` } }));

/** The question that offers a party to hand its documents to another company (hand-over.tsx): the supplier's usually
 * go through its forwarder, a further supplier's too (D250); a forwarder's or carrier's through its agent. The carrier's
 * agent on the file, when it isn't the forwarder too, is that agent: no example (run C, D348). */
export const handOverAskWords = (s: Shipment, org: string): Bi => org === s.exporter || !!s.suppliers?.includes(org)
  ? b("Does another company send your documents for you, such as your forwarder?", "هل ترسل شركة أخرى مستنداتكم نيابة عنكم، كوكيل الشحن؟")
  : org === s.agent && org !== s.forwarder ? b("Does another company send your documents for you?", "هل ترسل شركة أخرى مستنداتكم نيابة عنكم؟")
  : b("Does another company send your documents for you, such as your agent?", "هل ترسل شركة أخرى مستنداتكم نيابة عنكم، كوكيلكم؟");

/** A person at another company, gone from it, in a conversation with them (messages.tsx): what was written stays, and one
 * writes to someone else there. */
export function leftWords(person: Bi, org: Bi) {
  return { note: fragment(msg("link.leftWords.1", { person: { text: person }, v: { text: org } })) };
}

/**
 * Who issues the file's bill, as the supplier is asked who sends it (party-screen.tsx WhoSends): the shipping line on a
 * liner's bill; on a charter party bill for bulk, the vessel's master or owners, through their agent at the port of
 * loading (UCP 600 Art. 22: signed by the master, the owner or the charterer, or their agent).
 */
export function issuerWords(s: Pick<Shipment, "bulk">) {
  const words = s.bulk
    ? { who: b("The owners or their agent", "ملاك السفينة أو وكيلهم"), list: b("Owners or their agent", "ملاك السفينة أو وكيلهم"), other: b("Others", "آخرون"), name: b("Company name", "اسم الشركة") }
    : { who: b("The shipping line", "الخط الملاحي"), list: b("Shipping line", "الخط الملاحي"), other: b("Another line", "خط آخر"), name: b("Line's name", "اسم الخط") };
  // (the button names whom it asks, the issuer or the supplier's forwarder: a company is never "them", run H, D379)
  const ask = (by: "line" | "forwarder", ebl: boolean): Bi => {
    const to = { key: by === "forwarder" ? "forwarder" : s.bulk ? "owners" : "line" };
    return ebl ? renderBi(msg("link.issuerWords.1", { to })) : renderBi(msg("link.issuerWords.2", { to }));
  };
  return { ...words, ask };
}

/** A link closed because its party's part is done once the declaration is approved (view.ts linkLive "done"): the
 * declaration is approved, and the broker still files it in the customs system. It said "declared" ("قُدّم البيان",
 * filed) on an approved declaration not yet filed (run L9 on Test, 11 November; D462). */
export function linkDoneWords(): { title: Bi; sub: Bi } {
  return { title: b("Nothing more is needed from you", "لا شيء مطلوب منكم بعد الآن"),
    // (the seller's link stays open past the approval while its credit or collection runs, and closes once the bank
    // settles: the page gave the approval as the reason there too, audit of 15 November)
    sub: b("The declaration for this shipment is approved and your part in it is finished, so this link has closed.", "اعتُمد البيان لهذه الشحنة وانتهى دوركم فيها، فأُغلق هذا الرابط.") };
}

/** A link its party declined, opened again (D247): it says so, and opens nothing of the file. */
export function declinedLinkWords(): { title: Bi; sub: Bi } {
  return { title: b("You declined this request", "رفضتم هذا الطلب"),
    sub: b("Your reason went to whoever asked you, and this link has closed. Nothing more is needed from you on this shipment.",
      "وصل سببكم إلى من طلب منكم، وأُغلق هذا الرابط. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.") };
}

/** A link closed because the company it sent documents for took them back (actions.ts takeBack): it says so. */
export function takenBackWords(): { title: Bi; sub: Bi } {
  return { title: b("The documents were taken back", "استُعيدت المستندات"),
    sub: b("The company you sent documents for took them back and sends them itself, and this link has closed. Nothing more is needed from you on this shipment.",
      "استعادت الشركة التي كنتم ترسلون مستنداتها عنها مستنداتها وترسلها بنفسها، وأُغلق هذا الرابط. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.") };
}

/** A party's own document it handed to another company (handOver): that company sends it for it. */
export const handedRowWords = (st: Pick<State, "orgs">, to: string): Bi => fragment(msg("link.takenBackWords.1", { n: { org: to } }), { st });

/** A link whose request was withdrawn by whoever asked it (D244): the importer asked another bank for the credit. */
export function withdrawnWords(): { title: Bi; sub: Bi } {
  return { title: b("This request was withdrawn", "سُحب هذا الطلب"),
    sub: b("The importer withdrew its request, and this link has closed. Nothing more is needed from you on this shipment.",
      "سحب المستورد طلبه، وأُغلق هذا الرابط. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.") };
}

/**
 * Once the importer corrected the e-mail of a supplier not on Sila (change-email.tsx EmailLine): the order it never
 * answered went again to the new address by itself (actions.ts changeEmail), and what it is asked after the order follows
 * its acceptance, so nothing more is offered to send; undefined where the order isn't what waits.
 */
export function emailCorrectedWords(s: Shipment | undefined, org: string): Bi | undefined {
  return s && s.exporter === org && !orderOf(s) && !openedShipped(s) ? b("The order went to the new address.", "أُرسل الطلب إلى العنوان الجديد.") : undefined;
}
