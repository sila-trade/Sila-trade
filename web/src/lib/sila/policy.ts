import { agencyScope, deskActsFor, forAgency, previewDesk } from "./agency";
import { isHome } from "./home";
import { lastDayOf, advancePending, adviceDue, dealRow, ownDeal, awaitingOriginals, creditConfirmed, creditOf, docsWithBank, eucp, importerAsk, nextActs, proformaPending, shortDue, shortOwed, unpaidInstruction, unpaidInstructionKind } from "./bank";
import { GCC, DOC_GROUPS, POSTS, postTakes, hasAgent, insuranceUnanswered, PAPER_TYPES, papersFor, sellerCarries, TRANSPORT_ITEMS, billRow, billOfTitle, transportRow } from "./catalog";
import { LIBRARY } from "./library";
import { lineOf } from "./tariff";
import { kwGoodsIn, releaseToConfirm, importerSeat, amendmentWaiting, importerSide, paperOf, askedOnly, askersOf, beingPrepared, billsOut, collectingOf, customsReview, customsSide, declarationOf, declStage, docOf, exemptible, filedInCustoms, fileParties, suppliersOf, goodsOriginOf, handable, handedBy, hasArrived, isAsk, isClosed, shipped, isDeclared, isDone, isOpen, isReleased, namedParties, orderBill, orderOf, owedBy, paperBills, partiesOf, priceDecision, reachedCustomsAt, releaseOf, sharedWithCustoms, strangersOn } from "./engine";
import { afterFilingOn, clock, inSandbox } from "./env";
import { kwDay } from "../format";
import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";
import { eblReady } from "./kyb";
import { certsToBank, originalsOwed, originalsSentBy } from "./originals";
import { billAmendAsked, billAmendingDoc, billIssuer, billShipper, originalsBackFrom, originalsReceived, originalsSending, originalsSentOut, eblActedBy, eblActive, straightEblHeldBy, eblFile, eblHolderOf, eblOnFile, eblOnRegister, eblParties, deliveredOnGuarantee, guaranteeBank, guaranteeOut, guaranteeStage, holdsActiveEbl, isEbl, issuedBillDoc, titleWithImporter } from "./bills";
import { isAdmin, isLicensed, silaOwner, permsOf } from "./roles";
import type { BankSet, ChecklistItem, Doc, DocType, DutyBasis, JoinAsk, JoinLink, Org, Payment, Perm, Person, Shipment, State, Verification, Ws } from "./types";
import { customsDeclined } from "./declared";
import { financeable, importerItself, OUTSIDE_BANKS, throughBanks } from "./types";
import { bankAtWork, clientOffSila, bankSpace, CUSTOMS, docsOn, needsDoc, releasePlan, seesDoc, sentFromFile, getsLater, usersOf } from "./view";
import { addedPoint, keptByImporter, amendmentAsked, askerOpened, brokerAskOpen, docIn, fromQuestion, refusingBank, replacedIn, requestOpened, rowAskedBy, rowDoc, rowDocId, rowSharedWith, sentBack, toAskOf, toSend, stillToCome } from "./rows";
import { brokerAskedOn, brokerAwaited, clearanceNaming, namedBroker, clearanceOf, clearanceParty, cancelledBy, closedByRemoval, closedIdle, filedNumber, isCancelled, lastActed, openedShipped, orderAnswer, orderAnswered, orderChange, sentOutOfView } from "./stage";
import { actsOf, advanceReceivedOf, advanceSentOf, adviceOf, bankDeclined, bankHoldOf, bankReleaseOf, bankSettledAt, cancelAccepted, cancelAnswer, cancelOutcome, cancelSent, collectingAnswer, collectionAnsweredBy, creditCancelled, creditCancelOf, financingAnswer, financingGranted, financingKind, financingOf, holdingBank, holdReleased, inBankSet, instructionOf, paperInOf, presentedOn, receivedOf, replacementOf, setOriginalsSent } from "./money";
import { catalogued } from "./catalogued";
import { accountOf, opensAndPays, refundAsked } from "./billing";

/** A party in the trade chain outside the importer's side and the government: a supplier, forwarder, line, agent or bank. */
export const inChain = (st: Pick<State, "orgs">, org: string) => {
  const o = st.orgs[org];
  return !!o && !(o.kind === "broker" || o.kind === "customs" || o.kind === "agency" || o.kind === "operator" || (o.kind === "trading" && o.profile === "importer"));
};
/**
 * Works from request links: a party in the chain with no account on Sila. Once it claims one, what it is asked goes to
 * its desk, with an e-mail saying what is asked, and no more links. A bank acts on a file through its exchange space,
 * account or not.
 */
export const byLink = (st: Pick<State, "orgs">, org: string) => inChain(st, org) && (!st.orgs[org].member || st.orgs[org].kind === "bank");

/**
 * Who may do what (research/22 §4). Every action in the store checks these before it changes anything, the screens
 * use the same rules to offer an action, and the backend enforces the same table on every request. An actor is a
 * person acting for their company (or, at customs, for their post).
 */
export type Actor = { org: string; person: string };
type St = Pick<State, "orgs" | "people" | "mandates" | "docs">;
/** and the banks' sets, where the party sees them (a view says which documents are in one where it doesn't) */
type StB = St & Partial<Pick<State, "bankSets">>;
const TRANSPORT_TYPES: DocType[] = [...DOC_GROUPS.sea, ...DOC_GROUPS.air, ...DOC_GROUPS.road];

const kind = (st: St, a: Actor) => st.orgs[a.org]?.kind;
const person = (st: Pick<St, "people">, a: Actor) => {
  const p = st.people[a.person];
  return p && p.org === a.org && !p.left ? p : undefined;
};

/** The file's importer or its broker records what follows the declaration, once it is filed (ending.ts). */
/**
 * A transport document covering several invoices: the importer, its broker or the supplier adds the next invoice (with
 * its packing list) while the declaration isn't approved yet.
 */
/** Still with the bank: the documents not released yet. */
const notReleased = (s: Shipment) => !bankSettledAt(s) && !bankReleaseOf(s) && !holdReleased(s);
/** The importer asks its bank to finance the goods, or changes or withdraws it, while the bank hasn't granted it. */
/**
 * The financing is chosen once, with the file's set-up, and stays fixed (the owner, 3 November): the importer picks it on
 * the payment screen as it opens the file. On a file its broker opened for it (a broker doesn't choose the client's
 * financing) the importer chooses it once, before the supplier has answered the order: Murabaha has the bank buy the goods,
 * which it can't once they are bought.
 */
export const canAskFinancing = (st: St, s: Shipment, a: Actor) => !isCancelled(s) && !isClosed(s) && importerSeat(s, a.org) && !!person(st, a)
  && financeable(s) && notReleased(s) && !financingOf(s) && s.createdBy !== s.importer && !orderAnswer(s);
/** The bank's decision on it: by the bank itself, or by the importer from the bank's letter, under the bank's reference. */
export const canAnswerFinancing = (st: St, s: Shipment, a: Actor) => !isCancelled(s) && !!financingOf(s) && !financingAnswer(s) && !!s.bank && notReleased(s)
  && !!person(st, a) && (a.org === s.bank || importerSeat(s, a.org));
/**
 * Under Murabaha, the goods arrived before the original bills and the importer took delivery against the bank's shipping
 * guarantee, as the bank's agent: the bank holds them through its agent until it releases the documents, its sale to the
 * importer concluded in its own system before the importer uses or sells them (AAOIFI Shari'ah Standard No. 8, 3/1/3; the
 * owner, 3 November). Sila records no sale: the bank's one step is passing the documents (the owner, audit 228 KTF-14).
 */
export const collectedForBank = (s: Shipment) => financingKind(s) === "murabaha" && !!financingGranted(s) && notReleased(s) && deliveredOnGuarantee(s);

/**
 * The importer or its broker adds another supplier's invoice to the file: goods bought from several suppliers, loaded
 * together. Not under a credit or a collection (one beneficiary, one drawer), and before the declaration is approved.
 */
/**
 * A further health certificate for goods its first doesn't cover (a mixed food consignment: the meat's from the
 * veterinary authority, the grain's from the agriculture one; audit 228 KRL-01): by the importer's side, while the file
 * is prepared, where it asks one. One nobody sent yet can be taken off again.
 */
/** a further document of its type: a health certificate for goods the first doesn't cover, or a road consignment note
 * for the next lorry, one note per vehicle (audit 228 KRL-01, KRL-06) */
export const canAddCertificate = (st: St, a: Actor, s: Shipment, type: AddedAgain = "HEALTH") => !isCancelled(s) && !isClosed(s) && beingPrepared(s)
  && onImporterSide(s, a.org) && !!person(st, a) && s.checklist.some((i) => i.type === type && !i.also);
/** the documents a file can take more of, beside the first: see canAddCertificate */
export const ADDED_AGAIN = ["HEALTH", "CMR"] as const;
export type AddedAgain = (typeof ADDED_AGAIN)[number];
export const canAddSupplier = (st: St, a: Actor, s: Shipment) => !isCancelled(s) && !isClosed(s) && beingPrepared(s)
  && onImporterSide(s, a.org) && !!person(st, a) && !!s.exporter && OUTSIDE_BANKS.includes(s.payment as Payment);
/**
 * What the importer may have another supplier send: a certificate its goods need (a conformity, health or analysis
 * certificate, an inspection), or the weight certificate. Not an invoice's own papers, which each supplier sends with its
 * invoice, nor what covers the whole shipment (the transport document, the insurance), the file's supplier's.
 */
export const senderChoosable = (s: Shipment, it: ChecklistItem) => !it.part && !fromQuestion(it) && stillToCome(it)
  // (a certificate of origin among them: each supplier's goods have their own origin, audit CR9-003)
  && [s.exporter, ...(s.suppliers ?? [])].includes(it.owner) && (CERTIFICATES.has(it.type) || it.type === "WEIGHT" || it.type === "COO");
/** The suppliers that may send a certificate: those whose goods are made where the goods it certifies are (a chamber or
 * an authority certifies the goods of its own country: a Saudi maker sends no certificate for Chinese lamps); a weight
 * certificate, of the whole load, any of them */
export const sendersOf = (s: Shipment, it: ChecklistItem) =>
  suppliersOf(s).filter((o) => o === it.owner || it.type === "WEIGHT" || goodsOriginOf(s, o) === goodsOriginOf(s, it.owner));
const CERTIFICATES = new Set(LIBRARY.filter((e) => e.family === "certificates").map((e) => e.type));
/** With several suppliers on the file, the importer or its broker says which of them sends a document still to send. */
export const canChooseSender = (st: St, a: Actor, s: Shipment) => !isCancelled(s) && !isClosed(s) && onImporterSide(s, a.org) && !!person(st, a) && (s.suppliers?.length ?? 0) > 0;
export const canAddInvoice = (st: St, a: Actor, s: Shipment) => !isCancelled(s) && !isClosed(s) && beingPrepared(s)
  && [s.importer, s.broker, s.exporter].includes(a.org) && (!!person(st, a) || a.org === s.exporter);
/** An added invoice taken off: by the importer's side, or by the supplier its own (never another supplier's: engine.ts
 * strangersOn), while nothing is sent for it (actions.ts dropInvoice). */
export const canDropInvoice = (st: St, a: Actor, s: Shipment, part: number) => canAddInvoice(st, a, s)
  && (a.org !== s.exporter || s.checklist.filter((i) => i.part === part).every((i) => i.owner === a.org));
export const canRecordStep = (st: St, a: Actor, s: Shipment) => afterFilingOn() && declStage(s) !== "approved" && isDeclaredState(s) && !isCancelled(s) && !!person(st, a) && (importerSeat(s, a.org) || a.org === s.broker);
const isDeclaredState = (s: Shipment) => filedInCustoms(s);

/** The head of an agency's desk: an admin of the agency. */

/** Sila's own staff. */
export const isSila = (st: St, a: Actor) => kind(st, a) === "operator" && !!person(st, a);
/** Someone at Sila holding a permission (roles.ts permsOf): what each of Sila's own acts asks of whoever takes it. */
export const staffCan = (st: St, a: Actor, perm: Perm) => isSila(st, a) && permsOf(person(st, a), kind(st, a)).includes(perm);
/**
 * Changes a seat at Sila (adds it, sets its permissions, removes it): someone holding "admins", for someone else, never
 * the owner, and never a seat holding a permission they don't hold themselves (no one gives or takes more than they
 * hold: the owner, 5 December).
 */
export const changesSilaSeat = (st: St, a: Actor, personId: string) => {
  const p = st.people[personId];
  if (!staffCan(st, a, "admins") || !p || p.left || p.org !== a.org || personId === a.person || p.owner) return false;
  const mine = permsOf(person(st, a), kind(st, a));
  return permsOf(p, kind(st, a)).every((x) => mine.includes(x));
};
/** Someone else's seat, never one's own: nobody changes their own access (the same at every company). */
export const othersSeat = (a: Actor, personId: string) => personId !== a.person;
/** The seat named Sila's owner at a start with none: one of its admins from before there were permissions (no list). */
export const firstOwnerAt = (st: St, personId: string) => {
  const p = st.people[personId];
  return !silaOwner(st) && !!p && !p.left && st.orgs[p.org]?.kind === "operator" && isAdmin(p) && !p.perms;
};
/** Hands Sila's ownership to another seat there, signed in already: its owner. */
export const canHandOwnership = (st: St, a: Actor, personId: string) => {
  const p = st.people[personId];
  return isSila(st, a) && silaOwner(st)?.id === a.person && !!p && !p.left && !p.invited && p.org === a.org && personId !== a.person;
};
/**
 * On the file: its supplier, forwarder, shipping agent, importer or broker, the line asked to issue its bill of lading,
 * or the party the importer left the customs clearance to.
 */
export const isParty = (s: Shipment, org: string) => partiesOf(s).includes(org) || s.line === org || clearanceParty(s) === org;
/**
 * The party the importer left the customs clearance to hasn't named the brokerage yet, and the file has none: the
 * importer may still choose one itself, which settles it.
 */
export const clearanceOpen = (s: Shipment) => !!clearanceOf(s) && !clearanceNaming(s) && !s.broker && !brokerAwaited(s) && !isCancelled(s) && !isDeclared(s);
/** That party names the brokerage that clears the shipment (actions.ts nameBroker). */
// ---- who may act: one rule each, read by the action and by the button that offers it (server/scripts/check-facts.mjs
// who-inline: a refusal of who may act is never written in the action itself)
/** The importer, by one of its own people: who opens, shares, cancels and closes on its file. */
export const actsAsImporter = (st: St, s: Pick<Shipment, "importer">, a: Actor) => importerSeat(s, a.org) && !!person(st, a);
/** The importer, or the broker that opened the file for it and runs it (opensFor), in what the importer decides on the
 * file's goods and parties: its supplier, its details. Never its bank, money or choice of broker, which stay its own. */
export const actsForImporter = (st: St, s: Pick<Shipment, "importer" | "broker" | "createdBy">, a: Actor) =>
  actsAsImporter(st, s, a) || (!!s.broker && a.org === s.broker && s.createdBy === a.org && !!person(st, a));
/** The seller, by one of its own people: who gives its collection instruction and names the account it is paid to. */
export const actsAsSeller = (st: St, s: Pick<Shipment, "exporter">, a: Actor) => a.org === s.exporter && !!person(st, a);
/** The bill of lading is the party's to arrange and issue: its row on the file is asked of it. */
export const ownsBill = (s: Shipment, a: Actor) => billRow(s)?.owner === a.org;
/** Issues an eBL in Sila: a shipping line, or a forwarder for its own house bill. */
export const issuesEbl = (st: St, a: Actor) => kind(st, a) === "carrier" || st.orgs[a.org]?.profile === "forwarder";
/** Records sending the originals: whoever holds them, by one of its own people. */
export const canSendOriginals = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) => originalsOwed(st, s, a.org)?.from === a.org && !!person(st, a);
/** Appoints a customs broker, for one file or for all: a trading company. */
export const appointsBroker = (st: St, a: Actor) => kind(st, a) === "trading";
/** Invites its customs broker by e-mail: an importer. */
export const invitesBroker = (st: St, a: Actor) => kind(st, a) === "trading" && st.orgs[a.org]?.profile === "importer";
/** Invites its clients: a customs brokerage. */
export const invitesClients = (st: St, a: Actor) => kind(st, a) === "broker";
/** A brokerage records a client that authorized it outside Sila to clear its goods (the owner, 17 December). */
export const recordsClients = (st: St, a: Actor) => kind(st, a) === "broker" && !!person(st, a);
/**
 * Who opens a shipment for an importer: the importer itself, or its customs broker under an appointment in force, which
 * clears the goods in the importer's name under its authorization and may run the file for it (the owner, 17
 * December, as on the Russian platform; before, from 3 November, the client opened its own files).
 */
/**
 * What a file opened for a client off Sila may be: what its broker can run without it. Its bank's steps (a credit, a
 * collection, the financing) and an eBL need the client itself on Sila, as the bank instructs and examines with its
 * customer and an eBL passes only between verified companies; so such a file is paid outside the banks (in advance, on
 * open account, or of no commercial value) under a paper bill, a telex release or a waybill.
 */
export const opensOn = (st: St, importer: string, d: { payment?: Payment; billKind?: string }) =>
  !clientOffSila(st, importer) || (OUTSIDE_BANKS.includes((d.payment ?? "open") as Payment) && d.billKind !== "ebl");
