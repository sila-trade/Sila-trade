import type { Entered } from "@core/actions";
import { entryKind, packageKindOf, type EntryKind } from "@core/catalog";
import { readsOf } from "@core/doc-fields";
import { flightsOf } from "@core/carrier";
import { listEntries } from "@core/entry-rules";
import type { DocType, Line } from "@core/types";

// What a reader reads from a document: the same fields a sender types (web/src/components/sila/entry.tsx), each with
// how sure the reader is and the text it read it from. Sila's own reader fills them, by fixed rules on the PDF's text
// and its OCR (no model reads documents: research/21); nothing outside these fields is read, and nothing is decided.

/** A field as read: its value, how sure the reader is (0 to 1), the page, and the words it read it from. */
export type ReadValue<T = unknown> = { value: T; confidence: number; page?: number; quote?: string };
export type ReadLine = Partial<Record<"desc" | "hs" | "qty" | "unit" | "unitPrice" | "value" | "netKg" | "grossKg" | "packages" | "kind" | "origin" | "batch" | "packSize" | "container" | "produced" | "expires" | "model" | "year", ReadValue>>;
export type Reading = Partial<Record<Scalar, ReadValue>> & { lines?: ReadLine[]; covers?: Partial<Record<"packages" | "netKg" | "grossKg" | "batches" | "models", ReadValue>>;
  /** the documents the file holds, by their pages, where it holds more than one (rules.ts documentsIn; audit 228 KRD-01) */
  parts?: { type?: DocType; from: number; to: number }[];
  /** the document its first page's title names, from the text Sila read, its own or the OCR's (audit 228 KRD-10) */
  title?: DocType;
  /** the headings of the goods table's columns of figures Sila doesn't know (audit 228 KRD-11) */
  unreadColumns?: string[];
  /** figures on its Arabic pages that no OCR read, so none was filled in (rules.ts asShown; audit 228 KRD-05) */
  unreadFigures?: true };

type Scalar = "number" | "date" | "currency" | "incoterm" | "total" | "packages" | "grossKg" | "netKg" | "vessel" | "voyage" | "flight" | "plate" | "haulier" | "seals" | "container" | "masterNo" | "freight" | "releases" | "madeOut" | "against" | "dutyPaid" | "form"
  | "pol" | "pod" | "consigneeName" | "notifyName" | "producerName" | "agentName" | "issuingBody" | "validUntil" | "issuedIn" | "legalised" | "verifyRef" | "produced" | "latestShipment" | "creditBy" | "freeUntil" | "premium" | "premiumCurrency" | "clauses" | "onBoard" | "boarding" | "marks"
  | "creditRef" | "calls" | "afterImport" | "originCertified" | "cover" | "availableWith" | "rules" | "amendment" | "amendedOn" | "eta" | "bic" | "payBank" | "payBic" | "payAccount" | "effective" | "buyerName"
  | "presentationDays" | "tolerance" | "toleranceLess" | "availableBy" | "usanceDays" | "usanceFrom" | "partials" | "tranship" | "transhipAt" | "creditGoods" | "creditConditions" | "confirmation" | "receiptAt" | "finalAt" | "about" | "consigneeAsked" | "invoiceStates" | "entitlement" | "customsOffice" | "originals" | "charterParty" | "inspectedAt";
type Spec = { type: "string" | "number" | "boolean"; about: string; format?: string };

