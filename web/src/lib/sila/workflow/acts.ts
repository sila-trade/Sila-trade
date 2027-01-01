import type { MailKind } from "../mail";
import type { Bi } from "../../i18n";
import { OUTSIDE_BANKS, PAYMENT_KINDS, throughBanks, type ActsSeen, type ChecklistItem, type DocType, type Payment, type Shipment, type State } from "../types";
import { CARRIAGE_TYPES } from "../catalog";
import { sellerCarries } from "../incoterms";
import { advanceFirst, BEFORE_PAYMENT, ownDeal, rowDeal, eucp, presentBy, shortAsked, unpaidAdvice, unpaidCalls, unpaidInstruction } from "../bank";
import { kwDay } from "../../format";
import { brokerAwaited, clearanceOf, clearanceParty, openedShipped, orderAnswer } from "../stage";
import { byDueAt, isApproval, permitsFirst, stepOfEvent, stepOfRow, type StepKey } from "../process";
import { importerSeat, AGENT_ISSUES, dueNow, rowSender, importerHand, fromFiling, gateOf, isActionable, isOpen, MADE_FROM, ON_ARRIVAL, servedOut } from "../engine";
import { requestOpen } from "../rows";
import { releasePlan } from "../view";
import { atCustoms, bankJoined, bankSettlesOutside, sendOnNow } from "../policy";
import { CUSTOMS, isGov } from "../gov";
import { choicesOf, holds, ORDERS } from "./flows";
import { eblToAmend, observe, paperToBank } from "./trace";
import { guaranteeOf, guaranteeBank, billAmendAsked, billIssuerOnFile, billShipper, draftBill, eblDocsOf, eblHolderOf, eblInSila, eblPasser, eblLive, eblOnFile, eblToBanks, originalsBackFrom, originalsToReturn, surrenderAsk } from "../bills";
import { billRow } from "../catalog";
import { originalsOwed } from "../originals";
import { collectingOf, amendmentOf, bankHoldOf, collectionDeclinedBy, cancelOutcome, creditCancelOf, financingOf, holdingBank, holdReleased, presentedOn, replacementOf, waives } from "../money";
import { amendmentAsked, fromQuestion, sentBack } from "../rows";
import { SHEET_TYPES } from "../procedure";
import { catalogued } from "../catalogued";
import { msg, renderBi } from "../msg";

/**
 * The acts on a file, one row each (docs/build/PROCESS-MODEL.md): the case plan, as CMMN keeps one. Who does each act,
 * who asks for it, the document it produces, the stage it belongs to, and the event that says it is done. When an act
 * may happen is not written here: it is the trade's order (flows.ts ORDERS), read for the event the act produces, so the
 * order the walks are held to and the order every screen is drawn from are one table.
 *
 * Every lead, step, notice and e-mail is drawn from what this table and its engine (`actsNow`, `leadAct`) say: a party's
 * next act, or the act it waits on and who does it. Nothing else decides what is next.
 */

/** The part a company plays on a file: who does an act, and who asks for it. */
/** A file whose eBL comes from the carrier's own platform (DCSA): surrendered and answered there. */
const fromCarrier = (st: Parameters<typeof eblDocsOf>[0], s: Parameters<typeof eblDocsOf>[1]) => eblDocsOf(st, s).some((d) => !!d.ebl.dcsa?.api);
export type Role = "importer" | "supplier" | "broker" | "awaited" | "arranger" | "other" | "forwarder" | "line" | "agent" | "bank" | "sellerBank" | "clearing" | "booking" | "issuer" | "shipper" | "customs";

/** One act of the case plan. `done`: the event (trace.ts observe) that says it happened ("a|b": either). */
export type Act = {
  id: string;
  /** The act by its name in practice, as its doer is asked to do it, and the source of the name (a document's sending is
   * named by its row: the document as the file names it). */
  name?: Bi;
  source: string;
  by: Role;
  /** The company that does it where the file names it beyond the role (the originals go from whoever holds the bill's set:
   * the supplier, the company it handed its documents to, the carrier issuing an eBL's paper set). */
  who?: (st: Pick<State, "docs" | "bankSets">, s: Shipment) => string | undefined;
  /** Who else is told once it is done, beside its requester, whoever waited on it and the importer: the parties that
   * follow it (customs the declaration and the release, once the file is shared with it; the broker the order; every
   * party on the title an eBL's passing). */
  tells?: (Role | "customs")[];
  /** A step inside other companies' own dealings (the broker's draft of the declaration it then signs, the carrier and the
   * shipper on a draft bill, the seller's instruction to its bank, Sila's check of a company): its being done is told only
   * to whoever waits on it, and the importer hears of what comes of it, not of the step. */
  inner?: true;
  /** One Sila takes for its doer with the document that completes it (the documents presented with the seller's last
   * one): its doer is told it is done, in its own words. */
  receipt?: true;
  /** Its notices go from this row (act-words.ts actNotices): the commands' own notices of it carry the act (actions.ts
   * notify `act`) and are held back on the act table's switch. The acts move here one family at a time, each with its tests. */
  fromRow?: true;
  /** Its opening, or its naming to another company, tells no one from the table: the release mark (its doer told of the
   * approval that opens it, and it opens again with the goods' arrival); the approval (the broker hears the file is ready
   * with the documents that made it so, tellBrokerIfReady); the filing (the broker's next step once it approved); the originals' sending (the seller
   * holds the full set from the bill's issue, and its page says to send it); the eBL's hand-over and surrender (its
   * holder told the eBL was issued to it, or handed to it); the eBL's issue (its issuer told the draft was approved); the advance's payment (the importer told the
   * order was accepted); the broker's appointment (the importer told the brokerage was named, declined, or registered)
   * and the brokerage's registration (its invitation is an e-mail of its own); the steps around the carriage and the
   * clearance whose doer reads them on its page (the line named, the verifications, the carriage booked, the delivery
   * order collected, the declaration prepared). A
   * brokerage newly asked hears of the shipment from its own acts (broker.accept, broker.join). */
  quietOpen?: true;
  /** A liability its doer ends, said under whatever leads until it is done: the shipping guarantee back to its bank once
   * the original bill is handed in (the owner, 1 January; audit run 2 t3-08). */
  owed?: true;
  /** Quiet on opening for a company on Sila only: one working from its request link has no page to read the act on, so
   * it is e-mailed as the act opens (audit R3-1-016). */
  tellsByLink?: true;
  /** Told by its command's own words as it opens: the company it opens for has its one notice of the change from the
   * command (a document come in to send on, a request, a correction), which the act's opening holds for it, saying nothing
   * itself (workflow/act-words.ts actNotices). */
  openByCommand?: true;
  /** The e-mail its opening sends its doer (mail.ts: what it asks, and the button), where it isn't news ("update"): the order
   * to accept, the declaration to prepare or approve, the documents presented to a bank. A document asked is "documents_asked",
   * one sent back "correction". */
  mail?: MailKind;
  /** Who asks for it, where the trade has someone ask (the consignee's side asks the carrier's agent for the delivery order). */
  asks?: Role;
  /** Paid in advance, the further supplier whose own deal with the importer it is (audit SCN-007): the first supplier's
   * act, done for that supplier's deal. Its asker is the deal's other side, never the first supplier. */
  deal?: string;
  /** Its doer's alone, off Sila too: never taken over by whoever asked for it (a brokerage registers itself). */
  stays?: true;
  /** While its asker waits on it, where that is narrower than the act's own life (the broker on the documents sent on to it). */
  asksWhile?: (st: Pick<State, "docs" | "orgs"> & { mandates?: State["mandates"] }, s: Shipment) => boolean;
  /** The company that asked for an exception act, there only once asked (the eBL's holder asking the line for paper
   * originals): what it asked for is what it waits on first, ahead of the file's routine course. */
  askedBy?: (st: Pick<State, "docs" | "bankSets">, s: Shipment) => string | undefined;
  doc?: DocType;
  stage: StepKey;
  done: string;
  /** The file's choices it is on (flows.ts When); absent: every file. */
  when?: Parameters<typeof holds>[0]["when"];
  /**
   * What makes the act due, beyond what the trade's order allows it after (CMMN separates an item that may be started from
   * one that is expected): the broker may draft the declaration as the documents come in, and is expected to once every
   * one but the delivery order is in and checked.
   */
  due?: string[];
  /** The events that end it undone (CMMN's exit criterion): an eBL's acts once its carrier issued paper in its place. */
  exit?: string[];
  /** One that goes on once the file is cancelled: ending what the file started outside it (the credit's cancellation with
   * its beneficiary's agreement, the shipping guarantee returned to its bank). Every other act ends with the file. */
  afterCancel?: true;
  /** One that corrects what went wrong (a refusal): its doer is told to fix it, not merely to do it. */
  fix?: true;
  /** One that changes what its step had finished, once a party asks for it (the credit amended or cancelled, paper
   * originals in place of the eBL, the order put to another supplier, the shipment given to another broker): that step is
   * under way again, with what follows from it (the paper originals to receive). No other act comes in a step the file has finished: an
   * act's step is its event's (stepOfAct), and the walks hold every finished step to it (journeys.test.ts stepReopens). */
  reopens?: true;
  /** One a party may take and is never waited on for (CMMN's discretionary item): the broker's working draft. */
  optional?: true;
  /** One taken up before the time it waits for: the transport document is booked and drafted before the goods are on board. */
  early?: true;
  /** One done outside Sila and shown by what it brings into the file (the delivery order collected at the agent's counter). */
  outside?: true;
  /** Its words say when it is done (the release marked once customs releases the goods): no time is added to them. */
  saysWhen?: true;
  /** One done outside Sila and recorded here by a party to it: those it concerns are told of it as of any act done (the
   * original bill handed to the agent for the shipping guarantee). */
  recorded?: true;
  /** One there only while this role's company acts on Sila (with an agent not on Sila, the one collecting the delivery order
   * adds it to the file itself: that is the sending of the document, not a second act). */
  onSila?: Role;
  /** The events whose order it is entered by, where not those of its own done event (CMMN's entry criterion): booking the
   * carriage is open once the goods may be loaded, though it is done by their loading. */
  entry?: string[];
  /** A condition on the file it is on beyond its choices (CMMN's if-part): the originals on paper to the bank; a day
   * left to present under the credit (`now`, the file's clock). */
  if?: (st: Pick<State, "docs"> & Partial<Pick<State, "orgs" | "mandates" | "bankSets" | "requests">>, s: Shipment, now: number) => boolean;
};

/** The payments that go through the banks (types.ts throughBanks). */
const BANKS: Payment[] = PAYMENT_KINDS.filter((p) => throughBanks({ payment: p }));
/** A collection's documents at the importer's bank: the latest set presented to it. */
const collectionSet = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => s.payment !== "cad" || !s.bank ? undefined
  : (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x)).sort((a, z) => (presentedOn(z) ?? "").localeCompare(presentedOn(a) ?? ""))[0];
/** A collection refused on the file: by the importer, or recorded unpaid by its bank (URC 522 Art. 26). */
const unpaidOn = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => { const x = collectionSet(st, s); return !!x && (x.drawee?.pay === false || x.atMaturity?.pay === false || !!unpaidAdvice(x)); };
/** The collection over with the documents away from the importer: returned to the seller, or released to another party. */
/** A bank the goods are consigned to that hasn't agreed to them: it declined the collection, or isn't collecting it. */
export const strayHold = (s: Shipment) => s.payment === "cad" && bankHoldOf(s) && !holdReleased(s)
  && (holdingBank(s) !== s.bank || collectionDeclinedBy(s, holdingBank(s))) ? holdingBank(s) : undefined;
const overOn = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => { const x = collectionSet(st, s); return !!x && (x.acts ?? []).some((k) => k.kind === "returned" || (k.kind === "delivered" && !x.instruction?.drawee)) && !(x.acts ?? []).some((k) => k.kind === "released" || k.kind === "accepted" || k.kind === "paid"); };
/** A credit's documents at the importer's bank refused with notice that it returns them or acts on the presenter's instructions. */
const creditRefused = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => s.payment === "lc" && !!s.bank
  && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && (x.acts ?? []).some((k) => k.kind === "discrepant" && (k.disposal === "returning" || k.disposal === "instructions")));