// (its own file: a Kuwaiti importer, as the wizard has it, never a supplier, bank or line opening one with itself as
// the importer, which the screen refuses and the server took: readiness audit ws6-01, 21 December)
export const opensFor = (st: St, a: Actor, importer: string) => !!person(st, a)
  && (importer === a.org ? invitesBroker(st, a) : kind(st, a) === "broker" && st.mandates.some((m) => m.importer === importer && m.broker === a.org && m.state === "active"));
/** Changes what a standing appointment consents to: its importer. */
export const canSetMandateSharing = (m: { importer: string }, a: Actor) => m.importer === a.org;
/** Ends a standing appointment, or withdraws or declines one asked: either side of it. */
export const canEndMandate = (m: { importer: string; broker: string }, a: Actor) => m.importer === a.org || m.broker === a.org;
/**
 * The files that hold an appointment from ending: a client off Sila has no one to take its files back, so while one is
 * open and not declared the appointment stands (readiness audit ws4-26). One rule for the command and the client page,
 * which says so and offers no button it would refuse (audit t2-08).
 */
export const mandateEndHeldBy = (st: Pick<State, "orgs" | "shipments">, m: { importer: string; broker: string; state?: string }) =>
  m.state === "pending" || st.orgs[m.importer]?.member ? [] : st.shipments.filter((x) => x.importer === m.importer && x.broker === m.broker && !isCancelled(x) && !isDeclared(x));
/**
 * Ends a broker's authorization for one shipment (the owner, 1 January: appointed per shipment, ended per shipment;
 * audit run 2 t2-06): the importer, or the broker, while the file has that broker or waits for it, is not cancelled, and
 * its declaration isn't filed (one approved and not filed comes off with it, as the appointment's end takes it). A client
 * off Sila has no one to take its file back: its broker keeps it (readiness audit ws4-26, as mandateEndHeldBy).
 */
export const canEndFileAppointment = (st: Pick<State, "orgs" | "shipments">, s: Shipment, a: Actor) => {
  const broker = s.broker ?? brokerAwaited(s);
  return !!broker && (importerItself(s, a.org) || a.org === broker) && (a.org !== broker || !!st.orgs[s.importer]?.member)
    && filesAppointmentEnds(st, s.importer, broker, true, s.id).length === 1;
};
/**
 * The files an appointment's end takes its broker off, one list for what ending does (actions.ts brokerOff) and what its
 * confirmation says before it is signed (audit run 2 t2-06: the confirmation counted the files the broker had, the end
 * took the ones waiting for its answer too): the importer's files not cancelled and not declared that the broker has,
 * or that wait for its answer or its registration; `approved`, with those whose declaration is approved and not filed.
 * `only`: that one file (an authorization ended for one shipment: the owner, 1 January, appointed and ended per shipment).
 */
export const filesAppointmentEnds = (st: Pick<State, "shipments">, importer: string, broker: string, approved = false, only?: string) =>
  st.shipments.filter((x) => x.importer === importer && !isCancelled(x) && (!only || x.id === only)
    && ((brokerAwaited(x) === broker && x.broker !== broker && !isDeclared(x)) || (x.broker === broker && (!isDeclared(x) || (approved && declStage(x) === "approved")))));
/** Assigns a client to people on the brokerage's team: an admin of the brokerage, for an appointment still standing. */
export const canAssignClient = (st: St, a: Actor, m: { broker: string; state: string }) =>
  kind(st, a) === "broker" && m.broker === a.org && isTeamAdmin(st, a) && (m.state === "active" || m.state === "pending");
/** Corrects its record of a client off Sila (its customs code): the brokerage that recorded it, while its authorization is
 * in force and the client isn't on Sila, whose own numbers then apply (audit run 2 t2-16, t2-02). */
export const canCorrectClientRecord = (st: St, a: Actor, m: { broker: string; state: string; outside?: boolean; record?: object; importer: string }) =>
  kind(st, a) === "broker" && !!person(st, a) && m.broker === a.org && !!m.outside && !!m.record && m.state !== "ended" && clientOffSila(st, m.importer);
/** Shares a document asked of a company: whoever sends it, or whoever asked for it once it is in. */
export const canShareAsk = (it: Pick<ChecklistItem, "owner" | "asker" | "doc">, a: Actor) => a.org === it.owner || (a.org === it.asker && docIn(it));
/** Withdraws a document it asked of a company: whoever asked, while it isn't sent. */
export const canWithdrawAsk = (it: Pick<ChecklistItem, "addedBy" | "asker" | "doc" | "state">, a: Actor) => rowAskedBy(it, a.org) && !docIn(it) && isOpen(it as ChecklistItem);
/** A document a bank put on the file: a credit its bank issued, an advice, a guarantee. */
export const fromBank = (st: Pick<State, "orgs" | "docs">, docId?: string) => !!docId && st.orgs[st.docs[docId]?.submittedBy ?? ""]?.kind === "bank";
/** A credit its bank issued: what the applicant asks of it is an amendment, never a correction (UCP 600, Art. 10). */
export const bankCredit = (st: Pick<State, "orgs" | "docs">, it: Pick<ChecklistItem, "type" | "doc">) => it.type === "LC" && fromBank(st, rowDocId(it));
/** Surrenders, passes on, attaches or asks paper for an eBL: its holder. */
export const holdsEbl = (d: Pick<Doc, "ebl">, a: Actor) => eblHolderOf(d) === a.org;
/** Works on the bill of lading drafted in Sila, and issues it: its issuer. */
export const issuesTheBill = (s: Pick<Shipment, "bl">, a: Actor) => billIssuer(s) === a.org;
/** Checks the draft bill of lading: its shipper. */
export const checksDraftBill = (s: Pick<Shipment, "bl">, a: Actor) => billShipper(s) === a.org;
/** Asks the issuer to amend an issued bill: the active eBL's holder, or on paper the importer or its broker. */
export const asksBillAmendment = (st: St, s: Shipment, a: Actor) => {
  const d = issuedBillDoc(st, s);
  return !!d && (isEbl(d) ? holdsActiveEbl(d, a.org) : importerSeat(s, a.org) || a.org === s.broker);
};
/** Confirms the goods' codes for the declaration: the file's broker. */
export const isFileBroker = (s: Pick<Shipment, "broker">, a: Actor) => !!s.broker && a.org === s.broker;
/** Takes back sending its own documents from a company it handed them to: the company that handed them, by its people. */
export const takesBack = (st: St, s: Pick<Shipment, "handedTo">, a: Actor) => !!person(st, a) && handedBy(s, a.org);
/** Changes its company's team (adds, changes access, removes) or closes its account: an admin of the company. */
export const isTeamAdmin = (st: St, a: Actor) => kind(st, a) === "operator" ? staffCan(st, a, "admins") : isAdmin(person(st, a));
/** Someone on the actor's own team, still on it. */
/**
 * A person working at their company: one who accepted the invitation (signed in) and hasn't left. Only they get its
 * e-mail, its digest, a client to handle, or stand as its contact (audit t2-03, t1-32: an invited colleague who never
 * signed in was mailed the company's files and offered as a client's handler).
 */
export const working = (p?: Pick<Person, "left" | "invited">) => !!p && !p.left && !p.invited;
export const onTeam = (st: St, a: Actor, personId: string) => { const p = st.people[personId]; return !!p && !p.left && p.org === a.org; };
/** Changes a colleague's access or removes them: an admin, for someone else on the team (never its own access). */
export const changesAccess = (st: St, a: Actor, personId: string) =>
  kind(st, a) === "operator" ? changesSilaSeat(st, a, personId) : isTeamAdmin(st, a) && onTeam(st, a, personId) && personId !== a.person;
/** Gives their own customs broker licence: anyone at a brokerage, for themselves; Sila checks it (audit 228 KON-03). */
export const givesOwnLicence = (st: St, a: Actor, personId: string) =>
  personId === a.person && st.orgs[a.org]?.kind === "broker" && !!st.people[personId] && st.people[personId].org === a.org && !st.people[personId].left;
/** Sends a colleague's invitation again: an admin, for someone on the team invited and not joined yet (audit UI-06). */
export const canInviteAgain = (st: St, a: Actor, personId: string) =>
  kind(st, a) !== "operator" && isTeamAdmin(st, a) && onTeam(st, a, personId) && !!st.people[personId]?.invited && !!st.people[personId]?.email;
/** Sets a customs post's notice: the head of that post. */
export const headsPost = (st: St, a: Actor, post: string) => { const p = person(st, a); return isAdmin(p) && p?.post === post; };
/** Keeps its accounts and gives what verifies it on Sila: a foreign supplier, which Sila verifies this way. */
export const verifiedAsSupplier = (st: St, a: Actor) => !!st.orgs[a.org]?.kyb;

/** Names another company by its e-mail (a new supplier, forwarder, or a company asked for a document): someone working at a
 * company in the trade, never customs, an agency or Sila's own team. */
export const namesCompany = (st: St, a: Actor) => !!person(st, a) && !["customs", "agency", "operator"].includes(kind(st, a) ?? "");

/** Sends a document on the file to another company on it: one that sees the document. */
export const canSendDoc = (st: St, s: Shipment, a: Actor, doc: string) => seesDoc(st, s, a.org, doc);

export const canNameBroker = (s: Shipment, a: Actor) => clearanceOpen(s) && clearanceParty(s) === a.org;
/** The buyer's side of the file: the importer and its broker (one fact, engine.ts importerSide, which the rules read too). */
export const onImporterSide = (s: Shipment, org: string) => importerSide(s, org);
/** Customs marks a file reviewed before arrival: not marked yet, not cancelled, the goods not arrived and the declaration
 * not approved, so the integrity brief counts only reviews made before arrival (audit CR8-003). */
export const canReview = (s: Shipment) => !customsReview(s) && !isCancelled(s) && !hasArrived(s) && !isDeclared(s);
/** The officer who marked a file reviewed before arrival takes the mark back, the same day in Kuwait (a slip; the owner, 1 November). */
export const canUndoReview = (s: Shipment, a: Actor) =>
  !!customsReview(s) && customsReview(s)!.by === a.person && !isCancelled(s) && kwDay(customsReview(s)!.at) === kwDay(new Date(clock()).toISOString())
  // (a review before arrival, taken back only while the declaration isn't filed: manual runs M5 and M10, the mark still
  // offered back beside "Released")
  && !declarationOf(s).tempNo && !releaseOf(s);
/**
 * A company off the importer's side (the supplier, the forwarder, the line, the agent) is done with a file once nothing
 * is asked of it: every document it owes is in, the order and any change to it are answered, and the seller has no
 * payment left to confirm or to be paid through the banks. Its own lists keep the file until then, and no longer: what
 * becomes of the goods after its part is the importer's (the owner, 1 November: under the Incoterms rule, the seller's
 * part ends with its obligations). On the importer's side, a file is done when it is (isDone).
 */
/**
 * A document the forwarder the seller named sends for it, the seller contracting the carriage: still the seller's to
 * see through, on its list, in its wait and in whether its part is done (one test for each: manual run 8, M120).
 */
export const sentForSeller = (s: Pick<Shipment, "exporter" | "forwarder" | "incoterm">, org: string, i: Pick<ChecklistItem, "owner" | "question">) =>
  org === s.exporter && !!s.forwarder && sellerCarries(s.incoterm) && i.owner === s.forwarder && !fromQuestion(i);
export const partDone = (s: Shipment, org: string) => {
  if (onImporterSide(s, org) || isDone(s)) return isDone(s);
  if (s.checklist.some((i) => owedBy(s, org, i) && isOpen(i))) return false;
  // (the agent that delivered against the bank's shipping guarantee holds it until an original bill is handed in)
  if (org === s.agent && guaranteeOut(s)) return false;
  if (org !== s.exporter) return true;
  // (the seller contracting the carriage, while the forwarder it named still owes what it sends for it: manual run 8,
  // M120, the supplier read "Everything asked of you is in" with its multimodal bill out)
  if (s.checklist.some((i) => sentForSeller(s, org, i) && isOpen(i))) return false;
  // (an order it hasn't answered while it has sent nothing, or a change to it the importer put to it)
  const order = orderOf(s);
  if ((!order && !openedShipped(s) && !s.checklist.some((i) => i.owner === org && docIn(i))) || !!orderChange(s)) return false;
  if (s.payment === "advance" && advancePending(s)) return false;
  return !(throughBanks(s) && !bankSettledAt(s));
};
/** The file's broker, acting through a licensed broker (approving a declaration). */
export const isLicensedOn = (st: St, a: Actor, s: Shipment) => a.org === s.broker && isLicensed(person(st, a));
/**
 * The brokerage's customs broker licence on Sila, where it has run out (audit PRC-04): the profession is exercised on a
 * licence from customs, which accepts declarations only from licensed brokers (GCC Common Customs Law Arts. 109,
 * 110(2)): an expired one is said on the declaration, never holding its approval or filing, as customs is the one to
 * refuse (audit 228 KON-08, the owner). A licence with no expiry on it, or none on Sila, is the reviewer's verification's.
 */
export function licenceLapsed(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, org: string) {
  const d = paperOf(st, org, "CBL");
  return d?.validUntil && kwDay(d.validUntil) < kwDay(new Date(clock()).toISOString()) ? d : undefined;
}

/**
 * The file reached the post: the importer consents to customs seeing it before arrival, and customs was sent the
 * documents it uses. Consent alone puts nothing on a government desk.
 */
export const atCustoms = (s: Shipment) => sharedWithCustoms(s) && !!reachedCustomsAt(s);
/** The file reached this agency: consented, and the documents it uses were sent to it. */
export const atAgency = (s: Shipment, org: string) => sharedWithCustoms(s) && !!customsSide(s).agencies?.includes(org);
/** Customs sees a file that reached it: every officer, at whichever post it arrives (their own post is where they start). */
export function customsSees(st: St, a: Actor, s: Shipment) {
  // (an officer at a post, its files alone; with none, customs' pre-arrival desk, every post's: audit 228 KGV-02)
  const p = person(st, a);
  return kind(st, a) === "customs" && !!p && atCustoms(s) && (!p.post || p.post === s.post);
}
/**
 * Recording, by choice, what customs decided after the filing as MicroClear shows it (the examination, the release): an
 * officer at customs, or the file's broker, which filed the declaration there and follows it (docs/adr/0028).
 */
/**
 * The goods released by customs, marked by the importer: its goods, its file to close (the owner, 6 November). Once the
 * declaration is approved for filing: the filing's number isn't demanded (the owner, OD-08), though its step still
 * waits for the filing (workflow/acts.ts release.record, due on it).
 */
export const releaseDue = (st: St, a: Actor, s: Shipment) => (declStage(s) === "approved" || declStage(s) === "filed") && !releaseOf(s) && !isCancelled(s)
  && importerSeat(s, a.org) && !!person(st, a);
/** Marked once the goods have arrived: customs releases goods that are here (the owner, 6 November). */
export const canRecordRelease = (st: St, a: Actor, s: Shipment) => releaseDue(st, a, s) && hasArrived(s);
export const canRecordAfterFiling = (st: St, a: Actor, s: Shipment) => afterFilingOn() && declStage(s) === "filed" && !isCancelled(s)
  && (customsSees(st, a, s) || (a.org === s.broker && !!person(st, a)));
/** An agency sees a file that reached it, while its goods are the agency's. */
export const agencySees = (st: St, a: Actor, s: Shipment) =>
  kind(st, a) === "agency" && !!person(st, a) && ((atAgency(s, a.org) && !isCancelled(s) && forAgency(st as State, s, st.orgs[a.org])) || previewDesk(st as State, s, st.orgs[a.org]));
/** An agency acting on a file it sees (checking, planning, asking, recording): only where its desk acts on Sila (env.ts). */
export const agencyActs = (st: St, a: Actor, s: Shipment) => deskActsFor(st.orgs[a.org]) && agencySees(st, a, s);
/** The agency's plan for the goods on arrival: where its scheme has a plan step (a body deciding only in its own system has none). */
export const canPlanAgency = (st: St, a: Actor, s: Shipment) => agencyActs(st, a, s) && (agencyScope(st.orgs[a.org])?.paths.length ?? 0) > 0;
/** One of the agency's own people, still at it: who it names as its inspector, or as having drawn a sample. */
export const ofAgency = (st: St, a: Actor, person: string) => st.people[person]?.org === a.org && !st.people[person].left;
/** The desk records the samples it drew, under its plan for samples (conformity.ts deskWork). */
export const canRecordSamples = (st: St, a: Actor, s: Shipment) => canPlanAgency(st, a, s) && s.agencies?.[a.org]?.plan?.path === "sample";
/** The desk records what its laboratory and its inspector found on the goods, under its plan. */
export const canRecordResults = (st: St, a: Actor, s: Shipment) => canPlanAgency(st, a, s) && !!s.agencies?.[a.org]?.plan;

/**
 * Correcting the e-mail of a company not on Sila yet (a typo, the wrong person): the company that brought it in. The
 * importer's side for a supplier or forwarder on its files, the importer for the broker it invited, the broker for the
 * client it invited; and only while every file and appointment the company is on is the corrector's, so one company
 * never redirects another's requests. Once the company has registered, its address is its own to change.
 */
export function canChangeEmail(st: Pick<State, "orgs" | "mandates" | "shipments">, a: Actor, org: string) {
  const o = st.orgs[org];
  // (a company on Sila gives its own address; one that hasn't joined has only the one it was brought in with, a typo
  // in it corrected by whoever typed it: the owner, 6 November)
  if (!o || o.member || (o.kind !== "trading" && o.kind !== "broker")) return false;
  const files = st.shipments.filter((s) => !isCancelled(s) && isParty(s, org));
  const mandates = st.mandates.filter((m) => m.state !== "ended" && (m.broker === org || m.importer === org));
  return (files.length > 0 || mandates.length > 0) && files.every((s) => onImporterSide(s, a.org) || s.createdBy === a.org)
    && mandates.every((m) => m.importer === a.org || m.broker === a.org);
}

