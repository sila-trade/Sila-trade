import type { Shipment } from "./types";
import { fragment, msg, type Msg } from "./msg";

// When a file reaches the bodies (customs and the agencies): one moment for all of them, the owner, 14 December
// ("agencies see goods the same way customs does, same trigger"). A fact module of its own, importing types only, so
// view.ts (who gets what) and agency.ts (the desks) read the one answer without an import loop.

/**
 * The supplier's invoices are in (every one, where the transport document covers several): until then the goods and
 * their value on the file are the importer's stand-ins. (One back for correction still states the supplier's goods;
 * what is sent on waits for its correction as any document does.)
 */
export const invoiceIn = (s: Pick<Shipment, "checklist">) => { const xs = s.checklist.filter((i) => i.type === "INV" && !i.question); return xs.some((i) => !i.part) && xs.every((i) => !!i.doc || !!i.held); };
/**
 * The commercial set, as the file asks it: the supplier's invoice, and its packing list where the file asks one (an
 * invoice giving each line's packages and weights stands for it, Customs Instruction 43/2024).
 */
export const commercialSet = (s: Pick<Shipment, "checklist">) => { const x = commercialSetSaid(s); return { ...fragment(x.said), many: x.many }; };
/** The same, as a message. */
export const commercialSetSaid = (s: Pick<Shipment, "checklist">): { said: Msg; many: boolean } => {
  const many = s.checklist.some((i) => i.type === "PL" && !i.question);
  return { said: msg("reach.commercialSet", { pl: { docType: "PL" }, many: { key: many ? "yes" : "no" } }), many };
};
/** The commercial set is in: the supplier's invoice, and its packing list where the file asks one. */
export const commercialIn = (s: Shipment) => invoiceIn(s) && s.checklist.filter((i) => i.type === "PL" && !i.question).every((i) => !!i.doc || !!i.held);

/**
 * The file has reached the bodies, or does now: customs and every agency whose goods are on it get the file at this one
 * moment, once it is shared with customs (sharing is the importer's consent; who sees what stays policy.ts's).
 */
export const reachesBodies = (s: Shipment) => !!s.customs.reachedAt || commercialIn(s);
