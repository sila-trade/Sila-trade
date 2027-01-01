import { type Carried, termOf } from "./mode-words";
import type { Bi } from "../i18n";
import type { Entered } from "./actions";
import { DOC, originGroup } from "./catalog";
import { cooStandIn, detailedInvoice, isAsk, packingKept, statesOrigin, suppliersOf } from "./engine";
import { ENTRY_UI } from "./entry-ui";
import { toOrderOffered } from "./entry-rules";
import { creditOf } from "./bank";
import { PERIODS } from "./periods";
import type { Shipment, State } from "./types";
import { msg, renderBi, fragment } from "./msg";
import { docIn, fromQuestion } from "./rows";

// What the form for a document's fields says (components/sila/entry.tsx): a bill made out to the shipper's order, the
// producer a certificate names, the credit's presentation period and the documents it calls for, and a line's code
// against the file's, as functions of the file (the owner, 5 November: every sentence a screen shows from data is a
// function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A transport document made out to the order of the shipper (its name). */
export const toShipperOrderWords = (st: Pick<State, "orgs">, shipper: string): Bi => renderBi(msg("entry.toShipperOrderWords.1", { shipper: { org: shipper, named: shipper, full: true } }), { st });
/**
 * A party offered as the transport document's consignee, as the bill names it: the shipper's own order, a bank's order
 * where the bill is negotiable (a credit's bill is made out "to the order of" its issuing bank, UCP 600 Art. 20; unless
 * the credit asks for the bank itself, field 46A), else the company by its name (manual run 13, M294: the line's form
 * offered "Gulf Bank" against a credit asking for a bill to its order).
 */
export function consigneeOptionWords(st: Pick<State, "orgs" | "docs">, s: Shipment | undefined, type: Parameters<typeof toOrderOffered>[0], p: string): Bi {
  const name = st.orgs[p]?.name ?? { en: p, ar: p };
  if (!s || !toOrderOffered(type, s)) return name;
  if (p === s.exporter) return toShipperOrderWords(st, p);
  if (st.orgs[p]?.kind === "bank" && creditOf(st, s)?.consignee !== "issuing_bank") return renderBi(msg("ebl.consigneeBox.1", { o: { org: p, named: p, full: true } }), { st });
  return name;
}
/** A certificate of origin naming the supplier as the producer. */
export const namesProducerWords = (supplier?: Bi): Bi => renderBi(msg("entry.namesProducer", { named: { key: supplier ? "yes" : "no" }, sup: { text: supplier ?? b("", "") } }));
/** The days a credit gives to present the documents, and UCP 600's when it doesn't say (Art. 14(c)). */
export const presentationDaysWords = (): Bi => renderBi(msg("entry.presentationDaysWords.1", { presentationDays: { n: PERIODS.presentationDays } }));
/** A line of the document, by its place, and removing it. */
export const lineNoWords = (n: number): Bi => renderBi(msg("entry.lineNoWords.1", { n: { n: n } }));
export const removeLineWords = (n: number): Bi => renderBi(msg("entry.removeLineWords.1", { n: { n: n } }));
/** The code the file declares for a line, before its sender signs another: a different one is flagged on the file. */
export const fileDeclaresWords = (code: string, name?: Bi): Bi => renderBi(msg("entry.fileDeclaresWords.1", { code: { code: `${code}` }, v: { text: name ?? { en: "", ar: "" } }, v2: { key: name ? "yes" : "no" } }));
/** The documents a credit calls for: what the beneficiary presents after shipment, asked of it once the credit is in. */
export const callsForWords = (seller?: Bi): Bi => renderBi(msg("entry.callsFor", { named: { key: seller ? "yes" : "no" }, seller: { text: seller ?? b("", "") } }));

/** Another certificate of origin the file asks (a duty-free origin's, PAAF's, the credit's), or one already sent for the
 * invoice; a party's own ask stands for none (engine.ts isAsk). */
const packingIn = (s: Shipment) => s.checklist.some((i) => i.type === "PL" && !fromQuestion(i) && docIn(i));
const otherOrigin = (s: Shipment) => s.checklist.some((i) => i.type === "COO" && !fromQuestion(i) && !isAsk(i) && (i.rule !== "O-COO-INV" || docIn(i)));

/**
 * On the commercial invoice: the certificate of origin and the packing list it can stand in for (Customs Instruction
 * 43/2024), one row each, saying whether the file will need it and what would make it unnecessary. The certificate's
 * row only where the invoice decides it (goods from outside the GCC and the Arab states, no other certificate on the
 * file); the packing list's while none is in, whether or not the file asks for one yet: this invoice decides it (the
 * owner, 31 October). The title names the documents its rows show, and its line says the invoice stands in only for
 * those it can: a packing list a credit, a partial shipment or food keeps shows as needed, never as one the invoice
 * stands in for (manual run M10 F11).
 */
