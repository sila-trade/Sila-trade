import { type Bi, lowerFirst } from "../i18n";
import { CARRIAGE_TYPES, docOn } from "./catalog";
import type { DocType, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The certificates an agency takes as originals at the port: PAFN's health and halal certificates (Resolution 6/2023
 * Art. 18), PAAF's phytosanitary certificate. */
export const ORIGINAL_CERTS: DocType[] = ["HEALTH", "HALAL", "PHYTO"];

/**
 * What travels on paper once the goods are shipped: a paper bill of lading's full set (one original is handed to the
 * shipping agent for the delivery order) and the certificates an agency takes as originals. By courier to the importer;
 * through the banks under a credit or a collection, with the documents (bank-set); by road, with the truck. `from`: who
 * holds them, the bill's sender.
 */
export function originalsOwed(st: Pick<State, "docs">, s: Shipment): { bills: boolean; certs: DocType[]; how: "courier" | "bank" | "truck"; to: string; from: string } | undefined {
  const bl = s.checklist.find((i) => i.type === "BL" && !!i.doc);
  const bill = bl?.doc ? st.docs[bl.doc] : undefined;
  const bills = !!bill && !bill.ebl && s.billKind !== "swb" && !!s.originals && s.originals.how !== "telex";
  const certs = ORIGINAL_CERTS.filter((t) => s.checklist.some((i) => i.type === t && !!i.doc));
  if (!bills && !certs.length) return undefined;
  // they go once the goods are shipped, with the transport document (by road, with the truck)
  if (!s.checklist.some((i) => CARRIAGE_TYPES.includes(i.type) && !!i.doc)) return undefined;
  // paid through the banks, every original travels with the documents to the importer's bank, which releases them
  // against payment or acceptance; only a bill its sender sends otherwise (a third original straight to the buyer, as a
  // credit may allow) goes by courier
  const banks = (s.payment === "lc" || s.payment === "cad") && !!s.bank;
  const how = bills ? (s.originals!.how === "bank" ? "bank" : s.mode === "land" ? "truck" : "courier") : banks ? "bank" : s.mode === "land" ? "truck" : "courier";
  const from = bills ? bill!.submittedBy : s.checklist.find((i) => certs.includes(i.type) && !!i.doc)?.owner ?? s.exporter;
  return { bills, certs, how, to: how === "bank" && s.bank ? s.bank : s.importer, from };
}

/** The originals in words: "the 3 original bills of lading and the original health certificate". */
export function originalsWhat(s: Shipment, owed: { bills: boolean; certs: DocType[] }): Bi {
  const parts: Bi[] = [];
  if (owed.bills) parts.push(b(`the ${s.originals?.issued ? `${s.originals.issued} ` : ""}original bills of lading`, `أصول بوليصة الشحن${s.originals?.issued ? ` (${s.originals.issued})` : ""}`));
  for (const t of owed.certs) parts.push(b(`the original ${lowerFirst(docOn(s, t).en)}`, `أصل ${docOn(s, t).ar}`));
  return b(parts.map((x) => x.en).join(parts.length > 2 ? ", " : " and ").replace(/, ([^,]*)$/, " and $1"), parts.map((x) => x.ar).join(" و"));
}