/** A company on Sila gives its name in Arabic, as its commercial registration states it: its admin (run C8: a brokerage
 *  registered with one name read in English on every Arabic screen, with no way to give it afterwards). */
export function canSetArabicName(st: Pick<State, "orgs" | "people">, a: Actor) {
  return canSetContact(st, a) && !!st.people[a.person]?.admin;
}

/** A company on Sila sets the address it is contacted at: any of its own people. */
export function canSetContact(st: Pick<State, "orgs" | "people">, a: Actor) {
  const o = st.orgs[a.org], p = st.people[a.person];
  return !!o?.member && !!p && p.org === a.org && !p.left && (o.kind === "trading" || o.kind === "broker" || o.kind === "carrier" || o.kind === "bank");
}

/** An importer gives its own customs code (its registration in Kuwait Customs' system): any of its people. */
/** The file's tariff lines the importer's industrial exemption certificate covers (by code or heading). */
export const industryLines = (st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "lines">) => {
  const c = st.orgs[s.importer]?.industry;
  return c ? [...new Set(s.lines.map((l) => l.hs).filter((hs) => !!hs && c.codes.some((x) => hs.startsWith(x))))] : [];
};
/** The file's tariff lines an exemption on a basis may cover: under PAI's, those its certificate lists; else any. */
// (only a line customs charges duty on can be exempted from it: one the tariff makes free has nothing to exempt; one the
// tariff doesn't know may carry duty. Basmati rice, free of duty, was offered "Exempt from duty? Record the exemption":
// manual run 7, M102)
const dutiable = (hs: string) => lineOf(hs)?.rate !== 0;
export const exemptLines = (st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "lines">, basis?: DutyBasis) =>
  (basis === "industry" ? industryLines(st, s) : [...new Set(s.lines.map((l) => l.hs).filter((hs) => !!hs))]).filter(dutiable);
/** Recording a body's duty exemption for a shipment: the importer, once, while it isn't declared, for lines it may cover
 * (a file whose goods aren't classified yet may yet carry duty). */
export const canRecordDutyExempt = (st: Pick<State, "orgs" | "people">, s: Shipment, a: Actor, basis?: DutyBasis) =>
  importerSeat(s, a.org) && (canSetCustomsCode(st, a) || (!!s.clientOff && !!person(st, a))) && !isCancelled(s) && !isClosed(s) && !isDeclared(s) && !s.dutyExempt
    && (basis ? exemptLines(st, s, basis).length > 0 : !s.lines.some((l) => !!l.hs) || exemptLines(st, s).length > 0);
/**
 * The exempting body's letter for a shipment: the latest its importer or broker uploaded, not replaced since; the
 * exemption's number and day are its own (audit 228 KCF-01).
 */
export function exemptionLetter(st: Pick<State, "docs">, s: Shipment): Doc | undefined {
  const theirs = s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "EXEMPTION" && importerSide(s, d.submittedBy));
  return theirs.filter((d) => !replacedIn(theirs, d.id)).at(-1);
}
/** Withdrawing the duty exemption recorded on a shipment, with the reason: whoever may record it, until the declaration
 * is approved (to correct it, it is recorded again; audit 228 KCF-01). */
export const canDropDutyExempt = (st: Pick<State, "orgs" | "people">, s: Shipment, a: Actor) =>
  !!s.dutyExempt && importerSeat(s, a.org) && (canSetCustomsCode(st, a) || (!!s.clientOff && !!person(st, a))) && !isCancelled(s) && !isClosed(s) && !isDeclared(s);
/** Recording PAI's exemption for a shipment: for lines its certificate covers. */
export const canRecordIndustry = (st: Pick<State, "orgs" | "people">, s: Shipment, a: Actor) => canRecordDutyExempt(st, s, a, "industry");
// (a Kuwaiti trading company's, as its page offers it: a supplier abroad has no code at Kuwait customs; the audit, FD-118)
export function canSetCustomsCode(st: Pick<State, "orgs" | "people">, a: Actor) {
  const o = st.orgs[a.org], p = st.people[a.person];
  return !!o?.member && holdsCustomsCode(o) && !!p && p.org === a.org && !p.left;
}

/** One of the people of a company that pays for the files it opens: an importer or a brokerage on Sila (billing.ts payerOf;
 * the owner, 22 December), the two that open files (createShipment, opensFor). A supplier, a forwarder or an exporter
 * opens none: offered a balance, it paid for files it can't open (the audit, FD-118). */
export function paysForFiles(st: Pick<State, "orgs" | "people">, a: Actor) {
  const p = st.people[a.person];
  return opensAndPays(st.orgs[a.org]) && !!p && p.org === a.org && !p.left;
}

/** Adds to the company's balance: any member of an importer or a brokerage, once Sila has verified it (the owner, 21
 * December: no top-up before verification, readiness audit ws1-12; 22 December: the broker pays for the files it opens;
 * 1 January, R1: any member, not the admin alone, so a team uses Sila without one admin to pay for everyone; this
 * replaces decision 3 of 21 December). The server's payment start asks this same rule (server/src/routes/pay.ts). */
export const canTopUp = (st: Pick<State, "orgs" | "people">, a: Actor) => paysForFiles(st, a) && !awaitsVerification(st, a.org);
/** Asks Sila to give back what is left of the company's balance (audit 228 KBS-05): its admin, while there is a balance
 * and no ask of it waits; Sila refunds it through the gateway, payment by payment (paymentReversed). */
export const canAskRefund = (st: Pick<State, "orgs" | "people">, a: Actor) => paysForFiles(st, a) && isAdmin(st.people[a.person]) && accountOf(st.orgs[a.org]).balance > 0 && !refundAsked(st.orgs[a.org]);
/** The customs details a company holds, one predicate each, read by its settings page for the rows it shows and by the
 * commands that set them (round 2 M2: the page hid a Kuwaiti forwarder's AEO and industrial exemption, the commands took
 * them from any Kuwaiti trading company). Its customs code: a Kuwaiti trading company's. */
export const holdsCustomsCode = (o?: Pick<Org, "kind" | "country">) => !!o && o.kind === "trading" && isHome(o.country);
/** Its GCC authorised economic operator certificate: a Kuwaiti importer's or exporter's, which its declaration states;
 * a trading company of another GCC state's, named in the exporter's field (Customs Circular 25/2026). */
export const holdsAeo = (o?: Pick<Org, "kind" | "country" | "profile">) => !!o && o.kind === "trading" && (isHome(o.country) ? o.profile !== "forwarder" : GCC.includes(o.country));
/** PAI's industrial exemption: a Kuwaiti licensed plant's, importing its own inputs; never a forwarder's. */
export const holdsIndustry = (o?: Pick<Org, "kind" | "country" | "profile">) => holdsCustomsCode(o) && o!.profile !== "forwarder";
/** The importer's customs details (its customs code, AEO and industrial exemption certificates): its admin alone, as
 * its name in Arabic (the owner, 21 December: readiness audit ws1-34). */
export const setsCustomsDetails = (st: Pick<State, "orgs" | "people">, a: Actor) => canSetCustomsCode(st, a) && isAdmin(st.people[a.person]);
/** Its industrial exemption: the admin of a company that holds one. */
export const setsIndustry = (st: Pick<State, "orgs" | "people">, a: Actor) => setsCustomsDetails(st, a) && holdsIndustry(st.orgs[a.org]);
/** Its GCC authorised economic operator certificate: the Kuwaiti importer's, which its declaration states; and a trading
 * company of another GCC state's, which the declaration names in the exporter's field so the truck takes the AEO lane
 * (Customs Circular 25/2026, round 2 C005). Its admin gives it. */
export const canSetAeo = (st: Pick<State, "orgs" | "people">, a: Actor) => {
  const o = st.orgs[a.org], p = st.people[a.person];
  return holdsAeo(o) && !!p && p.org === a.org && !p.left && isAdmin(p) && (isHome(o.country) ? setsCustomsDetails(st, a) : true);
};

/** An appointment the importer signed is answered by the brokerage it names: any of its people. */
export function canAnswerAppointment(st: Pick<State, "orgs" | "people" | "mandates">, a: Actor, importer: string) {
  const o = st.orgs[a.org], p = st.people[a.person];
  return o?.kind === "broker" && !!p && p.org === a.org && !p.left && st.mandates.some((m) => m.importer === importer && m.broker === a.org && m.state === "requested");
}

/**
 * A shipment a client asked its broker to take on is answered by that brokerage: any of its people. Each shipment is the
 * broker's to accept or decline, under an appointment in force as under a new one.
 */
export function canAnswerShipment(st: Pick<State, "orgs" | "people" | "mandates">, a: Actor, s: Shipment) {
  const o = st.orgs[a.org], p = st.people[a.person];
  return o?.kind === "broker" && !!p && p.org === a.org && !p.left && brokerAwaited(s) === a.org && !!brokerAskedOn(s) && s.broker !== a.org && !isCancelled(s)
    && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active");
}

/** A person accepts the GT&C for themselves and their company: anyone of the company still in it (gtc.ts). */
export function canAcceptTerms(st: Pick<State, "people">, a: Actor) {
  const p = st.people[a.person];
  return !!p && p.org === a.org && !p.left;
}

/** A person's own e-mail: theirs alone, set from their account once the new address is confirmed. */
export function canSetOwnEmail(st: Pick<State, "people">, a: Actor) {
  const p = st.people[a.person];
  return !!p && p.org === a.org && !p.left;
}

/** Still being worked: not cancelled, and not closed (finished files are archived and take no more changes). */
export const isLive = (s: Shipment) => !isCancelled(s) && !isClosed(s);
/**
 * The banks' side of the file: open while its credit or collection runs, past the goods' declaration (the credit is
 * separate from the clearance, UCP 600 Art. 4), until the importer's bank releases the documents.
 */
export const bankingLive = (s: Shipment) => !isCancelled(s) && !bankSettledAt(s);
/** The sale's parties and their banks on a file paid through the banks, while its credit or collection runs: they go on
 *  exchanging its documents past the declaration. */
export const onBanksSide = (s: Shipment, org: string) =>
  bankingLive(s) && throughBanks(s) && [s.importer, s.exporter, s.bank, s.sellerBank].includes(org);

/** The supplier takes on the order on its file (on its link or in its account), while it hasn't answered it. Not on a
 *  file opened once the goods had shipped: the sale stands, and nothing is left to accept. */
export const canAcceptOrder = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !orderOf(s) && !openedShipped(s);
/** The supplier declines the order, with its reason, while it has sent nothing on the file (it may have taken it on). */
export const canDeclineOrder = (s: Shipment, a: Actor) =>
  isLive(s) && a.org === s.exporter && orderAnswer(s) !== "declined" && !s.checklist.some((i) => i.owner === s.exporter && docIn(i));

/** The supplier answers a change to the order it accepted, while the change waits (actions.ts correctDetails). */
export const canAnswerOrderChange = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !!orderChange(s);
/** The importer, or the broker who opened the file, withdraws a change to the order the supplier hasn't answered. */
export const canWithdrawOrderChange = (st: Pick<State, "mandates">, s: Shipment, a: Actor) => canAmend(st, s, a) && !!orderChange(s);

/**
 * What the forwarder, the shipping line or the agent at arrival was asked for on a file, as it may turn it down: while
 * it has sent nothing on it (an eBL it started is under way too).
 */
export const declinableAs = (s: Shipment, org: string): "forwarder" | "line" | "agent" | undefined => {
  if (!isLive(s) || importerSeat(s, org) || org === s.exporter || org === s.broker) return undefined;
  if (s.checklist.some((i) => i.owner === org && docIn(i)) || billIssuer(s) === org) return undefined;
  if (!s.checklist.some((i) => i.owner === org && isOpen(i))) return undefined;
  return org === s.forwarder ? "forwarder" : org === s.line ? "line" : org === s.agent ? "agent" : undefined;
};
export const canDeclineRequest = (s: Shipment, a: Actor) => !!declinableAs(s, a.org);

/** A supplier that declined the order: the file is no longer its to send to, date or route. */
export const declinedOrder = (s: Shipment, a: Actor) => a.org === s.exporter && orderAnswer(s) === "declined";
/** Adding a document from the library: anyone on the file. */
export const canAddDocument = (s: Shipment, a: Actor) => (isLive(s) || onBanksSide(s, a.org)) && isParty(s, a.org) && !declinedOrder(s, a);
/** Moving the dates: anyone on the file, until the goods are released (filed before arrival, they may come early or late). */
export const canDate = (s: Shipment, a: Actor) => !isCancelled(s) && !isReleased(s) && isParty(s, a.org) && !declinedOrder(s, a) && !datesClosedTo(s, a.org, "arrive");
/**
 * Whether the file's dates are closed to a company, and why (audit PRC-03): `which`, the ship date or the arrival (both
 * when not said). The manifest and the arrival are the carrier's to state (GCC Common Customs Law Arts. 30, 39): once the
 * declaration is filed, the dates the customs system holds are corrected only by the carrier (the company the transport
 * document is asked of, or the line), its agent at arrival, or the broker; the importer, whose goods they are, still
 * records the day they arrived, which its release waits on (audit t3b-08: a truck in a day early, and the importer
 * could neither move the arrival nor mark the release), never the ship date. Once the goods have shipped (the transport
 * document is in), the dates follow the carrier's documents, and a supplier that doesn't carry them no longer moves them.
 */
export const datesClosedTo = (s: Shipment, org: string, which?: "ship" | "arrive"): "filed" | "shipped" | undefined => {
  const tr = transportRow(s), carriage = [tr?.owner, s.line, s.agent].includes(org);
  if (filedInCustoms(s)) return carriage || org === s.broker || (which === "arrive" && importerSeat(s, org)) ? undefined : "filed";
  // (in, whether the viewer sees it or holds it only as in: another supplier's carrier's document, view.ts heldItem)
  return tr && (docIn(tr) || keptByImporter(tr)) && !carriage && suppliersOf(s).includes(org) ? "shipped" : undefined;
};
/**
 * The importer or its broker asks the agent at arrival for the delivery order (by sea or air): the line on the file, or
 * another agent by its company and e-mail, while the delivery order is still to come.
 */
export const canAskForOrder = (s: Shipment, a: Actor) => isLive(s) && onImporterSide(s, a.org) && hasAgent(s.mode)
  && s.checklist.some((i) => i.type === "DO" && stillToCome(i));
/** Under C and D terms the supplier books the transport: while the transport document is still its to send, it may
 *  name its own forwarder, who then sends it. (Under E and F terms the importer books it and names its forwarder.) */
/**
 * A party asked for documents hands them to another company on this file, once, while some are still to send (engine.ts
 * handable): the supplier, a forwarder, the line or an agent. Not the importer's side: the importer's own documents are
 * its signature, its credit and its payment, and its broker already acts for it (the clearance it leaves to another
 * party is arranged instead, arrangeClearance). Never a bank (its documents are its own acts), customs or an agency, nor
 * a supplier that declined the order.
 */
export const canHandOver = (st: St, s: Shipment, a: Actor) => isLive(s) && isParty(s, a.org) && !onImporterSide(s, a.org) && ["trading", "carrier"].includes(st.orgs[a.org]?.kind ?? "")
  && !handedBy(s, a.org) && !declinedOrder(s, a)
  && s.checklist.some((i) => i.owner === a.org && handable(s, i) && stillToCome(i));
/** The companies on the file a party may hand its documents to: the supplier's and carrier's side (the importer and its
 * broker add what they receive outside Sila themselves), never a bank, customs or an agency. */
export const handTargets = (st: St, s: Shipment, a: Actor) =>
  namedParties(s).filter((o) => o !== a.org && !onImporterSide(s, o) && o !== brokerAwaited(s) && ["trading", "carrier"].includes(st.orgs[o]?.kind ?? "") && !st.orgs[o]?.removed).filter(known(s, a.org));
export const canNameForwarder = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !declinedOrder(s, a) && !s.forwarder && sellerCarries(s.incoterm)
  && s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && i.owner === s.exporter && !docIn(i) && (toSend(i) || sentBack(i)));
/**
 * Who states how the goods travel after opening, while the transport document is still to come: the importer's side
 * (the mode and the post too), the seller where it contracts the carriage (C and D terms), the forwarder or the line
 * issuing the transport document.
 */
export const canSetCarriage = (st: St, s: Shipment, a: Actor) => !!person(st, a) && isLive(s) && !isDeclared(s) && !declinedOrder(s, a)
  && (amends(st, s, a) || (a.org === s.exporter && sellerCarries(s.incoterm)) || (a.org !== s.exporter && (a.org === s.line || s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && i.owner === a.org && !docIn(i)))));
/**
 * Whoever holds a paper bill's originals, no bank holding title through them, has it released by telex at origin in
 * place of sending them: by sea, while they are still with it.
 */
export const canReleaseByTelex = (st: St, s: Shipment, a: Actor) => {
  if (s.mode !== "sea" || throughBanks(s) || isCancelled(s) || isDeclared(s) || !person(st, a) || originalsSentOut(s) || originalsReceived(s)) return false;
  const owed = originalsOwed(st, s);
  return !!owed?.bills && owed.how === "courier" && owed.from === a.org;
};
const gov = (st: St, o: string) => o === CUSTOMS || st.orgs[o]?.kind === "customs" || st.orgs[o]?.kind === "agency";
/**
 * Asking for a document beyond what the rules ask (the owner's decision, 29 October): any company on the file asks any
 * other, at any stage while the file is live. Customs and the agencies ask through their own questions.
 */
