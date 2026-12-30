import { chargesAfterImport, incotermOf, insuranceInPrice, insuresAtChoice, sellerCarries, termsOf } from "./catalog";
import { HOME } from "./home";
import { docOf, shippedInvoice } from "./engine";
import { atRates, hasRate, toKwd } from "./tariff";
import { declRates } from "./stage";
import { minorUnits, roundTo } from "../format";
import type { Doc, Shipment, State } from "./types";

// The value customs charges duty on: the price on the supplier's invoice, plus what the price leaves out of the cost of
// bringing the goods to Kuwait's port or place of import, the freight and the insurance (CIF). Each addition is an
// actual figure on a document, never a percentage (GCC Common Customs Law, implementing rules on customs value: the
// freight, and the loading, handling and insurance, to the port or place of import). Which of them the price already
// includes follows the invoice's Incoterm: C terms the freight, CIF and CIP the insurance too, D terms both. Under the
// others the insurance is added only to the extent incurred, on objective and quantifiable data (Rules of Implementation
// Art. 1 IV.B.1(viii) and IV.B.2): the importer says whether it insured the goods (Shipment.insured); yes, its premium is
// owed until its insurance document states it; no, nothing is added (the owner's decision 19).

/** One part of the value: in the price already, in from its document, owed (the freight under E and F terms, the
 * premium of insurance the buyer took), or none (`declined`: the importer said it didn't insure). */
export type ValuePart = { state: "included" | "in" | "owed" | "none"; kwd: number; doc?: Doc; amount?: number; currency?: string; declined?: true;
  /** terms leaving the insurance to the buyer, and nobody has said whether it insured: not known, never "none" (FA-03) */
  unanswered?: true };
export type CustomsValue = {
  /** the Incoterms rule the price is on: the invoice's, else the file's */
  rule: string;
  /** `byCurrency`: invoices in more than one currency, each currency's sum (never added together) */
  invoice?: { kwd: number; amount: number; currency: string; doc: Doc; byCurrency?: { currency: string; amount: number }[] };
  freight: ValuePart;
  insurance: ValuePart;
  /** the customs value in KWD, at approximate exchange rates */
  kwd: number;
  /** every part is known: the invoice is in and, where the price leaves the freight out, its freight invoice; where the
   * terms leave the insurance to the buyer, its answer whether it insured, and where it did, the premium (the owner's
   * decision 19; final audit FA-03, round 2 FA-101: an unanswered insurance counted the value complete) */
  complete: boolean;
  /** every amount is in a currency Sila has a rate for */
  rated: boolean;
  /**
   * The price is delivered duty paid (DDP): it includes Kuwait's duty and the costs after import, which the customs value
   * leaves out where the invoice shows them apart (WTO Valuation Agreement, note to Art. 1, which the GCC rules follow).
   * Sila takes the price as it stands and says so: it doesn't work the duty out of it.
   */
  dutyInPrice?: true;
  /** what a D-term price includes after import and the invoice shows apart (Kuwait's duty and taxes, the delivery after
   * import): taken off the value (the owner, 8 November). `linesApart`: the invoice writes it as its own charge beside
   * the goods' lines, which are priced without it (engine.ts, the arithmetic check reads it either way) */
  afterImport?: { kwd: number; amount: number; currency: string; linesApart?: true };
};


/**
 * Whether the freight invoice or the insurance paper counts toward the customs value: only when the price leaves that
 * cost out (freight under the E and F terms; insurance under those and CFR and CPT). The invoice's terms, else the
 * file's; terms not known yet: it counts.
 */
export function valuationUses(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: Doc["type"]): boolean {
  if (type !== "FREIGHT" && type !== "INSCERT" && type !== "INSPOL") return true;
  const rule = incotermOf(docOf(st, s, "INV")?.incoterm).rule || incotermOf(s.incoterm).rule;
  if (!rule) return true;
  return type === "FREIGHT" ? !sellerCarries(rule) : !insuranceInPrice(rule);
}
const round3 = (n: number) => roundTo(HOME.currency.code, n);
/** The file's document of a kind: its checklist's, else the newest one added to the file (an insurance certificate). */
const latest = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: Doc["type"]) =>
  docOf(st, s, type) ?? s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === type).sort((a, b) => b.at.localeCompare(a.at))[0];

/**
 * What a D-rule invoice shows apart in its total after import (Kuwait's duty and taxes, the delivery after import): the
 * one reading of the field, for the customs value (which takes it off the price once) and for the invoice's arithmetic
 * (its lines and this make its total). 0 where the invoice shows nothing apart. Audit t3b-01: the arithmetic read the
 * lines against the whole total and sent a correct invoice back; the correction it steered to under-valued the goods.
 */
