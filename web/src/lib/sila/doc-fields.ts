import type { Bi } from "../i18n";
import type { Entered } from "./actions";
import { financedBy } from "./bank";
import { billForm, NUMBERED, SELF_ISSUED, chargesAfterImport, COUNTRY, DOC_GROUPS, transportDocType, transportRow, GCC, incotermOf, issuesOriginals, NEGOTIABLE_BILLS, POSTS } from "./catalog";
import { amendmentWaiting, asksBank, producerOwed } from "./engine";
import { ENTRY_UI, originIssuerLabel } from "./entry-ui";
import { formSeller, namesProducerWords, payBankLabels, presentationDaysWords } from "./entry-words";
import { afterImportField } from "./goods-words";
import { BILL_UI } from "./bill-ui";
import { msg, renderBi } from "./msg";
import { ACTUAL_FLIGHT_DATE, BORDER_OF_ENTRY, CREDIT_PORT_FIELDS, craftField, orderIssuerField, orderReleasesField, SEA_BILL_FIELDS } from "./mode-words";
import type { DocType, Line, Mode, Payment, Shipment, State, TitleBrand } from "./types";
import { TITLE_BRANDS } from "./types";
import { roundTo } from "../format";
import { throughBanks } from "./types";
import { catalogued } from "./catalogued";
import { PAPER_ISSUER } from "./parties";
import { isHome } from "./home";

/** The form's words for each brand a vehicle's title may carry. */
const BRAND_LABEL: Record<TitleBrand, Bi> = { clean: ENTRY_UI.brandClean, salvage: ENTRY_UI.brandSalvage, junk: ENTRY_UI.brandJunk, scrap: ENTRY_UI.brandScrap,
  total_loss: ENTRY_UI.brandTotalLoss, flood: ENTRY_UI.brandFlood, severe_damage: ENTRY_UI.brandSevere, structural_damage: ENTRY_UI.brandStructural,
  fire: ENTRY_UI.brandFire, lemon: ENTRY_UI.brandLemon, unbuildable: ENTRY_UI.brandUnbuildable, taxi: ENTRY_UI.brandTaxi, police: ENTRY_UI.brandPolice,
  government: ENTRY_UI.brandGovernment, modified: ENTRY_UI.brandModified };

// What each document states, one table (docs/build/FACTS-PLAN.md step 7, the owner, 18 November: "ensure that the
// system around it works identically"). Each type's rows: the field, how the form asks it, when it shows, when signing
// needs it and what its sender is told then, and how the reader reads it. The form draws these rows (entry.tsx), signing
// marks and refuses by them (entry-rules.ts entryMissing, entryProblem), the reader reads exactly them
// (server/src/reader/fields.ts scalarsOf) and lays only them over the form (form-reading.ts): a field is in all of them
// or in none. Before, six lists kept by hand held it, and a bill of exchange's amount was read nowhere and asked
// nowhere (D873), an inspection report's day of inspection the same (D874).

const G = DOC_GROUPS as Record<string, DocType[]>;
export const COMMERCIAL = G.commercial, PACKING = G.packing, SEA = G.sea, AIR = G.air, ROAD = G.road, TRANSIT = G.transit, CERTIFICATE = G.certificate,
  PAPER = G.paper, COVERS_GOODS = G.coversGoods, CHARGES = G.charges;
export const TRANSPORT = [...SEA, ...AIR, ...ROAD];
/** The documents whose form requires the date printed on them (audit DCT-02). */
export const DATED: DocType[] = [...COMMERCIAL, ...PACKING, ...TRANSPORT, "DO"];

/** What a row's rules read: the document's type, what is on its form, and, where the form is open, its file. */
export type FieldCtx = { type: DocType; value: Entered; payment?: Payment;
  /** goods in bulk (no packages): where the form isn't open on the file, as the server knows it */ bulk?: boolean;
  /** the company filling the form in is the seller (its own bank, "your account") */ seller?: boolean;
  s?: Shipment; st?: Pick<State, "orgs" | "docs">; by?: string };

/** How the form asks a field: the closed list entry.tsx draws (a new widget is a new case there, the compiler holds it). */
export type Widget = "text" | "number" | "date" | "currency" | "incoterm" | "check" | "choice" | "country" | "port" | "post" | "consignee"
  | "producer" | "body" | "list" | "calls" | "picks";

export type Row = {
  /** the field on the form (`ter.number`, `covers.models` for a part of one) */
  key: string;
  widget: Widget;
  label: (c: FieldCtx) => Bi;
  /** the reader reads it, as this field of its own (server/src/reader/fields.ts F); none: its sender types or picks it */
  read?: string;
  /** where the sender confirms it if not on this form: in the sending step (the expected arrival and the originals
   * issued, sailing.tsx), or on the company's papers page (a bank's BIC, paper-upload.tsx) */
  confirmed?: "sending" | "papers";
  /** read and kept beside the goods lines, which are the document's own figures (a weight certificate's totals) */
  kept?: true;
  /** shown on the form only so (the file's payment, the goods, another field): the reader reads it whatever */
  show?: (c: FieldCtx) => boolean;
  /** signing needs it, while it is empty, saying this (entryMissing marks it, entryProblem refuses with it) */
  need?: (c: FieldCtx) => Bi | undefined;
  /** why the document must state it: the rule that requires it, or the check or filing that reads it. Every row with
   * `need` has one (server/test/form-needs.test.ts): a box is required for a reason the document's own rules give,
   * never because a feature once wanted it (the owner, 11 December: an HS code was required on a packing list) */
  why?: string;
  /** empty for `need`: nothing typed (a consignee "someone else" is the empty name, a choice) */
  empty?: (v: unknown) => boolean;
  /** what the blank form holds */
  start?: (c: FieldCtx) => unknown;
  ltr?: true; wide?: true; placeholder?: string;
  /** said under it: a tick's own note, or what a list is good to hold while it is empty */
  hint?: Bi;
  /** its element's id where it isn't `e-<key>` (`c-<part>` for what it covers, `e-ter` for the report it rests on) */
  id?: string;
  /** a choice that says something of its own while nothing is picked ("Not stated"); `none`: one is always picked */
  unpicked?: Bi | "none";
  /** a place of the voyage that ends in Kuwait (its port, airport or border post) */
  home?: true;
  /** where on the form: its grid of fields (the default), what it covers, or after the goods lines */
  place?: "grid" | "calls" | "covers" | "after";
  /** a choice's options, and how the field holds them where it isn't the option itself (a yes or no) */
  options?: (c: FieldCtx) => { value: string; label: Bi }[];
  get?: (e: Entered) => string;
  put?: (v: string, e: Entered) => Partial<Entered>;
};

const text = (key: string, label: (c: FieldCtx) => Bi, more: Partial<Row> = {}): Row => ({ key, widget: "text", label, read: key, ...more });
const num = (key: string, label: (c: FieldCtx) => Bi, more: Partial<Row> = {}): Row => ({ key, widget: "number", label, read: key, ...more });
const day = (key: string, label: (c: FieldCtx) => Bi, more: Partial<Row> = {}): Row => ({ key, widget: "date", label, read: key, ...more });
const ui = (x: Bi) => () => x;
/** The consignee "someone else" names: its name as the document prints it, kept as stated so the consignee check runs
 *  on what the document says (audit t3-03: the form had no field for it, and signing was refused). The form holds the
 *  choice "someone else" as an empty consignee; the server, the name alone. */
const consigneeNamed = (): Row => ({ key: "consigneeName", widget: "text", label: ui(ENTRY_UI.consigneeAsNamed), wide: true, start: () => "",
  show: (c) => c.value.consignee === "",
  why: "A transport document is recorded as it states its consignee (UCP 600 Arts. 19 to 22), and Sila checks it is the importer or the bank the payment names.",
  need: (c) => (c.value.consignee === "" ? catalogued("docFields.consigneeName") : undefined) });