/** A credit's documents refused and held at the importer's bank, for the applicant's waiver or the presenter's word: the
 * live set (not one presented again in its place), whatever was done on it since (UCP 600 Art. 16(b), (c)(iii)(a)-(b)). */
export const creditHeld = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => s.payment === "lc" && !!s.bank
  && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && (x.acts ?? []).some((k) => k.kind === "discrepant" && (k.disposal === "holding" || k.disposal === "waiver")));
/** A day left to present the documents under the credit: past its last day (the expiry, or the period after shipment,
 * UCP 600 Art. 6(d)(i), 14(c)), a corrected presentation would be late too, and can't cure the refusal (FE-103). */
export const presentableOn = (st: Pick<State, "docs">, s: Shipment, now: number) => { const by = presentBy(st, s); return !by || kwDay(new Date(now).toISOString()) <= kwDay(by); };
/** The applicant waived the discrepancies on the live set at its bank. */
const waivedLive = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && !!waives(x));
/**
 * A bank not on Sila that the importer is to send the link to this file, where it has one to send: the collecting bank
 * before it takes the collection on (URC 522 Art. 1(c)), or a bank asked for a document it sends there (the credit).
 */
export const bankToLink = (st: Partial<Pick<State, "requests" | "orgs" | "bankSets" | "docs">>, s: Shipment) => {
  if (!st.orgs || !st.requests) return undefined;
  const on = { orgs: st.orgs, requests: st.requests, bankSets: st.bankSets, docs: st.docs };
  const linked = (bank: string) => !bankJoined(on, s, bank) && st.requests!.some((r) => r.shipment === s.id && r.to === bank && requestOpen(r) && !!r.token);
  // (once the seller's documents are in, settling with the bank leads, the link beside it: bank.settle)
  if (!s.checklist.some((i) => i.owner === s.exporter && isOpen(i))) return undefined;
  if (s.payment === "cad" && s.bank && !collectingOf(s) && linked(s.bank)) return s.bank;
  return s.checklist.find((i) => st.orgs?.[i.owner]?.kind === "bank" && isOpen(i) && linked(i.owner))?.owner;
};
/** A credit's documents back with the seller: the latest set at the importer's bank, returned. */
const creditReturned = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => s.payment === "lc" && !!s.bank
  && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && (x.acts ?? []).at(-1)?.kind === "returned");
/** The seller's collection instruction already says what the bank does with them unpaid (return them, protested or not),
 * and it hasn't instructed otherwise: there is nothing for it to instruct. */
const standingReturn = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => { const x = collectionSet(st, s); const k = x && !unpaidInstruction(x) ? unpaidCalls(s, x) : undefined; return k === "return" || k === "protest"; };

/** The collecting bank advised documents missing or other than listed on the set it holds (URC 522 Art. 12(a)). */
const shortAdvised = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && shortAsked(x));

/**
 * The acts other than sending a document of the checklist (those are rows of the file's own checklist: `docActs`).
 * Names as the trade and its rules name them: UCP 600, URC 522, Incoterms 2020, the carriers' and Kuwait customs' own.
 */
