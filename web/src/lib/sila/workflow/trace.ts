import { BEFORE_PAYMENT } from "../bank";
import { CARRIAGE_TYPES } from "../catalog";
import { sellerCarries } from "../incoterms";
import { permitsFirst } from "../process";
import { BANK_ACTS, type Shipment, type State } from "../types";
import type { Choices } from "./flows";

/**
 * What a file shows has happened, as the events the orders (flows.ts) are written in. Read from the state at a moment;
 * a walk through the file reads it after each act and keeps the order in which each event first holds:
 *
 * - `open`; `broker:in` once the broker has the file
 * - `asked:<TYPE>@<role>`: Sila asked the party in that role for the document (`supplier`, `forwarder`, `bank`, `agent`,
 *   `importer`); `asked:seller-docs`: the seller asked for its shipping documents (anything but its proforma and the
 *   product's own papers); `asked:transport@<role>`: whoever issues the transport document asked for it
 * - `in:<TYPE>`: the document is on the file; `in:seller-docs`, `in:transport`: all of them; `in:permits-first`: the
 *   permits the goods need before they ship
 * - `bank:named`, `bank:taken` (the collecting bank took the collection on), `credit:asked`, `credit:in`,
 *   `advance:received`, `terms:given` (the seller's collection instruction)
 * - `set:sent` (the documents went to the importer's bank) and `bank:<act>` for what that bank recorded on them;
 *   `importer:honoured`: the importer paid, accepted the draft, or settled with its bank, as it answered the presentation
 * - `loaded`, `arrived` (by the file's dates and the clock); `told:ready` (the broker told the file is ready to
 *   declare); `decl:draft`, `decl:approved`, `decl:filed`
 */
export function observe(st: Pick<State, "requests" | "notices" | "bankSets">, s: Shipment, now: number): Set<string> {
  const e = new Set<string>(["open"]);
  // (the importer's forwarder may be the shipping agent at the port too: asked for the transport document, it is the forwarder)
  const role = (org: string) => org === s.exporter ? "supplier" : org === s.importer ? "importer" : org === s.bank ? "bank" : org === s.forwarder ? "forwarder" : org === s.agent ? "agent" : org === s.broker ? "broker" : "other";
  const asked = new Set(st.requests.filter((r) => r.shipment === s.id).flatMap((r) => r.keys.map((k) => `${k}@${r.to}`)));
  if (s.broker) e.add("broker:in");
  const transport = (t: string) => CARRIAGE_TYPES.includes(t as never);
  const shipping = s.checklist.filter((i) => i.owner === s.exporter && i.type !== "PROFORMA" && !BEFORE_PAYMENT.includes(i.type) && !transport(i.type));
  for (const i of s.checklist) {
    if (asked.has(`${i.key}@${i.owner}`)) {
      e.add(`asked:${i.type}@${role(i.owner)}`);
      if (shipping.includes(i)) e.add("asked:seller-docs");
      if (transport(i.type)) e.add(`asked:transport@${role(i.owner)}`);
    }
    if (i.doc) e.add(`in:${i.type}`);
  }
  if (shipping.length && shipping.every((i) => !!i.doc)) e.add("in:seller-docs");
  if (s.checklist.some((i) => transport(i.type) && !!i.doc)) e.add("in:transport");
  if (permitsFirst(s).every((i) => !!i.doc)) e.add("in:permits-first");
  if (s.bank) e.add("bank:named");
  if (s.collecting?.answer === "accepted" && s.collecting.org === s.bank) e.add("bank:taken");
  if (s.checklist.some((i) => i.type === "LC" && i.owner !== s.importer)) e.add("credit:asked");
  if (s.checklist.some((i) => i.type === "LC" && !!i.doc)) e.add("credit:in");
  if (s.advanceReceived) e.add("advance:received");
  if (s.collectionTerms) e.add("terms:given");
  for (const x of (st.bankSets ?? []).filter((y) => y.shipment === s.id && !!y.to && y.to === s.bank)) {
    if (x.presentedAt) e.add("set:sent");
    if (x.received) e.add("bank:received");
    // the importer's answer to the presentation: it paid, accepted the draft, or settled with its bank
    if (x.drawee?.pay) e.add("importer:honoured");
    for (const a of x.acts ?? []) e.add(`bank:${a.kind}`);
  }
  if (s.etd && now >= Date.parse(s.etd)) e.add("loaded");
  if (s.eta && now >= Date.parse(s.eta)) e.add("arrived");
  if (s.broker && st.notices.some((n) => n.org === s.broker && n.title.en.startsWith(`Ready to declare · ${s.id}`))) e.add("told:ready");
  const d = s.declaration.state;
  if (d === "draft" || d === "approved" || d === "filed") e.add("decl:draft");
  if (d === "approved" || d === "filed") e.add("decl:approved");
  if (d === "filed") e.add("decl:filed");
  return e;
}

/** Whether `observe` records this event: what an order may be written in (a document type by the catalog's names). */
export function recorded(ev: string, types: string[]): boolean {
  const [k, v = ""] = ev.split(":");
  if (["open", "loaded", "arrived"].includes(ev)) return true;
  if (k === "asked") { const [what, who] = v.split("@"); return (what === "seller-docs" && !who) || ((what === "transport" || types.includes(what)) && ["supplier", "importer", "bank", "agent", "forwarder", "broker", "other"].includes(who)); }
  if (k === "in") return ["seller-docs", "transport", "permits-first"].includes(v) || types.includes(v);
  if (k === "bank") return ["named", "taken", "received"].includes(v) || (BANK_ACTS as readonly string[]).includes(v);
  return ["broker:in", "credit:asked", "credit:in", "advance:received", "terms:given", "set:sent", "importer:honoured", "told:ready", "decl:draft", "decl:approved", "decl:filed"].includes(ev);
}

/** The choices a file was opened with, as the orders read them. */
export const choicesOf = (s: Shipment): Choices => ({
  payment: s.payment, collection: s.payment === "cad" ? s.collection ?? "dp" : undefined, mode: s.mode,
  bill: s.mode === "sea" ? (s.billKind ?? "paper") as Choices["bill"] : undefined, books: sellerCarries(s.incoterm) ? "seller" : "buyer",
});
