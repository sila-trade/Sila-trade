import { authority } from "./law";
import { docsAsked } from "./regulation";
import { lineOf } from "./tariff";
import type { DocType, Org, Shipment, State } from "./types";
import { valuationUses } from "./value";
import { CARRIAGE_TYPES, originGroup } from "./catalog";

// What customs and each agency use from a file, by Kuwait's import procedure. Customs clears the goods on the
// commercial invoice, the packing list, the certificate of origin, the transport document and the shipping agent's
// delivery order, under the importer's licence, with the Kuwaiti approvals the goods need (PAI's certificate of
// conformity, PAFN's food release, the Ministry of Health's clearance, PAAF's permit, CITRA's type approval, a chemical
// approval). It values the goods CIF, so the freight invoice and the insurance paper only where the price leaves them
// out. The technical papers behind an approval (a test report, a health or halal certificate, an analysis) are the
// approving agency's, not customs'. The broker's authorization and the company papers aren't sent per shipment: they are
// registered once in KGAC's own system. An agency checks the goods it regulates: the invoice, the packing list and its
// own papers, the origin where it rules on origin (food, agriculture, medicine), and PAFN the delivery order it samples
// against. No agency is sent the transport document. Nothing else on a file is theirs: not the credit or any bank
// paper, the bookings, the agent's charges, contracts, notes. They see it only when it answers a question they asked.

/** Customs, as a party on a file: the post the file arrives at. */
export const CUSTOMS = "kgac";
/** Sila itself, the operator: its staff's company, and the one the server acts as for what runs by the clock. */
export const OPERATOR = "sila";

/** The documents of carriage (each mode's). */
export const CARRIAGE: DocType[] = [...CARRIAGE_TYPES, "TELEX"];

/** The Kuwaiti approvals and releases customs checks before it releases the goods. */
const APPROVALS: DocType[] = ["COC", "FOOD", "MOH", "PAAF", "TYPE", "CHEM", "AGENCY", "DUALUSE", "DGD"];

const CUSTOMS_USES: DocType[] = [
  "INV", "PL", "WEIGHT", "COO", ...CARRIAGE, "MANIFEST", "DO",
  ...APPROVALS,
  // valuation on CIF: the freight and the insurance the price leaves out (valuationUses)
  "FREIGHT", "INSCERT", "INSPOL",
  // the importer's licence for the goods
  "IL",
  // the declaration and what follows it, and the exporting country's declaration it is compared with
  "DECL", "CHECKREP", "PRE", "RELEASE", "DUTY", "EXPORTDECL", "TIR", "ATA", "GATE",
];

/** What every agency looks at, before its own certificates: the invoice and the packing list (never the transport
 * document: an agency rules on the goods, not on their carriage). */
const AGENCY_BASE: DocType[] = ["INV", "PL"];

/** Each agency's own documents, by the authority it is (law.ts; the origin where it rules on origin; PAFN's port
 * inspectors sample the goods against the delivery order once they have landed). */
const AGENCY_USES: Record<string, DocType[]> = {
  pafn: ["COO", "HEALTH", "HALAL", "VET", "COA", "FREESALE", "FUMIGATION", "PHYTO", "FOOD", "DO"],
  paaf: ["COO", "PHYTO", "PAAF", "VET", "FUMIGATION", "HEALTH"],
  pai: ["KTIR", "GTEC", "COC", "INSPECTION"],
  moh: ["COO", "MOH", "COA", "FREESALE"],
  citra: ["TYPE", "DOCONF"],
  epa: ["CHEM", "SDS", "DGD"],
};

/** A government party on a file: customs, or an agency. */
export const isGov = (st: Pick<State, "orgs">, org: string) => org === CUSTOMS || st.orgs[org]?.kind === "agency";

/** An agency's own documents: its authority's, with every document its requirements ask of a file (regulation/), or (a body not listed) the release it gives. */
export const agencyOwn = (o: Pick<Org, "id" | "agencies">): DocType[] => AGENCY_USES[authority(o)] ?? ["AGENCY"];

/**
 * The documents an agency's requirements ask of this file's goods (regulation/): PAFN takes the temperature records of
 * chilled and frozen food, and PAAF's permit for fish and shrimp, not the one for plants on the same file.
 */
export function lawAsks(st: Pick<State, "orgs">, s: Shipment, org: string): DocType[] {
  const o = st.orgs[org];
  if (o?.kind !== "agency") return [];
  const lines = s.lines.flatMap((l) => { const k = lineOf(l.hs); return k ? [k] : []; });
  return docsAsked(authority(o), lines, { mode: s.mode, ...(s.origin?.country ? { originGroup: originGroup(s.origin.country) } : {}) });
}
/** A kind of document this government party works with, on this file. */
const usesHere = (st: Pick<State, "orgs">, s: Shipment, org: string, type: DocType) => govUses(st, org).includes(type) || lawAsks(st, s, org).includes(type);

/** The kinds of document a government party uses. */
export function govUses(st: Pick<State, "orgs">, org: string): DocType[] {
  if (org === CUSTOMS) return CUSTOMS_USES;
  const o = st.orgs[org];
  if (o?.kind !== "agency") return [];
  return [...AGENCY_BASE, ...agencyOwn(o)];
}

/**
 * Does this government party use this document? Its kind is one it works with, or it answers a question that party
 * asked on the file. Any other party: yes (the release decides).
 */
export function govNeeds(st: Pick<State, "docs" | "orgs">, s: Shipment, org: string, id: string): boolean {
  if (!isGov(st, org)) return true;
  const d = st.docs[id];
  if (!d) return false;
  if (usesHere(st, s, org, d.type) && valuationUses(st, s, d.type)) return true;
  return answersFor(s, org, id);
}

/** The document was sent in answer to this government party's own question (a freight invoice for the CIF value, a
 * remittance proving the price paid, a laboratory report). */
export const answersFor = (s: Shipment, org: string, id: string) =>
  s.checklist.some((i) => !!i.question && i.doc === id && (s.customs.questions.find((q) => q.id === i.question)?.org ?? CUSTOMS) === org);

/** A checklist item of a kind this government party has no use for, or another party's question: not shown to it at all. */
export function govSkips(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string, type: DocType, question?: string): boolean {
  if (!isGov(st, org) || (usesHere(st, s, org, type) && valuationUses(st, s, type))) return false;
  return !question || (s.customs.questions.find((q) => q.id === question)?.org ?? CUSTOMS) !== org;
}