export function standsInBlock(st: Pick<State, "docs">, s: Shipment, value: Entered, signed = true): { title: Bi; line?: Bi; rows: { name: Bi; needless: boolean; says: Bi }[] } | undefined {
  const origin = originGroup(s.origin.country) === "other" && !otherOrigin(s);
  const packing = !s.bulk && !packingIn(s);
  if (!origin && !packing) return undefined;
  const lines = value.lines ?? [];
  // (the sender's signature certifies what the invoice states: engine.ts statesOrigin; one added for its supplier is
  // signed by nobody, engine.ts certifiesOrigin)
  const standIn = cooStandIn(lines.length > 0 && statesOrigin(value), signed, value.originCertified), stated = standIn === "stands";
  // (what the packing list would hold: each line's packages and weights, and the marks, engine.ts detailedInvoice)
  const weighed = detailedInvoice(value);
  // (why the file needs a packing list whatever the invoice gives)
  const why = value.partial ? "partial" : packingKept(st, s);
  const kept = why ? renderBi(msg("pl.needed", { why: { key: why }, credit: { docType: "LC" } })) : undefined;
  const rows = [
    ...(origin ? [{ name: DOC.COO.name, needless: stated, says: !signed ? ENTRY_UI.neededAddedForSupplier : stated ? ENTRY_UI.notNeededEveryLineGives : standIn === "unconfirmed" ? ENTRY_UI.neededUnlessSignedStamped : ENTRY_UI.neededUnlessEveryLineAbove, standsIn: signed }] : []),
    ...(packing ? [{
      name: DOC.PL.name, needless: !kept && weighed, standsIn: !kept,
      says: kept ? fragment(msg("notice.applyRules.2", { note: { text: kept } })) : weighed ? ENTRY_UI.notNeededEveryLineGives2 : ENTRY_UI.neededUnlessEveryLineAbove2,
    }] : []),
  ];
  const can = rows.filter((r) => r.standsIn);
  const title = rows.length > 1 ? ENTRY_UI.certificateOfOriginAndPacking : rows[0].name;
  const line = !can.length ? undefined
    : can.length === rows.length ? (rows.length > 1 ? ENTRY_UI.theInvoiceCanStandIn : ENTRY_UI.theInvoiceCanStandInForIt)
    : renderBi(msg("entry.invoiceStandsIn", { doc: { text: can[0].name, noun: true } }));
  return { title, line, rows: rows.map(({ name, needless, says }) => ({ name, needless, says })) };
}

/** The bank the invoice's money goes to, as its form labels it: the seller's own to whichever of the file's suppliers fills
 * it in (manual run M8 F77: the second supplier read "Seller's bank" on its own invoice), else the seller's. */
export const payBankLabels = (s: Pick<Shipment, "exporter" | "suppliers"> | undefined, by?: string): { bank: Bi; account: Bi } =>
  by && s && suppliersOf(s).includes(by) ? { bank: ENTRY_UI.yourBank, account: ENTRY_UI.yourAccountNumberOrIban } : { bank: ENTRY_UI.sellerSBank, account: ENTRY_UI.accountNumberOrIban };

/** The supplier a document's form speaks of as its sender's own: whichever of the file's suppliers fills it in, else the
 * file's first (a certificate naming its producer, manual run M8 F83). */
export const formSeller = (s: Pick<Shipment, "exporter" | "suppliers">, by?: string) => (by && suppliersOf(s).includes(by) ? by : s.exporter);

// The new-shipment and document forms' asks, by the file's mode (mode-words.ts names each place and date; it can't say a
// sentence of its own, as the catalog reads it while it loads)
/** The form's ask for the day the goods leave: "Give the flight date." */
export const departureDateAsk = (m?: Carried): Bi => renderBi(msg("entry.giveDeparture", { date: termOf(m, "departureDate") }));
/** The form's ask for the carrier's agent where the goods arrive: "Name the agent at the arrival airport, with an e-mail." */
export const agentAsk = (m?: Carried): Bi => renderBi(msg("entry.nameAgent", { place: termOf(m, "arrivalAt") }));
/** The new-shipment page's line on what comes later, by the mode chosen (or before one is). */
// (before a mode is chosen, the place of loading: the country the goods ship from is asked on the form now, manual run of
// 1 December)
export const knownLaterWords = (m?: Carried): Bi => renderBi(msg("entry.knownLater", { loaded: termOf(m, "loadedAt"), moded: { key: m ? "yes" : "no" }, booking: termOf(m, "booking") }));
