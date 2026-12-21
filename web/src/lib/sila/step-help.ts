import { importerSeat } from "./engine";
import type { Bi } from "../i18n";
import type { StepKey } from "./process";
import type { Shipment, State } from "./types";
import { catalogued } from "./catalogued";
import { msg, renderBi } from "./msg";

// The help inside a file (OD-69 with OD-24): each step of the import as the party reading it takes part in it, in a
// line or two, beside what happens in it (process.ts stepDetail). Written for the importer, the seller, the broker, the
// forwarder and the bank, in the names the trade and its rules use; a party a step asks nothing of reads only what
// happens in it.

export type HelpRole = "importer" | "seller" | "broker" | "forwarder" | "bank";

/** The reader's part in a file, by the company it reads it for. */
export function helpRole(st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "exporter" | "suppliers" | "broker" | "forwarder">, org: string): HelpRole | undefined {
  if (importerSeat(s, org)) return "importer";
  if (org === s.exporter || s.suppliers?.includes(org)) return "seller";
  if (org === s.broker) return "broker";
  if (org === s.forwarder) return "forwarder";
  return st.orgs[org]?.kind === "bank" ? "bank" : undefined;
}

type Lines = Partial<Record<HelpRole, Bi>>;
const HELP: Record<StepKey, Lines> = {
  order: {
    importer: catalogued("stepHelp.t1"),
    seller: renderBi(msg("stepHelp.sellerOrder", { pro: { docType: "PROFORMA", of: "you" } })),
  },
  papers: {
    broker: catalogued("stepHelp.t2"),
  },
  proforma: {
    importer: catalogued("stepHelp.t3"),
    seller: catalogued("stepHelp.t4"),
  },
  credit: {
    importer: catalogued("stepHelp.t5"),
    seller: catalogued("stepHelp.t6"),
    bank: catalogued("stepHelp.t7"),
  },
  advance: {
    importer: catalogued("stepHelp.t8"),
    seller: catalogued("stepHelp.t9"),
  },
  supplier: {
    importer: catalogued("stepHelp.t10"),
    seller: catalogued("stepHelp.t11"),
    broker: catalogued("stepHelp.t12"),
  },
  asked: {},
  approvals: {
    importer: catalogued("stepHelp.t13"),
    broker: catalogued("stepHelp.t25"),
  },
  shipping: {
    importer: catalogued("stepHelp.t14"),
    seller: catalogued("stepHelp.t15"),
    forwarder: catalogued("stepHelp.t16"),
  },
  payment: {
    importer: catalogued("stepHelp.t17"),
    seller: catalogued("stepHelp.t18"),
    bank: catalogued("stepHelp.t19"),
  },
  arrival: {
    importer: renderBi(msg("stepHelp.n1", { d: { docType: "DO" } })),
    broker: renderBi(msg("stepHelp.n2", { d: { docType: "DO" } })),
    forwarder: renderBi(msg("stepHelp.n3", { d: { docType: "DO" } })),
  },
  declaration: {
    importer: catalogued("stepHelp.t20"),
    broker: catalogued("stepHelp.t21"),
  },
};

/** Under a documentary collection the banks present the documents; they don't examine them (URC 522). */
const COLLECTION: Lines = {
  importer: renderBi(msg("stepHelp.n4", { d: { docType: "BOE" } })),
  seller: catalogued("stepHelp.t22"),
  bank: catalogued("stepHelp.t23"),
};
/** By road there is no delivery order: the truck reaches the land post, the declaration filed before it (pre-clearance). */
const LAND: Lines = {
  broker: catalogued("stepHelp.t24"),
};

/** The reader's part in a step of the file, or undefined where the step asks nothing of it. */
export function stepHelp(st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "exporter" | "suppliers" | "broker" | "forwarder" | "payment" | "mode">, key: StepKey, org: string): Bi | undefined {
  const role = helpRole(st, s, org);
  if (!role) return undefined;
  const lines = key === "payment" && s.payment === "cad" ? COLLECTION : key === "arrival" && s.mode === "land" ? LAND : HELP[key];
  return lines[role];
}
