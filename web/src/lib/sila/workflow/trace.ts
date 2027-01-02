import { kwDay, kwDays } from "../../format";
import { arrivalCome, departureCome } from "../arrival";
import { BEFORE_PAYMENT, callsOnFile, rowDeal, shortAsked, shortIn, shortSentOf, docsWithBank, eucp, nextActs, readyForBank, returnFreeFrom, unpaidAdvice, unpaidCalls, unpaidInstruction, unpaidInstructionKind } from "../bank";
import { billRow, CARRIAGE_TYPES, transportRow } from "../catalog";
import { certsToBank, lateCerts, originalsOwed, paperOnly } from "../originals";
import { eblReady } from "../kyb";
import { isApproval, permitsFirst } from "../process";
import { BANK_ACTS, throughBanks, type BankSet, type Shipment, type State } from "../types";
import { readyTitle } from "../titles";
import { customsReview } from "../declared";
import { approvalAwaits, SHEET_TYPES } from "../procedure";
import { releasePlan } from "../view";
import { isLicensed } from "../roles";
import { licenceLapsed } from "../policy";
import { billAmendAsked, deliveredOnGuarantee, isActiveEbl, originalsAt, billIssuedOnce, eblLive, originalsToReturn, eblHolderOf, eblPasser, billIssuerOnFile, billShipper, billStage, eblActiveHolder, eblBackOnPaper, eblDocsOf, eblToBanks, eblReached, guaranteeOf, guaranteeOut, guaranteeStage, eblOffSila, isSurrenderedEbl, isSurrenderingEbl, surrenderFor, originalsReceived, originalsSending, surrenderAsk, telexRelease } from "../bills";
import { amendmentAsked, askingBank, docIn, refusingBank, requestOpened, rowDoc, rowDocId } from "../rows";
import { importerSeat, billsOut, DAY, declStage, holdsApproval, isAsk, isOpen, isReleased, preparable } from "../engine";
import { brokerAsked, brokerAwaited, clearanceNaming, clearanceOf, isCancelled, dealBehind, orderAnswer, supplierUnasked } from "../stage";
import { financingAnswer, financingGranted, financingOf, actsOf, bankSettledAt, instructionOf, instructionKind, holdInstruction, holdingBank, adviceOf, replacementOf, bankHoldOf, holdReleased, paysAtMaturity, advanceReceivedOf, advanceSentOf, furtherSellers, amendmentOf, amendmentState, bankReleaseOf, cancelAnswer, cancelOutcome, cancelSent, collectingAnswer, creditCancelOf, paperInOf, presentedOn, receivedOf, setOriginalsSent, waiverOf } from "../money";

/**
 * What a file shows has happened, as the events the orders (flows.ts) are written in. Read from the state at a moment;
 * a walk through the file reads it after each act and keeps the order in which each event first holds:
 *
 * - `open`; `broker:in` once the broker has the file (`broker:asked` once asked to take it, `broker:named` once it is the
 *   importer's to appoint, `broker:joined` once the one invited is on Sila); `order:accepted` once the supplier accepted the order
 * - `docs:ready`: every document but the delivery order in and checked, the declaration can be prepared
 * - `asked:<TYPE>@<role>`: Sila asked the party in that role for the document (`supplier`, `forwarder`, `bank`, `agent`,
 *   `importer`); `asked:seller-docs`: the seller asked for its shipping documents (anything but its proforma and the
 *   product's own papers); `asked:transport@<role>`: whoever issues the transport document asked for it
 * - `in:<TYPE>`: the document is on the file; `in:seller-docs`, `in:transport`: all of them; `in:credit-docs`: all a
 *   credit calls for, its transport document aside; `in:permits-first`: the
 *   permits the goods need before they ship
 * - `bank:named`, `bank:taken` (the collecting bank took the collection on), `credit:asked`, `credit:in`,
 *   `advance:received`, `terms:given` (the seller's collection instruction); paid in advance, a further supplier's own
 *   deal: `deal:proforma@<company>` (its proforma in), `deal:paid@<company>` (the importer's transfer to it in, or its
 *   word that it paid), `deal:received@<company>` (that supplier confirmed its money arrived)
 * - `set:sent` (the documents went to the importer's bank) and `bank:<act>` for what that bank recorded on them;
 *   `importer:honoured`: the importer paid, accepted the draft, or settled with its bank, as it answered the presentation
 *   (a bank not on Sila: the importer's record of its release stands for these, as the release follows them)
 * - `loaded`, `arrived` (by the file's dates and the clock); `told:ready` (the broker told the file is ready to
 *   declare); `decl:draft`, `decl:approved`, `decl:filed`
 * - a credit amended: `amend:asked` (the applicant asked its bank), `amend:issued` (the bank's amendment is in),
 *   `amend:answered` (the beneficiary accepted or rejected it)
 * - a credit cancelled by agreement: `cancel:asked` (the applicant asked its bank), `cancel:sent` (the bank sent it to
 *   the beneficiary), `cancel:answered` (the beneficiary agreed or kept the credit), `cancel:recorded` (the bank
 *   recorded the outcome); `cancelled`: the file closed; `cancelled:credit`: closed by its credit's cancellation
 */
