import { agencyScope, forAgency } from "./agency";
import { isHome } from "./home";
import { advancePending, adviceDue, awaitingOriginals, creditConfirmed, creditOf, docsWithBank, eucp, importerAsk, proformaPending, shortDue, shortOwed, unpaidInstruction } from "./bank";
import { DOC_GROUPS, hasAgent, PAPER_TYPES, papersFor, sellerCarries, TRANSPORT_ITEMS, billRow } from "./catalog";
import { LIBRARY } from "./library";
import { lineOf } from "./tariff";
import { amendmentWaiting, askedOnly, askersOf, strangersOn, billsOut, isAsk, collectingOf, docOf, exemptible, fileParties, namedParties, handable, hasArrived, isClosed, isDeclared, isDone, isOpen, isReleased, orderBill, orderOf, partiesOf, priceDecision } from "./engine";
import { afterFilingOn, agenciesAct, clock, inSandbox } from "./env";
import { kwDay } from "../format";
import type { Bi } from "../i18n";
import { eblReady } from "./kyb";
import { certsToBank, originalsOwed } from "./originals";
import { isAdmin, isLicensed } from "./roles";
import type { BankSet, ChecklistItem, Doc, DocType, DutyBasis, JoinAsk, JoinLink, Org, Person, Shipment, State, Verification } from "./types";
import { bankAtWork, bankSpace, CUSTOMS, docsOn, seesDoc, sentFromFile, getsLater, usersOf } from "./view";
import { listIn } from "../i18n";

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
const TRANSPORT_TYPES: DocType[] = [...DOC_GROUPS.sea, ...DOC_GROUPS.air, ...DOC_GROUPS.road];

const kind = (st: St, a: Actor) => st.orgs[a.org]?.kind;
const person = (st: St, a: Actor) => {
  const p = st.people[a.person];
  return p && p.org === a.org && !p.left ? p : undefined;
};

/** The file's importer or its broker records what follows the declaration, once it is filed (ending.ts). */
/**
 * A transport document covering several invoices: the importer, its broker or the supplier adds the next invoice (with
 * its packing list) while the declaration isn't approved yet.
 */
/** A file its bank may finance: paid through a credit, or a collection against payment (types.ts FINANCING). */
export const financeable = (s: Pick<Shipment, "payment" | "collection">) => s.payment === "lc" || (s.payment === "cad" && s.collection !== "da");
/** Still with the bank: the documents not released yet. */
const notReleased = (s: Shipment) => !s.bankSettled && !s.bankRelease && !s.bankHold?.released;
/** The importer asks its bank to finance the goods, or changes or withdraws it, while the bank hasn't granted it. */
/**
 * The financing is chosen once, with the file's set-up, and stays fixed (the owner, 3 November): the importer picks it on
 * the payment screen as it opens the file. On a file its broker opened for it (a broker doesn't choose the client's
 * financing) the importer chooses it once, before the supplier has answered the order: Murabaha has the bank buy the goods,
 * which it can't once they are bought.
 */
export const canAskFinancing = (st: St, s: Shipment, a: Actor) => !s.cancelled && !isClosed(s) && a.org === s.importer && !!person(st, a)
  && financeable(s) && notReleased(s) && !s.financing && s.createdBy !== s.importer && !s.order?.answer;
/** The bank's decision on it: by the bank itself, or by the importer from the bank's letter, under the bank's reference. */
export const canAnswerFinancing = (st: St, s: Shipment, a: Actor) => !s.cancelled && !!s.financing && !s.financing.answer && !!s.bank && notReleased(s)
  && !!person(st, a) && (a.org === s.bank || a.org === s.importer);
/**
 * Under Murabaha, the goods arrived before the original bills and the importer took delivery against the bank's shipping
 * guarantee, as the bank's agent: the bank holds them through its agent, and its sale to the importer is due at once,
 * before the importer uses or sells them (AAOIFI Shari'ah Standard No. 8, 3/1/3; the owner, 3 November).
 */
export const collectedForBank = (s: Shipment) => s.financing?.kind === "murabaha" && !!s.financing.answer?.granted && !s.financing.sold
  && !!s.guarantee && (!!s.guarantee.delivered || s.checklist.some((i) => i.type === "DO" && !!i.doc));
/**
 * Under Murabaha, the bank holds the goods it sells (AAOIFI Shari'ah Standard No. 8, 3/1/1 and 3/2/4: the institution
 * sells only what it owns and holds, constructively by receiving the bill of lading): the originals received on what was
 * presented to it, or the documents taken up there, or the eBL held by it. A bank not working on Sila on this file
 * concludes its sale outside it, once it holds them, and the importer records it from the contract.
 */
export const bankHoldsGoods = (st: Pick<State, "orgs" | "requests" | "docs"> & Partial<Pick<State, "bankSets">>, s: Shipment) => {
  if (!s.bank) return false;
  if (!bankJoined(st, s, s.bank)) return true;
  // (or the importer took delivery against its shipping guarantee as its agent: the bank holds them through it)
  if (collectedForBank(s)) return true;
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy && !x.declined);
  if (sets.some((x) => !!x.received || !!x.acts?.some((y) => y.kind === "complying" || y.kind === "paid" || y.kind === "accepted"))) return true;
  return s.docs.some((id) => { const e = st.docs[id]?.ebl; return e?.state === "active" && e.holder === s.bank; });
};
/** Under Murabaha, the bank's sale of the goods it bought to the importer: once it holds them (`bankHoldsGoods`), and
 * before it releases the documents. The bank records it, or the importer from the contract. */
export const canRecordSale = (st: St & Pick<State, "requests"> & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) => !s.cancelled && s.financing?.kind === "murabaha" && !!s.financing.answer?.granted && !s.financing.sold
  && notReleased(s) && !!person(st, a) && (a.org === s.bank || a.org === s.importer) && s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && !!i.doc)
  && bankHoldsGoods(st, s);
/** Under Murabaha, the documents go to the importer only once the bank sold it the goods. */
export const saleBeforeRelease = (s: Shipment) => !(s.financing?.kind === "murabaha" && s.financing.answer?.granted && !s.financing.sold);

/**
 * The importer or its broker adds another supplier's invoice to the file: goods bought from several suppliers, loaded
 * together. Not under a credit or a collection (one beneficiary, one drawer), and before the declaration is approved.
 */
export const canAddSupplier = (st: St, a: Actor, s: Shipment) => !s.cancelled && !isClosed(s) && ["not_ready", "draft"].includes(s.declaration.state)
  && onImporterSide(s, a.org) && !!person(st, a) && !!s.exporter && ["open", "advance", "ncv"].includes(s.payment ?? "");
/**
 * What the importer may have another supplier send: a certificate its goods need (a conformity, health or analysis
 * certificate, an inspection), or the weight certificate. Not an invoice's own papers, which each supplier sends with its
 * invoice, nor what covers the whole shipment (the transport document, the insurance), the file's supplier's.
 */
export const senderChoosable = (s: Shipment, it: ChecklistItem) => !it.part && !it.question && isOpen(it) && !it.doc
  && [s.exporter, ...(s.suppliers ?? [])].includes(it.owner) && (CERTIFICATES.has(it.type) || it.type === "WEIGHT");
const CERTIFICATES = new Set(LIBRARY.filter((e) => e.family === "certificates").map((e) => e.type));
/** With several suppliers on the file, the importer or its broker says which of them sends a document still to send. */
export const canChooseSender = (st: St, a: Actor, s: Shipment) => !s.cancelled && !isClosed(s) && onImporterSide(s, a.org) && !!person(st, a) && (s.suppliers?.length ?? 0) > 0;
export const canAddInvoice = (st: St, a: Actor, s: Shipment) => !s.cancelled && !isClosed(s) && ["not_ready", "draft"].includes(s.declaration.state)
  && [s.importer, s.broker, s.exporter].includes(a.org) && (!!person(st, a) || a.org === s.exporter);
/** An added invoice taken off: by the importer's side, or by the supplier its own (never another supplier's: engine.ts
 * strangersOn), while nothing is sent for it (actions.ts dropInvoice). */
export const canDropInvoice = (st: St, a: Actor, s: Shipment, part: number) => canAddInvoice(st, a, s)
  && (a.org !== s.exporter || s.checklist.filter((i) => i.part === part).every((i) => i.owner === a.org));
export const canRecordStep = (st: St, a: Actor, s: Shipment) => afterFilingOn() && s.declaration.state !== "approved" && isDeclaredState(s) && !s.cancelled && !!person(st, a) && (a.org === s.importer || a.org === s.broker);
const isDeclaredState = (s: Shipment) => ["filed", "audited", "released"].includes(s.declaration.state);

/** The head of an agency's desk: an admin of the agency. */
export const canSetBackstop = (st: St, a: Actor) => agenciesAct() && kind(st, a) === "agency" && isAdmin(person(st, a));

/** Sila's own staff. */
export const isSila = (st: St, a: Actor) => kind(st, a) === "operator" && !!person(st, a);
/**
 * On the file: its supplier, forwarder, shipping agent, importer or broker, the line asked to issue its bill of lading,
 * or the party the importer left the customs clearance to.
 */
export const isParty = (s: Shipment, org: string) => partiesOf(s).includes(org) || s.line === org || s.clearance?.by === org;
/**
 * The party the importer left the customs clearance to hasn't named the brokerage yet, and the file has none: the
 * importer may still choose one itself, which settles it.
 */
