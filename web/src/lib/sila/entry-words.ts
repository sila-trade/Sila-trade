import type { Bi } from "../i18n";
import type { Entered } from "./actions";
import { DOC, originGroup } from "./catalog";
import { detailedInvoice, isAsk, packingKept, statesOrigin, suppliersOf } from "./engine";
import { ENTRY_UI } from "./entry-ui";
import { PERIODS } from "./periods";
import type { Shipment, State } from "./types";

// What the form for a document's fields says (components/sila/entry.tsx): a bill made out to the shipper's order, the
// producer a certificate names, the credit's presentation period and the documents it calls for, and a line's code
// against the file's, as functions of the file (the owner, 5 November: every sentence a screen shows from data is a
// function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A transport document made out to the order of the shipper (its name). */
export const toShipperOrderWords = (shipper: Bi): Bi => b(`To order of the shipper, ${shipper.en}`, `لأمر الشاحن، ${shipper.ar}`);
/** A certificate of origin naming the supplier as the producer. */
export const namesProducerWords = (supplier?: Bi): Bi => b(`It names ${supplier?.en ?? "the supplier"} as the producer`, `تذكر ${supplier?.ar ?? "المورد"} منتِجاً`);
/** The days a credit gives to present the documents, and UCP 600's when it doesn't say (Art. 14(c)). */
export const presentationDaysWords = (): Bi => b(`Days after shipment to present the documents (${PERIODS.presentationDays} if it doesn't say)`, `أيام تقديم المستندات بعد الشحن (${PERIODS.presentationDays} إن لم يذكرها)`);
/** A line of the document, by its place, and removing it. */
export const lineNoWords = (n: number): Bi => b(`Line ${n}`, `البند ${n}`);
export const removeLineWords = (n: number): Bi => b(`Remove line ${n}`, `احذفوا البند ${n}`);
/** The code the file declares for a line, before its sender signs another: a different one is flagged on the file. */
export const fileDeclaresWords = (code: string, name?: Bi): Bi => b(`The file declares ${code}${name ? `, ${name.en}` : ""}. A different code here is flagged on the file.`, `يصرّح الملف بالرمز ${code}${name ? `، ${name.ar}` : ""}. ويُنبَّه في الملف إلى أي رمز مختلف هنا.`);
/** The documents a credit calls for: what the beneficiary presents after shipment, asked of it once the credit is in. */
export const callsForWords = (seller?: Bi): Bi => b(`What ${seller?.en ?? "the beneficiary"} presents to you after shipment. Sila asks ${seller?.en ?? "it"} for them once the credit is in.`, `ما يقدّمه ${seller?.ar ?? "المستفيد"} إليكم بعد الشحن. وتطلبها صلة منه بعد ورود الاعتماد.`);

/** Another certificate of origin the file asks (a duty-free origin's, PAAF's, the credit's), or one already sent for the
 * invoice; a party's own ask stands for none (engine.ts isAsk). */
const packingIn = (s: Shipment) => s.checklist.some((i) => i.type === "PL" && !i.question && !!i.doc);
const otherOrigin = (s: Shipment) => s.checklist.some((i) => i.type === "COO" && !i.question && !isAsk(i) && (i.rule !== "O-COO-INV" || !!i.doc));

/**
 * On the commercial invoice: the certificate of origin and the packing list it can stand in for (Customs Instruction
 * 43/2024), one row each, saying whether the file will need it and what would make it unnecessary. The certificate's
 * row only where the invoice decides it (goods from outside the GCC and the Arab states, no other certificate on the
 * file); the packing list's while none is in, whether or not the file asks for one yet: this invoice decides it (the
 * owner, 31 October). The title names the documents its rows show, and its line says the invoice stands in only for
 * those it can: a packing list a credit, a partial shipment or food keeps shows as needed, never as one the invoice
 * stands in for (manual run M10 F11).
 */
export function standsInBlock(st: Pick<State, "docs">, s: Shipment, value: Entered): { title: Bi; line?: Bi; rows: { name: Bi; needless: boolean; says: Bi }[] } | undefined {
  const origin = originGroup(s.origin.country) === "other" && !otherOrigin(s);
  const packing = !s.bulk && !packingIn(s);
  if (!origin && !packing) return undefined;
  const lines = value.lines ?? [];
  // (the sender's signature certifies what the invoice states: engine.ts statesOrigin)
  const stated = lines.length > 0 && statesOrigin(value);
  // (what the packing list would hold: each line's packages and weights, and the marks, engine.ts detailedInvoice)
  const weighed = detailedInvoice(value);
  // (why the file needs a packing list whatever the invoice gives)
  const why = value.partial ? "partial" : packingKept(st, s);
  const kept = why === "partial" ? ENTRY_UI.inAPartialShipmentThe : why === "credit" ? ENTRY_UI.theLetterOfCreditCalls : why === "food" ? ENTRY_UI.forFoodItGivesEach : undefined;
  const rows = [
    ...(origin ? [{ name: DOC.COO.name, needless: stated, says: stated ? ENTRY_UI.notNeededEveryLineGives : ENTRY_UI.neededUnlessEveryLineAbove, standsIn: true }] : []),
    ...(packing ? [{
      name: DOC.PL.name, needless: !kept && weighed, standsIn: !kept,
      says: kept ? b(`${ENTRY_UI.needed.en} ${kept.en}.`, `${ENTRY_UI.needed.ar} ${kept.ar}.`) : weighed ? ENTRY_UI.notNeededEveryLineGives2 : ENTRY_UI.neededUnlessEveryLineAbove2,
    }] : []),
  ];
  const can = rows.filter((r) => r.standsIn);
  const title = rows.length > 1 ? ENTRY_UI.certificateOfOriginAndPacking : rows[0].name;
  const line = !can.length ? undefined
    : can.length === rows.length ? (rows.length > 1 ? ENTRY_UI.theInvoiceCanStandIn : ENTRY_UI.theInvoiceCanStandInForIt)
    : b(`The invoice can stand in for the ${can[0].name.en.toLowerCase()} (Customs Instruction 43/2024).`, `يمكن أن تقوم الفاتورة مقام ${can[0].name.ar} (التعليمات الجمركية 43/2024).`);
  return { title, line, rows: rows.map(({ name, needless, says }) => ({ name, needless, says })) };
}

/** The bank the invoice's money goes to, as its form labels it: the seller's own to whichever of the file's suppliers fills
 * it in (manual run M8 F77: the second supplier read "Seller's bank" on its own invoice), else the seller's. */
export const payBankLabels = (s: Pick<Shipment, "exporter" | "suppliers"> | undefined, by?: string): { bank: Bi; account: Bi } =>
  by && s && suppliersOf(s).includes(by) ? { bank: ENTRY_UI.yourBank, account: ENTRY_UI.yourAccountNumberOrIban } : { bank: ENTRY_UI.sellerSBank, account: ENTRY_UI.accountNumberOrIban };

/** The supplier a document's form speaks of as its sender's own: whichever of the file's suppliers fills it in, else the
 * file's first (a certificate naming its producer, manual run M8 F83). */
export const formSeller = (s: Pick<Shipment, "exporter" | "suppliers">, by?: string) => (by && suppliersOf(s).includes(by) ? by : s.exporter);
