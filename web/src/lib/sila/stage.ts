import type { Shipment, State } from "./types";

// ---- the file's stage (docs/build/FACTS-PLAN.md): cancelled; opened once the goods had left; the supplier's answer to
// the order (engine.ts orderOf); the parties that turned down what they were asked; the broker the file waits for,
// asked or declined; who arranges the customs clearance and the broker it named; the steps taken while something was
// open. A reader takes each record from here for what it states (who, when, the reason).

/** Cancelled before it was declared (opened by mistake, the order fell through). */
export const isCancelled = (s: Pick<Shipment, "cancelled">) => !!s.cancelled;
/** The exchange rates kept on the declaration when it was approved, then filed (tariff.ts atRates). */
export const declRates = (s: Pick<Shipment, "declaration">) => s.declaration.rates;
/** The day the declaration is the customs system's: filed, else approved for filing; none before. */
export const declaredAt = (s: Pick<Shipment, "declaration">) => s.declaration.filedAt ?? s.declaration.approvedAt;
/** The number the customs system gave the declaration, once the broker recorded its filing. */
export const filedNumber = (s: Pick<Shipment, "declaration">) => s.declaration.tempNo;
/** The cancellation's record: who, when, why. */
export const cancellationOf = (s: Pick<Shipment, "cancelled">) => s.cancelled;
/** The company Sila removed from Sila, whose removal closed the file (actions.ts closeFile). */
export const closedByRemoval = (s: Pick<Shipment, "cancelled">) => s.cancelled?.gone;
/** Sila closed the cancelled file for nothing done on it (actions.ts closeIdleFiles; audit 228 KBS-10). */
export const closedIdle = (s: Pick<Shipment, "cancelled">) => !!s.cancelled!.idle;
/** When the file was last acted on: its last history line, or its opening where it has none. */
export const lastActed = (s: Pick<Shipment, "events" | "createdAt">) => s.events.at(-1)?.at ?? s.createdAt;
/** The company that cancelled the file: as recorded, else its person's, else the importer (a file cancelled before the
 * company was recorded with it). */
export const cancelledBy = (st: Partial<Pick<State, "people">>, s: Pick<Shipment, "cancelled" | "importer">) =>
  s.cancelled ? s.cancelled.org ?? st.people?.[s.cancelled.by]?.org ?? s.importer : undefined;
/** Opened once the goods had already left: the deal was struck, so nothing waits for the order's answer or the proforma. */
export const openedShipped = (s: Pick<Shipment, "shippedAtOpening">) => !!s.shippedAtOpening;

/** The answer the file's supplier gave to the order (one given by a supplier no longer on the file doesn't count). */
export const orderOf = (s: Pick<Shipment, "order" | "exporter" | "events" | "createdAt">): Shipment["order"] => {
  if (s.order?.org === s.exporter) return s.order;
  // a supplier that acted on the file before suppliers answered orders took it on then
  const first = s.events.find((e) => e.by === s.exporter);
  return first ? { org: s.exporter, answer: "accepted", at: first.at, by: "", sent: true } : undefined;
};
/** The supplier's answer to the order: accepted or declined (none yet: undefined). */
export const orderAnswer = (s: Pick<Shipment, "order" | "exporter" | "events" | "createdAt">) => orderOf(s)?.answer;
/** The supplier declined the order, and the file is still open: its status says so, whatever documents are in (A to Z
 * audit t3-28: the header read "Collecting documents" above the declined order). */
export const orderDeclined = (s: Pick<Shipment, "order" | "exporter" | "events" | "createdAt" | "cancelled">) => !s.cancelled && orderAnswer(s) === "declined";
/** A change to the accepted order the importer's side put to the supplier, while the supplier hasn't answered it. */
export const orderChange = (s: Pick<Shipment, "order" | "exporter" | "events" | "createdAt">) => orderOf(s)?.change;
/** A supplier answered an order on this file, whichever supplier it was (the file is no longer untouched). */
export const orderAnswered = (s: Pick<Shipment, "order">) => !!s.order;

/** The brokerage the file waits for: one the importer invited, or its own broker asked to take the shipment on. */
export const brokerAwaited = (s: Pick<Shipment, "awaitingBroker">) => s.awaitingBroker;
/** The day `broker`'s authorization for the file ended, where it worked the file and holds it no more: it keeps the
 * file read-only (audit run 2 t2-03). */
export const workedUntil = (s: Pick<Shipment, "workedBy" | "broker">, broker: string) =>
  s.broker === broker ? undefined : s.workedBy?.filter((w) => w.broker === broker).at(-1)?.until;