export const clearanceOpen = (s: Shipment) => !!s.clearance && !s.clearance.named && !s.broker && !s.awaitingBroker && !s.cancelled && !isDeclared(s);
/** That party names the brokerage that clears the shipment (actions.ts nameBroker). */
// ---- who may act: one rule each, read by the action and by the button that offers it (server/scripts/check-facts.mjs
// who-inline: a refusal of who may act is never written in the action itself)
/** The importer, by one of its own people: who opens, shares, cancels and closes on its file. */
export const actsAsImporter = (st: St, s: Pick<Shipment, "importer">, a: Actor) => a.org === s.importer && !!person(st, a);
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
/** Changes what a standing appointment consents to: its importer. */
export const canSetMandateSharing = (m: { importer: string }, a: Actor) => m.importer === a.org;
/** Ends a standing appointment, or withdraws or declines one asked: either side of it. */
export const canEndMandate = (m: { importer: string; broker: string }, a: Actor) => m.importer === a.org || m.broker === a.org;
/** Shares a document asked of a company: whoever sends it, or whoever asked for it once it is in. */
export const canShareAsk = (it: Pick<ChecklistItem, "owner" | "asker" | "doc">, a: Actor) => a.org === it.owner || (a.org === it.asker && !!it.doc);
/** Withdraws a document it asked of a company: whoever asked, while it isn't sent. */
export const canWithdrawAsk = (it: Pick<ChecklistItem, "addedBy" | "asker" | "doc" | "state">, a: Actor) => it.addedBy === "asked" && it.asker === a.org && !it.doc && isOpen(it as ChecklistItem);
/** A document a bank put on the file: a credit its bank issued, an advice, a guarantee. */
export const fromBank = (st: Pick<State, "orgs" | "docs">, docId?: string) => !!docId && st.orgs[st.docs[docId]?.submittedBy ?? ""]?.kind === "bank";
/** A credit its bank issued: what the applicant asks of it is an amendment, never a correction (UCP 600, Art. 10). */
export const bankCredit = (st: Pick<State, "orgs" | "docs">, it: Pick<ChecklistItem, "type" | "doc">) => it.type === "LC" && fromBank(st, it.doc);
/** Surrenders, passes on, attaches or asks paper for an eBL: its holder. */
export const holdsEbl = (d: Pick<Doc, "ebl">, a: Actor) => d.ebl?.holder === a.org;
/** Works on the bill of lading drafted in Sila, and issues it: its issuer. */
export const issuesTheBill = (s: Pick<Shipment, "bl">, a: Actor) => s.bl?.issuer === a.org;
/** Checks the draft bill of lading: its shipper. */
export const checksDraftBill = (s: Pick<Shipment, "bl">, a: Actor) => s.bl?.shipper === a.org;
/** Asks the issuer to amend an issued bill: the active eBL's holder, or on paper the importer or its broker. */
export const asksBillAmendment = (st: St, s: Shipment, a: Actor) => {
  const d = s.bl?.doc ? st.docs[s.bl.doc] : undefined;
  return !!d && (d.ebl ? d.ebl.state === "active" && d.ebl.holder === a.org : a.org === s.importer || a.org === s.broker);
};
/** Confirms the goods' codes for the declaration: the file's broker. */
export const isFileBroker = (s: Pick<Shipment, "broker">, a: Actor) => !!s.broker && a.org === s.broker;
/** Takes back sending its own documents from a company it handed them to: the company that handed them, by its people. */
export const takesBack = (st: St, s: Pick<Shipment, "handedTo">, a: Actor) => !!person(st, a) && !!s.handedTo?.some((x) => x.from === a.org);
/** Changes its company's team (adds, changes access, removes) or closes its account: an admin of the company. */
export const isTeamAdmin = (st: St, a: Actor) => isAdmin(person(st, a));
/** Someone on the actor's own team, still on it. */
export const onTeam = (st: St, a: Actor, personId: string) => { const p = st.people[personId]; return !!p && !p.left && p.org === a.org; };
/** Changes a colleague's access or removes them: an admin, for someone else on the team (never its own access). */
export const changesAccess = (st: St, a: Actor, personId: string) => isTeamAdmin(st, a) && onTeam(st, a, personId) && personId !== a.person;
/** Sets a customs post's notice: the head of that post. */
export const headsPost = (st: St, a: Actor, post: string) => { const p = person(st, a); return isAdmin(p) && p?.post === post; };
/** Confirms or corrects what Sila read on a document: its sender. */
export const confirmsReading = (d: Pick<Doc, "submittedBy">, a: Actor) => d.submittedBy === a.org;
/** Keeps its accounts and gives what verifies it on Sila: a foreign supplier, which Sila verifies this way. */
export const verifiedAsSupplier = (st: St, a: Actor) => !!st.orgs[a.org]?.kyb;

/** Names another company by its e-mail (a new supplier, forwarder, or a company asked for a document): someone working at a
 * company in the trade, never customs, an agency or Sila's own team. */
export const namesCompany = (st: St, a: Actor) => !!person(st, a) && !["customs", "agency", "operator"].includes(kind(st, a) ?? "");

/** Sends a document on the file to another company on it: one that sees the document. */
export const canSendDoc = (st: St, s: Shipment, a: Actor, doc: string) => seesDoc(st, s, a.org, doc);

export const canNameBroker = (s: Shipment, a: Actor) => clearanceOpen(s) && s.clearance!.by === a.org;
/** The buyer's side of the file: the importer and its broker. */
export const onImporterSide = (s: Shipment, org: string) => org === s.importer || org === s.broker;
/** The officer who marked a file reviewed before arrival takes the mark back, the same day in Kuwait (a slip; the owner, 1 November). */
export const canUndoReview = (s: Shipment, a: Actor) =>
  !!s.customs.reviewed && s.customs.reviewed.by === a.person && !s.cancelled && kwDay(s.customs.reviewed.at) === kwDay(new Date(clock()).toISOString())
  // (a review before arrival, taken back only while the declaration isn't filed: manual runs M5 and M10, the mark still
  // offered back beside "Released")
  && !s.declaration.tempNo && !s.declaration.release;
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
  org === s.exporter && !!s.forwarder && sellerCarries(s.incoterm) && i.owner === s.forwarder && !i.question;
export const partDone = (s: Shipment, org: string) => {
  if (onImporterSide(s, org) || isDone(s)) return isDone(s);
  if (s.checklist.some((i) => i.owner === org && isOpen(i))) return false;
  // (the agent that delivered against the bank's shipping guarantee holds it until an original bill is handed in)
  if (org === s.agent && !!s.guarantee && !s.guarantee.back) return false;
  if (org !== s.exporter) return true;
  // (the seller contracting the carriage, while the forwarder it named still owes what it sends for it: manual run 8,
  // M120, the supplier read "Everything asked of you is in" with its multimodal bill out)
  if (s.checklist.some((i) => sentForSeller(s, org, i) && isOpen(i))) return false;
  // (an order it hasn't answered while it has sent nothing, or a change to it the importer put to it)
  const order = orderOf(s);
  if ((!order && !s.shippedAtOpening && !s.checklist.some((i) => i.owner === org && !!i.doc)) || !!order?.change) return false;
  if (s.payment === "advance" && advancePending(s)) return false;
  return !((s.payment === "lc" || s.payment === "cad") && !s.bankSettled);
};
/** The file's broker, acting through a licensed broker (approving a declaration). */
export const isLicensedOn = (st: St, a: Actor, s: Shipment) => a.org === s.broker && isLicensed(person(st, a));

/**
 * The file reached the post: the importer consents to customs seeing it before arrival, and customs was sent the
 * documents it uses. Consent alone puts nothing on a government desk.
 */
export const atCustoms = (s: Shipment) => s.customs.shared && !!s.customs.reachedAt;
/** The file reached this agency: consented, and the documents it uses were sent to it. */
export const atAgency = (s: Shipment, org: string) => s.customs.shared && !!s.customs.agencies?.includes(org);
/** Customs sees a file that reached it: every officer, at whichever post it arrives (their own post is where they start). */
export function customsSees(st: St, a: Actor, s: Shipment) {
  return kind(st, a) === "customs" && !!person(st, a) && atCustoms(s);
}
/**
 * Recording, by choice, what customs decided after the filing as MicroClear shows it (the examination, the release): an
 * officer at customs, or the file's broker, which filed the declaration there and follows it (docs/adr/0028).
 */
/**
 * The goods released by customs, marked by the importer: its goods, its file to close (the owner, 6 November). Once its
 * broker approved the declaration, which is filed in the customs system from there; the number that system gives is the
 * broker's to record if it wants, and nothing waits on it.
 */
export const releaseDue = (st: St, a: Actor, s: Shipment) => (s.declaration.state === "approved" || s.declaration.state === "filed") && !s.declaration.release && !s.cancelled
  && a.org === s.importer && !!person(st, a);
/** Marked once the goods have arrived: customs releases goods that are here (the owner, 6 November). */
export const canRecordRelease = (st: St, a: Actor, s: Shipment) => releaseDue(st, a, s) && hasArrived(s);
export const canRecordAfterFiling = (st: St, a: Actor, s: Shipment) => afterFilingOn() && s.declaration.state === "filed" && !s.cancelled
  && (customsSees(st, a, s) || (a.org === s.broker && !!person(st, a)));
/** An agency sees a file that reached it, while its goods are the agency's. */
export const agencySees = (st: St, a: Actor, s: Shipment) =>
  kind(st, a) === "agency" && !!person(st, a) && atAgency(s, a.org) && !s.cancelled && forAgency(st as State, s, st.orgs[a.org]);