// (a supplier that declined the order is out of the deal: it asks no one for anything on the file, manual run E2)
/** Says the goods aren't insured, where the terms leave the insurance to the buyer and nobody has said: the importer's
 * side (its broker for it), before the declaration is filed (decision 19; FA-03). */
export const canDeclineInsurance = (st: St, s: Shipment, a: Actor) => !!person(st, a) && isLive(s) && onImporterSide(s, a.org) && insuranceUnanswered(s) && !filedInCustoms(s);
export const canAskDocument = (st: St, s: Shipment, a: Actor) => !!person(st, a) && isLive(s) && fileParties(s).includes(a.org) && !gov(st, a.org) && !declinedOrder(s, a);
/** The companies on the file `a` may ask for a document: every other one, customs and the agencies aside. */
/**
 * Why the file's payment can't change now, in its words; undefined where it can. The correction form shows the payment
 * fixed with this reason, and correctDetails holds the same: a bank that issued the credit is bound by it (UCP 600 Art.
 * 7(b), 10(a)) and one presenting a collection acts on its instructions; goods of no commercial value whose documents the
 * supplier has sent are a sale of a file of their own.
 */
export function paymentFixed(st: Pick<State, "docs" | "bankSets">, s: Shipment): Bi | undefined {
  if (s.bank && bankAtWork(st, s, s.bank)) return catalogued("policy.t1");
  if (s.payment === "ncv" && s.checklist.some((i) => i.owner === s.exporter && docIn(i))) return catalogued("policy.t2");
  return undefined;
}
/**
 * Why the file's delivery terms can't change now, in its words; undefined where they can. An issued credit governs what
 * the seller presents: its terms change only by the credit's amendment (UCP 600 Art. 10(a); audit SCN-002). The
 * correction form shows the terms fixed with this reason, and correctDetails holds the same.
 */
export function termsFixed(st: Pick<State, "docs">, s: Shipment): Bi | undefined {
  if (s.payment === "lc" && creditOf(st as State, s)) return renderBi(msg("policy.n1", { d: { docType: "LC" } }));
  return undefined;
}
/** Whom a company on the file asks for a document: any other company on it; one on it only by what it was asked, those who asked it. */
/** The companies on a file `org` deals with there: all but the suppliers it is a stranger to, and their forwarders
 *  (engine.ts strangersOn; the owner, 9 November), whatever a request names. */
const known = (s: Shipment, org: string) => { const apart = strangersOn(s, org); return (o: string) => !apart.includes(o); };
export const askableOf = (st: St, s: Shipment, a: Actor) => (askedOnly(s, a.org) ? askersOf(s, a.org) : fileParties(s)).filter((o) => o !== a.org && !!st.orgs[o] && !st.orgs[o].removed && !gov(st, o)).filter(known(s, a.org));
/**
 * Whom a document a party asked for may be shared with (the owner, 31 October: "when received maybe share with option,
 * and when sending too"): by its sender, as it sends it or after, or by its asker once it is in, with any other company
 * on the file not yet shown it; never customs or an agency, which read what the declaration carries, and never by a
 * company on the file only by what it was asked. The share options list only these, and shareAsk takes only these.
 */
export function shareTargets(st: St, s: Shipment, a: Actor, it: Pick<ChecklistItem, "addedBy" | "question" | "asker" | "owner" | "sharedWith" | "doc">): string[] {
  if (!isAsk(it) || isCancelled(s) || askedOnly(s, a.org) || !(a.org === it.owner || (a.org === it.asker && docIn(it)))) return [];
  // (never a supplier its sender is a stranger to: one supplier's documents aren't another's (strangersOn); the importer's
  // own goes to customs and the broker as it sends its documents on, not by sharing: view.ts usersOf; the owner, 13 November)
  return fileParties(s).filter((o) => o !== it.asker && o !== it.owner && !rowSharedWith(it)?.includes(o) && !!st.orgs[o] && !st.orgs[o].removed && !gov(st, o)).filter(known(s, a.org)).filter(known(s, it.owner));
}
/**
 * Sending a document on (the owner, 8 November: "anyone should be able to send any document or request any document from
 * anyone"): any company on the file sends any document it sees to any other company on it that doesn't see it yet. A
 * company on the file only by what it was asked sends only to those who asked it, the only ones it knows there; customs
 * and the agencies read what the file shares with them and answer through their questions, so they neither send nor are
 * sent here. sendDoc takes only these.
 */
export function sendRecipients(st: St, s: Shipment, a: Actor, id: string): string[] {
  if (isCancelled(s) || !st.docs[id] || !person(st, a) || gov(st, a.org) || !fileParties(s).includes(a.org) || !seesDoc(st, s, a.org, id)) return [];
  return (askedOnly(s, a.org) ? askersOf(s, a.org) : fileParties(s)).filter((o) => o !== a.org && !!st.orgs[o] && !st.orgs[o].removed && !gov(st, o)).filter(known(s, a.org));
}
/** Those the choice offers: the companies it may send to that don't see it yet, as far as the sender's own view tells. */
export const sendTargets = (st: St, s: Shipment, a: Actor, id: string) => sendRecipients(st, s, a, id).filter((o) => !seesDoc(st, s, o, id));
/**
 * Why a company on the file may not ask `from` for a document of `type` now, in its words; undefined where it may.
 * "Request a document" offers only what this allows, and askDocument checks the same: a person never reads a refusal
 * after pressing (the owner, 31 October, from hosted: "It is already asked of them on this file").
 */
export function askRefusal(st: St, s: Shipment, a: Actor, type: DocType, from: string | undefined, name = "", byEmail = false): (Bi & { code: string }) | undefined {
  if (!canAskDocument(st, s, a)) return { code: "not_on_file", ...catalogued("policy.ask.onFileOnly") };
  if (type === "OTHER" && !name.trim()) return { code: "no_name", ...catalogued("policy.ask.noName") };
  if (PAPER_TYPES.includes(type)) return { code: "company_paper", ...catalogued("policy.ask.companyPaper") };
  // (one on the file only by what it was asked asks those who asked it, and brings in nobody)
  if (byEmail && askedOnly(s, a.org)) return { code: "not_on_file", ...catalogued("policy.ask.askedYou") };
  // (`from` undefined: a company named by its e-mail that is new to Sila, nothing asked of it yet)
  if (from === undefined) return undefined;
  // (`byEmail`: a company named by its e-mail, which joins the file by what it is asked; never the asker, nor a public body)
  if (byEmail ? from === a.org || !st.orgs[from] || gov(st, from) : !askableOf(st, s, a).includes(from)) return { code: "not_on_file", ...catalogued("policy.ask.onFile") };
  // (asked already where the asker gets it: its own ask, or a document the file's rules ask that reaches it; another
  // company's ask is that company's, and the asker asks for its own copy)
  const open = s.checklist.find((i) => i.type === type && i.owner === from && isOpen(i) && (type !== "OTHER" || i.label.en === name.trim().slice(0, 80))
    && (isAsk(i) ? i.asker === a.org : importerSeat(s, a.org) || usersOf(st, s, type).includes(a.org)));
  if (open) {
    const r = renderBi(msg("policy.alreadyAsked", { named: { key: st.orgs[from] ? "yes" : "no" }, them: { org: from }, doc: { row: open.key } }), { st, s });
    return { code: "already_asked", en: r.en, ar: r.ar };
  }
  return undefined;
}
/**
 * Whether `from` may write to `to` (about file `s`, or about none): both on the file; the importer and a bank whose space
 * on it is open; the importer and the broker the file waits for; a company on it only by a document asked of it and
 * whoever asked it. About no file: companies that share one, or a broker and its client. sendMessage holds the same, and
 * the message screen offers a conversation, or a reply in one, only where this allows (Sila's help desk aside).
 */
export function messageable(st: Pick<State, "shipments" | "mandates" | "orgs" | "requests" | "bankSets" | "docs">, from: string, to: string, s?: Shipment): boolean {
  if (from === to) return false;
  if (!s) return st.shipments.some((x) => isParty(x, from) && isParty(x, to) && !strangersOn(x, from).includes(to)) || st.mandates.some((m) => m.state !== "ended" && ((m.importer === from && m.broker === to) || (m.broker === from && m.importer === to)));
  const banking = [from, to].includes(s.importer) && [from, to].some((o) => st.orgs[o]?.kind === "bank" && !!bankSpace(st as State, s, o));
  const awaiting = !!brokerAwaited(s) && [from, to].includes(s.importer) && [from, to].includes(brokerAwaited(s)!);
  const askedHere = (askedOnly(s, from) && askersOf(s, from).includes(to)) || (askedOnly(s, to) && askersOf(s, to).includes(from));
  return (isParty(s, from) && isParty(s, to) && !strangersOn(s, from).includes(to)) || banking || awaiting || askedHere;
}
/** Cancelling or correcting the file: the importer, or the broker who opened it, until it is declared. */
/** The importer changes its file; the broker that opened it does too, only while it is still the file's appointed broker. */
export const amends = (st: Pick<State, "mandates">, s: Shipment, a: Actor) =>
  importerSeat(s, a.org) || (a.org === s.createdBy && a.org === s.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active"));
export const canAmend = (st: Pick<State, "mandates">, s: Shipment, a: Actor) =>
  amends(st, s, a) && !isCancelled(s) && (beingPrepared(s));
/**
 * Gives a goods line of the file its line of Kuwait's tariff: whoever corrects the file, and the file's broker, who
 * classifies the goods it declares (the owner, 10 November: "they can change when they file"), once the supplier's
 * invoice lists them, so that it is a classification and never a change to the order; until the declaration is approved.
 */
export const canReclassify = (st: Pick<State, "mandates" | "docs">, s: Shipment, a: Actor) => canAmend(st, s, a)
  || (isFileBroker(s, a) && !isCancelled(s) && (beingPrepared(s)) && !!docOf(st, s, "INV")?.lines?.length);
/**
 * Something on the file reached another party: a document sent on (by hand or automatically), a set presented to a bank,
 * or the file shared with customs or an agency. Their records of it stay: the file can be cancelled, never deleted.
 */
export const leftFile = (st: Pick<State, "bankSets" | "docs">, s: Shipment) =>
  sentFromFile(st, s) || sentOutOfView(s) || atCustoms(s) || !!customsSide(s).agencies?.length;
/**
 * Whether a holder of the file's eBL may surrender it for delivery, the holder being entitled to the goods
 * (parties.ts entitledHolder): never a bank holding it for a collection. That bank only hands the documents to the buyer
 * against payment or acceptance, or returns them unpaid; it takes no action on the goods themselves (URC 522 Art. 10(a),
 * (b)). A credit's bank, which has paid against them, may (the owner, 6 November).
 */
/**
 * Who takes delivery of the goods against the eBL it holds: never a bank holding it for a collection (URC 522 Art. 10(a)),
 * and under a credit a bank only for documents it honoured: undecided or refused, it holds them at the presenter's
 * disposal or returns them (UCP 600 Art. 16(c)(iii); the rules table, 11 November: D481).
 */
export const takesDelivery = (st: Pick<State, "orgs"> & Partial<Pick<State, "bankSets">>, s: Pick<Shipment, "id" | "payment">, org: string) => {
  if (st.orgs[org]?.kind !== "bank") return true;
  if (s.payment === "cad") return false;
  if (s.payment !== "lc") return true;
  return (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === org && !replacementOf(x) && !bankDeclined(x)
    && (actsOf(x) ?? []).map((y) => y.kind).lastIndexOf("complying") > (actsOf(x) ?? []).map((y) => y.kind).lastIndexOf("discrepant"));
};
/** Deleting the file (opened by mistake or twice, a test): who changes it, while nothing on it has gone to anyone else,
 * and never with an eBL's title on it (the title lives on the registry, with whoever holds it). A cancelled file may go too. */
export const canDelete = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  amends(st, s, a) && (beingPrepared(s)) && !eblOnFile(st, s) && !leftFile(st, s) && !brokerOnFile(s, a);
/** Another company is the file's broker: it accepted the file, opened it for its client, or was given it, and has worked
 * on it since, so the file is cancelled for it, never deleted from under it (A to Z audit t2-09, ws2-11). */
export const brokerOnFile = (s: Shipment, a: Actor) => !!s.broker && s.broker !== a.org;
/**
 * Closing the file, one action (the owner, 1 November): while nobody else has touched it, it is deleted with everything
 * on it; once someone has, it is cancelled with a reason and stays in everyone's records. Touched: something on it went
 * to another party (leftFile), another company sent a document into it (not a company paper or the appointment, which
 * outlive the file), or the supplier answered the order.
 */
/**
 * Closing, before the declaration is approved: the importer (or the broker that opened the file) closes it, the goods
 * arrived or not (the owner, 9 December: "he can just close the file directly"; customs deals with what becomes of goods
 * left at the port, in its own system). Not while the goods are on their way or the seller's collection is instructed
 * (OD-17). A file nobody else touched is deleted still: nothing on it reached anyone.
 * After it (closesUncleared): the file's broker or its importer, while customs hasn't released the goods.
 */
export const canClose = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  (canAmend(st, s, a) && (closeDeletes(st, s, a) || (!goodsUnderway(st, s) && !collectionInstructed(st, s)))) || sellerEnds(st, s, a)
  || closesUncleared(s, a);
/**
 * The goods weren't cleared (audit SCN-003; the owner, 9 December): once the declaration is approved and until customs
 * releases the goods, the file's broker or its importer closes the file with its reason. Customs decides in its own
 * system and deals with the broker; Sila records nothing of what becomes of the goods, only that the file ended, which
 * reads as not cleared by customs once the declaration was filed (catalog.ts stageName).
 */
export const closesUncleared = (s: Shipment, a: Actor) =>
  // (the broker only once it filed the declaration in customs' system: before that the importer alone closes a file,
  // ruling 2; audit 4 FD-02)
  isDeclared(s) && !isReleased(s) && !isCancelled(s) && !!a.person && (importerSeat(s, a.org) || (filedInCustoms(s) && !!s.broker && a.org === s.broker));
/** The goods' documents went back to the seller, or to another party it named (a collection ended unpaid, a credit's
 * refused documents returned): the goods are the seller's to deal with. */
const docsGoneBack = (st: Pick<State, "bankSets">, s: Shipment) => (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x)
  && ((actsOf(x)?.at(-1)?.kind === "returned" && !actsOf(x)!.some((y) => y.kind === "accepted")) || (s.payment === "cad" && !!actsOf(x)?.some((y) => y.kind === "delivered") && !instructionOf(x)?.drawee)));
/**
 * The goods are here and the importer's to clear: shipped (their transport document is on the file), arrived, and their
 * documents not gone back to the seller or to another party it named: goods whose documents went elsewhere are the
 * seller's to deal with, and the importer's file closes.
 */
export const goodsHere = (st: Pick<State, "bankSets">, s: Shipment) => hasArrived(s) && s.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && docIn(i)) && !docsGoneBack(st, s);
/**
 * The goods are on their way: their transport document is issued and they haven't arrived. The carrier delivers them
 * against it whatever the sale does (Hague Rules 1924 Art. 3(3), (4)), and they reach customs to be cleared, sent back or
 * given up: the importer can't close the file, which ends once they are cleared, or once the seller takes them elsewhere
 * (the owner, batch 3, OD-17).
 */
export const goodsUnderway = (st: Pick<State, "bankSets">, s: Shipment) => shipped(s) && !hasArrived(s) && !docsGoneBack(st, s);
/** Under a collection, the seller gave its collecting bank its instruction: the banks act on the seller's instructions
 * only (URC 522 Arts. 3(a), 4(a)), and the importer has no power over the collection (OD-17). */
export const collectionInstructed = (st: Pick<State, "bankSets">, s: Shipment) => s.payment === "cad" && !!s.collectionTerms && !docsGoneBack(st, s);
/**
 * The seller ends the file once the goods are on their way, or its collection instructed: it takes them elsewhere (sold
 * to another buyer, carried back), which is its to decide as their shipper. Not once the declaration is approved: that
 * stands with customs, and the broker withdraws it first. Not once the importer has paid or holds title (bills.ts
 * titleWithImporter): closing is then for the two of them to agree (the owner, 7 December; audit FL-01).
 */
export const sellerEnds = (st: Pick<State, "bankSets" | "docs">, s: Shipment, a: Actor) =>
  a.org === s.exporter && !isCancelled(s) && !isDeclared(s) && !hasArrived(s) && (goodsUnderway(st, s) || collectionInstructed(st, s)) && !titleWithImporter(st, s);
export const closeDeletes = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  // (the seller's collection instruction is work on it too: OD-17)
  canDelete(st, s, a) && !isCancelled(s) && !orderAnswered(s) && !s.collectionTerms && !docsOn(s).some((id) => {
    const d = st.docs[id];
    return !!d && d.submittedBy !== a.org && d.source !== "papers" && d.type !== "MANDATE";
  });