/** When the importer, its appointment signed, asked its broker to take the shipment on. */
export const brokerAskedOn = (s: Pick<Shipment, "brokerAskedAt">) => s.brokerAskedAt;
/** Whether the brokerage the file waits for is asked, its answer to come: the shipment put to it (asked to take it on, also
 * in place of a broker the file has, which keeps it until then), or, on a file with no broker yet, its first appointment
 * signed and waiting for its answer. One the arranger named, new to the importer, isn't until the importer signs (demo
 * run 4); a cancelled file asks nothing. The one definition: the importer's overview, the broker's requests (the server's
 * projection) and the walks read it. */
export const brokerAsked = (st: Partial<Pick<State, "mandates">>, s: Pick<Shipment, "awaitingBroker" | "broker" | "brokerAskedAt" | "importer" | "cancelled">) => {
  const awaited = s.awaitingBroker;
  return !!awaited && awaited !== s.broker && !s.cancelled
    && (!!s.brokerAskedAt || (!s.broker && (st.mandates ?? []).some((m) => m.importer === s.importer && m.broker === awaited && m.state === "requested")));
};
/** The importer's files waiting for a brokerage it signs: the shipments a signature given with no file takes, named one
 * by one in what is signed (statement.ts) and each given its own authorization by it (actions.ts appointBroker): one
 * list for both (audit run 2 t2-06, the class of a confirmation that said fewer files than the act took). */
export const filesWaitingFor = (st: Pick<State, "shipments">, importer: string, broker: string) =>
  st.shipments.filter((s) => s.importer === importer && s.awaitingBroker === broker && !s.broker && !s.cancelled);
/** The last brokerage asked that declined the shipment, with its reason, until another broker has it. */
export const brokerDeclinedOf = (s: Pick<Shipment, "brokerDeclined">) => s.brokerDeclined;
/** The broker that came off the file as its appointment ended, with when and who ended it (audit t3b-11). */
export const brokerOffOf = (s: Pick<Shipment, "brokerOff">) => s.brokerOff;

/** The party the importer left the customs clearance to, as it opened the file: its record. */
export const clearanceOf = (s: Pick<Shipment, "clearance">) => s.clearance;
/** Who arranges the customs clearance, where the importer left it to another party. */
export const clearanceParty = (s: Pick<Shipment, "clearance">) => s.clearance?.by;
/** In what role that party arranges it: the forwarder, the shipping line or its agent, the supplier under D terms. */
export const clearanceRole = (s: Pick<Shipment, "clearance">) => s.clearance?.as;
/** The brokerage the party arranging the clearance named, with who named it and when. */
export const clearanceNaming = (s: Pick<Shipment, "clearance">) => s.clearance?.named;
/** The brokerage it named. */
export const namedBroker = (s: Pick<Shipment, "clearance">) => s.clearance?.named?.broker;

/** The forwarders, shipping lines and agents that turned down what they were asked on the file, in order. */
export const turnedDownOf = (s: Pick<Shipment, "turnedDown">) => s.turnedDown ?? [];
/** The last of them: what it was to send went back to whoever arranges it. */
export const lastTurnedDown = (s: Pick<Shipment, "turnedDown">) => s.turnedDown?.at(-1);
/** Whether a company turned the file down in that role. */
export const turnedDownBy = (s: Pick<Shipment, "turnedDown">, org: string, as: "forwarder" | "line" | "agent") =>
  turnedDownOf(s).some((t) => t.org === org && t.as === as);

/** The steps taken while the procedure still had something open (docs/adr/0018). */
export const wentAheadOf = (s: Pick<Shipment, "wentAhead">) => s.wentAhead ?? [];
/** In a party's view: a document of the file went to someone in a release or a bank's set it doesn't see. */
export const sentOutOfView = (s: Pick<Shipment, "sentAway">) => !!s.sentAway;
/**
 * The deal is struck outside Sila: the file was opened once the goods had left, or with the supplier named without an
 * e-mail, its papers in the opener's hands. No order goes to the supplier and nothing waits for its proforma or the
 * payment (bank.ts proformaPending, advancePending).
 */
export const dealBehind = (s: Pick<Shipment, "shippedAtOpening"> & Partial<Pick<Shipment, "supplierOff">>) => !!s.shippedAtOpening || !!s.supplierOff;
/** The supplier is asked nothing on the file: named without its e-mail, its documents are in the opener's hands, who
 * sends them (Shipment.supplierOff). Paid through the banks, it presents to them in their own systems, under a credit
 * (UCP 600 Art. 2, 14) or through its bank to the importer's (URC 522): the importer records its bank's release from the
 * bank's notice, under its reference (policy.ts bankWorksHere, canRecordBankReleaseFromNotice). */
export const supplierUnasked = (s: Partial<Pick<Shipment, "supplierOff">>) => !!s.supplierOff;
/** The order not answered yet by the supplier it went to (a file whose deal is behind it has none to wait for). */
export const orderAwaited = (s: Shipment) => !!s.exporter && !orderOf(s) && !dealBehind(s);