const F: Record<Scalar, Spec> = {
  number: { type: "string", about: "the document's own number or reference, exactly as printed" },
  date: { type: "string", format: "date", about: "the date the document was issued (YYYY-MM-DD)" },
  currency: { type: "string", about: "the ISO 4217 currency code of the amounts (USD, EUR, CNY…)" },
  incoterm: { type: "string", about: "the Incoterm and its place, as printed (e.g. FOB Ningbo)" },
  total: { type: "number", about: "the total amount the document states (an invoice's total, a credit's amount, on an amendment the credit's new amount and never the increase or decrease, a freight invoice's charges, an insurance certificate's sum insured)" },
  originCertified: { type: "boolean", about: "on an invoice: whether its text states that the goods are of a named origin, as the exporter's declaration on it (its signature and stamp are its sender's to confirm)" },
  afterImport: { type: "number", about: "on a freight invoice: the sum of the charges it bills in the country of import after arrival (destination terminal handling, the delivery order, delivery, clearance, storage), not the freight to the port" },
  premium: { type: "number", about: "the insurance premium paid for the cover, when the document states it (not the insured amount)" },
  premiumCurrency: { type: "string", about: "the premium's own ISO 4217 currency, only where the document states it in another currency than the sum insured" },
  clauses: { type: "string", about: "the Institute Cargo Clauses the insurance covers on: A, B, C, or other" },
  onBoard: { type: "string", format: "date", about: "the date of shipment where it isn't the issue date: a bill's on-board notation, an air waybill's actual flight date, a road note's date the goods were taken over" },
  boarding: { type: "string", about: "a bill's own words: shipped (on board) or received (for shipment)" },
  effective: { type: "string", format: "date", about: "on an insurance document: the date its cover takes effect, only when it states one apart from its own date (YYYY-MM-DD)" },
  packages: { type: "number", about: "the total number of packages" },
  grossKg: { type: "number", about: "the total gross weight in kilograms" },
  netKg: { type: "number", about: "the total net weight in kilograms" },
  vessel: { type: "string", about: "the vessel's name" },
  voyage: { type: "string", about: "the voyage number" },
  flight: { type: "string", about: "the flight number" },
  plate: { type: "string", about: "the truck's registration plate" },
  haulier: { type: "string", about: "on a TIR carnet: its holder, the haulier, its name and TIR identification number, as printed" },
  seals: { type: "string", about: "on a TIR carnet: the number and identification marks of the customs seals affixed, as printed" },
  container: { type: "string", about: "the container numbers, comma separated, as printed" },
  masterNo: { type: "string", about: "on a house air waybill, the master air waybill number it names" },
  releases: { type: "string", about: "on a delivery order: the number of the transport document it releases the goods under (the bill of lading or air waybill it names), as printed" },
  against: { type: "string", about: "on a delivery order: what it is issued against, as its words say: \"original\" (an original bill of lading surrendered), \"telex\", \"ebl\" or \"guarantee\" (a bank's shipping guarantee)" },
  dutyPaid: { type: "string", about: "on a GCC first point of entry's customs declaration: \"paid\" where it shows the duty paid there, \"transit\" where the goods passed in transit" },
  madeOut: { type: "string", about: "on a bill of lading: \"to_order\" when its consignee is to order (\"To order of …\"), \"straight\" when it names a consignee and no order" },
  freight: { type: "string", about: "on a transport document: whether it states the freight prepaid or collect, as \"prepaid\" or \"collect\", only when it states one" },
  pol: { type: "string", about: "the port or place of loading (on an insurance document: the place the voyage it covers is from)" },
  transhipAt: { type: "string", about: "on a bill of lading or sea waybill: the port of transhipment it states, where it states one" },
  pod: { type: "string", about: "the port or place of discharge (on an insurance document: the place the voyage it covers is to)" },
  consigneeName: { type: "string", about: "the consignee's name as printed, or 'TO ORDER' when the document is to order" },
  notifyName: { type: "string", about: "on a bill of lading: the notify party's name as printed" },
  producerName: { type: "string", about: "the producer's or manufacturer's name as a certificate of origin prints it; on an invoice for medical, health or cosmetic products, the maker it names" },
  agentName: { type: "string", about: "on an invoice for medical, health or cosmetic products, the local agent or distributor it names" },
  issuingBody: { type: "string", about: "who issued the document (the seller, the chamber, the carrier, the authority, the body or the bank), as printed" },
  validUntil: { type: "string", format: "date", about: "the date the document is valid until, or a credit's expiry (YYYY-MM-DD)" },
  issuedIn: { type: "string", about: "the ISO 3166 alpha-2 code of the country where the document was issued" },
  form: { type: "string", about: "on a certificate of origin: \"gcc\" for a GCC certificate (national product), \"arab\" for a Greater Arab Free Trade Area one, \"general\" otherwise" },
  legalised: { type: "boolean", about: "whether the document bears the chamber's legalisation stamp (and the embassy's, where it carries one)" },
  verifyRef: { type: "string", about: "the reference to verify the certificate with its issuer" },
  produced: { type: "string", format: "date", about: "the latest production date the certificate covers (YYYY-MM-DD)" },
  latestShipment: { type: "string", format: "date", about: "the latest date the credit allows the goods to ship (YYYY-MM-DD)" },
  creditBy: { type: "string", format: "date", about: "on a proforma paid by letter of credit: the date the buyer is to open the credit by, if it states one (YYYY-MM-DD)" },
  freeUntil: { type: "string", format: "date", about: "on a delivery order: the last day of the carrier's free time, if it states it as a date (YYYY-MM-DD)" },
  marks: { type: "string", about: "the shipping marks printed on the packages (marks and numbers), as printed" },
  creditRef: { type: "string", about: "the number of the documentary credit (letter of credit) the invoice is drawn under, as printed" },
  buyerName: { type: "string", about: "the buyer the invoice is made out to (sold to, bill to, Messrs.), its name only, as printed" },
  calls: { type: "string", about: "each document the credit calls for, as its documents-required clause lists them, separated by semicolons" },
  presentationDays: { type: "number", about: "on a letter of credit: the days after the date of shipment within which the documents must be presented (field 48 of an MT700, \"21 days after the date of shipment\"), only when it states it" },
  tolerance: { type: "number", about: "on a letter of credit: the tolerance on its amount in % more (field 39A of an MT700, \"10/05\" is 10), only when it states one" },
  toleranceLess: { type: "number", about: "on a letter of credit: the tolerance on its amount in % less (field 39A of an MT700, \"10/05\" is 5), only when it states one" },
  availableBy: { type: "string", about: "on a letter of credit: how it is available (field 41a): sight, deferred, acceptance, negotiation or mixed" },
  usanceDays: { type: "number", about: "on a letter of credit paid later: the days of its tenor (fields 42C, 42P: \"90 DAYS AFTER B/L DATE\" is 90)" },
  usanceFrom: { type: "string", about: "on a letter of credit paid later: whether its tenor runs from sight or from the bill of lading's date (bl)" },
  partials: { type: "string", about: "on a letter of credit: whether it allows partial shipments (field 43P of an MT700), as \"allowed\" or \"not allowed\", only when it states it" },
  invoiceStates: { type: "string", about: "on a letter of credit: what its documents-required clause (field 46A of an MT700) asks the commercial invoice itself to state, as \"origin_packing\" (the goods' origin, and their packages, weights or shipping marks), \"origin\", \"packing\" or \"neither\", only when it calls for a commercial invoice" },
  tranship: { type: "string", about: "on a letter of credit: whether it allows transhipment (field 43T of an MT700), as \"allowed\" or \"not allowed\", only when it states it" },
  consigneeAsked: { type: "string", about: "on a letter of credit: who its documents-required clause (field 46A of an MT700) asks the bill of lading or other transport document to be made out to, as \"order_issuing_bank\" (to the order of the issuing bank), \"issuing_bank\" (consigned to the issuing bank) or \"applicant\" (consigned to, or to the order of, the applicant) or \"order_shipper\" (to the order of the shipper, or simply to order, endorsed in blank or to a bank), only when it states one of these" },
  creditGoods: { type: "string", about: "on a letter of credit: the description of the goods (field 45A of an MT700), as it words it" },
  creditConditions: { type: "string", about: "on a letter of credit: its additional conditions (field 47A of an MT700), as it words them" },
  confirmation: { type: "string", about: "on a letter of credit: its confirmation instructions (field 49 of an MT700), as \"confirm\", \"may_add\" or \"without\"" },
  receiptAt: { type: "string", about: "on a letter of credit: the place of taking in charge or of receipt (field 44A of an MT700)" },
  finalAt: { type: "string", about: "on a letter of credit: the place of final destination or of delivery (field 44B of an MT700)" },
  about: { type: "string", about: "on a letter of credit: \"yes\" when it states its amount or the goods' quantity as \"about\" or \"approximately\" (UCP 600 Art. 30(a))" },
  cover: { type: "number", about: "the insurance cover the credit calls for, in % of the CIF or CIP value (110 for \"110 % of the CIF value\"), only when it states it" },
  eta: { type: "string", format: "date", about: "the expected date of arrival the transport document states (YYYY-MM-DD), only when it prints one" },
  bic: { type: "string", about: "the bank's BIC (SWIFT code) a banking licence states, as printed" },
  availableWith: { type: "string", about: "the bank the credit is available with, as it names it (\"Any bank\" when it is freely available), without the manner (\"by negotiation\")" },
  rules: { type: "string", about: "the rules the credit is subject to, as field 40E states them: \"UCP LATEST VERSION\" or \"EUCP LATEST VERSION\"" },
  amendment: { type: "string", about: "on a credit as amended: the amendment's number (MT707 field 26E), only when it prints one" },
  amendedOn: { type: "string", format: "date", about: "on a credit as amended: the date of the amendment (MT707 field 30), YYYY-MM-DD" },
  payBank: { type: "string", about: "the seller's bank its bank details name (the beneficiary's bank), as printed" },
  payBic: { type: "string", about: "the SWIFT code (BIC) of the seller's bank, as printed" },
  payAccount: { type: "string", about: "the seller's account number or IBAN at that bank, as printed" },
  entitlement: { type: "string", about: "on a customs declaration at the first point of entry: its entitlement number, printed with its barcode" },
  customsOffice: { type: "string", about: "on a customs declaration at the first point of entry: the customs office (port or border post) it was filed at, as printed" },
  originals: { type: "number", about: "on a bill of lading: the number of original bills issued (the full set), as its own box states it (\"3 (three)\", \"THREE\"), only when it prints one; never on a sea waybill" },
  inspectedAt: { type: "string", format: "date", about: "on an inspection report: the date the goods were inspected, as it states it (YYYY-MM-DD), only when it prints one" },
  charterParty: { type: "string", format: "date", about: "on a bill of lading to be used with charter parties: the date of the charter party it is subject to, as it states it (\"charter party dated 2 November 2026\"), only when it prints one (YYYY-MM-DD)" },
};
/** What the rules reader looks for on each kind of document (reader/rules.ts), each read by some type of the kind: what
 *  any reader keeps of a type is its table's rows (web/src/lib/sila/doc-fields.ts readsOf, scalarsOf below), a type
 *  asking beyond its kind's being read where asked (reader-fields.test.ts holds the two together). */