export const ACTS: Act[] = [
  { id: "order.accept", reopens: true, tells: ["broker"], name: renderBi(msg("workflowActs.n1", { d: { docType: "PO" } })), source: "TRADE-FLOWS S2–S3", by: "supplier", asks: "importer", fromRow: true, mail: "order",
    // (a file drawn under an earlier credit is still an order its supplier accepts: policy.ts canAcceptOrder)
    // (declined: no longer the supplier's to accept, the importer decides what comes of the file, its step open; ACT-003)
    stage: "order", done: "order:accepted", due: ["order:open"], when: { late: false } },
  // (exceptions the importer's side asks for, each an act only once asked: the credit amended, the credit cancelled with
  // its beneficiary's agreement; UCP 600 Art. 10)
  { id: "credit.amend", reopens: true, fromRow: true, openByCommand: true, source: "UCP 600 Art. 10(a); SWIFT MT707",
    // (asked by the applicant itself: what it waits on first, before what Sila's checks sent back)
    by: "bank", asks: "importer", askedBy: (_st, s) => s.importer, stage: "credit", doc: "LC", done: "amend:issued", due: ["amend:asked"], when: { payment: ["lc"] }, if: (st, s) => amendmentCycle(st, s) },
  { id: "amendment.answer", reopens: true, fromRow: true, quietOpen: true, source: "UCP 600 Art. 10(c), (f)",
    by: "supplier", asks: "bank", stage: "credit", done: "amend:answered", due: ["amend:issued"], when: { payment: ["lc"] }, if: (st, s) => amendmentCycle(st, s) },
  { id: "cancel.send", afterCancel: true, reopens: true, fromRow: true, quietOpen: true, source: "UCP 600 Art. 10(a); SWIFT MT707 (cancellation)",
    by: "bank", asks: "importer", stage: "credit", done: "cancel:sent", due: ["cancel:asked"], when: { payment: ["lc"] }, if: (_st, s) => !!creditCancelOf(s) },
  { id: "cancel.answer", afterCancel: true, reopens: true, fromRow: true, quietOpen: true, source: "UCP 600 Art. 10(a) (the beneficiary's agreement)",
    by: "supplier", asks: "bank", stage: "credit", done: "cancel:answered", due: ["cancel:sent"], when: { payment: ["lc"] }, if: (_st, s) => !!creditCancelOf(s) },
  { id: "cancel.record", afterCancel: true, reopens: true, fromRow: true, quietOpen: true, source: "UCP 600 Art. 10(a)",
    by: "bank", asks: "importer", stage: "credit", done: "cancel:recorded", due: ["cancel:answered"], when: { payment: ["lc"] }, if: (_st, s) => !!creditCancelOf(s) },
  // (the broker's appointment: the importer's to sign, with the brokerage it chooses or the one the party it left the
  // clearance to names; the brokerage answers it, and takes the shipment. GCC Common Customs Law (Kuwait Law 10/2003)
  // Art. 110 (the owners' authorised representatives and licensed brokers declare) and 111; TRADE-FLOWS S1-S2)
  { id: "broker.name", name: catalogued("workflowActs.t1"), source: "Kuwait customs broker's mandate; TRADE-FLOWS S1 (clearance left to another party)",
    by: "arranger", asks: "importer", stage: "papers", done: "broker:named", fromRow: true, if: (_st, s) => !!clearanceOf(s) },
  { id: "broker.join", name: catalogued("workflowActs.t2"), source: "TRADE-FLOWS S1 (a brokerage invited by e-mail)",
    // (only the brokerage itself registers: the importer waits on it, never takes it over; D626)
    // (the importer invited it: what it asked for itself, waited on first)
    by: "broker", who: (_st, s) => brokerAwaited(s), stays: true, asks: "importer", askedBy: (_st, s) => s.importer, stage: "papers", done: "broker:joined", fromRow: true, quietOpen: true, if: (_st, s) => !!brokerAwaited(s) && !s.broker },
  { id: "broker.appoint", name: catalogued("workflowActs.t3"), source: "GCC Common Customs Law (Kuwait Law 10/2003) Arts. 110–111 (the owners' authorised representatives; the delivery order endorsed to the broker); TRADE-FLOWS S1",
    by: "importer", doc: "MANDATE", stage: "papers", done: "broker:asked|broker:in", due: ["broker:named", "broker:joined"], fromRow: true, quietOpen: true, if: (_st, s) => s.checklist.some((i) => i.type === "MANDATE") },
  { id: "broker.accept", reopens: true, name: catalogued("workflowActs.t4"), source: "Kuwait customs broker's mandate; TRADE-FLOWS S2",
    // (only the brokerage answers for itself: the importer waits on it, never takes it over)
    by: "awaited", stays: true, asks: "importer", stage: "papers", done: "broker:in", due: ["broker:asked"], fromRow: true },
  { id: "credit.apply", fromRow: true, openByCommand: true, name: renderBi(msg("workflowActs.n2", { d: { docType: "LC" } })), source: "UCP 600 Art. 2 (applicant); TRADE-FLOWS P4.2",
    by: "importer", stage: "credit", done: "credit:asked", when: { payment: ["lc"] } },
  { id: "credit.issue", fromRow: true, openByCommand: true, name: renderBi(msg("workflowActs.n3", { d: { docType: "LC" } })), source: "UCP 600 Art. 2, 7 (issuing bank); TRADE-FLOWS P4.4",
    by: "bank", asks: "importer", doc: "LC", stage: "credit", done: "credit:in", when: { payment: ["lc"] } },
  { id: "advance.pay", name: renderBi(msg("workflowActs.n4", { d: { docType: "PROFORMA" } })), source: "TRADE-FLOWS P1.1",
    by: "importer", asks: "supplier", stage: "advance", doc: "SETTLE", done: "advance:said|in:SETTLE", when: { payment: ["advance"], late: false }, fromRow: true, quietOpen: true, if: (_st, s) => advanceFirst(s) },
  { id: "advance.confirm", name: catalogued("workflowActs.t5"), source: "TRADE-FLOWS P1.2–P1.3", fromRow: true, mail: "paid",
    by: "supplier", asks: "importer", stage: "advance", done: "advance:received", when: { payment: ["advance"], late: false }, if: (_st, s) => advanceFirst(s) },
  { id: "collection.bank", fromRow: true, openByCommand: true, tells: ["supplier", "bank"], name: catalogued("workflowActs.t6"), source: "URC 522 Art. 3 (collecting bank)",
    by: "importer", stage: "proforma", done: "bank:named", when: { payment: ["cad"] } },
  // (a bank not on Sila hears of the file from the importer, who sends it the link: the collecting bank takes the
  // collection on there, a bank asked for a document sends it there; until then it knows nothing of the file)
  { id: "bank.link", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t7"), source: "URC 522 Art. 1(c) (the collecting bank's agreement); a bank not on Sila reached as the importer reaches it",
    by: "importer", stage: "proforma", done: "bank:linked", entry: [], when: { payment: BANKS }, if: (st, s) => !!bankToLink(st, s) },
  // (the bank asked for financing with it decides that first: the owner, 3 November, financing at opening)
  { id: "collection.take", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t8"), source: "URC 522 Art. 1(c), 3",
    by: "bank", asks: "supplier", stage: "proforma", done: "bank:taken", due: ["financing:decided"], when: { payment: ["cad"] } },
  { id: "collection.instruct", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t9"), source: "URC 522 Art. 4",
    by: "supplier", stage: "payment", done: "terms:given", due: ["bank:named"], when: { payment: ["cad"] }, inner: true },
  { id: "set.present", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t10"), source: "UCP 600 Art. 2 (presentation); URC 522 Art. 2",
    by: "supplier", receipt: true, tells: ["sellerBank"], stage: "payment", done: "set:sent", due: ["in:bank-docs"], when: { payment: BANKS } },
  { id: "set.originals", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t11"), source: "UCP 600 Art. 14(b); URC 522 Art. 6 (the bank examines or presents the originals it holds)",
    by: "supplier", asks: "bank", stage: "payment", done: "set:originals|bank:received", due: ["set:sent"], when: { payment: BANKS }, if: (st, s) => paperToBank(st, s) },
  { id: "set.receive", fromRow: true, quietOpen: true, tells: ["supplier"], name: catalogued("workflowActs.t12"), source: "UCP 600 Art. 14(b); URC 522 Art. 6",
    by: "bank", stage: "payment", done: "bank:received|bank:paper|originals:held", due: ["set:originals"], when: { payment: BANKS }, if: (st, s) => paperToBank(st, s) },
  { id: "credit.examine", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t13"), source: "UCP 600 Art. 14",
    by: "bank", asks: "supplier", stage: "payment", done: "bank:complying", due: ["originals:held"], exit: ["refusal:returning", "refusal:instructions", "refusal:held", "credit:returned"], when: { payment: ["lc"] } },
  // (refused and held for the applicant's waiver, or the presenter's word: the applicant may waive the discrepancies, and
  // the bank decides on it, taking the documents up or returning them; UCP 600 Art. 16(b), (c)(iii)(a)-(b))
  { id: "waiver.answer", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t14"), source: "UCP 600 Art. 16(b), (c)(iii)(a)-(b)",
    by: "importer", asks: "bank", tells: ["supplier"], stage: "payment", done: "waiver:answered", entry: [], due: ["refusal:held"], fix: true, exit: ["bank:complying", "credit:returned", "set:again"], when: { payment: ["lc"] },
    if: (st, s) => creditHeld(st, s) },
  { id: "credit.decide", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t15"), source: "UCP 600 Art. 16(b), (c)(iii)",
    by: "bank", asks: "importer", stage: "payment", done: "bank:complying|credit:returned", entry: [], due: ["waiver:answered"], exit: ["set:again"], when: { payment: ["lc"] },
    if: (st, s) => creditHeld(st, s) },
  // (refused with notice that it returns them, or that it acts on the presenter's earlier instructions: it does so;
  // UCP 600 Art. 16(c)(iii)(b), (c))
  { id: "credit.return", fromRow: true, name: catalogued("workflowActs.t16"), source: "UCP 600 Art. 16(c)(iii)(b), (c)",
    by: "bank", asks: "supplier", stage: "payment", done: "refusal:acted", entry: [], due: ["refusal:returning|refusal:instructions"], when: { payment: ["lc"] },
    if: (st, s) => creditRefused(st, s) },
  // (returned: the seller corrects what was refused and presents them again while the credit allows, a day left to
  // present; past it the seller's lead says the day passed, act-words.ts presentedLate; UCP 600 Art. 16, 14(c), 6(d)(i))
  { id: "set.again", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t17"), source: "UCP 600 Art. 14(c), 16(c)(iii)(b)",
    by: "supplier", asks: "bank", stage: "payment", done: "set:again", entry: [], due: ["ebl:amended"], fix: true, exit: ["bank:complying"], when: { payment: ["lc"] },
    // (held, and not waived: the seller may cure them meanwhile, presenting corrected ones; UCP 600 Art. 16(c)(iii)(a)-(b))
    if: (st, s, now) => (creditReturned(st, s) || (creditHeld(st, s) && !waivedLive(st, s))) && presentableOn(st, s, now) },
  { id: "credit.advise", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t18"), source: "UCP 600 Art. 7(c), 13; the bank's credit application (reimbursement by the applicant)",
    // (the bank that released the documents without its request, the applicant having settled with it already: past)
    by: "bank", asks: "importer", stage: "payment", done: "bank:advised|bank:released|importer:honoured", entry: ["bank:advised"], due: ["bank:complying"], exit: ["credit:returned"], when: { payment: ["lc"] } },
  { id: "collection.present", fromRow: true, quietOpen: true, tells: ["supplier"], name: catalogued("workflowActs.t19"), source: "URC 522 Art. 5",
    // (presenting a collection is sending the drawee the bank's request: done once the request is in, or the drawee
    // answered the documents put to it; URC 522 Art. 5)
    by: "bank", stage: "payment", done: "bank:advised|importer:honoured|importer:refused|draft:refused", entry: ["bank:advised"], due: ["originals:held"], when: { payment: ["cad"] } },
  // (the collecting bank advised documents missing or other than listed: the seller sends them, the bank records them
  // received; it presents the documents as received meanwhile; URC 522 Art. 12(a))
  { id: "short.send", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t20"), source: "URC 522 Art. 12(a)",
    by: "supplier", asks: "bank", stage: "payment", done: "short:sent", entry: [], due: ["short:advised"], fix: true, exit: ["bank:released", "bank:accepted", "bank:returned", "bank:delivered"], when: { payment: ["cad"] }, if: (st, s) => shortAdvised(st, s) },
  { id: "short.receive", fromRow: true, quietOpen: true, tells: ["supplier"], name: catalogued("workflowActs.t21"), source: "URC 522 Art. 12(a)",
    by: "bank", stage: "payment", done: "short:in", entry: [], due: ["short:sent"], when: { payment: ["cad"] }, if: (st, s) => shortAdvised(st, s) },
  // (the importer's bank not working on Sila holds the documents: settled with in its own system, its release recorded
  // here under the bank's reference; complement the incumbent's system: policy.ts canRecordBankRelease)
  { id: "bank.settle", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t22"), source: "UCP 600 Art. 7, 14; URC 522 Art. 10–11 (in the bank's own system)",
    by: "importer", stage: "payment", done: "bank:released|bank:accepted|importer:honoured", entry: [], when: { payment: BANKS },
    // (once the seller's own documents are all in: the bank releases what was presented to it, nothing still owed)
    if: (st, s) => !!st.orgs && !s.checklist.some((i) => i.owner === s.exporter && isOpen(i)) && bankSettlesOutside({ docs: st.docs, orgs: st.orgs, bankSets: st.bankSets }, s) },
  // (refused, it ends; held on the seller's instruction while the importer may still pay, it is open again: URC 522 Art.
  // 26(c)(iii). Run of 11 December: the file then offered no way back to the bank's request)
  { id: "importer.honour", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t23"), source: "UCP 600 Art. 7, 16; URC 522 Art. 10–11",
    by: "importer", asks: "bank", stage: "payment", done: "importer:honoured", due: ["bank:advised"], exit: ["documents:refused", "bank:returned", "bank:delivered"], when: { payment: BANKS } },
  // (the importer's financing from its bank, asked with the file or later: the bank decides it under its own reference;
  // under Murabaha it buys the goods and sells them to the importer before it releases the documents; AAOIFI Shari'ah
  // Standard No. 8 (Murabaha), the sale after the bank owns the goods)
  { id: "financing.answer", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t24"), source: "The bank's credit decision; AAOIFI Shari'ah Standard No. 8",
    by: "bank", asks: "importer", tells: ["supplier"], stage: "payment", done: "financing:answered", due: ["financing:asked"], when: { payment: BANKS }, if: (_st, s) => !!financingOf(s) },
  // (the importer that holds the documents to send itself: each goes on to the parties that use it, its broker first;
  // there while any waits for it: view.ts releasePlan)
  { id: "documents.sendOn", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t26"), source: "The importer's choice to send its documents on itself (view.ts toRelease)",
    // (the broker waits on it while documents in are held from it (its view marks them), or go on to others than customs
    // or an agency: those alone are no wait of its)
    by: "importer", asks: "broker", asksWhile: (st, s) => { const to = releasePlan({ docs: st.docs, orgs: st.orgs, mandates: st.mandates ?? [] }, s)?.to;
      return s.checklist.some((i) => i.held && i.state !== "needs_correction") || !to?.length || to.some((o) => !isGov(st, o)); },
    // (none once the collection ended unpaid or unaccepted, its documents back with the seller (URC 522 Art. 26): the
    // goods aren't the importer's to clear; run C25, "Send the documents on" over documents returned unaccepted)
    stage: "declaration", done: "docs:sent-on", entry: [], if: (st, s) => !!st.orgs && !overOn(st, s) && sendOnNow(st as never, s, importerHand(s)).length > 0 },
  { id: "documents.release", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t27"), source: "UCP 600 Art. 16; URC 522 Art. 7",
    by: "bank", asks: "importer", tells: ["supplier"], stage: "payment", done: "bank:released|bank:accepted", exit: ["importer:refused", "bank:returned", "bank:delivered"], when: { payment: BANKS }, if: (st, s) => !eblToBanks(st, s) },
  // (refused: the documents unpaid, the draft not accepted, or the accepted draft unpaid at maturity, the bank records it
  // and the seller is told; it holds them for the seller's instruction, or acts on the one its collection instruction gave,
  // and without one in 60 days may return them; the collection over with the documents elsewhere, the sale is off and its
  // importer closes the file: URC 522 Art. 26(c))
  { id: "collection.unpaid", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t28"), source: "URC 522 Art. 26(c)(ii) (advice of non-payment or non-acceptance)",
    by: "bank", asks: "supplier", stage: "payment", done: "unpaid:advised", entry: [], due: ["importer:refused|draft:refused"], exit: ["unpaid:paid"], when: { payment: ["cad"] }, if: (st, s) => unpaidOn(st, s) },
  { id: "unpaid.instruct", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t29"), source: "URC 522 Art. 26(c)(iii)",
    by: "supplier", asks: "bank", stage: "payment", done: "unpaid:instructed|unpaid:held|unpaid:acted", entry: [], due: ["unpaid:advised"], exit: ["bank:returned", "bank:delivered", "unpaid:paid"], when: { payment: ["cad"] },
    if: (st, s) => unpaidOn(st, s) && !standingReturn(st, s) },
  { id: "unpaid.act", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t30"), source: "URC 522 Art. 26(c)(iii)",
    // (the seller's to have done: its instruction, or the one its collection instruction gave; it waits on the bank)
    by: "bank", asks: "supplier", stage: "payment", done: "unpaid:acted", entry: [], due: ["unpaid:to-act|unpaid:instructed"], exit: ["unpaid:paid"], when: { payment: ["cad"] }, if: (st, s) => unpaidOn(st, s) },
  // (the goods consigned to the bank, the documents back with the seller: the seller says where they go, the bank
  // releases them there; URC 522 Art. 10, owner, 13 November)
  // (the goods consigned to a bank that hasn't agreed to them: it declined the collection, or isn't collecting it; the
  // seller has the carrier name another consignee, URC 522 Art. 10(a). Outside Sila: the carrier amends its bill)
  { id: "consignee.change", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t31"), source: "URC 522 Art. 10(a)",
    by: "supplier", stage: "shipping", done: "goods:free", entry: [], fix: true, outside: true, when: { payment: ["cad"] }, if: (_st, s) => !!strayHold(s) },
  { id: "goods.instruct", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t32"), source: "URC 522 Art. 10",
    by: "supplier", asks: "bank", stage: "payment", done: "goods:instructed|goods:free", entry: [], due: ["goods:kept"], when: { payment: ["cad"] }, if: (st, s) => !!bankHoldOf(s) && overOn(st, s) },
  { id: "ebl.issuePaper", reopens: true, fromRow: true, openByCommand: true, name: catalogued("workflowActs.t33"), source: "DCSA eBL 3.0 (switch to paper); Sila's eBL rulebook",
    by: "line", who: (st, s) => eblDocsOf(st, s).map((d) => surrenderAsk(d)).find((x) => x?.why === "paper")?.to, askedBy: (st, s) => eblDocsOf(st, s).map((d) => surrenderAsk(d)).find((x) => x?.why === "paper")?.by,
    stage: "shipping", done: "ebl:paper|ebl:none", entry: [], due: ["ebl:paper-asked"],
    if: (st, s) => eblDocsOf(st, s).some((d) => surrenderAsk(d)?.why === "paper") },
  // (a paper bill sent back for correction once its originals were out: whoever holds the full set sends it back to the
  // issuer, which issues the corrected bill against it; the carrier's practice, Maritime Commercial Law Art. 176(3); Hague Rules Art. III(3))
  { id: "originals.return", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t34"), source: "Maritime Commercial Law Art. 176(3); Hague Rules Art. III(3); the carrier's practice: a corrected bill against the full set returned",
    by: "importer", who: (_st, s) => originalsBackFrom(s), stage: "shipping", done: "originals:back", entry: [], if: (_st, s) => !!originalsToReturn(s) },
  { id: "file.close", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t35"), source: "URC 522 Art. 26 (the collection ended unpaid); the sale off between its parties",
    by: "importer", stage: "payment", done: "cancelled", entry: [], due: ["collection:ended", "ebl:none"], when: { payment: ["cad"] }, if: (st, s) => overOn(st, s) },
  // (the collection over with an eBL still live: its holder ends it, the seller with its documents back, or the bank that
  // released them to a party not on Sila, asking the line for paper originals in its place; policy.ts eblLive). Asked,
  // it waits on the line (ebl.issuePaper), no longer the holder's to take.
  { id: "ebl.toPaper", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t36"), source: "DCSA eBL 3.0 (switch to paper); Sila's eBL rulebook",
    by: "supplier", who: (st, s) => eblHolderOf(eblLive(st, s)), stage: "payment", done: "ebl:none", entry: [], due: ["collection:over"], when: { payment: ["cad"] }, if: (st, s) => overOn(st, s) && eblLive(st, s)?.ebl?.state === "active" },
  // (a draft not accepted has no maturity to pay at: both end on the drawee's refusal to accept; URC 522 Art. 7, 26(c)(iii))
  { id: "draft.pay", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t37"), source: "URC 522 Art. 6, 11",
    // (its name says when: "at maturity once the draft falls due" said it twice, manual run 24, 1 December)
    by: "importer", asks: "bank", stage: "payment", done: "draft:paid|bank:paid", due: ["bank:accepted", "maturing"], exit: ["draft:refused", "draft:unaccepted", "bank:returned"], when: { payment: ["cad"], collection: ["da"] }, saysWhen: true },
  { id: "draft.record", fromRow: true, quietOpen: true, tells: ["supplier"], name: catalogued("workflowActs.t38"), source: "URC 522 Art. 16",
    by: "bank", stage: "payment", done: "bank:paid", due: ["matured"], exit: ["draft:refused", "draft:held", "draft:unaccepted", "bank:returned"], when: { payment: ["cad"], collection: ["da"] } },
  { id: "proceeds.remit", fromRow: true, quietOpen: true, name: catalogued("workflowActs.t39"), source: "URC 522 Art. 16",
    by: "bank", asks: "supplier", stage: "payment", done: "bank:remitted", exit: ["bank:returned", "delivered:free"], when: { payment: ["cad"] } },
  // (the originals that go to the importer direct, by courier or with the truck: the bills, and the certificates on paper)
  // the goods taken against the importer's bank's shipping guarantee: once the bank releases the original bills, one is
  // handed to the carrier's agent, which gives the guarantee back; the importer returns it to its bank, which cancels it
  // there and its liability under it ends (bills.ts guaranteeStage; policy.ts canReturnGuarantee, canCancelGuarantee)
  { id: "guarantee.handIn", tells: ["bank"], name: renderBi(msg("workflowActs.n5", { d: { docType: "BL" } })), source: "The carriers' practice: a shipping guarantee (letter of indemnity) stands until an original bill is handed in",
    by: "importer", asks: "agent", stage: "arrival", done: "guarantee:handedIn", entry: [], due: ["guarantee:free"], outside: true, recorded: true, fromRow: true, if: (_st, s) => !!guaranteeOf(s) },
  { id: "guarantee.toBank", afterCancel: true, fromRow: true, quietOpen: true, owed: true, name: catalogued("workflowActs.t40"), source: "The banks' practice: the guarantee returned to its issuer, cancelled",
    by: "importer", stage: "arrival", done: "guarantee:returned", entry: [], due: ["guarantee:handedIn"], outside: true, if: (_st, s) => !!guaranteeOf(s) },
  { id: "guarantee.cancel", afterCancel: true, fromRow: true, quietOpen: true, name: catalogued("workflowActs.t41"), source: "The banks' practice: its liability under the guarantee ends once it is back",
    by: "bank", who: (_st, s) => guaranteeBank(s), stage: "arrival", done: "guarantee:cancelled", entry: [], due: ["guarantee:returned"],
    if: (st, s) => !!guaranteeOf(s) && !!guaranteeBank(s) && !!st.orgs && bankJoined({ orgs: st.orgs, requests: st.requests ?? [], bankSets: st.bankSets, docs: st.docs }, s, guaranteeBank(s)!) },
  { id: "originals.send", source: "Maritime Commercial Law Art. 176(3); Hague Rules Art. III(3); TRADE-FLOWS P1.4; originals.ts originalsOwed",
    // (no longer awaited once customs released the goods: what they were for is past; unless the goods went against a
    // shipping guarantee, which stands until an original is handed in for it: audit t3-02)
    by: "supplier", who: (st, s) => originalsOwed(st, s)?.from, asks: "importer", tells: ["broker"], stage: "shipping", done: "originals:sent|bill:in", exit: ["originals:moot"], fromRow: true, quietOpen: true, tellsByLink: true,
    // (under an eUCP credit the presentation is electronic: no courier step for the seller, the paper going to the importer
    // direct; owner, 5 Nov)
    if: (st, s) => originalsOwed(st, s)?.how !== undefined && originalsOwed(st, s)?.how !== "bank" && !(s.payment === "lc" && eucp(st, s)) },
  { id: "originals.receive", source: "TRADE-FLOWS P1.4–P1.5 (handed in for the delivery order)",
    by: "importer", tells: ["broker"], stage: "shipping", done: "bill:in", due: ["originals:sent"], exit: ["originals:moot"], fromRow: true, if: (st, s) => (!!originalsOwed(st, s)?.bills || !!originalsOwed(st, s)?.certs.length) && originalsOwed(st, s)?.how !== "bank" && !throughBanks(s) },
  { id: "carriage.book", fromRow: true, source: "Incoterms 2020 B4 (the buyer contracts the carriage under E and F terms); TRADE-FLOWS S5",
    // (booked once the goods may be loaded: the deal struck, and under a credit or an advance the credit in or the money
    // received; the owner's runs: the forwarder waits for the proforma, then the payment or the credit)
    by: "booking", stage: "shipping", done: "loaded|in:transport", entry: ["loaded"], when: { books: ["buyer"] }, outside: true },
  // (an eBL the seller's carriage brings: the seller names the line that issues it in Sila)
  { id: "line.name", fromRow: true, quietOpen: true, source: "Incoterms 2020 A6 (the seller provides the transport document, or under F rules the usual proof of delivery); DCSA eBL 3.0 (the carrier issues)",
    by: "supplier", asks: "importer", stage: "shipping", done: "bill:issuer", entry: ["asked:seller-docs"], if: (st, s) => issuingInSila(st, s) && (billRow(s)?.owner === s.exporter || (!!s.line && billRow(s)?.owner === s.line)) },
  // (an eBL is issued only between companies Sila has verified: the issuer before it drafts, the shipper before the issue;
  // the company gives its papers, Sila's reviewer verifies them)
  { id: "issuer.verify", fromRow: true, quietOpen: true, source: "Sila's eBL rulebook (verified parties); DCSA eBL 3.0 (platform participants)",
    by: "issuer", stage: "shipping", done: "issuer:verified", due: ["bill:issuer", "issuer:reached"], inner: true, if: (st, s) => issuingInSila(st, s) },
  { id: "shipper.verify", fromRow: true, quietOpen: true, source: "Sila's eBL rulebook (verified parties); DCSA eBL 3.0 (platform participants)",
    // (the shipper's once its shipping documents are asked: paid in advance, after the payment, never before the proforma
    // the buyer pays against; run C10. Or once the draft it approved waits on it to be issued, whatever else is still open:
    // the line is told it waits on that, D461)
    by: "shipper", stage: "shipping", done: "shipper:verified", due: ["asked:seller-docs|bill:approved"], inner: true, if: (st, s) => issuingInSila(st, s) },
  // (drafted once the sale stands: the importer's forwarder is asked for it after the deal, as for an uploaded bill)
  { id: "bl.draft", source: "DCSA eBL 3.0 (draft); the carrier's practice: the draft goes to the shipper before issue",
    by: "issuer", asks: "shipper", stage: "shipping", done: "bill:checking", due: ["bill:issuer", "issuer:verified"], entry: ["bill:checking", "asked:transport@forwarder"], inner: true, fromRow: true, if: (st, s) => !!draftBill(s) || issuingInSila(st, s) },
  { id: "bl.check", source: "DCSA eBL 3.0 (approve the draft); UCP 600 Art. 14 (what the bill must state)",
    by: "shipper", asks: "issuer", stage: "shipping", done: "bill:approved", due: ["bill:checking"], inner: true, fromRow: true, if: (_st, s) => !!draftBill(s) },
  // (the eBL issued once the goods are on board, from its approved draft: DCSA's ISSUED)
  // (its holder asked the issuer to amend the bill issued, the bank having refused it: the issuer amends and reissues it,
  // the holder keeping it; DCSA eBL 3.0 (amendment). An exception item: there while the amendment is asked. A change a
  // party asked of the bill its step finished, as paper in its place is: CI release run 442, the importer sending the eBL
  // back for correction)
  { id: "bl.amend", reopens: true, fromRow: true, openByCommand: true, source: "DCSA eBL 3.0 (amendment to an issued eBL); Maritime Commercial Law Art. 176(3); Hague Rules Art. III(3)",
    by: "issuer", asks: "supplier", stage: "shipping", done: "ebl:amended", entry: [], if: (_st, s) => billAmendAsked(s) },
  // (a credit's eBL refused and returned: its holder, the seller, asks its issuer to amend it before presenting again; the
  // eBL rulebook 11.3, the bank no longer holding it)
  { id: "ebl.amendAsk", fromRow: true, openByCommand: true, name: catalogued("workflowActs.t42"), source: "Sila's eBL rulebook 11.3; DCSA eBL 3.0 (amendment); UCP 600 Art. 16(c)(iii)(b)",
    by: "supplier", stage: "payment", done: "bill:amend-asked", entry: [], fix: true, when: { payment: ["lc"] }, if: (st, s) => !!eblToAmend(st, s) },
  // (issued once the goods are on board: the carrier knows when, so it may take it up ahead of the planned sailing, told
  // when; with no sailing planned, Sila doesn't hold it at all, as an uploaded transport document)
  { id: "bl.issue", tells: ["broker", "supplier", "issuer", "agent"], source: "DCSA eBL 3.0 (issue); Maritime Commercial Law Arts. 176(3), 182 (the shipped bill on demand); Hague Rules Art. III(3), (7)",
    by: "issuer", asks: "shipper", stage: "shipping", doc: "BL", done: "in:transport", due: ["bill:approved", "loaded", "shipper:verified"], early: true, fromRow: true, quietOpen: true, if: (st, s) => issuingInSila(st, s) },
  // (the company holding the eBL, to pass it on, is registered on Sila and verified: its verification put on hold after the
  // issue, or the eBL reaching it on its link, that comes first; R22b, R22e)
  { id: "holder.verify", fromRow: true, quietOpen: true, source: "Sila's eBL rulebook (verified parties); DCSA eBL 3.0 (platform participants); Law 20/2014 Art. 9, 11",
    by: "supplier", who: (st, s) => eblPasser(st, s), stage: "shipping", done: "holder:verified", inner: true, if: (st, s) => !!eblPasser(st, s) },
  // (an eBL passes only between companies Sila has verified: a bank new to Sila has its account opened by Sila's team first)
  { id: "bank.account", fromRow: true, openByCommand: true, source: "Sila's eBL rulebook (verified parties); DCSA eBL 3.0 (platform participants)",
    by: "bank", who: (_st, s) => s.sellerBank ?? s.bank, stage: "payment", done: "bank:verified", outside: true, when: { payment: BANKS },
    if: (st, s) => !!(s.sellerBank ?? s.bank) && (eblOnFile(st, s) || eblInSila(s)) },
  // (presented through the seller's own bank: the eBL reaches it first, and it passes the eBL on to the importer's bank
  // with the documents it remits; URC 522 Art. 3, 6)
  { id: "ebl.forward", fromRow: true, openByCommand: true, tells: ["supplier"], source: "DCSA eBL 3.0 (transfer of title); URC 522 Art. 3, 6; UCP 600 Art. 7(c)",
    by: "sellerBank", asks: "bank", stage: "payment", done: "ebl:to-bank|originals:held", due: ["ebl:to-seller-bank"], when: { payment: BANKS }, exit: ["ebl:paper", "credit:returned"],
    if: (st, s) => !!s.sellerBank && s.sellerBank !== s.bank && (eblOnFile(st, s) || eblInSila(s)) },
  { id: "ebl.pass", fromRow: true, openByCommand: true, source: "DCSA eBL 3.0 (transfer of title); UCP 600 Art. 14; URC 522 Art. 6",
    by: "supplier", asks: "bank", stage: "payment", done: "ebl:to-bank|ebl:to-seller-bank|originals:held", due: ["set:sent", "bank:verified", "holder:verified"], when: { payment: BANKS }, exit: ["ebl:paper", "credit:returned", "ebl:away"], if: (st, s) => eblOnFile(st, s) || eblInSila(s) },
  // (the title to the importer: from its bank once the documents are taken up, a bank's release under an eBL; else from
  // the seller itself, as the sale has it)
  { id: "ebl.release", fromRow: true, openByCommand: true, tells: ["broker", "supplier", "issuer", "agent"], source: "DCSA eBL 3.0 (transfer of title); UCP 600 Art. 16; URC 522 Art. 7",
    by: "bank", asks: "importer", stage: "payment", done: "ebl:with-importer", entry: ["bank:released|bank:accepted"], due: ["ebl:to-bank"], when: { payment: BANKS }, exit: ["ebl:paper", "credit:returned", "collection:over"], if: (st, s) => eblOnFile(st, s) || eblInSila(s) },
  { id: "ebl.give", tells: ["broker", "issuer", "agent"], source: "DCSA eBL 3.0 (transfer of title); the sale contract",
    by: "supplier", asks: "importer", stage: "shipping", done: "ebl:with-importer", due: ["in:transport", "holder:verified"], when: { payment: OUTSIDE_BANKS }, exit: ["ebl:paper", "ebl:away"], fromRow: true, quietOpen: true, if: (st, s) => eblOnFile(st, s) || eblInSila(s) },
  // (never once the documents went back to the seller with the eBL: the buyer holds no title to surrender)
  { id: "ebl.surrender", tells: ["broker", "supplier", "issuer"], source: "DCSA eBL 3.0 (surrender for delivery)",
    by: "importer", asks: "agent", stage: "arrival", done: "ebl:surrendering", due: ["ebl:with-importer", "arrived"], exit: ["ebl:paper", "credit:returned", "collection:over"], fromRow: true, quietOpen: true, if: (st, s) => eblOnFile(st, s) || eblInSila(s) },
  { id: "ebl.accept", tells: ["broker", "supplier", "issuer"], source: "DCSA eBL 3.0 (surrender accepted)",
    // (answered by the one it was surrendered to: the agent named then, though it has since declined the delivery order)
    by: "agent", who: (st, s) => eblDocsOf(st, s).map((d) => surrenderAsk(d)).find((x) => !!x && x.why !== "paper")?.to ?? s.agent, asks: "importer",
    askedBy: (st, s) => eblDocsOf(st, s).map((d) => surrenderAsk(d)).find((x) => !!x && x.why !== "paper")?.by, stage: "arrival", done: "ebl:surrendered", due: ["ebl:surrendering"], exit: ["ebl:paper", "credit:returned", "collection:over"], fromRow: true, if: (st, s) => (eblOnFile(st, s) || eblInSila(s)) && !fromCarrier(st, s) },
  // (an eBL from the carrier's own platform is surrendered there and answered there: no one on Sila accepts it, so its
  // holder records the carrier's acceptance under the carrier's reference; audit R3-1-019)
  { id: "ebl.acceptRecord", tells: ["broker", "supplier", "issuer"], source: "DCSA eBL 3.0 (surrender accepted); the carrier's own system",
    by: "importer", stage: "arrival", done: "ebl:surrendered", due: ["ebl:surrendering"], exit: ["ebl:paper", "credit:returned", "collection:over"], fromRow: true, if: (st, s) => fromCarrier(st, s) },
  // (goods consigned to the importer's bank, by air or road: released by it once the documents are, URC 522 Art. 10)
  { id: "goods.release", fromRow: true, openByCommand: true, source: "URC 522 Art. 10 (goods consigned to the bank); the bank's release to the importer",
    by: "bank", asks: "importer", tells: ["agent"], stage: "arrival", done: "goods:free", due: ["bank:released|bank:accepted|goods:to-release"], if: (_st, s) => !!bankHoldOf(s) },
  { id: "do.collect", fromRow: true, quietOpen: true, name: renderBi(msg("workflowActs.n6", { d: { docType: "DO" } })), source: "the carrier's agent's counter: the consignee's side settles the charges and, against a bill of lading, hands in an original; TRADE-FLOWS S13",
    by: "clearing", stage: "arrival", done: "in:DO", when: { mode: ["sea", "air"] }, outside: true, onSila: "agent" },
  { id: "declaration.prepare", fromRow: true, quietOpen: true, name: renderBi(msg("workflowActs.n7", { d: { docType: "DECL" } })), source: "Kuwait customs (MicroClear); TRADE-FLOWS S14",
    by: "broker", asks: "importer", stage: "declaration", done: "decl:draft", due: ["docs:ready"], optional: true, inner: true },
  // (customs reviews the file it was sent before the goods arrive, at its own choice: the importer and its broker are told)
  { id: "customs.review", tells: ["importer", "broker"], name: catalogued("workflowActs.t43"), source: "Kuwait customs pre-arrival processing; WCO SAFE Framework (advance information)",
    by: "customs", stage: "arrival", done: "customs:reviewed", optional: true, if: (_st, s) => atCustoms(s), fromRow: true },
  { id: "declaration.approve", tells: ["customs"], name: renderBi(msg("workflowActs.n8", { d: { docType: "DECL" } })), source: "Kuwait customs (MicroClear); TRADE-FLOWS S14; CCL Art. 48 (the approvals the declaration needs)",
    by: "broker", stage: "declaration", done: "decl:approved", due: ["in:approvals", "goods:free", "sheet:clear", "docs:with-broker", "in:declared", "broker:licensed"], fromRow: true, quietOpen: true },
  { id: "release.record", tells: ["broker", "customs"], name: catalogued("workflowActs.t44"), source: "Kuwait customs (MicroClear release)",
    // (marked once the declaration is filed in the customs system, its number on the file: never before it is in customs'
    // hands; the owner, 5 December, audit PRC-01; filed.test)
    by: "importer", stage: "declaration", done: "goods:released", due: ["decl:filed"], fromRow: true, quietOpen: true, saysWhen: true },
  { id: "declaration.file", tells: ["customs"], name: catalogued("workflowActs.t45"), source: "Kuwait customs (MicroClear); TRADE-FLOWS S14",
    // (customs released the goods: the filing is past, whether or not its number was recorded; arrival)
    by: "broker", stage: "declaration", done: "decl:filed", due: ["broker:licensed"], exit: ["goods:released"], fromRow: true, quietOpen: true },
];

/** A company that acts on the file in Sila: a member, one sent a link for it, or a bank that has worked on it here. */
// (never one Sila removed, struck off or registered twice: it acts on nothing; the walks, 16 December: a removed
// supplier's collection instructions open for it)
const reachableOn = (st: Pick<State, "orgs" | "requests" | "bankSets" | "docs">, org: string, s: Shipment) => !st.orgs[org]?.removed && (!!st.orgs[org]?.member || st.requests.some((r) => r.to === org && r.shipment === s.id)
  || (st.orgs[org]?.kind === "bank" && bankJoined(st, s, org)));

/** The company in a role on the file (the broker the file waits for counts as its broker). */
export function orgIn(s: Shipment, role: Role): string | undefined {
  switch (role) {
    // (where the importer isn't on Sila, the broker that opened the file for it does its part)
    case "importer": return importerHand(s);
    // (customs, once the file is shared with it)
    case "customs": return atCustoms(s) ? CUSTOMS : undefined;
    case "supplier": return s.exporter;
    case "broker": return s.broker ?? brokerAwaited(s);
    // (the brokerage the file waits for, asked to take it on: a new one where the importer changes its broker)
    case "awaited": return brokerAwaited(s) ?? s.broker;
    // (the party the importer left the clearance to, which names the brokerage)
    case "arranger": return clearanceParty(s);
    // (a company with no other part on the file: its rows name it)
    case "other": return undefined;
    case "forwarder": return s.forwarder;
    case "line": return s.line;
    case "agent": return s.agent;
    case "bank": return s.bank;
    case "sellerBank": return s.sellerBank;
    // (whoever clears the goods: the broker, else the importer)
    case "clearing": return s.broker ?? s.importer;
    // (whoever books the carriage under E and F terms: the importer's forwarder, else the importer; Incoterms 2020 B4)
    case "booking": return s.forwarder && s.forwarder !== s.line ? s.forwarder : importerHand(s);
    // (the bill drafted in Sila: its issuer, the line or a forwarder for its house bill, and the shipper who checks it)
    case "issuer": return billIssuerOnFile(s);
    case "shipper": return billShipper(s) ?? s.exporter;
  }
}

/** The company that asks for an act on this file: by its role, or a further supplier's deal's other side (the supplier
 * is paid, the importer told its money arrived). */
export const askerOf = (s: Shipment, act: Act) => act.deal ? (act.by === "importer" ? act.deal : s.importer) : act.asks ? orgIn(s, act.asks) : undefined;

/** Paid in advance, each further supplier's own deal (audit SCN-007): the importer pays it against its proforma, and it
 * confirms its money arrived; the first supplier's two acts, done for its deal. */
export function dealActs(s: Pick<Shipment, "payment" | "exporter" | "advances" | "importer">): Act[] {
  const pay = ACTS.find((a) => a.id === "advance.pay")!, confirm = ACTS.find((a) => a.id === "advance.confirm")!;
  return Object.keys(s.advances ?? {}).filter((o) => !!ownDeal(s, o)).flatMap((o) => [
    { ...pay, deal: o, done: `deal:paid@${o}`, due: [`deal:proforma@${o}`], when: undefined, if: undefined },
    { ...confirm, deal: o, who: () => o, done: `deal:received@${o}`, due: [`deal:paid@${o}`], when: undefined, if: undefined },
  ]);
}

/** The file's eBL issued in Sila: an eBL file whose eBL didn't come from elsewhere (another platform, the carrier's own
 * system, attached), where Sila's own issuing has no part. */
const issuingInSila = (st: Pick<State, "docs">, s: Shipment) => eblInSila(s) && (!!draftBill(s) || !eblDocsOf(st, s).length);
/** The credit's amendment asked of its bank, or issued (the trace's amend:asked). */
const amendmentCycle = (st: Pick<State, "docs">, s: Shipment) => s.checklist.some((i) => i.type === "LC" && !!amendmentAsked(i)) || s.docs.some((d) => st.docs[d]?.type === "LC" && !!amendmentOf(st.docs[d]));

/** The events a checklist row's sending is held to in the trade's order: its own, and those of the set it belongs to. */
function rowEvents(s: Shipment, i: ChecklistItem): string[] {
  // (a further supplier's proforma, or the importer's transfer to it: its own deal's, outside the first supplier's order)
  const deal = rowDeal(s, i);
  if (deal) return [`deal:${i.type === "PROFORMA" ? "proforma" : "paid"}@${deal}`];
  const transport = CARRIAGE_TYPES.includes(i.type as never);
  const seller = i.owner === s.exporter && i.type !== "PROFORMA" && !BEFORE_PAYMENT.includes(i.type) && !transport;
  return [`in:${i.type}`, ...(seller ? ["in:seller-docs", "asked:seller-docs"] : []), ...(transport ? ["in:transport", "asked:transport@forwarder"] : [])];
}

/** One act as it stands on a file: done, open (all it waits for has happened), or waiting (on these events). */
/** `offline`: the one who should do it isn't on Sila, so the one who asked for it does it outside and records it (the broker
 * collects the delivery order from an agent not on Sila, and uploads it). */
// (unseen: what a company's act waits on that the reader's view doesn't hold, a document of the same company's it doesn't
// read, as the supplier's proforma before its invoice to the broker)
/** `doer`: the company the trade gives the act to, where it works off Sila and the act passed to whoever asked for it
 * (`org`, who chases it): the step list names the doer, never the party chasing it (audit run 2 t3-10) */
export type ActNow = { act: Act; org?: string; doer?: string; row?: string; state: "done" | "open" | "waiting"; on: string[]; offline?: true; unseen?: string };
/** The acts on a file, with the events that have happened on it. */
/** `before`: what must happen before an event by the trade's order, from the orders that hold on the file read once for
 * all its acts (a file's choices, its Incoterms rule among them, parsed again at every step of the waiting tree made a
 * broker's desk of 625 files take ten seconds: audit run 2 t8-01) */
export type Acts = ActNow[] & { events?: Set<string>; before?: (events: string[]) => string[] };

/**
 * The acts of the file's checklist: each row is its sender's act, asked for by whoever asked for the row
 * (the importer's side, for what the law or the deal calls for). Rows held by customs or an agency are theirs, not a
 * party's act.
 */
/** An act whose notices go from its row (`fromRow`), and a document's sending; a request for documents and who sends one
 * in another's place ("asks", "named", act-words.ts actNotices), not yet. */
export const fromRow = (id: string) => id.startsWith("send.") || !!ACTS.find((a) => a.id === id)?.fromRow;

export function docActs(s: Shipment): Act[] {
  const roleOf = (org: string): Role | undefined => org === s.exporter || s.suppliers?.includes(org) ? "supplier" : importerSeat(s, org) ? "importer"
    : org === s.forwarder ? "forwarder" : org === s.agent ? "agent" : org === s.line ? "line" : org === s.bank ? "bank" : org === s.broker ? "broker" : undefined;
  // (what follows the declaration, an agency's release or a land pre-clearance, is done in other systems: never an act here)
  // (a company asked for a document that has no other part on the file, an inspection company: its row is its act too)
  // (nor a document good to add whose use ended with the release: engine.ts servedOut)
  return s.checklist.filter((i) => gateOf(i) !== "release" && !fromFiling(i) && !servedOut(i, s)).map((i) => ({
    id: `send.${i.key}`, source: "the file's checklist", by: roleOf(i.owner) ?? "other", doc: i.type as DocType,
    // (who asks for it: whoever asked for the row; the delivery order, the consignee's side, its broker where it has one)
    // (the transport document, whoever books the carriage: the seller under C and D terms, else the buyer; Incoterms 2020 A4/B4)
    asks: (i.asker && roleOf(i.asker)) || (AGENT_ISSUES.includes(i.type) && (s.broker || brokerAwaited(s)) ? "broker"
      : CARRIAGE_TYPES.includes(i.type as never) && sellerCarries(s.incoterm) ? "supplier" : "importer"),
    stage: stepOfRow(s, i), done: `in:${i.type}`, ...(CARRIAGE_TYPES.includes(i.type as never) && !draftBill(s) ? { early: true as const } : {}),
    ...(rowDue(s, i).length ? { due: rowDue(s, i) } : {}) }));
}

/**
 * What a checklist row's sending is expected after, beyond the trade's order: the forwarder's freight invoice with the
 * transport document it bills; the bill drafted in Sila
 * once its shipper approved the draft.
 */
function rowDue(s: Shipment, i: ChecklistItem): string[] {
  // (paid in advance, a further supplier makes and ships once its own money arrived: all but what comes before its
  // payment; audit SCN-007)
  if (ownDeal(s, i.owner) && !BEFORE_PAYMENT.includes(i.type) && !rowDeal(s, i)) return [`deal:received@${i.owner}`];
  if (i.type === "FREIGHT") return ["in:transport"];
  // (the draft is drawn last, on the shipping documents' figures and date: asked once the transport document is in;
  // manual run 24, 1 December: "Send your bill of exchange" while the bill of lading was still to come from the line)
  if (i.type === "BOE") return ["in:transport"];
  // (a paper bill sent back once its originals were out: corrected against the full set, which comes back first)
  if (i.type === "BL" && originalsToReturn(s)) return ["originals:back"];
  // (issued at the port on the goods' arrival: the master's report on live animals, the temperature record; engine.ts ON_ARRIVAL)
  if (ON_ARRIVAL.includes(i.type) && i.type !== "DO") return ["arrived"];
  // (the delivery order: issued once the goods arrive, against the transport document; procedure.ts submitBlockers)
  // (and, the goods consigned to a bank, once it releases them; URC 522 Art. 10)
  if (i.type === "DO") return ["in:transport", "arrived", "goods:free"];
  // (made from another document: the KUCAS certificate from the inspection report, the food release from the health
  // certificate, the phytosanitary certificate to the import permit's conditions; engine.ts MADE_FROM)
  const from = MADE_FROM[i.type];
  if (from && s.checklist.some((x) => x.type === from)) return [`in:${from}`];
  // (under one multimodal bill, the declaration where the goods first enter the GCC follows them there; GCC Common
  // Customs Law Arts. 69-73)
  if (i.type === "ENTRYDECL" && s.multimodal && s.mode === "land") return ["in:transport", "loaded"];
  if (CARRIAGE_TYPES.includes(i.type as never) && draftBill(s)) return ["bill:approved"];
  return [];
}

/** The file's steps, in the order the step list shows them (process.ts StepKey). */
/** (the broker's papers come just before the declaration they are for; the permits a credit waits for, right after the proforma) */
export const STAGES: StepKey[] = ["order", "proforma", "credit", "advance", "supplier", "asked", "approvals", "shipping", "payment", "arrival", "papers", "declaration"];
export const stagesOf = (s: Shipment): StepKey[] => permitsFirst(s).length ? ["order", "proforma", "approvals", ...STAGES.filter((k) => !["order", "proforma", "approvals"].includes(k))] : STAGES;
const at = (s: Shipment, k: StepKey) => stagesOf(s).indexOf(k);
const byStage = (s: Shipment, acts: ActNow[]) => (x: ActNow, y: ActNow) => at(s, stepOfAct(acts, x)) - at(s, stepOfAct(acts, y));

const placed = new WeakMap<ActNow[], Map<ActNow, StepKey>>();
/**
 * The step an act falls in on this file: the step its done event falls in by the rule that places every event and orders
 * the steps (process.ts stepOfEvent), among the file's own steps; the act's own step only where that rule places none.
 * One rule, so an act can't come in a step the file has already finished: the bank's link, sent once the bank is named,
 * fell in the order's step by the act's own and opened it again once the credit was asked (demo runs, 10 December); the
 * documents sent on fell in the broker's (R1-12).
 */
export function stepOfAct(acts: ActNow[], a: ActNow): StepKey {
  let m = placed.get(acts);
  if (!m) {
    const steps = [...new Set(acts.map((x) => x.act.stage))].map((key) => ({ key, items: [] }));
    m = new Map(acts.map((x) => [x, x.act.done.split("|").map((e) => stepOfEvent(e, steps)).find((k): k is StepKey => !!k) ?? x.act.stage]));
    placed.set(acts, m);
  }
  return m.get(a) ?? a.act.stage;
}


/** The events that come with time, and the step each comes in: the goods loaded, arrived, an accepted draft falling due
 * (within a week, when paying it becomes the drawee's step; and at maturity). */
export const TIMES: Record<string, StepKey> = { loaded: "shipping", arrived: "arrival", maturing: "payment", matured: "payment" };

/** Whether an event (or one of "a|b") has happened. */
const has = (ev: Set<string>, e: string) => e.split("|").some((x) => ev.has(x));

/** What must happen before an event, by the trade's order for this file (ORDERS that hold for its choices). */
export function before(s: Shipment, events: string[]): string[] {
  return beforeIn(ORDERS.filter((o) => holds(o, choicesOf(s))), events);
}
/** The same, from the orders that hold on the file, read once for all its acts (audit SC-03). */
const beforeIn = (held: typeof ORDERS, events: string[]): string[] =>
  [...new Set(held.filter((o) => events.some((e) => e.split("|").includes(o.does) || o.does.split("|").some((d) => e === d))).flatMap((o) => o.after))];
/** The same as beforeIn, the orders indexed once by the events they're for (each act of a file asks it: audit SC-03). */
function beforeOf(held: typeof ORDERS): (events: string[]) => string[] {
  const whole = new Map<string, number[]>(), part = new Map<string, number[]>();
  const add = (m: Map<string, number[]>, k: string, i: number) => { const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); };
  held.forEach((o, i) => { add(whole, o.does, i); for (const d of o.does.split("|")) add(part, d, i); });
  return (events) => {
    const hit = new Set<number>();
    for (const e of events) {
      for (const i of part.get(e) ?? []) hit.add(i);
      for (const x of e.split("|")) for (const i of whole.get(x) ?? []) hit.add(i);
    }
    return [...new Set([...hit].sort((a, b) => a - b).flatMap((i) => held[i].after))];
  };
}
/** The same for a file's acts: the orders that hold on it read when first asked, then kept with the acts. */
const beforeOn = (s: Shipment): ((events: string[]) => string[]) => {
  let f: ((events: string[]) => string[]) | undefined;
  return (events) => (f ??= beforeOf(ORDERS.filter((o) => holds(o, choicesOf(s)))))(events);
};
/** What must happen before these events on the file the acts are of: by the orders kept with them, else read now. */
const beforeBy = (s: Shipment, acts: Acts, events: string[]) => (acts.before ? acts.before(events) : before(s, events));
/** Each file's requests, the state's list read once while one view is made (audit SC-03). */
let byFile: WeakMap<object, Map<string, State["requests"]>> | undefined;
function requestsOf(all: Pick<State, "requests">, file: string): State["requests"] {
  if (!byFile) return all.requests.filter((r) => r.shipment === file);
  let m = byFile.get(all.requests);
  if (!m) {
    m = new Map();
    for (const r of all.requests) { const l = m.get(r.shipment); if (l) l.push(r); else m.set(r.shipment, [r]); }
    byFile.set(all.requests, m);
  }
  return m.get(file) ?? [];
}

/** Every act on the file as it stands now. */
/**
 * While one view is made (view.ts viewFor, synchronous, nothing changing meanwhile): each file's acts worked out once,
 * for the same file, state and moment, not again for its steps; outside it nothing is kept (audit SC-03).
 */
let once: WeakMap<Shipment, { k: unknown[]; acts: Acts }> | undefined;
/** the same for the acts a view carries, by what it carries of them */
let onceSeen: WeakMap<ActsSeen, { s: Shipment; acts: Acts }> | undefined;
/** and each company's lead on a file, by the file's acts (leadAct reads nothing else the acts aren't kept by) */
let leads: WeakMap<Acts, Map<string, Lead>> | undefined;
/** and what else a screen's reading works out for a file that no language or card changes (readOnce), by whom it was for */
let worked: WeakMap<object, Map<string, { by: object; v: unknown }>> | undefined;
/** What one view keeps while it is made: each file's acts, each file's requests, each company's lead on each file, and
 * what else was worked out for a file once. */
export type ActsKept = { once: NonNullable<typeof once>; byFile: NonNullable<typeof byFile>; seen: NonNullable<typeof onceSeen>; leads: NonNullable<typeof leads>; worked: NonNullable<typeof worked> };
export const actsKept = (): ActsKept => ({ once: new WeakMap(), byFile: new WeakMap(), seen: new WeakMap(), leads: new WeakMap(), worked: new WeakMap() });
/** `f` with what `kept` holds (a view made in parts keeps its acts across them: view.ts viewForPaced). */
export function actsWith<T>(kept: ActsKept, f: () => T): T {
  const was = once, wasBy = byFile, wasSeen = onceSeen, wasLeads = leads, wasWorked = worked;
  once = kept.once; byFile = kept.byFile; onceSeen = kept.seen; leads = kept.leads; worked = kept.worked;
  try { return f(); } finally { once = was; byFile = wasBy; onceSeen = wasSeen; leads = wasLeads; worked = wasWorked; }
}
/**
 * What `f` works out for the file `on`, for `by` (the reader, or the state it reads), under `name`: once while a screen
 * reads (actsRead), the same answer for every language and card that asks it; outside one, worked out each time.
 */
export function readOnce<T>(on: object, by: object, name: string, f: () => T): T {
  if (!worked) return f();
  let m = worked.get(on);
  if (!m) worked.set(on, (m = new Map()));
  const k = m.get(name);
  if (k && k.by === by) return k.v as T;
  const v = f();
  m.set(name, { by, v });
  return v;
}
export const actsOnce = <T>(f: () => T): T => actsWith(actsKept(), f);
/**
 * A screen's reading of many files (a desk, a list, a file's plan in both languages), synchronous and changing nothing:
 * each file's acts and each company's lead on it worked out once for all of it, in the one kept already where `f` runs
 * inside another (audit run 2 t8-01: the desk worked each file's lead out six times over, for its languages and cards).
 */
export const actsRead = <T>(f: () => T): T => (once ? f() : actsOnce(f));
export function actsNow(all: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number): Acts {
  // (a company's view of the file: the acts the server worked out on the whole of it)
  const seen = actsSeenOf(s);
  if (seen) {
    const kept = onceSeen?.get(seen);
    if (kept && kept.s === s) return kept.acts;
    const acts = fromSeen(s, seen);
    onceSeen?.set(seen, { s, acts });
    return acts;
  }
  const k = [all.requests, all.notices, all.bankSets, all.docs, all.orgs, now], hit = once?.get(s);
  if (hit && hit.k.every((x, i) => x === k[i])) return hit.acts;
  const acts = actsNowOf(all, s, now);
  once?.set(s, { k, acts });
  return acts;
}
function actsNowOf(all: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number): Acts {
  // (the file's own requests, narrowed once: each act read them among every file's, for each file a desk's state carries:
  // audit SC-03; every use below is the file's own)
  const st = { ...all, requests: requestsOf(all, s.id) };
  const ev = observe(st, s, now), c = choicesOf(s);
  // (the orders that hold on the file, read once for all its acts: audit SC-03)
  const held = ORDERS.filter((o) => holds(o, c)), beforeAct = beforeOf(held);
  const rows = new Map(s.checklist.map((i) => [`send.${i.key}`, i]));
  const acting = (r: Role) => { const o = orgIn(s, r); return !!o && (!st.orgs[o] || reachableOn(st, o, s)); };
  const plan = ACTS.filter((a) => (!a.when || holds({ id: a.id, step: "", does: a.done, after: [], when: a.when, why: "", rule: "" }, c)) && (!a.onSila || acting(a.onSila)) && (!a.if || a.if(st, s, now)));
  // (a checklist row for a document one of these acts produces is that act, not a second one: the credit's row is its issue)
  const made = new Set(plan.map((a) => a.doc).filter(Boolean));
  const list: ActNow[] = [...plan, ...(advanceFirst(s) ? dealActs(s) : []), ...docActs(s).filter((a) => !made.has(a.doc))].map((act) => {
    const row = rows.get(act.id);
    const after = [...beforeAct(row ? rowEvents(s, row) : act.entry ?? act.done.split("|")), ...(act.due ?? [])];
    const on = after.filter((e) => !has(ev, e));
    // (a row is done once its document is in and nothing is asked of it again: one sent back for correction is open)
    const done = row ? !isOpen(row) : has(ev, act.done);
    // (an act taken up before its time waits for nothing else but the time: it is open, and done once the time has come)
    const early = !!act.early && on.length > 0 && on.every((e) => !!TIMES[e] && beforeAct([e]).every((x) => has(ev, x)));
    // (a company not on Sila, and not asked by a link either, does nothing in Sila: its act falls to whoever asked for it)
    // (a row is sent by the company it was asked of by link where that isn't its owner, else by its sender)
    // (asked of it by the row's owner, or the importer's broker for the importer: a request to the party that owed it before
    // it passed to another, the seller asked for its documents before it named the line for its bill, is not)
    const askedOf = row ? st.requests.find((r) => r.shipment === s.id && requestOpen(r) && r.keys.includes(row.key) && r.to !== row.owner
      && (r.from === row.owner || (row.owner === s.importer && r.from === s.broker)))?.to : undefined;
    const by = row ? askedOf ?? rowSender(s, row) : act.who?.(st, s) ?? orgIn(s, act.by), off = !!by && !!st.orgs[by] && !reachableOn(st, by, s);
    const asker = askerOf(s, act);
    // (a document sent back is corrected whenever its sender can: what came before it in the order was passed when it was
    // first sent; owner-answers 9. Not a paper bill whose originals were out: its correction waits for the full set to
    // come back, its own due, rowDue)
    const back = !!row && sentBack(row) && !on.includes("originals:back");
    // (a supplier that declined the order sends nothing on it, as its rule holds (policy.ts declinedOrder): its rows wait on
    // the order, whatever else asked for them; the importer settles it with another supplier)
    const declined = !!row && !done && by === s.exporter && orderAnswer(s) === "declined";
    const waits = declined ? [...on, "order:accepted"] : on;
    // (a cancelled file asks nothing more of anyone but what ends what it started outside it (afterCancel): its other acts
    // stay where its steps stood, never open, as their rules refuse them and no lead names them; the ACTS_OUT probe and
    // the walks, 16 December: the seller's invoice, bill and insurance, its collection instructions and the importer's
    // credit application open after the file was cancelled)
    // (and the act of a company Sila removed waits, where no one asked for it to take it in its place: the importer names
    // another company first)
    // (a collection over with the documents back with the seller, or released to another party: the goods aren't the
    // importer's to clear, so its permits and declaration wait as a cancelled file's do, until the bank releases them to
    // it after all (URC 522 Art. 26; audit ws3-16: "Send the import permit" and "Approve the declaration" led after it))
    const over = has(ev, "collection:over") && !(holdReleased(s) && !holdReleased(s)!.to) && !act.afterCancel && CLEARANCE_SIDE.includes(act.by) && ["papers", "approvals", "asked", "declaration", "arrival"].includes(act.stage);
    const ended = !done && ((has(ev, "cancelled") && !act.afterCancel) || over || (!!by && !!st.orgs[by]?.removed && !(asker && !act.stays)));
    return { act, org: off && asker && !act.stays ? asker : by, ...(off && asker && !act.stays && by ? { doer: by } : {}), row: row?.key, state: done ? "done" as const : (on.length && !early && !back) || declined || ended ? "waiting" as const : "open" as const, on: waits, ...((off && asker) || act.outside ? { offline: true as const } : {}) };
  }).filter((a) => a.state === "done" || !a.act.exit?.some((e) => has(ev, e)));
  return Object.assign(list, { events: ev, before: beforeAct });
}

/** The acts a view carries for the file (view.ts actsSeenBy), if it carries them. */
export const actsSeenOf = (s: Pick<Shipment, "actsSeen">) => s.actsSeen;

/** Who acts for the goods' clearance: the importer, its broker, the brokerage it awaits and whoever arranges the
 * clearance for it. A collection over with the documents elsewhere ends what each of them was asked (audit ws3-16, t4-13:
 * the brokerage awaited still had "Accept" once the documents went back to the seller). */
const CLEARANCE_SIDE: readonly Role[] = ["importer", "broker", "awaited", "arranger"];

/** The acts on a file worked out on the whole of it, as a viewer may read them: who does an act left out where `knows`
 * says the viewer may not know it (a company its view doesn't name, a bank's dealings with the parties to the sale). */
export function actsSeenBy(st: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number, knows: (org: string, act: Act) => boolean): ActsSeen {
  const acts = actsNow(st, s, now);
  // (what a view carries is the file's own records alone, the same read whole or a file at a time: never an event worked
  // out from the viewer's own notices, which a file read alone doesn't load; no act waits on it. CI release run 399, the
  // broker's file merged against its whole read)
  return { events: [...acts.events ?? []].filter((e) => !VIEWER_EVENTS.includes(e)), acts: acts.map((a) => ({ id: a.act.id, ...(a.act.deal ? { deal: a.act.deal } : {}), ...(a.row ? { row: a.row } : {}), ...(a.org && knows(a.org, a.act) ? { org: a.org } : {}), ...(a.doer && knows(a.doer, a.act) ? { doer: a.doer } : {}), state: a.state, on: a.on, ...(a.offline ? { offline: true as const } : {}) })) };
}
/** Events worked out from what a viewer's own lists hold (its notices), not the file's records. */
const VIEWER_EVENTS = ["told:ready"];
/** The steps of a file that are the sale's and its banks' to know: its credit, its advance, its payment. */
export const MONEY_STAGES: StepKey[] = ["credit", "advance", "payment"];

/** The acts a view carries, each with its row of the table. */
function fromSeen(s: Shipment, seen: ActsSeen): Acts {
  const table = new Map([...ACTS, ...docActs(s)].map((a) => [a.id, a]));
  const deals = dealActs(s);
  const list: ActNow[] = seen.acts.flatMap((x) => { const act = x.deal ? deals.find((a) => a.id === x.id && a.deal === x.deal) : table.get(x.id); return act ? [{ act, ...(x.org ? { org: x.org } : {}), ...(x.doer ? { doer: x.doer } : {}), ...(x.row ? { row: x.row } : {}), state: x.state, on: x.on, ...(x.offline ? { offline: true as const } : {}) }] : []; });
  return Object.assign(list, { events: new Set(seen.events), before: beforeOn(s) });
}

/**
 * The acts that produce an event, still to be done: the act whose `done` it is, or, for an event that stands for a set of
 * documents (all the seller's shipping documents, the transport document, a document type), the sending of each of them.
 */
export function producers(s: Shipment, acts: ActNow[], e: string): ActNow[] {
  const pending = acts.filter((a) => a.state !== "done");
  const own = pending.filter((a) => !a.row && a.act.done.split("|").some((d) => e.split("|").includes(d)));
  if (own.length) return own;
  // (a row the file no longer has, as acts from before a change that took it off are read against the file after it: none)
  const rows = pending.filter((a) => !!a.row).map((a) => ({ a, i: s.checklist.find((x) => x.key === a.row) })).filter((x): x is { a: ActNow; i: ChecklistItem } => !!x.i);
  const transport = (t: string) => CARRIAGE_TYPES.includes(t as never);
  const seller = (i: ChecklistItem) => i.owner === s.exporter && i.type !== "PROFORMA" && !BEFORE_PAYMENT.includes(i.type) && !transport(i.type);
  return rows.filter(({ i }) => e.split("|").some((x) => x === `in:${i.type}` || (x.startsWith("deal:") && rowEvents(s, i).includes(x)) || (x === "in:seller-docs" && seller(i)) || (x === "in:transport" && transport(i.type))
    || (x === "docs:ready" && i.type !== "DO") || (x === "in:approvals" && approvalBefore(i))
    // (the permits the goods need before they ship, which the credit's application waits on: the supplier waits on the
    // importer's permit through the credit, never on nothing; run C16, N197, its lead read "Send your commercial invoice")
    || (x === "in:permits-first" && permitsFirst(s).some((p) => p.key === i.key))
    // (the documents for the bank, each still to come or to correct; those the declaration is made from, one back with its
    // sender for correction: what it waits on)
    || (x === "in:bank-docs" && (seller(i) || transport(i.type))) || (x === "sheet:clear" && sentBack(i) && SHEET_TYPES.includes(i.type))
    || (x === "in:declared" && (SHEET_TYPES.includes(i.type) || i.type === "FREIGHT")))).map(({ a }) => a).sort(byStage(s, acts));
}

/** An approval the declaration needs: one due before the goods are released is the release's, after it. */
export const approvalBefore = (i: ChecklistItem) => isApproval(i.type) && i.due !== "before_release";

/** Where a blocker stands in the file's order: an act by its stage, a time by the stage it comes in. */
// (a time ranks after the acts of its step: someone acting comes before the date it waits for)
const rank = (s: Shipment, acts: ActNow[], x: ActNow | { time: string } | undefined) => !x ? 99 : "time" in x ? at(s, TIMES[x.time]) + 0.5 : at(s, stepOfAct(acts, x));

/**
 * What a waiting act waits on first: of everything it waits for, the open act (or the time) the file reaches first, by
 * whoever does it, followed back through the chain of what has to happen before. Sila's own steps (asking a party for
 * its documents) are followed to what they wait on in turn.
 */
export function waitsOn(s: Shipment, acts: Acts, a: ActNow, seen = new Set<string>(), held = false): ActNow | { time: string } | undefined {
  if (a.state === "open") return a;
  const happened = (x: string) => !!acts.events && has(acts.events, x);
  // (an act waiting only for a time, everything before that time done: the act itself, due once the time comes; who
  // waits on it waits for its doer, as for the bill of lading the carrier issues once the goods are loaded)
  if (a.on.length && a.on.every((e) => !!TIMES[e] && beforeBy(s, acts, [e]).every(happened))) return a;
  const found: (ActNow | { time: string })[] = [];
  // (a document the act itself waits on, not the trade's order behind it (held), that this view holds no row for: the act
  // itself, waiting on it)
  let unseen: string | undefined;
  for (const e of a.on) {
    if (!held && /^in:[A-Z]+$/.test(e) && !happened(e) && !producers(s, acts, e).length && !s.checklist.some((i) => `in:${i.type}` === e)) unseen ??= e.slice(3);
    if (seen.has(e)) continue;
    seen.add(e);
    // (a time the trade's order holds back, as the goods loaded only once the deal stands: what it waits on first)
    if (TIMES[e]) {
      const held = beforeBy(s, acts, [e]).filter((x) => !seen.has(x) && !happened(x));
      const r = held.length ? waitsOn(s, acts, { ...a, state: "waiting", on: held }, seen, true) : undefined;
      found.push(r ?? { time: e });
      continue;
    }
    for (const p of producers(s, acts, e)) { const r = waitsOn(s, acts, p, seen); if (r) found.push(r); }
    // (an event no act produces: Sila's own, as asking for the documents; what it waits for, in turn)
    const deeper = beforeBy(s, acts, [e]).filter((x) => !seen.has(x) && !happened(x));
    if (deeper.length) { const r = waitsOn(s, acts, { ...a, state: "waiting", on: deeper }, seen, true); if (r) found.push(r); }
  }
  return found.sort((x, y) => rank(s, acts, x) - rank(s, acts, y))[0] ?? (unseen && a.org ? { ...a, unseen } : undefined);
}

/** The act a waiting act waits on directly: what produces the first thing it lacks (the delivery order, for approving). */
export function nextNeed(s: Shipment, acts: Acts, a: ActNow): ActNow | { time: string } | undefined {
  for (const e of a.on) { if (TIMES[e]) return { time: e }; const p = producers(s, acts, e)[0]; if (p) return p; }
  return undefined;
}

/**
 * A company's lead on the file, from the acts alone: its own open act, the earliest in the file's order; else, of what
 * it has yet to do and what it asked others for, the act or time that comes first in the file's order, and who does it;
 * else nothing left for it. One chain for every party: two parties waiting on the same thing are told the same thing.
 */
export type Lead = { tone: "do"; act: ActNow } | { tone: "wait"; act: ActNow; on: ActNow | { time: string } | undefined; need: ActNow | { time: string } | undefined } | { tone: "done"; finished: boolean };
export function leadAct(st: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number, org: string): Lead {
  const all = actsNow(st, s, now);
  // (once for the file's acts while a screen reads many: actsRead)
  if (!leads) return leadOf(st, s, now, org, all);
  let m = leads.get(all);
  if (!m) leads.set(all, (m = new Map()));
  let lead = m.get(org);
  if (!lead) m.set(org, (lead = leadOf(st, s, now, org, all)));
  return lead;
}
function leadOf(st: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number, org: string, all: Acts): Lead {
  // (a file cancelled: nothing more is asked of anyone on it)
  if (all.events?.has("cancelled")) return { tone: "done", finished: true };
  // (while the credit's cancellation the importer asked stands unanswered, its acts are the file's only ones: the
  // beneficiary answers it, the bank sends and records it, and nobody is asked to ship or send documents under a credit
  // being cancelled with the beneficiary's agreement; UCP 600 Art. 10(a), round 2 FC-113)
  const acts: Acts = creditCancelOf(s) && !cancelOutcome(s) ? Object.assign(all.filter((a) => a.act.id.startsWith("cancel.")), { events: all.events, before: all.before }) : all;
  const mine = acts.filter((a) => a.org === org && a.state !== "done" && !a.act.optional).sort(byStage(s, acts));
  // (of its open acts, one taken in Sila before one taken outside it: the draft eBL before the booking it runs beside;
  // then by urgency, as a worklist orders its items (Pega's urgency, by SLA): what is asked of it now before a document
  // due later, documents by their due day; the draft eBL to check before the insurance certificate due after loading)
  // (a file opened once the goods had shipped: its proforma is for the record, after what the shipment needs)
  // (a document overdue first, whatever else is open: the importer's permit past its day before recording the bills in;
  // manual run 7, M105)
  // (a row needed now is due today, as the list says it: engine.ts dueNow, audit run 2 t3-09)
  const due = (a: ActNow) => { const row = a.row ? s.checklist.find((i) => i.key === a.row) : undefined, at = row ? dueNow(s, row, now) : undefined;
    // (a document customs or an agency asked for leads the party's documents: it holds the file's review; manual run M5)
    return !row ? "1" : fromQuestion(row) ? "0" : row.type === "PROFORMA" && openedShipped(s) ? "4" : at && Date.parse(at) < now ? `0${at}` : at ? `2${at}` : "3"; };
  // (a fix first: something on the file is wrong, as the goods consigned to a bank that declined them)
  // (then what it can do now before what it may take up ahead of a time, as the booking before the bill issued once
  // the goods are loaded)
  const timed = (a: ActNow) => a.on.some((e) => !!TIMES[e]);
  // (documents due alike in the trade's order: the commercial invoice before the packing list; invoice-first, SF-26-01052)
  const rowOrder = (x: ActNow, y: ActNow) => { const a = x.row ? s.checklist.find((i) => i.key === x.row) : undefined, b = y.row ? s.checklist.find((i) => i.key === y.row) : undefined;
    return a && b ? byDueAt(s, now)(a, b) : 0; };
  // (a document sent back to it is a fix too: correcting it comes before what it sends anew; owner-answers 9)
  const fixes = (a: ActNow) => !!a.act.fix || (!!a.row && sentBack(s.checklist.find((i) => i.key === a.row)));
  const open = mine.filter((a) => a.state === "open").sort((x, y) => Number(!fixes(x)) - Number(!fixes(y)) || Number(timed(x)) - Number(timed(y)) || Number(!!x.offline) - Number(!!y.offline) || due(x).localeCompare(due(y)) || rowOrder(x, y))[0];
  // (what it asked for: by its role, or an exception it asked for itself, which it waits on first)
  const own = (a: ActNow) => !!a.act.askedBy && a.act.askedBy(st, s) === org;
  const asks = (a: ActNow) => !!askerOf(s, a.act) && askerOf(s, a.act) === org && (!a.act.asksWhile || a.act.asksWhile(st, s));
  // (another's act that brings what its own act brings is that act seen from the other side, never a wait of its own: the
  // agent issuing the delivery order the broker collects at its counter; prepare-before-arrival)
  const same = (a: ActNow) => mine.some((m) => m.act.done === a.act.done);
  const asked = acts.filter((a) => a.state !== "done" && !a.act.optional && a.org !== org && (asks(a) || own(a)) && !same(a));
  // (a wait whose blocker isn't found ranks as the act itself)
  // (then a wait on another acting now before one on a time to come: the broker waits on the importer sending the
  // documents on, not on the goods arriving for its delivery order; card-names, manual run 1)
  const later = (w: { a: ActNow; on: ActNow | { time: string } | undefined }) => { const x = w.on ?? w.a; return "time" in x || (x.state !== "open" && x.on.length > 0 && x.on.every((e) => !!TIMES[e])); };
  // (its own act outside Sila, not yet due, after the act in Sila that waits on it: the broker approves the declaration
  // once the delivery order arrives, and collects the order at the counter only once the goods are in)
  // (another's document sent back after what it is yet to send: the correction is said by what it asked for, dated, with
  // what to correct; waiting-asks)
  const back = (w: { a: ActNow }) => w.a.org !== org && !!w.a.row && sentBack(s.checklist.find((i) => i.key === w.a.row));
  const outside = (w: { a: ActNow }) => !!w.a.offline && w.a.org === org && w.a.state === "waiting" && w.a.on.some((e) => !!TIMES[e])
    && mine.some((m) => m !== w.a && !m.offline && w.a.act.done.split("|").some((d) => m.on.includes(d)));
  const waits = () => [...mine.filter((a) => a !== open), ...asked].map((a) => ({ a, on: waitsOn(s, acts, a) })).sort((x, y) => Number(own(y.a)) - Number(own(x.a)) || Number(back(x)) - Number(back(y)) || Number(outside(x)) - Number(outside(y)) || Number(later(x)) - Number(later(y)) || rank(s, acts, x.on ?? x.a) - rank(s, acts, y.on ?? y.a) || byStage(s, acts)(x.a, y.a));
  // (its own act only due once a time comes, the delivery order once the goods arrive, while another acts now on what it
  // waits for: that wait leads, the act it takes up later follows; the broker waits on the importer sending the documents
  // on before the goods arrive, card-names, manual run 1)
  const early = (a: ActNow) => { const row = a.row ? s.checklist.find((i) => i.key === a.row) : undefined; return !row || !isActionable(row, s, now); };
  const current = open && timed(open) && !open.act.fix && early(open) ? waits().find((w) => !!w.on && !("time" in w.on) && w.on.state === "open" && !!w.on.org && w.on.org !== org) : undefined;
  if (current) return { tone: "wait", act: current.a, on: current.on, need: nextNeed(s, acts, current.a) };
  if (open) return { tone: "do", act: open };
  const ws = waits();
  if (ws.length) return { tone: "wait", act: ws[0].a, on: ws[0].on, need: nextNeed(s, acts, ws[0].a) };
  // (nothing of its own left on the file, nor anything it asked for: its part is done)
  return { tone: "done", finished: !acts.some((a) => a.state !== "done" && (a.org === org || asks(a))) };
}

/** One step of the file as the step list shows it: its acts, and where it stands (done, now: an act open, upcoming). */
export type StepNow = { key: StepKey; state: "done" | "now" | "upcoming"; acts: ActNow[] };

/**
 * The file's steps, drawn from the acts: every party reads the same list, where the file stands and who acts now; its
 * own lead is the act of the list that is its own, or the one it waits on.
 */
export function stepsNow(st: Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">, s: Shipment, now: number): StepNow[] {
  // (an act a party may take, never waited on, puts its step under way when it is open, and never holds it)
  const all = actsNow(st, s, now), acts = all.filter((a) => !a.act.optional);
  return stagesOf(s).map((key) => ({ key, acts: acts.filter((a) => stepOfAct(all, a) === key), may: all.filter((a) => a.act.optional && stepOfAct(all, a) === key) })).filter((x) => x.acts.length)
    // (a step is under way from its first act open or done until its last is done, as a stage in Pega's case life cycle)
    .map(({ key, acts: xs, may }) => ({ key, acts: xs, state: xs.every((a) => a.state === "done") ? "done" as const
      // (an order the supplier declined: under way, the importer's to settle with another supplier; its act waits, ACT-003)
      : [...xs, ...may].some((a) => a.state !== "waiting") || (key === "order" && orderAnswer(s) === "declined") ? "now" as const : "upcoming" as const }));
}