export function observe(st: Pick<State, "requests" | "notices" | "bankSets" | "docs"> & Partial<Pick<State, "orgs" | "mandates" | "people" | "papers">>, s: Shipment, now: number): Set<string> {
  const e = new Set<string>(["open"]);
  // (the importer's forwarder may be the shipping agent at the port too: asked for the transport document, it is the forwarder)
  const role = (org: string) => org === s.exporter ? "supplier" : importerSeat(s, org) ? "importer" : org === s.bank ? "bank" : org === s.forwarder ? "forwarder" : org === s.agent ? "agent" : org === s.broker ? "broker" : "other";
  const asked = new Set(st.requests.filter((r) => r.shipment === s.id).flatMap((r) => r.keys.map((k) => `${k}@${r.to}`)));
  // (the broker the file waits for has it once it accepted: a file put to another broker is the new one's from its answer)
  const awaited = brokerAwaited(s);
  if (s.broker && (!awaited || awaited === s.broker)) e.add("broker:in");
  // (the importer's financing: asked and decided; under Murabaha the bank's one step is passing the documents, its sale
  // concluded in its own system: the owner, audit 228 KTF-14)
  const fin = financingOf(s);
  // (asked of a bank once one is named: chosen at opening, it waits for the bank; audit R3-1-008)
  if (fin && s.bank) e.add("financing:asked");
  // (the link to the file reached the bank not on Sila: it opened it; the importer's "send the bank the link" is done;
  // audit R3-1-007)
  if (st.requests.some((r) => r.shipment === s.id && st.orgs?.[r.to]?.kind === "bank" && !!requestOpened(r))) e.add("bank:linked");
  if (financingAnswer(s)) e.add("financing:answered");
  // (none asked, or the bank decided it: what a collecting bank decides before it takes the collection on)
  if (!fin || financingAnswer(s)) e.add("financing:decided");
  if (financingGranted(s)) e.add("financing:granted");
  // (the brokerage asked: the shipment put to it, or its first appointment signed and waiting for its answer)
  if (brokerAsked(st, s)) e.add("broker:asked");
  // (the brokerage is the importer's to appoint: nobody else names it, or the party it left the clearance to named it)
  if (!clearanceOf(s) || !!clearanceNaming(s) || !!s.broker || !!awaited) e.add("broker:named");
  // (and a brokerage it invited by e-mail is on Sila to be appointed)
  if (!awaited || !!s.broker || !!st.orgs?.[awaited]?.member) e.add("broker:joined");
  // the supplier accepted the order (a file opened once the goods had left, or drawn under another's credit, had its
  // deal struck before)
  // (or one of its documents in, unless it declined: a supplier that sends its documents took the deal on, as the old lead
  // read it, and a file seeded or opened before suppliers answered orders has no answer to wait for)
  if (orderAnswer(s) !== "declined") e.add("order:open");
  // (its own: a document another party added for it, its proforma entered by the broker that opened the file, is not the
  // supplier's answer, and asked it for six documents before it had accepted the order; audit run 2 t7-10)
  if (orderAnswer(s) === "accepted" || dealBehind(s) || (orderAnswer(s) !== "declined" && s.checklist.some((i) => i.owner === s.exporter && docIn(i) && !st.docs[rowDocId(i) ?? ""]?.addedFor))) e.add("order:accepted");
  const transport = (t: string) => CARRIAGE_TYPES.includes(t as never);
  const shipping = s.checklist.filter((i) => i.owner === s.exporter && i.type !== "PROFORMA" && !BEFORE_PAYMENT.includes(i.type) && !transport(i.type));
  for (const i of s.checklist) {
    // (the supplier named without its e-mail is asked nothing: its documents are in the hands of whoever does the
    // importer's part, who adds them for it at once, as though asked; Shipment.supplierOff)
    if (asked.has(`${i.key}@${i.owner}`) || (supplierUnasked(s) && !!i.owner && i.owner === s.exporter)) {
      e.add(`asked:${i.type}@${role(i.owner)}`);
      if (shipping.includes(i)) e.add("asked:seller-docs");
      if (transport(i.type)) e.add(`asked:transport@${role(i.owner)}`);
    }
    // (a further supplier's own deal, paid in advance: its proforma and the importer's transfer to it are that deal's,
    // never the first supplier's; audit SCN-007)
    const deal = rowDeal(s, i);
    if (rowDocId(i)) e.add(deal ? `deal:${i.type === "PROFORMA" ? "proforma" : "paid"}@${deal}` : `in:${i.type}`);
  }
  for (const org of furtherSellers(s)) {
    if (advanceSentOf(s, org)) e.add(`deal:paid@${org}`);
    if (advanceReceivedOf(s, org)) e.add(`deal:received@${org}`);
  }
  // (a file its checklist asks no proforma of, its order accepted: nothing waits for one; before then the proforma
  // follows the order's acceptance, flows.ts proforma-after-order)
  if (e.has("order:accepted") && !s.checklist.some((i) => i.type === "PROFORMA" && !rowDeal(s, i))) e.add("in:PROFORMA");
  if (shipping.length && shipping.every((i) => docIn(i))) e.add("in:seller-docs");
  // the documents a credit calls for, the transport document aside: a presentation waits for them, never for a document
  // of the seller's the credit doesn't call for (a regulatory paper that comes later; the walks after D526)
  if (s.payment === "lc") { const calls = callsOnFile(st, s).filter((c) => !transport(c.type) && (!c.item || c.item.owner === s.exporter));
    if (calls.length && calls.every((c) => docIn(c.item) || !!c.doc)) e.add("in:credit-docs"); }
  // (the documents that go to the bank, all in: a collection is lodged with them, never waiting for a paper the bank
  // doesn't take, which goes to the importer direct; bank.ts readyForBank)
  if (throughBanks(s) && readyForBank(st, s)) e.add("in:bank-docs");
  if (s.checklist.some((i) => transport(i.type) && docIn(i))) e.add("in:transport");
  if (permitsFirst(s).every((i) => docIn(i))) e.add("in:permits-first");
  // (every approval the declaration needs: those due before the release are the release's own)
  if (s.checklist.filter((i) => isApproval(i.type) && i.due !== "before_release").every((i) => docIn(i))) e.add("in:approvals");
  // (no document the declaration's figures come from is back with its sender for correction: approved once the corrected
  // one is in, procedure.ts approveBlockers; audit ACT-004)
  // (someone at the broker holds a licence in force: customs takes declarations only from licensed brokers, GCC Common
  // Customs Law Art. 110(2); one being checked by Sila's reviewer approves nothing yet. Its people unread, as the importer's
  // view of the file, it is taken to: audit ACT-003)
  // (and the brokerage's own licence in force where the file shows it: the one fact procedure.ts approveBlockers and
  // fileBlockers refuse on, policy.ts licenceLapsed; run C27, Al-Mirqab's licence lapsed and its lead "Nothing needed
  // from you right now" over an approval its sheet refused)
  { const team = Object.values(st.people ?? {}).filter((p) => p.org === s.broker && !p.left);
    if (!s.broker || !team.length || (team.some((p) => isLicensed(p)) && !licenceLapsed(st, s.broker))) e.add("broker:licensed"); }
  if (!s.checklist.some((i) => holdsApproval(i) && SHEET_TYPES.includes(i.type) && !askingBank(i) && !isAsk(i) && !refusingBank(i))) e.add("sheet:clear");
  // (every document whose absence holds the approval is in, whoever sends it: the importer's own freight invoice too,
  // procedure.ts approvalAwaits)
  if (!st.orgs || !st.people || !st.mandates || !approvalAwaits(st as Parameters<typeof approvalAwaits>[0], s).length) e.add("in:declared");
  // the broker has the documents: none in is still with the importer to send on to it (view.ts releasePlan). Its
  // declaration is approved from them; run C5, 14 December, the broker was led to approve while six documents waited
  // with the importer and its own sheet said signing waited for them
  if (!s.broker || !st.orgs || !releasePlan({ docs: st.docs, orgs: st.orgs, mandates: st.mandates ?? [] }, s)?.to.includes(s.broker)) e.add("docs:with-broker");
  if (s.bank) e.add("bank:named");
  if (collectingAnswer(s) === "accepted") e.add("bank:taken");
  if (s.checklist.some((i) => i.type === "LC" && i.owner !== s.importer)) e.add("credit:asked");
  if (s.checklist.some((i) => i.type === "LC" && docIn(i))) e.add("credit:in");
  if (advanceReceivedOf(s)) e.add("advance:received");
  // the buyer has paid, by its own word: its bank's transfer confirmation may never come (the owner, 1 November)
  if (advanceSentOf(s)) e.add("advance:said");
  // an original bill in the importer's hands outside the banks (or released by telex)
  // (not while a certificate signed after the courier left waits for its second sending: OD-55)
  { const sender = originalsOwed(st, s)?.from; if (originalsSending(s) && !(sender && lateCerts(st, s, sender).length)) e.add("originals:sent"); }
  // the bill drafted in Sila: with its shipper to check, and approved for issue (DCSA eBL: DRAFT, APPROVED, ISSUED)
  const bill = billStage(s);
  // the transport document's issuer on the file: the line or forwarder its row was put to, or its draft's; and, for an eBL,
  // the issuer and the shipper verified by Sila (kyb.ts eblReady)
  { const o = billIssuerOnFile(s), sh = billShipper(s) ?? s.exporter;
    if (o) e.add("bill:issuer");
    // (and reached: on Sila already, or its transport document asked of it; a forwarder named by e-mail hears of the
    // file only with its request, so nothing is open for it before: audit R3-1-018)
    { const row = billRow(s) ?? transportRow(s);
      if (o && (!!st.orgs?.[o]?.member || (!!row && asked.has(`${row.key}@${o}`)))) e.add("issuer:reached"); }
    if (o && st.orgs && eblReady({ orgs: st.orgs }, o)) e.add("issuer:verified");
    if (sh && st.orgs && eblReady({ orgs: st.orgs }, sh)) e.add("shipper:verified");
    // (issued once, the bill was issued between verified companies)
    if (billIssuedOnce(s)) { e.add("issuer:verified"); e.add("shipper:verified"); } }
  // (the company holding the live eBL registered and verified by Sila, as it passes the eBL on: its verification can be
  // put on hold after the issue, or the eBL reach it on its link; R22b, R22e)
  { const h = eblPasser(st, s);
    if (!h || !st.orgs?.[h] || (!!st.orgs[h].member && eblReady({ orgs: st.orgs }, h))) e.add("holder:verified"); }
  // (the bank an eBL passes to, verified by Sila: an eBL passes only between companies Sila has verified)
  { const b = throughBanks(s) ? s.sellerBank ?? s.bank : undefined;
    if (b && (!st.orgs || eblReady({ orgs: st.orgs }, b))) e.add("bank:verified"); }
  if (billIssuedOnce(s) || (bill && bill !== "draft" && bill !== "changes")) e.add("bill:checking");
  if (billIssuedOnce(s) || bill === "approved" || bill === "issued") e.add("bill:approved");
  // (an eBL a bank refused and returned is amended at its holder's request: asked, and none waiting for it)
  if (billAmendAsked(s)) e.add("bill:amend-asked");
  if (!billAmendAsked(s) && !eblToAmend(st, s)) e.add("ebl:amended");
  // the eBL's title: with the importer's bank, with the importer, surrendered for the goods (or switched to paper)
  const ebls = eblDocsOf(st, s);
  // (a credit's documents returned to the seller take the eBL back with them: it passes to the bank again with the set it
  // presents again; UCP 600 Art. 16(c)(iii)(b))
  if (s.bank && eblReached(st, s, s.bank) && !(s.payment === "lc" && eblActiveHolder(st, s) === s.exporter)) e.add("ebl:to-bank");
  if (s.sellerBank && s.sellerBank !== s.bank && eblReached(st, s, s.sellerBank)) e.add("ebl:to-seller-bank");
  // (held by it while it is surrendered too, as one surrendered through the carrier's own API, with no ask in Sila)
  if (eblActiveHolder(st, s, true) === s.importer || ebls.some((d) => surrenderAsk(d)?.by === s.importer)) e.add("ebl:with-importer");
  // (what it is surrendered for: asked in Sila, or through the carrier's own API)
  const askedFor = surrenderFor;
  if (ebls.some((d) => (isSurrenderingEbl(d) && askedFor(d) === "delivery") || isSurrenderedEbl(d))) e.add("ebl:surrendering");
  if (ebls.some((d) => isSurrenderedEbl(d))) e.add("ebl:surrendered");
  if (ebls.some((d) => eblBackOnPaper(d))) e.add("ebl:paper");
  // (a paper bill's full set of originals sent back to its issuer for the corrected bill)
  if (!originalsToReturn(s)) e.add("originals:back");
  // (its holder asked the line for paper originals in its place)
  if (ebls.some((d) => askedFor(d) === "paper")) e.add("ebl:paper-asked");
  // (switched to paper with the importer holding it, the carrier issues the set to it and sends it by courier: on their way
  // from the switch; originals.ts originalsOwed, the carrier as sender)
  if (ebls.some((d) => eblBackOnPaper(d) && eblHolderOf(d) === s.importer)) e.add("originals:sent");
  // (surrendered by the importer, the title was with it: what happened stays so)
  if (e.has("ebl:surrendering")) e.add("ebl:with-importer");
  // (an eBL not held on Sila, attached as a document or on another platform: surrendered outside Sila, if at all)
  if (!ebls.length || ebls.some((d) => eblOffSila(d))) e.add("ebl:outside");
  // (an eBL gone from Sila to another platform: no longer its holder's to hand over here; audit ACT-004)
  if (ebls.some((d) => eblOffSila(d))) e.add("ebl:away");
  // (or one handed to the carrier's agent for the delivery order: the importer had them; manual run E1)
  if (originalsReceived(s) || (telexRelease(s) && e.has("in:transport")) || originalsAt(st, s) === "agent") e.add("bill:in");
  if (s.collectionTerms) e.add("terms:given");
  if (customsReview(s)) e.add("customs:reviewed");
  let again = false, refusedAgain = false;
  for (const x of (st.bankSets ?? []).filter((y) => y.shipment === s.id && !!y.to && y.to === s.bank)) {
    if (presentedOn(x)) e.add("set:sent");
    // (a set presented again in its place: what the bank did on it is history, and the later set's acts are what count;
    // a credit's set returned and presented again, corrected)
    // (until the set presented again is itself refused: then the applicant answers, the bank decides and the seller may
    // correct again, as on the first refusal; UCP 600 Art. 16)
    if (replacementOf(x)) { if (s.payment === "lc" && ["returned", "discrepant"].includes(actsOf(x)?.at(-1)?.kind ?? "")) again = true; continue; }
    if ((actsOf(x) ?? []).some((k) => k.kind === "discrepant")) refusedAgain = true;
    if (setOriginalsSent(x)) e.add("set:originals");
    // (what the collecting bank advised missing or other than listed, sent since and received: URC 522 Art. 12(a))
    if (shortAsked(x)) e.add("short:advised");
    if (shortSentOf(x)) e.add("short:sent");
    if (shortIn(x)) e.add("short:in");
    // the bank's advice to the importer of what it asks on the documents (under a collection, sent as it presents them)
    if (adviceOf(x)) e.add("bank:advised");
    if (receivedOf(x)) e.add("bank:received");
    // (a collecting bank that received the documents or acted on them proceeded with the collection: URC 522 Art. 1(c))
    if (s.payment === "cad" && (receivedOf(x) || adviceOf(x) || !!actsOf(x)?.length)) e.add("bank:taken");
    // (with an eBL, the paper part of the set, a draft or certificates, received apart from it: actions.ts receiveOriginals)
    if (paperInOf(x)) e.add("bank:paper");
    // the importer's answer to the presentation: it paid, accepted the draft, or settled with its bank
    // (or the bank recorded it: paid or the draft accepted under a collection, the documents released under either;
    // URC 522 Art. 10-11, UCP 600 Art. 7: the importer's own mark is not needed once its bank has it)
    if (x.drawee?.pay || (actsOf(x) ?? []).some((k) => k.kind === "released" || (s.payment === "cad" && (k.kind === "paid" || k.kind === "accepted")))) e.add("importer:honoured");
    for (const a of actsOf(x) ?? []) e.add(`bank:${a.kind}`);
    // an accepted draft at its maturity, and the drawee's word that it pays it
    // (a week ahead of its maturity, paying it is the drawee's step: the reminder's week)
    // (by Kuwait's days, as every rule on dates counts: audit DEF-003)
    if ((actsOf(x) ?? []).some((a) => a.kind === "accepted" && !!a.maturity && kwDays(a.maturity, now) <= PAY_AHEAD / DAY)) e.add("maturing");
    if ((actsOf(x) ?? []).some((a) => a.kind === "accepted" && !!a.maturity && kwDays(a.maturity, now) <= 0)) e.add("matured");
    if (paysAtMaturity(x) === true) e.add("draft:paid");
    // refused under a collection, and what follows (URC 522 Art. 26(c)): the importer's refusal (the documents unpaid,
    // the draft not accepted, or the accepted draft unpaid at maturity, unless held for it to pay still), the bank's
    // record of it, the seller's instruction since, and the bank acting on it or on the collection instruction's
    if (s.payment === "cad") for (const k of unpaidEvents(s, x, st.bankSets ?? [], now)) e.add(k);
    // refused under a credit with notice that the bank returns the documents, or acts on the presenter's earlier
    // instructions: what it does with them is its next act (UCP 600 Art. 16(c)(iii)(b), (c))
    if (s.payment === "lc") { const acts = actsOf(x) ?? [], refusal = [...acts].reverse().find((k) => k.kind === "discrepant");
      const after = refusal ? acts.slice(acts.lastIndexOf(refusal) + 1) : [];
      if (refusal && (refusal.disposal === "returning" || refusal.disposal === "instructions")) e.add(after.length ? "refusal:acted" : `refusal:${refusal.disposal}`);
      // (held for the applicant's waiver or the presenter's word, and the applicant's answer on it; Art. 16(b), (c)(iii)(a)-(b))
      if (refusal && (refusal.disposal === "holding" || refusal.disposal === "waiver") && !after.length) e.add("refusal:held");
      if (waiverOf(x)) e.add("waiver:answered");
      // (back with the seller: nothing is presented under the credit until it presents corrected documents)
      if (acts.at(-1)?.kind === "returned") e.add("credit:returned"); }
  }
  if (again && !refusedAgain) e.add("set:again");
  // a bank not on Sila released the documents in its own system, as the importer recorded: what that release follows
  // happened there too (the documents reached it, a credit's were taken up, the importer paid, accepted or settled)
  if (bankReleaseOf(s)) {
    for (const x of ["set:sent", "bank:received", "bank:advised", "bank:presented", "importer:honoured", ...(s.payment === "lc" ? ["bank:complying"] : ["terms:given", "in:bank-docs"])]) e.add(x);
    e.add(s.payment === "cad" && s.collection === "da" ? "bank:accepted" : "bank:released");
    // (and under a sight collection the proceeds went on to the seller's bank there, against that payment; URC 522 Art. 16)
    if (s.payment === "cad" && s.collection !== "da") e.add("bank:remitted");
  }
  // a collection over with the documents elsewhere, settled with the seller: returned to it, or released to another party
  // it named (against that party's payment, once the proceeds went to it); the goods, if consigned to the bank, released
  // where it said, and no eBL live on the file: the sale is off (URC 522 Art. 10, 26)
  if (collectionOver(st, s)) e.add("collection:over");
  if (collectionEnded(st, s)) e.add("collection:ended");
  // (no eBL live on the file: none issued, or it ended, surrendered or replaced by paper)
  if (!eblLive(st, s)) e.add("ebl:none");
  // the goods consigned to the collecting bank, the documents back with the seller unpaid: kept at its disposal until it
  // says where they go (URC 522 Art. 10; owner, 13 November)
  if (goodsKept(st, s)) e.add("goods:kept");
  if (holdInstruction(s)) e.add("goods:instructed");
  // (told to release them to a party it names: the bank's release is due; told to keep them, nothing is due of it yet)
  if (holdInstruction(s)?.kind === "release") e.add("goods:to-release");
  // the goods free of a bank's hold: none consigned to it, or released by it (URC 522 Art. 10)
  if (!bankHoldOf(s) || holdReleased(s)) e.add("goods:free");
  // the goods taken against the bank's shipping guarantee, before the original bills were released
  if (guaranteeOf(s)) e.add("guarantee");
  // (and the goods delivered against it: under Murabaha, the importer took them as the bank's agent)
  if (deliveredOnGuarantee(s)) e.add("guarantee:delivered");
  // (and where it stands: an original handed in for it, back with the importer's bank, cancelled; free to be given back
  // once the delivery order is in against it and the bank no longer holds the original bills: policy.ts canReturnGuarantee)
  { const g = guaranteeStage(s);
    if (g === "handedIn" || g === "returned" || g === "cancelled") e.add("guarantee:handedIn");
    if (g === "returned" || g === "cancelled") e.add("guarantee:returned");
    if (g === "cancelled") e.add("guarantee:cancelled");
    if (guaranteeOut(s) && s.checklist.some((i) => i.type === "DO" && docIn(i)) && !docsWithBank({ bankSets: st.bankSets ?? [] }, s) && !billsOut(s)) e.add("guarantee:free"); }
  const amendments = s.docs.map((d) => st.docs[d]).filter((d) => d?.type === "LC" && !!amendmentOf(d));
  if (amendments.length || s.checklist.some((i) => i.type === "LC" && !!amendmentAsked(i))) e.add("amend:asked");
  if (amendments.length) e.add("amend:issued");
  if (amendments.some((d) => amendmentState(d) !== "pending")) e.add("amend:answered");
  const cc = creditCancelOf(s);
  if (cc) e.add("cancel:asked");
  if (cancelSent(s)) e.add("cancel:sent");
  if (cancelAnswer(s)) e.add("cancel:answered");
  if (cancelOutcome(s)) e.add("cancel:recorded");
  if (isCancelled(s)) e.add("cancelled");
  if (isCancelled(s) && cc) e.add("cancelled:credit");
  if (departureCome(s.etd, now)) e.add("loaded");
  if (arrivalCome(s.eta, now)) e.add("arrived");
  // (the title made once, not once for each notice: every notice read it again, for every file a desk's state carries,
  // and a brokerage's state took seconds to build: audit SC-03)
  if (s.broker) { const ready = readyTitle(s).en; if (st.notices.some((n) => n.org === s.broker && n.title.en.startsWith(ready))) e.add("told:ready"); }
  const d = declStage(s);
  // every document but the delivery order in and checked: the declaration can be prepared (engine.ts preparable)
  if (preparable(s) || d === "draft" || d === "approved" || d === "filed") e.add("docs:ready");
  if (isReleased(s)) e.add("goods:released");
  // (the originals past what they were for: the goods released, and no shipping guarantee out with the carrier's agent,
  // which stands until an original is handed in for it; audit t3-02)
  if (isReleased(s) && !guaranteeOut(s)) e.add("originals:moot");
  if (d === "draft" || d === "approved" || d === "filed") e.add("decl:draft");
  if (d === "approved" || d === "filed") e.add("decl:approved");
  if (d === "filed") e.add("decl:filed");
  // the bank holds what it examines or presents: the originals on paper once it records them received, or none owed to it
  // (with an eBL, the bank holds it once title reached it)
  // (with an eBL and paper beside it, its certificates and draft: both)
  const eblFile = eblToBanks(st, s);
  if ((!eblFile || e.has("ebl:to-bank") || !throughBanks(s)) && (!paperToBank(st, s) || e.has("bank:received"))) e.add("originals:held");
  return e;
}