export const SCALARS: Record<EntryKind, Scalar[]> = {
  invoice: ["number", "date", "currency", "incoterm", "total", "creditRef", "buyerName", "producerName", "agentName", "payBank", "payBic", "payAccount", "marks", "originCertified"],
  packing: ["number", "date", "issuingBody", "packages", "grossKg", "netKg", "marks", "container"],
  origin: ["number", "date", "issuingBody", "issuedIn", "legalised", "producerName"],
  transport: ["number", "date", "vessel", "voyage", "flight", "plate", "container", "masterNo", "freight", "madeOut", "pol", "pod", "transhipAt", "packages", "grossKg", "consigneeName", "notifyName", "issuingBody", "eta", "onBoard", "boarding"],
  transit: ["number", "date", "issuingBody", "validUntil", "haulier", "plate", "seals", "pol", "pod", "packages", "grossKg"],
  certificate: ["number", "date", "issuingBody", "validUntil", "verifyRef", "produced"],
  paper: ["number", "date", "issuingBody", "validUntil", "bic"],
  credit: ["number", "date", "issuingBody", "currency", "total", "latestShipment", "validUntil", "calls", "cover", "availableWith", "rules", "amendment", "amendedOn", "presentationDays", "tolerance", "toleranceLess", "availableBy", "usanceDays", "usanceFrom", "partials", "tranship", "consigneeAsked", "invoiceStates", "pol", "pod", "creditGoods", "creditConditions", "confirmation", "receiptAt", "finalAt", "about"],
  charges: ["number", "date", "issuingBody", "currency", "total", "afterImport", "premium", "premiumCurrency", "clauses"],
};
/**
 * A type whose form asks less than its kind's: a proforma, the offer, only what is done on it before shipment (the goods,
 * how many, at what price, the terms, the seller's bank): its codes, origin, packages and weights are the commercial
 * invoice's (the owner, 31 October). Read nowhere else either, so nothing is kept unseen.
 */