export function shownAfterImport(d: Pick<Doc, "afterImport" | "total" | "incoterm"> | undefined, s: Pick<Shipment, "incoterm">): number {
  if (!d) return 0;
  const rule = incotermOf(d.incoterm).rule || incotermOf(s.incoterm).rule;
  const off = d.afterImport, total = d.total ?? 0;
  return chargesAfterImport(rule) && off !== undefined && off > 0 && off < total ? off : 0;
}

/** A freight invoice's freight to the port of entry: its total less the charges in Kuwait after arrival it shows apart. */
export function toThePort(d: Pick<Doc, "total" | "afterImport"> | undefined): number | undefined {
  if (d?.total === undefined) return undefined;
  const off = d.afterImport ?? 0;
  return off > 0 && off < d.total ? d.total - off : d.total;
}

function customsValueNow(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): CustomsValue {
  // (of an invoice shipped in partial shipments, the part this file carries: the goods imported are what customs values)
  const inv = shippedInvoice(st, s);
  const rule = incotermOf(inv?.incoterm).rule || incotermOf(s.incoterm).rule;
  const cur = (d: Doc) => d.currency?.trim().toUpperCase() || s.currency;
  let rated = true;
  const kwdOf = (amount: number, currency: string) => {
    const k = toKwd(amount, currency);
    if (!hasRate(currency) || !Number.isFinite(k)) { rated = false; return 0; }
    return round3(k);
  };
  const amount = inv ? inv.total ?? (inv.lines ?? []).reduce((n, l) => n + (l.value || 0), 0) : 0;
  // invoices in more than one currency (each line keeps its own: docOf), each currency's sum converted at its own rate,
  // whatever total the invoice prints: a total in one currency can't add lines in two (audit 228 KDL-11)
  const sums = new Map<string, number>();
  if (inv) for (const l of inv.lines ?? []) { const c = l.currency?.trim().toUpperCase() || cur(inv); sums.set(c, (sums.get(c) ?? 0) + (l.value || 0)); }
  // (each sum to its currency's own smallest unit: the fils of a dinar line are kept, audit DAT-14)
  const byCurrency = sums.size > 1 ? [...sums].map(([currency, sum]) => ({ currency, amount: Math.round(sum * 10 ** minorUnits(currency)) / 10 ** minorUnits(currency) })) : undefined;
  const invoice = !inv ? undefined : byCurrency ? { kwd: round3(byCurrency.reduce((n, x) => n + kwdOf(x.amount, x.currency), 0)), amount, currency: cur(inv), doc: inv, byCurrency }
    : { kwd: kwdOf(amount, cur(inv)), amount, currency: cur(inv), doc: inv };
  const part = (included: boolean, d: Doc | undefined, figure: number | undefined, owed: boolean, own?: string): ValuePart => {
    if (included) return { state: "included", kwd: 0 };
    const c = d && (own?.trim().toUpperCase() || cur(d));
    if (d && c && figure !== undefined && figure >= 0) return { state: "in", kwd: kwdOf(figure, c), doc: d, amount: figure, currency: c };
    return { state: owed ? "owed" : "none", kwd: 0, doc: d };
  };
  const fr = latest(st, s, "FREIGHT");
  // the insurance's premium, from whichever of the certificate and the policy states it
  const covers = [latest(st, s, "INSCERT"), latest(st, s, "INSPOL")].filter((d): d is Doc => !!d);
  const ins = covers.find((d) => d.premium !== undefined) ?? covers[0];
  // (to the port of entry: the forwarder's charges in Kuwait after arrival, where its invoice shows them, are no part of
  // the customs value, GCC Valuation Rules Art. 1(5), WTO Valuation Agreement Art. 8.2; audit 228 KDL-01. Under every
  // term delivering inside Kuwait, CPT and CIP with the D terms, the same for its price's costs after import: the Rules of
  // Implementation Art. 1 IV.C.1(b), incoterms.ts chargesAfterImport; KDL-09)
  const freight = part(sellerCarries(rule), fr, toThePort(fr), true);
  // (at the premium's own currency where it states one: run C14)
  const insurance = s.insured === false && !insuranceInPrice(rule) && ins?.premium === undefined ? { state: "none" as const, kwd: 0, declined: true as const }
    : s.insured === undefined && insuresAtChoice(rule) && ins?.premium === undefined ? { state: "none" as const, kwd: 0, doc: ins, unanswered: true as const }
    : part(insuranceInPrice(rule), ins, ins?.premium, s.insured === true, ins?.premiumCurrency);
  // a D-term price that shows apart what it includes after import (Kuwait's duty and taxes, the delivery after import):
  // customs values the goods without it (WTO Valuation Agreement, note to Art. 1, which the GCC rules follow)
  const off = shownAfterImport(inv, s);
  // (its goods' lines priced without it, the charge its own line beside them: the lines are the goods' value already,
  // and nothing more comes off them; final audit round 2, FA-103)
  const linesSum = (inv?.lines ?? []).reduce((n, l) => n + (l.value || 0), 0), half = inv ? 0.5 * 10 ** -minorUnits(cur(inv)) + 1e-9 : 0;
  const linesApart = !!inv && off > 0 && !byCurrency && !!inv.lines?.length && Math.abs(linesSum + off - (inv.total ?? 0)) <= half;
  const afterImport = inv && off ? { kwd: kwdOf(off, cur(inv)), amount: off, currency: cur(inv), ...(linesApart ? { linesApart: true as const } : {}) } : undefined;
  return { rule, invoice, freight, insurance, kwd: round3((invoice?.kwd ?? 0) - (afterImport?.kwd ?? 0) + freight.kwd + insurance.kwd), complete: !!invoice && freight.state !== "owed" && insurance.state !== "owed" && !insurance.unanswered, rated,
    ...(termsOf(rule)?.sellerClears ? { dutyInPrice: true as const } : {}), ...(afterImport ? { afterImport } : {}) };
}