/**
 * Whether originals go to the importer's bank on paper, by courier: through the banks, unless the credit is under eUCP
 * (its presentation is electronic: originals.ts). With an eBL, only what goes on paper alone: the original certificates
 * and the draft (originals.ts paperOnly).
 */
export function paperToBank(st: Pick<State, "docs" | "bankSets">, s: Shipment): boolean {
  if (!throughBanks(s) || (s.payment === "lc" && eucp(st, s))) return false;
  if (!eblToBanks(st, s)) return true;
  // (with an eBL: what of the set presented goes on paper alone; before it is presented, what the seller has of it)
  const set = (st.bankSets ?? []).find((x) => x.shipment === s.id && !!s.bank && x.to === s.bank && !replacementOf(x));
  return set ? certsToBank(st, s, set.docs).length > 0 : s.checklist.some((i) => paperOnly(i.type) && i.owner === s.exporter);
}

/** How long before an accepted draft's maturity paying it becomes the drawee's step: a week, the reminder's. */
export const PAY_AHEAD = 7 * DAY;

/**
 * A credit's refused eBL, issued by its carrier and back with the seller, its holder: amended only at the holder's request,
 * the bank no longer holding it (the eBL rulebook 11.3), and asked of its issuer before the documents go again; where the
 * seller has none of its own documents to correct.
 */
