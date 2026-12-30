import { sellerCarries } from "../incoterms";
import { OUTSIDE_BANKS, PAYMENT_KINDS, SALES, throughBanks, type Mode, type Payment, type Shipment } from "../types";
import { guaranteeOf } from "../bills";
import { openedShipped } from "../stage";

/**
 * The order an import runs in, as the trade runs it (docs/build/TRADE-FLOWS.md): for each step, what must have
 * happened first. Read against what the file was opened with (the payment, the collection's terms, the mode, the bill's
 * form, who books the carriage), and checked against what Sila records as the file goes (trace.ts), so that no party is
 * asked for, told of or allowed to do something before what precedes it in practice. Each order cites the step of
 * TRADE-FLOWS.md it comes from and the rule behind it.
 */

/** What the file was opened with: the choices that bring a step in. */
/** (`guarantee`: the goods were taken against the bank's shipping guarantee, before the original bills: an exception to
 * the order a file paid through the banks runs in, taken as the file goes) */
/** (`drawn`: a further shipment under a letter of credit already on another file, the deal and the credit standing there) */
/** (`late`: the file opened once the goods had shipped: the deal struck, paid where it was paid in advance, the goods loaded) */
export type Choices = { payment?: Payment; collection?: "dp" | "da"; mode?: Mode; bill?: "paper" | "swb" | "ebl"; books?: "seller" | "buyer"; guarantee?: boolean; drawn?: boolean; late?: boolean; multimodal?: boolean };
/** The choices an order holds under (each list: any of them; absent: any). `guarantee`, `drawn`: with it, or without (absent: either). */
export type When = { payment?: Payment[]; collection?: ("dp" | "da")[]; mode?: Mode[]; bill?: ("paper" | "swb" | "ebl")[]; books?: ("seller" | "buyer")[]; guarantee?: boolean; drawn?: boolean; late?: boolean; multimodal?: boolean };

/**
 * One order: `does` (a trace event, trace.ts) never happens before every event in `after` has. An event written
 * "a|b" is whichever of them happens first.
 */
/** `recommended`: Sila recommends the order and flags a step taken earlier, never holds it (the owner's decision on audit
 * 228 KWF-07: Sila recommends, it doesn't force); the walks still take it. */
export type Order = { id: string; step: string; does: string; after: string[]; when?: When; why: string; rule: string; recommended?: true };

/** The payments that go through the banks (types.ts throughBanks). */
const BANKS: Payment[] = PAYMENT_KINDS.filter((p) => throughBanks({ payment: p }));
/** The documents released to the importer: by the bank, or under a collection against acceptance, as the draft is accepted (URC 522 Art. 7). */
const RELEASED = "bank:released|bank:accepted";
const ALL: Payment[] = SALES;