/** A delivery order's field for the transport document it releases the goods under, by the file's own (audit DCT-05). */
export const releasesUnder = (c: Pick<FieldCtx, "s" | "type">): Bi => {
  const t = c.s?.checklist ? transportRow(c.s)?.type : undefined;
  return t ? renderBi(msg("field.orderReleases", { t: { docType: t } }), { s: c.s }) : orderReleasesField(carriedBy(c as FieldCtx));
};
// (the file itself where there is one, so a chartered vessel's form says the ship's agent: run C18)
const carried = (c: FieldCtx): Mode => c.s?.mode ?? (SEA.includes(c.type) ? "sea" : AIR.includes(c.type) ? "air" : "land");
/** the file itself, where there is one, for the journey words to say by its carriage: a chartered vessel's form names the
 * ship's agent (run C18); its mode by the document's type otherwise */
const carriedBy = (c: FieldCtx): Mode | { mode: Mode; bulk?: boolean } => (c.s?.mode ? c.s : carried(c));

/** What a document whose form asks the amount it states, and its currency, is told while either is missing: a credit's
 * (MT700 field 32B), the freight's, a bank's request's (what it asks), a bill of exchange's (a sum certain in money:
 * Geneva Uniform Law on Bills of Exchange, Art. 1(2)), which a collection's amount is taken from (manual run E6, F12). */
export const STATES_AMOUNT: Partial<Record<DocType, Bi>> = {
  LC: catalogued("docFields.t1"),
  FREIGHT: catalogued("docFields.t2"),
  BANKADV: catalogued("docFields.t3"),
  BOE: renderBi(msg("docFields.n1", { d: { docType: "BOE" } })),
};
const ofInvoice = (t: DocType) => COMMERCIAL.includes(t) || t === "EXPORTDECL";
/**
 * the seller's bank, required on an invoice paid on open account alone (the owner, 11 December: kept): the importer pays
 * into the account it states. A proforma's is asked and never required: an advance is mostly paid by bank transfer, not
 * always (an exchange house, a cheque), and a credit's advising bank is the applicant's to name to its own bank.
 */
const bankNeed = (c: FieldCtx): Bi | undefined => !asksBank(c.type, c.payment) || c.type !== "INV" ? undefined
  : c.seller ? catalogued("docFields.t4")
    : catalogued("docFields.t5");
const currencyRow = (need?: (c: FieldCtx) => Bi | undefined): Row => ({ key: "currency", widget: "currency", label: ui(ENTRY_UI.currency), read: "currency", start: () => "",
  ...(need ? { need, why: "An amount the document states means nothing without its currency: the declaration converts it at the customs rate, the bank pays it in it." } : {}) });
// (the bank's request, its trust receipt and its Murabaha contract are one type, told apart by the file's financing: the
// prompt names the same document its label does; run C19b, a trust receipt asked "the amount the request asks")
// (the bank's request names its amount as the document does: a Murabaha contract its sale price, cost plus the profit
// agreed (AAOIFI Shari'ah Standard No. 8); a credit's issuing bank the amount it claims in reimbursement (UCP 600 Art. 7(c));
// a collection's the amount it asks; audit t4-14)
const bankAsks = (c: FieldCtx) => c.type !== "BANKADV" || !c.s ? undefined : financedBy(c.s) === "trust_receipt" ? "trust" as const
  : financedBy(c.s) === "murabaha" ? "sale" as const : c.s.payment === "lc" ? "claim" as const : "ask" as const;
const amountNeed = (c: FieldCtx) => { const k = bankAsks(c); return k === "trust" ? catalogued("docFields.t6") : k === "sale" ? catalogued("docFields.t7")
  : k === "claim" ? catalogued("docFields.claimed") : STATES_AMOUNT[c.type]; };
/** the documents whose amount is what they are: a credit's limits what it pays (UCP 600 Art. 18(b)), a bill of exchange
 * orders a sum certain, a bank's advice asks one, and the freight to Kuwait is part of the customs value (CIF) */
const AMOUNT_WHY = "The amount is what the document is for: a credit's limits what it pays, a bill of exchange orders a sum certain, a bank's advice asks one, the freight is part of the customs value, and a repair's charge is what goods returned after repair pay duty on.";
const positive = (v: unknown) => !(Number(v) > 0);

/** The element a row's field is drawn in. */
export const fieldId = (r: Row) => r.id ?? (r.key === "ter.number" ? "e-ter" : r.key === "ter.tested" ? "e-ter-tested" : r.key.startsWith("covers.") ? `c-${r.key.slice(7)}` : `e-${r.key}`);
/** A text a part of a field holds (`ter.number`): read and written through its parent. */
export function valueAt(e: Entered, key: string): unknown {
  return key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], e);
}
const blankish = (v: unknown) => v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);

