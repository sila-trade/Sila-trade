import type { DocType, Shipment, State } from "./types";

// What customs and each agency use from a file, by Kuwait's import procedure. Customs clears the goods on the
// commercial invoice, the packing list, the certificate of origin, the transport document and the shipping agent's
// delivery order, under the importer's licence, with the permits and certificates the goods need; it values them CIF,
// so an insurance certificate too where there is one. The broker's authorization isn't sent per shipment: the importer
// registers it with customs once, in KGAC's own system. An agency checks the goods it regulates: the invoice, the
// packing list, the origin, the transport document (container numbers), the delivery order and its own certificates.
// Nothing else on a file is theirs: not the credit or any bank paper, the bookings, the agent's charges, contracts,
// notes. They see it only when it answers a question they asked.

/** Customs, as a party on a file: the post the file arrives at. */
export const CUSTOMS = "kgac";

/** The documents of carriage (each mode's). */
export const CARRIAGE: DocType[] = ["BL", "EBL", "HBL", "FBL", "BIMCO", "SWB", "TELEX", "AWB", "HAWB", "CMR", "CIM"];

/** Permits, approvals and certificates on the goods: the agencies' and the exporting country's. */
const CERTIFICATES: DocType[] = ["HEALTH", "PHYTO", "VET", "HALAL", "FOOD", "PAAF", "MOH", "KTIR", "GTEC", "COC", "TYPE", "CHEM", "AGENCY",
  "SDS", "COA", "FUMIGATION", "INSPECTION", "DUALUSE", "FREESALE", "DGD"];

const CUSTOMS_USES: DocType[] = [
  "INV", "PL", "WEIGHT", "COO", ...CARRIAGE, "MANIFEST", "DO",
  ...CERTIFICATES,
  // valuation on CIF: the freight and the insurance the price leaves out
  "FREIGHT", "INSCERT", "INSPOL",
  // the importer's and the broker's company papers
  "CR", "IL", "SIG", "CBL",
  // the declaration and what follows it
  "DECL", "CHECKREP", "PRE", "RELEASE", "DUTY", "EXPORTDECL", "TIR", "ATA", "GATE",
];

/** What every agency looks at, before its own certificates: the delivery order too, since it inspects once the goods
 * have landed and the order is how the file knows they have (`hasArrived`). */
const AGENCY_BASE: DocType[] = ["INV", "PL", "COO", ...CARRIAGE, "DO"];

/** Each agency's own documents, by its id on Sila. */
const AGENCY_USES: Record<string, DocType[]> = {
  pafn: ["HEALTH", "HALAL", "VET", "COA", "FREESALE", "FUMIGATION", "PHYTO", "FOOD"],
  paaf: ["PHYTO", "PAAF", "VET", "FUMIGATION", "HEALTH"],
  pai: ["KTIR", "GTEC", "COC", "INSPECTION"],
  moh: ["MOH", "COA", "FREESALE"],
  citra: ["TYPE"],
  epa: ["CHEM", "SDS", "DGD"],
};

/** A government party on a file: customs, or an agency. */
export const isGov = (st: Pick<State, "orgs">, org: string) => org === CUSTOMS || st.orgs[org]?.kind === "agency";

/** The kinds of document a government party uses (an agency on Sila not listed here: the base and the certificates). */
export function govUses(st: Pick<State, "orgs">, org: string): DocType[] {
  if (org === CUSTOMS) return CUSTOMS_USES;
  if (st.orgs[org]?.kind !== "agency") return [];
  return [...AGENCY_BASE, ...(AGENCY_USES[org] ?? CERTIFICATES)];
}

/**
 * Does this government party use this document? Its kind is one it works with, or it answers a question that party
 * asked on the file. Any other party: yes (the release decides).
 */
export function govNeeds(st: Pick<State, "docs" | "orgs">, s: Shipment, org: string, id: string): boolean {
  if (!isGov(st, org)) return true;
  const d = st.docs[id];
  if (!d) return false;
  if (govUses(st, org).includes(d.type)) return true;
  // sent in answer to its own question (a freight invoice for the CIF value, a laboratory report)
  return s.checklist.some((i) => !!i.question && i.doc === id && (s.customs.questions.find((q) => q.id === i.question)?.org ?? CUSTOMS) === org);
}

/** A checklist item of a kind this government party has no use for, or another party's question: not shown to it at all. */
export function govSkips(st: Pick<State, "orgs">, s: Shipment, org: string, type: DocType, question?: string): boolean {
  if (!isGov(st, org) || govUses(st, org).includes(type)) return false;
  return !question || (s.customs.questions.find((q) => q.id === question)?.org ?? CUSTOMS) !== org;
}