/** An agency acting on a file it sees (checking, planning, asking, recording): only where agencies act on Sila (env.ts). */
export const agencyActs = (st: St, a: Actor, s: Shipment) => agenciesAct() && agencySees(st, a, s);
/** The agency's plan for the goods on arrival: where its scheme has a plan step (a body deciding only in its own system has none). */
export const canPlanAgency = (st: St, a: Actor, s: Shipment) => agencyActs(st, a, s) && (agencyScope(st.orgs[a.org])?.paths.length ?? 0) > 0;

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
  const files = st.shipments.filter((s) => !s.cancelled && isParty(s, org));
  const mandates = st.mandates.filter((m) => m.state !== "ended" && (m.broker === org || m.importer === org));
  return (files.length > 0 || mandates.length > 0) && files.every((s) => onImporterSide(s, a.org) || s.createdBy === a.org)
    && mandates.every((m) => m.importer === a.org || m.broker === a.org);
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
  a.org === s.importer && canSetCustomsCode(st, a) && !s.cancelled && !isClosed(s) && !isDeclared(s) && !s.dutyExempt
    && (basis ? exemptLines(st, s, basis).length > 0 : !s.lines.some((l) => !!l.hs) || exemptLines(st, s).length > 0);
/** Recording PAI's exemption for a shipment: for lines its certificate covers. */
export const canRecordIndustry = (st: Pick<State, "orgs" | "people">, s: Shipment, a: Actor) => canRecordDutyExempt(st, s, a, "industry");
export function canSetCustomsCode(st: Pick<State, "orgs" | "people">, a: Actor) {
  const o = st.orgs[a.org], p = st.people[a.person];
  return !!o?.member && o.kind === "trading" && !!p && p.org === a.org && !p.left;
}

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
  return o?.kind === "broker" && !!p && p.org === a.org && !p.left && s.awaitingBroker === a.org && !!s.brokerAskedAt && s.broker !== a.org && !s.cancelled
    && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active");
}

/** The file waits for its broker's answer: asked to take this shipment on, or named in an appointment it hasn't answered. */
export const brokerAsked = (st: Pick<State, "mandates">, s: Shipment) => !!s.awaitingBroker && !s.broker && !s.cancelled
  && (!!s.brokerAskedAt || st.mandates.some((m) => m.importer === s.importer && m.broker === s.awaitingBroker && m.state === "requested"));

/** A person's own e-mail: theirs alone, set from their account once the new address is confirmed. */
export function canSetOwnEmail(st: Pick<State, "people">, a: Actor) {
  const p = st.people[a.person];
  return !!p && p.org === a.org && !p.left;
}

/** Still being worked: not cancelled, and not closed (finished files are archived and take no more changes). */
export const isLive = (s: Shipment) => !s.cancelled && !isClosed(s);
/**
 * The banks' side of the file: open while its credit or collection runs, past the goods' declaration (the credit is
 * separate from the clearance, UCP 600 Art. 4), until the importer's bank releases the documents.
 */
export const bankingLive = (s: Shipment) => !s.cancelled && !s.bankSettled;
/** The sale's parties and their banks on a file paid through the banks, while its credit or collection runs: they go on
 *  exchanging its documents past the declaration. */
export const onBanksSide = (s: Shipment, org: string) =>
  bankingLive(s) && (s.payment === "lc" || s.payment === "cad") && [s.importer, s.exporter, s.bank, s.sellerBank].includes(org);

/** The supplier takes on the order on its file (on its link or in its account), while it hasn't answered it. Not on a
 *  file opened once the goods had shipped: the sale stands, and nothing is left to accept. */
export const canAcceptOrder = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !orderOf(s) && !s.shippedAtOpening;
/** The supplier declines the order, with its reason, while it has sent nothing on the file (it may have taken it on). */
export const canDeclineOrder = (s: Shipment, a: Actor) =>
  isLive(s) && a.org === s.exporter && orderOf(s)?.answer !== "declined" && !s.checklist.some((i) => i.owner === s.exporter && !!i.doc);

/** The supplier answers a change to the order it accepted, while the change waits (actions.ts correctDetails). */
export const canAnswerOrderChange = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !!orderOf(s)?.change;
/** The importer, or the broker who opened the file, withdraws a change to the order the supplier hasn't answered. */
export const canWithdrawOrderChange = (st: Pick<State, "mandates">, s: Shipment, a: Actor) => canAmend(st, s, a) && !!orderOf(s)?.change;

/**
 * What the forwarder, the shipping line or the agent at arrival was asked for on a file, as it may turn it down: while
 * it has sent nothing on it (an eBL it started is under way too).
 */
export const declinableAs = (s: Shipment, org: string): "forwarder" | "line" | "agent" | undefined => {
  if (!isLive(s) || org === s.importer || org === s.exporter || org === s.broker) return undefined;
  if (s.checklist.some((i) => i.owner === org && !!i.doc) || s.bl?.issuer === org) return undefined;
  if (!s.checklist.some((i) => i.owner === org && isOpen(i))) return undefined;
  return org === s.forwarder ? "forwarder" : org === s.line ? "line" : org === s.agent ? "agent" : undefined;
};
export const canDeclineRequest = (s: Shipment, a: Actor) => !!declinableAs(s, a.org);

/** A supplier that declined the order: the file is no longer its to send to, date or route. */
export const declinedOrder = (s: Shipment, a: Actor) => a.org === s.exporter && orderOf(s)?.answer === "declined";
/** Adding a document from the library: anyone on the file. */
export const canAddDocument = (s: Shipment, a: Actor) => (isLive(s) || onBanksSide(s, a.org)) && isParty(s, a.org) && !declinedOrder(s, a);
/** Moving the dates: anyone on the file, until the goods are released (filed before arrival, they may come early or late). */
export const canDate = (s: Shipment, a: Actor) => !s.cancelled && !isReleased(s) && isParty(s, a.org) && !declinedOrder(s, a);
/**
 * The importer or its broker asks the agent at arrival for the delivery order (by sea or air): the line on the file, or
 * another agent by its company and e-mail, while the delivery order is still to come.
 */
export const canAskForOrder = (s: Shipment, a: Actor) => isLive(s) && onImporterSide(s, a.org) && hasAgent(s.mode)
  && s.checklist.some((i) => i.type === "DO" && isOpen(i) && !i.doc);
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
  && !s.handedTo?.some((h) => h.from === a.org) && !declinedOrder(s, a)
  && s.checklist.some((i) => i.owner === a.org && handable(s, i) && isOpen(i) && !i.doc);
/** The companies on the file a party may hand its documents to: the supplier's and carrier's side (the importer and its
 * broker add what they receive outside Sila themselves), never a bank, customs or an agency. */
export const handTargets = (st: St, s: Shipment, a: Actor) =>
  namedParties(s).filter((o) => o !== a.org && !onImporterSide(s, o) && o !== s.awaitingBroker && ["trading", "carrier"].includes(st.orgs[o]?.kind ?? "") && !st.orgs[o]?.removed).filter(known(s, a.org));
export const canNameForwarder = (s: Shipment, a: Actor) => isLive(s) && a.org === s.exporter && !declinedOrder(s, a) && !s.forwarder && sellerCarries(s.incoterm)
  && s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && i.owner === s.exporter && !i.doc && (i.state === "to_submit" || i.state === "needs_correction"));
/**
 * Who states how the goods travel after opening, while the transport document is still to come: the importer's side
 * (the mode and the post too), the seller where it contracts the carriage (C and D terms), the forwarder or the line
 * issuing the transport document.
 */
export const canSetCarriage = (st: St, s: Shipment, a: Actor) => !!person(st, a) && isLive(s) && !isDeclared(s) && !declinedOrder(s, a)
  && (amends(st, s, a) || (a.org === s.exporter && sellerCarries(s.incoterm)) || (a.org !== s.exporter && (a.org === s.line || s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && i.owner === a.org && !i.doc))));
/**
 * Whoever holds a paper bill's originals, no bank holding title through them, has it released by telex at origin in
 * place of sending them: by sea, while they are still with it.
 */
export const canReleaseByTelex = (st: St, s: Shipment, a: Actor) => {
  if (s.mode !== "sea" || s.payment === "lc" || s.payment === "cad" || s.cancelled || isDeclared(s) || !person(st, a) || s.originalsSent || s.originals?.receivedAt) return false;
  const owed = originalsOwed(st, s);
  return !!owed?.bills && owed.how === "courier" && owed.from === a.org;
};
const gov = (st: St, o: string) => o === CUSTOMS || st.orgs[o]?.kind === "customs" || st.orgs[o]?.kind === "agency";
/**
 * Asking for a document beyond what the rules ask (the owner's decision, 29 October): any company on the file asks any
 * other, at any stage while the file is live. Customs and the agencies ask through their own questions.
 */
export const canAskDocument = (st: St, s: Shipment, a: Actor) => !!person(st, a) && isLive(s) && fileParties(s).includes(a.org) && !gov(st, a.org);
/** The companies on the file `a` may ask for a document: every other one, customs and the agencies aside. */
/**
 * Why the file's payment can't change now, in its words; undefined where it can. The correction form shows the payment
 * fixed with this reason, and correctDetails holds the same: a bank that issued the credit is bound by it (UCP 600 Art.
 * 7(b), 10(a)) and one presenting a collection acts on its instructions; goods of no commercial value whose documents the
 * supplier has sent are a sale of a file of their own.
 */