export const eblToAmend = (st: Partial<Pick<State, "docs">>, s: Shipment) => {
  if (s.payment !== "lc" || !s.bank || !st.docs) return undefined;
  const fixing = s.checklist.filter((i) => refusingBank(i) === s.bank && isOpen(i));
  if (fixing.some((i) => i.owner === s.exporter)) return undefined;
  return fixing.find((i) => docIn(i) && isActiveEbl(rowDoc({ docs: st.docs! }, i)) && eblHolderOf(rowDoc({ docs: st.docs! }, i)) === s.exporter);
};

/** Whether `observe` records this event: what an order may be written in (a document type by the catalog's names). */
export function recorded(ev: string, types: string[]): boolean {
  const [k, v = ""] = ev.split(":");
  if (["open", "loaded", "arrived", "guarantee", "cancelled", "cancelled:credit", "order:accepted", "docs:ready", "goods:released", "maturing", "matured", "draft:paid", "originals:sent", "set:originals", "originals:held", "bank:advised", "bill:issuer", "issuer:reached", "issuer:verified", "bank:linked", "shipper:verified", "holder:verified", "bank:verified", "bill:checking", "bill:approved", "bill:amended", "bill:amend-asked", "ebl:amended", "docs:sent-on", "in:approvals", "ebl:to-bank", "ebl:with-importer", "ebl:surrendering", "ebl:surrendered", "ebl:paper", "ebl:outside", "goods:free", "originals:moot"].includes(ev)) return true;
  if (k === "guarantee") return ["free", "handedIn", "returned", "cancelled"].includes(v);
  if (k === "amend") return ["asked", "issued", "answered"].includes(v);
  if (k === "cancel") return ["asked", "sent", "answered", "recorded"].includes(v);
  if (k === "asked") { const [what, who] = v.split("@"); return (what === "seller-docs" && !who) || ((what === "transport" || types.includes(what)) && ["supplier", "importer", "bank", "agent", "forwarder", "broker", "other"].includes(who)); }
  if (k === "in") return ["seller-docs", "credit-docs", "bank-docs", "transport", "permits-first"].includes(v) || types.includes(v);
  // (a further supplier's own deal, by its company: audit SCN-007)
  if (k === "deal") { const [what, who] = v.split("@"); return ["proforma", "paid", "received"].includes(what) && !!who; }
  if (k === "bank") return ["named", "taken", "received", "paper"].includes(v) || (BANK_ACTS as readonly string[]).includes(v);
  return ["broker:in", "broker:asked", "broker:named", "broker:joined", "financing:asked", "financing:answered", "financing:decided", "financing:granted", "credit:asked", "credit:in", "advance:said", "advance:received", "bill:in", "terms:given", "set:sent", "importer:honoured", "importer:refused", "documents:refused", "draft:unaccepted", "draft:refused", "draft:held", "unpaid:advised", "unpaid:instructed", "unpaid:to-act", "unpaid:acted", "unpaid:held", "unpaid:paid", "delivered:free", "collection:over", "collection:ended", "ebl:none", "ebl:paper-asked", "originals:back", "goods:kept", "goods:instructed", "goods:to-release", "refusal:returning", "refusal:instructions", "refusal:acted", "refusal:held", "waiver:answered", "credit:returned", "set:again", "customs:reviewed", "ebl:to-seller-bank", "told:ready", "decl:draft", "decl:approved", "decl:filed"].includes(ev);
}