export const ONLY: Partial<Record<DocType, { lines: (keyof ReadLine)[] }>> = {
  PROFORMA: { lines: ["desc", "qty", "unit", "unitPrice", "value"] },
};
/** The fields the reader reads of a type, and keeps: its table's rows (doc-fields.ts), each under the reader's own name. */
export const scalarsOf = (type: DocType, _kind?: EntryKind): Scalar[] => readsOf(type).filter((k): k is Scalar => k in F);
export const LINE_FIELDS: Record<"invoice" | "packing" | "origin", (keyof ReadLine)[]> = {
  // (a batch and its dates where the invoice gives them: the Ministry of Health releases medical, health and cosmetic
  // products on an invoice that does, Resolution 340/2025 Art. 3, and its form asks them; manual run 5, M61)
  invoice: ["desc", "hs", "qty", "unit", "unitPrice", "value", "origin", "packages", "netKg", "grossKg", "batch", "produced", "expires", "model", "year"],
  packing: ["desc", "hs", "packages", "kind", "netKg", "grossKg", "batch", "packSize", "container", "produced", "expires", "model"],
  origin: ["desc", "hs", "origin"],
};

export const readerKind = (t: DocType) => entryKind(t);

// ---------------------------------------------------------------- comparing a reading with what the sender stated

