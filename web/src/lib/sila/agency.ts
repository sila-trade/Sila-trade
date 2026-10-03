import type { Bi } from "../i18n";
import { docOf } from "./engine";
import { lineOf } from "./tariff";
import type { AgencySide, ChecklistItem, DocType, Org, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// The agencies that approve goods besides customs see what is coming to them before it arrives: the files whose goods
// Kuwait's tariff sends to them, with the certificates, so they can check the papers and book their sampling or
// inspection ahead. Their release itself stays in their own system.

/** What each agency approves and looks at in a file, and how it checks the goods at the port. */
export const AGENCY: Record<string, { approves: DocType[]; certificates: DocType[]; kind: "sample" | "inspection" }> = {
  pafn: { approves: ["FOOD"], certificates: ["HEALTH", "HALAL", "PHYTO", "COO"], kind: "sample" },
  pai: { approves: ["COC"], certificates: ["KTIR", "COO"], kind: "inspection" },
};

export const BOOKING: Record<"sample" | "inspection", Bi> = { sample: b("Sampling", "أخذ العينات"), inspection: b("Inspection", "المعاينة") };

/** Where the agency checks the goods: the port's yard, or the importer's warehouse for goods released under seal. */
export const PLACES: Bi[] = [b("Port inspection yard", "ساحة المعاينة في الميناء"), b("Importer's warehouse", "مستودع المستورد")];

/** The agencies Kuwait's tariff names for a file's goods, by KGAC's numbers. */
export function agenciesOf(st: Pick<State, "docs">, s: Shipment): number[] {
  const lines = docOf(st, s, "INV")?.lines ?? s.lines;
  const fromLines = lines.flatMap((l) => lineOf(l.hs)?.agencies ?? []);
  const fromItems = s.checklist.flatMap((i) => i.agencies ?? []);
  return [...new Set([...fromLines, ...fromItems])];
}

/** The file needs this agency: one of its goods lines, or an approval on its checklist, is the agency's. */
export const forAgency = (st: Pick<State, "docs">, s: Shipment, o?: Org) =>
  !!o?.agencies && (agenciesOf(st, s).some((a) => o.agencies!.includes(a)) || s.checklist.some((i) => AGENCY[o.id]?.approves.includes(i.type)));

/** The files an agency sees: shared by the trader before arrival, not cancelled, with goods the agency approves. */
export const agencyFiles = (st: State, o: Org) => st.shipments.filter((s) => s.customs.shared && !s.cancelled && forAgency(st, s, o));

/** The goods lines that need the agency. */
export function agencyLines(st: Pick<State, "docs">, s: Shipment, o: Org) {
  const lines = docOf(st, s, "INV")?.lines ?? s.lines;
  return lines.filter((l) => (lineOf(l.hs)?.agencies ?? []).some((a) => o.agencies?.includes(a)));
}

/** The checklist items the agency approves, and the certificates it looks at, in that order. */
export function agencyItems(s: Shipment, o: Org) {
  const a = AGENCY[o.id];
  if (!a) return { approvals: [], certificates: [] };
  const approvals = s.checklist.filter((i) => a.approves.includes(i.type) || (i.type === "AGENCY" && i.agencies?.some((x) => o.agencies?.includes(x))));
  const certificates = s.checklist.filter((i) => a.certificates.includes(i.type));
  return { approvals, certificates };
}

/** The agencies working on an approval on the file (its certificates checked, its sampling or inspection booked). */
export function sidesFor(st: Pick<State, "orgs">, s: Shipment, it: ChecklistItem): { o: Org; side: AgencySide }[] {
  return Object.entries(s.agencies ?? {}).flatMap(([id, side]) => {
    const o = st.orgs[id];
    const mine = o && (AGENCY[id]?.approves.includes(it.type) || (it.type === "AGENCY" && it.agencies?.some((a) => o.agencies?.includes(a))));
    return mine && (side.checked || side.booked) ? [{ o, side }] : [];
  });
}
