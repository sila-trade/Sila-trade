// Incoterms 2020 (ICC): the rules a sale is made on, and what each makes the buyer and the seller do.

/** The Incoterms 2020 rules: an invoice names one, with its place. */
export const INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"] as const;
type Side = "buyer" | "seller";
/**
 * How each Incoterms 2020 rule splits the work (A4/B4 carriage, A5/B5 insurance, A3/B3 risk): who contracts and pays
 * the main carriage (and so names the forwarder), who must insure the goods, and who bears the risk while they travel.
 */
export const INCOTERM_RULES: Record<(typeof INCOTERMS)[number], { carriage: Side; insures?: Side; transitRisk: Side; seaOnly?: true; sellerClears?: true }> = {
  EXW: { carriage: "buyer", transitRisk: "buyer" },
  FCA: { carriage: "buyer", transitRisk: "buyer" },
  // the rules for sea and inland waterway transport only (Incoterms 2020, their introduction)
  FAS: { carriage: "buyer", transitRisk: "buyer", seaOnly: true },
  FOB: { carriage: "buyer", transitRisk: "buyer", seaOnly: true },
  CFR: { carriage: "seller", transitRisk: "buyer", seaOnly: true },
  CIF: { carriage: "seller", insures: "seller", transitRisk: "buyer", seaOnly: true },
  CPT: { carriage: "seller", transitRisk: "buyer" },
  CIP: { carriage: "seller", insures: "seller", transitRisk: "buyer" },
  DAP: { carriage: "seller", transitRisk: "seller" },
  DPU: { carriage: "seller", transitRisk: "seller" },
  // the seller clears the goods for import, as the importer of record
  DDP: { carriage: "seller", transitRisk: "seller", sellerClears: true },
};
/**
 * The rules a file is opened or corrected on, by the way the goods travel: FAS, FOB, CFR and CIF are for sea and inland
 * waterway transport only, so by air or road they aren't offered, and FCA, CPT and CIP stand for them (Incoterms 2020,
 * the introduction and each rule's guidance note; audit t5-06). A document or a contract that names one anyway is still
 * read as written (actions.ts termsNamed), and a file already on one keeps it among its choices (`current`).
 */
/** Whether a rule is one of the four for carriage by sea and inland waterway only (FAS, FOB, CFR, CIF). */
export const seaRule = (rule?: string) => !!rule && !!INCOTERM_RULES[rule as (typeof INCOTERMS)[number]]?.seaOnly;
/** The rule for any transport that stands for each sea rule (Incoterms 2020, introduction): said where a file by air or
 *  road is on a sea rule (engine.ts "terms-carriage"), never forced (audit 228 KRL-07). */
export const ANY_MODE_RULE = { FAS: "FCA", FOB: "FCA", CFR: "CPT", CIF: "CIP" } as const;
/** The rules a file may be on: every one, in the table's order, whatever its carriage (a sea rule by air or road is said,
 *  never refused: ANY_MODE_RULE). */
export const offeredIncoterms = () => [...INCOTERMS];
/** What a file's or a document's incoterm makes each side do (undefined for a term that isn't an Incoterms 2020 rule). */
export const termsOf = (x?: string) => INCOTERM_RULES[incotermOf(x).rule as (typeof INCOTERMS)[number]] as (typeof INCOTERM_RULES)[keyof typeof INCOTERM_RULES] | undefined;
/** The seller contracts the main carriage (C and D rules): the freight is in its price, and it names the forwarder. */
export const sellerCarries = (x?: string) => termsOf(x)?.carriage === "seller";
/** The price covers the insurance: the seller insures (CIF, CIP) or bears the risk to the destination (D rules). */
export const insuranceInPrice = (x?: string) => { const t = termsOf(x); return t?.insures === "seller" || t?.transitRisk === "seller"; };
/** The buyer bears the risk in transit and no one must insure for it (E, F, CFR, CPT): it insures at its own choice (B5). */
export const insuresAtChoice = (x?: string) => { const t = termsOf(x); return !!t && !t.insures && t.transitRisk === "buyer"; };
/** Terms leave the insurance to the buyer and nobody has said whether it insured the goods: never read as "no" (the
 * owner's decision 19; final audit FA-03: a file opened without the answer, or its terms corrected, valued as uninsured). */
export const insuranceUnanswered = (s: { incoterm?: string; insured?: boolean }) => insuresAtChoice(s.incoterm) && s.insured === undefined;
/** The rule that asks the buyer's own insurance document, where it insured the goods (catalog.ts). */
export const BUYER_INSURANCE = "T-INSBUYER";
/** The buyer contracts the main carriage (E and F rules): it books the transport and names the forwarder. */
export const buyerCarries = (x?: string) => termsOf(x)?.carriage === "buyer";
/** The rules under which the buyer contracts the main carriage (E and F). */
export const BUYER_CARRIES = INCOTERMS.filter((r) => INCOTERM_RULES[r].carriage === "buyer");

/**
 * The rules whose price may carry costs after the goods are imported, which the customs value leaves out (WTO Valuation
 * Agreement Art. 8(2)(a), the GCC's valuation rules): the D rules, delivered in Kuwait, and CPT and CIP, carriage paid
 * to a named place, which may be inside Kuwait. CFR and CIF end at the port of discharge. Until 24 December only the D
 * rules: a CIP price to Kuwait City with the inland carriage shown apart was valued with it (audit R3-3-003).
 */
export const chargesAfterImport = (rule: string) => /^D/.test(rule) || rule === "CPT" || rule === "CIP";

/** An incoterm as a document states it, split into its rule (when it is one of Incoterms 2020) and its place. */
export const incotermOf = (x?: string) => {
  const [rule = "", ...place] = (x ?? "").trim().split(/\s+/);
  const r = rule.toUpperCase();
  return { rule: (INCOTERMS as readonly string[]).includes(r) ? r : "", place: (INCOTERMS as readonly string[]).includes(r) ? place.join(" ") : (x ?? "").trim() };
};