export const ORDERS: Order[] = [
  // ---- the order (TRADE-FLOWS §2): the seller answers the buyer's order before anything else is asked of it
  { id: "proforma-after-order", step: "S2–S3", does: "in:PROFORMA", after: ["order:accepted"], when: { payment: ALL, drawn: false, late: false },
    why: "The seller issues its proforma on the order it accepted: until it accepts, there is no deal to quote.",
    rule: "TRADE-FLOWS S2–S3; Incoterms 2020 (the contract of sale comes first)" },
  // ---- the deal (TRADE-FLOWS §2.1): the seller's proforma comes first, whatever the payment
  { id: "proforma-first", step: "S3–S4", does: "asked:seller-docs", after: ["in:PROFORMA"], when: { payment: ALL, drawn: false, late: false },
    why: "The seller issues its proforma on the accepted order: the goods, the price, the Incoterm, the payment term and the bank. Its shipping documents follow the deal, not the other way round.",
    rule: "TRADE-FLOWS S3; Incoterms 2020; KFH's credit form ties the credit to the proforma" },
  { id: "forwarder-after-deal", step: "S5", does: "asked:transport@forwarder", after: ["in:PROFORMA"], when: { payment: ALL, books: ["buyer"], drawn: false, late: false },
    why: "Under E and F terms the buyer's forwarder books the carriage once the deal stands.",
    rule: "TRADE-FLOWS S5; Incoterms 2020 A4/B4" },

  // ---- advance payment (P1): the seller makes and ships once the money is in its account
  { id: "advance-pay", step: "P1.1", does: "in:SETTLE", after: ["in:PROFORMA"], when: { payment: ["advance"] },
    why: "The importer pays against the proforma, to the account it names.", rule: "TRADE-FLOWS P1.1" },
  { id: "advance-said", step: "P1.1", does: "advance:said", after: ["in:PROFORMA"], when: { payment: ["advance"] },
    why: "The importer pays against the proforma; where it sends no transfer confirmation it says so itself.", rule: "TRADE-FLOWS P1.1" },
  // (either way: the money in the seller's account is what it ships on, and a buyer may have no document to send)
  { id: "advance-received", step: "P1.3", does: "advance:received", after: ["in:SETTLE|advance:said"], when: { payment: ["advance"] },
    why: "The seller confirms the money reached it once the importer has paid.", rule: "TRADE-FLOWS P1.2–P1.3" },
  { id: "advance-ship", step: "P1.3", does: "asked:seller-docs", after: ["advance:received"], when: { payment: ["advance"], late: false },
    why: "Paid in advance, the seller produces and ships once the funds are in.", rule: "TRADE-FLOWS P1.3" },
  { id: "advance-forwarder", step: "P1.3", does: "asked:transport@forwarder", after: ["advance:received"], when: { payment: ["advance"], books: ["buyer"], late: false },
    why: "The buyer's forwarder books once the seller will ship.", rule: "TRADE-FLOWS P1.3, S5" },

  // ---- letter of credit (P4): applied for with the proforma, issued, then the seller ships and presents under it
  { id: "credit-apply", step: "P4.2", does: "credit:asked", after: ["in:PROFORMA", "in:permits-first"], when: { payment: ["lc"], drawn: false },
    why: "The applicant applies to its bank with the proforma, and with the import permit where the goods need one before they ship.",
    rule: "TRADE-FLOWS P4.2; Kuwaiti LC forms (Gulf Bank GB92, Burgan, KFH)" },
  { id: "credit-issued", step: "P4.4", does: "credit:in", after: ["credit:asked"], when: { payment: ["lc"], drawn: false },
    why: "The bank issues the credit on the application.", rule: "UCP 600 Art. 7(b); TRADE-FLOWS P4.4" },
  { id: "credit-ship", step: "P4.9", does: "asked:seller-docs", after: ["credit:in"], when: { payment: ["lc"] },
    why: "The beneficiary ships and makes its documents under a credit it holds: their wording and dates follow the credit.",
    rule: "UCP 600 Art. 14(d), 18; TRADE-FLOWS P4.7–P4.9" },
  { id: "credit-forwarder", step: "P4.9", does: "asked:transport@forwarder", after: ["credit:in"], when: { payment: ["lc"], books: ["buyer"] },
    why: "The credit sets the transport document's consignee, ports and latest shipment date.", rule: "UCP 600 Art. 19–25; TRADE-FLOWS S5" },
  { id: "credit-present", step: "P4.10", does: "set:sent", after: ["credit:in", "in:credit-docs", "in:transport"], when: { payment: ["lc"] },
    why: "The beneficiary presents every document the credit calls for, after shipment.", rule: "UCP 600 Art. 6(d), 14(c); TRADE-FLOWS P4.10" },
  { id: "credit-examine", step: "P4.12–P4.13", does: "bank:complying", after: ["set:sent"], when: { payment: ["lc"] },
    why: "The issuing bank examines the presentation, on the documents alone.", rule: "UCP 600 Art. 14(a)–(b)" },
  { id: "credit-settle", step: "P4.15", does: "importer:honoured", after: ["bank:complying"], when: { payment: ["lc"] },
    why: "The applicant pays, or undertakes to, once its bank has taken up the documents and told it they are in.", rule: "UCP 600 Art. 7, 14; TRADE-FLOWS P4.15" },
  { id: "credit-release", step: "P4.15–P4.16", does: "bank:released", after: ["bank:complying", "importer:honoured"], when: { payment: ["lc"] },
    why: "The issuing bank releases the documents to the applicant once it has honoured and the applicant has paid or undertaken to.",
    rule: "UCP 600 Art. 7, 15; TRADE-FLOWS P4.15–P4.16" },

  // a credit amended (P4.7–P4.8): asked by the applicant, issued by its bank, then the beneficiary's to accept or reject
  { id: "amend-after-credit", step: "P4.7–P4.8", does: "amend:asked", after: ["credit:in"], when: { payment: ["lc"] },
    why: "An amendment changes a credit already issued: the applicant asks its bank once it holds the credit.", rule: "UCP 600 Art. 10(a); TRADE-FLOWS P4.7–P4.8" },
  { id: "amend-issued", step: "P4.8", does: "amend:issued", after: ["amend:asked"], when: { payment: ["lc"] },
    why: "The issuing bank issues the amendment on the applicant's request.", rule: "UCP 600 Art. 10(b); TRADE-FLOWS P4.8" },
  { id: "amend-answered", step: "P4.8", does: "amend:answered", after: ["amend:issued"], when: { payment: ["lc"] },
    why: "The beneficiary accepts or rejects the amendment once it is advised to it; until then the credit stands as it was.", rule: "UCP 600 Art. 10(c), (e); TRADE-FLOWS P4.8" },
  // a credit cancelled by agreement: the applicant asks, its bank sends it to the beneficiary, which agrees or keeps the
  // credit, and the bank records the outcome
  { id: "cancel-after-credit", step: "P4", does: "cancel:asked", after: ["credit:in"], when: { payment: ["lc"] },
    why: "Only a credit issued is cancelled by agreement: before, the application is simply withdrawn.", rule: "UCP 600 Art. 10(a)" },
  { id: "cancel-sent", step: "P4", does: "cancel:sent", after: ["cancel:asked"], when: { payment: ["lc"] },
    why: "The issuing bank sends the cancellation to the beneficiary on the applicant's request.", rule: "UCP 600 Art. 10(a)" },
  { id: "cancel-answered", step: "P4", does: "cancel:answered", after: ["cancel:sent"], when: { payment: ["lc"] },
    why: "The beneficiary agrees to the cancellation, or keeps the credit, once its bank sends it.", rule: "UCP 600 Art. 10(a)" },
  { id: "cancel-recorded", step: "P4", does: "cancel:recorded", after: ["cancel:sent"], when: { payment: ["lc"] },
    why: "The bank records the outcome after it sent the cancellation: an irrevocable credit can't be cancelled without the beneficiary's agreement.", rule: "UCP 600 Art. 10(a)" },
  { id: "cancelled-after-credit", step: "P4", does: "cancelled:credit", after: ["cancel:recorded"], when: { payment: ["lc"] },
    why: "A file whose credit stands closes once its bank records the credit cancelled.", rule: "UCP 600 Art. 10(a)" },

  // ---- documentary collection (P3): the collecting bank agreed, the seller's documents with its instruction, presented,
  // paid or accepted, released
  { id: "collection-taken", step: "P3.1", does: "bank:taken", after: ["bank:named"], when: { payment: ["cad"] },
    why: "The bank the importer names agrees to handle the collection, or declines it: no bank is bound to handle one.", rule: "URC 522 Art. 1(c); TRADE-FLOWS P3.1" },
  { id: "collection-instruction", step: "P3.3", does: "terms:given", after: ["in:PROFORMA", "bank:named"], when: { payment: ["cad"] },
    why: "The seller's collection instruction names the collecting bank the contract agreed, and goes with its documents.",
    rule: "URC 522 Art. 4(a)(i), 4(b); TRADE-FLOWS P3.1, P3.3" },
  { id: "collection-lodged", step: "P3.3–P3.4", does: "set:sent", after: ["bank:taken", "terms:given", "in:bank-docs", "in:transport"], when: { payment: ["cad"] },
    why: "The documents go for collection with the seller's instruction, once the collecting bank has taken it on.",
    rule: "URC 522 Art. 1(c), 4(a); TRADE-FLOWS P3.3–P3.4" },
  { id: "collection-presented", step: "P3.6", does: "bank:presented", after: ["set:sent"], when: { payment: ["cad"] },
    why: "The presenting bank presents the documents to the drawee.", rule: "URC 522 Art. 5, 6" },
  { id: "collection-paid", step: "P3.7", does: "importer:honoured", after: ["bank:presented"], when: { payment: ["cad"] },
    why: "The importer pays, or accepts the draft, against the presentation.", rule: "URC 522 Art. 7; TRADE-FLOWS P3.7" },
  { id: "collection-release-dp", step: "P3.8", does: "bank:released", after: ["importer:honoured"], when: { payment: ["cad"], collection: ["dp"] },
    why: "Documents against payment: released only once paid.", rule: "URC 522 Art. 7(c); TRADE-FLOWS P3.8" },
  { id: "collection-release-da", step: "P3.8", does: "bank:accepted", after: ["importer:honoured"], when: { payment: ["cad"], collection: ["da"] },
    why: "Documents against acceptance: the bank releases them once the importer has accepted the draft.", rule: "URC 522 Art. 7; TRADE-FLOWS P3.8" },
  // (the accepted draft paid at its maturity, after the documents went against its acceptance: the remittance follows it;
  // audit 228 KWF-07, the D/A chronology had the proceeds remitted before the documents went)
  { id: "collection-paid-da", step: "P3.9", does: "bank:paid", after: ["bank:accepted"], when: { payment: ["cad"], collection: ["da"] },
    why: "Documents against acceptance: the importer pays the draft it accepted at its maturity, after the documents were released against the acceptance.", rule: "URC 522 Art. 7; TRADE-FLOWS P3.7, P3.9" },
  { id: "collection-remit", step: "P3.9", does: "bank:remitted", after: ["bank:released|bank:paid|bank:delivered"], when: { payment: ["cad"] },
    why: "The collecting bank remits the proceeds once paid: by the importer, or by the party the seller had the documents released to against payment.", rule: "URC 522 Art. 16(a); TRADE-FLOWS P3.9" },

  // ---- at origin and arrival (S5–S13)
  // (the exporting country's certificate meets the import permit's conditions: issued once the permit is)
  { id: "phyto-after-permit", step: "S6", does: "in:PHYTO", after: ["in:permits-first"],
    why: "The exporting country's phytosanitary certificate is issued to the conditions of PAAF's import permit, which the goods need before they ship.", rule: "GCC Common Agricultural Quarantine Law, Art. 15(2)" },
  { id: "vet-after-permit", step: "S6", does: "in:VET", after: ["in:permits-first"],
    // (the veterinary law, as the desk's own check cites it; the agricultural law's Art. 15 is the phytosanitary
    // certificate's: audit R3-2-007)
    why: "The exporting country's veterinary certificate is issued to the conditions of PAAF's import permit, which the goods need before they ship.", rule: "GCC Common Veterinary Quarantine Law, Arts. 3 and 5" },
  { id: "seller-docs-asked", step: "S6", does: "in:seller-docs", after: ["asked:seller-docs"],
    why: "The seller makes its shipping documents for the shipment it was asked for; they reach the file through its request.", rule: "TRADE-FLOWS S6, S11" },
  { id: "credit-docs-asked", step: "P4.9", does: "in:credit-docs", after: ["asked:seller-docs"], when: { payment: ["lc"] },
    why: "The beneficiary makes the documents the credit calls for once it is asked for its shipping documents, after the credit is in.", rule: "UCP 600 Art. 14(c); TRADE-FLOWS P4.9" },
  { id: "loaded-after-deal", step: "S5–S8", does: "loaded", after: ["in:PROFORMA"], when: { payment: ALL, drawn: false, late: false },
    why: "The carriage is booked and the goods loaded on the deal the proforma states.", rule: "TRADE-FLOWS S3–S8; Incoterms 2020 A4/B4" },
  { id: "loaded-after-credit", step: "P4.9", does: "loaded", after: ["credit:in"], when: { payment: ["lc"] },
    why: "The beneficiary ships under a credit it holds, by its latest shipment date.", rule: "UCP 600 Art. 14(c), 20(a)(ii); TRADE-FLOWS P4.9" },
  { id: "loaded-after-advance", step: "P1.3", does: "loaded", after: ["advance:received"], when: { payment: ["advance"], late: false },
    why: "Paid in advance, the seller ships once the money is in its account.", rule: "TRADE-FLOWS P1.3" },
  { id: "arrived-after-loaded", step: "S12", does: "arrived", after: ["loaded"],
    why: "The goods arrive after they are loaded.", rule: "TRADE-FLOWS S9–S12" },
  { id: "transport-loaded", step: "S9", does: "in:transport", after: ["loaded"],
    why: "The carrier issues the transport document once the goods are loaded (or received).", rule: "Maritime Law Art. 176–178; UCP 600 Art. 19–25; TRADE-FLOWS S9" },
  // (one multimodal bill from origin to the land border: the goods are declared at the first GCC port they enter; goods a
  // seller in the GCC sends from its stock entered before the sale, their declaration already made)
  { id: "entry-after-sailing", step: "S12", does: "in:ENTRYDECL", after: ["in:transport", "loaded"], when: { mode: ["land"], multimodal: true },
    why: "The goods are declared at the GCC port they first enter, once they reach it under the multimodal bill from origin; the duty paid there, they go on to Kuwait.", rule: "GCC Common Customs Law Arts. 69–73" },
  { id: "do-arrival", step: "S13", does: "in:DO", after: ["arrived"], when: { mode: ["sea", "air"] },
    why: "The carrier's agent issues the delivery order once the goods have arrived.", rule: "Maritime Law Art. 184; TRADE-FLOWS S12–S13" },
  { id: "do-title", step: "S13", does: "in:DO", after: [RELEASED], when: { payment: BANKS, bill: ["paper", "ebl"], guarantee: false },
    why: "The delivery order is issued against the bill of lading the bank releases (endorsed, or the eBL transferred) once paid.",
    rule: "Maritime Law Art. 178, 185; URC 522 Art. 7(c); UCP 600; TRADE-FLOWS §5" },
  // (the goods in before the original bills: the bank's shipping guarantee stands in for one)
  { id: "guarantee-arrival", step: "P4.x", does: "guarantee", after: ["arrived", "in:transport"], when: { bill: ["paper"], guarantee: true },
    why: "The importer's bank issues its shipping guarantee to the carrier for goods that have arrived, on the transport document's particulars, while the original bills are still with the bank or on their way.",
    rule: "Maritime Law Art. 185; common bank practice; TRADE-FLOWS P4.x" },
  // (an eBL is surrendered to the carrier or its agent for the goods: the delivery order is issued against it)
  { id: "do-surrender", step: "S13", does: "in:DO", after: ["ebl:surrendered|ebl:paper|ebl:outside"], when: { bill: ["ebl"] },
    why: "The carrier delivers against the eBL surrendered to it, as against an original bill of lading.", rule: "DCSA eBL 3.0 (surrender for delivery); Maritime Law Art. 176–178" },
  { id: "do-guarantee", step: "P4.x", does: "in:DO", after: ["guarantee"], when: { bill: ["paper"], guarantee: true },
    why: "Taken against the bank's shipping guarantee, the delivery order is issued against it instead of an original bill of lading.",
    rule: "Maritime Law Art. 185; common bank practice; TRADE-FLOWS P4.x" },

  // (outside the banks, by courier from whoever holds them: one in the importer's hands, unless released by telex)
  { id: "original-after-bill", step: "P1.4", does: "bill:in", after: ["in:transport"], when: { payment: OUTSIDE_BANKS, mode: ["sea"], bill: ["paper"] },
    why: "The carrier issues the original bills of lading to the shipper, which sends them on to the importer by courier, or has them released by telex.",
    rule: "Maritime Law Art. 178; TRADE-FLOWS P1.4" },
  { id: "do-original", step: "P1.5", does: "in:DO", after: ["bill:in|guarantee"], when: { payment: OUTSIDE_BANKS, mode: ["sea"], bill: ["paper"] }, recommended: true,
    why: "The shipping agent issues the delivery order against an original bill of lading handed in, endorsed by the importer (or against the bank's shipping guarantee): it reaches the importer by courier, unless the bill was released by telex.",
    rule: "Maritime Law Art. 178, 185; TRADE-FLOWS P1.4–P1.5, P2.2" },

  // ---- the declaration (S14): from the originals the payment path delivers
  { id: "ready-after-release", step: "S14", does: "told:ready", after: [RELEASED], when: { payment: BANKS },
    why: "Paid through the banks, the original documents the declaration is made from reach the importer only once its bank releases them.",
    rule: "CCL Art. 27(1), 48; URC 522 Art. 7(c); UCP 600; TRADE-FLOWS S11, S14" },
  { id: "ready-after-docs", step: "S14", does: "told:ready", after: ["in:seller-docs"],
    why: "The broker declares from the checked documents: it is told the file is ready once they are in.", rule: "CCL Art. 47–49; TRADE-FLOWS S14" },
  // (the originals still at the bank flag only: customs may take the declaration on the copies, procedure.ts docsAtBank)
  { id: "approve-after-release", step: "S14", does: "decl:approved", after: [RELEASED], when: { payment: BANKS, guarantee: false }, recommended: true,
    why: "Paid through the banks, the declaration is filed from the originals the bank releases.", rule: "CCL Art. 27(1); TRADE-FLOWS S11, S14" },
  { id: "approve-after-guarantee", step: "S14", does: "decl:approved", after: ["guarantee"], when: { payment: BANKS, guarantee: true },
    why: "Taken against the bank's shipping guarantee, the declaration is filed from copies, against the importer's undertaking to produce the originals.", rule: "CCL Art. 27(1), 48; TRADE-FLOWS S14, P4.x" },
  { id: "approve-after-do", step: "S14", does: "decl:approved", after: ["in:DO"], when: { mode: ["sea", "air"] },
    why: "By sea and air the customs system takes the declaration against the delivery order.", rule: "CCL Art. 111; KGAC import workflow; TRADE-FLOWS S13–S14" },
  { id: "approve-after-mandate", step: "S14", does: "decl:approved", after: ["in:MANDATE"],
    why: "The broker declares in the importer's name, under the importer's appointment of it for the shipment.", rule: "GCC Common Customs Law Arts. 110–111" },
  // (until the broker accepts, the appointment is the broker's turn: checklist-card.ts brokerTurn)
  { id: "mandate-after-broker", step: "S2", does: "in:MANDATE", after: ["broker:in"],
    why: "The importer appoints the broker that accepted the shipment, in the broker's name.", rule: "CCL Art. 110–111 (the broker declares for the owner it represents); TRADE-FLOWS S2" },
  { id: "prepare-after-broker", step: "S14", does: "decl:draft", after: ["broker:in"],
    why: "The declaration is the appointed broker's.", rule: "CCL Art. 108–111" },
  // (the broker may prepare its working draft as the documents come in, the sheet flagging what isn't: approved once it has them)
  { id: "approve-after-docs", step: "S14", does: "decl:approved", after: ["in:seller-docs", "in:transport"],
    why: "The declaration is made from the commercial invoice, the packing list where the invoice doesn't stand for it, the certificates and the transport document.", rule: "CCL Art. 27(1), 47–49; Customs Instruction 43/2024; TRADE-FLOWS S14" },
  { id: "file-after-approve", step: "S14", does: "decl:filed", after: ["decl:approved"],
    why: "Filed in the customs system once the licensed broker approves it.", rule: "CCL Art. 110; TRADE-FLOWS S14" },
  // (the importer marks the release; customs releases goods that are here, against the declaration: policy.ts canRecordRelease)
  { id: "release-after-arrival", step: "S15", does: "goods:released", after: ["decl:filed", "arrived"],
    why: "Customs releases goods that have arrived, against the declaration filed in its system; the importer marks the release once customs gives it.", rule: "CCL Art. 110; the owner, 6 November and 5 December" },
];