export function paymentFixed(st: Pick<State, "docs" | "bankSets">, s: Shipment): Bi | undefined {
  if (s.bank && bankAtWork(st, s, s.bank)) return { en: "The bank is acting on this file's credit or collection: the payment stays as it is", ar: "يعمل البنك على اعتماد هذا الملف أو تحصيله: يبقى الدفع كما هو" };
  if (s.payment === "ncv" && s.checklist.some((i) => i.owner === s.exporter && !!i.doc)) return { en: "The supplier has sent its documents for goods of no commercial value: a sale of them is a file of its own", ar: "أرسل المورد مستنداته لبضاعة بدون قيمة تجارية: بيعها ملف مستقل" };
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
  if (!isAsk(it) || s.cancelled || askedOnly(s, a.org) || !(a.org === it.owner || (a.org === it.asker && !!it.doc))) return [];
  // (never a supplier its sender is a stranger to: one supplier's documents aren't another's (strangersOn); the importer's
  // own goes to customs and the broker as it sends its documents on, not by sharing: view.ts usersOf; the owner, 13 November)
  return fileParties(s).filter((o) => o !== it.asker && o !== it.owner && !it.sharedWith?.includes(o) && !!st.orgs[o] && !st.orgs[o].removed && !gov(st, o)).filter(known(s, a.org)).filter(known(s, it.owner));
}
/**
 * Sending a document on (the owner, 8 November: "anyone should be able to send any document or request any document from
 * anyone"): any company on the file sends any document it sees to any other company on it that doesn't see it yet. A
 * company on the file only by what it was asked sends only to those who asked it, the only ones it knows there; customs
 * and the agencies read what the file shares with them and answer through their questions, so they neither send nor are
 * sent here. sendDoc takes only these.
 */
export function sendRecipients(st: St, s: Shipment, a: Actor, id: string): string[] {
  if (s.cancelled || !st.docs[id] || !person(st, a) || gov(st, a.org) || !fileParties(s).includes(a.org) || !seesDoc(st, s, a.org, id)) return [];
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
  if (!canAskDocument(st, s, a)) return { code: "not_on_file", en: "Only a company on the file asks for a document", ar: "لا يطلب المستندَ إلا شركةٌ في الملف" };
  if (type === "OTHER" && !name.trim()) return { code: "no_name", en: "Name the document", ar: "سمّوا المستند" };
  if (PAPER_TYPES.includes(type)) return { code: "company_paper", en: "A company's papers are on its account, not asked on a file", ar: "أوراق الشركة في حسابها، ولا تُطلب في ملف" };
  // (one on the file only by what it was asked asks those who asked it, and brings in nobody)
  if (byEmail && askedOnly(s, a.org)) return { code: "not_on_file", en: "Ask the company that asked you", ar: "اطلبوه من الشركة التي طلبت منكم" };
  // (`from` undefined: a company named by its e-mail that is new to Sila, nothing asked of it yet)
  if (from === undefined) return undefined;
  // (`byEmail`: a company named by its e-mail, which joins the file by what it is asked; never the asker, nor a public body)
  if (byEmail ? from === a.org || !st.orgs[from] || gov(st, from) : !askableOf(st, s, a).includes(from)) return { code: "not_on_file", en: "Ask a company on the file", ar: "اطلبوه من شركة في الملف" };
  // (asked already where the asker gets it: its own ask, or a document the file's rules ask that reaches it; another
  // company's ask is that company's, and the asker asks for its own copy)
  const open = s.checklist.find((i) => i.type === type && i.owner === from && isOpen(i) && (type !== "OTHER" || i.label.en === name.trim().slice(0, 80))
    && (isAsk(i) ? i.asker === a.org : a.org === s.importer || usersOf(st, s, type).includes(a.org)));
  if (open) {
    const them = st.orgs[from]?.short ?? { en: "them", ar: "منهم" };
    return { code: "already_asked", en: `Already asked of ${them.en} on this file, as the ${open.label.en.charAt(0).toLowerCase()}${open.label.en.slice(1)}`, ar: `مطلوب بالفعل من ${them.ar} في هذا الملف: ${open.label.ar}` };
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
  const awaiting = !!s.awaitingBroker && [from, to].includes(s.importer) && [from, to].includes(s.awaitingBroker);
  const askedHere = (askedOnly(s, from) && askersOf(s, from).includes(to)) || (askedOnly(s, to) && askersOf(s, to).includes(from));
  return (isParty(s, from) && isParty(s, to) && !strangersOn(s, from).includes(to)) || banking || awaiting || askedHere;
}
/** Cancelling or correcting the file: the importer, or the broker who opened it, until it is declared. */
/** The importer changes its file; the broker that opened it does too, only while it is still the file's appointed broker. */
export const amends = (st: Pick<State, "mandates">, s: Shipment, a: Actor) =>
  a.org === s.importer || (a.org === s.createdBy && a.org === s.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active"));
export const canAmend = (st: Pick<State, "mandates">, s: Shipment, a: Actor) =>
  amends(st, s, a) && !s.cancelled && (s.declaration.state === "not_ready" || s.declaration.state === "draft");
/**
 * Gives a goods line of the file its line of Kuwait's tariff: whoever corrects the file, and the file's broker, who
 * classifies the goods it declares (the owner, 10 November: "they can change when they file"), once the supplier's
 * invoice lists them, so that it is a classification and never a change to the order; until the declaration is approved.
 */
export const canReclassify = (st: Pick<State, "mandates" | "docs">, s: Shipment, a: Actor) => canAmend(st, s, a)
  || (isFileBroker(s, a) && !s.cancelled && (s.declaration.state === "not_ready" || s.declaration.state === "draft") && !!docOf(st, s, "INV")?.lines?.length);
/**
 * Something on the file reached another party: a document sent on (by hand or automatically), a set presented to a bank,
 * or the file shared with customs or an agency. Their records of it stay: the file can be cancelled, never deleted.
 */
export const leftFile = (st: Pick<State, "bankSets" | "docs">, s: Shipment) =>
  sentFromFile(st, s) || !!s.sentAway || atCustoms(s) || !!s.customs.agencies?.length;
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
  return (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === org && !x.replacedBy && !x.declined
    && (x.acts ?? []).map((y) => y.kind).lastIndexOf("complying") > (x.acts ?? []).map((y) => y.kind).lastIndexOf("discrepant"));
};
/** Deleting the file (opened by mistake or twice, a test): who changes it, while nothing on it has gone to anyone else,
 * and never with an eBL's title on it (the title lives on the registry, with whoever holds it). A cancelled file may go too. */
export const canDelete = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  amends(st, s, a) && (s.declaration.state === "not_ready" || s.declaration.state === "draft") && !docsOn(s).some((id) => !!st.docs[id]?.ebl) && !leftFile(st, s);
/**
 * Closing the file, one action (the owner, 1 November): while nobody else has touched it, it is deleted with everything
 * on it; once someone has, it is cancelled with a reason and stays in everyone's records. Touched: something on it went
 * to another party (leftFile), another company sent a document into it (not a company paper or the appointment, which
 * outlive the file), or the supplier answered the order.
 */
/**
 * Closing is offered until the goods are here for the importer to clear (goodsHere): from then they are cleared, sent
 * back or given up to customs under its rules, which calling the deal off doesn't change, and the file stays open for
 * that (the owner, 6 November). A file nobody else touched is deleted still: nothing on it reached anyone.
 */
export const canClose = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  canAmend(st, s, a) && (closeDeletes(st, s, a) || !goodsHere(st, s));
/**
 * The goods are here and the importer's to clear: shipped (their transport document is on the file), arrived, and their
 * documents not gone back to the seller or to another party it named (a collection ended unpaid, a credit's refused
 * documents returned): goods whose documents went elsewhere are the seller's to deal with, and the importer's file closes.
 */
export const goodsHere = (st: Pick<State, "bankSets">, s: Shipment) => hasArrived(s) && s.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && !!i.doc)
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy
    && ((x.acts?.at(-1)?.kind === "returned" && !x.acts.some((y) => y.kind === "accepted")) || (s.payment === "cad" && !!x.acts?.some((y) => y.kind === "delivered") && !x.instruction?.drawee)));
export const closeDeletes = (st: Pick<State, "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  canDelete(st, s, a) && !s.cancelled && !s.order && !docsOn(s).some((id) => {
    const d = st.docs[id];
    return !!d && d.submittedBy !== a.org && d.source !== "papers" && d.type !== "MANDATE";
  });
/** Sharing with customs: the importer, or its broker where the importer consented in the appointment. */
export const canShare = (st: St, a: Actor, s: Shipment) =>
  isLive(s) && (a.org === s.importer || (a.org === s.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "active" && m.shareWithCustoms)));

/**
 * Releasing documents on the file (docs/adr/0014): the importer, to any party the file names; its broker, to customs
 * and the agencies, where the importer consented in the appointment to the broker sharing with customs.
 */