const norm = (v: unknown) => String(v ?? "").toLowerCase().replace(/[\s,.;:/\\-]+/g, " ").trim();
const day = (v: unknown) => (typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : "");
function same(k: string, a: unknown, b: unknown): boolean {
  if (typeof a === "number" || typeof b === "number") {
    const x = Number(a), y = Number(b);
    // what the document prints, to the cent: a reading that rounds differently is a correction
    return Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) < 0.005;
  }
  if (typeof a === "boolean" || typeof b === "boolean") return !!a === !!b;
  // (a field the list declares a date: never a list of its own, which missed the cover's day and the charter party's)
  if (F[k as Scalar]?.format === "date" || k === "expires") { const t = new Date(String(b)); return (!Number.isNaN(t.getTime()) && day(a) === t.toISOString().slice(0, 10)) || day(a) === day(b); }
  if (k === "hs") return String(a).replace(/\D/g, "") === String(b).replace(/\D/g, "");
  return norm(a) === norm(b);
}

export type Outcome = { agreed: number; total: number; fields: Record<string, "agreed" | "corrected" | "slipped" | "missed" | "extra"> };

/**
 * A reading against what the sender stated and signed: each field the sender stated is agreed (the reader read the same),
 * corrected (it read something else) or missed (it read nothing); a field the reader read that the sender left out is
 * extra (not counted). Lines are compared by position. A field corrected that the reader was sure of (read at `sure` or
 * above, so not marked for the sender) slipped: a missed error, counted apart to see where the reader slips unseen
 * (Mihak's reader method, research of 8 December; audit DOC-012).
 */
export function compare(type: DocType, r: Reading, stated: Entered & { consigneeName?: string; producerName?: string }, sure = Infinity): Outcome {
  const kind = entryKind(type);
  const fields: Outcome["fields"] = {};
  if (!kind) return { agreed: 0, total: 0, fields };
  // only the fields the type's reader is asked for: anything else on the form isn't the reader's to get right
  const lineAsked = new Set<string>(kind === "invoice" || kind === "packing" || kind === "origin" ? ONLY[type]?.lines ?? LINE_FIELDS[kind] : []);
  const put = (k: string, read: ReadValue | undefined, s: unknown) => {
    const has = s !== undefined && s !== null && s !== "" && !(Array.isArray(s) && !s.length);
    if (!has) { if (read) fields[k] = "extra"; return; }
    fields[k] = !read ? "missed" : same(k.split(".").pop()!, read.value, s) ? "agreed" : read.confidence >= sure ? "slipped" : "corrected";
  };
  // (only what its table reads: a packing list's totals are its lines' added up, never a field of its own)
  for (const k of scalarsOf(type)) {
    if (k === "consigneeName" || k === "notifyName" || k === "producerName" || k === "agentName" || k === "calls") continue;
    put(k, r[k], (stated as Record<string, unknown>)[k]);
  }
  const lines = lineAsked.size ? stated.lines ?? [] : [];
  lines.forEach((l: Line, i) => {
    const rl = r.lines?.[i] ?? {};
    if (lineAsked.has("desc")) put(`lines.${i}.desc`, rl.desc, l.desc.en);
    // (every line field the type's reader is asked for and the sender stated: a unit, an origin, a batch and its dates
    // were measured nowhere, so a unit read sure as "14.00" could slip unseen; audit r2 FH-101, simulation SIM-S2-006)
    for (const k of lineAsked) if (k !== "desc" && l[k as keyof Line] !== undefined && l[k as keyof Line] !== "" && l[k as keyof Line] !== 0) put(`lines.${i}.${k}`, rl[k as keyof ReadLine], l[k as keyof Line]);
  });
  if (kind === "certificate" && stated.covers) {
    put("covers.packages", r.covers?.packages, stated.covers.packages);
    put("covers.netKg", r.covers?.netKg, stated.covers.netKg);
    put("covers.grossKg", r.covers?.grossKg, stated.covers.grossKg);
  }
  const counted = Object.values(fields).filter((x) => x !== "extra");
  return { agreed: counted.filter((x) => x === "agreed").length, total: counted.length, fields };
}