/**
 * What an incomplete value still waits for, for every reader that says so (the sheet's value row, the goods card, the
 * price signals): the freight invoice where the freight is owed, and the insurance, its premium owed or its answer not
 * given (round 2 FA-102: each reader named the freight whatever was missing).
 */
export const valueAwaits = (v: CustomsValue): { freight: boolean; insurance?: "premium" | "answer" } => ({
  freight: v.freight.state === "owed",
  ...(v.insurance.state === "owed" ? { insurance: "premium" as const } : v.insurance.unanswered ? { insurance: "answer" as const } : {}),
});
/** The key of the sheet's value row for what it is without: the freight, the insurance, both, or nothing. */
export const valueWithoutKey = (v: CustomsValue): "without" | "insurance" | "both" | "in" => {
  if (v.complete) return "in";
  const w = valueAwaits(v);
  return w.freight && w.insurance ? "both" : w.freight ? "without" : w.insurance ? "insurance" : "in";
};

/** How much the freight and insurance add to the invoice's lines: what each line's value is multiplied by, apportioned by
 * value. On the lines as the invoice prices them: a D-term invoice whose lines leave out what it shows apart after import
 * has nothing more taken off them (FA-103: the charge came off its lines twice, and the duty with it). */
export const valueUplift = (v: CustomsValue) => {
  const lines = v.invoice ? v.invoice.kwd - (v.afterImport?.linesApart ? v.afterImport.kwd : 0) : 0;
  return lines > 0 ? v.kwd / lines : 1;
};

/**
 * The documents the customs value rests on beyond the invoice: the freight invoice and the insurance certificate, where
 * the price leaves them out, wherever on the file they are (an insurance the buyer took is added beside the checklist).
 * Customs takes them with the checklist's documents (gov.ts govNeeds), and the filing package carries them (filing.ts).
 */
export const valueRestsOn = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): Doc[] => {
  const v = customsValue(st, s);
  return [v.freight.doc, v.insurance.doc].filter((d): d is Doc => !!d);
};
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const customsValue = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): CustomsValue => atRates(declRates(s), () => customsValueNow(st, s));

/**
 * The goods' value as the declaration sheet states it: in one currency, named once (`one`); with invoices in several,
 * each item's currency beside its value and the total by currency, never added together (audit DT-01).
 */
export function valuesSaid(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, lines: { value: number; currency?: string }[]):
  { one?: string; currencyOf: (l: { currency?: string }) => string; totals: { currency: string; amount: number }[] } {
  const inv = docOf(st, s, "INV"), shipped = shippedInvoice(st, s) ?? inv;
  const base = inv?.currency?.trim().toUpperCase() || s.currency;
  const currencyOf = (l: { currency?: string }) => l.currency?.trim().toUpperCase() || base;
  const by = customsValue(st, s).invoice?.byCurrency;
  if (!by && new Set(lines.map(currencyOf)).size <= 1) return { one: base, currencyOf, totals: shipped?.total !== undefined ? [{ currency: base, amount: shipped.total }] : [] };
  const sums = new Map<string, number>();
  for (const l of lines) sums.set(currencyOf(l), (sums.get(currencyOf(l)) ?? 0) + (l.value || 0));
  return { currencyOf, totals: by ?? [...sums].map(([currency, amount]) => ({ currency, amount: Math.round(amount * 10 ** minorUnits(currency)) / 10 ** minorUnits(currency) })) };
}