export function releaseTargets(st: St, a: Actor, s: Shipment): string[] {
  if (!isLive(s) || !person(st, a)) return [];
  const agencies = Object.values(st.orgs).filter((o) => o.kind === "agency" && forAgency(st as State, s, o)).map((o) => o.id);
  // the importer sends on to the parties on its file (never the credit, which its bank issues to the beneficiary's), its
  // bank among them for a new version of what it sent it (view.ts needsDoc: a bank uses nothing else from the release)
  // customs and the agencies the file hasn't reached yet: customs from the commercial set, an agency from its milestone (view.ts getsLater)
  if (a.org === s.importer) return [...new Set([s.broker, s.exporter, s.forwarder, s.agent, s.line, s.bank, CUSTOMS, ...agencies])].filter((o): o is string => !!o && o !== s.importer && !!st.orgs[o] && !getsLater(st, s, o));
  if (a.org === s.broker && canShare(st, a, s)) return [CUSTOMS, ...agencies].filter((o) => !!st.orgs[o] && !getsLater(st, s, o));
  return [];
}
/**
 * A new version of a document a company added to a file beyond its checklist: the company that added it, on a live
 * file, replacing the latest version (a checklist item's document is corrected through its item instead).
 */
export const canReplace = (st: St, s: Shipment, a: Actor, d: Pick<Doc, "id" | "submittedBy">) =>
  isLive(s) && d.submittedBy === a.org && s.docs.includes(d.id) && !s.checklist.some((i) => i.doc === d.id)
  && !s.docs.some((x) => st.docs[x]?.supersedes === d.id)
  // only a party on the file adds to it (actions.ts addDocument): a bank replaces its request (its trust receipt, its
  // Murabaha contract) in its own step, until the importer has answered it (canSendAdvice; manual run 19)
  && isParty(s, a.org);
/** Whether the file's documents go out automatically or wait to be released: the importer's to decide, on a live file. */
export const canSetDistribution = (st: St, a: Actor, s: Shipment) => isLive(s) && a.org === s.importer && !!person(st, a);
/** Sending a document back for correction: the importer, or the broker once the document is released to it. */
/** Sending a paper bill's earlier originals back for its correction: whoever holds them, once, on a live file. */
export const canReturnOriginals = (st: St, a: Actor, s: Shipment) =>
  isLive(s) && !!s.originalsBack && !s.originalsBack.sent && a.org === s.originalsBack.from && !!person(st, a);
export const canReturn = (st: St, a: Actor, s: Shipment, it: ChecklistItem) =>
  isLive(s) && !!it.doc && it.owner !== a.org && (a.org === s.importer || a.org === s.broker) && !!person(st, a) && seesDoc(st, s, a.org, it.doc)
  // an eBL is corrected as the carrier's amendment, which only the one holding it asks
  && (!st.docs[it.doc]?.ebl || (st.docs[it.doc].ebl!.state === "active" && st.docs[it.doc].ebl!.holder === a.org));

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
  onImporterSide(s, a.org) && !!it.question && !!it.from && onImporterSide(s, it.owner) && isOpen(it) && !s.cancelled;
export const canReplyQuestion = (st: St, a: Actor, s: Shipment, q: { org?: string }) =>
  !!person(st, a) && !s.cancelled && (onImporterSide(s, a.org) || (q.org ? a.org === q.org && agencyActs(st, a, s) : customsSees(st, a, s)));
/** Naming the bank a credit or a collection goes through: the importer, on a file paid through the banks. */
export const canNameBank = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && (s.payment === "lc" || s.payment === "cad") && a.org === s.importer && !!person(st, a)
  // a bank that issued the file's credit is bound by it from issue (UCP 600, Art. 7(b)): another bank only once it is cancelled
  && !(s.payment === "lc" && !!s.bank && st.docs[creditOf(st, s)?.doc ?? ""]?.submittedBy === s.bank);
/**
 * Asking another bank for the credit: the importer, until a credit is issued (a credit binds its issuing bank only from
 * issue, UCP 600 Art. 7(b); nothing binds the applicant to the bank it asked first), while its request is out with the
 * file's bank and nothing was presented to it. The first bank's request is withdrawn.
 */
export const canAskAnotherBank = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && a.org === s.importer && !!person(st, a) && !!s.bank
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
  bankingLive(s) && (s.payment === "lc" || s.payment === "cad") && a.org === s.exporter && !!person(st, a);
/** Passing an eBL's title on: its holder, by its own people, while it is active on Sila. */
export const canTransferEbl = (st: St, a: Actor, e?: { state: string; holder: string }) =>
  !!e && e.state === "active" && e.holder === a.org && !!person(st, a);
/** Answering an eBL's surrender, or a request for paper in its place: the line or its agent it was asked of, by its own
 * people (an agent on its link registers first, as an eBL passes only between companies on Sila). */
export const canAnswerSurrender = (st: St, a: Actor, doc: { ebl?: { state: string; ask?: { to: string } } }) =>
  doc.ebl?.state === "surrendering" && doc.ebl.ask?.to === a.org && !!person(st, a);
/** Presenting a set to the buyer's bank: the seller that made it (the beneficiary, or the drawer), once the buyer named its bank. */
export const canPresentSet = (st: St, s: Shipment, a: Actor, set: { org: string; to?: string }) =>
  bankingLive(s) && (s.payment === "lc" || (s.payment === "cad" && collectingOf(s)?.answer === "accepted")) && a.org === s.exporter && set.org === a.org && !!s.bank && !set.to && !!person(st, a);
/** Presenting the documents as they are, when Sila's pre-check found something in them: the seller, once its bank is named. */
export const canPresentNow = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && (s.payment === "lc" || (s.payment === "cad" && collectingOf(s)?.answer === "accepted")) && a.org === s.exporter && !!s.bank && !!person(st, a);
/** Recording what was done with a presented set: the bank it was presented to, its own people or its desk on the link. */
export const canActOnSet = (st: St, a: Actor, set: { to?: string }) => !!set.to && set.to === a.org && kind(st, a) === "bank" && !!person(st, a);
type OriginalsSet = Pick<BankSet, "to" | "received" | "acts" | "replacedBy" | "declined" | "originalsSent" | "paperIn" | "short"> & { docs?: string[] };
/** The seller records sending a set's originals to the importer's bank (by courier, itself or through its own bank), once,
 * while that bank hasn't recorded them received; and the ones a collecting bank advised missing or other than listed,
 * once, while it holds the documents (URC 522 Art. 12(a)). */
export const canSendSetOriginals = (st: St, s: Shipment, a: Actor, set: OriginalsSet) =>
  bankingLive(s) && a.org === s.exporter && !!person(st, a)
  && ((awaitingOriginals(set) && !set.originalsSent && (!onRegister(st, s) || certsToBank(st, s, set.docs ?? []).length > 0) && !(s.payment === "lc" && eucp(st, s))) || shortOwed(set)
    || (paperOptional(st, s, set) && !set.originalsSent));
/**
 * Under an eUCP credit the documents in Sila are the presentation, and the bank examines them without waiting for paper.
 * A presentation may still be partly on paper (eUCP 2.1 Art. e5): the seller may send paper originals to the bank and
 * record it, and the bank record them received, while the bank hasn't released or returned the documents (the owner,
 * 5 November: hybrid allowed, nothing waits on it).
 */
const paperOptional = (st: St, s: Shipment, set: OriginalsSet) => s.payment === "lc" && eucp(st, s) && !!set.to && !set.replacedBy && !set.declined
  && !(set.acts ?? []).some((k) => k.kind === "released" || k.kind === "returned");
/** The file's bill is an eBL issued in Sila: it reaches the bank on the register, and that is the set received, but
 * for the certificates an agency takes only on paper, which still go by courier. */
const onRegister = (st: St, s: Shipment) => s.docs.some((id) => !!st.docs[id]?.ebl);
/** The bank the set went to records its originals received, under its own reference, before it examines or presents them;
 * and the ones it advised missing or other than listed, once the seller sent them. */
export const canReceiveOriginals = (st: St, s: Shipment, a: Actor, set: OriginalsSet) => bankingLive(s) && canActOnSet(st, a, set)
  && ((awaitingOriginals(set) && !set.paperIn && (!onRegister(st, s) || certsToBank(st, s, set.docs ?? []).length > 0) && !(s.payment === "lc" && eucp(st, s))) || shortDue(set)
    || (paperOptional(st, s, set) && !!set.originalsSent && !set.paperIn));
/** The importer's bank sends its advice, by its own people, on documents it holds for the importer (adviceDue). */
export const canSendAdvice = (st: St & { bankSets?: BankSet[] }, s: Shipment, a: Actor, set: BankSet) => bankingLive(s) && canActOnSet(st, a, set) && adviceDue(s, set, st.bankSets ?? []);
/** An amendment to the credit binds its beneficiary once it accepts it: the seller answers it (UCP 600, Art. 10), as it
 * stands: an upload its bank corrected is answered as corrected, never as first sent (D439). */
export const canAnswerAmendment = (st: St, s: Shipment, a: Actor, docId: string) =>
  bankingLive(s) && a.org === s.exporter && !!person(st, a) && amendmentWaiting(st, s)?.id === docId;
/** The bank refused the presentation: the applicant tells it whether it waives the discrepancies (UCP 600, Art. 16 (b));
 * whether to take the documents remains the bank's decision. */
export const canAnswerWaiver = (st: St, s: Shipment, a: Actor, set: { to?: string; acts?: { kind: string; disposal?: string }[]; waiver?: unknown }) =>
  bankingLive(s) && s.payment === "lc" && a.org === s.importer && !!person(st, a) && !!set.to && set.to === s.bank && set.acts?.[set.acts.length - 1]?.kind === "discrepant"
  // once per refusal, and only while the bank holds the documents for the applicant's word (UCP 600 Art. 16(c)(iii)(a)-(b))
  && !set.waiver && ["holding", "waiver"].includes(set.acts[set.acts.length - 1].disposal ?? "");
