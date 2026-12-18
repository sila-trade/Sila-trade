import { docOn, type OnFile, transportDocType, DOC } from "./catalog";
import type { Bi } from "../i18n";
import { SHEET, sheetAs } from "./guide";
import { LIBRARY } from "./library";
import type { DocType, Shipment } from "./types";
import { catalogued } from "./catalogued";
import { msg, renderBi } from "./msg";

// What a word on the screen means, for whoever meets it for the first time (behind a "?" next to it,
// components/sila/explain.tsx): each term in a sentence or two, the Incoterms 2020 rules, and each document from the
// library. Plain facts about the trade and Kuwait's procedure, not advice.

// initials of a body spelled out the first time a text uses them (spell.ts)

/** The Incoterms 2020 rules: where the seller's costs and risk end. */
export const INCOTERM_HELP: Record<string, Bi> = {
  EXW: catalogued("terms.t1"),
  FCA: catalogued("terms.t2"),
  FAS: catalogued("terms.t3"),
  FOB: catalogued("terms.t4"),
  CFR: catalogued("terms.t5"),
  CIF: catalogued("terms.t6"),
  CPT: catalogued("terms.t7"),
  CIP: catalogued("terms.t8"),
  DAP: catalogued("terms.t9"),
  DPU: catalogued("terms.t10"),
  DDP: catalogued("terms.t11"),
};

/** Kuwait values goods for duty at their cost delivered to the port of entry (GCC Common Customs Law). */
export const VALUE_NOTE = catalogued("terms.t12");

export type Term =
  | "hs" | "kucas" | "release" | "consignee" | "licence" | "mandate" | "legalised" | "ebl" | "endorse" | "surrender" | "deliveryOrder"
  | "arrivalNotice" | "originals" | "telex" | "freeTime" | "preArrival" | "dutyAtStake" | "signals" | "microclear" | "wco" | "checkReport"
  | "filingPackage" | "lc" | "collection" | "dutyEstimate" | "screening" | "fingerprint" | "riskLevel" | "onChain";

export const TERM: Record<Term, { title: Bi; body: Bi }> = {
  hs: { title: catalogued("terms.t13"), body: catalogued("terms.t53") },
  kucas: { title: catalogued("desk.t18"), body: catalogued("terms.t15") },
  release: { title: catalogued("terms.t16"), body: catalogued("terms.t17") },
  consignee: { title: catalogued("partyWords.t33"), body: renderBi(msg("terms.n1", { d: { docType: "BL" }, d2: { docType: "IL" }, d3: { docType: "AWB" } })) },
  licence: { title: DOC.IL.name, body: catalogued("terms.t18") },
  mandate: { title: DOC.MANDATE.short, body: catalogued("terms.t19") },
  legalised: { title: catalogued("terms.t20"), body: catalogued("terms.t21") },
  ebl: { title: renderBi(msg("terms.n2", { d: { docType: "BL" } })), body: renderBi(msg("terms.eblBody", { bl: { docType: "BL", a: true } })) },
  endorse: { title: catalogued("terms.t22"), body: renderBi(msg("terms.n3", { d: { docType: "BL" } })) },
  surrender: { title: catalogued("terms.t23"), body: renderBi(msg("terms.n4", { d: { docType: "BL" }, d2: { docType: "DO" } })) },
  deliveryOrder: { title: DOC.DO.name, body: renderBi(msg("terms.n6", { d: { docType: "BL" } })) },
  arrivalNotice: { title: DOC.ARRIVAL.name, body: catalogued("terms.t24") },
  originals: { title: catalogued("terms.t25"), body: renderBi(msg("terms.n8", { d: { docType: "COO" }, d2: { docType: "BL" } })) },
  telex: { title: DOC.TELEX.name, body: catalogued("terms.t26") },
  freeTime: { title: catalogued("terms.t27"), body: catalogued("terms.t28") },
  preArrival: { title: catalogued("customsWords.t6"), body: catalogued("terms.t29") },
  dutyAtStake: { title: catalogued("terms.t30"), body: catalogued("terms.t31") },
  signals: { title: catalogued("terms.t32"), body: catalogued("terms.t33") },
  microclear: { title: catalogued("terms.t34"), body: catalogued("terms.t54") },
  wco: { title: catalogued("terms.t35"), body: catalogued("terms.t36") },
  checkReport: { title: catalogued("terms.t37"), body: catalogued("terms.t38") },
  filingPackage: { title: catalogued("terms.t39"), body: catalogued("terms.t40") },
  lc: { title: DOC.LC.name, body: catalogued("terms.t41") },
  collection: { title: catalogued("terms.t42"), body: catalogued("terms.t43") },
  dutyEstimate: { title: catalogued("terms.t44"), body: catalogued("terms.t45") },
  screening: { title: catalogued("review.t12"), body: catalogued("terms.t46") },
  fingerprint: { title: catalogued("terms.t47"), body: catalogued("terms.t48") },
  onChain: { title: catalogued("terms.t49"), body: catalogued("terms.t50") },
  riskLevel: { title: catalogued("terms.t51"), body: catalogued("terms.t52") },
};

/**
 * A document, in a sentence or two: what it is, where it shows up on a Kuwaiti shipment, and who provides it. On a file,
 * as the file has it: its sea waybill as a sea waybill, its issuer as the file books the transport.
 */
export function docHelp(type: DocType, s?: Pick<Shipment, "mode" | "billKind" | "originals" | "forwarder"> & OnFile): { title: Bi; body: Bi[] } | undefined {
  const as = s && type === "BL" ? transportDocType(s) : type;
  const e = LIBRARY.find((x) => x.type === as);
  if (!e) return undefined;
  const who = (s ? sheetAs(s, type) : SHEET[type])?.who;
  // (titled as the file names it, as its row is: "What is Charter party bill of lading?", never "What is Bill of
  // lading?" under a charter party bill's row; manual run 7, M103)
  return { title: s ? docOn(s, type) : e.name, body: [e.desc, ...(e.kuwait ? [e.kuwait] : []), ...(who ? [who] : [])] };
}