/** The documents a credit's documents-required clause lists, as Sila's document types (the ones a credit calls for), in
 * the singular or the plural a credit prints them in ("full set of clean on board bills of lading"). (A "phytosanitary
 * certificate" is no sanitary one: run C13 read it as both, and the whole clause went to the bank to tick. A "certificate of
 * weight" is the weight certificate: run C18 left it unticked.) */
const CALLED: [RegExp, DocType][] = [
  [/\bcommercial invoice|\binvoice/, "INV"], [/packing list/, "PL"], [/weight (list|certificate|note)|certificates? of weight/, "WEIGHT"],
  [/certificates? of origin|origin certificate/, "COO"], [/sea ?way ?bill/, "SWB"], [/house air ?way ?bill/, "HAWB"], [/air ?way ?bill/, "AWB"],
  [/house bills? of lading/, "HBL"], [/bills? of lading|\bb\/l\b/, "BL"], [/\bcmr\b|road consignment note/, "CMR"], [/\bcim\b|rail consignment note/, "CIM"],
  [/insurance policy/, "INSPOL"], [/insurance certificate|certificates? of insurance|\binsurance\b/, "INSCERT"],
  [/phytosanitary/, "PHYTO"], [/veterinary/, "VET"], [/health certificate|\bsanitary certificate/, "HEALTH"], [/halal/, "HALAL"],
  [/fumigation/, "FUMIGATION"], [/certificates? of analysis|analysis certificate/, "COA"], [/inspection (certificate|report)/, "INSPECTION"],
  [/free sale/, "FREESALE"], [/type[- ]?examination certificate|\bg[- ]?mark\b/, "GTEC"], [/certificates? of conformity|conformity certificate/, "COC"],
];
export function callsIn(text: string): DocType[] {
  const out: DocType[] = [];
  // (each document as the clause numbers it, or marks it "+", with or without a space after it as SWIFT prints it, or as
  // its own sentence: "Signed commercial invoice in 3 originals. Full set of clean on board ocean bills of lading …",
  // D437, run L1 on Test)
  for (const part of callParts(text)) {
    const hit = calledIn(part)[0];
    if (hit && !out.includes(hit)) out.push(hit);
  }
  return out;
}
const callParts = (text: string) => text.toLowerCase().split(/[;\n]+|\s(?=\d+\.\s)|\s\+\s?(?=\S)|\.\s+(?=[a-z])/);
/** The documents a part of the clause names, the one it opens with first: "insurance certificate for 110 pct of invoice
 * value" is the insurance document, never the invoice (audit DR-03). At the same place, the table's order decides. */
function calledIn(part: string): DocType[] {
  // (a document named with its other name in brackets is one document, the bracket the credit's own word for it:
  // "international veterinary certificate (health certificate)" is the health certificate; run C15 left the whole
  // clause for the bank to tick)
  const br = /\(([^)]+)\)/.exec(part);
  if (br) { const inner = namedIn(br[1]), outer = namedIn(part.replace(br[0], " ")); if (inner.length === 1 && outer.length === 1 && inner[0] !== outer[0]) return inner; }
  return namedIn(part);
}
function namedIn(part: string): DocType[] {
  const at = CALLED.flatMap(([re, t], i) => { const m = re.exec(part); return m ? [{ t, i, at: m.index, end: m.index + m[0].length }] : []; })
    // (a name inside a longer one is that one's: "air waybill" in "house air waybill", "insurance" in "insurance policy")
    .filter((x, _, all) => !all.some((y) => y !== x && y.at <= x.at && y.end >= x.end && y.end - y.at > x.end - x.at));
  return [...new Set(at.sort((a, b) => a.at - b.at || a.i - b.i).map((x) => x.t))];
}
/** A part of the clause naming more than one document: the reading is the sender's to confirm. */
export const callsInDoubt = (text: string) => callParts(text).some((p) => calledIn(p).length > 1);