/** The importer answers its bank on the documents held for it (bank.ts importerAsk): once it has said it pays, that
 * stands, and the bank records the rest. */
export const canAnswerPresentation = (st: St, s: Shipment, a: Actor, set: Parameters<typeof importerAsk>[1]) =>
  bankingLive(s) && a.org === s.importer && !!person(st, a) && !!importerAsk(s, set);
/**
 * The bank holds the file's documents (presented under its credit, or sent to it for collection) and hasn't settled
 * them: it acts on them as UCP 600 or its instructions under URC 522 require, so the file isn't cancelled from under it.
 */
/**
 * The file's eBL while it is live on Sila (with its holder, or being surrendered, or on its way out over DCSA): title to
 * goods already on board, which a sale falling through doesn't end. The file stays open until it ends: surrendered to
 * the line for the goods, or replaced by paper originals from the line (the owner, 5 November).
 */
export const eblLive = (st: Pick<State, "docs">, s: Pick<Shipment, "docs">) =>
  s.docs.map((id) => st.docs[id]).find((d) => !!d?.ebl && ["active", "surrendering", "transferring"].includes(d.ebl.state));
export const bankHolds = (st: { bankSets?: { shipment: string; to?: string; replacedBy?: string }[] }, s: Pick<Shipment, "id" | "bank" | "bankSettled">) =>
  !!s.bank && !s.bankSettled && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy);
/**
 * The file's credit stands: issued by its bank, not expired (a Kuwait day past its expiry, nothing more can be presented
 * under it), and not cancelled by agreement. While it does, the file is cancelled only through the credit's own
 * cancellation, with its beneficiary's agreement (UCP 600 Art. 10(a)).
 */
export const creditStands = (st: St, s: Shipment, at = clock()) => {
  const k = creditOf(st, s), d = k ? st.docs[k.doc] : undefined;
  // (drawn and settled, it is used: nothing is left under it to cancel)
  return !!k && !!d && fromBank(st, k.doc) && !s.creditCancel?.outcome?.cancelled && !s.bankSettled
    && (!k.expiry || kwDay(k.expiry) >= kwDay(new Date(at).toISOString()));
};
/** The bank that issued the file's credit (its last version in force). */
const issuer = (st: St, s: Shipment) => { const k = creditOf(st, s); return k ? st.docs[k.doc]?.submittedBy : undefined; };
/** A cancellation of the credit asked of its bank, and no outcome recorded yet. */
const cancelling = (s: Shipment) => !!s.creditCancel && !s.creditCancel.outcome;
/** The credit's bank sends the cancellation the applicant asked for to the beneficiary, under its reference (MT707, a cancellation request). */
export const canSendCreditCancel = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !s.creditCancel!.sent && a.org === issuer(st, s) && !!person(st, a);
/** The beneficiary agrees to the credit's cancellation, or keeps the credit: once, after its bank sent it. */
export const canAnswerCreditCancel = (st: St, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !!s.creditCancel!.sent && !s.creditCancel!.answer && a.org === s.exporter && !!person(st, a);
/**
 * The credit's bank records the outcome under its reference: cancelled with the beneficiary's agreement (given here, or
 * through its bank), or standing. A beneficiary that kept the credit here isn't recorded as agreeing.
 */
export const canRecordCreditCancel = (st: St, s: Shipment, a: Actor, cancelled = true) =>
  bankingLive(s) && s.payment === "lc" && cancelling(s) && !!s.creditCancel!.sent && a.org === issuer(st, s) && !!person(st, a)
  && !(cancelled && s.creditCancel!.answer?.accept === false);
/** The bank asked for the credit decides whether to issue it: it may decline, with its reference and its reason (not a credit it issued). */
export const canDeclineCredit = (st: St, s: Shipment, a: Actor) =>
  isLive(s) && s.payment === "lc" && kind(st, a) === "bank" && !!person(st, a) && s.checklist.some((i) => i.type === "LC" && i.owner === a.org && isOpen(i) && !i.doc);
/**
 * The bank the importer named for its collection answers it: takes it on, under its reference, or declines it with its
 * reason (URC 522, Art. 1(c)), until it has recorded anything on documents presented to it.
 */
export const canAnswerCollection = (st: Pick<State, "orgs" | "people" | "mandates" | "docs" | "bankSets">, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "cad" && s.bank === a.org && kind(st, a) === "bank" && !!person(st, a) && !collectingOf(s)
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && !!x.acts?.length);
/** Releasing goods consigned to a bank: that bank, once, by its own people or its desk on the link. */
/** An eBL active on the file: title, and with it the goods, passes only by its endorsement (Maritime Commercial Law Art. 178). */
export const eblActive = (st: Pick<State, "docs">, s: Shipment) => s.docs.some((id) => st.docs[id]?.ebl?.state === "active");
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
  if (!s.bl?.amend) return false;
  const doc = s.bl.doc ? st.docs[s.bl.doc] : undefined;
  return doc?.ebl ? doc.ebl.state === "active" && doc.ebl.holder === a.org : a.org === s.importer || a.org === s.broker;
};
export const canSetCollectionTerms = (st: St & { bankSets?: { shipment: string; org: string; to?: string; declined?: unknown }[] }, s: Shipment, a: Actor) =>
  bankingLive(s) && s.payment === "cad" && a.org === s.exporter && !!person(st, a) && !!s.bank && !proformaPending(s)
  && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.org === s.exporter && !!x.to && !x.declined);
/** The seller instructs the collecting bank once the importer didn't pay (or accept), or the accepted draft went unpaid at
 * maturity: once for each (URC 522 Art. 26(c)). */
export const canInstructCollection = (st: St, s: Shipment, a: Actor, set: Pick<BankSet, "to" | "acts" | "instruction">) => {
  const last = set.acts?.at(-1), given = unpaidInstruction(set);
  // one instruction on each advice of non-payment; holding is "pending further instructions", so another may follow it
  return s.payment === "cad" && !s.cancelled && a.org === s.exporter && !!person(st, a) && !!set.to && set.to === s.bank && !!last
    && (last.kind === "unpaid" || last.kind === "dishonoured") && !(given && given.kind !== "hold");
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
  !!st.orgs[bank]?.member || st.requests.some((r) => r.shipment === s.id && r.to === bank && !!r.opened)
  || (s.collecting?.org === bank && !!s.collecting.answer)
  || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === bank && (!!x.received || !!x.acts?.length || !!x.advice))
  // (a document it sent, the credit it issued; an eBL it took and passed on)
  || s.docs.some((id) => { const d = st.docs?.[id]; return d?.submittedBy === bank || !!d?.ebl?.steps.some((x) => x.by === bank); });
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
  bankReleaseOpen(st, s, a) && (!bankWorksHere(st, s) || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !!x.presentedAt && !x.replacedBy && !awaitingOriginals(x)));
const bankReleaseOpen = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) => {
  if (s.cancelled || isClosed(s) || a.org !== s.importer || !person(st, a) || !s.bank || s.bankRelease || eblActive(st, s)) return false;
  // an eBL's title passes in Sila, the bank endorsing it to the importer: nothing to record. A bank releases the
  // documents presented to it, the transport document among them: none in yet, nothing is released
  if (s.billKind === "ebl" || !s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && !!i.doc)) return false;
  const w = docsWithBank({ bankSets: st.bankSets ?? [] }, s);
  return !!w && w.bank === s.bank && !w.ended;
};
/** The importer's bank works on the file in Sila: it has an account, took the collection on there, or acted on its link. */
const bankWorksHere = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment) => !!st.orgs[s.bank ?? ""]?.member || collectingOf(s)?.answer === "accepted"
  || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && (!!x.received || !!x.acts?.length || !!x.advice));
/** Releasing the goods consigned to it: the bank, once, while it holds them (after a collection ended unpaid too: they
 * stay at its disposal until it releases them). */
/**
 * A paper bill of lading to the bank's order that the bank doesn't hold yet: documents were presented to it under the
 * credit or the collection, and none of their originals is in. A bank endorses only a bill it holds, and the line
 * delivers only against the endorsed original (the owner, 3 November); goods that arrive first go against its shipping
 * guarantee. A waybill or a road or air consignment note takes the bank's release without any original.
 */
export const billNotHeld = (st: Pick<State, "docs"> & Partial<Pick<State, "bankSets" | "papers">>, s: Shipment, bank: string) => {
  if (s.mode !== "sea" || s.docs.some((id) => st.docs[id]?.ebl?.state === "active")) return false;
  const tr = docOf(st, s, "BL");
  if (tr && !orderBill(tr, s)) return false;
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank && !x.replacedBy && !x.declined);
  return sets.length > 0 && !sets.some((x) => !!x.received);
};
export const canReleaseGoods = (st: St, s: Shipment, a: Actor) =>
  !s.cancelled && !!s.bankHold && !s.bankHold.released && s.bankHold.bank === a.org && kind(st, a) === "bank" && !!person(st, a)
  && !billNotHeld(st, s, a.org)
  // (under Murabaha the goods are the bank's until it sells them to the importer: released once sold)
  && saleBeforeRelease(s)
  // (a straight eBL that names the bank as consignee stops with it: the bank releases the goods it holds it for)
  && (!eblActive(st, s) || s.docs.some((id) => { const e = st.docs[id]?.ebl; return e?.state === "active" && e.form === "straight" && e.holder === a.org && st.docs[id]?.consignee === a.org; }));