/** Sharing with customs: the importer, or its broker where the importer consented in the appointment. */
export const canShare = (st: St, a: Actor, s: Shipment) =>
  isLive(s) && (importerSeat(s, a.org) || (a.org === s.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active" && m.shareWithCustoms)));

/**
 * Releasing documents on the file (docs/adr/0014): the importer, to any party the file names; its broker, to customs
 * and the agencies, where the importer consented in the appointment to the broker sharing with customs.
 */
export function releaseTargets(st: St, a: Actor, s: Shipment): string[] {
  return person(st, a) ? releaseTargetsOf(st, a.org, s) : [];
}
/** The same for a company, whoever of it sends (view.ts sendOnNow asks it for the file's importer hand). */
export function releaseTargetsOf(st: St, org: string, s: Shipment): string[] {
  const a = { org };
  if (!isLive(s)) return [];
  const agencies = Object.values(st.orgs).filter((o) => o.kind === "agency" && forAgency(st as State, s, o)).map((o) => o.id);
  // the importer sends on to the parties on its file (never the credit, which its bank issues to the beneficiary's), its
  // bank among them for a new version of what it sent it (view.ts needsDoc: a bank uses nothing else from the release)
  // customs and the agencies the file hasn't reached yet: customs from the commercial set, an agency from its milestone (view.ts getsLater)
  if (importerSeat(s, a.org)) return [...new Set([s.broker, s.exporter, s.forwarder, s.agent, s.line, s.bank, CUSTOMS, ...agencies])].filter((o): o is string => !!o && !importerSeat(s, o) && !!st.orgs[o] && !getsLater(st, s, o));
  if (a.org === s.broker && canShare(st, a as Actor, s)) return [CUSTOMS, ...agencies].filter((o) => !!st.orgs[o] && !getsLater(st, s, o));
  return [];
}
/**
 * What `org` can send on now, each document to the parties it reaches that use it and don't have it yet: one answer for
 * the act that opens, its rule, the lead's button and the list it opens on (audit run 2 t3-03: "Send a document" opened
 * on an empty list, the lead asking whether anyone could be sent to, the list what anyone still needed).
 */
export function sendOnNow(st: St, s: Shipment, org: string): { doc: string; to: string[] }[] {
  const targets = releaseTargetsOf(st, org, s);
  return (releasePlan(st, s)?.plan ?? []).map((x) => ({ doc: x.doc, to: x.to.filter((o) => targets.includes(o) && needsDoc(st, s, o, x.doc) && !seesDoc(st, s, o, x.doc)) })).filter((x) => x.to.length);
}

/**
 * A new version of a document a company added to a file beyond its checklist: the company that added it, on a live
 * file, replacing the latest version (a checklist item's document is corrected through its item instead).
 */
export const canReplace = (st: St, s: Shipment, a: Actor, d: Pick<Doc, "id" | "submittedBy">) =>
  isLive(s) && d.submittedBy === a.org && s.docs.includes(d.id) && !s.checklist.some((i) => rowDocId(i) === d.id)
  && !replacedIn(s.docs.map((x) => st.docs[x]), d.id)
  // only a party on the file adds to it (actions.ts addDocument): a bank replaces its request (its trust receipt, its
  // Murabaha contract) in its own step, until the importer has answered it (canSendAdvice; manual run 19)
  && isParty(s, a.org);
/** Whether the file's documents go out automatically or wait to be released: the importer's to decide, on a live file. */
export const canSetDistribution = (st: St, a: Actor, s: Shipment) => isLive(s) && importerSeat(s, a.org) && !!person(st, a);
/** Sending a document back for correction: the importer, or the broker once the document is released to it. */
/** Sending a paper bill's earlier originals back for its correction: whoever holds them, once, on a live file. */
export const canReturnOriginals = (st: St, a: Actor, s: Shipment) =>
  isLive(s) && !!originalsBackFrom(s) && a.org === originalsBackFrom(s) && !!person(st, a);
const correctable = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) =>
  // (not one already back with its sender for correction: manual run E1 again, the checks card asked again)
  isLive(s) && docIn(it) && !sentBack(it) && it.owner !== a.org && (importerSeat(s, a.org) || a.org === s.broker) && !!person(st, a) && seesDoc(st, s, a.org, rowDocId(it)!)
  // an eBL is corrected as the carrier's amendment, which only the one holding it asks
  && (!isEbl(rowDoc(st, it)) || holdsActiveEbl(rowDoc(st, it), a.org))
  // a credit's document presented to the bank is the importer's to have corrected: its broker asks the importer
  // (canAskImporter), and never learns what the bank found in it (manual run E5, D854)
  && !(!importerSeat(s, a.org) && presentedUnderCredit(st, s, it));
/** Sends a document back to its sender for correction. A credit its bank issued is amended instead (canAskCreditAmendment). */
export const canReturn = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) => !bankCredit(st, it) && correctable(st, a, s, it);
/**
 * The applicant asks its bank to amend the credit it issued (UCP 600 Art. 10), signed (audit t4-11): once while its bank
 * hasn't answered it, as a second ask isn't a new request on top of the first (manual run E5: it silently took the
 * first one's place).
 */
export const canAskCreditAmendment = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) =>
  bankCredit(st, it) && actsAsImporter(st, s, a) && !amendmentAsked(it) && correctable(st, a, s, it);
/** The applicant states the terms it asks its bank to issue the credit on, until the credit is in (audit t4-08). */
export const canSetCreditTerms = (st: StB, s: Shipment, a: Actor) =>
  isLive(s) && s.payment === "lc" && actsAsImporter(st, s, a) && !s.checklist.some((i) => i.type === "LC" && docIn(i));
/** The row's correction: sent back, or (a credit) its amendment asked. */
export const canCorrect = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) => canReturn(st, a, s, it) || canAskCreditAmendment(st, a, s, it);
/**
 * Under a credit, a document in a set presented to the bank: the bank examines it against the credit (UCP 600 Art. 14),
 * and what the sale's parties do about it is between the importer, the seller and their banks. Read alike on the full
 * file and on the broker's view of it (where the sets are not seen, the view says which documents are in one).
 */
export const presentedUnderCredit = (st: StB, s: Shipment, it: ChecklistItem) =>
  s.payment === "lc" && docIn(it) && inBankSet(st, s, rowDocId(it)!);
/**
 * The broker asking the importer for a corrected copy of a credit's document presented to the bank: in its place, the
 * broker's send back (canReturn). One request at a time, until the importer answers it.
 */
export const canAskImporter = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) =>
  isLive(s) && docIn(it) && a.org === s.broker && !importerSeat(s, a.org) && it.owner !== a.org && !!person(st, a)
  && seesDoc(st, s, a.org, rowDocId(it)!) && presentedUnderCredit(st, s, it) && !brokerAskOpen(it);
/** The importer answering its broker's request: by asking the seller for the correction, or in its own words. */
export const canAnswerBrokerAsk = (st: St, a: Actor, s: Shipment, it: ChecklistItem) =>
  isLive(s) && importerSeat(s, a.org) && !!person(st, a) && brokerAskOpen(it);
/**
 * The importer adding a point to the seller's correction of a document the bank refused: once, while the seller
 * corrects it (the refusal's own discrepancies are the bank's to state; the point is the importer's).
 */
export const canAddToCorrection = (st: St, a: Actor, s: Shipment, it: ChecklistItem) =>
  isLive(s) && importerSeat(s, a.org) && !!person(st, a) && sentBack(it) && !!refusingBank(it) && !addedPoint(it);
/** The importer asks the seller for the correction its broker asked: sent back, or added to the seller's correction. */
export const canAskSellerFor = (st: StB, a: Actor, s: Shipment, it: ChecklistItem) =>
  canAnswerBrokerAsk(st, a, s, it) && (canReturn(st, a, s, it) || canAddToCorrection(st, a, s, it));

/** A document set for a bank: the seller's, who presents it, on a file paid through the banks (UCP 600; URC 522). */
export const canMakeBankSet = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && !!person(st, a) && a.org === s.exporter;
/**
 * A question from customs or an agency is a conversation on the file: the importer and its broker answer it, and the
 * officer who asked (customs at the file's post, or that agency) replies.
 */
/**
 * What customs or an agency asks for goes to the importer, who decides how to answer it (the supplier's document, or
 * another way, an inspection in Kuwait): the importer's side passes it on to whoever issues the document.
 */
export const canPassOn = (s: Shipment, a: Actor, it: ChecklistItem) =>
  onImporterSide(s, a.org) && fromQuestion(it) && !!toAskOf(it) && onImporterSide(s, it.owner) && isOpen(it) && !isCancelled(s);
/** A question customs asked is answered while the file stands: not once the importer cancelled it (audit CR12-011). */
export const canAnswerQuestion = (s: Shipment) => !isCancelled(s);
export const canReplyQuestion = (st: St, a: Actor, s: Shipment, q: { org?: string }) =>
  !!person(st, a) && !isCancelled(s) && (onImporterSide(s, a.org) || (q.org ? a.org === q.org && agencyActs(st, a, s) : customsSees(st, a, s)));
/** Naming the bank a credit or a collection goes through: the importer, on a file paid through the banks. */
export const canNameBank = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && throughBanks(s) && importerSeat(s, a.org) && !!person(st, a)
  // a bank that issued the file's credit is bound by it from issue (UCP 600, Art. 7(b)): another bank only once it is cancelled
  && !(s.payment === "lc" && !!s.bank && st.docs[creditOf(st, s)?.doc ?? ""]?.submittedBy === s.bank);
/**
 * Asking another bank for the credit: the importer, until a credit is issued (a credit binds its issuing bank only from
 * issue, UCP 600 Art. 7(b); nothing binds the applicant to the bank it asked first), while its request is out with the
 * file's bank and nothing was presented to it. The first bank's request is withdrawn.
 */
export const canAskAnotherBank = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && importerSeat(s, a.org) && !!person(st, a) && !!s.bank
  && !(st.docs[creditOf(st, s)?.doc ?? ""]?.submittedBy === s.bank)
  && s.checklist.some((i) => i.type === "LC" && i.owner === s.bank && isOpen(i))
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank);
/**
 * Where the importer's bank declined the financing, how the file goes to another bank: asked afresh while the first
 * bank's credit request is out (askAnotherBank, which withdraws it), named where no bank is bound yet (nameBank), or not at
 * all once a credit is issued: it binds its bank until cancelled (UCP 600, Art. 7(b)).
 */
export const anotherBankFor = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor): "ask" | "name" | undefined =>
  canAskAnotherBank(st, s, a) ? "ask" : canNameBank(st, s, a) ? "name" : undefined;
/** Naming the seller's own bank on a file paid through the banks: the seller, from the banks verified on Sila. */
export const canNameSellerBank = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && throughBanks(s) && a.org === s.exporter && !!person(st, a);
/** Passing an eBL's title on: its holder, by its own people, while it is active on Sila. */
export const canTransferEbl = (st: St, a: Actor, e?: { state: string; holder: string }) =>
  !!e && e.state === "active" && e.holder === a.org && !!person(st, a);
/** Answering an eBL's surrender, or a request for paper in its place: the line or its agent it was asked of, by its own
 * people (an agent on its link registers first, as an eBL passes only between companies on Sila). */
export const canAnswerSurrender = (st: St, a: Actor, doc: { ebl?: { state: string; ask?: { to: string } } }) =>
  doc.ebl?.state === "surrendering" && doc.ebl.ask?.to === a.org && !!person(st, a);
// ------------------------------------------------------------------ corrections (the owner, 24 December 2026: each by
// whoever recorded it, with its reason in the history; audit round 3, property 11)
/** The filing number MicroClear gave, mistyped or keyed onto the wrong file: the brokerage that recorded it corrects it. */
/** Whether the goods were cleared at a GCC port the transport document says they were loaded at: the importer's side
 * says it (its own seat, or the broker running the file for it, and the file's broker), until the declaration is approved
 * (audit KRC-07, KDT-04). */
export const canAnswerStop = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && !!s.origin.stop && !isDeclaredState(s) && (importerSeat(s, a.org) || a.org === s.broker) && !!person(st, a);
/** The broker confirms it, for a right-hand drive vehicle on the file, until the declaration is approved (KRG-07). */
export const canAnswerVehicleException = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && !isDeclaredState(s) && a.org === s.broker && !!person(st, a)
  && s.docs.some((id) => st.docs[id]?.type === "VTITLE" && st.docs[id]?.drive === "right");
/** The invoice's paper original received: the broker on the file marks it, while the invoice is in and until the goods
 * are released (audit 228 KDT-13). */
export const canMarkInvoiceOriginal = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && !releaseOf(s) && !!s.broker && a.org === s.broker && !!person(st, a)
  && !!docOf(st, s, "INV");
/** The manifest's correction: the forwarder or the carrier's agent on the file marks it, by sea, until the goods are
 * released (audit 228 KDT-07). */
export const canMarkManifestFix = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && s.mode === "sea" && !releaseOf(s) && (a.org === s.forwarder || a.org === s.agent) && !!a.org && !!person(st, a);
/** What gaming machines or casino chips are for: the importer's side says it, until the declaration is approved. */
export const canAnswerGaming = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && !isDeclaredState(s) && (importerSeat(s, a.org) || a.org === s.broker) && !!person(st, a)
  && s.checks.some((c) => c.key === "gaming");
/** The importer's side says it, as it says what the goods did at a GCC port, until the declaration is approved. */
export const canAnswerReturn = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && kwGoodsIn(s) && !isDeclaredState(s) && (importerSeat(s, a.org) || a.org === s.broker) && !!person(st, a);
export const canCorrectFiling = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && a.org === s.broker && isDeclaredState(s) && !!filedNumber(s) && !!person(st, a);
/** A declaration the customs system cancelled, in any mode: its broker records it, and the declaration goes back to
 * preparation, the broker kept (the owner's decision on audit 228 KWF-09; the owner, 31 December: every mode). */
export const canRecordLapse = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && a.org === s.broker && filedInCustoms(s) && !releaseOf(s) && !!filedNumber(s) && !!person(st, a);
/** A declaration approved and not yet filed in the customs system: a licensed broker of its brokerage withdraws the
 * approval, with its reason, and the declaration goes back to draft, its documents open to correction again (the owner's
 * decision on audit 228 KCF-09; after filing, Sila records what the customs system did instead: correctFiling). */
export const canWithdrawApproval = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && declStage(s) === "approved" && !filedInCustoms(s) && isLicensedOn(st, a, s) && !!person(st, a);
/** Customs' release recorded with the wrong reference or day, or by mistake: the company that recorded it. */
export const canCorrectRelease = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && releaseOf(s)?.org === a.org && !!person(st, a);
/** The courier and tracking number of the originals sent: the company that sent them. */
export const canCorrectCourier = (st: St, s: Shipment, a: Actor) => {
  const sent = originalsSentBy(s, a.org);
  return !isCancelled(s) && !!sent && st.people[sent.by]?.org === a.org && !!person(st, a);
};
/** The seller's confirmation that the advance reached it, given in error: the seller, before the goods ship. */
export const canWithdrawAdvance = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && a.org === s.exporter && !!advanceReceivedOf(s) && !shipped(s) && !!person(st, a);
/** A file cancelled by mistake: the company that cancelled it, unless Sila removed that company or a bank ended the
 * file's credit on it; one Sila closed for nothing done on it, the importer's side (audit 228 KBS-10). */
export const canRestoreFile = (st: St, s: Shipment, a: Actor) =>
  isCancelled(s) && !closedByRemoval(s) && (closedIdle(s) ? actsForImporter(st, s, a) : cancelledBy(st, s) === a.org) && !creditCancelOf(s) && !!person(st, a);
/** A file Sila closes for nothing done on it since `before`: open, and not declared (actions.ts closeIdleFiles; audit 228
 * KBS-10). */
/** A file stops waiting for the broker named for it by the party the clearance was left to: not registered on Sila by
 * `due`, the day its working days ran out (actions.ts lapseNamedBrokers; decision 9). */
export const namedBrokerLapses = (st: St, s: Shipment, today: string, due: (named: string) => string) => {
  const named = clearanceNaming(s), broker = namedBroker(s);
  return !!named && !!broker && !!clearanceParty(s) && !isCancelled(s) && brokerAwaited(s) === broker && !st.orgs[broker]?.member && today >= due(named.at);
};
export const closesIdle = (s: Shipment, before: string) => !isCancelled(s) && !isDeclared(s) && lastActed(s) < before;
/** The carrier discharging at another port after loading: the importer's side records it, before the declaration. */
export const canChangeDischarge = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && actsForImporter(st, s, a) && shipped(s) && !isDeclaredState(s) && !!person(st, a);
/** The records a company may correct on a file now, in the order the file made them. */
export type CorrectionKind = "approval" | "filing" | "lapsed" | "release" | "courier" | "advance" | "restore" | "discharge";
export const correctionsFor = (st: St, s: Shipment, a: Actor): CorrectionKind[] => ([
  ["advance", canWithdrawAdvance], ["courier", canCorrectCourier], ["discharge", canChangeDischarge], ["approval", canWithdrawApproval], ["filing", canCorrectFiling],
  ["lapsed", canRecordLapse], ["release", canCorrectRelease], ["restore", canRestoreFile],
] as const).filter(([, can]) => can(st, s, a)).map(([k]) => k);
/** The ports the goods may be discharged at instead, by the file's mode and where they come from. */
export const dischargePosts = (s: Shipment) => Object.entries(POSTS).filter(([id, p]) => id !== s.post && p.mode === s.mode && postTakes(p, s.origin.from ?? s.origin.country)).map(([id]) => id);
/** Recording the carrier's acceptance of a surrender made in its own system (the eBL from the carrier's platform, which
 * answers there): the holder that surrendered it, under the carrier's reference (audit R3-1-019). */
export const canRecordSurrenderAccepted = (st: St, a: Actor, doc: { ebl?: { state: string; holder: string; ask?: unknown; dcsa?: { api?: unknown } } }) =>
  doc.ebl?.state === "surrendering" && !doc.ebl.ask && !!doc.ebl.dcsa?.api && doc.ebl.holder === a.org && !!person(st, a);