/** The choices a file was opened with, as the orders read them (flows.ts, where the file's steps read them too). */
export { choicesOf } from "./flows";

/** A collection's set refused, and where that stands (URC 522 Art. 26(c)): `importer:refused` (the documents unpaid or
 * the draft not accepted), `draft:refused` (the accepted draft unpaid at maturity, not held for the importer to pay),
 * `documents:refused` (refused, and not held on the seller's instruction), `draft:unaccepted` (the draft refused acceptance, none accepted since), `draft:held` (held so, not yet paid), `unpaid:advised` (the bank recorded the latest refusal), `unpaid:instructed` (the
 * seller's instruction since, other than to hold them; `unpaid:held` for that), `unpaid:paid` (the importer paid after all while they were held), `unpaid:to-act` (the bank has one to act on: the seller's, its collection instruction's,
 * or its own once 60 days passed without one), `unpaid:acted` (it did: presented them again, returned or released them). */
export function unpaidEvents(s: Shipment, x: BankSet, all: BankSet[], now: number): string[] {
  const e: string[] = [], adv = unpaidAdvice(x), acts = actsOf(x) ?? [], last = acts.at(-1)?.kind;
  // (by the order of the bank's acts, not the clock: a refusal answers the latest presentation, or the draft falling due)
  const atMaturity = paysAtMaturity(x), pending = (x.drawee?.pay === false && last === "presented") || (atMaturity === false && last === "accepted");
  const held = unpaidInstructionKind(x) === "hold";
  if (x.drawee?.pay === false) e.push("importer:refused");
  // (refused, and not held on the seller's instruction while the importer may still pay: its answer stands)
  if (x.drawee?.pay === false && !held) e.push("documents:refused");
  // (a draft the drawee refused to accept, none accepted since: there is no draft to pay at maturity, held or not; URC 522
  // Art. 7(a), (c), 26(c)(iii); FE-104)
  if (x.drawee?.pay === false && !acts.some((k) => k.kind === "accepted")) e.push("draft:unaccepted");
  // (unpaid at maturity: the drawee's answer, or the bank's record of it with no answer from the drawee)
  const unpaidAtMaturity = atMaturity === false || (atMaturity === undefined && acts.some((k) => k.kind === "dishonoured"));
  if (unpaidAtMaturity && !(adv?.kind === "dishonoured" && held)) e.push("draft:refused");
  if (adv?.kind === "dishonoured" && held && !atMaturity) e.push("draft:held");
  if (adv && !pending) e.push("unpaid:advised");
  if (unpaidInstruction(x)) e.push(held ? "unpaid:held" : "unpaid:instructed");
  // (paid after all, while the bank held them: the documents, or the accepted draft; by the importer's word, or as the
  // bank recorded it since its advice)
  const since = adv ? acts.slice(acts.lastIndexOf(adv) + 1) : [];
  if (adv && ((adv.kind === "unpaid" && x.drawee?.pay) || (adv.kind === "dishonoured" && atMaturity) || since.some((k) => k.kind === "paid"))) e.push("unpaid:paid");
  if (acts.some((k) => k.kind === "delivered") && !(instructionKind(x) === "deliver" && instructionOf(x)!.against !== undefined)) e.push("delivered:free");
  if (since.some((k) => k.kind === "presented" || k.kind === "returned" || k.kind === "delivered")) e.push("unpaid:acted");
  else if (adv && !pending && toAct(s, x, now) && nextActs(s, x, all, new Date(now).toISOString()).some((k) => k === "returned" || k === "delivered" || k === "presented")) e.push("unpaid:to-act");
  return e;
}