/**
 * The goods have arrived and the original bills of lading are still with the importer's bank (under a credit or a
 * collection): the importer records the shipping guarantee its bank issued to the carrier, once, under the bank's
 * reference, while the delivery order is still to come. The guarantee is the bank's to issue; Sila keeps it as the
 * importer states it.
 */
export const canRecordGuarantee = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) => {
  if (a.org !== s.importer || !person(st, a) || s.cancelled || isClosed(s) || s.guarantee) return false;
  if (s.mode !== "sea" || (s.billKind ?? "paper") !== "paper" || s.originals?.how === "telex" || !hasArrived(s)) return false;
  if (!s.checklist.some((i) => i.type === "DO" && isOpen(i)) || !s.checklist.some((i) => i.type === "BL" && !!i.doc)) return false;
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
 * (Art. 6 d). One per credit, from its first file.
 */
export function creditsToDraw(st: Pick<State, "docs" | "shipments">, importer: string, exporter: string): { file: string; ref: string }[] {
  const out: { file: string; ref: string }[] = [], today = kwDay(new Date(clock()).toISOString());
  for (const o of [...st.shipments].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
    if (o.importer !== importer || o.exporter !== exporter || o.payment !== "lc" || o.cancelled) continue;
    const k = creditOf(st, o), d = k ? st.docs[k.doc] : undefined;
    if (!k?.ref || !d || !k.partials || (k.expiry && kwDay(k.expiry) < today) || out.some((x) => x.ref === k.ref)) continue;
    out.push({ file: o.id, ref: k.ref });
  }
  return out;
}
/** The importer records the original bills received, once: by courier from whoever sent them. */
// (past the declaration too, until the goods are released: by sea and land under one multimodal bill, the declaration is
// approved before the originals come, and the goods are delivered at the border against one; manual run 8, M128)
export const canReceiveBills = (st: St, s: Shipment, a: Actor) => a.org === s.importer && !!person(st, a) && !s.cancelled && !isDone(s) && billsOnTheWay(s);
/**
 * Delivered against the bank's shipping guarantee, and the bank has since released the original bills: the importer
 * records that it handed one to the shipping agent and got the guarantee back (or the agent, that it took it and gave
 * the guarantee back), once. The importer then returns it to its bank, which cancels it.
 */
export const canReturnGuarantee = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  !!s.guarantee && !s.guarantee.back && !s.cancelled && !!person(st, a) && (a.org === s.importer || (!!s.agent && a.org === s.agent))
  && s.checklist.some((i) => i.type === "DO" && !!i.doc) && !docsWithBank({ bankSets: st.bankSets ?? [] }, s) && !billsOnTheWay(s);
/**
 * The bank's shipping guarantee still out keeps a file on a desk, released or not (the owner, 6 November): the importer's
 * until the bank records it cancelled (a bank that works outside Sila: until the importer returned it), the shipping
 * agent's until an original bill of lading is handed in for it. The bank's own: view.ts bankKeeps.
 */
export const guaranteeKeeps = (st: Pick<State, "orgs" | "requests"> & Partial<Pick<State, "bankSets" | "docs">>, s: Shipment, org: string) => {
  const g = s.guarantee;
  if (!g || g.cancelled || s.cancelled) return false;
  if (!!s.agent && org === s.agent) return !g.back;
  if (org === s.importer) return !g.returned || (!!g.bank && bankJoined(st, s, g.bank));
  return false;
};
/** The guarantee given back to the importer: it records it returned to its bank, once, while the bank hasn't recorded it
 * cancelled. */
export const canReturnGuaranteeToBank = (st: St, s: Shipment, a: Actor) =>
  !!s.guarantee?.back && !s.guarantee.returned && !s.guarantee.cancelled && !s.cancelled && a.org === s.importer && !!person(st, a);
/** The bank that issued it records it cancelled, once an original bill was handed in in its place: its liability under
 * it ends there (once the importer returned it, or the guarantee came back to it another way). A bank that works on the
 * file outside Sila cancels it in its own system: the file ends with the importer's return of it. */
export const canCancelGuarantee = (st: St & Pick<State, "requests"> & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  !!s.guarantee?.back && !s.guarantee.cancelled && !s.cancelled && !!s.guarantee.bank && a.org === s.guarantee.bank && !!person(st, a)
  && bankJoined(st, s, s.guarantee.bank);
/** The applicant checks the credit its bank issued against its application, once for each version, while no amendment
 * it asked is open (UCP 600 Art. 10). */
/** Paid in advance: the seller confirms the importer's payment reached its account, once, while the file waits for it
 * (whether the transfer confirmation is in or not: the money in its account is what it ships on). */
export const canConfirmPayment = (st: St, s: Shipment, a: Actor) =>
  a.org === s.exporter && !!person(st, a) && !isClosed(s) && s.payment === "advance" && advancePending(s);
/**
 * Paid in advance: the importer says it has paid, once, while the seller still waits for it — its own word, with the
 * day, and no document. It pays at its bank, outside Sila; the bank's transfer confirmation is worth having and Sila
 * asks for it, but a sale never waits on a document for a payment made elsewhere (the owner, 1 November). Once the
 * transfer confirmation is in there is nothing left to say: the document says it.
 */
/** Whoever asked for a document opens what was sent for it: once, to say it has seen it. */
export const canOpenAsked = (st: St, s: Shipment, a: Actor, key: string) =>
  !!person(st, a) && s.checklist.some((i) => i.key === key && i.addedBy === "asked" && i.asker === a.org && !!i.doc && !i.opened);
/** The importer says the invoice's prices differ from its seller's proforma by agreement: while the check against the
 * proforma flags them (engine.ts proformaCheck), on a file still being worked. */
export const canConfirmPriceChange = (st: St, s: Shipment, a: Actor) =>
  a.org === s.importer && !!person(st, a) && !isClosed(s) && !s.cancelled && !!priceDecision(s);
export const canMarkPaid = (st: St, s: Shipment, a: Actor) =>
  a.org === s.importer && !!person(st, a) && !isClosed(s) && s.payment === "advance" && advancePending(s) && !s.advanceSent
  // (it pays against the proforma: until that is in there is nothing to have paid against)
  && !s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)
  && s.checklist.some((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && isOpen(i) && !i.doc);
/** A collection that ended unpaid with the documents back (or the accepted draft dishonoured and returned): goods consigned
 * to its bank stay at the bank's disposal, released where the seller instructs (URC 522 Art. 10). */
export const unpaidEnded = (st: Pick<State, "bankSets">, s: Shipment, bank: string) => {
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank);
  return s.payment === "cad" && sets.some((x) => x.acts?.some((y) => y.kind === "returned")) && !sets.some((x) => x.acts?.some((y) => y.kind === "released" || y.kind === "accepted" || y.kind === "paid"));
};
/** Goods consigned to the collecting bank, its collection ended unpaid and the documents back with the seller, not yet
 * released: the bank holds them at the seller's disposal, and the file stays open until it records them released (URC 522
 * Art. 10; owner, 13 November). (While the collection runs, the bank holds the documents: bankHolds.) */
export const bankKeepsGoods = (st: Partial<Pick<State, "bankSets">>, s: Shipment) =>
  !!s.bankHold && !s.bankHold.released && unpaidEnded({ bankSets: st.bankSets ?? [] }, s, s.bankHold.bank);
/** The seller instructs that bank on the goods: release them to a party it names, or keep them (owner, 13 November).
 * Any person of the seller's, on its link or its account. */
export const instructsBankOnGoods = (st: St & Partial<Pick<State, "bankSets">>, s: Shipment, a: Actor) =>
  !s.cancelled && bankKeepsGoods(st, s) && a.org === s.exporter && !!person(st, a);
/** The companies Sila staffs on the platform: customs, the agencies, lines and agents, banks. A trading company or a
 * brokerage runs its own team. */
const staffedBySila = (st: St, org: string) => !!st.orgs[org] && st.orgs[org].kind !== "trading" && st.orgs[org].kind !== "broker";
/**
 * Sila adds a person at any company with an account: the first person at one it staffs (a customs post's head, an
 * agency's; a bank's, line's or ship agent's, which opens its account), or another seat at a trading company or
 * brokerage, which hears of it (the owner, 30 October and 3 November).
 */
export const canAddPersonAt = (st: St, a: Actor, org: string) =>
  isSila(st, a) && !!st.orgs[org] && !st.orgs[org].removed && (staffedBySila(st, org) || !!st.orgs[org].member);
/** ...and removes someone it added at a company it staffs (Sila's own staff are managed apart). */
export const canRemovePersonAt = (st: St, a: Actor, org: string, person: string) =>
  isSila(st, a) && staffedBySila(st, org) && st.orgs[org].kind !== "operator" && st.people[person]?.org === org && !st.people[person].left;
/** ...and corrects the name of anyone there, one who has left included (the history names them). */
export const canRenamePersonAt = (st: St, a: Actor, org: string, person: string) =>
  isSila(st, a) && staffedBySila(st, org) && st.orgs[org].kind !== "operator" && st.people[person]?.org === org;
/** Sila keeps the directory of shipping lines and agents that files name. */
export const canAddOrg = (st: St, a: Actor) => isSila(st, a);

// ---------------------------------------------------------------- people asking to join customs from a colleague's link
/** A head at customs (at any post, or none): who decides who works there. */
export const customsHead = (st: St, a: Actor) => {
  const p = person(st, a);
  return kind(st, a) === "customs" && !!p && isAdmin(p);
};
/** The link still opens: not switched off, not past its day. */
export const joinLinkOpen = (l: JoinLink | undefined, at = clock()) => !!l && !l.off && Date.parse(l.until) > at;
/** Anyone at customs makes a link for colleagues to ask to join (the owner, 1 November: every officer invites, a head approves). */
export const canOpenJoinLink = (st: St, a: Actor) => kind(st, a) === "customs" && !!person(st, a);
/** ...and switches their own off; a head switches off anyone's. */
export const canCloseJoinLink = (st: St, a: Actor, link: string) => {
  const l = st.orgs[a.org]?.joins?.links.find((x) => x.id === link);
  return !!l && !l.off && kind(st, a) === "customs" && (l.by === a.person || customsHead(st, a));
};
/** A head at customs approves or refuses an ask, once. */
export const canDecideJoin = (st: St, a: Actor, ask: string) => {
  const x = st.orgs[a.org]?.joins?.asks.find((y) => y.id === ask);
  return !!x && !x.decided && customsHead(st, a);
};
/** The asks waiting for a head. */
export const joinAsksFor = (st: St, a: Actor): JoinAsk[] =>
  customsHead(st, a) ? (st.orgs[a.org]?.joins?.asks ?? []).filter((x) => !x.decided) : [];
/**
 * A company working from links asks for its own account from one: a supplier, a forwarder, a shipping line or agent. A
 * bank gets in touch with Sila instead: Sila's team onboards it and opens its account (addPersonAt).
 */
export const claimsAccount = (o?: Pick<State["orgs"][string], "kind">) => o?.kind === "trading" || o?.kind === "carrier";
/** Sila removes a company from the platform: a trader, brokerage, line or bank, never a public body or Sila itself. */
/** recording a body's exemption from a document its law lets it lift: the importer's side, while the document is still to come */
export const canRecordExemption = (st: St & Pick<State, "rules" | "posts">, s: Shipment, a: Actor, it: ChecklistItem) =>
  amends(st, s, a) && isOpen(it) && !it.doc && !isClosed(s) && !!exemptible(st, s, it);
/** clearing every shipment file at once: Sila's staff, in a sandbox only (files elsewhere are records others keep) */
export const canClearFiles = (st: St, a: Actor) => isSila(st, a) && inSandbox();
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
  const waiting = (st.shipments ?? []).filter((s) => s.broker === p.org && !s.cancelled && !isDeclared(s)).map((s) => s.id);
  if (!waiting.length) return null;
  const files = waiting.length > 3 ? `${listIn(waiting.slice(0, 3), "en", { and: false })} and ${waiting.length - 3} more` : listIn(waiting, "en", { and: false });
  const filesAr = waiting.length > 3 ? `${listIn(waiting.slice(0, 3), "ar", { and: false })} و${waiting.length - 3} غيرها` : listIn(waiting, "ar", { and: false });
  return { code: "licensed_first", reason: who === "own"
    ? { en: `You are the only licensed broker at ${o.short.en}, and ${files} wait for a declaration you approve: add another licensed broker first`, ar: `أنتم المخلّص المرخّص الوحيد في ${o.short.ar}، و${filesAr} بانتظار بيان تعتمدونه: أضيفوا مخلّصاً مرخّصاً آخر أولاً` }
    : { en: `${p.name.en} is the only licensed broker at ${o.short.en}, and ${files} wait for a declaration they approve: add another licensed broker first`, ar: `${p.name.ar} المخلّص المرخّص الوحيد في ${o.short.ar}، و${filesAr} بانتظار بيان يعتمده: أضيفوا مخلّصاً مرخّصاً آخر أولاً` } };
}