/** The buyer's bank takes the seller's documents: a credit's issuing bank, or a collecting bank that accepted the
 * collection (URC 522 Art. 1(c)). */
const bankTakesDocs = (s: Shipment) => throughBanks(s) && (s.payment === "lc" || collectingAnswer(s) === "accepted");
/** Presenting a set to the buyer's bank: the seller that made it (the beneficiary, or the drawer), once the buyer named its bank. */
export const canPresentSet = (st: St, s: Shipment, a: Actor, set: { org: string; to?: string }) =>
  bankingLive(s) && bankTakesDocs(s) && a.org === s.exporter && set.org === a.org && !!s.bank && !set.to && !!person(st, a);
/** Presenting the documents as they are, when Sila's pre-check found something in them: the seller, once its bank is named. */
export const canPresentNow = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && bankTakesDocs(s) && a.org === s.exporter && !!s.bank && !!person(st, a);
/** Recording what was done with a presented set: the bank it was presented to, its own people or its desk on the link. */
export const canActOnSet = (st: St, a: Actor, set: { to?: string }) => !!set.to && set.to === a.org && kind(st, a) === "bank" && !!person(st, a);
type OriginalsSet = Pick<BankSet, "to" | "received" | "acts" | "replacedBy" | "declined" | "originalsSent" | "paperIn" | "short"> & { docs?: string[] };
/** The seller records sending a set's originals to the importer's bank (by courier, itself or through its own bank), once,
 * while that bank hasn't recorded them received; and the ones a collecting bank advised missing or other than listed,
 * once, while it holds the documents (URC 522 Art. 12(a)). */
export const canSendSetOriginals = (st: St, s: Shipment, a: Actor, set: OriginalsSet) =>
  bankingLive(s) && a.org === s.exporter && !!person(st, a)
  && ((awaitingOriginals(set) && !setOriginalsSent(set) && (!onRegister(st, s) || certsToBank(st, s, set.docs ?? []).length > 0) && !(s.payment === "lc" && eucp(st, s))) || shortOwed(set)
    || (paperOptional(st, s, set) && !setOriginalsSent(set)));
/**
 * The seller records the day its courier delivered a credit's originals to the bank, from the tracking, while the bank
 * hasn't recorded them received: the pre-check then reads the presentation as of that day (audit 228 KTF-06). Under
 * eUCP the presentation is in Sila; a collection has no presentation period to read.
 */
export const canRecordDelivered = (st: St, s: Shipment, a: Actor, set: OriginalsSet) =>
  bankingLive(s) && a.org === s.exporter && !!person(st, a) && s.payment === "lc" && !eucp(st, s) && !!setOriginalsSent(set) && awaitingOriginals(set);
/**
 * Under an eUCP credit the documents in Sila are the presentation, and the bank examines them without waiting for paper.
 * A presentation may still be partly on paper (eUCP 2.1 Art. e5): the seller may send paper originals to the bank and
 * record it, and the bank record them received, while the bank hasn't released or returned the documents (the owner,
 * 5 November: hybrid allowed, nothing waits on it).
 */
const paperOptional = (st: St, s: Shipment, set: OriginalsSet) => s.payment === "lc" && eucp(st, s) && !!set.to && !replacementOf(set) && !bankDeclined(set)
  && !(actsOf(set) ?? []).some((k) => k.kind === "released" || k.kind === "returned");
/** The file's bill is an eBL issued in Sila: it reaches the bank on the register, and that is the set received, but
 * for the certificates an agency takes only on paper, which still go by courier. */
const onRegister = (st: St, s: Shipment) => eblOnRegister(st, s);
/** The bank the set went to records its originals received, under its own reference, before it examines or presents them;
 * and the ones it advised missing or other than listed, once the seller sent them. */
export const canReceiveOriginals = (st: St, s: Shipment, a: Actor, set: OriginalsSet) => bankingLive(s) && canActOnSet(st, a, set)
  && ((awaitingOriginals(set) && !paperInOf(set) && (!onRegister(st, s) || certsToBank(st, s, set.docs ?? []).length > 0) && !(s.payment === "lc" && eucp(st, s))) || shortDue(set)
    || (paperOptional(st, s, set) && !!setOriginalsSent(set) && !paperInOf(set)));
/** The importer's bank sends its advice, by its own people, on documents it holds for the importer (adviceDue). */
export const canSendAdvice = (st: St & { bankSets?: BankSet[] }, s: Shipment, a: Actor, set: BankSet) => bankingLive(s) && canActOnSet(st, a, set) && adviceDue(s, set, st.bankSets ?? []);
/** An amendment to the credit binds its beneficiary once it accepts it: the seller answers it (UCP 600, Art. 10), as it
 * stands: an upload its bank corrected is answered as corrected, never as first sent (D439). */
export const canAnswerAmendment = (st: St, s: Shipment, a: Actor, docId: string) =>
  bankingLive(s) && a.org === s.exporter && !!person(st, a) && amendmentWaiting(st, s)?.id === docId;
/** The bank refused the presentation: the applicant tells it whether it waives the discrepancies (UCP 600, Art. 16 (b));
 * whether to take the documents remains the bank's decision. */
export const canAnswerWaiver = (st: St, s: Shipment, a: Actor, set: { to?: string; acts?: { kind: string; disposal?: string }[]; waiver?: unknown; replacedBy?: string }) =>
  bankingLive(s) && s.payment === "lc" && importerSeat(s, a.org) && !!person(st, a) && !!set.to && set.to === s.bank && set.acts?.[set.acts.length - 1]?.kind === "discrepant"
  // once per refusal, and only while the bank holds the documents for the applicant's word (UCP 600 Art. 16(c)(iii)(a)-(b))
  && !set.waiver && ["holding", "waiver"].includes(set.acts[set.acts.length - 1].disposal ?? "")
  // and on the presentation that stands: one the seller's corrected presentation replaced is no longer the bank's to
  // decide on (its acts refuse it, bank.ts nextActs), so no waiver goes on it (audit FE-109: taken on the replaced set,
  // and its notice read the standing set's)
  && !replacementOf(set);
/** The importer answers its bank on the documents held for it (bank.ts importerAsk): once it has said it pays, that
 * stands, and the bank records the rest. */
export const canAnswerPresentation = (st: St, s: Shipment, a: Actor, set: Parameters<typeof importerAsk>[1]) =>
  bankingLive(s) && importerSeat(s, a.org) && !!person(st, a) && !!importerAsk(s, set);
/**
 * The bank holds the file's documents (presented under its credit, or sent to it for collection) and hasn't settled
 * them: it acts on them as UCP 600 or its instructions under URC 522 require, so the file isn't cancelled from under it.
 */
export const bankHolds = (st: { bankSets?: { shipment: string; to?: string; replacedBy?: string }[] }, s: Pick<Shipment, "id" | "bank" | "bankSettled">) =>
  !!s.bank && !bankSettledAt(s) && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy);
/**
 * The file's credit stands: issued by its bank, not expired (a Kuwait day past its expiry, nothing more can be presented
 * under it), and not cancelled by agreement. While it does, the file is cancelled only through the credit's own
 * cancellation, with its beneficiary's agreement (UCP 600 Art. 10(a)).
 */
export const creditStands = (st: St, s: Shipment, at = clock()) => {
  const k = creditOf(st, s), d = k ? st.docs[k.doc] : undefined;
  // (drawn and settled, it is used: nothing is left under it to cancel)
  return !!k && !!d && fromBank(st, k.doc) && !creditCancelled(s) && !bankSettledAt(s)
    // (through the extended last day where the banks are closed on its expiry: UCP 600 Art. 29(a), audit DEF-006)
    && (!k.expiry || kwDay(lastDayOf(k, k.expiry)) >= kwDay(new Date(at).toISOString()));
};
/** The bank that issued the file's credit (its last version in force). */
const issuer = (st: St, s: Shipment) => { const k = creditOf(st, s); return k ? st.docs[k.doc]?.submittedBy : undefined; };
/** A cancellation of the credit asked of its bank, and no outcome recorded yet. */
const cancelling = (s: Shipment) => !!creditCancelOf(s) && !cancelOutcome(s);
/** The credit's bank sends the cancellation the applicant asked for to the beneficiary, under its reference (MT707, a cancellation request). */
export const canSendCreditCancel = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !cancelSent(s) && a.org === issuer(st, s) && !!person(st, a);
/** The beneficiary agrees to the credit's cancellation, or keeps the credit: once, after its bank sent it. */
export const canAnswerCreditCancel = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !!cancelSent(s) && !cancelAnswer(s) && a.org === s.exporter && !!person(st, a);
/**
 * The credit's bank records the outcome under its reference: cancelled with the beneficiary's agreement (given here, or
 * through its bank), or standing. A beneficiary that kept the credit here isn't recorded as agreeing.
 */
export const canRecordCreditCancel = (st: St, s: Shipment, a: Actor, cancelled = true) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !!cancelSent(s) && a.org === issuer(st, s) && !!person(st, a)
  // (the beneficiary's answer given in Sila decides it: kept, it isn't recorded cancelled; agreed, it isn't recorded
  // standing, the bank having sent the cancellation itself: UCP 600 Art. 10(a); manual run E5)
  && cancelAccepted(s) !== (cancelled ? false : true);
/** The bank asked for the credit decides whether to issue it: it may decline, with its reference and its reason (not a credit it issued). */
export const canDeclineCredit = (st: St, s: Shipment, a: Actor) =>
  isLive(s) && s.payment === "lc" && kind(st, a) === "bank" && !!person(st, a) && s.checklist.some((i) => i.type === "LC" && i.owner === a.org && stillToCome(i));
/**
 * The bank the importer named for its collection answers it: takes it on, under its reference, or declines it with its
 * reason (URC 522, Art. 1(c)), until it has recorded anything on documents presented to it.
 */
export const canAnswerCollection = (st: Pick<State, "orgs" | "people" | "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "cad" && s.bank === a.org && kind(st, a) === "bank" && !!person(st, a) && !collectingOf(s)
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && !!actsOf(x)?.length);
/** Releasing goods consigned to a bank: that bank, once, by its own people or its desk on the link. */
/** The bank the goods are consigned to releases them apart only without an eBL: with one, endorsing it to the importer releases them. */
/** The credit's bank declines an amendment the applicant asked of it (amending is its decision, UCP 600 Art. 10(a)). */
export const canDeclineAmendment = (st: St, s: Shipment, a: Actor, it: { type: string; owner: string; amendAsked?: unknown }) =>
  bankingLive(s) && s.payment === "lc" && it.type === "LC" && !!it.amendAsked && it.owner === a.org && kind(st, a) === "bank" && !!person(st, a);
/**
 * The seller's collection instruction (URC 522 Art. 4): given with its shipping documents, once the deal stands (its
 * proforma in) and the importer has named the bank that collects, which the instruction names; changed until its
 * documents go for collection.
 */
/** The holder that asked an amendment of the bill withdraws it, while the issuer hasn't reissued (an eBL's holder; on paper
 * the importer or its broker, who asked it). */
export const canWithdrawBlAmendment = (st: Pick<State, "docs" | "people">, s: Shipment, a: Actor) => {
  if (!billAmendAsked(s)) return false;
  const doc = issuedBillDoc(st, s);
  return isEbl(doc) ? holdsActiveEbl(doc, a.org) : importerSeat(s, a.org) || a.org === s.broker;
};
export const canSetCollectionTerms = (st: St & { bankSets?: { shipment: string; org: string; to?: string; declined?: unknown }[] }, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "cad" && a.org === s.exporter && !!person(st, a) && !!s.bank && !proformaPending(s)
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.org === s.exporter && !!x.to && !x.declined);
/** The seller instructs the collecting bank once the importer didn't pay (or accept), or the accepted draft went unpaid at
 * maturity: once for each (URC 522 Art. 26(c)). */
export const canInstructCollection = (st: St, s: Shipment, a: Actor, set: Pick<BankSet, "to" | "acts" | "instruction">) => {
  const last = actsOf(set)?.at(-1), given = unpaidInstruction(set);
  // one instruction on each advice of non-payment; holding is "pending further instructions", so another may follow it
  return s.payment === "cad" && !isCancelled(s) && a.org === s.exporter && !!person(st, a) && !!set.to && set.to === s.bank && !!last
    && (last.kind === "unpaid" || last.kind === "dishonoured") && !(given && unpaidInstructionKind(set) !== "hold");
};
/**
 * The importer's bank not on Sila (on its link, or not on the file at all) works in its own system: once it has released
 * the documents to the importer (against payment or acceptance of a collection, URC 522 Art. 7; settled under a credit),
 * the importer records that release under the bank's reference, once, while they are still with that bank. A bank on
 * Sila records its release itself, and an eBL is released by the bank endorsing it.
 */
/**
 * A bank that has joined the file: one with an account on Sila, or one that has opened the link to the file its customer
 * sent it, or acted there. Sila e-mails only a bank that has joined; one that hasn't hears from its customer, who sends it
 * the link the way they already talk.
 */
export const bankJoined = (st: Pick<State, "orgs" | "requests"> & Partial<Pick<State, "bankSets" | "docs">>, s: Pick<Shipment, "id" | "collecting" | "docs">, bank: string) =>
  !!st.orgs[bank]?.member || st.requests.some((r) => r.shipment === s.id && r.to === bank && !!requestOpened(r))
  || collectionAnsweredBy(s, bank)
  || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === bank && (!!receivedOf(x) || !!actsOf(x)?.length || !!adviceOf(x)))
  // (a document it sent, the credit it issued; an eBL it took and passed on)
  || s.docs.some((id) => { const d = st.docs?.[id]; return d?.submittedBy === bank || eblActedBy(d, bank); });
/** Whom Sila may remind by e-mail on a file: anyone but a bank that hasn't joined it. */
export const remindable = (st: Pick<State, "orgs" | "requests"> & Partial<Pick<State, "bankSets" | "docs">>, s: Pick<Shipment, "id" | "collecting" | "docs">, org: string) =>
  st.orgs[org]?.kind !== "bank" || bankJoined(st, s, org);
export const canRecordBankRelease = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  bankReleaseOpen(st, s, a) && !bankWorksHere(st, s);
/**
 * The importer records its bank's release of the paper documents from the bank's notice, under the bank's reference,
 * once, while they are with that bank: whether or not the bank works on Sila, so the file never waits on a bank acting
 * here (docs/build/MVP-PLAN.md §1). A bank working on Sila has them once they were presented to it there and it holds
 * the originals (it releases the paper it received, not the copies), and may record its release first; an eBL is
 * released by the bank endorsing it.
 */
export const canRecordBankReleaseFromNotice = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  bankReleaseOpen(st, s, a) && (!bankWorksHere(st, s) || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !!presentedOn(x) && !replacementOf(x) && !awaitingOriginals(x)));
const bankReleaseOpen = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  importerSeat(s, a.org) && !!person(st, a) && bankReleaseDue(st, s);
/**
 * The importer's bank not working on Sila holds the documents: the importer settles with it there and records its
 * release here, under the bank's reference (the act table's `bank.settle`; the importer's "Settle with …").
 */
export const bankSettlesOutside = (st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "bankSets">>, s: Shipment) =>
  bankReleaseDue(st, s) && !bankWorksHere(st as St & Partial<Pick<State, "bankSets">>, s);
const bankReleaseDue = (st: Pick<State, "docs"> & Partial<Pick<State, "bankSets">>, s: Shipment) => {
  if (isCancelled(s) || isClosed(s) || !s.bank || bankReleaseOf(s) || eblActive(st, s)) return false;
  // an eBL's title passes in Sila, the bank endorsing it to the importer: nothing to record. A bank releases the
  // documents presented to it, the transport document among them: none in yet, nothing is released
  if (s.billKind === "ebl" || !s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && docIn(i))) return false;
  const w = docsWithBank({ bankSets: st.bankSets ?? [] }, s);
  if (!w || w.bank !== s.bank || w.ended) return false;
  // (the credit being amended: its documents wait on the amendment, asked of the bank or issued and not yet answered by
  // the seller, so nothing is settled under it meanwhile (UCP 600 Art. 10); audit run 2 t4-04, "Settle with the bank"
  // while the amendment was asked)
  if (s.payment === "lc" && (s.checklist.some((i) => i.type === "LC" && !!amendmentAsked(i)) || !!amendmentWaiting(st, s))) return false;
  // a set the bank has acted on is released only where its next act may be the release: refused under the credit and
  // not honoured, it is returned, never released (UCP 600 Art. 16; bank.ts nextActs; manual run E5 offered "Record its
  // release" once the importer had declined to waive)
  // (and one it holds the originals of in Sila waits for its decision: the importer's record of their release can't
  // come before the bank examined them, honoured under a credit, presented under a collection; audit FL-03)
  const acted = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && (!!actsOf(x)?.length || !!receivedOf(x)));
  return !acted.length || acted.some((x) => nextActs(s, x, st.bankSets ?? []).some((k) => k === "released" || k === "accepted" || k === "delivered"));
};
/** The importer's bank works on the file in Sila: it has an account, took the collection on there, acted on its link, or
 * had a set presented to it there. A presentation made to the bank in Sila is the bank's to examine and release there
 * (UCP 600 Arts. 14(b), 16; URC 522 Art. 7; CLAUDE.md: a credit's documents are examined by the bank): its customer
 * waits on it, never settles "outside" and records a release the bank hasn't given (round 2 FC-103: under a credit the
 * bank issued on its link, the importer was led to settle and record while the bank's page waited for the originals). */