/** Each event the orders are written in, in words (trace.ts says when Sila records it). */
export const EVENTS: Record<string, string> = {
  "in:PROFORMA": "the seller's proforma invoice is in",
  "in:permits-first": "the permits the goods need before they ship are in",
  "asked:seller-docs": "the seller is asked for its shipping documents",
  "asked:transport@forwarder": "the importer's forwarder is asked for the transport document",
  "in:SETTLE": "the importer's transfer confirmation is in",
  "advance:said": "the importer says it has paid",
  "advance:received": "the seller confirms the payment reached it",
  "credit:asked": "the importer applies to its bank for the credit",
  "credit:in": "the bank's credit is in",
  "bank:named": "the importer names its bank",
  "bank:taken": "the importer's bank agrees to handle the collection",
  "terms:given": "the seller gives its collection instruction",
  "loaded": "the goods are loaded",
  "in:transport": "the transport document is in",
  "in:seller-docs": "the seller's shipping documents are in",
  "in:credit-docs": "the documents the credit calls for are in",
  "in:bank-docs": "the documents that go to the bank are in (a paper the bank doesn't take goes to the importer direct)",
  "set:sent": "the documents go to the importer's bank",
  "bank:complying": "the bank finds the presentation complying",
  "bank:presented": "the bank presents the documents to the importer",
  "importer:honoured": "the importer pays, accepts the draft or settles",
  "bank:released": "the bank releases the documents to the importer",
  "bank:accepted": "the bank releases the documents against the accepted draft",
  "bank:paid": "the accepted draft is paid, at maturity or before",
  "bank:delivered": "the bank releases the documents to the party the seller names, on its instruction",
  "bank:remitted": "the bank remits the proceeds to the seller",
  "importer:refused": "the importer refuses to pay the collection, or to accept the draft",
  "documents:refused": "the importer refused the documents, and the seller hasn't asked the bank to hold them while it may still pay",
  "draft:unaccepted": "the importer refused to accept the draft, and the bank hasn't released the documents against an acceptance since",
  "draft:refused": "the importer won't pay the accepted draft at maturity (and the seller hasn't asked the bank to hold it)",
  "draft:held": "the accepted draft, unpaid at maturity, is held on the seller's instruction while the importer may still pay it",
  "unpaid:advised": "the bank recorded the documents unpaid, the draft not accepted, or the accepted draft unpaid at maturity",
  "unpaid:instructed": "the seller instructed the bank on its unpaid documents since: present them again, release or return them",
  "unpaid:to-act": "the bank has an instruction to act on: the seller's, its collection instruction's, or none in 60 days",
  "unpaid:acted": "the bank acted on it: presented the documents again, returned them, or released them to the party named",
  "collection:ended": "the collection is over and settled with the seller, the goods consigned to the bank released where it said",
  "unpaid:held": "the seller asked the bank to hold them while the importer may still pay",
  "unpaid:paid": "the importer paid after all while the bank held the documents, or the accepted draft",
  "collection:over": "the collection is over with the documents away from the importer: returned, or released to another party",
  "ebl:none": "no eBL is live on the file: none was issued, or it ended",
  "refusal:returning": "the bank refused the credit's documents with notice that it is returning them",
  "refusal:instructions": "the bank refused the credit's documents and acts on the presenter's earlier instructions",
  "refusal:acted": "the bank returned the refused documents, or acted on the presenter's instructions",
  "credit:returned": "the bank returned the credit's documents to the seller, to correct and present again",
  "customs:reviewed": "customs reviewed the file before the goods arrived",
  "set:again": "the seller presented the returned documents again, corrected",
  "refusal:held": "the bank refused the credit's documents and holds them for the applicant's waiver or the presenter's word",
  "waiver:answered": "the applicant told its bank whether it waives the discrepancies",
  "originals:back": "no paper bill's originals are owed back to its issuer for a correction",
  "ebl:paper-asked": "the eBL's holder asked the line for paper originals in its place",
  "delivered:free": "the bank released the documents to the party the seller named, free of payment",
  "goods:kept": "the goods consigned to the bank are kept at the seller's disposal, its documents back unpaid",
  "goods:instructed": "the seller told the bank where the goods consigned to it go",
  "goods:to-release": "the seller told the bank to release the goods consigned to it to a party it names",
  "arrived": "the goods arrive",
  "guarantee": "the importer's bank issues its shipping guarantee to the carrier",
  "bill:in": "an original bill of lading is in the importer's hands (or the bill is released by telex)",
  "in:DO": "the delivery order is in",
  "broker:in": "the broker has the file",
  "financing:asked": "the importer asked its bank for financing",
  "financing:answered": "the bank decided the financing asked",
  "financing:granted": "the bank granted the financing",
  "financing:sold": "under Murabaha, the bank sold the goods to the importer",
  "financing:clear": "nothing of the financing holds the documents (under Murabaha, the goods are sold to the importer)",
  "broker:asked": "the importer asked its broker to take the shipment on, or signed its first appointment",
  "broker:named": "the broker is the importer's to appoint (named by the party it left the clearance to, where it left it)",
  "broker:joined": "the brokerage the importer invited by e-mail is on Sila",
  "order:accepted": "the supplier accepted the order",
  "docs:ready": "every document but the delivery order is in and checked",
  "goods:released": "customs released the goods",
  "originals:moot": "the goods released, and no shipping guarantee out in place of an original bill: the originals are past what they were for",
  "maturing": "the accepted draft falls due within a week",
  "originals:sent": "the seller recorded sending the original bills to the importer",
  "set:originals": "the seller recorded sending the set's originals to the bank",
  "bank:advised": "the importer's bank advised it of what it asks on the documents",
  "bill:checking": "the bill drafted in Sila went to its shipper to check",
  "bill:amended": "the issuer amended the bill its holder asked to amend, and reissued it",
  "docs:sent-on": "the importer sent its documents on to the parties that use them",
  "in:approvals": "every approval the declaration needs is in",
  "bill:approved": "the shipper approved the draft bill for issue",
  "bill:issuer": "the line or forwarder that issues the transport document is on the file",
  "issuer:verified": "Sila verified the company that issues the eBL",
  "shipper:verified": "Sila verified the eBL's shipper",
  "holder:verified": "the company holding the eBL is registered on Sila and verified",
  "bank:verified": "Sila verified the bank the eBL passes to",
  "ebl:to-seller-bank": "the eBL's title reached the seller's bank, which presents the documents",
  "ebl:to-bank": "the eBL's title reached the importer's bank",
  "ebl:with-importer": "the eBL's title is with the importer",
  "ebl:surrendering": "the eBL is being surrendered for the goods",
  "ebl:surrendered": "the eBL was surrendered for the goods",
  "ebl:paper": "the eBL was switched to paper originals",
  "ebl:outside": "no eBL is held on Sila: attached as a document, or on another platform",
  "ebl:away": "the eBL has gone from Sila to another platform",
  "order:open": "the order stands, not declined by the supplier",
  "broker:licensed": "someone at the broker holds a customs broker's licence in force",
  "docs:with-broker": "no document in is still with the importer to send on to its broker",
  "sheet:clear": "no document the declaration is made from is back with its sender for correction",
  "in:declared": "every document whose absence holds the declaration's approval is in, whoever sends it",
  "goods:free": "no bank holds the goods: none was consigned them, or it released them",
  "originals:held": "the importer's bank holds the originals it examines or presents (or none go to it on paper)",
  "matured": "the accepted draft falls due",
  "draft:paid": "the drawee says it pays the draft at maturity",
  "in:MANDATE": "the importer signs its broker's appointment for the shipment",
  "in:PHYTO": "the exporting country's phytosanitary certificate is in",
  "in:VET": "the exporting country's veterinary certificate is in",
  "in:ENTRYDECL": "the declaration at the first GCC port of entry is in",
  "told:ready": "the broker is told the file is ready to declare",
  "decl:draft": "the declaration is prepared",
  "decl:approved": "the licensed broker approves the declaration",
  "decl:filed": "the declaration is filed in the customs system",
  "amend:asked": "the importer asks its bank to amend the credit",
  "amend:issued": "the bank's amendment to the credit is in",
  "amend:answered": "the seller accepts or rejects the amendment",
  "cancel:asked": "the importer asks its bank to cancel the credit",
  "cancel:sent": "the bank sends the credit's cancellation to the seller",
  "cancel:answered": "the seller agrees to cancel the credit, or keeps it",
  "cancel:recorded": "the bank records the credit cancelled or standing",
  "cancelled": "the file is cancelled",
  "cancelled:credit": "the file closes on its credit's cancellation",
};
/** An event, or a choice of events ("a|b": whichever comes first), in words. */
export const eventWords = (ev: string) => ev.split("|").map((x) => EVENTS[x] ?? x).join(", or ");