/** Each row a type's form has, in the order the form lays them out. */
export function docFields(type: DocType): Row[] {
  const rows: Row[] = [];
  const add = (...r: Row[]) => rows.push(...r);
  const inv = ofInvoice(type);
  // (a paper that carries no number has no number row: nothing to ask, read or check; catalog.ts NUMBERED)
  if (NUMBERED(type)) add(text("number", ui(type === "SDS" ? ENTRY_UI.revision : type === "SETTLE" ? ENTRY_UI.sendersReference : ENTRY_UI.numberOnTheDocument), { ltr: true, why: "Every check, the declaration sheet and a bank's examination name a document by its number.", need: () => (type === "SDS" ? catalogued("docFields.t8") : catalogued("docFields.t9")), start: () => "", show: () => NUMBERED(type) }));
  // the date printed on the invoice, the packing list, the transport document and the delivery order: never the day it
  // was sent (audit DCT-02: the declaration prints the invoice's, and a credit's periods count from the bill's)
  add(day("date", ui(ENTRY_UI.dateOnTheDocument), DATED.includes(type) ? { why: "The declaration prints the invoice's date; a credit's periods count from the transport document's date of shipment (UCP 600 Arts. 14(c), 20(a)(ii)).", need: () => catalogued("docFields.t10") } : {}));
  if (COMMERCIAL.includes(type)) add(currencyRow(() => catalogued("docFields.t11")),
    { key: "incoterm", widget: "incoterm", label: ui(ENTRY_UI.incotermAndPlace), read: "incoterm", start: () => "" });
  // the total the document prints, which its lines are checked against (engine.ts "Invoice adds up"): shown for its sender
  // to confirm, never kept unseen (manual run 29)
  if (inv) add(num("total", ui(ENTRY_UI.totalAsTheDocumentStates)));
  // (the day the goods arrive, as the carrier's or its agent's notice states it, read as the expected arrival: the file's
  // arrival date is checked against the latest notice, audit 228 KWF-06)
  if (type === "ARRIVAL") add(day("arrives", ui(ENTRY_UI.arrivalTheNoticeStates), { read: "eta", start: () => "" }));
  if (type === "DO") add(day("freeUntil", ui(ENTRY_UI.lastDayOfFreeTime), { start: () => "" }),
    // (uploaded by the importer's side as received, it names who issued it, the agent or the cargo terminal)
    text("issuingBody", (c) => orderIssuerField(carriedBy(c)), { wide: true, start: () => "", show: (c) => c.st?.orgs[c.by ?? ""]?.kind !== "carrier" }),
    // what it releases, to whom, and (by sea) which containers: checked against the file's transport document (audit DCT-05)
    // (named as the file's own transport document: a sea waybill's file reads "Number of the sea waybill …", never "Bill
    // of lading …"; run C3, 14 December)
    text("releases", (c) => releasesUnder(c), { ltr: true, start: () => "",
      why: "A delivery order releases the goods under one transport document; Sila checks it is the file's (audit DCT-05).", need: () => catalogued("docFields.t12") }),
    { key: "consignee", widget: "consignee", label: ui(ENTRY_UI.releasedTo), wide: true, read: "consigneeName", empty: (v) => v === undefined },
    consigneeNamed(),
    text("container", ui(ENTRY_UI.containerNumbersAsOnThe), { ltr: true, wide: true, start: () => "", show: (c) => carried(c) === "sea" && !c.s?.bulk }),
    // what the order was issued against, as its issuer states it: under a bill of title the line or its agent delivers
    // only against an original handed in (or its telex release, the eBL surrendered, a bank's guarantee in its place);
    // nothing recorded it (run C1, N15). A sea waybill is no document of title: nothing is handed in for it
    { key: "against", widget: "choice", label: ui(ENTRY_UI.issuedAgainst), unpicked: ENTRY_UI.notStated, read: "against", put: (v) => ({ against: (v || undefined) as Entered["against"] }),
      show: (c) => carried(c) === "sea" && !!c.s && c.s.billKind !== "swb",
      options: () => [{ value: "original", label: ENTRY_UI.againstOriginal }, { value: "telex", label: ENTRY_UI.againstTelex }, { value: "ebl", label: ENTRY_UI.againstEbl }, { value: "guarantee", label: ENTRY_UI.againstGuarantee }],
      why: "Under a bill of title the carrier delivers only against an original surrendered, or what stands for it; the order says which (Hague-Visby Rules; the carriers' practice).",
      need: (c) => (c.s?.billKind === "paper" ? catalogued("docFields.t13") : undefined) },
    // what landed: the packages and gross weight it releases, against the transport document's (a short or excess
    // landing, Common Customs Law Arts. 33-34; audit HRD-05). Where the order states them.
    num("packages", ui(ENTRY_UI.packagesItReleases), { show: (c) => !c.s?.bulk }), num("grossKg", ui(ENTRY_UI.grossWeightItReleases)));
  if (type === "EXPORTDECL") add(currencyRow(() => catalogued("docFields.t11")));
  // a used vehicle's certificate of title or registration: what Ministerial Resolution 33/2025 turns on (audit 228 KRG-07)
  if (type === "VTITLE") add(
    text("vin", ui(ENTRY_UI.vin), { ltr: true, placeholder: "1HGCM82633A004352", start: () => "", read: undefined,
      why: "A used vehicle is admitted on its certificate of title or registration, which names it by its VIN (Ministerial Resolution 33/2025).", need: () => catalogued("docFields.vin") }),
    day("firstReg", ui(ENTRY_UI.firstRegistered), { read: undefined }),
    { key: "titleBrand", widget: "choice", label: ui(ENTRY_UI.titleBrand), unpicked: ENTRY_UI.notStated, put: (v) => ({ titleBrand: (v || undefined) as Entered["titleBrand"] }),
      options: () => TITLE_BRANDS.map((x) => ({ value: x, label: BRAND_LABEL[x] })),
      why: "PAI bars used vehicles whose title carries a salvage, damage or former-service brand, and modified vehicles (Ministerial Resolution 33/2025).", need: () => catalogued("docFields.titleBrand") },
    { key: "drive", widget: "choice", label: ui(ENTRY_UI.steering), unpicked: ENTRY_UI.notStated, put: (v) => ({ drive: (v || undefined) as Entered["drive"] }),
      options: () => [{ value: "left", label: ENTRY_UI.leftHandDrive }, { value: "right", label: ENTRY_UI.rightHandDrive }],
      why: "Customs bars right-hand drive vehicles, save the exceptions the broker confirms.", need: () => catalogued("docFields.drive") });
  // the marks printed on the packages: the declaration's "marks and numbers"
  if (PACKING.includes(type) && type !== "WEIGHT") add(text("marks", ui(ENTRY_UI.shippingMarksAsPrintedOn), { ltr: true, wide: true, placeholder: "AL-SANABEL / KUWAIT / 1-900", start: () => "" }));
  // (by sea, the containers the packing list names, where it names them: checked against the transport document's, data
  // that must not conflict (UCP 600 Art. 14(d)); run C15, N191, a container the bank's examiner found and Sila didn't)
  if (type === "PL") add(text("container", ui(ENTRY_UI.containerNumbersAsOnThe), { ltr: true, wide: true, placeholder: "MSKU1234565, MSKU7654321", start: () => "", show: (c) => carried(c) === "sea" && !c.s?.bulk }));
  // (a certificate of weight is a surveyor's, as a credit names its issuer, "issued by SGS": its issuer, as any certificate's;
  // a seller's own weight list names the seller; run C18)
  if (type === "WEIGHT") add(text("issuingBody", ui(ENTRY_UI.issuedBy), { start: () => "" }), num("packages", ui(ENTRY_UI.packages), { kept: true }), num("grossKg", ui(ENTRY_UI.grossWeightKg), { kept: true }), num("netKg", ui(ENTRY_UI.netWeightKg), { kept: true }));
  if (type === "INV") add(
    text("creditRef", ui(ENTRY_UI.letterOfCreditNumberAs), { ltr: true, show: (c) => c.s?.payment === "lc" }),
    // (under a credit the invoice is made out to the applicant: UCP 600 Art. 18(a)(ii))
    text("buyerName", ui(ENTRY_UI.madeOutToAsThe), { show: (c) => c.s?.payment === "lc" }),
    // (shipped in parts, each on a file of its own: this file's part is what its packing list lists)
    { key: "partial", widget: "check", label: ui(ENTRY_UI.partialShipment), hint: ENTRY_UI.tickIfThisInvoiceCovers, wide: true },
    // (its exporter's signature, stamp and statement of origin, on which it stands for a certificate of origin: Customs
    // Instruction 43/2024; audit 228 KDT-05)
    // (its statement of origin read from its text as a hint for its sender to confirm: reader/rules.ts ORIGIN_STATED)
    { key: "originCertified", widget: "check", label: ui(ENTRY_UI.signedStampedOrigin), hint: ENTRY_UI.signedStampedOriginHint, wide: true, read: "originCertified" },
    // (a price carrying costs after import, D rules, CPT and CIP: what it includes after import, where the invoice shows it
    // apart; value.ts afterImport)
    { key: "afterImport", widget: "number", label: () => afterImportField, wide: true, show: (c) => chargesAfterImport(incotermOf(c.value.incoterm || c.s?.incoterm).rule) },
    // (the goods' maker, wherever the declaration asks for it (engine.ts producerOwed): the Ministry of Health releases
    // its goods on an invoice naming their maker, a GCC State's national invoice names their producer (Customs
    // Instruction 58/2015), and the declaration names each line's producer; audit run 2 t5-08)
    text("producerName", ui(ENTRY_UI.makerAsTheInvoiceNames), { show: (c) => !!c.s && producerOwed(c.s) }),
    // (and its local agent, distributor or licensed branch: MOH Resolution 340/2025 Art. 3(1); audit DOC-009)
    text("agentName", ui(ENTRY_UI.agentAsTheInvoiceNames), { show: (c) => !!c.s?.checklist.some((i) => i.rule === "G-RELREQ") }));
  if (type === "INV" || type === "PROFORMA") add(
    text("payBank", (c) => payBankLabels(c.s, c.by).bank, { wide: true, show: (c) => asksBank(c.type, c.payment ?? c.s?.payment), why: "On open account the importer pays into the account the invoice states (the owner, 11 December).", need: bankNeed }),
    text("payBic", ui(ENTRY_UI.swiftCodeBic), { ltr: true, placeholder: "HDFCINBBDEL", show: (c) => asksBank(c.type, c.payment ?? c.s?.payment), why: "On open account the importer pays into the account the invoice states (the owner, 11 December).", need: bankNeed }),
    text("payAccount", (c) => payBankLabels(c.s, c.by).account, { ltr: true, show: (c) => asksBank(c.type, c.payment ?? c.s?.payment), why: "On open account the importer pays into the account the invoice states (the owner, 11 December).", need: bankNeed }));
  if (TRANSPORT.includes(type)) {
    // (a forwarder's: its own house bill, or the carrier's bill it passes on, which decides who issues the delivery order
    // at arrival: the forwarder's agent against its house bill, the carrier's agent against the carrier's; audit t3-08)
    add({ key: "issuedAs", widget: "choice", label: ui(ENTRY_UI.whoseBill), unpicked: ENTRY_UI.notStated, put: (v) => ({ issuedAs: (v || undefined) as Entered["issuedAs"] }),
      options: () => [{ value: "house", label: ENTRY_UI.ourHouseBill }, { value: "line", label: ENTRY_UI.theCarrierSBill }],
      show: (c) => !!c.s?.forwarder && c.by === c.s.forwarder,
      why: "The delivery order is issued by the agent of whoever issued the transport document surrendered: the forwarder's against its house bill, the carrier's against its own (carriers' practice).",
      need: (c) => (!!c.s?.forwarder && c.by === c.s.forwarder ? catalogued("docFields.whoseBill") : undefined) });
    add(text("issuingBody", (c) => AIR.includes(c.type) ? ENTRY_UI.issuedByTheAirlineOr : c.type === "BL" && (c.bulk || c.s?.bulk) ? ENTRY_UI.issuedByTheMasterOwner : ENTRY_UI.issuedByTheCarrierOr, { wide: true }));
    if (SEA.includes(type)) add(text("vessel", ui(SEA_BILL_FIELDS.vessel), { ltr: true, start: () => "" }), text("voyage", ui(SEA_BILL_FIELDS.voyage), { ltr: true, start: () => "" }));
    // (bulk on a chartered vessel: the bill is subject to the charter party, of which date, UCP 600 Art. 22 a)
    if (type === "BL") add(day("charterParty", ui(ENTRY_UI.charterPartyDatedAsThe), { show: (c) => !!c.s?.bulk }));
    // what an uploaded bill states of itself (audit DCT-03): shipped on board or received for shipment, a received one's
    // on-board notation (its date is the date of shipment, UCP 600 Art. 20(a)(ii)), and a bill of title made out to
    // order or straight (ISBP 821 E5, E6), which a credit or a collection turns on. An eBL states these in its own record.
    if (SEA.includes(type) && type !== "EBL") add(
      // (said on a bill a credit or a collection goes with: its date of shipment turns on it, UCP 600 Art. 20(a)(ii);
      // audit DOC-005)
      { key: "boarding", widget: "choice", label: ui(ENTRY_UI.shippedOrReceived), unpicked: ENTRY_UI.notStated, read: "boarding", put: (v) => ({ boarding: (v || undefined) as Entered["boarding"] }),
        options: () => [{ value: "shipped", label: ENTRY_UI.shippedOnBoard }, { value: "received", label: ENTRY_UI.receivedForShipment }],
        why: "Under a bank, a bill of lading must indicate that the goods are shipped on board (UCP 600 Art. 20(a)(ii)).", need: (c) => (throughBanks({ payment: c.payment ?? c.s?.payment }) ? catalogued("docFields.t14") : undefined) },
      day("onBoard", ui(ENTRY_UI.onBoardNotationDated), { start: () => "",
        why: "A bill received for shipment is shipped on the date of its on-board notation (UCP 600 Art. 20(a)(ii)).", need: (c) => (c.value.boarding === "received" ? catalogued("docFields.t15") : undefined) }));
    if (NEGOTIABLE_BILLS.includes(type) && type !== "EBL") add(
      { key: "madeOut", widget: "choice", label: ui(ENTRY_UI.toOrderOrStraight), unpicked: ENTRY_UI.notStated, read: "madeOut", put: (v) => ({ madeOut: (v || undefined) as Entered["madeOut"] }),
        options: () => [{ value: "to_order", label: ENTRY_UI.toOrder }, { value: "straight", label: ENTRY_UI.straightToTheConsignee }],
        why: "Under a bank, whether the bill is to order decides whether it passes by endorsement and so who can take the goods with it.", need: (c) => (throughBanks({ payment: c.payment ?? c.s?.payment }) ? catalogued("docFields.t16") : undefined) });
    add({ key: "freight", widget: "choice", label: ui(ENTRY_UI.freightAsStated), read: "freight", unpicked: ENTRY_UI.notStated, put: (v) => ({ freight: (v || undefined) as Entered["freight"] }),
      options: () => [{ value: "prepaid", label: ENTRY_UI.freightPrepaid }, { value: "collect", label: ENTRY_UI.freightCollect }] });
    if (AIR.includes(type)) add(text("flight", () => craftField("air"), { ltr: true, start: () => "" }));
    // the date of shipment where it isn't the issue date: an air waybill's actual flight date (UCP 600 Art. 23(a)(iii)),
    // a road or rail note's date the goods were taken over (Art. 24(a)(ii)); audit DOC-005
    if (AIR.includes(type)) add(day("onBoard", ui(ACTUAL_FLIGHT_DATE), { start: () => "" }));
    if (ROAD.includes(type)) add(day("onBoard", ui(ENTRY_UI.takenOverIfNotIssue), { start: () => "" }));
    if (ROAD.includes(type)) add(text("plate", ui(ENTRY_UI.truckPlate), { ltr: true, start: () => "" }), text("trailer", ui(ENTRY_UI.trailerPlate), { ltr: true, start: () => "", read: undefined }));
    // (the trailer's plate typed by its sender: the reader reads the plate line as the note prints it, the truck's with
    // its trailer's after it; audit 228 KRL-06)
    // (the road carrier's note on the CMR Convention's form, named so only then: audit 228 KDT-10)
    if (type === "CMR") add({ key: "cmrForm", widget: "check", label: ui(ENTRY_UI.onCmrForm), wide: true });
    // the particulars the manifest carries (Common Customs Law Art. 30(b): packages, gross weight, port of loading; audit
    // DCT-04), required as the date is
    add({ key: "pol", widget: "port", label: ui(ENTRY_UI.loadedAt), read: "pol", start: () => "",
        why: "A transport document states where the goods were loaded or taken in charge (UCP 600 Arts. 19-24); the checks compare it with the file's route.", need: (c) => (c.value.polCode ? undefined : catalogued("docFields.t17")) },
      // (where the goods come in: the ports by sea, the airport by air, the border posts by land; by air Kuwait's one airport)
      { key: "pod", widget: "post", label: (c) => carried(c) === "land" ? BORDER_OF_ENTRY : carried(c) === "air" ? ENTRY_UI.arrivesAt : ENTRY_UI.dischargedAt, read: "pod",
        start: () => { const air = AIR.includes(type) ? Object.values(POSTS).filter((p) => p.mode === "air") : []; return air.length === 1 ? air[0].name.en : ""; } });
    // (goods in bulk on a chartered vessel come in no containers and no packages: the charter party bill states their
    // weight; manual run of 1 December, bulk)
    // (a consolidation: the master air waybill the airline carries it under, which the declaration carries beside the
    // house one: the owner, OD-79)
    if (AIR.includes(type)) add(text("masterNo", ui(ENTRY_UI.masterAirWaybill), { ltr: true, placeholder: "176-12345675", start: () => "" }));
    // (the port of transhipment, where the bill states one: a credit that prohibits transhipment is checked against it;
    // a charter party bill has no such rule, UCP 600 Art. 22)
    if (SEA.includes(type) && type !== "BIMCO") add(text("transhipAt", ui(ENTRY_UI.portOfTranshipment), { read: "transhipAt", start: () => "" }));
    // (where the carrier delivers past the port of discharge: a bill discharged at Jebel Ali for delivery in Kuwait is a
    // transhipment to Kuwait, one delivered there is not; for the broker to read, the discharge port's check stands; KDT-11)
    if (SEA.includes(type)) add(text("deliveryAt", ui(ENTRY_UI.placeOfDelivery), { start: () => "", read: undefined }));
    // (the shipper and the goods as the document prints them, for the broker to read beside the invoice: never compared,
    // people describe goods differently; the owner, audit 228 KDT-02)
    add(text("shipperName", ui(ENTRY_UI.shipperAsPrinted), { wide: true, start: () => "", read: undefined }),
      text("goodsAsPrinted", ui(ENTRY_UI.goodsAsPrinted), { wide: true, start: () => "", read: undefined }));
    if (SEA.includes(type)) add(text("container", ui(ENTRY_UI.containerNumbersAsOnThe), { ltr: true, wide: true, placeholder: "MSKU1234565, MSKU7654321", start: () => "", show: (c) => !c.s?.bulk }));
    // (on a chartered vessel, the bags or other packages the charter party bill states, where it states any: OD-80)
    add(num("packages", ui(ENTRY_UI.packages), { empty: positive,
        why: "The declaration states the number of packages, and the checks compare it across the transport document, packing list and delivery order.", need: (c) => ((c.bulk ?? c.s?.bulk) ? undefined : catalogued("docFields.t18")) }),
      num("grossKg", ui(ENTRY_UI.grossWeightKg), { empty: positive, why: "The declaration states the gross weight, and the checks compare it across the transport document, packing list and delivery order.", need: () => catalogued("docFields.t19") }),
      { key: "consignee", widget: "consignee", label: ui(ENTRY_UI.consigneeNamedOnIt), read: "consigneeName", wide: true, empty: (v) => v === undefined,
        why: "The consignee is who may take delivery; Sila checks it is the importer or the bank the payment names.",
        // (named as someone else, by its name as printed: stated; the server holds the name alone)
        need: (c) => (c.value.consigneeName?.trim() ? undefined : catalogued("docFields.t20")) },
      consigneeNamed(),
      // (a bill of lading's notify party, where it states one: a bill to order names the importer there; audit 228 KDT-01)
      ...(SEA.includes(type) ? [{ key: "notify", widget: "consignee", label: ui(ENTRY_UI.notifyParty), read: "notifyName", wide: true, empty: (v: unknown) => v === undefined } as Row,
        { key: "notifyName", widget: "text", label: ui(ENTRY_UI.notifyAsNamed), wide: true, start: () => "", show: (c: FieldCtx) => c.value.notify === "" } as Row] : []),
      // (the expected arrival, from the carrier's schedule, is confirmed in the sending step: sailing.tsx)
      { key: "eta", widget: "date", label: ui(BILL_UI.expectedArrival), read: "eta", confirmed: "sending" });
    // (a paper bill states how many originals were issued, UCP 600 Art. 20(a)(iv): confirmed in the sending step)
    if (issuesOriginals(type)) add({ key: "originals", widget: "number", label: ui(BILL_UI.originalsIssued), read: "originals", confirmed: "sending" });
  }
  // a TIR carnet: a customs transit document under guarantee, the haulier its holder, never a document of carriage
  // (TIR Convention 1975, Annex 1; audit DOC-010): its association, holder, vehicle and seals, and the customs offices it
  // runs between, with the goods' packages and weight its manifest lists
  if (TRANSIT.includes(type)) add(
    text("issuingBody", ui(ENTRY_UI.issuingAssociation), { wide: true, start: () => "" }),
    text("haulier", ui(ENTRY_UI.carnetHolder), { wide: true, start: () => "", why: "A TIR carnet is issued to its holder, who answers for the goods under it (TIR Convention 1975, Art. 1(o)).", need: () => catalogued("docFields.t21") }),
    day("validUntil", ui(ENTRY_UI.carnetValidUntil), { start: () => "" }),
    text("plate", ui(ENTRY_UI.truckPlate), { ltr: true, start: () => "" }),
    text("seals", ui(ENTRY_UI.customsSeals), { ltr: true, wide: true, start: () => "" }),
    { key: "pol", widget: "port", label: ui(ENTRY_UI.customsOfficeOfDeparture), read: "pol", start: () => "" },
    { key: "pod", widget: "post", label: ui(ENTRY_UI.customsOfficeOfDestination), read: "pod", start: () => "" },
    num("packages", ui(ENTRY_UI.packages), { empty: positive }),
    num("grossKg", ui(ENTRY_UI.grossWeightKg), { empty: positive }));
  if (type === "ENTRYDECL") add(
    { key: "issuedIn", widget: "choice", label: ui(ENTRY_UI.countryOfTheFirstPoint), read: "issuedIn", start: () => "",
      options: () => GCC.filter((c) => c !== "KW").map((c) => ({ value: c, label: COUNTRY[c] })) },
    // (its customs office is the body it was filed with, never the authority heading the page: read as customsOffice)
    text("issuingBody", ui(ENTRY_UI.customsOffice), { read: "customsOffice", start: () => "" }),
    // (the duty paid there is credited against it: the broker enters it from the declaration's barcode, Customs
    // Instruction 104/2017; asked of the sender wherever the declaration shows the duty paid; run C8)
    text("entitlement", ui(ENTRY_UI.entitlementNumberFromTheBarcode), { ltr: true,
      why: "The duty paid at the first point of entry is transferred to Kuwait against its entitlement number, which the broker enters from the declaration's barcode (Customs Instruction 104/2017).",
      need: (c) => (c.value.dutyPaid ? catalogued("docFields.t22") : undefined) }),
    // (paid there, or carried on in transit under seal and paid in Kuwait: the sender picks, nothing preset)
    { key: "dutyPaid", widget: "choice", label: ui(ENTRY_UI.dutyThere), read: "dutyPaid", empty: (v) => v === undefined,
      options: () => [{ value: "paid", label: ENTRY_UI.theDutyWasPaidThere }, { value: "transit", label: ENTRY_UI.inTransitThere }],
      get: (e) => (e.dutyPaid === undefined ? "" : e.dutyPaid ? "paid" : "transit"), put: (v) => ({ dutyPaid: v === "" ? undefined : v === "paid" }),
      why: "Goods entering through another GCC state either paid the duty there or passed in transit; Kuwait's declaration differs between the two.", need: () => catalogued("docFields.t23") });
  if (type === "COO") add(
    { key: "form", widget: "choice", label: ui(ENTRY_UI.form), read: "form", unpicked: "none", get: (e) => e.form ?? "general", put: (v) => ({ form: v as Entered["form"] }),
      options: () => [{ value: "general", label: ENTRY_UI.generalCertificateOfOrigin }, { value: "gcc", label: ENTRY_UI.gccCertificateOfOrigin }, { value: "arab", label: ENTRY_UI.arabGaftaCertificateOfOrigin }] },
    // (a GCC or an Arab certificate is issued in the State the goods are of: the origin check asks where it was; run C17)
    { key: "issuedIn", widget: "country", label: ui(ENTRY_UI.issuedIn), read: "issuedIn", start: () => "",
      why: "A GCC or an Arab certificate of origin must be issued in the State the goods are of (GCC Unified Economic Agreement Art. 3(2); GAFTA rules of origin).",
      need: (c) => (c.value.form === "gcc" || c.value.form === "arab" ? catalogued("docFields.t24") : undefined) },
    text("issuingBody", (c) => originIssuerLabel(c.value.form), { start: () => "" }),
    // (the producer the certificate names: the supplier sending it where it made the goods, else its name as printed)
    { key: "producer", widget: "producer", label: (c) => namesProducerWords(c.st?.orgs[formSeller(c.s!, c.by)]?.name), wide: true, show: (c) => !!c.s },
    text("producerName", ui(ENTRY_UI.producerAsTheCertificateNames), { wide: true, show: (c) => !!c.s && c.value.producer !== formSeller(c.s, c.by) }),
    { key: "legalised", widget: "check", label: ui(ENTRY_UI.stampedAndLegalised), read: "legalised" });
  if (CERTIFICATE.includes(type)) add(type === "KTIR"
    ? { key: "body", widget: "body", label: ui(ENTRY_UI.inspectionBody), read: "issuingBody", start: () => "", put: (v) => ({ body: v, issuingBody: v }), why: "An inspection report is the inspection body's; the file and the agency's review name who inspected.", need: () => catalogued("docFields.t25") }
    : text("issuingBody", ui(type === "DOCONF" ? ENTRY_UI.signedByTheManufacturer : ENTRY_UI.issuedBy), { start: () => "" }),
    ...(type !== "DOCONF" ? [day("validUntil", ui(ENTRY_UI.validUntil), { start: () => "" })] : []));
  if (type === "DOCONF") add(
    { key: "basis", widget: "choice", label: ui(ENTRY_UI.whatItRestsOn), put: (v) => ({ basis: (v || undefined) as Entered["basis"] }),
      options: () => [{ value: "ce", label: ENTRY_UI.ceMarkingTheEuDeclaration }, { value: "lab", label: ENTRY_UI.testReportsFromAnIso }, { value: "mra", label: ENTRY_UI.certificateFromAnIsoIec }],
      why: "A supplier's declaration of conformity rests on a test report, a certification body's certificate or the CE marking, which the agency verifies.", need: () => catalogued("docFields.t26") },
    { key: "body", widget: "text", label: (c) => c.value.basis === "lab" ? ENTRY_UI.laboratory : ENTRY_UI.certificationBody, start: () => "",
      show: (c) => !!c.value.basis && c.value.basis !== "ce",
      why: "A test report or certificate is verified with the body that issued it.", need: (c) => !c.value.basis || c.value.basis === "ce" ? undefined : c.value.basis === "lab" ? catalogued("docFields.t27") : catalogued("docFields.t28") },
    { key: "ter.number", widget: "text", ltr: true, label: (c) => c.value.basis === "mra" ? ENTRY_UI.certificateNumber : c.value.basis === "lab" ? ENTRY_UI.testReportNumber : ENTRY_UI.testReportNumberIfIt,
      show: (c) => !!c.value.basis,
      why: "A test report or certificate is verified by its number.", need: (c) => !c.value.basis || c.value.basis === "ce" ? undefined : c.value.basis === "lab" ? catalogued("docFields.t29") : catalogued("docFields.t30") },
    { key: "ter.tested", widget: "date", label: (c) => c.value.basis === "mra" ? ENTRY_UI.issuedOn : ENTRY_UI.reportDate, show: (c) => !!c.value.ter?.number?.trim(),
      why: "A test report or certificate is valid for a period counted from its date.", need: (c) => !c.value.ter?.number?.trim() ? undefined : c.value.basis === "mra" ? catalogued("docFields.t31") : catalogued("docFields.t32") });
  if (type === "GTEC") add(text("verifyRef", ui(ENTRY_UI.gctsNumberUnderItsQr), { ltr: true, start: () => "" }));
  if (type === "HEALTH") add(text("verifyRef", ui(ENTRY_UI.referenceToVerifyItWith), { ltr: true, start: () => "" }), day("produced", ui(ENTRY_UI.latestProductionDateItCovers), { start: () => "" }));
  if (type === "KTIR") add(day("inspectedAt", ui(ENTRY_UI.inspectedOn), { start: () => "" }),
    // (KUCAS: the inspection rests on a technical evaluation of the product, or on a GCC conformity certificate instead)
    { key: "ter.number", widget: "text", ltr: true, label: ui(ENTRY_UI.technicalEvaluationReportNumber),
      why: "The inspection report rests on a technical evaluation report or a GCC conformity certificate, which the agency verifies.", need: (c) => c.value.gcc?.trim() ? undefined : catalogued("docFields.t33") },
    { key: "ter.tested", widget: "date", label: ui(ENTRY_UI.testedOn), show: (c) => !!c.value.ter?.number?.trim(),
      why: "A technical evaluation is valid for a period counted from its test date.", need: (c) => c.value.ter?.number?.trim() ? catalogued("docFields.t34") : undefined },
    { key: "gcc", widget: "text", ltr: true, label: ui(ENTRY_UI.orTheGccConformityCertificate), show: (c) => !c.value.ter?.number?.trim() });
  // (a Kuwaiti company's paper names no issuer to type: its type says who issues it, parties.ts PAPER_ISSUER, and Sila
  // fills it in; audit run 2 t1-27, the reader's right "Ministry of Commerce and Industry" doubted and cleared)
  if (PAPER.includes(type)) add(...(SELF_ISSUED(type) ? [] : [text("issuingBody", ui(ENTRY_UI.issuedBy), { start: () => "", show: (c) => !(PAPER_ISSUER[type] && isHome(c.st?.orgs[c.by ?? ""]?.country ?? "")) })]), day("validUntil", ui(ENTRY_UI.validUntil), { start: () => "" }),
    // (a bank's licence names its BIC, confirmed with the company's identifiers on its papers page)
    ...(type === "BANKLIC" ? [{ key: "bic", widget: "text" as const, label: ui(ENTRY_UI.swiftCodeBic), read: "bic", confirmed: "papers" as const }] : []));
  // (the repairer's invoice: what it charged, the value the repair added that duty falls on; engine.ts repairAdded)
  if (type === "REPAIR") add(currencyRow(amountNeed), num("total", ui(ENTRY_UI.repairCharged), { need: amountNeed, why: AMOUNT_WHY, empty: positive }));
  if (CHARGES.includes(type)) {
    add(text("issuingBody", ui(type === "FREIGHT" ? ENTRY_UI.issuedByTheForwarderOr : ENTRY_UI.insurer), { start: () => "" }),
      currencyRow(type === "FREIGHT" ? amountNeed : undefined),
      num("total", ui(type === "FREIGHT" ? ENTRY_UI.freightToKuwait : ENTRY_UI.sumInsured), type === "FREIGHT" ? { need: amountNeed, why: AMOUNT_WHY, empty: positive } : {}));
    // (the forwarder's charges in Kuwait after the goods arrive, which customs value leaves out: it takes the freight to
    // the port of entry alone, GCC Valuation Rules Art. 1(5), WTO Valuation Agreement Art. 8.2; audit 228 KDL-01)
    // (read from the rows the invoice bills after arrival, summed: reader/rules.ts afterImport)
    if (type === "FREIGHT") add(num("afterImport", ui(ENTRY_UI.chargesInKuwait)));
    // (the voyage the insurance covers, and the day its cover takes effect: UCP 600 Art. 28(e), (f)(iii))
    // (required where the terms leave the insurance to the buyer: agency.ts lawRequires, decision 19)
    if (type !== "FREIGHT") add(num("premium", ui(ENTRY_UI.premiumPaidIfItStates)),
      // (its own currency where the document states it in another: a Kuwaiti insurer's premium in KWD; run C14)
      { key: "premiumCurrency", widget: "currency", label: ui(ENTRY_UI.premiumCurrency), read: "premiumCurrency", start: () => "" },
      // (the risks covered, which CIF and CIP set a minimum for: Incoterms 2020 A5; OD-49)
      { key: "clauses", widget: "choice", label: ui(ENTRY_UI.instituteCargoClauses), unpicked: ENTRY_UI.notStated, read: "clauses", put: (v) => ({ clauses: (v || undefined) as Entered["clauses"] }),
        options: () => [{ value: "A", label: ENTRY_UI.clausesA }, { value: "B", label: ENTRY_UI.clausesB }, { value: "C", label: ENTRY_UI.clausesC }, { value: "other", label: ENTRY_UI.clausesOther }] },
      { key: "pol", widget: "port", label: ui(ENTRY_UI.voyageFrom), read: "pol" },
      { key: "pod", widget: "port", label: ui(ENTRY_UI.voyageTo), read: "pod", home: true },
      day("effective", ui(ENTRY_UI.coverEffectiveFromIfIt)));
  }
  if (type === "SETTLE") add(currencyRow(), num("total", ui(ENTRY_UI.amountSent)), text("payAccount", ui(ENTRY_UI.accountPaidIntoAsThe), { ltr: true, wide: true, start: () => "" }));
  if (type === "BANKADV") add(currencyRow(amountNeed),
    // (financed by the bank, its document is the trust receipt the importer signs, or the Murabaha contract)
    num("total", (c) => { const k = bankAsks(c); return k === "trust" ? ENTRY_UI.amountOfTheTrustReceipt : k === "sale" ? ENTRY_UI.salePrice : k === "claim" ? ENTRY_UI.amountClaimed : ENTRY_UI.amountItAsks; }, { need: amountNeed, why: AMOUNT_WHY, empty: positive }),
    day("validUntil", (c) => { const f = c.s ? financedBy(c.s) : undefined; return f === "trust_receipt" ? ENTRY_UI.loanRepaidByIfIt : f === "murabaha" ? ENTRY_UI.pricePayableByIfIt : c.s?.payment === "cad" && c.s.collection === "da" ? ENTRY_UI.toAcceptBy : ENTRY_UI.toPayBy; }, { start: () => "" }));
  // (the sum the draft orders paid, which the amount a collection asks is taken from)
  if (type === "BOE") add(currencyRow(amountNeed), num("total", ui(ENTRY_UI.amount), { need: amountNeed, why: AMOUNT_WHY, empty: positive }));
  if (type === "LC") add(
    text("amendment", (c) => c.s && c.st && amendmentWaiting(c.st, c.s) ? ENTRY_UI.amendmentNumber : ENTRY_UI.amendmentNumberLeaveEmptyIf, { ltr: true, show: (c) => c.value.amendment !== undefined }),
    // (an amendment's own date, MT707 field 30: the date above stays the credit's issue date, field 31C; audit t4-07)
    day("amendedOn", ui(ENTRY_UI.amendmentDate), { show: (c) => !!c.value.amendment?.trim() }),
    text("issuingBody", ui(ENTRY_UI.issuingBank), { start: () => "" }),
    currencyRow(amountNeed),
    num("total", ui(ENTRY_UI.amount), { need: amountNeed, why: AMOUNT_WHY, empty: positive }),
    text("availableWith", ui(ENTRY_UI.availableWithTheBankIt), { start: () => "" }),
    // (how it is available and, paid later, its tenor: fields 41a, 42C, 42P; UCP 600 Art. 6(b); audit INT-003)
    { key: "availableBy", widget: "choice", label: ui(ENTRY_UI.availableByField41a), unpicked: ENTRY_UI.notStated, read: "availableBy", put: (v) => ({ availableBy: (v || undefined) as Entered["availableBy"] }),
      options: () => [{ value: "sight", label: ENTRY_UI.bySightPayment }, { value: "deferred", label: ENTRY_UI.byDeferredPayment }, { value: "acceptance", label: ENTRY_UI.byAcceptance },
        { value: "negotiation", label: ENTRY_UI.byNegotiation }, { value: "mixed", label: ENTRY_UI.byMixedPayment }] },
    num("usanceDays", ui(ENTRY_UI.usanceDaysField42c)),
    { key: "usanceFrom", widget: "choice", label: ui(ENTRY_UI.usanceFrom), unpicked: ENTRY_UI.notStated, read: "usanceFrom", put: (v) => ({ usanceFrom: (v || undefined) as Entered["usanceFrom"] }),
      options: (c) => [{ value: "sight", label: ENTRY_UI.afterSight },
        { value: "bl", label: renderBi(msg("entry.usanceFromDoc", { known: { key: c.s ? "yes" : "no" }, doc: { docType: c.s ? transportDocType(c.s) : "BL" } })) }] },
    { key: "rules", widget: "choice", label: ui(ENTRY_UI.applicableRulesField40e), read: "rules", ltr: true, put: (v) => ({ rules: v || undefined }),
      options: () => [{ value: "UCP LATEST VERSION", label: catalogued("docFields.t38") }, { value: "EUCP LATEST VERSION", label: catalogued("docFields.t39") }, { value: "OTHR", label: ENTRY_UI.other }] },
    day("latestShipment", ui(ENTRY_UI.latestShipmentDate), { start: () => "" }),
    // (the ports it names, fields 44E and 44F: the transport document's are examined against them, UCP 600 Art. 20(a)(iii);
    // audit 228 KDT-03)
    text("pol", ui(CREDIT_PORT_FIELDS.pol), { start: () => "" }),
    text("pod", ui(CREDIT_PORT_FIELDS.pod), { start: () => "" }),
    // (its places of receipt and final destination, its goods and their "about", its additional conditions and its
    // confirmation instructions, as it words them: fields 44A, 44B, 45A, 47A, 49; audit 228 KTF-10, KTF-15)
    text("receiptAt", ui(ENTRY_UI.receiptAt), { start: () => "" }),
    text("finalAt", ui(ENTRY_UI.finalAt), { start: () => "" }),
    text("creditGoods", ui(ENTRY_UI.creditGoods), { wide: true, start: () => "" }),
    { key: "about", widget: "choice", label: ui(ENTRY_UI.about), read: "about", unpicked: ENTRY_UI.notStated, put: (v) => ({ about: (v || undefined) as Entered["about"] }),
      options: () => [{ value: "yes", label: ENTRY_UI.aboutStated }] },
    text("creditConditions", ui(ENTRY_UI.creditConditions), { wide: true, start: () => "" }),
    { key: "confirmation", widget: "choice", label: ui(ENTRY_UI.confirmation), read: "confirmation", unpicked: ENTRY_UI.notStated, put: (v) => ({ confirmation: (v || undefined) as Entered["confirmation"] }),
      options: () => [{ value: "confirm", label: ENTRY_UI.confirm }, { value: "may_add", label: ENTRY_UI.mayAdd }, { value: "without", label: ENTRY_UI.withoutConfirmation }] },
    day("validUntil", ui(ENTRY_UI.expiry), { start: () => "", why: "A credit must state an expiry date for presentation (UCP 600 Art. 6(d)(i)).", need: () => catalogued("docFields.t35") }),
    // (field 39A states the two apart, "10/05": more, then less; audit INT-010)
    num("tolerance", ui(ENTRY_UI.toleranceOnTheAmountEither)),
    num("toleranceLess", ui(ENTRY_UI.toleranceLess)),
    { key: "partials", widget: "choice", label: ui(ENTRY_UI.partialShipmentsField43p), read: "partials", unpicked: ENTRY_UI.notStatedAllowed, put: (v) => ({ partials: (v || undefined) as Entered["partials"] }),
      options: () => [{ value: "allowed", label: ENTRY_UI.allowed }, { value: "not allowed", label: ENTRY_UI.notAllowed }] },
    { key: "tranship", widget: "choice", label: ui(ENTRY_UI.transhipmentField43t), read: "tranship", unpicked: ENTRY_UI.notStatedAllowed, put: (v) => ({ tranship: (v || undefined) as Entered["tranship"] }),
      options: () => [{ value: "allowed", label: ENTRY_UI.allowed }, { value: "not allowed", label: ENTRY_UI.notAllowed }] },
    { key: "consigneeAsked", widget: "choice", label: ui(ENTRY_UI.consigneeTheCreditAsksFor), read: "consigneeAsked", id: "e-consignee-asked", unpicked: ENTRY_UI.notStated, put: (v) => ({ consigneeAsked: (v || undefined) as Entered["consigneeAsked"] }),
      options: () => [{ value: "order_issuing_bank", label: ENTRY_UI.toTheOrderOfThe }, { value: "issuing_bank", label: ENTRY_UI.theIssuingBank }, { value: "applicant", label: ENTRY_UI.theApplicantTheImporter }, { value: "order_shipper", label: ENTRY_UI.toTheShipperSOrder }] },
    { key: "invoiceStates", widget: "choice", label: ui(ENTRY_UI.invoiceTheCreditAsks), read: "invoiceStates", unpicked: ENTRY_UI.notStated, put: (v) => ({ invoiceStates: (v || undefined) as Entered["invoiceStates"] }),
      options: () => [{ value: "origin_packing", label: ENTRY_UI.invoiceStatesOriginPacking }, { value: "origin", label: ENTRY_UI.invoiceStatesOrigin }, { value: "packing", label: ENTRY_UI.invoiceStatesPacking }, { value: "neither", label: ENTRY_UI.invoiceStatesNeither }] },
    num("presentationDays", () => presentationDaysWords()),
    num("cover", ui(ENTRY_UI.insuranceCoverItCallsFor)),
    { key: "calls", widget: "calls", label: ui(ENTRY_UI.other), read: "calls", place: "calls", start: () => [], why: "Documents are examined against those the credit calls for (UCP 600 Art. 14(a)).", need: () => catalogued("docFields.t36") });
  // what it covers: a certificate on the consignment its packages, weight and batches; one on equipment its models
  if (COVERS_GOODS.includes(type)) add(
    { key: "covers.packages", widget: "number", label: ui(ENTRY_UI.packages), place: "covers" },
    { key: "covers.netKg", widget: "number", label: ui(ENTRY_UI.netWeightKg), place: "covers", id: "c-net" },
    { key: "covers.grossKg", widget: "number", label: ui(ENTRY_UI.grossWeightKg), place: "covers", id: "c-gross" },
    { key: "covers.batches", widget: "list", label: ui(ENTRY_UI.batches), place: "covers", placeholder: "B-2401, B-2402", ltr: true, ...(type === "HEALTH" ? { hint: ENTRY_UI.goodToAddTheBatches } : {}) });
  // (which of the file's goods lines it covers, where the file has more than one: a mixed consignment's meat and grain
  // are certified by different bodies, each its own; none picked, it covers them all; audit 228 KRL-01)
  if (type === "HEALTH") add({ key: "covers.lines", widget: "picks", label: ui(ENTRY_UI.linesItCovers), place: "covers", read: undefined, start: () => [],
    options: (c) => (c.s?.lines ?? []).map((l, i) => ({ value: String(i + 1), label: l.desc })), show: (c) => (c.s?.lines?.length ?? 0) > 1 });
  if (type === "COA") add({ key: "covers.batches", widget: "list", label: ui(ENTRY_UI.batchesItCovers), place: "covers", placeholder: "B-2401, B-2402", ltr: true, start: () => [] });
  if (type === "DOCONF" || type === "KTIR") add({ key: "covers.models", widget: "list", label: ui(ENTRY_UI.modelsItCovers), place: "covers", placeholder: "FW-AX3000, FW-AX3600", ltr: true, start: () => [] });
  // (a type approval covers every unit of the types it names, CITRA Decision 153/2021, Art. 11: the goods' models are
  // checked against them, 5j)
  if (type === "TYPE") add({ key: "covers.models", widget: "list", label: ui(ENTRY_UI.modelsItApproves), place: "covers", placeholder: "FW-AX3000, FW-AX3600", ltr: true, start: () => [],
    why: "A type approval covers only the models it lists; the check compares them with the goods.", need: () => catalogued("docFields.t37") });
  if (type === "GTEC") add({ key: "covers.models", widget: "list", label: ui(ENTRY_UI.modelsItLists), place: "covers", placeholder: "FW-AX3000, FW-AX3600", ltr: true, start: () => [] });
  if (type === "KTIR") add({ key: "covers.qty", widget: "number", label: ui(ENTRY_UI.quantityItCovers), place: "covers" });
  // the marks printed on the packages: with each line's packages and weights the invoice stands for the packing list
  // (Customs Instruction 43/2024), and they are the declaration's "marks and numbers"
  // (goods in bulk have no packages to mark: the weight certificate gives their weight; manual run of 1 December, bulk)
  if (type === "INV") add(text("marks", ui(ENTRY_UI.shippingMarksAsPrintedOn), { ltr: true, placeholder: "AL-SANABEL / KUWAIT / 1-900", place: "after", show: (c) => !c.s?.bulk }));
  return rows;
}