/** Whether the bank has an instruction on its unpaid documents to act on: the seller's, other than to hold them; else the
 * collection instruction's to return them (protested or not); else, 60 days after its advice, its own to return them. */
function toAct(s: Shipment, x: BankSet, now: number): boolean {
  const k0 = unpaidInstructionKind(x);
  if (k0) return k0 !== "hold";
  const k = unpaidCalls(s, x), free = returnFreeFrom(x);
  return k === "return" || k === "protest" || (!!free && kwDay(new Date(now).toISOString()) >= kwDay(free));
}
/** The collection over with the documents away from the importer: returned to the seller, or released to another party. */
export function collectionOver(st: Pick<State, "bankSets">, s: Shipment): boolean {
  if (s.payment !== "cad" || !s.bank) return false;
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank), acts = sets.flatMap((x) => actsOf(x) ?? []);
  if (acts.some((k) => k.kind === "released" || k.kind === "accepted" || k.kind === "paid")) return false;
  return acts.some((k) => k.kind === "returned") || sets.some((x) => actsOf(x)?.some((k) => k.kind === "delivered") && !instructionOf(x)?.drawee);
}
/** Goods consigned to the importer's bank whose collection ended with the documents back with the seller, not released. */
function goodsKept(st: Pick<State, "bankSets">, s: Shipment): boolean {
  if (s.payment !== "cad" || !bankHoldOf(s) || holdReleased(s)) return false;
  const acts = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === holdingBank(s)).flatMap((x) => actsOf(x) ?? []);
  return acts.some((k) => k.kind === "returned") && !acts.some((k) => k.kind === "released" || k.kind === "accepted" || k.kind === "paid");
}
/** A collection that ended with the documents away from the importer, settled with the seller, nothing left on it. */
function collectionEnded(st: Pick<State, "docs" | "bankSets">, s: Shipment): boolean {
  return collectionOver(st, s) && !!bankSettledAt(s) && (!bankHoldOf(s) || !!holdReleased(s));
}