/** The choices a file was opened with, as the orders read them. */
export const choicesOf = (s: Shipment): Choices => ({
  payment: s.payment, collection: s.payment === "cad" ? s.collection ?? "dp" : undefined, mode: s.mode,
  bill: s.mode === "sea" ? (s.billKind ?? "paper") as Choices["bill"] : undefined, books: sellerCarries(s.incoterm) ? "seller" : "buyer",
  ...(guaranteeOf(s) ? { guarantee: true } : {}),
  ...(s.drawnUnder ? { drawn: true } : {}),
  ...(openedShipped(s) ? { late: true } : {}),
  ...(s.multimodal ? { multimodal: true } : {}),
});

/** Whether an order holds for a file opened with these choices. */
export function holds(o: Order, c: Choices): boolean {
  const w = o.when;
  if (!w) return true;
  const ok = <T>(list: T[] | undefined, v: T | undefined) => !list || (v !== undefined && list.includes(v));
  // (a file whose payment isn't stated is outside the banks: what holds for every payment outside them holds for it, as
  // its title passes, parties.ts titleNext; the walks' focus of 15 December, where the seller kept the eBL and no one was told)
  const pay = !w.payment || (c.payment === undefined ? OUTSIDE_BANKS.every((p) => w.payment!.includes(p)) : w.payment.includes(c.payment));
  return pay && ok(w.collection, c.collection) && ok(w.mode, c.mode) && ok(w.bill, c.bill) && ok(w.books, c.books)
    && (w.guarantee === undefined || w.guarantee === !!c.guarantee) && (w.drawn === undefined || w.drawn === !!c.drawn) && (w.late === undefined || w.late === !!c.late)
    && (w.multimodal === undefined || w.multimodal === !!c.multimodal);
}
