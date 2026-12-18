import type { Bi } from "../i18n";
import type { Shipment } from "./types";
import { fragment, type Msg, msg } from "./msg";
import { catalogued } from "./catalogued";

// How a notice, an e-mail's subject or a page's title names the file it is about, in one place so every one says it
// the same way (server/scripts/check-facts.mjs file-titles holds the count of any built by hand).

/** What happened, then the file it happened on: "eBL issued · SF-26-0417". */
export const fileTitle = (s: Pick<Shipment, "id">, what: Bi): Bi => fragment(msg("requests.askedDeskLine.1", { goods: { text: what }, at: { text: { en: s.id, ar: s.id } } }));
/** The same, of a message: "Paid · SF-26-0417". */
export const fileTitled = (s: Pick<Shipment, "id">, what: Msg): Msg => msg("notice.saidOnFile", { what: { msg: what }, file: { code: s.id } });
/** The file, then its goods: "SF-26-0417 · Lamps". */
export const fileLine = (s: Pick<Shipment, "id" | "goods">): Bi => fragment(msg("notice.createShipment.2", { file: { code: s.id }, goods: { text: s.goods } }));
/** The broker's notice that a file is ready to declare: sent by the actions, looked for again by the trace. */
export const readyTitle = (s: Pick<Shipment, "id">): Bi => fileTitle(s, catalogued("titles.t1"));