/** The file's bank works on Sila: its record of a release is its own, the importer's only its word (audit KWF-03). */
export const bankOnSila = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment) => bankWorksHere(st, s);
/** The bank says whether the importer's record of its release, made from its notice while it works on Sila, is right. */
export const canAnswerBankRelease = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  !isCancelled(s) && a.org === releaseToConfirm(s)?.bank && !!person(st, a);
const bankWorksHere = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment) => !!st.orgs[s.bank ?? ""]?.member || collectingAnswer(s) === "accepted"
  || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x) && (!!presentedOn(x) || !!receivedOf(x) || !!actsOf(x)?.length || !!adviceOf(x)));
/** Releasing the goods consigned to it: the bank, once, while it holds them (after a collection ended unpaid too: they
 * stay at its disposal until it releases them). */
/**
 * A paper bill of lading to the bank's order that the bank doesn't hold yet: documents were presented to it under the
 * credit or the collection, and none of their originals is in. A bank endorses only a bill it holds, and the line
 * delivers only against the endorsed original (the owner, 3 November); goods that arrive first go against its shipping
 * guarantee. A waybill or a road or air consignment note takes the bank's release without any original.
 */
export const billNotHeld = (st: Pick<State, "docs"> & Partial<Pick<State, "bankSets" | "papers">>, s: Shipment, bank: string) => {
  if (s.mode !== "sea" || eblActive(st, s)) return false;
  const tr = docOf(st, s, "BL");
  // (by the bill on the file, or before it is in by the file's own carriage: a sea waybill has no original to hold, the
  // full walks of 22 December met the bank "waiting for the originals" on a waybill file cancelled before its waybill)
  if (tr ? !orderBill(tr, s) : !billOfTitle(s)) return false;
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank && !replacementOf(x) && !bankDeclined(x));
  // (no set presented to it yet is no original in its hands either: audit t4-02, the bank offered the endorsement before
  // any set reached it)
  return !sets.some((x) => !!receivedOf(x));
};
/**
 * Under a collection, whether the collecting bank may release the goods to the importer: the documents presented to it
 * and, against payment (D/P), released as it pays (the bank's "released" is delivery against payment, URC 522 Art. 7(a)),
 * or against acceptance (D/A) once it accepted the draft; already paid, delivered, or on the seller's instruction to
 * deliver after non-payment. Never before the documents were presented to the importer, and never to an importer that
 * refused while the bank holds them for the seller (URC 522 Art. 4(a)(i), 7, 10, 26(c); audit t4-03, ws3-13). Once the
 * collection ended unpaid, the seller's own instruction on the goods decides (unpaidEnded, holdInstruction). Under a
 * credit the release stays the bank's call (the owner, 31 October).
 */
export const collectionReleases = (st: Partial<Pick<State, "bankSets">>, s: Shipment, bank: string) => {
  if (s.payment !== "cad" || unpaidEnded({ bankSets: st.bankSets ?? [] }, s, bank)) return true;
  return (st.bankSets ?? []).some((x) => {
    if (x.shipment !== s.id || x.to !== bank || replacementOf(x) || bankDeclined(x)) return false;
    const acts = actsOf(x) ?? [], last = acts.at(-1)?.kind;
    if (acts.some((y) => y.kind === "paid" || y.kind === "released" || y.kind === "delivered" || (y.kind === "accepted" && s.collection === "da"))) return true;
    if (last === "unpaid") return unpaidInstructionKind(x) === "deliver";
    return last === "presented" && s.collection !== "da";
  });
};
export const canReleaseGoods = (st: St, s: Shipment, a: Actor) =>
  !isCancelled(s) && !!bankHoldOf(s) && !holdReleased(s) && holdingBank(s) === a.org && kind(st, a) === "bank" && !!person(st, a)
  && !billNotHeld(st, s, a.org) && collectionReleases(st as Partial<Pick<State, "bankSets">>, s, a.org)
  // (a straight eBL that names the bank as consignee stops with it: the bank releases the goods it holds it for)
  && (!eblActive(st, s) || straightEblHeldBy(st, s, a.org));
/**
 * The goods have arrived and the original bills of lading are still with the importer's bank (under a credit or a
 * collection): the importer records the shipping guarantee its bank issued to the carrier, once, under the bank's
 * reference, while the delivery order is still to come. The guarantee is the bank's to issue; Sila keeps it as the
 * importer states it.
 */
export const canRecordGuarantee = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) => {
  if (!importerSeat(s, a.org) || !person(st, a) || isCancelled(s) || isClosed(s) || guaranteeStage(s)) return false;
  if (s.mode !== "sea" || !paperBills(s) || !hasArrived(s)) return false;
  if (!s.checklist.some((i) => i.type === "DO" && isOpen(i)) || !s.checklist.some((i) => i.type === "BL" && docIn(i))) return false;
  const w = docsWithBank({ bankSets: st.bankSets ?? [] }, s);
  // the originals still with the bank; or outside the banks, by courier and not in yet
  return (!!w && !w.ended) || billsOnTheWay(s);
};
/** The earliest day a bank's act on the shipping documents can bear (its shipping guarantee to the carrier, which names
 *  the bill; its release of the documents): the bill of lading's, though the file was opened after (manual run 13,
 *  M150: a bank's guarantee of the day before the importer opened the file in Sila could only be recorded as of that
 *  day); the file's opening while no bill is in. */
export const bankActFrom = (st: Pick<State, "docs">, s: Shipment) => kwDay(docOf(st, s, "BL")?.date ?? s.createdAt);
/** The earliest day a body's duty exemption for the shipment can bear: the invoice's (or the proforma's) it rests on,
 *  where that is before the file was opened, else the file's opening (the class of M150). */
export const exemptionFrom = (st: Pick<State, "docs">, s: Shipment) => {
  const d = docOf(st, s, "INV")?.date ?? docOf(st, s, "PROFORMA")?.date;
  const opened = kwDay(s.createdAt);
  return d && kwDay(d) < opened ? kwDay(d) : opened;
};
/**
 * Outside the banks, by sea, the original bills of lading on their way to the importer by courier from
 * whoever holds them, and not yet recorded in its hands: the delivery order is collected with one.
 */
export const billsOnTheWay = (s: Shipment) => billsOut(s);
/**
 * The letters of credit a new file to this supplier may be drawn under, as a further shipment: on the importer's other
 * live files, in, allowing partial shipments (field 43P; unstated, they are allowed: UCP 600 Art. 31 a) and not expired
 * (Art. 6 d). One per credit, from its first file, with what is left to draw and the latest shipment date (field 44C):
 * every drawing together stays within the credit's amount and its tolerance (Art. 30 a, 31 a), and the goods ship by
 * that date, never carried to the next banking day (Art. 29 c). Drawn in full or past it, the credit is still offered,
 * saying an amendment is needed: the bank decides it (audit 228 KTF-01).
 */
/** `state`: drawn in full or past its latest shipment date (an amendment is needed), what is left, or no amount stated */
/** A credit a further shipment may be drawn under: its amount with its tolerance (`most`), what its files drew on it
 * through Sila (`drawn`; its bank keeps the balance, as it may be drawn outside Sila too: audit 228 KTF-09), its latest
 * shipment date (field 44C), and whether drawing again needs an amendment (drawn in full, or the date passed). */
export type CreditDraw = { file: string; ref: string; currency: string; most: number; drawn: number; latestShipment?: string; state: "amount" | "shipment" | "left" | "none" };
export function creditsToDraw(st: Pick<State, "docs" | "shipments">, importer: string, exporter: string): CreditDraw[] {
  const out: CreditDraw[] = [], today = kwDay(new Date(clock()).toISOString());
  for (const o of [...st.shipments].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
    if (o.importer !== importer || o.exporter !== exporter || o.payment !== "lc" || isCancelled(o)) continue;
    const k = creditOf(st, o), d = k ? st.docs[k.doc] : undefined;
    // (to the day its expiry is carried to where that day the bank is closed, UCP 600 Art. 29(a), bank.ts lastDayOf:
    // audit R3-5-003, a credit expiring on a Friday was no longer offered on it)
    if (!k?.ref || !d || !k.partials || (k.expiry && kwDay(lastDayOf(k, k.expiry)) < today) || out.some((x) => x.ref === k.ref)) continue;
    // (what the invoices in on its files have drawn, in its currency: a file without its invoice yet has drawn nothing)
    const drawn = st.shipments.filter((x) => !isCancelled(x) && x.importer === importer && (x.id === o.id || x.drawnUnder?.file === o.id))
      .reduce((n, x) => { const inv = docOf(st, x, "INV"); return n + (inv?.total && (inv.currency?.trim().toUpperCase() || x.currency) === k.currency ? inv.total : 0); }, 0);
    const most = k.amount !== undefined ? Math.round(k.amount * (100 + (k.tolerance ?? 0))) / 100 : undefined;
    const left = most !== undefined ? Math.max(0, Math.round((most - drawn) * 100) / 100) : undefined;
    const late = !!k.latestShipment && kwDay(k.latestShipment) < today;
    out.push({ file: o.id, ref: k.ref, currency: k.currency, most: most ?? 0, drawn: Math.round(drawn * 100) / 100, latestShipment: k.latestShipment,
      state: left === 0 ? "amount" : late ? "shipment" : left !== undefined ? "left" : "none" });
  }
  return out;
}
/** The importer records the original bills received, once: by courier from whoever sent them. */
// (past the declaration too, until the goods are released: by sea and land under one multimodal bill, the declaration is
// approved before the originals come, and the goods are delivered at the border against one; manual run 8, M128)
// (and only originals Sila knows are owed to it: a button whose dialog has nothing to record did nothing, audit SCR-015)
// (and past the release while the goods went against a shipping guarantee: one original is handed in for it; audit t3-02)
export const canReceiveBills = (st: St, s: Shipment, a: Actor) => importerSeat(s, a.org) && !!person(st, a) && !isCancelled(s) && (!isDone(s) || guaranteeOut(s)) && (billsOnTheWay(s) || certsOnTheWay(s))
  && !!originalsOwed(st, s);
/** Outside the banks, original certificates alone sent to the importer, not yet recorded arrived: it records them received
 * as it would the bills (the owner, OD-83). */
export const certsOnTheWay = (s: Shipment) => { const sent = originalsSending(s); return !throughBanks(s) && !!sent?.what?.certs?.length && !sent.what.bills && !originalsReceived(s); };
/**
 * Delivered against the bank's shipping guarantee, and the bank has since released the original bills: the importer
 * records that it handed one to the shipping agent and got the guarantee back (or the agent, that it took it and gave
 * the guarantee back), once. The importer then returns it to its bank, which cancels it.
 */
export const canReturnGuarantee = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  guaranteeOut(s) && !isCancelled(s) && !!person(st, a) && (importerSeat(s, a.org) || (!!s.agent && a.org === s.agent))
  && s.checklist.some((i) => i.type === "DO" && docIn(i)) && !docsWithBank({ bankSets: st.bankSets ?? [] }, s) && !billsOnTheWay(s);
/**
 * The bank's shipping guarantee still out keeps a file on a desk, released or not (the owner, 6 November): the importer's
 * until the bank records it cancelled (a bank that works outside Sila: until the importer returned it), the shipping
 * agent's until an original bill of lading is handed in for it. The bank's own: view.ts bankKeeps.
 */
export const guaranteeKeeps = (st: Pick<State, "orgs" | "requests"> & Partial<Pick<State, "bankSets" | "docs">>, s: Shipment, org: string) => {
  const g = guaranteeStage(s), bank = guaranteeBank(s);
  if (!g || g === "cancelled" || isCancelled(s)) return false;
  if (!!s.agent && org === s.agent) return guaranteeOut(s);
  if (importerSeat(s, org)) return g !== "returned" || (!!bank && bankJoined(st, s, bank));
  return false;
};
/**
 * The file is open for this company: not done (engine.ts isDone: cancelled, or its goods released), or the bank's
 * shipping guarantee still out keeps it open for whoever has a step on it. The one test every reader takes: the home
 * screens' lists, the file list's Open and Archive, the broker's client cards and its past files (manual run E1 again:
 * the importer's file list archived a file whose declaration was approved and filed, while its home asked it to mark
 * the goods released, and the broker's client card counted the same file past).
 */
export const openFor = (st: Parameters<typeof guaranteeKeeps>[0], s: Shipment, org: string | undefined) => !isDone(s) || (!!org && guaranteeKeeps(st, s, org));
/** The guarantee given back to the importer: it records it returned to its bank, once, while the bank hasn't recorded it
 * cancelled. */
export const canReturnGuaranteeToBank = (st: St, s: Shipment, a: Actor) =>
  guaranteeStage(s) === "handedIn" && !isCancelled(s) && importerSeat(s, a.org) && !!person(st, a);
/** The bank that issued it records it cancelled, once an original bill was handed in in its place: its liability under
 * it ends there (once the importer returned it, or the guarantee came back to it another way). A bank that works on the
 * file outside Sila cancels it in its own system: the file ends with the importer's return of it. */
export const canCancelGuarantee = (st: St & Pick<State, "requests"> & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  ["handedIn", "returned"].includes(guaranteeStage(s) ?? "") && !isCancelled(s) && !!guaranteeBank(s) && a.org === guaranteeBank(s) && !!person(st, a)
  && bankJoined(st, s, guaranteeBank(s)!);
/** The applicant checks the credit its bank issued against its application, once for each version, while no amendment
 * it asked is open (UCP 600 Art. 10). */
/** Paid in advance: the seller confirms the importer's payment reached its account, once, while the file waits for it
 * (whether the transfer confirmation is in or not: the money in its account is what it ships on). */
export const canConfirmPayment = (st: St, s: Shipment, a: Actor) =>
  (a.org === s.exporter || !!ownDeal(s, a.org)) && !!person(st, a) && !isClosed(s) && s.payment === "advance" && advancePending(s, a.org);
/**
 * Paid in advance: the importer says it has paid, once, while the seller still waits for it — its own word, with the
 * day, and no document. It pays at its bank, outside Sila; the bank's transfer confirmation is worth having and Sila
 * asks for it, but a sale never waits on a document for a payment made elsewhere (the owner, 1 November). Once the
 * transfer confirmation is in there is nothing left to say: the document says it.
 */
/** Whoever asked for a document opens what was sent for it: once, to say it has seen it. */
export const canOpenAsked = (st: St, s: Shipment, a: Actor, key: string) =>
  !!person(st, a) && s.checklist.some((i) => i.key === key && rowAskedBy(i, a.org) && docIn(i) && !askerOpened(i));
/** The importer says the invoice's prices differ from its seller's proforma by agreement: while the check against the
 * proforma flags them (engine.ts proformaCheck), on a file still being worked. */
export const canConfirmPriceChange = (st: St, s: Shipment, a: Actor) =>
  importerSeat(s, a.org) && !!person(st, a) && !isClosed(s) && !isCancelled(s) && !!priceDecision(s);
export const canMarkPaid = (st: St, s: Shipment, a: Actor, seller = s.exporter) => {
  if (!importerSeat(s, a.org) || !person(st, a) || isClosed(s) || s.payment !== "advance" || (seller !== s.exporter && !ownDeal(s, seller))) return false;
  // (to each seller its own: the first supplier, or a further one under its own deal, SCN-007)
  const pf = dealRow(s, seller, "P-PROFORMA"), tr = dealRow(s, seller, "P-SETTLE");
  return advancePending(s, seller) && !advanceSentOf(s, seller)
    // (it pays against the proforma: until that is in there is nothing to have paid against)
    && !(pf && !docIn(pf))
    && !!tr && stillToCome(tr);
};
/** A collection that ended unpaid with the documents back (or the accepted draft dishonoured and returned): goods consigned
 * to its bank stay at the bank's disposal, released where the seller instructs (URC 522 Art. 10). */
export const unpaidEnded = (st: Pick<State, "bankSets">, s: Shipment, bank: string) => {
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank);
  return s.payment === "cad" && sets.some((x) => actsOf(x)?.some((y) => y.kind === "returned")) && !sets.some((x) => actsOf(x)?.some((y) => y.kind === "released" || y.kind === "accepted" || y.kind === "paid"));
};
/** Goods consigned to the collecting bank, its collection ended unpaid and the documents back with the seller, not yet
 * released: the bank holds them at the seller's disposal, and the file stays open until it records them released (URC 522
 * Art. 10; owner, 13 November). (While the collection runs, the bank holds the documents: bankHolds.) */
export const bankKeepsGoods = (st: Partial<Pick<State, "bankSets">>, s: Shipment) =>
  !!bankHoldOf(s) && !holdReleased(s) && unpaidEnded({ bankSets: st.bankSets ?? [] }, s, holdingBank(s)!);
/** The seller instructs that bank on the goods: release them to a party it names, or keep them (owner, 13 November).
 * Any person of the seller's, on its link or its account. */
export const instructsBankOnGoods = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  !isCancelled(s) && bankKeepsGoods(st, s) && a.org === s.exporter && !!person(st, a);
/** The companies Sila staffs on the platform: customs, the agencies, lines and agents, banks. A trading company or a
 * brokerage runs its own team. */
const staffedBySila = (st: St, org: string) => !!st.orgs[org] && st.orgs[org].kind !== "trading" && st.orgs[org].kind !== "broker";
/**
 * Sila adds a person at any company with an account: the first person at one it staffs (a customs post's head, an
 * agency's; a bank's, line's or ship agent's, which opens its account), or another seat at a trading company or
 * brokerage, which hears of it (the owner, 30 October and 3 November).
 */