/**
 * The flight numbers a flight or routing box gives: "SZX–DOH QR 8711 / 2026-10-17, DOH–KWI QR 1076" is "QR 8711, QR
 * 1076" (a box printed with its letters spaced reads "D O H"). The text as read where it names none.
 */
export function flightsIn(s: string): string {
  const found = flightsOf(s);
  return found.length ? found.join(", ") : s.trim();
}

/** What a reading prefills on the form: the values only (the sender confirms each), and which ones to check. */
export function prefill(r: Reading, threshold: number): { entered: Entered & { consigneeName?: string; notifyName?: string; producerName?: string }; doubt: string[] } {
  const entered: Record<string, unknown> = {}, doubt: string[] = [];
  for (const [k, v] of Object.entries(r)) {
    if (k === "lines" || k === "covers" || k === "parts" || k === "title" || k === "unreadColumns" || k === "unreadFigures" || !v) continue;
    const rv = v as ReadValue;
    // the documents a credit calls for, as the form ticks them
    if (k === "calls") { const c = callsIn(String(rv.value)); if (c.length) { entered.calls = c; if (rv.confidence < threshold || callsInDoubt(String(rv.value))) doubt.push(k); } continue; }
    entered[k] = typeof rv.value === "string" && F[k as Scalar]?.format === "date" ? rv.value.slice(0, 10)
      : k === "flight" && typeof rv.value === "string" ? flightsIn(rv.value) : rv.value;
    if (rv.confidence < threshold) doubt.push(k);
  }
  if (r.lines?.length) entered.lines = r.lines.map((l, i) => {
    // (a number is never a unit of quantity: one read there is the line's price or quantity misplaced, no unit read;
    // simulation SIM-S2-006, "14.00" for "كغ")
    const unit = /^[\d\s.,٫٬]+$/.test(String(l.unit?.value ?? "").trim()) ? "" : String(l.unit?.value ?? "");
    const line: Record<string, unknown> = { desc: { en: String(l.desc?.value ?? ""), ar: "" }, hs: String(l.hs?.value ?? "").replace(/\D/g, ""), qty: Number(l.qty?.value ?? 0), unit,
      unitPrice: Number(l.unitPrice?.value ?? 0), value: Number(l.value?.value ?? 0), netKg: Number(l.netKg?.value ?? 0), grossKg: Number(l.grossKg?.value ?? 0), packages: Number(l.packages?.value ?? 0), origin: String(l.origin?.value ?? "") };
    if (l.batch?.value) line.batch = String(l.batch.value);
    for (const k of ["packSize", "container"] as const) if (l[k]?.value) line[k] = String(l[k]!.value);
    if (l.model?.value) line.model = String(l.model.value);
    if (l.year?.value && /^(19|20)\d\d$/.test(String(l.year.value))) line.year = Number(l.year.value);
    const kind = l.kind?.value ? packageKindOf(String(l.kind.value)) : undefined;
    if (kind) line.kind = kind;
    for (const k of ["produced", "expires"] as const) if (l[k]?.value) line[k] = String(l[k]!.value).slice(0, 10);
    for (const [k, v] of Object.entries(l)) if (v && v.confidence < threshold) doubt.push(`lines.${i}.${k}`);
    // (a unit the reader didn't find is left for the sender, never guessed as pieces: audit CR4-007)
    if (!unit && l.qty?.value !== undefined && !doubt.includes(`lines.${i}.unit`)) doubt.push(`lines.${i}.unit`);
    return line;
  });
  if (r.covers) {
    const c = r.covers;
    entered.covers = { ...(c.packages ? { packages: Number(c.packages.value) } : {}), ...(c.netKg ? { netKg: Number(c.netKg.value) } : {}), ...(c.grossKg ? { grossKg: Number(c.grossKg.value) } : {}), ...(c.batches ? { batches: listEntries(String(c.batches.value)) } : {}),
      ...(c.models ? { models: listEntries(String(c.models.value)) } : {}) };
    for (const [k, v] of Object.entries(c)) if (v && v.confidence < threshold) doubt.push(`covers.${k}`);
  }
  return { entered: entered as Entered, doubt };
}