/**
 * The document a form is for: the one its row takes on this file, never the row's own name (catalog.ts billForm). A file
 * whose bill is agreed as a sea waybill keeps the bill's row, named for the waybill; its form asked the bill's questions
 * ("to order or straight", needed under a bank) of a waybill until 11 December (demo run 2 on Test, R2-3). Every reader
 * of a form's rows takes it from here, on the screen and on the server alike.
 */
export const formType = (s: Pick<Shipment, "mode" | "billKind"> | undefined, type: DocType): DocType => (s ? billForm(s, type) : type);
/** The document's totals the form keeps unseen beside its goods lines (a weight certificate's): the lines' sums. */
export const keptTotals = (type: DocType): string[] => docFields(type).filter((r) => r.kept).map((r) => r.key);
/** The rows the form shows now, as its file and its own fields have it. */
export const shownRows = (c: FieldCtx) => docFields(formType(c.s, c.type)).filter((r) => !r.confirmed && !r.kept && (!r.show || r.show(c)));

/** What signing still needs, field by field, in the form's order: each row needed and empty, with what its sender is told. */
export function stillNeeded(c: FieldCtx): { key: string; say: Bi }[] {
  const out: { key: string; say: Bi }[] = [];
  for (const r of docFields(formType(c.s, c.type))) {
    const say = r.need?.(c);
    if (say && (r.empty ?? blankish)(valueAt(c.value, r.key))) out.push({ key: r.key, say });
  }
  return out;
}