export const canAddPersonAt = (st: St, a: Actor, org: string) =>
  staffCan(st, a, "companies") && !!st.orgs[org] && !st.orgs[org].removed && (staffedBySila(st, org) || !!st.orgs[org].member);
/** ...and removes someone it added at a company it staffs (Sila's own staff are managed apart). */
export const canRemovePersonAt = (st: St, a: Actor, org: string, person: string) =>
  staffCan(st, a, "companies") && staffedBySila(st, org) && st.orgs[org].kind !== "operator" && st.people[person]?.org === org && !st.people[person].left;
/** ...and corrects the name of anyone there, one who has left included (the history names them). */
export const canRenamePersonAt = (st: St, a: Actor, org: string, person: string) =>
  staffCan(st, a, "companies") && staffedBySila(st, org) && st.orgs[org].kind !== "operator" && st.people[person]?.org === org;
/** Sila keeps the directory of shipping lines and agents that files name. */
export const canAddOrg = (st: St, a: Actor) => staffCan(st, a, "companies");
/** Sila's staff acts, each shown only to a seat holding its permission, as each command needs it (audit CR3-007, CR10-008). */
export const canEditOrg = (st: St, a: Actor) => staffCan(st, a, "companies");
export const canSuspendOrg = (st: St, a: Actor) => staffCan(st, a, "remove");
/** Switching payments off or on for a company that pays for its files (an importer, a brokerage): Sila's admin. */
export const canSetPayments = (st: St, a: Actor, o: Pick<Org, "kind">) => staffCan(st, a, "remove") && (o.kind === "trading" || o.kind === "broker");
export const canDecideVerification = (st: St, a: Actor) => staffCan(st, a, "companies");
export const canDecideAlert = (st: St, a: Actor) => staffCan(st, a, "companies");
export const canEditRules = (st: St, a: Actor) => staffCan(st, a, "rules");
export const canDeleteAccount = (st: St, a: Actor) => staffCan(st, a, "accounts");

// ---------------------------------------------------------------- people asking to join customs from a colleague's link
/** A head at customs (at any post, or none): who decides who works there. */
export const customsHead = (st: St, a: Actor) => {
  const p = person(st, a);
  return kind(st, a) === "customs" && !!p && isAdmin(p);
};
/** Reads the post's whole journal (audit 228 KGV-06): its head (the pre-arrival desk's head: every post's) and an officer
 * the head gave it to; any other officer reads their own entries alone. Held by the server (projection.ts). */
export const readsPostJournal = (p: Person | undefined) => !!p && (isAdmin(p) || !!p.journal);
/** Gives an officer the post's journal, or takes it back: the head of the officer's post (the desk's head: any post's),
 * for an officer who isn't a head. */
export const givesJournal = (st: St, a: Actor, personId: string) => {
  const me = person(st, a), p = st.people[personId];
  return customsHead(st, a) && onTeam(st, a, personId) && personId !== a.person && !!p && !isAdmin(p) && (!me?.post || p.post === me.post);
};
/** The link still opens: not switched off, not past its day. */
export const joinLinkOpen = (l: JoinLink | undefined, at = clock()) => !!l && !l.off && Date.parse(l.until) > at;
/** Anyone at customs makes a link for colleagues to ask to join (the owner, 1 November: every officer invites, a head approves). */
export const canOpenJoinLink = (st: St, a: Actor) => kind(st, a) === "customs" && !!person(st, a);
/** ...and switches their own off; a head switches off anyone's. */
export const closesJoinLink = (st: St, a: Actor, l: Pick<JoinLink, "by">) => kind(st, a) === "customs" && (l.by === a.person || customsHead(st, a));
export const canCloseJoinLink = (st: St, a: Actor, link: string) => {
  const l = st.orgs[a.org]?.joins?.links.find((x) => x.id === link);
  return !!l && !l.off && closesJoinLink(st, a, l);
};
/** The post an ask from a join link is for: the post of the colleague who made the link (none: customs as a whole). */
export const askPost = (st: St, org: string, x: Pick<JoinAsk, "link">): string | undefined =>
  st.people[st.orgs[org]?.joins?.links.find((l) => l.id === x.link)?.by ?? ""]?.post;
/** A head decides the asks for its post, and a head at no post every ask (the simulation, SIM-S3-002: a Shuwaikh
 * officer's link asked every post's head, the airport's included). */
const headOfAsk = (st: St, a: Actor, x: Pick<JoinAsk, "link">) => {
  const post = askPost(st, a.org, x), mine = person(st, a)?.post;
  return customsHead(st, a) && (!post || !mine || post === mine);
};
/**
 * Why someone can't approve or refuse an ask to join, each reason its own (the audit, FD-107: a head of another post, and
 * a head after the ask was decided, were both told only a head decides): none when they can. A head at customs decides
 * an ask, once, for its own post.
 */
export function joinRefusal(st: St, a: Actor, ask: string): (Bi & { code: string }) | undefined {
  if (!customsHead(st, a)) return { code: "not_head", ...catalogued("refuse.notHead") };
  const x = st.orgs[a.org]?.joins?.asks.find((y) => y.id === ask);
  if (!x) return { code: "no_ask", ...catalogued("policy.join.noAsk") };
  if (x.decided) return { code: "already_decided", ...catalogued("policy.join.decided") };
  if (!headOfAsk(st, a, x)) return { code: "other_post", ...renderBi(msg("policy.join.otherPost", { post: { post: askPost(st, a.org, x) ?? "" } })) };
  return undefined;
}
export const canDecideJoin = (st: St, a: Actor, ask: string) => !joinRefusal(st, a, ask);
/** The asks waiting for a head: those for its post. */
export const joinAsksFor = (st: St, a: Actor): JoinAsk[] =>
  customsHead(st, a) ? (st.orgs[a.org]?.joins?.asks ?? []).filter((x) => !x.decided && headOfAsk(st, a, x)) : [];
/**
 * A company working from links asks for its own account from one: a supplier, a forwarder, a shipping line or agent. A
 * bank gets in touch with Sila instead: Sila's team onboards it and opens its account (addPersonAt).
 */
export const claimsAccount = (o?: Pick<State["orgs"][string], "kind">) => o?.kind === "trading" || o?.kind === "carrier";
/** Sila removes a company from the platform: a trader, brokerage, line or bank, never a public body or Sila itself. */
/** recording a body's exemption from a document its law lets it lift: the importer's side, while the document is still to come */
export const canRecordExemption = (st: St & Pick<State, "rules" | "posts">, s: Shipment, a: Actor, it: ChecklistItem) =>
  amends(st, s, a) && stillToCome(it) && !isClosed(s) && !!exemptible(st, s, it);
/** clearing every shipment file at once: Sila's staff, in a sandbox only (files elsewhere are records others keep) */
export const canClearFiles = (st: St, a: Actor) => staffCan(st, a, "ops") && inSandbox();
/** The companies that close their own account, as Sila removes them (canRemoveOrg): not customs, an agency or Sila. */
export const closesOwnAccount = (o: Pick<Org, "kind"> | undefined) => !!o && ["trading", "broker", "carrier", "bank"].includes(o.kind);
/** A company's admin closes its account (actions.ts closeCompany says what files still stop it). */
export const canCloseCompany = (st: St, a: Actor) => {
  const p = st.people[a.person], o = st.orgs[a.org];
  return !!p && p.org === a.org && isAdmin(p) && closesOwnAccount(o) && !o.removed;
};
/**
 * What ending a person's seat would leave its company without: an admin while others still work there, or anyone at
 * all (its only person closes the company's account instead), as the refusal says it to `who`: the person themselves
 * (their own account) or Sila's staff (deleting it at their request). Null when nothing stops it.
 */
/**
 * A brokerage's last licensed broker, while files it took on wait for a declaration it approves (the licensed broker
 * files the declaration: GCC Common Customs Law Art. 110): another licensed broker first, the files named. `null` when
 * nothing waits on them. (Files read where the state has them: the server's account deletion loads the brokerage's.)
 */
export function licenceEndBlock(st: Pick<State, "orgs" | "people"> & { shipments?: Shipment[] }, p: Person, who: "own" | "theirs"): { code: string; reason: Bi } | null {
  const o = st.orgs[p.org];
  if (o?.kind !== "broker" || !isLicensed(p) || Object.values(st.people).some((x) => x.org === p.org && !x.left && x.id !== p.id && isLicensed(x))) return null;
  const waiting = (st.shipments ?? []).filter((s) => s.broker === p.org && !isCancelled(s) && !isDeclared(s)).map((s) => s.id);
  if (!waiting.length) return null;
  return { code: "licensed_first", reason: renderBi(msg("policy.onlyLicensed", { own: { key: who === "own" ? "yes" : "no" }, name: { text: p.name }, org: { org: o.id },
    files: { list: waiting.slice(0, 3).map((f) => ({ code: f })), join: "bare" }, more: { code: waiting.length > 3 ? String(waiting.length - 3) : "" } }), { st }) };
}

export function seatEndBlock(st: Pick<State, "orgs" | "people"> & { shipments?: Shipment[] }, p: Person, who: "own" | "theirs"): { code: string; reason: Bi } | null {
  // (Sila's owner hands its ownership over before their seat ends, by anyone: the owner, 5 December)
  if (p.owner && !p.left) return { code: "owner_stays", reason: renderBi(msg("refuse.ownerStays")) };
  const o = st.orgs[p.org], others = Object.values(st.people).filter((x) => x.org === p.org && !x.left && x.id !== p.id);
  const said = { own: { key: who === "own" ? "yes" : "no" }, name: { text: p.name }, org: { text: o.short } };
  if (!others.length && closesOwnAccount(o)) return { code: "close_company_first", reason: renderBi(msg("policy.onlyPerson", said)) };
  if (isAdmin(p) && others.length && !others.some((x) => isAdmin(x))) return { code: "admin_first", reason: renderBi(msg("policy.onlyAdmin", said)) };
  return licenceEndBlock(st, p, who);
}
export const canRemoveOrg = (st: St, a: Actor, org: string) =>
  staffCan(st, a, "remove") && !!st.orgs[org] && !st.orgs[org].removed && ["trading", "broker", "carrier", "bank"].includes(st.orgs[org].kind);
/** Sila's reviewer says what a change at a government source means for Sila's own rules (ADR 0016). */
export const canReviewRegulation = (st: St, a: Actor) => staffCan(st, a, "approve");
export { eblReady };
/** The title holder may send an active eBL to a party on another platform (its own people, verified company). */
export const canSendEblAway = (st: St, a: Actor, doc: { id?: string; shipment?: string; ebl?: { state: string; holder: string } }) =>
  !!doc.ebl && doc.ebl.state === "active" && doc.ebl.holder === a.org && !!person(st, a) && eblReady(st, a.org)
  // (not while an amendment is asked of its issuer: audit CR5-005)
  && !((st as Partial<Pick<State, "shipments">>).shipments ?? []).some((x) => x.id === doc.shipment && billAmendingDoc(x, doc.id));
/** A company's own people keep its papers: a trading company, a brokerage, a carrier or ship agent, a bank. */
export const canKeepPapers = (st: St, a: Actor) => !!person(st, a) && ["trading", "broker", "carrier", "bank"].includes(st.orgs[a.org]?.kind ?? "");

/**
 * The companies that give their papers when they register: a Kuwaiti importer and a customs brokerage. Their
 * registration is finished once each is on their account; until then they don't open files or take appointments.
 */
export const registersPapers = (o?: Pick<State["orgs"][string], "kind" | "profile" | "country" | "member">) =>
  !!o?.member && (o.kind === "broker" || (o.kind === "trading" && o.profile === "importer" && isHome(o.country)));

/**
 * A Kuwaiti importer or a brokerage registered on Sila acts on shipments only once Sila has verified it: until then it
 * finishes registering (its papers, its team, its own details) and nothing else.
 */
/** Takes the number its paper prints as the one it registered (the owner's decision 9): one who keeps its papers, until
 * Sila has verified the company; after, the number is Sila's team's to change (final audit FC-01). */
export const usesPaperNumber = (st: St, a: Actor) => canKeepPapers(st, a) && awaitsVerification(st, a.org);
export const awaitsVerification = (st: Pick<State, "orgs">, org: string) => registersPapers(st.orgs[org]) && st.orgs[org].verified !== "verified";
/**
 * The companies whose papers make their verification: those that register with them, and a carrier, ship agent,
 * forwarder or Kuwaiti seller on Sila still being verified (an eBL passes only between verified companies). A foreign
 * supplier gives its own checklist instead (giveKyb); a bank is verified by Sila's team, which opens its account.
 */
export const givesPapers = (o?: Pick<State["orgs"][string], "kind" | "profile" | "country" | "member" | "verified">) =>
  registersPapers(o) || (!!o?.member && (o.kind === "carrier" || (o.kind === "trading" && (o.profile === "forwarder" || (o.profile === "exporter" && isHome(o.country))))) && o.verified !== "verified");




/**
 * A party the file's eBL passes through registers on Sila before it does anything on the file (from its link; a bank
 * through Sila's team, which opens its account): an eBL holds only between companies with their own accounts and
 * people (Law 20/2014, Art. 9, 11). Every other party works from its link, or from an account if it chooses.
 */
export const mustRegister = (st: Pick<State, "orgs" | "docs">, s: Shipment, org: string) =>
  !!st.orgs[org] && !st.orgs[org].member && eblFile(st, s) && eblParties(s).includes(org);

/**
 * A party a link is for works without an account: unless its company has one, or the file's eBL passes through it and it
 * registers first (mustRegister). Its e-mails say so only then (run F, 10 November: a supplier that had just registered
 * for the eBL read "you need no account").
 */
export const worksWithoutAccount = (o: Pick<Org, "id" | "member"> | undefined, s?: Shipment) =>
  !o?.member && !(s && eblFile({ docs: {} }, s) && eblParties(s).includes(o?.id ?? ""));

/**
 * Why a carrier or a forwarder with an account gives its papers, when it must: an eBL on one of its files passes through
 * it (only between verified companies). Otherwise it works from its account without them.
 */
export function papersWhy(st: Pick<State, "orgs" | "docs" | "shipments">, org: string): "ebl" | undefined {
  const o = st.orgs[org];
  if (!o?.member || (o.kind !== "carrier" && o.profile !== "forwarder") || o.verified === "verified") return undefined;
  const live = st.shipments.filter((s) => !isCancelled(s));
  if (live.some((s) => eblFile(st, s) && eblParties(s).includes(org))) return "ebl";
  return undefined;
}

/** The papers a company that registers with them hasn't given yet: missing, or only a number without the paper itself. */
/**
 * An application is complete once the company gave what its role asks for, each paper uploaded (a foreign supplier, its
 * checklist); a person's licence check at once. Only a complete application is verified, whatever led to it.
 */
export function applicationComplete(st: Pick<State, "orgs" | "papers" | "docs">, v: Verification) {
  const o = st.orgs[v.org];
  if (v.person) return true;
  if (!o) return false;
  if (v.ready) return true;
  if (o.kyb) return !!o.kyb.given;
  return papersFor(o).every((t) => { const p = st.papers.find((x) => x.org === o.id && x.type === t); return !!p && !!st.docs[p.doc]?.file; });
}
/** The applications Sila's reviewer decides now: each complete, Sila's checks on it (a person's licence and a sign-up that
 * gives no papers at once). One still being completed, whatever the company, is the company's to finish, not the
 * reviewer's: it can't be verified until it is (decideVerification). */
export const reviewQueue = (st: Pick<State, "orgs" | "papers" | "docs" | "verifications">) =>
  st.verifications.filter((v) => v.state === "pending_review" && applicationComplete(st, v));
/** Checking a company's paper with its issuer, on an application still to decide: Sila's reviewers. */
export const canCheckByHand = (st: St, a: Actor, v?: Verification) => staffCan(st, a, "companies") && v?.state === "pending_review";

export function papersMissing(st: Pick<State, "orgs" | "papers" | "docs">, org: string): DocType[] {
  const o = st.orgs[org];
  if (!givesPapers(o)) return [];
  return papersFor(o).filter((t) => {
    const p = st.papers.find((x) => x.org === org && x.type === t);
    return !p || !st.docs[p.doc]?.file;
  });
}

/** Whether the documents that come in go on by themselves is the importer's choice as it opens its file; its broker
 * makes it only for a client off Sila, whose part it does. */
export const setsSending = (st: St, a: Actor, importer: string) => importer === a.org || clientOffSila(st, importer);
/** The importer, or its broker running the file for it, names the supplier on a file opened without one. */
export const canNameSupplier = (st: St, a: Actor, s: Shipment) => onImporterSide(s, a.org) && !!person(st, a);

/**
 * The importer's consent to send its files to customs before the goods arrive, as every way of giving a broker its files
 * first offers it (the wizard, an appointment, the partners page, a broker changed on a file): given unless unticked (the
 * owner, 21 December: "Default consent"; Electronic Transactions Law 20/2014 Art. 32, consent to an electronic exchange),
 * and on a file where the importer said no, its no. One rule, read by every path (audit t3-05, t2-06, t1-26).
 */
export const customsConsentDefault = (s?: Pick<Shipment, "customs">) => !(s && customsDeclined(s));

/** The workspaces whose seats may make API keys for their own systems (audit SEC-A002, PST-012): the server takes a key
 * only there (server/src/http/caller.ts), and the account page offers keys only there (round 2 FD-114). */
export const KEY_WORKSPACES: readonly Ws[] = ["trade", "broker"];
export const takesKeys = (ws: Ws) => KEY_WORKSPACES.includes(ws);