export function seatEndBlock(st: Pick<State, "orgs" | "people"> & { shipments?: Shipment[] }, p: Person, who: "own" | "theirs"): { code: string; reason: Bi } | null {
  const o = st.orgs[p.org], others = Object.values(st.people).filter((x) => x.org === p.org && !x.left && x.id !== p.id);
  if (!others.length && closesOwnAccount(o)) return { code: "close_company_first", reason: who === "own"
    ? { en: `You are the only person at ${o.short.en}: close the company's account instead`, ar: `أنتم الشخص الوحيد في ${o.short.ar}: أغلقوا حساب الشركة بدلاً من ذلك` }
    : { en: `${p.name.en} is the only person at ${o.short.en}: remove the company instead`, ar: `لا أحد غير ${p.name.ar} في ${o.short.ar}: أزيلوا الشركة بدلاً من ذلك` } };
  if (isAdmin(p) && others.length && !others.some((x) => isAdmin(x))) return { code: "admin_first", reason: who === "own"
    ? { en: `Make a colleague an admin of ${o.short.en} first`, ar: `اجعلوا أحد الزملاء مسؤولاً في ${o.short.ar} أولاً` }
    : { en: `${p.name.en} is the only admin at ${o.short.en}: a colleague is made admin first`, ar: `لا مسؤول غير ${p.name.ar} في ${o.short.ar}: يُعيَّن زميل مسؤولاً أولاً` } };
  return licenceEndBlock(st, p, who);
}
export const canRemoveOrg = (st: St, a: Actor, org: string) =>
  isSila(st, a) && !!st.orgs[org] && !st.orgs[org].removed && ["trading", "broker", "carrier", "bank"].includes(st.orgs[org].kind);
/** Sila's reviewer says what a change at a government source means for Sila's own rules (ADR 0016). */
export const canReviewRegulation = (st: St, a: Actor) => isSila(st, a);
export { eblReady };
/** The title holder may send an active eBL to a party on another platform (its own people, verified company). */
export const canSendEblAway = (st: St, a: Actor, doc: { ebl?: { state: string; holder: string } }) =>
  !!doc.ebl && doc.ebl.state === "active" && doc.ebl.holder === a.org && !!person(st, a) && eblReady(st, a.org);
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
export const awaitsVerification = (st: Pick<State, "orgs">, org: string) => registersPapers(st.orgs[org]) && st.orgs[org].verified !== "verified";
/**
 * The companies whose papers make their verification: those that register with them, and a carrier, ship agent,
 * forwarder or Kuwaiti seller on Sila still being verified (an eBL passes only between verified companies). A foreign
 * supplier gives its own checklist instead (giveKyb); a bank is verified by Sila's team, which opens its account.
 */
export const givesPapers = (o?: Pick<State["orgs"][string], "kind" | "profile" | "country" | "member" | "verified">) =>
  registersPapers(o) || (!!o?.member && (o.kind === "carrier" || (o.kind === "trading" && (o.profile === "forwarder" || (o.profile === "exporter" && isHome(o.country))))) && o.verified !== "verified");

/**
 * A file whose bill of lading is an eBL: by sea, when the buyer and seller agreed on one (the importer records the form
 * on the file; paper and a sea waybill need nobody on Sila). An eBL on the file settles it; a bill that came in another
 * way (paper, a sea waybill, one issued outside Sila) settles it too.
 */
export function eblFile(st: Pick<State, "docs">, s: Shipment): boolean {
  if (docsOn(s).some((id) => !!st.docs[id]?.ebl)) return true;
  if (s.mode !== "sea" || s.billKind !== "ebl") return false;
  const bill = billRow(s);
  // (the row's document is the eBL itself when the file's bill was issued as one in Sila: an eBL file still, its
  // documents unread; manual run 4, M47: its holder's e-mail said "you need no account")
  const issuedEbl = s.bl?.state === "issued" && s.bl.kind === "ebl" && (!bill?.doc || s.bl.doc === bill.doc);
  if ((bill?.doc && !issuedEbl) || (s.bl?.state === "issued" && s.bl.kind !== "ebl")) return false;
  return true;
}

/** Who issues the file's eBL: the shipping line, or the forwarder for its own house bill (undefined until it is named). */
export function eblIssuerOf(s: Shipment): string | undefined {
  const bill = billRow(s);
  return s.bl?.issuer ?? (bill && bill.owner !== s.exporter && bill.owner !== s.importer ? bill.owner : undefined);
}

/**
 * The companies an eBL on the file passes through, besides the importer and its broker (on Sila already): who issues it
 * (the shipping line, or the forwarder for its own house bill), the shipper it is issued to (a straight eBL too), the banks a
 * credit or a collection takes it through, and the shipping agent it is surrendered to for delivery (research/26).
 */
export function eblParties(s: Shipment): string[] {
  const issuer = eblIssuerOf(s);
  // (the shipper it is issued to: a straight eBL's too, which it transfers to the consignee it names, R22b)
  const shipper = s.bl?.shipper ?? s.exporter;
  const banks = s.payment === "lc" || s.payment === "cad" ? [s.sellerBank, s.bank, s.bankHold?.bank] : [];
  return [...new Set([issuer, shipper, ...banks, s.agent].filter((x): x is string => !!x && x !== s.importer && x !== s.broker))];
}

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
  const live = st.shipments.filter((s) => !s.cancelled);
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
export const canCheckByHand = (st: St, a: Actor, v?: Verification) => isSila(st, a) && v?.state === "pending_review";

export function papersMissing(st: Pick<State, "orgs" | "papers" | "docs">, org: string): DocType[] {
  const o = st.orgs[org];
  if (!givesPapers(o)) return [];
  return papersFor(o).filter((t) => {
    const p = st.papers.find((x) => x.org === org && x.type === t);
    return !p || !st.docs[p.doc]?.file;
  });
}

/** The importer names its own supplier on a file its broker opened without one. */
export const canNameSupplier = (st: St, a: Actor, s: Shipment) => a.org === s.importer && !!person(st, a) && !s.exporter && !s.cancelled;