/** The fields the reader reads of a type, as its own names them (server/src/reader/fields.ts): every row it reads. */
export const readsOf = (type: DocType): string[] => [...new Set(docFields(type).flatMap((r) => (r.read ? [r.read] : [])))];
/** What the form asks that its sender types or picks, the reader not reading it (a choice about its own document). */
export const typedOf = (type: DocType): string[] => docFields(type).filter((r) => !r.read).map((r) => r.key.split(".")[0]);
/** The fields the reader may lay over the form: its rows, where it reads them (the expected arrival and the originals
 *  issued too, which the sending step takes from there: submit.tsx). */
export const laidOver = (type: DocType): string[] => [...new Set(docFields(type).filter((r) => r.read).map((r) => r.key.split(".")[0]))];
/** A field the reader reads, under the name the form keeps it by: its row's (a declaration's customs office is who issued
 *  it; an inspection report's issuer is its inspection body). A consignee stays as its name, matched to a party on the
 *  form (form-reading.ts). */
export const formKey = (type: DocType, read: string): string => {
  const r = docFields(type).find((x) => x.read === read);
  return r && r.widget !== "consignee" ? r.key : read;
};
/** The blank form: each row's starting value. */
export function blankFields(c: FieldCtx): Partial<Entered> {
  const out: Record<string, unknown> = {};
  const rows = docFields(formType(c.s, c.type));
  for (const r of rows) if (r.start && !r.key.includes(".")) out[r.key] = r.start(c);
  const covers = rows.filter((r) => r.place === "covers");
  if (covers.length) out.covers = Object.fromEntries(covers.filter((r) => r.start).map((r) => [r.key.split(".")[1], r.start!(c)]));
  if (rows.some((r) => r.key.startsWith("ter."))) out.ter = { number: "", tested: "" };
  return out as Partial<Entered>;
}

/** A goods line as its sender edits it on a document's form: the value follows quantity × unit price until the sender
 *  types the value itself, and only where the line has a price. A line stating its value and no price (an export
 *  declaration, a proforma of no commercial value) keeps the value it states as its quantity is given (run C28: typing
 *  the quantity wiped the value Sila had read, and the form refused to sign). */
export function lineEdited(l: Line, p: Partial<Line>, currency: string, invoice: boolean): Line {
  const n = { ...l, ...p };
  if (invoice && ("qty" in p || "unitPrice" in p) && !("value" in p) && n.unitPrice > 0) n.value = roundTo(currency, n.qty * n.unitPrice);
  return n;
}
