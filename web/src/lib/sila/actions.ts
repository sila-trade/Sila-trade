import { dateFormat, fmtDate, kwDay, kwDays, sentences } from "../format";
import { versionChanges } from "./doc-words";
import { CONTACT, HOME, isHome } from "./home";
import { type Bi, listBi, lowerFirst, arDaysOf, arDocs, arDocsOf, arFem, arLateDocs, arFiles, arFor, arN, enDays, noStop, owns, side, termsIn, upperFirst, listIn } from "../i18n";
import { CONSIGNMENT_NOTES, itemsNamed, ruleName, nthOf, openingPlace, termsWords, originGroup, isBill, billRow, transportRow, transportRowType, transportDocType, LADING_DOCS, ORIGINALS_BILLS, billOfTitle, CARRIAGE_TYPES, againName, AGENT_NAME, BILL_KINDS, WAYBILLS, COUNTRY, DOC, DOC_GROUPS, billOn, docAs, docOn, FROM_ABROAD, hasAgent, incotermOf, PAPER_TYPES, papersFor, PAYMENTS, POSTS, readField, RULES, sellerCarries, TRANSPORT_ITEMS, paymentOf, givesSailing } from "./catalog";
import { INCOTERM_RULES } from "./incoterms";
import { agentAtOpening, forwarderAsks, openedSinceAsked, partLabel, goodsBySupplier, agentOf, agentRoleOf, codesAt, isActionable, isAsk, isDone, isReleased, joinBi, packingKept, packingListOwed, repack, reorigin, ruleApplies, wanted, ruleDueAt, hasArrived, invoiceCurrency, originalsHow, inParts, partDocs, shippedInvoice, barredOrigin, addDays, canonRule, paperOf, addEvent, ruleNote, orderOf, kybNeed, containerList, creditDoc, isClosed, isDeclared, blComplete, blDraft, buildChecklist, exemptible, goodToAdd, itemFor, DAY, docOf, dueAt, owedFrom, strangersOn, goodsOf, isOpen, ownerOf, RELEASED_BY, partiesOf, fileParties, namedParties, readDocument, goodsCallFor, recheck, repay, rerule, reterms, retariff, recarry, nameItems, handable, suppliersOf, land, shipped, rulesAt, stage, standInLines, uid, creditBank, orderBill, postNotice, transportDoc, priceDecision, arrivalCome, datesInOrder } from "./engine";
import { barredBy, dotted, goodsName, type KwLine, lineOf, linesUnder, nameFileGoods, tariffLines, tariffReady } from "./tariff";
import { filesUnder } from "./regulation/impact";
import { type CircularReading, proposes, readCircular } from "./regulation/circular";
import { placeCheck, placeOf, placeOn } from "./places";
import { entryProblem } from "./entry-rules";
import { agenciesAct, agenciesOn, clock, digest, eblOn, fabricating, fileRef, helpOn, newToken, nowIso, partialState } from "./env";
import { agencyOf, permitsFirst } from "./process";
import { agencyDecides, agencyDue, agencyScope, agencyWhen, bodyOf, BOOKING, bookingKind, finalFor, forAgency, isRefusal, lawRequires, measuresFor, measureText, outcomeName, outcomesOf, pathName } from "./agency";
import { citeText, AGENCY_BODIES, authority, bodyShort, DESKS } from "./law";
import { closerMatch, kybByHand, KYB_KEYS, kybKeysOf, KYB_NAME, plainAccount, SANCTION_LIST, UNCHECKED, usListsOf, usListsOnly, verifiedAccounts } from "./kyb";
import { accountOf, accountProblem, checked as ddChecked, DD_NAME, findingKey } from "./diligence";
import { isGov, OPERATOR } from "./gov";
import { handChecks, highOn, reviewOf, reviewSummary } from "./review";
import { PERIODS } from "./periods";
import { dutyOnFiling } from "./filing";
import { goodsInstructionWhat, actName, actTo, protestOnReturn, inDue, eblWithPresentation, titleNextNow, docsWithBank, advancePending, BEFORE_PAYMENT, heldBack, heldForAdvance, heldForProforma, proformaPending, adviceLine, adviceTotal, requestName, refIn, dueFrom, instructionWhat, unpaidAdvice, unpaidCalls, unpaidInstruction, returnFreeFrom, UNPAID_WAIT_DAYS, againstTerms, BANK_DOCS, bankCalls, bankSetDocs, collectionDue, importerAsk, maturityDiffers, maturityOf, tenorText, DISPOSAL, notForBank, creditAsks, creditConfirmed, creditOf, heldForCredit, nextActs, presentBy, presentationDue, awaitingOriginals, shortDue, shortList, shortOwed, financedBy, eucp } from "./bank";
import { bankEmailDomain, kwBank } from "./banks";
import { type BriefFigures, monthName } from "./brief";
import { isAdmin, isLicensed } from "./roles";
import { sendsFor, addsFor, approveBlockers, fileBlockers, outcomeBlockers, prepareBlockers, submitBlockers } from "./procedure";
import { flag, need, needNone, type Blocker } from "./refuse";
import { bankKeepsGoods, instructsBankOnGoods, bankCredit, fromBank, namesCompany, holdsEbl, issuesTheBill, checksDraftBill, asksBillAmendment, isFileBroker, takesBack, isTeamAdmin, onTeam, changesAccess, headsPost, confirmsReading, verifiedAsSupplier, actsAsImporter, actsAsSeller, ownsBill, issuesEbl, canSendOriginals, appointsBroker, invitesBroker, invitesClients, canSetMandateSharing, canEndMandate, canShareAsk, canWithdrawAsk, canSendDoc, eblLive, messageable, canWithdrawBlAmendment, askRefusal, canUndoReview, shareTargets, canAskDocument, canAddSupplier, canChooseSender, senderChoosable, canAskFinancing, canAnswerFinancing, canRecordSale, financeable, saleBeforeRelease, canHandOver, handTargets, canReleaseByTelex, canSetCarriage, bankJoined, creditsToDraw, remindable, canRecordGuarantee, canAskAnotherBank, canReturnGuarantee, canReturnGuaranteeToBank, canCancelGuarantee, canReceiveBills, canRecordDutyExempt, exemptLines, canReturnOriginals, canRecordAfterFiling, canConfirmPayment, canMarkPaid, canConfirmPriceChange, releaseDue, goodsHere, takesDelivery, canOpenAsked, canSendAdvice, canSendSetOriginals, canReceiveOriginals, unpaidEnded, byLink, agencySees, onBanksSide, canPlanAgency, amends, atCustoms, eblReady, isLive, canNameForwarder, canAskForOrder, canAddOrg, claimsAccount, canClearFiles, canRecordExemption, canRemoveOrg, canRemovePersonAt, canRenamePersonAt, canCloseCompany, seatEndBlock, canReplace, canSetDistribution, canDelete, leftFile, applicationComplete, canCheckByHand, canAddPersonAt, canChangeEmail, canAnswerAppointment, canAnswerShipment, canKeepPapers, canSetContact, canSetCustomsCode, canSetOwnEmail, canMakeBankSet, papersMissing, canReturn, canReviewRegulation, eblActive, canSendEblAway, canAnswerSurrender, canShare, customsSees, isParty, isSila, onImporterSide, releaseTargets, canNameBank, canNameSellerBank, canTransferEbl, canPresentSet, canPresentNow, canActOnSet, canAnswerAmendment, canAnswerWaiver, canAnswerPresentation, canDeclineCredit, canAcceptOrder, canDeclineOrder, canAnswerOrderChange, canWithdrawOrderChange, canAnswerCollection, canReleaseGoods, billNotHeld, canReplyQuestion, canPassOn, awaitsVerification, givesPapers, canSetCollectionTerms, canInstructCollection, canDeclineAmendment, declinableAs, bankHolds, creditStands, canSendCreditCancel, canAnswerCreditCancel, canRecordCreditCancel, canRecordBankReleaseFromNotice, canSetBackstop, canRecordStep, canAddInvoice, canDropInvoice, canNameBroker, canOpenJoinLink, canCloseJoinLink, canDecideJoin, joinLinkOpen, sendRecipients, canReclassify } from "./policy";
import { acceptRulebook, byHand, entitledHolder, NAMES_SIGNERS, rulebookAccepted, namedAs, partAr, surrenderee, validBic, validCarrierCode, validLei } from "./parties";
import { BANK_PAPERS, bankAtWork, bankSpace, commercialSet, CUSTOMS, docsOn, goodsSeenBy, inForce, needsDoc, releasePlan, seesChecklist, seesDoc, toRelease, usersOf, getsLater } from "./view";
import type { MailKind } from "./mail";
import { DUTY_BASES, MODES, SHORTS } from "./types";
import { DUTY_BASIS, inSentence, RETURNED } from "./exemptions";
import { checkLabel } from "./monitoring";
import { endingOf, type Recorded, recordable } from "./ending";
import { originalsFor, originalsOwed, originalsSentBy, originalsWhat, certsToBank } from "./originals";
import type { Request, DutyBasis, AgencyPath, BankActKind, Financing, BankSet, BlForm, ClearanceBy, Disposal, DdCheck, DdKey, KybGiven, BlKind, ChecklistItem, Doc, DocFile, DocType, Ebl, EblElsewhere, EblStep, Goods, LedgerEvent, Org, KybCheck, KybKey, Line, Measure, Message, Mode, Notice, OtherPlatformParty, Outcome, Question, PaperFinding, Payment, Person, RegChange, Rule, SanctionMatch, Shipment, State, Verification, Ws, Collection, CollectionInstruction, Short, UnpaidInstruction, OrderTerms } from "./types";
import { fileLine, fileTitle, readyTitle } from "./titles";
import { isMessage, type Msg, msg, type Ref, renderBi, type Words, wordsOf } from "./msg";

// Every change Sila makes, as a pure function of the state: `(st, actor, ...args)`. Each checks who may act (policy.ts)
// and what has to happen first (procedure.ts) before it changes anything, and refuses with the reason when it can't
// (refuse.ts); a change already made changes nothing. The browser runs them on its copy (store.ts); the server runs the same functions
// on the slice of the database a command needs, with its own clock and identifiers (docs/adr/0003). A document the
// exporter submits reaches the importer, who releases it to the broker, customs and whoever else it tags (docs/adr/0014);
// a customs question lands in the checklist of whoever owes the document.

const b = (en: string, ar: string): Bi => ({ en, ar });
const now = nowIso;

/** A file that isn't there: the change is dropped (the server answers 404). */
export class Missing extends Error {}
/** A command the rules refuse, with why (refuse.ts): the server answers 409, the screen shows the reason. */
export { Refused } from "./refuse";

/**
 * Kuwait's tariff decides which agencies release the goods. On each file whose codes are all lines of it, add the
 * approvals they call for and drop the open ones they don't; record it in the file's history and tell whoever owes
 * the new document (adding it to their open request).
 */
export function applyTariff(st: State, s: Shipment, quiet?: string) {
  applyGoods(st, s, quiet);
  applyInvoice(st, s);
}

/**
 * What the invoice stands for follows it (Customs Instruction 43/2024): the packing list, once it gives each line's
 * packages and weights (repack), and the certificate of origin, once it gives each line's origin, which its sender's
 * signature certifies (reorigin). Each comes off while unsent, or back where it is owed again; the file's history says why,
 * and its owner is asked for it on its request, as for a document the rules add (applyRules). One the rules have just
 * put back (`fresh`) comes off unseen.
 */
export function applyInvoice(st: State, s: Shipment, fresh: ChecklistItem[] = []) {
  const packed = repack(st, s), origin = reorigin(st, s);
  const sila = b("Sila", "صلة");
  const off = (it: ChecklistItem, why: Bi) => {
    if (fresh.includes(it)) return;
    addEvent(s, now(), b(`No longer needed: ${it.label.en}; ${why.en} (Customs Instruction 43/2024)`, `لم يعد مطلوباً: ${it.label.ar}؛ ${why.ar} (التعليمات الجمركية 43/2024)`), sila);
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== it.key);
  };
  const on = (it: ChecklistItem, why: Bi) => {
    addEvent(s, now(), b(`Also needed: ${it.label.en}; ${lowerFirst(why.en)}`, `مطلوب أيضاً: ${it.label.ar}؛ ${why.ar}`), sila);
    // (on its owner's one request, reopened where it was done, as a document the rules add: once it was asked anything
    // on the file, and unless the document waits for a later step)
    if (onImporterSide(s, it.owner) || heldBack(st, s, it) || !st.requests.some((r) => r.shipment === s.id && r.to === it.owner && !r.until)) return;
    askOwner(st, s, it.owner, [it.key], s.importer);
    notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`Also needed: ${it.label.en}`, `مطلوب أيضاً: ${it.label.ar}`)), why, fileHref(wsOf(st, it.owner), s.id), { mail: "documents_asked", asks: [it.key] });
  };
  for (const it of packed.dropped) off(it, b("the invoice gives each line's packages and gross and net weight, and the shipping marks", "تذكر الفاتورة طرود كل بند ووزنه القائم والصافي، وعلامات الشحن"));
  // (each its own invoice's reason: a further invoice's packing list, numbered as it is)
  for (const it of packed.added) on(it, packingListOwed(st, s, it.part) ?? b("", ""));
  for (const it of origin.dropped) off(it, b("the invoice gives each line's origin", "تذكر الفاتورة منشأ كل بند"));
  for (const it of origin.added) on(it, b("The invoice doesn't give each line's origin (Customs Instruction 43/2024)", "لا تذكر الفاتورة منشأ كل بند (التعليمات الجمركية 43/2024)"));
  return { added: [...packed.added, ...origin.added], dropped: [...packed.dropped, ...origin.dropped] };
}

/** The approvals the goods' tariff lines call for (retariff), as applyTariff takes them. */
function applyGoods(st: State, s: Shipment, quiet?: string) {
  const { added, dropped } = retariff(st, s);
  // (with several suppliers, each supplier whose goods call for it sends its own: goodsSender)
  const own = goodsSender(st, s, added).filter((i) => !added.includes(i));
  const sila = b("Sila", "صلة");
  for (const it of [...added, ...own]) {
    // (the agency that releases the goods named only where agencies are on Sila: not in the MVP)
    const by = agenciesOn() ? agencyOf(it) : undefined;
    addEvent(s, now(), b(`Added from Kuwait's tariff: ${it.label.en}${it.agencies?.length && by ? `, released by ${by.en}` : ""}`, `أُضيف من التعرفة الكويتية: ${it.label.ar}${it.agencies?.length && by ? `، تُفرج عنه ${by.ar}` : ""}`), sila);
    const req = st.requests.find((r) => r.shipment === s.id && r.to === it.owner && r.state === "open");
    if (req) askMore(req, [it.key]);
    // (a supplier asked for it in the same act hears of it there: addInvoice)
    if (it.owner !== quiet) notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`Also needed: ${it.label.en}`, `مطلوب أيضاً: ${it.label.ar}`)), b("Kuwait's tariff calls for it on these goods", "تشترطه التعرفة الكويتية لهذه البضاعة"), fileHref(wsOf(st, it.owner), s.id), { mail: "documents_asked", asks: [it.key] });
  }
  for (const it of dropped) {
    addEvent(s, now(), b(`No longer needed: ${it.label.en}; Kuwait's tariff doesn't call for it on these codes`, `لم يعد مطلوباً: ${it.label.ar}؛ لا تشترطه التعرفة الكويتية لهذه الرموز`), sila);
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== it.key);
  }
}

/**
 * The document rules changed: each running file takes the change where nothing happened yet on the step it changes
 * (rerule). Its history says what changed; whoever owes a document added is asked for it on its request (once it was
 * asked anything on the file, and unless the document waits for a later step), and the importer and its broker hear
 * of a document now needed, no longer needed or now from another company, and of nothing else.
 */
export function applyRules(st: State, s: Shipment, before: Rule[]) {
  const { added, dropped, changed } = rerule(st, s, before);
  // (and what the invoice stands for follows it under the rules as they now stand; a document the rules put back that the
  // invoice stands for, a packing list say, comes and goes unseen)
  const followed = applyInvoice(st, s, added);
  const gone = new Set(followed.dropped);
  const asked = added.filter((i) => !gone.has(i)), packed = { added: followed.added, dropped: followed.dropped.filter((i) => !added.includes(i)) };
  if (!asked.length && !dropped.length && !changed.length && !packed.added.length && !packed.dropped.length) return;
  const sila = b("Sila", "صلة"), t = now();
  // a party outside the importer's side asked for a document it no longer owes hears it is withdrawn: it may be getting
  // one made (the Test walk of 9 November: the supplier e-mailed "Also needed" heard nothing when the rule went off)
  const withdrawn: { org: string; it: ChecklistItem }[] = [];
  const unask = (it: ChecklistItem, org?: string) => {
    for (const r of st.requests) if (r.shipment === s.id && (!org || r.to === org) && r.keys.includes(it.key)) {
      r.keys = r.keys.filter((k) => k !== it.key);
      if (!onImporterSide(s, r.to) && !withdrawn.some((x) => x.org === r.to && x.it.key === it.key)) withdrawn.push({ org: r.to, it });
    }
  };
  const ask = (it: ChecklistItem) => {
    if (onImporterSide(s, it.owner) || heldBack(st, s, it) || !st.requests.some((r) => r.shipment === s.id && r.to === it.owner && !r.until)) return;
    askOwner(st, s, it.owner, [it.key], s.importer);
    notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`Also needed: ${it.label.en}`, `مطلوب أيضاً: ${it.label.ar}`)), fileLine(s), fileHref(wsOf(st, it.owner), s.id), { mail: "documents_asked", asks: [it.key] });
  };
  // (said as what the file now needs, never as "the rules": the owner, 9 November, of a morning e-mail listing "The
  // document rules changed" on four files where nothing had changed for its reader)
  // (the Arabic agrees with the document's name: «مطلوبة الآن أيضاً: الشهادة…», «لم تعد مطلوبة: الشهادة…»)
  const nowNeeded = (it: ChecklistItem, from: Bi) => b(`Now also needed: ${it.label.en}, from ${from.en}`, `${arFem(it.label.ar) ? "مطلوبة" : "مطلوب"} الآن أيضاً: ${it.label.ar}، من ${from.ar}`);
  const noLonger = (it: ChecklistItem) => b(`No longer needed: ${it.label.en}`, `${arFem(it.label.ar) ? "لم تعد مطلوبة" : "لم يعد مطلوباً"}: ${it.label.ar}`);
  const nowFrom = (it: ChecklistItem, from: Bi) => b(`${it.label.en} now comes from ${from.en}`, `${it.label.ar}: الآن من ${from.ar}`);
  for (const it of asked) { addEvent(s, t, nowNeeded(it, orgName(st, it.owner)), sila); ask(it); }
  for (const it of dropped) { addEvent(s, t, noLonger(it), sila); unask(it); }
  const moved: ChecklistItem[] = [];
  for (const { it, was } of changed) {
    // (a change that leaves who sends it as it was asks nothing of anyone: the file's history keeps it)
    addEvent(s, t, was.owner !== it.owner ? nowFrom(it, orgName(st, it.owner))
      : b(`What is asked for the ${lowerFirst(it.label.en)} was updated`, `حُدّث المطلوب في ${it.label.ar}`), sila);
    if (was.owner !== it.owner) { unask(it, was.owner); ask(it); moved.push(it); }
  }
  for (const { org, it } of withdrawn) notify(st, wsOf(st, org), org, fileTitle(s, b(`No longer needed: ${it.label.en}`, `${arFem(it.label.ar) ? "لم تعد مطلوبة" : "لم يعد مطلوباً"}: ${it.label.ar}`)),
    b("This shipment no longer needs it from you: there is nothing to send for it.", arFem(it.label.ar) ? "لم تعد هذه الشحنة تحتاجها منكم: لا شيء لإرساله." : "لم تعد هذه الشحنة تحتاجه منكم: لا شيء لإرساله."), fileHref(wsOf(st, org), s.id), { mail: "update" });
  // the importer and its broker hear only what changes what someone sends: a document now needed, one no longer needed,
  // or one now from another company; nothing where the change asks nothing of anyone
  const more = [...asked, ...packed.added], fewer = [...dropped, ...packed.dropped];
  if (more.length || fewer.length || moved.length) {
    for (const p of new Set([s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x]))) {
      const from = (it: ChecklistItem) => (it.owner === p ? b("you", "أنتم") : orgName(st, it.owner));
      // (whole sentences: the morning e-mail reads "<title>: <these>")
      const the = (it: ChecklistItem) => `The ${lowerFirst(it.label.en)}`;
      const lines = [
        ...more.map((it) => b(`${the(it)} is now also needed, from ${from(it).en}`, `${it.label.ar} ${arFem(it.label.ar) ? "مطلوبة" : "مطلوب"} الآن أيضاً من ${from(it).ar}`)),
        ...fewer.map((it) => b(`${the(it)} is no longer needed`, `${it.label.ar} ${arFem(it.label.ar) ? "لم تعد مطلوبة" : "لم يعد مطلوباً"}`)),
        ...moved.map((it) => b(`${the(it)} now comes from ${from(it).en}`, `${it.label.ar} الآن من ${from(it).ar}`)),
      ];
      notify(st, wsOf(st, p), p, fileTitle(s, b(`Documents needed changed`, `تغيّرت المستندات المطلوبة`)),
        b(`${lines.map((l) => l.en).join(". ")}.`, `${lines.map((l) => l.ar).join(". ")}.`), fileHref(wsOf(st, p), s.id));
    }
  }
  // (what the payment sets the day for keeps its day: under a credit, by the last day to present)
  paymentDates(st, s);
  recheck(st, s);
}

/** A change to the document rules, then every running file takes it (applyRules), against the rules before it. */
function changingRules<T>(st: State, change: () => T): T {
  const was = JSON.parse(JSON.stringify({ rules: st.rules, posts: st.posts })) as Pick<State, "rules" | "posts">;
  const out = change();
  for (const s of st.shipments) applyRules(st, s, rulesAt(was));
  return out;
}

/**
 * The letter of credit names the documents the seller presents to be paid. Each the file's checklist doesn't hold goes
 * on the seller's list, due by the last day to present under the credit; one a new version of the credit no longer
 * calls for, and not sent yet, comes off it. The seller hears what was added, on its request.
 */
/**
 * Under a credit the sale sets the day, not Sila (docs/build/PRACTICE-REVIEW.md A1): the importer opens its credit by
 * the date the proforma states for it, and where it states none, by the day the goods are due to ship (a seller ships
 * against a credit it holds); the proforma itself has no due date. Once the credit is in, what it calls for from the
 * seller is due by its last day to present, or before arrival where customs needs it sooner (UCP 600 Art. 14(c), 6(d)).
 * Paid in advance, the sale sets the day, not Sila (docs/build/TRADE-FLOWS.md S3, P1): the seller issues its proforma on
 * accepting the order, which no rule times, and the importer pays within the validity the proforma states, if it states
 * one; the seller makes and ships once the money is in.
 */
function paymentDates(st: State, s: Shipment) {
  if (s.payment === "advance") {
    const pf = s.checklist.find((i) => i.rule === "P-PROFORMA" && !!i.doc);
    const valid = pf?.doc ? st.docs[pf.doc]?.validUntil : undefined;
    for (const it of s.checklist.filter((i) => (i.rule === "P-PROFORMA" || i.rule === "P-SETTLE") && isOpen(i))) it.dueAt = it.rule === "P-SETTLE" ? valid : undefined;
    return;
  }
  if (s.payment !== "lc") return;
  const sooner = (x: string, y: string) => (kwDay(x) <= kwDay(y) ? x : y);
  const lc = s.checklist.find((i) => i.type === "LC" && i.owner === s.importer && isOpen(i));
  const pf = s.checklist.find((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && !!i.doc);
  if (lc) lc.dueAt = (pf?.doc ? st.docs[pf.doc]?.creditBy : undefined) ?? s.etd;
  for (const it of s.checklist.filter((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && isOpen(i))) it.dueAt = undefined;
  if (s.payment !== "lc" || !creditConfirmed(st, s)) return;
  // (the transport document is issued on shipment: by the credit's latest shipment date, never its last day to present,
  // which is the seller's to present by; manual runs M1 and M6, 12 November: the line was given the presentation day.
  // Before the goods ship, the last day to present is the credit's expiry, and a credit stating none leaves it unknown:
  // the transport document still takes the latest shipment date)
  const by = presentBy(st, s), calls = bankCalls(st, s), shipBy = creditOf(st, s)?.latestShipment;
  if (!by && !shipBy) return;
  for (const it of s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && i.type !== "PROFORMA" && calls.includes(i.type))) {
    const base = it.addedBy === "rules" ? dueAt(it.due, s) : it.dueAt;
    const customs = dueAt("before_arrival", s);
    const cap = CARRIAGE_TYPES.includes(it.type) && shipBy ? (by ? sooner(shipBy, by) : shipBy) : by;
    if (!cap) continue;
    it.dueAt = it.due === "before_shipping" ? (customs ? sooner(customs, cap) : cap) : base ? sooner(base, cap) : cap;
  }
}

export function applyCredit(st: State, s: Shipment) {
  creditDocs(st, s);
  // (a credit that calls for the packing list keeps it on the file)
  applyInvoice(st, s);
}

function creditDocs(st: State, s: Shipment) {
  paymentDates(st, s);
  // nothing follows from a credit until it is in from a bank Sila confirmed
  if (s.payment !== "lc" || !creditConfirmed(st, s)) return;
  const asks = creditAsks(st, s), by = presentBy(st, s), ref = creditOf(st, s)?.ref ?? "";
  const added: ChecklistItem[] = [];
  for (const t of asks) {
    const it = s.checklist.find((i) => i.addedBy === "credit" && i.type === t);
    if (it) { it.dueAt = by; continue; }
    const x: ChecklistItem = { key: `credit-${t}`, type: t, label: { ...docOn(s, t) }, owner: s.exporter, due: "before_shipping", dueAt: by, state: "to_submit", addedBy: "credit" };
    s.checklist.push(x); added.push(x);
  }
  const dropped = s.checklist.filter((i) => i.addedBy === "credit" && isOpen(i) && !i.doc && !asks.includes(i.type));
  s.checklist = s.checklist.filter((i) => !dropped.includes(i));
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !dropped.some((i) => i.key === k));
  const day = (iso: string, lang: "en" | "ar") => dateFormat(HOME.locale[lang], { day: "numeric", month: "short", year: "numeric", timeZone: HOME.timeZone }).format(new Date(iso));
  const sila = b("Sila", "صلة"), when = by ? b(day(by, "en"), day(by, "ar")) : undefined;
  for (const it of dropped) addEvent(s, now(), b(`No longer called for by the letter of credit ${ref}: ${it.label.en}`, `لم يعد الاعتماد ${ref} يطلب ${it.label.ar}`), sila, "banks");
  const names = { en: listIn(added.map((i) => i.label.en), "en", { and: false }), ar: listIn(added.map((i) => i.label.ar), "ar", { and: false }) };
  if (added.length) addEvent(s, now(), b(`Called for by the letter of credit ${ref}: ${names.en}, from ${orgName(st, s.exporter).en}${when ? `, by ${when.en}` : ""}`, `يطلبه الاعتماد ${ref}: ${names.ar}، من ${orgName(st, s.exporter).ar}${when ? `، بحلول ${when.ar}` : ""}`), sila, "banks");
  const first = !creditAskedOf(st, s);
  // the proforma was what the credit was applied for with: once the credit counts it is no longer asked for
  const pf = s.checklist.filter((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && isOpen(i) && !i.doc);
  if (pf.length) {
    s.checklist = s.checklist.filter((i) => !pf.includes(i));
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !pf.some((i) => i.key === k));
    addEvent(s, now(), b(`Letter of credit ${ref} in: the proforma invoice is no longer asked for`, `ورد الاعتماد ${ref}: لم تعد الفاتورة المبدئية مطلوبة`), sila, "banks");
  }
  // the supplier, held until the credit counted, is asked now for all it owes under it (once)
  // (a file opened before the proforma came first was asked for everything when its credit came in)
  if (first) { s.creditAskedAt = now(); askUnderCredit(st, s); return; }
  if (!added.length) return;
  askOwner(st, s, s.exporter, added.map((i) => i.key), s.importer);
  notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`Also asked under the letter of credit: ${names.en}`, `مطلوب أيضاً بموجب الاعتماد: ${names.ar}`)),
    b(`The credit ${ref} calls for ${added.length > 1 ? "them" : "it"}${when ? `: present by ${when.en}` : ""}`, `${added.length > 1 ? "يطلبها" : "يطلبه"} الاعتماد ${ref}${when ? `: يُقدَّم بحلول ${when.ar}` : ""}`), fileHref(wsOf(st, s.exporter), s.id), { mail: "documents_asked", asks: added.map((i) => i.key) });
}

/** The supplier was asked for its documents under the credit (marked, or on a file from before the mark). */
const creditAskedOf = (st: State, s: Shipment) => !!s.creditAskedAt
  || (!s.checklist.some((i) => i.type === "PROFORMA") && st.requests.some((r) => r.shipment === s.id && r.to === s.exporter && r.keys.length > 0));

/**
 * The credit is in: the supplier gets one request for everything it owes (the credit's own documents with the rest),
 * and the credit itself, as the beneficiary needs it to ship and present.
 */
function askUnderCredit(st: State, s: Shipment) {
  const k = creditOf(st, s);
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i)).map((i) => i.key);
  if (!k || !st.orgs[s.exporter]) return;
  askOwner(st, s, s.exporter, owed, s.importer);
  // the importer's forwarder issues the transport document the credit calls for (its freight invoice follows the loading)
  askForwarder(st, s);
  // what the credit itself calls for, among all the seller owes (Kuwait's own documents are customs' and the agencies')
  const called = owed.map((key) => s.checklist.find((i) => i.key === key)?.type).filter((t) => !!t && (k.calls ?? []).includes(t)).length;
  const of = called ? (called === owed.length ? b(`, called for by letter of credit ${k.ref}`, `، يطلبها الاعتماد ${k.ref}`) : b(`, ${called} of them called for by letter of credit ${k.ref}`, `، يطلب الاعتماد ${k.ref} ${called} منها`)) : b(`, under letter of credit ${k.ref}`, `، بموجب الاعتماد ${k.ref}`);
  addEvent(s, now(), b(`Letter of credit ${k.ref} in: ${orgName(st, s.exporter).en} asked for ${owed.length} document${owed.length === 1 ? "" : "s"}`, `ورد الاعتماد ${k.ref}: طُلب من ${orgName(st, s.exporter).ar} ${arDocsOf(owed.length, true)}`), b("Sila", "صلة"), "banks");
  if (orderAwaited(s)) { orderSent(st, s); return; }
  notify(st, wsOf(st, s.exporter), s.exporter, b(`${orgName(st, s.importer).en} needs ${owed.length} document${owed.length === 1 ? "" : "s"}${of.en}`, `${orgName(st, s.importer).ar} تطلب ${arDocsOf(owed.length, true)}${of.ar}`),
    fileLine(s), fileHref(wsOf(st, s.exporter), s.id), { mail: "documents_asked", asks: owed });
}
/** The supplier hasn't answered the order yet: what it is sent first is the order, its documents asked once it accepts. */
const orderAwaited = (s: Shipment) => !!s.exporter && !orderOf(s) && !s.shippedAtOpening;
/** The supplier is told it has an order to read, and to accept or decline (its link opens on it). */
function orderSent(st: State, s: Shipment) {
  // (a seller delivering under D terms that the importer left the clearance to hears of it with the order, in one e-mail)
  const clears = s.clearance?.by === s.exporter;
  notify(st, wsOf(st, s.exporter), s.exporter, b(`${orgName(st, s.importer).en} sends you an order`, `يرسل إليكم ${subjAr(st, s, s.importer)} طلباً`),
    fileLine(s), fileHref(wsOf(st, s.exporter), s.id),
    { mail: "order", ...(clears ? { lines: [b("You arrange the customs clearance too: once you accept the order, you name the customs broker", "وترتّبون التخليص الجمركي أيضاً: بعد قبولكم الطلب تسمّون المخلّص الجمركي")] } : {}) });
}

/**
 * A party's one request on a file: its link, or its desk on Sila once it has an account. Every later ask on the file
 * lands on it (reopened when its earlier asks were done), so a party keeps one link per file. A bank's exchange space
 * is its own (`until`).
 */
function requestOf(st: State, s: Shipment, to: string, from: string, keys: string[] = []) {
  // (a party that handed its documents to another company: what that company sends for it is on its request too)
  for (const h of keys.length ? (s.handedTo ?? []).filter((x) => x.from === to) : []) {
    const its = keys.filter((k) => { const i = s.checklist.find((x) => x.key === k); return !!i && sendsFor(s, { org: h.to, person: "" }, i); });
    if (its.length) requestOf(st, s, h.to, from, its);
  }
  const mine = st.requests.filter((r) => r.shipment === s.id && r.to === to && !r.until);
  let r = mine.find((x) => x.state === "open") ?? mine[mine.length - 1];
  if (!r) { r = { id: uid("REQ"), shipment: s.id, from, to, keys: [], at: now(), token: newToken(), via: "link", state: "open" }; st.requests.push(r); }
  r.via = st.orgs[to]?.member ? "sila" : "link";
  // (asked again: what closed it before no longer does)
  if (keys.length) { askMore(r, keys); r.state = "open"; delete r.declined; delete r.withdrawn; }
  return r;
}
/**
 * After the file's rules moved (how the goods travel, where they come from, how they are paid), each party's open request
 * follows what it owes now: what no longer is asked, or now waits for the proforma, the credit or the payment, leaves it;
 * what the supplier and the importer's forwarder may send now joins theirs (the forwarder's freight invoice still waits
 * for the loading). A supplier that declined the order is asked nothing.
 */
function requestsFollow(st: State, s: Shipment, from: string, moved: { added: ChecklistItem[]; dropped: ChecklistItem[] }) {
  const gone = new Set(moved.dropped.map((i) => i.key).filter((k) => !s.checklist.some((i) => i.key === k)));
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => {
    if (gone.has(k)) return false;
    const i = s.checklist.find((x) => x.key === k);
    return !i || !!i.doc || !heldBack(st, s, i);
  });
  const declined = orderOf(s)?.answer === "declined";
  for (const o of new Set([s.exporter, s.forwarder])) {
    if (!o || !st.orgs[o] || (o === s.exporter && declined)) continue;
    const keys = s.checklist.filter((i) => i.owner === o && isOpen(i) && !i.doc && !heldBack(st, s, i) && i.type !== "FREIGHT").map((i) => i.key);
    if (keys.length) requestOf(st, s, o, from, keys);
  }
}

/**
 * A transport document covering several invoices (decided 26 October, docs/build/MVP-PLAN.md §5): the next invoice, with
 * its packing list and, where the file asks one, its certificate of origin, each owed by whoever owes the file's first
 * and added to its one request once the first is asked (before that, asked with it: after the proforma, the credit or
 * the payment, askSupplier). The checks read them together (engine.ts docOf). An added invoice nobody has sent
 * anything for yet can be taken off again.
 */
export function addInvoice(st: State, a: Actor, shipId: string, from?: string | NewParty, codes?: string[], origin?: string) {
  const s = ship(st, shipId);
  // another supplier's invoice: goods bought from several suppliers, loaded together (types.ts Shipment.suppliers)
  const other = from !== undefined && from !== s.exporter;
  if (other) need(canAddSupplier(st, a, s), "not_now", "The importer or its broker adds another supplier's invoice, on a file paid on open account, in advance or of no commercial value, before the declaration is approved",
    "يضيف فاتورةَ مورد آخر المستوردُ أو مخلّصه، في ملف يُدفع بالحساب المفتوح أو مقدماً أو دون قيمة تجارية، قبل اعتماد البيان");
  else need(canAddInvoice(st, a, s), "not_now", "The importer, its broker or the supplier adds an invoice, before the declaration is approved", "يضيف الفاتورةَ المستوردُ أو مخلّصه أو المورد، قبل اعتماد البيان");
  const sup = !other ? undefined : typeof from === "string" ? (nameable(st, from, "exporter") || s.suppliers?.includes(from) ? from : undefined)
    : from!.name.trim() && from!.email.trim() ? inviteOrg(st, a, from!.name.trim(), from!.country || s.origin.country, from!.email.trim(), "exporter") : undefined;
  // (its goods, picked from Kuwait's tariff as the first supplier's were: the owner, 6 November)
  need(!codes?.length || other, "not_now", "The goods are picked for another supplier's invoice", "تُختار البضاعة لفاتورة مورد آخر");
  const kw = codes?.length ? tariffLines(codes.map((hs) => ({ hs }))) : undefined;
  need(!codes?.length || !!kw || !tariffReady(), "goods_from_tariff", "Pick the goods from Kuwait's customs tariff, line by line", "اختاروا البضاعة من التعرفة الجمركية الكويتية، سطراً سطراً");
  notProhibited(kw);
  // (where its goods are made: its own country, unless that is a GCC or Arab one, whose origin is a duty-free claim the
  // importer states; checked before anything changes on the file)
  const home = (typeof from === "string" ? st.orgs[from]?.country : from?.country) || s.origin.country;
  need(!codes?.length || !!origin || originGroup(home) === "other", "origin_needed", "Say where its goods are made: a GCC or Arab origin is a duty-free claim", "اذكروا أين تُصنع بضاعته: فالمنشأ الخليجي أو العربي مطالبة بالإعفاء من الرسوم");
  const barredOther = origin ? barredOrigin(origin) : undefined;
  need(!barredOther, "prohibited", `${barredOther?.what.en} (${barredOther ? citeText(barredOther.cite).en : ""})`, `${barredOther?.what.ar} (${barredOther ? citeText(barredOther.cite).ar : ""})`);
  need(!other || (sup && sup !== s.exporter && !partiesOf({ ...s, suppliers: [] }).includes(sup)), "not_a_supplier", "Pick the supplier from your list, or invite it by its e-mail", "اختاروا المورد من قائمتكم، أو ادعوه ببريده الإلكتروني");
  const first = (type: DocType) => s.checklist.find((i) => i.type === type && !i.part && !i.question);
  // (the first invoice's packing list, or, where that invoice stood for it, Customs Instruction 43/2024, the rule's: the
  // next invoice's is owed until that invoice is in, repack)
  const r = rulesAt(st).find((x) => x.type === "PL" && x.layer === "baseline");
  // (a certificate of origin asked because the first invoice doesn't certify the origin is that invoice's, not the next's:
  // reorigin asks the next one's once it is in, if it doesn't either)
  const inv = first("INV"), pl = first("PL") ?? (r && ruleApplies(r, s) && wanted(r, s) ? itemFor(r, s) : undefined), coo = first("COO")?.rule === "O-COO-INV" ? undefined : first("COO");
  need(!!inv && !!pl, "no_invoice", "This file has no invoice and packing list to add to", "لا فاتورة ولا قائمة تعبئة في هذا الملف للإضافة إليهما");
  const n = Math.max(1, ...s.checklist.map((i) => i.part ?? 1)) + 1;
  const next = (base: ChecklistItem): ChecklistItem => ({ key: `${base.key}-${n}`, type: base.type, label: sup && sup !== s.exporter ? ruleName(base) : nthOf(ruleName(base), n),
    owner: sup ?? base.owner, due: base.due, ...(base.dueAt ? { dueAt: base.dueAt } : {}), state: "to_submit", ...(base.rule ? { rule: base.rule } : {}), ...(base.layer ? { layer: base.layer } : {}),
    addedBy: base.addedBy, part: n });
  // (with its own certificate of origin, where the file asks one: a chamber certifies each invoice)
  // (its packing list only where owed whatever its invoice gives: else the invoice decides it once in, repack)
  const added = [next(inv!), ...(packingKept(st, s) ? [next(pl!)] : []), ...(coo ? [next(coo)] : [])];
  const before = new Map(s.checklist.map((i) => [i.key, i.owner]));
  s.checklist.push(...added);
  if (sup) {
    if (sup !== s.exporter && !s.suppliers?.includes(sup)) s.suppliers = [...(s.suppliers ?? []), sup];
    // its goods, as the importer picked them, stand in for its invoice until it sends it: what they call for is asked
    // now (lines the file opened with for it are there already: createShipment)
    if (codes?.length) {
      const est = standInLines(s.id, s.goods, origin || home, codes).map((l) => ({ ...l, part: n }));
      s.lines = [...s.lines, ...est];
      if (s.opened) s.opened = [...s.opened, ...est];
      applyTariff(st, s, sup);
    }
    // the certificates its goods call for are its own to send (goodsSender), with its invoice
    const certs = goodsSender(st, s, s.checklist);
    const mine = [...added, ...s.checklist.filter((i) => i.owner === sup && !added.includes(i) && isOpen(i) && !i.doc)];
    // (asked of it now: nothing of it was due before, though the first supplier's may be late)
    for (const i of mine) if (before.get(i.key) !== sup) owedFrom(i, now());
    // the other supplier is asked at once: its own deal with the importer is outside the file's terms
    requestOf(st, s, sup, s.importer, mine.map((i) => i.key));
    // (another further supplier whose goods call for one too, where the file has three or more: told it is also needed)
    for (const o of new Set(certs.map((i) => i.owner).filter((x) => x !== sup && x !== s.exporter))) {
      const its = certs.filter((i) => i.owner === o);
      requestOf(st, s, o, s.importer, its.map((i) => i.key));
      for (const it of its) notify(st, wsOf(st, o), o, fileTitle(s, b(`Also needed: ${it.label.en}`, `مطلوب أيضاً: ${it.label.ar}`)), b("Kuwait's tariff calls for it on these goods", "تشترطه التعرفة الكويتية لهذه البضاعة"), fileHref(wsOf(st, o), s.id), { mail: "documents_asked", asks: [it.key] });
    }
    notify(st, wsOf(st, sup), sup, b(mine.length === 1 ? `${orgName(st, s.importer).en} needs your commercial invoice` : `${orgName(st, s.importer).en} needs ${mine.length} documents`,
      mine.length === 1 ? `${orgName(st, s.importer).ar} تطلب فاتورتكم التجارية` : `${orgName(st, s.importer).ar} تطلب ${arDocsOf(mine.length, true)}`),
      fileLine(s), fileHref(wsOf(st, sup), s.id), { mail: "documents_asked", asks: mine.map((i) => i.key) });
    const what = b(`Invoice ${n} added, from ${orgName(st, sup).en}`, `أُضيفت الفاتورة ${n} من ${orgName(st, sup).ar}`);
    addEvent(s, now(), what, nameOf(st, a));
    audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, b(`${what.en}`, `${what.ar}`)));
    recheck(st, s);
    return;
  }
  const asked = (i: ChecklistItem) => st.requests.some((r) => r.shipment === s.id && r.to === i.owner && r.keys.includes(i.key));
  // (each asked as the first of its kind was; the packing list the first invoice stood for, as that invoice was)
  const askedNow = added.filter((i) => asked(first(i.type) ?? inv!));
  for (const owner of [...new Set(askedNow.map((i) => i.owner))]) requestOf(st, s, owner, s.importer, askedNow.filter((i) => i.owner === owner).map((i) => i.key));
  const withPl = added.some((i) => i.type === "PL");
  // (the certificate by the name the file's rules ask it by: "its GCC certificate of origin", the walks of 14 November)
  const cooName = coo && coo.label.en !== DOC.COO.name.en ? { en: lowerFirst(coo.label.en), ar: coo.label.ar } : { en: "certificate of origin", ar: "شهادة منشئها" };
  const what = coo && withPl ? b(`Invoice ${n} added, with its packing list and ${cooName.en}`, `أُضيفت الفاتورة ${n} مع قائمة تعبئتها و${cooName.ar}`)
    : coo ? b(`Invoice ${n} added, with its ${cooName.en}`, `أُضيفت الفاتورة ${n} مع ${cooName.ar}`)
    : withPl ? b(`Invoice ${n} added, with its packing list`, `أُضيفت الفاتورة ${n} مع قائمة تعبئتها`) : b(`Invoice ${n} added`, `أُضيفت الفاتورة ${n}`);
  addEvent(s, now(), what, nameOf(st, a));
  if (a.org !== inv!.owner && askedNow.some((i) => i.type === "INV")) notify(st, wsOf(st, inv!.owner), inv!.owner, fileTitle(s, b(`Also needed: invoice ${n}${coo && withPl ? `, its packing list and ${cooName.en}` : coo ? ` and its ${cooName.en}` : withPl ? " and its packing list" : ""}`, `مطلوب أيضاً: الفاتورة ${n}${coo && withPl ? ` وقائمة تعبئتها و${cooName.ar}` : coo ? ` و${cooName.ar}` : withPl ? " وقائمة تعبئتها" : ""}`)),
    b("The shipment goes under more than one invoice", "تُشحن البضاعة بأكثر من فاتورة"), fileHref(wsOf(st, inv!.owner), s.id));
  audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, b(`${what.en}`, `${what.ar}`)));
  recheck(st, s);
}

/**
 * With several suppliers on the file, the importer or its broker says which of them sends a certificate still to send:
 * the one a product needs, from the supplier of that product (policy.ts senderChoosable).
 */
export function chooseSender(st: State, a: Actor, shipId: string, key: string, to: string) {
  const s = ship(st, shipId);
  need(canChooseSender(st, a, s), "not_yours", "With several suppliers on the file, the importer or its broker says which sends a document", "مع عدة موردين في الملف، يحدد المستورد أو مخلّصه أيهم يرسل المستند");
  const it = s.checklist.find((i) => i.key === key);
  const sups = suppliersOf(s);
  need(it && senderChoosable(s, it), "not_choosable", "Choose among the certificates a supplier still has to send", "اختاروا من الشهادات التي لم يرسلها مورد بعد");
  need(sups.includes(to) && to !== it!.owner, "not_a_supplier", "Choose another supplier on this file", "اختاروا مورداً آخر في هذا الملف");
  const was = it!.owner;
  it!.owner = to;
  owedFrom(it!, now());
  for (const r of st.requests) if (r.shipment === s.id && r.to === was) r.keys = r.keys.filter((k) => k !== key);
  if (!heldBack(st, s, it!)) requestOf(st, s, to, s.importer, [key]);
  notify(st, wsOf(st, to), to, b(`${orgName(st, s.importer).en} needs 1 document`, `${orgName(st, s.importer).ar} تطلب مستنداً واحداً`), fileLine(s), fileHref(wsOf(st, to), s.id), { mail: "documents_asked", asks: [key] });
  addEvent(s, now(), b(`${it!.label.en}: ${orgName(st, to).en} sends it, not ${orgName(st, was).en}`, `${it!.label.ar}: يرسلها ${orgName(st, to).ar} بدلاً من ${orgName(st, was).ar}`), nameOf(st, a));
}

/** An invoice added to the file, with its packing list (and certificate of origin), taken off again while nothing has been
 * sent for any of them. */
export function dropInvoice(st: State, a: Actor, shipId: string, part: number) {
  const s = ship(st, shipId);
  need(canAddInvoice(st, a, s), "not_now", "The importer, its broker or the supplier takes an invoice off, before the declaration is approved", "يحذف الفاتورةَ المستوردُ أو مخلّصه أو المورد، قبل اعتماد البيان");
  need(canDropInvoice(st, a, s, part), "not_yours", "Another supplier's invoice is taken off by the importer or its broker", "يحذف فاتورةَ مورد آخر المستوردُ أو مخلّصه");
  const pair = s.checklist.filter((i) => i.part === part);
  need(pair.length > 0, "no_such_invoice", "There is no such invoice on this file", "لا توجد هذه الفاتورة في هذا الملف");
  need(pair.every((i) => !i.doc && i.state === "to_submit"), "already_sent", "Something was sent for this invoice: correct it instead", "أُرسل شيء لهذه الفاتورة: صحّحوه بدلاً من ذلك");
  const keys = pair.map((i) => i.key);
  s.checklist = s.checklist.filter((i) => i.part !== part);
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !keys.includes(k));
  // another supplier with nothing left on the file leaves it: its link stops working
  for (const o of [...new Set(pair.map((i) => i.owner))]) if (s.suppliers?.includes(o) && !s.checklist.some((i) => i.owner === o) && !s.docs.some((d) => st.docs[d]?.submittedBy === o)) {
    s.suppliers = s.suppliers.filter((x) => x !== o);
    if (!s.suppliers.length) delete s.suppliers;
    for (const r of st.requests) if (r.shipment === s.id && r.to === o) { r.state = "done"; r.token = newToken(); }
  }
  const what = b(`Invoice ${part} taken off the file, with what came with it`, `حُذفت الفاتورة ${part} من الملف مع ما يرافقها`);
  addEvent(s, now(), what, nameOf(st, a));
  audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, b(`${what.en}`, `${what.ar}`)));
  recheck(st, s);
}

/**
 * The goods are loaded: the freight invoice the importer's forwarder bills on the transport document is asked now, on
 * its one request (customs adds the freight to the value where the price leaves it out).
 */
function askFreight(st: State, s: Shipment) {
  const fr = s.checklist.find((i) => i.type === "FREIGHT" && isOpen(i) && !onImporterSide(s, i.owner) && !st.requests.some((r) => r.shipment === s.id && r.to === i.owner && r.keys.includes(i.key)));
  if (!fr || !st.orgs[fr.owner]) return;
  askOwner(st, s, fr.owner, [fr.key], s.importer);
  notify(st, wsOf(st, fr.owner), fr.owner, b(`${orgName(st, s.importer).en} needs your ${lowerFirst(fr.label.en)}`, `${orgName(st, s.importer).ar} تطلب ${fr.label.ar}`),
    fileLine(s), fileHref(wsOf(st, fr.owner), s.id), { mail: "documents_asked", asks: [fr.key] });
}
/** The documents a "needs N documents" notice asks for, each by name: its e-mail says "Upload what is asked above", so
 * they are what is above (manual run M4 F41, 12 November: "needs 1 document" over nothing). */
const askedLines = (s: Shipment, keys: string[]): Bi[] => s.checklist.filter((i) => keys.includes(i.key)).map((i) => upperBi(i.label));
const upperBi = (x: Bi): Bi => b(upperFirst(x.en), x.ar);
/** What a party owes on the file goes on its one request. */
function askOwner(st: State, s: Shipment, to: string, keys: string[], from: string) {
  if (!st.orgs[to] || !keys.length) return;
  requestOf(st, s, to, from, keys);
}
/**
 * The importer's forwarder asked for what it issues when it books (engine.ts forwarderAsks: its freight invoice follows
 * the loading): at opening, once the credit is in, once the payment in advance reaches the seller, or once the proforma
 * is in. One ask, from whoever the file asks for (the importer, or whoever opened the file for it).
 */
function askForwarder(st: State, s: Shipment, from = s.importer) {
  const fw = forwarderAsks(s).map((i) => i.key), to = s.forwarder;
  if (!to || !fw.length || !st.orgs[to]) return;
  askOwner(st, s, to, fw, from);
  const who = orgName(st, from);
  notify(st, wsOf(st, to), to, b(`${who.en} needs ${fw.length} document${fw.length > 1 ? "s" : ""}`, `${who.ar} تطلب ${arDocsOf(fw.length, true)}`),
    fileLine(s), fileHref(wsOf(st, to), s.id), { mail: "documents_asked", asks: fw });
}

/**
 * Goods consigned to a bank (the transport document names it as consignee) are the carrier's to give the importer
 * only on that bank's release; a corrected document naming someone else lifts the hold.
 */
function holdFor(st: State, s: Shipment, consignee?: string) {
  if (consignee && st.orgs[consignee]?.kind === "bank") { if (s.bankHold?.bank !== consignee) { s.bankHold = { bank: consignee }; consignedToBank(st, s, consignee); } }
  else if (s.bankHold && !s.bankHold.released) delete s.bankHold;
}

/**
 * Goods consigned to a bank under a collection: a bank need not take delivery of goods consigned to it without its prior
 * agreement (URC 522 Art. 10(a)). The collecting bank agrees by taking on the collection; until it has, and for any other
 * bank, the seller and the importer hear it plainly, and the seller has the carrier name another consignee where needed.
 */
function consignedToBank(st: State, s: Shipment, bank: string) {
  if (s.payment !== "cad") return;
  const took = s.collecting?.org === bank && s.collecting.answer === "accepted";
  if (took) return;
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find((d) => d?.consignee === bank), what = tr ? docOn(s, tr.type, "short") : b("transport document", "مستند النقل");
  const nm = orgName(st, bank), declined = s.collecting?.org === bank && s.collecting.answer === "declined";
  // (the fact whole in the title, the line what follows from it: the line said the title again, run of 10 November)
  const ok = bank === s.bank && !declined;
  const title = fileTitle(s, b(`The ${lowerFirst(what.en)} consigns the goods to ${nm.en}`, `يذكر ${what.ar} ${nm.ar} مرسلاً إليه البضاعة`));
  const msg = ok
    ? b("It need not take delivery of them without its agreement. It agrees by taking on the collection, then releases them once paid.", "ولا يلزمه استلامها دون موافقته. ويوافق بقبوله التحصيل، ثم يفرج عنها بعد السداد.")
    : b(`It ${declined ? "declined the collection" : "isn't the bank collecting it"}, and need not take delivery of them without its agreement. Have the carrier name ${s.bank ? orgName(st, s.bank).en : orgName(st, s.importer).en} as consignee instead, or agree it with ${nm.en}.`, `وهو ${declined ? "اعتذر عن التحصيل" : "ليس البنك المحصّل"}، ولا يلزمه استلامها دون موافقته. اطلبوا من الناقل تسمية ${s.bank ? orgName(st, s.bank).ar : orgName(st, s.importer).ar} مرسلاً إليه بدلاً منه، أو اتفقوا مع ${nm.ar}.`);
  for (const p of [s.exporter, s.importer].filter((x) => !!st.orgs[x]))
    notify(st, wsOf(st, p), p, title, msg, fileHref(wsOf(st, p), s.id), { mail: ok ? "update" : "correction" });
}

/** The bank the goods are consigned to released them to the importer (or, on the seller's instruction after its
 * collection went unpaid, to the party it named: `other`), under its reference: recorded once. */
function bankReleased(st: State, s: Shipment, a: Actor, ref: string, other?: string) {
  if (!s.bankHold || s.bankHold.bank !== a.org || s.bankHold.released) return;
  s.bankHold.released = { at: now(), ref, by: a.person, ...(other ? { to: other } : {}) };
  // with an eBL, endorsing (or returning) it is the release: that act's own history line and its notice to the new
  // holder say so (transferEbl), and the others see where title is in Sila; nothing is said apart (D304)
  if (eblActive(st, s)) return;
  // by sea it endorses the bill of lading to the importer; by air and road it gives its release to the carrier's agent
  const bank = orgName(st, a.org), imp = other ? b(other, other) : orgName(st, s.importer), agent = s.agent ? orgName(st, s.agent) : undefined;
  // (the goods themselves are the carrier's to deliver and customs' to release: the bank gives only its own release)
  const tr = transportDoc(st, s);
  // (said to each as it reads it: the importer it is released to as "you", the agent it goes through as "you")
  const howFor = (p?: string) => {
    const i = !other && p === s.importer ? b("you", "إليكم") : b(imp.en, `إلى ${imp.ar}`), forI = !other && p === s.importer ? b("you", "لصالحكم") : b(imp.en, `لصالح ${imp.ar}`);
    return (tr ? orderBill(tr, s) : billOfTitle(s)) ? b(`endorsed the bill of lading to ${i.en}`, `ظهّر سند الشحن ${i.ar}`)
      : agent ? b(`gave its release to ${p === s.agent ? "you" : agent.en} for ${forI.en}`, `أعطى إفراجه ${p === s.agent ? "إليكم" : `إلى ${agent.ar}`} ${forI.ar}`) : b(`gave the carrier its release for ${forI.en}`, `أعطى الناقل إفراجه ${forI.ar}`);
  };
  const how = howFor();
  addEvent(s, now(), b(`${bank.en} ${how.en}${refIn(ref)}`, `${bank.ar} ${how.ar}${refIn(ref)}`), bank, "release");
  for (const p of [s.importer, s.agent].filter((x): x is string => !!x))
    // (the act whole in the title, and the line what it adds: its reference, else the file; the line said the title again)
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en} ${howFor(p).en}`, `${bank.ar} ${howFor(p).ar}`)),
      ref.trim() ? b(`Reference ${ref.trim()}`, `المرجع ${ref.trim()}`) : fileLine(s), fileHref(wsOf(st, p), s.id), { mail: "update" });
}

/**
 * The bank the goods are consigned to releases them to the importer under its own reference, once the importer has
 * paid or accepted: it endorsed the bill of lading to the importer, or gave the carrier its release for an air waybill
 * or a truck's consignment note. The carrier's agent issues the delivery order on it. The decision is the bank's.
 */
export function releaseGoods(st: State, a: Actor, shipId: string, ref: string, to = "") {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  need(saleBeforeRelease(s), "sale_first", `Record your Murabaha sale of the goods to ${orgName(st, s.importer).en} first: they are released once sold`, `سجّلوا أولاً بيعكم البضاعة مرابحةً إلى ${orgName(st, s.importer).ar}: يُفرج عنها بعد بيعها`);
  need(!billNotHeld(st, s, a.org), "bill_not_held", "The original bills of lading aren't with you yet: you endorse the bill once you have recorded them received", "أصول سندات الشحن ليست لديكم بعد: تظهّرون السند بعد تسجيل استلامها");
  need(canReleaseGoods(st, s, a), "not_the_bank", "Only the bank the goods are consigned to releases them, once", "لا يفرج عن البضاعة إلا البنك المرسلة إليه، مرة واحدة");
  // to another party only once the collection ended unpaid, where the seller instructs (URC 522 Art. 10)
  const other = to.trim().slice(0, 200);
  need(!other || unpaidEnded(st, s, a.org), "not_ended", "The goods go to another party only once the collection ended unpaid", "لا يُفرج عن البضاعة لطرف آخر إلا بعد انتهاء التحصيل دون سداد");
  // one hand-over: the bill endorsed to the importer goes with the documents the bank holds for it, so their release is
  // recorded with it (and releasing the documents releases the goods, recordBankAct)
  const held = other ? undefined : (st.bankSets ?? []).find((x) => x.shipment === s.id && x.to === a.org && !x.replacedBy && nextActs(s, x, st.bankSets).includes("released"));
  if (held) return recordBankAct(st, a, s.id, held.id, "released", ref);
  bankReleased(st, s, a, ref.trim(), other || undefined);
  const whom = other ? b(other, other) : orgName(st, s.importer);
  audit(st, a, "trade", b(`Released the goods on ${s.id} to ${whom.en}${refIn(ref.trim())}`, `أفرج عن البضاعة في ${s.id} إلى ${whom.ar}${refIn(ref.trim())}`));
}

/**
 * The seller's instruction on goods consigned to the bank, once its collection with it ended unpaid and the documents
 * went back: release them to the party it names (the importer, if it pays after all, or another buyer), or keep them at
 * its disposal. The bank acts on it and records the release (releaseGoods); the decision to release stays the bank's
 * (URC 522 Art. 10; owner, 13 November). A later instruction replaces an earlier one.
 */
export function instructBankOnGoods(st: State, a: Actor, shipId: string, kind: "release" | "keep", to = "") {
  const s = ship(st, shipId);
  need(instructsBankOnGoods(st, s, a), "not_now", "Only the seller instructs the bank on goods consigned to it, once its collection ended unpaid", "لا يعطي التعليمات للبنك بشأن البضاعة المرسلة إليه إلا البائع، بعد انتهاء التحصيل دون سداد");
  need(kind === "release" || kind === "keep", "bad_kind", "Choose what the bank does with the goods", "اختاروا ما يفعله البنك بالبضاعة");
  const party = kind === "release" ? to.trim().slice(0, 200) : "";
  need(kind !== "release" || party, "no_party", "Name the party the bank releases them to", "سمّوا الطرف الذي يفرج البنك عنها إليه");
  const hold = s.bankHold!, t = now();
  hold.instruction = { kind, ...(party ? { to: party } : {}), at: t, by: a.person };
  const seller = orgName(st, a.org), bank = orgName(st, hold.bank), what = goodsInstructionWhat(hold.instruction);
  addEvent(s, t, b(`${seller.en} instructed ${bank.en} to ${what.en}`, `طلب المورد ${seller.ar} من ${bank.ar} ${what.ar}`), nameOf(st, a), "banks");
  notify(st, wsOf(st, hold.bank), hold.bank, fileTitle(s, b(`${seller.en}: ${what.en}`, `${seller.ar}: ${what.ar}`)),
    kind === "release" ? b("Act on it and record the release here, under your reference.", "نفّذوها وسجّلوا الإفراج هنا برقم مرجعكم.") : b("They stay with you until it instructs otherwise.", "تبقى لديكم حتى يعطي تعليمات أخرى."),
    fileHref(wsOf(st, hold.bank), s.id), { mail: "bank_act" });
  audit(st, a, wsOf(st, a.org), b(`Instructed ${bank.en} on the goods of ${s.id}: ${what.en}`, `أعطى ${bank.ar} تعليمات بشأن بضاعة ${s.id}: ${what.ar}`));
}

export type { Actor } from "./policy";
type Actor = import("./policy").Actor;

const ship = (st: State, id: string) => { const s = st.shipments.find((x) => x.id === id); if (!s) throw new Missing(id); return s; };
/** A file still being worked: not cancelled, and not closed (a finished file is archived, kept as it is). */
const stillOpen = (s: Shipment) => {
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  need(!isClosed(s), "closed", "The file is closed and archived", "الملف مغلق ومؤرشف");
};
// someone on a link Sila knows only by e-mail is named by its company, until it signs with its own name
// who took a step, as it reads, with the company it took it for (the history tells the companies apart by it)
const nameOf = (st: State, a: Actor): Bi & { org: string } => ({ ...((st.people[a.person] && !st.people[a.person].unnamed ? st.people[a.person].name : undefined) ?? st.orgs[a.org]?.short ?? b("Someone", "طرف")), org: a.org });

/**
 * A step taken past what the procedure still had open (its flags), at the discretion of whoever took it: kept on the
 * file and in its history, so everyone who sees the file sees what was open when it went ahead (docs/adr/0018).
 */
function goneAhead(st: State, s: Shipment, a: Actor, step: string, open: readonly Blocker[], audience?: LedgerEvent["audience"]) {
  if (!open.length) return;
  (s.wentAhead ??= []).push({ step, at: now(), org: a.org, by: a.person, open: open.map(({ code, reason }) => ({ code, reason })) });
  addEvent(s, now(), b(`Went ahead with this still open: ${open.map((x) => x.reason.en).join("; ")}`, `مضى قدماً مع بقاء ما يلي مفتوحاً: ${open.map((x) => x.reason.ar).join("؛ ")}`), nameOf(st, a), audience);
}
const orgName = (st: State, id?: string): Bi & { org?: string } => (id && st.orgs[id] ? { ...st.orgs[id].short, org: id } : b("—", "—"));
/** A company as the subject of an Arabic sentence: the part it plays on the file, then its name (parties.ts partAr) */
const subjAr = (st: State, s: Parameters<typeof partAr>[0], org: string) => `${partAr(s, org, st.orgs[org]?.kind)} ${orgName(st, org).ar}`;

/**
 * Tell a company something. Importers, brokers, customs and Sila read it in their workspace; when it is something to
 * act on or to know at once (`mail`, its e-mail in mail.ts), the people it is for get it by e-mail too, and the day's
 * e-mail leaves it out. A supplier, forwarder, shipping agent or bank has no workspace: Sila e-mails them, with the
 * link to their request for that file, and keeps a record of the e-mail on the file. Customs and the agencies are
 * e-mailed only what is for one of their people (the answer to an officer's question, the head's brief and rules to
 * sign): their files, thousands at a post, stay on their desk and out of every e-mail.
 */
/**
 * Where a notice goes and what e-mail it makes. A notice asking for documents carries the documents it asks for (`asks`,
 * their keys on the file), never a list of its own making: its e-mail says "Upload what is asked above", and a notice
 * that left them out sent nothing above (manual run 2, 15 November; F41, 12 November, the same). The type holds every
 * caller to it.
 */
type NoticeTo = { post?: string; person?: string; shipment?: string }
  & ({ mail: "documents_asked"; asks: string[]; lines?: never } | { mail?: Exclude<MailKind, "documents_asked">; lines?: Bi[]; asks?: never });
/** The documents a notice asks for, each by name, but those its heading or its line already names (said once). */
function askedList(st: State, shipment: string | undefined, keys: string[], title: Bi, body: Bi): Bi[] {
  const s = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
  if (!s) return [];
  const said = `${title.en} ${body.en}`.toLowerCase();
  return askedLines(s, keys).filter((x) => !said.includes(x.en.toLowerCase()));
}
function notify(st: State, ws: Ws, org: string, said: Words, saidMore: Words, href: string, to?: NoticeTo) {
  // a company Sila removed hears nothing more; nor does an agency's desk while agencies are set aside (none opens: it
  // would only gather notices, and its people e-mails, from the files it was on before)
  if (st.orgs[org]?.removed || (st.orgs[org]?.kind === "agency" && !agenciesOn())) return;
  // the shipment it is about, when the link is to one (a link to a client or a company is not)
  // (or the one named, for a link to a list: a broker's requests)
  const id = to?.shipment ?? href.match(/[?&]id=([^&]+)/)?.[1];
  const shipment = id && st.shipments.some((x) => x.id === id) ? id : undefined;
  // (said as catalogue messages, or as words not moved into the catalogue yet: the words as the company reads them)
  const ctx = { st, s: shipment ? st.shipments.find((x) => x.id === shipment) : undefined, viewer: org };
  const title = wordsOf(said, ctx), body = wordsOf(saidMore, ctx);
  // (a body the documents asked for are added to is kept as said: its message is only the first part of it)
  const lines = to?.mail === "documents_asked" ? askedList(st, shipment, to.asks, title, body) : to?.lines;
  const sayBody = isMessage(saidMore) && !lines?.length;
  const say = isMessage(said) || sayBody ? { say: { ...(isMessage(said) ? { title: said } : {}), ...(sayBody ? { body: saidMore as Msg } : {}) } } : {};
  const subject = shipment && !title.en.includes(shipment) ? b(`${title.en} · ${shipment}`, `${title.ar} · ${shipment}`) : title;
  if (byLink(st, org)) {
    // a bank that hasn't joined the file hears from its customer, who sends it the link: never from Sila
    const on = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
    if (st.orgs[org]?.kind === "bank" && !(on && bankJoined(st, on, org))) return;
    const reqs = st.requests.filter((r) => r.to === org && r.shipment === shipment);
    const req = reqs.find((r) => r.state === "open") ?? reqs[reqs.length - 1];
    st.mails.unshift({ id: uid("ML"), at: now(), to: org, email: contactOf(st, org), shipment, subject, body, token: req?.token, ...(lines?.length ? { lines } : {}),
      // a bank: its act to take (documents presented, a collection to take on, a draft falling due), news of the file, or
      // else its exchange space; anyone else: what it is asked, or news (the link opens from either), or else its request
      kind: st.orgs[org]?.kind === "bank" ? (to?.mail && (["bank_act", "update", "collection_asked", "decision", "reminder", "correction"] as MailKind[]).includes(to.mail) ? to.mail : "bank") : to?.mail ?? "request" });
    if (req && (!req.sent || (req.lastAsked && req.sent < req.lastAsked))) req.sent = now();
    return;
  }
  const told = lines?.length ? b(`${body.en} ${sentences(lines.map((x) => x.en))}`.trim(), `${body.ar} ${sentences(lines.map((x) => x.ar))}`.trim()) : body;
  const desk = (ws === "customs" || ws === "agency") && !to?.person;
  const n: Notice = { id: uid("N"), ws, org, at: now(), title, body: told, href, read: false, ...say, ...(to?.post ? { post: to.post } : {}), ...(to?.person ? { person: to.person } : {}), ...(desk ? { desk: true as const } : {}) };
  st.notices.unshift(n);
  if (to?.mail && !desk && mailPeople(st, org, subject, body, href, to.mail, shipment, { ...to, lines }, n.id)) {
    n.mailed = true;
    // a company with an account is asked on its desk: its request is sent once its people have the e-mail
    const req = shipment && st.requests.find((r) => r.to === org && r.shipment === shipment && r.state === "open");
    if (req && (!req.sent || (req.lastAsked && req.sent < req.lastAsked))) req.sent = now();
  }
}
/**
 * E-mail the people at a company in Sila: everyone working there, or the one person (an officer assigned a file), or
 * those at the post (customs). Returns whether anyone was e-mailed.
 */
function mailPeople(st: State, org: string, subject: Bi, body: Bi, href: string, kind: MailKind, shipment?: string, to?: { post?: string; person?: string; lines?: Bi[] }, notice?: string) {
  const people = Object.values(st.people).filter((p) => p.org === org && !p.left && !!p.email && (!to?.person || p.id === to.person) && (!to?.post || !p.post || p.post === to.post));
  for (const p of people) st.mails.unshift({ id: uid("ML"), at: now(), to: org, person: p.id, email: p.email, shipment, subject, body, href, kind, ...(to?.lines?.length ? { lines: to.lines } : {}), ...(notice ? { notice } : {}) });
  return people.length > 0;
}
export { byLink };
const contactOf = (st: State, org: string) => Object.values(st.people).find((p) => p.org === org && !p.left && p.admin)?.email ?? st.orgs[org]?.email ?? "";

/** Documents added to a request: when it was last asked, so that an e-mail or an opening from before reads as before. */
function askMore(r: Request, keys: string[]) {
  const fresh = keys.filter((k) => !r.keys.includes(k));
  if (!fresh.length) return;
  r.keys = [...r.keys, ...fresh];
  r.lastAsked = now();
}

/** A request link opened for the first time (or for the first time since another document was asked on it). */
export function openedLink(st: State, a: Actor, token: string) {
  const r = st.requests.find((x) => x.token === token);
  need(r, "no_link", "This link doesn't exist", "هذا الرابط غير موجود");
  need(r.to === a.org, "not_your_link", "This link is another party's", "هذا الرابط لطرف آخر");
  if (openedSinceAsked(r)) return;
  r.opened = now();
  // a foreign supplier sees, on its link, what Sila asks to verify it
  const o = st.orgs[a.org];
  if (o) askKyb(st, o, false);
}
function audit(st: State, a: Actor, ws: Ws, what: Bi, post?: string) {
  const who = nameOf(st, a), org = orgName(st, a.org);
  // the server acting for Sila (publishing its rules, the daily screening) is Sila, not someone at it
  // (a company's contact no one has named yet, on its request link, is the company itself: named once, manual run 4, M41)
  st.audit.unshift({ id: uid("AU"), at: now(), who: st.people[a.person] && !st.people[a.person].unnamed ? b(`${who.en} (${org.en})`, `${who.ar} (${org.ar})`) : b(org.en, org.ar), what, ws, org: a.org, post: ws === "customs" ? post ?? st.people[a.person]?.post : undefined });
}
const wsOf = (st: State, org: string): Ws => {
  const k = st.orgs[org]?.kind;
  return k === "broker" ? "broker" : k === "customs" ? "customs" : k === "agency" ? "agency" : k === "operator" ? "admin" : "trade";
};
/** Where a file opens for a workspace: the one link every notice, e-mail and screen points to. */
export const fileHref = (ws: Ws, id: string) => (ws === "broker" ? `/broker/file/?id=${id}` : ws === "customs" ? `/customs/pack/?id=${id}` : ws === "agency" ? `/agency/file/?id=${id}` : `/trade/shipment/?id=${id}`);

/**
 * The file reaches the post with the first documents customs is sent (the supplier's invoice among them: view.ts
 * toRelease): the desk lists it from now, with one notice there. No e-mail: the desk is where a post's files are.
 */
function reachCustoms(st: State, s: Shipment, docs: Bi) {
  if (s.customs.reachedAt) return;
  s.customs.reachedAt = now();
  notify(st, "customs", CUSTOMS, b("New file sent in", "ملف جديد مرسل"), b(`${fileLine(s).en} · ${POSTS[s.post].name.en}: ${docs.en}`, `${fileLine(s).ar} · ${POSTS[s.post].name.ar}: ${docs.ar}`),
    `/customs/pack/?id=${s.id}`, { post: s.post });
}

/**
 * The file reaches an agency with the first documents it uses (PAFN for food, PAI for KUCAS goods), once the invoice
 * confirmed the goods are its own: one notice on its desk, then nothing more per document.
 */
function reachAgency(st: State, s: Shipment, o: string, docs: Bi) {
  if (s.customs.agencies?.includes(o)) return;
  s.customs.agencies = [...(s.customs.agencies ?? []), o];
  notify(st, "agency", o, b(`New file for you: ${s.goods.en}`, `ملف جديد لكم: ${s.goods.ar}`), b(`${s.id} · arriving at ${POSTS[s.post].name.en}: ${docs.en}`, `${s.id} · يصل إلى ${POSTS[s.post].name.ar}: ${docs.ar}`), `/agency/file/?id=${s.id}`);
}

/** An agency the file reached whose goods the invoice no longer gives it: it hears so, once, and the file leaves its desk. */
function agenciesLeft(st: State, s: Shipment) {
  const gone = (s.customs.agencies ?? []).filter((o) => !forAgency(st, s, st.orgs[o]));
  if (!gone.length) return;
  s.customs.agencies = s.customs.agencies!.filter((o) => !gone.includes(o));
  for (const o of gone) notify(st, "agency", o, fileTitle(s, b(`No longer for you`, `لم يعد لكم`)), b(`The supplier's invoice no longer lists goods you approve: ${s.goods.en}`, `لم تعد فاتورة المورد تذكر بضاعة تعتمدونها: ${s.goods.ar}`), "/agency/");
}

/** A document came in: it goes to the importer first, who releases it to the parties (docs/adr/0014). */
function tellImporterOf(st: State, s: Shipment, a: Actor, title: Bi, body: Bi, mail?: Exclude<MailKind, "documents_asked">) {
  if (a.org !== s.importer) notify(st, "trade", s.importer, title, body, `/trade/shipment/?id=${s.id}`, mail ? { mail } : undefined);
}

/**
 * The broker hears a file is ready once every document on it is in, checked and released to it, and, where the goods are
 * paid for through the banks, once the importer's bank has released the documents to the importer (docsWithBank):
 * `bank`, when it is that release that makes it ready.
 */
function tellBrokerIfReady(st: State, s: Shipment, bank?: string) {
  // (once: not again while the broker hasn't read that it is)
  const ready = readyTitle(s);
  const told = st.notices.some((n) => n.org === s.broker && !n.read && n.title.en === ready.en);
  if (s.broker && !told && s.declaration.state === "not_ready" && stage(s) === "ready" && seesChecklist(st, s, s.broker) && !docsWithBank(st, s))
    notify(st, "broker", s.broker, ready, bank
      ? b(`Every document is in and checked, and ${orgName(st, bank).en} released them to ${orgName(st, s.importer).en}`, `جميع المستندات مقدّمة ومفحوصة، وأفرج ${orgName(st, bank).ar} عنها إلى ${orgName(st, s.importer).ar}`)
      : b("Every document is in and checked", "جميع المستندات مقدّمة ومفحوصة"), `/broker/declaration/?id=${s.id}`, { mail: "ready" });
}

/** Tell every party on the file (except the one acting); `here`: only those working the goods in Kuwait, not the seller. */
function tellParties(st: State, s: Shipment, except: string | string[], title: Words, body: Words, mail?: Exclude<MailKind, "documents_asked">, here = false) {
  const not = [except].flat();
  // a notice with no e-mail is for the workspace: a party on a link sees it on its link, and isn't e-mailed for it
  // nor for a plain update once it has nothing left to send: the file as it stands is on its link
  const parties = partiesOf(s).filter((x) => !not.includes(x) && !(here && x === s.exporter && x !== s.agent && x !== s.forwarder) && (!!mail || !byLink(st, x)) && !(mail === "update" && doneOnLink(st, s, x)));
  for (const p of new Set(parties)) notify(st, wsOf(st, p), p, title, body, fileHref(wsOf(st, p), s.id), mail ? { mail } : undefined);
}

/** A party on a link with nothing left to send on the file (for a link party every notice is an e-mail). */
const doneOnLink = (st: State, s: Shipment, org: string) => byLink(st, org) && !s.checklist.some((i) => i.owner === org && isOpen(i));

/** The declaration, its duty and customs' check before release concern only the importer and its broker. */
function tellDeclarant(st: State, s: Shipment, except: string, title: Bi, body: Bi, mail?: Exclude<MailKind, "documents_asked">) {
  for (const p of new Set([s.importer, s.broker].filter((x): x is string => !!x && x !== except))) notify(st, wsOf(st, p), p, title, body, fileHref(wsOf(st, p), s.id), mail ? { mail } : undefined);
}

// ------------------------------------------------------------------ trading company

export type NewShipment = {
  /** where the goods leave from, as its UN/LOCODE (the place's name comes from it), if the importer knows it yet: the
   * transport document's port of loading fills it in */
  locode?: string;
  /** the goods are their lines in Kuwait's tariff (`codes`, or `lines`): their name and kind come from it; these two
   * only stand in where the tariff isn't loaded (the browser's demo, for a moment) */
  goods?: Bi; category?: Goods; mode: Mode; country: string; from?: string; place?: Bi; post: string;
  /** the goods leave from a free zone in the `from` country (a seller registered in one always ships from it) */
  freeZone?: boolean;
  /** when the goods ship and arrive, if the importer knows them yet: a booking or the transport document gives them later */
  etd?: string; eta?: string;
  /** the supplier: the importer names it (files a broker opened before 3 November name it later, nameSupplier) */
  exporter?: string; forwarder?: string; broker?: string; currency: string; incoterm: string; invoice?: string; lines?: Line[];
  /** the Incoterm's named place as a UN/LOCODE, when the importer picked it */
  termsCode?: string;
  /** the goods' 12-digit lines in Kuwait's tariff, and the approximate value: the goods lines until the supplier's invoice */
  codes?: string[]; value?: number;
  share: boolean; transportRef?: string; payment?: Payment; collection?: "dp" | "da";
  /** by sea on a paper bill: bulk on a chartered vessel, under a charter party bill of lading, with no containers */
  bulk?: boolean;
  /** by road: carried from origin under one multimodal bill of lading (by sea to a GCC port, then by truck) */
  multimodal?: boolean;
  /** under a letter of credit: a further shipment under the credit already on this other file of the importer's
   * (partial shipments, UCP 600 Art. 31 a), instead of a new one applied for with the supplier's proforma */
  credit?: string;
  /** by sea, the transport document the buyer and seller agreed on: an eBL, a paper bill of lading, or a sea waybill */
  billKind?: BlKind;
  /** a paper bill no bank holds title through (open account, paid in advance): its originals surrendered at origin (a
   * telex release), as the buyer and seller agreed, instead of sent by courier */
  telex?: boolean;
  /** the importer: only the importer opens its files, so it is the one opening it when given */
  importer?: string;
  /** further suppliers whose goods share the shipment, each with its goods' lines in Kuwait's tariff (the owner, 6
   * November): each sends its own invoice, asked at once. Not under a credit or a collection (one beneficiary, one drawer) */
  others?: { exporter: string; codes: string[]; origin?: string }[];
  /** a brokerage the importer invited, not on Sila yet: the file goes to it once the importer signs its appointment */
  awaitingBroker?: string;
  /** the importer asks its bank to finance the goods (types.ts FINANCING), on a file paid through a credit or a
   * collection against payment */
  financing?: Financing;
  /** the importer sends the file's documents on automatically as they come in (a broker opening a file can't say so) */
  autoRelease?: boolean;
  /** the optional documents (their rules' ids) the importer asks for as it opens the file */
  asked?: string[];
  /**
   * the customs clearance left to another party, which names the brokerage: the importer's forwarder or the shipping
   * line (on Sila, or named by its e-mail), or the supplier under D terms (Shipment.clearance)
   */
  clearance?: { as: ClearanceBy; org?: string | NewParty };
};

/** Goods Kuwait prohibits can't be imported: no file opens for them, and the goods can't be corrected to them. */
function notProhibited(kw?: KwLine[]) {
  const banned = kw?.filter((l) => l.prohibited.length) ?? [];
  const by = [...new Map(banned.flatMap(barredBy).map((x) => [x.en, x])).values()];
  need(!banned.length, "prohibited", `Kuwait prohibits importing ${listIn(banned.map((l) => l.code), "en", { and: false })} (${listIn(by.map((x) => x.en), "en", { and: false })})`,
    `تحظر الكويت استيراد ${listIn(banned.map((l) => l.code), "ar", { and: false })} (${listIn(by.map((x) => x.ar), "ar", { and: false })})`);
}

/**
 * Files opened while a company's papers were a shipment's documents: they come off the files still being prepared,
 * since they are the company's account's (customs registers a company with them once). A declared file keeps what it
 * was declared with.
 */
export function papersToAccounts(st: State, _a: Actor): number {
  let n = 0;
  for (const s of st.shipments) {
    if (s.cancelled || isDeclared(s)) continue;
    const off = s.checklist.filter((i) => PAPER_TYPES.includes(i.type));
    if (!off.length) continue;
    const ids = new Set(off.map((i) => i.doc).filter((x): x is string => !!x));
    s.checklist = s.checklist.filter((i) => !PAPER_TYPES.includes(i.type));
    s.docs = s.docs.filter((d) => !ids.has(d) || st.docs[d]?.source !== "papers");
    recheck(st, s);
    n++;
  }
  return n;
}

/**
 * A new version of Kuwait's tariff is active: each file not yet declared takes it, as on a change of the document rules:
 * what its lines now call for is asked of whoever owes it, what they no longer do leaves the file, and the checks read
 * the new version. Returns how many files it changed.
 */
export function retariffFiles(st: State, _a: Actor): number {
  let n = 0;
  for (const s of st.shipments) {
    if (isClosed(s) || isDeclared(s)) continue;
    const was = JSON.stringify(s.checklist.map((i) => [i.key, i.state]));
    applyTariff(st, s);
    agenciesLeft(st, s);
    recheck(st, s);
    if (JSON.stringify(s.checklist.map((i) => [i.key, i.state])) !== was) n++;
  }
  return n;
}

/** The same content, whatever order its keys come in (a file read back from the database orders them its own way). */
const canon = (x: unknown) => JSON.stringify(x, (_k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [c]) => (a < c ? -1 : 1))) : v));
/**
 * Sila's checks on every live file run again, as the rules read now: after a release changes a rule or how it is worded,
 * a file nobody has touched since shows what the rules say today. Returns how many files changed.
 */
export function recheckFiles(st: State, _a: Actor): number {
  let n = 0;
  for (const s of st.shipments) {
    if (isDone(s)) continue;
    const was = JSON.parse(JSON.stringify({ checks: s.checks, checklist: s.checklist })) as Pick<Shipment, "checks" | "checklist">;
    // only the checks: a restart never asks anyone for anything or e-mails anyone (whoever's turn it is acts)
    recheck(st, s);
    // nothing the rules say differently: the file stays exactly as it was, so nothing is written
    if (canon({ checks: s.checks, checklist: s.checklist }) === canon(was)) { s.checks = was.checks; s.checklist = was.checklist; continue; }
    n++;
  }
  return n;
}

/** A company that registers with its papers works once they are on its account (policy: papersMissing). */
function needPapers(st: State, org: string) {
  const missing = papersMissing(st, org);
  need(!missing.length, "papers_missing", `${orgName(st, org).en} hasn't finished registering: ${listIn(missing.map((t) => DOC[t].name.en), "en", { things: true })} still to add`,
    `لم يكتمل تسجيل ${orgName(st, org).ar}: ما زال مطلوباً ${listIn(missing.map((t) => DOC[t].name.ar), "ar", { and: false })}`);
}

/** Where eBLs are off (env.ts): a bill is on paper or a sea waybill. */
const EBL_OFF = b("eBLs aren't issued in Sila yet: the bill is on paper or a sea waybill", "لا تصدر سندات الشحن الإلكترونية في صلة بعد: يكون مستند النقل سند شحن ورقياً أو مستند شحن بحرياً غير قابل للتداول");

/** The order's delivery terms as the file opens: the rule and the place the importer named, or else the place Sila
 * fills by the rule (catalog.ts openingPlace), marked so the invoice's own place or a change of carriage replaces it. */
function termsAtOpening(st: State, d: Pick<NewShipment, "incoterm" | "termsCode" | "mode" | "post">, importer: string): Pick<Shipment, "incoterm" | "termsCode" | "termsFrom" | "termsPlace"> {
  const terms = incotermOf(d.incoterm), at = terms.place ? undefined : openingPlace(d.incoterm, d.mode, d.post, st.orgs[importer]);
  if (!at) return { incoterm: d.incoterm.trim(), ...(d.termsCode ? { termsCode: d.termsCode } : {}) };
  return { incoterm: `${terms.rule} ${at.place.en}`, ...(at.locode ? { termsCode: at.locode } : {}), termsFrom: "opening", termsPlace: at.place };
}

export function createShipment(st: State, a: Actor, d: NewShipment): string {
  let id = "";
  need(eblOn() || d.billKind !== "ebl", "ebl_off", EBL_OFF.en, EBL_OFF.ar);
  const importer = d.importer ?? a.org;
  // the importer opens its own shipments: the purchase is its own. A broker invites its client to Sila, and its part on a
  // file starts once the client appoints it (the owner, 3 November, after speaking to brokers)
  need(importer === a.org && st.orgs[a.org]?.kind !== "broker", "client_opens",
    "Your client opens its own shipments: invite it to Sila, and it names you as its broker", "يفتح عميلكم شحناته بنفسه: ادعوه إلى صلة ليسمّيكم مخلّصاً له");
  // registering is finished once the company's papers are on its account: the importer's, and a broker's opening it
  needPapers(st, importer);
  if (importer !== a.org) needPapers(st, a.org);
  // a file goes to a broker the importer appointed (or to the broker opening it); one the importer gives it waits for
  // the broker's answer, as each shipment is the broker's to accept or decline
  const asking = !!d.broker && d.broker !== a.org && importer === a.org && engaged(st, importer, d.broker);
  need(!d.broker || inForce(st, importer, d.broker), "broker_not_appointed",
    "Appoint the broker before giving it a file", "فوّضوا المخلّص قبل أن تسلّموه ملفاً");
  need(!d.awaitingBroker || (!d.broker && st.mandates.some((m) => m.importer === importer && m.broker === d.awaitingBroker && (m.state === "pending" || m.state === "requested"))), "not_invited",
    "Invite or appoint the brokerage before a file waits for it", "ادعوا مكتب التخليص أو فوّضه قبل أن ينتظره ملف");
  // the supplier is the importer's to name: a broker opening a file for a client leaves it to the client (nameSupplier)
  need(actsAsImporter(st, { importer }, a) || !d.exporter, "client_names_supplier", "The client names its own supplier", "يسمّي العميل مورّده بنفسه");
  // the supplier and the forwarder are companies of their kind in the importer's world, as the screens offer them
  need(importer !== a.org || (!!d.exporter && nameable(st, d.exporter, "exporter")), "not_a_supplier", "Pick the supplier from your list, or invite it by its e-mail", "اختاروا المورد من قائمتكم، أو ادعوه ببريده الإلكتروني");
  need(!d.forwarder || nameable(st, d.forwarder, "forwarder"), "not_a_forwarder", "Pick the forwarder from the list, or name it by its e-mail", "اختاروا وكيل الشحن من القائمة، أو اذكروه ببريده الإلكتروني");
  need(datesInOrder(d.etd, d.eta), "dates_order", "The goods arrive after they leave: the arrival date is after the departure", "تصل البضاعة بعد مغادرتها: تاريخ الوصول بعد تاريخ المغادرة");
  // what the goods are is what Kuwait's tariff says about their lines: their name, their kind, the approvals they need
  const others = d.others ?? [];
  need(!others.length || ["open", "advance", "ncv"].includes(d.payment ?? ""), "not_now", "Goods from several suppliers go on a file paid on open account, in advance or of no commercial value: under a credit or a collection, one supplier",
    "تكون بضاعة عدة موردين في ملف يُدفع بالحساب المفتوح أو مقدماً أو دون قيمة تجارية: وفي الاعتماد أو التحصيل مورد واحد");
  need(others.every((o) => o.codes.length && !!o.exporter && o.exporter !== d.exporter && nameable(st, o.exporter, "exporter")) && new Set(others.map((o) => o.exporter)).size === others.length,
    "not_a_supplier", "Name each other supplier once, from your list or invited by its e-mail, with its goods", "سمّوا كل مورد آخر مرة واحدة، من قائمتكم أو بدعوته ببريده، مع بضاعته");
  // (where each one's goods are made: its own country, unless it is a GCC or Arab one, whose origin is a duty-free claim
  // the importer states, as for the first supplier)
  const madeIn = (o: { exporter: string; origin?: string }) => o.origin || st.orgs[o.exporter]?.country || d.country;
  need(others.every((o) => !!o.origin || originGroup(st.orgs[o.exporter]?.country ?? "") === "other"), "origin_needed",
    "Say where each other supplier's goods are made: a GCC or Arab origin is a duty-free claim", "اذكروا أين تُصنع بضاعة كل مورد آخر: فالمنشأ الخليجي أو العربي مطالبة بالإعفاء من الرسوم");
  const barredOther = others.map((o) => barredOrigin(madeIn(o))).find(Boolean);
  need(!barredOther, "prohibited", `${barredOther?.what.en} (${barredOther ? citeText(barredOther.cite).en : ""})`, `${barredOther?.what.ar} (${barredOther ? citeText(barredOther.cite).ar : ""})`);
  const kw = tariffLines(d.lines ?? [...(d.codes ?? []), ...others.flatMap((o) => o.codes)].map((hs) => ({ hs })));
  need(!!kw || !tariffReady(), "goods_from_tariff", "Pick the goods from Kuwait's customs tariff, line by line", "اختاروا البضاعة من التعرفة الجمركية الكويتية، بنداً بنداً");
  notProhibited(kw);
  // nor goods of an origin the law bars outright (the boycott law): the importer states the origin as it opens the file
  const barred = barredOrigin(d.country);
  need(!barred, "prohibited", `${barred?.what.en} (${barred ? citeText(barred.cite).en : ""})`, `${barred?.what.ar} (${barred ? citeText(barred.cite).ar : ""})`);
  const goods = kw ? goodsName(kw) : d.goods ?? { en: "", ar: "" };
  // where the goods leave from is a place of UN/LOCODE's, in the country they leave
  const at = d.locode ? placeOf(d.locode) : undefined;
  need(!d.locode || !!at, "place_from_list", "Pick where the goods leave from in UN/LOCODE's list of places", "اختاروا مكان مغادرة البضاعة من قائمة الأماكن الدولية (UN/LOCODE)");
  need(!d.locode || d.locode.slice(0, 2) === (d.from ?? d.country), "place_country", "That place isn't in the country the goods leave from", "هذا المكان ليس في البلد الذي تغادر منه البضاعة");
  // the delivery terms are one of Incoterms 2020's rules; their named place, when given from the list, is one of its places
  need(!!incotermOf(d.incoterm).rule, "incoterm_rule", "Name one of the Incoterms 2020 rules, then its place", "اذكروا أحد شروط إنكوترمز 2020 ثم مكانه");
  // under C and D terms the seller contracts the carriage: its forwarder is the seller's to name, on its link
  need(!d.forwarder || !sellerCarries(d.incoterm), "seller_books", "Under these terms the seller books the carriage and names its forwarder", "بموجب هذه الشروط يحجز البائع النقل ويسمّي وكيل الشحن");
  need(!d.termsCode || placeCheck(d.termsCode) !== null, "place_from_list", "Pick the delivery terms' place in UN/LOCODE's list of places", "اختاروا مكان شرط التسليم من قائمة الأماكن الدولية (UN/LOCODE)");
  need(!d.billKind || d.mode === "sea", "not_by_sea", "Only a shipment by sea has a bill of lading", "لا سند شحن إلا للشحن البحري");
  // bulk on a chartered vessel travels under a charter party bill of lading, on paper (UCP 600 Art. 22)
  // one multimodal bill from origin: by sea to a GCC port, then by road (UCP 600 Art. 19)
  need(!d.multimodal || d.mode === "land", "multimodal_road", "A multimodal bill of lading carries the goods by sea to a GCC port and on by road: the file arrives by road", "تنقل سند الشحن متعدد الوسائط البضاعة بحراً إلى ميناء خليجي ثم براً: يصل الملف براً");
  need(!d.bulk || (d.mode === "sea" && (d.billKind ?? "paper") === "paper"), "bulk_paper", "Bulk on a chartered vessel goes by sea, under a charter party bill of lading on paper", "تُنقل البضاعة السائبة على سفينة مستأجرة بحراً، بسند شحن ورقي صادر بموجب مشارطة إيجار");
  // a telex release surrenders the originals at origin: for a paper bill no bank holds title through
  need(!d.telex || (d.mode === "sea" && (d.billKind ?? "paper") === "paper" && d.payment !== "lc" && d.payment !== "cad"), "telex_banks",
    "A telex release is for a paper bill of lading no bank holds title through: not under a letter of credit or a collection", "الإفراج البرقي لسند شحن ورقي لا يحمله بنك: لا بموجب اعتماد مستندي أو تحصيل");
  // the post is one the goods can arrive at: a port by sea, the airport by air, and by land the border facing the
  // neighbour the truck comes from (Saudi Arabia at Nuwaiseeb and Salmi, Iraq at Abdali)
  const post = POSTS[d.post], from = d.from ?? d.country;
  need(!post || post.mode === d.mode, "post_mode", "That post doesn't take goods arriving that way: pick one for how they travel", "لا يستقبل هذا المنفذ البضاعة الواصلة بهذه الطريقة: اختاروا منفذاً يناسب وسيلة النقل");
  need(!post?.faces || !Object.values(POSTS).some((x) => x.faces === from) || post.faces === from, "post_border", "Goods by road from there come in at another border", "تدخل البضاعة براً من هناك من منفذ آخر");
  // the customs clearance left to another party, which names the brokerage (its appointment stays the importer's to
  // sign): the importer's forwarder, whatever the delivery terms; the shipping line or its agent selling door delivery,
  // by sea; or the supplier delivering under D terms through its forwarder's agent here
  const arranging = d.clearance;
  need(!arranging || actsAsImporter(st, { importer }, a), "importer_arranges", "Only the importer leaves the clearance to another party", "لا يترك التخليصَ لطرف آخر إلا المستورد");
  need(!arranging || (!d.broker && !d.awaitingBroker), "has_broker", "The shipment has its broker: the clearance isn't left to another party", "للشحنة مخلّصها: لا يُترك التخليص لطرف آخر");
  const arranger = arranging ? arrangerOf(st, a, arranging, { exporter: d.exporter, incoterm: d.incoterm, mode: d.mode }) : undefined;
  // a further shipment under a letter of credit already on another of the importer's files, to this supplier, that
  // allows partial shipments and hasn't expired (UCP 600 Art. 31 a, 6 d)
  const drawn = d.credit ? creditsToDraw(st, importer, d.exporter ?? "").find((x) => x.file === d.credit) : undefined;
  need(!d.credit || (d.payment === "lc" && importer === a.org && !!drawn), "no_credit_to_draw",
    "Pick a letter of credit on one of your files to this supplier that allows partial shipments and hasn't expired",
    "اختاروا اعتماداً مستندياً على أحد ملفاتكم لهذا المورد يجيز الشحن الجزئي ولم تنتهِ صلاحيته");
  // the server numbers files from a sequence; the demo counts its own
  id = fileRef() ?? "";
  if (!id) {
    const num = 417 + st.shipments.filter((s) => s.createdBy === a.org && s.createdAt > st.seededAt).length;
    id = `SF-26-0${num}`;
    while (st.shipments.some((s) => s.id === id)) id = `SF-26-0${Math.floor(Math.random() * 900 + 100)}`;
  }
  const s: Shipment = {
    id, goods, category: kw ? goodsOf(kw) : d.category ?? "general", mode: d.mode, origin: { country: d.country, ...(at ? { place: { en: at.name, ar: at.name }, locode: at.code } : {}), ...(d.from && d.from !== d.country ? { from: d.from } : {}),
      ...(d.from && d.from !== d.country && (d.freeZone || (!!d.exporter && !!st.orgs[d.exporter]?.freeZone && st.orgs[d.exporter].country === d.from)) ? { freeZone: true as const } : {}) }, post: d.post,
    ...(d.etd ? { etd: d.etd } : {}), ...(d.eta ? { eta: d.eta } : {}),
    importer, exporter: d.exporter ?? "", forwarder: d.forwarder, broker: asking ? undefined : d.broker, ...(d.awaitingBroker ? { awaitingBroker: d.awaitingBroker } : {}), currency: d.currency, ...termsAtOpening(st, d, importer), payment: d.payment, ...(d.payment === "cad" ? { collection: d.collection ?? "dp" } : {}), ...(d.billKind ? { billKind: d.billKind } : {}),
    // (each further supplier's goods stand in for its invoice too, under that invoice's number: addInvoice numbers them so)
    lines: [...(d.lines ?? (d.codes?.length ? standInLines(id, goods, d.country, d.codes, d.value) : [])),
      ...others.flatMap((o, k) => standInLines(id, goods, madeIn(o), o.codes).map((l) => ({ ...l, part: k + 2 })))],
    refs: { ...(d.invoice ? { invoice: d.invoice } : {}), ...(d.mode === "sea" ? { bl: d.transportRef } : d.mode === "air" ? { awb: d.transportRef } : { cmr: d.transportRef }) },
    checklist: [], docs: [], checks: [], declaration: { state: "not_ready" }, customs: { shared: false, questions: [], notes: [], views: [] },
    events: [], createdAt: now(), createdBy: a.org,
    ...(d.autoRelease && importer === a.org ? { autoRelease: { by: a.person, at: now() } } : {}),
    ...(d.telex ? { originals: { how: "telex" as const } } : {}),
    // (opened once the goods had left: the deal and its payment are behind it)
    ...((d.etd && kwDay(d.etd) < kwDay(now())) || arrivalCome(d.eta, now()) ? { shippedAtOpening: true as const } : {}),
    ...(d.financing && importer === a.org && (d.payment === "lc" || (d.payment === "cad" && d.collection !== "da")) ? { financing: { kind: d.financing, at: now(), by: a.person } } : {}),
    ...(d.bulk && d.mode === "sea" ? { bulk: true as const } : {}),
    ...(d.multimodal && d.mode === "land" ? { multimodal: true as const } : {}),
    // only documents that are optional and apply to these goods stay asked for
    ...(d.asked?.length ? { asked: [...new Set(d.asked)].filter((r) => st.rules.some((x) => x.id === r && x.optional)) } : {}),
    ...(arranger ? { clearance: { by: arranger, as: arranging!.as, at: now() } } : {}),
    ...(drawn ? { drawnUnder: { file: drawn.file, ref: drawn.ref } } : {}),
  };
  if (kw) nameFileGoods(s, kw);
  const agent = agentAtOpening(d.mode, d.forwarder, d.forwarder ? st.orgs[d.forwarder]?.country : undefined);
  if (agent) s.agent = agent;
  s.checklist = buildChecklist(s, rulesAt(st));
  // (the packing list waits for the commercial invoice, which decides it, unless owed whatever it gives: repack)
  applyInvoice(st, s, [...s.checklist]);
  paymentDates(st, s);
  if (s.asked) { s.asked = s.asked.filter((r) => s.checklist.some((i) => i.rule === r)); if (!s.asked.length) delete s.asked; }
  addEvent(s, now(), b("Shipment file opened, with its list of documents", "فُتح ملف الشحنة مع قائمة مستنداته"), nameOf(st, a));
  // the file's appointment item holds the importer's appointment of its broker in force once the broker takes the file
  // (attachAppointment): one signature covers every shipment given to that broker
  if (d.share && s.broker) shareOpened(st, s, a);
  // the broker hasn't accepted yet: the file goes to customs with it, as the importer consented now; with the clearance
  // left to another party, once the broker it names takes the file (no signature then for one the importer appointed
  // already, which would have carried the answer: the owner, 7 November)
  else if (d.share && (d.awaitingBroker || asking || arranger)) s.customs.shareOnAccept = true;
  // (asked with its broker named, or the party to name one, and said no)
  else if (!d.share && (s.broker || d.awaitingBroker || asking || arranger)) s.customs.declined = true;
  st.shipments.unshift(s);
  if (asking) askBroker(st, a, s, d.broker!);
  recheck(st, s);
  // drawn under a credit already on another file: the file takes the importer's copy of it, with the bank that issued
  // it, and the supplier is asked at once for what it ships and presents under it (applyCredit)
  if (drawn) {
    const o = ship(st, drawn.file), k = creditDoc(st, o)!, lc = s.checklist.find((i) => i.type === "LC" && i.owner === importer);
    // (the bank that issued it works this file from its own space, as on the first: and is asked for the financing
    // chosen with this file, which it decides for this shipment)
    if (o.bank) { s.bank = o.bank; spaceFor(st, s, importer, o.bank); }
    addEvent(s, now(), b(`A further shipment under letter of credit ${drawn.ref}, first drawn on ${o.id}`, `شحنة أخرى بموجب الاعتماد ${drawn.ref}، الذي سُحب أولاً على ${o.id}`), nameOf(st, a), "banks");
    if (lc && k.file) submitDocument(st, a, id, lc.key, k.file, "member", undefined, creditEntered(k));
    if (s.bank && s.financing) financingAsked(st, s, a);
  }
  // each further supplier: its invoice (and what goes with it) on the file, asked of it at once, with the certificates
  // only its goods call for; the first supplier is asked for its own after
  for (const o of others) addInvoice(st, a, id, o.exporter);
  if (s.exporter) askSupplier(st, s, a);
  if (!s.exporter) addEvent(s, now(), b(`Waiting for ${orgName(st, importer).en} to name its supplier`, `بانتظار أن يسمّي المستورد ${orgName(st, importer).ar} مورّده`), nameOf(st, a));
  if (s.clearance) clearanceAsked(st, s, a);
  const underCredit = s.payment === "lc" && !fabricating();
  // (paid in advance, on a file opened once the goods had shipped: paid already, nothing waits for it)
  const inAdvance = s.payment === "advance" && !fabricating() && !s.shippedAtOpening;
  // the forwarder gets its own request for the transport document (and, by sea, the arrival notice and delivery order);
  // under a credit, once the credit is in, as the credit sets what it issues (askUnderCredit); paid in advance, once the
  // seller has the money (confirmPayment); otherwise once the seller's proforma is in (askAfterProforma)
  if (d.forwarder && !underCredit && !inAdvance && !(proformaPending(s) && !fabricating())) {
    askForwarder(st, s, a.org);
  }
  // (the file given to a broker at once: one only asked hears of it in the ask, and gets it once it accepts)
  if (s.broker && s.broker !== a.org) notify(st, "broker", s.broker, b(`New file from ${orgName(st, a.org).en}`, `ملف جديد من ${orgName(st, a.org).ar}`), b(`${id} · ${goods.en}`, `${id} · ${goods.ar}`), `/broker/file/?id=${id}`, { mail: "new_file" });
  if (importer !== a.org) notify(st, "trade", importer, b(`${orgName(st, a.org).en} opened a file for you: name your supplier`, `فتح ${orgName(st, a.org).ar} ملفاً لكم: سمّوا مورّدكم`), b(`${id} · ${goods.en}`, `${id} · ${goods.ar}`), `/trade/shipment/?id=${id}`, { mail: "new_file" });
  audit(st, a, wsOf(st, a.org), b(`Opened ${id}${importer !== a.org ? ` for ${orgName(st, importer).en}` : ""}`, `فتح الملف ${id}${importer !== a.org ? ` ${arFor(orgName(st, importer).ar)}` : ""}`));
  return id;
}

/** What a credit on another file states, as the importer enters its copy of it on a further shipment under it. */
const creditEntered = (k: Doc): Entered => ({
  number: k.number, date: k.date, ...(k.currency ? { currency: k.currency } : {}), ...(k.total !== undefined ? { total: k.total } : {}),
  ...(k.issuingBody ? { issuingBody: k.issuingBody.en } : {}), ...(k.latestShipment ? { latestShipment: k.latestShipment } : {}), ...(k.validUntil ? { validUntil: k.validUntil } : {}),
  ...(k.calls?.length ? { calls: k.calls } : {}), ...(k.availableWith ? { availableWith: k.availableWith } : {}), ...(k.rules ? { rules: k.rules } : {}),
  ...(k.presentationDays !== undefined ? { presentationDays: k.presentationDays } : {}), ...(k.tolerance !== undefined ? { tolerance: k.tolerance } : {}),
  ...(k.cover !== undefined ? { cover: k.cover } : {}), ...(k.partials ? { partials: k.partials } : {}), ...(k.consigneeAsked ? { consigneeAsked: k.consigneeAsked } : {}),
});

/**
 * The supplier's request: under a letter of credit its proforma comes first (the importer applies for the credit with
 * it); the rest is asked once the credit is in, from a bank Sila confirmed, as what it ships and presents follows the
 * credit's terms (applyCredit asks it then). Paid in advance, the proforma comes first too, with the product's own papers
 * the buyer checks before paying; the rest once the seller confirms the money reached it (confirmPayment asks it then).
 */
function askSupplier(st: State, s: Shipment, a: Actor) {
  // (a further shipment under a credit already in: asked for everything as it came in, askUnderCredit)
  if (s.payment === "lc" && creditConfirmed(st, s)) return;
  const underCredit = s.payment === "lc" && !fabricating();
  const inAdvance = s.payment === "advance" && !fabricating() && !s.shippedAtOpening;
  // by collection or on open account the proforma comes first too: the rest follows it (askAfterProforma)
  const dealFirst = proformaPending(s) && !fabricating();
  // (the order comes first: the supplier reads it, and is asked for its proforma once it accepts it)
  const sup = orgName(st, s.exporter), ordered = orderAwaited(s);
  const head = ordered ? b(`${sup.en} is sent the order; once it accepts it, it is asked for its proforma invoice`, `أُرسل الطلب إلى ${sup.ar}، وبعد قبوله تُطلب منه فاتورته المبدئية`)
    : b(`${sup.en} is asked for its proforma invoice now`, `طُلبت من ${sup.ar} فاتورته المبدئية الآن`);
  if (underCredit) addEvent(s, now(), b(`${head.en}, and for its other documents once the letter of credit is in`, `${head.ar}، وتُطلب مستنداته الأخرى بعد ورود الاعتماد المستندي`), nameOf(st, a));
  if (inAdvance) addEvent(s, now(), b(`${head.en}, and for its shipping documents once it confirms the payment reached it`, `${head.ar}، وتُطلب مستندات الشحن بعد أن يؤكّد وصول الدفعة إليه`), nameOf(st, a));
  if (dealFirst) addEvent(s, now(), s.payment === "cad"
    ? b(`${head.en}, and for its shipping documents and its collection instruction once it is in`, `${head.ar}، وتُطلب مستندات الشحن وتعليمات التحصيل بعد ورودها`)
    : b(`${head.en}, and for its shipping documents once it is in`, `${head.ar}، وتُطلب مستندات الشحن بعد ورودها`), nameOf(st, a));
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && (!underCredit || i.type === "PROFORMA") && (!inAdvance || BEFORE_PAYMENT.includes(i.type)) && (!dealFirst || i.type === "PROFORMA")).map((i) => i.key);
  if (!owed.length) return;
  requestOf(st, s, s.exporter, s.importer, owed);
  if (ordered) { orderSent(st, s); return; }
  notify(st, "trade", s.exporter, owed.length === 1 && (underCredit || inAdvance || dealFirst) ? b(`${orgName(st, s.importer).en} needs your proforma invoice`, `${orgName(st, s.importer).ar} تطلب فاتورتكم المبدئية`) : b(`${orgName(st, s.importer).en} needs ${owed.length} documents`, `${orgName(st, s.importer).ar} تطلب ${arDocsOf(owed.length, true)}`), fileLine(s), `/trade/shipment/?id=${s.id}`, { mail: "documents_asked", asks: owed });
}

/**
 * By collection or on open account, the seller's proforma is in: the deal stands, so it is asked now for its shipping
 * documents, and under a collection for its collection instruction to the importer's bank, which they go with (URC 522
 * Art. 4); the importer's forwarder, under E and F terms, books the carriage now and issues its transport document.
 */
/** What the seller has to send once its proforma is in, by when: before the goods ship, and its transport document,
 * issued at loading, before they arrive. It read "3 documents to send, before the goods ship" with the CMR among them
 * (run L9 on Test, 11 November; D464). */
export function owedWhen(s: Pick<Shipment, "checklist">, keys: string[]): Bi {
  const items = s.checklist.filter((i) => keys.includes(i.key)), first = items.filter((i) => i.due === "before_shipping").length, later = items.length - first;
  const n = items.length, docs = (k: number) => `${k} document${k > 1 ? "s" : ""}`;
  if (!later) return b(`${docs(n)} to send, before the goods ship.`, `${arDocsOf(n, true)} للإرسال قبل شحن البضاعة.`);
  if (!first) return b(`${docs(n)} to send, before the goods arrive.`, `${arDocsOf(n, true)} للإرسال قبل وصول البضاعة.`);
  return b(`${docs(n)} to send: ${first} before the goods ship, and ${later} before they arrive.`, `${arDocsOf(n, true)} للإرسال: ${arDocs(first)} قبل شحن البضاعة، و${arDocs(later)} قبل وصولها.`);
}
function askAfterProforma(st: State, s: Shipment) {
  const seller = orgName(st, s.exporter), imp = orgName(st, s.importer);
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && i.type !== "PROFORMA").map((i) => i.key);
  if (owed.length && st.orgs[s.exporter]) {
    askOwner(st, s, s.exporter, owed, s.importer);
    const bank = s.bank ? orgName(st, s.bank) : undefined;
    notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${imp.en} has your proforma`, `وصلت فاتورتكم المبدئية إلى ${imp.ar}`)),
      s.payment === "cad" ? bank
        ? b(`${owed.length} document${owed.length > 1 ? "s" : ""} to send, with your collection instruction to ${bank.en}: they go to it for collection.`, `${arDocsOf(owed.length, true)} للإرسال، مع تعليمات التحصيل إلى ${bank.ar}: تُرسل إليه للتحصيل.`)
        : b(`${owed.length} document${owed.length > 1 ? "s" : ""} to send. Your collection instruction follows once ${imp.en} names its bank: they go to it for collection.`, `${arDocsOf(owed.length, true)} للإرسال. وتأتي تعليمات التحصيل بعد أن يسمّي المستورد ${imp.ar} بنكه: تُرسل إليه للتحصيل.`)
        : owedWhen(s, owed),
      // (its e-mail says "Upload what is asked above": the documents are what is above, manual run 2, 15 November)
      fileHref(wsOf(st, s.exporter), s.id), { mail: "documents_asked", asks: owed });
  }
  askForwarder(st, s);
  addEvent(s, now(), b(`${seller.en}'s proforma invoice is in: it is asked now for its shipping documents${s.payment === "cad" ? " and its collection instruction" : ""}`, `وردت الفاتورة المبدئية من ${seller.ar}: تُطلب منها الآن مستندات الشحن${s.payment === "cad" ? " وتعليمات التحصيل" : ""}`), b("Sila", "صلة"));
}

/**
 * The importer names its supplier on a file its broker opened for it: the supplier is the importer's counterparty, so
 * the importer names it (from the suppliers it has shipped with, or a new one by its e-mail) and the request goes from it.
 */
export function nameSupplier(st: State, a: Actor, shipId: string, pick: string | NewParty) {
  const s = ship(st, shipId);
  need(actsAsImporter(st, s, a), "client_names_supplier", "The client names its own supplier", "يسمّي العميل مورّده بنفسه");
  need(!s.exporter && !s.cancelled, "has_supplier", "This file has its supplier: correct the details to change it", "لهذا الملف مورّده: صحّحوا التفاصيل لتغييره");
  const id = typeof pick === "string" ? (nameable(st, pick, "exporter") ? pick : undefined)
    : pick.name.trim() && pick.email.includes("@") && pick.country ? inviteOrg(st, a, pick.name.trim(), pick.country, pick.email.trim()) : undefined;
  need(id && id !== a.org, "not_a_supplier", "Pick the supplier from your list, or invite it by its e-mail", "اختاروا المورد من قائمتكم، أو ادعوه ببريده الإلكتروني");
  // what the supplier sends (and, with no forwarder, the transport document) is now its own
  swapParty(st, s, "", id);
  s.exporter = id;
  addEvent(s, now(), b(`${orgName(st, id).en} named as the supplier`, `سُمّي ${orgName(st, id).ar} مورّداً`), nameOf(st, a));
  askSupplier(st, s, a);
  recheck(st, s);
  tellParties(st, s, [a.org, id], fileTitle(s, b(`Supplier: ${orgName(st, id).en}`, `المورد: ${orgName(st, id).ar}`)), b(`Named by ${orgName(st, a.org).en}; its request is sent`, `سمّاه ${subjAr(st, s, a.org)}، وأُرسل إليه الطلب`));
}

/**
 * Submit a document into a checklist slot: Sila reads it, fingerprints it, the sender signs it, and the checks run.
 * In the prototype the "file" is generated from the shipment's goods; the demo flaws stay until corrected.
 */
/**
 * What the sender confirms as the document is read: on a transport document the sailing dates and the agent at the
 * arrival port.
 */
export type Confirmed = {
  dates?: { etd: string; eta?: string }; agent?: string | NewParty;
  /** by sea: the container numbers on the bill of lading (none for a shared container) */
  containers?: string;
  /** a paper bill: how many originals the carrier issued (how they travel is the file's: engine.ts originalsHow) */
  originals?: { issued?: number };
};

/**
 * What the sender states about the document, typed from the document itself (live mode, until a reader clears the
 * bar for the type: docs/adr/0007). It replaces what Sila would otherwise take from the file.
 */
export type Entered = Partial<Pick<Doc,
  | "number" | "date" | "currency" | "incoterm" | "total" | "packages" | "grossKg" | "netKg" | "vessel" | "voyage" | "flight" | "plate" | "container"
  | "validUntil" | "issuedIn" | "form" | "lines" | "consignee" | "covers" | "legalised" | "dutyPaid" | "entitlement" | "partial" | "holder" | "producer" | "producerName" | "verifyRef" | "produced" | "body"
  | "inspectedAt" | "ter" | "gcc" | "basis" | "latestShipment" | "creditBy" | "freeUntil" | "calls" | "creditRef" | "buyerName" | "premium" | "effective" | "cover" | "availableWith" | "rules" | "presentationDays" | "tolerance" | "marks"
  | "payBank" | "payBic" | "payAccount" | "partials" | "consigneeAsked" | "charterParty" | "afterImport">> & {
  /** the authority, chamber, carrier or body named on the document as its issuer */
  issuingBody?: string;
  /** the ports or places of loading and discharge: picked from UN/LOCODE's list (the codes), or as the document words them */
  pol?: string; pod?: string; polCode?: string; podCode?: string;
  /** a new version of a letter of credit: the bank's amendment number (none: it corrects the upload) */
  amendment?: string;
};
/** Whether two versions of a document say the same: everything entered from it, leaving out what each sending stamps
 * (its id, time, version, sender, file and fingerprint). */
const STAMPED = new Set(["id", "at", "version", "supersedes", "person", "fingerprint", "file", "source", "submittedBy", "replacedBy"]);
const stable = (v: unknown): unknown => (Array.isArray(v) ? v.map(stable) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable((v as Record<string, unknown>)[k])])) : v);
function sameEntries(x: Doc, y: Doc) {
  const said = (d: Doc) => JSON.stringify(stable(Object.fromEntries(Object.entries(d).filter(([k, v]) => !STAMPED.has(k) && v !== undefined))));
  return said(x) === said(y);
}

/** What any document's entry must be, before the form's own fields: not dated after today, an Incoterm that is one of
 * the rules. Each refused under its own code, from applyEntered and before the form's rule (formStated). */
function enteredSound(e: Entered) {
  // a document isn't dated after today (a day's grace for an issuer whose day is ahead of Kuwait's)
  // (the demo's made-up papers date themselves from the file's dates, which may be ahead)
  // (Kuwait's calendar days, as the sender's form counts them: not hours, which refused a document dated tomorrow at night)
  need(fabricating() || !e.date || kwDay(e.date) <= kwDay(new Date(clock() + DAY).toISOString()), "dated_ahead", "The document is dated after today: correct the date to sign it", "تاريخ المستند بعد اليوم: صحّحوا التاريخ لتوقيعه");
  // an incoterm is one of Incoterms 2020's rules with its place
  need(!e.incoterm?.trim() || !!incotermOf(e.incoterm).rule, "incoterm_rule", "Name one of the Incoterms 2020 rules, then its place", "اذكر أحد شروط إنكوترمز 2020 ثم مكانه");
}

function applyEntered(doc: Doc, e?: Entered) {
  if (!e) return;
  enteredSound(e);
  const { issuingBody, pol, pod, polCode, podCode, amendment: _amendment, ...rest } = e;
  for (const [k, v] of Object.entries(rest)) if (v !== undefined && v !== "") (doc as Record<string, unknown>)[k] = typeof v === "string" ? v.trim() : v;
  const bi = (x?: string) => (x?.trim() ? { en: x.trim(), ar: x.trim() } : undefined);
  if (bi(issuingBody)) doc.issuingBody = bi(issuingBody);
  if (bi(pol)) doc.pol = bi(pol);
  if (bi(pod)) doc.pod = bi(pod);
  // a port picked from UN/LOCODE's list is named as the list names it, whatever name came with it
  for (const [code, k] of [[polCode, "pol"], [podCode, "pod"]] as const) {
    if (!code) continue;
    const at = placeOn(code, (DOC_GROUPS.air as DocType[]).includes(doc.type));
    need(at !== null, "place_from_list", "Pick the ports from UN/LOCODE's list of places", "اختاروا الموانئ من قائمة الأماكن الدولية (UN/LOCODE)");
    if (at) doc[k] = { en: at.name, ar: at.name };
    doc[k === "pol" ? "polCode" : "podCode"] = code;
  }
  if (doc.lines?.length) {
    // what a document's lines add up to, where the sender didn't give the totals
    const sum = (k: "value" | "packages" | "grossKg" | "netKg") => Math.round(doc.lines!.reduce((n, l) => n + (Number(l[k]) || 0), 0) * 1000) / 1000;
    if (doc.total === undefined && (doc.type === "INV" || doc.type === "PROFORMA")) doc.total = sum("value");
    doc.packages ??= sum("packages"); doc.grossKg ??= sum("grossKg"); doc.netKg ??= sum("netKg");
  }
}

/** The shipping agent's one request: whatever it still owes on the file (the delivery order). */
function askAgent(st: State, s: Shipment, from: string, by = from) {
  if (!s.agent || !st.orgs[s.agent]) return;
  const keys = s.checklist.filter((i) => i.owner === s.agent && isOpen(i)).map((i) => i.key);
  if (!keys.length) return;
  const open = st.requests.find((r) => r.shipment === s.id && r.to === s.agent && r.state === "open" && !r.until);
  if (open) { askMore(open, keys); return; }
  requestOf(st, s, s.agent, from, keys);
  // told once, when it is asked: the delivery order is issued into the file when the goods arrive (once they are in,
  // once its charges are paid)
  const when = s.eta ? b(` (arriving ${fmtDate(s.eta, "en")})`, ` (الوصول ${fmtDate(s.eta, "ar")})`) : b("", "");
  const as = agentOf(st, s);
  notify(st, wsOf(st, s.agent), s.agent, b(`${orgName(st, by).en} names you as ${as.en}`, `سمّتكم ${orgName(st, by).ar} بصفة ${as.ar}`),
    hasArrived(s) ? b("The goods are in: issue the delivery order into this file once its charges are paid", "وصلت البضاعة: أصدروا إذن التسليم في هذا الملف بعد دفع رسومه")
      : b(`Issue the delivery order into this file when the goods arrive${when.en}`, `أصدروا إذن التسليم في هذا الملف عند وصول البضاعة${when.ar}`), fileHref(wsOf(st, s.agent), s.id), { mail: "documents_asked", asks: keys });
}

/**
 * The importer or its broker asks the agent at arrival for the delivery order: the line on the file, or another agent by
 * its company and e-mail. The agent gets its own request for it (and the one asked before stops being asked).
 */
export function askForOrder(st: State, a: Actor, shipId: string, agent: string | NewParty) {
  const s = ship(st, shipId);
  need(canAskForOrder(s, a), "not_yours", "The importer or its broker asks for the delivery order while it is still to come", "يطلب المستورد أو مخلّصه إذن التسليم ما دام لم يصدر بعد");
  const next = partyFor(st, agent, "carrier", s.mode);
  need(next && next !== a.org && (st.orgs[next].kind === "carrier" || next === s.forwarder), "no_agent", "Name the agent at arrival: one on Sila, or its company and e-mail", "سمّوا الوكيل عند الوصول: جهة على صلة، أو اسم شركته وبريده");
  moveAgent(st, s, next, a.org);
  addEvent(s, now(), b(`Delivery order asked of ${orgName(st, next).en}`, `طُلب إذن التسليم من ${orgName(st, next).ar}`), nameOf(st, a));
}

/** The agent at arrival, named as the file's mode has it, without the article: "shipping agent", "airline's cargo agent". */
const lowerAgent = (m: Mode) => { const n = AGENT_NAME[hasAgent(m) ? m : "sea"]; return b(n.en.replace(/^the /, ""), n.ar); };

/** A checklist item the shipping agent issues (the delivery order). */
const agentItem = (st: Pick<State, "rules">, i: ChecklistItem) => st.rules.find((r) => r.id === i.rule)?.owner === "agent";

/**
 * Another agent at arrival: what the agent issues and isn't in yet goes to `next`, the old agent's link stops asking for
 * it, and `next` gets its own request (the delivery order, once the goods arrive).
 */
function moveAgent(st: State, s: Shipment, next: string, from: string, by = from) {
  if (next === s.agent) return;
  const old = s.agent;
  for (const i of s.checklist) if (isOpen(i) && !i.doc && agentItem(st, i)) i.owner = next;
  if (old) for (const r of st.requests) if (r.shipment === s.id && r.to === old && r.state === "open") {
    r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === old);
    if (!r.keys.length) r.state = "done";
  }
  s.agent = next;
  askAgent(st, s, from, by);
}

/** The documents that carry the goods' sailing: their sender gives the departure and the expected arrival. */

/** The transport document's port of loading is where the goods leave from, where the file didn't know it yet: the
 * country they leave from is the port's (a seller in one country shipping from another's port). A new country changes
 * what the file needs: foreign goods leaving from another GCC country entered the customs union there (M-ENTRY-GCC). */
function loadedAt(st: State, s: Shipment, pol?: Bi, code?: string) {
  if (s.origin.place || !pol?.en.trim()) return;
  s.origin.place = pol;
  const was = s.origin.from;
  if (code) {
    s.origin.locode = code;
    const cc = code.slice(0, 2).toUpperCase();
    if (cc === s.origin.country) delete s.origin.from; else s.origin.from = cc;
  }
  // (a free zone was said of the country the file named: loaded in another, it doesn't hold)
  if (s.origin.from !== was) delete s.origin.freeZone;
  addEvent(s, now(), b(`Leaves from ${pol.en}, as the transport document says`, `تغادر من ${pol.ar} كما في مستند النقل`), b("Sila", "صلة"));
  if (s.origin.from === was) return;
  const moved = recarry(st, s);
  for (const it of moved.added) addEvent(s, now(), b(`Added for where the goods leave from: ${it.label.en}`, `أُضيف لمكان مغادرة البضاعة: ${it.label.ar}`), b("Sila", "صلة"));
  for (const it of moved.dropped) addEvent(s, now(), b(`No longer needed for where the goods leave from: ${it.label.en}`, `لم يعد مطلوباً لمكان مغادرة البضاعة: ${it.label.ar}`), b("Sila", "صلة"));
  if (moved.added.length || moved.dropped.length) requestsFollow(st, s, s.importer, moved);
}

export function submitDocument(st: State, a: Actor, shipId: string, key: string, file?: DocFile, via: "member" | "link" = "member", confirmed?: Confirmed, entered?: Entered) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", "There is no such document on the file's checklist", "لا يوجد هذا المستند في قائمة الملف");
  // a declared file still takes what customs or an agency asks for on the declaration (an answer to its question), what
  // its owner still owes (the delivery order a declaration approved before it was filed against), and the banks' side:
  // a document a bank refused, one only the credit calls for, the credit's amendments (UCP 600, Art. 4, 10, 16)
  if (it.question || (isClosed(s) && (isOpen(it) || (it.type === "LC" && onBanksSide(s, a.org))))) need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  else stillOpen(s);
  const open = needNone(submitBlockers(st, s, a, it));
  // (whether the supplier had answered the order, before this document's own event reads as its acting on the file)
  const answered = !!orderOf(s);
  // by collection or on open account, the seller's proforma is what the rest waits for
  const dealPending = proformaPending(s);
  // a bank sends into its exchange space while it is open
  need(st.orgs[a.org]?.kind !== "bank" || !!bankSpace(st, s, a.org), "space_closed", "The space opened for you on this file is closed", "المساحة المفتوحة لكم في هذا الملف مغلقة");
  // the real product takes a document only with what it says: at least its own number
  need(fabricating() || entered?.number?.trim(), "no_number", "Give the document's own number, as it is printed on it", "أدخلوا رقم المستند كما هو مطبوع عليه");
  formStated(it.type, entered, codesAt(st, s, it.type, it.part), a.org === s.exporter, s.payment);
  lawStated(st, s, it.type, entered);
  // a company paper (its registration, import licence, signatory) the importer sends on a shipment is kept on its
  // papers: this shipment and its other open ones take it, and so does every shipment it opens while the paper is valid
  const prev = it.doc ? st.docs[it.doc] : undefined;
  const flawFor: Record<string, string> = { INV: "hs", PL: "weight" };
  const flaws = (s.demoFlaws ?? []).filter((f) => flawFor[it.type] === f);
  if (flaws.length) s.demoFlaws = (s.demoFlaws ?? []).filter((f) => !flaws.includes(f)); // the corrected version comes next time
  // the transport document comes with the expected arrival: whoever books the carriage under the terms (the supplier
  // under C and D terms, the importer's side under E and F) gives it, from the carrier's schedule; customs and the
  // declaration work from it
  need(fabricating() || !givesSailing(it.type) || !!(confirmed?.dates?.eta ?? s.eta), "no_arrival",
    "Give the date the goods are expected to arrive, from the carrier's schedule", "أدخلوا موعد وصول البضاعة المتوقع، من جدول الناقل");
  // a paper bill states how many originals were issued (UCP 600 Art. 20(a)(iv)): one to nine
  const issued = confirmed?.originals?.issued;
  need(issued === undefined || (Number.isInteger(issued) && issued >= 1 && issued <= 9), "bad_originals", "The originals issued are a whole number, one to nine", "عدد الأصول الصادرة عدد صحيح من واحد إلى تسعة");
  // the transport document's sailing moves every deadline on the file
  if (confirmed?.dates && (confirmed.dates.etd !== s.etd || (confirmed.dates.eta && confirmed.dates.eta !== s.eta))) {
    const was = s.eta;
    s.etd = confirmed.dates.etd; if (confirmed.dates.eta) s.eta = confirmed.dates.eta;
    for (const x of s.checklist) if (x.addedBy === "rules") x.dueAt = ruleDueAt(x, s);
    paymentDates(st, s);
    agenciesOnArrival(st, s, was);
  }
  // the bill of lading lists the containers, each to be returned empty after collection
  if (confirmed?.containers !== undefined) s.refs.container = listIn(containerList(confirmed.containers), "en", { and: false }) || undefined;
  // the bill of lading names the carrier's agent at the arrival port, who sends the arrival notice and the delivery order
  // (it replaces the line, asked for the delivery order until its agent was known)
  if (confirmed?.agent) { const ag = partyFor(st, confirmed.agent, "carrier", s.mode); if (ag && (!s.agent || (s.agent === s.line && ag !== s.line))) moveAgent(st, s, ag, s.importer, a.org); }
  // a sea waybill sent for the bill of lading is one, named as one wherever the document shows
  const type: DocType = it.type === "BL" ? transportDocType(s) : it.type;
  // an invoice from a supplier Sila made up the number for reads as the supplier's own: its initials, the year, the file
  const initials = (orgName(st, s.exporter).en.match(/\b[A-Za-z]/g) ?? ["S"]).slice(0, 3).join("").toUpperCase();
  const number = (type === "INV" || type === "PL") && !s.refs.invoice && s.exporter.startsWith("org-") ? `${initials}-${type}-26-${s.id.slice(-4)}` : undefined;
  // added by the importer or its broker for a party that won't use its link, or sent by the supplier's forwarder for
  // it: issued by that party, received outside Sila
  const forOwner = it.owner !== a.org && (addsFor(st, s, a, it) || sendsFor(s, a, it));
  const doc = readDocument(s, type, a.org, a.person, now(), { flaws, source: via, number, ...(forOwner ? { issuer: it.owner } : {}) });
  if (forOwner) doc.addedFor = it.owner;
  // a document a party asked for is its asker's and its sender's alone, and says so on itself (view.ts seesDoc)
  if (it.addedBy === "asked" && it.asker && !it.question) doc.asker = it.asker;
  applyEntered(doc, entered);
  keepFileCodes(st, s, doc, entered, it.part);
  if (TRANSPORT_ITEMS.includes(type)) loadedAt(st, s, doc.pol, doc.polCode);
  // the first point of entry's declaration names itself by what it states: goods that passed on in transit, the duty
  // unpaid there, come under a transit declaration (catalog.ts docOn)
  if (type === "ENTRYDECL" && !it.question) {
    if (doc.dutyPaid === false) s.transit = true;
    else delete s.transit;
    it.label = { ...docOn(s, "ENTRYDECL") };
  }
  if (prev && prev.source !== "papers") { doc.version = prev.version + 1; doc.supersedes = prev.id; }
  // a credit's bank sending a new version states whether it amends the credit (its number) or corrects the upload
  const amends = type === "LC" && !!prev && st.orgs[a.org]?.kind === "bank" && !!entered?.amendment?.trim();
  // a credit its bank took up the documents under and released them is used: nothing of it is amended or corrected after
  need(!(type === "LC" && prev && s.bankSettled), "credit_used", "The credit is used: its bank took up the documents and released them", "استُخدم الاعتماد: تسلّم بنكه المستندات وأفرج عنها");
  // a new version that changes what the credit says is an amendment, whoever calls it a correction: the credit's terms
  // stand until the beneficiary accepts it (UCP 600, Art. 10(a)-(c))
  if (type === "LC" && prev && !amends && fromBank(st, prev.id)) {
    const was = creditDoc(st, s) ?? prev;
    // (partial shipments too: field 43P is a term of the credit, B1)
    const terms = (d: Doc) => JSON.stringify([d.total, d.currency?.trim().toUpperCase(), d.validUntil?.slice(0, 10), d.latestShipment?.slice(0, 10), d.tolerance ?? 0, d.presentationDays, [...(d.calls ?? [])].sort(), d.partials ?? ""]);
    need(terms(doc) === terms(was), "terms_changed", "This changes the credit's terms: send it as an amendment, with its number, for the beneficiary to accept", "هذا يغيّر شروط الاعتماد: أرسلوه تعديلاً برقمه ليقبله المستفيد");
  }
  // one amendment at a time: each is accepted or rejected on its own before the next (UCP 600, Art. 10(c), (e))
  // (the same amendment sent again while it waits is the bank correcting its own upload to match its paper, as any sender
  // corrects its own: the one sent stays on the record, and the beneficiary answers the corrected one; the owner, 31
  // October. Only a new amendment changes the credit, UCP 600 Art. 10)
  const reamends = amends && prev?.amendment?.state === "pending" && prev.amendment.no.trim().toUpperCase() === entered!.amendment!.trim().toUpperCase();
  need(!amends || reamends || prev?.amendment?.state !== "pending", "amendment_open", `Amendment ${prev?.amendment?.no ?? ""} waits for the beneficiary's answer: send the next once it has answered, or send amendment ${prev?.amendment?.no ?? ""} again to correct your upload of it`, `التعديل ${prev?.amendment?.no ?? ""} بانتظار رد المستفيد: أرسلوا التالي بعد أن يرد، أو أرسلوا التعديل ${prev?.amendment?.no ?? ""} مجدداً لتصحيح ما رفعتموه منه`);
  // an amendment its bank issued binds the bank until the beneficiary answers it (UCP 600, Art. 10(b)): no upload
  // without its number replaces it while it waits (D438, run L1: a correction sent then superseded amendment 1, and the
  // beneficiary was never asked)
  need(type !== "LC" || amends || prev?.amendment?.state !== "pending", "amendment_open", `Amendment ${prev?.amendment?.no ?? ""} waits for the beneficiary's answer: send amendment ${prev?.amendment?.no ?? ""} again, with its number, to correct your upload of it`, `التعديل ${prev?.amendment?.no ?? ""} بانتظار رد المستفيد: أرسلوا التعديل ${prev?.amendment?.no ?? ""} مرة أخرى برقمه لتصحيح ما رفعتموه منه`);
  if (amends) { doc.amendment = { no: entered!.amendment!.trim(), state: "pending" }; it.amendAsked = undefined; }
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  // the very file already in, sent again with nothing in it changed, isn't a corrected version: a correction changes the
  // file or what is entered from it (W5: the same invoice sent twice made a third version, every party told of it)
  need(!(prev && file?.sha256 && prev.fingerprint === file.sha256 && sameEntries(prev, doc)), "same_version",
    "This is the version already in: the same file, with the same details. Send the corrected file, or correct the details",
    "هذه هي النسخة الموجودة نفسها: الملف نفسه بالتفاصيل نفسها. أرسلوا الملف المصحّح، أو صحّحوا التفاصيل");
  st.docs[doc.id] = doc;
  it.doc = doc.id;
  it.state = "checked";
  it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn;
  // the corrected paper bill, issued against the earlier set sent back: its own originals travel as the first set did
  if (type === "BL" && s.originalsBack?.sent) {
    const back = orgName(st, s.originalsBack.to);
    delete s.originalsBack; delete s.originalsSent;
    // (the corrected bill's originals come to the importer afresh)
    if (s.originals?.receivedAt && s.originals.how !== "bank") { const { receivedAt: _, ...rest } = s.originals; s.originals = rest; }
    addEvent(s, now(), b(`The corrected bill of lading replaces the earlier one, whose originals went back to ${back.en}`, `حلّ سند الشحن المصحح محل السابق، الذي أُعيدت أصوله إلى ${back.ar}`), nameOf(st, a));
  }
  // the bill is uploaded as the line issued it: a draft started in Sila before, never issued, goes
  if (isBill(it.type) && s.bl && !s.bl.doc) delete s.bl;
  // the supplier's invoice fills in what the importer didn't have when it opened the file
  // (a partial shipment's goods are the part of the invoice its packing list lists: they come in with whichever is last)
  if (type === "INV" || (type === "PL" && inParts(st, s))) {
    // a corrected invoice's number is the file's from now on
    if (type === "INV" && !it.part && (prev || !s.refs.invoice)) s.refs.invoice = doc.number;
    // the supplier's invoice states the goods: its lines replace the importer's estimates (the demo keeps its own)
    // (and a corrected invoice's lines replace the earlier one's); the importer's own stay kept, for whoever doesn't see the invoice.
    // The classification stays the file's: a line the invoice codes differently (by its six digits) keeps the file's code
    // from Kuwait's tariff, and the declared check shows the difference for the parties to settle (keepFileCodes)
    // (a transport document covering several invoices: their lines together; a further supplier's invoice in before the
    // first supplier's: the goods the importer gave for the first's stay with it until its own invoice states them)
    const stated = inParts(st, s) ? shippedInvoice(st, s)?.lines : docOf(st, s, "INV")?.lines ?? doc.lines;
    // (several suppliers' invoices, some not in: the importer's lines for each one's goods stand in for it, in its place)
    const est = (s.opened ?? s.lines).filter((l) => l.estimate), standing = new Set(est);
    const lines = (!inParts(st, s) ? goodsByInvoice(st, s, est) : undefined) ?? stated;
    if (lines?.length && (!s.lines.length || (!fabricating() && (!!s.opened || s.lines.every((l) => l.estimate))))) {
      const was = s.lines;
      s.opened ??= s.lines;
      // (an invoice's lines are firm; the importer's lines still standing in for an invoice not in stay estimates)
      s.lines = underFileCodes(was, lines.map((l) => (standing.has(l) ? l : (({ estimate: _e, ...x }) => x)(l))));
    }
    applyTariff(st, s);
    // an agency the file reached whose goods this invoice no longer lists hears so
    agenciesLeft(st, s);
  }
  // issued against the bank's shipping guarantee: the goods delivered so, a fact the bank sees (under Murabaha its sale is
  // then due: the importer holds them as its agent)
  if (type === "DO" && s.guarantee && !s.guarantee.delivered) s.guarantee.delivered = doc.at ?? now();
  // the carrier's free time the delivery order states: the declaration's documents are due by its last day
  if (type === "DO" && doc.freeUntil && doc.freeUntil !== s.freeUntil) {
    s.freeUntil = doc.freeUntil;
    for (const x of s.checklist) if (x.addedBy === "rules") x.dueAt = ruleDueAt(x, s);
  }
  // the transport document's numbers find the file (customs looks it up by them); a corrected one's replace its own
  // (the delivery order's too: a corrected one replaces the number it was sent back for, run I, 10 November: the importer's
  // key facts kept the first, a delivery order issued for another file)
  const ref = (k: "bl" | "awb" | "cmr" | "do" | "plate" | "flight" | "vessel" | "voyage" | "container", v?: string) => {
    if (v?.trim() && (!s.refs[k] || s.refs[k] === (prev ? (k === "bl" || k === "awb" || k === "cmr" || k === "do" ? prev.number : prev[k]) : undefined))) s.refs[k] = v.trim();
  };
  if (type === "DO") ref("do", doc.number);
  if (LADING_DOCS.includes(type)) ref("bl", doc.number);
  if (type === "AWB") ref("awb", doc.number);
  if (CONSIGNMENT_NOTES.includes(type)) ref("cmr", doc.number);
  if (CARRIAGE_TYPES.includes(type)) { ref("plate", doc.plate); ref("flight", doc.flight); ref("vessel", doc.vessel); ref("voyage", doc.voyage); ref("container", doc.container); }
  // goods consigned to a bank wait for its release; the forwarder bills its freight once they are loaded
  if (CARRIAGE_TYPES.includes(type)) { holdFor(st, s, doc.consignee); askFreight(st, s); }
  // a credit the bank uploaded itself: that bank is the file's
  if (type === "LC" && st.orgs[a.org]?.kind === "bank" && s.payment === "lc") s.bank ??= a.org;
  // a paper bill of lading: its originals travel through the banks when they are paid through them, else by courier or,
  // as the importer agreed with the supplier at opening, surrendered at origin; its sender states how many were issued.
  // A sea waybill, as the parties agreed, has none
  // (a paper bill of lading, or by road the multimodal bill from origin: a document of title, issued in originals)
  // (a bill the importer's own carrier issued to it, under EXW, is in its hands as it sends it: Incoterms 2020 EXW B6)
  if (ORIGINALS_BILLS.includes(type) && billOfTitle(s)) {
    const how = originalsHow(s), held = a.org === s.importer && !doc.addedFor && how === "courier";
    s.originals = { how, ...(issued ? { issued } : {}), ...(held ? { receivedAt: now() } : {}) };
  }
  // a waybill carries no title: one naming the importer as consignee lets the goods go to it whatever the banks hold
  // (URC 522, Art. 10(a)): kept on the file for the sale's parties and banks, like a telex release
  if (WAYBILLS.includes(type) && (s.payment === "lc" || s.payment === "cad") && !!doc.consignee && doc.consignee === s.importer)
    goneAhead(st, s, a, "consigned", [flag("consigned_to_buyer", `The ${lowerFirst(docOn(s, type).en)} names ${orgName(st, s.importer).en} as consignee: the goods are delivered to it without the banks`, `يذكر ${docOn(s, type).ar} ${orgName(st, s.importer).ar} مرسلاً إليه: تُسلَّم إليه البضاعة دون البنوك`)], "banks");
  if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
  // a bank's paper, or one only the credit calls for, is the sale's and its banks': marked so, and with its kind
  const banks = BANK_DOCS.includes(type) || type === "BOE" || it.addedBy === "credit" ? "banks" as const : undefined;
  if (forOwner) addEvent(s, doc.at, b(`${docOn(s, type).en} from ${orgName(st, it.owner).en}, received outside Sila, added and signed by ${orgName(st, a.org).en}`, `${docOn(s, type).ar} من ${orgName(st, it.owner).ar}، استُلم خارج صلة، وأضافه ووقّعه ${orgName(st, a.org).ar}`), nameOf(st, a), banks, type);
  // (an amendment to the credit says so in its own event below, not as a resubmission)
  else if (!doc.amendment) addEvent(s, doc.at, b(`${docOn(s, type).en} ${doc.version > 1 ? `v${doc.version} resubmitted` : "submitted"} and signed`, `${doc.version > 1 ? `أُعيد التقديم والتوقيع (الإصدار ${doc.version})` : "قُدّم ووُقّع"}: ${docOn(s, type).ar}`), nameOf(st, a), banks, type);
  // (sending before the credit is in is the seller's and its buyer's matter: kept with the banks' steps)
  goneAhead(st, s, a, `submit:${type}`, open.filter((x) => x.code !== "before_credit" && x.code !== "before_payment" && x.code !== "asks_open"));
  goneAhead(st, s, a, "credit:early", open.filter((x) => x.code === "before_credit"), "banks");
  goneAhead(st, s, a, "payment:early", open.filter((x) => x.code === "before_payment"), "banks");
  // the bank issued its credit before what it asked the importer for was in: between them
  goneAhead(st, s, a, "credit:asks", open.filter((x) => x.code === "asks_open"), "applicant");
  recheck(st, s);
  // the credit's documents go on the seller's list, due by the last day to present
  applyCredit(st, s);
  // an amendment is the beneficiary's to accept or reject (the credit stands as before until it does)
  if (doc.amendment?.state === "pending") {
    const k = creditOf(st, s);
    addEvent(s, now(), reamends
      ? b(`${orgName(st, a.org).en} corrected its upload of amendment ${doc.amendment.no} to letter of credit ${k?.ref ?? doc.number}: ${orgName(st, s.exporter).en} accepts or rejects it as corrected`, `صحّح ${orgName(st, a.org).ar} ما رفعه من التعديل ${doc.amendment.no} على الاعتماد ${k?.ref ?? doc.number}: يقبله المورد ${orgName(st, s.exporter).ar} أو يرفضه كما صُحّح`)
      : b(`Amendment ${doc.amendment.no} to letter of credit ${k?.ref ?? doc.number} from ${orgName(st, a.org).en}: ${orgName(st, s.exporter).en} accepts or rejects it`, `التعديل ${doc.amendment.no} على الاعتماد ${k?.ref ?? doc.number} من ${orgName(st, a.org).ar}: يقبله المورد ${orgName(st, s.exporter).ar} أو يرفضه`), b("Sila", "صلة"), "banks");
    if (creditAskedOf(st, s)) notify(st, wsOf(st, s.exporter), s.exporter, reamends ? b(`Amendment ${doc.amendment.no} to letter of credit ${k?.ref ?? doc.number}, corrected`, `التعديل ${doc.amendment.no} على الاعتماد ${k?.ref ?? doc.number}، مصحّحاً`) : b(`Amendment ${doc.amendment.no} to letter of credit ${k?.ref ?? doc.number}`, `التعديل ${doc.amendment.no} على الاعتماد ${k?.ref ?? doc.number}`),
      reamends ? b(`${orgName(st, a.org).en} corrected its upload to match its paper. Accept or reject it as corrected: the credit stands as it was until you do`, `صحّح ${orgName(st, a.org).ar} ما رفعه ليطابق مستنده. اقبلوه أو ارفضوه كما صُحّح: يبقى الاعتماد كما كان حتى تفعلوا`)
        : b("Accept or reject it on the shipment: the credit stands as it was until you do", "اقبلوه أو ارفضوه في الشحنة: يبقى الاعتماد كما كان حتى تفعلوا"), fileHref(wsOf(st, s.exporter), s.id), { mail: "amendment" });
  }
  // a customs or agency question: the importer's answer goes to the one who asked as it is sent, and so does the
  // broker's where the appointment consents to its sharing with customs, and the answer of whoever the importer passed
  // the request on to (passing it on is its consent: on a declared file there is no sending afterwards)
  if (it.question) {
    const q = s.customs.questions.find((x) => x.id === it.question);
    const asker = q?.org ?? CUSTOMS;
    // (passed on to whoever issues it: its answer goes on at once where the importer chose automatic distribution;
    // otherwise it waits for the importer, who sends it on, docs/adr/0014)
    const passedTo = it.owner !== s.importer && a.org === it.owner && !!s.autoRelease;
    if (q && q.state === "open" && (a.org === s.importer || (a.org === s.broker && canShare(st, a, s)) || passedTo) && st.orgs[asker]) {
      s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [asker], docs: [doc.id] }];
    }
    answerWith(st, s, doc.id);
  }
  // a document the prepared declaration is made from, sent again: the broker checks the sheet against it before approving
  if (s.declaration.state === "draft" && s.broker && a.org !== s.broker && doc.version > 1 && !doc.asker && usersOf(st, s, type).includes(s.broker) && st.orgs[s.broker])
    notify(st, "broker", s.broker, fileTitle(s, b(`The ${lowerFirst(docOn(s, type).en)} changed after the declaration was prepared`, `تغيّرت ${docOn(s, type).ar} بعد إعداد البيان`)),
      b("Check the declaration sheet against the new version before approving it.", "راجعوا ورقة البيان مقابل النسخة الجديدة قبل اعتماده."), `/broker/declaration/?id=${s.id}`, { mail: "update" });
  // asked by the importer's bank: the importer's upload is its answer, and goes to that bank as it is sent
  if (it.askedBy && a.org === s.importer && st.orgs[it.askedBy]) {
    const space = bankSpace(st, s, it.askedBy);
    s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [it.askedBy], docs: [doc.id], ...(space?.until ? { until: space.until } : {}) }];
    notify(st, "trade", it.askedBy, fileTitle(s, b(`${orgName(st, a.org).en} sent the ${lowerFirst(docOn(s, type).en)} you asked for`, `أرسل ${subjAr(st, s, a.org)} ${docOn(s, type).ar} الذي طلبتموه`)),
      fileLine(s), `/trade/shipment/?id=${s.id}`, { mail: "bank" });
  }
  // the proforma in, by collection or on open account: the seller is asked for the rest now
  if (type === "PROFORMA" && dealPending && !proformaPending(s)) askAfterProforma(st, s);
  // paid in advance: the importer's transfer confirmation goes to the seller it paid, which traces the payment with it
  // and confirms here once the money is in its account
  if (type === "SETTLE" && s.payment === "advance" && a.org === s.importer && advancePending(s) && st.orgs[s.exporter])
    notify(st, wsOf(st, s.exporter), s.exporter, b(`${orgName(st, a.org).en} paid against your proforma invoice`, `دفع ${subjAr(st, s, a.org)} بموجب فاتورتكم المبدئية`),
      b(`Its bank's transfer confirmation${doc.number ? ` ${doc.number}` : ""} is on the file. Confirm in Sila once the money reaches your account: you are then asked for your shipping documents.`, `تأكيد التحويل من بنكه${doc.number ? ` ${doc.number}` : ""} في الملف. أكّدوا في صلة بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.`),
      fileHref(wsOf(st, s.exporter), s.id), { mail: "paid" });
  // the owner's request closes once everything on it is in, whoever added the last of it
  const req = st.requests.find((r) => r.shipment === s.id && r.to === it.owner && r.state === "open");
  if (req && !req.until && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return x && !isOpen(x); })) req.state = "done";
  const failed = s.checklist.find((i) => i.key === key)?.state === "needs_correction";
  if (!failed) shareOwn(st, a, s, doc.id);
  // a credit its bank issued is the importer's to check against its application, not to review and send on
  if (type === "LC" && st.orgs[a.org]?.kind === "bank") {
    const bank = orgName(st, a.org);
    tellImporterOf(st, s, a, doc.amendment ? fileTitle(s, b(`Amendment ${doc.amendment.no} to letter of credit ${doc.number} from ${bank.en}`, `التعديل ${doc.amendment.no} على الاعتماد ${doc.number} من ${bank.ar}`)) : fileTitle(s, b(`Letter of credit ${doc.number} issued by ${bank.en}`, `أصدر ${bank.ar} الاعتماد ${doc.number}`)),
      doc.amendment ? b(`${orgName(st, s.exporter).en} accepts or rejects it, and until then the credit stands as it was.`, `يقبله المورد ${orgName(st, s.exporter).ar} أو يرفضه، ويبقى الاعتماد كما كان حتى ذلك.`) : b(`Check it against your application and tell ${bank.en} of any difference.`, `راجعوه مقابل طلبكم وأبلغوا ${bank.ar} بأي اختلاف.`), "update");
  } else {
    // back for correction, it is with its sender; sent on automatically, the day's e-mail tells it; kept for the
    // importer to send, it is the importer's to review and send on
    const by = orgName(st, a.org), back = orgName(st, s.checklist.find((i) => i.key === key)?.owner ?? a.org);
    const why = it.reason ? b(`: ${lowerFirst(it.reason.en)}`, `: ${it.reason.ar}`) : b("", "");
    // (what Sila found may run to several sentences: the notice ends as each of them does)
    // (a document Sila doesn't know by its kind, by the name it was asked by)
    const what = type === "OTHER" ? it.label : docOn(s, type);
    // (a new version of one the importer had: what it changed, in one line)
    const corrected = !!prev && prev.source !== "papers" && doc.version > 1 && !failed;
    const changed = corrected ? versionChanges(prev!, doc) : undefined;
    // a document another company asked for is that company's: it hears it is in, and the importer only where it asked or
    // sent it itself (engine.ts isAsk)
    if (!failed && isAsk(it) && it.asker && it.asker !== s.importer && it.asker !== a.org && st.orgs[it.asker])
      notify(st, wsOf(st, it.asker), it.asker, fileTitle(s, b(`${by.en} sent the ${lowerFirst(what.en)} you asked for`, `أرسل ${subjAr(st, s, a.org)} ما طلبتموه: ${what.ar}`)),
        // (a bank hears it by its own e-mail, as it hears of its credit or collection: it works from its link)
        fileLine(s), fileHref(wsOf(st, it.asker), s.id), { mail: st.orgs[it.asker].kind === "bank" ? "bank" : "update" });
    // (and whoever its sender shared it with as it sent it, the first version only: shareAsk)
    if (!failed && isAsk(it) && it.sharedWith?.length && doc.version === 1) tellShared(st, s, a.org, it, it.sharedWith);
    // (the importer as its asker or its sender: shared with it, it hears that instead, tellShared)
    const importers = !isAsk(it) || it.asker === s.importer || it.owner === s.importer;
    // (the Arabic verb agrees with the document's name: "قُدّمت شهادة المنشأ", "قُدّم إذن التسليم")
    const fem = arFem(what.ar);
    if (importers && failed) tellImporterOf(st, s, a, fileTitle(s, b(`${what.en} needs correction`, `${what.ar} بحاجة إلى تصحيح`)),
      b(`Back with ${back.en} for correction${noStop(why.en)}.`, `${fem ? "عادت" : "عاد"} إلى ${back.ar} للتصحيح${noStop(why.ar)}.`), "update");
    // (an ask's document goes on to nobody)
    // a corrected version replacing one the importer had: said as a correction, with what it changed (the owner, 7 Nov)
    else if (importers && corrected) tellImporterOf(st, s, a, fileTitle(s, b(`${what.en} corrected`, `${fem ? "صُحّحت" : "صُحّح"} ${what.ar}`)),
      changed ? b(`By ${by.en}: ${changed.en}`, `من ${by.ar}: ${changed.ar}`) : b(`By ${by.en}: a new copy, the same details`, `من ${by.ar}: نسخة جديدة بالتفاصيل نفسها`), "update");
    else if (importers && s.autoRelease && !isAsk(it)) tellImporterOf(st, s, a, fileTitle(s, b(`${what.en} submitted`, `${fem ? "قُدّمت" : "قُدّم"} ${what.ar}`)),
      b(`By ${by.en}, and sent on to the parties who use it`, `من ${by.ar}، ${fem ? "وأُرسلت إلى الأطراف التي تستخدمها" : "وأُرسل إلى الأطراف التي تستخدمه"}`));
    else if (importers) tellImporterOf(st, s, a, fileTitle(s, b(`${what.en} submitted`, `${fem ? "قُدّمت" : "قُدّم"} ${what.ar}`)), b(`By ${by.en}`, `من ${by.ar}`), "received");
  }
  tellBrokerIfReady(st, s);
  // the supplier's first document takes the order on, when it hadn't answered it
  if (a.org === s.exporter && it.owner === s.exporter && !answered) {
    s.order = { org: a.org, answer: "accepted", at: now(), by: a.person, sent: true };
    addEvent(s, now(), b(`${orgName(st, a.org).en} took on the order with its first document`, `قبل ${subjAr(st, s, a.org)} الطلب بأول مستند أرسله`), nameOf(st, a));
  }
  audit(st, a, wsOf(st, a.org), b(`Submitted ${docOn(s, type).en} to ${s.id}`, `قدّم ${docOn(s, type).ar} إلى ${s.id}`));
}

// ------------------------------------------------------------------ electronic bills of lading (research/08 §2.2)

/** The carrier that issues eBLs on the demo routes, and its agent in Kuwait who issues delivery orders. */
export const AGENT = "gma";

function closeRequest(st: State, s: Shipment, org: string) {
  const req = st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open");
  if (req && !req.until && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return x && !isOpen(x); })) req.state = "done";
}


/**
 * The title holder surrenders the eBL for delivery: a request the line's agent (or the line) accepts or refuses, as on
 * CargoX and in DCSA's surrender. Until then the eBL is frozen; once accepted, the agent issues the delivery order.
 * One its carrier issued into Sila over DCSA's issuance API goes back to that carrier's own system instead.
 */
export function surrenderEbl(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(holdsEbl(doc, a), "not_holder", "Only the eBL's holder surrenders it", "لا يسلّم سند الشحن الإلكتروني إلا حامله");
  need(doc.ebl.state === "active", "ebl_not_active", "The eBL isn't active: it was surrendered, switched to paper, or is on another platform", "سند الشحن الإلكتروني غير سارٍ: سُلّم أو حُوّل إلى سند ورقي أو هو على منصة أخرى");
  // asked to be amended, it is with its issuer until reissued (as for passing it on)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", "An amendment is asked: the eBL is surrendered once its issuer has reissued it", "طُلب تعديل سند الشحن: يُسلَّم بعد أن يعيد مُصدِره إصداره");
  need(entitledHolder(doc.ebl, doc.consignee), "not_entitled", "Only the holder entitled to the goods surrenders the eBL for delivery: a straight eBL its consignee, one to a named party's order once it reaches that party", "لا يسلّم سند الشحن الإلكتروني لاستلام البضاعة إلا حامله المستحق لها: المرسل إليه المسمّى في السند الاسمي، والجهة المسمّاة في السند الذي لأمرها بعد وصوله إليها");
  need(takesDelivery(st, s, a.org) || s.payment !== "lc", "not_honoured", "A bank takes delivery only against documents it honoured: until then it holds them for the presenter, or returns them", "لا يستلم البنك البضاعة إلا مقابل مستندات وفى بها: قبل ذلك يحتفظ بها لمقدّمها أو يعيدها");
  need(takesDelivery(st, s, a.org), "collecting_bank", "A bank holding the eBL for a collection hands it to the buyer against payment or acceptance, or returns it: it doesn't take delivery of the goods", "البنك الذي يحمل سند الشحن الإلكتروني للتحصيل يسلّمه إلى المشتري مقابل السداد أو القبول أو يعيده، ولا يستلم البضاعة بنفسه");
  if (doc.ebl.dcsa?.api) return askSurrender(st, a, shipId, docId, "delivery");
  // to the carrier's agent at the port of discharge once it is on Sila; else to the line that issued it, which has its
  // agent release the goods (the demo has its own agent)
  const to = !s.agent && fabricating() ? AGENT : surrenderee(st, s, doc.ebl);
  need(to, "no_agent", "The carrier's agent at the port isn't known yet: the bill of lading names it", "وكيل الناقل في الميناء غير معروف بعد: تسمّيه سند الشحن");
  askBack(st, s, a, doc as Doc & { ebl: Ebl }, "delivery", to);
}

/** The title holder asks the line for paper originals instead (MLETR change of medium): the line answers. */
export function eblToPaper(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(holdsEbl(doc, a), "not_holder", "Only the eBL's holder asks for paper originals", "لا يطلب الأصول الورقية إلا حامل سند الشحن الإلكتروني");
  need(doc.ebl.state === "active", "ebl_not_active", "The eBL isn't active: it was surrendered, switched to paper, or is on another platform", "سند الشحن الإلكتروني غير سارٍ: سُلّم أو حُوّل إلى سند ورقي أو هو على منصة أخرى");
  if (doc.ebl.dcsa?.api) return askSurrender(st, a, shipId, docId, "paper");
  const to = surrenderee(st, s, doc.ebl, "paper");
  need(to, "no_carrier", "The line that issued the eBL isn't on Sila", "الخط الذي أصدر سند الشحن الإلكتروني ليس على صلة");
  askBack(st, s, a, doc as Doc & { ebl: Ebl }, "paper", to);
}

/** The holder's request, to the line or its agent: the eBL waits for the answer, its holder unchanged meanwhile. */
function askBack(st: State, s: Shipment, a: Actor, doc: Doc & { ebl: Ebl }, why: "delivery" | "paper", to: string) {
  const t = now(), them = orgName(st, to), holder = orgName(st, a.org), paper = why === "paper";
  doc.ebl.state = "surrendering";
  doc.ebl.ask = { why, to, by: a.org, at: t };
  doc.ebl.steps.push({ at: t, kind: paper ? "paper" : "surrendered", by: a.org, to, code: paper ? "AREQ" : "SREQ", person: a.person });
  const what = paper ? b(`Paper originals asked of ${them.en} in place of the eBL`, `طُلبت من ${them.ar} أصول ورقية بدلاً من سند الشحن الإلكتروني`)
    : b(`eBL surrendered for delivery to ${them.en}, for its acceptance`, `سُلّم سند الشحن الإلكتروني لاستلام البضاعة إلى ${them.ar} لقبوله`);
  addEvent(s, t, what, nameOf(st, a));
  notify(st, wsOf(st, to), to, paper ? fileTitle(s, b(`Paper originals asked of you`, `طُلبت منكم أصول ورقية`)) : fileTitle(s, b(`eBL surrendered to you for delivery`, `سُلّمت إليكم سند الشحن لاستلام البضاعة`)),
    paper ? b(`Asked by ${holder.en}. Issue the paper bill in place of the eBL, or keep the eBL and give your reason.`, `طلبها ${holder.ar}. أصدروا سند الشحن الورقي بدلاً من الإلكتروني، أو أبقوه إلكترونياً مع ذكر السبب.`)
      : b(`Surrendered by ${holder.en}. Accept it and issue the delivery order, or refuse it with your reason.`, `سلّمه ${holder.ar}. اقبلوه وأصدروا إذن التسليم، أو ارفضوه مع ذكر السبب.`), fileHref(wsOf(st, to), s.id), { mail: "ebl" });
  tellParties(st, s, [a.org, to], paper ? fileTitle(s, b(`Paper originals asked`, `طُلبت أصول ورقية`)) : fileTitle(s, b(`eBL surrendered for delivery`, `سُلّم سند الشحن لاستلام البضاعة`)), b(`Waiting for ${them.en}'s answer`, `بانتظار ردّ ${them.ar}`));
  audit(st, a, wsOf(st, a.org), paper ? b(`Asked ${them.en} for paper originals for ${s.id}`, `طلب من ${them.ar} أصولاً ورقية للملف ${s.id}`) : b(`Surrendered the eBL for ${s.id} to ${them.en}`, `سلّم سند الشحن الإلكتروني للملف ${s.id} إلى ${them.ar}`));
}

/** The file runs on a paper bill from here: its originals, issued to the eBL's last holder, travel as a paper bill's do,
 * and the delivery order is issued against one handed in. */
function onPaper(s: Shipment, holder: string) {
  s.billKind = "paper";
  s.originals = { how: (s.payment === "lc" || s.payment === "cad") && holder !== s.importer ? "bank" : "courier" };
}

/**
 * The line or its agent answers the holder: a surrender accepted (the eBL is handed in, the delivery order follows) or
 * refused (back with the holder); paper originals issued (the eBL ends, the file runs on the paper bill) or refused (it
 * stays electronic). The decision is theirs; a refusal says why.
 */
export function answerSurrender(st: State, a: Actor, shipId: string, docId: string, accepted: boolean, reason = "") {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl && doc.shipment === s.id, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  const ask = doc.ebl.ask;
  need(doc.ebl.state === "surrendering" && ask, "not_asked", "Nothing is asked of you on this eBL", "لا شيء مطلوب منكم على هذه سند الشحن الإلكتروني");
  need(canAnswerSurrender(st, a, doc), "not_yours", `It was asked of ${orgName(st, ask.to).en}`, `طُلب ذلك من ${orgName(st, ask.to).ar}`);
  const why = reason.trim().slice(0, 500);
  need(accepted || why, "no_reason", "Say why you refuse it", "اذكروا سبب الرفض");
  const t = now(), holder = ask.by, by = orgName(st, a.org), them = orgName(st, holder), paper = ask.why === "paper";
  delete doc.ebl.ask;
  doc.ebl.steps.push({ at: t, kind: paper ? "paper" : "surrendered", by: a.org, to: holder, code: accepted ? "SURR" : "SREJ", person: a.person, ...(why ? { note: why } : {}) });
  if (!accepted) {
    doc.ebl.state = "active";
    const what = paper ? b(`${by.en} keeps the eBL electronic: ${why}`, `أبقى ${by.ar} سند الشحن إلكترونياً: ${why}`) : b(`${by.en} refused the eBL's surrender: ${why}`, `رفض ${by.ar} تسلّم سند الشحن الإلكتروني: ${why}`);
    addEvent(s, t, what, nameOf(st, a));
    notify(st, wsOf(st, holder), holder, paper ? fileTitle(s, b(`Paper originals refused`, `رُفض طلب الأصول الورقية`)) : fileTitle(s, b(`eBL surrender refused`, `رُفض تسلّم سند الشحن`)),
      b(`${why}. The eBL stays with you.`, `${why}. وتبقى سند الشحن لديكم.`), fileHref(wsOf(st, holder), s.id), { mail: "decision" });
    audit(st, a, wsOf(st, a.org), what);
    return;
  }
  if (paper) {
    doc.ebl.state = "paper";
    onPaper(s, holder);
    const what = b(`${by.en} took the eBL back and issues paper originals to ${them.en}`, `استعاد ${by.ar} سند الشحن الإلكتروني ويصدر الأصول الورقية إلى ${them.ar}`);
    addEvent(s, t, what, nameOf(st, a));
    const switched = fileTitle(s, b(`eBL switched to paper`, `حُوّل سند الشحن الإلكتروني إلى سند ورقي`));
    // (the holder hears it as its own: the originals come to it)
    tellParties(st, s, [a.org, holder], switched, what);
    if (st.orgs[holder]) notify(st, wsOf(st, holder), holder, switched, b(`${by.en} took the eBL back and issues the paper originals to you.`, `استعاد ${by.ar} سند الشحن الإلكتروني ويصدر الأصول الورقية إليكم.`), fileHref(wsOf(st, holder), s.id));
    audit(st, a, wsOf(st, a.org), what);
    return;
  }
  doc.ebl.state = "surrendered";
  doc.ebl.holder = a.org;
  addEvent(s, t, b(`${by.en} accepted the eBL's surrender for delivery`, `قبل ${by.ar} تسلّم سند الشحن الإلكتروني لاستلام البضاعة`), nameOf(st, a));
  // the agent, on its link or its account, issues the delivery order on it
  askAgent(st, s, holder);
  tellParties(st, s, a.org, fileTitle(s, b(`eBL surrender accepted`, `قُبل تسلّم سند الشحن`)), b(`By ${by.en}: the delivery order follows`, `من ${by.ar}: ويتبعه إذن التسليم`));
  audit(st, a, wsOf(st, a.org), b(`Accepted the eBL's surrender for ${s.id}`, `قبل تسلّم سند الشحن الإلكتروني للملف ${s.id}`));
}

// ------------------------------------------------------------------ eBLs between platforms (DCSA PINT)

/**
 * The holder sends the eBL to a party on another eBL platform. It is on its way until that platform's signed answer:
 * received, and the eBL is held there; refused, and it is back with the holder. Sila signs the transfer.
 */
export function sendEblAway(st: State, a: Actor, shipId: string, docId: string, to: OtherPlatformParty) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(canSendEblAway(st, a, doc), "not_holder", "Only the holder of an active eBL, verified on Sila, sends it on", "لا يرسل سند الشحن الإلكتروني إلا حامله الموثّق في صلة وهو سارٍ");
  need(doc.shipment === s.id, "not_on_file", "This eBL isn't on this file", "سند الشحن الإلكتروني ليست على هذا الملف");
  need(to.name.trim() && to.platform.trim() && to.code.trim(), "no_party", "Name the party, its platform, and its code there", "أدخلوا اسم الطرف ومنصته ورمزه عليها");
  const t = now();
  const party: OtherPlatformParty = { name: to.name.trim(), platform: to.platform.trim().toUpperCase(), code: to.code.trim(), codeList: to.codeList.trim() || to.platform.trim().toUpperCase(), ...(to.codeListName?.trim() ? { codeListName: to.codeListName.trim() } : {}) };
  doc.ebl.state = "transferring";
  doc.ebl.dcsa = { ...doc.ebl.dcsa, td: doc.ebl.dcsa?.td ?? "", to: party, purpose: "transfer" };
  doc.ebl.steps.push({ at: t, kind: "transferred", by: a.org, to: a.org, platform: party.platform, party: party.name, person: a.person });
  addEvent(s, t, b(`eBL sent to ${party.name} on ${party.platform}`, `أُرسل سند الشحن الإلكتروني إلى ${party.name} على ${party.platform}`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Sent the eBL for ${s.id} to ${party.name} on ${party.platform}`, `أرسل سند الشحن الإلكتروني للملف ${s.id} إلى ${party.name} على ${party.platform}`));
}

/**
 * The holder of an eBL from another platform surrenders it for delivery to its carrier, on the carrier's own platform
 * (DCSA PINT, SURRENDER_FOR_DELIVERY): the carrier there decides, and its agent releases the goods.
 */
export function surrenderElsewhere(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  const carrier = doc?.ebl?.dcsa?.carrier;
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(carrier, "no_carrier", "This eBL's carrier isn't on another platform", "ناقل سند الشحن هذا ليس على منصة أخرى");
  need(canSendEblAway(st, a, doc), "not_holder", "Only the holder of an active eBL, verified on Sila, sends it on", "لا يرسل سند الشحن الإلكتروني إلا حامله الموثّق في صلة وهو سارٍ");
  need(doc.shipment === s.id, "not_on_file", "This eBL isn't on this file", "سند الشحن الإلكتروني ليست على هذا الملف");
  const t = now();
  doc.ebl.state = "transferring";
  doc.ebl.dcsa = { ...doc.ebl.dcsa!, to: carrier, purpose: "surrender" };
  doc.ebl.steps.push({ at: t, kind: "surrendered", by: a.org, to: a.org, platform: carrier.platform, party: carrier.name, person: a.person });
  addEvent(s, t, b(`eBL surrendered for delivery to ${carrier.name} on ${carrier.platform}`, `سُلّم سند الشحن الإلكتروني لاستلام البضاعة إلى ${carrier.name} على ${carrier.platform}`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Surrendered the eBL for ${s.id} to ${carrier.name} on ${carrier.platform}`, `سلّم سند الشحن الإلكتروني للملف ${s.id} إلى ${carrier.name} على ${carrier.platform}`));
}

/** Why another platform didn't take an eBL, in words, from its answer (DCSA's response codes, or Sila's own). */
export function refusal(code: string): Bi {
  switch (code) {
    case "BSIG": return b("a signature didn't check out there", "لم يُتحقق من أحد التواقيع هناك");
    case "BENV": return b("it couldn't take the eBL for that party", "تعذّر قبول سند الشحن لذلك الطرف");
    case "DISE": return b("it disputes the eBL's chain of transfers", "تعترض على سلسلة نقل سند الشحن");
    case "NOPARTNER": return b("Sila isn't connected to that platform", "صلة غير متصلة بتلك المنصة");
    case "INCOMPLETE": return b("the transport document is missing details", "تنقص مستند النقل تفاصيل");
    case "MDOC": return b("a document it needs didn't arrive", "لم يصل مستند تحتاجه");
    default: return b("it refused the request", "رفضت الطلب");
  }
}

/**
 * The other platform answered: received (the eBL is held there now, or surrendered to its carrier there) or refused
 * (back with the holder on Sila).
 */
export function eblAnswered(st: State, _a: Actor | null, docId: string, received: boolean, code: string, td?: string) {
  const doc = st.docs[docId];
  // the other platform's answer, which can come twice: only the first counts
  if (!doc?.ebl || doc.ebl.state !== "transferring") return;
  const s = doc.shipment ? st.shipments.find((x) => x.id === doc.shipment) : undefined;
  const to = doc.ebl.dcsa?.to;
  const surrender = doc.ebl.dcsa?.purpose === "surrender";
  const t = now();
  if (td) doc.ebl.dcsa = { ...doc.ebl.dcsa, td };
  const by = doc.ebl.holder;
  doc.ebl.state = !received ? "active" : surrender ? "surrendered" : "elsewhere";
  if (received && surrender) doc.ebl.holder = doc.ebl.carrier;
  doc.ebl.steps.push({ at: t, kind: surrender ? "surrendered" : "transferred", by, to: by, platform: to?.platform, party: to?.name, code });
  if (s) {
    const why = refusal(code);
    addEvent(s, t, received
      ? surrender ? b(`Surrender received by ${to?.name ?? ""} on ${to?.platform ?? ""}`, `استلم ${to?.name ?? ""} سند الشحن المُعاد على ${to?.platform ?? ""}`) : b(`eBL received by ${to?.name ?? ""} on ${to?.platform ?? ""}`, `استلم ${to?.name ?? ""} سند الشحن الإلكتروني على ${to?.platform ?? ""}`)
      : b(`eBL not taken by ${to?.platform ?? ""}: ${why.en}; it stays with the holder`, `لم تقبل ${to?.platform ?? ""} سند الشحن الإلكتروني: ${why.ar}؛ يبقى لدى حامله`), b("Sila", "صلة"));
    tellParties(st, s, OPERATOR, received
      ? surrender ? fileTitle(s, b(`eBL surrendered to ${to?.name ?? ""}`, `سُلّم سند الشحن الإلكتروني إلى ${to?.name ?? ""}`)) : fileTitle(s, b(`eBL now held on ${to?.platform ?? ""}`, `سند الشحن الإلكتروني الآن على ${to?.platform ?? ""}`))
      : fileTitle(s, b(`eBL not taken by ${to?.platform ?? ""}`, `لم تقبل ${to?.platform ?? ""} سند الشحن الإلكتروني`)), received ? b(`On ${to?.platform ?? ""}`, `على ${to?.platform ?? ""}`) : b(`${upperFirst(why.en)}. It stays with the holder.`, `${why.ar}. ويبقى لدى حامله.`));
  }
}

// ---- an eBL issued into Sila by a carrier connected over DCSA's issuance API, and surrendered back to it over DCSA's
// surrender API

/**
 * The holder asks the carrier that issued the eBL into Sila to take it back: for delivery, or to switch it to paper.
 * The carrier decides in its own system; until it answers, the eBL waits (surrendering).
 */
export function askSurrender(st: State, a: Actor, shipId: string, docId: string, why: "delivery" | "paper") {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl?.dcsa?.api && doc.shipment === s.id, "not_from_carrier", "Only an eBL its carrier issued into Sila goes back to the carrier this way", "لا يعود إلى الناقل بهذه الطريقة إلا سند شحن أصدره في صلة");
  need(canSendEblAway(st, a, doc), "not_holder", "Only the holder of an active eBL, verified on Sila, sends it on", "لا يرسل سند الشحن الإلكتروني إلا حامله الموثّق في صلة وهو سارٍ");
  const t = now();
  doc.ebl.state = "surrendering";
  doc.ebl.dcsa = { ...doc.ebl.dcsa, asked: why };
  doc.ebl.steps.push({ at: t, kind: why === "paper" ? "paper" : "surrendered", by: a.org, to: doc.ebl.carrier, code: why === "paper" ? "AREQ" : "SREQ", person: a.person });
  addEvent(s, t, why === "paper" ? b(`Paper originals asked of ${orgName(st, doc.ebl.carrier).en}`, `طُلبت أصول ورقية من ${orgName(st, doc.ebl.carrier).ar}`) : b(`eBL surrender for delivery asked of ${orgName(st, doc.ebl.carrier).en}`, `طُلب من ${orgName(st, doc.ebl.carrier).ar} قبول سند الشحن لاستلام البضاعة`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Asked ${orgName(st, doc.ebl.carrier).en} to take the eBL for ${s.id} ${why === "paper" ? "back for paper originals" : "for delivery"}`, `طلب من ${orgName(st, doc.ebl.carrier).ar} ${why === "paper" ? "استعادة" : "قبول"} سند الشحن للملف ${s.id} ${why === "paper" ? "لإصدار أصول ورقية" : "لاستلام البضاعة"}`));
}

/** The carrier answered a surrender: accepted (the eBL is done, or replaced by paper) or refused (back with the holder). */
export function surrenderAnswered(st: State, _a: Actor | null, docId: string, accepted: boolean, comment?: string) {
  const doc = st.docs[docId];
  // the carrier's answer, which can come twice: only the first counts
  if (!doc?.ebl || doc.ebl.state !== "surrendering") return;
  const s = doc.shipment ? st.shipments.find((x) => x.id === doc.shipment) : undefined;
  const t = now(), paper = doc.ebl.dcsa?.asked === "paper", holder = doc.ebl.holder, carrier = doc.ebl.carrier;
  doc.ebl.state = !accepted ? "active" : paper ? "paper" : "surrendered";
  if (accepted && !paper) doc.ebl.holder = carrier;
  doc.ebl.steps.push({ at: t, kind: paper ? "paper" : "surrendered", by: carrier, to: holder, code: accepted ? "SURR" : "SREJ", ...(comment?.trim() ? { note: comment.trim().slice(0, 255) } : {}) });
  if (s && accepted && paper) onPaper(s, holder);
  if (s) {
    const c = orgName(st, carrier);
    addEvent(s, t, accepted ? (paper ? b(`${c.en} took the eBL back; paper originals follow`, `استعاد ${c.ar} سند الشحن الإلكتروني وتتبعه أصول ورقية`) : b(`${c.en} accepted the eBL's surrender for delivery`, `قبل ${c.ar} تسليم سند الشحن لاستلام البضاعة`))
      : b(`${c.en} refused the surrender; the eBL stays with ${orgName(st, holder).en}`, `رفض ${c.ar} التسليم؛ تبقى سند الشحن لدى ${orgName(st, holder).ar}`), c);
    tellParties(st, s, carrier, accepted ? fileTitle(s, b(`eBL surrender accepted`, `قُبل تسليم سند الشحن`)) : fileTitle(s, b(`eBL surrender refused`, `رُفض تسليم سند الشحن`)), comment?.trim() ? b(comment.trim(), comment.trim()) : c, "ebl");
  }
}

export type ReceivedEbl = {
  number: string; holder: string; platform: string; td: string; toOrder: boolean; issuedAt: string;
  carrier: { name: string; code?: string; provider?: "SMDG" | "NMFTA" };
  /** the carrier as its own platform names it (whom a surrender goes to), when the chain gives its code */
  carrierParty?: OtherPlatformParty;
  shipper: string;
  /** the company on Sila the transport document consigns the goods to, when it names one by Sila's code */
  consignee?: string;
  vessel?: string; voyage?: string; containers: string[]; packages: number; grossKg: number;
  history: EblElsewhere[];
  /** the port of loading as the document names it, and its UN/LOCODE when it gives one */
  pol?: string; polCode?: string;
  /** the carrier's visualisation of the eBL, when the envelope carried one */
  file?: DocFile;
  /** the day the goods were shipped on board, and their planned arrival, where the document states them */
  onBoard?: string; eta?: string;
};

/** The carrier of an eBL that arrived over DCSA: a company on Sila by its carrier code, or one recorded by name. */
function carrierOf(st: State, c: ReceivedEbl["carrier"]) {
  const known = c.code ? Object.values(st.orgs).find((o) => o.carrier?.code === c.code) : undefined;
  if (known) return known;
  const id = newOrgId(), n = { en: c.name.trim(), ar: c.name.trim() };
  return (st.orgs[id] = { id, kind: "carrier", name: n, short: n, country: "", city: b("", ""), verified: "unverified", member: false, email: "", ids: {}, ...(c.code ? { carrier: { code: c.code, provider: c.provider ?? "SMDG" } } : {}) });
}

/** A new eBL from DCSA data, on the holder's file for that shipment when one clearly matches (by the bill's number, or
 * a single open bill of lading from that shipper), otherwise among its eBLs to attach. */
function placeEbl(st: State, r: ReceivedEbl, carrier: Org, step: EblStep, platform: Bi, dcsa: NonNullable<Doc["ebl"]>["dcsa"]): string {
  const t = step.at;
  const files = st.shipments.filter((s) => !s.cancelled && (s.importer === r.holder || s.exporter === r.holder || s.broker === r.holder));
  const byNumber = files.filter((s) => s.refs.bl === r.number);
  // (a transport document names the shipper by its legal name; the file may know it by its short one)
  const open = files.filter((s) => s.mode === "sea" && blItemOf(s) && isOpen(blItemOf(s)!) && namedAs(st.orgs[s.exporter], r.shipper));
  const s = byNumber.length === 1 ? byNumber[0] : open.length === 1 ? open[0] : undefined;
  const id = uid("DOC");
  st.docs[id] = {
    id, type: "EBL", number: r.number, issuer: carrier.id, submittedBy: r.holder, person: "", at: t, version: 1, fingerprint: r.td, source: "link", date: r.issuedAt,
    vessel: r.vessel, voyage: r.voyage, container: listIn(r.containers, "en", { and: false }) || undefined, packages: r.packages || undefined, grossKg: r.grossKg || undefined,
    ...(r.consignee && st.orgs[r.consignee] ? { consignee: r.consignee } : {}), ...(r.polCode && placeOn(r.polCode, false) ? { pol: b(placeOn(r.polCode, false)!.name, placeOn(r.polCode, false)!.name), polCode: r.polCode } : r.pol ? { pol: b(r.pol, r.pol) } : {}),
    issuingBody: carrier.name, ...(r.file ? { file: r.file } : {}),
    ebl: { carrier: carrier.id, form: r.toOrder ? "to_order" : "straight", state: "active", holder: r.holder, platform, steps: [step], dcsa },
  };
  if (s) attachTo(st, s, st.docs[id]);
  notify(st, wsOf(st, r.holder), r.holder, b(`eBL ${r.number} from ${carrier.short.en}`, `سند شحن إلكتروني ${r.number} من ${carrier.short.ar}`), s ? b(`On ${s.id}`, `في ${s.id}`) : b("Attach it to its shipment file", "أرفقوها بملف شحنتها"), s ? fileHref(wsOf(st, r.holder), s.id) : "/trade/documents/", { mail: "ebl" });
  return id;
}

/** The dates a transport document states, where they are dates. */
const dated = (r: { onBoard?: string; eta?: string }) => ({ ...(r.onBoard && !Number.isNaN(Date.parse(r.onBoard)) ? { onBoard: new Date(r.onBoard).toISOString() } : {}),
  ...(r.eta && !Number.isNaN(Date.parse(r.eta)) ? { eta: new Date(r.eta).toISOString() } : {}) });

/** An eBL that left Sila over DCSA and is now coming back (from another platform, or refused by a carrier there). */
const away = (e: NonNullable<Doc["ebl"]>) => e.state === "elsewhere" || (e.state === "surrendered" && e.dcsa?.purpose === "surrender");

/**
 * An eBL another platform transferred to a company on Sila. It lands on the company's file for that shipment when one
 * clearly matches, otherwise among its received eBLs until it attaches it. An eBL that had left Sila and comes back is
 * the same document again.
 */
export function receiveEbl(st: State, _a: Actor | null, r: ReceivedEbl): string | undefined {
  if (!eblOn()) return undefined;
  // title comes only to a verified trading company that isn't suspended or held (it may have changed since the start)
  if (st.orgs[r.holder]?.kind !== "trading" || !eblReady(st, r.holder)) return undefined;
  const t = now();
  const back = Object.values(st.docs).find((d) => d.ebl?.dcsa?.td && d.ebl.dcsa.td === r.td);
  const step: EblStep = { at: t, kind: "received", by: r.holder, to: r.holder, platform: r.platform, history: r.history };
  if (back?.ebl) {
    // only an eBL that left Sila can come back; one held here can't arrive a second time
    if (!away(back.ebl)) return undefined;
    back.ebl.state = "active"; back.ebl.holder = r.holder; back.ebl.steps.push(step);
    const s = back.shipment ? st.shipments.find((x) => x.id === back.shipment) : undefined;
    if (s) addEvent(s, t, b(`eBL back on Sila from ${r.platform}, held by ${orgName(st, r.holder).en}`, `عاد سند الشحن الإلكتروني إلى صلة من ${r.platform} لدى ${orgName(st, r.holder).ar}`), b("Sila", "صلة"));
    return back.id;
  }
  return placeEbl(st, r, carrierOf(st, r.carrier), step, b(r.platform, r.platform), { td: r.td, shipper: r.shipper, ...(r.carrierParty ? { carrier: r.carrierParty } : {}), ...dated(r) });
}

/**
 * A carrier connected to Sila over DCSA's issuance API issued an eBL to a company on Sila: it is issued here, held by
 * that company, and goes back to the carrier over DCSA's surrender API.
 */
export function eblIssuedByCarrier(st: State, _a: Actor | null, carrierId: string, r: Omit<ReceivedEbl, "carrier" | "platform" | "history" | "carrierParty">): string | undefined {
  const carrier = st.orgs[carrierId];
  const holder = st.orgs[r.holder];
  if (!eblOn() || !carrier || carrier.kind !== "carrier" || !holder || holder.kind !== "trading" || !eblReady(st, r.holder)) return undefined;
  if (Object.values(st.docs).some((d) => d.ebl?.dcsa?.td === r.td)) return undefined;
  const step: EblStep = { at: now(), kind: "issued", by: carrier.id, to: r.holder };
  return placeEbl(st, { ...r, carrier: { name: carrier.name.en }, platform: "", history: [] }, carrier, step, b("Sila", "صلة"), { td: r.td, shipper: r.shipper, api: true, ...dated(r) });
}

function attachTo(st: State, s: Shipment, doc: Doc) {
  doc.shipment = s.id;
  // a bill "to order" that names no consignee is to the shipper's order: the file's supplier, when it is the shipper
  if (doc.ebl?.form === "to_order" && !doc.consignee && namedAs(st.orgs[s.exporter], doc.ebl.dcsa?.shipper)) doc.consignee = s.exporter;
  const it = blItemOf(s);
  if (it && isOpen(it)) { it.doc = doc.id; it.state = "checked"; it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn; }
  if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
  s.refs.bl ??= doc.number;
  if (doc.vessel) s.refs.vessel ??= doc.vessel;
  if (doc.voyage) s.refs.voyage ??= doc.voyage;
  if (doc.container) s.refs.container ??= doc.container;
  // (the day it has the goods on board, or else the day it was issued, is the day they left, and its planned arrival
  // when they arrive, where the file doesn't know them yet)
  const left = doc.ebl?.dcsa?.onBoard ?? doc.date;
  if (!s.etd && left && kwDay(left) <= kwDay(now())) s.etd = left;
  if (!s.eta && doc.ebl?.dcsa?.eta) s.eta = doc.ebl.dcsa.eta;
  addEvent(s, now(), b(`eBL ${doc.number} received from ${doc.ebl?.platform.en ?? "another platform"}`, `استُلمت سند الشحن الإلكتروني ${doc.number} من ${doc.ebl?.platform.ar ?? "منصة أخرى"}`), b("Sila", "صلة"));
  recheck(st, s);
}

/** The holder attaches a received eBL to its shipment file. */
export function attachEbl(st: State, a: Actor, docId: string, shipId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(!doc.shipment, "already_attached", "The eBL is already on a file", "سند الشحن الإلكتروني مرفق بملف بالفعل");
  need(holdsEbl(doc, a), "not_holder", "Only the eBL's holder attaches it to a file", "لا يرفق سند الشحن الإلكتروني بملف إلا حامله");
  need([s.importer, s.exporter, s.broker].includes(a.org), "not_on_file", "Attach it to a file you are on as its importer, supplier or broker", "أرفقوها بملف أنتم فيه مستورداً أو مورداً أو مخلّصاً");
  attachTo(st, s, doc);
  audit(st, a, wsOf(st, a.org), b(`Attached eBL ${doc.number} to ${s.id}`, `أرفق سند الشحن الإلكتروني ${doc.number} بالملف ${s.id}`));
}

// ------------------------------------------------------------------ bills of lading issued in Sila (research/13)

const blItemOf = (s: Shipment) => billRow(s);

/**
 * The supplier names the shipping line that sends the bill of lading (when no forwarder does): the line's documentation
 * desk gets its own link, and uploads the bill as it issued it.
 */
export function askLine(st: State, a: Actor, shipId: string, line: string | NewParty) {
  const s = ship(st, shipId);
  const it = blItemOf(s);
  need(it, "no_bill", "This file has no bill of lading to issue", "لا سند شحن لإصداره في هذا الملف");
  need(ownsBill(s, a), "not_yours", `The ${billOn(s).en} is another party's to arrange`, `يتولى طرف آخر ${billOn(s).ar}`);
  need(isOpen(it), "already_in", `The ${billOn(s).en} is already in`, `${billOn(s).ar} ${arFem(billOn(s).ar) ? "مقدّمة" : "مقدّم"} بالفعل`);
  const id = partyFor(st, line, "carrier", s.mode);
  need(id, "no_line", "Name the shipping line", "سمّوا الخط الملاحي");
  s.line = id;
  it.owner = id;
  // the line delivers the goods through its agent at the port: it is asked for the delivery order too, on the same
  // request, until the bill names that agent (and the importer or its broker can ask another: askForOrder)
  const order = s.mode === "sea" && !s.agent;
  if (order) { s.agent = id; for (const i of s.checklist) if (isOpen(i) && !i.doc && agentItem(st, i)) i.owner = id; }
  closeRequest(st, s, a.org);
  requestOf(st, s, id, a.org, s.checklist.filter((i) => i.owner === id && isOpen(i)).map((i) => i.key));
  // an eBL the line issues in Sila; a paper bill or a sea waybill it sends as it issued it (its e-mail asks it to send
  // the documents: "Open the transport document" asked it to open one it hadn't sent, 9 November)
  const ebl = s.billKind === "ebl";
  const act = ebl ? b("issue", "إصدار") : b("send", "إرسال");
  notify(st, "trade", id, b(`${orgName(st, a.org).en} asks you to ${act.en} the ${billOn(s).en}${ebl ? " in Sila" : ""}${order ? (hasArrived(s) ? ", and to issue the delivery order now that the goods are in" : ", and to issue the delivery order once the goods arrive") : ""}`, `يطلب ${orgName(st, a.org).ar} ${act.ar} ${billOn(s).ar}${ebl ? " في صلة" : ""}${order ? (hasArrived(s) ? "، وإصدار إذن التسليم وقد وصلت البضاعة" : "، وإصدار إذن التسليم عند وصول البضاعة") : ""}`), fileLine(s), `/trade/shipment/?id=${s.id}`, ebl ? { mail: "bill_of_lading" } : { mail: "documents_asked", asks: s.checklist.filter((i) => i.owner === id && isOpen(i)).map((i) => i.key) });
  addEvent(s, now(), b(`${orgName(st, id).en} asked to ${act.en} the ${billOn(s).en}`, `طُلب من ${orgName(st, id).ar} ${act.ar} ${billOn(s).ar}`), nameOf(st, a));
  tellParties(st, s, [a.org, id], ebl ? fileTitle(s, b(`${upperFirst(billOn(s).en)}: ${orgName(st, id).en} issues it in Sila`, `${billOn(s).ar}: يصدره ${orgName(st, id).ar} في صلة`))
    : fileTitle(s, b(`${upperFirst(billOn(s).en)}: ${orgName(st, id).en} sends it`, `${billOn(s).ar}: يرسلها ${orgName(st, id).ar}`)), b(`Named by ${orgName(st, a.org).en}`, `سمّاه ${orgName(st, a.org).ar}`));
}

/**
 * A party asked for documents hands them, on this file, to another company that sends them for it, as received from
 * it: the supplier to its forwarder at origin, a forwarder or the line to its agent (policy.ts canHandOver). All it
 * owes, those asked of it later too, or the ones it chooses (`keys`); never its own word, signature or payment
 * (engine.ts handable). The company is one on the file, or a forwarder or agent named by its company and e-mail, with
 * its own link. What it sends stays the party's document, issued by it and marked as sent for it.
 */
export function handOver(st: State, a: Actor, shipId: string, to: string | NewParty, keys?: string[]) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(!s.handedTo?.some((h) => h.from === a.org), "already_handed", "Another company already sends your documents: take them back first", "ترسل شركة أخرى مستنداتكم بالفعل: استعيدوها أولاً");
  need(st.people[a.person]?.org === a.org && canHandOver(st, s, a), "not_yours", "Only a party asked for documents on this file hands them to another company", "لا يسلّم مستنداته إلى شركة أخرى إلا طرف مطلوبة منه مستندات في هذا الملف");
  const id = typeof to === "string" ? (handTargets(st, s, a).includes(to) ? to : undefined)
    : to.name.trim() && to.email.trim() ? inviteOrg(st, a, to.name.trim(), to.country, to.email.trim(), "forwarder") : undefined;
  need(id && id !== a.org && !onImporterSide(s, id), "no_company", "Name the company: one on the file, or a forwarder or agent by its company and e-mail", "سمّوا الشركة: واحدة في الملف، أو وكيل شحن أو وكيلاً باسم شركته وبريده");
  const own = s.checklist.filter((i) => i.owner === a.org && handable(s, i) && isOpen(i) && !i.doc);
  const chosen = keys ? [...new Set(keys)] : undefined;
  need(!chosen || (chosen.length > 0 && chosen.every((k) => own.some((i) => i.key === k))), "not_handable", "Choose documents of yours still to send", "اختاروا من مستنداتكم ما لم يُرسل بعد");
  (s.handedTo ??= []).push({ from: a.org, to: id!, ...(chosen ? { keys: chosen } : {}), at: now(), by: a.person });
  // what the party was asked for so far goes on the company's request (one asked by none yet, all it owes now)
  const mine = st.requests.filter((r) => r.shipment === s.id && r.to === a.org);
  const asked = new Set(mine.flatMap((r) => r.keys));
  const sent = s.checklist.filter((i) => isOpen(i) && !i.doc && sendsFor(s, { org: id!, person: "" }, i) && !heldBack(st, s, i) && (!mine.length || asked.has(i.key))).map((i) => i.key);
  requestOf(st, s, id!, a.org, sent);
  const from = orgName(st, a.org), them = orgName(st, id!);
  notify(st, wsOf(st, id!), id!, fileTitle(s, b(`${from.en} asks you to send its documents`, `تطلب منكم ${from.ar} إرسال مستنداتها`)),
    b(`${sent.length} document${sent.length === 1 ? "" : "s"} to send for it, as it gives them to you: ${s.goods.en}.`, `${arDocsOf(sent.length, true)} لإرسالها عنها كما تسلّمها إليكم: ${s.goods.ar}.`), fileHref(wsOf(st, id!), s.id), { mail: "documents_asked", asks: sent });
  addEvent(s, now(), chosen ? b(`${from.en} handed ${chosen.length} of its documents to ${them.en}, which sends them for it`, `سلّم ${subjAr(st, s, a.org)} ${arDocsOf(chosen.length, true)} من مستنداته إلى ${subjAr(st, s, id!)} ليرسلها عنه`)
    : b(`${from.en} handed its documents to ${them.en}, which sends them for it`, `سلّم ${subjAr(st, s, a.org)} مستنداته إلى ${subjAr(st, s, id!)} ليرسلها عنه`), nameOf(st, a));
  tellParties(st, s, [a.org, id!], fileTitle(s, b(`${them.en} sends the documents for ${from.en}`, `يرسل ${subjAr(st, s, id!)} المستندات عن ${from.ar}`)), b(chosen ? `${chosen.length} of them, as ${from.en} gives them over` : `All of them, as ${from.en} gives them over`, chosen ? `${arDocsOf(chosen.length, true)} منها، كما تسلّمها ${from.ar}` : `كلها، كما تسلّمها ${from.ar}`));
  audit(st, a, wsOf(st, a.org), b(`Handed documents on ${s.id} to ${them.en}`, `سلّم مستندات في ${s.id} إلى ${them.ar}`));
}

/** The party takes its documents back from the company it handed them to: it sends the rest itself. */
export function takeBack(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const h = s.handedTo?.find((x) => x.from === a.org);
  need(takesBack(st, s, a) && h, "not_handed", "No other company sends your documents", "لا ترسل مستنداتكم شركة أخرى");
  s.handedTo = s.handedTo!.filter((x) => x !== h);
  if (!s.handedTo.length) delete s.handedTo;
  // the company's request keeps what is its own to send, or another party's it still sends for
  for (const r of st.requests) if (r.shipment === s.id && r.to === h!.to && r.state === "open") {
    r.keys = r.keys.filter((k) => { const i = s.checklist.find((x) => x.key === k); return !!i && (i.owner === h!.to || sendsFor(s, { org: h!.to, person: "" }, i)); });
    if (!r.keys.length) { r.state = "done"; r.takenBack = now(); }
  }
  const from = orgName(st, a.org);
  notify(st, wsOf(st, h!.to), h!.to, fileTitle(s, b(`${from.en} took its documents back`, `استعاد ${subjAr(st, s, a.org)} مستنداته`)), b("It sends the rest itself.", "ترسل الباقي بنفسها."), fileHref(wsOf(st, h!.to), s.id), { mail: "update" });
  addEvent(s, now(), b(`${from.en} took its documents back from ${orgName(st, h!.to).en}`, `استعاد ${subjAr(st, s, a.org)} مستنداته من ${orgName(st, h!.to).ar}`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Took the documents on ${s.id} back`, `استعاد المستندات في ${s.id}`));
}

/**
 * Under C and D terms the supplier books the transport: from its link it names its forwarder, which sends the transport
 * document from its own request. A forwarder already known by its e-mail is the same company.
 */
export function nameForwarder(st: State, a: Actor, shipId: string, fwd: string | NewParty) {
  const s = ship(st, shipId);
  need(canNameForwarder(s, a), "not_yours", "The supplier names its forwarder while the transport document is still to send", "يسمّي المورد وكيل شحنه ما دام مستند النقل لم يُرسل بعد");
  const id = typeof fwd === "string" ? (nameable(st, fwd, "forwarder") ? fwd : undefined)
    : fwd.name.trim() && fwd.email.trim() ? inviteOrg(st, a, fwd.name.trim(), fwd.country, fwd.email.trim(), "forwarder") : undefined;
  need(id && id !== a.org, "no_forwarder", "Name the forwarder: its company and e-mail", "سمّوا وكيل الشحن: اسم شركته وبريده");
  s.forwarder = id;
  // what a forwarder sends follows it: the transport document
  for (const i of s.checklist) {
    const kind = st.rules.find((r) => r.id === i.rule)?.owner;
    if (isOpen(i) && !i.doc && i.owner === a.org && kind === "forwarder") i.owner = ownerOf(kind, s);
  }
  // the supplier's link stops asking for it; the forwarder gets its own
  for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.state === "open") r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === a.org);
  // (its freight invoice follows the loading, as for the first forwarder: askFreight; manual run M4 F42, the second
  // forwarder asked for 3 documents where the first was asked for 1)
  const keys = s.checklist.filter((i) => i.owner === id && isOpen(i) && (i.type !== "FREIGHT" || shipped(s))).map((i) => i.key);
  if (keys.length) {
    requestOf(st, s, id, a.org, keys);
    notify(st, wsOf(st, id), id, b(`${orgName(st, a.org).en} needs ${keys.length} document${keys.length > 1 ? "s" : ""}`, `${orgName(st, a.org).ar} تطلب ${arDocsOf(keys.length, true)}`), fileLine(s), fileHref(wsOf(st, id), s.id), { mail: "documents_asked", asks: keys });
  }
  addEvent(s, now(), b(`${orgName(st, id).en} named as the forwarder`, `سُمّي ${orgName(st, id).ar} وكيلاً للشحن`), nameOf(st, a));
  tellParties(st, s, [a.org, id], fileTitle(s, b(`Forwarder: ${orgName(st, id).en} sends the transport document`, `وكيل الشحن: يرسل ${orgName(st, id).ar} مستند النقل`)), b(`Named by ${orgName(st, a.org).en}`, `سمّاه ${orgName(st, a.org).ar}`));
}

/**
 * A paper bill or a sea waybill is uploaded as the line or forwarder issued it in its own system: one made in Sila
 * can't carry the carrier's authority. An eBL is the one bill issued in Sila, by the line or the forwarder (its house
 * bill), between companies Sila has verified, and its title passes on Sila's register.
 */
export const UPLOAD_ONLY = b("A paper bill or a sea waybill is uploaded as the line or forwarder issued it; only an eBL is issued in Sila", "يُرفع سند الشحن الورقي أو مستند الشحن البحري غير القابل للتداول كما أصدره الخط أو وكيل الشحن؛ ولا يصدر في صلة إلا سند الشحن الإلكتروني");

/** The line or forwarder starts the eBL in Sila: from Sila's form, pre-filled from the file. */
export function startBl(st: State, a: Actor, shipId: string, source: BlForm["source"]) {
  const s = ship(st, shipId);
  const it = blItemOf(s);
  need(it, "no_bill", "This file has no bill of lading to issue", "لا سند شحن لإصداره في هذا الملف");
  need(ownsBill(s, a), "not_yours", `The ${billOn(s).en} is another party's to issue`, `يصدر ${billOn(s).ar} طرف آخر`);
  need(s.billKind === "ebl", "upload_only", UPLOAD_ONLY.en, UPLOAD_ONLY.ar);
  need(issuesEbl(st, a), "not_carrier", "An eBL is issued by the shipping line, or by the forwarder for its house bill: name the line that carries the goods", "يصدر سند الشحن الإلكتروني من الخط الملاحي، أو من وكيل الشحن لسند الشحن الخاص به: سمّوا الخط الذي ينقل البضاعة");
  if (s.bl) return;
  s.bl = blDraft(st, s, a.org, source);
  addEvent(s, now(), b(`${upperFirst(billOn(s).en)} started in Sila`, `بدأ إعداد ${billOn(s).ar} في صلة`), nameOf(st, a));
}

/** What the issuer edits on a draft bill: the rest (who issues it, its state, its history) is the rules'. */
export const BL_EDITABLE = ["number", "vessel", "voyage", "pol", "polCode", "pod", "onBoard", "eta", "containers", "shared", "goods", "marks", "freight", "originals", "consignee", "toOrder", "notify", "booking", "terms", "receipt", "delivery"] as const;
export const blEdits = (f: BlForm): Partial<BlForm> => Object.fromEntries(BL_EDITABLE.filter((k) => f[k] !== undefined).map((k) => [k, f[k]]));

/** The issuer saves the draft (or the amendment). */
export function saveBl(st: State, a: Actor, shipId: string, patch: Partial<BlForm>) {
  const s = ship(st, shipId);
  need(s.bl, "no_bill", `The ${billOn(s).en} isn't started yet`, `لم يبدأ إعداد ${billOn(s).ar} بعد`);
  need(issuesTheBill(s, a), "not_issuer", "Only the bill's issuer works on it", "لا يعمل على سند الشحن إلا مُصدِره");
  need(s.bl.state === "draft" || s.bl.state === "changes", "bill_locked", "The bill changes only as a draft, or when a change was asked", "لا يُعدّل سند الشحن إلا مسودةً أو عند طلب تعديل");
  const { number, vessel, voyage, onBoard, eta, containers, shared, goods, marks, freight, originals, consignee, toOrder, notify: to, booking, terms, receipt, delivery } = patch;
  need(originals === undefined || (Number.isInteger(originals) && originals >= 1 && originals <= 9), "bad_originals", "The originals issued are a whole number, one to nine", "عدد الأصول الصادرة عدد صحيح من واحد إلى تسعة");
  need(datesInOrder(onBoard ?? s.bl.onBoard, eta), "arrives_before_loading", "The goods arrive after they are loaded", "تصل البضاعة بعد شحنها");
  // consigned to the importer, to the shipper's own order (under any terms: the seller keeps control until it endorses
  // it on), or to the order of the bank a credit or collection goes through, as the parties instructed (a bank only with
  // its agreement, URC 522, Art. 10(a)); notify the importer or its broker
  need(consignee === undefined || consignee === s.importer || consignee === creditBank(st, s) || consignee === s.exporter, "bad_consignee",
    "The consignee is the importer, the shipper's own order, or the bank its credit or collection goes through", "المرسل إليه هو المستورد، أو لأمر الشاحن، أو البنك الذي يمر عبره اعتماده أو تحصيله");
  // a bill to the shipper's order is to order: it reaches the importer only by endorsement
  need((consignee ?? s.bl.consignee) !== s.exporter || (toOrder ?? s.bl.toOrder), "shipper_to_order", "A bill to the shipper is made out to its order, to be endorsed on", "سند الشحن باسم الشاحن يكون لأمره ليُظهَّر");
  // amending a bill already issued: its consignee, and whether it is to order, stay as issued (title passes as it was
  // issued, and the eBL's record keeps both)
  need(!s.bl.doc || ((consignee === undefined || consignee === s.bl.consignee) && (toOrder === undefined || toOrder === s.bl.toOrder)), "title_fixed",
    "An issued bill keeps its consignee and whether it is to order: title passes on as it was issued", "يبقى المرسل إليه في السند الصادر، وكونه لأمر أو اسمياً، كما صدر: تنتقل الملكية كما صدر");
  need(to === undefined || to === s.importer || to === s.broker, "bad_notify", "Notify the importer or its broker", "جهة الإخطار هي المستورد أو مخلّصه");
  let { pol, polCode } = patch;
  // the port of loading picked from UN/LOCODE's list is named as the list names it; the port of discharge is a post
  if (polCode) {
    const at = placeOn(polCode, false);
    need(at !== null, "place_from_list", "Pick the port of loading from UN/LOCODE's list of places", "اختاروا ميناء الشحن من قائمة الأماكن الدولية (UN/LOCODE)");
    if (at) pol = at.name;
  } else if (pol !== undefined) polCode = undefined;
  const pod = patch.pod !== undefined && POSTS[patch.pod] ? patch.pod : undefined;
  // the bill's number is the issuer's own, until it is issued
  const num = !s.bl.doc && number !== undefined ? number.trim() : undefined;
  if (pol !== undefined && !polCode) delete s.bl.polCode;
  s.bl = { ...s.bl, ...Object.fromEntries(Object.entries({ number: num, vessel, voyage, pol, polCode, pod, onBoard, eta, containers, shared, goods, marks, freight, originals, consignee, toOrder, notify: to, booking: booking?.trim(), terms, receipt, delivery }).filter(([, v]) => v !== undefined)) };
}

/** The draft goes to the shipper to check. */
export function sendBlForCheck(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(s.bl, "no_bill", `The ${billOn(s).en} isn't started yet`, `لم يبدأ إعداد ${billOn(s).ar} بعد`);
  need(issuesTheBill(s, a), "not_issuer", "Only the bill's issuer works on it", "لا يعمل على سند الشحن إلا مُصدِره");
  need(s.bl.state === "draft" || s.bl.state === "changes", "bill_locked", "The bill changes only as a draft, or when a change was asked", "لا يُعدّل سند الشحن إلا مسودةً أو عند طلب تعديل");
  need(blComplete(s.bl), "bill_incomplete", "The bill isn't complete: its number, booking, vessel, voyage, port of loading, date on board, expected arrival, the goods, and the containers with their seals or that the goods share one", "سند الشحن غير مكتمل: رقمه والحجز والسفينة والرحلة وميناء الشحن وتاريخ الشحن وموعد الوصول المتوقع والبضاعة والحاويات بأختامها أو أنها ضمن حاوية مشتركة");
  s.bl.state = "checking";
  notify(st, "trade", s.bl.shipper, fileTitle(s, b(`Check the draft eBL`, `راجعوا مسودة سند الشحن الإلكتروني`)), b(`From ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`), `/trade/shipment/?id=${s.id}`, { mail: "bill_of_lading" });
  addEvent(s, now(), b(`Draft ${billOn(s).en} sent to ${orgName(st, s.bl.shipper).en} to check`, `أُرسلت مسودة سند الشحن إلى ${orgName(st, s.bl.shipper).ar} للمراجعة`), nameOf(st, a));
}

/** The company an approved draft eBL still waits on, its issuer or its shipper, until Sila has verified it: an eBL is
 * issued only between verified companies (issueBl). */
const eblWaitsOn = (st: State, s: Shipment) => (s.bl ? [s.bl.issuer, s.bl.shipper].find((o) => !eblReady(st, o)) : undefined);
/** A company just verified: the issuer of each approved draft eBL that waited on it is told it can issue now. */
function eblIssuable(st: State, org: string) {
  for (const s of st.shipments)
    if (s.bl?.state === "approved" && !s.cancelled && (s.bl.issuer === org || s.bl.shipper === org) && !eblWaitsOn(st, s))
      notify(st, "trade", s.bl.issuer, fileTitle(s, b("Ready to issue the eBL", "سند الشحن الإلكتروني جاهز للإصدار")),
        s.bl.issuer === org ? b("Sila has verified your company: issue the eBL now.", "وثّقت صلة شركتكم: أصدروا سند الشحن الإلكتروني الآن.")
          : b(`Sila has verified ${orgName(st, org).en}: issue the eBL now.`, `وثّقت صلة ${orgName(st, org).ar}: أصدروا سند الشحن الإلكتروني الآن.`), `/trade/shipment/?id=${s.id}`, { mail: "bill_of_lading" });
}

/** The shipper approves the draft or asks for a change. */
export function answerBl(st: State, a: Actor, shipId: string, approve: boolean, note = "") {
  const s = ship(st, shipId);
  need(s.bl, "no_bill", `The ${billOn(s).en} isn't started yet`, `لم يبدأ إعداد ${billOn(s).ar} بعد`);
  need(checksDraftBill(s, a), "not_shipper", "Only the shipper checks the draft bill", "لا يراجع مسودة سند الشحن إلا الشاحن");
  need(s.bl.state === "checking", "not_with_you", "The draft isn't with you to check", "المسودة ليست لديكم للمراجعة");
  s.bl.state = approve ? "approved" : "changes";
  if (note.trim()) s.bl.notes.push({ at: now(), by: a.person, text: note.trim() });
  // (ready to issue only once both companies are verified: else who it waits on, and the issuer told when it is, by
  // eblIssuable; manual run 4, M44)
  const waits = approve ? eblWaitsOn(st, s) : undefined;
  const ready = !waits ? b("Ready to issue.", "جاهزة للإصدار.") : waits === s.bl.issuer ? b("Issued once Sila has verified your company.", "يصدر بعد أن توثّق صلة شركتكم.")
    : b(`Issued once Sila has verified ${orgName(st, waits).en}: Sila tells you when.`, `يصدر بعد أن توثّق صلة ${orgName(st, waits).ar}، وتُبلغكم صلة بذلك.`);
  notify(st, "trade", s.bl.issuer, approve ? fileTitle(s, b(`Draft eBL approved`, `اعتُمدت مسودة سند الشحن الإلكتروني`)) : fileTitle(s, b(`Change asked on the draft eBL`, `طُلب تعديل على مسودة سند الشحن الإلكتروني`)), note.trim() ? { en: note.trim(), ar: note.trim() } : ready, `/trade/shipment/?id=${s.id}`, { mail: "bill_of_lading" });
  addEvent(s, now(), approve ? b(`${orgName(st, a.org).en} approved the draft eBL`, `اعتمد ${orgName(st, a.org).ar} مسودة سند الشحن الإلكتروني`) : b(`${orgName(st, a.org).en} asked for a change: ${note.trim()}`, `طلب ${orgName(st, a.org).ar} تعديلاً: ${note.trim()}`), nameOf(st, a));
}

/** Can this company hold or issue an eBL: verified, having accepted Sila's eBL Rulebook (or accepting it now, by its signature). */
export { eblReady };
// a shipped bill is issued once the goods are on board (a day's grace for a port ahead of Kuwait)
export const onBoardYet = (bl: { onBoard?: string }) => !bl.onBoard || kwDay(bl.onBoard) <= kwDay(new Date(clock() + 864e5).toISOString());

/**
 * The issuer signs the bill of lading: an eBL to order issued to the shipper, a sea waybill to the consignee, or a
 * paper bill Sila prints for the issuer to sign and courier. An amendment the holder asked for is issued as a new
 * version of the same bill, with the holder unchanged.
 */
/** A party Sila is told about by name and e-mail (not on Sila yet): it works from request links. */
export type NewParty = { name: string; email: string; country: string };
/** A new company's id: short in the demo, the full random id in the real product (a short one could collide). */
const newOrgId = (demoLen = 7) => `org-${uid("").toLowerCase().slice(1, fabricating() ? demoLen : undefined)}`;
/**
 * A company named on a file by its id: one of the kind its role takes, as the screens offer it.
 * Never a public body, Sila, a brokerage or an importer; a company not on Sila yet is named by its e-mail instead.
 */
function nameable(st: State, id: string, role: "exporter" | "forwarder" | "carrier" | "bank") {
  const o = st.orgs[id];
  // a browser holds only the companies its viewer sees (one just invited isn't among them yet): the server judges
  if (!o) return partialState();
  if (o.removed) return false;
  if (role === "bank") return o.kind === "bank";
  // a shipping line or agent, or a forwarder that issues its own bill and acts as the agent here
  if (role === "carrier") return o.kind === "carrier" || (o.kind === "trading" && o.profile === "forwarder");
  return o.kind === "trading" && o.profile === role;
}
/** The party named, or a refusal: the screens offer no other. */
function named(st: State, x: string | NewParty, kind: "carrier" | "bank", mode?: Mode): string {
  const id = partyFor(st, x, kind, mode);
  need(id, kind === "bank" ? "not_a_bank" : "not_a_carrier", kind === "bank" ? "Name the bank from the list, or by its trade finance e-mail" : "Name the shipping line or agent from the list, or by its company and e-mail",
    kind === "bank" ? "اختر البنك من القائمة، أو اذكره ببريد تمويل التجارة لديه" : "اختر الخط الملاحي أو الوكيل من القائمة، أو اذكر شركته وبريدها");
  return id!;
}
/** The party named; one named by its company and e-mail is added, a carrier with the mode of the file it was named on
 * (an airline's cargo agent named on an air file isn't offered as a shipping agent at a seaport). */
function partyFor(st: State, x: string | NewParty, kind: "carrier" | "bank", mode?: Mode): string | undefined {
  if (typeof x === "string") return nameable(st, x, kind) ? x : undefined;
  const email = x.email.trim().toLowerCase();
  const known = Object.values(st.orgs).find((o) => o.kind === kind && !o.removed && o.email.trim().toLowerCase() === email);
  if (known) return known.id;
  const id = newOrgId();
  const n = (kind === "bank" ? kwBank(x.name)?.name : undefined) ?? { en: x.name.trim(), ar: x.name.trim() };
  st.orgs[id] = { id, kind, name: n, short: n, country: x.country, city: b("", ""), verified: "unverified", member: false, email: x.email.trim(), ids: {}, ...(kind === "carrier" && mode ? { modes: [mode] } : {}) };
  st.people[`p-${id}`] = contactFor(id, x.email, kind);
  return id;
}
/** Shipped on board: the file leaves on the bill's date and arrives when the carrier's schedule has it, and the deadlines that count from them follow. */
function billDates(s: Shipment, bl: { onBoard?: string; eta?: string }) {
  if ((!bl.onBoard || bl.onBoard === s.etd) && (!bl.eta || bl.eta === s.eta)) return;
  if (bl.onBoard) s.etd = bl.onBoard;
  if (bl.eta) s.eta = bl.eta;
  for (const x of s.checklist) if (x.addedBy === "rules") x.dueAt = ruleDueAt(x, s);
}

/** The desk at a carrier or a bank that isn't on Sila: named by its mailbox until someone claims the account. */
const contactFor = (org: string, mail: string, kind: "carrier" | "bank" = "carrier"): Person => {
  const at = mail.trim().toLowerCase().split("@")[0];
  return { id: `p-${org}`, org, name: { en: at, ar: at }, role: kind === "bank" ? b("Trade finance", "تمويل التجارة") : b("Documentation", "المستندات"), admin: true, email: mail.trim(), unnamed: true };
};

export function issueBl(st: State, a: Actor, shipId: string, kind: BlKind, acceptTerms = false, agent?: string | NewParty, onBoard?: string) {
  const s = ship(st, shipId);
  const bl = s.bl;
  const it = blItemOf(s);
  need(bl && it, "no_bill", `The ${billOn(s).en} isn't started yet`, `لم يبدأ إعداد ${billOn(s).ar} بعد`);
  need(issuesTheBill(s, a), "not_issuer", "Only the bill's issuer issues it", "لا يصدر سند الشحن إلا مُصدِره");
  // the day the goods actually went on board, which the carrier states as it issues: the draft's day was planned, and
  // the on-board notation is the carrier's own (UCP 600 Art. 20(a)(ii)). Not a day still to come
  if (onBoard && !(!!bl.doc && bl.state !== "issued")) {
    need(!Number.isNaN(Date.parse(onBoard)) && onBoardYet({ onBoard }), "not_on_board", "The date on board can't be a day still to come", "لا يكون تاريخ الشحن يوماً لم يأتِ بعد");
    bl.onBoard = onBoard;
  }
  need(fabricating() || blComplete(bl), "bill_incomplete", "The bill isn't complete: its number, booking, vessel, voyage, port of loading, date on board, expected arrival, the goods, and the containers with their seals or that the goods share one", "سند الشحن غير مكتمل: رقمه والحجز والسفينة والرحلة وميناء الشحن وتاريخ الشحن وموعد الوصول المتوقع والبضاعة والحاويات بأختامها أو أنها ضمن حاوية مشتركة");
  const amending = !!bl.doc && bl.state !== "issued";
  need(amending || bl.state !== "issued", "already_issued", `The ${billOn(s).en} is already issued`, `صدرت ${billOn(s).ar} بالفعل`);
  // the form the buyer and seller agreed, as the importer recorded it: the issuer issues that one, or the importer changes it
  const agreed = s.billKind && { ebl: b("an eBL", "سند شحن إلكتروني"), paper: b("a paper bill of lading", "سند شحن ورقي"), swb: b("a sea waybill", "مستند شحن بحري غير قابل للتداول") }[s.billKind];
  need(amending || !agreed || kind === s.billKind, "bill_kind_agreed", `The file asks for ${agreed?.en}: issue that, or the importer changes it on the file`,
    `يطلب الملف ${agreed?.ar}: أصدروها، أو يغيّرها المستورد في الملف`);
  need(onBoardYet(bl), "not_on_board", `The goods go on board on ${fmtDate(bl.onBoard, "en")}: the bill is issued once they are`, `تُشحن البضاعة في ${fmtDate(bl.onBoard, "ar")}: تصدر سند الشحن بعد شحنها`);
  // the shipper's approval of the draft: the issuer may issue without it, at its discretion (recorded)
  const open = amending || bl.state === "approved" ? [] : [flag("not_approved", "The shipper hasn't approved the draft yet", "لم يعتمد الشاحن المسودة بعد")];
// only an eBL is issued in Sila: a paper bill or a sea waybill is uploaded as its issuer issued it (startBl)
  need(kind === "ebl", "upload_only", UPLOAD_ONLY.en, UPLOAD_ONLY.ar);
  need(eblOn(), "ebl_off", EBL_OFF.en, EBL_OFF.ar);
  // (the eBL is issued to its shipper, a straight one too, which hands it to the consignee it names: both the issuer and
  // that first holder verified, as the line's step says, plan.ts)
  need(eblReady(st, a.org) && eblReady(st, bl.shipper), "not_verified", "An eBL is issued only between companies Sila has verified", "لا يصدر سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة");
  // the issuer's signature accepts Sila's eBL Rulebook for its company, once a version (eBL Rulebook, 2.2)
  if (acceptTerms) acceptRulebook(st.orgs[a.org], a.person, now());
  need(rulebookAccepted(st.orgs[a.org]), "no_terms", "Accept Sila's eBL Rulebook first: your signature accepts it", "اقبلوا قواعد صلة لسند الشحن الإلكتروني أولاً: يقبلها توقيعكم");
  const t = now();
  const containers = listIn(bl.containers.map((c) => c.no), "en", { and: false }) || undefined;
  if (amending) {
    const doc = st.docs[bl.doc!];
    doc.version += 1; doc.vessel = bl.vessel; doc.voyage = bl.voyage; doc.container = containers; if (bl.onBoard) doc.onBoard = bl.onBoard;
    doc.packages = bl.goods.reduce((n, g) => n + g.packages, 0); doc.grossKg = bl.goods.reduce((n, g) => n + g.grossKg, 0);
    doc.fingerprint = digest(`${doc.id}|v${doc.version}|${t}`);
    if (doc.ebl) doc.ebl.steps.push({ at: t, kind: "amended", by: a.org, to: doc.ebl.holder, note: bl.amend?.text, person: a.person });
    bl.version += 1; bl.state = "issued"; bl.amend = undefined;
    // a bill a bank refused is corrected by its amendment: the documents are presented again (presentationDue)
    if (it.state === "needs_correction") { it.state = "checked"; it.reason = undefined; it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn; }
    s.refs.vessel = bl.vessel || undefined; s.refs.voyage = bl.voyage || undefined; s.refs.container = containers;
    // the ports it states as amended (Maritime Commercial Law, Art. 176(3)), as on issue
    if (bl.pol.trim()) { doc.pol = { en: bl.pol.trim(), ar: bl.pol.trim() }; if (bl.polCode) doc.polCode = bl.polCode; }
    if (POSTS[bl.pod]) doc.pod = { ...POSTS[bl.pod].name };
    // the amended dates are the file's from now on
    { const was = s.eta; billDates(s, bl); paymentDates(st, s); agenciesOnArrival(st, s, was); }
    // and the file's checks read the bill as amended
    recheck(st, s);
    addEvent(s, t, b(`${upperFirst(billOn(s).en)} ${bl.number} amended (version ${bl.version})`, `عُدّلت سند الشحن ${bl.number} (الإصدار ${bl.version})`), nameOf(st, a));
    tellParties(st, s, a.org, fileTitle(s, b(`${upperFirst(billOn(s).en)} amended`, `عُدّلت ${billOn(s).ar}`)), b(`Version ${bl.version}`, `الإصدار ${bl.version}`), "bill_of_lading");
    return;
  }
  const type: DocType = "EBL";
  const doc = readDocument(s, type, a.org, a.person, t, { source: "link", issuer: a.org, number: bl.number });
  doc.vessel = bl.vessel; doc.voyage = bl.voyage; doc.container = containers; doc.consignee = bl.consignee;
  // its on-board notation: the date of shipment the credit's checks and its presentation period count from (UCP 600 Art. 20(a)(ii))
  if (bl.onBoard) doc.onBoard = bl.onBoard;
  // the ports the bill states (Maritime Commercial Law, Art. 176(3)): its copies and checks read them from the record
  if (bl.pol.trim()) { doc.pol = { en: bl.pol.trim(), ar: bl.pol.trim() }; if (bl.polCode) doc.polCode = bl.polCode; }
  if (POSTS[bl.pod]) doc.pod = { ...POSTS[bl.pod].name };
  doc.packages = bl.goods.reduce((n, g) => n + g.packages, 0); doc.grossKg = bl.goods.reduce((n, g) => n + g.grossKg, 0);
  doc.issuingBody = st.orgs[a.org].name;
  holdFor(st, s, bl.consignee);
  askFreight(st, s);
  // every bill is issued to its shipper, a straight one too: it passes it on by hand to the consignee it names
  // (Maritime Commercial Law, Art. 177), so the banks hold it on the way when the goods are paid through them
  const holder = bl.shipper;
  doc.ebl = { carrier: a.org, form: bl.toOrder ? "to_order" : "straight", state: "active", holder, platform: b("Sila", "صلة"), steps: [{ at: t, kind: "issued", by: a.org, to: holder, person: a.person }] };
  st.docs[doc.id] = doc;
  it.doc = doc.id; it.state = "checked"; it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn;
  if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
  bl.kind = kind; bl.state = "issued"; bl.doc = doc.id;
  s.refs.bl = bl.number; s.refs.vessel = bl.vessel || undefined; s.refs.voyage = bl.voyage || undefined; s.refs.container = containers;
  loadedAt(st, s, bl.pol.trim() ? { en: bl.pol.trim(), ar: bl.pol.trim() } : undefined, bl.polCode);
  { const was = s.eta; billDates(s, bl); paymentDates(st, s); agenciesOnArrival(st, s, was); }
  // an eBL travels on the register: no originals on paper
  s.originals = undefined;
  // the delivery order is issued at the port of discharge: a forwarder in Kuwait issues it for its house bill; a
  // forwarder abroad, like the line, through the agent it names there (the demo has its own)
  const ownOrder = bl.house && isHome(st.orgs[a.org]?.country);
  const lineAgent = agent ? named(st, agent, "carrier", s.mode) : fabricating() && !ownOrder ? AGENT : undefined;
  // the agent the bill names takes the delivery order over from the line asked for it until then (as on an upload)
  const toAgent = ownOrder ? a.org : lineAgent;
  if (s.mode === "sea" && toAgent && (!s.agent || (s.agent === s.line && toAgent !== s.line))) moveAgent(st, s, toAgent, s.importer, a.org);
  addEvent(s, t, b(`eBL ${bl.number} issued in Sila to ${orgName(st, holder).en}`, `صدر سند الشحن الإلكتروني ${bl.number} في صلة إلى ${orgName(st, holder).ar}`), nameOf(st, a));
  goneAhead(st, s, a, "bl:issue", open);
  recheck(st, s);
  applyCredit(st, s);
  closeRequest(st, s, a.org);
  // the bill goes to the importer first, and to its shipper, who checked the draft
  // (the holder reads it as its own)
  // (the eBL by its name, never a bill of lading as well: D474)
  const issued = fileTitle(s, b(`${docOn(s, "EBL", "short").en} issued`, `صدر ${docOn(s, "EBL", "short").ar}`)), how = (p: string) => (p === holder ? b("eBL, held by you", "إلكترونية، لديكم") : b(`eBL, held by ${orgName(st, holder).en}`, `إلكترونية، لدى ${orgName(st, holder).ar}`));
  tellImporterOf(st, s, a, issued, how(s.importer), "bill_of_lading");
  if (bl.shipper !== a.org && bl.shipper !== s.importer) notify(st, wsOf(st, bl.shipper), bl.shipper, issued, how(bl.shipper), fileHref(wsOf(st, bl.shipper), s.id), { mail: "bill_of_lading" });
  audit(st, a, wsOf(st, a.org), b(`Issued ${type} ${bl.number} for ${s.id}`, `أصدر ${type} ${bl.number} للملف ${s.id}`));
}

/**
 * The holder passes the eBL's title on, to whoever may take it next (parties.ts titleNext: the bill's form and how the
 * goods are paid for), or a bank returns it to whoever presented it. A bank does so under its own reference: honouring,
 * releasing or refusing is its decision, in its own system; Sila records it. Both companies must be verified on Sila
 * and have accepted its eBL terms (Law 20/2014, Art. 4).
 */
export function transferEbl(st: State, a: Actor, shipId: string, docId: string, to: string, ref = "", note = "", acceptTerms = false, maturity?: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  need(doc.shipment === s.id, "not_on_file", "This eBL isn't on this file", "سند الشحن الإلكتروني ليست على هذا الملف");
  need(holdsEbl(doc, a), "not_holder", "Only the eBL's holder passes it on", "لا ينقل سند الشحن الإلكتروني إلا حامله");
  need(doc.ebl.state === "active", "ebl_not_active", "The eBL isn't active: it was surrendered, switched to paper, or is on another platform", "سند الشحن الإلكتروني غير سارٍ: سُلّم أو حُوّل إلى سند ورقي أو هو على منصة أخرى");
  need(canTransferEbl(st, a, doc.ebl), "not_holder", "Only the eBL's holder passes it on", "لا ينقل سند الشحن الإلكتروني إلا حامله");
  // asked to be amended, it is with its issuer until reissued: it doesn't move meanwhile (DCSA, surrender for amendment)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", "An amendment is asked: the eBL passes on once its issuer has reissued it", "طُلب تعديل سند الشحن: ينتقل بعد أن يعيد مُصدِره إصداره");
  const step = titleNextNow(st, s, doc.ebl, doc.consignee).find((x) => x.to === to);
  // (the importer, from the bank the documents went to, only as it releases them: refused, they are returned)
  need(step || !(to === s.importer && a.org === s.bank), "not_released", `Endorsing it to ${orgName(st, s.importer).en} releases the documents: not while you hold them refused; return them, or honour them first`,
    `تظهيرها إلى ${orgName(st, s.importer).ar} إفراج عن المستندات: لا يكون وهي لديكم مرفوضة؛ أعيدوها، أو أوفوا بها أولاً`);
  need(step, "not_next", "That company can't take this eBL now: title follows the bill's form and how the goods are paid for", "لا يمكن لهذه الشركة أن تتسلم سند الشحن الآن: تنتقل الملكية وفق شكل سند الشحن وطريقة الدفع");
  need(!(to === s.importer && a.org === s.bank) || saleBeforeRelease(s), "sale_first", `Record your Murabaha sale of the goods to ${orgName(st, s.importer).en} first: the eBL passes to it once sold`, `سجّلوا أولاً بيعكم البضاعة مرابحةً إلى ${orgName(st, s.importer).ar}: ينتقل إليها سند الشحن بعد بيعها`);
  need(eblReady(st, a.org) && eblReady(st, to), "not_verified", "An eBL passes only between companies Sila has verified", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة");
  // the holder's signature accepts Sila's eBL Rulebook for its company, once a version (eBL Rulebook, 2.2)
  if (acceptTerms) acceptRulebook(st.orgs[a.org], a.person, now());
  need(rulebookAccepted(st.orgs[a.org]), "no_terms", "Accept Sila's eBL Rulebook first: your signature accepts it", "اقبلوا قواعد صلة لسند الشحن الإلكتروني أولاً: يقبلها توقيعكم");
  need(step.kind !== "return" || note.trim(), "no_reason", "Say why the documents are refused", "اذكروا سبب رفض المستندات");
  const t = now();
  // against acceptance, the bank endorsing it to the importer records the draft accepted, with its maturity
  const accepting = to === s.importer && st.orgs[a.org]?.kind === "bank" && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).includes("accepted"));
  if (accepting) acceptedMaturity(st, s, a, t, maturity);
  // (a bill to the order of a named party goes to that party by hand, unendorsed; it is endorsed from there on)
  const hand = step.kind !== "return" && byHand(doc.ebl, doc.consignee);
  doc.ebl.steps.push({ at: t, kind: step.kind === "return" ? "returned" : "endorsed", by: a.org, to, person: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
  doc.ebl.holder = to;
  // the eBL back with the bank the goods are consigned to (presented again after it returned it with the documents
  // refused): the bank holds the goods again, its giving them up with the return undone
  if (s.bankHold?.bank === to && s.bankHold.released?.to) s.bankHold.released = undefined;
  // an eBL travels on the register, not by courier: the bank a set went to holds its bill once the eBL reaches it, and
  // examines or presents the set from then (UCP 600 Art. 14(b), URC 522 Art. 6)
  // (the certificates an agency takes only on paper still go by courier: the set counts as received once they are in too)
  if (step.kind !== "return" && st.orgs[to]?.kind === "bank")
    for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === to && awaitingOriginals(x)))
      if (!certsToBank(st, s, set.docs).length || set.paperIn) set.received = { at: t, by: a.person, ...(set.paperIn?.ref ? { ref: set.paperIn.ref } : {}) };
  // the bank the goods are consigned to, endorsing the eBL to the importer, releases them
  // against acceptance, a bank hands the documents over on the importer's acceptance of the draft presented to it with
  // them (URC 522, Art. 7(c))
  need(!(to === s.importer && st.orgs[a.org]?.kind === "bank" && s.payment === "cad" && s.collection === "da") || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && !!x.presentedAt),
    "no_set", "Against acceptance, the documents go to the importer from a set presented to you, on its acceptance", "في التحصيل مقابل القبول تُسلَّم المستندات إلى المستورد من مجموعة قُدّمت إليكم، عند قبوله");
  if (to === s.importer) {
    bankReleased(st, s, a, ref.trim() || doc.number);
    // a bank endorsing the eBL to the importer releases the documents presented to it: one act, its one reference;
    // against acceptance, the importer accepted the draft (its maturity given), and the bank's part runs to maturity;
    // under a collection it ends once the proceeds are remitted (URC 522, Art. 16), as on a paper bill
    if (a.org === s.bank && s.payment === "lc") s.bankSettled = t;
    if (st.orgs[a.org]?.kind === "bank") for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).some((k) => k === "released" || k === "accepted"))) {
      const kind = nextActs(s, set, st.bankSets).includes("accepted") ? "accepted" as const : "released" as const;
      set.acts = [...(set.acts ?? []), { kind, ref: ref.trim() || doc.number, at: t, by: a.person, ...(kind === "accepted" ? { maturity } : {}) }];
      addEvent(s, t, kind === "accepted"
        ? b(`${orgName(st, a.org).en}: draft accepted, maturing ${fmtDate(maturity!, "en")}; documents of set ${set.id} released to ${orgName(st, s.importer).en} with the eBL (${ref.trim() || doc.number})`, `${orgName(st, a.org).ar}: قُبلت الكمبيالة وتستحق في ${fmtDate(maturity!, "ar")}؛ أُفرج عن مستندات المجموعة ${set.id} إلى ${orgName(st, s.importer).ar} مع سند الشحن الإلكتروني (${ref.trim() || doc.number})`)
        : b(`${orgName(st, a.org).en}: documents of set ${set.id} released to ${orgName(st, s.importer).en} with the eBL (${ref.trim() || doc.number})`, `${orgName(st, a.org).ar}: أُفرج عن مستندات المجموعة ${set.id} إلى ${orgName(st, s.importer).ar} مع سند الشحن الإلكتروني (${ref.trim() || doc.number})`), orgName(st, a.org), "banks");
    }
    if (a.org === s.bank) tellBrokerIfReady(st, s, a.org);
  }
  // a bank returning the eBL to whoever passed it returns the documents presented with it: one act, its one reference,
  // as recording the return returns the eBL with them (URC 522 Art. 26; UCP 600 Art. 16(c)(iii)(b))
  if (step.kind === "return" && st.orgs[a.org]?.kind === "bank") for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).includes("returned"))) {
    set.acts = [...(set.acts ?? []), { kind: "returned", ref: ref.trim() || doc.number, at: t, by: a.person, ...(note.trim() ? { note: note.trim() } : {}), ...(protestOnReturn(s, set) ? { protested: true as const } : {}) }];
    addEvent(s, t, b(`${orgName(st, a.org).en}: documents of set ${set.id} returned to ${orgName(st, to).en} with the eBL, reference ${ref.trim() || doc.number}`, `${orgName(st, a.org).ar}: أُعيدت مستندات المجموعة ${set.id} إلى ${orgName(st, to).ar} مع سند الشحن الإلكتروني، المرجع ${ref.trim() || doc.number}`), orgName(st, a.org), "banks");
    bankReleased(st, s, a, ref.trim() || doc.number, to);
  }
  const from = orgName(st, a.org), toName = orgName(st, to);
  const said = step.kind === "return"
    ? b(`eBL returned by ${from.en} to ${toName.en}${ref.trim() ? ` (${ref.trim()})` : ""}: ${note.trim()}`, `أعاد ${from.ar} سند الشحن الإلكتروني إلى ${toName.ar}${ref.trim() ? ` (${ref.trim()})` : ""}: ${note.trim()}`)
    // a straight bill passes by hand, unendorsed
    : doc.ebl.form === "straight" ? b(`Straight eBL passed by ${from.en} to ${toName.en}, which now holds it${ref.trim() ? ` (${ref.trim()})` : ""}`, `سلّم ${from.ar} سند الشحن الإلكتروني الاسمي إلى ${toName.ar} وأصبح لديه${ref.trim() ? ` (${ref.trim()})` : ""}`)
    : hand ? b(`eBL handed over by ${from.en} to ${toName.en}, which now holds it${ref.trim() ? ` (${ref.trim()})` : ""}`, `سلّم ${from.ar} سند الشحن الإلكتروني إلى ${toName.ar} وأصبح لديه${ref.trim() ? ` (${ref.trim()})` : ""}`)
    : b(`eBL endorsed by ${from.en} to ${toName.en}, which now holds title${ref.trim() ? ` (${ref.trim()})` : ""}`, `ظهّر ${from.ar} سند الشحن الإلكتروني إلى ${toName.ar} وأصبحت الملكية لديه${ref.trim() ? ` (${ref.trim()})` : ""}`);
  addEvent(s, t, said, nameOf(st, a), st.orgs[a.org]?.kind === "bank" || st.orgs[to]?.kind === "bank" ? "banks" : undefined);
  notify(st, wsOf(st, to), to, step.kind === "return" ? fileTitle(s, b(`eBL returned to you`, `أُعيد إليكم سند الشحن الإلكتروني`)) : fileTitle(s, b(`You hold the eBL`, `لديكم سند الشحن الإلكتروني`)), b(`${doc.number}, from ${from.en}`, `${doc.number}، من ${from.ar}`), fileHref(wsOf(st, to), s.id), { mail: "ebl" });
  // the others on the file see where title is in Sila; only the new holder is e-mailed (above): it has to act. Title
  // passing through the banks is the sale's: outside it, only title reaching the importer is news (the broker collects
  // the delivery order on it)
  // (a straight bill names its consignee and isn't to order: it passes unendorsed, transferred)
  const straight = doc.ebl.form === "straight";
  const moved = step.kind === "return" ? b("returned", "أُعيد") : straight ? b("transferred", "نُقل") : hand ? b("handed over", "سُلّم") : b("endorsed", "ظُهّر");
  const viaBanks = st.orgs[a.org]?.kind === "bank" || st.orgs[to]?.kind === "bank";
  // (the new holder has its own notice, above)
  if (viaBanks && to !== s.importer) tellParties(st, s, [a.org, to, ...partiesOf(s).filter((p) => p !== s.importer && p !== s.exporter)],
    fileTitle(s, b(`eBL ${moved.en}`, `${moved.ar} سند الشحن الإلكتروني`)), b(`Title held by ${toName.en}`, `الملكية لدى ${toName.ar}`));
  else tellParties(st, s, [a.org, to], fileTitle(s, b(`eBL ${moved.en}`, `${moved.ar} سند الشحن الإلكتروني`)), b(`Title held by ${toName.en}`, `الملكية لدى ${toName.ar}`));
  audit(st, a, wsOf(st, a.org), b(`${upperFirst(moved.en)} the eBL for ${s.id} to ${toName.en}`, `${step.kind === "return" ? "أعاد" : straight ? "نقل" : hand ? "سلّم" : "ظهّر"} سند الشحن الإلكتروني للملف ${s.id} إلى ${toName.ar}`));
}

/** The supplier, holding the eBL, passes title to the next party on the file's path (the buyer, or its bank on a file paid through the banks). */
export function endorseEbl(st: State, a: Actor, shipId: string, docId: string, acceptTerms = false) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", "There is no such eBL", "لا توجد هذه سند الشحن الإلكتروني");
  const next = titleNextNow(st, s, doc.ebl, doc.consignee).find((x) => x.kind === "endorse");
  transferEbl(st, a, shipId, docId, next?.to ?? s.importer, "", "", acceptTerms);
}

/**
 * The seller names its own bank on a file paid through the banks: the bank its credit nominates to present the
 * documents (UCP 600, Art. 6, 12), or its remitting bank for a collection (URC 522, Art. 3). Only a bank verified on
 * Sila takes part in an eBL's title.
 */
export function nameSellerBank(st: State, a: Actor, shipId: string, pick: string | NewParty) {
  const s = ship(st, shipId);
  need(canNameSellerBank(st, s, a), "not_seller", "Only the seller names its bank, on a file paid through the banks", "لا يسمّي بنكه إلا البائع، في ملف يُدفع عبر البنوك");
  need(typeof pick !== "string" || (st.orgs[pick]?.kind === "bank" && !st.orgs[pick].removed), "not_a_bank", "Pick a bank on Sila, or name yours by its trade finance e-mail", "اختاروا بنكاً في صلة، أو سمّوا بنككم ببريد تمويل التجارة لديه");
  need(typeof pick === "string" || (!!pick.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pick.email.trim()) && !!pick.country), "no_bank", "Give the bank's name, country and trade finance e-mail", "أدخلوا اسم البنك وبلده وبريد تمويل التجارة لديه");
  // a bank not on Sila yet works from the link the seller sends it, and takes an eBL once Sila's team has opened its account
  const bank = named(st, pick, "bank");
  need(bank !== s.bank, "same_bank", "That is the buyer's bank on this file", "هذا بنك المشتري في هذا الملف");
  if (s.sellerBank === bank) return;
  // once its bank took the eBL, the seller changes bank only after the bill came back to it
  const ebl = s.docs.map((id) => st.docs[id]?.ebl).find((e) => e?.state === "active");
  need(!ebl || ebl.holder === s.exporter || !ebl.steps.some((x) => x.kind === "endorsed" && x.to === s.sellerBank), "already_holding", "Your bank already took the eBL", "تسلّم بنككم سند الشحن بالفعل");
  s.sellerBank = bank;
  // its link to the file, from the seller: where it sees the eBL come to it and passes it on
  spaceFor(st, s, a.org, bank);
  const role = s.payment === "lc" ? b("the bank the credit nominates", "البنك الذي يسمّيه الاعتماد") : b("the remitting bank", "البنك المرسِل");
  addEvent(s, now(), b(`${orgName(st, a.org).en} named ${orgName(st, bank).en} as ${role.en}`, `سمّى ${subjAr(st, s, a.org)} ${orgName(st, bank).ar} ${role.ar}`), nameOf(st, a), "banks");
  notify(st, "trade", bank, fileTitle(s, b(`${orgName(st, a.org).en} names you as ${role.en}`, `${orgName(st, a.org).ar} تسمّيكم ${role.ar}`)), fileLine(s), `/trade/shipment/?id=${s.id}`, { mail: "bank" });
  audit(st, a, wsOf(st, a.org), b(`Named ${orgName(st, bank).en} as its bank on ${s.id}`, `سمّى ${orgName(st, bank).ar} بنكاً له في ${s.id}`));
}

/** The holder asks the issuer to amend the bill of lading (a wrong consignee, a changed port). */
export function askAmendment(st: State, a: Actor, shipId: string, text: string) {
  const s = ship(st, shipId);
  const doc = s.bl?.doc ? st.docs[s.bl.doc] : undefined;
  need(s.bl && doc, "not_issued", `The ${billOn(s).en} isn't issued yet`, `لم تصدر ${billOn(s).ar} بعد`);
  need(!s.bl.amend, "amendment_open", "An amendment is already asked and waits for the issuer", "طُلب تعديل بالفعل وهو بانتظار المُصدِر");
  need(text.trim(), "no_text", "Say what to amend", "اذكروا التعديل المطلوب");
  need(asksBillAmendment(st, s, a), "not_holder", "Only the bill's holder asks for an amendment", "لا يطلب التعديل إلا حامل سند الشحن");
  const { amend: _a, notes: _n, ...was } = s.bl;
  s.bl.amend = { at: now(), by: a.person, text: text.trim(), was: structuredClone(was) };
  s.bl.notes.push({ at: now(), by: a.person, text: text.trim() });
  s.bl.state = "draft";
  notify(st, "trade", s.bl.issuer, b(`Amendment asked on ${billOn(s).en} ${s.bl.number}`, `طُلب تعديل سند الشحن ${s.bl.number}`), { en: text.trim(), ar: text.trim() }, `/trade/shipment/?id=${s.id}`, { mail: "bill_of_lading" });
  // the issuer works from its link again
  const it = blItemOf(s);
  if (it) requestOf(st, s, s.bl.issuer, a.org, [it.key]);
  addEvent(s, now(), b(`Amendment asked: ${text.trim()}`, `طُلب تعديل: ${text.trim()}`), nameOf(st, a));
}

/**
 * The amendment asked of the bill's issuer ends without a new version: the issuer declines it, with its reason, or the
 * holder that asked withdraws it, before the issuer reissues. The bill stands as issued (any draft change is dropped),
 * and an eBL passes on or is surrendered again (eBL Rulebook, 11.3).
 */
export function endBlAmendment(st: State, a: Actor, shipId: string, reason = "") {
  const s = ship(st, shipId);
  need(s.bl?.amend, "no_amendment", "No amendment is asked", "لا يوجد تعديل مطلوب");
  const issuer = a.org === s.bl.issuer;
  need(issuer || canWithdrawBlAmendment(st, s, a), "not_yours", "Only the bill's issuer declines an amendment, or its holder withdraws it", "لا يعتذر عن التعديل إلا مُصدِر سند الشحن، ولا يسحبه إلا حامله");
  const why = reason.trim().slice(0, 500);
  need(!issuer || why, "no_reason", "Say why you decline it", "اذكروا سبب الاعتذار");
  const { text, was, by } = s.bl.amend;
  if (was) Object.assign(s.bl, was);
  s.bl.state = "issued";
  delete s.bl.amend;
  const t = now(), who = orgName(st, a.org);
  const asker = st.people[by]?.org;
  if (issuer) {
    addEvent(s, t, b(`${who.en} declined the amendment asked (${text}): ${why}`, `اعتذر ${who.ar} عن التعديل المطلوب (${text}): ${why}`), nameOf(st, a));
    if (asker) notify(st, wsOf(st, asker), asker, b(`Amendment declined · ${s.bl.number}`, `اعتُذر عن التعديل · ${s.bl.number}`), b(`${why}. The bill stands as issued.`, `${why}. ويبقى السند كما صدر.`), fileHref(wsOf(st, asker), s.id), { mail: "decision" });
  } else {
    addEvent(s, t, b(`Amendment withdrawn by ${who.en}: ${text}`, `سحب ${who.ar} طلب التعديل: ${text}`), nameOf(st, a));
    notify(st, wsOf(st, s.bl.issuer), s.bl.issuer, b(`Amendment withdrawn · ${s.bl.number}`, `سُحب طلب التعديل · ${s.bl.number}`), b(`${who.en} withdrew it. The bill stands as issued.`, `سحبه ${who.ar}، ويبقى السند كما صدر.`), fileHref(wsOf(st, s.bl.issuer), s.id), { mail: "update" });
  }
  audit(st, a, wsOf(st, a.org), issuer ? b(`Declined the amendment on ${s.id}`, `اعتذر عن التعديل في ${s.id}`) : b(`Withdrew the amendment on ${s.id}`, `سحب طلب التعديل في ${s.id}`));
}

/**
 * The file's classification over the lines its supplier's invoice lists. An invoice line under the same heading (six
 * digits) as a line of the file is that line. The rest are the file's remaining lines in their order when as many are
 * left: the same goods coded differently, which keep the file's code (the declared check shows the difference). An
 * invoice listing goods beyond the file's keeps its own codes for them.
 */
function underFileCodes(file: Line[], lines: Line[]): Line[] {
  const six = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
  const free = file.map((l) => l.hs);
  const same = lines.map((l) => {
    const i = free.findIndex((f) => !!f && !!l.hs && six(f) === six(l.hs));
    if (i >= 0) free[i] = "";
    return i >= 0;
  });
  const left = free.filter(Boolean), odd = lines.map((_, i) => i).filter((i) => !same[i]);
  return lines.map((l, i) => (same[i] || !l.hs || left.length !== odd.length ? l : { ...l, hs: left[odd.indexOf(i)] }));
}

/** Any document from the library, added to a file outside the checklist (research/08 §2.1). */
/**
 * Each line is the file's goods line at its place: one the document gives no code for, or the same six-digit code, keeps
 * the file's code from Kuwait's tariff (a supplier's paper seldom prints Kuwait's 12 digits, and the form doesn't ask it
 * again); a different code stays, and the checks show it. A further invoice's documents (another supplier's packing list
 * or certificate: addInvoice) list that invoice's goods, which follow the earlier invoices' lines on the file: placed
 * there once that invoice is in.
 */
function keepFileCodes(st: State, s: Shipment, doc: ReturnType<typeof readDocument>, entered?: Entered, part = 1) {
  if (!entered?.lines?.length || !doc.lines) return;
  const codes = codesAt(st, s, doc.type, part);
  if (part > 1 && !codes.length && doc.type !== "INV") return;
  // (a line with no goods line of the file at its place, coded under the heading of one the file has: that line's code,
  // where the file codes the heading one way only: a further invoice of the same goods)
  const under = (hs: string) => { const f = [...new Set(s.lines.map((x) => x.hs).filter((x) => /^\d{12}$/.test(x) && x.slice(0, 6) === hs.slice(0, 6)))]; return f.length === 1 ? f[0] : undefined; };
  // (a supplier's code that isn't one of Kuwait's lines, shorter or its own country's twelve digits, classifies nothing:
  // the file's code under its heading, never the supplier's on the file's goods; run E, 9403.20.90.00.00 printed by a
  // Chinese supplier for a second kind of shelving, D349)
  const kuwaits = (hs: string) => /^\d{12}$/.test(hs) && (!tariffReady() || !!lineOf(hs));
  doc.lines = doc.lines.map((l, i) => {
    const f = codes[i] || (/^\d{6,12}$/.test(l.hs) && !kuwaits(l.hs) ? under(l.hs) : undefined);
    return f && (!l.hs || l.hs.slice(0, 6) === f.slice(0, 6)) ? { ...l, hs: f } : l;
  });
}
/**
 * With several suppliers, a certificate the goods call for is sent by the supplier whose goods call for it (the owner, 6
 * November: each exporter obtains its own, for its own goods): the first supplier's own stays its own, one only another
 * supplier's goods call for goes to that supplier, and each further supplier whose goods call for it too sends its own,
 * under its invoice's number, read with the first's as the certificates of origin are (engine.ts PARTED). The importer can
 * still name another sender (chooseSender). Returns what changed: taken off the first's request, the caller asks for it.
 */
function goodsSender(st: State, s: Shipment, items: ChecklistItem[]): ChecklistItem[] {
  const by = goodsBySupplier(st, s);
  if (!by || by.size < 2) return [];
  const partOf = (org: string) => s.checklist.filter((i) => i.type === "INV" && i.owner === org && !i.question && !!i.part).sort((x, y) => x.part! - y.part!)[0]?.part;
  const changed: ChecklistItem[] = [];
  for (const it of items) {
    if (it.owner !== s.exporter || !senderChoosable(s, it)) continue;
    const r = rulesAt(st).find((x) => x.id === it.rule);
    const hit = r ? [...by].filter(([, ls]) => goodsCallFor(r, s, ls)).map(([o]) => o) : [];
    if (!hit.length) continue;
    if (!hit.includes(it.owner)) {
      for (const q of st.requests) if (q.shipment === s.id && q.to === it.owner) q.keys = q.keys.filter((k) => k !== it.key);
      it.owner = hit[0];
      changed.push(it);
    }
    for (const o of hit.filter((x) => x !== it.owner)) {
      const n = partOf(o);
      if (!n || s.checklist.some((i) => i.type === it.type && i.owner === o && i.part === n)) continue;
      const own: ChecklistItem = { key: `${it.key}-${n}`, type: it.type, label: partLabel(s, it.label, n, o), owner: o, due: it.due,
        ...(it.dueAt ? { dueAt: it.dueAt } : {}), state: "to_submit", ...(it.rule ? { rule: it.rule } : {}), ...(it.layer ? { layer: it.layer } : {}),
        addedBy: it.addedBy, part: n, ...(it.agencies ? { agencies: it.agencies } : {}) };
      s.checklist.push(own);
      changed.push(own);
    }
  }
  return changed;
}
/**
 * The goods a file of several invoices declares while some aren't in: each invoice's lines in its order, and for one not
 * in yet, the importer's lines standing in for its supplier's goods (Line.part; the first supplier's carry none).
 */
function goodsByInvoice(st: State, s: Shipment, est: Line[]): Line[] | undefined {
  const invs = s.checklist.filter((i) => i.type === "INV" && !i.question).sort((x, y) => (x.part ?? 1) - (y.part ?? 1));
  if (invs.length < 2 || invs.every((i) => !!i.doc)) return undefined;
  const ds = partDocs(st, s, "INV"), first = invs.find((i) => !i.part);
  const docFor = (i: ChecklistItem) => (!i.part ? (first?.doc ? ds[0] : undefined) : i.doc ? st.docs[i.doc] : undefined);
  // (invoices in more than one currency: each line keeps its own invoice's, as docOf joins them)
  const many = new Set(ds.map((d) => d.currency?.trim().toUpperCase()).filter(Boolean)).size > 1;
  return invs.flatMap((i) => {
    const d = docFor(i);
    return d ? (d.lines ?? []).map((l) => (many && d.currency ? { ...l, currency: d.currency.trim().toUpperCase() } : l)) : est.filter((l) => (l.part ?? 1) === (i.part ?? 1));
  });
}
/**
 * What the document's own form asks it to state (entry-rules.ts entryProblem: its number, its goods lines with their
 * description and code, quantity, value and currency, packages and weights, the consignee a transport document names, the
 * seller's bank where money moves on it). The form won't sign without it, and the server holds every document to the same
 * rule however it is sent, so nothing incomplete is signed through another way in (D591).
 */
function formStated(type: DocType, e: Entered | undefined, codes: string[] = [], seller = false, payment?: Payment) {
  if (fabricating()) return;
  if (e) enteredSound(e);
  const say = (ar: boolean) => entryProblem(type, e ?? {}, (en, a) => (ar ? a : en), codes, seller, payment);
  const en = say(false);
  need(!en, "incomplete", en ?? "", say(true) ?? "");
}
/**
 * What the law requires a document to state on these goods (agency.ts lawRequires): the sender's form marks the same
 * fields and won't sign without them, and a document sent any other way (the API) is held to them too.
 */
function lawStated(st: State, s: Shipment, type: DocType, e?: Entered) {
  if (fabricating()) return;
  const has = (key: string) => {
    const v = key.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), e);
    return v !== undefined && v !== null && String(v).trim() !== "";
  };
  const missing = lawRequires(st, s, type, { lines: e?.lines }).filter((r) => !has(r.key));
  if (!missing.length) return;
  const field = (k: string): Bi => k.endsWith(".year") ? b("year of manufacture", "سنة الصنع") : k.endsWith(".batch") ? b("batch", "رقم التشغيلة") : k.endsWith(".produced") ? b("production date", "تاريخ الإنتاج") : k.endsWith(".expires") ? b("expiry date", "تاريخ الانتهاء") : k === "verifyRef" ? b("reference to verify it with its issuer", "مرجع التحقق منها لدى مصدرها") : b(k, k);
  const lines = [...new Set(missing.map((r) => r.key.match(/^lines\.(\d+)\./)?.[1]).filter((x): x is string => !!x))].map((i) => Number(i) + 1);
  const what = [...new Map(missing.map((r) => [field(r.key).en, field(r.key)])).values()];
  const why = [...new Map(missing.map((r) => [r.why.en, r.why])).values()];
  const list = (xs: string[]) => listIn(xs, "en");
  need(false, "law_requires",
    `Missing: the ${list(what.map((x) => x.en))}${lines.length ? ` of line ${listIn(lines, "en", { and: false })}` : ""}. ${why.map((x) => x.en).join(". ")}`,
    `ناقص: ${listIn(what.map((x) => x.ar), "ar")}${lines.length ? ` في البند ${listIn(lines, "ar", { and: false })}` : ""}. ${why.map((x) => x.ar).join(". ")}`);
}

export function addDocument(st: State, a: Actor, shipId: string, type: DocType, file?: DocFile, entered?: Entered, replaces?: string) {
  const s = ship(st, shipId);
  // past the declaration only the banks' side adds to the file, for the credit or collection it still runs
  if (!onBanksSide(s, a.org)) stillOpen(s);
  need(isParty(s, a.org), "not_on_file", "Only the parties on the file add documents to it", "لا يضيف المستندات إلى الملف إلا أطرافه");
  need(fabricating() || entered?.number?.trim(), "no_number", "Give the document's own number, as it is printed on it", "أدخلوا رقم المستند كما هو مطبوع عليه");
  formStated(type, entered, s.lines.map((l) => l.hs), a.org === s.exporter, s.payment);
  lawStated(st, s, type, entered);
  // a new version of a document the company added itself (a corrected insurance certificate, say): it replaces the
  // latest one, and goes to whoever had it
  const old = replaces ? st.docs[replaces] : undefined;
  need(!replaces || (!!old && canReplace(st, s, a, old) && old.type === type), "not_replaceable",
    "Only a document your company added to this file, at its latest version, takes a new version", "لا يأخذ إصداراً جديداً إلا مستند أضافته شركتكم إلى هذا الملف، بآخر إصدار له");
  const t = now();
  const doc = readDocument(s, type, a.org, a.person, t, { source: "member", ...(type === "FINLETTER" && s.bank ? { issuer: s.bank } : {}) });
  applyEntered(doc, entered);
  keepFileCodes(st, s, doc, entered);
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  if (old) { doc.supersedes = old.id; doc.version = old.version + 1; }
  st.docs[doc.id] = doc;
  s.docs.push(doc.id);
  const f = arFem(docOn(s, type).ar);
  addEvent(s, t, old ? b(`${docOn(s, type).en} replaced by version ${doc.version}, signed`, `${f ? "استُبدلت" : "استُبدل"} ${docOn(s, type).ar} بالإصدار ${doc.version} ${f ? "ووُقّعت" : "ووُقّع"}`)
    : b(`${docOn(s, type).en} added and signed`, `${f ? "أُضيفت" : "أُضيف"} ${docOn(s, type).ar} ${f ? "ووُقّعت" : "ووُقّع"}`), nameOf(st, a));
  recheck(st, s); // an export declaration is checked against the invoice
  shareOwn(st, a, s, doc.id);
  tellImporterOf(st, s, a, old ? fileTitle(s, b(`New version of the ${lowerFirst(docOn(s, type).en)}`, `إصدار جديد من ${docOn(s, type).ar}`)) : fileTitle(s, b(`${docOn(s, type).en} added`, `أُضيف ${docOn(s, type).ar}`)),
    b(`By ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`), "received");
  audit(st, a, wsOf(st, a.org), b(`Added ${docOn(s, type).en} to ${s.id}`, `أضاف ${docOn(s, type).ar} إلى ${s.id}`));
}

/** The broker confirms the HS codes on the invoice against the tariff; the importer sees who confirmed them and when. */
export function confirmCodes(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(isFileBroker(s, a), "not_the_broker", "Only the file's broker confirms the codes", "لا يؤكد الرموز إلا مخلّص الملف");
  if (s.codes) return;
  s.codes = { by: a.person, at: now() };
  addEvent(s, now(), b("HS codes confirmed against Kuwait's tariff", "أُكّدت رموز النظام المنسق مقابل التعرفة الكويتية"), nameOf(st, a));
  tellParties(st, s, a.org, fileTitle(s, b(`Codes confirmed`, `أُكّدت الرموز`)), b(`By ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`));
  audit(st, a, wsOf(st, a.org), b(`Confirmed the HS codes on ${s.id}`, `أكّد رموز النظام المنسق في ${s.id}`));
}

/** Ask the party who owes items to submit them (inside Sila, or by request link if they are not a member). */
export function requestItems(st: State, a: Actor, shipId: string, to: string, keys: string[]) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(onImporterSide(s, a.org), "not_importer_side", "Only the importer or its broker asks for documents", "لا يطلب المستندات إلا المستورد أو مخلّصه");
  need(keys.length, "nothing_asked", "Pick the documents to ask for", "اختاروا المستندات المطلوبة");
  need(remindable(st, s, to), "send_the_link", "Sila doesn't e-mail a bank that isn't on Sila: send it the link to the file yourself", "لا ترسل صلة بريداً إلى بنك غير مسجّل فيها: أرسلوا إليه رابط الملف بأنفسكم");
  // a party is asked only for what it owes on this file: no request, and no link, for anyone else
  need(to !== s.importer && keys.every((k) => s.checklist.some((i) => i.key === k && i.owner === to && isOpen(i))), "not_theirs",
    "Ask each party only for the documents it still owes on this file", "اطلبوا من كل طرف المستندات التي لا تزال عليه في هذا الملف فقط");
  // under a credit still to count, the supplier is asked for its proforma only (the rest once the credit is in); paid in
  // advance, for what comes before the order (the rest once it confirms the payment reached it)
  need(!keys.some((k) => heldForCredit(st, s, s.checklist.find((i) => i.key === k)!)), "wait_for_credit",
    "The supplier is asked for these once the letter of credit is in", "يُطلب من المورد هذه المستندات بعد ورود الاعتماد المستندي");
  need(!keys.some((k) => heldForAdvance(s, s.checklist.find((i) => i.key === k)!)), "wait_for_payment",
    "These are asked for once the supplier confirms your payment reached it", "تُطلب هذه المستندات بعد أن يؤكّد المورد وصول دفعتكم إليه");
  need(!keys.some((k) => heldForProforma(s, s.checklist.find((i) => i.key === k)!)), "wait_for_proforma",
    "These are asked for once the supplier's proforma invoice is in", "تُطلب هذه المستندات بعد ورود الفاتورة المبدئية من المورد");
  // one request per party on the file: a reminder adds to it (and the e-mail carries the same link)
  requestOf(st, s, to, a.org, keys).reminded = now();
  const listed = keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i);
  const names = itemsNamed(s, listed, "short");
  notify(st, wsOf(st, to), to, b(`${orgName(st, a.org).en} is waiting for ${keys.length} document${keys.length > 1 ? "s" : ""}`, `${orgName(st, a.org).ar} بانتظار ${arDocsOf(keys.length)}`), b(`${s.id} · ${listIn(names.map((n, i) => (i ? lowerFirst(n.en) : n.en)), "en", { and: false })}`, `${s.id} · ${listIn(names.map((n) => n.ar), "ar", { and: false })}`), fileHref(wsOf(st, to), s.id), { mail: "reminder" });
  addEvent(s, now(), b(`Reminder sent to ${orgName(st, to).en}`, `أُرسل تذكير إلى ${orgName(st, to).ar}`), nameOf(st, a));
}

/**
 * An agency that planned its check for a day hears a new arrival date on its desk (no e-mail to agencies): the goods now
 * come after that day, or wait for it. The plan stays the agency's to change.
 */
function agenciesOnArrival(st: State, s: Shipment, was?: string) {
  const eta = s.eta;
  if (!eta || !was || kwDay(was) === kwDay(eta)) return;
  for (const [o, side] of Object.entries(s.agencies ?? {})) if (side.booked && !side.outcome) {
    const k = BOOKING[side.booked.kind], late = !datesInOrder(eta, side.booked.on), on = b(fmtDate(eta, "en"), fmtDate(eta, "ar")), then = b(fmtDate(side.booked.on, "en"), fmtDate(side.booked.on, "ar"));
    notify(st, wsOf(st, o), o, late ? b(`The goods now arrive after your planned ${lowerFirst(k.en)}`, `تصل البضاعة بعد موعد ${k.ar} المخطط`) : b(`New arrival date: ${on.en}`, `موعد وصول جديد: ${on.ar}`),
      late ? b(`Arriving ${on.en}; your ${lowerFirst(k.en)} was planned for ${then.en}. Change the plan on the file.`, `الوصول ${on.ar}، وكان موعد ${k.ar} ${then.ar}. غيّروا الخطة في الملف.`)
        : b(`Your ${lowerFirst(k.en)} stays planned for ${then.en} unless you change it on the file.`, `يبقى موعد ${k.ar} ${then.ar} ما لم تغيّروه في الملف.`), fileHref(wsOf(st, o), s.id));
  }
}

/**
 * New dates for the goods (the supplier confirmed the sailing, the carrier moved the arrival): every deadline that
 * hangs off them moves too, and everyone on the file hears about it.
 */
/** The dates the goods ship and arrive: set once known, or moved, until the goods are released (a declaration filed
 *  before arrival leaves the truck, flight or ship to come early or late). A date left out stays as it is. */
export function updateDates(st: State, a: Actor, shipId: string, setEtd?: string, setEta?: string) {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  need(isParty(s, a.org), "not_on_file", "Only the parties on the file move its dates", "لا يغيّر مواعيد الملف إلا أطرافه");
  need(!isReleased(s), "released", "The goods are released: the dates stand as they were", "أُفرج عن البضاعة: تبقى المواعيد كما كانت");
  const etd = setEtd ?? s.etd, eta = setEta ?? s.eta;
  need(!!etd || !!eta, "no_dates", "Give the date the goods ship or arrive", "حدّدوا موعد الشحن أو الوصول");
  need(datesInOrder(etd, eta), "dates_order", "The goods arrive after they leave: the arrival date is after the departure", "تصل البضاعة بعد مغادرتها: تاريخ الوصول بعد تاريخ المغادرة");
  if (s.etd === etd && s.eta === eta) return;
  const was = { etd: s.etd, eta: s.eta };
  s.etd = etd; s.eta = eta;
  for (const it of s.checklist) if (it.addedBy === "rules") it.dueAt = ruleDueAt(it, s);
  // the credit's documents are due by its last day to present, which counts from the ship date
  applyCredit(st, s);
  // each date moved: a day that has come reads in the past ("arrived 10 Nov", never "arrives 10 Nov" on the day the goods
  // came in; run K, 10 November), and a moved date says what it was ("arrived 15 Nov, not 5 Dec"; manual run 4, M56)
  const moved = (which: "ship" | "arrive", to: string | undefined, from: string | undefined): Ref[] => (to && from !== to
    ? [{ msg: msg("dates.moved", { which: { key: which }, tense: { key: arrivalCome(to, now()) ? "past" : "future" }, to: { date: to, year: false }, from: { date: from, year: false } }) }] : []);
  const changes = { list: [...moved("ship", etd, was.etd), ...moved("arrive", eta, was.eta)], join: "bare" as const };
  addEvent(s, now(), renderBi(msg("dates.history", { first: { key: was.etd || was.eta ? "no" : "yes" }, changes }), { st, s }), nameOf(st, a));
  // (the parties hear who moved them, as the file's history says: "By Formosa Pacific Container Line: arrived 15 Nov, not 5 Dec")
  tellParties(st, s, a.org, msg("dates.new.title", { file: { code: s.id } }), msg("dates.new.body", { by: { org: a.org }, changes }), "update");
  agenciesOnArrival(st, s, was.eta);
  audit(st, a, wsOf(st, a.org), renderBi(msg("dates.audit", { file: { code: s.id } })));
}

/** A party who hasn't sent anything yet can still be swapped. */
export const untouched = (s: Shipment, org?: string) => !!org && !s.checklist.some((i) => i.owner === org && !!i.doc);

/** The importer, or the broker who opened the file, changes it until the declaration is approved. */
function needAmend(st: State, s: Shipment, a: Actor) {
  stillOpen(s);
  need(amends(st, s, a), "not_importer", "Only the importer, or the broker who opened the file, changes it", "لا يغيّر الملف إلا المستورد أو المخلّص الذي فتحه");
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", "The declaration is approved: the file stays as declared", "اعتُمد البيان: يبقى الملف كما صُرّح به");
}

/**
 * The supplier answers the order on its file: it takes it on, or declines it with its reason. The importer and its
 * broker hear it either way. Declined, the supplier's requests on the file close, and the importer names another
 * supplier or cancels the file (correctDetails, cancelShipment).
 */
export function answerOrder(st: State, a: Actor, shipId: string, accept: boolean, reason = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(a.org === s.exporter, "not_supplier", "Only the file's supplier answers its order", "لا يجيب على الطلب إلا مورّد الملف");
  if (accept) {
    need(!s.shippedAtOpening, "shipped", "The goods have shipped: the order stands", "شُحنت البضاعة: الطلب قائم");
    need(canAcceptOrder(s, a), "answered", "You have answered this order already", "سبق أن أجبتم على هذا الطلب");
  }
  else {
    need(canDeclineOrder(s, a), "documents_sent", "You have sent documents on this order: write to the importer instead", "أرسلتم مستندات لهذا الطلب: راسلوا المستورد بدلاً من ذلك");
    need(reason.trim(), "no_reason", "Say why you decline the order", "اذكروا سبب الاعتذار عن الطلب");
  }
  const t = now(), sup = orgName(st, a.org), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  s.order = { org: a.org, answer: accept ? "accepted" : "declined", at: t, by: a.person, ...(accept ? {} : { reason: why }) };
  if (!accept) for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.state === "open") r.state = "done";
  const title = accept ? fileTitle(s, b(`${sup.en} accepted the order`, `قبل المورد ${sup.ar} الطلب`)) : fileTitle(s, b(`${sup.en} declined the order`, `اعتذر المورد ${sup.ar} عن الطلب`));
  const body = accept ? b(`Its documents come to the file as it sends them.`, `تصل مستنداته إلى الملف عند إرسالها.`)
    : b(`${why}. Name another supplier, or close the file.`, `${why}. سمّوا مورّداً آخر، أو أغلقوا الملف.`);
  // under Murabaha the purchase is made through the importer's bank once it agrees: accepted before then, subject to it
  // (the owner, 3 November)
  const subject = accept && s.financing?.kind === "murabaha" && !s.financing.answer?.granted
    ? b(`, subject to ${s.bank ? owns(orgName(st, s.bank).en) : `${owns(orgName(st, s.importer).en)} bank's`} financing`, `، رهناً بتمويل ${s.bank ? orgName(st, s.bank).ar : `بنك ${orgName(st, s.importer).ar}`}`) : b("", "");
  addEvent(s, t, accept ? b(`${sup.en} accepted the order${subject.en}`, `قبل المورد ${sup.ar} الطلب${subject.ar}`) : b(`${sup.en} declined the order: ${why}`, `اعتذر المورد ${sup.ar} عن الطلب: ${why}`), nameOf(st, a));
  for (const o of [s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x]))
    notify(st, wsOf(st, o), o, title, body, fileHref(wsOf(st, o), s.id), { mail: accept ? "update" : "declined" });
  // declined: the forwarder and the agent already asked hold off until the importer names another supplier or cancels
  if (!accept) for (const o of [...new Set([s.forwarder, s.agent])].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))
    notify(st, wsOf(st, o), o, title, b(`${orgName(st, s.importer).en} names another supplier or cancels the file: hold any booking for it until then.`, `يسمّي المستورد ${orgName(st, s.importer).ar} مورّداً آخر أو يلغي الملف: أوقفوا أي حجز له حتى ذلك الحين.`), fileHref(wsOf(st, o), s.id), { mail: "decision" });
  audit(st, a, wsOf(st, a.org), accept ? b(`Accepted the order on ${s.id}`, `قبل الطلب في ${s.id}`) : b(`Declined the order on ${s.id}`, `اعتذر عن الطلب في ${s.id}`));
}

/** A change to the order put to the supplier (correctDetails): it hears each term from what to what, to accept or decline. */
function putOrderChange(st: State, a: Actor, s: Shipment, put: { c: OrderTerms; lines: Bi[] }) {
  const t = now(), by = orgName(st, a.org), sup = orgName(st, s.exporter);
  s.order = { ...orderOf(s)!, change: { at: t, by: a.person, org: a.org, ...put } };
  // (the terms it changes, by name: each from what to what is in what the supplier reads)
  const what = { en: listIn(put.lines.map((x) => lowerFirst(x.en.split(": ")[0])), "en", { and: false }), ar: listIn(put.lines.map((x) => x.ar.split(": ")[0]), "ar", { and: false }) };
  addEvent(s, t, b(`Change to the order put to ${sup.en}: ${what.en}`, `عُرض تغيير في الطلب على ${sup.ar}: ${what.ar}`), nameOf(st, a));
  notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${by.en} changed its order`, `غيّر المستورد ${by.ar} طلبه`)),
    // (what stands; what to do is the e-mail's request, and the screen's step: said once)
    b("The order stands as you accepted it until you answer.", "ويبقى الطلب كما قبلتموه حتى تجيبوا."),
    fileHref(wsOf(st, s.exporter), s.id), { mail: "order_change", lines: put.lines });
  audit(st, a, wsOf(st, a.org), b(`Put a change to the order on ${s.id} to ${sup.en}`, `عرض تغييراً في الطلب في ${s.id} على ${sup.ar}`));
}

/**
 * The supplier answers a change to the order it accepted. Accepted, the change is made as the importer's side made it
 * (correctDetails), and everyone on the file hears of it as of any correction; declined, with its reason, the order
 * stands as accepted. The importer, and the broker who opened the file where it made the change, hear the answer.
 */
export function answerOrderChange(st: State, a: Actor, shipId: string, accept: boolean, reason = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(a.org === s.exporter, "not_supplier", "Only the file's supplier answers its order", "لا يجيب على الطلب إلا مورّد الملف");
  need(canAnswerOrderChange(s, a), "no_change", "No change to the order is waiting for your answer", "لا تغيير في الطلب ينتظر إجابتكم");
  const ch = orderOf(s)?.change;
  need(accept || reason.trim(), "no_reason", "Say why you decline the change", "اذكروا سبب الاعتذار عن التغيير");
  const t = now(), sup = orgName(st, a.org), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  // (the answer first in the file's history, then what the accepted change made: the details corrected, a document
  // the new terms ask)
  addEvent(s, t, accept ? b(`${sup.en} accepted the change to the order`, `قبل المورد ${sup.ar} التغيير في الطلب`) : b(`${sup.en} declined the change to the order: ${why}`, `اعتذر المورد ${sup.ar} عن التغيير في الطلب: ${why}`), nameOf(st, a));
  // (made as the party that made it: its right to change the file is checked again)
  if (accept) correctDetails(st, { org: ch!.org, person: ch!.by }, s.id, { ...ch!.c }, "agreed");
  delete s.order!.change;
  const title = accept ? fileTitle(s, b(`${sup.en} accepted the change to the order`, `قبل المورد ${sup.ar} التغيير في الطلب`)) : fileTitle(s, b(`${sup.en} declined the change to the order`, `اعتذر المورد ${sup.ar} عن التغيير في الطلب`));
  const body = accept ? b("The file follows the new terms.", "يسير الملف على الشروط الجديدة.") : b(`${why}. The order stands as it accepted it.`, `${why}. ويبقى الطلب كما قبلته.`);
  // (the broker hears of an accepted change as of any correction)
  for (const o of new Set([s.importer, ch!.org].filter((x) => !!st.orgs[x])))
    notify(st, wsOf(st, o), o, title, body, fileHref(wsOf(st, o), s.id), { mail: "decision", lines: ch!.lines });
  audit(st, a, wsOf(st, a.org), accept ? b(`Accepted the change to the order on ${s.id}`, `قبل التغيير في الطلب في ${s.id}`) : b(`Declined the change to the order on ${s.id}`, `اعتذر عن التغيير في الطلب في ${s.id}`));
}

/** The importer's side withdraws a change to the order the supplier hasn't answered: the order stands as accepted. */
export function withdrawOrderChange(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  needAmend(st, s, a);
  need(canWithdrawOrderChange(st, s, a), "no_change", "No change to the order is waiting for the supplier", "لا تغيير في الطلب ينتظر المورد");
  const ch = orderOf(s)?.change;
  delete s.order!.change;
  const by = orgName(st, a.org);
  addEvent(s, now(), b("The change to the order was withdrawn", "سُحب التغيير في الطلب"), nameOf(st, a));
  notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${by.en} withdrew its change to the order`, `سحب المستورد ${by.ar} التغيير في طلبه`)),
    b("The order stands as you accepted it.", "يبقى الطلب كما قبلتموه."), fileHref(wsOf(st, s.exporter), s.id), { mail: "update", lines: ch!.lines });
  audit(st, a, wsOf(st, a.org), b(`Withdrew the change to the order on ${s.id}`, `سحب التغيير في الطلب في ${s.id}`));
}

/**
 * The forwarder, the shipping line or the agent at arrival turns down what it was asked for on a file, with its reason,
 * while it has sent nothing on it (a forwarder declines a booking, a line a bill for goods it doesn't carry, an agent a
 * delivery order for a line it doesn't act for). Its link stops asking, what it was to send goes back to whoever has it
 * without one, and whoever names the next one is told: the supplier for its line or its forwarder, the importer for the
 * forwarder it named, the importer and its broker for the agent.
 */
export function declineRequest(st: State, a: Actor, shipId: string, reason: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  const as = declinableAs(s, a.org);
  need(as, "not_asked", "Nothing asked of you on this file is left to decline, or you have sent documents on it: write to the importer instead", "لم يبقَ ما تعتذرون عنه في هذا الملف، أو أرسلتم مستندات فيه: راسلوا المستورد بدلاً من ذلك");
  need(reason.trim(), "no_reason", "Say why you decline it", "اذكروا سبب الاعتذار");
  const t = now(), who = orgName(st, a.org), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  // (named in Arabic by the part it declines: "اعتذر الناقل" read for an agent once its part had ended, 9 November)
  const subj = `${partAr({ mode: s.mode, [as]: a.org }, a.org)} ${orgName(st, a.org).ar}`;
  // whoever names the next one: the supplier books the carriage under its terms and names its line; the importer names
  // its own forwarder, and it or its broker asks the agent at arrival
  const namer = as === "line" || (as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
  // its part on the file ends: what it was to send goes to whoever has it without one
  if (s.forwarder === a.org) s.forwarder = undefined;
  if (s.line === a.org) s.line = undefined;
  if (s.agent === a.org) s.agent = undefined;
  const moved: ChecklistItem[] = [];
  for (const i of s.checklist) if (i.owner === a.org && isOpen(i) && !i.doc) {
    const kind = st.rules.find((r) => r.id === i.rule)?.owner;
    // (the buyer's own forwarder: the transport document waits with the importer, who names the next one)
    i.owner = kind === "forwarder" && namer === s.importer ? s.importer : kind ? ownerOf(kind, s) : TRANSPORT_ITEMS.includes(i.type) ? s.exporter : s.importer;
    moved.push(i);
  }
  // (its link closes and, opened again, says it declined, opening nothing of the file: D247)
  for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.state === "open") { r.state = "done"; r.declined = now(); delete r.opened; delete r.sent; }
  // the supplier asked again for what came back to it (not what waits for the credit or the payment)
  const back = moved.filter((i) => i.owner === s.exporter && !heldBack(st, s, i)).map((i) => i.key);
  if (back.length) askOwner(st, s, s.exporter, back, s.importer);
  (s.turnedDown ??= []).push({ org: a.org, as, at: t, by: a.person, reason: why });
  const what = as === "forwarder" ? b("the booking", "الحجز") : as === "line" ? b(`the ${billOn(s).en}`, billOn(s).ar) : b("the delivery order", "إذن التسليم");
  const next = as === "forwarder" ? b("Name another forwarder.", "سمّوا وكيل شحن آخر.") : as === "line" ? b("Name the line that carries the goods.", "سمّوا الخط الذي ينقل البضاعة.")
    : b(`Ask the ${lowerAgent(s.mode).en} that acts for the carrier.`, `اطلبوه من ${lowerAgent(s.mode).ar} الذي يمثّل الناقل.`);
  const title = fileTitle(s, b(`${who.en} declined ${what.en}`, `اعتذر ${subj} عن ${what.ar}`));
  addEvent(s, t, b(`${who.en} declined ${what.en}: ${why}`, `اعتذر ${subj} عن ${what.ar}: ${why}`), nameOf(st, a));
  for (const o of [...new Set([namer, s.importer, s.broker])].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))
    notify(st, wsOf(st, o), o, title, o === namer || (as === "agent" && o === s.broker) ? b(`${why}. ${next.en}`, `${why}. ${next.ar}`)
      : b(`${why}. ${orgName(st, namer).en} names another.`, `${why}. يسمّي ${subjAr(st, s, namer)} غيره.`), fileHref(wsOf(st, o), s.id), { mail: "declined" });
  audit(st, a, wsOf(st, a.org), b(`Declined ${what.en} on ${s.id}`, `اعتذر عن ${what.ar} في ${s.id}`));
}

/** Cancelling a file (opened by mistake, the order fell through): its links stop working and everyone is told. */
export function cancelShipment(st: State, a: Actor, shipId: string, reason: string) {
  const s = ship(st, shipId);
  needAmend(st, s, a);
  // goods that have arrived are cleared, sent back or given up to customs under its rules: calling the deal off doesn't
  // change that, and the file stays open for it (the owner, 6 November)
  need(!goodsHere(st, s), "arrived", "The goods have arrived: they are cleared, sent back or given up to customs under its rules, and the file stays open for that", "وصلت البضاعة، فتُخلَّص أو يُعاد تصديرها أو يُتنازل عنها للجمارك وفق أنظمتها، ويبقى الملف مفتوحاً لذلك");
  // a bank holding the file's documents acts on them as its credit or its collection instructions require (UCP 600
  // Art. 14-16; URC 522 Art. 4): the file stays open, and the bank's link with it, until it settles them
  need(!bankHolds(st, s), "bank_at_work", `${orgName(st, s.bank ?? "").en} holds this file's documents under its credit or collection: the file stays open until it settles them`, `يحتفظ ${orgName(st, s.bank ?? "").ar} بمستندات هذا الملف بموجب اعتماده أو تحصيله: يبقى الملف مفتوحاً حتى يسوّيها`);
  // an eBL issued on the file is title to goods on board: the file stays open until it ends (policy.ts eblLive)
  // goods consigned to a bank that hasn't released them: it holds them at the seller's disposal, and the file stays open
  // until it records them released, where the seller instructs (URC 522 Art. 10; owner, 13 November)
  if (bankKeepsGoods(st, s)) { const g = orgName(st, s.bankHold!.bank);
    need(false, "bank_holds_goods", `${g.en} holds the goods consigned to it: the file stays open until it records them released`, `يحتفظ ${g.ar} بالبضاعة المرسلة إليه: يبقى الملف مفتوحاً حتى يسجّل الإفراج عنها`); }
  const live = eblLive(st, s);
  if (live) { const h = orgName(st, live.ebl!.holder);
    need(false, "ebl_live", `${h.en} holds this file's eBL: it is title to the goods on board, and cancelling the sale doesn't end it. The file can be closed once the eBL ends: surrendered to the line for the goods, or replaced by paper originals from the line`,
      `يحمل ${h.ar} سند الشحن الإلكتروني لهذا الملف، وهو سند ملكية بضاعة على متن السفينة، ولا ينهيه إلغاء البيع. ويمكن إغلاق الملف بعد انتهاء السند: بتسليمه إلى الخط مقابل البضاعة، أو باستبداله بأصول ورقية يصدرها الخط`); }
  const k = creditOf(st, s), issuer = k ? st.docs[k.doc]?.submittedBy ?? "" : "";
  need(!s.creditCancel || !!s.creditCancel.outcome, "cancelling", `The cancellation of letter of credit ${k?.ref ?? ""} is with ${orgName(st, issuer).en}: the file closes once it records it`, `إلغاء الاعتماد ${k?.ref ?? ""} لدى ${orgName(st, issuer).ar}: يُغلق الملف حين يسجّله`);
  need(reason.trim(), "no_reason", "Say why the file is cancelled", "اذكروا سبب إلغاء الملف");
  const why = { en: reason.trim(), ar: reason.trim() };
  // a credit its bank issued stands until it is cancelled with its beneficiary's agreement (UCP 600 Art. 10(a)): the
  // file's cancellation asks the bank to cancel it, and the file closes once the bank records it cancelled
  if (k && creditStands(st, s)) {
    need(actsAsImporter(st, s, a), "not_importer", "Only the applicant asks its bank to cancel the credit", "لا يطلب إلغاء الاعتماد إلا طالب فتحه");
    s.creditCancel = { reason: why, at: now(), by: a.person };
    const seller = orgName(st, s.exporter);
    addEvent(s, now(), b(`Cancellation of letter of credit ${k.ref} asked of ${orgName(st, issuer).en}: ${why.en}`, `طُلب من ${orgName(st, issuer).ar} إلغاء الاعتماد ${k.ref}: ${why.ar}`), nameOf(st, a), "applicant");
    notify(st, wsOf(st, issuer), issuer, fileTitle(s, b(`${orgName(st, a.org).en} asks you to cancel letter of credit ${k.ref}`, `${orgName(st, a.org).ar} تطلب إلغاء الاعتماد ${k.ref}`)),
      b(`${why.en}. Send the cancellation to ${seller.en} under your reference. The credit is cancelled once it agrees.`, `${why.ar}. أرسلوا الإلغاء إلى ${seller.ar} بمرجعكم. ويُلغى الاعتماد حين يوافق.`), fileHref(wsOf(st, issuer), s.id), { mail: "update" });
    audit(st, a, wsOf(st, a.org), b(`Asked for the cancellation of letter of credit ${k.ref} on ${s.id}`, `طلب إلغاء الاعتماد ${k.ref} في ${s.id}`));
    return;
  }
  closeFile(st, s, a, why);
}

/**
 * The file closes, cancelled, with its reason: its links stop, every party is told, and so are the banks, customs and
 * the agencies it reached. `by`: who asked for it (the importer, when its bank closes it on the credit's cancellation).
 */
/**
 * The appointments named on a file and never signed go with it when it is cancelled or deleted: the importer named the
 * broker for that shipment. One another of its open files waits for stays.
 */
function dropUnsigned(st: State, s: Shipment) {
  const waits = (broker: string) => st.shipments.some((o) => o.id !== s.id && o.importer === s.importer && o.awaitingBroker === broker && !o.broker && !o.cancelled);
  st.mandates = st.mandates.filter((m) => !(m.file === s.id && m.state === "pending" && !m.invitedBy && !waits(m.broker)));
}

function closeFile(st: State, s: Shipment, a: Actor, why: Bi, by = a.person, told: Bi = why, gone?: string) {
  s.cancelled = { at: now(), by, reason: why };
  dropUnsigned(st, s);
  for (const r of st.requests) if (r.shipment === s.id) r.state = "done";
  // a file whose checks named this one (the same invoice on both) is checked again, without it
  for (const o of st.shipments) if (o.id !== s.id && o.checks?.some((c) => c.detail.en.includes(s.id))) recheck(st, o);
  addEvent(s, now(), b(`File cancelled: ${why.en}`, `أُلغي الملف: ${why.ar}`), nameOf(st, a));
  // (a company Sila removed, `gone`, was told already, and has nobody left to tell)
  tellParties(st, s, [a.org, ...(gone ? [gone] : [])], fileTitle(s, b(`Cancelled`, `أُلغي`)), told, "update");
  // (a party on its link with nothing left to send hears it too: its link stops working)
  for (const o of new Set(partiesOf(s))) if (o !== a.org && o !== gone && doneOnLink(st, s, o)) notify(st, wsOf(st, o), o, fileTitle(s, b(`Cancelled`, `أُلغي`)), told, fileHref(wsOf(st, o), s.id), { mail: "update" });
  // and the line asked to issue its bill (or that issued it), and the party the clearance was left to, which aren't of
  // its parties
  for (const o of [...new Set([s.line, s.bl?.issuer, s.clearance?.by])].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org && !partiesOf(s).includes(x)))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`Cancelled`, `أُلغي`)), told, fileHref(wsOf(st, o), s.id), { mail: "update" });
  // and the banks named on it
  for (const o of [...new Set([s.bank, s.sellerBank])].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`Cancelled`, `أُلغي`)), told, fileHref(wsOf(st, o), s.id), { mail: "update" });
  // and the brokerage asked to take it on, before it answered: the request leaves its list
  const asked = !s.broker ? s.awaitingBroker : undefined;
  if (asked && st.orgs[asked] && asked !== a.org) notify(st, "broker", asked, fileTitle(s, b(`Cancelled`, `أُلغي`)), told, "/broker/requests/", { mail: "update" });
  // (it leaves customs' desk: the notice opens the desk)
  if (atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`Cancelled`, `أُلغي`)), why, "/customs/", { post: s.post });
  // and each agency the file reached
  if (s.customs.shared) for (const o of s.customs.agencies ?? []) notify(st, "agency", o, fileTitle(s, b(`Cancelled`, `أُلغي`)), why, "/agency/");
  audit(st, a, wsOf(st, a.org), b(`Cancelled ${s.id}`, `ألغى ${s.id}`));
}

/** The credit's bank sends the cancellation the applicant asked for to the beneficiary, under its reference (MT707, a cancellation request). */
export function sendCreditCancel(st: State, a: Actor, shipId: string, ref = "") {
  const s = ship(st, shipId);
  need(canSendCreditCancel(st, s, a), "not_now", "Only the credit's bank sends the cancellation it was asked for, once", "لا يرسل الإلغاء المطلوب إلا بنك الاعتماد، مرة واحدة");
  const k = creditOf(st, s)!, c = s.creditCancel!, bank = orgName(st, a.org), buyer = orgName(st, s.importer), seller = orgName(st, s.exporter);
  c.sent = { at: now(), by: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}) };
  addEvent(s, now(), b(`${bank.en} sent the cancellation of letter of credit ${k.ref} to ${seller.en}${refIn(ref)}`, `أرسل ${bank.ar} إلغاء الاعتماد ${k.ref} إلى ${seller.ar}${refIn(ref)}`), nameOf(st, a), "banks");
  const until = k.expiry ? b(` on ${fmtDate(k.expiry, "en")}`, ` في ${fmtDate(k.expiry, "ar")}`) : b("", "");
  for (const o of [...new Set([s.exporter, s.sellerBank])].filter((x): x is string => !!x && !!st.orgs[x]))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`${bank.en} asks to cancel letter of credit ${k.ref}`, `${bank.ar} يطلب إلغاء الاعتماد ${k.ref}`)),
      b(`For ${buyer.en}: ${c.reason.en}. ${o === s.exporter ? "Agree to the cancellation, or keep the credit" : `${seller.en} agrees to the cancellation, or keeps the credit`}, which then stands until it expires${until.en}.`, `لـ${buyer.ar}: ${c.reason.ar}. ${o === s.exporter ? "وافقوا على الإلغاء أو أبقوا الاعتماد" : `يوافق المورد ${seller.ar} على الإلغاء أو يُبقي الاعتماد`}: يبقى قائماً حتى انتهاء صلاحيته${until.ar}.`),
      fileHref(wsOf(st, o), s.id), { mail: "update" });
  notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`${bank.en} sent the cancellation of the credit`, `أرسل ${bank.ar} إلغاء الاعتماد`)), b(`${seller.en} agrees to it or keeps the credit, and the file closes once ${bank.en} records it cancelled.`, `يوافق المورد ${seller.ar} عليه أو يُبقي الاعتماد، ويُغلق الملف حين يسجّل ${bank.ar} إلغاءه.`), `/trade/shipment/?id=${s.id}`);
  audit(st, a, wsOf(st, a.org), b(`Sent the cancellation of letter of credit ${k.ref} on ${s.id}`, `أرسل إلغاء الاعتماد ${k.ref} في ${s.id}`));
}

/** The beneficiary agrees to its credit's cancellation, or keeps the credit (UCP 600 Art. 10(a)), signed: its bank records the outcome. */
export function answerCreditCancel(st: State, a: Actor, shipId: string, accept: boolean, why = "") {
  const s = ship(st, shipId);
  need(canAnswerCreditCancel(st, s, a), "not_now", "Only the credit's beneficiary answers its cancellation, once its bank has sent it", "لا يجيب على إلغاء الاعتماد إلا المستفيد منه، بعد أن يرسله البنك");
  const k = creditOf(st, s)!, c = s.creditCancel!, issuer = st.docs[k.doc].submittedBy, bank = orgName(st, issuer), seller = orgName(st, a.org);
  c.answer = { accept, at: now(), by: a.person, ...(why.trim() ? { why: { en: why.trim(), ar: why.trim() } } : {}) };
  addEvent(s, now(), b(accept ? `${seller.en} agreed to cancel letter of credit ${k.ref}` : `${seller.en} keeps letter of credit ${k.ref}${why.trim() ? `: ${why.trim()}` : ""}`, accept ? `وافق المورد ${seller.ar} على إلغاء الاعتماد ${k.ref}` : `يُبقي المورد ${seller.ar} الاعتماد ${k.ref}${why.trim() ? `: ${why.trim()}` : ""}`), nameOf(st, a), "banks");
  const until = k.expiry ? b(` on ${fmtDate(k.expiry, "en")}`, ` في ${fmtDate(k.expiry, "ar")}`) : b("", "");
  const title = accept ? fileTitle(s, b(`${seller.en} agrees to cancel letter of credit ${k.ref}`, `يوافق المورد ${seller.ar} على إلغاء الاعتماد ${k.ref}`)) : fileTitle(s, b(`${seller.en} keeps letter of credit ${k.ref}`, `يُبقي المورد ${seller.ar} الاعتماد ${k.ref}`));
  notify(st, wsOf(st, issuer), issuer, title, accept ? b("Record the credit cancelled under your reference: the file closes then.", "سجّلوا إلغاء الاعتماد بمرجعكم، فيُغلق الملف.")
    : b(`Record it standing under your reference: it runs to its expiry${until.en}.`, `سجّلوه قائماً بمرجعكم: يسري حتى انتهاء صلاحيته${until.ar}.`), fileHref(wsOf(st, issuer), s.id), { mail: "decision" });
  notify(st, wsOf(st, s.importer), s.importer, title, accept ? b(`${bank.en} records the cancellation, and the file closes then.`, `يسجّل ${bank.ar} الإلغاء، فيُغلق الملف.`)
    : b(`The credit stands until it expires${until.en}, and the file stays open: ${seller.en} may still ship and present under it.`, `يبقى الاعتماد قائماً حتى انتهاء صلاحيته${until.ar}، ويبقى الملف مفتوحاً: يجوز لـ${seller.ar} الشحن والتقديم بموجبه.`), `/trade/shipment/?id=${s.id}`, { mail: "decision" });
  audit(st, a, wsOf(st, a.org), b(accept ? `Agreed to cancel letter of credit ${k.ref} on ${s.id}` : `Kept letter of credit ${k.ref} on ${s.id}`, accept ? `وافق على إلغاء الاعتماد ${k.ref} في ${s.id}` : `أبقى الاعتماد ${k.ref} في ${s.id}`));
}

/**
 * The credit's bank records the outcome of the cancellation it sent, under its reference: cancelled with the
 * beneficiary's agreement (given in Sila, or through its bank), and the file closes; or standing, and the file stays
 * open with the credit to its expiry.
 */
export function recordCreditCancel(st: State, a: Actor, shipId: string, cancelled: boolean, ref = "") {
  const s = ship(st, shipId);
  need(canRecordCreditCancel(st, s, a, cancelled), "not_now", cancelled && s.creditCancel?.answer?.accept === false ? "The beneficiary kept the credit: it isn't recorded cancelled" : "Only the credit's bank records the outcome of the cancellation it sent", cancelled && s.creditCancel?.answer?.accept === false ? "أبقى المستفيد الاعتماد: لا يُسجّل ملغى" : "لا يسجّل نتيجة الإلغاء إلا بنك الاعتماد الذي أرسله");
  need(!(cancelled && bankHolds(st, s)), "bank_at_work", "Documents were presented to you under the credit: you settle them under it", "قُدّمت إليكم مستندات بموجب الاعتماد: تسوّونها بموجبه");
  const k = creditOf(st, s)!, c = s.creditCancel!, bank = orgName(st, a.org), seller = orgName(st, s.exporter);
  c.outcome = { cancelled, at: now(), by: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}) };
  addEvent(s, now(), b(cancelled ? `${bank.en} cancelled letter of credit ${k.ref} with ${seller.en}'s agreement${refIn(ref)}` : `${bank.en} recorded letter of credit ${k.ref} standing${refIn(ref)}`, cancelled ? `ألغى ${bank.ar} الاعتماد ${k.ref} بموافقة ${seller.ar}${refIn(ref)}` : `سجّل ${bank.ar} الاعتماد ${k.ref} قائماً${refIn(ref)}`), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), b(cancelled ? `Recorded letter of credit ${k.ref} cancelled on ${s.id}` : `Recorded letter of credit ${k.ref} standing on ${s.id}`, cancelled ? `سجّل إلغاء الاعتماد ${k.ref} في ${s.id}` : `سجّل الاعتماد ${k.ref} قائماً في ${s.id}`));
  if (cancelled) { closeFile(st, s, a, c.reason, c.by, b(`${c.reason.en}. ${bank.en} cancelled letter of credit ${k.ref}${refIn(ref)}.`, `${c.reason.ar}. ألغى ${bank.ar} الاعتماد ${k.ref}${refIn(ref)}.`)); return; }
  const until = k.expiry ? b(` on ${fmtDate(k.expiry, "en")}`, ` في ${fmtDate(k.expiry, "ar")}`) : b("", "");
  for (const o of [s.importer, s.exporter].filter((x) => !!st.orgs[x]))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`Letter of credit ${k.ref} stands`, `الاعتماد ${k.ref} قائم`)), b(`${bank.en} recorded it standing${refIn(ref)}: it runs to its expiry${until.en}, and the file stays open.`, `سجّله ${bank.ar} قائماً${refIn(ref)}: يسري حتى انتهاء صلاحيته${until.ar}، ويبقى الملف مفتوحاً.`), fileHref(wsOf(st, o), s.id), { mail: "decision" });
}

/**
 * Deleting a file (opened by mistake or twice, a test): it goes with everything on it, its documents (not the company's
 * papers, which outlive it), its links, reviews and bank sets, the messages, e-mails and notices about it. The ledger
 * keeps the file's history, as it keeps every change; the companies still working in Sila that were on it are told it is
 * gone, without a link to it. A later file whose checks named it is checked again.
 */
export function deleteShipment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(amends(st, s, a), "not_importer", "Only the importer, or the broker who opened the file, deletes it", "لا يحذف الملف إلا المستورد أو المخلّص الذي فتحه");
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", "The declaration is approved: the file stays as declared", "اعتُمد البيان: يبقى الملف كما صُرّح به");
  need(!leftFile(st, s), "documents_out", "Documents on this file went to other parties, who keep their record of it: close the file instead, and it is cancelled", "ذهبت مستندات من هذا الملف إلى أطراف أخرى تحتفظ بسجلها: أغلقوا الملف بدلاً من حذفه، فيُلغى");
  need(canDelete(st, s, a), "title_on_file", "An eBL's title is on the file: it stays with its holder", "على الملف ملكية سند شحن إلكتروني: تبقى مع حامله");
  const id = s.id;
  // the companies told (those working in Sila, besides whoever deletes it; a party on a link has nothing left to open);
  // customs never: a file that reached it is cancelled, never deleted
  const told = [...new Set([...partiesOf(s), s.bank, s.sellerBank].filter((x): x is string => !!x && x !== a.org && !!st.orgs[x] && !byLink(st, x)))];
  const gone = removeFile(st, s);
  const by = orgName(st, a.org);
  for (const o of told) notify(st, wsOf(st, o), o, b(`${id} was deleted`, `حُذف ${id}`), b(`${by.en} deleted the file.`, `حذف ${subjAr(st, s, a.org)} الملف.`), `/${wsOf(st, o)}/`);
  // a later file whose checks named this one is checked again, against the files there still are
  for (const o of st.shipments) if (o.checks?.some((c) => c.detail.en.includes(id))) recheck(st, o);
  audit(st, a, wsOf(st, a.org), b(`Deleted ${id}`, `حذف ${id}`));
  return gone;
}

/**
 * A file taken out with everything on it: its documents and every earlier version (never a paper or appointment
 * another file or the company uses), its links, reviews and bank sets, the messages, e-mails and notices about it.
 * What it returns is for the server to clear what nothing else uses: the stored files, their readings, e-mails not
 * yet sent.
 */
function removeFile(st: State, s: Shipment) {
  const id = s.id;
  // its companies keep each other, the file gone
  meet(st, s);
  const kept = new Set([...st.papers.map((p) => p.doc), ...st.mandates.map((m) => m.doc)].filter((d): d is string => !!d));
  for (const o of st.shipments) if (o.id !== id) for (const d of docsOn(o)) kept.add(d);
  const gone = new Set([...docsOn(s), ...Object.values(st.docs).filter((d) => d.shipment === id).map((d) => d.id)]
    .filter((d) => !kept.has(d) && st.docs[d] && st.docs[d].source !== "papers" && (!st.docs[d].shipment || st.docs[d].shipment === id)));
  const files = new Set([...[...gone].map((d) => st.docs[d]?.file?.sha256), ...(st.bankSets ?? []).filter((x) => x.shipment === id).map((x) => x.pdf?.sha256)].filter((x): x is string => !!x));
  const mails = st.mails.filter((m) => m.shipment === id).map((m) => m.id);
  dropUnsigned(st, s);
  for (const d of gone) delete st.docs[d];
  st.shipments = st.shipments.filter((x) => x.id !== id);
  st.requests = st.requests.filter((r) => r.shipment !== id);
  st.reviews = st.reviews.filter((r) => r.shipment !== id);
  if (st.bankSets) st.bankSets = st.bankSets.filter((x) => x.shipment !== id);
  st.messages = st.messages.filter((m) => m.shipment !== id);
  st.mails = st.mails.filter((m) => m.shipment !== id);
  const about = (n: Notice) => n.href.includes(`id=${id}`) || n.title.en.includes(id) || n.body.en.includes(id);
  st.notices = st.notices.filter((n) => !about(n));
  return { docs: [...gone].sort(), files: [...files].sort(), mails: mails.sort() };
}

/**
 * A body lifted a document for these goods by its own decision (PAAF may waive the import permit and the phytosanitary
 * certificate for goods it judges low-risk, GCC Agricultural Quarantine Law Art. 15(3)): the importer's side records the
 * decision with the body's reference and the day it gave it, and the document is no longer asked of this file. The
 * decision stays the body's; customs and the body see it on the file.
 */
export function recordExemption(st: State, a: Actor, shipId: string, key: string, ref: string, on = "") {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && canRecordExemption(st, s, a, it), "not_exemptible", "The importer records a body's exemption, for a document its law lets the body lift, while the document is still to come", "يسجّل المستورد إعفاء الجهة، لمستند يجيز قانونها رفعه، ما دام المستند لم يصل بعد");
  const no = ref.trim().slice(0, 80);
  need(no, "no_ref", "Give the reference of the body's decision", "أدخلوا مرجع قرار الجهة");
  const t = now();
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t)), "bad_day", "Give the day the body decided, today or before", "أدخلوا يوم قرار الجهة، اليوم أو قبله");
  const q = exemptible(st, s, it)!;
  const body = bodyShort(q.body), day = on ? new Date(on).toISOString() : t;
  s.exemptions = [...(s.exemptions ?? []), { rule: it.rule!, type: it.type, label: it.label, body: q.body, ref: no, on: day, by: a.person, at: t }];
  s.checklist = s.checklist.filter((i) => i !== it);
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== key);
  addEvent(s, t, b(`${body.en} exempted these goods from ${lowerFirst(it.label.en)} (reference ${no}, ${fmtDate(day, "en")}): it is no longer asked`, `أعفت ${body.ar} هذه البضاعة من ${it.label.ar} (المرجع ${no}، ${fmtDate(day, "ar")}): لم يعد مطلوباً`), nameOf(st, a));
  recheck(st, s);
  audit(st, a, wsOf(st, a.org), b(`Recorded ${owns(body.en)} exemption from ${lowerFirst(it.label.en)} on ${s.id} (${no})`, `سجّل إعفاء ${body.ar} من ${it.label.ar} في ${s.id} (${no})`));
}

/**
 * In a sandbox, Sila's staff clear every shipment file at once, so trying Sila starts again from no files: each goes
 * as its importer's delete takes it, whatever it reached (the companies, their people and papers stay). Each company
 * that was on one is told once; the ledger keeps every file's history, as it keeps every change. Never outside a
 * sandbox, where files are records others keep.
 */
export function clearFiles(st: State, a: Actor, reason: string) {
  need(canClearFiles(st, a), "not_sandbox", "Only Sila's staff clear every file, and only in a sandbox", "لا يمسح كل الملفات إلا فريق صلة، وفي بيئة التجربة فقط");
  const why = reason.trim();
  need(why, "no_reason", "Say why the files are cleared", "اذكروا سبب مسح الملفات");
  const told = new Set<string>(), out = { docs: new Set<string>(), files: new Set<string>(), mails: new Set<string>() };
  let shared = false;
  const n = st.shipments.length;
  for (const s of [...st.shipments]) {
    for (const o of [...partiesOf(s), s.bank, s.sellerBank]) if (o && st.orgs[o] && !byLink(st, o)) told.add(o);
    shared ||= atCustoms(s);
    const r = removeFile(st, s);
    r.docs.forEach((x) => out.docs.add(x)); r.files.forEach((x) => out.files.add(x)); r.mails.forEach((x) => out.mails.add(x));
  }
  const note = b(`Sila cleared every shipment file: ${why}`, `مسحت صلة كل ملفات الشحنات: ${why}`);
  for (const o of told) notify(st, wsOf(st, o), o, b("Every shipment file was cleared", "مُسحت كل ملفات الشحنات"), note, `/${wsOf(st, o)}/`);
  if (shared) notify(st, "customs", CUSTOMS, b("Every shipment file was cleared", "مُسحت كل ملفات الشحنات"), note, "/customs/");
  audit(st, a, "admin", b(`Cleared every shipment file (${n}): ${why}`, `مسح كل ملفات الشحنات (${n}): ${why}`));
  return { docs: [...out.docs].sort(), files: [...out.files].sort(), mails: [...out.mails].sort() };
}

const TELEX = b("released by telex at origin", "إفراج برقي في بلد الشحن");

/** `awaiting`: a brokerage the importer invited, not on Sila yet, that the file is to wait for */
export type Correction = { codes?: string[]; payment?: Payment; collection?: Collection;
  /** by sea, the transport document the buyer and seller agreed on, until it is issued */
  billKind?: BlKind; exporter?: string; forwarder?: string | null; broker?: string; awaiting?: string;
  /** the agent at arrival who issues the delivery order (the line's at the port, the airline's cargo agent at the airport): one on Sila, or a company named by e-mail */
  agent?: string | NewParty;
  /** the delivery terms, when the deal changed: the Incoterms rule, and its named place from UN/LOCODE's list if the contract names one */
  terms?: { rule: string; place?: string; code?: string };
  /** by sea on a paper bill no bank holds title through: its originals surrendered at origin (a telex release), as the
   * buyer and seller agree, until the bill is in */
  telex?: boolean;
  /** under a letter of credit: a further shipment under the credit already on this other file of the importer's, to
   * the same supplier, while this file's own credit isn't in (UCP 600 Art. 31 a) */
  credit?: string;
  /** the country the goods originate in, as the supplier's invoice states it and the certificate of origin certifies it */
  origin?: string };

/** The goods a correction names, as lines of Kuwait's tariff: once the supplier's invoice lists them, one per line. */
function codesNamed(st: State, s: Shipment, codes: string[]) {
  const listed = !!docOf(st, s, "INV")?.lines?.length;
  need(!listed || codes.length === s.lines.length, "invoice_lists_goods", "The supplier's invoice lists the goods now: give each of its lines its code",
    "تذكر فاتورة المورد البضاعة الآن: أعطوا كل بند من بنودها رمزه");
  const kw = tariffLines(codes.map((hs) => ({ hs })));
  need(!!kw || !tariffReady(), "goods_from_tariff", "Pick the goods from Kuwait's customs tariff, line by line", "اختر البضاعة من التعرفة الجمركية الكويتية، بنداً بنداً");
  notProhibited(kw);
  return { listed, kw };
}

/** The delivery terms a correction names, as the file writes them: the rule and its place (under C terms without one,
 *  the port or place the goods arrive at). */
function termsNamed(s: Shipment, t: NonNullable<Correction["terms"]>) {
  const rule = incotermOf(t.rule).rule;
  need(!!rule, "incoterm_rule", "Name one of the Incoterms 2020 rules, then its place", "اذكر أحد شروط إنكوترمز 2020 ثم مكانه");
  // FAS, FOB, CFR and CIF are for carriage by sea and inland waterway; by air or road their counterparts are FCA, CPT and
  // CIP (Incoterms 2020): as the file opens, so as it is corrected (setCarriage holds the same from the other side)
  need(s.mode === "sea" || !INCOTERM_RULES[rule as keyof typeof INCOTERM_RULES]?.seaOnly, "terms_by_sea", `${rule} is for goods by sea (Incoterms 2020): by ${s.mode === "air" ? "air" : "road"}, FCA, CPT or CIP`,
    `${rule} للبضاعة المنقولة بحراً (إنكوترمز 2020): ${s.mode === "air" ? "جواً" : "براً"} يُستعمل FCA أو CPT أو CIP`);
  need(!t.code || placeCheck(t.code) !== null, "place_from_list", "Pick the delivery terms' place in UN/LOCODE's list of places", "اختاروا مكان شرط التسليم من قائمة الأماكن الدولية (UN/LOCODE)");
  const arrival = !t.code && /^C/.test(rule) ? POSTS[s.post] : undefined;
  const code = t.code ?? arrival?.locode;
  const place = (t.code ? placeOf(t.code)?.name : undefined) ?? t.place?.trim() ?? arrival?.name.en ?? "";
  return { rule, code, next: `${rule} ${place}`.trim() };
}

/**
 * What a correction changes of the order the buyer and the seller agreed (`OrderTerms`), each term from what to what;
 * nothing when it changes none of them. Checked as it would be applied, so a change put to the supplier is one it can
 * accept.
 */
function orderChanges(st: State, s: Shipment, c: Correction): { c: OrderTerms; lines: Bi[] } | undefined {
  const out: OrderTerms = {}, lines: Bi[] = [];
  const line = (what: Bi, from: Bi, to: Bi) => lines.push(b(`${what.en}: ${from.en} → ${to.en}`, `${what.ar}: ${side(from.ar)} ← ${side(to.ar)}`));
  const unset = b("not set", "غير محدد");
  // (the goods ordered, while they are the file's own lines; once the supplier's invoice lists them, new codes classify
  // the same goods again: the importer's and its broker's to decide for customs, not a change to the order)
  const codes = c.codes?.map((x) => x.replace(/\D/g, ""));
  if (codes?.length && codes.join() !== s.lines.map((l) => l.hs).join() && !docOf(st, s, "INV")?.lines?.length) {
    const { kw } = codesNamed(st, s, codes);
    out.codes = codes;
    line(b("Goods", "البضاعة"), s.goods, kw ? goodsName(kw) : b(listIn(codes, "en", { and: false }), listIn(codes, "ar", { and: false })));
  }
  if ((c.payment && c.payment !== s.payment) || (c.collection && c.collection !== s.collection)) {
    need(!s.bank || !bankAtWork(st, s, s.bank), "bank_at_work", "The bank is acting on this file's credit or collection: the payment stays as it is", "يعمل البنك على اعتماد هذا الملف أو تحصيله: يبقى الدفع كما هو");
    const payment = c.payment ?? s.payment, collection = payment === "cad" ? c.collection ?? s.collection ?? "dp" : undefined;
    out.payment = payment; if (collection) out.collection = collection;
    line(b("Payment", "الدفع"), paymentOf(s)?.name ?? unset, paymentOf({ payment, collection })?.name ?? unset);
  }
  if (c.terms) {
    const { next } = termsNamed(s, c.terms);
    if (next !== s.incoterm) { out.terms = c.terms; line(b("Delivery terms", "شروط التسليم"), b(s.incoterm, termsIn(s.incoterm, "ar")), b(next, termsIn(next, "ar"))); }
  }
  if (c.billKind && c.billKind !== s.billKind) {
    const name = (k?: BlKind) => BILL_KINDS.find((x) => x.k === k)?.name ?? unset;
    out.billKind = c.billKind; line(b("Transport document", "مستند النقل"), name(s.billKind), name(c.billKind));
  }
  if (c.telex !== undefined && c.telex !== (s.originals?.how === "telex")) {
    const how = (t: boolean) => (t ? TELEX : b("by courier", "بالبريد السريع"));
    out.telex = c.telex; line(b("Original bills of lading", "أصول سند الشحن"), how(!c.telex), how(c.telex));
  }
  return lines.length ? { c: out, lines } : undefined;
}

/**
 * Correcting a file's details after it was opened. The goods are corrected as their lines in Kuwait's tariff (once the
 * supplier's invoice lists them, its lines are the goods, each corrected to its line of the tariff);
 * the approvals follow the new lines, keeping everything already sent. The payment changes freely; a supplier or
 * forwarder can be swapped while they haven't sent anything (the old link stops, the new party gets its own); the
 * broker can change to another appointed broker.
 */
export function correctDetails(st: State, a: Actor, shipId: string, c: Correction, via?: "agreed") {
  need(eblOn() || c.billKind !== "ebl", "ebl_off", EBL_OFF.en, EBL_OFF.ar);
  const s = ship(st, shipId);
  // (a correction of the goods' codes alone: the file's broker gives them too, classifying the goods it declares)
  const codesOnly = !!c.codes?.length && (Object.keys(c) as (keyof Correction)[]).every((k) => k === "codes" || c[k] === undefined);
  if (codesOnly && !amends(st, s, a)) {
    stillOpen(s);
    need(canReclassify(st, s, a), "not_importer", "Only the importer or its broker changes the goods' codes, once the supplier's invoice lists the goods", "لا يغيّر رموز البضاعة إلا المستورد أو مخلّصه، بعد أن تذكرها فاتورة المورد");
  } else needAmend(st, s, a);
  need(!c.exporter || c.exporter === s.exporter || actsAsImporter(st, s, a), "client_names_supplier", "The client names its own supplier", "يسمّي العميل مورّده بنفسه");
  // (one Sila removed from the platform is replaced whatever it sent)
  const gone = (org?: string) => !!org && !!st.orgs[org]?.removed;
  need(!c.exporter || c.exporter === s.exporter || untouched(s, s.exporter) || gone(s.exporter), "supplier_sent", "The supplier has sent documents on this file already: it stays", "أرسل المورد مستندات في هذا الملف بالفعل: يبقى كما هو");
  need(c.forwarder === undefined || (c.forwarder ?? undefined) === s.forwarder || !s.forwarder || untouched(s, s.forwarder) || gone(s.forwarder), "forwarder_sent", "The forwarder has sent documents on this file already: it stays", "أرسل وكيل الشحن مستندات في هذا الملف بالفعل: يبقى كما هو");
  need(!c.exporter || c.exporter === s.exporter || nameable(st, c.exporter, "exporter"), "not_a_supplier", "Pick the supplier from your list, or invite it by its e-mail", "اختاروا المورد من قائمتكم، أو ادعوه ببريده الإلكتروني");
  need(!c.forwarder || c.forwarder === s.forwarder || nameable(st, c.forwarder, "forwarder"), "not_a_forwarder", "Pick the forwarder from the list, or name it by its e-mail", "اختر وكيل الشحن من القائمة، أو اذكره ببريده الإلكتروني");
  need(!c.broker || c.broker === s.broker || inForce(st, s.importer, c.broker), "not_appointed", "That broker isn't appointed by the importer", "هذا المخلّص غير مفوَّض من المستورد");
  // what the shipping agent issues: the arrival notice and the delivery order
  need(!c.agent || hasAgent(s.mode), "no_agent_by_land", "By land the truck delivers to the consignee: there is no agent at arrival", "في الشحن البري تسلّم الشاحنة البضاعة إلى المرسل إليه: لا وكيل عند الوصول");
  need(!c.billKind || s.mode === "sea", "not_by_sea", "Only a shipment by sea has a bill of lading", "لا سند شحن إلا للشحن البحري");
  // once the bill is in (issued in Sila, or sent), it is what it is: its holder can still ask for paper originals
  const bill = blItemOf(s);
  need(!c.billKind || c.billKind === s.billKind || (!bill?.doc && s.bl?.state !== "issued"), "bill_in", `The ${billOn(s).en} is in already: it stays as it was issued`, `وصلت ${billOn(s).ar} بالفعل: تبقى كما صدرت`);
  need(!c.agent || !s.agent || !s.checklist.some((i) => i.owner === s.agent && agentItem(st, i) && !!i.doc), "agent_sent", "The agent has sent documents on this file already: it stays", "أرسل الوكيل مستندات في هذا الملف بالفعل: يبقى كما هو");
  // the telex release is the buyer's and the seller's to agree, for a paper bill no bank holds title through
  let telexNow = c.telex !== undefined && c.telex !== (s.originals?.how === "telex");
  need(!telexNow || (!bill?.doc && s.bl?.state !== "issued"), "bill_in", `The ${billOn(s).en} is in already: its holder has it released by telex, in place of sending its originals`, `وصلت ${billOn(s).ar} بالفعل: يطلب حاملها الإفراج البرقي عنها بدلاً من إرسال أصولها`);
  need(!c.telex || !telexNow || (s.mode === "sea" && (c.billKind ?? s.billKind ?? "paper") === "paper" && !["lc", "cad"].includes(c.payment ?? s.payment ?? "")), "telex_banks",
    "A telex release is for a paper bill of lading no bank holds title through: not under a letter of credit or a collection", "الإفراج البرقي لسند شحن ورقي لا يحمله بنك: لا بموجب اعتماد مستندي أو تحصيل");
  // goods of no commercial value turned into a sale: the deal's proforma comes first, so only while the supplier has sent
  // nothing (once it has, the sale is a file of its own)
  need(!c.payment || c.payment === "ncv" || s.payment !== "ncv" || untouched(s, s.exporter), "ncv_sent", "The supplier has sent its documents for goods of no commercial value: a sale of them is a file of its own",
    "أرسل المورد مستنداته لبضاعة بدون قيمة تجارية: بيعها ملف مستقل");
  // a further shipment under a credit already issued: the importer's own, with its bank
  need(!c.credit || a.org === s.importer, "importer_draws", "The importer draws its shipment under its own letter of credit", "يسحب المستورد شحنته بموجب اعتماده المستندي");
  const drawn = c.credit ? creditsToDraw(st, s.importer, s.exporter).find((x) => x.file === c.credit && x.file !== s.id) : undefined;
  need(!c.credit || ((c.payment ?? s.payment) === "lc" && !!drawn && !s.drawnUnder && !s.checklist.some((i) => i.type === "LC" && !!i.doc)), "no_credit_to_draw",
    "Pick a letter of credit on one of your files to this supplier that allows partial shipments and hasn't expired, while this file's own isn't in",
    "اختاروا اعتماداً مستندياً على أحد ملفاتكم لهذا المورد يجيز الشحن الجزئي ولم تنتهِ صلاحيته، ما دام اعتماد هذا الملف لم يصل");
  // the country of origin: one of the world's, and not one the law bars
  const barred = c.origin ? barredOrigin(c.origin) : undefined;
  need(!c.origin || !!COUNTRY[c.origin], "not_a_country", "Pick the country of origin from the list", "اختاروا بلد المنشأ من القائمة");
  need(!barred, "prohibited", `${barred?.what.en} (${barred ? citeText(barred.cite).en : ""})`, `${barred?.what.ar} (${barred ? citeText(barred.cite).ar : ""})`);
  need(!c.awaiting || (!s.broker && !c.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === c.awaiting && (m.state === "requested" || (m.state === "pending" && !st.orgs[c.awaiting!]?.member)))), "not_invited",
    "A file waits only for a brokerage you invited or asked, while it has no broker", "لا ينتظر الملف إلا مكتب تخليص دعوته أو طلبته، ما دام بلا مخلّص");
  // the order the supplier accepted changes only as it agrees (the goods ordered, the delivery terms, the payment, the
  // transport document and its originals): the change is put to it, and the order stands as accepted until it answers
  // (answerOrderChange); another supplier named takes the order with any change waiting, as it reads it before accepting
  const order = orderOf(s), waiting = order?.change, swapping = !!c.exporter && c.exporter !== s.exporter;
  if (waiting && swapping) { c = { ...waiting.c, ...c }; delete s.order!.change; }
  const put = via !== "agreed" && !swapping && order?.answer === "accepted" && !s.shippedAtOpening ? orderChanges(st, s, c) : undefined;
  if (put) {
    const sup = orgName(st, s.exporter);
    need(!waiting, "change_pending", `${sup.en} hasn't answered the last change to the order: withdraw it, or wait for its answer`,
      `لم يُجب المورد ${sup.ar} عن آخر تغيير في الطلب: اسحبوه أو انتظروا إجابته`);
    // (what is put to the supplier leaves this correction; the rest of it, a reclassification among it, applies now)
    c = { ...c };
    for (const k of Object.keys(put.c) as (keyof OrderTerms)[]) delete c[k];
    if (put.c.payment) delete c.collection;
    if (put.c.telex !== undefined) telexNow = false;
  }
  const changed: Bi[] = [];
  // what it was, to say each change from what to what
  const before = { goods: s.goods, codes: s.lines.map((l) => l.hs), payment: s.payment, billKind: s.billKind, exporter: s.exporter, forwarder: s.forwarder, agent: s.agent, broker: s.broker ?? s.awaitingBroker, origin: s.origin.country, telex: s.originals?.how === "telex" };
  const swap = (from: string, to: string) => swapParty(st, s, from, to);
  // a party the correction brings in hears of the file from its own request, not as a correction
  const fresh = new Set<string>();
  const ask = (to: string) => {
    fresh.add(to);
    // (not what waits for the credit or, paid in advance, for the payment: that is asked when it comes)
    const keys = s.checklist.filter((i) => i.owner === to && isOpen(i) && !heldBack(st, s, i)).map((i) => i.key);
    if (!keys.length) return;
    requestOf(st, s, to, a.org, keys);
    // a supplier named in place of another reads the order first, as the first one did: its documents follow its acceptance
    if (to === s.exporter && orderAwaited(s)) { orderSent(st, s); return; }
    notify(st, wsOf(st, to), to, b(`${orgName(st, a.org).en} needs ${keys.length} document${keys.length > 1 ? "s" : ""}`, `${orgName(st, a.org).ar} تطلب ${arDocsOf(keys.length, true)}`), fileLine(s), fileHref(wsOf(st, to), s.id), { mail: "documents_asked", asks: keys });
  };
  const codes = c.codes?.map((x) => x.replace(/\D/g, ""));
  // (the goods as the supplier's invoice lists them, given other lines of Kuwait's tariff: a classification, the importer's
  // side's alone; run G, 10 November: the supplier was told its goods were "corrected")
  let classified = false;
  if (codes?.length && codes.join() !== s.lines.map((l) => l.hs).join()) {
    // once the supplier's invoice lists the goods, its lines stay as listed: each is given its line of Kuwait's tariff
    // (the declared check shows where that differs from the invoice), and the codes are confirmed again
    const { listed, kw } = codesNamed(st, s, codes);
    const value = s.lines.reduce((n, l) => n + (l.value || 0), 0);
    if (kw) nameFileGoods(s, kw);
    // (the file's broker giving the codes classifies the goods itself: they stand confirmed by it)
    if (listed) { classified = true; s.lines = s.lines.map((l, i) => ({ ...l, hs: codes[i] })); if (isFileBroker(s, a)) s.codes = { by: a.person, at: now() }; else delete s.codes; }
    else s.lines = standInLines(s.id, s.goods, s.origin.country, codes, value || undefined);
    const moved = retariff(st, s);
    for (const it of moved.added) if (!it.doc) { const paper = st.papers.find((p) => p.org === s.importer && p.type === it.type); if (paper?.doc) { it.doc = paper.doc; it.state = "checked"; } }
    // the parties' open requests follow the goods: what they now call for joins them, what they no longer do leaves them
    for (const it of moved.added) {
      const req = st.requests.find((r) => r.shipment === s.id && r.to === it.owner && r.state === "open");
      if (req && !it.doc && !heldBack(st, s, it)) askMore(req, [it.key]);
    }
    for (const it of moved.dropped) for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== it.key);
    agenciesLeft(st, s);
    // a bill drafted from the goods as they were goes back to its issuer to revise before it issues (as a change the
    // shipper asks): the shipper checks it again
    if (s.bl && !s.bl.doc && (s.bl.state === "checking" || s.bl.state === "approved")) {
      s.bl.state = "changes";
      notify(st, "trade", s.bl.issuer, fileTitle(s, b(`The goods changed: revise the draft eBL`, `تغيّرت البضاعة: عدّلوا مسودة سند الشحن الإلكتروني`)),
        b(`Now: ${s.goods.en}. Send it to the shipper to check again.`, `البضاعة الآن: ${s.goods.ar}. أرسلوها إلى الشاحن ليراجعها مجدداً.`), `/trade/shipment/?id=${s.id}`, { mail: "bill_of_lading" });
      addEvent(s, now(), b(`The goods changed: the draft eBL goes back to ${orgName(st, s.bl.issuer).en} to revise`, `تغيّرت البضاعة: تعود مسودة سند الشحن الإلكتروني إلى ${orgName(st, s.bl.issuer).ar} لتعديلها`), b("Sila", "صلة"));
    }
    changed.push(b("goods", "البضاعة"));
  }
  if ((c.payment && c.payment !== s.payment) || (c.collection && c.collection !== s.collection)) {
    // a bank that issued the credit is bound by it (UCP 600, Art. 7(b), 10(a)), and one presenting a collection acts on
    // its instructions: the payment stays while either is at work
    need(!s.bank || !bankAtWork(st, s, s.bank), "bank_at_work", "The bank is acting on this file's credit or collection: the payment stays as it is", "يعمل البنك على اعتماد هذا الملف أو تحصيله: يبقى الدفع كما هو");
    s.payment = c.payment ?? s.payment;
    if (s.payment === "cad") s.collection = c.collection ?? s.collection ?? "dp"; else delete s.collection;
    // financing goes with a payment through the banks against payment: another payment ends it
    if (s.financing && !financeable(s)) { delete s.financing; changed.push(b("financing", "التمويل")); }
    // the payment's own papers follow: the proforma and the credit under a credit, the draft under a collection against acceptance
    const moved = repay(st, s);
    // (the invoice is the supplier's proforma for customs with goods of no commercial value, its commercial invoice otherwise)
    nameItems(st, s);
    for (const it of moved.added) addEvent(s, now(), b(`Added for the payment: ${it.label.en}`, `أُضيف للدفع: ${it.label.ar}`), b("Sila", "صلة"));
    for (const it of moved.dropped) addEvent(s, now(), b(`No longer needed for the payment: ${it.label.en}`, `لم يعد مطلوباً للدفع: ${it.label.ar}`), b("Sila", "صلة"));
    // what the supplier and the forwarder are asked for follows: a deal that now comes first, a credit or a payment to wait for
    requestsFollow(st, s, s.importer, moved);
    changed.push(b("payment", "الدفع"));
  }
  if (drawn) {
    // drawn under a credit already on another file: the file takes the importer's copy of it, with the bank that issued
    // it; the sale's proforma is on that file, and the supplier is asked for what it ships and presents under it
    const o = ship(st, drawn.file), k = creditDoc(st, o)!, lc = s.checklist.find((i) => i.type === "LC" && i.owner === s.importer);
    if (lc && s.bank && s.bank !== o.bank) for (const r of st.requests) if (r.shipment === s.id && r.to === s.bank && r.keys.includes(lc.key)) { r.keys = r.keys.filter((x) => x !== lc.key); if (!r.keys.length) r.state = "done"; }
    s.drawnUnder = { file: drawn.file, ref: drawn.ref };
    const fresh = !!o.bank && s.bank !== o.bank;
    if (o.bank) { s.bank = o.bank; spaceFor(st, s, s.importer, o.bank); }
    // (a bank new to this file is asked for the financing chosen with it)
    if (fresh && s.financing) { delete s.financing.answer; delete s.financing.sold; financingAsked(st, s, a); }
    const pf = s.checklist.find((i) => i.rule === "P-PROFORMA" && !i.doc);
    if (pf) { s.checklist = s.checklist.filter((i) => i !== pf); for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((x) => x !== pf.key); }
    addEvent(s, now(), b(`A further shipment under letter of credit ${drawn.ref}, first drawn on ${o.id}`, `شحنة أخرى بموجب الاعتماد ${drawn.ref}، الذي سُحب أولاً على ${o.id}`), nameOf(st, a), "banks");
    if (lc && k.file) submitDocument(st, a, s.id, lc.key, k.file, "member", undefined, creditEntered(k));
    changed.push(b("letter of credit", "الاعتماد المستندي"));
  }
  if (c.billKind && c.billKind !== s.billKind) {
    // (bulk on a chartered vessel stays on its charter party bill of lading)
    need(!s.bulk || c.billKind === "paper", "bulk_paper", "Bulk on a chartered vessel goes under a charter party bill of lading on paper", "تُنقل البضاعة السائبة بسند شحن ورقي صادر بموجب مشارطة إيجار");
    s.billKind = c.billKind;
    if (bill) bill.label = { ...DOC[transportDocType(s)].name };
    // a draft in the making follows: a sea waybill is straight to its consignee, never the shipper's order; a bill of
    // lading to order, as drafted
    // a draft eBL in the making goes: a paper bill or a sea waybill is uploaded as the line or forwarder issued it
    if (s.bl && !s.bl.doc && c.billKind !== "ebl") { delete s.bl; addEvent(s, now(), b("The draft eBL is dropped: the bill is now uploaded as issued", "أُلغيت مسودة سند الشحن الإلكتروني: تُرفع سند الشحن الآن كما صدرت"), nameOf(st, a)); }
    changed.push(b("transport document", "مستند النقل"));
  }
  if (telexNow) {
    if (c.telex) s.originals = { how: "telex" }; else delete s.originals;
    changed.push(b("originals", "الأصول"));
  }
  // a telex release agreed at opening lapses with a bank holding title through the bill, or with another kind of bill
  if (s.originals?.how === "telex" && !bill?.doc && (s.payment === "lc" || s.payment === "cad" || (s.billKind ?? "paper") !== "paper")) delete s.originals;
  if (c.origin && c.origin !== s.origin.country) {
    // the importer's own lines take it (the supplier's invoice states each line's own); the goods still leave from where
    // they did
    const from = s.origin.from ?? s.origin.country;
    s.origin = { country: c.origin, ...(from !== c.origin ? { from } : {}), ...(from !== c.origin && s.origin.freeZone ? { freeZone: true as const } : {}), ...(s.origin.place ? { place: s.origin.place } : {}), ...(s.origin.locode ? { locode: s.origin.locode } : {}) };
    s.lines = s.lines.map((l) => (l.estimate ? { ...l, origin: c.origin! } : l));
    // the certificate of origin's form follows (GCC, Arab, other), and the goods' approvals by origin
    const moved = recarry(st, s), goods = retariff(st, s);
    moved.added.push(...goods.added); moved.dropped.push(...goods.dropped);
    for (const it of moved.added) addEvent(s, now(), b(`Added for the origin: ${it.label.en}`, `أُضيف للمنشأ: ${it.label.ar}`), b("Sila", "صلة"));
    for (const it of moved.dropped) addEvent(s, now(), b(`No longer needed for the origin: ${it.label.en}`, `لم يعد مطلوباً للمنشأ: ${it.label.ar}`), b("Sila", "صلة"));
    requestsFollow(st, s, s.importer, moved);
    // and the certificate each invoice calls for under the new origin, asked of its sender with the reason
    applyInvoice(st, s);
    agenciesLeft(st, s);
    changed.push(b("country of origin", "بلد المنشأ"));
  }
  if (c.terms) {
    const { rule, code, next } = termsNamed(s, c.terms);
    if (next !== s.incoterm) {
      s.incoterm = next; delete s.termsFrom; delete s.termsPlace;
      if (code) s.termsCode = code; else delete s.termsCode;
      const moved = reterms(st, s);
      // (who sends the transport document follows: under EXW the buyer's own carrier issues it to the buyer)
      for (const i of s.checklist) if (isOpen(i) && !i.doc && i.owner !== s.line && st.rules.find((r) => r.id === i.rule)?.owner === "forwarder") i.owner = ownerOf("forwarder", s);
      requestsFollow(st, s, s.importer, moved);
      for (const it of moved.added) addEvent(s, now(), b(`Added for the ${rule} terms: ${it.label.en}`, `أُضيف لشرط ${rule}: ${it.label.ar}`), b("Sila", "صلة"));
      for (const it of moved.dropped) addEvent(s, now(), b(`No longer needed under ${rule}: ${it.label.en}`, `لم يعد مطلوباً بشرط ${rule}: ${it.label.ar}`), b("Sila", "صلة"));
      changed.push(b("delivery terms", "شروط التسليم"));
    }
  }
  if (c.exporter && c.exporter !== s.exporter && (untouched(s, s.exporter) || gone(s.exporter))) {
    // (in place of one Sila removed, every document the supplier sends is asked of the new one: a seller's documents are
    // its own; what the removed one sent stays in the file's record)
    if (gone(s.exporter)) for (const i of s.checklist) if (i.owner === s.exporter && i.doc) { delete i.doc; i.state = "to_submit"; delete i.returnedBy; delete i.returnedAt; }
    swap(s.exporter, c.exporter);
    // the goods ship from where the supplier is unless the file says otherwise: one in another country, named before a
    // loading place or a transport document is in, takes where they ship from with it
    const oldAt = st.orgs[s.exporter]?.country, newAt = st.orgs[c.exporter]?.country;
    if (oldAt && newAt && oldAt !== newAt && (s.origin.from ?? s.origin.country) === oldAt && !s.origin.place && !s.checklist.some((i) => CARRIAGE_TYPES.includes(i.type) && !!i.doc)) {
      const { from: _was, freeZone: _fz, ...rest } = s.origin;
      s.origin = { ...rest, ...(newAt !== s.origin.country ? { from: newAt } : {}) };
    }
    s.exporter = c.exporter; ask(c.exporter); changed.push(b("supplier", "المورد"));
  }
  if (c.forwarder !== undefined && (c.forwarder ?? undefined) !== s.forwarder && (!s.forwarder || untouched(s, s.forwarder))) {
    const next = c.forwarder ?? undefined, was = s.forwarder;
    // a forwarder in Kuwait acts as the agent at arrival too, as at opening: the new one takes the place of the one it
    // replaces there, or the place one that declined left empty (without a forwarder, the line's agent handles arrival)
    const asAgent = hasAgent(s.mode) && (!s.agent || s.agent === was);
    if (was) swap(was, next ?? s.exporter);
    s.forwarder = next;
    if (asAgent) s.agent = next && isHome(st.orgs[next]?.country) ? next : undefined;
    // what a forwarder issues follows it: the transport document, the freight invoice under E and F terms, and as the
    // agent at arrival the delivery order (with no agent, the broker collects it)
    for (const i of s.checklist) {
      const kind = st.rules.find((r) => r.id === i.rule)?.owner;
      if (isOpen(i) && !i.doc && (kind === "forwarder" || kind === "freight" || (kind === "agent" && asAgent))) i.owner = ownerOf(kind, s);
    }
    if (next) ask(next);
    changed.push(b("forwarder", "وكيل الشحن"));
  }
  if (c.agent) {
    const next = partyFor(st, c.agent, "carrier", s.mode);
    need(next && (st.orgs[next].kind === "carrier" || next === s.forwarder), "no_agent", "Name the agent at arrival: one on Sila, or its company and e-mail", "سمِّ الوكيل عند الوصول: جهة على صلة، أو اسم شركته وبريده");
    if (next !== s.agent) {
      // the old agent's link stops asking for them (a forwarder keeps what else it owes); the new one gets its own,
      // told what it issues and when: the delivery order, once the goods arrive
      moveAgent(st, s, next, a.org);
      fresh.add(next);
      changed.push(lowerAgent(s.mode));
    }
  }
  const was = s.broker;
  // the importer's choice of its broker is put to the broker, as each shipment is the broker's to accept or decline: the
  // file stays with the one it has until then (askBroker tells the broker and records it)
  const putTo = !!c.broker && c.broker !== s.broker && a.org !== c.broker && engaged(st, s.importer, c.broker);
  if (putTo && !(s.awaitingBroker === c.broker && s.brokerAskedAt)) askBroker(st, a, s, c.broker!);
  if (!putTo && c.broker && c.broker !== s.broker && inForce(st, s.importer, c.broker)) {
    giveToBroker(st, s, c.broker);
    notify(st, "broker", c.broker, b(`New file from ${orgName(st, s.importer).en}`, `ملف جديد من ${orgName(st, s.importer).ar}`), fileLine(s), `/broker/file/?id=${s.id}`, { mail: "new_file" });
    changed.push(b("broker", "المخلّص"));
  }
  if (c.awaiting && c.awaiting !== s.awaitingBroker) {
    s.awaitingBroker = c.awaiting;
    delete s.brokerAskedAt;
    changed.push(b("broker", "المخلّص"));
  }
  if (put) putOrderChange(st, a, s, put);
  if (!changed.length) return;
  recheck(st, s);
  // a declaration prepared from the file as it was is prepared again from the corrected one: back to be prepared, with
  // what changed said to its broker (the licensed broker approves it on the file as it now stands)
  const onSheet = ["goods", "payment", "delivery terms", "country of origin", "supplier", "transport document", "originals", "letter of credit"];
  const reprepare = s.declaration.state === "draft" && changed.some((x) => onSheet.includes(x.en));
  if (reprepare) {
    s.declaration = { ...s.declaration, state: "not_ready", preparedBy: undefined, preparedAt: undefined };
    addEvent(s, now(), b("The declaration is to be prepared again: the file's details changed after it was prepared", "يُعَدّ البيان مجدداً: تغيّرت تفاصيل الملف بعد إعداده"), b("Sila", "صلة"), "gov");
  }
  // (the goods' codes, each one changed from what to what: a classification is on record by its codes, never only by the
  // goods' new name; run G, 10 November: the broker's change read "Details corrected: goods")
  const recoded = before.codes.length === s.lines.length ? s.lines.map((l, i) => [before.codes[i], l.hs] as const).filter(([x, y]) => x !== y) : [];
  const codesWas = listIn(recoded.map(([x]) => dotted(x)), "en", { and: false }), codesNow = listIn(recoded.map(([, y]) => dotted(y)), "en", { and: false });
  const list = { en: listIn(changed.map((x) => x.en), "en", { and: false }), ar: listIn(changed.map((x) => x.ar), "ar", { and: false }) };
  const recodedIn = recoded.length ? b(`; ${recoded.length > 1 ? "codes" : "code"} ${codesWas} → ${codesNow}`, `؛ ${recoded.length > 1 ? "الرموز" : "الرمز"} ${side(codesWas)} ← ${side(codesNow)}`) : b("", "");
  addEvent(s, now(), b(`Details corrected: ${list.en}${recodedIn.en}`, `صُحّحت التفاصيل: ${list.ar}${recodedIn.ar}`), nameOf(st, a));
  // each party hears what concerns it, each change from what to what: the goods, the terms and the parties go to
  // everyone on the file, the importer's choice of broker to the brokers alone (the one it goes to hears of the file)
  const none = b("none", "لا أحد"), name = (id?: string) => (id ? orgName(st, id) : none);
  const pay = (k?: Payment) => PAYMENTS.find((x) => x.k === k)?.name ?? b("not set", "غير محدد");
  const billName = (k?: BlKind) => BILL_KINDS.find((x) => x.k === k)?.name ?? b("not set", "غير محدد");
  const line = (what: Bi, from: Bi, to: Bi) => b(`${what.en}: ${from.en} → ${to.en}`, `${what.ar}: ${side(from.ar)} ← ${side(to.ar)}`);
  const lines = (which: "shared" | "all") => [
    changed.some((x) => x.en === "goods") && line(b("Goods", "البضاعة"), before.goods, s.goods),
    recoded.length > 0 && line(b(recoded.length > 1 ? "Tariff codes" : "Tariff code", recoded.length > 1 ? "رموز التعرفة" : "رمز التعرفة"), b(codesWas, codesWas), b(codesNow, codesNow)),
    changed.some((x) => x.en === "payment") && line(b("Payment", "الدفع"), pay(before.payment), pay(s.payment)),
    changed.some((x) => x.en === "transport document") && line(b("Transport document", "مستند النقل"), billName(before.billKind), billName(s.billKind)),
    changed.some((x) => x.en === "originals") && line(b("Original bills of lading", "أصول سند الشحن"), before.telex ? TELEX : b("by courier", "بالبريد السريع"), s.originals?.how === "telex" ? TELEX : b("by courier", "بالبريد السريع")),
    changed.some((x) => x.en === "letter of credit") && b(`Drawn under letter of credit ${s.drawnUnder?.ref}`, `مسحوبة بموجب الاعتماد ${s.drawnUnder?.ref}`),
    changed.some((x) => x.en === "country of origin") && line(b("Country of origin", "بلد المنشأ"), land(before.origin), land(s.origin.country)),
    changed.some((x) => x.en === "supplier") && line(b("Supplier", "المورد"), name(before.exporter), name(s.exporter)),
    changed.some((x) => x.en === "forwarder") && line(b("Forwarder", "وكيل الشحن"), name(before.forwarder), name(s.forwarder)),
    changed.some((x) => x.en === lowerAgent(s.mode).en) && line(agentRoleOf(st, s), name(before.agent), name(s.agent)),
    which === "all" && changed.some((x) => x.en === "broker") && line(b("Customs broker", "المخلّص الجمركي"), name(before.broker), name(s.broker ?? s.awaitingBroker)),
    which === "all" && reprepare && b("Declaration: prepared → to prepare again, from the corrected file", "البيان: مُعَدّ ← يُعَدّ مجدداً من الملف المصحّح"),
  ].filter((x): x is Bi => !!x);
  const shared = changed.filter((x) => x.en !== "broker"), brokers = [...new Set([was, s.broker].filter((x): x is string => !!x))];
  // (the act whole in the title; the line the file, and the list what changed: the line said the title again)
  const title = fileTitle(s, b(`${orgName(st, a.org).en} corrected the shipment's details`, `صحّح ${subjAr(st, s, a.org)} تفاصيل الشحنة`));
  const by = fileLine(s);
  const tell = (org: string, which: "shared" | "all") => {
    if (doneOnLink(st, s, org)) return;
    // the broker it was taken from reads that, not the correction: the file is no longer its to read
    if (org === was && was !== s.broker) toldTaken(st, s, org, b(`${orgName(st, a.org).en} gave the shipment to another broker.`, `سلّم ${subjAr(st, s, a.org)} الشحنة إلى مخلّص آخر.`));
    else notify(st, wsOf(st, org), org, title, by, fileHref(wsOf(st, org), s.id), { mail: "update", lines: lines(which) });
  };
  // (a classification alone is told on the importer's side: the supplier, its forwarder and the carrier send nothing new)
  const onlyClassified = classified && changed.every((x) => x.en === "goods");
  if (shared.length) for (const p of new Set(partiesOf(s))) if (p !== a.org && !brokers.includes(p) && !fresh.has(p) && !(via === "agreed" && p === s.exporter) && !(onlyClassified && p !== s.importer)) tell(p, "shared");
  for (const p of brokers) if (p !== a.org && (p === was || shared.length)) tell(p, "all");
  audit(st, a, wsOf(st, a.org), b(`Corrected ${list.en} on ${s.id}`, `صحّح ${list.ar} في ${s.id}`));
}

/** How the goods travel, as changed after opening. */
export type Carriage = { mode?: Mode; post?: string; bulk?: boolean; multimodal?: boolean };

/**
 * How the goods travel, stated after opening by the party that knows it, while the transport document is still to come.
 * The importer (or the broker that opened the file) changes the mode and the post; bulk on a chartered vessel, and one
 * multimodal bill by road, are stated by the importer, by the seller from its link where it contracts the carriage (C and
 * D terms), or by the forwarder that issues the transport document. Under a credit already in, the transport document
 * is the credit's: it changes by an amendment to the credit. The transport document and what goes with it follow, each
 * party's request with them, and everyone on the file hears it.
 */
export function setCarriage(st: State, a: Actor, shipId: string, c: Carriage) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", "The declaration is approved: the file stays as declared", "اعتُمد البيان: يبقى الملف كما صُرّح به");
  const moving = (c.mode !== undefined && c.mode !== s.mode) || (c.post !== undefined && c.post !== s.post);
  need(canSetCarriage(st, s, a) && (!moving || amends(st, s, a)), "not_yours", "The importer, the seller contracting the carriage, or the forwarder issuing the transport document states how the goods travel",
    "يحدّد طريقةَ نقل البضاعة المستوردُ، أو البائعُ المتعاقد على النقل، أو وكيلُ الشحن مُصدرُ مستند النقل");
  need(!shipped(s) && s.bl?.state !== "issued", "transport_in", `The ${lowerFirst(transportName(s).en)} is in: the goods travel as it says`, `وصل ${transportName(s).ar}: تُنقل البضاعة كما يذكر`);
  need(s.payment !== "lc" || !creditOf(st, s), "credit_in", "The letter of credit states the transport document: it changes by an amendment to the credit", "يحدّد الاعتماد المستندي مستند النقل: ويتغيّر بتعديل الاعتماد");
  const mode = c.mode ?? s.mode, post = c.post ?? (mode === s.mode ? s.post : ""), at = POSTS[post], from = s.origin.from ?? s.origin.country;
  need(!!at && at.mode === mode, "post_mode", "That post doesn't take goods arriving that way: pick one for how they travel", "لا يستقبل هذا المنفذ البضاعة الواصلة بهذه الطريقة: اختاروا منفذاً يناسب وسيلة النقل");
  need(!at.faces || !Object.values(POSTS).some((x) => x.faces === from) || at.faces === from, "post_border", "Goods by road from there come in at another border", "تدخل البضاعة براً من هناك من منفذ آخر");
  const rule = incotermOf(s.incoterm).rule as keyof typeof INCOTERM_RULES;
  need(mode === "sea" || !INCOTERM_RULES[rule]?.seaOnly, "terms_by_sea", `Under ${rule} the goods go by sea: correct the delivery terms first`, `بموجب ${rule} تُنقل البضاعة بحراً: صحّحوا شروط التسليم أولاً`);
  need(mode === "sea" || s.clearance?.as !== "line", "line_by_sea", "A shipping line arranges the clearance of goods by sea", "يرتّب الخطُّ الملاحي تخليصَ البضاعة الواصلة بحراً");
  const bulk = c.bulk ?? (mode === "sea" && !!s.bulk), multimodal = c.multimodal ?? (mode === "land" && !!s.multimodal);
  need(!c.multimodal || mode === "land", "multimodal_road", "A multimodal bill of lading carries the goods by sea to a GCC port and on by road: the file arrives by road", "تنقل سند الشحن متعدد الوسائط البضاعة بحراً إلى ميناء خليجي ثم براً: يصل الملف براً");
  need(!bulk || (mode === "sea" && (s.billKind ?? "paper") === "paper"), "bulk_paper", "Bulk on a chartered vessel goes by sea, under a charter party bill of lading on paper", "تُنقل البضاعة السائبة على سفينة مستأجرة بحراً، بسند شحن ورقي صادر بموجب مشارطة إيجار");
  const was = { mode: s.mode, post: s.post, bulk: !!s.bulk, multimodal: !!s.multimodal, way: carriageName(s) };
  if (mode === was.mode && post === was.post && bulk === was.bulk && multimodal === was.multimodal) return;
  if (mode !== s.mode) {
    s.mode = mode;
    // a bill of lading is the sea's: its kind, a draft eBL, the line asked to issue it and a telex release agreed go
    if (mode !== "sea") { delete s.billKind; if (s.bl) delete s.bl; delete s.line; delete s.originals; }
    // the agent at arrival is the carrier's: the new carriage has its own (a forwarder in Kuwait stays, where one acts)
    if (s.agent && (s.agent !== s.forwarder || !hasAgent(mode))) {
      const old = s.agent;
      delete s.agent;
      for (const i of s.checklist) if (isOpen(i) && !i.doc && agentItem(st, i)) i.owner = ownerOf("agent", s);
      for (const r of st.requests) if (r.shipment === s.id && r.to === old && r.state === "open") { r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === old); if (!r.keys.length) r.state = "done"; }
    }
  }
  s.post = post;
  // a place Sila filled when the file opened (files before 9 November: the post's name) follows the carriage, by the
  // rule's place (catalog.ts openingPlace); a place the parties named stays theirs
  const terms = incotermOf(s.incoterm), oldAt = POSTS[was.post];
  const filled = s.termsFrom === "opening" || (!s.termsFrom && !!oldAt && /^[CD]/.test(terms.rule) && terms.place === oldAt.name.en);
  const place = filled && (post !== was.post || mode !== was.mode) ? openingPlace(s.incoterm, mode, post, st.orgs[s.importer]) : undefined;
  const termsMoved = !!place && place.place.en !== terms.place, termsWere = termsWords(s);
  if (termsMoved) {
    s.incoterm = `${terms.rule} ${place.place.en}`; s.termsFrom = "opening"; s.termsPlace = place.place;
    if (place.locode) s.termsCode = place.locode; else delete s.termsCode;
  }
  if (bulk) s.bulk = true; else delete s.bulk;
  if (multimodal) s.multimodal = true; else delete s.multimodal;
  const moved = recarry(st, s), goods = retariff(st, s);
  moved.added.push(...goods.added); moved.dropped.push(...goods.dropped);
  // a document the new carriage asks of the agent at arrival goes to it, or to the broker until one is named
  for (const i of moved.added) if (agentItem(st, i)) i.owner = ownerOf("agent", s);
  for (const it of moved.added) addEvent(s, now(), b(`Added for how the goods travel: ${it.label.en}`, `أُضيف لطريقة النقل: ${it.label.ar}`), b("Sila", "صلة"));
  for (const it of moved.dropped) addEvent(s, now(), b(`No longer needed for how the goods travel: ${it.label.en}`, `لم يعد مطلوباً لطريقة النقل: ${it.label.ar}`), b("Sila", "صلة"));
  requestsFollow(st, s, s.importer, moved);
  recheck(st, s);
  const way = carriageName(s), who = orgName(st, a.org);
  const lines = [
    (was.mode !== s.mode || was.post !== s.post) && b(`Arrives: ${POSTS[was.post]?.name.en ?? was.post} → ${POSTS[s.post].name.en}`, `الوصول: ${side(POSTS[was.post]?.name.ar ?? was.post)} ← ${side(POSTS[s.post].name.ar)}`),
    way.en !== was.way.en && b(`${was.way.en} → ${way.en}`, `${side(was.way.ar)} ← ${side(way.ar)}`),
    termsMoved && b(`Terms: ${termsWere.en} → ${s.incoterm}`, `الشروط: ${side(termsWere.ar)} ← ${side(termsWords(s).ar)}`),
  ].filter((x): x is Bi => !!x);
  addEvent(s, now(), b(`How the goods travel: ${lines.map((x) => x.en).join("; ")}`, `طريقة نقل البضاعة: ${lines.map((x) => x.ar).join("؛ ")}`), nameOf(st, a));
  for (const p of new Set(partiesOf(s))) if (p !== a.org && !doneOnLink(st, s, p))
    // (each change once: the lines say them, in the notice and the e-mail alike; the line said them again before it)
    notify(st, wsOf(st, p), p, fileTitle(s, b(`How the goods travel`, `طريقة نقل البضاعة`)), b(`${who.en} changed it.`, `غيّرها ${subjAr(st, s, a.org)}.`), fileHref(wsOf(st, p), s.id), { mail: "update", lines });
  audit(st, a, wsOf(st, a.org), b(`Changed how the goods on ${s.id} travel`, `غيّر طريقة نقل البضاعة في ${s.id}`));
}

/** How the goods travel, in words: by sea in containers, in bulk on a chartered vessel, by air, by road under one multimodal bill. */
function carriageName(s: Pick<Shipment, "mode" | "bulk" | "multimodal">): Bi {
  if (s.mode === "sea") return s.bulk ? b("In bulk on a chartered vessel", "سائبة على سفينة مستأجرة") : b("By sea in containers", "بحراً في حاويات");
  if (s.mode === "air") return b("By air", "جواً");
  return s.multimodal ? b("Under one multimodal bill of lading from origin", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن") : b("By road, under the truck's consignment note", "براً، بموجب إشعار شحن الشاحنة");
}

/**
 * A paper bill of lading no bank holds title through: whoever holds its full set of originals has the carrier release it
 * by telex instead of sending them, surrendering them at the carrier's office at origin, as it agrees with the buyer
 * (usually once paid). No original goes to the importer then; the agent at arrival issues the delivery order on its
 * carrier's release.
 */
export function releaseByTelex(st: State, a: Actor, shipId: string, ref = "") {
  const s = ship(st, shipId);
  need(canReleaseByTelex(st, s, a), "not_yours", "Only whoever holds the original bills of lading has them released by telex, while they are still with it and no bank holds title through them",
    "لا يطلب الإفراج البرقي إلا حامل أصول سند الشحن، ما دامت لديه ولا يحمله بنك");
  const no = ref.trim().slice(0, 80);
  s.originals = { ...s.originals!, how: "telex", ...(no ? { ref: no } : {}) };
  const from = orgName(st, a.org), imp = orgName(st, s.importer), agent = s.agent ? orgName(st, s.agent) : agentOf(st, s);
  addEvent(s, now(), b(`${from.en} surrendered the original bills of lading at origin: the bill is released by telex${refIn(no)}`, `سلّم ${subjAr(st, s, a.org)} أصول سند الشحن في بلد الشحن: يُفرج عن سند الشحن برقياً${refIn(no)}`), nameOf(st, a));
  const title = fileTitle(s, b(`${from.en} had the bill of lading released by telex`, `طلب ${subjAr(st, s, a.org)} الإفراج البرقي عن سند الشحن`));
  for (const p of [...new Set([s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
    notify(st, wsOf(st, p), p, title, p === s.importer ? b(`No original comes to you: ${agent.en} issues the delivery order on its carrier's release.`, `لا يصلكم أصل: يصدر ${agent.ar} إذن التسليم بعد إفراج الناقل.`)
      : b(`No original comes to ${imp.en}: ${agent.en} issues the delivery order on its carrier's release.`, `لا يصل أصل إلى ${imp.ar}: يصدر ${agent.ar} إذن التسليم بعد إفراج الناقل.`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  if (s.agent && st.orgs[s.agent] && s.agent !== a.org)
    notify(st, wsOf(st, s.agent), s.agent, title, b(`Issue the delivery order for ${imp.en} once your carrier's release reaches you.`, `أصدروا إذن التسليم لصالح ${imp.ar} بعد وصول إفراج الناقل إليكم.`), fileHref(wsOf(st, s.agent), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Had the bill of lading on ${s.id} released by telex`, `طلب الإفراج البرقي عن سند الشحن في ${s.id}`));
}

export function setShared(st: State, a: Actor, shipId: string, shared: boolean) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canShare(st, a, s), "not_consented", "Only the importer, or its broker where the appointment consents, sends a file to customs", "لا يرسل الملف إلى الجمارك إلا المستورد، أو مخلّصه إن أجاز التفويض ذلك");
  if (shared) delete s.customs.declined; else s.customs.declined = true;
  // the consent given as the file opened, to send it as the broker accepts, withdrawn before they do
  if (!shared && s.customs.shareOnAccept && !s.customs.shared) {
    delete s.customs.shareOnAccept;
    addEvent(s, now(), b("Not to go to customs when the broker accepts", "لن يُرسل إلى الجمارك عند قبول المخلّص"), nameOf(st, a), "gov");
    return;
  }
  if (s.customs.shared === shared) return;
  s.customs.shared = shared;
  if (shared) { s.customs.sharedAt = now(); s.customs.sharedBy = a.person; }
  addEvent(s, now(), shared ? b("To customs before arrival", "إلى الجمارك قبل الوصول") : b("Withdrawn from customs", "سُحب من الجمارك"), nameOf(st, a), "gov");
  // only a desk the file had reached hears of it again, or that it is withdrawn; consent alone sends nothing
  const reached = [...(s.customs.reachedAt ? [CUSTOMS] : []), ...(s.customs.agencies ?? [])];
  for (const o of reached) {
    const ws = o === CUSTOMS ? "customs" : "agency", href = o === CUSTOMS ? "/customs/" : "/agency/";
    if (shared) notify(st, ws, o, fileTitle(s, b(`${orgName(st, a.org).en} sent the file to you again`, `أرسل ${subjAr(st, s, a.org)} الملف إليكم مجدداً`)), fileLine(s), o === CUSTOMS ? `/customs/pack/?id=${s.id}` : `/agency/file/?id=${s.id}`, { ...(o === CUSTOMS ? { post: s.post } : {}) });
    else notify(st, ws, o, fileTitle(s, b(`${orgName(st, a.org).en} withdrew the file`, `سحب ${subjAr(st, s, a.org)} الملف`)), b("It no longer shows on your desk.", "ولم يعد يظهر لديكم."), href, { ...(o === CUSTOMS ? { post: s.post } : {}) });
  }
  audit(st, a, wsOf(st, a.org), shared ? b(`Sent ${s.id} to customs`, `أرسل ${s.id} إلى الجمارك`) : b(`Withdrew ${s.id} from customs`, `سحب ${s.id} من الجمارك`));
}

/** The name a party has on a file, for a release: its role there, or (customs) the post. */
export function partyName(st: State, s: Shipment, org: string): Bi {
  if (org === CUSTOMS) return b(`Customs (${POSTS[s.post]?.name.en ?? s.post})`, `الجمارك (${POSTS[s.post]?.name.ar ?? s.post})`);
  return st.orgs[org]?.short ?? b("—", "—");
}

/**
 * Release documents on a file to the parties tagged (docs/adr/0014): by the importer, or by its broker to customs and
 * the agencies where the appointment consents. Each document at its version; each party hears what is new to it.
 * Releasing to customs shares the file with its post. `plan`: in one act, each document to its own parties (the
 * documents waiting, each to the parties that use it), instead of every document to every party tagged.
 */
export function releaseDocuments(st: State, a: Actor, shipId: string, to: string[], docs: string[], plan?: { doc: string; to: string[] }[]) {
  sendDocs(st, a, ship(st, shipId), to, docs, plan, false);
}

/** A release, by hand or (`auto`) as the documents came in on a file set to send automatically. */
function sendDocs(st: State, a: Actor, s: Shipment, to: string[], docs: string[], plan: { doc: string; to: string[] }[] | undefined, auto: boolean) {
  const targets = releaseTargets(st, a, s);
  const tags = [...new Set(to)], ids = [...new Set(docs)];
  const on = docsOn(s);
  // a declared file sends only answers to what customs or an agency asked on the declaration, to the body that asked
  const answers = (d: string) => s.checklist.some((i) => i.doc === d && !!i.question);
  if (!isClosed(s) || !ids.every(answers) || !tags.every((o) => isGov(st, o))) stillOpen(s);
  need(targets.length, "not_releaser", "Only the importer sends documents on (its broker, to customs and the agencies, where the appointment consents)", "لا يرسل المستندات إلا المستورد (ومخلّصه إلى الجمارك والجهات إن أجاز التفويض ذلك)");
  need(tags.length && ids.length, "nothing_to_release", "Pick the documents and whom to send them to", "اختاروا المستندات ومن ترسلونها إليه");
  const early = tags.find((o) => getsLater(st, s, o));
  const set = commercialSet(s);
  const when = early === CUSTOMS ? b(`Customs gets the file with ${set.en}: send it once ${set.many ? "they are" : "it is"} in`, `تتسلّم الجمارك الملف مع ${set.ar}: أرسلوه بعد ${set.many ? "وصولهما" : "وصولها"}`)
    : early ? agencyWhen(st.orgs[early]) : undefined;
  need(!when, "not_yet", when?.en ?? "", when?.ar ?? "");
  need(tags.every((o) => targets.includes(o)), "not_a_party", "Documents go only to the parties the file names", "لا تُرسل المستندات إلا لأطراف الملف");
  need(ids.every((d) => on.includes(d) && seesDoc(st, s, a.org, d)), "not_your_document", "Send only documents on the file that you see", "لا ترسلوا إلا مستندات في الملف ترونها");
  // each party gets only the documents it uses (view.ts needsDoc): a party that uses none of them isn't sent any
  const idle = tags.find((o) => !ids.some((d) => needsDoc(st, s, o, d)));
  need(!idle, "not_used_by_gov", `${idle ? partyName(st, s, idle).en : ""} doesn't use these documents`, `${idle ? partyName(st, s, idle).ar : ""} لا تستخدم هذه المستندات`);
  const route = plan?.length ? new Map(plan.map((x) => [x.doc, new Set(x.to)])) : undefined;
  need(!plan?.length || plan.every((x) => ids.includes(x.doc) && x.to.every((o) => tags.includes(o))) && ids.every((d) => route!.has(d)), "plan_mismatch",
    "Each document goes to parties the release names", "يذهب كل مستند إلى أطراف يسمّيها الإفراج");
  const sends = new Map(tags.map((o) => [o, ids.filter((d) => needsDoc(st, s, o, d) && (!route || route.get(d)!.has(o)))]));
  const fresh = new Map(tags.map((o) => [o, sends.get(o)!.filter((d) => !seesDoc(st, s, o, d))]));
  if (![...fresh.values()].some((x) => x.length)) return;
  // one release for each set of documents and the parties it goes to (the importer's bank apart: what goes to it lasts
  // as long as its space on the file, as what the importer shared with it does)
  const groups = new Map<string, { to: string[]; docs: string[]; until?: string }>();
  for (const o of tags) {
    const xs = sends.get(o)!, until = st.orgs[o]?.kind === "bank" ? bankSpace(st, s, o)?.until : undefined, k = `${xs.join("|")}${st.orgs[o]?.kind === "bank" ? `#${o}` : ""}`;
    const g = groups.get(k) ?? { to: [], docs: xs, ...(until ? { until } : {}) }; g.to.push(o); groups.set(k, g);
  }
  for (const g of groups.values()) s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: g.to, docs: g.docs, ...(g.until ? { until: g.until } : {}), ...(auto ? { auto: true as const } : {}) }];
  // (the body a document is named after reads it without its own name: PAAF "Import permit", not "Import permit (PAAF)")
  // (and one Sila doesn't know by its kind, by the name it was asked by)
  const named = (d: string, to?: string) => {
    const n = st.docs[d].type === "OTHER" ? s.checklist.find((i) => i.doc === d)?.label ?? docOn(s, "OTHER") : docOn(s, st.docs[d].type), o = to ? st.orgs[to] : undefined;
    return o && [o.short.en, o.name.en].some((x) => n.en.endsWith(` (${x})`)) ? b(n.en.replace(/ \([^)]*\)$/, ""), n.ar.replace(/ \([^)]*\)$/, "")) : n;
  };
  // (a list in one line: "Commercial invoice, bill of lading", never "…, Bill of lading", run K3's e-mails)
  // (two of a kind, each by its number: customs' notice of a file with two suppliers' invoices read "Broker appointment,
  // commercial invoice, commercial invoice", the walks of 14 November)
  const names = (xs: string[], to?: string) => {
    const ns = xs.map((d) => named(d, to)), twice = (n: Bi) => ns.filter((m) => m.en === n.en).length > 1;
    return listBi(ns.map((n, i) => { const no = st.docs[xs[i]].number; return twice(n) && no ? b(`${n.en} ${no}`, `${n.ar} ${no}`) : n; }), { things: true, and: false });
  };
  const parties = listBi(tags.map((o) => partyName(st, s, o)));
  // what went out: only the documents someone received
  const out = [...new Set([...groups.values()].flatMap((g) => g.docs))];
  const n = out.length, count = b(`${n} document${n > 1 ? "s" : ""}`, n === 1 ? "مستنداً واحداً" : n === 2 ? "مستندين" : n < 11 ? `${n} مستندات` : `${n} مستنداً`);
  const verb = auto ? b("Sent automatically", "أُرسل تلقائياً") : b("Sent", "أرسل");
  // one step for what went to the trade's parties, and one for what went to customs and the agencies, which is the
  // importer's side's and theirs to read (view.ts seesGovSide)
  const step = (who: string[], audience?: "gov") => {
    const gs = [...groups.values()].map((g) => ({ to: g.to.filter((o) => who.includes(o)), docs: g.docs })).filter((g) => g.to.length && g.docs.length);
    if (!gs.length) return;
    const docs = [...new Set(gs.flatMap((g) => g.docs))], k = docs.length;
    const cnt = b(`${k} document${k > 1 ? "s" : ""}`, k === 1 ? "مستنداً واحداً" : k === 2 ? "مستندين" : k < 11 ? `${k} مستندات` : `${k} مستنداً`);
    const to = (xs: string[]) => listBi(xs.map((o) => partyName(st, s, o)));
    addEvent(s, now(), gs.length === 1 ? b(`${verb.en} ${cnt.en} to ${to(gs[0].to).en}: ${names(docs).en}`, `${verb.ar} ${cnt.ar} إلى ${to(gs[0].to).ar}: ${names(docs).ar}`)
      : b(`${verb.en} ${cnt.en}. ${gs.map((g) => `${to(g.to).en}: ${names(g.docs).en}`).join(". ")}`, `${verb.ar} ${cnt.ar}. ${gs.map((g) => `${to(g.to).ar}: ${names(g.docs).ar}`).join(". ")}`),
      auto ? orgName(st, a.org) : nameOf(st, a), audience);
  };
  step(tags.filter((o) => !isGov(st, o)));
  step(tags.filter((o) => isGov(st, o)), "gov");
  // sending to customs or an agency is the importer's consent to their seeing the file before arrival
  if (tags.some((o) => o === CUSTOMS || st.orgs[o]?.kind === "agency") && !s.customs.shared) s.customs = { ...s.customs, shared: true, sharedAt: now(), sharedBy: a.person };
  for (const [o, xs] of fresh) {
    if (!xs.length) continue;
    // customs and the agencies: the file reaches them with these documents, one notice; later ones show on their desk
    if (o === CUSTOMS) { reachCustoms(st, s, names(xs)); continue; }
    if (st.orgs[o]?.kind === "agency") { reachAgency(st, s, o, names(xs, o)); continue; }
    // (one replacing a version this party had: said as a correction, with what changed, as the importer hears it; the
    // owner, 7 November; manual run M8 F110, the broker and forwarder read only "sent you the commercial invoice")
    const one = xs.length === 1 ? st.docs[xs[0]] : undefined, was = one?.supersedes ? st.docs[one.supersedes] : undefined;
    if (one && was && seesDoc(st, s, o, was.id)) {
      const changed = versionChanges(was, one);
      if (byLink(st, o)) requestOf(st, s, o, s.importer);
      const fem = arFem(named(xs[0]).ar);
      notify(st, wsOf(st, o), o, fileTitle(s, b(`${orgName(st, a.org).en} sent you the corrected ${lowerFirst(named(xs[0]).en)}`, `أرسل ${subjAr(st, s, a.org)} إليكم ${named(xs[0]).ar} بعد ${fem ? "تصحيحها" : "تصحيحه"}`)),
        changed ? b(`It replaces the one you have: ${changed.en}`, `${fem ? "تحلّ" : "يحلّ"} محل ما لديكم: ${changed.ar}`) : b("It replaces the one you have, with the same details.", `${fem ? "تحلّ" : "يحلّ"} محل ما لديكم، بالتفاصيل نفسها.`), fileHref(wsOf(st, o), s.id), { mail: "released" });
      continue;
    }
    const title = fileTitle(s, b(`${orgName(st, a.org).en} sent you ${xs.length === 1 ? `the ${lowerFirst(named(xs[0]).en)}` : `${xs.length} documents`}`, `أرسل ${subjAr(st, s, a.org)} إليكم ${xs.length === 1 ? named(xs[0]).ar : arDocsOf(xs.length, true)}`));
    // a party that works from links gets one for the file if it has none (a line asked only to look)
    if (byLink(st, o)) requestOf(st, s, o, s.importer);
    // (one document is named by the title already: its line says the file, never the name again; several, their names)
    notify(st, wsOf(st, o), o, title, xs.length === 1 ? fileLine(s) : names(xs), fileHref(wsOf(st, o), s.id), { mail: "released" });
  }
  for (const d of ids) answerWith(st, s, d);
  // what reached the broker may make the file ready for it; what went only to others leaves it as it was (it heard)
  if (s.broker && fresh.get(s.broker)?.length) tellBrokerIfReady(st, s);
  audit(st, a, wsOf(st, a.org), b(`${verb.en} ${count.en} on ${s.id} to ${parties.en}`, `${verb.ar} ${count.ar} في ${s.id} إلى ${parties.ar}`));
}

/**
 * A file the importer set to send automatically: what is waiting goes to the parties that use it, each document to its
 * own (releasePlan), as the importer's release, recorded as sent automatically. One returned for correction waits for
 * it; customs and the agencies get theirs once the file is shared with customs. Sent in the name of whoever set it, or,
 * once they have left, of a colleague still at the company. `waiting`: what was already waiting before the command
 * (autoSends), which stays for the importer to send: a command sends only what it brought.
 */
function distribute(st: State, s: Shipment, waiting?: Set<string>) {
  const auto = autoPlan(st, s);
  if (!auto) return;
  const plan = auto.plan.map((x) => ({ doc: x.doc, to: x.to.filter((o) => !waiting?.has(`${x.doc}>${o}`)) })).filter((x) => x.to.length);
  if (plan.length) sendDocs(st, auto.a, s, [...new Set(plan.flatMap((x) => x.to))], plan.map((x) => x.doc), plan, true);
}

/** What a file set to send automatically would send now, and in whose name. */
function autoPlan(st: State, s: Shipment) {
  if (!s.autoRelease || !isLive(s)) return undefined;
  const set = st.people[s.autoRelease.by];
  const who = set && set.org === s.importer && !set.left ? s.autoRelease.by : Object.keys(st.people).find((k) => st.people[k].org === s.importer && !st.people[k].left);
  if (!who) return undefined;
  const a = { org: s.importer, person: who };
  const targets = releaseTargets(st, a, s);
  const plan = (releasePlan(st, s)?.plan ?? [])
    .map((x) => ({ doc: x.doc, to: x.to.filter((o) => targets.includes(o) && needsDoc(st, s, o, x.doc)) }))
    .filter((x) => x.to.length && seesDoc(st, s, s.importer, x.doc));
  return { a, plan };
}
/** Each document a file sending automatically would send now, with each party it goes to. */
const autoSends = (st: State, s: Shipment) => new Set((autoPlan(st, s)?.plan ?? []).flatMap((x) => x.to.map((o) => `${x.doc}>${o}`)));

/**
 * The importer sets a file to send its documents automatically, or to keep them until it releases them. Set to send,
 * what is waiting goes now.
 */
export function setDistribution(st: State, a: Actor, shipId: string, auto: boolean) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canSetDistribution(st, a, s), "not_importer", "Only the importer decides how its documents go out", "لا يقرّر طريقة إرسال المستندات إلا المستورد");
  if (!!s.autoRelease === auto) return;
  if (auto) s.autoRelease = { by: a.person, at: now() }; else delete s.autoRelease;
  addEvent(s, now(), auto ? b("Documents go to the parties automatically as they come in", "تُرسل المستندات إلى الأطراف تلقائياً عند وصولها")
    : b("Documents wait for the importer to send them", "تنتظر المستندات أن يرسلها المستورد"), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), auto ? b(`Set ${s.id} to send documents automatically`, `ضبط ${s.id} لإرسال المستندات تلقائياً`) : b(`Set ${s.id} to send documents by hand`, `ضبط ${s.id} لإرسال المستندات يدوياً`));
  distribute(st, s);
}

/**
 * The importer's own document, signed into its file, goes in the same act to the parties that use it (its broker, and
 * customs and the agencies once the file is shared with customs): sending it is its consent, so there's no second
 * release. Anyone else's waits for the importer's release, or goes as it comes in on a file set to send
 * automatically (docs/adr/0014).
 */
function shareOwn(st: State, a: Actor, s: Shipment, id: string) {
  if (a.org !== s.importer || s.cancelled) return;
  const targets = releaseTargets(st, a, s);
  const to = (toRelease(st, s).find((x) => x.doc === id)?.to ?? []).filter((o) => targets.includes(o));
  if (to.length) releaseDocuments(st, a, s.id, to, [id]);
}

/** How long a bank's exchange space stays open, unless the importer closes it first. */
export const SPACE_DAYS = PERIODS.bankSpaceDays;

/**
 * The importer's exchange space with its bank, by link: the documents it shares from the file (released to the bank
 * while the space is open) and those it asks the bank to upload, a letter of credit say, which the bank then owes on
 * the checklist. The bank has no workspace: it sees and sends only through its link, until the space closes. Named
 * by its trade finance e-mail the first time; the same e-mail is the same bank.
 */
export function shareWithBank(st: State, a: Actor, shipId: string, bank: string | NewParty, docs: string[], ask: string[]): string {
  const s = ship(st, shipId);
  // the importer's exchange with its bank runs past the declaration, as its credit or collection does
  if (!onBanksSide(s, a.org)) stillOpen(s);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  need(actsAsImporter(st, s, a), "not_importer", "Only the importer sends its file to its bank", "لا يرسل الملف إلى بنكه إلا المستورد");
  const ids = [...new Set(docs)], keys = [...new Set(ask)];
  need(ids.length || keys.length, "nothing_shared", "Pick the documents to send, or to ask the bank for", "اختاروا المستندات للإرسال أو لطلبها من البنك");
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", "Name the bank by its trade finance e-mail", "اذكروا البنك ببريد تمويل التجارة لديه");
  const on = docsOn(s);
  need(ids.every((d) => on.includes(d) && seesDoc(st, s, a.org, d)), "not_your_document", "Send only documents on the file that you see", "لا ترسلوا إلا مستندات في الملف ترونها");
  // a bank works with the trade documents: never the broker's appointment or the company's own papers
  need(!ids.some((d) => notForBank(st.docs[d])), "not_for_bank", "A bank isn't sent the broker's appointment or the company's own papers", "لا يُرسل إلى البنك تفويض المخلّص ولا أوراق الشركة");
  const items = keys.map((k) => s.checklist.find((i) => i.key === k));
  need(items.every((i) => i && i.owner === s.importer && isOpen(i) && BANK_DOCS.includes(i.type)), "not_askable",
    "Ask the bank only for what a bank issues and you still owe on the file", "لا تطلبوا من البنك إلا ما يصدره البنك ولا يزال عليكم في الملف");
  licensedBank(st, a, bank);
  // a credit is applied for with the supplier's proforma invoice: asked without it, the file says so (the bank decides)
  const proforma = ids.map((d) => st.docs[d]).find((d) => d?.type === "PROFORMA");
  const lcAsk = items.some((i) => i!.type === "LC");
  // and with the importer's import licence, from its papers: the bank checks the goods may be imported under it (the
  // only company paper a credit request carries; the bank keeps the rest on its own file)
  const licence = lcAsk ? paperOf(st, s.importer, "IL") : undefined;
  if (licence && !ids.includes(licence.id)) { ids.push(licence.id); if (!s.docs.includes(licence.id)) s.docs.push(licence.id); }
  // and with the permits the goods need before they ship (PAAF's import permit for animals and plants): the bank opens
  // the credit for goods that may come in; asked before they are in, the file says so (the bank decides)
  const permits = lcAsk ? permitsFirst(s) : [];
  for (const it of permits) if (it.doc && !isOpen(it) && !ids.includes(it.doc)) ids.push(it.doc);
  const id = named(st, bank, "bank");
  if ((s.payment === "lc" || s.payment === "cad") && !s.bank) s.bank = id;
  // one space per bank on the file, open for SPACE_DAYS from when it opened
  let space = bankSpace(st, s, id);
  if (!space) {
    space = { id: uid("REQ"), shipment: s.id, from: a.org, to: id, keys: [], at: now(), token: newToken(), via: "link", state: "open", until: addDays(now(), SPACE_DAYS) };
    st.requests.push(space);
  }
  for (const it of items) it!.owner = id;
  space.keys = [...new Set([...space.keys, ...keys])];
  if (ids.length) s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [id], docs: ids, until: space.until }];
  const bankName = orgName(st, id);
  const list = (xs: Bi[]) => ({ en: listIn(xs.map((x) => x.en), "en", { and: false }), ar: listIn(xs.map((x) => x.ar), "ar") });
  const shared = list(ids.map((d) => docOn(s, st.docs[d].type))), asked = list(items.map((i) => i!.label));
  // one sentence: "Shared the invoice with X; asked it for the letter of credit", or "Asked X for the letter of credit"
  // ("the proforma invoice and the import licence": the last of a list joined by "and")
  const lower = (x: Bi) => { const ns = x.en.split(", ").map((n) => `the ${lowerFirst(n)}`); return { en: listIn(ns, "en"), ar: x.ar }; };
  addEvent(s, now(), b([ids.length && `Sent ${lower(shared).en} to ${bankName.en}`, keys.length && (ids.length ? `asked it for ${lower(asked).en}` : `Asked ${bankName.en} for ${lower(asked).en}`)].filter(Boolean).join("; "),
    [ids.length && `أرسل ${shared.ar} إلى ${bankName.ar}`, keys.length && `طلب من ${bankName.ar} ${asked.ar}`].filter(Boolean).join("؛ ")), nameOf(st, a), "applicant");
  if (lcAsk && !proforma) goneAhead(st, s, a, "bank:lc", [flag("no_proforma", "The credit was asked for without the supplier's proforma invoice", "طُلب الاعتماد دون فاتورة المورد المبدئية")], "applicant");
  const missing = permits.filter(isOpen);
  if (missing.length) goneAhead(st, s, a, "bank:permit", [flag("no_permit", `The credit was asked for before ${listIn(itemsNamed(s, missing).map((x) => `the ${lowerFirst(x.en)}`), "en")} ${missing.length > 1 ? "were" : "was"} in`, `طُلب الاعتماد قبل ورود ${listIn(itemsNamed(s, missing).map((x) => x.ar), "ar")}`)], "applicant");
  const against = lcAsk && proforma ? b(`, against proforma invoice ${proforma.number}`, `، مقابل الفاتورة المبدئية ${proforma.number}`) : b("", "");
  notify(st, "trade", id, keys.length ? b(`${orgName(st, a.org).en} asks you for ${listIn(items.map((i) => `the ${lowerFirst(i!.label.en)}`), "en")}${against.en}`, `${orgName(st, a.org).ar} تطلب منكم ${asked.ar}${against.ar}`) : b(`${orgName(st, a.org).en} sent you documents`, `أرسلت إليكم ${orgName(st, a.org).ar} مستندات`),
    ids.length ? shared : asked, `/trade/shipment/?id=${s.id}`, { mail: "bank" });
  audit(st, a, "trade", b(`Sent ${s.id} to ${bankName.en} (${ids.length} sent, ${keys.length} asked)`, `أرسل ${s.id} إلى ${bankName.ar} (${ids.length} مرسلة، ${keys.length} مطلوبة)`));
  return space.token;
}

/**
 * A bank named for the first time is one Kuwait's central bank licenses (banks.ts), by an e-mail address at that bank;
 * the same e-mail is the same bank. In the demo any name will do: its banks are made up.
 */
function licensedBank(st: State, _a: Actor, bank: string | NewParty) {
  if (typeof bank === "string" || fabricating()) return;
  const email = bank.email.trim().toLowerCase();
  const known = Object.values(st.orgs).some((o) => o.kind === "bank" && !o.removed && o.email.trim().toLowerCase() === email);
  if (known) return;
  const licensed = kwBank(bank.name);
  need(!!licensed, "bank_not_licensed", "Pick your bank from the banks licensed in Kuwait", "اختاروا بنككم من البنوك المرخّصة في الكويت");
  // the bank's own mailbox: its link, and the code it signs with, go there and nowhere the importer chose (an address no
  // mailbox can have, as tests use, receives neither)
  const at = bankEmailDomain(st.orgs, bank.name, email);
  need(!at, "not_the_banks_email", `Use an e-mail address at the bank (${at})`, `استخدموا بريداً إلكترونياً لدى البنك (${at})`);
}

/** The bank's exchange space on the file: the open one, the one it had (reopened: one link per bank per file), or a new one. */
function spaceFor(st: State, s: Shipment, from: string, bank: string) {
  const open = bankSpace(st, s, bank);
  if (open) return open;
  const had = st.requests.filter((r) => r.shipment === s.id && r.to === bank && !!r.until).pop();
  if (had) { had.state = "open"; had.until = addDays(now(), SPACE_DAYS); return had; }
  const space = { id: uid("REQ"), shipment: s.id, from, to: bank, keys: [] as string[], at: now(), token: newToken(), via: "link" as const, state: "open" as const, until: addDays(now(), SPACE_DAYS) };
  st.requests.push(space);
  return space;
}

/**
 * The importer names the bank its credit or its collection goes through, from the banks licensed in Kuwait: the
 * seller presents the documents to it in Sila, and the bank records what it does with them. Its space on the file
 * opens; nothing is shared with it until the importer shares it.
 */
/**
 * The originals sent on paper by whoever holds them: a paper bill's full set and the certificates an agency takes as
 * originals, by courier with its tracking number, through the banks, or with the truck. The importer and its broker
 * hear it (the broker hands an original in for the delivery order; the certificates go to the agency at the port), and
 * the importer's bank where they go through it.
 */
export function sendOriginals(st: State, a: Actor, shipId: string, courier = "", ref = "") {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  const owed = originalsFor(st, s, a.org), other = !!s.suppliers?.includes(a.org);
  need(owed && canSendOriginals(st, s, a), "not_yours", "Only whoever holds the originals records sending them", "لا يسجّل إرسال الأصول إلا حاملها");
  need(!originalsSentBy(s, a.org), "already_sent", "Sending the originals is already recorded", "إرسال الأصول مسجّل بالفعل");
  need(owed.how !== "courier" || courier.trim(), "no_courier", "Name the courier", "اذكروا شركة الشحن السريع");
  const rec = { by: a.person, at: now(), ...(courier.trim() ? { courier: courier.trim() } : {}), ...(ref.trim() ? { ref: ref.trim() } : {}) };
  if (other) s.originalsSentBy = { ...(s.originalsSentBy ?? {}), [a.org]: rec };
  else s.originalsSent = rec;
  if (owed!.bills && s.originals && ref.trim()) s.originals.ref = ref.trim();
  const what = originalsWhat(s, owed);
  const via = owed.how === "bank" ? b(`through the banks to ${orgName(st, owed.to).en}`, `عبر البنوك إلى ${orgName(st, owed.to).ar}`) : owed.how === "truck" ? b("with the truck", "مع الشاحنة")
    : b(`by ${courier.trim()}${ref.trim() ? ` (${ref.trim()})` : ""}`, `عبر ${courier.trim()}${ref.trim() ? ` (${ref.trim()})` : ""}`);
  const from = orgName(st, a.org);
  addEvent(s, now(), b(`${from.en} sent ${what.en} ${via.en}`, `أرسل ${subjAr(st, s, a.org)} ${what.ar} ${via.ar}`), nameOf(st, a));
  for (const p of [...new Set([owed.to, s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${from.en} sent the originals`, `أرسل ${subjAr(st, s, a.org)} الأصول`)), b(`${upperFirst(what.en)}, ${via.en}.`, `${what.ar}، ${via.ar}.`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Sent the originals for ${s.id} ${via.en}`, `أرسل الأصول للملف ${s.id} ${via.ar}`));
}
/**
 * Outside the banks, the original bills of lading reached the importer, by courier from whoever sent them (or with the
 * truck): it records them received, once. The delivery order is collected with one, endorsed by it; delivered meanwhile
 * against its bank's shipping guarantee, one now goes to the agent in exchange for the guarantee. Its broker hears it.
 */
export function receiveBills(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReceiveBills(st, s, a), "not_now", "Only the importer records the original bills of lading received, once, while they are on their way to it", "لا يسجّل استلام أصول سند الشحن إلا المستورد، مرة واحدة، ما دامت في طريقها إليه");
  const t = now(), owed = originalsOwed(st, s)!, sent = s.originalsSent;
  s.originals = { ...(s.originals ?? { how: originalsHow(s) }), receivedAt: t };
  const imp = orgName(st, a.org), what = originalsWhat(s, owed);
  addEvent(s, t, b(`${imp.en} received ${what.en}${sent?.courier ? ` sent by ${sent.courier}${refIn(sent.ref ?? "")}` : ""}`, `تسلّم المستورد ${imp.ar} ${what.ar}${sent?.courier ? ` المرسلة عبر ${sent.courier}${refIn(sent.ref ?? "")}` : ""}`), nameOf(st, a));
  audit(st, a, "trade", b(`Recorded the original bills of lading received on ${s.id}`, `سجّل استلام أصول سند الشحن في ${s.id}`));
  // whoever collects the delivery order with one hears it, and the agent that issues it
  const agent = s.agent ? orgName(st, s.agent) : agentOf(st, s);
  if (s.broker && st.orgs[s.broker]) notify(st, "broker", s.broker, fileTitle(s, b(`Original bills of lading received`, `استُلمت أصول سند الشحن`)),
    s.guarantee && !s.guarantee.back ? b(`${imp.en} has them now: one goes to ${agent.en} in exchange for the bank's shipping guarantee.`, `أصبحت لدى ${imp.ar}: ويُسلَّم أحدها إلى ${agent.ar} مقابل استرداد الضمان الملاحي.`)
      : b(`${imp.en} gives you one, endorsed, to collect the delivery order from ${agent.en.replace(/\.$/, "")}.`, `يعطيكم المستورد ${imp.ar} أحدها مظهّراً لاستلام إذن التسليم من ${agent.ar.replace(/\.$/, "")}.`), fileHref("broker", s.id), { mail: "update" });
  if (s.agent && st.orgs[s.agent] && s.agent !== a.org && !s.guarantee) notify(st, wsOf(st, s.agent), s.agent, fileTitle(s, b(`Original bills of lading received`, `استُلمت أصول سند الشحن`)),
    b(`${s.broker ? orgName(st, s.broker).en : imp.en} collects the delivery order from you against one of them, endorsed by ${imp.en}.`, `تستلم ${s.broker ? orgName(st, s.broker).ar : imp.ar} إذن التسليم منكم مقابل أحدها مظهّراً من ${imp.ar}.`), fileHref(wsOf(st, s.agent), s.id), { mail: "update" });
}
/**
 * A paper bill sent back for correction once its originals were out: whoever holds the full set sends it back to the
 * bill's sender by courier, with the tracking number, and the carrier issues the corrected bill against it.
 */
export function returnOriginals(st: State, a: Actor, shipId: string, courier: string, ref = "") {
  const s = ship(st, shipId);
  need(canReturnOriginals(st, a, s), "not_yours", "Only whoever holds the original bills of lading records sending them back", "لا يسجّل إعادة أصول سند الشحن إلا حامله");
  need(courier.trim(), "no_courier", "Name the courier", "اذكروا شركة الشحن السريع");
  const back = s.originalsBack!;
  back.sent = { at: now(), by: a.person, courier: courier.trim(), ...(ref.trim() ? { ref: ref.trim() } : {}) };
  const via = b(`by ${courier.trim()}${ref.trim() ? `, tracking number ${ref.trim()}` : ""}`, `عبر ${courier.trim()}${ref.trim() ? `، رقم التتبع ${ref.trim()}` : ""}`);
  const from = orgName(st, a.org), to = orgName(st, back.to);
  addEvent(s, now(), b(`${from.en} sent the original bills of lading back to ${to.en} ${via.en}`, `أعاد ${subjAr(st, s, a.org)} أصول سند الشحن إلى ${to.ar} ${via.ar}`), nameOf(st, a));
  for (const p of [...new Set([back.to, s.broker].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${from.en} sent the original bills of lading back`, `أعاد ${subjAr(st, s, a.org)} أصول سند الشحن`)),
      p === back.to ? b(`${upperFirst(via.en)}. The corrected bill is issued against them.`, `${via.ar}. يصدر سند الشحن المصحح مقابلها.`) : b(`To ${to.en}, ${via.en}.`, `إلى ${to.ar}، ${via.ar}.`),
      fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Sent the original bills of lading for ${s.id} back ${via.en}`, `أعاد أصول سند الشحن للملف ${s.id} ${via.ar}`));
}
export function nameBank(st: State, a: Actor, shipId: string, bank: string | NewParty) {
  const s = ship(st, shipId);
  // a credit issued binds its bank until it is cancelled with the beneficiary's agreement (UCP 600, Art. 7(b), 10(a))
  const issued = s.payment === "lc" && s.bank ? creditOf(st, s) : undefined;
  need(!(issued && a.org === s.importer && st.docs[issued.doc]?.submittedBy === s.bank), "credit_issued",
    `Letter of credit ${issued?.ref ?? ""} is issued by ${orgName(st, s.bank).en}: it binds it until it is cancelled with ${orgName(st, s.exporter).en}'s agreement, and only then can another bank be named`,
    `صدر الاعتماد ${issued?.ref ?? ""} من ${orgName(st, s.bank).ar}: يلزمه حتى يُلغى بموافقة ${orgName(st, s.exporter).ar}، ولا يُسمّى بنك آخر إلا بعد ذلك`);
  need(canNameBank(st, s, a), "not_importer", "Only the importer names its bank, on a file paid through the banks", "لا يسمّي البنك إلا المستورد، في ملف يُدفع عبر البنوك");
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", "Name the bank by its trade finance e-mail", "اذكر البنك ببريد تمويل التجارة لديه");
  licensedBank(st, a, bank);
  const id = named(st, bank, "bank");
  if (s.bank === id) return;
  need(!(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to && x.to === s.bank), "already_presented", "The documents were already presented to the bank named", "قُدّمت المستندات بالفعل إلى البنك المسمّى");
  s.bank = id;
  // a fresh nomination is asked afresh, a bank that declined an earlier one included
  delete s.collecting;
  spaceFor(st, s, a.org, id);
  const what = s.payment === "lc" ? b("the letter of credit", "الاعتماد المستندي") : b("the collection", "التحصيل المستندي");
  // (the bank applied to for a credit is the applicant's business until it issues; a collecting bank is the seller's to
  // send the documents to)
  addEvent(s, now(), b(`Named ${orgName(st, id).en} as the bank for ${what.en}`, `سُمّي ${orgName(st, id).ar} بنكاً ${arFor(what.ar)}`), nameOf(st, a), s.payment === "lc" ? "applicant" : "banks");
  // under a credit, no e-mail for being named: the bank is e-mailed once it is asked for the credit (shareWithBank); a
  // collecting bank is asked now to take the collection on, or decline it (URC 522, Art. 1(c)): its documents wait for it
  if (s.payment === "cad") notify(st, "trade", id, fileTitle(s, b(`${orgName(st, a.org).en} names you as its bank for the collection`, `${orgName(st, a.org).ar} تسمّيكم بنكاً للتحصيل`)),
    // (what comes, never what to do: the e-mail's request says that, mail.ts; run K, 10 November, said it twice)
    b(`${owns(orgName(st, s.exporter).en)} documents come to you for collection once you agree to handle it.`, `تصلكم مستندات ${orgName(st, s.exporter).ar} للتحصيل بعد قبولكم.`), `/trade/shipment/?id=${s.id}`, { mail: "collection_asked" });
  else if (!byLink(st, id)) notify(st, "trade", id, b(`${orgName(st, a.org).en} names you as its bank for ${what.en}`, `${orgName(st, a.org).ar} تسمّيكم بنكاً ${arFor(what.ar)}`), fileLine(s), `/trade/shipment/?id=${s.id}`);
  // the seller presents to it: it hears which bank that is (under a credit, with the credit itself: askUnderCredit)
  // the seller hears which bank collects: its collection instruction names it, and its documents go to it (URC 522 Art. 4)
  if (s.payment !== "lc") notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${owns(orgName(st, a.org).en)} bank: ${orgName(st, id).en}`, `بنك ${orgName(st, a.org).ar}: ${orgName(st, id).ar}`)),
    proformaPending(s) ? b("Send your proforma invoice first. Your shipping documents and your collection instruction follow it, and go to this bank for collection.", "أرسلوا فاتورتكم المبدئية أولاً، وتليها مستندات الشحن وتعليمات التحصيل، وتُرسل إلى هذا البنك للتحصيل.")
      : !s.collectionTerms ? b("Give it your collection instruction on the file, with your shipping documents: they go to it for collection once it agrees to handle the collection.", "أعطوه تعليمات التحصيل في الملف مع مستندات الشحن: تُرسل إليه للتحصيل بعد قبوله التحصيل.")
      : b("The documents for collection go to it once it agrees to handle the collection.", "تُرسل إليه مستندات التحصيل بعد قبوله التحصيل."), fileHref(wsOf(st, s.exporter), s.id), { mail: "update" });
  audit(st, a, "trade", b(`Named ${orgName(st, id).en} as the bank on ${s.id}`, `سمّى ${orgName(st, id).ar} بنكاً في ${s.id}`));
  // financing asked at opening goes to the bank now named, the same way (another bank's answer doesn't carry over)
  if (s.financing) { delete s.financing.answer; delete s.financing.sold; financingAsked(st, s, a); }
}

/**
 * The importer asks another bank for its credit, until one is issued: nothing binds it to the bank it asked first (a
 * credit binds its issuing bank only from issue, UCP 600 Art. 7(b)). The first bank's request is withdrawn: its space
 * closes, and it is told where it works on the file. The other bank is named and asked for the credit with the documents
 * the first was sent (and financing asked of the first goes to it afresh: nameBank).
 */
export function askAnotherBank(st: State, a: Actor, shipId: string, bank: string | NewParty) {
  const s = ship(st, shipId);
  need(canAskAnotherBank(st, s, a), "not_now", "Only the importer asks another bank for the credit, while its request is out with the first and before a credit is issued", "لا يطلب الاعتماد من بنك آخر إلا المستورد، ما دام طلبه لدى البنك الأول ولم يصدر اعتماد بعد");
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", "Name the bank by its trade finance e-mail", "اذكروا البنك ببريد تمويل التجارة لديه");
  licensedBank(st, a, bank);
  const was = s.bank!, id = named(st, bank, "bank");
  need(id !== was, "same_bank", "That is the bank already asked for the credit", "هذا هو البنك المطلوب منه الاعتماد بالفعل");
  const keys = s.checklist.filter((i) => i.type === "LC" && i.owner === was && isOpen(i)).map((i) => i.key);
  // what the first bank was sent, still on the file: the second is asked with the same (the import licence and permits
  // a credit request carries are added as before: shareWithBank)
  const on = docsOn(s);
  // (only what the importer may send again: checked before the first bank's request is withdrawn, so nothing after fails)
  const sent = [...new Set((s.releases ?? []).filter((r) => r.to.includes(was)).flatMap((r) => r.docs))].filter((d) => on.includes(d) && !!st.docs[d] && !notForBank(st.docs[d]) && seesDoc(st, s, a.org, d));
  const imp = orgName(st, a.org), first = orgName(st, was);
  // the first bank's request is withdrawn by the applicant: its space closes, what it was asked comes back to the importer
  if (remindable(st, s, was)) notify(st, wsOf(st, was), was, fileTitle(s, b(`Credit request withdrawn`, `سُحب طلب الاعتماد`)),
    b(`${imp.en} withdrew its request for the letter of credit.`, `سحبت ${imp.ar} طلبها لفتح الاعتماد المستندي.`), fileHref(wsOf(st, was), s.id), { mail: "bank" });
  const t = now();
  for (const r of st.requests.filter((x) => x.shipment === s.id && x.to === was && x.from === s.importer && x.state === "open")) { r.state = "done"; r.withdrawn = t; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(was)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  for (const i of s.checklist.filter((x) => x.owner === was && isOpen(x))) i.owner = s.importer;
  addEvent(s, t, b(`${imp.en} withdrew its request for the letter of credit from ${first.en}`, `سحب المستورد ${imp.ar} طلب الاعتماد المستندي من ${first.ar}`), nameOf(st, a), "applicant");
  audit(st, a, "trade", b(`Withdrew the credit request from ${first.en} on ${s.id}`, `سحب طلب الاعتماد من ${first.ar} في ${s.id}`));
  nameBank(st, a, s.id, id);
  shareWithBank(st, a, s.id, id, sent, keys);
}

const FINANCING_NAME: Record<Financing, Bi> = {
  trust_receipt: b("an import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة"),
  murabaha: b("Murabaha", "المرابحة"),
};
/** The bank hears the importer asks it to finance the goods (Sila e-mails no bank that hasn't joined the file). */
function financingAsked(st: State, s: Shipment, a: Actor) {
  const f = s.financing!, what = FINANCING_NAME[f.kind];
  addEvent(s, now(), b(`${orgName(st, s.importer).en} asked ${s.bank ? orgName(st, s.bank).en : "its bank"} for ${what.en}`, `طلب المستورد ${orgName(st, s.importer).ar} من ${s.bank ? orgName(st, s.bank).ar : "بنكه"} ${what.ar}`), nameOf(st, a), "applicant");
  if (s.bank && remindable(st, s, s.bank)) notify(st, wsOf(st, s.bank), s.bank, fileTitle(s, b(`${orgName(st, s.importer).en} asks you to finance the goods`, `تطلب منكم ${orgName(st, s.importer).ar} تمويل البضاعة`)),
    b(`${upperFirst(what.en)}: ${s.goods.en}. Grant it under your reference, or decline it.`, `${what.ar}: ${s.goods.ar}. امنحوه بمرجعكم، أو اعتذروا عنه.`), fileHref(wsOf(st, s.bank), s.id), { mail: "update" });
}

/**
 * The importer asks its bank to finance the goods (types.ts FINANCING), changes what it asks, or withdraws it, while the
 * bank hasn't granted it. The bank decides, under its own reference.
 */
export function askFinancing(st: State, a: Actor, shipId: string, kind: Financing | null) {
  const s = ship(st, shipId);
  need(canAskFinancing(st, s, a), "not_now", "The importer asks its bank for financing, on a file paid through a credit or a collection against payment, before the bank grants it", "يطلب المستورد التمويل من بنكه، في ملف يُدفع باعتماد أو بتحصيل مقابل الدفع، قبل أن يمنحه البنك");
  if (!kind) {
    need(s.financing, "not_asked", "No financing is asked on this file", "لا تمويل مطلوب في هذا الملف");
    delete s.financing;
    addEvent(s, now(), b(`${orgName(st, s.importer).en} withdrew its request for financing`, `سحب المستورد ${orgName(st, s.importer).ar} طلب التمويل`), nameOf(st, a), "applicant");
    if (s.bank && remindable(st, s, s.bank)) notify(st, wsOf(st, s.bank), s.bank, fileTitle(s, b(`Financing no longer asked`, `لم يعد التمويل مطلوباً`)), b(`${orgName(st, s.importer).en} withdrew it.`, `سحبه المستورد ${orgName(st, s.importer).ar}.`), fileHref(wsOf(st, s.bank), s.id), { mail: "update" });
    return;
  }
  need(s.financing?.kind !== kind || !!s.financing.answer, "already_asked", "That financing is already asked", "هذا التمويل مطلوب بالفعل");
  s.financing = { kind, at: now(), by: a.person };
  financingAsked(st, s, a);
}

/**
 * The bank's decision on the financing: granted, under its reference and with the day it is repaid, or declined with
 * its reason. The bank records it, or the importer records it from the bank's letter under the bank's reference.
 */
export function answerFinancing(st: State, a: Actor, shipId: string, granted: boolean, ref: string, due = "", reason = "") {
  const s = ship(st, shipId);
  need(canAnswerFinancing(st, s, a), "not_now", "The bank, or the importer from the bank's letter, records its decision on the financing asked, once", "يسجّل البنك، أو المستورد من خطاب البنك، قراره في التمويل المطلوب مرة واحدة");
  const theirs = ref.trim().slice(0, 80), t = now();
  need(!granted || theirs, "no_ref", "Give the bank's reference for the financing", "أدخلوا مرجع البنك للتمويل");
  need(granted || reason.trim(), "no_reason", "Give the bank's reason", "اذكروا سبب البنك");
  need(!due || (!Number.isNaN(Date.parse(due)) && kwDay(due) > kwDay(t)), "bad_day", "The financing is repaid on a day after today", "يُسدَّد التمويل في يوم بعد اليوم");
  // granted, recorded by the importer: once it has added the bank's letter, seen by the importer and its bank only (the
  // owner, 3 November)
  need(!granted || a.org !== s.importer || s.docs.some((id) => st.docs[id]?.type === "FINLETTER" && st.docs[id].submittedBy === a.org), "no_letter", "Add the bank's letter granting it first", "أضيفوا أولاً خطاب البنك بمنحه");
  const f = s.financing!, bank = orgName(st, s.bank), imp = orgName(st, s.importer), what = FINANCING_NAME[f.kind];
  // (Murabaha's price is payable on its day, a deferred sale's; the trust receipt's loan is repaid)
  const until = f.kind === "murabaha" ? b("its price payable by", "وثمنها مستحق بحلول") : b("repaid by", "يُسدَّد بحلول");
  f.answer = { granted, ref: theirs, at: t, by: a.person, recordedBy: a.org, ...(granted && due ? { due: new Date(due).toISOString() } : {}), ...(!granted ? { reason: reason.trim().slice(0, 300) } : {}) };
  const by = a.org === s.importer ? b(`, as recorded by ${imp.en} from its letter`, `، كما سجّله المستورد ${imp.ar} من خطابه`) : b("", "");
  addEvent(s, t, granted ? b(`${bank.en} granted ${what.en}${refIn(theirs)}${due ? `, ${until.en} ${fmtDate(due, "en")}` : ""}${by.en}`, `منح ${bank.ar} ${what.ar}${refIn(theirs)}${due ? `، ${until.ar} ${fmtDate(due, "ar")}` : ""}${by.ar}`)
    : b(`${bank.en} declined ${what.en}${refIn(theirs)}: ${reason.trim()}${by.en}`, `اعتذر ${bank.ar} عن ${what.ar}${refIn(theirs)}: ${reason.trim()}${by.ar}`), nameOf(st, a), "applicant");
  if (a.org === s.bank) notify(st, "trade", s.importer, granted ? fileTitle(s, b(`${bank.en} grants the financing`, `يمنح ${bank.ar} التمويل`)) : fileTitle(s, b(`${bank.en} declines the financing`, `يعتذر ${bank.ar} عن التمويل`)),
    granted ? b(`${upperFirst(what.en)}${refIn(theirs)}${due ? `, ${until.en} ${fmtDate(due, "en")}` : ""}.`, `${what.ar}${refIn(theirs)}${due ? `، ${until.ar} ${fmtDate(due, "ar")}` : ""}.`)
      : b(`${theirs ? `Reference ${theirs}: ` : ""}${reason.trim().replace(/[.\s]+$/, "")}. You settle with the bank yourselves.`, `${theirs ? `المرجع ${theirs}: ` : ""}${reason.trim().replace(/[.\s]+$/, "")}. وتسوّون مع البنك بأنفسكم.`), fileHref("trade", s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Recorded the bank's decision on the financing on ${s.id}${refIn(theirs)}`, `سجّل قرار البنك في التمويل في ${s.id}${refIn(theirs)}`));
  // under Murabaha, the order the supplier accepted subject to the bank's financing now stands firm: the purchase is made
  // through the bank (the supplier hears only that, never the bank's terms)
  if (granted && f.kind === "murabaha" && s.order?.answer === "accepted" && st.orgs[s.exporter]) {
    const sup = orgName(st, s.exporter);
    addEvent(s, t, b(`${sup.en}'s acceptance of the order stands firm: ${bank.en} agreed the financing`, `أصبح قبول المورد ${sup.ar} للطلب نهائياً: وافق ${bank.ar} على التمويل`), bank, "applicant");
    notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`Your acceptance of the order is now firm`, `أصبح قبولكم للطلب نهائياً`)),
      b(`${owns(imp.en)} bank agreed the financing: the purchase is made through it, as you accepted.${s.payment === "lc" ? " The letter of credit follows." : ""}`, `وافق بنك ${imp.ar} على التمويل: يتم الشراء عبره كما قبلتم.${s.payment === "lc" ? " ويلي ذلك الاعتماد المستندي." : ""}`), fileHref(wsOf(st, s.exporter), s.id), { mail: "update" });
  }
}

/**
 * Under Murabaha, the bank sells the importer the goods it bought, under its contract's reference, once it holds them
 * (the original bills received, or the eBL held: policy.ts bankHoldsGoods) and before it releases the documents (AAOIFI
 * Shari'ah Standard No. 8, 3/1/1). The bank records it, or the importer from the contract.
 */
export function recordMurabahaSale(st: State, a: Actor, shipId: string, ref: string) {
  const s = ship(st, shipId);
  need(canRecordSale(st, s, a), "not_now", "Under Murabaha the bank, or the importer from the contract, records the sale once the bank holds the goods (the original bills received, or the eBL held) and before the documents are released", "في المرابحة يسجّل البنك، أو المستورد من العقد، البيع بعد حيازة البنك البضاعة (باستلام أصول سند الشحن أو حيازة السند الإلكتروني) وقبل الإفراج عن المستندات");
  const theirs = ref.trim().slice(0, 80);
  need(theirs, "no_ref", "Give the reference of the Murabaha contract", "أدخلوا مرجع عقد المرابحة");
  const t = now(), bank = orgName(st, s.bank), imp = orgName(st, s.importer);
  s.financing!.sold = { ref: theirs, at: t, by: a.person, recordedBy: a.org };
  addEvent(s, t, b(`${bank.en} sold the goods to ${imp.en} under Murabaha${refIn(theirs)}`, `باع ${bank.ar} البضاعة إلى ${imp.ar} مرابحةً${refIn(theirs)}`), nameOf(st, a), "applicant");
  if (a.org === s.bank) notify(st, "trade", s.importer, fileTitle(s, b(`${bank.en} sold you the goods under Murabaha`, `باعكم ${bank.ar} البضاعة مرابحةً`)), b(`The contract${refIn(theirs)}. The bank releases the documents to you next.`, `العقد${refIn(theirs)}. ثم يفرج البنك لكم عن المستندات.`), fileHref("trade", s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Recorded the Murabaha sale on ${s.id}${refIn(theirs)}`, `سجّل بيع المرابحة في ${s.id}${refIn(theirs)}`));
}

/**
 * The seller presents a document set it made to the buyer's bank on the file, through its own bank: the set's
 * documents reach the bank's link, and the bank examines them (a credit) or presents them to the buyer (a
 * collection), and records what it did. The buyer hears it was presented, and sees the set.
 */
export function presentBankSet(st: State, a: Actor, shipId: string, setId: string, through: string) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(!set.to, "already_presented", "The set was already presented", "قُدّمت المجموعة بالفعل");
  need(!!s.bank, "no_bank", `${orgName(st, s.importer).en} hasn't named its bank yet`, `لم يسمِّ المستورد ${orgName(st, s.importer).ar} بنكه بعد`);
  need(canPresentSet(st, s, a, set), "not_seller", "Only the seller that made the set presents it", "لا يقدّم المجموعة إلا البائع الذي أعدّها");
  // a set without every document called for, or one Sila's pre-check found something in: the seller's call, on the
  // file, and the bank examines it as it would any presentation (UCP 600 Art. 14, 16; URC 522 Art. 12)
  const held = againstTerms(st, s, { docs: set.docs, at: now() }).filter((r) => r.ok === false);
  if (held.length) goneAhead(st, s, a, "bank:present", held.map((r, i) => flag(`precheck_${i}`, `${r.label.en}: ${r.detail.en}`, `${r.label.ar}: ${r.detail.ar}`)), "banks");
  presentSet(st, a, s, set, through);
}

/**
 * A set reaches the buyer's bank: presented by the seller (under the credit) or sent for collection, through its own bank
 * where it named one. Its documents reach the bank's link, the bank examines them or presents them to the buyer and
 * records what it did; the buyer hears it was presented. `auto`: Sila presented it as the last document came in.
 */
function presentSet(st: State, a: Actor, s: Shipment, set: BankSet, through: string, auto = false) {
  const bank = s.bank!, t = now();
  // a presentation the bank took up (honoured, released, or presented to the buyer) is not presented again; one it
  // refused, or hasn't looked at yet, is closed by the corrected set presented in its place
  const earlier = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.id !== set.id && x.to === bank && !x.replacedBy);
  const taken = earlier.find((x) => (x.acts ?? []).some((k) => k.kind === "complying" || k.kind === "released" || k.kind === "accepted" || k.kind === "presented"));
  need(!taken, "already_taken_up", `${orgName(st, bank).en} already took up set ${taken?.id}`, `سبق أن قبل ${orgName(st, bank).ar} المجموعة ${taken?.id}`);
  // refused and held by the bank (not returned): it still holds the originals it received, so only the documents
  // corrected since go to it again (UCP 600 Art. 16(c)(iii)(a), (b))
  const keptBy = earlier.find((x) => !!x.received && (x.acts ?? []).some((k) => k.kind === "discrepant" && k.disposal !== "returning") && !(x.acts ?? []).some((k) => k.kind === "returned"));
  const kept = keptBy ? set.docs.filter((d) => keptBy.docs.includes(d)) : [];
  if (kept.length) set.kept = kept;
  for (const x of earlier) x.replacedBy = set.id;
  // presented after the last day to present, or the credit's expiry: the seller's call, on the file (UCP 600 Art. 14 c, 6 d)
  const last = presentBy(st, s);
  if (s.payment === "lc" && last && kwDay(t) > kwDay(last))
    goneAhead(st, s, a, "bank:present", [flag("presented_late", `Presented after ${fmtDate(last, "en")}, the last day to present under the credit`, `قُدّمت بعد ${fmtDate(last, "ar")}، آخر يوم للتقديم بموجب الاعتماد`)], "banks");
  const space = spaceFor(st, s, s.importer, bank);
  // a presentation is examined over days: the bank keeps its link for at least SPACE_DAYS from now
  if (space.until && Date.parse(space.until) < Date.parse(addDays(t, SPACE_DAYS))) space.until = addDays(t, SPACE_DAYS);
  set.to = bank; set.presentedAt = t;
  // presented again with nothing new on paper: the bank holds every original already
  if (kept.length && kept.length === set.docs.length) set.received = { at: t, by: a.person };
  // presented again while the bank still holds the eBL (it held the documents after refusing them): received at once
  if (s.docs.some((d) => st.docs[d]?.ebl?.state === "active" && st.docs[d]?.ebl?.holder === bank) && !certsToBank(st, s, set.docs).length) set.received = { at: t, by: a.person };
  // under eUCP the documents presented here are the presentation: received at once, or once the eBL reaches the bank
  const electronic = eucp(st, s), eblAway = s.docs.some((d) => st.docs[d]?.ebl?.state === "active" && st.docs[d]?.ebl?.holder !== bank);
  if (electronic && !eblAway) set.received = { at: t, by: a.person };
  // the pre-check as of the day it is presented, not the day the set was made
  set.terms = againstTerms(st, s, { docs: set.docs, at: t });
  // through the seller's own bank: the one it named on the file, else the one it says
  const own = s.sellerBank ? orgName(st, s.sellerBank).en : "";
  if (own || through.trim()) set.through = own || through.trim();
  // the seller's bank on Sila sees what went through it (UCP 600, Art. 12; URC 522, Art. 3); the decision stays the
  // presented bank's
  if (s.sellerBank && st.orgs[s.sellerBank]) set.via = s.sellerBank;
  s.releases = [...(s.releases ?? []), { id: uid("RL"), at: t, org: a.org, by: a.person, to: [bank, ...(set.via ? [set.via] : [])], docs: set.docs, until: space.until, set: set.id }];
  const via = set.through ? b(` through ${set.through}`, ` عبر ${set.through}`) : b("", "");
  const kindOf = s.payment === "lc" ? b("under the letter of credit", "بموجب الاعتماد المستندي") : b("for collection", "للتحصيل");
  const instead = earlier.length ? b(`, in place of ${listIn(earlier.map((x) => x.id), "en", { and: false })}`, `، بدلاً من ${listIn(earlier.map((x) => x.id), "ar", { and: false })}`) : b("", "");
  addEvent(s, t, auto
    ? s.payment === "lc" ? b(`The documents the credit calls for are all in: presented to ${orgName(st, bank).en}${via.en}, ${kindOf.en}${instead.en} (set ${set.id})`, `اكتملت المستندات التي يطلبها الاعتماد: قُدّمت إلى ${orgName(st, bank).ar}${via.ar}، ${kindOf.ar}${instead.ar} (المجموعة ${set.id})`)
      : b(`The documents the collection lists are all in: sent for collection to ${orgName(st, bank).en}${via.en}${instead.en} (set ${set.id})`, `اكتملت المستندات التي يذكرها التحصيل: أُرسلت للتحصيل إلى ${orgName(st, bank).ar}${via.ar}${instead.ar} (المجموعة ${set.id})`)
    : s.payment === "lc" ? b(`Document set ${set.id} presented to ${orgName(st, bank).en}${via.en}, ${kindOf.en}${instead.en}`, `قُدّمت مجموعة المستندات ${set.id} إلى ${orgName(st, bank).ar}${via.ar}، ${kindOf.ar}${instead.ar}`)
    : b(`Document set ${set.id} sent for collection to ${orgName(st, bank).en}${via.en}${instead.en}`, `أُرسلت مجموعة المستندات ${set.id} للتحصيل إلى ${orgName(st, bank).ar}${via.ar}${instead.ar}`), auto ? b("Sila", "صلة") : nameOf(st, a), "banks");
  if (set.via) notify(st, wsOf(st, set.via), set.via, (s.payment === "lc" ? fileTitle(s, b(`Documents presented through you ${kindOf.en}`, `مستندات مقدّمة عبركم ${kindOf.ar}`)) : fileTitle(s, b(`Documents sent for collection through you`, `مستندات مرسلة للتحصيل عبركم`))), b(`From ${orgName(st, a.org).en} to ${orgName(st, bank).en}: ${set.docs.length} documents`, `من ${orgName(st, a.org).ar} إلى ${orgName(st, bank).ar}: ${arDocs(set.docs.length)}`), fileHref(wsOf(st, set.via), s.id), { mail: "update" });
  // the scans now, to check ahead; the originals follow by courier, and the bank examines or presents them once it has them
  notify(st, "trade", bank, (s.payment === "lc" ? fileTitle(s, b(`Documents presented ${kindOf.en}`, `مستندات مقدّمة ${kindOf.ar}`)) : fileTitle(s, b(`Documents sent for collection`, `مستندات مرسلة للتحصيل`))), (electronic
    ? b(`From ${orgName(st, a.org).en}${via.en}: ${set.docs.length} documents, presented electronically under eUCP. Examine them ${eblAway ? "once the eBL reaches you" : "here"}: nothing follows by courier.`, `من ${orgName(st, a.org).ar}${via.ar}: ${arDocs(set.docs.length)}، مقدّمة إلكترونياً بموجب eUCP. افحصوها ${eblAway ? "حين يصلكم سند الشحن الإلكتروني" : "هنا"}، فلا يُرسل شيء بالبريد السريع.`)
    : b(`From ${orgName(st, a.org).en}${via.en}: ${set.docs.length} documents, as scans to check ahead. Record the originals received once they reach you.`, `من ${orgName(st, a.org).ar}${via.ar}: ${arDocs(set.docs.length)}، صوراً للاطلاع المسبق. سجّلوا استلام الأصول عند وصولها.`)), `/trade/shipment/?id=${s.id}`, { mail: "bank_act" });
  // the importer: the presentation is between it, its bank and the seller (its broker declares from other papers); the
  // seller too, when Sila presented on its last document
  if (auto) notify(st, wsOf(st, s.exporter), s.exporter, s.payment === "lc" ? fileTitle(s, b(`Your documents are presented to ${orgName(st, bank).en}`, `قُدّمت مستنداتكم إلى ${orgName(st, bank).ar}`)) : fileTitle(s, b(`Your documents are sent for collection to ${orgName(st, bank).en}`, `أُرسلت مستنداتكم للتحصيل إلى ${orgName(st, bank).ar}`)), (s.docs.some((d) => !!st.docs[d]?.ebl)
    ? b(`All ${set.docs.length} ${kindOf.en}. Pass the eBL on: ${orgName(st, bank).en} holds the documents once the eBL reaches it.`, `كلها (${arDocs(set.docs.length)}) ${kindOf.ar}. انقلوا سند الشحن الإلكتروني: تصبح المستندات لدى ${orgName(st, bank).ar} حين يصله سند الشحن.`)
    : electronic ? b(`All ${set.docs.length} ${kindOf.en}, presented electronically under eUCP. ${orgName(st, bank).en} examines them from here.`, `كلها (${arDocs(set.docs.length)}) ${kindOf.ar}، مقدّمة إلكترونياً بموجب eUCP. ويفحصها ${orgName(st, bank).ar} من هنا.`)
    : b(`All ${set.docs.length} ${kindOf.en}, as scans. Send ${orgName(st, bank).en} the originals and record the courier.`, `كلها (${arDocs(set.docs.length)}) ${kindOf.ar}، صوراً. أرسلوا الأصول إلى ${orgName(st, bank).ar} وسجّلوا شركة البريد.`)), fileHref(wsOf(st, s.exporter), s.id), { mail: "update" });
  for (const p of [s.importer])
    // (under a collection the seller sends the documents for collection; the collecting bank presents them: URC 522, audit
    // 15 November, N12)
    notify(st, wsOf(st, p), p, fileTitle(s, s.payment === "lc" ? b(`${orgName(st, a.org).en} presented the documents to ${orgName(st, bank).en}`, `قدّم ${subjAr(st, s, a.org)} المستندات إلى ${orgName(st, bank).ar}`)
      : b(`${orgName(st, a.org).en} sent the documents for collection to ${orgName(st, bank).en}`, `أرسل ${subjAr(st, s, a.org)} المستندات للتحصيل إلى ${orgName(st, bank).ar}`)), b(`Set ${set.id}, ${set.docs.length} documents`, `المجموعة ${set.id}، ${arDocs(set.docs.length)}`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), s.payment === "lc" ? b(`Presented ${set.id} to ${orgName(st, bank).en}`, `قدّم ${set.id} إلى ${orgName(st, bank).ar}`) : b(`Sent ${set.id} for collection to ${orgName(st, bank).en}`, `أرسل ${set.id} للتحصيل إلى ${orgName(st, bank).ar}`));
}

/**
 * The documents the credit (or the collection) calls for go to the buyer's bank as they come into the file, and with the
 * last of them they are presented to it: the seller's signed uploads are its presentation, with no set to make and no
 * second step (UCP 600 Art. 14, 15; URC 522 Art. 2, 3). When Sila's pre-check against the credit finds something wrong
 * (an amount over the credit, a late shipment), nothing is presented: the seller corrects the document, and the
 * corrected set goes the same way, or presents the documents as they are (presentAsTheyAre). The bank decides.
 */
function presentWhenReady(st: State, s: Shipment, was?: string) {
  const due = presentationDue(st, s, now());
  if (!due || due.held.length) return;
  // all in and clear before the command already (documents in before Sila presented with the last of them): presenting
  // is then the seller's step (PresentToBank), never a side effect of something else changing on the file
  if (was !== undefined && was === dueKey(st, due.docs)) return;
  // in the name of whoever at the seller signed the last of its documents in it
  const theirs = due.docs.map((id) => st.docs[id]).filter((d) => d?.submittedBy === s.exporter).sort((x, y) => x.at.localeCompare(y.at));
  const person = [...theirs].reverse().map((d) => d.person).find((p) => st.people[p]?.org === s.exporter && !st.people[p]?.left)
    ?? Object.keys(st.people).find((k) => st.people[k].org === s.exporter && !st.people[k].left);
  if (!person) return;
  presentDocs(st, { org: s.exporter, person }, s, due.docs, true);
}

/** The presentation due and clear of Sila's pre-check, as its documents stand (each by its version). */
const dueKey = (st: State, docs: string[]) => JSON.stringify(docs.map((id) => [id, st.docs[id]?.at]));
const clearDue = (st: State, s: Shipment) => {
  const due = presentationDue(st, s, now());
  return due && !due.held.length ? dueKey(st, due.docs) : "";
};

/** A set of the documents presented now, in the seller's name. */
function presentDocs(st: State, a: Actor, s: Shipment, docs: string[], auto: boolean) {
  const at = now();
  let id = `BDS-${s.id.slice(3)}-${uid("X").slice(2).toUpperCase()}`;
  while ((st.bankSets ?? []).some((x) => x.id === id)) id = `BDS-${s.id.slice(3)}-${uid("X").slice(2).toUpperCase()}`;
  const set: BankSet = { id, shipment: s.id, org: s.exporter, by: a.person, at, docs, terms: againstTerms(st, s, { docs, at }), ...(auto ? { auto: true as const } : {}) };
  (st.bankSets ??= []).push(set);
  presentSet(st, a, s, set, "", auto);
}

/**
 * The seller presents the documents as they are, signed, where Sila's pre-check found something in them: its call,
 * on the file, and the bank examines them as it would any presentation (UCP 600 Art. 14, 16).
 */
export function presentAsTheyAre(st: State, a: Actor, shipId: string, withEbl = false, acceptTerms = false) {
  const s = ship(st, shipId);
  need(canPresentNow(st, s, a), "not_seller", "Only the seller presents its documents to the bank", "لا يقدّم المستندات إلى البنك إلا البائع");
  const due = presentationDue(st, s, now());
  need(due, "not_due", "The documents aren't all in, or they are already with the bank", "لم تكتمل المستندات، أو هي لدى البنك بالفعل");
  // the eBL the seller holds goes with them, under the same signature, when that bank is its next holder
  const ebl = withEbl ? eblWithPresentation(st, s, a.org) : undefined;
  need(!withEbl || ebl, "ebl_not_with_it", "The eBL doesn't go to this bank from you now", "لا ينتقل سند الشحن الإلكتروني منكم إلى هذا البنك الآن");
  // (all or nothing: what the eBL's passing needs is settled before anything is presented)
  if (ebl) {
    need(eblReady(st, a.org) && eblReady(st, ebl.to), "not_verified", "An eBL passes only between companies Sila has verified", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة");
    need(acceptTerms || rulebookAccepted(st.orgs[a.org]), "no_terms", "Accept Sila's eBL Rulebook first: your signature accepts it", "اقبلوا قواعد صلة لسند الشحن الإلكتروني أولاً: يقبلها توقيعكم");
  }
  if (due.held.length) goneAhead(st, s, a, "bank:present", due.held.map((r, i) => flag(`precheck_${i}`, `${r.label.en}: ${r.detail.en}`, `${r.label.ar}: ${r.detail.ar}`)), "banks");
  presentDocs(st, a, s, due.docs, false);
  if (ebl) transferEbl(st, a, shipId, ebl.doc, ebl.to, "", "", acceptTerms);
}

/**
 * The bank records what it did with a set presented to it, under its own reference: its decision, carried and kept
 * on the file for the buyer and the seller alike (and in the file's record). Sila decides none of it. A collection is
 * presented to the importer by sending it the bank's advice (sendAdvice), not by recording it here.
 */
export function recordBankAct(st: State, a: Actor, shipId: string, setId: string, kind: BankActKind, ref: string, note = "", docs: string[] = [], extra: { disposal?: Disposal; maturity?: string } = {}) {
  const s = ship(st, shipId);
  need(kind !== "presented" || s.payment !== "cad", "advice_first", `Send the importer your ${requestName(s).en}: it presents the documents to it`, `أرسلوا ${requestName(s).ar} إلى المستورد: فهو تقديم المستندات إليه`);
  bankAct(st, a, s, setId, kind, ref, note, docs, extra);
}
/** The accepted draft's maturity, the bank's to record on paper or as it endorses the eBL: given, and on or after the day
 * it is accepted, the draft being dishonoured only if unpaid at maturity (URC 522, Art. 26(c)(iii)); one other than the
 * tenor in the seller's instruction gives is flagged. */
function acceptedMaturity(st: State, s: Shipment, a: Actor, t: string, maturity?: string) {
  need(maturity, "no_maturity", "Give the accepted draft's maturity date", "أدخلوا تاريخ استحقاق الكمبيالة المقبولة");
  need(kwDay(maturity) >= kwDay(t), "maturity_past", "The draft matures on or after the day it is accepted", "تستحق الكمبيالة في يوم قبولها أو بعده");
  const differs = maturityDiffers(st, s, maturity, t);
  if (differs) goneAhead(st, s, a, "bank:maturity", [flag("maturity_differs", differs.en, differs.ar)], "banks");
}
function bankAct(st: State, a: Actor, s: Shipment, setId: string, kind: BankActKind, ref: string, note = "", docs: string[] = [], extra: { disposal?: Disposal; maturity?: string } = {}) {
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canActOnSet(st, a, set), "not_the_bank", "Only the bank the set was presented to records what it did with it", "لا يسجّل ما تم بالمجموعة إلا البنك الذي قُدّمت إليه");
  need(nextActs(s, set, st.bankSets).includes(kind), "not_now", "That isn't the next step on these documents", "ليست هذه الخطوة التالية على هذه المستندات");
  need(kind !== "discrepant" || note.trim(), "no_discrepancies", "List the discrepancies", "اذكروا أوجه عدم المطابقة");
  // a refusal states what the bank does with the documents (UCP 600, Art. 16 (c)(iii))
  need(kind !== "discrepant" || !!extra.disposal, "no_disposal", "Say what you do with the documents", "اذكروا ما تفعلونه بالمستندات");
  const matures = (set.acts ?? []).find((x) => x.kind === "accepted")?.maturity;
  need(kind !== "dishonoured" || !matures || kwDay(now()) >= kwDay(matures), "before_maturity", `The draft matures on ${fmtDate(matures, "en")}: it is dishonoured only if unpaid then`, `تستحق الكمبيالة في ${fmtDate(matures, "ar")}: لا تُعدّ غير مدفوعة إلا إذا لم تُدفع حينها`);
  // under Murabaha the bank releases the goods it bought only once it sold them to the importer
  need((kind !== "released" && kind !== "accepted") || saleBeforeRelease(s), "sale_first", `Record your Murabaha sale of the goods to ${orgName(st, s.importer).en} first: they are released once sold`, `سجّلوا أولاً بيعكم البضاعة مرابحةً إلى ${orgName(st, s.importer).ar}: يُفرج عنها بعد بيعها`);
  // with an eBL on the file, the bank releases the documents by endorsing it to the importer, never apart from it
  need((kind !== "released" && kind !== "accepted") || !eblActive(st, s), "endorse_ebl", `With an eBL, endorsing it to ${orgName(st, s.importer).en} releases the documents and the goods`, `مع سند الشحن الإلكتروني، تظهيره إلى ${orgName(st, s.importer).ar} يُفرج عن المستندات والبضاعة`);
  // the documents the discrepancies are on: of this set, and still the file's latest version
  const returned = kind === "discrepant" ? [...new Set(docs)].map((id) => s.checklist.find((i) => i.doc === id && set.docs.includes(id))).filter((i): i is ChecklistItem => !!i && !isOpen(i)) : [];
  need(kind === "discrepant" || !docs.length, "not_refused", "Documents go back for correction only with a refusal", "لا تُعاد المستندات للتصحيح إلا مع الرفض");
  const t = now();
  // (how long the bank takes to examine is the bank's to answer for under its credit, not Sila's to time: the owner, 6 November)
  if (kind === "accepted") acceptedMaturity(st, s, a, t, extra.maturity);
  // presented again on the seller's new terms: the importer answers afresh
  const again = kind === "presented" && (set.acts ?? []).some((x) => x.kind === "unpaid");
  if (again) delete set.drawee;
  set.acts = [...(set.acts ?? []), { kind, ref: ref.trim(), at: t, by: a.person, ...(note.trim() ? { note: note.trim() } : {}), ...(returned.length ? { docs: returned.map((i) => i.doc!) } : {}),
    ...(kind === "discrepant" && extra.disposal ? { disposal: extra.disposal } : {}), ...(kind === "accepted" && extra.maturity ? { maturity: extra.maturity } : {}),
    // (returned where the seller called for the draft to be protested: the bank records it protested, URC 522 Art. 24)
    ...(kind === "returned" && protestOnReturn(s, set) ? { protested: true as const } : {}),
  }];
  const what = actName(s, kind, set.acts), bank = orgName(st, a.org);
  // the documents returned (refused under a credit, or unpaid under a collection): the eBL among them goes back with
  // them, to whoever passed it to the bank, under the same reference (UCP 600 Art. 16(c)(iii)(b); URC 522 Art. 26)
  const title = kind === "returned" ? s.docs.map((id) => st.docs[id]).find((d) => d?.ebl?.state === "active" && d.ebl.holder === a.org) : undefined;
  if (title?.ebl) {
    const from = [...title.ebl.steps].reverse().find((x) => x.to === a.org && x.by !== a.org)?.by ?? s.exporter;
    title.ebl.steps.push({ at: t, kind: "returned", by: a.org, to: from, person: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
    title.ebl.holder = from;
    addEvent(s, t, b(`eBL returned by ${bank.en} to ${orgName(st, from).en} with the documents${refIn(ref.trim())}`, `أعاد ${bank.ar} سند الشحن الإلكتروني إلى ${orgName(st, from).ar} مع المستندات${refIn(ref.trim())}`), bank, "banks");
    notify(st, wsOf(st, from), from, fileTitle(s, b(`eBL returned to you`, `أُعيد إليكم سند الشحن الإلكتروني`)), b(`${title.number}, from ${bank.en}`, `${title.number}، من ${bank.ar}`), fileHref(wsOf(st, from), s.id), { mail: "ebl" });
    // (passing title back, the bank the goods are consigned to gives them up with it: the eBL's holder controls them)
    bankReleased(st, s, a, ref.trim(), from);
  }
  const also = kind === "discrepant" && extra.disposal ? b(`. ${DISPOSAL[extra.disposal].en}`, `. ${DISPOSAL[extra.disposal].ar}`) : kind === "accepted" && extra.maturity ? b(`, maturing ${fmtDate(extra.maturity, "en")}`, `، تستحق في ${fmtDate(extra.maturity, "ar")}`) : b("", "");
  addEvent(s, t, b(`${bank.en}: ${lowerFirst(what.en)}${refIn(ref.trim())}${also.en}${note.trim() ? `. ${note.trim()}` : ""}`, `${bank.ar}: ${what.ar}${refIn(ref.trim())}${also.ar}${note.trim() ? `. ${note.trim()}` : ""}`), bank, "banks");
  // the refused documents go back for correction (UCP 600, Art. 16(c)): the refusal is the presenter's to hear, with the
  // bank's words; a document the seller didn't issue (the carrier's) it asks its issuer to amend, who sees only that an
  // amended copy is asked for (view.ts)
  for (const it of returned) { it.state = "needs_correction"; it.reason = b(`${bank.en}: ${note.trim()}`, `${bank.ar}: ${note.trim()}`); it.returnedBy = a.person; it.returnedAt = now(); it.bankReturn = a.org; }
  // (its issuer is asked for an amended copy on its own request, in the seller's name: it doesn't see the bank's words.
  // An eBL is amended only at its holder's request: the seller asks once the bank has returned it, askAmendment)
  const eblIn = (i: ChecklistItem) => !!i.doc && st.docs[i.doc]?.ebl?.state === "active";
  const others = returned.filter((i) => i.owner !== s.exporter && !!st.orgs[i.owner] && !eblIn(i));
  const titled = returned.find((i) => i.owner !== s.exporter && eblIn(i));
  for (const owner of [...new Set(others.map((i) => i.owner))]) {
    const mine = others.filter((i) => i.owner === owner), seller = orgName(st, s.exporter);
    askOwner(st, s, owner, mine.map((i) => i.key), s.exporter);
    notify(st, wsOf(st, owner), owner, fileTitle(s, b(`${listIn(itemsNamed(s, mine, "short").map((x) => x.en), "en", { and: false })}: an amended copy is asked`, `${listIn(itemsNamed(s, mine, "short").map((x) => x.ar), "ar", { and: false })}: مطلوب نسخة معدّلة`)),
      b(`${seller.en} asks for an amended copy.`, `يطلب المورد ${seller.ar} نسخة معدّلة.`), fileHref(wsOf(st, owner), s.id), { mail: "correction" });
  }
  if (kind === "discrepant" && st.orgs[s.exporter]) {
    const ask = others.length ? b(` ${listIn([...new Set(others.map((i) => orgName(st, i.owner).en))], "en")} ${new Set(others.map((i) => i.owner)).size > 1 ? "are" : "is"} asked in your name for an amended ${listIn(others.map((i) => lowerFirst(i.label.en)), "en")}.`, ` طُلب باسمكم من ${listIn([...new Set(others.map((i) => orgName(st, i.owner).ar))], "ar")} تعديل ${listIn(others.map((i) => i.label.ar), "ar")}.`) : b("", "");
    const holderAsks = titled ? b(` ${orgName(st, titled.owner).en} amends the eBL at its holder's request: once ${bank.en} returns it to you, ask for the amendment.`, ` يعدّل ${subjAr(st, s, titled.owner)} سند الشحن الإلكتروني بطلب حامله: بعد أن يعيده ${bank.ar} إليكم، اطلبوا تعديله.`) : b("", "");
    notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${bank.en} refused the documents`, `رفض ${bank.ar} المستندات`)),
      b(`${note.trim()}.${also.en}.${ask.en}${holderAsks.en}`.replace(/\.\./g, "."), `${note.trim()}.${also.ar}.${ask.ar}${holderAsks.ar}`.replace(/\.\./g, ".")), fileHref(wsOf(st, s.exporter), s.id), { mail: "correction" });
  }
  if (returned.length) addEvent(s, t, b(`Returned for correction by ${bank.en}: ${listIn(returned.map((i) => lowerFirst(i.label.en)), "en", { and: false })}`, `أعاد ${bank.ar} للتصحيح: ${listIn(returned.map((i) => i.label.ar), "ar", { and: false })}`), bank, "banks");
  // released: the documents it refused and took as they are stand again as they were sent; goods consigned to the bank
  // are released with them
  if (kind === "released" || kind === "accepted") {
    // against acceptance, the collecting bank's part runs on until the draft is paid or dishonoured at maturity
    if (set.to === s.bank && kind === "released" && s.payment === "lc") s.bankSettled = t;
    for (const it of s.checklist) if (it.bankReturn && it.state === "needs_correction" && it.doc) { it.state = "checked"; it.reason = undefined; it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn; }
    bankReleased(st, s, a, ref.trim());
    // the importer has the documents now: its broker declares from them
    if (set.to === s.bank) tellBrokerIfReady(st, s, a.org);
  }
  // the importer's bank's part ends at the draft's maturity, or with a collection's documents returned unpaid (a credit's
  // returned documents may still be presented again before it expires)
  // a collection's part ends once the proceeds are remitted to the seller (URC 522, Art. 16), or with the documents
  // returned unpaid or the draft dishonoured
  if (set.to === s.bank && s.payment === "cad" && (kind === "remitted" || kind === "returned" || (kind === "delivered" && !set.instruction?.against))) s.bankSettled = t;
  // released on the seller's instruction: the goods consigned to the bank go with the documents. To the importer itself,
  // it has the documents now, as on payment, and its broker declares from them
  const handed = kind === "delivered" && set.instruction?.kind === "deliver" ? set.instruction : undefined;
  if (handed?.drawee) { bankReleased(st, s, a, ref.trim()); if (set.to === s.bank) tellBrokerIfReady(st, s, a.org); }
  else if (handed?.to) bankReleased(st, s, a, ref.trim(), handed.to);
  // a collection presented to the importer: it hears the bank's advice at once, with the documents (URC 522 Art. 5, 6:
  // the presenting bank presents the documents to the drawee in the form received)
  const presenting = kind === "presented" && s.payment === "cad" && !!st.orgs[s.importer];
  if (presenting) adviceNotice(st, s, set, bank, again);
  // not paid, or the accepted draft not paid at maturity: the seller hears it at once, with the importer's reasons, and
  // instructs the bank (URC 522 Art. 26(c)(iii))
  const unpaid = s.payment === "cad" && (kind === "unpaid" || kind === "dishonoured") && !!st.orgs[s.exporter];
  if (unpaid) {
    const why = (kind === "dishonoured" ? set.atMaturity?.reason : set.drawee?.reason) ?? note.trim();
    // (at maturity, the instruction that stands is the one for the accepted draft, its protest: the documents went to the
    // importer on its acceptance, and the one for non-acceptance no longer applies, B3 by hand on Test, 8 Nov)
    const terms = unpaidCalls(s, set), until = fmtDate(addDays(t, UNPAID_WAIT_DAYS), "en"), untilAr = fmtDate(addDays(t, UNPAID_WAIT_DAYS), "ar");
    // (as the seller's step reads it, plan.ts: one wording for what the standing instruction says, bank.ts instructionWhat;
    // the notice wrote its own, "protest the draft and return it", for documents still at the bank: audit of 15 November)
    const said = terms ? instructionWhat(st, s, set, { kind: terms, at: "", by: "" }) : undefined;
    const held = kind === "dishonoured" ? b("the accepted draft", "الكمبيالة المقبولة") : b("the documents", "المستندات");
    const options = kind === "dishonoured" ? b(`keep holding the accepted draft while ${orgName(st, s.importer).en} may still pay it, or have it returned, protested if you choose`, `الاحتفاظ بالكمبيالة المقبولة ما دام ${orgName(st, s.importer).ar} قد يسدّدها، أو إعادتها مع الاحتجاج إن طلبتم ذلك`)
      : b(`keep holding the documents while ${orgName(st, s.importer).en} may still pay, present them again on new terms, release them to a party you name, or have them returned`, `الاحتفاظ بالمستندات ما دام ${orgName(st, s.importer).ar} قد يسدّد، أو تقديمها مجدداً بشروط جديدة، أو الإفراج عنها لطرف تسمّونه، أو إعادتها`);
    notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${bank.en}: ${lowerFirst(actTo(what, "seller").en)}`, `${bank.ar}: ${actTo(what, "seller").ar}`)),
      b(`${ref.trim() ? `Reference ${ref.trim()}.` : ""}${why ? ` ${owns(orgName(st, s.importer).en)} reason: ${why.replace(/[.\s]+$/, "")}.` : ""} ${said ? `Your collection instruction tells the bank to ${said.en}. ` : ""}Tell ${bank.en} what to do now: ${options.en}. If you give no instruction by ${until}, ${bank.en} may return ${held.en}.`.trim(),
        `${ref.trim() ? `المرجع ${ref.trim()}.` : ""}${why ? ` سبب ${orgName(st, s.importer).ar}: ${why.replace(/[.\s]+$/, "")}.` : ""} ${said ? `تطلب تعليمات التحصيل من البنك ${said.ar}. ` : ""}أبلغوا ${bank.ar} بما يفعله الآن: ${options.ar}. وإن لم تصله تعليماتكم بحلول ${untilAr} فله إعادة ${held.ar}.`.trim()),
      `${fileHref(wsOf(st, s.exporter), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`, { mail: "decision" });
  }
  // released to the importer itself: it hears it has the documents (and the goods), on the seller's word
  if (handed?.drawee && st.orgs[s.importer])
    notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`${bank.en} released the documents to you`, `أفرج ${bank.ar} عن المستندات إليكم`)),
      b(`On ${owns(orgName(st, s.exporter).en)} instruction, ${handed.against ? `against your payment of ${inDue(st, set, handed.against)}` : "free of payment"}${refIn(ref.trim())}.${s.bankHold?.bank === a.org ? " The goods consigned to the bank are released to you with them." : ""}`,
        `بتعليمات ${orgName(st, s.exporter).ar}، ${handed.against ? `مقابل سدادكم ${inDue(st, set, handed.against)}` : "دون سداد"}${refIn(ref.trim())}.${s.bankHold?.bank === a.org ? " وأُفرج إليكم معها عن البضاعة المرسلة إلى البنك." : ""}`),
      fileHref(wsOf(st, s.importer), s.id), { mail: "decision" });
  // released to the party the seller named: the importer hears the documents (and the goods) went elsewhere
  else if (handed && st.orgs[s.importer])
    notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`${bank.en} released the documents to another party`, `أفرج ${bank.ar} عن المستندات لطرف آخر`)),
      b(`On ${owns(orgName(st, s.exporter).en)} instruction, to ${handed.to}${refIn(ref.trim())}. The collection with you has ended${s.bankHold?.bank === a.org ? ", and the goods consigned to the bank went with them" : ""}.`, `بتعليمات ${orgName(st, s.exporter).ar}، إلى ${handed.to}${refIn(ref.trim())}. انتهى التحصيل معكم${s.bankHold?.bank === a.org ? "، وذهبت معها البضاعة المرسلة إلى البنك" : ""}.`),
      fileHref(wsOf(st, s.importer), s.id), { mail: "decision" });
  // under a credit, the applicant hears what it is asked at once, with the facts: settle what complies, or answer the
  // refusal while the bank holds the documents for it (UCP 600 Art. 7, 16(b))
  const applicant = s.payment === "lc" && set.to === s.bank && (kind === "complying" || kind === "discrepant") && !!st.orgs[s.importer];
  if (applicant) {
    const href = `${fileHref(wsOf(st, s.importer), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`;
    // (taken up after a refusal, on the applicant's waiver, the documents stay discrepant: UCP 600 Art. 16(b))
    const waived = kind === "complying" && !!set.acts?.some((x) => x.kind === "discrepant");
    if (kind === "complying") notify(st, wsOf(st, s.importer), s.importer, waived ? fileTitle(s, b(`${bank.en} took up the documents on your waiver`, `قبل ${bank.ar} المستندات بناءً على تنازلكم`)) : fileTitle(s, b(`${bank.en} accepted the documents as complying`, `قبل ${bank.ar} المستندات مطابقةً`)),
      (() => { const said = ref.trim() ? b(`Reference ${ref.trim()}. `, `المرجع ${ref.trim()}. `) : b("", ""), fin = s.financing?.answer?.granted ? s.financing.kind : undefined;
        // (financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now)
        const next = fin === "trust_receipt" ? b("It sends you its trust receipt, and releases the documents to you once you have signed it.", "ويرسل إليكم إيصال الأمانة، ويفرج عن المستندات إليكم بعد توقيعكم عليه.")
          : fin === "murabaha" ? b("It sends you its Murabaha contract, and releases the documents to you once you have agreed the sale.", "ويرسل إليكم عقد المرابحة، ويفرج عن المستندات إليكم بعد موافقتكم على البيع.")
          : b("It sends you its request for payment, and releases the documents to you once you have settled.", "ويرسل إليكم طلب السداد، ويفرج عن المستندات إليكم بعد التسوية.");
        return b(`${said.en}${next.en}`, `${said.ar}${next.ar}`); })(), href, { mail: "decision" });
    else notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`${bank.en} refused the documents`, `رفض ${bank.ar} المستندات`)),
      b([note.trim().replace(/[.\s]+$/, ""), extra.disposal ? DISPOSAL[extra.disposal].en : "", ref.trim() ? `Reference ${ref.trim()}` : "", ["holding", "waiver"].includes(extra.disposal ?? "") ? "Tell your bank whether you waive the discrepancies" : ""].filter(Boolean).map((x) => `${x}.`).join(" "),
        [note.trim().replace(/[.\s]+$/, ""), extra.disposal ? DISPOSAL[extra.disposal].ar : "", ref.trim() ? `المرجع ${ref.trim()}` : "", ["holding", "waiver"].includes(extra.disposal ?? "") ? "أبلغوا بنككم إن كنتم تتنازلون عن أوجه عدم المطابقة" : ""].filter(Boolean).map((x) => `${x}.`).join(" ")),
      href, { mail: "presented" });
  }
  // the seller and the buyer each hear it, with the bank's reference (the goods' release reaches the agent on its own),
  // and the seller's bank the documents came through, when it is on Sila
  for (const p of [...new Set([s.exporter, s.importer, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org && !(kind === "discrepant" && x === s.exporter) && !(presenting && x === s.importer) && !(unpaid && x === s.exporter) && !(applicant && x === s.importer) && !(handed && x === s.importer)))])
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en}: ${lowerFirst(actTo(what, p === s.importer ? "importer" : p === s.exporter ? "seller" : undefined).en)}`, `${bank.ar}: ${actTo(what, p === s.importer ? "importer" : p === s.exporter ? "seller" : undefined).ar}`)), b(`Set ${set.id}${ref.trim() ? ` · reference ${ref.trim()}` : ""}${also.en}${note.trim() ? ` · ${note.trim()}` : ""}`, `المجموعة ${set.id}${ref.trim() ? ` · المرجع ${ref.trim()}` : ""}${also.ar}${note.trim() ? ` · ${note.trim()}` : ""}`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, "trade", b(`Recorded on ${set.id}: ${what.en}${refIn(ref.trim())}`, `سجّل على ${set.id}: ${what.ar}${refIn(ref.trim())}`));
}

/** What the importer hears with the bank's advice: the documents, what it asks and by when; it pays through the bank. */
function adviceNotice(st: State, s: Shipment, set: BankSet, bank: Bi, again = false, corrected = false) {
  const adv = set.advice;
  if (!adv || !st.orgs[s.importer]) return;
  const da = s.payment === "cad" && s.collection === "da", lc = s.payment === "lc", seller = orgName(st, s.exporter);
  const docs = set.docs.map((id) => st.docs[id]).filter(Boolean);
  const line = adviceLine(adv, bank), total = adviceTotal(adv), rq = requestName(s), ref = adv.ref ? ` ${adv.ref}` : "";
  // (what came with it, by number, is on the file: the notice says who presented what, and what to do)
  const n = docs.length, tenor = da && s.collectionTerms?.tenor ? tenorText(s.collectionTerms.tenor) : undefined;
  const intro = lc ? b(`${bank.en} took up ${owns(seller.en)} ${n} documents and sent its ${rq.en}${ref}.`, `قبل ${bank.ar} مستندات ${seller.ar} وأرسل ${rq.ar}${ref}.`)
    : b(`${bank.en} presented ${owns(seller.en)} ${n} documents with its ${rq.en}${ref}${tenor ? `, the draft at ${tenor.en}` : ""}.`, `قدّم ${bank.ar} مستندات ${seller.ar} مع ${rq.ar}${ref}${tenor ? `، والكمبيالة لأجل ${tenor.ar}` : ""}.`);
  // (financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now)
  // (under a collection against payment, the bank pays for the documents, or buys the goods on them)
  const fin = financedBy(s) ? s.financing : undefined, fa = fin?.answer;
  const head = fin?.kind === "trust_receipt" ? lc ? fileTitle(s, b(`${bank.en} honours ${owns(seller.en)} documents under the credit: sign its trust receipt for ${total}`, `يسدّد ${bank.ar} قيمة مستندات ${seller.ar} بموجب الاعتماد: وقّعوا إيصال الأمانة بمبلغ ${total}`))
      : fileTitle(s, b(`${bank.en} pays for ${owns(seller.en)} documents: sign its trust receipt for ${total}`, `يدفع ${bank.ar} قيمة مستندات ${seller.ar}: وقّعوا إيصال الأمانة بمبلغ ${total}`))
    : fin?.kind === "murabaha" ? lc ? fileTitle(s, b(`${bank.en} honours ${owns(seller.en)} documents under the credit: agree its Murabaha sale`, `يسدّد ${bank.ar} قيمة مستندات ${seller.ar} بموجب الاعتماد: وافقوا على بيع المرابحة`))
      : fileTitle(s, b(`${bank.en} buys the goods on ${owns(seller.en)} documents: agree its Murabaha sale`, `يشتري ${bank.ar} البضاعة بمستندات ${seller.ar}: وافقوا على بيع المرابحة`))
    : lc ? fileTitle(s, b(`${bank.en} honours ${owns(seller.en)} documents under the credit: settle ${total}`, `يسدّد ${bank.ar} قيمة مستندات ${seller.ar} بموجب الاعتماد: سوّوا ${total}`))
    : da ? fileTitle(s, b(`${bank.en} asks you to accept the draft for ${total}`, `يطلب ${bank.ar} قبولكم الكمبيالة بمبلغ ${total}`))
    : fileTitle(s, b(`${bank.en} asks you to pay ${total} for ${owns(seller.en)} documents`, `يطلب ${bank.ar} سداد ${total} مقابل مستندات ${seller.ar}`));
  const by = fa?.due ? b(` by ${fmtDate(fa.due, "en")}`, ` بحلول ${fmtDate(fa.due, "ar")}`) : b("", ""), fr = fa?.ref?.trim();
  const what = fin?.kind === "trust_receipt"
    ? b(`${intro.en} It finances them with an import loan${fr ? `, reference ${fr}` : ""}. Sign the trust receipt at ${bank.en}, then mark it signed in Sila, and the bank releases the documents to you against it. You repay the loan${by.en}.`,
        `${intro.ar} ويموّلها بقرض استيراد${fr ? ` مرجعه ${fr}` : ""}. وقّعوا إيصال الأمانة لدى ${bank.ar}، ثم علّموه موقّعاً في صلة، فيفرج البنك عن المستندات إليكم مقابله. وتسدّدون القرض${by.ar}.`)
    : fin?.kind === "murabaha"
    ? b(`${intro.en} Under its Murabaha${fr ? `, reference ${fr}` : ""}, the bank buys the goods and sells them to you, payable${by.en || " later"}. Agree the sale at ${bank.en}, then mark it agreed in Sila, and the bank releases the documents to you.`,
        `${intro.ar} وبموجب مرابحته${fr ? ` ومرجعها ${fr}` : ""} يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل${by.ar}. وافقوا على البيع لدى ${bank.ar}، ثم علّموه موافقاً عليه في صلة، فيفرج البنك عن المستندات إليكم.`)
    : da
    ? b(`${intro.en} Sign your acceptance on the draft at ${bank.en}${adv.payBy ? ` by ${fmtDate(adv.payBy, "en")}` : ""}, then mark it accepted in Sila, and the bank releases the documents to you. If you won't accept it, refuse it in Sila with your reasons.`,
        `${intro.ar} وقّعوا قبولكم على الكمبيالة لدى ${bank.ar}${adv.payBy ? ` بحلول ${fmtDate(adv.payBy, "ar")}` : ""}، ثم علّموها مقبولة في صلة ليفرج البنك عن المستندات إليكم. وإن لم تقبلوها فارفضوها في صلة مع ذكر أسبابكم.`)
    : b(`${intro.en} ${line.en} Then mark it ${lc ? "settled" : "paid"} in Sila, and the bank releases the documents to you once it has the funds.${lc ? "" : " If you won't pay, refuse them in Sila with your reasons."}`,
        `${intro.ar} ${line.ar} ثم علّموه ${lc ? "مسوّى" : "مسدّداً"} في صلة، فيفرج البنك عن المستندات إليكم بعد وصول المبلغ إليه.${lc ? "" : " وإن لم تسدّدوا فارفضوها في صلة مع ذكر أسبابكم."}`);
  const lead = again ? b(`Presented again on ${owns(seller.en)} new terms. `, `قُدّمت مجدداً بشروط ${seller.ar} الجديدة. `) : corrected ? b("A new request in place of the last. ", "طلب جديد بدلاً من السابق. ") : b("", "");
  // presented as received: what didn't reach the bank as listed, which it advised to the seller (URC 522 Art. 5, 12(a))
  const short = set.short && !set.short.in ? shortList(st, s, set) : undefined;
  const lacking = short ? b(` ${bank.en} advised ${seller.en} that what it received doesn't match its instruction: ${short.en}.`, ` وأبلغ ${bank.ar} المورد ${seller.ar} أن ما وصله لا يطابق تعليماته: ${short.ar}.`) : b("", "");
  notify(st, wsOf(st, s.importer), s.importer, head, b(`${lead.en}${what.en}${lacking.en}`, `${lead.ar}${what.ar}${lacking.ar}`),
    `${fileHref(wsOf(st, s.importer), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`, { mail: "presented" });
}

/**
 * The importer's bank sends its advice: the document its own system issues (a collecting bank's advice of documents
 * arrived, URC 522 Art. 5, 6; an issuing bank's notice of the bill under the credit), uploaded as it is, with what it
 * states confirmed by the bank: its number, the amount it asks and the currency, and the day to pay or accept by. Under
 * a collection it is the presentation to the importer. A new one takes the last one's place while the importer hasn't
 * answered. The importer pays (or accepts) through the bank, never in Sila, and marks it done.
 */
export function sendAdvice(st: State, a: Actor, shipId: string, setId: string, file?: DocFile, entered?: Entered) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canSendAdvice(st, s, a, set), "not_now", "Only the importer's bank sends its request to the importer, on documents it holds for it, until it has paid", "لا يرسل الطلب إلا بنك المستورد، على مستندات يحتفظ بها له، حتى يسدّد");
  // (the request as its form holds it: its number, the amount it asks and the currency; actions.ts formStated, D591)
  formStated("BANKADV", entered);
  // (the day to pay or accept by as the request prints it, past or not: a past one is flagged to the importer, never
  // refused, bank.ts payByOf; the owner, 31 October)
  need(!entered?.validUntil || !Number.isNaN(Date.parse(entered.validUntil)), "bad_day", "Give the day to pay by as a date", "أدخلوا يوم السداد تاريخاً");
  const t = now(), due = dueFrom(st, set);
  const doc = readDocument(s, "BANKADV", a.org, a.person, t, { source: "member", ...(entered ? {} : { extra: { total: set.amended?.amount ?? due?.total, currency: (due?.currency ?? s.currency ?? "USD").toUpperCase() } }) });
  applyEntered(doc, entered);
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  const old = set.advice?.doc ? st.docs[set.advice.doc] : undefined;
  if (old) { doc.supersedes = old.id; doc.version = old.version + 1; }
  st.docs[doc.id] = doc;
  s.docs.push(doc.id);
  const amount = Math.round((doc.total ?? 0) * 1000) / 1000, payBy = entered?.validUntil ?? doc.validUntil;
  set.advice = { doc: doc.id, ...(doc.number ? { ref: doc.number } : {}), amount, currency: (doc.currency ?? "").toUpperCase(), ...(payBy ? { payBy: new Date(payBy).toISOString() } : {}), at: t, by: a.person };
  // under a collection the advice presents the documents to the importer (and again, on the seller's new terms)
  if (s.payment === "cad" && nextActs(s, set, st.bankSets).includes("presented")) return bankAct(st, a, s, set.id, "presented", doc.number ?? "");
  const bank = orgName(st, a.org);
  addEvent(s, t, b(`${bank.en} ${old ? `sent a new ${requestName(s).en}` : `sent its ${requestName(s).en}`} to ${orgName(st, s.importer).en}${refIn(doc.number)}: ${adviceTotal(set.advice)}`, `أرسل ${bank.ar} ${old ? `${requestName(s).ar} الجديد` : requestName(s).ar} إلى ${orgName(st, s.importer).ar}${refIn(doc.number)}: ${adviceTotal(set.advice)}`), bank, "banks");
  audit(st, a, "trade", b(`Sent its ${requestName(s).en} on ${set.id}${refIn(doc.number)}`, `أرسل ${requestName(s).ar} على ${set.id}${refIn(doc.number)}`));
  adviceNotice(st, s, set, bank, false, !!old);
}

/**
 * The seller records sending a set's originals to the importer's bank: by courier, itself or through its own bank (the
 * nominated or remitting bank, which forwards them). The bank has the scans to check ahead; it examines or presents the
 * originals once it records them received.
 */
export function sendSetOriginals(st: State, a: Actor, shipId: string, setId: string, courier: string, ref = "") {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canSendSetOriginals(st, s, a, set), "not_now", "Only the seller records sending the originals, until the bank has them", "لا يسجّل إرسال الأصول إلا البائع، إلى أن يتسلّمها البنك");
  need(courier.trim(), "no_courier", "Name the courier", "اذكروا شركة الشحن السريع");
  const t = now(), bank = orgName(st, set.to!), seller = orgName(st, a.org), tracking = ref.trim().slice(0, 80);
  const via = b(`by ${courier.trim()}${tracking ? `, tracking number ${tracking}` : ""}`, `عبر ${courier.trim()}${tracking ? `، رقم التتبع ${tracking}` : ""}`);
  // the ones the collecting bank advised missing or other than listed (URC 522 Art. 12(a)): sent to it now
  if (shortOwed(set)) {
    const list = shortList(st, s, set, false);
    set.short!.sent = { at: t, by: a.person, courier: courier.trim().slice(0, 80), ...(tracking ? { ref: tracking } : {}) };
    addEvent(s, t, b(`${seller.en} sent ${bank.en} the originals it advised of on set ${set.id} (${list.en}) ${via.en}`, `أرسل المورد ${seller.ar} إلى ${bank.ar} الأصول التي أبلغ عنها في المجموعة ${set.id} (${list.ar}) ${via.ar}`), nameOf(st, a), "banks");
    notify(st, wsOf(st, set.to!), set.to!, fileTitle(s, b(`${seller.en} sent the originals you advised of`, `أرسل المورد ${seller.ar} الأصول التي أبلغتم عنها`)),
      b(`Set ${set.id}: ${list.en}, ${via.en}. Record them received once they reach you.`, `المجموعة ${set.id}: ${list.ar}، ${via.ar}. سجّلوا استلامها عند وصولها.`), fileHref(wsOf(st, set.to!), s.id), { mail: "bank_act" });
    audit(st, a, wsOf(st, a.org), b(`Sent ${bank.en} the originals it advised of on ${set.id}`, `أرسل إلى ${bank.ar} الأصول التي أبلغ عنها في ${set.id}`));
    return;
  }
  // (under eUCP the paper goes beside the presentation in Sila, which the bank may examine without waiting for it; its
  // five days run from the paper's receipt: bank.ts examineBy)
  const electronic = s.payment === "lc" && eucp(st, s);
  set.originalsSent = { at: t, by: a.person, courier: courier.trim().slice(0, 80), ...(tracking ? { ref: tracking } : {}), ...(electronic ? { beside: true as const } : {}) };
  addEvent(s, t, b(`${seller.en} sent the originals of set ${set.id} to ${bank.en} ${via.en}`, `أرسل المورد ${seller.ar} أصول المجموعة ${set.id} إلى ${bank.ar} ${via.ar}`), nameOf(st, a), "banks");
  notify(st, wsOf(st, set.to!), set.to!, fileTitle(s, b(`${seller.en} sent the originals`, `أرسل المورد ${seller.ar} الأصول`)),
    electronic ? b(`Set ${set.id}, ${via.en}: paper originals beside the documents presented in Sila under eUCP. Record them received once they reach you: your five banking days to examine run from then.`, `المجموعة ${set.id}، ${via.ar}: أصول ورقية إلى جانب المستندات المقدّمة في صلة بموجب eUCP. سجّلوا استلامها عند وصولها، ومن ذلك اليوم تُحسب أيام العمل المصرفية الخمسة للفحص.`)
    : b(`Set ${set.id}, ${via.en}. Record them received once they reach you${s.payment === "lc" ? ": you examine them within five banking days of receipt" : ", then present them"}.`, `المجموعة ${set.id}، ${via.ar}. سجّلوا استلامها عند وصولها${s.payment === "lc" ? ": وتفحصونها خلال خمسة أيام عمل مصرفية من استلامها" : "، ثم قدّموها"}.`),
    fileHref(wsOf(st, set.to!), s.id), { mail: "bank_act" });
  if (st.orgs[s.importer]) notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`${seller.en} sent the originals to ${bank.en}`, `أرسل المورد ${seller.ar} الأصول إلى ${bank.ar}`)), b(`Set ${set.id}, ${via.en}.`, `المجموعة ${set.id}، ${via.ar}.`), fileHref(wsOf(st, s.importer), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Sent the originals of ${set.id} to ${bank.en}`, `أرسل أصول ${set.id} إلى ${bank.ar}`));
}

/**
 * The importer's bank records the originals received, under its own reference (the number it registers the credit's
 * bill or the collection under). Under a credit its five banking days to examine them run from now (UCP 600 Art.
 * 14(b)); under a collection it presents them to the importer (URC 522 Art. 6). Originals of a credit received after
 * the last day for presenting are kept on the file for the bank to decide (Art. 14(c), 29); through a nominated bank,
 * the presentation to that bank is what counts. A collecting bank names the documents it found missing or other than
 * the instruction lists them, which the seller hears at once (URC 522 Art. 12(a)); then it records those received, once
 * the seller sent them.
 */
export function receiveOriginals(st: State, a: Actor, shipId: string, setId: string, ref = "", short: { doc: string; how: Short }[] = []) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canReceiveOriginals(st, s, a, set), "not_now", "Only the bank the set went to records its originals received, once", "لا يسجّل استلام الأصول إلا البنك الذي أُرسلت إليه المجموعة، مرة واحدة");
  const t = now(), bank = orgName(st, a.org), yours = ref.trim().slice(0, 80);
  // the originals it advised missing or other than listed, sent since: received now
  if (shortDue(set)) {
    const list = shortList(st, s, set, false);
    set.short!.in = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    addEvent(s, t, b(`${bank.en} received the originals it advised of on set ${set.id} (${list.en})${refIn(yours)}`, `تسلّم ${bank.ar} الأصول التي أبلغ عنها في المجموعة ${set.id} (${list.ar})${refIn(yours)}`), bank, "banks");
    for (const p of [...new Set([s.exporter, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
      notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en} received the originals it advised of`, `تسلّم ${bank.ar} الأصول التي أبلغ عنها`)), b(`Set ${set.id}: ${list.en}${yours ? `, reference ${yours}` : ""}.`, `المجموعة ${set.id}: ${list.ar}${yours ? `، المرجع ${yours}` : ""}.`), fileHref(wsOf(st, p), s.id), { mail: "update" });
    audit(st, a, "trade", b(`Received the originals advised of on ${set.id}${refIn(yours)}`, `تسلّم الأصول المبلّغ عنها في ${set.id}${refIn(yours)}`));
    return;
  }
  // a collecting bank checks that the documents appear as the collection instruction lists them, and advises at once
  // any missing or other than listed (URC 522 Art. 12(a)); under a credit, a document not presented is the bank's to
  // raise when it examines the presentation (UCP 600 Art. 14, 16)
  const listed = [...new Map(short.map((x) => [x.doc, x])).values()];
  need(!listed.length || s.payment === "cad", "not_collection", "Under a credit, raise a document not presented when you examine the documents", "في الاعتماد المستندي، اذكروا المستند غير المقدَّم عند فحص المستندات");
  need(listed.every((x) => set.docs.includes(x.doc) && SHORTS.includes(x.how)), "bad_short", "Name documents of this set, each missing or other than listed", "اختاروا مستندات من هذه المجموعة، كلٌّ منها ناقص أو غير ما تذكره التعليمات");
  need(listed.filter((x) => x.how === "missing").length < set.docs.length, "nothing_received", "None of the documents reached you: record them received once they do", "لم يصلكم أيٌّ من المستندات: سجّلوا استلامها عند وصولها");
  const advise = () => {
    if (!listed.length) return;
    set.short = { docs: listed, at: t, by: a.person };
    const list = shortList(st, s, set);
    addEvent(s, t, b(`${bank.en} advised ${orgName(st, s.exporter).en} of documents not as the collection instruction lists them: ${list.en}`, `أبلغ ${bank.ar} ${orgName(st, s.exporter).ar} بمستندات لم ترد كما تذكرها تعليمات التحصيل: ${list.ar}`), bank, "banks");
    // the advice goes to whoever the collection came from: the seller, and its remitting bank where it is on Sila
    for (const p of [...new Set([s.exporter, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
      notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en}: documents not as listed`, `${bank.ar}: مستندات لم ترد كما في القائمة`)),
        b(`Set ${set.id}: ${list.en}. It presents the documents to ${orgName(st, s.importer).en} as it received them.${p === s.exporter ? " Send it what it lacks, and record it here." : ""}`,
          `المجموعة ${set.id}: ${list.ar}. ويقدّم المستندات إلى ${orgName(st, s.importer).ar} كما وصلته.${p === s.exporter ? " أرسلوا إليه ما ينقصه وسجّلوا ذلك هنا." : ""}`),
        `${fileHref(wsOf(st, p), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`, { mail: "correction" });
  };
  // under eUCP, paper originals sent beside the presentation in Sila: recorded as they arrive, nothing waits on them
  if (s.payment === "lc" && eucp(st, s)) {
    set.paperIn = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    addEvent(s, t, b(`${bank.en} received the paper originals of set ${set.id}${refIn(yours)}`, `تسلّم ${bank.ar} الأصول الورقية للمجموعة ${set.id}${refIn(yours)}`), bank, "banks");
    audit(st, a, "trade", b(`Received the paper originals of ${set.id}${refIn(yours)}`, `تسلّم الأصول الورقية للمجموعة ${set.id}${refIn(yours)}`));
    return;
  }
  // with an eBL, the paper certificates reach the bank apart from it: the set counts as received once the eBL has too
  const title = s.docs.map((d) => st.docs[d]?.ebl).find((e) => !!e);
  if (title && !title.steps.some((x) => x.to === a.org)) {
    set.paperIn = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    // (named, a bill of exchange among them: the owner, 6 November)
    const paper = certsToBank(st, s, set.docs), named = paper.some((d) => st.docs[d]?.type === "BOE") ? originalsWhat(s, { bills: false, certs: paper.map((d) => st.docs[d].type) }) : undefined;
    addEvent(s, t, named ? b(`${bank.en} received ${named.en} of set ${set.id}${refIn(yours)}; the documents count as received once the eBL reaches it`, `تسلّم ${bank.ar} ${named.ar} للمجموعة ${set.id}${refIn(yours)}؛ وتُعدّ المستندات مستلمة حين يصله سند الشحن الإلكتروني`)
      : b(`${bank.en} received the original certificates of set ${set.id}${refIn(yours)}; the documents count as received once the eBL reaches it`, `تسلّم ${bank.ar} أصول الشهادات للمجموعة ${set.id}${refIn(yours)}؛ وتُعدّ المستندات مستلمة حين تصله سند الشحن الإلكتروني`), bank, "banks");
    advise();
    audit(st, a, "trade", named ? b(`Received ${named.en} of ${set.id}${refIn(yours)}`, `تسلّم ${named.ar} للمجموعة ${set.id}${refIn(yours)}`) : b(`Received the original certificates of ${set.id}${refIn(yours)}`, `تسلّم أصول الشهادات للمجموعة ${set.id}${refIn(yours)}`));
    return;
  }
  set.received = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
  const by = s.payment === "lc" ? presentBy(st, s) : undefined;
  if (by && !set.through && kwDay(t) > kwDay(by))
    goneAhead(st, s, a, "bank:received", [flag("received_late", `Received after ${fmtDate(by, "en")}, the last day for presenting under the credit`, `استُلمت بعد ${fmtDate(by, "ar")}، آخر يوم للتقديم بموجب الاعتماد`)], "banks");
  addEvent(s, t, b(`${bank.en} received the originals of set ${set.id}${refIn(yours)}`, `تسلّم ${bank.ar} أصول المجموعة ${set.id}${refIn(yours)}`), bank, "banks");
  advise();
  // (the importer reads that they are presented to it)
  const then = (p: string) => s.payment === "lc" ? b("It examines them.", "ويفحصها.")
    : p === s.importer ? b("It presents them to you.", "ويقدّمها إليكم.") : b(`It presents them to ${orgName(st, s.importer).en}.`, `ويقدّمها إلى ${orgName(st, s.importer).ar}.`);
  // (the seller, and its bank, hear of documents not as listed in the advice above, which says it all)
  for (const p of [...new Set([s.exporter, s.importer, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org && !(listed.length && (x === s.exporter || x === set.via))))])
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en} received the originals`, `تسلّم ${bank.ar} الأصول`)), b(`Set ${set.id}${yours ? `, reference ${yours}` : ""}. ${then(p).en}`, `المجموعة ${set.id}${yours ? `، المرجع ${yours}` : ""}. ${then(p).ar}`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, "trade", b(`Received the originals of ${set.id}${refIn(yours)}`, `تسلّم أصول ${set.id}${refIn(yours)}`));
}

/**
 * The seller answers an amendment to the credit: accepted, it binds it and the credit's documents follow it; rejected,
 * the credit stands as before (UCP 600, Art. 10). The bank and the buyer hear it.
 */
export function answerAmendment(st: State, a: Actor, shipId: string, docId: string, accept: boolean) {
  const s = ship(st, shipId);
  need(canAnswerAmendment(st, s, a, docId), "not_now", "Only the credit's beneficiary answers an amendment still open", "لا يجيب على التعديل المفتوح إلا المستفيد من الاعتماد");
  const d = st.docs[docId], am = d.amendment!;
  d.amendment = { ...am, state: accept ? "accepted" : "rejected", at: now(), by: a.person };
  const said = accept ? b("accepted", "قبلت") : b("rejected", "رفضت");
  addEvent(s, now(), b(`${orgName(st, a.org).en} ${said.en} amendment ${am.no} to letter of credit ${d.number}`, `${said.ar} ${orgName(st, a.org).ar} التعديل ${am.no} على الاعتماد ${d.number}`), nameOf(st, a), "banks");
  if (accept) { recheck(st, s); applyCredit(st, s); }
  // the issuing bank and the applicant, and the bank that advised it to the beneficiary (UCP 600, Art. 9(d), 10(c))
  for (const p of [...new Set([d.submittedBy, s.importer, ...(s.sellerBank ? [s.sellerBank] : [])])].filter((x) => !!st.orgs[x]))
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${orgName(st, a.org).en} ${said.en} amendment ${am.no}`, `${said.ar} ${orgName(st, a.org).ar} التعديل ${am.no}`)), b(`Letter of credit ${d.number}`, `الاعتماد ${d.number}`), fileHref(wsOf(st, p), s.id), { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`${accept ? "Accepted" : "Rejected"} amendment ${am.no} on ${s.id}`, `${said.ar} التعديل ${am.no} في ${s.id}`));
}

/**
 * The applicant answers its bank's refusal, signed: it waives the discrepancies, or it doesn't. The bank sees the answer
 * on the set; whether it takes up the documents stays its own decision (UCP 600, Art. 16 (b)).
 */
export function answerWaiver(st: State, a: Actor, shipId: string, setId: string, waive: boolean) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  const disposal = set.acts?.at(-1)?.disposal;
  need(a.org !== s.importer || set.acts?.at(-1)?.kind !== "discrepant" || set.waiver || ["holding", "waiver"].includes(disposal ?? ""), "not_held", `${orgName(st, set.to ?? "").en} isn't holding the documents for your waiver: ${lowerFirst(DISPOSAL[disposal ?? "returning"].en)}`, `لا يحتفظ ${orgName(st, set.to ?? "").ar} بالمستندات لتنازلكم: ${DISPOSAL[disposal ?? "returning"].ar}`);
  need(canAnswerWaiver(st, s, a, set), "not_now", "Only the applicant answers its bank's refusal, once", "لا يجيب على رفض البنك إلا طالب الاعتماد، مرة واحدة");
  set.waiver = { waive, at: now(), by: a.person };
  const bank = orgName(st, set.to!);
  addEvent(s, now(), b(waive ? `${orgName(st, a.org).en} waives the discrepancies on set ${set.id}; ${bank.en} decides whether to take up the documents` : `${orgName(st, a.org).en} doesn't waive the discrepancies on set ${set.id}`,
    waive ? `يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة في المجموعة ${set.id}، ويقرّر ${bank.ar} قبول المستندات` : `لا يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة في المجموعة ${set.id}`), nameOf(st, a), "applicant");
  notify(st, wsOf(st, set.to!), set.to!, fileTitle(s, b(waive ? `${orgName(st, a.org).en} waives the discrepancies` : `${orgName(st, a.org).en} doesn't waive the discrepancies`, waive ? `يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة` : `لا يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة`)),
    b(`Set ${set.id}. Take up the documents or return them, under your reference.`, `المجموعة ${set.id}. اقبلوا المستندات أو أعيدوها، بمرجعكم.`), fileHref(wsOf(st, set.to!), s.id), { mail: "bank_act" });
  // the presenter hears it: its documents are taken up or come back, or it presents corrected ones
  if (st.orgs[s.exporter]) notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(waive ? `${orgName(st, a.org).en} waives the discrepancies` : `${orgName(st, a.org).en} doesn't waive the discrepancies`, waive ? `يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة` : `لا يتنازل المستورد ${orgName(st, a.org).ar} عن أوجه عدم المطابقة`)),
    waive ? b(`${bank.en} decides whether to take up the documents.`, `يقرّر ${bank.ar} قبول المستندات.`) : b(`${bank.en} decides what it does with the documents. You may present corrected documents while the credit allows.`, `يقرّر ${bank.ar} ما يفعله بالمستندات، ويمكنكم تقديم مستندات مصحّحة ما دام الاعتماد يسمح.`), fileHref(wsOf(st, s.exporter), s.id), { mail: "decision" });
  audit(st, a, "trade", b(`Answered the refusal of ${set.id}: ${waive ? "waived" : "not waived"}`, `أجاب على رفض ${set.id}: ${waive ? "تنازل" : "لم يتنازل"}`));
}

/**
 * Paid in advance, the importer says it has paid, recorded on the day it says so (no day of its own: when the money left
 * is its bank's MT103's to state, not Sila's to ask; the owner, 6 November). It pays at its bank, outside Sila: its bank's
 * transfer confirmation (MT103) is worth having and Sila goes on asking for it, but the sale never waits on a document for
 * money already sent (the owner, 1 November). Its word is recorded as its own, with no figure, and the seller confirms
 * what reached its account as it always did.
 */
/** The importer's word that the invoice's prices differ from its seller's proforma by agreement: the check against the
 * proforma passes on it, for the invoices it weighed (a corrected invoice is weighed again). Never customs' to read. */
export function confirmPriceChange(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canConfirmPriceChange(st, s, a), "not_now", "Only the importer confirms a price change it agreed with its seller, while the invoice's prices differ from the proforma's",
    "لا يؤكد تغيير السعر المتفق عليه إلا المستورد، ما دامت أسعار الفاتورة تختلف عن الفاتورة المبدئية");
  const c = priceDecision(s)!;
  s.priceAgreed = { at: now(), by: a.person, invoices: [...c.docs] };
  addEvent(s, now(), b(`Confirmed the invoice's prices were agreed with ${orgName(st, s.exporter).en}`, `أكّد أن أسعار الفاتورة متفق عليها مع ${orgName(st, s.exporter).ar}`), nameOf(st, a), "applicant");
  recheck(st, s);
}

export function markPaid(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canMarkPaid(st, s, a), "not_now",
    "Only the buyer says it has paid, once, while the seller still waits for it and its transfer confirmation is not in",
    "لا يذكر أنه دفع إلا المشتري، مرة واحدة، ما دام البائع بانتظار الدفعة ولم يصل تأكيد التحويل");
  const t = now();
  const day = t;
  s.advanceSent = { on: day, at: t, by: a.person };
  const seller = orgName(st, s.exporter), imp = orgName(st, s.importer);
  const what = b("what its proforma invoice asks", "ما تطلبه فاتورتها المبدئية");
  addEvent(s, t, b(`${imp.en} says it paid ${seller.en} ${what.en} on ${fmtDate(day, "en")}, through its bank`, `يذكر المستورد ${imp.ar} أنه دفع إلى المورد ${seller.ar} ${what.ar} في ${fmtDate(day, "ar")} عبر بنكه`), nameOf(st, a), "banks");
  notify(st, "trade", s.exporter, fileTitle(s, b(`${imp.en} says it paid`, `يذكر المستورد ${imp.ar} أنه دفع`)),
    b(`Confirm here once the money is in your account.`, `أكّدوا هنا بعد وصول المبلغ إلى حسابكم.`), `/trade/shipment/?id=${s.id}`, { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Said it paid the advance on ${s.id}`, `ذكر أنه دفع الدفعة المقدّمة في ${s.id}`));
}

/**
 * Paid in advance, the seller confirms the importer's payment reached its account, recorded on the day it says so (the
 * owner, 6 November: when it arrived is between the seller and its bank). An MT103 shows the transfer was sent, the money in its account is what it
 * ships on: from now it is asked for all it owes, and the importer's forwarder for its transport document. The proforma
 * and the transfer confirmation, where they never came in through Sila, are no longer asked for: the money arrived.
 *
 * That is all Sila asks of the money: no figure (the owner, 1 November), and no word on whether more is still owed
 * (5 November). A sale paid in part is the parties' own business: the seller passes its title when it is satisfied.
 */
export function confirmPayment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canConfirmPayment(st, s, a), "not_now", "Only the seller confirms the payment reached it, once, while the file waits for it", "لا يؤكّد وصول الدفعة إلا البائع، مرة واحدة، ما دام الملف بانتظارها");
  const t = now();
  const day = t;
  s.advanceReceived = { on: day, at: t, by: a.person };
  const seller = orgName(st, s.exporter), imp = orgName(st, s.importer), sila = b("Sila", "صلة");
  const settle = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE");
  const ref = settle?.doc ? st.docs[settle.doc]?.number : undefined;
  addEvent(s, t, b(`${seller.en} confirmed ${owns(imp.en)} payment${ref ? ` (transfer ${ref})` : ""} reached its account on ${fmtDate(day, "en")}`, `أكّد المورد ${seller.ar} وصول دفعة ${imp.ar}${ref ? ` (التحويل ${ref})` : ""} إلى حسابه في ${fmtDate(day, "ar")}`), nameOf(st, a), "banks");
  const gone = s.checklist.filter((i) => (i.rule === "P-PROFORMA" || i.rule === "P-SETTLE") && isOpen(i) && !i.doc);
  if (gone.length) {
    s.checklist = s.checklist.filter((i) => !gone.includes(i));
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !gone.some((i) => i.key === k));
    addEvent(s, t, b(`The payment arrived, so these are no longer asked for: ${listIn(gone.map((i) => lowerFirst(i.label.en)), "en", { and: false })}`, `وصلت الدفعة، فلم يعد مطلوباً: ${listIn(gone.map((i) => i.label.ar), "ar", { and: false })}`), sila, "banks");
  }
  // the seller makes and ships now: asked for all it owes (it acted itself, so its request is enough)
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i)).map((i) => i.key);
  askOwner(st, s, s.exporter, owed, s.importer);
  // the importer's forwarder books the carriage now, and issues its transport document (its freight invoice follows the loading)
  askForwarder(st, s);
  notify(st, "trade", s.importer, fileTitle(s, b(`${seller.en} confirmed your payment arrived`, `أكّد المورد ${seller.ar} وصول دفعتكم`)),
    b(`It makes and ships the goods now, and sends its shipping documents into the file.`, `يجهّز البضاعة ويشحنها الآن، ويرسل مستندات الشحن إلى الملف.`), `/trade/shipment/?id=${s.id}`, { mail: "update" });
  audit(st, a, wsOf(st, a.org), b(`Confirmed the payment on ${s.id} reached its account`, `أكّد وصول الدفعة في ${s.id} إلى حسابه`));
}

/** The file's transport document by name: the bill of lading (or sea waybill), the air waybill, the consignment note. */
const transportName = (s: Shipment): Bi => docOn(s, transportRow(s)?.type ?? transportRowType(s));

/**
 * The credit's bank declines the applicant's request to amend it, with its reference and reason: the credit stands as
 * issued (amending it is the bank's decision, UCP 600 Art. 10(a)). The applicant hears it.
 */
export function declineAmendment(st: State, a: Actor, shipId: string, key: string, ref: string, reason: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && canDeclineAmendment(st, s, a, it), "not_now", "Only the credit's bank declines an amendment asked of it", "لا يعتذر عن التعديل المطلوب إلا بنك الاعتماد");
  need(reason.trim(), "no_reason", "Give your reason", "أدخلوا سببكم");
  const asked = it.amendAsked!;
  it.amendAsked = undefined;
  const bank = orgName(st, a.org), why = reason.trim().slice(0, 1000).replace(/[.\s]+$/, "");
  addEvent(s, now(), b(`${bank.en} declined the amendment asked to the letter of credit${refIn(ref.trim())}: ${why}`, `اعتذر ${bank.ar} عن التعديل المطلوب على الاعتماد المستندي${refIn(ref.trim())}: ${why}`), nameOf(st, a), "applicant");
  notify(st, "trade", s.importer, fileTitle(s, b(`${bank.en} declined the amendment to the letter of credit`, `اعتذر ${bank.ar} عن تعديل الاعتماد المستندي`)),
    b(`You asked: ${asked.reason.en.replace(/[.\s]+$/, "")}. ${ref.trim() ? `Reference ${ref.trim()}: ` : ""}${why}. The credit stands as issued.`, `طلبتم: ${asked.reason.ar.replace(/[.\s]+$/, "")}. ${ref.trim() ? `المرجع ${ref.trim()}: ` : ""}${why}. ويبقى الاعتماد كما صدر.`), `/trade/shipment/?id=${s.id}`, { mail: "decision" });
  audit(st, a, wsOf(st, a.org), b(`Declined the amendment asked on ${s.id}${refIn(ref.trim())}`, `اعتذر عن التعديل المطلوب في ${s.id}${refIn(ref.trim())}`));
}

/**
 * The seller's collection instruction (URC 522 Art. 4): where the proceeds go, who bears the charges, whether the draft
 * is protested and what the bank does with documents that go unpaid, and under D/A the draft's tenor. Its documents go
 * for collection with it; the collecting bank and the importer see it.
 */
export function setCollectionTerms(st: State, a: Actor, shipId: string, terms: { account: string; remitting?: string; charges: "drawee" | "drawer"; protest: boolean; onUnpaid: CollectionInstruction; tenor?: { days: number; from: "sight" | "bl" }; other?: string }) {
  const s = ship(st, shipId);
  need(s.payment === "cad" && actsAsSeller(st, s, a), "not_seller", "Only the seller gives its collection instruction", "لا يعطي تعليمات التحصيل إلا البائع");
  need(!proformaPending(s), "wait_for_proforma", "Send your proforma invoice first: the collection instruction goes with your shipping documents, once the deal stands", "أرسلوا فاتورتكم المبدئية أولاً: تُرسل تعليمات التحصيل مع مستندات الشحن بعد إتمام الصفقة");
  need(!!s.bank, "no_bank", `The collection instruction names the collecting bank: ${st.orgs[s.importer]?.name ?? "the importer"} names it first`, `تسمّي تعليمات التحصيل البنك المحصِّل: تسمّيه ${st.orgs[s.importer]?.name ?? "المستورد"} أولاً`);
  need(canSetCollectionTerms(st, s, a), "not_now", "Only the seller gives its collection instruction, before its documents go for collection", "لا يعطي تعليمات التحصيل إلا البائع، قبل إرسال مستنداته للتحصيل");
  const account = terms.account.trim().slice(0, 80);
  need(account, "no_account", "Give the account the proceeds are paid to", "أدخلوا الحساب الذي تُحوّل إليه الحصيلة");
  // the proceeds go to an account Sila verified for the seller when it has any: named among them, never typed, from a
  // link least of all (the owner, 3 November); it is then the file's account
  const verified = verifiedAccounts(st.orgs[s.exporter]);
  need(!verified.length || verified.some((x) => plainAccount(x.iban) === plainAccount(account)), "not_verified_account", "The proceeds go to one of the accounts Sila verified for you: name it", "تُحوَّل الحصيلة إلى أحد الحسابات التي وثّقتها صلة لكم: سمّوه");
  if (verified.length) s.sellerAccount = plainAccount(account);
  need(["drawee", "drawer"].includes(terms.charges) && ["hold", "return", "protest"].includes(terms.onUnpaid), "bad_terms", "Choose who bears the charges and what the bank does if it isn't paid", "اختاروا من يتحمّل الرسوم وما يفعله البنك إن لم تُسدَّد");
  const da = s.collection === "da", days = terms.tenor?.days;
  need(!da || (Number.isInteger(days) && days! >= 1 && days! <= 360 && ["sight", "bl"].includes(terms.tenor!.from)), "no_tenor", "Give the draft's tenor: 1 to 360 days, after sight or after the transport document's date", "أدخلوا أجل الكمبيالة: من 1 إلى 360 يوماً، من الاطلاع أو من تاريخ مستند النقل");
  const had = !!s.collectionTerms;
  s.collectionTerms = { account, ...(terms.remitting?.trim() ? { remitting: terms.remitting.trim().slice(0, 120) } : {}), charges: terms.charges, protest: !!terms.protest, onUnpaid: terms.onUnpaid,
    ...(da ? { tenor: { days: days!, from: terms.tenor!.from } } : {}), ...(terms.other?.trim() ? { other: terms.other.trim().slice(0, 500) } : {}), at: now(), by: a.person };
  addEvent(s, now(), b(`${orgName(st, a.org).en} ${had ? "changed" : "gave"} its collection instruction`, `${had ? "عدّلت" : "أعطت"} ${orgName(st, a.org).ar} تعليمات التحصيل`), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), b(`Collection instruction on ${s.id}`, `تعليمات التحصيل في ${s.id}`));
  presentWhenReady(st, s);
}

/**
 * The seller instructs the collecting bank once the importer didn't pay (or accept), or didn't pay the accepted draft at
 * maturity, as its own bank would on its behalf (URC 522 Art. 26(c)(iii)): hold the documents while the importer may
 * still pay; present them again on new terms (a reduced amount, the charges waived); release them, with goods consigned
 * to the bank, to another party it names, against payment or free of it; return them; or have the draft protested and
 * return it (Art. 24). After a dishonoured draft, only the draft is left to hold or return. The bank acts on it, and
 * records what it did under its reference.
 */
export function instructCollection(st: State, a: Actor, shipId: string, setId: string, kind: UnpaidInstruction, note = "", terms: { amount?: number; waiveCharges?: boolean; to?: string; against?: number; drawee?: boolean } = {}) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canInstructCollection(st, s, a, set), "not_now", "Only the seller instructs its collecting bank, once the collection went unpaid", "لا يعطي التعليمات للبنك المحصّل إلا البائع، بعد عدم السداد");
  need(["hold", "return", "protest", "amend", "deliver"].includes(kind), "bad_kind", "Choose what the bank does", "اختاروا ما يفعله البنك");
  const advice = unpaidAdvice(set)!, dishonoured = advice.kind === "dishonoured";
  need(!dishonoured || ["hold", "return", "protest"].includes(kind), "documents_released", "The documents went to the importer against its acceptance: hold the draft, or have it returned", "أُفرج عن المستندات للمستورد مقابل قبوله: احتفظوا بالكمبيالة أو اطلبوا إعادتها");
  // a draft to protest: one in the documents, or the accepted one
  need(kind !== "protest" || dishonoured || set.docs.some((id) => st.docs[id]?.type === "BOE"), "no_draft", "There is no draft in these documents to protest", "لا كمبيالة في هذه المستندات للاحتجاج عليها");
  const full = dueFrom(st, set);
  const amount = kind === "amend" && terms.amount !== undefined ? Math.round(terms.amount * 100) / 100 : undefined;
  if (kind === "amend") {
    need(amount !== undefined || !!terms.waiveCharges, "no_terms", "Give the new amount, or waive the charges", "أدخلوا المبلغ الجديد، أو تنازلوا عن الرسوم");
    need(amount === undefined || (amount > 0 && (full?.total === undefined || amount <= full.total)), "bad_amount", "The new amount is more than nothing, and not more than the documents ask", "المبلغ الجديد أكبر من صفر ولا يزيد على ما تطلبه المستندات");
    need(!terms.waiveCharges || s.collectionTerms?.charges === "drawee", "not_charges", "The collection charges are yours already", "رسوم التحصيل عليكم أصلاً");
  }
  // released to the importer itself, the drawee: it is named as the file names it
  const drawee = kind === "deliver" && !!terms.drawee;
  const to = drawee ? orgName(st, s.importer).en : kind === "deliver" ? (terms.to ?? "").trim().slice(0, 200) : "", against = kind === "deliver" && terms.against ? Math.round(terms.against * 100) / 100 : undefined;
  need(kind !== "deliver" || to, "no_party", "Name the party the bank releases them to", "سمّوا الطرف الذي يفرج البنك عنها إليه");
  need(against === undefined || against > 0, "bad_amount", "Give the amount it pays, or leave it free of payment", "أدخلوا المبلغ الذي يسدّده، أو اتركوه دون سداد");
  const t = now();
  set.instruction = { kind, at: t, by: a.person, after: set.acts?.length ?? 0, ...(note.trim() ? { note: note.trim().slice(0, 1000) } : {}), ...(amount !== undefined ? { amount } : {}), ...(kind === "amend" && terms.waiveCharges ? { waiveCharges: true } : {}),
    ...(kind === "deliver" ? { to, ...(against !== undefined ? { against } : {}), ...(drawee ? { drawee: true as const } : {}) } : {}) };
  if (kind === "amend") set.amended = { ...(amount !== undefined ? { amount } : {}), ...(terms.waiveCharges ? { waiveCharges: true } : {}), at: t, by: a.person };
  const what = instructionWhat(st, s, set, set.instruction);
  const seller = orgName(st, a.org), bank = orgName(st, set.to!);
  addEvent(s, t, b(`${seller.en} instructed ${bank.en} to ${what.en}${note.trim() ? `: ${note.trim()}` : ""}`, `طلب المورد ${seller.ar} من ${bank.ar} ${what.ar}${note.trim() ? `: ${note.trim()}` : ""}`), nameOf(st, a), "banks");
  notify(st, wsOf(st, set.to!), set.to!, fileTitle(s, b(`${seller.en}: ${what.en}`, `${seller.ar}: ${what.ar}`)), b(`Set ${set.id}.${note.trim() ? ` ${note.trim()}` : ""} Act on it and record what you do, under your reference.`, `المجموعة ${set.id}.${note.trim() ? ` ${note.trim()}` : ""} تصرّفوا وفقها وسجّلوا ما تفعلونه بمرجعكم.`), fileHref(wsOf(st, set.to!), s.id), { mail: "bank_act" });
  audit(st, a, wsOf(st, a.org), b(`Instructed ${bank.en} on ${set.id}: ${what.en}`, `أعطى ${bank.ar} تعليمات على ${set.id}: ${what.ar}`));
}

/**
 * The importer records what it did at its bank on what the bank asks of it: under a collection, it paid there (against
 * acceptance, signed its acceptance on the draft there; URC 522 Art. 6, 7), and the accepted draft when it falls due;
 * under a credit whose documents comply, it settled with the bank that honoured them (UCP 600 Art. 7, 13). Payment is
 * made at the bank, never in Sila: the importer gives the day it paid and its own reference, and the bank confirms it,
 * releasing the documents, as its own act under its reference.
 */
export function honourCollection(st: State, a: Actor, shipId: string, setId: string, on = "", ref = "") {
  answerPresentation(st, a, shipId, setId, true, "", on, ref);
}

/**
 * The importer's bank isn't on Sila: it releases the documents in its own system, against payment or acceptance of a
 * collection (URC 522 Art. 7) or once the importer settled under the credit, and hands them over (the bill of lading
 * endorsed, its release letter). The importer records that release here under the bank's reference, and the day it
 * came: its broker declares from the documents. The release is the bank's decision; Sila keeps it as the importer
 * states it, with the bank's own reference.
 */
export function recordBankRelease(st: State, a: Actor, shipId: string, ref: string, on = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canRecordBankReleaseFromNotice(st, s, a), "not_now", "Only the importer records its bank's release of the documents, once, while they are with it", "لا يسجّل إفراج البنك عن المستندات إلا المستورد، مرة واحدة، ما دامت لديه");
  const theirs = ref.trim().slice(0, 80), t = now();
  need(theirs, "no_ref", "Give the bank's reference for the release", "أدخلوا مرجع البنك للإفراج");
  need(saleBeforeRelease(s), "sale_first", `Record ${owns(orgName(st, s.bank).en)} Murabaha sale of the goods to you first: it releases them once sold`, `سجّلوا أولاً بيع ${orgName(st, s.bank).ar} البضاعة إليكم مرابحةً: يُفرج عنها بعد بيعها`);
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= kwDay(s.createdAt)), "bad_day", `Give the day the bank released them: from ${fmtDate(s.createdAt, "en")} to today`, `أدخلوا يوم إفراج البنك عنها: من ${fmtDate(s.createdAt, "ar")} إلى اليوم`);
  const day = on ? new Date(on).toISOString() : t;
  s.bankRelease = { bank: s.bank!, ref: theirs, on: day, at: t, by: a.person };
  const imp = orgName(st, a.org), bank = orgName(st, s.bank);
  addEvent(s, t, b(`${imp.en} recorded that ${bank.en} released the documents to it on ${fmtDate(day, "en")}${refIn(theirs)}`, `سجّل المستورد ${imp.ar} أن ${bank.ar} أفرج له عن المستندات في ${fmtDate(day, "ar")}${refIn(theirs)}`), nameOf(st, a), "banks");
  audit(st, a, "trade", b(`Recorded the release of the documents by ${bank.en} on ${s.id}${refIn(theirs)}`, `سجّل إفراج ${bank.ar} عن المستندات في ${s.id}${refIn(theirs)}`));
  // the importer has the documents now: its broker declares from them
  tellBrokerIfReady(st, s, s.bank);
}

/**
 * The goods arrived before the original bills of lading, still with the importer's bank: the bank issued its shipping
 * guarantee to the carrier, indemnifying it for delivering without an original, and the shipping agent issues the
 * delivery order against it. The importer records it under the bank's reference, and the day the bank issued it. Under
 * a credit, banks issue one against the applicant's undertaking to take up the documents whatever their discrepancies:
 * that stays between the importer and its bank.
 */
export function recordGuarantee(st: State, a: Actor, shipId: string, ref: string, on = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canRecordGuarantee(st, s, a), "not_now", "Only the importer records its bank's shipping guarantee, once, while the original bills are with the bank and the delivery order is still to come", "لا يسجّل الضمان الملاحي إلا المستورد، مرة واحدة، ما دامت أصول سند الشحن لدى البنك ولم يصدر إذن التسليم بعد");
  const theirs = ref.trim().slice(0, 80), t = now();
  need(theirs, "no_ref", "Give the bank's reference for the guarantee", "أدخلوا مرجع البنك للضمان");
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= kwDay(s.createdAt)), "bad_day", `Give the day the bank issued it: from ${fmtDate(s.createdAt, "en")} to today`, `أدخلوا يوم إصدار البنك له: من ${fmtDate(s.createdAt, "ar")} إلى اليوم`);
  const day = on ? new Date(on).toISOString() : t;
  s.guarantee = { ...(s.bank ? { bank: s.bank } : {}), ref: theirs, on: day, at: t, by: a.person };
  const imp = orgName(st, a.org), bank = s.bank ? orgName(st, s.bank) : b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`);
  const agent = s.agent ? orgName(st, s.agent) : agentOf(st, s);
  // under Murabaha the importer takes delivery as the bank's agent, the goods the bank's until it sells them (the owner, 3 November)
  const murabahaAgent = s.financing?.kind === "murabaha" && s.financing.answer?.granted && !s.financing.sold
    ? b(`. ${imp.en} takes delivery as ${owns(bank.en)} agent: the goods are the bank's until it sells them to ${imp.en}`, `. ويستلم المستورد ${imp.ar} البضاعة بصفته وكيلاً عن ${bank.ar}، وهي ملك البنك حتى يبيعها له`) : b("", "");
  addEvent(s, t, b(`${imp.en} recorded ${owns(bank.en)} shipping guarantee to the carrier, issued on ${fmtDate(day, "en")}${refIn(theirs)}: ${agent.en} issues the delivery order against it${murabahaAgent.en}`, `سجّل المستورد ${imp.ar} الضمان الملاحي من ${bank.ar} للناقل، الصادر في ${fmtDate(day, "ar")}${refIn(theirs)}: يصدر ${s.agent ? subjAr(st, s, s.agent) : agent.ar} إذن التسليم مقابله${murabahaAgent.ar}`), nameOf(st, a), "banks");
  audit(st, a, "trade", b(`Recorded ${owns(bank.en)} shipping guarantee on ${s.id}${refIn(theirs)}`, `سجّل الضمان الملاحي من ${bank.ar} في ${s.id}${refIn(theirs)}`));
  // the agent issues the delivery order against it, and the broker collects it there (the broker isn't told which bank)
  if (s.agent && st.orgs[s.agent]) notify(st, wsOf(st, s.agent), s.agent, s.bank ? fileTitle(s, b(`${bank.en} issued a shipping guarantee for ${imp.en}`, `أصدر ${bank.ar} ضماناً ملاحياً للمستورد ${imp.ar}`)) : fileTitle(s, b(`${bank.en} issued a shipping guarantee`, `أصدر ${bank.ar} ضماناً ملاحياً`)),
    b(`Guarantee ${theirs} stands in for an original bill of lading: issue the delivery order against it.`, `يقوم الضمان ${theirs} مقام أصل سند الشحن: أصدروا إذن التسليم مقابله.`), fileHref(wsOf(st, s.agent), s.id), { mail: "update" });
  if (s.broker && st.orgs[s.broker]) notify(st, "broker", s.broker, fileTitle(s, b(`${owns(imp.en)} bank issued a shipping guarantee`, `أصدر بنك ${imp.ar} ضماناً ملاحياً`)),
    b(`The delivery order is collected against it${refIn(theirs)}, without an original bill of lading.`, `يُستلم إذن التسليم مقابله${refIn(theirs)} دون أصل سند الشحن.`), fileHref("broker", s.id), { mail: "update" });
}

/**
 * Delivered against the bank's shipping guarantee: once the bank has released the original bills, one is handed to the
 * shipping agent, which gives the guarantee back to the importer in exchange. The importer records it (or the agent,
 * that it took the bill and gave the guarantee back), once. The importer then returns the guarantee to its bank.
 */
export function returnGuarantee(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReturnGuarantee(st, s, a), "not_now", "Recorded once, by the importer or the shipping agent, after the delivery order against the guarantee and once the bank has released the original bills", "يُسجَّل مرة واحدة، من المستورد أو الوكيل الملاحي، بعد إذن التسليم مقابل الضمان وبعد إفراج البنك عن أصول سند الشحن");
  const g = s.guarantee!, t = now();
  g.back = { at: t, by: a.person };
  const imp = orgName(st, s.importer), bank = g.bank ? orgName(st, g.bank) : b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`);
  const agent = s.agent ? orgName(st, s.agent) : agentOf(st, s);
  addEvent(s, t, b(`An original bill of lading was handed to ${agent.en}, which gave ${owns(bank.en)} shipping guarantee${refIn(g.ref)} back to ${imp.en}`, `سُلّم أصل سند الشحن إلى ${agent.ar}، فأعاد الضمان الملاحي${refIn(g.ref)} من ${bank.ar} إلى ${imp.ar}`), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), b(`Recorded an original bill of lading handed in against the shipping guarantee on ${s.id}${refIn(g.ref)}`, `سجّل تسليم أصل سند الشحن مقابل الضمان الملاحي في ${s.id}${refIn(g.ref)}`));
  // (the act whole in each title; the line what it was for and what follows)
  if (a.org === s.importer && s.agent && st.orgs[s.agent]) notify(st, wsOf(st, s.agent), s.agent, fileTitle(s, b(`${imp.en} handed you an original bill of lading`, `سلّمتكم ${imp.ar} أصل سند الشحن`)),
    b(`For the goods delivered against ${owns(bank.en)} shipping guarantee ${g.ref}, in exchange for the guarantee.`, `عن البضاعة المسلّمة مقابل الضمان الملاحي ${g.ref} من ${bank.ar}، واستردّت الضمان منكم.`), fileHref(wsOf(st, s.agent), s.id), { mail: "update" });
  if (a.org !== s.importer) notify(st, "trade", s.importer, fileTitle(s, b(`${agent.en} gave the shipping guarantee back to you`, `أعاد ${s.agent ? subjAr(st, s, s.agent) : agent.ar} إليكم الضمان الملاحي`)),
    b(`It took an original bill of lading for ${owns(bank.en)} guarantee ${g.ref}: return the guarantee to the bank, which cancels it.`, `تسلّم أصل سند الشحن مقابل الضمان ${g.ref} من ${bank.ar}: أعيدوه إلى البنك ليلغيه.`), fileHref("trade", s.id), { mail: "update" });
  // the bank's liability under it ends once it is back with it and cancelled (Sila e-mails no bank that hasn't joined the file)
  if (g.bank && st.orgs[g.bank] && remindable(st, s, g.bank)) notify(st, wsOf(st, g.bank), g.bank, fileTitle(s, b(`Original bill of lading handed in`, `سُلّم أصل سند الشحن`)),
    b(`${agent.en} has an original bill of lading for the goods it delivered against your shipping guarantee ${g.ref}, and gave the guarantee back to ${imp.en}, which returns it to you.`, `لدى ${agent.ar} أصل سند الشحن عن البضاعة التي سلّمها مقابل ضمانكم الملاحي ${g.ref}، وأعاد الضمان إلى ${imp.ar} لتعيده إليكم.`), fileHref(wsOf(st, g.bank), s.id), { mail: "update" });
}

/**
 * The shipping guarantee given back by the shipping agent: the importer returns it to its bank, outside Sila, and
 * records it here, once. The bank records it cancelled, its liability under it ended.
 */
export function returnGuaranteeToBank(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReturnGuaranteeToBank(st, s, a), "not_now", "Only the importer records the shipping guarantee returned to its bank, once, after the shipping agent gave it back", "لا يسجّل إعادة الضمان الملاحي إلى البنك إلا المستورد، مرة واحدة، بعد أن يعيده الوكيل الملاحي");
  const g = s.guarantee!, t = now();
  g.returned = { at: t, by: a.person };
  const imp = orgName(st, s.importer), bank = g.bank ? orgName(st, g.bank) : b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`);
  addEvent(s, t, b(`${imp.en} returned ${owns(bank.en)} shipping guarantee${refIn(g.ref)} to the bank`, `أعاد المستورد ${imp.ar} الضمان الملاحي${refIn(g.ref)} إلى ${bank.ar}`), nameOf(st, a), "banks");
  audit(st, a, "trade", b(`Recorded the shipping guarantee returned to ${bank.en} on ${s.id}${refIn(g.ref)}`, `سجّل إعادة الضمان الملاحي إلى ${bank.ar} في ${s.id}${refIn(g.ref)}`));
  if (g.bank && st.orgs[g.bank] && remindable(st, s, g.bank)) notify(st, wsOf(st, g.bank), g.bank, fileTitle(s, b(`${imp.en} returned your shipping guarantee`, `أعاد المستورد ${imp.ar} ضمانكم الملاحي`)),
    b(`Guarantee ${g.ref}: an original bill of lading was handed to ${(s.agent ? orgName(st, s.agent) : agentOf(st, s)).en} in its place. Record it cancelled.`, `الضمان ${g.ref}: سُلّم أصل من سند الشحن إلى ${(s.agent ? orgName(st, s.agent) : agentOf(st, s)).ar} بدلاً منه. سجّلوا إلغاءه.`), fileHref(wsOf(st, g.bank), s.id), { mail: "update" });
}

/**
 * The bank records its shipping guarantee cancelled, once an original bill of lading was handed in in its place and the
 * guarantee came back to it: its liability under it ends. Its own act, once; the importer hears it.
 */
export function cancelGuarantee(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canCancelGuarantee(st, s, a), "not_now", "Only the bank that issued the shipping guarantee records it cancelled, once, after an original bill of lading was handed in in its place", "لا يسجّل إلغاء الضمان الملاحي إلا البنك الذي أصدره، مرة واحدة، بعد تسليم أصل من سند الشحن بدلاً منه");
  const g = s.guarantee!, t = now();
  g.cancelled = { at: t, by: a.person };
  const bank = orgName(st, g.bank!);
  addEvent(s, t, b(`${bank.en} cancelled its shipping guarantee${refIn(g.ref)}`, `ألغى ${bank.ar} ضمانه الملاحي${refIn(g.ref)}`), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), b(`Recorded the shipping guarantee cancelled on ${s.id}${refIn(g.ref)}`, `سجّل إلغاء الضمان الملاحي في ${s.id}${refIn(g.ref)}`));
  notify(st, "trade", s.importer, fileTitle(s, b(`${bank.en} cancelled its shipping guarantee`, `ألغى ${bank.ar} ضمانه الملاحي`)),
    g.ref ? b(`Reference ${g.ref}`, `المرجع ${g.ref}`) : fileLine(s), fileHref("trade", s.id), { mail: "update" });
}

/**
 * The importer refuses the documents of a collection (or to accept the draft, or says it won't pay the accepted draft
 * when it falls due), and says why: the bank records it and passes the reasons on to the seller (URC 522 Art. 26(c)(iii)).
 * A credit's complying documents are honoured by the bank whatever the importer says: nothing to refuse there.
 */
export function refuseCollection(st: State, a: Actor, shipId: string, setId: string, reason: string) {
  answerPresentation(st, a, shipId, setId, false, reason);
}

function answerPresentation(st: State, a: Actor, shipId: string, setId: string, pay: boolean, reason: string, on = "", ref = "") {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", "There is no such document set on the file", "لا توجد هذه المجموعة في الملف");
  need(canAnswerPresentation(st, s, a, set), "not_now", "Only the importer answers its bank on the documents held for it, while they are", "لا يجيب البنك على المستندات المحفوظة لديه إلا المستورد، ما دامت محفوظة");
  const ask = importerAsk(s, set)!;
  need(pay || ask !== "settle", "complying", "The bank honours documents that comply with the credit: settle with it", "يسدّد البنك قيمة المستندات المطابقة للاعتماد: سوِّ معه");
  need(pay || reason.trim(), "no_reason", "Say why you don't pay", "اذكروا سبب عدم السداد");
  // the importer pays (or accepts) on the bank's advice, through the bank: marking it done needs the advice
  need(!pay || ask === "maturity" || !!set.advice, "no_advice", `${orgName(st, set.to!).en} hasn't sent its ${requestName(s).en} yet`, `لم يرسل ${orgName(st, set.to!).ar} ${requestName(s).ar} بعد`);
  const t = now(), asked = set.acts?.at(-1)?.at ?? set.presentedAt ?? t;
  // the day it paid (accepted, settled) at the bank: today unless it says otherwise; not before the bank asked, nor ahead
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= kwDay(asked)), "bad_day", `Give the day you did it at the bank: from ${fmtDate(asked, "en")} to today`, `أدخلوا يوم قيامكم بذلك لدى البنك: من ${fmtDate(asked, "ar")} إلى اليوم`);
  const day = on ? new Date(on).toISOString() : t, yours = ref.trim().slice(0, 80);
  const answer = { pay, at: t, by: a.person, ...(pay ? { on: day, ...(yours ? { ref: yours } : {}) } : { reason: reason.trim() }) };
  if (ask === "maturity") set.atMaturity = answer; else set.drawee = answer;
  const imp = orgName(st, a.org), seller = orgName(st, s.exporter), bank = orgName(st, set.to!), adv = set.advice?.ref ? ` ${set.advice.ref}` : "";
  const when = b(fmtDate(day, "en"), fmtDate(day, "ar")), theirs = b(yours ? `, its reference ${yours}` : "", yours ? `، مرجعها ${yours}` : "");
  const said = {
    pay: pay ? b(`${imp.en} marked ${owns(bank.en)} request${adv} as paid on ${when.en}${refIn(yours)}`, `علّم المستورد ${imp.ar} طلب ${bank.ar}${adv} مسدّداً في ${when.ar}${refIn(yours)}`) : b(`${imp.en} refuses the documents`, `يرفض المستورد ${imp.ar} المستندات`),
    accept: pay ? b(`${imp.en} marked the draft accepted at ${bank.en} on ${when.en}`, `علّم المستورد ${imp.ar} الكمبيالة مقبولة لدى ${bank.ar} في ${when.ar}`) : b(`${imp.en} refuses to accept the draft`, `يرفض المستورد ${imp.ar} قبول الكمبيالة`),
    settle: b(`${imp.en} marked ${owns(bank.en)} request${adv} as settled on ${when.en}${refIn(yours)}`, `علّم المستورد ${imp.ar} طلب ${bank.ar}${adv} مسوّى في ${when.ar}${refIn(yours)}`),
    maturity: pay ? b(`${imp.en} marked the accepted draft paid on ${when.en}${refIn(yours)}`, `علّم المستورد ${imp.ar} الكمبيالة المقبولة مسدّدة في ${when.ar}${refIn(yours)}`) : b(`${imp.en} won't pay the accepted draft when it falls due`, `لن يسدّد المستورد ${imp.ar} الكمبيالة المقبولة عند استحقاقها`),
  }[ask];
  const head = {
    pay: b(`${imp.en} marked your request${adv} as paid`, `علّم المستورد ${imp.ar} طلبكم${adv} مسدّداً`),
    accept: b(`${imp.en} marked the draft accepted`, `علّم المستورد ${imp.ar} الكمبيالة مقبولة`),
    settle: b(`${imp.en} marked your request${adv} as settled`, `علّم المستورد ${imp.ar} طلبكم${adv} مسوّى`),
    maturity: b(`${imp.en} marked the accepted draft paid`, `علّم المستورد ${imp.ar} الكمبيالة المقبولة مسدّدة`),
  }[ask];
  const then = {
    pay: b(`On ${when.en}${theirs.en}. Once the funds are with you, record the payment and release the documents.`, `في ${when.ar}${theirs.ar}. بعد وصول المبلغ إليكم سجّلوا السداد وأفرجوا عن المستندات.`),
    accept: b(`It signed its acceptance on ${when.en}. Record the acceptance with the draft's maturity date, and release the documents.`, `وقّعت قبولها في ${when.ar}. سجّلوا القبول مع تاريخ استحقاق الكمبيالة، وأفرجوا عن المستندات.`),
    settle: b(`On ${when.en}${theirs.en}. Release the documents once it has settled with you, and record it.`, `في ${when.ar}${theirs.ar}. أفرجوا عن المستندات بعد تسويتها معكم، وسجّلوا ذلك.`),
    maturity: b(`On ${when.en}${theirs.en}. Once the funds are with you, record the payment and remit the proceeds.`, `في ${when.ar}${theirs.ar}. بعد وصول المبلغ إليكم سجّلوا السداد وحوّلوا الحصيلة.`),
  }[ask];
  const unpaid = ask === "maturity" ? b("the draft as not paid at maturity", "الكمبيالة غير مسددة عند الاستحقاق") : ask === "accept" ? b("the draft as not accepted", "الكمبيالة غير مقبولة") : b("the documents as unpaid", "المستندات غير مسددة");
  addEvent(s, t, b(`${said.en}${pay ? "" : `: ${reason.trim()}`}`, `${said.ar}${pay ? "" : `: ${reason.trim()}`}`), nameOf(st, a), "banks");
  notify(st, wsOf(st, set.to!), set.to!, pay ? fileTitle(s, b(`${head.en}`, `${head.ar}`)) : fileTitle(s, b(`${said.en}`, `${said.ar}`)),
    pay ? then
      : b(`${owns(imp.en)} reason: ${reason.trim().replace(/[.\s]+$/, "")}. Record ${unpaid.en}, with your reference. ${seller.en} is then told, with this reason.`, `سبب ${imp.ar}: ${reason.trim().replace(/[.\s]+$/, "")}. سجّلوا ${unpaid.ar} بمرجعكم، فيُبلَّغ ${seller.ar} بهذا السبب.`),
    fileHref(wsOf(st, set.to!), s.id), { mail: "bank_act" });
  audit(st, a, "trade", b(`Answered its bank on ${set.id}: ${said.en}`, `أجاب بنكه على ${set.id}: ${said.ar}`));
}

/**
 * The bank asked for the credit declines to issue it, with its reference and its reason: the credit is the importer's
 * to arrange again (with this bank or another), and it hears why.
 */
export function declineCredit(st: State, a: Actor, shipId: string, ref: string, reason: string) {
  const s = ship(st, shipId);
  need(canDeclineCredit(st, s, a), "not_now", "Only the bank asked for the credit declines it, while it is open", "لا يعتذر عن الاعتماد إلا البنك المطلوب منه، ما دام مفتوحاً");
  need(reason.trim(), "no_reason", "Say why", "اذكروا السبب");
  for (const i of s.checklist) if (i.type === "LC" && i.owner === a.org && isOpen(i)) i.owner = s.importer;
  // it is no longer the file's bank: its space closes, what was sent to it is no longer its to see, and the importer
  // names the bank it applies to next (P4.3)
  const t = now();
  for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.from === s.importer && r.state === "open") { r.state = "done"; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(a.org)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  if (s.bank === a.org) s.bank = undefined;
  s.creditDeclined = { org: a.org, at: t, ref: ref.trim().slice(0, 80), reason: reason.trim().slice(0, 1000).replace(/[.\s]+$/, "") };
  const bank = orgName(st, a.org);
  addEvent(s, t, b(`${bank.en} declined to issue the letter of credit${refIn(ref.trim())}: ${reason.trim()}`, `اعتذر ${bank.ar} عن إصدار الاعتماد المستندي${refIn(ref.trim())}: ${reason.trim()}`), bank, "applicant");
  notify(st, "trade", s.importer, fileTitle(s, b(`${bank.en} declined the letter of credit`, `اعتذر ${bank.ar} عن الاعتماد المستندي`)), b(`${ref.trim() ? `Reference ${ref.trim()}: ` : ""}${reason.trim()}`, `${ref.trim() ? `المرجع ${ref.trim()}: ` : ""}${reason.trim()}`), `/trade/shipment/?id=${s.id}`, { mail: "update" });
  audit(st, a, "trade", b(`Declined the letter of credit on ${s.id}${refIn(ref.trim())}`, `اعتذر عن الاعتماد في ${s.id}${refIn(ref.trim())}`));
}

/**
 * The bank the importer named for its collection answers it, with its own reference if it gives one (URC 522, Art. 1(c)): taken on,
 * the seller's documents go to it (with the last of them, at once if they are all in); declined, with its reason, it is
 * no longer the file's bank, what was sent to it is no longer its to see, and the importer names another bank.
 */
export function answerCollection(st: State, a: Actor, shipId: string, accept: boolean, ref = "", reason = "") {
  const s = ship(st, shipId);
  need(canAnswerCollection(st, s, a), "not_now", "Only the bank named for the collection answers it, before it acts on its documents", "لا يجيب على التحصيل إلا البنك المسمّى له، قبل أن يتصرف في مستنداته");
  need(accept || reason.trim(), "no_reason", "Say why", "اذكر السبب");
  const t = now(), bank = orgName(st, a.org), r = ref.trim().slice(0, 80), why = reason.trim().slice(0, 1000).replace(/[.\s]+$/, "");
  const at = refIn(r);
  s.collecting = { org: a.org, answer: accept ? "accepted" : "declined", at: t, by: a.person, ref: r, ...(accept ? {} : { reason: why }) };
  const goods = s.bankHold?.bank === a.org && !s.bankHold.released;
  if (accept) {
    addEvent(s, t, goods ? b(`${bank.en} agreed to handle the collection${at}, and to the goods consigned to it`, `قبل ${bank.ar} التحصيل${at}، موافقاً على البضاعة المرسلة إليه`) : b(`${bank.en} agreed to handle the collection${at}`, `قبل ${bank.ar} التحصيل${at}`), bank, "banks");
    // the seller's documents go to it with the seller's collection instruction (URC 522 Art. 4): the seller gives it next
    const sel = orgName(st, s.exporter), owed = !s.collectionTerms;
    for (const p of [s.importer, s.exporter].filter((x) => !!st.orgs[x]))
      notify(st, wsOf(st, p), p, fileTitle(s, b(`${bank.en} agreed to handle the collection`, `قبل ${bank.ar} التحصيل`)),
        b(`${r ? `Reference ${r}. ` : ""}${p === s.exporter ? owed ? "Give it your collection instruction on the file: your documents go to it with it." : "Your documents go to it." : owed ? `${sel.en} gives its collection instruction next, and its documents go to the bank with it.` : `${sel.en}'s documents go to it.`}${goods ? " It agrees to the goods consigned to it, and releases them once paid." : ""}`,
          `${r ? `المرجع ${r}. ` : ""}${p === s.exporter ? owed ? "أعطوه تعليمات التحصيل في الملف: تُرسل مستنداتكم إليه معها." : "تُرسل مستنداتكم إليه." : owed ? `يعطي المورد ${sel.ar} تعليمات التحصيل تالياً، وتُرسل مستنداته إلى البنك معها.` : `تُرسل مستندات ${sel.ar} إليه.`}${goods ? " ويوافق على البضاعة المرسلة إليه، ويفرج عنها بعد السداد." : ""}`), fileHref(wsOf(st, p), s.id), { mail: "update" });
    audit(st, a, "trade", b(`Agreed to handle the collection on ${s.id}${at}`, `قبل التحصيل في ${s.id}${at}`));
    presentWhenReady(st, s);
    return;
  }
  // declined: its space closes and nothing presented to it stays with it
  for (const x of st.requests) if (x.shipment === s.id && x.to === a.org && x.from === s.importer && x.state === "open") { x.state = "done"; if (!x.until || x.until > t) x.until = t; }
  for (const x of s.releases ?? []) if (x.to.includes(a.org)) { if (!x.until || x.until > t) x.until = t; x.closed = true; }
  for (const x of st.bankSets ?? []) if (x.shipment === s.id && x.to === a.org && !x.declined) x.declined = t;
  // what it asked the importer for and hasn't come is no longer asked
  s.checklist = s.checklist.filter((i) => !(i.askedBy === a.org && isOpen(i) && !i.doc));
  s.bank = undefined;
  addEvent(s, t, b(`${bank.en} declined the collection${at}: ${why}`, `اعتذر ${bank.ar} عن التحصيل${at}: ${why}`), bank, "banks");
  notify(st, "trade", s.importer, fileTitle(s, b(`${bank.en} declined the collection`, `اعتذر ${bank.ar} عن التحصيل`)), b(`${r ? `Reference ${r}. ` : ""}Its reason: ${why}. Name another bank for it.${goods ? ` The goods are consigned to ${bank.en}: ${orgName(st, s.exporter).en} has the carrier name another consignee.` : ""}`, `${r ? `المرجع ${r}. ` : ""}سببه: ${why}. سمّوا بنكاً آخر له.${goods ? ` والبضاعة مرسلة إلى ${bank.ar}: يطلب المورد ${orgName(st, s.exporter).ar} من الناقل تسمية مرسل إليه آخر.` : ""}`), `/trade/shipment/?id=${s.id}`, { mail: "update" });
  const stray = goods ? b(` The goods are consigned to ${bank.en}, which hasn't agreed to them and need not take delivery. Have the carrier name another consignee.`, ` والبضاعة مرسلة إلى ${bank.ar} الذي لم يوافق عليها ولا يلزمه استلامها. اطلبوا من الناقل تسمية مرسل إليه آخر.`) : b("", "");
  if (st.orgs[s.exporter]) notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`${bank.en} declined the collection`, `اعتذر ${bank.ar} عن التحصيل`)), b(`Its reason: ${why}. Your documents go to the bank ${orgName(st, s.importer).en} names next.${stray.en}`, `سببه: ${why}. تذهب مستنداتكم إلى البنك الذي يسمّيه المستورد ${orgName(st, s.importer).ar} تالياً.${stray.ar}`), fileHref(wsOf(st, s.exporter), s.id), { mail: goods ? "correction" : "update" });
  // (its own record of its answer, which the file no longer shows it: its reference and its reason; manual run M9 F97)
  audit(st, a, "trade", b(`Declined the collection on ${s.id}${at}: ${why}`, `اعتذر عن التحصيل في ${s.id}${at}: ${why}`));
}

/**
 * The importer closes its bank's exchange space: what it shared is no longer the bank's to see, and what it asked the
 * bank for and hasn't come is the importer's again. A space that ran out is closed the same way.
 */
export function closeBankSpace(st: State, a: Actor, shipId: string, bank: string) {
  const s = ship(st, shipId);
  need(actsAsImporter(st, s, a), "not_importer", "Only the importer closes its bank's space", "لا يغلق مساحة البنك إلا المستورد");
  need(st.orgs[bank]?.kind === "bank", "not_a_bank", "That isn't a bank on the file", "هذا ليس بنكاً في الملف");
  // only a space the importer opened: the seller's bank keeps the link the seller gave it
  // a bank whose credit or collection runs keeps its space: what is presented to it is its own to examine and decide
  // (UCP 600, Art. 14–16); the importer instructs it, it doesn't withdraw the documents
  need(!bankAtWork(st, s, bank), "bank_at_work",
    "The bank is acting on the credit or the documents presented to it: its space stays open until it releases them", "البنك يعمل على الاعتماد أو المستندات المقدّمة إليه: تبقى مساحته مفتوحة حتى يفرج عنها");
  const spaces = st.requests.filter((r) => r.shipment === s.id && r.to === bank && r.from === s.importer && r.state === "open");
  const owed = s.checklist.filter((i) => i.owner === bank && isOpen(i));
  if (!spaces.length && !owed.length) return;
  const t = now();
  for (const r of spaces) { r.state = "done"; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(bank)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  for (const i of owed) i.owner = s.importer;
  addEvent(s, t, b(`Closed the space opened for ${orgName(st, bank).en}`, `أُغلقت المساحة المفتوحة ${arFor(orgName(st, bank).ar)}`), nameOf(st, a), "applicant");
  audit(st, a, "trade", b(`Closed ${owns(orgName(st, bank).en)} space on ${s.id}`, `أغلق مساحة ${orgName(st, bank).ar} في ${s.id}`));
}

/**
 * An importer signs a customs broker's appointment. The broker answers it (acceptAppointment, declineAppointment): until
 * then the shipments it was signed for wait for them, and the broker sees it in its requests. A brokerage that invited
 * the importer asked for it already, and an appointment in force is signed again: both take effect as signed. It runs
 * until the importer or the broker ends it: no law sets a period. One signature covers every shipment the importer gives
 * the broker (the owner, 7 November: no appointment per shipment, so an importer works with several brokers as it
 * likes); each file the broker takes holds a copy of it, the owner's authorisation for the shipment's customs procedures
 * (GCC Common Customs Law Arts. 110–111). Signed from a file (`file`), the file goes to the broker with it; one already
 * in force is chosen for a file without a signature (chooseBroker).
 */
export function appointBroker(st: State, a: Actor, broker: string, shareWithCustoms: boolean, file?: string): "active" | "requested" {
  need(appointsBroker(st, a), "not_importer", "Only a trading company appoints a customs broker", "لا يفوّض المخلّص الجمركي إلا شركة تجارية");
  need(st.orgs[broker]?.kind === "broker", "not_a_broker", "That company isn't a customs brokerage", "هذه الشركة ليست مكتب تخليص جمركي");
  // one not on Sila yet: only one this importer invited, its appointment signed now and asked of it once it is verified
  const ahead = !st.orgs[broker].member;
  need(!ahead || (!st.orgs[broker].removed && st.mandates.some((x) => x.importer === a.org && x.broker === broker && x.state !== "ended")), "not_registered", "Invite the brokerage by its e-mail first", "ادعوا مكتب التخليص ببريده أولاً");
  needPapers(st, a.org);
  const m = st.mandates.find((x) => x.importer === a.org && x.broker === broker);
  const s0 = file ? ship(st, file) : undefined;
  need(!s0 || (actsAsImporter(st, s0, a) && !s0.cancelled && !isDeclared(s0)), "not_your_file", "Sign the appointment on your own open shipment", "وقّعوا التفويض على شحنتكم المفتوحة");
  // one appointment per importer and broker; its reference made from the two companies in the demo, a new identifier in the real product
  const id = m?.id ?? (fabricating() ? `MDT-${a.org.toUpperCase()}-${broker.toUpperCase()}` : uid("MDT"));
  const inForce = m?.state === "active" || (m?.state === "pending" && m.invitedBy === broker);
  const state = inForce ? "active" as const : "requested" as const;
  // signed for one shipment under an appointment in force, the consent is that shipment's: the appointment keeps its own
  // (signed again for a file under an appointment in force: the file is given to the broker, as chooseBroker gives it,
  // and the appointment keeps its own signature)
  const again = !!s0 && m?.state === "active";
  if (m) { Object.assign(m, { state, from: m.state === "active" ? m.from : now(), ...(again ? {} : { shareWithCustoms, signed: { by: a.person, at: now() } }) }); delete m.declined; delete m.until; }
  else st.mandates.push({ id, importer: a.org, broker, state, from: now(), shareWithCustoms, signed: { by: a.person, at: now() } });
  // the answer this signature gives for the file, where it isn't on its way to customs already
  if (s0 && !s0.customs.shared) { if (shareWithCustoms) delete s0.customs.declined; else s0.customs.declined = true; }
  audit(st, a, "trade", s0 ? b(`Appointed ${orgName(st, broker).en} as customs broker for ${s0.id}`, `فوّض ${orgName(st, broker).ar} مخلّصاً جمركياً للشحنة ${s0.id}`) : b(`Appointed ${orgName(st, broker).en} as customs broker`, `فوّض ${orgName(st, broker).ar} مخلّصاً جمركياً`));
  // signed for a file that is the broker's already: it goes to customs where this signature consents
  if (inForce && s0?.broker === broker) { if (shareWithCustoms && !s0.customs.shared) shareOpened(st, s0, a); return "active"; }
  // appointed from a file, and the open files that were waiting for this brokerage: each shipment is the broker's to
  // accept or decline, under an appointment in force as under a new one, so each waits for its answer
  const files = [...new Set([file, ...st.shipments.filter((x) => x.importer === a.org && x.awaitingBroker === broker && !x.broker && !x.cancelled).map((x) => x.id)].filter((x): x is string => !!x))];
  if (inForce) {
    for (const f of files) {
      const s = ship(st, f);
      needAmend(st, s, a);
      // to customs as the file was opened to go once it had its broker, or as signed from it, where this signature consents
      if ((s.customs.shareOnAccept || (f === file && shareWithCustoms)) && shareWithCustoms && !s.customs.shared) s.customs.shareOnAccept = true;
      else delete s.customs.shareOnAccept;
      if (!(s.awaitingBroker === broker && s.brokerAskedAt)) askBroker(st, a, s, broker);
    }
    if (!files.length) notify(st, "broker", broker, b(`Appointed by ${orgName(st, a.org).en}`, `فوّضتكم ${orgName(st, a.org).ar}`), b("Client mandate signed; company papers sent", "تفويض موقّع؛ أُرسلت أوراق الشركة"), `/broker/clients/?id=${a.org}`, { mail: "appointed" });
    return "active";
  }
  const asked = files.map((f) => ship(st, f));
  for (const s of asked) {
    needAmend(st, s, a);
    need(!s.broker, "has_broker", "This shipment has its broker", "لهذه الشحنة مخلّصها");
    // signed from this file, consenting: it goes to customs once the broker accepts
    if (s.id === file && shareWithCustoms && !s.customs.shared) s.customs.shareOnAccept = true;
    if (s.awaitingBroker === broker && !s.brokerAskedAt) continue;
    s.awaitingBroker = broker;
    delete s.brokerAskedAt;
    addEvent(s, now(), ahead ? b(`Appointment of ${orgName(st, broker).en} signed: it reaches it once it registers and Sila has verified it`, `وُقّع تفويض ${orgName(st, broker).ar}: يصله بعد تسجيله وتوثيقه`)
      : b(`Sent to ${orgName(st, broker).en}, for its answer`, `أُرسلت إلى ${orgName(st, broker).ar} لينظر فيها`), nameOf(st, a));
  }
  // not on Sila yet: Sila's invitation is its news; the appointment is asked of it once it has registered and Sila
  // has verified it (settled)
  if (ahead) return "requested";
  appointmentAsked(st, a.org, broker, asked);
  return "requested";
}

/**
 * The importer gives a shipment to one of the brokers it appointed: no signature, the appointment in force covers it (the
 * owner, 7 November: an importer works with several brokers, each file with whichever it chooses). The broker accepts or
 * declines the shipment, and the file is theirs once they accept. `share`: the importer's answer on sending this file to
 * customs before arrival, where it isn't on its way already. A file with its broker goes to the other one once it accepts.
 */
export function chooseBroker(st: State, a: Actor, shipId: string, broker: string, share: boolean) {
  const s = ship(st, shipId);
  need(actsAsImporter(st, s, a), "importer_chooses", "Only the importer chooses its shipment's broker", "لا يختار مخلّصَ الشحنة إلا المستورد");
  need(!s.cancelled && !isDeclared(s), "not_your_file", "Choose the broker for your open shipment", "اختاروا المخلّص لشحنتكم المفتوحة");
  need(engaged(st, a.org, broker), "not_appointed", "Appoint the brokerage first: your appointment then covers each shipment you give them", "فوّضوا مكتب التخليص أولاً، ثم يغطّي تفويضكم كل شحنة تسلّمونها له");
  need(!st.orgs[broker]?.suspended, "broker_suspended", "This brokerage's account is suspended", "حساب مكتب التخليص هذا معلّق");
  // the importer's answer on this file, where it isn't on its way to customs already
  if (!s.customs.shared) { if (share) delete s.customs.declined; else s.customs.declined = true; }
  if (s.broker === broker) { if (share && !s.customs.shared) shareOpened(st, s, a); return; }
  needAmend(st, s, a);
  // to customs once the broker accepts, where the importer consents
  if (share && !s.customs.shared) s.customs.shareOnAccept = true; else delete s.customs.shareOnAccept;
  delete s.clearance?.named;
  if (!(s.awaitingBroker === broker && s.brokerAskedAt)) askBroker(st, a, s, broker);
  audit(st, a, "trade", b(`Chose ${orgName(st, broker).en} as customs broker for ${s.id}`, `اختار ${orgName(st, broker).ar} مخلّصاً جمركياً للشحنة ${s.id}`));
}

/** The appointment a client signed, asked of its broker: accept or decline, with the shipments that wait on it. A
 * brokerage still being verified can't answer it (its commands wait for the verification): it is asked once Sila has
 * verified it (settled), not before. */
function appointmentAsked(st: State, importer: string, broker: string, asked: Shipment[]) {
  if (awaitsVerification(st, broker)) return;
  notify(st, "broker", broker, b(`${orgName(st, importer).en} asks you to be its customs broker`, `يطلب المستورد ${orgName(st, importer).ar} أن تكونوا مخلّصه الجمركي`),
    asked.length ? b("Accept or decline in Sila. The shipment goes to you once you accept.", "اقبلوا أو اعتذروا في صلة، وتصلكم الشحنة عند قبولكم.") : b("Accept or decline in Sila. Its shipments reach you once you accept.", "اقبلوا أو اعتذروا في صلة، وتصلكم شحناتهم عند قبولكم."),
    "/broker/requests/", { mail: "appointment_asked", lines: asked.map((s) => b(`Shipment ${s.id}: ${s.goods.en} from ${orgName(st, s.exporter).en}`, `الشحنة ${s.id}: ${s.goods.ar} من ${orgName(st, s.exporter).ar}`)) });
}

/**
 * Who the importer leaves the customs clearance to: its forwarder, whatever the delivery terms; the shipping line or its
 * agent selling door delivery, by sea; or the supplier delivering under D terms. One on Sila, or named by its e-mail.
 */
function arrangerOf(st: State, a: Actor, arranging: { as: ClearanceBy; org?: string | NewParty }, f: { exporter?: string; incoterm: string; mode: Mode }) {
  need(arranging.as !== "supplier" || /^D/.test(incotermOf(f.incoterm).rule ?? ""), "supplier_delivers", "The supplier arranges the clearance under D terms, delivering to Kuwait", "يرتّب المورد التخليص بموجب شروط D، حين يسلّم البضاعة في الكويت");
  need(arranging.as !== "line" || f.mode === "sea", "line_by_sea", "A shipping line arranges the clearance of goods by sea", "يرتّب الخطُّ الملاحي تخليصَ البضاعة الواصلة بحراً");
  const arranger = arranging.as === "supplier" ? f.exporter
    : typeof arranging.org === "string" ? (nameable(st, arranging.org, arranging.as === "line" ? "carrier" : "forwarder") ? arranging.org : undefined)
    : !arranging.org?.name.trim() || !arranging.org.email.trim() ? undefined
    : arranging.as === "line" ? partyFor(st, arranging.org, "carrier") : inviteOrg(st, a, arranging.org.name.trim(), arranging.org.country, arranging.org.email.trim(), "forwarder");
  need(!!arranger && arranger !== a.org, "no_arranger", "Name who arranges the clearance: its company and e-mail", "سمّوا من يرتّب التخليص: اسم شركته وبريده");
  return arranger!;
}

/**
 * After opening, the importer leaves the customs clearance to another party, as it can when it opens the file: while
 * the shipment has no broker and waits for none. That party names the brokerage (nameBroker); the importer signs its
 * appointment.
 */
export function arrangeClearance(st: State, a: Actor, shipId: string, arranging: { as: ClearanceBy; org?: string | NewParty }) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(actsAsImporter(st, s, a), "importer_arranges", "Only the importer leaves the clearance to another party", "لا يترك التخليصَ لطرف آخر إلا المستورد");
  need(!s.clearance, "arranged", "The clearance is already left to another party", "التخليص متروك بالفعل لطرف آخر");
  need(!s.broker && !s.awaitingBroker, "has_broker", "The shipment has its broker: the clearance isn't left to another party", "للشحنة مخلّصها: لا يُترك التخليص لطرف آخر");
  const by = arrangerOf(st, a, arranging, { exporter: s.exporter, incoterm: s.incoterm, mode: s.mode });
  s.clearance = { by, as: arranging.as, at: now() };
  delete s.brokerAskedAt;
  clearanceAsked(st, s, a);
  audit(st, a, wsOf(st, a.org), b(`Left the clearance of ${s.id} to ${orgName(st, by).en}`, `ترك تخليص ${s.id} إلى ${orgName(st, by).ar}`));
}

/**
 * The party the importer left the customs clearance to is asked to name the brokerage, from its link to the file (a
 * supplier's is the request it has) or its account.
 */
function clearanceAsked(st: State, s: Shipment, a: Actor) {
  const by = s.clearance!.by;
  requestOf(st, s, by, a.org);
  addEvent(s, now(), b(`${orgName(st, by).en} arranges the customs clearance and names the broker`, `يرتّب ${orgName(st, by).ar} التخليص الجمركي ويسمّي المخلّص`), nameOf(st, a));
  // (the seller whose order is still to be read hears of it with the order: orderSent)
  if (by === s.exporter && orderAwaited(s)) return;
  notify(st, wsOf(st, by), by, b(`${orgName(st, a.org).en} asks you to arrange the customs clearance`, `يطلب المستورد ${orgName(st, a.org).ar} أن ترتّبوا التخليص الجمركي`),
    fileLine(s), fileHref(wsOf(st, by), s.id), { mail: "clearance_asked" });
}

/**
 * The party the importer left the customs clearance to names the brokerage that clears the shipment: one on Sila, or
 * one by its e-mail, which Sila invites. Naming isn't appointing: the importer signs the brokerage's appointment for
 * the shipment (appointBroker), the authorisation being the goods owner's (GCC Common Customs Law Arts. 110–111), and
 * the broker then accepts it, as when the importer chose it. Until it is named, the importer may choose one itself.
 */
export function nameBroker(st: State, a: Actor, shipId: string, pick: string | { email: string; name?: string }) {
  const s = ship(st, shipId);
  need(canNameBroker(s, a), "not_yours", "The party the importer asked to arrange the clearance names the broker, while the shipment has none", "يسمّي المخلّصَ الطرفُ الذي طلب منه المستورد ترتيب التخليص، ما دامت الشحنة بلا مخلّص");
  const email = typeof pick === "string" ? "" : pick.email.trim();
  need(typeof pick === "string" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "no_broker", "Give the brokerage's e-mail", "اذكروا البريد الإلكتروني لمكتب التخليص");
  const known = typeof pick === "string" ? st.orgs[pick] : brokerageAt(st, email);
  need(typeof pick !== "string" || (known?.kind === "broker" && known.member && !known.removed), "not_a_broker", "That company isn't a customs brokerage on Sila", "هذه الشركة ليست مكتب تخليص جمركي في صلة");
  need(!known?.suspended, "broker_suspended", "This brokerage's account is suspended", "حساب مكتب التخليص هذا معلّق");
  // one not on Sila yet is invited: it registers, and its appointment then waits for the importer's signature
  const id = known?.id ?? newOrgId();
  if (!known) {
    const n = { en: (typeof pick === "string" ? "" : pick.name?.trim()) || email, ar: (typeof pick === "string" ? "" : pick.name?.trim()) || email };
    st.orgs[id] = { id, kind: "broker", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email, ids: {} };
  }
  if (!known?.member) st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: known?.email ?? email, shipment: s.id,
    subject: b(`${orgName(st, a.org).en} named you to clear ${owns(orgName(st, s.importer).en)} shipment on Sila`, `سمّتكم ${orgName(st, a.org).ar} لتخليص شحنة ${orgName(st, s.importer).ar} في صلة`), href: `/register/?invite=${id}`, kind: "invite_broker" });
  // the importer's broker already: its appointment covers the shipment, which is asked of it at once (the owner, 7
  // November); any other waits for the importer to sign its appointment
  const appointed = engaged(st, s.importer, id);
  if (!appointed && !st.mandates.some((m) => m.importer === s.importer && m.broker === id && m.state !== "ended"))
    st.mandates.push({ id: uid("MDT"), importer: s.importer, broker: id, state: "pending", file: s.id, from: now(), shareWithCustoms: false });
  s.awaitingBroker = id;
  delete s.brokerAskedAt;
  s.clearance!.named = { broker: id, by: a.person, at: now() };
  closeRequest(st, s, a.org);
  if (appointed) {
    addEvent(s, now(), b(`${orgName(st, id).en} named as the customs broker`, `سُمّي ${orgName(st, id).ar} مخلّصاً جمركياً`), nameOf(st, a));
    // (whether the file goes to customs stays the importer's answer on the file: sendDocs, setShared)
    askBroker(st, a, s, id);
  } else addEvent(s, now(), b(`${orgName(st, id).en} named as the customs broker, for ${owns(orgName(st, s.importer).en)} signature`, `سُمّي ${orgName(st, id).ar} مخلّصاً جمركياً، لتوقيع ${orgName(st, s.importer).ar}`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Named ${orgName(st, id).en} as customs broker for ${s.id}`, `سمّى ${orgName(st, id).ar} مخلّصاً جمركياً للشحنة ${s.id}`));
  notify(st, "trade", s.importer, b(`${orgName(st, a.org).en} named ${orgName(st, id).en} to clear the shipment`, `سمّى ${subjAr(st, s, a.org)} ${orgName(st, id).ar} لتخليص الشحنة`),
    appointed ? b("It is your broker already: the shipment goes to it once it accepts.", "هو مخلّصكم بالفعل، وتُسلَّم إليه الشحنة عند قبوله.")
      : st.orgs[id].member ? b("Sign its appointment: the shipment goes to it once it accepts.", "وقّعوا تفويضه، وتُسلَّم إليه الشحنة عند قبوله.")
      : b("It isn't on Sila yet: Sila invited it. Once it registers, you sign its appointment.", "ليس في صلة بعد، وقد دعته صلة. وعند تسجيله توقّعون تفويضه."),
    // (news for a broker of the importer's own: there is nothing to sign)
    fileHref("trade", s.id), { mail: appointed ? "update" : "broker_named" });
}

/**
 * The importer appoints its customs broker by the brokerage's e-mail, signed: one on Sila already (its own address, or
 * someone's working there) is appointed at once; one that isn't is invited, and its appointment, signed now, waits for
 * its answer once it has registered. `file`: for that shipment, which goes to the broker once it accepts.
 */
export function appointBrokerByEmail(st: State, a: Actor, email: string, shareWithCustoms: boolean, file?: string): { broker: string; state: "active" | "requested" } {
  // the importer's broker already, by this e-mail: its appointment for the shipment, signed as for one picked from the list
  const known = brokerageAt(st, email);
  const id = known && st.mandates.some((m) => m.importer === a.org && m.broker === known.id && m.state === "active") ? known.id : inviteBroker(st, a, "", email);
  need(id, "no_broker", "Give the brokerage's e-mail", "اذكروا البريد الإلكتروني لمكتب التخليص");
  const state = appointBroker(st, a, id!, shareWithCustoms, file);
  // not on Sila yet: the invitation says the appointment is signed and waits for its answer
  const inv = st.mails[0];
  if (!st.orgs[id!].member && inv?.to === id && inv.kind === "invite_broker")
    inv.subject = b(`${orgName(st, a.org).en} has appointed you as its customs broker on Sila`, `فوّضتكم ${orgName(st, a.org).ar} مخلّصاً جمركياً لها في صلة`);
  return { broker: id!, state };
}

/**
 * The importer consented, as it opened the file (or as its broker accepted), to customs and the agencies seeing it
 * before arrival. Consent is recorded now; the file reaches them with the first documents they use (sendDocs).
 */
function shareOpened(st: State, s: Shipment, a: Actor) {
  s.customs = { ...s.customs, shared: true, sharedAt: now(), sharedBy: a.person };
  delete s.customs.shareOnAccept;
  // (customs sees it from the supplier's invoice on: "starting with", as the Arabic says, never as if it were in)
  addEvent(s, now(), b(`To customs before arrival (${POSTS[s.post].name.en}), starting with the supplier's invoice`, `إلى الجمارك قبل الوصول (${POSTS[s.post].name.ar})، ابتداءً من فاتورة المورد`), nameOf(st, a), "gov");
}

/** The shipments an appointment waits on: the importer's open files sent to this broker for its answer. */
export const askedFiles = (st: State, importer: string, broker: string) =>
  st.shipments.filter((s) => s.importer === importer && s.awaitingBroker === broker && !s.broker && !s.cancelled);

/** Answered, a shipment leaves the brokerage's requests at once (the real product hands them over as `asked`). */
const offRequests = (st: State, ids: string[]) => { if (st.asked) st.asked = st.asked.filter((x) => !ids.includes(x.id)); };
/**
 * A brokerage declined the shipment: said on the file with its reason. Named by the party the importer left the
 * clearance to, that party is told and names another (the importer may still choose one itself). Returns that party.
 */
function brokerTurnedDown(st: State, a: Actor, s: Shipment, why?: string) {
  s.brokerDeclined = { org: a.org, at: now(), ...(why ? { reason: why } : {}) };
  if (s.clearance?.named?.broker !== a.org) return undefined;
  const by = s.clearance.by;
  delete s.clearance.named;
  requestOf(st, s, by, s.importer).state = "open";
  notify(st, wsOf(st, by), by, b(`${orgName(st, a.org).en} declined to clear shipment ${s.id}`, `اعتذر ${orgName(st, a.org).ar} عن تخليص الشحنة ${s.id}`),
    b(`Name another broker for ${owns(orgName(st, s.importer).en)} shipment.`, `سمّوا مخلّصاً آخر لشحنة ${orgName(st, s.importer).ar}.`), fileHref(wsOf(st, by), s.id),
    { mail: "update", lines: why ? [b(`Their reason: ${why}`, `سببهم: ${why}`)] : undefined });
  return by;
}

/** The broker accepts an appointment the importer signed: it is the importer's broker, and the shipments it was signed for are its. */
export function acceptAppointment(st: State, a: Actor, importer: string) {
  need(canAnswerAppointment(st, a, importer), "not_asked", "No appointment from this company waits for your answer", "لا ينتظر ردّكم تفويض من هذه الشركة");
  needPapers(st, a.org);
  const m = st.mandates.find((x) => x.importer === importer && x.broker === a.org && x.state === "requested")!;
  m.state = "active";
  m.from = now();
  const files = askedFiles(st, importer, a.org);
  offRequests(st, files.map((x) => x.id));
  for (const s of files) {
    giveToBroker(st, s, a.org);
    addEvent(s, now(), b(`${orgName(st, a.org).en} accepted the shipment`, `قبل ${subjAr(st, s, a.org)} الشحنة`), nameOf(st, a));
    // shared with customs as the importer consented when it opened the file, where the appointment consents too
    if (s.customs.shareOnAccept) { if (m.shareWithCustoms && !s.customs.shared) shareOpened(st, s, a); else delete s.customs.shareOnAccept; }
    recheck(st, s);
  }
  audit(st, a, "broker", b(`Accepted ${owns(orgName(st, importer).en)} appointment`, `قبل تفويض ${orgName(st, importer).ar}`));
  const ids = listIn(files.map((s) => s.id), "en", { and: false });
  notify(st, "trade", importer, b(`${orgName(st, a.org).en} accepted your appointment`, `قبل المخلّص ${orgName(st, a.org).ar} تفويضكم`),
    files.length ? b(`${files.length === 1 ? "Shipment" : "Shipments"} ${ids} ${files.length === 1 ? "is" : "are"} with it now.`, `${files.length === 1 ? "الشحنة" : "الشحنات"} ${ids} لديه الآن.`) : b("Your shipments reach it from now.", "تصله شحناتكم من الآن."),
    files.length === 1 ? `/trade/shipment/?id=${files[0].id}` : "/trade/partners/", { mail: "appointment_answered" });
}

/** The broker declines an appointment: it ends, and the importer chooses another broker for the shipments it was signed for. */
export function declineAppointment(st: State, a: Actor, importer: string, reason?: string) {
  need(canAnswerAppointment(st, a, importer), "not_asked", "No appointment from this company waits for your answer", "لا ينتظر ردّكم تفويض من هذه الشركة");
  const m = st.mandates.find((x) => x.importer === importer && x.broker === a.org && x.state === "requested")!;
  m.state = "ended";
  m.declined = now();
  const files = askedFiles(st, importer, a.org);
  offRequests(st, files.map((x) => x.id));
  const why = reason?.trim();
  for (const s of files) {
    delete s.awaitingBroker;
    delete s.brokerAskedAt;
    brokerTurnedDown(st, a, s, why);
    addEvent(s, now(), b(`${orgName(st, a.org).en} declined the shipment${why ? `: ${why}` : ""}`, `اعتذر ${subjAr(st, s, a.org)} عن الشحنة${why ? `: ${why}` : ""}`), nameOf(st, a));
  }
  audit(st, a, "broker", b(`Declined ${owns(orgName(st, importer).en)} appointment`, `اعتذر عن تفويض ${orgName(st, importer).ar}`));
  const ids = listIn(files.map((s) => s.id), "en", { and: false });
  notify(st, "trade", importer, b(`${orgName(st, a.org).en} declined your appointment`, `اعتذر المخلّص ${orgName(st, a.org).ar} عن تفويضكم`),
    files.length ? b(`Choose another broker for ${files.length === 1 ? "shipment" : "shipments"} ${ids}.`, `اختاروا مخلّصاً آخر ${files.length === 1 ? "للشحنة" : "للشحنات"} ${ids}.`) : b("Choose another broker when you need one.", "اختاروا مخلّصاً آخر حين تحتاجون."),
    files.length === 1 ? `/trade/shipment/?id=${files[0].id}` : "/trade/partners/", { mail: "appointment_answered", lines: why ? [b(`Their reason: ${why}`, `سببهم: ${why}`)] : undefined });
}

/** The brokerage is the importer's broker: it accepted its appointment (one it invited the importer under is signed only). */
const engaged = (st: State, importer: string, broker: string) => st.mandates.some((m) => m.importer === importer && m.broker === broker && m.state === "active");

/** The importer asks its broker to take this shipment on: the file waits for the broker's answer (acceptShipment, declineShipment). */
function askBroker(st: State, a: Actor, s: Shipment, broker: string) {
  s.awaitingBroker = broker;
  s.brokerAskedAt = now();
  addEvent(s, now(), b(`Sent to ${orgName(st, broker).en}, for its answer`, `أُرسلت إلى ${orgName(st, broker).ar} لينظر فيها`), nameOf(st, a));
  const from = s.exporter ? b(` from ${orgName(st, s.exporter).en}`, ` من ${orgName(st, s.exporter).ar}`) : b("", "");
  notify(st, "broker", broker, b(`${orgName(st, s.importer).en} asks you to clear shipment ${s.id}`, `يطلب المستورد ${orgName(st, s.importer).ar} أن تخلّصوا الشحنة ${s.id}`),
    b("Accept or decline it in Sila. The file goes to you once you accept.", "اقبلوها أو اعتذروا عنها في صلة، ويصلكم الملف عند قبولكم."),
    "/broker/requests/", { mail: "appointment_asked", shipment: s.id, lines: [b(`Shipment ${s.id}: ${s.goods.en}${from.en}`, `الشحنة ${s.id}: ${s.goods.ar}${from.ar}`)] });
}

/** The broker accepts a shipment its client asked it to clear: the file is the broker's, with its appointment for it. */
export function acceptShipment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canAnswerShipment(st, a, s), "not_asked", "This shipment doesn't wait for your answer", "لا تنتظر هذه الشحنة ردّكم");
  needPapers(st, a.org);
  const was = s.broker;
  offRequests(st, [s.id]);
  giveToBroker(st, s, a.org);
  addEvent(s, now(), b(`${orgName(st, a.org).en} accepted the shipment`, `قبل ${subjAr(st, s, a.org)} الشحنة`), nameOf(st, a));
  if (s.customs.shareOnAccept) { if (!s.customs.shared) shareOpened(st, s, a); else delete s.customs.shareOnAccept; }
  recheck(st, s);
  audit(st, a, "broker", b(`Accepted shipment ${s.id} from ${orgName(st, s.importer).en}`, `قبل الشحنة ${s.id} من ${orgName(st, s.importer).ar}`));
  notify(st, "trade", s.importer, b(`${orgName(st, a.org).en} accepted shipment ${s.id}`, `قبل ${subjAr(st, s, a.org)} الشحنة ${s.id}`),
    b("The file is with it now.", "الملف لديه الآن."), `/trade/shipment/?id=${s.id}`, { mail: "appointment_answered" });
  // the broker it was taken from reads that it went to another
  if (was) toldTaken(st, s, was, b(`${orgName(st, s.importer).en} gave the shipment to another broker.`, `سلّم المستورد ${orgName(st, s.importer).ar} الشحنة إلى مخلّص آخر.`));
}

/**
 * The broker a file was taken from reads that it went to another, in the shipment's own e-mails: sent to its desk, as
 * the file is no longer its to open (its e-mail said "Open the file", 9 November).
 */
function toldTaken(st: State, s: Shipment, was: string, by: Bi) {
  const act = (x: string) => x.replace(/\.$/, "");
  notify(st, "broker", was, fileTitle(s, b(`${act(by.en)}`, `${act(by.ar)}`)), fileLine(s), "/broker/", { mail: "appointment_answered", shipment: s.id });
}

/** The broker declines a shipment its client asked it to clear: the client chooses another broker for it. */
export function declineShipment(st: State, a: Actor, shipId: string, reason?: string) {
  const s = ship(st, shipId);
  need(canAnswerShipment(st, a, s), "not_asked", "This shipment doesn't wait for your answer", "لا تنتظر هذه الشحنة ردّكم");
  const why = reason?.trim().slice(0, 500);
  offRequests(st, [s.id]);
  delete s.awaitingBroker;
  delete s.brokerAskedAt;
  delete s.customs.shareOnAccept;
  const arranger = brokerTurnedDown(st, a, s, why);
  addEvent(s, now(), b(`${orgName(st, a.org).en} declined the shipment${why ? `: ${why}` : ""}`, `اعتذر ${subjAr(st, s, a.org)} عن الشحنة${why ? `: ${why}` : ""}`), nameOf(st, a));
  recheck(st, s);
  audit(st, a, "broker", b(`Declined shipment ${s.id} from ${orgName(st, s.importer).en}`, `اعتذر عن الشحنة ${s.id} من ${orgName(st, s.importer).ar}`));
  notify(st, "trade", s.importer, b(`${orgName(st, a.org).en} declined shipment ${s.id}`, `اعتذر ${subjAr(st, s, a.org)} عن الشحنة ${s.id}`),
    arranger ? b(`${orgName(st, arranger).en} names another broker, or choose one yourself.`, `يسمّي ${orgName(st, arranger).ar} مخلّصاً آخر، أو اختاروا أنتم مخلّصاً.`) : b("Choose another broker for it.", "اختاروا مخلّصاً آخر لها."), `/trade/shipment/?id=${s.id}`, { mail: "appointment_answered", lines: why ? [b(`Their reason: ${why}`, `سببهم: ${why}`)] : undefined });
}

/**
 * The file's appointment item holds the importer's appointment of its broker, in force: signed once, it covers every
 * shipment given to the broker (the owner, 7 November), and the file takes a copy of it as the broker takes the file,
 * the shipment's paper for its customs procedures (GCC Common Customs Law Arts. 110–111). With none in force it waits.
 */
function attachAppointment(st: State, s: Shipment, broker: string) {
  const it = s.checklist.find((i) => i.type === "MANDATE");
  if (!it) return;
  const m = st.mandates.find((x) => x.importer === s.importer && x.broker === broker && x.state === "active");
  if (!m) { if (it.doc) { delete it.doc; it.state = "to_submit"; } return; }
  // the appointment of the broker the file had before is replaced by this one: the file sends on the latest only, to
  // whoever had the earlier one (a broker changed after the first had accepted: both went to customs, 9 November)
  const replaced = (id: string) => s.docs.some((x) => st.docs[x]?.supersedes === id);
  const before = s.docs.map((x) => st.docs[x]).find((d) => d?.type === "MANDATE" && d.source !== "papers" && !replaced(d.id));
  // (a copy signed on the file before one appointment covered every shipment keeps its id; back to a broker it had
  // before, a new copy, the earlier one staying replaced)
  let docId = `DOC-${m.id}-${s.id}`;
  for (let n = 2; st.docs[docId] && replaced(docId); n++) docId = `DOC-${m.id}-${s.id}-${n}`;
  if (!st.docs[docId]) st.docs[docId] = { id: docId, type: "MANDATE", number: m.id, shipment: s.id, issuer: s.importer, submittedBy: s.importer, person: m.signed?.by ?? "", at: now(),
    version: before ? before.version + 1 : 1, ...(before ? { supersedes: before.id } : {}),
    fingerprint: digest(`${docId}|${now()}`), source: "member", date: m.signed?.at ?? m.from, holder: broker };
  it.doc = docId; it.state = "checked"; delete it.reason;
  if (!s.docs.includes(docId)) s.docs.push(docId);
}

/** A file goes to its broker: what the one before owed on it moves to them, and a copy of its appointment in force is the file's paper. */
function giveToBroker(st: State, s: Shipment, broker: string) {
  delete s.brokerDeclined;
  if (s.broker && s.broker !== broker) swapParty(st, s, s.broker, broker);
  // the file had no broker: what the rules give the broker (the agencies' approvals, collecting the delivery order
  // with no agent known) the importer held meanwhile, unless it has applied already; it is the broker's now
  if (!s.broker) for (const it of s.checklist) {
    const by = st.rules.find((r) => r.id === it.rule)?.owner;
    if (isOpen(it) && it.owner === s.importer && (by === "broker" || (by === "agent" && !s.agent))) it.owner = broker;
  }
  s.broker = broker;
  delete s.awaitingBroker;
  delete s.brokerAskedAt;
  attachAppointment(st, s, broker);
}

/** A party swapped on a file: what it owed is the new one's, and the links sent to it stop working. */
function swapParty(st: State, s: Shipment, from: string, to: string) {
  for (const it of s.checklist) if (it.owner === from) it.owner = to;
  // a hand-over it made, or took, ends with it
  if (s.handedTo) { s.handedTo = s.handedTo.filter((h) => h.from !== from && h.to !== from); if (!s.handedTo.length) delete s.handedTo; }
  // the links sent to the party that left stop working (a new token: the old one opens nothing)
  for (const r of st.requests) if (r.shipment === s.id && r.to === from) { r.state = "done"; r.token = newToken(); delete r.opened; delete r.sent; }
  // and what was sent to it ends there: it sees no more of it, and later versions don't follow it
  const t = now();
  for (const r of [...(s.releases ?? [])]) {
    if (!r.to.includes(from) || (r.until && r.until <= t)) continue;
    r.to = r.to.filter((o) => o !== from);
    s.releases!.push({ ...r, id: uid("RL"), to: [from], until: t, closed: true });
  }
  s.releases = s.releases?.filter((r) => r.to.length);
}

export function setMandateSharing(st: State, a: Actor, id: string, on: boolean) {
  const m = st.mandates.find((x) => x.id === id);
  need(m, "no_appointment", "There is no such appointment", "لا يوجد هذا التفويض");
  need(canSetMandateSharing(m, a), "not_importer", "Only the importer changes what its appointment consents to", "لا يغيّر ما يجيزه التفويض إلا المستورد");
  m.shareWithCustoms = on;
  audit(st, a, "trade", on ? b(`Consented to send files to customs through ${orgName(st, m?.broker).en}`, `وافق على إرسال الملفات إلى الجمارك عبر ${orgName(st, m?.broker).ar}`) : b("Withdrew consent to send files to customs", "سحب الموافقة على إرسال الملفات إلى الجمارك"));
}

/** A renewed company paper: the new version is used on every file from now on. */
/** What a commercial registration states about the company itself, as the company gives it with the paper. */
/**
 * What a paper states beside its number: on a commercial registration, the legal name and address; on a bank's licence,
 * its BIC and LEI; on a carrier's terms, its carrier code (a line's SMDG code, an NVOCC's SCAC).
 */
export type PaperDetails = { name?: string; address?: string; bic?: string; lei?: string; code?: string; provider?: "SMDG" | "NMFTA";
  /** on an authority to sign: the people it names as signing for the company */
  signatories?: string[] };

/**
 * A verified company's new paper: the company's own details follow it (its numbers; on its commercial registration,
 * its legal name and address), and Sila's reviewer checks the paper and each change against the issuer while the
 * company keeps working. A company still registering is compared with what it registered instead (review.ts).
 */
function fromPaper(st: State, a: Actor, type: DocType, docId: string, details?: PaperDetails) {
  const o = st.orgs[a.org], d = st.docs[docId];
  if (!o || !d) return;
  const changes: { label: Bi; was: string; now: string }[] = [];
  const change = (label: Bi, was: string | undefined, next: string | undefined, apply: (v: string) => void) => {
    const v = next?.trim();
    if (!v || v === (was ?? "").trim()) return;
    changes.push({ label, was: was ?? "", now: v });
    apply(v);
  };
  const verified = o.verified === "verified";
  const key = ({ CR: "cr", IL: "importLicence", CBL: "brokerLicence", KCCI: "chamber" } as const)[type as "CR" | "IL" | "CBL" | "KCCI"];
  // (its own line, beside the paper's: "Import licence number IL-1 → IL-2")
  if (key && verified) change(b(`${DOC[type].name.en} number`, `رقم ${DOC[type].name.ar}`), o.ids[key], d.number, (v) => { o.ids = { ...o.ids, [key]: v }; });
  if (type === "CR" && details) {
    change(b("Legal name", "الاسم القانوني"), o.name.en, details.name, (v) => {
      if (o.short.en === o.short.ar && o.short.en === o.name.en) o.short = { en: v, ar: v };
      o.name = { en: v, ar: o.name.ar === o.name.en ? v : o.name.ar };
    });
    change(b("Registered address", "العنوان المسجّل"), o.city.en, details.address, (v) => { o.city = { en: v, ar: v }; });
  }
  // the identifiers a bank's licence and a carrier's terms carry: their form is checked as given (parties.ts); the
  // registers that issue them (SWIFT, GLEIF, SMDG, NMFTA) are for Sila's checks and its reviewer
  if (type === "BANKLIC" && details) {
    change(b("BIC (SWIFT code)", "رمز BIC (سويفت)"), o.ids.bic, details.bic?.toUpperCase(), (v) => { o.ids = { ...o.ids, bic: v }; });
    change(b("Legal entity identifier (LEI)", "معرّف الكيان القانوني (LEI)"), o.ids.lei, details.lei?.toUpperCase(), (v) => { o.ids = { ...o.ids, lei: v }; });
  }
  if (type === "CARRIAGE" && details?.code)
    change(b("Carrier code", "رمز الناقل"), o.carrier?.code, details.code.toUpperCase(), (v) => { o.carrier = { ...o.carrier, code: v, provider: details.provider ?? o.carrier?.provider ?? "SMDG" }; });
  // who the authority names as signing for the company: its signer on a request link is one of them
  const names = NAMES_SIGNERS.includes(type) ? signerNames(details?.signatories) : [];
  if (names.length) change(b("Authorised to sign", "المفوضون بالتوقيع"), o.signatories && listIn(o.signatories, "en", { and: false }), listIn(names, "en", { and: false }), () => { o.signatories = names; });
  if (!verified) {
    // still being verified: what it gave goes beside its papers on the application
    const open = st.verifications.find((x) => x.org === a.org && !x.person && x.state === "pending_review");
    for (const c of changes.filter((x) => !/name|address|الاسم|العنوان/i.test(x.label.en)))
      if (open && !open.evidence.some((e) => e.label.en === c.label.en && e.note?.en.startsWith(c.now))) open.evidence.push({ label: c.label, ok: null, doc: docId, note: b(`${c.now}: given with the ${DOC[type].name.en.toLowerCase()}, to be checked`, `${c.now}: مقدَّم مع ${DOC[type].name.ar}، للتحقق`) });
    return;
  }
  // a verified company: its paper and what changed with it go to Sila's reviewer; the company keeps working meanwhile
  let v = st.verifications.find((x) => x.org === a.org && !x.person && x.state === "pending_review");
  if (!v) {
    v = { id: uid("KYB"), org: a.org, at: now(), state: "pending_review", evidence: [] };
    st.verifications.unshift(v);
    notify(st, "admin", OPERATOR, b(`${o.short.en} updated its company details`, `تحديث بيانات ${o.short.ar}`),
      b(`A new ${lowerFirst(DOC[type].name.en)} to check${changes.length ? `: ${listIn(changes.map((c) => c.label.en.toLowerCase()), "en", { and: false })}` : ""}.`, `${DOC[type].name.ar} جديدة للتحقق${changes.length ? `: ${listIn(changes.map((c) => c.label.ar), "ar", { and: false })}` : ""}.`), "/admin/verifications/");
  }
  for (const c of changes) v.evidence.push({ label: c.label, ok: null, doc: docId,
    note: b(`${c.was || "—"} → ${c.now}, as on the new ${lowerFirst(DOC[type].name.en)}: to be checked`, `${side(c.was || "—")} ← ${side(c.now)}، كما في ${DOC[type].name.ar} الجديدة: للتحقق`) });
  attachToVerification(st, a.org, type, docId);
  if (changes.length) audit(st, a, wsOf(st, a.org), b(`Updated ${listIn(changes.map((c) => `${c.label.en.toLowerCase()} to ${c.now}`), "en")}`, `حدّث ${listIn(changes.map((c) => `${c.label.ar} إلى ${c.now}`), "ar")}`));
}

/** The names an authority to sign gives, each once, as typed. */
const signerNames = (ns?: string[]) => [...new Set((ns ?? []).map((n) => n.trim().replace(/\s+/g, " ")).filter(Boolean))];

/**
 * A company that acts from request links gives, with the paper naming who signs for it, those people's names: its
 * signer on a link picks one (Law 20/2014, Art. 11, 19).
 */
function paperSigners(st: State, a: Actor, type: DocType, d?: PaperDetails) {
  if (!NAMES_SIGNERS.includes(type)) return;
  const ns = signerNames(d?.signatories);
  need(!byLink(st, a.org) || fabricating() || ns.length, "no_signatories", "Name who it authorises to sign for the company", "اذكروا من تفوّضهم الورقة بالتوقيع عن الشركة");
  need(ns.length <= 30 && ns.every((n) => n.length >= 3 && n.length <= 120), "bad_signatories", "Give each signatory's full name, one per line", "أدخلوا الاسم الكامل لكل مفوض، اسماً في كل سطر");
}

/** The identifiers a paper carries, in the form their standards set: a bank's BIC and LEI, a carrier's code. */
function paperIds(type: DocType, d?: PaperDetails) {
  need(type !== "BANKLIC" || fabricating() || !!d?.bic?.trim(), "no_bic", "Give the bank's BIC (SWIFT code)", "أدخلوا رمز BIC (سويفت) للبنك");
  need(!d?.bic?.trim() || validBic(d.bic), "bad_bic", "A BIC is 8 or 11 letters and digits: bank, country, location, and an optional branch", "رمز BIC من 8 أو 11 حرفاً ورقماً: البنك والبلد والموقع وفرع اختياري");
  need(!d?.lei?.trim() || validLei(d.lei), "bad_lei", "That isn't a valid LEI: 20 characters whose last two are check digits", "هذا ليس معرّف LEI صحيحاً: 20 رمزاً آخرها رقما تحقق");
  need(type !== "CARRIAGE" || fabricating() || !!d?.code?.trim(), "no_code", "Give your carrier code: a line's SMDG code, or an NVOCC's SCAC", "أدخلوا رمز الناقل: رمز SMDG للخط الملاحي، أو SCAC للناقل غير المالك للسفن");
  need(!d?.code?.trim() || validCarrierCode(d.code), "bad_code", "A carrier code is 2 to 4 letters", "رمز الناقل من 2 إلى 4 أحرف");
}

export function renewPaper(st: State, a: Actor, type: DocType, file?: DocFile, entered?: Entered, details?: PaperDetails) {
  const p = st.papers.find((x) => x.org === a.org && x.type === type);
  need(p, "no_paper", "There is no such paper on record to renew", "لا توجد هذه الورقة في السجل لتجديدها");
  // the real product: the renewed paper's own number and expiry, from the paper itself
  need(fabricating() || (file?.sha256 && entered?.number?.trim()), "no_file", "Upload the paper and give its number", "ارفعوا الورقة وأدخلوا رقمها");
  formStated(type, entered);
  if (details) paperIds(type, { ...details, bic: details.bic ?? st.orgs[a.org].ids.bic, code: details.code ?? st.orgs[a.org].carrier?.code });
  paperSigners(st, a, type, details?.signatories ? details : { signatories: st.orgs[a.org].signatories });
  const old = st.docs[p.doc];
  const id = uid("DOC");
  const valid = !fabricating() ? undefined : old?.validUntil ? addDays(now(), PERIODS.renewedPaperDays) : undefined;
  st.docs[id] = { ...old, id, at: now(), date: now(), version: (old?.version ?? 1) + 1, supersedes: old?.id, fingerprint: file?.sha256 ?? digest(id + now()), validUntil: valid, person: a.person, ...(file ? { file } : {}) };
  applyEntered(st.docs[id], entered);
  p.doc = id; p.validUntil = st.docs[id].validUntil; if (entered?.number) p.number = st.docs[id].number;
  if (st.docs[id].issuingBody) p.issuedBy = st.docs[id].issuingBody!;
  if (file) attachToVerification(st, a.org, type, id);
  fromPaper(st, a, type, id, details);
  intoOpenFiles(st, a.org);
  audit(st, a, wsOf(st, a.org), b(`Renewed ${DOC[type].name.en}`, `جدّد ${DOC[type].name.ar}`));
}

/**
 * A trading company's paper uploaded for the first time (after registering, a registration that gave only its number)
 * or replaced: the file and what it states. Sila's reviewer opens it beside the company's verification.
 */
export function addPaper(st: State, a: Actor, type: DocType, file?: DocFile, entered?: Entered, details?: PaperDetails) {
  need(canKeepPapers(st, a), "not_your_papers", "Only a trading company's or a brokerage's own people keep its papers", "لا يحفظ أوراق الشركة إلا موظفوها");
  need(papersFor(st.orgs[a.org]).includes(type), "not_a_paper", "That isn't one of the company's papers", "هذه ليست من أوراق الشركة");
  need(fabricating() || (file?.sha256 && entered?.number?.trim()), "no_file", "Upload the paper and give its number", "ارفعوا الورقة وأدخلوا رقمها");
  formStated(type, entered);
  paperIds(type, details);
  const cur = st.papers.find((x) => x.org === a.org && x.type === type);
  if (cur) return renewPaper(st, a, type, file, entered, details);
  paperSigners(st, a, type, details);
  const id = uid("DOC"), t = now();
  const doc: Doc = { id, type, number: "", issuer: a.org, submittedBy: a.org, person: a.person, at: t, version: 1, fingerprint: file?.sha256 ?? digest(`${id}|${t}`), source: "papers", date: t, holder: a.org, ...(file ? { file } : {}) };
  applyEntered(doc, entered);
  st.docs[id] = doc;
  st.papers.push({ org: a.org, type, number: doc.number, issuedBy: doc.issuingBody ?? b("", ""), validUntil: doc.validUntil, doc: id });
  if (file) attachToVerification(st, a.org, type, id);
  fromPaper(st, a, type, id, details);
  intoOpenFiles(st, a.org);
  audit(st, a, wsOf(st, a.org), b(`Added ${DOC[type].name.en} ${doc.number}`, `أضاف ${DOC[type].name.ar} ${doc.number}`));
}

/**
 * A company paper uploaded or renewed: the files not yet declared that carry the old version, or still wait for the
 * paper, take the new one.
 */
function intoOpenFiles(st: State, org: string) {
  // the company's open files read its papers from its account: their checks are read again with the new one
  for (const s of st.shipments) {
    if (s.importer !== org || s.cancelled || s.declaration.state !== "not_ready") continue;
    recheck(st, s);
  }
}

/** The paper behind a line of the company's open verification, or a new line for it. */
function attachToVerification(st: State, org: string, type: DocType, doc: string) {
  let v = st.verifications.find((x) => x.org === org && !x.person && x.state === "pending_review");
  // refused, the company gives its papers again: a new verification, on what it now has on record
  const o = st.orgs[org];
  if (!v && o && o.verified !== "verified" && givesPapers(o) && st.verifications.some((x) => x.org === org && !x.person && x.state === "rejected")) {
    v = { id: uid("KYB"), org, at: now(), state: "pending_review", evidence: [NOT_SCREENED()] };
    st.verifications.unshift(v);
    o.verified = "pending";
    for (const p of st.papers.filter((x) => x.org === org && x.type !== type)) attachToVerification(st, org, p.type, p.doc);
  }
  if (!v) return;
  const label = { CR: "Commercial registration", IL: "Import licence", SIG: "Authorised signatory", KCCI: DOC.KCCI.name.en, CBL: "Customs broker licence", EXTRACT: "Registry extract" }[type as string] ?? DOC[type].name.en;
  const d = st.docs[doc];
  const note = b(`${d.number}: uploaded, to be checked against the issuer`, `${d.number}: مرفوعة، للتحقق لدى الجهة المصدرة`);
  const e = v.evidence.find((x) => x.label.en === label || x.label.en === DOC[type].name.en);
  if (e) { e.doc = doc; e.ok = null; e.note = note; }
  else v.evidence.push({ label: type === "SIG" || type === "CR" || type === "IL" || type === "CBL" ? { en: label, ar: DOC[type].name.ar } : DOC[type].name, ok: null, note, doc });
  // every paper given: the registration is complete, and Sila's checks run on it (a paper replaced later runs them again)
  if (givesPapers(o) && !papersMissing(st, org).length) applicationReady(st, v);
}

/**
 * An application is complete (a Kuwaiti company's papers all given, a supplier's checklist): Sila's checks run on it now
 * (the server screens it and runs its due diligence on the change), and Sila's reviewers hear it is ready to decide
 * once the results are in (checksIn). The demo has no server to run them: its results stand as they are.
 */
function applicationReady(st: State, v: Verification) {
  v.ready = now();
  delete v.checked;
  if (fabricating()) checksIn(st, v.org);
}

/**
 * Sila's checks came in on a complete application: Sila's reviewers hear once that it is ready to decide, with how
 * much of what the checks found weighs high or medium. Nothing is decided here: the reviewer decides every application.
 */
function checksIn(st: State, org: string) {
  const v = st.verifications.find((x) => x.org === org && !x.person && x.state === "pending_review" && x.ready && !x.checked), o = st.orgs[org];
  if (!v || !o) return;
  v.checked = now();
  const n = reviewSummary(reviewOf(st, v, now()));
  const found = n.high || n.medium || n.manual
    ? b(listIn([n.high && `${n.high} high`, n.medium && `${n.medium} medium`, n.manual && `${n.manual} to check by hand`].filter(Boolean), "en", { and: false }), listIn([n.high && `${n.high} عالية`, n.medium && `${n.medium} متوسطة`, n.manual && `${n.manual} للتحقق يدوياً`].filter(Boolean), "ar", { and: false }))
    : b("nothing found", "لم يُعثر على شيء");
  notify(st, "admin", OPERATOR, b(`Ready to review: ${o.short.en}`, `جاهزة للمراجعة: ${o.short.ar}`), b(`Sila's checks are in: ${found.en}.`, `وصلت نتائج فحوص صلة: ${found.ar}.`), "/admin/verifications/");
}

export function endMandate(st: State, a: Actor, id: string) {
  const m = st.mandates.find((x) => x.id === id);
  need(m, "no_appointment", "There is no such appointment", "لا يوجد هذا التفويض");
  need(canEndMandate(m, a), "not_party", "Only the importer or the broker ends an appointment", "لا ينهي التفويض إلا المستورد أو المخلّص");
  if (m.state === "ended") return;
  // the shipments waiting for this brokerage (to answer, or to register first) wait for another broker
  for (const s of st.shipments) if (s.importer === m.importer && s.awaitingBroker === m.broker && s.broker !== m.broker) { delete s.awaitingBroker; delete s.brokerAskedAt; }
  // one nobody signed yet is withdrawn: it never appointed anyone
  if (m.state === "pending") {
    st.mandates = st.mandates.filter((x) => x.id !== id);
    audit(st, a, wsOf(st, a.org), b(`Withdrew the unsigned appointment of ${orgName(st, m.broker).en}`, `سحب التفويض غير الموقّع لـ${orgName(st, m.broker).ar}`));
    return;
  }
  m.state = "ended";
  brokerOff(st, m.importer, m.broker);
  audit(st, a, wsOf(st, a.org), b(`Ended mandate ${id}`, `أنهى التفويض ${id}`));
  // the other side is told: an importer, to name another broker for its files not yet declared
  const by = orgName(st, a.org);
  if (a.org === m.broker) notify(st, "trade", m.importer, b(`${by.en} ended its appointment as your customs broker`, `أنهى ${by.ar} تفويضه مخلّصاً جمركياً لكم`),
    b("Name another broker for your files not yet declared.", "سمّوا مخلّصاً آخر لملفاتكم التي لم يُقدَّم بيانها بعد."), "/trade/partners/");
  else notify(st, "broker", m.broker, b(`${by.en} ended your appointment`, `أنهى ${by.ar} تفويضكم`),
    b("Its files not yet declared are no longer with you.", "لم تعد ملفاته التي لم يُقدَّم بيانها بعد معكم."), "/broker/");
}

/**
 * An appointment that ended authorises nothing (Common Customs Law, Art. 108–110): the broker comes off the importer's
 * files not yet declared, what it held goes back to the importer, and each file waits for a broker again.
 */
function brokerOff(st: State, importer: string, broker: string) {
  for (const s of st.shipments.filter((x) => x.importer === importer && x.broker === broker && !x.cancelled && !isDeclared(x))) {
    for (const it of s.checklist) {
      if (it.type === "MANDATE") { it.state = "to_submit"; delete it.doc; }
      else if (it.owner === broker && isOpen(it)) it.owner = importer;
    }
    delete s.broker;
    addEvent(s, now(), b(`${orgName(st, broker).en} is no longer the file's broker: its appointment ended`, `لم يعد ${orgName(st, broker).ar} مخلّص الملف: انتهى تفويضه`), b("Sila", "صلة"));
    // the declaration its people prepared was an act under the appointment: it doesn't pass to the next broker, which
    // is appointed as the first was and prepares its own (History keeps who prepared this one)
    if (s.declaration.state === "draft") {
      s.declaration = { ...s.declaration, state: "not_ready" };
      delete s.declaration.preparedBy; delete s.declaration.preparedAt;
      addEvent(s, now(), b(`The declaration sheet ${orgName(st, broker).en} prepared is withdrawn: the next broker prepares its own`, `سُحبت ورقة البيان التي أعدّها ${orgName(st, broker).ar}، ويُعدّ المخلّص التالي ورقته`), b("Sila", "صلة"), "gov");
    }
    notify(st, "trade", importer, b(`Choose a broker for ${s.id}`, `اختاروا مخلّصاً للملف ${s.id}`),
      b(`${owns(orgName(st, broker).en)} appointment ended`, `انتهى تفويض ${orgName(st, broker).ar}`), fileHref("trade", s.id), { mail: "update" });
  }
}

/** Add a supplier who is not on Sila yet: they get a request link by e-mail and submit inside Sila. */
export function inviteOrg(st: State, a: Actor, name: string, country: string, email: string, profile: "exporter" | "forwarder" | null = "exporter"): string {
  need(namesCompany(st, a), "not_member", "Only someone working at a company on Sila names another by its e-mail", "لا يسمّي شركةً أخرى ببريدها إلا من يعمل في شركة على صلة");
  // the same company, by its e-mail, is invited once: its later files go to the same record
  const e = email.trim().toLowerCase(), same = (o?: Org) => !!o && o.kind === "trading" && (o.profile ?? null) === profile && !o.removed;
  const known = Object.values(st.orgs).find((o) => o.email.trim().toLowerCase() === e && same(o));
  if (known) return known.id;
  // an address someone works at a company on Sila under (a colleague named for a file) names that company: its people
  // work the file from their account, and no second record is made for it
  const at = Object.values(st.people).find((p) => !p.left && p.email?.trim().toLowerCase() === e && same(st.orgs[p.org]) && st.orgs[p.org].member);
  if (at) return at.org;
  const id = newOrgId();
  {
    st.orgs[id] = { id, kind: "trading", ...(profile ? { profile } : {}), name: { en: name, ar: name }, short: { en: name, ar: name }, country, city: { en: "", ar: "" }, verified: "unverified", member: false, email, ids: {},
      // a foreign supplier is verified and monitored from the start: its three checks wait for Sila to make them
      ...(profile === "exporter" && !isHome(country) ? { kyb: { checks: UNCHECKED(), alerts: [] } } : {}) };
    st.people[`p-${id}`] = { id: `p-${id}`, org: id, name: { en: email.split("@")[0], ar: email.split("@")[0] }, admin: true, email, unnamed: true,
      // (a company asked for a document on a file, of no profile yet: an inspection company, an insurer)
      role: profile === "forwarder" ? b("Forwarder contact", "جهة اتصال وكيل الشحن") : profile ? b("Supplier contact", "جهة اتصال المورد") : b("Contact", "جهة الاتصال") };
    audit(st, a, "trade", b(`Invited ${name} (${email})`, `دعا ${name} (${email})`));
  }
  return id;
}

/**
 * A broker inviting a client company: Sila e-mails it a link to register and appoint the broker. Until it does, the
 * appointment waits on the desk.
 */
export function inviteClient(st: State, a: Actor, name: string, email: string): string | undefined {
  const id = newOrgId();
  {
    need(invitesClients(st, a), "not_broker", "Only a customs brokerage invites clients", "لا يدعو العملاء إلا مكتب تخليص");
    const n = { en: name.trim(), ar: name.trim() };
    st.orgs[id] = { id, kind: "trading", profile: "importer", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email: email.trim(), ids: {} };
    st.mandates.push({ id: uid("MDT"), importer: id, broker: a.org, state: "pending", invitedBy: a.org, from: now(), shareWithCustoms: false });
    st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: email.trim(), subject: b(`${orgName(st, a.org).en} invites you to Sila, to appoint it as your customs broker`, `يدعوكم ${orgName(st, a.org).ar} إلى صلة لتفويضه مخلّصاً جمركياً لكم`), href: `/register/?invite=${id}`, kind: "invite_client" });
    audit(st, a, "broker", b(`Invited ${n.en} (${email.trim()}) as a client`, `دعا ${n.ar} (${email.trim()}) عميلاً`));
  }
  return id;
}

/** The brokerage at an e-mail: its own address, or (on Sila) the address of someone working there. */
export function brokerageAt(st: Pick<State, "orgs" | "people">, email: string): Org | undefined {
  const mail = email.trim().toLowerCase();
  const staff = new Set(Object.values(st.people).filter((p) => !p.left && p.email?.trim().toLowerCase() === mail).map((p) => p.org));
  return Object.values(st.orgs).find((o) => o.kind === "broker" && !o.removed && (o.email.trim().toLowerCase() === mail || (o.member && staff.has(o.id))));
}

/**
 * An importer inviting its customs broker, not on Sila yet: Sila e-mails the brokerage a link to register. Its name is
 * the one it registers with: until then it goes by its e-mail (`name` only where one is given). Its appointment is
 * signed as it is invited (appointBrokerByEmail) and waits for its answer once it has registered; one invited without
 * (before) is signed once it has. `file`: invited for that file, which waits for them.
 */
export function inviteBroker(st: State, a: Actor, name: string, email: string, file?: string): string | undefined {
  need(invitesBroker(st, a), "not_importer", "Only an importer invites its customs broker", "لا يدعو المخلّصَ الجمركي إلا المستورد");
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), "no_broker", "Give the brokerage's e-mail", "اذكروا البريد الإلكتروني لمكتب التخليص");
  const s = file ? ship(st, file) : undefined;
  need(!s || (s.importer === a.org && !s.broker && !s.cancelled), "has_broker", "Only your own file with no broker yet waits for a broker you invite", "لا ينتظر المخلّصَ المدعو إلا ملفكم الذي لا مخلّص له بعد");
  // the same brokerage, by its e-mail (its own, or on Sila, someone's working there), is one record
  const known = brokerageAt(st, email);
  // one on Sila already becomes this importer's broker to appoint: its appointment waits for the importer's signature
  if (known?.member) {
    need(!known.suspended, "broker_suspended", "This brokerage's account is suspended", "حساب مكتب التخليص هذا معلّق");
    need(!st.mandates.some((m) => m.importer === a.org && m.broker === known.id && m.state === "active"), "already_your_broker", "This brokerage is already your broker", "مكتب التخليص هذا مخلّصكم بالفعل");
    if (!st.mandates.some((m) => m.importer === a.org && m.broker === known.id && m.state !== "ended"))
      st.mandates.push({ id: uid("MDT"), importer: a.org, broker: known.id, state: "pending", ...(s ? { file: s.id } : {}), from: now(), shareWithCustoms: false });
    audit(st, a, "trade", b(`Added ${known.name.en}, on Sila, as customs broker to appoint`, `أضاف ${known.name.ar}، المسجّل في صلة، مخلّصاً جمركياً للتفويض`));
    if (s) {
      s.awaitingBroker = known.id;
      delete s.brokerAskedAt;
      addEvent(s, now(), b(`Waiting for the appointment of ${known.short.en} to be signed`, `بانتظار توقيع تفويض ${known.short.ar}`), nameOf(st, a));
    }
    return known.id;
  }
  const id = known?.id ?? newOrgId();
  const n = { en: name.trim() || email.trim(), ar: name.trim() || email.trim() };
  if (!known) st.orgs[id] = { id, kind: "broker", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email: email.trim(), ids: {} };
  if (!st.mandates.some((m) => m.importer === a.org && m.broker === id && m.state !== "ended"))
    st.mandates.push({ id: uid("MDT"), importer: a.org, broker: id, state: "pending", ...(s ? { file: s.id } : {}), from: now(), shareWithCustoms: false });
  st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: email.trim(), subject: b(`${orgName(st, a.org).en} invites you to Sila as its customs broker`, `يدعوكم المستورد ${orgName(st, a.org).ar} إلى صلة مخلّصاً جمركياً له`), href: `/register/?invite=${id}`, kind: "invite_broker" });
  audit(st, a, "trade", b(`Invited ${n.en} (${email.trim()}) as customs broker`, `دعا ${n.ar} (${email.trim()}) مخلّصاً جمركياً`));
  if (s) {
    s.awaitingBroker = id;
    delete s.brokerAskedAt;
    addEvent(s, now(), b(`Waiting for ${n.en}, invited as customs broker`, `بانتظار ${n.ar}، المدعو مخلّصاً جمركياً`), nameOf(st, a));
  }
  return id;
}

/**
 * The e-mail of a company not on Sila yet, corrected by whoever brought it in (canChangeEmail): its contact takes the
 * new address and the links that went to the old one stop working. An order it hasn't answered goes to the new address
 * at once, with its new link (nothing else asks for it again); a request on a shipment, or the invitation, goes again
 * when asked for. Returns the company when it has an invitation pending (its old invitation link is retired with it).
 */
export function changeEmail(st: State, a: Actor, org: string, email: string): string | undefined {
  const o = st.orgs[org];
  need(o, "no_company", "There is no such company", "لا توجد هذه الشركة");
  need(canChangeEmail(st, a, org), "not_yours", "Only the company that added it corrects its e-mail, until it registers", "لا يصحّح بريدها إلا من أضافها، إلى أن تسجّل");
  const e = email.trim();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", "Give a valid e-mail address", "اكتبوا بريداً إلكترونياً صحيحاً");
  if (e.toLowerCase() === o.email.trim().toLowerCase()) return undefined;
  const was = o.email;
  o.email = e;
  // its people are placeholders until it registers: the contact Sila writes to takes the new address
  for (const p of Object.values(st.people)) if (p.org === org && !p.left) { p.email = e; if (p.unnamed) p.name = { en: e.split("@")[0], ar: e.split("@")[0] }; }
  // the links that went to the old address stop working; nothing goes out again until it is asked for, on the shipment
  // it is for (requestItems) or as the invitation again (inviteBroker)
  for (const r of st.requests.filter((x) => x.to === org && x.state === "open")) {
    const s = st.shipments.find((x) => x.id === r.shipment);
    if (!s || s.cancelled) continue;
    r.token = newToken(); delete r.opened; delete r.sent;
    addEvent(s, now(), b(`${owns(o.short.en)} e-mail corrected to ${e}`, `صُحّح بريد ${o.short.ar} إلى ${e}`), nameOf(st, a));
    // (the order it never received: sent again now, to the address corrected)
    if (s.exporter === org && orderAwaited(s)) orderSent(st, s);
  }
  const invited = st.mandates.some((x) => x.state === "pending" && (x.broker === org || x.importer === org)) ? org : undefined;
  audit(st, a, wsOf(st, a.org), b(`Corrected the e-mail of ${o.short.en} from ${was} to ${e}`, `صحّح بريد ${o.short.ar} من ${was} إلى ${e}`));
  return invited;
}

/** A company on Sila gives the address it is contacted at: its own, set by its people. */
export function setContact(st: State, a: Actor, email: string) {
  need(canSetContact(st, a), "not_yours", "Only the company's own people set its contact e-mail", "لا يحدّد بريد التواصل إلا موظفو الشركة");
  const e = email.trim();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", "Give a valid e-mail address", "أدخلوا بريداً إلكترونياً صحيحاً");
  const o = st.orgs[a.org];
  if (o.email === e) return;
  o.email = e;
  audit(st, a, wsOf(st, a.org), b(`Set the company's contact e-mail to ${e}`, `حدّد بريد التواصل للشركة: ${e}`));
}

/** An importer gives its code in Kuwait Customs' system: the one its broker files its declarations under. */
export function setCustomsCode(st: State, a: Actor, code: string) {
  need(canSetCustomsCode(st, a), "not_yours", "Only the importer's own people give its customs code", "لا يقدّم الكود الجمركي إلا موظفو المستورد");
  const c = code.trim();
  need(c.length >= 2, "bad_customs_code", "Give the customs code as Kuwait Customs issued it", "أدخلوا الكود الجمركي كما أصدرته الجمارك");
  const o = st.orgs[a.org];
  if (o.ids.customsCode === c) return;
  o.ids = { ...o.ids, customsCode: c };
  audit(st, a, wsOf(st, a.org), b(`Set the company's customs code to ${c}`, `حدّد الكود الجمركي للشركة: ${c}`));
}

/**
 * The importer's industrial exemption certificate from the Public Authority for Industry (a licensed plant's inputs,
 * exempt from duty: GCC Unified Industrial Regulation Art. 17(1)): its number, the day issued, and the tariff codes or
 * headings it lists, as the importer gives them; or none. PAI's to grant; Sila keeps it as the importer states it.
 */
export function setIndustry(st: State, a: Actor, cert: { ref: string; on: string; codes: string[] } | null) {
  need(canSetCustomsCode(st, a), "not_yours", "Only the importer's own people give its industrial exemption certificate", "لا يقدّم شهادة الإعفاء الصناعي إلا موظفو المستورد");
  const o = st.orgs[a.org];
  if (!cert) {
    if (!o.industry) return;
    const was = o.industry.ref;
    delete o.industry;
    audit(st, a, wsOf(st, a.org), b(`Removed the industrial exemption certificate ${was}`, `حذف شهادة الإعفاء الصناعي ${was}`));
    return;
  }
  const ref = cert.ref.trim().slice(0, 80), t = now();
  need(ref, "no_ref", "Give the certificate's number, as PAI issued it", "أدخلوا رقم الشهادة كما أصدرتها الهيئة العامة للصناعة");
  need(!Number.isNaN(Date.parse(cert.on)) && kwDay(cert.on) <= kwDay(t), "bad_day", "Give the day PAI issued it, up to today", "أدخلوا يوم إصدار الهيئة لها، حتى اليوم");
  const codes = [...new Set(cert.codes.map((c) => c.replace(/\D/g, "")).filter(Boolean))];
  need(codes.length > 0 && codes.length <= 300 && codes.every((c) => c.length >= 4 && c.length <= 12), "bad_codes", "Give the tariff codes or headings it lists, each of 4 to 12 digits", "أدخلوا البنود الجمركية أو العناوين المدرجة فيها، كلٌّ من 4 إلى 12 رقماً");
  o.industry = { ref, on: new Date(cert.on).toISOString(), codes, by: a.person, at: t };
  audit(st, a, wsOf(st, a.org), b(`Gave the industrial exemption certificate ${ref}, for ${codes.length} tariff ${codes.length === 1 ? "code" : "codes"}`, `قدّم شهادة الإعفاء الصناعي ${ref}، عن ${codes.length} من البنود الجمركية`));
}

/**
 * A body's duty exemption for this shipment (exemptions.ts): the importer applied to the body (PAI under its certificate,
 * KDIPA, the ministry, the authority empowered), which tells customs, where customs applies it on the declaration; for
 * goods returned, customs reads the export declaration. The importer records it here with the body's reference (the
 * export declaration's number for goods returned): the duty estimate then leaves out the lines it covers (for goods
 * returned after repair, it charges only the value the repair added), and the broker claims it on the declaration.
 */
export function recordDutyExempt(st: State, a: Actor, shipId: string, basis: DutyBasis, ref: string, on = "", lines?: string[], added?: number) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(DUTY_BASES.includes(basis), "bad_basis", "Choose what the shipment is exempt on", "اختاروا أساس إعفاء الشحنة");
  const x = DUTY_BASIS[basis];
  need(canRecordDutyExempt(st, s, a, basis), "not_now", basis === "industry" ? "Only the importer records PAI's exemption for a shipment, once, before it is declared, for goods its certificate covers" : "Only the importer records a duty exemption for a shipment, once, before it is declared",
    basis === "industry" ? "لا يسجّل إعفاء الهيئة للشحنة إلا المستورد، مرة واحدة، قبل التصريح بها، لبضاعة تشملها شهادته" : "لا يسجّل إعفاء الشحنة من الرسوم إلا المستورد، مرة واحدة، قبل التصريح بها");
  const theirs = ref.trim().slice(0, 80), t = now();
  need(theirs, "no_ref", `Give ${lowerFirst(x.ref.en)}`, `أدخلوا ${x.ref.ar}`);
  // the body's decision for this shipment comes after the file opened; an export declaration before it
  const returned = RETURNED.includes(basis);
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && (returned || kwDay(on) >= kwDay(s.createdAt))), "bad_day",
    returned ? "Give the export declaration's day, up to today" : `Give the day it was issued: from ${fmtDate(s.createdAt, "en")} to today`,
    returned ? "أدخلوا تاريخ بيان التصدير، حتى اليوم" : `أدخلوا تاريخ إصداره: من ${fmtDate(s.createdAt, "ar")} إلى اليوم`);
  need(!returned || on, "no_day", "Give the export declaration's day", "أدخلوا تاريخ بيان التصدير");
  const day = on ? new Date(on).toISOString() : t;
  const may = exemptLines(st, s, basis), codes = basis === "industry" || !lines?.length ? may : [...new Set(lines)];
  need(codes.length > 0 && codes.every((c) => may.includes(c)), "bad_lines", "Choose the file's goods lines it covers", "اختاروا بنود البضاعة في الملف التي يشملها");
  // foreign goods re-exported are exempt only if they come back within a year of it (Art. 105(2)); Kuwaiti goods any time
  const foreign = s.lines.some((l) => codes.includes(l.hs) && l.origin !== HOME.country);
  need(basis !== "returned" || !foreign || Date.parse(day) >= Date.parse(t) - 365 * DAY, "over_a_year", "Re-exported foreign goods are exempt only if they come back within a year of their export.",
    "لا تُعفى البضائع الأجنبية المعاد تصديرها إلا إذا عادت خلال سنة من تصديرها.");
  need(basis !== "repaired" || (typeof added === "number" && Number.isFinite(added) && added > 0), "no_added", "Give the value the repair added, as its invoice states it", "أدخلوا القيمة التي أضافها الإصلاح، كما تذكرها فاتورته");
  const cert = basis === "industry" ? st.orgs[s.importer].industry!.ref : undefined;
  s.dutyExempt = { basis, ref: theirs, on: day, ...(cert ? { cert } : {}), codes, ...(basis === "repaired" ? { added } : {}), by: a.person, at: t };
  const imp = orgName(st, s.importer), n = s.lines.filter((l) => codes.includes(l.hs)).length;
  const under = cert ? b(`, under certificate ${cert}`, `، بموجب الشهادة ${cert}`) : b("", "");
  const what = basis === "repaired" ? b(`duty only on the value the repair added, ${`${invoiceCurrency(st, s)} ${added!.toLocaleString("en-US")}`}`, `الرسوم على ما أضافه الإصلاح فقط، ${`${invoiceCurrency(st, s)} ${added!.toLocaleString("en-US")}`}`) : b(`${n} of its ${s.lines.length} lines`, `${n} من بنودها الـ${s.lines.length}`);
  addEvent(s, t, b(`${imp.en} recorded ${inSentence(x.name.en)} ${theirs} for this shipment${under.en}: ${what.en}`, `سجّل المستورد ${imp.ar} ${x.name.ar} ${theirs} لهذه الشحنة${under.ar}: ${what.ar}`), nameOf(st, a));
  audit(st, a, "trade", b(`Recorded ${inSentence(x.name.en)} on ${s.id}${refIn(theirs)}`, `سجّل ${x.name.ar} في ${s.id}${refIn(theirs)}`));
  // the broker claims it on the declaration
  if (s.broker && st.orgs[s.broker]) notify(st, "broker", s.broker, fileTitle(s, b(`${imp.en} recorded ${inSentence(x.name.en)}`, `سجّل المستورد ${imp.ar} ${x.name.ar}`)),
    basis === "repaired"
      ? b(`Reference ${theirs}. The duty estimate charges only the value the repair added: claim it on the declaration.`, `المرجع ${theirs}. ولا يحسب تقدير الرسوم إلا ما أضافه الإصلاح من قيمة: اطلبوه في البيان.`)
      : b(`Reference ${theirs}${under.en}. It covers ${n} of the shipment's ${s.lines.length} lines, which the duty estimate leaves out: claim it on the declaration.`, `المرجع ${theirs}${under.ar}. ويشمل ${n} من بنود الشحنة الـ${s.lines.length}، ولا يحسب تقدير الرسوم عليها شيئاً: اطلبوه في البيان.`),
    fileHref("broker", s.id), { mail: "update" });
}
/** PAI's industrial exemption for this shipment, under the importer's certificate: the lines it lists. */
export function recordIndustry(st: State, a: Actor, shipId: string, ref: string, on = "") {
  recordDutyExempt(st, a, shipId, "industry", ref, on);
}

/**
 * A person's own address, once they opened the link Sila sent to it (routes/auth.ts): what Sila writes to them at, at
 * each company they work for. Nobody sets it for them.
 */
export function setOwnEmail(st: State, a: Actor, email: string) {
  need(canSetOwnEmail(st, a), "not_yours", "Only the person sets their own e-mail", "لا يحدّد البريد إلا صاحبه");
  const e = email.trim().toLowerCase();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", "Give a valid e-mail address", "أدخلوا بريداً إلكترونياً صحيحاً");
  const p = st.people[a.person];
  if (p.email.toLowerCase() === e) return;
  const was = p.email;
  p.email = e;
  audit(st, a, wsOf(st, a.org), b(`Changed their e-mail from ${was} to ${e}`, `غيّر بريده من ${was} إلى ${e}`));
}

/** A supplier who answered a request link finishes the pre-filled sign-up; Sila admin then verifies the company. */
export function claimAccount(st: State, a: Actor, orgId: string, contactName: string) {
  const o = st.orgs[orgId];
  need(o && orgId === a.org, "not_your_company", "An account is claimed only by its own company", "لا تطالب بالحساب إلا شركته");
  need(claimsAccount(o), "bank_by_contact", `Sila's team opens a bank's account: write to ${CONTACT}`, `يفتح فريق صلة حسابات البنوك: راسلونا على ${CONTACT}`);
  o.member = true;
  if (o.verified === "unverified") o.verified = "pending";
  const p = Object.values(st.people).find((x) => x.org === orgId);
  if (p && contactName.trim()) { p.name = { en: contactName.trim(), ar: contactName.trim() }; delete p.unnamed; }
  audit(st, a, wsOf(st, orgId), b("Registered the company from a request link", "سجّل الشركة من رابط طلب"));
  // a foreign supplier's application is the checklist it gives (giveKyb); one it already gave is under review
  if (o.kyb) { if (o.kyb.given && !o.kyb.since) applicationOf(st, o); return; }
  if (!st.verifications.some((v) => v.org === orgId && v.state === "pending_review")) {
    // what its role asks it to give (parties.ts partyPapers), each to be uploaded on its papers and checked
    const papers = papersFor(o);
    // vouched for only by a verified Kuwaiti company that sent it its link (a supplier abroad naming its bank vouches nothing)
    const by = st.requests.filter((r) => r.to === orgId).map((r) => st.orgs[r.from]).find((x) => isHome(x?.country) && x.verified === "verified");
    st.verifications.unshift({ id: uid("KYB"), org: orgId, at: now(), state: "pending_review", evidence: [
      ...(papers.length ? papers : ["EXTRACT" as DocType]).map((t) => ({ label: DOC[t].name, ok: null, note: fabricating() ? b("Uploaded at sign-up; to be checked", "رُفع عند التسجيل؛ للتحقق") : b("Not uploaded yet", "لم يُرفع بعد") })),
      ...(papers.length ? [] : [{ label: b("Authorised signatory", "المفوض بالتوقيع"), ok: null, note: b("To be checked", "للتحقق") }]),
      ...(by ? [{ label: b("Vouched for by a Kuwaiti party", "تزكية من طرف كويتي"), ok: true, note: b(`Invited by ${by.name.en} through a request link`, `بدعوة من ${by.name.ar} عبر رابط طلب`) }] : []),
      NOT_SCREENED(),
    ] });
  }
  notify(st, "admin", OPERATOR, b("New verification to review", "توثيق جديد للمراجعة"), b(`${o.short.en} finished sign-up from a request link`, `اكتمل تسجيل ${o.short.ar} من رابط طلب`), "/admin/verifications/");
}

/** A company registering itself: a trading company (importer) or a customs brokerage, with its signatory and papers. */
export type Registration = {
  kind: "trading" | "broker"; name: string; cr: string; city: string; email: string; licence: string;
  /** a trading company's code in Kuwait Customs' system (MicroClear) */
  customsCode?: string;
  person: { name: string; role: string; email: string };
};

/**
 * Registration: the company, its signatory and its papers go in at once; Sila checks them (the admin's verification
 * queue) while the company starts work, its documents showing it as pending until it is verified.
 */
/**
 * A company registers. `invite`: a trading company a broker invited (07 M1) completes the company the invitation
 * created, so the broker's pending appointment is waiting for its signature.
 */
export function registerCompany(st: State, _a: Actor | null, r: Registration, invite?: string): { org: string; person: string } {
  // invited: a broker's client company, or an importer's broker, waiting to be completed
  const invited = invite && st.orgs[invite] && !st.orgs[invite].member && !st.orgs[invite].removed && st.orgs[invite].kind === r.kind && (r.kind === "broker" || st.orgs[invite].profile === "importer") ? invite : undefined;
  const org = invited ?? newOrgId(8), person = `p-${org.slice(4)}`;
  {
    const t = now();
    const name = { en: r.name.trim(), ar: r.name.trim() };
    st.orgs[org] = {
      id: org, kind: r.kind, profile: r.kind === "trading" ? "importer" : undefined, name, short: name, country: HOME.country, city: { en: r.city.trim() || HOME.city.en, ar: r.city.trim() || HOME.city.ar },
      verified: "pending", member: true, email: r.email.trim(),
      ids: r.kind === "trading" ? { cr: r.cr.trim(), importLicence: r.licence.trim() || undefined, customsCode: r.customsCode?.trim() || undefined } : { cr: r.cr.trim(), brokerLicence: r.licence.trim() },
    };
    st.people[person] = { id: person, org, name: { en: r.person.name.trim(), ar: r.person.name.trim() }, role: { en: r.person.role.trim() || "Signatory", ar: r.person.role.trim() || "مفوض بالتوقيع" }, admin: true, licence: r.kind === "broker" ? r.licence.trim() : undefined, email: r.person.email.trim() };
    // the numbers it registers with; the papers themselves are the registration's next step (addPaper), before it
    // opens a file or takes an appointment (papersMissing)
    st.verifications.unshift({ id: uid("KYB"), org, at: t, state: "pending_review", evidence: [
      { label: b("Commercial registration", "السجل التجاري"), ok: null, note: b(`${r.cr.trim()}: to be checked against the registry`, `${r.cr.trim()}: للتحقق مقابل السجل`) },
      r.kind === "broker"
        ? { label: b("Customs broker licence", "رخصة التخليص الجمركي"), ok: null, note: b(`${r.licence.trim()}: to be checked with customs`, `${r.licence.trim()}: للتحقق لدى الجمارك`) }
        : { label: b("Import licence", "رخصة الاستيراد"), ok: r.licence.trim() ? null : false, note: r.licence.trim() ? b(`${r.licence.trim()}: to be checked`, `${r.licence.trim()}: للتحقق`) : b("Not given yet", "لم تُقدَّم بعد") },
      ...(r.kind === "trading" ? [{ label: b("Customs code", "الكود الجمركي"), ok: r.customsCode?.trim() ? null : false, note: r.customsCode?.trim() ? b(`${r.customsCode.trim()}: to be checked with customs`, `${r.customsCode.trim()}: للتحقق لدى الجمارك`) : b("Not given yet", "لم يُقدَّم بعد") }] : []),
      { label: b("Authorised signatory", "المفوض بالتوقيع"), ok: null, note: b(`${r.person.name.trim()}, ${r.person.email.trim()}`, `${r.person.name.trim()}، ${r.person.email.trim()}`) },
      NOT_SCREENED(),
    ] });
    // Sila's reviewers hear of it once its papers are all given and Sila's checks are in (applicationReady, checksIn)
    // the broker who invited them hears they're on Sila; the appointment waits for their signature
    for (const m of st.mandates.filter((x) => x.importer === org && x.state === "pending")) notify(st, "broker", m.broker, b(`${r.name.trim()} registered on Sila`, `اكتمل تسجيل ${r.name.trim()} في صلة`), b("It signs your appointment as its broker once Sila has verified it.", "يوقّع تفويضكم مخلّصاً له بعد أن توثّقه صلة."), "/broker/clients/", { mail: "registered" });
    // the importer who invited its broker hears it is on Sila: the appointment waits for the importer's signature
    for (const m of st.mandates.filter((x) => x.broker === org && x.state === "pending")) notify(st, "trade", m.importer, b(`${r.name.trim()} registered on Sila`, `سجّل ${r.name.trim()} في صلة`), b("Sign its appointment as your customs broker: the files waiting for it go to it once it accepts.", "وقّعوا تفويضه مخلّصاً جمركياً لكم، فتصله الملفات التي تنتظره عند قبوله."), "/trade/partners/", { mail: "registered" });
    // one the importer signed as it invited them: asked of the brokerage once Sila has verified it (appointmentAsked),
    // and the importer hears it is on Sila
    for (const m of st.mandates.filter((x) => x.broker === org && x.state === "requested"))
      notify(st, "trade", m.importer, b(`${r.name.trim()} registered on Sila`, `سجّل ${r.name.trim()} في صلة`), b("It answers your appointment once Sila has verified it: the files waiting for it go to it once it accepts.", "يردّ على تفويضكم بعد أن توثّقه صلة، فتصله الملفات التي تنتظره عند قبوله."), "/trade/partners/", { mail: "registered" });
    st.audit.unshift({ at: t, who: b(`${r.person.name.trim()} (${r.name.trim()})`, `${r.person.name.trim()} (${r.name.trim()})`), what: b("Registered the company", "سجّل الشركة"), ws: r.kind === "broker" ? "broker" : "trade", org, id: uid("AU") });
  }
  return { org, person };
}

// ------------------------------------------------------------------ teams

export type NewMember = { name: string; email: string; title?: string; admin?: boolean; licence?: string };

/** Sila checks a broker's own licence with customs before they can approve declarations. */
function checkLicence(st: State, p: Person) {
  const o = st.orgs[p.org];
  const id = uid("KYB");
  st.verifications.unshift({ id, org: p.org, person: p.id, at: now(), state: "pending_review", evidence: [
    { label: b("Customs broker licence", "رخصة التخليص الجمركي"), ok: null, note: b(`${p.licence ?? ""}: to be checked with customs`, `${p.licence ?? ""}: للتحقق لدى الجمارك`) },
    { label: b("Added by", "أضافه"), ok: true, note: b(`An admin of ${o.short.en}`, `مسؤول في ${o.short.ar}`) },
  ] });
  p.checking = id;
  notify(st, "admin", OPERATOR, b("New verification to review", "توثيق جديد للمراجعة"), b(`${o.short.en}: ${owns(p.name.en)} broker licence`, `${o.short.ar}: رخصة ${p.name.ar} للتخليص الجمركي`), "/admin/verifications/");
}
/** Drop a licence check that no longer applies. */
function dropCheck(st: State, p: Person) {
  if (p.checking) st.verifications = st.verifications.filter((x) => x.id !== p.checking || x.state !== "pending_review");
  p.checking = undefined;
}

/**
 * A seat that ends. The person stays named on the history, which each file's record keeps for the years the law asks;
 * the address they were reached at goes with the seat (the privacy policy: personal data is deleted once the account
 * closes). Their sign-in goes on the server once no seat is left (core/hooks.ts).
 */
function seatEnds(st: State, p: Person, at = now()) {
  p.left = at;
  dropCheck(st, p);
  p.email = "";
}

/**
 * Adding a colleague: they get an e-mail invitation to set their sign-in and show as invited until they first sign in.
 * The head of a customs post gives officer access at that post. A broker's licence is checked by Sila before they
 * approve declarations.
 */
export function addMember(st: State, a: Actor, m: NewMember): string | undefined {
  const id = `p-${uid("").toLowerCase().slice(1, fabricating() ? 9 : undefined)}`;
  {
    const by = st.people[a.person];
    const ws = wsOf(st, a.org);
    need(isTeamAdmin(st, a), "not_admin", "Only an admin of the company changes its team", "لا يغيّر فريق الشركة إلا مسؤولها");
    const email = m.email.trim().toLowerCase();
    need(!Object.values(st.people).some((x) => x.org === a.org && !x.left && x.email?.trim().toLowerCase() === email), "already_on_team", "Someone on the team already has this e-mail", "لدى أحد أعضاء الفريق هذا البريد بالفعل");
    const name = { en: m.name.trim(), ar: m.name.trim() };
    const licence = ws === "broker" ? m.licence?.trim() || undefined : undefined;
    const title = m.title?.trim();
    const p: Person = { id, org: a.org, name, email: m.email.trim(), invited: now(),
      role: title ? { en: title, ar: title } : ws === "customs" && by.post ? b(`Officer · ${POSTS[by.post].name.en}`, `موظف جمركي · ${POSTS[by.post].name.ar}`) : b("", ""),
      admin: ws === "customs" ? undefined : m.admin || undefined, licence, post: ws === "customs" ? by.post : undefined };
    st.people[id] = p;
    if (licence) checkLicence(st, p);
    audit(st, a, ws, b(`Added ${name.en} (${p.email})`, `أضاف ${name.ar} (${p.email})`), p.post);
  }
  return id;
}

// ---------------------------------------------------------------- people asking to join customs from a colleague's link
/** How long a link to join can be made for, in days: a week unless its maker picks otherwise. */
export const JOIN_DAYS = { min: 1, max: 30, usual: 7 };
/** Asks waiting at one link at once: a link passed too far stops taking more until a head decides them. */
export const JOIN_WAITING = 50;
const joinsOf = (o: Org) => (o.joins ??= { links: [], asks: [] });
const domainOk = (d: string) => /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d);
/** The heads at customs: who hears of an ask, and decides it. */
const customsHeads = (st: State, org: string) => Object.values(st.people).filter((p) => p.org === org && isAdmin(p));

/**
 * Anyone at customs makes a link for colleagues to ask to join (the owner, 1 November: every officer invites, a head
 * approves), for some days, from addresses at one domain if they give one. Their link before it stops: one open link a
 * person. No post: who joins may not work at one, and Sila doesn't assume it. Whoever opens it confirms their address
 * and waits; a head decides (decideJoin).
 */
export function openJoinLink(st: State, a: Actor, o: { days?: number; domain?: string }) {
  need(canOpenJoinLink(st, a), "not_customs", "Only someone at customs makes a link to join it", "لا ينشئ رابط الانضمام إلا من يعمل في الجمارك");
  const days = Math.round(o.days ?? JOIN_DAYS.usual);
  need(days >= JOIN_DAYS.min && days <= JOIN_DAYS.max, "join_days", `A link lasts ${JOIN_DAYS.min} to ${JOIN_DAYS.max} days`, `يصلح الرابط من ${JOIN_DAYS.min} إلى ${JOIN_DAYS.max} يوماً`);
  const domain = o.domain?.trim().toLowerCase().replace(/^@/, "") || undefined;
  need(!domain || domainOk(domain), "join_domain", "Give the domain of the addresses, like customs.gov.kw", "اذكروا نطاق العناوين، مثل customs.gov.kw");
  const j = joinsOf(st.orgs[a.org]), at = now();
  for (const l of j.links) if (l.by === a.person && !l.off) l.off = { at, by: a.person };
  const id = uid("JL");
  j.links.unshift({ id, by: a.person, at, until: new Date(clock() + days * DAY).toISOString(), ...(domain ? { domain } : {}) });
  audit(st, a, "customs", b(`Made a link for colleagues to ask to join, for ${enDays(days)}${domain ? `, from addresses at ${domain}` : ""}`,
    `أنشأ رابطاً ليطلب الزملاء الانضمام، صالحاً لمدة ${arDaysOf(days)}${domain ? `، من العناوين في ${domain}` : ""}`));
  return id;
}

/** Its maker, or a head, switches a link off: it opens no more; the asks already made still wait for a decision. */
export function closeJoinLink(st: State, a: Actor, link: string) {
  need(canCloseJoinLink(st, a, link), "not_yours", "Only who made the link, or a head, switches it off", "لا يوقف الرابط إلا منشئه أو رئيس");
  const l = st.orgs[a.org].joins!.links.find((x) => x.id === link)!;
  l.off = { at: now(), by: a.person };
  audit(st, a, "customs", b("Switched off a link to join", "أوقف رابط انضمام"));
}

/**
 * Someone asking to join from a link, once their address is confirmed (the server's /api/join, or the e-mail a
 * colleague had Sila send them): it waits for a head, and every head hears of it. Only the server sends it.
 */
export function askToJoin(st: State, a: Actor, link: string, m: { name: string; email: string; title?: string; lang?: "en" | "ar" }) {
  const org = Object.values(st.orgs).find((o) => o.kind === "customs" && o.joins?.links.some((l) => l.id === link));
  const l = org?.joins?.links.find((x) => x.id === link);
  need(!!org && joinLinkOpen(l), "join_closed", "This link no longer opens: ask for a new one", "لم يعد هذا الرابط يعمل: اطلبوا رابطاً جديداً");
  const email = m.email.trim(), name = m.name.trim(), title = m.title?.trim() || undefined, low = email.toLowerCase();
  need(name.length >= 2, "no_name", "Give your name", "اذكروا اسمكم");
  need(!l!.domain || low.endsWith(`@${l!.domain}`), "join_domain_only", `This link takes addresses at ${l!.domain} only`, `لا يقبل هذا الرابط إلا العناوين في ${l!.domain}`);
  need(!Object.values(st.people).some((p) => p.org === org!.id && !p.left && p.email.trim().toLowerCase() === low), "already_on_team", "Someone at customs already has this e-mail", "لدى أحد العاملين في الجمارك هذا البريد الإلكتروني");
  const j = joinsOf(org!);
  need(!j.asks.some((x) => !x.decided && x.email.toLowerCase() === low), "join_waiting", "You have already asked: a head decides", "سبق أن طلبتم: والقرار لرئيس");
  need(j.asks.filter((x) => x.link === link && !x.decided).length < JOIN_WAITING, "join_full", "Too many are waiting on this link: speak to whoever sent it", "ينتظر كثيرون على هذا الرابط: راجعوا من أرسله");
  const id = uid("JA"), via = st.people[l!.by]?.name;
  j.asks.unshift({ id, link, name, email, ...(title ? { title } : {}), ...(m.lang ? { lang: m.lang } : {}), at: now() });
  // (in the log of the post whose head made the link: the asker has none yet)
  audit(st, a, "customs", b(`${name} (${email}) asked to join${via ? ` from ${owns(via.en)} link` : " from a link"}`, `طلب ${name} (${email}) الانضمام${via ? ` من رابط ${via.ar}` : " من رابط"}`), st.people[l!.by]?.post);
  for (const h of customsHeads(st, org!.id))
    notify(st, "customs", org!.id, b(`${name} asks to join customs`, `يطلب ${name} الانضمام إلى الجمارك`),
      b(`${name} (${email}${title ? `, ${title}` : ""}) asked${via ? ` from ${owns(via.en)} link` : ""}. Approve or refuse it under Officers and access.`,
        `طلب ${name} (${email}${title ? `، ${title}` : ""})${via ? ` من رابط ${via.ar}` : ""}. وافقوا أو ارفضوا في الموظفين والصلاحيات.`),
      "/customs/officers/", { person: h.id, mail: "account" });
  return id;
}

/**
 * A head approves an ask (the person is added as an officer at customs, under the title they gave, at no post, and
 * invited by e-mail to set their sign-in) or refuses it (the server tells them by e-mail). Returns the new person, when
 * approved.
 */
export function decideJoin(st: State, a: Actor, ask: string, ok: boolean): string | undefined {
  need(canDecideJoin(st, a, ask), "not_head", "Only a head at customs decides who joins it", "لا يقرر الانضمام إلا رئيس في الجمارك");
  const x = st.orgs[a.org].joins!.asks.find((y) => y.id === ask)!, at = now(), low = x.email.toLowerCase();
  if (!ok) {
    x.decided = { ok: false, by: a.person, at };
    audit(st, a, "customs", b(`Refused ${owns(x.name)} ask to join (${x.email})`, `رفض طلب ${x.name} الانضمام (${x.email})`));
    return undefined;
  }
  need(!Object.values(st.people).some((p) => p.org === a.org && !p.left && p.email.trim().toLowerCase() === low), "already_on_team", "Someone at customs already has this e-mail", "لدى أحد العاملين في الجمارك هذا البريد الإلكتروني");
  const id = `p-${uid("").toLowerCase().slice(1, fabricating() ? 9 : undefined)}`;
  st.people[id] = { id, org: a.org, name: { en: x.name, ar: x.name }, email: x.email, invited: at,
    role: x.title ? { en: x.title, ar: x.title } : b("Officer", "موظف جمركي") };
  x.decided = { ok: true, by: a.person, at, person: id };
  audit(st, a, "customs", b(`Added ${x.name} (${x.email}), who asked to join from a link`, `أضاف ${x.name} (${x.email}) بعد طلبه الانضمام من رابط`));
  return id;
}

/**
 * Sila adds a person at a company: the head of a customs post (with the post), an agency's head, a line's or a bank's
 * first person, or another seat at a trading company or brokerage. They get an invitation by e-mail and add their own
 * colleagues from then on; a trading company or brokerage hears that Sila added someone to its team.
 */
export function addPersonAt(st: State, a: Actor, org: string, m: NewMember & { post?: string }): string | undefined {
  need(!!st.orgs[org] && !st.orgs[org].removed, "no_company", "That company isn't in the directory: reload the page and try again", "هذه الجهة ليست في الدليل: أعيدوا تحميل الصفحة وحاولوا مجدداً");
  need(canAddPersonAt(st, a, org), "not_sila", "Only Sila's staff add a person at a company with an account", "لا يضيف شخصاً في شركة لها حساب إلا موظفو صلة");
  const o = st.orgs[org];
  need(o.kind !== "customs" || !m.post || POSTS[m.post], "no_post", "Pick one of the customs posts", "اختاروا أحد المراكز الجمركية");
  const email = m.email.trim().toLowerCase();
  // a line's, agent's or bank's desk named by its mailbox (it opened the links Sila sent): opening its account gives
  // that mailbox a name and a seat, rather than a second person with the same address
  // (named or not: whoever signed on the bank's link named themselves, and is still that mailbox with no account;
  // manual run M6, 12 November: "Someone there already has this e-mail" for the bank's own contact)
  const desk = o.kind === "carrier" || o.kind === "bank" ? Object.values(st.people).find((x) => x.org === org && !x.left && !x.invited && x.email?.trim().toLowerCase() === email) : undefined;
  need(!!desk || !Object.values(st.people).some((x) => x.org === org && !x.left && x.email?.trim().toLowerCase() === email), "already_on_team", "Someone there already has this e-mail", "لدى أحد العاملين هناك هذا البريد الإلكتروني");
  const id = desk?.id ?? `p-${uid("").toLowerCase().slice(1, fabricating() ? 9 : undefined)}`;
  const name = { en: m.name.trim(), ar: m.name.trim() };
  const title = m.title?.trim();
  // (another seat on a company's own team is no one's head: the title it is given, if any)
  const team = o.kind === "trading" || o.kind === "broker";
  st.people[id] = { ...(desk ?? {}), id, org, name, email: m.email.trim(), invited: now(), admin: true,
    role: title ? { en: title, ar: title } : team ? b("", "") : o.kind === "customs" ? (m.post ? b(`Head of post · ${POSTS[m.post].name.en}`, `رئيس المركز · ${POSTS[m.post].name.ar}`) : b("Head · Pre-arrival desk, all posts", "رئيس مكتب ما قبل الوصول، كل المراكز")) : b("Head", "الرئيس"),
    post: o.kind === "customs" ? m.post : undefined };
  delete st.people[id].unnamed;
  // the company hears that someone was added to its team other than by its own admins
  if (team) {
    const ws = wsOf(st, org);
    notify(st, ws, org, b(`Sila's team added ${name.en} to your team`, `أضاف فريق صلة ${name.ar} إلى فريقكم`),
      b(`${name.en} (${m.email.trim()}) is invited to work for ${o.short.en}. If your company didn't ask for it, remove them from your team and tell Sila.`,
        `دُعي ${name.ar} (${m.email.trim()}) للعمل لدى ${o.short.ar}. إن لم تطلب شركتكم ذلك، أزيلوه من فريقكم وأبلغوا صلة.`),
      ws === "broker" ? "/broker/team/" : "/trade/settings/");
  }
  // a bank's, line's or ship agent's first person opens its account: Sila's team onboarded it when it got in touch, so
  // it is verified (the owner, 3 November: lines and agents as banks). One that came in from a file's link registers
  // there and gives its papers to Sila's reviewer instead
  if ((o.kind === "bank" || o.kind === "carrier") && (!o.member || o.verified !== "verified")) {
    o.member = true; o.verified = "verified";
    audit(st, a, "admin", b(`Opened ${owns(o.short.en)} account on Sila`, `فتح حساب ${o.short.ar} في صلة`));
  }
  audit(st, a, "admin", b(`Added ${name.en} (${m.email.trim()}) at ${o.short.en}`, `أضاف ${name.ar} (${m.email.trim()}) في ${o.short.ar}`));
  return id;
}

/** Sila removing someone it added at customs, an agency, a line or a bank: one who left, or added by mistake. */
export function removePersonAt(st: State, a: Actor, org: string, personId: string) {
  need(canRemovePersonAt(st, a, org, personId), "not_removable", "Sila removes people it added at customs, the agencies, lines and banks", "تزيل صلة من أضافتهم في الجمارك والجهات والخطوط والبنوك");
  const p = st.people[personId], o = st.orgs[org];
  seatEnds(st, p);
  audit(st, a, "admin", b(`Removed ${owns(p.name.en)} access at ${o.short.en}`, `ألغى صلاحية ${p.name.ar} في ${o.short.ar}`), p.post);
}

/** Sila corrects the name of someone at customs, an agency, a line or a bank. */
export function renamePersonAt(st: State, a: Actor, org: string, personId: string, name: Bi) {
  need(canRenamePersonAt(st, a, org, personId), "not_yours", "Sila names only people at customs, the agencies, lines and banks", "لا تسمّي صلة إلا الأشخاص في الجمارك والجهات والخطوط والبنوك");
  const en = name.en.trim(), ar = name.ar.trim() || en;
  need(en, "no_name", "Give the name", "أدخلوا الاسم");
  const p = st.people[personId], o = st.orgs[org], was = p.name;
  p.name = { en, ar };
  audit(st, a, "admin", b(`Renamed ${was.en} to ${en} at ${o.short.en}`, `غيّر اسم ${was.ar} إلى ${ar} في ${o.short.ar}`), p.post);
}

export type NewOrg = { kind: "carrier" | "bank"; name: { en: string; ar: string }; email: string; country: string; city?: string; modes?: Mode[] }
  | { kind: "agency"; body: string; email: string };

/**
 * Sila adds a shipping line or agent to the directory files choose from: verified, since Sila adds it itself. The same
 * e-mail for the same kind is the same company. A bank that got in touch is added the same way, once Sila's team has
 * onboarded it (a licensed Kuwaiti bank by the name the Central Bank lists): its account opens with its first person
 * (addPersonAt). Or it puts a body the tariff names for releases on Sila as an agency, answering for the tariff's
 * numbers for it and its departments (law.ts): one agency per body. Its head is added next (addPersonAt), and adds the
 * colleagues.
 */
export function addOrg(st: State, a: Actor, d: NewOrg): string | undefined {
  need(canAddOrg(st, a), "not_sila", "Only Sila's staff add to the directory", "لا يضيف إلى الدليل إلا موظفو صلة");
  if (d.kind === "agency") {
    // (agencies are set aside in the MVP: no desk opens for one: docs/build/MVP-PLAN.md §1)
    need(agenciesOn(), "agencies_set_aside", "Agencies don't have desks on Sila yet", "لا مكاتب للجهات الحكومية على صلة بعد");
    const body = AGENCY_BODIES.find((x) => x.id === d.body);
    need(body, "not_a_body", "Pick a body that acts on a file before the goods arrive: only those have a desk on Sila", "اختاروا جهة تعمل على الملف قبل وصول البضاعة: لا مكتب على صلة إلا لها");
    const known = Object.values(st.orgs).find((o) => o.kind === "agency" && !o.removed && authority(o) === body.id);
    if (known) return known.id;
    const id = newOrgId();
    st.orgs[id] = { id, kind: "agency", name: body.name, short: bodyShort(body.id), country: HOME.country, city: HOME.city,
      verified: "verified", member: true, email: d.email.trim(), ids: {}, agencies: DESKS[body.id] };
    audit(st, a, "admin", b(`Put ${body.name.en} on Sila (${d.email.trim()})`, `أضاف ${body.name.ar} إلى صلة (${d.email.trim()})`));
    return id;
  }
  const email = d.email.trim().toLowerCase();
  const known = Object.values(st.orgs).find((o) => o.kind === d.kind && !o.removed && o.email.trim().toLowerCase() === email);
  if (known) return known.id;
  const id = newOrgId();
  const name = (d.kind === "bank" ? kwBank(d.name.en)?.name : undefined) ?? { en: d.name.en.trim(), ar: d.name.ar.trim() || d.name.en.trim() };
  const city = d.city?.trim() ?? "";
  st.orgs[id] = { id, kind: d.kind, name, short: name, country: d.country, city: { en: city, ar: city }, verified: "verified", member: false, email: d.email.trim(), ids: {},
    ...(d.kind === "carrier" && d.modes?.length ? { modes: MODES.filter((m) => d.modes!.includes(m)) } : {}) };
  // its desk, who opens the links Sila sends and signs on them by name
  st.people[`p-${id}`] = contactFor(id, d.email, d.kind);
  audit(st, a, "admin", b(`Added ${name.en} (${d.email.trim()}) to the directory`, `أضاف ${name.ar} (${d.email.trim()}) إلى الدليل`));
  return id;
}

/** Turning someone's admin or licence on or off. Admins change others, not themselves; customs heads are appointed. */
export function setAccess(st: State, a: Actor, personId: string, change: { admin?: boolean; licence?: string | null }) {
  const p = st.people[personId];
  const ws = wsOf(st, a.org);
  need(isTeamAdmin(st, a), "not_admin", "Only an admin of the company changes its team", "لا يغيّر فريق الشركة إلا مسؤولها");
  need(onTeam(st, a, personId), "not_colleague", "That person isn't on your team", "هذا الشخص ليس في فريقكم");
  need(changesAccess(st, a, personId), "own_access", "Admins change others' access, not their own", "يغيّر المسؤول صلاحيات غيره لا صلاحياته");
  need(ws !== "customs", "appointed", "At customs, the heads of post are appointed, not switched on here", "رؤساء المراكز الجمركية يُعيَّنون ولا تُمنح صلاحيتهم هنا");
  if (change.admin !== undefined) {
    p.admin = change.admin || undefined;
    audit(st, a, ws, change.admin ? b(`Made ${p.name.en} an admin`, `جعل ${p.name.ar} مسؤولاً`) : b(`${p.name.en} is no longer an admin`, `لم يعد ${p.name.ar} مسؤولاً`));
  }
  if (change.licence !== undefined && ws === "broker") {
    dropCheck(st, p);
    p.licence = change.licence?.trim() || undefined;
    if (p.licence) checkLicence(st, p);
    audit(st, a, ws, p.licence ? b(`Added ${owns(p.name.en)} broker licence ${p.licence}`, `أضاف رخصة ${p.name.ar} للتخليص الجمركي ${p.licence}`) : b(`${p.name.en} no longer approves declarations`, `لم يعد ${p.name.ar} يعتمد البيانات`));
  }
}

/** Removing someone's access. Their name stays on what they did. A head of post removes officers of that post only. */
export function removeMember(st: State, a: Actor, personId: string) {
  const by = st.people[a.person], p = st.people[personId];
  const ws = wsOf(st, a.org);
  need(isTeamAdmin(st, a), "not_admin", "Only an admin of the company changes its team", "لا يغيّر فريق الشركة إلا مسؤولها");
  need(onTeam(st, a, personId), "not_colleague", "That person isn't on your team", "هذا الشخص ليس في فريقكم");
  need(changesAccess(st, a, personId), "own_access", "Admins change others' access, not their own", "يغيّر المسؤول صلاحيات غيره لا صلاحياته");
  // (a head removes the officers of its post, and those at no post: who joined from a link, not placed at one)
  need(ws !== "customs" || ((p.post === by.post || !p.post) && !p.admin), "other_post", "A head of post removes officers of that post, or at no post, only", "لا يزيل رئيس المركز إلا موظفي مركزه أو من ليسوا في مركز");
  leavesBehind(st, p, "theirs");
  seatEnds(st, p);
  audit(st, a, ws, b(`Removed ${owns(p.name.en)} access`, `ألغى صلاحية ${p.name.ar}`), p.post);
}

/** What ending a seat would leave its company without (policy.ts seatEndBlock), refused. */
function leavesBehind(st: State, p: Person, who: "own" | "theirs") {
  const block = seatEndBlock(st, p, who);
  need(!block, block?.code ?? "", block?.reason.en ?? "", block?.reason.ar ?? "");
}

/**
 * A person deleting their own account, a seat at a time: the server ends every seat the account holds after they sign in
 * again, then its sign-in (routes/auth.ts). They come off the team as when an admin removes them.
 */
export function closeAccount(st: State, a: Actor) {
  const p = st.people[a.person];
  need(onTeam(st, a, a.person), "not_colleague", "That person isn't on your team", "هذا الشخص ليس في فريقكم");
  leavesBehind(st, p, "own");
  seatEnds(st, p);
  audit(st, a, wsOf(st, a.org), b("Deleted their account", "حذف الحساب"), p.post);
}

/**
 * Sila deleting someone's account at their request, a seat at a time (the server ends every seat the account holds:
 * routes/admin.ts), on the same terms as their own deletion.
 */
export function deleteAccountOf(st: State, a: Actor, personId: string, reason: string) {
  need(isSila(st, a), "not_sila", "Only Sila's staff delete someone else's account", "لا يحذف حساب شخص آخر إلا موظفو صلة");
  const p = st.people[personId], why = reason.trim();
  need(p && !p.left, "no_person", "There is no such person on Sila", "لا يوجد هذا الشخص في صلة");
  need(why, "no_reason", "Say why the account is deleted", "اذكروا سبب حذف الحساب");
  const o = st.orgs[p.org];
  leavesBehind(st, p, "theirs");
  seatEnds(st, p);
  audit(st, a, "admin", b(`Deleted ${owns(p.name.en)} account at ${o.short.en}: ${why}`, `حذف حساب ${p.name.ar} في ${o.short.ar}: ${why}`));
}

/**
 * A company's admin closing its account. Its people's seats end and its appointments with brokers or clients end, as when
 * Sila removes a company (removeOrg), once no file it is on is still in progress, so no other party's file is left
 * waiting on it. Its declared and cancelled files stay, as the record the law keeps.
 */
export function closeCompany(st: State, a: Actor) {
  const o = st.orgs[a.org];
  need(isTeamAdmin(st, a), "not_admin", "Only an admin of the company closes its account", "لا يغلق حساب الشركة إلا مسؤولها");
  need(canCloseCompany(st, a), "not_closable", "This account is closed by Sila's team", "يغلق فريق صلة هذا الحساب");
  const open = st.shipments.filter((s) => !s.cancelled && !isDeclared(s) && (partiesOf(s).includes(a.org) || s.line === a.org || s.awaitingBroker === a.org));
  need(!open.length, "files_in_progress", `Finish or cancel these files first: ${listIn(open.map((s) => s.id), "en", { and: false })}`, `أكملوا هذه الملفات أو ألغوها أولاً: ${listIn(open.map((s) => s.id), "ar", { and: false })}`);
  const at = now(), why = "Closed by the company";
  o.removed = { at, reason: why };
  o.suspended = { at, reason: why };
  for (const p of Object.values(st.people)) if (p.org === a.org && !p.left) seatEnds(st, p, at);
  for (const m of st.mandates) if ((m.importer === a.org || m.broker === a.org) && m.state !== "ended") m.state = "ended";
  audit(st, a, wsOf(st, a.org), b("Closed the company's account", "أغلق حساب الشركة"));
}

/** An invited colleague signing in for the first time. */
export function joined(st: State, a: Actor) {
  const p = st.people[a.person];
  if (p?.invited && p.org === a.org) p.invited = undefined;
}

// ------------------------------------------------------------------ broker

export function returnItem(st: State, a: Actor, shipId: string, key: string, reason: Bi) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  // the importer, or the broker it released the document to, sends it back
  need(it, "no_item", "There is no such document on the file's checklist", "لا يوجد هذا المستند في قائمة الملف");
  stillOpen(s);
  need(it.doc, "nothing_sent", "Nothing was sent yet to send back", "لم يُرسل شيء بعد لإعادته");
  need(a.org === s.importer || a.org === s.broker, "not_importer_side", "Only the importer, or the broker it released the document to, sends a document back", "لا يعيد المستند إلا المستورد أو المخلّص الذي أُفرج له عنه");
  need(it.owner !== a.org, "own_document", "A document isn't sent back by its own sender: send the corrected one", "لا يعيد المرسل مستنده: أرسلوا النسخة المصححة");
  need(canReturn(st, a, s, it), "not_released", "The document hasn't been sent to you", "لم يُرسل إليكم هذا المستند");
  need(reason.en.trim(), "no_reason", "Say what to correct", "اذكروا ما يجب تصحيحه");
  // a credit its bank issued is amended, never corrected: the applicant asks its bank for an amendment, and the credit
  // stands and binds as issued until the beneficiary accepts one (UCP 600, Art. 7(b), 10)
  if (bankCredit(st, it)) {
    need(actsAsImporter(st, s, a), "not_importer", "Only the applicant asks its bank for an amendment", "لا يطلب تعديل الاعتماد إلا طالب فتحه");
    it.amendAsked = { reason, at: now(), by: a.person };
    addEvent(s, now(), b(`Amendment to the letter of credit asked of ${orgName(st, it.owner).en}`, `طُلب من ${orgName(st, it.owner).ar} تعديل الاعتماد المستندي`), nameOf(st, a), "applicant");
    notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`${orgName(st, a.org).en} asks for an amendment to the letter of credit`, `${orgName(st, a.org).ar} تطلب تعديل الاعتماد المستندي`)), reason, fileHref(wsOf(st, it.owner), s.id), { mail: "correction" });
    return;
  }
  // a bill issued in Sila is corrected by its issuer as an amendment: a new version of the same bill
  if (s.bl?.doc && it.doc === s.bl.doc) { askAmendment(st, a, shipId, reason.en); return; }
  // a paper bill whose originals are out is corrected against the full set: it goes back to the bill's sender, which has
  // the carrier issue the corrected bill, so no earlier original stays in circulation (whoever holds one may claim the
  // goods). Gone through the banks, the set is with the bank: the correction goes through it
  const owed = it.type === "BL" && !st.docs[it.doc]?.ebl && s.originalsSent ? originalsOwed(st, s) : undefined;
  need(!owed?.bills || owed.how !== "bank", "originals_at_bank", `The original bills of lading are with ${orgName(st, owed?.to ?? "").en}: a corrected bill is issued against the full set, which the bank holds`,
    `أصول سند الشحن لدى ${orgName(st, owed?.to ?? "").ar}: يصدر سند الشحن المصحح مقابل المجموعة الكاملة، وهي لدى البنك`);
  it.state = "needs_correction"; it.reason = reason; it.returnedBy = a.person; it.returnedAt = now();
  addEvent(s, now(), b(`${it.label.en} returned for correction`, `أُعيد للتصحيح: ${it.label.ar}`), nameOf(st, a));
  if (owed?.bills) {
    s.originalsBack = { from: owed.to, to: owed.from, at: now(), by: a.person };
    addEvent(s, now(), b(`The original bills of lading go back to ${orgName(st, owed.from).en} first: the corrected bill is issued against the full set`,
      `تعود أصول سند الشحن أولاً إلى ${orgName(st, owed.from).ar}: يصدر سند الشحن المصحح مقابل المجموعة الكاملة`), nameOf(st, a));
  }
  notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`${docOn(s, it.type, "short").en} needs correction`, `${docOn(s, it.type, "short").ar} بحاجة إلى تصحيح`)), reason, fileHref(wsOf(st, it.owner), s.id), { mail: "correction" });
  // the importer, who deals with its supplier, hears of it on its desk (the day's e-mail), unless it sent it back
  if (a.org !== s.importer && it.owner !== s.importer) notify(st, "trade", s.importer, fileTitle(s, b(`${docOn(s, it.type, "short").en} sent back to ${orgName(st, it.owner).en}`, `إعادة ${docOn(s, it.type, "short").ar} إلى ${orgName(st, it.owner).ar} للتصحيح`)), reason, `/trade/shipment/?id=${s.id}`);
}

export function prepareDeclaration(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const open = needNone(prepareBlockers(st, s, a));
  s.declaration = { ...s.declaration, state: "draft", preparedBy: a.person, preparedAt: now() };
  addEvent(s, now(), b("Declaration sheet prepared", "أُعدّت ورقة البيان"), nameOf(st, a), "gov");
  goneAhead(st, s, a, "prepare", open);
  // prepared by someone without the licence: the brokerage's licensed brokers approve it, and hear of it
  if (!isLicensed(st.people[a.person])) for (const p of Object.values(st.people).filter((x) => x.org === a.org && isLicensed(x)))
    notify(st, "broker", a.org, fileTitle(s, b(`Declaration to approve`, `بيان للاعتماد`)), b(`${nameOf(st, a).en} prepared it`, `أعدّه ${nameOf(st, a).ar}`), `/broker/declaration/?id=${s.id}`, { person: p.id, mail: "approve" });
  audit(st, a, "broker", b(`Prepared the declaration for ${s.id}`, `أعدّ البيان للملف ${s.id}`));
}

export function approveDeclaration(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const open = needNone(approveBlockers(st, s, a));
  s.declaration = { ...s.declaration, state: "approved", approvedBy: a.person, approvedAt: now() };
  addEvent(s, now(), b("Declaration approved by the licensed broker", "اعتمد المخلّص المرخّص البيان"), nameOf(st, a), "gov");
  // approved past what only flags (a difference a check found, a reading its sender hasn't confirmed, a document the
  // importer chose to add): the file records it, for customs to read beside the declaration
  goneAhead(st, s, a, "approve", open.filter((x) => !["not_arrived", "no_delivery_order"].includes(x.code)), "gov");
  // Sila's last step on the file: the broker files it in MicroClear from the sheet, and the rest is that system's
  const broker = orgName(st, a.org);
  // what follows is recorded on the file as it happens, to the goods free to sell (ending.ts)
  tellDeclarant(st, s, a.org, fileTitle(s, b(`Declaration approved`, `اعتُمد البيان`)),
    b(`${broker.en} files it in the customs system. ${agencyDecides(st, s).en}`.replace(/\s+/g, " ").trim(), `يقدّمه ${broker.ar} في النظام الجمركي. ${agencyDecides(st, s).ar}`.replace(/\s+/g, " ").trim()), "update");
  if (atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`Declaration approved`, `اعتُمد البيان`)), b(`${broker.en} files it in the customs system`, `يقدّمه ${broker.ar} في النظام الجمركي`), `/customs/pack/?id=${s.id}`, { post: s.post });
  audit(st, a, "broker", b(`Approved the declaration for ${s.id}`, `اعتمد البيان للملف ${s.id}`));
}

/**
 * The broker filed the approved declaration in MicroClear and records the number MicroClear gave it: the file is done
 * on Sila, with that reference. What customs decides on it (the duty, an inspection, the release) stays in MicroClear.
 */
export function recordFiled(st: State, a: Actor, shipId: string, number: string, printout?: DocFile) {
  const s = ship(st, shipId);
  needNone(fileBlockers(st, s, a, number));
  const no = number.trim().toUpperCase();
  s.declaration = { ...s.declaration, state: "filed", tempNo: no, filedAt: now() };
  // MicroClear's printout, when the broker took the number from it: kept on the file as the declaration
  if (printout) {
    const doc = readDocument(s, "DECL", a.org, a.person, now(), { source: "member" });
    applyEntered(doc, { number: no } as Entered);
    doc.fingerprint = printout.sha256 ?? digest(`${printout.name}|${printout.size}|${doc.id}`); doc.file = printout;
    st.docs[doc.id] = doc;
    s.docs.push(doc.id);
    shareOwn(st, a, s, doc.id);
  }
  addEvent(s, now(), b(`Filed in the customs system · temporary declaration ${no}`, `قُدّم في النظام الجمركي · البيان المؤقت ${no}`), nameOf(st, a), "gov");
  const broker = orgName(st, a.org);
  // (the act whole in the title, the line what follows from it: the line said the title again)
  const next = b(`Temporary declaration ${no}. ${dutyOnFiling(st, s).en} ${agencyDecides(st, s).en}`.trim(), `البيان المؤقت ${no}. ${dutyOnFiling(st, s).ar} ${agencyDecides(st, s).ar}`.trim());
  tellDeclarant(st, s, a.org, fileTitle(s, b(`${broker.en} filed the declaration in the customs system`, `قدّم ${broker.ar} البيان في النظام الجمركي`)), next, "update");
  if (atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`Filed in the customs system`, `قُدّم في النظام الجمركي`)), b(`Temporary declaration ${no}`, `البيان المؤقت ${no}`), `/customs/pack/?id=${s.id}`, { post: s.post });
  // MicroClear routes the declaration to each agency its lines name, which decides on it (S14–S15): the agencies the
  // file reached hear its number, to find it there
  for (const o of s.customs.agencies ?? []) if (st.orgs[o]) notify(st, "agency", o, fileTitle(s, b(`Filed in the customs system`, `قُدّم في النظام الجمركي`)), b(`Temporary declaration ${no}`, `البيان المؤقت ${no}`), `/agency/file/?id=${s.id}`);
  audit(st, a, "broker", b(`Recorded temporary declaration ${no}, from the customs system, for ${s.id}`, `سجّل البيان المؤقت ${no} في النظام الجمركي للملف ${s.id}`));
}

/**
 * Customs released the goods: the importer marks it, once its broker has approved the declaration (the owner, 1
 * November) and the goods have arrived (the owner, 6 November: customs releases goods that are here), confirming the
 * day and, where it has it, the customs system's reference (nothing waits on that number). The file stays on both
 * desks until then, and its story ends on it. The release is customs' decision, in MicroClear; Sila records who
 * marked it and when.
 */
export function recordRelease(st: State, a: Actor, shipId: string, d: { on?: string; ref?: string } = {}) {
  const s = ship(st, shipId);
  need(releaseDue(st, a, s), "not_now", "Only the importer marks its goods released, once its broker has approved the declaration, once", "لا يسجّل الإفراج عن البضاعة إلا المستورد، بعد اعتماد مخلّصه البيان، مرة واحدة");
  need(hasArrived(s), "not_arrived", "The goods haven't arrived yet: customs releases them once they have. If they came early, change the arrival date first", "لم تصل البضاعة بعد، والجمارك تفرج عنها بعد وصولها. وإن وصلت مبكراً فعدّلوا موعد الوصول أولاً");
  const t = now(), ref = d.ref?.trim().toUpperCase();
  need(!d.on || kwDay(d.on) <= kwDay(t), "future", "Give the day it happened, not a day to come", "أدخلوا اليوم الذي حدث فيه، لا يوماً قادماً");
  need(!d.on || !s.declaration.approvedAt || kwDay(d.on) >= kwDay(s.declaration.approvedAt), "before_approval", "Customs releases the goods after the declaration is approved: give a day from then", "تفرج الجمارك عن البضاعة بعد اعتماد البيان: أدخلوا يوماً من ذلك الحين");
  need(!ref || /^[A-Z0-9][A-Z0-9/.-]{2,39}$/.test(ref), "bad_ref", "The customs reference is letters and numbers as the customs system shows it", "مرجع الجمارك حروف وأرقام كما يظهر في النظام الجمركي");
  s.declaration.release = { ...(ref ? { ref } : {}), on: d.on ?? t, by: a.person, org: a.org, at: t };
  const what = ref ? b(`Released by customs, reference ${ref}`, `أفرجت الجمارك عن البضاعة، المرجع ${ref}`) : b("Released by customs", "أفرجت الجمارك عن البضاعة");
  addEvent(s, t, what, nameOf(st, a), "gov");
  // (the act whole in the title, the line customs' reference or the file: the line said the title again)
  tellDeclarant(st, s, a.org, fileTitle(s, b(`${orgName(st, a.org).en} marked the goods released by customs`, `سجّل ${subjAr(st, s, a.org)} إفراج الجمارك عن البضاعة`)),
    ref ? b(`Customs reference ${ref}`, `مرجع الجمارك ${ref}`) : fileLine(s), "update");
  if (a.org !== CUSTOMS && atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`Release recorded`, `سُجّل الإفراج`)), b(`Marked released by ${orgName(st, a.org).en}`, `سجّله ${subjAr(st, s, a.org)}`), `/customs/pack/?id=${s.id}`, { post: s.post });
  audit(st, a, wsOf(st, a.org), b(`Marked ${s.id} released by customs`, `سجّل إفراج الجمارك عن ${s.id}`));
}

/**
 * After the filing, what customs decided as MicroClear shows it, recorded on Sila by choice: the goods' physical
 * examination and its result, or their release with MicroClear's reference. An officer or the file's broker records
 * it, and the importer's side and customs read it on the file; the decision stays customs', in MicroClear (docs/adr/0028).
 */
export function recordAfterFiling(st: State, a: Actor, shipId: string, kind: "examination" | "release" | "reexport" | "destroy", d: { result?: "matches" | "differs"; note?: string; ref?: string; on?: string }) {
  const s = ship(st, shipId);
  need(canRecordAfterFiling(st, a, s), "not_yours", "Customs or the file's broker records what the customs system shows, once the declaration is filed", "تسجّل الجمارك أو مخلّص الملف ما يظهر في النظام الجمركي بعد تقديم البيان");
  need(!d.on || kwDay(d.on) <= kwDay(now()), "future", "Give the day it happened, not a day to come", "أدخلوا اليوم الذي حدث فيه، لا يوماً قادماً");
  const t = now(), on = d.on ?? t, who = { by: a.person, org: a.org, at: t };
  const note = d.note?.trim(), ref = d.ref?.trim().toUpperCase();
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  let what: Bi;
  if (kind === "examination") {
    need(d.result === "matches" || d.result === "differs", "no_result", "Say whether the goods matched the declaration", "حدّدوا إن طابقت البضاعة البيان");
    need(d.result === "matches" || !!note, "no_note", "Say what differed from the declaration", "اذكروا ما اختلف عن البيان");
    s.declaration.examination = { result: d.result!, ...(note ? { note } : {}), on, ...who };
    what = d.result === "matches" ? b("Physical examination: the goods match the declaration", "المعاينة: البضاعة مطابقة للبيان")
      : b(`Physical examination: ${note}`, `المعاينة: ${note}`);
  } else if (kind === "release") {
    need(!s.declaration.release, "not_now", "The goods are marked released already", "سُجّل الإفراج عن البضاعة بالفعل");
    need(/^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref ?? ""), "bad_number", "Give the release reference the customs system shows", "أدخلوا مرجع الإفراج كما يظهر في النظام الجمركي");
    s.declaration.release = { ref: ref!, on, ...who };
    what = b(`Released by customs · ${ref}`, `أفرجت الجمارك عن البضاعة · ${ref}`);
  } else {
    // goods an agency refused: what the broker filed in MicroClear for them, the re-export or the destruction
    need(Object.values(s.agencies ?? {}).some((x) => !!x.outcome && isRefusal(x.outcome.kind)) || Object.entries(s.after ?? {}).some(([k, x]) => (k.startsWith("decision:") || k.startsWith("hold:")) && x.kind === "refused"), "not_refused", "No agency refused these goods", "لم ترفض أي جهة هذه البضاعة");
    need(/^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref ?? ""), "bad_number", "Give the reference the customs system shows", "أدخلوا المرجع كما يظهر في النظام الجمركي");
    s.declaration.disposal = { how: kind, ref: ref!, on, ...who };
    what = kind === "reexport" ? b(`Re-export declared · ${ref}`, `بيان إعادة التصدير · ${ref}`)
      : b(`Destruction under customs' supervision · ${ref}`, `الإتلاف تحت إشراف الجمارك · ${ref}`);
  }
  addEvent(s, t, what, nameOf(st, a), "gov");
  tellDeclarant(st, s, a.org, fileTitle(s, b(`${what.en.split(/[:·]/)[0].trim()}`, `${what.ar.split(/[:·]/)[0].trim()}`)), what, kind === "examination" && d.result === "differs" ? "decision" : "update");
  // recorded by the broker: the post reads it on its desk, without an e-mail (the release in its own words: its own act)
  const toPost = kind === "release" ? b(`Release recorded · ${ref}`, `سُجّل الإفراج · ${ref}`) : what;
  if (a.org === s.broker && atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`${toPost.en.split(/[:·]/)[0].trim()}`, `${toPost.ar.split(/[:·]/)[0].trim()}`)), toPost, `/customs/pack/?id=${s.id}`, { post: s.post });
  audit(st, a, a.org === s.broker ? "broker" : "customs", b(`Recorded on ${s.id}: ${what.en}`, `سجّل على ${s.id}: ${what.ar}`), a.org === s.broker ? undefined : s.post);
  tellIfFree(st, s, wasFree);
}

/**
 * The importer or its broker records a step of what follows the declaration (ending.ts), with the reference the body or
 * system gave it: the duty paid, a body's decision from its notice (one that decides on its own desk on Sila records it
 * there; until it does, the trader may), the gate pass, the goods received, the printed-matter deposit, the antiquity
 * report. The steps are the bodies' acts, recorded on the file so every party reads where the goods stand.
 */
export function recordStep(st: State, a: Actor, shipId: string, step: string, d: { ref?: string; on?: string; kind?: Recorded; note?: string }) {
  const s = ship(st, shipId);
  need(canRecordStep(st, a, s), "not_yours", "The file's importer or its broker records what follows the declaration, once it is filed", "يسجّل مستورد الملف أو مخلّصه ما يلي البيان بعد تقديمه");
  const it = endingOf(st, s).find((x) => x.id === step);
  need(it && recordable(step), "no_such_step", "There is no such step on this file", "لا توجد هذه الخطوة في هذا الملف");
  need(it!.state !== "done", "already_recorded", "That step is recorded already", "هذه الخطوة مسجّلة بالفعل");
  // a body's decision or hold, from its notice: what it decided, in its own terms
  const decision = !!it!.says;
  need(!decision || it!.says!.some((x) => x.kind === d.kind), "no_kind", "Say what the body decided, as its notice reads", "حدّدوا ما قرّرته الجهة كما يرد في إشعارها");
  const ref = d.ref?.trim().toUpperCase(), note = d.note?.trim();
  need(step === "delivered" || /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref ?? ""), "bad_number", "Give the reference the body or the system gave it", "أدخلوا المرجع الذي أعطته الجهة أو النظام");
  need(!d.on || kwDay(d.on) <= kwDay(now()), "future", "Give the day it happened, not a day to come", "أدخلوا اليوم الذي حدث فيه، لا يوماً قادماً");
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  const t = now(), on = d.on ?? t;
  s.after = { ...s.after, [step]: { ...(ref ? { ref } : {}), on, by: a.person, org: a.org, at: t, ...(decision ? { kind: d.kind } : {}), ...(note ? { note } : {}) } };
  // the step as it now reads (a body's decision in its own terms: the Ministry of Health's release is to the warehouse)
  const done = endingOf(st, s).find((x) => x.id === step)?.done ?? it!.done;
  const what = b(`${done.en}${ref ? ` · ${ref}` : ""}`, `${done.ar}${ref ? ` · ${ref}` : ""}`);
  addEvent(s, t, what, nameOf(st, a), "gov");
  tellDeclarant(st, s, a.org, fileTitle(s, b(`${done.en}`, `${done.ar}`)), what, decision && d.kind !== "released" ? "decision" : "update");
  // customs releases on the bodies' decisions: the post reads a recorded one on its desk (a hold after the release is
  // the importer's business, not the post's)
  if (step.startsWith("decision:") && atCustoms(s)) notify(st, "customs", CUSTOMS, fileTitle(s, b(`${done.en}`, `${done.ar}`)), what, `/customs/pack/?id=${s.id}`, { post: s.post });
  audit(st, a, a.org === s.broker ? "broker" : "trade", b(`Recorded on ${s.id}: ${what.en}`, `سجّل على ${s.id}: ${what.ar}`));
  tellIfFree(st, s, wasFree);
}

/** The goods became free to sell with the last step: the importer and its broker hear it once. */
function tellIfFree(st: State, s: Shipment, wasFree: boolean) {
  if (wasFree || endingOf(st, s).find((x) => x.id === "free")?.state !== "done") return;
  addEvent(s, now(), b("Free to sell: released, received, every hold and obligation met", "حرة للبيع: أُفرج عنها واستُلمت واستُوفي كل قيد والتزام"), b("Sila", "صلة"), "gov");
  for (const p of new Set([s.importer, s.broker].filter((x): x is string => !!x))) notify(st, wsOf(st, p), p, fileTitle(s, b(`Free to sell`, `حرة للبيع`)), b(`${s.goods.en}: released, received, every hold and obligation met.`, `${s.goods.ar}: أُفرج عنها واستُلمت واستُوفي كل قيد والتزام.`), fileHref(wsOf(st, p), s.id), { mail: "update" });
}

/**
 * Sila made the set's PDF on the server, from the documents' own files: its fingerprint is kept with the set, once, so
 * the same PDF is served after and anyone can check a copy against it. Sila's own act, never a person's.
 */
export function recordSetPdf(st: State, _a: Actor | null, shipId: string, setId: string, pdf: { sha256: string; size: number; pages: number }): string {
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === shipId);
  need(set, "not_found", "No such document set", "لا توجد مجموعة المستندات هذه");
  set.pdf ??= { ...pdf, at: now() };
  return set.pdf.sha256;
}

/**
 * Sila made the filing package for the file's current check report, on the server, from the documents as the broker
 * holds them: its fingerprint is kept on the declaration (a later report, after a change on the file, makes a new
 * one; the ledger keeps each). Sila's own act, never a person's.
 */
export function recordPackagePdf(st: State, _a: Actor | null, shipId: string, report: string, pdf: { sha256: string; size: number; pages: number }): string {
  const s = ship(st, shipId);
  if (s.declaration.package?.report === report) return s.declaration.package.sha256;
  s.declaration.package = { report, ...pdf, at: now() };
  return pdf.sha256;
}

/** A post's brief for a month, by its post and month: BRF-SHUWAIKH-2026-09. */
export const briefId = (post: string, month: string) => `BRF-${post.toUpperCase()}-${month}`;

/**
 * Sila kept a post's integrity brief for a month, made on the server at the start of the next from the files shared
 * with the post during it. The post's head (and the head of the pre-arrival desk, who covers every post) is told.
 * Sila's own act, never a person's.
 */
/**
 * A check on Sila's monitoring page went red, or came back: Sila's admin is told, and reads it on opening Sila (the
 * owner, 29 October). The server's alert job sends it when a check's state changes (server/src/ops/alerts.ts).
 */
export function opsAlert(st: State, _a: Actor | null, name: string, ok: boolean, detail: Bi) {
  const what = checkLabel(name);
  notify(st, "admin", OPERATOR, ok ? b(`Back to normal: ${what.en}`, `عاد إلى طبيعته: ${what.ar}`) : b(`Needs attention: ${what.en}`, `يحتاج إلى متابعة: ${what.ar}`), detail, "/admin/monitoring/");
}

export function recordBrief(st: State, _a: Actor | null, post: string, month: string, figures: BriefFigures, pdf: { sha256: string; size: number; pages: number }): string {
  need(POSTS[post], "not_found", "No such post", "لا يوجد هذا المركز");
  const id = briefId(post, month);
  st.briefs ??= [];
  if (st.briefs.some((x) => x.id === id)) return id;
  st.briefs.unshift({ id, post, month, at: now(), figures, pdf });
  const customs = Object.values(st.orgs).find((o) => o.kind === "customs");
  const where = POSTS[post].name;
  for (const p of Object.values(st.people)) {
    if (!customs || p.org !== customs.id || !isAdmin(p) || (p.post && p.post !== post)) continue;
    notify(st, "customs", customs.id, b(`Integrity brief for ${monthName(month)}`, `تقرير النزاهة لشهر ${monthName(month, "ar")}`),
      b(`${where.en}: ${figures.files} file${figures.files === 1 ? "" : "s"} sent in during the month, ${figures.caught} problem${figures.caught === 1 ? "" : "s"} caught.`,
        `${where.ar}: ${arN(figures.files, ["ملف واحد أُرسل", "ملفان أُرسلا", "ملفات أُرسلت", "ملفاً أُرسلت"])} خلال الشهر، و${arN(figures.caught, ["مشكلة واحدة اكتُشفت", "مشكلتان اكتُشفتا", "مشكلات اكتُشفت", "مشكلة اكتُشفت"])}.`), "/customs/brief/#months", { post: p.post, person: p.id });
  }
  return id;
}

/**
 * A document set for a bank, made on request: the documents picked (each at its current version), Sila's pre-check
 * against the credit's terms, and a reference the bank verifies the set by. The maker presents it through its bank,
 * outside Sila, and names that bank and the credit's or the collection's number there.
 */
export function makeBankSet(st: State, a: Actor, shipId: string, docs: string[], other?: { bank: string; ref: string }): string | undefined {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف");
  need(s.payment === "lc" || s.payment === "cad", "not_through_banks", "A document set is for a file paid through the banks", "مجموعة المستندات لملف يُدفع عبر البنوك");
  need(s.payment !== "lc" || creditConfirmed(st, s), "no_credit", "The letter of credit isn't in yet: the set follows its terms", "لم يرد الاعتماد المستندي بعد: المجموعة تتبع شروطه");
  need(canMakeBankSet(st, s, a), "not_party", "Only the seller makes the document set it presents to the banks", "لا يُعدّ مجموعة المستندات التي تُقدَّم إلى البنوك إلا البائع");
  const allowed = new Set(bankSetDocs(st, s).map((d) => d.id).filter((d) => seesDoc(st, s, a.org, d)));
  const pick = [...new Set(docs)].filter((d) => allowed.has(d));
  need(pick.length, "no_documents", "Pick the documents for the set, from those on the file you see", "اختاروا مستندات المجموعة من مستندات الملف التي ترونها");
  const at = now();
  // a reference the bank verifies the set by, random enough that no one finds a set by guessing; never one another set has
  let id = `BDS-${s.id.slice(3)}-${uid("X").slice(2).toUpperCase()}`;
  while ((st.bankSets ?? []).some((x) => x.id === id)) id = `BDS-${s.id.slice(3)}-${uid("X").slice(2).toUpperCase()}`;
  const bank = other?.bank.trim(), ref = other?.ref.trim();
  (st.bankSets ??= []).push({ id, shipment: s.id, org: a.org, by: a.person, at, docs: pick, terms: againstTerms(st, s, { docs: pick, at }), ...(bank ? { bank } : {}), ...(ref ? { ref } : {}) });
  const n = pick.length;
  addEvent(s, at, b(`Document set ${id} made for the bank: ${n} document${n > 1 ? "s" : ""}`, `أُعدّت مجموعة المستندات ${id} للبنك: ${arDocs(n)}`), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), b(`Made document set ${id} on ${s.id}`, `أعدّ مجموعة المستندات ${id} في ${s.id}`));
  return id;
}


export function answerQuestion(st: State, a: Actor, shipId: string, qid: string, text: Bi) {
  const s = ship(st, shipId);
  const q = s.customs.questions.find((x) => x.id === qid);
  need(q, "no_question", "There is no such question on the file", "لا يوجد هذا السؤال في الملف");
  need(onImporterSide(s, a.org), "not_importer_side", "Only the importer or its broker answers a question", "لا يجيب على السؤال إلا المستورد أو مخلّصه");
  need(q.state === "open", "already_answered", "The question is already answered", "أُجيب على السؤال بالفعل");
  need(text.en.trim(), "no_text", "Write the answer", "اكتبوا الإجابة");
  q.state = "answered";
  q.answer = { text, by: a.person, at: now() };
  const it = s.checklist.find((i) => i.question === qid);
  if (it && isOpen(it)) s.checklist = s.checklist.filter((i) => i !== it); // answered in words: the extra item is no longer needed
  const by = q.org ? st.orgs[q.org]?.short : undefined;
  addEvent(s, now(), by ? b(`${by.en} question answered`, `أُجيب عن سؤال ${by.ar}`) : b("Customs question answered", "أُجيب عن سؤال الجمارك"), nameOf(st, a), "gov");
  tellAsker(st, s, q, b(`${s.id}: ${text.en}`, `${s.id}: ${text.ar}`));
}

/**
 * A reply in a question's conversation: the importer or its broker answering (the question is answered, unless it asked
 * for a document still owed), or the officer who asked replying (it is open again for the importer's side). Each side
 * hears it.
 */
export function replyQuestion(st: State, a: Actor, shipId: string, qid: string, text: Bi, doc?: string) {
  viewOnly(st, a);
  const s = ship(st, shipId);
  const q = s.customs.questions.find((x) => x.id === qid);
  need(q, "no_question", "There is no such question on the file", "لا يوجد هذا السؤال في الملف");
  need(canReplyQuestion(st, a, s, q), "not_in_conversation", "Only the importer, its broker and the officer who asked reply here", "لا يرد هنا إلا المستورد ومخلّصه والجهة التي سألت");
  need(text.en.trim(), "no_text", "Write the reply", "اكتبوا الرد");
  const t = now(), trader = onImporterSide(s, a.org);
  // a document sent with the answer: one on the file the answering side sees, sent on to whoever asked (a release, as
  // the importer's side sends any document; the owner, 1 November)
  if (doc) need(trader && docsOn(s).includes(doc) && seesDoc(st, s, a.org, doc), "not_your_document", "Send only documents on the file that you see", "لا ترسلوا إلا مستندات في الملف ترونها");
  q.thread = [...(q.thread ?? []), { by: a.person, org: a.org, at: t, text: { en: text.en.trim(), ar: text.ar.trim() || text.en.trim() }, ...(doc ? { doc } : {}) }];
  // (after the reply holds it: the body that asked uses what answers it, view.ts needsDoc)
  if (doc && !seesDoc(st, s, q.org ?? CUSTOMS, doc)) sendDocs(st, a, s, [q.org ?? CUSTOMS], [doc], undefined, false);
  // a document asked for is answered by the document, not by words about it
  const owed = s.checklist.some((i) => i.question === q.id && isOpen(i));
  if (trader) {
    if (!owed) {
      q.state = "answered";
      q.answer ??= { text, by: a.person, at: t, ...(doc ? { doc } : {}) };
    }
    tellAsker(st, s, q, b(`${s.id}: ${text.en}`, `${s.id}: ${text.ar}`));
  } else {
    q.state = "open";
    // a document asked for and answered in words: the officer still wants the document, so it is asked for again,
    // the same way (the importer's to send, or to pass on to whoever issues it)
    if (q.type && !s.checklist.some((i) => i.question === q.id && isOpen(i))) {
      const base = s.checklist.find((i) => i.type === q.type && !i.question);
      const issuer = base?.owner ?? (FROM_ABROAD.includes(q.type) ? s.exporter : undefined);
      const owner = issuer && onImporterSide(s, issuer) ? issuer : s.importer;
      s.checklist.push({ key: `Q-${q.id}-${uid("R").slice(-4)}`, type: q.type, label: base?.doc ? againName(q.type) : b(docOn(s, q.type).en, docOn(s, q.type).ar),
        owner, due: "before_arrival", ...(q.answerBy ? { dueAt: q.answerBy } : {}), state: "to_submit", addedBy: "customs", reason: text, question: q.id,
        ...(issuer && !onImporterSide(s, issuer) ? { from: issuer } : {}) });
    }
    const who = q.org ? st.orgs[q.org]?.short ?? b("", "") : b("Customs", "الجمارك");
    for (const p of [s.importer, s.broker].filter((x): x is string => !!x))
      notify(st, wsOf(st, p), p, fileTitle(s, b(`${who.en} replied`, `ردّت ${q.org ? who.ar : "الجمارك"}`)), text, `${fileHref(wsOf(st, p), s.id)}#questions`, { mail: "question" });
  }
  audit(st, a, wsOf(st, a.org), b(`Replied on a question on ${s.id}`, `ردّ على سؤال في ${s.id}`), trader ? undefined : s.post);
}

/** A question asked for a document is answered once the one who asked sees the document that answers it. */
function answerWith(st: State, s: Shipment, docId: string) {
  const d = st.docs[docId];
  if (!d) return;
  for (const it of s.checklist) {
    if (!it.question || it.doc !== docId) continue;
    const q = s.customs.questions.find((x) => x.id === it.question);
    if (!q || q.state !== "open" || !seesDoc(st, s, q.org ?? CUSTOMS, docId)) continue;
    q.state = "answered";
    q.answer = { text: b(`${docOn(s, d.type).en} submitted`, `قُدّم: ${docOn(s, d.type).ar}`), by: d.person, at: now(), doc: docId };
    if (it.state === "checked") it.reason = undefined;
    // (a document asked for and sent is no answered question: the document is in)
    tellAsker(st, s, q, b(`${s.id} · ${docOn(s, d.type).en}`, `${s.id} · ${docOn(s, d.type).ar}`), b("The document you asked for is in", "وصل المستند الذي طلبتموه"));
  }
}

/** The officer who asked hears it was answered, by e-mail too: the one e-mail customs or an agency gets about a file. */
function tellAsker(st: State, s: Shipment, q: Question, body: Bi, title = b("Your question was answered", "أُجيب عن سؤالكم")) {
  if (q.org) notify(st, "agency", q.org, title, body, `/agency/file/?id=${s.id}#questions`, { person: q.by, mail: "answered" });
  else notify(st, "customs", CUSTOMS, title, body, `/customs/pack/?id=${s.id}#questions`, { post: s.post, person: q.by, mail: "answered" });
}

// ------------------------------------------------------------------ customs

export function viewPack(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(customsSees(st, a, s), "not_sent", "The file isn't sent to customs", "الملف غير مرسل إلى الجمارك");
  const last = s.customs.views[s.customs.views.length - 1];
  if (last && last.by === a.person && clock() - new Date(last.at).getTime() < 10 * 60_000) return;
  s.customs.views.push({ by: a.person, at: now() });
  audit(st, a, "customs", b(`Opened the pack for ${s.id}`, `فتح ملف ${s.id}`), s.post);
}

/**
 * The day's reminders, from Sila's daily round (run by the server once a day, Kuwait morning): whoever owes a document
 * on an open file that is overdue or due within two days hears of it, once a day per document: a supplier, forwarder
 * or agent by e-mail with its request link (the link lists them), anyone else in their workspace. The file records it.
 */
export function remindDue(st: State, _a: Actor, page?: string[], first = true) {
  // (a round in pages, server ops/round.ts: the companies are asked for their papers once, on the first; each page
  // reminds its own files only, never another loaded beside them, such as one carrying the same document number)
  if (first) kybRound(st);
  const ours = page && new Set(page);
  const files = ours ? st.shipments.filter((s) => ours.has(s.id)) : st.shipments;
  const at = clock(), soon = PERIODS.reminderWindowDays * DAY, again = PERIODS.reminderGapHours * 3_600_000;
  // an accepted draft falling due (it runs past the declaration): the importer a week and a day ahead, until it has told
  // its bank to pay it; the collecting bank on the day, to record whether it was paid (URC 522 Art. 26(c)(iii))
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    const matures = maturityOf(set);
    if (!s || s.cancelled || s.bankSettled || s.payment !== "cad" || s.collection !== "da" || set.acts?.at(-1)?.kind !== "accepted" || !matures || !set.to) continue;
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    const left = Math.round((Date.parse(kwDay(matures)) - Date.parse(kwDay(new Date(at).toISOString()))) / DAY);
    const due = collectionDue(st, set), href = (o: string) => `${fileHref(wsOf(st, o), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`;
    if ((left === 7 || left === 1) && !set.atMaturity?.pay && st.orgs[s.importer]) {
      notify(st, wsOf(st, s.importer), s.importer, fileTitle(s, b(`The draft${due ? ` for ${due}` : ""} falls due on ${fmtDate(matures, "en")}`, `تستحق الكمبيالة${due ? ` بمبلغ ${due}` : ""} في ${fmtDate(matures, "ar")}`)),
        b(`Pay it at ${orgName(st, set.to).en} by that day, then record the payment in Sila. If you won't pay it, tell the bank why.`, `سدّدوها لدى ${orgName(st, set.to).ar} بحلول ذلك اليوم، ثم سجّلوا السداد في صلة. وإن لم تسدّدوها فأبلغوا البنك بالسبب.`), href(s.importer), { mail: "reminder" });
      set.remindedAt = now();
    } else if (left <= 0) {
      notify(st, wsOf(st, set.to), set.to, fileTitle(s, b(`The accepted draft fell due on ${fmtDate(matures, "en")}`, `استحقت الكمبيالة المقبولة في ${fmtDate(matures, "ar")}`)),
        b("Record whether it was paid, under your reference.", "سجّلوا هل سُدّدت، بمرجعكم."), href(set.to), { mail: "bank_act" });
      set.remindedAt = now();
    }
  }
  // a collection gone unpaid with no instruction from the seller: the seller a month and a week before the 60 days are
  // up, the bank on the day it may return the documents (URC 522 Art. 26(c)(iii))
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    const last = set.acts?.at(-1), free = returnFreeFrom(set);
    if (!s || s.cancelled || s.payment !== "cad" || !set.to || set.to !== s.bank || last?.kind !== "unpaid" || !free || unpaidInstruction(set) || ["return", "protest"].includes(s.collectionTerms?.onUnpaid ?? "")) continue;
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    const left = kwDays(free, at), href = (o: string) => `${fileHref(wsOf(st, o), s.id).replace("/shipment/?id=", "/bank-set/?id=")}&set=${set.id}`;
    if ((left === 30 || left === 7) && st.orgs[s.exporter]) {
      notify(st, wsOf(st, s.exporter), s.exporter, fileTitle(s, b(`Tell ${orgName(st, set.to).en} what to do with your unpaid documents`, `أبلغوا ${orgName(st, set.to).ar} بما يفعله بمستنداتكم غير المسددة`)),
        b(`${orgName(st, set.to).en} still holds them unpaid. If you give no instruction by ${fmtDate(free, "en")}, it may return them to you.`, `ما زال ${orgName(st, set.to).ar} يحتفظ بها دون سداد. وإن لم تصله تعليماتكم بحلول ${fmtDate(free, "ar")} فله إعادتها إليكم.`), href(s.exporter), { mail: "reminder" });
      set.remindedAt = now();
    } else if (left === 0) {
      notify(st, wsOf(st, set.to), set.to, fileTitle(s, b(`No instruction on the unpaid documents`, `لا تعليمات على المستندات غير المسددة`)),
        b(`${orgName(st, s.exporter).en} has given no instruction in the 60 days since you advised it of non-payment. You may now return the documents to it.`, `لم يعطِ المورد ${orgName(st, s.exporter).ar} أي تعليمات خلال 60 يوماً من إشعاركم إياه بعدم الدفع. ويجوز لكم الآن إعادة المستندات إليه.`), href(set.to), { mail: "bank_act" });
      set.remindedAt = now();
    }
  }
  for (const s of files) {
    if (isClosed(s)) continue;
    const owed = new Map<string, ChecklistItem[]>();
    for (const it of s.checklist) {
      if (!isOpen(it) || !it.owner || !st.orgs[it.owner] || !it.dueAt || Date.parse(it.dueAt) - at > soon) continue;
      if (it.remindedAt && at - Date.parse(it.remindedAt) < again) continue;
      // the delivery order is issued once the goods have arrived: no reminder before
      if (it.type === "DO" && !arrivalCome(s.eta, now())) continue;
      // under a credit still to count, the supplier owes only its proforma; paid in advance, what comes before the order
      if (heldBack(st, s, it)) continue;
      owed.set(it.owner, [...(owed.get(it.owner) ?? []), it]);
    }
    for (const [org, items] of owed) {
      const names = itemsNamed(s, items, "short");
      // the deal's and the banks' papers are the sale's: the reminder for them is kept with the banks' steps
      const sale = items.filter((i) => BANK_DOCS.includes(i.type) || i.type === "PROFORMA" || i.addedBy === "credit");
      const rest = items.filter((i) => !sale.includes(i));
      const late = items.filter((i) => !!i.dueAt && kwDay(i.dueAt) < kwDay(at)).length;
      if (byLink(st, org)) {
        // the open request carries them, so the link shows what is due
        requestOf(st, s, org, s.importer, items.map((i) => i.key)).reminded = now();
      }
      const title = late ? b(`${late} overdue on ${s.id}`, `${arLateDocs(late)} في ${s.id}`) : b(`Due within two days on ${s.id}`, `مستحق خلال يومين في ${s.id}`);
      notify(st, wsOf(st, org), org, title, b(`${listIn(names.map((n, i) => (i ? lowerFirst(n.en) : n.en)), "en", { and: false })} · ${s.goods.en}`, `${listIn(names.map((n) => n.ar), "ar", { and: false })} · ${s.goods.ar}`), fileHref(wsOf(st, org), s.id), { mail: "reminder" });
      for (const it of items) it.remindedAt = now();
      for (const [its, audience] of [[rest, undefined], [sale, "banks"]] as const) {
        const ns = itemsNamed(s, its, "short");
        if (ns.length) addEvent(s, now(), b(`Sila reminded ${orgName(st, org).en}: ${listIn(ns.map((n, i) => (i ? lowerFirst(n.en) : n.en)), "en", { and: false })}`, `ذكّرت صلة ${orgName(st, org).ar}: ${listIn(ns.map((n) => n.ar), "ar", { and: false })}`), b("Sila", "صلة"), audience);
      }
    }
  }
  // a desk whose head's days before arrival came, on a file not shipped and its documents not all in: what it uses goes
  // to it now on a file sending automatically (on any other, the importer's release offers it)
  for (const s of files) {
    if (!isLive(s) || !s.customs.shared || isDeclared(s) || !s.autoRelease) continue;
    if (Object.values(st.orgs).some((o) => o.kind === "agency" && !o.removed && forAgency(st, s, o) && !s.customs.agencies?.includes(o.id) && agencyDue(s, o))) distribute(st, s);
  }
}

/**
 * The day's e-mail to the people who work in Sila (importers, brokers, customs, agencies, Sila): what is new and unread
 * in their workspace since the last one, in one e-mail with a link, never a document; for customs officers who asked
 * for it, the count of files arriving at their post. A file's news at customs or an agency stays on the desk (notify).
 * Nothing new, no e-mail; anyone can turn it off (Person.daily false).
 */
/** how far back the day's e-mail looks for news (core/slice.ts digests reads the same) */
export const DIGEST_DAYS = 3;
/**
 * A person's own files, for their morning e-mail (the owner, 7 November): those they worked on in Sila (noteWork), and
 * those nobody at their company has worked on yet, which are everyone's there. A company of one has all of its own.
 */
export function ownFile(st: Pick<State, "people">, s: Pick<Shipment, "workers">, p: Pick<Person, "id" | "org">) {
  const by = (s.workers?.[p.org] ?? []).filter((id) => !!st.people[id] && !st.people[id].left);
  return !by.length || by.includes(p.id);
}

/**
 * The people of a company who work a file, by their acts on it in Sila: each person's morning e-mail is about their own
 * files (ownFile). Run after a command someone takes in their seat (server/src/core/execute.ts) with the file it names
 * (or the one it opened): the person is on it under their company, when their company is one of the file's parties. What
 * an act does to other files besides (a renewed paper rechecks every file) is no one's work there. Each company sees
 * only its own people on a file (view.ts).
 */
export function noteWork(st: State, a: Actor | null, files: unknown[]) {
  const p = a ? st.people[a.person] : undefined;
  if (!a || !p || p.org !== a.org || p.left) return;
  for (const id of files) {
    const s = typeof id === "string" ? st.shipments.find((x) => x.id === id) : undefined;
    if (!s || s.workers?.[a.org]?.includes(a.person) || !partiesOf(s).includes(a.org)) continue;
    s.workers = { ...s.workers, [a.org]: [...(s.workers?.[a.org] ?? []), a.person] };
  }
}

/** The file a notice is about, by the link it carries (fileHref: `?id=`), where the file is at hand. */
const noticeFile = (st: Pick<State, "shipments">, n: Pick<Notice, "href">) => {
  const id = /[?&]id=([^&#]+)/.exec(n.href)?.[1];
  return id ? st.shipments.find((s) => s.id === decodeURIComponent(id)) : undefined;
};

/**
 * Each person's morning e-mail: first what is theirs to do today (the documents their company owes on their own files
 * that are due today or overdue, and their goods arriving today), then what is new for them since the last one (the
 * owner, 7 November: per person, about their own work). A company's news about a file goes to the people who work it.
 */
export function sendDigests(st: State, _a: Actor) {
  const at = now(), day = clock(), today = kwDay(at);
  for (const p of Object.values(st.people)) {
    if (p.left || !p.email || p.daily === false || !st.orgs[p.org] || byLink(st, p.org) || (st.orgs[p.org].kind === "agency" && !agenciesOn())) continue;
    const ws = wsOf(st, p.org);
    // (a company's files are its people's own in a trading company and a brokerage; customs and the agencies work as one desk)
    const own = (s: Shipment | undefined) => !s || !(ws === "trade" || ws === "broker") || ownFile(st, s, p);
    // (the last three days' news, as the server reads it for the day's e-mail: core/slice.ts digests; older news went in
    // an earlier day's)
    const fresh = st.notices.filter((n) => n.org === p.org && n.ws === ws && !n.read && !n.mailed && !n.desk && (!p.digestAt || n.at > p.digestAt) && Date.parse(n.at) > day - DIGEST_DAYS * 86_400_000
      && (n.person ? n.person === p.id : own(noticeFile(st, n))) && (!n.post || !p.post || n.post === p.post));
    // (the same news twice, a check run again with the same finding, says it once)
    const said = new Set<string>();
    const news = fresh.map((n) => b(`${n.title.en}: ${n.body.en}`, `${n.title.ar}: ${n.body.ar}`)).filter((x) => !said.has(x.en) && !!said.add(x.en));
    // what is the person's to do today, first: their company's documents due today or overdue on their own files, then
    // their goods arriving today
    // (once a day: a second round the same day tells only what is new since)
    const due: Bi[] = [];
    if ((ws === "trade" || ws === "broker") && (!p.digestAt || kwDay(p.digestAt) < today)) {
      const files = st.shipments.filter((s) => !s.cancelled && !isDeclared(s) && partiesOf(s).includes(p.org) && own(s));
      const owed = files.flatMap((s) => s.checklist.filter((i) => i.owner === p.org && isOpen(i) && !!i.dueAt && kwDay(i.dueAt) <= today && isActionable(i, s, day) && !heldBack(st, s, i)).map((i) => ({ s, i })))
        .sort((x, y) => x.i.dueAt!.localeCompare(y.i.dueAt!));
      for (const { s, i } of owed) due.push(kwDay(i.dueAt!) < today
        ? fileTitle(s, b(`Overdue since ${fmtDate(i.dueAt, "en")}: ${i.label.en}`, `متأخر منذ ${fmtDate(i.dueAt, "ar")}: ${i.label.ar}`))
        : fileTitle(s, b(`Due today: ${i.label.en}`, `مستحق اليوم: ${i.label.ar}`)));
      for (const s of files.filter((x) => !!x.eta && kwDay(x.eta) === today && (x.importer === p.org || x.broker === p.org)))
        due.push(b(`Arriving today: ${s.id} · ${s.goods.en}`, `يصل اليوم: ${s.id} · ${s.goods.ar}`));
    }
    const lines = [...due.slice(0, 10), ...(due.length > 10 ? [b(`and ${due.length - 10} more due`, `و${due.length - 10} أخرى مستحقة`)] : []), ...news.slice(0, 12)];
    if (news.length > 12) lines.push(b(`and ${news.length - 12} more`, `و${news.length - 12} أخرى`));
    // the count says how many things are new, the ones counted in "and N more" too
    let count = news.length;
    if (ws === "customs" && p.digest) {
      // each post's files arriving within the notice its head set (a post that set none has no such line); an officer
      // at the pre-arrival desk (no post) gets every post's
      const notice = (post: string) => postNotice(st, post) ?? 0;
      const coming = (post: string) => st.shipments.filter((s) => s.post === post && !s.cancelled && atCustoms(s) && !!s.eta && kwDays(s.eta, day) >= 0 && kwDays(s.eta, day) <= notice(post)).length;
      for (const post of (p.post ? [p.post] : Object.keys(POSTS)).reverse()) {
        const n = notice(post) ? coming(post) : 0;
        if (n) { lines.unshift(b(`${n} file${n > 1 ? "s" : ""} arriving at ${POSTS[post]?.name.en ?? post} in the next ${enDays(notice(post))}`, `يصل إلى ${POSTS[post]?.name.ar ?? post} خلال ${arDaysOf(notice(post))}: ${arFiles(n)}`)); count++; }
      }
    }
    if (!lines.length) continue;
    // what is due leads the subject too, where there is any
    const subject = !due.length ? b(`What's new for you on Sila (${count})`, `الجديد لكم في صلة (${count})`)
      : count ? b(`For you today on Sila: ${due.length} due, ${count} new`, `لكم اليوم في صلة: ${due.length} مستحقة، ${count} جديدة`)
      : b(`For you today on Sila: ${due.length} due`, `لكم اليوم في صلة: ${due.length} مستحقة`);
    st.mails.unshift({ id: uid("ML"), at, to: p.org, person: p.id, email: p.email, subject, href: HOME_OF[ws], lines, kind: "digest" });
    p.digestAt = at;
  }
}
const HOME_OF: Record<Ws, string> = { trade: "/trade/", broker: "/broker/", customs: "/customs/", agency: "/agency/", admin: "/admin/" };

/** Someone's own e-mail: the day's e-mail on or off ("daily"), or, for customs, the post's arrivals in it ("arrivals"). */
export function setDigest(st: State, a: Actor, on: boolean, what: "arrivals" | "daily" = "arrivals") {
  const p = st.people[a.person];
  if (!p || p.org !== a.org) return;
  if (what === "daily") p.daily = on ? undefined : false;
  else p.digest = on || undefined;
}

/**
 * The head of a post sets its own way of working: how many days before arrival it asks a file to be sent. What a file
 * needs isn't the post's (the documents are the law's, the same at every post; rulesAt).
 */
export function setPostConfig(st: State, a: Actor, post: string, c: { notice: number }) {
  need(headsPost(st, a, post), "not_head", "Only the head of that post sets its notice", "لا يحدّد الإشعار المسبق للمركز إلا رئيسه");
  // the notice is the head's to set, or to clear (0); nothing else is kept on the post
  st.posts[post] = c.notice ? { notice: c.notice, noticeBy: { at: now(), by: a.person } } : {};
}

/** Agencies only view on Sila unless they act there (env.ts): an act of theirs is refused, with where it is made. */
function viewOnly(st: State, a: Actor) {
  need(agenciesAct() || st.orgs[a.org]?.kind !== "agency", "view_only", "Your desk shows the file; the decision is made and recorded in your own system", "يعرض مكتبكم الملف؛ ويُتخذ القرار ويُسجَّل في نظامكم");
}

/**
 * The head of an agency's desk sets how many days before arrival it gets a file at the latest, where the goods haven't
 * shipped and their documents aren't all in (agency.ts agencyDue); 0 goes back to the default.
 */
export function setBackstop(st: State, a: Actor, days: number) {
  viewOnly(st, a);
  need(canSetBackstop(st, a), "not_head", "Only the head of the agency's desk sets when it gets a file", "لا يحدّد موعد تسلّم الملف إلا رئيس مكتب الجهة");
  const o = st.orgs[a.org];
  if (days) o.backstop = { days, at: now(), by: a.person }; else delete o.backstop;
  audit(st, a, "agency", days ? b(`Set files to reach the desk at the latest ${days} days before arrival`, `حدّد تسلّم الملفات في موعد أقصاه ${days} أيام قبل الوصول`)
    : b("Set files to reach the desk at the default time before arrival", "أعاد موعد تسلّم الملفات إلى الموعد الافتراضي قبل الوصول"));
}

export function markReviewed(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(customsSees(st, a, s), "not_sent", "The file isn't sent to customs", "الملف غير مرسل إلى الجمارك");
  need(!s.cancelled, "cancelled", "The importer cancelled the file: there is nothing to review", "ألغى المستورد الملف: لا شيء للمراجعة");
  if (s.customs.reviewed) return;
  s.customs.reviewed = { by: a.person, at: now() };
  addEvent(s, now(), b("Reviewed by customs before arrival", "راجعته الجمارك قبل الوصول"), { ...b("Customs", "الجمارك"), org: a.org }, "gov");
  // (the act whole in the title, the line the file: the line said the title again)
  tellDeclarant(st, s, a.org, fileTitle(s, b(`Reviewed by customs before arrival`, `راجعته الجمارك قبل الوصول`)), fileLine(s));
  audit(st, a, "customs", b(`Marked ${s.id} reviewed before arrival`, `علّم ${s.id} مراجَعاً قبل الوصول`), s.post);
}

/** The officer who marked the file reviewed takes the mark back the same day: the file is to review again on the desk; its history keeps both. */
export function undoReview(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canUndoReview(s, a), "not_yours", "Only the officer who marked it reviewed takes the mark back, the same day", "لا يسحب علامة المراجعة إلا الموظف الذي وضعها، في اليوم نفسه");
  delete s.customs.reviewed;
  addEvent(s, now(), b("Customs took back its review mark", "سحبت الجمارك علامة المراجعة"), { ...b("Customs", "الجمارك"), org: a.org }, "gov");
  audit(st, a, "customs", b(`Took back the review mark on ${s.id}`, `سحب علامة المراجعة عن ${s.id}`), s.post);
}

/**
 * An officer's question: in words, answered in the file's conversation; about a document, an item on the checklist of
 * whoever owes it (07 §5.2). Agencies ask the same way: the question carries the agency's name.
 */
export function askQuestion(st: State, a: Actor, shipId: string, text: Bi, type?: DocType) {
  viewOnly(st, a);
  // a document asked for goes onto the checklist of whoever owes it
  if (type) return askDocuments(st, a, shipId, [{ type, text }]);
  const s = ship(st, shipId);
  need(customsSees(st, a, s) || agencySees(st, a, s), "not_visible", "The file isn't sent to you", "الملف غير مرسل إليكم");
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف"); // (customs and the agencies ask on the declaration too)
  need(text.en.trim(), "no_text", "Write the question", "اكتبوا السؤال");
  const agency = st.orgs[a.org]?.kind === "agency" ? st.orgs[a.org] : undefined;
  const who = agency?.short ?? b("Customs", "الجمارك");
  s.customs.questions.push({ id: uid("Q"), by: a.person, ...(agency ? { org: agency.id } : {}), at: now(), text, state: "open" });
  // a question in words is answered in words, in the file's conversation with the officer
  addEvent(s, now(), b(`${who.en} asked: ${text.en}`, `سألت ${agency ? agency.short.ar : "الجمارك"}: ${text.ar}`), who, "gov");
  for (const p of [s.importer, s.broker].filter((x): x is string => !!x))
    notify(st, wsOf(st, p), p, fileTitle(s, b(`${who.en} asks`, `${agency ? agency.short.ar : "الجمارك"} تسأل`)), text, `${fileHref(wsOf(st, p), s.id)}#questions`, { mail: "question" });
  audit(st, a, agency ? "agency" : "customs", b(`Asked a question on ${s.id}`, `طرح سؤالاً على ${s.id}`), s.post);
}

/**
 * Documents asked for by customs or an agency, all at once: each becomes a question, and an item on the checklist of
 * whoever owes it (one in already is asked for again, amended or replaced; one not on the file yet by name). The
 * importer and its broker hear once with every document; each party that owes one hears once with its own. The day to
 * answer by is the asker's to give (GCC Common Customs Law Art. 27(1), PAFN Resolution 6/2023 Art. 56 set their own);
 * without one, the request has no due date.
 */
export function askDocuments(st: State, a: Actor, shipId: string, asks: { type: DocType; text: Bi }[], answerBy?: string) {
  viewOnly(st, a);
  const s = ship(st, shipId);
  need(customsSees(st, a, s) || agencySees(st, a, s), "not_visible", "The file isn't sent to you", "الملف غير مرسل إليكم");
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف"); // (customs and the agencies ask on the declaration too)
  need(asks.length && asks.every((x) => x.text.en.trim()), "no_text", "Say what is wrong with each document", "اذكروا ما في كل مستند");
  need(!answerBy || kwDay(answerBy) >= kwDay(now()), "bad_day", "The day to answer by is today or later", "يوم الرد اليوم أو بعده");
  const agency = st.orgs[a.org]?.kind === "agency" ? st.orgs[a.org] : undefined;
  const who = agency?.short ?? b("Customs", "الجمارك");
  // named in full to the parties: a supplier abroad doesn't know the initials
  const full = agency?.name ?? st.orgs[CUSTOMS]?.name ?? b("Customs", "الجمارك");
  const by = agency ? agency.short : b("customs", "الجمارك");
  const items = asks.map(({ type, text }) => {
    const qid = uid("Q");
    s.customs.questions.push({ id: qid, by: a.person, ...(agency ? { org: agency.id } : {}), at: now(), text, type, ...(answerBy ? { answerBy } : {}), state: "open" });
    // the request is the importer's to answer, as it decides (the supplier's document, or another way: an inspection in
    // Kuwait): its broker's own document stays the broker's; another party's (the supplier's, or one issued in the
    // exporting country) waits with the importer to pass on
    const base = s.checklist.find((i) => i.type === type && !i.question);
    const issuer = base?.owner ?? (FROM_ABROAD.includes(type) ? s.exporter : undefined);
    const owner = issuer && onImporterSide(s, issuer) ? issuer : s.importer;
    const label = base?.doc ? againName(type)
      : b(`${docOn(s, type).en}, asked by ${by.en}`, `${docOn(s, type).ar}، بطلب من ${by.ar}`);
    const item: ChecklistItem = {
      key: `Q-${qid}`, type, label,
      owner, due: "before_arrival", ...(answerBy ? { dueAt: answerBy } : {}), state: "to_submit", addedBy: "customs", reason: text, question: qid,
      ...(issuer && !onImporterSide(s, issuer) ? { from: issuer } : {}),
    };
    s.checklist.push(item);
    addEvent(s, now(), b(`${who.en} asked ${orgName(st, owner).en} for ${lowerFirst(label.en)}: ${text.en}`, `طلبت ${agency ? agency.short.ar : "الجمارك"} من ${orgName(st, owner).ar} ${label.ar}: ${text.ar}`), who, "gov");
    return item;
  });
  // one line per document (the notice and the e-mail end each with a full stop)
  const bare = (x: string) => x.trim().replace(/[.。]+$/, "");
  const line = (it: ChecklistItem): Bi => b(`${it.label.en}: ${bare(it.reason!.en)}`, `${it.label.ar}: ${bare(it.reason!.ar)}`);
  const what = (its: ChecklistItem[]): Bi => its.length === 1 ? b(`the ${lowerFirst(its[0].label.en)}`, its[0].label.ar) : b(`${its.length} documents`, arDocsOf(its.length, true));
  const due = answerBy ? fmtDate(answerBy, "en") : "", dueAr = answerBy ? fmtDate(answerBy, "ar") : "";
  // the importer and its broker, only: what was asked and by when; the supplier hears once the importer passes it on
  const issuers = [...new Set(items.map((i) => i.from).filter((x): x is string => !!x))].map((o) => orgName(st, o));
  for (const p of [s.importer, s.broker].filter((x, i, xs): x is string => !!x && xs.indexOf(x) === i)) {
    notify(st, wsOf(st, p), p, b(`${full.en} asks for ${what(items).en}`, `${full.ar} تطلب ${what(items).ar}`),
      b(`${due ? `Before ${due}. ` : ""}${issuers.length ? `From the file, ask ${issuers.map((o) => o.en).join(" or ")} for ${items.length === 1 ? "it" : "them"}, or reply instead.` : `Send ${items.length === 1 ? "it" : "them"} from the file, or reply instead.`}`.trim(),
        `${dueAr ? `المهلة حتى ${dueAr}. ` : ""}${issuers.length ? `يمكنكم من الملف ${items.length === 1 ? "طلبه" : "طلبها"} من ${issuers.map((o) => o.ar).join(" أو ")}، أو الرد ${items.length === 1 ? "دونه" : "دونها"}.` : `${items.length === 1 ? "أرسلوه" : "أرسلوها"} من الملف، أو ردّوا ${items.length === 1 ? "دونه" : "دونها"}.`}`.trim()),
      fileHref(wsOf(st, p), s.id), { mail: "question", lines: items.map(line) });
  }
  audit(st, a, agency ? "agency" : "customs", b(`Asked for ${listIn(items.map((i) => lowerFirst(i.label.en)), "en")} on ${s.id}`, `طلب ${listIn(items.map((i) => i.label.ar), "ar")} في ${s.id}`), s.post);
}

/**
 * The importer's side passes on what customs or an agency asked for to whoever issues it (the supplier abroad): one
 * message to each, with what was asked, by whom and why, and its request link where it works from one.
 */
export function passOn(st: State, a: Actor, shipId: string, keys: string[]) {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file was cancelled", "أُلغي الملف"); // (customs and the agencies ask on the declaration too)
  const items = keys.map((k) => s.checklist.find((i) => i.key === k));
  need(items.length && items.every((i) => i && canPassOn(s, a, i)), "not_passable", "Only a request still with you is passed on, by the importer or its broker", "لا يحيل الطلب إلا المستورد أو مخلّصه، وما دام لديه");
  const bare = (x: string) => x.trim().replace(/[.。]+$/, "");
  for (const to of [...new Set(items.map((i) => i!.from!))]) {
    const theirs = items.filter((i): i is ChecklistItem => i?.from === to);
    for (const it of theirs) { it.owner = to; delete it.from; }
    askOwner(st, s, to, theirs.map((i) => i.key), a.org);
    // who asked, in full: a supplier abroad doesn't know the initials
    const askers = [...new Set(theirs.map((i) => s.customs.questions.find((q) => q.id === i.question)?.org ?? CUSTOMS))]
      .map((x) => (x === CUSTOMS ? st.orgs[CUSTOMS]?.name ?? b("Customs", "الجمارك") : st.orgs[x]?.name ?? b("", "")));
    const what = theirs.length === 1 ? b(`the ${lowerFirst(theirs[0].label.en)}`, theirs[0].label.ar) : b(`${theirs.length} documents`, arDocsOf(theirs.length, true));
    const due = theirs.map((i) => i.dueAt).filter((x): x is string => !!x).sort()[0];
    notify(st, wsOf(st, to), to, b(`${orgName(st, s.importer).en} asks for ${what.en}`, `${orgName(st, s.importer).ar} تطلب ${what.ar}`),
      b(`Asked by the ${askers.map((x) => x.en).join(" and the ")}${due ? `, before ${fmtDate(due, "en")}` : ""}.`, `الطلب من ${listIn(askers.map((x) => x.ar), "ar")}${due ? `، والمهلة حتى ${fmtDate(due, "ar")}` : ""}.`),
      fileHref(wsOf(st, to), s.id), { mail: "question", lines: theirs.map((i) => b(`${i.label.en}: ${bare(i.reason?.en ?? "")}`, `${i.label.ar}: ${bare(i.reason?.ar ?? "")}`)) });
    addEvent(s, now(), b(`${orgName(st, a.org).en} asked ${orgName(st, to).en} for ${listIn(theirs.map((i) => lowerFirst(i.label.en)), "en")}`, `طلب ${subjAr(st, s, a.org)} من ${orgName(st, to).ar} ${listIn(theirs.map((i) => i.label.ar), "ar")}`), nameOf(st, a));
  }
}

/**
 * The importer's side asks for a document no rule requires that helps the goods through (goodToAdd): it goes on the
 * file, and to whoever issues it, with what it gets the importer.
 */
export function askOptional(st: State, a: Actor, shipId: string, ruleId: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(onImporterSide(s, a.org), "not_importer_side", "Only the importer or its broker asks for it", "لا يطلبه إلا المستورد أو مخلّصه");
  const r = goodToAdd(st, s).find((x) => x.id === ruleId);
  need(r, "not_optional", "That document isn't one to add to this file", "ليس هذا المستند مما يُضاف إلى هذا الملف");
  s.asked = [...(s.asked ?? []), r.id];
  const it = itemFor(r, s, tariffLines(s.lines));
  // (asked now: not due before, though the file's other documents may be late)
  owedFrom(it, now());
  s.checklist.push(it);
  // (with several suppliers, each whose goods call for it sends its own, for its own goods: a KUCAS technical inspection
  // report is issued for one shipment invoice, after an inspection at the exporter's; goodsSender)
  const each = [it, ...goodsSender(st, s, [it]).filter((x) => x !== it)];
  for (const x of each) owedFrom(x, now());
  // (its own document, the importer's insurance certificate: it adds it)
  for (const x of each) addEvent(s, now(), x.owner === a.org ? b(`${orgName(st, a.org).en} added the ${lowerFirst(x.label.en)} to its documents`, `أضافت ${orgName(st, a.org).ar} ${x.label.ar} إلى مستنداتها`)
    : b(`${orgName(st, a.org).en} asked ${orgName(st, x.owner).en} for the ${lowerFirst(x.label.en)}`, `طلب ${subjAr(st, s, a.org)} من ${orgName(st, x.owner).ar} ${x.label.ar}`), nameOf(st, a));
  // (what the seller makes for the shipment waits, like its other documents, for the deal, the credit or the payment
  // in advance: it is asked with them then)
  for (const x of each) {
    if (onImporterSide(s, x.owner) || heldBack(st, s, x)) continue;
    askOwner(st, s, x.owner, [x.key], a.org);
    notify(st, wsOf(st, x.owner), x.owner, b(`${orgName(st, s.importer).en} asks for the ${lowerFirst(x.label.en)}`, `${orgName(st, s.importer).ar} تطلب ${x.label.ar}`),
      b(`${ruleNote(r, s).en.replace(/[.。\s]+$/, "")}.`, `${ruleNote(r, s).ar.replace(/[.。\s]+$/, "")}.`), fileHref(wsOf(st, x.owner), s.id), { mail: "documents_asked", asks: [x.key] });
  }
}

/**
 * A company on the file asks another on it for a document beyond what the rules ask (the owner's decision, 29 October:
 * any company, at any stage while the file is live): one of the documents Sila knows, or one it names. It joins the
 * checklist as asked by them, and the party's request with it; it never holds up the declaration, Sila's checks read it
 * where they know its kind, and whoever asked sees what is sent for it (view.ts seesDoc).
 */
export function askDocument(st: State, a: Actor, shipId: string, type: DocType, to: string | NewParty, name = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canAskDocument(st, s, a), "not_on_file", "Only a company on the file asks for a document", "لا يطلب المستندَ إلا شركةٌ في الملف");
  // a company that holds a document for the shipment and isn't on the file yet (an inspection company, an insurer, the
  // airline's cargo agent before it is named): asked by its name and e-mail, it is on the file through what it is asked
  // and sees only what it sends and what is sent to it (the owner, 31 October: any party related to the shipment)
  const email = typeof to === "string" ? "" : to.email.trim().toLowerCase();
  need(typeof to === "string" || (!!to.name.trim() && /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(email)), "no_company", "Name the company and give its e-mail", "اذكروا اسم الشركة وبريدها الإلكتروني");
  const named = name.trim().slice(0, 80);
  // (as "Request a document" offers it, policy.ts askRefusal; a company named by its e-mail joins the file by it, one on
  // the file already by that e-mail asked as itself, and nothing is recorded of a company new to Sila before the checks)
  const onFile = typeof to === "string" ? to : fileParties(s).find((o) => st.orgs[o]?.email.trim().toLowerCase() === email);
  const no = askRefusal(st, s, a, type, onFile, named, typeof to !== "string");
  need(!no, no?.code ?? "", no?.en ?? "", no?.ar ?? "");
  const from = onFile ?? inviteOrg(st, a, (to as NewParty).name.trim().slice(0, 200), (to as NewParty).country, email, null);
  // (the name as typed, its first letter a capital: "Inspection report", whoever typed "inspection report")
  const label = named ? b(upperFirst(named), upperFirst(named)) : { ...docOn(s, type) };
  const it: ChecklistItem = { key: `A-${uid("K")}`, type, label, owner: from, due: "before_arrival", state: "to_submit", addedBy: "asked", asker: a.org, askedAt: now() };
  s.checklist.push(it);
  const by = orgName(st, a.org), them = orgName(st, from);
  addEvent(s, now(), b(`${by.en} asked ${them.en} for the ${lowerFirst(label.en)}`, `طلب ${subjAr(st, s, a.org)} من ${them.ar} ${label.ar}`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Asked ${them.en} for the ${lowerFirst(label.en)} on ${s.id}`, `طلب من ${them.ar} ${label.ar} في ${s.id}`));
  // (what the seller makes for the shipment waits, like its other documents, for the deal, the credit or the payment in
  // advance: it is asked with them then)
  if (heldBack(st, s, it)) return;
  askOwner(st, s, from, [it.key], a.org);
  const goods = goodsSeenBy(st, s, from);
  notify(st, wsOf(st, from), from, fileTitle(s, b(`${by.en} asks you for a document`, `يطلب ${subjAr(st, s, a.org)} منكم مستنداً`)),
    // (the name as the asker typed it opens the sentence; goods cut short end on their "…", not "….")
    // (its own goods, to a supplier of several: never another supplier's; manual run M8 F82)
    b(`${upperFirst(label.en)}, for ${lowerFirst(goods.en)}${/[.…]$/.test(goods.en) ? "" : "."}`, `${label.ar}، لـ${goods.ar}${/[.…]$/.test(goods.ar) ? "" : "."}`), fileHref(wsOf(st, from), s.id), { mail: "documents_asked", asks: [it.key] });
}

/**
 * Whoever asked for a document opens what was sent for it. Until it does, its step leads with what came in for it; once
 * it has, the step moves on (the owner, 1 November: nothing on the screen said it had come). A read, recorded quietly.
 */
export function openAsked(st: State, a: Actor, shipId: string, key: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  if (it?.opened && it.asker === a.org) return;
  need(canOpenAsked(st, s, a, key), "not_yours", "Only who asked for it opens what was sent for it", "لا يفتح ما أُرسل إلا من طلبه");
  it!.opened = { by: a.person, at: now() };
  audit(st, a, wsOf(st, a.org), b(`Opened the ${lowerFirst(it!.label.en)} it asked for on ${s.id}`, `فتح ${it!.label.ar} الذي طلبه في ${s.id}`));
}

/**
 * A document a party asked for, shared with other companies on the file (the owner, 31 October): by its sender, as it
 * sends it or after, or by its asker once it is in (policy.ts shareTargets). They see it as the two of them do, and each
 * hears of it once it is in; nobody is sent it otherwise.
 */
export function shareAsk(st: State, a: Actor, shipId: string, key: string, to: string[]) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && isAsk(it), "not_found", "No such document asked on this file", "لا يوجد مستند مطلوب بهذا في الملف");
  need(!s.cancelled, "cancelled", "The file is cancelled", "الملف ملغى");
  need(canShareAsk(it, a), "not_yours", "Only who sends it, or who asked for it once it is in, shares it", "لا يشاركه إلا مرسله، أو طالبه بعد وصوله");
  const targets = shareTargets(st, s, a, it), chosen = [...new Set(to)];
  need(chosen.length > 0 && chosen.every((o) => targets.includes(o)), "not_on_file", "Share it with a company on the file", "شاركوه مع شركة في الملف");
  it.sharedWith = [...(it.sharedWith ?? []), ...chosen];
  const names = joinBi(chosen.map((o) => orgName(st, o)));
  addEvent(s, now(), b(`${orgName(st, a.org).en} shared the ${lowerFirst(it.label.en)} with ${names.en}`, `شارك ${subjAr(st, s, a.org)} ${it.label.ar} مع ${names.ar}`), nameOf(st, a));
  if (it.doc) tellShared(st, s, a.org, it, chosen);
}
/**
 * A document sent on to other companies on the file (the owner, 8 November: "anyone should be able to send any document
 * or request any document from anyone"): whoever sees it sends it to any company on the file that doesn't see it yet
 * (policy.ts sendTargets). They see it from then, and its later versions, and each is told; the history records who sent
 * what to whom (the banks' papers in the banks' part of it).
 */
export function sendDoc(st: State, a: Actor, shipId: string, docId: string, to: string[]) {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", "The file is cancelled", "الملف ملغى");
  const d = st.docs[docId];
  need(d && docsOn(s).includes(docId), "not_found", "No such document on this file", "لا يوجد هذا المستند في الملف");
  need(canSendDoc(st, s, a, docId), "not_yours", "Send a document you see on this file", "أرسلوا مستنداً ترونه في هذا الملف");
  // (the choice offers those that don't see it yet, as the sender's view tells; one that saw it already is sent it all the same)
  const targets = sendRecipients(st, s, a, docId), chosen = [...new Set(to)];
  need(chosen.length > 0 && chosen.every((o) => targets.includes(o)), "not_on_file", "Send it to another company on the file", "أرسلوه إلى شركة أخرى في الملف");
  const key = s.checklist.find((i) => i.doc === docId)?.key, t = now();
  for (const o of chosen) (s.sent ??= []).push({ doc: docId, ...(key ? { key } : {}), to: o, org: a.org, by: a.person, at: t });
  const what = docAs(s, d), no = d.number?.trim() ? ` ${d.number.trim()}` : "", from = orgName(st, a.org), names = joinBi(chosen.map((o) => orgName(st, o)));
  addEvent(s, t, b(`${from.en} sent the ${lowerFirst(what.en)}${no} to ${names.en}`, `أرسل ${subjAr(st, s, a.org)} ${what.ar}${no} إلى ${names.ar}`), nameOf(st, a), BANK_PAPERS.includes(d.type) ? "banks" : undefined);
  for (const o of chosen.filter((x) => !!st.orgs[x]))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`${from.en} sent you the ${lowerFirst(what.en)}${no}`, `أرسل ${subjAr(st, s, a.org)} إليكم ${what.ar}${no}`)),
      fileLine(s), fileHref(wsOf(st, o), s.id), { mail: "received" });
  audit(st, a, wsOf(st, a.org), b(`Sent the ${lowerFirst(what.en)}${no} on ${s.id} to ${names.en}`, `أرسل ${what.ar}${no} في ${s.id} إلى ${names.ar}`));
}
/** Each company a document asked for was shared with hears it is in, from whoever shared it or sent it. */
function tellShared(st: State, s: Shipment, byOrg: string, it: ChecklistItem, to: string[]) {
  const by = orgName(st, byOrg);
  for (const o of to.filter((x) => !!st.orgs[x]))
    notify(st, wsOf(st, o), o, fileTitle(s, b(`${by.en} shared the ${lowerFirst(it.label.en)} with you`, `شارك ${subjAr(st, s, byOrg)} معكم ${it.label.ar}`)),
      fileLine(s), fileHref(wsOf(st, o), s.id), { mail: "received" });
}

/** Whoever asked for a document beyond the law's withdraws the ask while nothing was sent for it. */
export function withdrawAsk(st: State, a: Actor, shipId: string, key: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && canWithdrawAsk(it, a), "not_yours", "Only who asked for it withdraws it, while it isn't sent", "لا يسحب الطلبَ إلا من طلبه، ما دام لم يُرسل");
  s.checklist = s.checklist.filter((i) => i !== it);
  for (const r of st.requests) if (r.shipment === s.id && r.keys.includes(key)) { r.keys = r.keys.filter((k) => k !== key); if (!r.keys.length && r.state === "open" && r.to !== s.importer) r.state = "done"; }
  addEvent(s, now(), b(`${orgName(st, a.org).en} no longer asks for the ${lowerFirst(it.label.en)}`, `لم يعد ${subjAr(st, s, a.org)} يطلب ${it.label.ar}`), nameOf(st, a));
  // the invoice's own reason may still call for it (Customs Instruction 43/2024: a certificate of origin where the
  // invoice doesn't give each line's origin, a packing list where it doesn't give each line's packages and weights):
  // asked again for that reason, its sender told why, in place of hearing it is no longer asked
  const again = it.type === "COO" || it.type === "PL" ? applyInvoice(st, s).added.some((x) => x.type === it.type && x.owner === it.owner) : false;
  if (!again) notify(st, wsOf(st, it.owner), it.owner, fileTitle(s, b(`A document is no longer asked`, `لم يعد مستند مطلوباً`)), b(`${orgName(st, a.org).en} withdrew its ask for the ${lowerFirst(it.label.en)}.`, `سحب ${subjAr(st, s, a.org)} طلبه ${it.label.ar}.`), fileHref(wsOf(st, it.owner), s.id), { mail: "update" });
}

// ------------------------------------------------------------------ agencies

/** What an agency does on a file concerns the importer and its broker (not the supplier abroad). */
function tellImporter(st: State, s: Shipment, title: Bi, body: Bi, mail?: Exclude<MailKind, "documents_asked">) {
  for (const p of [s.importer, s.broker].filter(Boolean) as string[]) notify(st, wsOf(st, p), p, title, body, fileHref(wsOf(st, p), s.id), mail ? { mail } : undefined);
}

const sideOf = (s: Shipment, org: string) => {
  s.agencies = s.agencies ?? {};
  return (s.agencies[org] = s.agencies[org] ?? { views: [] });
};

/** An agency officer opens a file: kept on the file, as customs' views are. */
export function viewAgencyFile(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(agencySees(st, a, s), "not_visible", "The file isn't sent to your agency, or its goods aren't yours to release", "الملف غير مرسل إلى جهتكم أو بضاعته ليست من اختصاصكم");
  const side = sideOf(s, a.org);
  const last = side.views[side.views.length - 1];
  if (last && last.by === a.person && clock() - new Date(last.at).getTime() < 10 * 60_000) return;
  side.views.push({ by: a.person, at: now() });
  audit(st, a, "agency", b(`Opened ${s.id}`, `فتح ${s.id}`));
}

/** The agency checked the documents before arrival. Not a release: that is given in the agency's own system. */
export function markAgencyChecked(st: State, a: Actor, shipId: string) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = st.orgs[a.org];
  need(o?.kind === "agency" && agencySees(st, a, s), "not_visible", "The file isn't sent to your agency, or its goods aren't yours to release", "الملف غير مرسل إلى جهتكم أو بضاعته ليست من اختصاصكم");
  const decided = s.agencies?.[a.org]?.outcome;
  need(!decided || !finalFor(o, decided.kind), "already_decided", "The outcome on the goods is recorded: there is nothing left to check or plan", "سُجّلت النتيجة على البضاعة: لم يبق ما يُراجع أو يُخطط له");
  sideOf(s, a.org).checked = { by: a.person, at: now() };
  addEvent(s, now(), b(`${o.short.en} checked the documents before arrival`, `راجعت ${o.short.ar} المستندات قبل الوصول`), o.short, "gov");
  tellImporter(st, s, fileTitle(s, b(`${o.short.en} checked the documents`, `راجعت ${o.short.ar} المستندات`)), b("Checked before arrival.", "رُوجعت قبل الوصول."));
  audit(st, a, "agency", b(`Checked the documents on ${s.id}`, `راجع المستندات في ${s.id}`));
}

/**
 * The agency's plan for the goods on arrival (a visual inspection, an inspection, or samples held for the lab), with the
 * day and place it expects: a heads-up for the importer and the broker, who see what it means for them. The appointment
 * itself is made in the agency's own system.
 */
export function planAgency(st: State, a: Actor, shipId: string, path: AgencyPath, booking?: { on: string; place: Bi }) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = st.orgs[a.org];
  need(agencySees(st, a, s), "not_visible", "The file isn't sent to your agency, or its goods aren't yours to release", "الملف غير مرسل إلى جهتكم أو بضاعته ليست من اختصاصكم");
  need(canPlanAgency(st, a, s) && !!agencyScope(o)?.paths.includes(path), "no_plan", "Your agency's scheme has no such plan on Sila: it decides in its own system", "لا توجد هذه الخطة في نظام جهتكم على صلة: تبتّ في نظامها");
  const decided = s.agencies?.[a.org]?.outcome;
  need(!decided || !finalFor(o, decided.kind), "already_decided", "The outcome on the goods is recorded: there is nothing left to check or plan", "سُجّلت النتيجة على البضاعة: لم يبق ما يُراجع أو يُخطط له");
  const side = sideOf(s, a.org);
  const again = !!side.plan;
  side.plan = { path, by: a.person, at: now() };
  side.booked = booking ? { on: booking.on, kind: bookingKind(path), place: booking.place, by: a.person, at: now() } : undefined;
  const what = b(`${o.short.en} plans: ${pathName(o, path).en}${booking ? `, expected ${fmtDate(booking.on, "en")}, ${booking.place.en}` : ""}`, `خطة ${o.short.ar}: ${pathName(o, path).ar}${booking ? `، المتوقع ${fmtDate(booking.on, "ar")}، ${booking.place.ar}` : ""}`);
  addEvent(s, now(), again ? b(`${what.en} (changed)`, `${what.ar} (معدّل)`) : what, o.short, "gov");
  tellImporter(st, s, fileTitle(s, b(`${o.short.en} ${again ? "changed its plan" : "planned the goods' check"}`, `${again ? "عدّلت" : "خطّطت"} ${o.short.ar} ${again ? "خطتها" : "لفحص البضاعة"}`)), what, "update");
  audit(st, a, "agency", what);
}

/**
 * The outcome on the goods, decided in the agency's own system (release, a temporary release under undertaking pending
 * the results, re-test, re-export or destruction) and recorded
 * here with its reference. A refusal goes on the supplier's record: its next food consignments are high risk for a year.
 */
export function recordOutcome(st: State, a: Actor, shipId: string, kind: Outcome, ref: string, note = "") {
  viewOnly(st, a);
  const s = ship(st, shipId), o = st.orgs[a.org];
  need(agencySees(st, a, s), "not_visible", "The file isn't sent to your agency, or its goods aren't yours to release", "الملف غير مرسل إلى جهتكم أو بضاعته ليست من اختصاصكم");
  need(outcomesOf(o).includes(kind), "not_an_outcome", "That isn't an outcome your agency decides", "ليست هذه نتيجة تقررها جهتكم");
  const open = needNone(outcomeBlockers(st, s, a.org, ref));
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  const side = sideOf(s, a.org);
  side.outcome = { kind, ref: ref.trim(), by: a.person, at: now(), note: note || undefined };
  // a release is the agency's approval on the file (its food release, its conformity clearance), with its reference
  if (kind === "released") for (const it of s.checklist) {
    if (RELEASED_BY[it.type] !== bodyOf(st.orgs[a.org]) || !isOpen(it)) continue;
    const id = uid("DOC"), t = now();
    st.docs[id] = { id, type: it.type, number: ref.trim(), shipment: s.id, issuer: a.org, submittedBy: a.org, person: a.person, at: t, version: 1, fingerprint: digest(`${id}|${it.type}|${ref.trim()}`), source: "member", date: t, issuingBody: o.name };
    it.doc = id; it.state = "checked"; it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn;
    if (!s.docs.includes(id)) s.docs.push(id);
  }
  const what = b(`${o.short.en} recorded the outcome from its system: ${outcomeName(o, kind).en} (ref ${ref.trim()})${note ? `: ${note}` : ""}`, `سجّلت ${o.short.ar} النتيجة من نظامها: ${outcomeName(o, kind).ar} (المرجع ${ref.trim()})${note ? `: ${note}` : ""}`);
  addEvent(s, now(), what, o.short, "gov");
  goneAhead(st, s, a, `outcome:${a.org}`, open);
  const exp = st.orgs[s.exporter];
  if (isRefusal(kind) && exp) {
    exp.refused = [...(exp.refused ?? []).filter((r) => r.file !== s.id || r.org !== o.id), { org: o.id, at: now(), ref: ref.trim(), outcome: kind, goods: s.goods, file: s.id }];
  }
  // a refusal, a re-test or a release under undertaking changes what the importer and its broker do: told at once
  tellImporter(st, s, fileTitle(s, b(`${o.short.en}: ${outcomeName(o, kind).en}`, `${o.short.ar}: ${outcomeName(o, kind).ar}`)), what, isRefusal(kind) || !finalFor(o, kind) ? "decision" : "update");
  // customs releases the goods after the agencies: it hears of the decision at the post, without an e-mail, until its own
  // release (the permission to circulate that follows it is the importer's business, not the post's)
  if (atCustoms(s) && !s.declaration.release) notify(st, "customs", CUSTOMS, fileTitle(s, b(`${o.short.en}: ${outcomeName(o, kind).en}`, `${o.short.ar}: ${outcomeName(o, kind).ar}`)), what, `/customs/pack/?id=${s.id}`, { post: s.post });
  audit(st, a, "agency", what);
  tellIfFree(st, s, wasFree);
}

/**
 * A measure a body put in its own circular (KGAC's ban on poultry from countries with avian influenza, PAAF's on live
 * birds from an infected region, PAFN's precautionary measure sampling every consignment of a product, Resolution
 * 6/2023 Art. 57–58), which Sila's reviewer records with the circular's reference and date: a measure on each code from
 * each country it names, so every open file with those goods from there shows it, with the reference, to its parties,
 * to customs and to the body. A measure comes onto Sila only from the body's circular, never from one person's say:
 * Sila records it, and lifts it when the body's circular does. Found in a change at a source, the change is reviewed
 * by it.
 */
export function publishBan(st: State, a: Actor, c: { body: string; ref: string; issued: string; url?: string; change?: string; product: Bi; hazard: Bi; hs: string[]; countries: string[]; action?: Measure["action"] }) {
  need(canReviewRegulation(st, a), "not_sila", "Only Sila's reviewers record a body's circulars", "لا يسجّل تعاميم الجهات إلا مراجعو صلة");
  need(isGov(st, c.body) && !!st.orgs[c.body], "no_body", "Name the body that issued the circular", "سمّوا الجهة التي أصدرت التعميم");
  need(c.ref.trim(), "no_reference", "Give the circular's number", "أدخلوا رقم التعميم");
  need(c.product.en.trim() && c.hazard.en.trim(), "no_text", "Say what the ban covers and why, as the circular does", "اذكروا ما يشمله الحظر وسببه كما في التعميم");
  const hs = [...new Set(c.hs.map((x) => x.replace(/\D/g, "")))];
  need(hs.length && hs.every((x) => [2, 4, 6, 8, 10, 12].includes(x.length) && (!tariffReady() || linesUnder(x, 1).length > 0)), "hs_not_in_tariff", "Give the codes the circular covers, each one that Kuwait's tariff has lines under", "أدخلوا الرموز التي يشملها التعميم، وكل منها تندرج تحته بنود في التعرفة الكويتية");
  const countries = [...new Set(c.countries)];
  need(countries.every((x) => !!COUNTRY[x]), "no_country", "A country the circular names isn't one Sila knows", "دولة ذكرها التعميم ليست من الدول المعروفة");
  const change = c.change ? st.regChanges?.find((x) => x.id === c.change) : undefined;
  need(!c.change || change?.state === "open", "already_decided", "The change is already reviewed", "رُوجع التغيير بالفعل");
  const since = c.issued ? new Date(c.issued).toISOString() : now();
  const made: Measure[] = hs.flatMap((code) => (countries.length ? countries : [undefined]).map((country) => ({
    id: uid("PM"), org: c.body, ref: c.ref.trim(), hs: code, product: c.product, ...(country ? { country } : {}), action: c.action ?? "ban", hazard: c.hazard, since, by: a.person,
    circular: { ...(c.url ? { url: c.url } : {}), ...(change ? { change: change.id } : {}) },
  })));
  st.measures = [...(st.measures ?? []), ...made];
  if (change) { change.state = "measure"; change.decided = { by: a.person, at: now(), note: `${st.orgs[c.body].short.en} ${c.ref.trim()}`, rules: [], measures: made.map((m) => m.id) }; }
  const o = st.orgs[c.body];
  // every open file whose goods it covers: on its history, to its importer and broker, and its checks run again
  for (const s of filesUnder(st, hs, countries)) {
    const hit = measuresFor(st, s).filter((m) => made.some((x) => x.id === m.id));
    if (!hit.length) continue;
    const what = { en: hit.map((m) => measureText(st, m).en).join(" "), ar: hit.map((m) => measureText(st, m).ar).join(" ") };
    addEvent(s, now(), b(`${o.short.en} ${c.ref.trim()}: ${what.en}`, `${o.short.ar} ${c.ref.trim()}: ${what.ar}`), o.short, "gov");
    const k = measureKind(hit);
    tellImporter(st, s, fileTitle(s, b(`${k.en} on the goods: ${o.short.en} circular ${c.ref.trim()}`, `${k.ar} على البضاعة: تعميم ${o.short.ar} ${c.ref.trim()}`)), what, "update");
    recheck(st, s);
  }
  const kind = c.action === "test" ? b("every consignment sampled", "سحب عينات من كل إرسالية") : b("a ban", "حظر");
  const how = readingTaken(change?.proposal, { action: c.action ?? "ban", body: c.body, ref: c.ref.trim(), issued: kwDay(since), product: c.product, hazard: c.hazard, hs, countries });
  audit(st, a, "admin", b(`Recorded ${o.short.en} ${c.ref.trim()}: ${kind.en} on ${listIn(hs, "en", { and: false })}${countries.length ? ` from ${listIn(countries, "en")}` : ""}${how.en}`, `سجّل ${o.short.ar} ${c.ref.trim()}: ${kind.ar} على ${listIn(hs, "ar", { and: false })}${countries.length ? ` من ${listIn(countries, "ar")}` : ""}${how.ar}`));
  return made.map((m) => m.id);
}

/** What a circular's measures are, by the trade's name: a ban on the goods' import, or (sampling every consignment) a
 * precautionary measure (PAFN Resolution 6/2023 Art. 57–58). */
const measureKind = (ms: Pick<Measure, "action">[]): Bi => ms.some((m) => m.action === "ban") ? b("Import ban", "حظر الاستيراد") : b("Precautionary measure", "الإجراء الاحترازي");

/**
 * The body lifted its measure by another circular: Sila's reviewer records that circular's number and date (as Sila read
 * it in a change at a source, or corrected), the measures it lifts stop applying, and every open file they were on is
 * checked again, its importer and broker told.
 */
export function liftBan(st: State, a: Actor, c: { body: string; lifts: string[]; ref: string; issued: string; url?: string; change?: string }) {
  need(canReviewRegulation(st, a), "not_sila", "Only Sila's reviewers record a body's circulars", "لا يسجّل تعاميم الجهات إلا مراجعو صلة");
  const ref = c.ref.trim();
  need(ref, "no_reference", "Give the number of the circular that lifts it", "أدخلوا رقم التعميم الذي يرفعه");
  const ms = (st.measures ?? []).filter((m) => m.circular && m.org === c.body && c.lifts.includes(m.ref) && !m.lifted);
  need(ms.length, "no_measure", "No measure of that circular is in force", "لا يوجد إجراء سارٍ لهذا التعميم");
  const change = c.change ? st.regChanges?.find((x) => x.id === c.change) : undefined;
  need(!c.change || change?.state === "open", "already_decided", "The change is already reviewed", "رُوجع التغيير بالفعل");
  const issued = c.issued ? new Date(c.issued).toISOString() : now();
  const files = st.shipments.filter((s) => measuresFor(st, s).some((m) => ms.includes(m)));
  for (const m of ms) m.lifted = { by: a.person, at: now(), circular: { ref, issued, ...(c.url ? { url: c.url } : {}), ...(change ? { change: change.id } : {}) } };
  const o = st.orgs[c.body], short = o?.short ?? b(c.body, c.body), lifted = [...new Set(ms.map((m) => m.ref))];
  if (change) { change.state = "measure"; change.decided = { by: a.person, at: now(), note: `${short.en} ${ref}: lifts ${listIn(lifted, "en", { and: false })}`, rules: [], measures: ms.map((m) => m.id) }; }
  // every open file it was on: on its history, to its importer and broker, and its checks run again
  const what = b(`${short.en} ${ref} lifts ${listIn(lifted, "en", { and: false })}: the measure no longer applies to these goods.`, `${short.ar} ${ref} يرفع ${listIn(lifted, "ar", { and: false })}: لم يعد الإجراء يسري على هذه البضاعة.`);
  for (const s of files) {
    if (!isClosed(s) && !s.cancelled) { addEvent(s, now(), what, short, "gov"); tellImporter(st, s, fileTitle(s, b(`${measureKind(ms).en} lifted: ${short.en} circular ${ref}`, `رُفع ${measureKind(ms).ar}: تعميم ${short.ar} ${ref}`)), what, "update"); }
    recheck(st, s);
  }
  const how = readingTaken(change?.proposal, { action: "lift", body: c.body, ref, issued: kwDay(issued), lifts: lifted });
  audit(st, a, "admin", b(`Recorded that ${short.en} ${ref} lifts ${listIn(lifted, "en", { and: false })}${how.en}`, `سجّل أن ${short.ar} ${ref} يرفع ${listIn(lifted, "ar", { and: false })}${how.ar}`));
}

/** Whether the reviewer recorded what Sila read in a circular as it read it, or corrected it: said in the audit. */
function readingTaken(read: CircularReading | undefined, got: Omit<CircularReading, "hs" | "countries" | "missing"> & Partial<Pick<CircularReading, "hs" | "countries">>): Bi {
  if (!read) return b("", "");
  const same = (x?: string[], y?: string[]) => [...(x ?? [])].sort().join() === [...(y ?? [])].sort().join();
  const as = read.action === got.action && read.body === got.body && read.ref === got.ref && read.issued === got.issued
    && (got.action === "lift" ? same(read.lifts, got.lifts) : read.product?.en === got.product?.en && read.hazard?.en === got.hazard?.en && same(read.hs, got.hs) && same(read.countries, got.countries));
  return as ? b(", as Sila read it", "، كما قرأته صلة") : b(", correcting what Sila read", "، مع تصحيح ما قرأته صلة");
}

// ------------------------------------------------------------------ verification of foreign companies

/**
 * A reviewer at Sila decides what monitoring found. Cleared: the check it held is made again and stands. Confirmed: the
 * company is suspended, and every file it is on shows it.
 */
export function decideAlert(st: State, a: Actor, org: string, alert: string, clear: boolean, note: string) {
  need(isSila(st, a), "not_sila", "Only Sila's staff decide what monitoring found", "لا يبتّ في التنبيهات إلا موظفو صلة");
  const o = st.orgs[org];
  const al = [...(o?.kyb?.alerts ?? []), ...(o?.alerts ?? [])].find((x) => x.id === alert);
  need(o && al, "no_alert", "There is no such alert", "لا يوجد هذا التنبيه");
  need(al.state === "open", "already_decided", "The alert is already decided", "بُتّ في التنبيه بالفعل");
  need(clear || note.trim(), "no_reason", "Say why the company is suspended", "اذكروا سبب تعليق الشركة");
  al.state = clear ? "cleared" : "confirmed";
  al.decided = { by: a.person, at: now(), note };
  // the same company, on a US export-control list only: on its record and in its risk, suspending nothing; its buyers
  // hear it on each file, as the public fact it is
  if (!clear && usListsOnly(al)) {
    const on = usListsOf(al);
    for (const s of st.shipments) if (partiesOf(s).includes(org)) {
      recheck(st, s);
      tellParties(st, s, org, fileTitle(s, b(`${o.short.en} is on ${on.en}`, `${o.short.ar} مدرجة في ${on.ar}`)),
        b("A US export-control list, confirmed by Sila. It governs US-origin goods and US persons; it doesn't bar importing into Kuwait.", "قائمة أمريكية لضوابط التصدير، أكّدتها صلة. تحكم السلع ذات المنشأ الأمريكي والأشخاص الأمريكيين، ولا تمنع الاستيراد إلى الكويت."), "update");
    }
    audit(st, a, "admin", b(`Confirmed ${o.short.en} is on ${on.en}: ${note}`, `أكّد إدراج ${o.short.ar} في ${on.ar}: ${note}`));
    return;
  }
  if (!clear) o.suspended = { at: now(), reason: note };
  for (const s of st.shipments) if (partiesOf(s).includes(org)) {
    recheck(st, s);
    if (!clear) tellParties(st, s, org, fileTitle(s, b(`${o.short.en} is suspended on Sila`, `عُلّق ${o.short.ar} في صلة`)), { en: note, ar: note }, "update");
  }
  audit(st, a, "admin", clear ? b(`Cleared an alert on ${o.short.en}: ${al.text.en}`, `أغلق تنبيهاً على ${o.short.ar}: ${al.text.ar}`) : b(`Suspended ${o.short.en}: ${note}`, `علّق ${o.short.ar}: ${note}`));
}

/**
 * An account a verified supplier added, by the same fixed rules as the one it was verified with: its own digits, a
 * bank Sila knows by its code, and its bank's letter read for the number and the company's name. Not someone else's
 * file. What the rules can't settle says what to give instead.
 */
function accountsByRules(st: State, o: Org, read: (LetterRead & { id: string })[]) {
  const papers = o.dd?.checks.find((x) => x.key === "papers");
  for (const acc of o.kyb?.accounts ?? []) {
    if (acc.check.state === "ok") continue;
    const ask = (source: Bi, severity: "high" | "medium") => { acc.check = { state: "missing", at: now(), source, severity }; };
    const at = accountOf(acc.iban, acc.bank);
    if (accountProblem(acc.iban, o.country) || at.problem || !at.country) { ask(at.problem ?? b("Not a valid account number", "رقم حساب غير صالح"), "high"); continue; }
    const letter = read.find((x) => x.id === acc.id);
    if (!letter) continue;
    if (papers?.items?.some((i) => i.paper === "BANKREF" && i.doc === acc.letter && (i.finding === "made" || i.finding === "copied"))) { ask(b("The bank's letter is a file Sila made, or another company's", "خطاب البنك ملف أنشأته صلة أو يخص شركة أخرى"), "high"); continue; }
    if (!letter.read) { ask(b("Sila couldn't read the bank's letter (a scan or a photo): give the PDF the bank issued", "تعذّر على صلة قراءة خطاب البنك (صورة أو مسح ضوئي): قدّموا ملف PDF الذي أصدره البنك"), "medium"); continue; }
    if (!letter.account) { ask(b("This account isn't on the bank's letter", "هذا الحساب غير موجود في خطاب البنك"), "high"); continue; }
    if (!letter.name) { ask(b(`The bank's letter doesn't name ${o.name.en}`, `لا يذكر خطاب البنك اسم ${o.name.ar}`), "high"); continue; }
    const c = COUNTRY[at.country] ?? b(at.country, at.country);
    // (its row names the account: the check says only what Sila found)
    acc.check = { state: "ok", at: now(), ref: acc.iban, source: b(`${at.bic ? `${at.bic}: an` : "An"} account in ${c.en} in the company's name, on its bank's letter`, `${at.bic ? `${at.bic}: ` : ""}حساب في ${c.ar} باسم الشركة، في خطاب بنكها`) };
    st.audit.unshift({ at: now(), who: AUTO, what: b(`Checked ${owns(o.short.en)} added account ${acc.iban} against its bank's letter`, `تحققت صلة من الحساب ${acc.iban} الذي أضافه ${o.short.ar} مقابل خطاب بنكه`), ws: "admin", org: OPERATOR, id: uid("AU") });
  }
}

/**
 * A verified supplier adds an account its invoices may be paid to, in its workspace (never from a request link: whoever
 * holds a link must not redirect a buyer's payments): the number as it enters it, its bank, and its bank's letter. A typo
 * is caught as it is typed; Sila then checks the letter as it checked the first account's, and the account is used once
 * it stands. The account it was verified with stays (the owner, 3 November: several accounts, one named per file).
 */
export function addAccount(st: State, a: Actor, account: string, bank: string, letterFile: DocFile) {
  const o = st.orgs[a.org];
  need(verifiedAsSupplier(st, a) && o?.kyb, "not_monitored", "Only a foreign supplier keeps the accounts its invoices are paid to on Sila", "لا يحفظ الحسابات التي تُدفع إليها الفواتير في صلة إلا المورد الأجنبي");
  need(!!o.kyb.since, "not_verified", "Give your account with your company's verification first", "قدّموا حسابكم مع توثيق شركتكم أولاً");
  const acct = plainAccount(account);
  need(acct, "no_detail", "Give the account number", "أدخلوا رقم الحساب");
  const bad = accountProblem(acct, o.country) ?? accountOf(acct, bank).problem;
  need(!bad, "account_bank", bad?.en ?? "", bad?.ar ?? "");
  need(!!letterFile, "no_letter", "Give the letter from your bank that confirms the account is in the company's name", "قدّموا خطاب البنك الذي يؤكد أن الحساب باسم الشركة");
  need(plainAccount(o.kyb.given?.iban) !== acct && !(o.kyb.accounts ?? []).some((x) => plainAccount(x.iban) === acct), "already_given", "That account is already on your record", "هذا الحساب مسجّل لديكم بالفعل");
  const letter = bankLetter(st, a, o, acct, bank, letterFile);
  (o.kyb.accounts ??= []).push({ id: uid("AC"), iban: acct, bank: bank.trim() || undefined, letter, at: now(), by: a.person,
    check: { state: "pending", at: now(), source: b("To be checked against the bank's letter", "للتحقق مقابل خطاب البنك") } });
  audit(st, a, wsOf(st, a.org), b(`Added account ${acct} with its bank's letter`, `أضاف الحساب ${acct} مع خطاب بنكه`));
}

/**
 * The seller names, of the accounts Sila verified for it, the one this file's payments go to: the invoices are checked
 * against it, and a collection instruction pays the proceeds to it. From its link too: it chooses among verified
 * accounts only.
 */
export function pickAccount(st: State, a: Actor, shipId: string, account: string) {
  const s = ship(st, shipId);
  need(actsAsSeller(st, s, a), "not_seller", "Only the seller names the account its payments go to", "لا يسمّي حساب الدفع إلا البائع");
  const acct = plainAccount(account);
  need(verifiedAccounts(st.orgs[a.org]).some((x) => plainAccount(x.iban) === acct), "not_verified_account", "Name one of the accounts Sila verified for you", "سمّوا أحد الحسابات التي وثّقتها صلة لكم");
  if (s.sellerAccount === acct) return;
  s.sellerAccount = acct;
  addEvent(s, now(), b(`${orgName(st, a.org).en} named account ${acct} for this file's payments`, `سمّى ${orgName(st, a.org).ar} الحساب ${acct} لمدفوعات هذا الملف`), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), b(`Named account ${acct} for ${s.id}`, `سمّى الحساب ${acct} للملف ${s.id}`));
}

/**
 * A verified supplier's details changed from a request link (its registration, who signs for it, the account its
 * invoices are paid to). Sila judges nothing: the changed details are checked again like any others, and its buyers
 * with open files hear what changed, as does the company at its own address, so a change it didn't make doesn't go
 * unseen.
 */
function toldOfKybChange(st: State, o: Org) {
  const c = o.kyb?.changed;
  if (!c || c.told) return;
  c.told = true;
  const what = c.what;
  const list = (l: "en" | "ar") => what.map((k) => (l === "en" ? KYB_NAME[k].en.toLowerCase() : KYB_NAME[k].ar)).join(l === "ar" ? "، " : ", ");
  const from = c.from === "link" ? b("from its request link", "من رابط الطلب") : b("in its workspace", "من مساحة عمله");
  const on = b(fmtDate(c.at, "en"), fmtDate(c.at, "ar"));
  const files = st.shipments.filter((s) => s.exporter === o.id && !s.cancelled && !isDeclared(s));
  for (const imp of new Set(files.map((s) => s.importer))) {
    const mine = files.filter((s) => s.importer === imp);
    notify(st, "trade", imp, b(`${o.short.en} changed its ${list("en")}`, `غيّر المورد ${o.short.ar} ${list("ar")}`),
      b(`Changed ${from.en} on ${on.en}. Sila is checking the new details.`, `غُيّر ${from.ar} في ${on.ar}. تتحقق صلة من البيانات الجديدة.`),
      mine.length === 1 ? `/trade/shipment/?id=${mine[0].id}` : "/trade/partners/", { mail: "verification" });
  }
  // the company's own address hears of it too
  if (o.email) st.mails.unshift({ id: uid("ML"), at: now(), to: o.id, email: o.email, subject: b(`Your company's ${list("en")} changed on Sila`, `تغيّرت ${list("ar")} لشركتكم في صلة`),
    body: b(`Changed ${from.en} on ${on.en}. If your company didn't make this change, write to ${CONTACT}.`, `غُيّرت ${from.ar} في ${on.ar}. إن لم تُجرِ شركتكم هذا التغيير فراسلونا على ${CONTACT}.`), kind: "verification" });
  st.audit.unshift({ at: now(), who: AUTO, what: b(`Told ${owns(o.short.en)} buyers that its ${list("en")} changed`, `أبلغت مشتري ${o.short.ar} بتغيّر ${list("ar")}`), ws: "admin", org: OPERATOR, id: uid("AU") });
}

/** The letter from a supplier's bank, kept as a document of the company's, for the bank account check to read. */
function bankLetter(st: State, a: Actor, o: Org, account: string, bank: string | undefined, file: DocFile) {
  const id = uid("DOC");
  st.docs[id] = { id, type: "BANKREF", number: account.replace(/\s+/g, "").toUpperCase(), issuer: o.id, submittedBy: o.id, person: a.person, at: now(), version: 1, fingerprint: file.sha256 ?? digest(id),
    source: byLink(st, o.id) ? "link" : "member", date: now(), ...(bank?.trim() ? { issuingBody: { en: bank.trim(), ar: bank.trim() } } : {}), holder: o.id, file };
  return id;
}

/** What one screening of a company or its signatory against the sanctions lists found (sent by the server). */
/** `person`: one who acts for the company on Sila; `signatory`: the person a supplier named as signing for it. */
export type Screened = { person?: string; signatory?: boolean; name: string; matches: SanctionMatch[] };
const SCREENING = b("Sanctions lists", "قوائم العقوبات");
/** a new verification's sanctions line until the screening has run, so the reviewer sees it hasn't */
function NOT_SCREENED() { return { label: SCREENING, ok: null, note: b("Not screened yet", "لم تُفحص بعد") }; }

/**
 * Sanctions screening found possible matches for a company or the person who signs for it, or nothing. A match is only
 * possible: Sila's reviewer compares and decides. A company waiting for its verification gets it on the evidence the
 * reviewer decides on (nothing found shows there too); any other company gets an alert, on its foreign company checks
 * when it has them, which holds its verification until a reviewer clears or confirms it.
 */
export function screened(st: State, _a: Actor | null, org: string, r: Screened) {
  const o = st.orgs[org];
  if (!o) return;
  const ms = [...r.matches].sort(closerMatch).slice(0, 20);
  const pending = st.verifications.find((v) => v.org === org && !v.person && v.state === "pending_review");
  const top = ms[0];
  const more = ms.length > 1 ? b(`, and ${ms.length - 1} more`, `، و${arN(ms.length - 1, ["تطابق آخر", "تطابقان آخران", "تطابقات أخرى", "تطابقاً آخر"])}`) : b("", "");
  const who = r.person ? st.people[r.person]?.name ?? b(r.name, r.name) : r.signatory ? b(r.name, r.name) : undefined;
  const text = !top ? b("No match on the lists", "لا تطابق في القوائم")
    : who ? b(`${who.en}, who signs for the company, may be ${top.listed} on the ${SANCTION_LIST[top.list].en} (${top.ref})${more.en}`, `${who.ar}، المفوض بالتوقيع عن الشركة، قد يكون ${top.listed} في ${SANCTION_LIST[top.list].ar} (${top.ref})${more.ar}`)
      : b(`Possible match with ${top.listed} on the ${SANCTION_LIST[top.list].en} (${top.ref})${more.en}`, `تطابق محتمل مع ${top.listed} في ${SANCTION_LIST[top.list].ar} (${top.ref})${more.ar}`);
  if (pending) {
    const line = pending.evidence.find((e) => e.label.en === SCREENING.en);
    if (!line) pending.evidence.push({ label: SCREENING, ok: !top, note: text, ...(top ? { matches: ms } : {}) });
    else if (top) {
      line.note = line.ok === false ? b(`${line.note.en}. ${text.en}`, `${line.note.ar}. ${text.ar}`) : text; line.ok = false;
      line.matches = [...(line.matches ?? []), ...ms].sort(closerMatch).filter((m, i, all) => all.findIndex((n) => n.list === m.list && n.ref === m.ref) === i).slice(0, 20);
    }
    else if (line.ok === null) { line.ok = true; line.note = text; }
    if (top) notify(st, "admin", OPERATOR, b(`Possible sanctions match: ${o.short.en}`, `تطابق محتمل في قوائم العقوبات: ${o.short.ar}`), text, "/admin/verifications/");
    return;
  }
  if (!top) return;
  const alert = { id: uid("KA"), at: now(), kind: "sanctions" as const, state: "open" as const, text, matches: ms };
  if (o.kyb) o.kyb.alerts.unshift(alert); else (o.alerts ??= []).unshift(alert);
  notify(st, "admin", OPERATOR, b(`Possible sanctions match: ${o.short.en}`, `تطابق محتمل في قوائم العقوبات: ${o.short.ar}`), text, "/admin/monitoring/");
  for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
}

/**
 * What Sila read on the registry extract a supplier gave, by fixed rules on the PDF's own text (the server's
 * diligence/extract.ts): whether it carries text to read, and whether the registration number it gave, its name and the
 * person it named as signing for it are printed on it.
 */
export type ExtractRead = { read: boolean; number?: boolean; name?: boolean; signatory?: boolean };
/** What Sila read on the letter from a supplier's bank, the same way: whether the account it gave and its name are printed on it. */
export type LetterRead = { read: boolean; account?: boolean; name?: boolean };
/** The EU's VAT register (VIES) on the number a supplier in the EU gave: valid or not, the name it holds, and whether that is the company's. */
export type VatRead = { number: string; valid: boolean; name?: string; fits?: boolean };
/** What one run of Sila's due diligence checks found on a party (sent by the server, docs/adr/0021). */
export type Diligenced = { checks: Omit<DdCheck, "review">[]; extract?: ExtractRead; letter?: LetterRead; vat?: VatRead;
  /** each added account's bank letter, as Sila read it (by the account's id) */
  accounts?: (LetterRead & { id: string })[] };

/**
 * Sila's due diligence ran on a party: what each check found replaces what it found before. A finding exactly like one
 * Sila's reviewer already looked at keeps the reviewer's call; anything new goes to the reviewers, once.
 */
export function diligenced(st: State, _a: Actor | null, org: string, r: Diligenced) {
  const o = st.orgs[org];
  if (!o || !ddChecked(o)) return;
  const was = new Map((o.dd?.checks ?? []).map((c) => [c.key, c]));
  const checks: DdCheck[] = r.checks.map((c) => {
    const before = was.get(c.key);
    return before?.review && findingKey(before) === findingKey(c) ? { ...c, review: before.review } : { ...c };
  });
  const fresh = checks.filter((c) => c.state === "found" && !c.review && findingKey(c) !== (was.get(c.key) ? findingKey(was.get(c.key)!) : ""));
  o.dd = { at: now(), checks };
  reopenAutoRefusals(st, o);
  registryConfirmed(st, o);
  kybByRules(st, o, r);
  accountsByRules(st, o, r.accounts ?? []);
  // an application waiting for its results hears they are in, with what weighs; anything new on any other party goes to
  // the reviewers' monitoring
  const applying = st.verifications.some((v) => v.org === o.id && !v.person && v.state === "pending_review" && v.ready && !v.checked);
  checksIn(st, o.id);
  if (fresh.length && !applying) {
    const list = (lang: "en" | "ar") => fresh.map((c) => DD_NAME[c.key][lang].toLowerCase()).join(lang === "ar" ? "، " : ", ");
    notify(st, "admin", OPERATOR, b(`Due diligence found something: ${o.short.en}`, `وجدت العناية الواجبة أمراً: ${o.short.ar}`), b(`To review: ${list("en")}`, `للمراجعة: ${list("ar")}`), "/admin/monitoring/");
  }
}

/**
 * Before Sila's reviewer decided every application, the checks refused some companies by themselves: each goes back to
 * the reviewer, once, as an application with the checks' results on it (a supplier's refusal lifts from its files; a
 * Kuwaiti company's registration opens again with the papers it gave).
 */
function reopenAutoRefusals(st: State, o: Org) {
  // a changed bank account, a new signer or a registry record changed, held and alerted before: Sila watches none now
  if (o.kyb) {
    for (const x of o.kyb.alerts) if (x.kind !== "sanctions" && x.state === "open") Object.assign(x, { state: "cleared", decided: { by: "", at: now(), note: "Sila no longer watches a supplier's bank account, signers or registry record" } });
    for (const key of ["registry", "signatory", "bank"] as const) if (o.kyb.checks[key]?.state === "suspended") o.kyb.checks[key] = { ...o.kyb.checks[key], state: "ok" };
  }
  if (o.kyb?.refused && !o.kyb.refused.by) {
    delete o.kyb.refused;
    carryKyb(st, o);
    if (o.kyb.given && !o.kyb.since) applicationOf(st, o);
  }
  const mine = st.verifications.filter((v) => v.org === o.id && !v.person);
  if (mine[0]?.state !== "rejected" || !mine[0].auto || mine.some((v) => v.state === "pending_review")) return;
  const v: Verification = { id: uid("KYB"), org: o.id, at: now(), state: "pending_review", evidence: [NOT_SCREENED()] };
  st.verifications.unshift(v);
  o.verified = "pending";
  for (const p of st.papers.filter((x) => x.org === o.id)) attachToVerification(st, o.id, p.type, p.doc);
}

/**
 * The register confirms a foreign supplier's registration, by a fixed rule on the number: the registration number it
 * gave Sila is the one an active record at the Global LEI register holds, under its name (LEI issuers check each record
 * against the official registry). The registry check is made, with the record's LEI as its reference, so the registry
 * watch follows it from then on. A check on hold stays for Sila's reviewer.
 */
function registryConfirmed(st: State, o: Org) {
  const reg = o.dd?.checks.find((c) => c.key === "registry"), given = o.kyb?.given?.registryNo;
  const plain = (x?: string) => (x ?? "").replace(/[\s\-–./]/g, "").toUpperCase();
  if (!o.kyb || !given || reg?.state !== "clear" || !reg.lei || !reg.registeredAs || plain(reg.registeredAs) !== plain(given)) return;
  if (o.kyb.checks.registry.state === "ok" || o.kyb.checks.registry.state === "suspended") return;
  o.kyb.checks.registry = { state: "ok", at: now(), ref: `LEI ${reg.lei}`,
    source: b(`Global LEI register: registered as ${reg.registeredAs}, active, LEI ${reg.lei}`, `السجل العالمي لمعرّفات LEI: مسجّلة برقم ${reg.registeredAs}، نشطة، LEI ${reg.lei}`) };
  st.audit.unshift({ at: now(), who: AUTO, what: b(`Registry confirmed for ${o.short.en} at the Global LEI register (${reg.registeredAs})`, `تأكّد سجل ${o.short.ar} في السجل العالمي لمعرّفات LEI (${reg.registeredAs})`), ws: "admin", org: OPERATOR, id: uid("AU") });
  for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
}

/**
 * The checks on a foreign supplier that fixed rules make by themselves, from what Sila read when it gave what verifies
 * it: the registry, from the Global LEI register (registryConfirmed), the EU's VAT register, or the registry extract it
 * gave when the extract's own text carries the number it gave and its name; the signatory, when the extract names the
 * person it gave; the bank account (bankByRules). What the rules can't make
 * says why, with how much it weighs for Sila's reviewer (high: it can't be right as given; medium: a look, such as a
 * scan Sila can't read), and the supplier hears what would settle it. None of it decides: Sila's reviewer decides the
 * supplier's application.
 */
function kybByRules(st: State, o: Org, r: Diligenced) {
  const k = o.kyb, g = k?.given;
  if (!k || !g) return;
  const before = Object.fromEntries(KYB_KEYS.map((key) => [key, k.checks[key].source.en]));
  const open = (key: KybKey) => k.checks[key].state === "pending" || k.checks[key].state === "missing";
  const papers = o.dd?.checks.find((c) => c.key === "papers");
  const found = (f: PaperFinding) => !!papers?.items?.some((i) => i.paper === "EXTRACT" && i.finding === f);
  const doc = g.extract ? st.docs[g.extract] : undefined, x = r.extract;
  const made: KybKey[] = [];
  const make = (key: KybKey, source: Bi, ref?: string) => { k.checks[key] = { state: "ok", at: now(), source, ...(ref ? { ref } : {}) }; made.push(key); };
  const ask = (key: KybKey, source: Bi, severity: "high" | "medium") => { if (k.checks[key].state !== "missing" || k.checks[key].source.en !== source.en) k.checks[key] = { state: "missing", at: now(), source, severity }; };
  // a file Sila made, or another company's, refuses the supplier (verdict); nothing is made from it
  const usable = !found("made") && !found("copied");
  const unread = b("Sila couldn't read the extract's text (a scan or a photo): give the PDF the registry issued", "تعذّر على صلة قراءة نص المستخرج (صورة أو مسح ضوئي): قدّموا ملف PDF الذي أصدره السجل");
  if (open("registry")) {
    if (r.vat?.valid && r.vat.fits) make("registry", b(`EU VAT register (VIES): ${r.vat.number}, valid, ${r.vat.name}`, `سجل ضريبة القيمة المضافة الأوروبي (VIES): ${r.vat.number}، صالح، ${r.vat.name}`), `VAT ${r.vat.number}`);
    else if (x?.read && x.number && x.name && usable && !found("old"))
      make("registry", b(`${g.authority}, no. ${g.registryNo}: printed on the extract issued ${fmtDate(g.issued ?? doc?.date ?? g.at, "en")}, under the company's name`, `${g.authority}، رقم ${g.registryNo}: مطبوع في المستخرج الصادر ${fmtDate(g.issued ?? doc?.date ?? g.at, "ar")} باسم الشركة`), g.registryNo);
    else if (x && !x.read) ask("registry", unread, "medium");
    else if (x && !x.number) ask("registry", b(`The registration number given, ${g.registryNo}, isn't on the extract`, `رقم التسجيل المقدَّم، ${g.registryNo}، غير موجود في المستخرج`), "high");
    else if (x && !x.name) ask("registry", b(`The extract doesn't name ${o.name.en}`, `لا يذكر المستخرج اسم ${o.name.ar}`), "high");
    else if (x && found("old")) ask("registry", b("The extract was issued more than six months ago: give a recent one", "صدر المستخرج قبل أكثر من ستة أشهر: قدّموا مستخرجاً حديثاً"), "medium");
  }
  if (open("signatory") && x && usable) {
    if (x.read && x.signatory) make("signatory", b(`${g.signatory}${g.title ? `, ${g.title}` : ""}: named on the registry extract`, `${g.signatory}${g.title ? `، ${g.title}` : ""}: مذكور في مستخرج السجل`));
    else ask("signatory", x.read ? b(`${g.signatory} isn't named on the extract: give an extract that names who signs for the company`, `${g.signatory} غير مذكور في المستخرج: قدّموا مستخرجاً يذكر المفوض بالتوقيع عن الشركة`) : unread, "medium");
  }
  made.push(...bankByRules(st, o, r.letter));
  if (made.length) kybChecked(st, o, made);
  // what the rules newly ask of the supplier, told to it once, with its link
  const asks = kybKeysOf(o).filter((key) => (k.checks[key].state === "missing" || k.checks[key].state === "suspended") && !!k.checks[key].source.en);
  if (asks.some((key) => k.checks[key].source.en !== before[key])) {
    const file = lastFileOf(st, o.id);
    notify(st, wsOf(st, o.id), o.id, b("What Sila needs to verify your company", "ما تحتاجه صلة لتوثيق شركتكم"), sentence(asks.map((key) => k.checks[key].source)),
      file && byLink(st, o.id) ? fileHref("trade", file) : "/trade/settings/", { mail: "verification" });
  }
}

/**
 * The account a supplier's invoices are paid to, by fixed rules: it passes its own check digits (or, where banks don't
 * use IBANs, comes with its bank's SWIFT code, the two naming one country), and the letter its bank gave carries the
 * account and the company's name, read from the letter's own text (and the letter is the company's own file: the
 * papers check). What doesn't says why, with its weight for Sila's reviewer. Returns the check if it made it.
 */
function bankByRules(st: State, o: Org, letter?: LetterRead): KybKey[] {
  const k = o.kyb, g = k?.given, c0 = k?.checks.bank;
  if (!k || !g?.iban || !c0 || (c0.state !== "pending" && c0.state !== "missing")) return [];
  // an account failing its own digits weighs high on the application as it is (diligence.ts givenProblems)
  if (accountProblem(g.iban, o.country)) return [];
  // what isn't so, saying why
  const ask = (source: Bi, severity: "high" | "medium") => { if (c0.source.en !== source.en || c0.severity !== severity) k.checks.bank = { ...c0, state: "missing", at: now(), source, severity }; return []; };
  const at = accountOf(g.iban, g.bank);
  if (at.problem || !at.country) return ask(at.problem ?? b("", ""), at.country ? "high" : "medium");
  if (!g.letter) return ask(b("Give the letter from your bank that confirms the account is in the company's name", "قدّموا خطاب البنك الذي يؤكد أن الحساب باسم الشركة"), "medium");
  if (!letter) return [];
  const papers = o.dd?.checks.find((x) => x.key === "papers");
  if (papers?.items?.some((i) => i.paper === "BANKREF" && (i.finding === "made" || i.finding === "copied"))) return [];
  if (!letter.read) return ask(b("Sila couldn't read the bank's letter (a scan or a photo): give the PDF the bank issued", "تعذّر على صلة قراءة خطاب البنك (صورة أو مسح ضوئي): قدّموا ملف PDF الذي أصدره البنك"), "medium");
  if (!letter.account) return ask(b(`The account given, ${g.iban}, isn't on the bank's letter`, `الحساب المقدَّم، ${g.iban}، غير موجود في خطاب البنك`), "high");
  if (!letter.name) return ask(b(`The bank's letter doesn't name ${o.name.en}`, `لا يذكر خطاب البنك اسم ${o.name.ar}`), "high");
  const c = COUNTRY[at.country] ?? b(at.country, at.country);
  const source = b(`${g.iban}${at.bic ? ` · ${at.bic}` : ""}: an account in ${c.en} in the company's name, on its bank's letter`, `${g.iban}${at.bic ? ` · ${at.bic}` : ""}: حساب في ${c.ar} باسم الشركة، في خطاب بنكها`);
  k.checks.bank = { state: "ok", at: now(), ref: g.iban, source };
  return ["bank"];
}

/** What the rules made, on the record, and the supplier's files checked again. */
function kybChecked(st: State, o: Org, made: KybKey[]) {
  const list = (l: "en" | "ar") => made.map((key) => (l === "en" ? KYB_NAME[key].en.toLowerCase() : KYB_NAME[key].ar)).join(l === "ar" ? "، " : ", ");
  st.audit.unshift({ at: now(), who: AUTO, what: b(`Checked ${o.short.en} by the fixed rules: ${list("en")}`, `تحققت القواعد الثابتة من ${o.short.ar}: ${list("ar")}`), ws: "admin", org: OPERATOR, id: uid("AU") });
  for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
}

/**
 * Sila's reviewer looks at what a due diligence check found on a party: relevant (the same person, a real concern) or
 * not, with why. The party's risk follows from what is left (diligence.ts).
 */
export function reviewFinding(st: State, a: Actor, org: string, key: DdKey, relevant: boolean, note: string) {
  need(isSila(st, a), "not_sila", "Only Sila's staff review what due diligence found", "لا يراجع نتائج العناية الواجبة إلا موظفو صلة");
  const c = st.orgs[org]?.dd?.checks.find((x) => x.key === key);
  need(c && c.state === "found", "no_finding", "There is nothing found to review", "لا توجد نتيجة للمراجعة");
  need(!c.review, "already_reviewed", "This finding is already reviewed", "روجعت هذه النتيجة بالفعل");
  need(note.trim(), "no_reason", "Say why", "اذكر السبب");
  c.review = { relevant, by: a.person, at: now(), note: note.trim() };
  const o = st.orgs[org];
  audit(st, a, "admin", b(`${DD_NAME[key].en} on ${o.short.en}: ${relevant ? "relevant" : "not relevant"} (${note.trim()})`, `${DD_NAME[key].ar} لـ${o.short.ar}: ${relevant ? "ذات صلة" : "ليست ذات صلة"} (${note.trim()})`));
}

// ------------------------------------------------------------------ Sila's automatic checks: the verdict acted on

const AUTO = b("Sila's automatic checks", "فحوص صلة الآلية");
const sentence = (xs: Bi[]) => b(xs.map((x) => x.en).join(". "), xs.map((x) => x.ar).join(". "));
/** A link party's latest file, so what Sila e-mails it carries its link. */
const lastFileOf = (st: State, org: string) => [...st.requests].reverse().find((r) => r.to === org)?.shipment;

/**
 * Sila's reviewer sent a supplier's application back: the supplier hears why on its link; to everyone else it is still
 * being verified (view.ts withoutRefusals), and its files are checked again (carryKyb).
 */
function supplierRejected(st: State, o: Org) {
  const why = o.kyb?.refused ? sentence(o.kyb.refused.reasons) : b("", "");
  const file = lastFileOf(st, o.id);
  notify(st, wsOf(st, o.id), o.id, b("Sila couldn't verify your company", "تعذّر على صلة توثيق شركتكم"), b(`${why.en}. Correct it and give what verifies your company again.`, `${why.ar}. صحّحوا ذلك وقدّموا ما يوثّق شركتكم مجدداً.`),
    file && byLink(st, o.id) ? fileHref("trade", file) : "/trade/settings/", { mail: "verification" });
  carryKyb(st, o);
}

/**
 * Where a supplier stands, carried to each file it is on that Sila has loaded: each checked again. Nothing is said on the
 * files: an application sent back is between Sila and the supplier (view.ts withoutRefusals).
 */
function carryKyb(st: State, o: Org) {
  for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
}

/** Sila carries a supplier's standing to every file it is on (after the supplier acted from a link on one of them). */
export function kybCarried(st: State, _a: Actor | null, org: string) {
  const o = st.orgs[org];
  if (o?.kyb) { carryKyb(st, o); toldOfKybChange(st, o); }
}

/**
 * A foreign supplier gives Sila what verifies it, on its link or in its workspace: its registry extract (a document, with
 * the number, the authority that keeps the registry and the day it was issued) and who signs for it; and, if it chooses
 * (the owner, 10 November), the bank account its invoices are paid to, with its bank's letter. That is its application:
 * Sila's checks run on it (the rules, the screening, the due diligence) and Sila's reviewer decides it with what they found.
 */
export function giveKyb(st: State, a: Actor, g: Omit<KybGiven, "at" | "extract" | "letter">, file?: DocFile, letterFile?: DocFile) {
  const o = st.orgs[a.org];
  need(verifiedAsSupplier(st, a) && o?.kyb, "not_monitored", "Sila verifies foreign suppliers this way; your company has nothing to give", "توثّق صلة الموردين الأجانب بهذه الطريقة، ولا شيء على شركتكم تقديمه");
  need(!!file || !!o.kyb.given?.extract, "no_extract", "Upload your company's registry extract", "ارفعوا مستخرج السجل التجاري لشركتكم");
  need(g.registryNo?.trim() && g.authority?.trim(), "no_registry", "Give the registration number and the registry that keeps it", "أدخلوا رقم التسجيل والجهة التي تحفظ السجل");
  need(g.signatory?.trim(), "no_signatory", "Name the person who signs for the company", "اذكروا اسم المفوض بالتوقيع عن الشركة");
  // the account is optional; one given that isn't an IBAN comes with its bank's SWIFT code (one in another country than
  // the IBAN's is a finding)
  const iban = g.iban?.trim() ? g.iban.replace(/\s+/g, "").toUpperCase() : undefined;
  const held = iban ? accountOf(g.iban!, g.bank) : undefined;
  need(!held?.problem || !!held.country, "account_bank", held?.problem?.en ?? "", held?.problem?.ar ?? "");
  let extract = o.kyb.given?.extract;
  if (file) {
    extract = uid("DOC");
    st.docs[extract] = { id: extract, type: "EXTRACT", number: g.registryNo!.trim(), issuer: o.id, submittedBy: o.id, person: a.person, at: now(), version: 1, fingerprint: file.sha256 ?? digest(extract), source: byLink(st, o.id) ? "link" : "member", date: g.issued || now(), issuingBody: { en: g.authority!.trim(), ar: g.authority!.trim() }, holder: o.id, file };
  }
  const prev = o.kyb.given;
  // what changed from what the company gave before: a check made on the earlier value says nothing of the new one
  const moved = {
    registry: !!prev && (prev.registryNo !== g.registryNo!.trim() || prev.authority !== g.authority!.trim() || !!file),
    signatory: !!prev && (prev.signatory !== g.signatory!.trim() || (prev.title ?? "") !== (g.title?.trim() ?? "")),
    bank: !!prev && (prev.iban !== iban || (prev.bank ?? "") !== ((iban && g.bank?.trim()) || "")),
  };
  const letter = !iban ? undefined : letterFile ? bankLetter(st, a, o, g.iban!, g.bank, letterFile) : moved.bank ? undefined : prev?.letter;
  const given: KybGiven = { at: now(), extract, ...(letter ? { letter } : {}), registryNo: g.registryNo!.trim(), authority: g.authority!.trim(), issued: g.issued || undefined, signatory: g.signatory!.trim(), title: g.title?.trim() || undefined, ...(iban ? { iban, bank: g.bank?.trim() || undefined } : {}) };
  o.kyb.given = given;
  // given again after Sila's reviewer refused it: a new application, the refusal kept on the one it decided
  const again = !!o.kyb.refused;
  delete o.kyb.refused;
  const waiting = (en: string, ar: string): KybCheck => ({ state: "pending", at: now(), source: b(en, ar) });
  if (o.kyb.checks.registry.state !== "ok" || moved.registry) o.kyb.checks.registry = waiting(`${given.authority}, no. ${given.registryNo}: given by the company, to be checked`, `${given.authority}، رقم ${given.registryNo}: قدّمته الشركة، للتحقق`);
  if (o.kyb.checks.signatory.state !== "ok" || moved.signatory) o.kyb.checks.signatory = waiting(`${given.signatory}${given.title ? `, ${given.title}` : ""}: to be checked against the extract`, `${given.signatory}${given.title ? `، ${given.title}` : ""}: للتحقق مقابل المستخرج`);
  // no account given: none is checked, asked for or waited on (kybKeysOf)
  if (!iban) o.kyb.checks.bank = UNCHECKED().bank;
  else if (o.kyb.checks.bank.state !== "ok" || moved.bank) o.kyb.checks.bank = waiting(`${given.iban}${given.bank ? ` (${given.bank})` : ""}: to be checked against the bank's letter`, `${given.iban}${given.bank ? ` (${given.bank})` : ""}: للتحقق مقابل خطاب البنك`);
  // a verified company's details changed: Sila checks them again, and the record says what changed and when. From a
  // link (whoever holds it may not be the company) its buyers and the company itself hear of it too: kybCarried tells
  // them, with every file of the company before it
  const what = (Object.keys(moved) as KybKey[]).filter((k) => moved[k]);
  if (o.kyb.since && what.length) o.kyb.changed = byLink(st, o.id) ? { at: now(), what, from: "link" } : { at: now(), what, from: "workspace", told: true };
  // what the rules make at once (the account); the registry and the signatory follow when the server has read the
  // extract (diligenced)
  const made = bankByRules(st, o);
  if (made.length) kybChecked(st, o, made);
  applicationOf(st, o);
  // (the files it is on no longer show the refusal: those loaded now, its others once Sila carries it, kybCarried)
  if (again) for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
  audit(st, a, wsOf(st, a.org), b("Gave what verifies the company", "قدّم ما يوثّق الشركة"));
}

/** A supplier's application, from the checklist it gave: open for Sila's reviewer, Sila's checks running on it. */
function applicationOf(st: State, o: Org) {
  let v = st.verifications.find((x) => x.org === o.id && !x.person && x.state === "pending_review");
  if (!v) { v = { id: uid("KYB"), org: o.id, at: now(), state: "pending_review", evidence: [] }; st.verifications.unshift(v); }
  applicationReady(st, v);
}

/**
 * Sila asks a foreign supplier for what verifies it, once, when a file requires it (kybNeed: an eBL passing through it) and its registry isn't confirmed by a register Sila reads,
 * with no period: it shows as not verified until it gives it. Any other supplier is asked nothing.
 */
function askKyb(st: State, o: Org, mail = true) {
  if (!o.kyb || o.kyb.asked || o.kyb.given || o.kyb.checks.registry.state === "ok") return;
  const why = kybNeed(st, o.id);
  if (!why) return;
  o.kyb.asked = { at: now() };
  const file = lastFileOf(st, o.id);
  const reason = b("An electronic bill of lading passes only between verified companies", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة");
  if (mail && file) notify(st, wsOf(st, o.id), o.id, b("Verify your company on Sila", "وثّقوا شركتكم في صلة"),
    b(`${reason.en}: give your registry extract and who signs for the company, from your link.`, `${reason.ar}: قدّموا مستخرج سجلكم التجاري والمفوض بالتوقيع، من رابطكم.`),
    fileHref("trade", file), { mail: "verification" });
}

/**
 * A foreign supplier verified while lines of it still read "to be checked" (before verifying took the reviewer's checks
 * by hand): it goes back to Sila's reviewer, once, as an application with the checks the rules made, the rest theirs to
 * check with the issuer.
 */
function verifiedUnchecked(st: State, o: Org) {
  const k = o.kyb;
  if (o.verified !== "verified" || !k || !KYB_KEYS.some((key) => k.checks[key].state === "pending")) return;
  if (st.verifications.some((v) => v.org === o.id && !v.person && v.state === "pending_review")) return;
  o.verified = "pending";
  applicationOf(st, o);
  checksIn(st, o.id);
}

/**
 * The daily round for foreign suppliers: each asked once for what verifies it, where a file requires it; one verified
 * over lines still to be checked goes back to Sila's reviewer.
 */
function kybRound(st: State) {
  for (const o of Object.values(st.orgs)) if (o.kyb) { verifiedUnchecked(st, o); askKyb(st, o); }
}

// ------------------------------------------------------------------ Sila admin

/**
 * Sila's reviewer decides an application. `activity`, verifying a foreign supplier: what its registry says it does, make
 * goods or trade them (a duty-free GCC or Arab origin needs a producer that makes them).
 */
export function decideVerification(st: State, a: Actor, id: string, approve: boolean, note = "", activity?: "maker" | "trader") {
  need(isSila(st, a), "not_sila", "Only Sila's staff decide a verification", "لا يبتّ في التوثيق إلا موظفو صلة");
  const v = st.verifications.find((x) => x.id === id);
  need(v, "no_verification", "There is no such verification", "لا يوجد هذا التوثيق");
  need(v.state === "pending_review", "already_decided", "The verification is already decided", "بُتّ في التوثيق بالفعل");
  need(approve || note.trim(), "no_reason", "Say why: the company reads it", "اذكروا السبب: تقرؤه الشركة");
  // only a complete application, each paper checked with its issuer by the reviewer (Sila can't ask MOCI, KGAC, the
  // Chamber or a bank's regulator itself)
  need(!approve || applicationComplete(st, v), "incomplete", "The application isn't complete: not every paper is uploaded", "الطلب غير مكتمل: لم تُرفع كل الأوراق");
  const unchecked = approve ? handChecks(st, v).filter((c) => !c.done) : [];
  need(!unchecked.length, "not_checked", `Check each paper with its issuer first: ${listIn(unchecked.map((c) => c.label.en), "en", { and: false })}`, `تحقّقوا أولاً من كل ورقة لدى الجهة المصدرة: ${listIn(unchecked.map((c) => c.label.ar), "ar", { and: false })}`);
  // verified despite what weighs high: the reviewer's reason goes on the record
  const high = highOn(st, v, now());
  need(!approve || !high || note.trim(), "no_reason", "Say why you verify it with what weighs high", "اذكروا سبب التوثيق مع وجود ما يرجّح عالياً");
  v.state = approve ? "verified" : "rejected"; v.note = note; v.decidedAt = now(); v.decidedBy = a.person;
  if (approve) { delete v.auto; delete v.reasons; }
  // a sanctions match shown on the application is decided with it: verified with the reason given, it no longer holds
  // the company (decideAlert decides one that comes up later)
  const org = st.orgs[v.org];
  if (approve && !v.person && org) for (const al of [...(org.kyb?.alerts ?? []), ...(org.alerts ?? [])])
    if (al.state === "open" && al.kind === "sanctions") Object.assign(al, { state: "cleared", decided: { by: a.person, at: now(), note: note.trim() } });
  if (v.person) {
    const p = st.people[v.person];
    need(p, "no_person", "The person this licence check is for is no longer on Sila", "لم يعد صاحب هذه الرخصة في صلة");
    p.checking = undefined;
    // not confirmed: they keep working on files, without approving declarations
    if (!approve) p.licence = undefined;
    const ws = wsOf(st, v.org);
    notify(st, ws, v.org, approve ? b(`${owns(p.name.en)} broker licence is confirmed`, `أُكّدت رخصة ${p.name.ar} للتخليص الجمركي`) : b(`${owns(p.name.en)} broker licence was not confirmed`, `لم تُؤكَّد رخصة ${p.name.ar} للتخليص الجمركي`), approve ? b("They can now approve declarations.", "يمكنه الآن اعتماد البيانات.") : b(note || "See the reviewer's note", note || "راجعوا ملاحظة المراجِع"), "/broker/team/", { mail: "verification" });
    audit(st, a, "admin", b(`${approve ? "Confirmed" : "Did not confirm"} ${owns(p.name.en)} licence (${st.orgs[v.org]?.short.en})`, `${approve ? "أكّد" : "لم يؤكد"} رخصة ${p.name.ar} (${st.orgs[v.org]?.short.ar})`));
    return;
  }
  // a foreign supplier: verified (and monitored) from now, or rejected with the reviewer's reason, on every file it is on
  const k = st.orgs[v.org]?.kyb;
  if (k) {
    const o = st.orgs[v.org];
    if (approve) {
      // what the reviewer checked with its issuer, the rules not having made it: made, on the company's record
      for (const key of KYB_KEYS) if (k.checks[key].state === "pending" && v.handChecked?.[key])
        k.checks[key] = { state: "ok", at: v.handChecked[key].at, source: kybByHand(o, key, b("Sila's reviewer", "مراجع صلة")) };
      k.since ??= now();
      delete k.refused;
      o.verified = "verified";
      if (activity) o.activity = activity;
      const file = lastFileOf(st, o.id);
      notify(st, wsOf(st, o.id), o.id, b("Your company is verified on Sila", "وُثّقت شركتكم في صلة"), b("Buyers see it beside every document you send.", "يراه المشترون بجانب كل مستند ترسلونه."),
        file && byLink(st, o.id) ? fileHref("trade", file) : "/trade/settings/", { mail: "verification" });
      carryKyb(st, o);
      eblIssuable(st, o.id);
    } else {
      k.refused = { at: now(), reasons: [{ en: note.trim(), ar: note.trim() }], by: a.person };
      o.verified = "unverified";
      supplierRejected(st, o);
    }
    audit(st, a, "admin", b(`${approve ? "Verified" : "Rejected"} ${o.short.en}${note.trim() ? ` (${note.trim()})` : ""}`, `${approve ? "وثّق" : "رفض"} ${o.short.ar}${note.trim() ? ` (${note.trim()})` : ""}`));
    return;
  }
  settled(st, v, approve, note);
  const o = st.orgs[v.org];
  audit(st, a, "admin", b(`${approve ? "Verified" : "Rejected"} ${o?.short.en}`, `${approve ? "وثّق" : "رفض"} ${o?.short.ar}`));
}

/**
 * Sila's reviewer checked one of an application's papers with its issuer (the registry, the licensing body, the Chamber,
 * the bank's regulator), which Sila can't ask itself: on the application with who and when, and in the log.
 */
export function checkByHand(st: State, a: Actor, id: string, key: string) {
  const v = st.verifications.find((x) => x.id === id);
  need(canCheckByHand(st, a, v), "not_sila", "Only Sila's staff check an application's papers, while it waits for a decision", "لا يتحقق من أوراق الطلب إلا موظفو صلة، قبل البت فيه");
  const c = handChecks(st, v!).find((x) => x.key === key);
  need(c, "no_check", "There is no such paper to check on this application", "لا توجد هذه الورقة للتحقق في هذا الطلب");
  if (c.done) return;
  v!.handChecked = { ...v!.handChecked, [key]: { by: a.person, at: now() } };
  const o = st.orgs[v!.org];
  audit(st, a, "admin", b(`Checked ${owns(o?.short.en ?? "")} ${lowerFirst(c.label.en)} with its issuer`, `تحقّق من ${c.label.ar} لـ${o?.short.ar ?? ""} لدى الجهة المصدرة`));
}

/** A company's verification decided: where it stands, its files checked again, and the company told. */
function settled(st: State, v: Verification, approve: boolean, note: string) {
  const o = st.orgs[v.org];
  if (o) { o.verified = approve ? "verified" : "unverified"; if (approve) o.member = true; }
  // a brokerage verified: the appointments its clients signed meanwhile are asked of it now, with the files waiting
  if (approve && o?.kind === "broker") for (const m of st.mandates.filter((x) => x.broker === o.id && x.state === "requested"))
    appointmentAsked(st, m.importer, o.id, st.shipments.filter((s) => s.importer === m.importer && s.awaitingBroker === o.id && !s.broker && !s.cancelled));
  for (const s of st.shipments) if (partiesOf(s).includes(v.org)) { recheck(st, s); if (approve && o?.kind === "bank") applyCredit(st, s); }
  if (approve) eblIssuable(st, v.org);
  if (o) notify(st, wsOf(st, v.org), v.org, approve ? b("Your company is verified", "وُثّقت شركتكم") : b("Verification not approved", "لم يُعتمد التوثيق"), approve ? (o.profile === "exporter" ? b("Every Kuwaiti buyer now sees your documents as verified", "يرى كل المشترين في الكويت مستنداتكم موثّقة") : o.profile === "importer" ? b("Your documents and files now show your company as verified. You can open shipments and appoint your customs broker.", "تظهر شركتكم الآن موثّقة في مستنداتكم وملفاتكم، ويمكنكم فتح الشحنات وتفويض مخلّصكم الجمركي.") : b("Your documents and files now show your company as verified.", "تظهر شركتكم الآن موثّقة في مستنداتكم وملفاتكم.")) : b(note || "See the reviewer's note", note || "راجعوا ملاحظة المراجِع"), wsOf(st, v.org) === "broker" ? "/broker/team/" : o?.profile === "importer" ? "/trade/" : "/trade/settings/", { mail: "verification" });
}

/**
 * A field Sila read with low confidence, confirmed or corrected by the company that uploaded the document. Only the
 * uploader can: what its document says is for it to state, not for Sila.
 */
export function resolveReview(st: State, a: Actor, id: string, value?: string) {
  const r = st.reviews.find((x) => x.id === id);
  const d = r ? st.docs[r.doc] : undefined;
  need(r && d, "no_review", "There is no such field to confirm", "لا يوجد هذا الحقل لتأكيده");
  need(confirmsReading(d, a), "not_sender", "Only the document's sender confirms what Sila read", "لا يؤكد ما قرأته صلة إلا مرسل المستند");
  need(r.state === "open", "already_confirmed", "The field is already confirmed", "أُكّد الحقل بالفعل");
  const v = value?.trim() || r.read;
  r.state = v !== r.read ? "corrected" : "confirmed"; r.value = v; r.by = a.person; r.resolvedAt = now();
  if (r.field === "country of origin") for (const l of d.lines ?? []) l.origin = v;
  d.lowConfidence = undefined;
  const s = ship(st, r.shipment);
  const it = s.checklist.find((i) => i.doc === r.doc);
  if (it && it.state === "in_review") it.state = "checked";
  recheck(st, s);
  const f = readField(r.field), name = DOC[d.type].name, o = orgName(st, a.org);
  const what = r.state === "corrected"
    ? b(`${o.en} corrected the ${f.en} on the ${lowerFirst(name.en)}: ${v} (read as ${r.read})`, `صحّح ${subjAr(st, s, a.org)} ${f.ar} في ${name.ar}: ${v} (قُرئ ${r.read})`)
    : b(`${o.en} confirmed the ${f.en} on the ${lowerFirst(name.en)}: ${v}`, `أكّد ${subjAr(st, s, a.org)} ${f.ar} في ${name.ar}: ${v}`);
  addEvent(s, now(), what, nameOf(st, a));
  tellParties(st, s, a.org, fileTitle(s, b(`${f.en.charAt(0).toUpperCase()}${f.en.slice(1)} confirmed`, `أُكّد ${f.ar}`)), what);
  audit(st, a, wsOf(st, a.org), what);
}

/** Sila suspends a company (its licence lapsed, a registry problem) or reinstates it. Everyone on its files is told. */
export function suspendOrg(st: State, a: Actor, id: string, reason: string | null) {
  need(isSila(st, a), "not_sila", "Only Sila's staff suspend or reinstate a company", "لا يعلّق الشركة أو يعيد تفعيلها إلا موظفو صلة");
  const o = st.orgs[id];
  need(o && o.kind !== "operator" && o.kind !== "customs", "not_suspendable", "Sila suspends companies on the platform, not customs or Sila itself", "تعلّق صلة الشركات على المنصة، لا الجمارك ولا صلة نفسها");
  need(reason === null || reason.trim(), "no_reason", "Say why the company is suspended", "اذكر سبب تعليق الشركة");
  o.suspended = reason ? { at: now(), reason: reason.trim() } : undefined;
  notify(st, wsOf(st, id), id, reason ? b("Your company's account is suspended", "عُلّق حساب شركتكم") : b("Your company's account is active again", "أُعيد تفعيل حساب شركتكم"), reason ? { en: reason.trim(), ar: reason.trim() } : b("You can work in Sila again.", "يمكنكم العمل في صلة مجدداً."), wsOf(st, id) === "broker" ? "/broker/" : "/trade/", { mail: "account" });
  // the importer and its broker on each of its files not yet declared hear it: they decide what the file does meanwhile
  for (const f of st.shipments.filter((x) => !isClosed(x) && partiesOf(x).includes(id)))
    for (const to of [...new Set([f.importer, f.broker])].filter((x): x is string => !!x && x !== id && !!st.orgs[x]))
      notify(st, wsOf(st, to), to, reason ? b(`${o.short.en} is suspended on Sila · ${f.id}`, `عُلّق حساب ${o.short.ar} في صلة · ${f.id}`) : b(`${o.short.en} is active on Sila again · ${f.id}`, `أُعيد تفعيل حساب ${o.short.ar} في صلة · ${f.id}`),
        reason ? b(`${reason.trim().replace(/[.\s]+$/, "")}. It can't act on this file until Sila reinstates it.`, `${reason.trim().replace(/[.\s]+$/, "")}. لا يمكنه العمل في هذا الملف حتى تعيد صلة تفعيله.`) : b("It can act on this file again.", "يمكنه العمل في هذا الملف مجدداً."),
        fileHref(wsOf(st, to), f.id), { mail: "update" });
  audit(st, a, "admin", b(`${reason ? "Suspended" : "Reinstated"} ${o.short.en}${reason ? `: ${reason.trim()}` : ""}`, `${reason ? "علّق" : "أعاد تفعيل"} ${o.short.ar}${reason ? `: ${reason.trim()}` : ""}`));
}

/**
 * Sila removes a company from the platform: one registered by mistake, a duplicate, a test. It goes from every list and
 * picker; its people's access ends, its links stop, its appointments end and its own files are cancelled, everyone on
 * them told. Its record stays for the audit, and its address can register or be invited again as a new company.
 */
export function removeOrg(st: State, a: Actor, id: string, reason: string) {
  need(canRemoveOrg(st, a, id), "not_removable", "Sila removes companies on the platform, not customs, the agencies or Sila itself", "تزيل صلة الشركات على المنصة، لا الجمارك ولا الجهات ولا صلة نفسها");
  const why = reason.trim();
  need(why, "no_reason", "Say why the company is removed", "اذكروا سبب إزالة الشركة");
  const o = st.orgs[id], at = now(), note = { en: why, ar: why };
  // its people are told, while they still work there (a company on links only has nothing to open)
  if (!byLink(st, id)) notify(st, wsOf(st, id), id, b("Your company was removed from Sila", "أُزيلت شركتكم من صلة"), note, "/", { mail: "account" });
  o.removed = { at, reason: why };
  o.suspended = { at, reason: why };
  for (const p of Object.values(st.people)) if (p.org === id && !p.left) seatEnds(st, p, at);
  for (const m of st.mandates) if ((m.importer === id || m.broker === id) && m.state !== "ended") {
    for (const s of st.shipments) if (s.importer === m.importer && s.awaitingBroker === m.broker && s.broker !== m.broker && (m.state === "requested" || s.brokerAskedAt)) { delete s.awaitingBroker; delete s.brokerAskedAt; }
    m.state = "ended";
  }
  for (const r of st.requests) if ((r.to === id || r.from === id) && r.state !== "done") r.state = "done";
  for (const s of st.shipments) {
    if (s.cancelled || !(partiesOf(s).includes(id) || s.line === id || s.awaitingBroker === id)) continue;
    if (s.awaitingBroker === id) { delete s.awaitingBroker; delete s.brokerAskedAt; }
    // the importer's files close as any cancelled file does: every party, bank, customs and agency on them is told
    if (s.importer === id) closeFile(st, s, a, b(`${o.short.en} was removed from Sila`, `أُزيلت ${o.short.ar} من صلة`), a.person, undefined, id);
    else {
      // what it was still to send goes back to whoever named it, who names another in its place: a forwarder's or a
      // line's to the party that books the carriage, an agent's to the importer; a broker comes off the file as when its
      // appointment ends (the supplier's stay its own until the importer names another)
      const books = sellerCarries(s.incoterm) ? s.exporter : s.importer;
      const back = id === s.forwarder || id === s.line ? books : id === s.agent ? s.importer : undefined;
      if (back) for (const i of s.checklist) if (i.owner === id && isOpen(i) && !i.doc) i.owner = back;
      if (s.forwarder === id) delete s.forwarder;
      if (s.line === id) delete s.line;
      if (s.agent === id) delete s.agent;
      if (s.broker === id) brokerOff(st, s.importer, id);
      recheck(st, s);
      tellParties(st, s, id, fileTitle(s, b(`${o.short.en} was removed from Sila`, `أُزيلت ${o.short.ar} من صلة`)), b("Name another company in its place.", "سمّوا شركة أخرى مكانها."), "update");
    }
  }
  audit(st, a, "admin", b(`Removed ${o.short.en}: ${why}`, `أزال ${o.short.ar}: ${why}`));
}

export type OrgDetails = {
  name: string; email: string; cr?: string; importLicence?: string; brokerLicence?: string; customsCode?: string;
  street?: string; postCode?: string; carrierCode?: string; carrierProvider?: "SMDG" | "NMFTA"; terms?: string; modes?: Mode[];
};

/** Sila fixing a company's details (a typo in the name, a renewed licence number), recorded in the audit log. */
export function editOrg(st: State, a: Actor, id: string, d: OrgDetails) {
  need(isSila(st, a), "not_sila", "Only Sila's staff correct a company's details", "لا يصحّح بيانات الشركة إلا موظفو صلة");
  const o = st.orgs[id];
  need(o, "no_company", "There is no such company", "لا توجد هذه الشركة");
  const name = d.name.trim();
  if (name && name !== o.name.en) { o.name = { en: name, ar: o.name.ar === o.name.en ? name : o.name.ar }; if (o.short.en === o.short.ar) o.short = { en: name, ar: name }; }
  need(!d.email.trim() || /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(d.email.trim()), "bad_email", "Give one e-mail address", "أدخلوا عنوان بريد إلكتروني واحداً");
  o.email = d.email.trim() || o.email;
  // a company not on Sila yet: the contact Sila writes to is a placeholder, and takes the corrected address
  if (!o.member) for (const p of Object.values(st.people)) if (p.org === id && !p.left) p.email = o.email;
  o.ids = { ...o.ids, cr: d.cr?.trim() || undefined, importLicence: d.importLicence?.trim() || undefined, brokerLicence: d.brokerLicence?.trim() || undefined,
    ...(d.customsCode !== undefined ? { customsCode: d.customsCode.trim() || undefined } : {}) };
  if (d.street !== undefined) o.address = d.street.trim() ? { street: d.street.trim(), postCode: d.postCode?.trim() || undefined } : undefined;
  if (o.kind === "carrier" && d.modes !== undefined) o.modes = d.modes.length ? MODES.filter((m) => d.modes!.includes(m)) : undefined;
  if (o.kind === "carrier" && d.carrierCode !== undefined) o.carrier = d.carrierCode.trim() ? { code: d.carrierCode.trim().toUpperCase(), provider: d.carrierProvider ?? "SMDG", terms: d.terms?.trim() || undefined } : undefined;
  audit(st, a, "admin", b(`Corrected the details of ${o.short.en}`, `صحّح بيانات ${o.short.ar}`));
}

/** A new document rule from Sila's rules editor. Like any change to the rules, running files take it (applyRules). */
export function addRule(st: State, a: Actor, r: Omit<Rule, "id" | "active">) {
  need(isSila(st, a), "not_sila", "Only Sila's staff change the document rules", "لا يغيّر قواعد المستندات إلا موظفو صلة");
  need(st.rules.filter((x) => x.id.startsWith("R-")).length < 500, "too_many_rules", "There are 500 rules added by Sila's staff already: turn off or merge some first", "أضاف موظفو صلة 500 قاعدة بالفعل: أوقفوا بعضها أو ادمجوها أولاً");
  const id = `R-${uid("").slice(1, 6)}`;
  changingRules(st, () => st.rules.push({ ...r, id, active: true }));
  audit(st, a, "admin", b(`Added rule ${id}: ${DOC[r.type].name.en}`, `أضاف القاعدة ${id}: ${DOC[r.type].name.ar}`));
}

export { canonRule };
const sameRule = (x: Omit<Rule, "active">, y: Omit<Rule, "active">) => canonRule(x) === canonRule(y);

/**
 * Sila's document rules as this release carries them (catalog `RULES`), into the rules every new file is built from: a
 * rule new to the release is added, a rule whose conditions or wording changed takes the release's, and a rule the
 * release no longer carries is turned off. Whether a rule is on stays Sila admin's to say, and the rules Sila admin
 * added stay as they are; a rule a release turned off, not Sila admin, comes back on with the release that carries it
 * again (G-AGENCY, retired on 13 October and carried again from 27 October, stayed off: no drone, weapon or security
 * system was asked its approval). Like any change to the rules, running files take it (applyRules), at every post
 * alike. The server runs it on start (server/src/reference/rules.ts).
 */
export function publishRules(st: State, a: Actor) {
  const added: string[] = [], changed: string[] = [], retired: string[] = [], back: string[] = [];
  const released = new Set(RULES.map((r) => r.id));
  // the running files take the release as they take any change to the rules (applyRules)
  changingRules(st, () => {
    for (const r of RULES) {
      const { active, ...next } = JSON.parse(JSON.stringify(r)) as Rule;
      const i = st.rules.findIndex((x) => x.id === r.id);
      if (i < 0) { st.rules.push({ ...next, active }); added.push(r.id); continue; }
      const { active: on, offByAdmin, ...was } = st.rules[i];
      const again = !on && !offByAdmin && active;
      if (!sameRule(was, next) || again) { st.rules[i] = { ...next, active: on || again, ...(offByAdmin ? { offByAdmin } : {}) }; (again ? back : changed).push(r.id); }
    }
    for (const r of st.rules) if (!released.has(r.id) && !r.id.startsWith("R-") && r.active) { r.active = false; retired.push(r.id); }
  });
  const parts = [[added, "added", "أُضيفت"], [changed, "updated", "حُدّثت"], [back, "turned back on", "أُعيد تفعيلها"], [retired, "retired", "أُوقفت"]] as const;
  const said = parts.filter(([ids]) => ids.length);
  if (said.length) audit(st, a, "admin", b(`Sila's document rules published: ${said.map(([ids, en]) => `${en} ${listIn(ids, "en", { and: false })}`).join("; ")}`,
    `نُشرت قواعد المستندات: ${said.map(([ids, , ar]) => `${ar} ${listIn(ids, "ar", { and: false })}`).join("؛ ")}`));
  return { added, changed, retired, back };
}

export function toggleRule(st: State, a: Actor, id: string) {
  need(isSila(st, a), "not_sila", "Only Sila's staff change the document rules", "لا يغيّر قواعد المستندات إلا موظفو صلة");
  const r = st.rules.find((x) => x.id === id);
  need(r, "no_rule", "There is no such rule", "لا توجد هذه القاعدة");
  changingRules(st, () => { r.active = !r.active; if (r.active) delete r.offByAdmin; else r.offByAdmin = true; });
  audit(st, a, "admin", b(`${r.active ? "Turned on" : "Turned off"} rule ${id}`, `${r.active ? "فعّل" : "أوقف"} القاعدة ${id}`));
}

// ------------------------------------------------------------------ the regulation watcher (ADR 0016)

/** What the watcher found at a source (sent by the server): the lines it says now and no longer says. */
export type RegFound = Pick<RegChange, "source" | "publisher" | "title" | "url" | "rules" | "added" | "removed" | "more" | "file">;

/**
 * The regulation watcher found that a government source Sila's rules rest on changed. It waits for Sila's reviewer, who
 * hears of it; nothing in the rules changes by itself.
 */
export function regulationChanged(st: State, a: Actor, c: RegFound) {
  const n = c.added.length + c.removed.length + (c.more ?? 0);
  // what the lines it added order, read by fixed rules: Sila's proposal, for the reviewer to approve or correct
  const read = c.file || !c.added.length ? undefined : readCircular(st, c.added.join("\n"), c.source);
  const proposal = read && proposes(read) ? read : undefined;
  const found = proposal ? proposal.action === "lift" ? b(" Sila read a lift of a measure in it.", " قرأت صلة فيه رفع إجراء.") : b(" Sila read a measure in it.", " قرأت صلة فيه إجراءً.") : b("", "");
  const said = c.file ? b("Its document changed.", "تغيّر مستنده.") : b(`${n} line${n === 1 ? "" : "s"} changed.${found.en}`, `تغيّر ${n === 1 ? "سطر واحد" : `${n} أسطر`}.${found.ar}`);
  (st.regChanges ??= []).unshift({ ...c, id: uid("RC"), at: now(), state: "open", ...(proposal ? { proposal } : {}) });
  notify(st, "admin", OPERATOR, b(`${c.title.en} changed (${c.publisher.en})`, `تغيّر ${c.title.ar} (${c.publisher.ar})`), said, "/admin/rules/");
  audit(st, a, "admin", b(`The regulation watcher found a change: ${c.title.en} (${c.publisher.en})`, `وجد مراقب الأنظمة تغييراً: ${c.title.ar} (${c.publisher.ar})`));
}

/**
 * Sila's reviewer reads a change and says what it means for Sila's own rules: nothing, or the rules changed for it
 * (in the rules editor, or in a release). Signed. What the publisher decided stays the publisher's; this records what
 * Sila did about its rules, and why.
 */
export function decideRegChange(st: State, a: Actor, id: string, outcome: "no_change" | "rules_changed", note: string, rules: string[] = []) {
  need(canReviewRegulation(st, a), "not_sila", "Only Sila's reviewers say what a change at a source means for Sila's rules", "لا يبتّ في أثر التغيير على قواعد صلة إلا مراجعوها");
  const c = st.regChanges?.find((x) => x.id === id);
  const why = note.trim();
  need(c, "no_change", "There is no such change", "لا يوجد هذا التغيير");
  need(c.state === "open", "already_decided", "The change is already reviewed", "رُوجع التغيير بالفعل");
  need(why, "no_reason", "Say why", "اذكر السبب");
  const changed = outcome === "rules_changed" ? [...new Set(rules)].filter((r) => st.rules.some((x) => x.id === r)) : [];
  need(outcome !== "rules_changed" || changed.length, "no_rules_named", "Name the rules the change led to", "سمّوا القواعد التي غيّرها");
  c.state = outcome;
  c.decided = { by: a.person, at: now(), note: why, rules: changed };
  audit(st, a, "admin", outcome === "no_change"
    ? b(`Reviewed the change to ${c.title.en} (${c.publisher.en}): no change to the rules. ${why}`, `راجع التغيير في ${c.title.ar} (${c.publisher.ar}): لا تغيير في القواعد. ${why}`)
    : b(`Reviewed the change to ${c.title.en} (${c.publisher.en}): rules ${listIn(changed, "en", { and: false })}. ${why}`, `راجع التغيير في ${c.title.ar} (${c.publisher.ar}): القواعد ${listIn(changed, "ar", { and: false })}. ${why}`));
}

// ------------------------------------------------------------------ messages

/** A message to another organisation, about a file (and one of its documents) or in general. Kept, never edited. */
export function sendMessage(st: State, a: Actor, to: string, text: Bi, shipment?: string, type?: DocType, toPerson?: string) {
  const s = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
  // a company or a brokerage asks Sila's team for help, about no file, and Sila's team answers it (help.tsx): the two
  // that have Messages to read the answer in
  const asker = st.orgs[to === OPERATOR ? a.org : to];
  const help = helpOn() && !s && (to === OPERATOR || a.org === OPERATOR) && (asker?.kind === "trading" || asker?.kind === "broker");
  // otherwise as the message screen offers it (policy.ts messageable)
  const related = help || messageable(st, a.org, to, s);
  need(text.en.trim(), "no_text", "Write the message", "اكتبوا الرسالة");
  need(a.org !== to, "to_self", "A message goes to another company", "الرسالة لشركة أخرى");
  need(related, "not_related", "Messages go between companies that work together on a file, or a broker and its client", "تُرسل الرسائل بين الشركات التي تعمل معاً على ملف، أو بين المخلّص وعميله");
  // a cancelled file's conversations are kept as they are, with it (a declared file's go on: the broker files it after)
  need(!s?.cancelled, "closed", "The file is cancelled", "أُلغي الملف");
  // to a person, read only by them and whoever wrote it (Sila's team is a desk: a company writes to it, and it answers
  // the company). A company working from a link reads what reaches its link, through its contact; its answer goes to
  // whoever on the other side wrote to it last about the file
  // (only one written to a person is theirs alone: one routed to a link's contact, or to whoever wrote last, stays the
  // companies', its e-mail going to that person; manual run M8 F112, 13 November: a colleague's message to the
  // forwarder was hidden from the rest of the importer's company, and the forwarder's answer would reach no one once he left)
  const desk = to === OPERATOR || a.org === OPERATOR;
  const person = desk ? undefined : toPerson;
  let mailTo = person;
  if (person) need(st.people[person]?.org === to && !st.people[person].left, "no_person", "They don't work at that company", "لا يعمل لدى تلك الشركة");
  else if (!desk && byLink(st, to)) mailTo = Object.values(st.people).find((p) => p.org === to && !p.left)?.id;
  else if (!desk && shipment && byLink(st, a.org)) mailTo = st.messages.filter((m) => m.from === to && m.to === a.org && m.shipment === shipment).sort((x, y) => y.at.localeCompare(x.at))
    .map((m) => m.by).find((p) => st.people[p]?.org === to && !st.people[p].left);
  const waiting = st.messages.some((m) => m.from === a.org && m.to === to && m.shipment === shipment && m.toPerson === person && !m.read);
  st.messages.push({ id: uid("M"), from: a.org, by: a.person, to, at: now(), text, shipment, type, ...(person ? { toPerson: person } : {}), read: false });
  const subject = b(`Message from ${orgName(st, a.org).en}`, `رسالة من ${orgName(st, a.org).ar}`);
  // someone without an inbox hears about it by e-mail, with their link; someone in Sila by e-mail too; either once
  // until they read the conversation
  if (waiting) return;
  if (shipment && byLink(st, to)) notify(st, "trade", to, subject, text, `/trade/shipment/?id=${shipment}`, { mail: "message" });
  else if (!byLink(st, to)) {
    const ws = wsOf(st, to);
    mailPeople(st, to, shipment && !subject.en.includes(shipment) ? b(`${subject.en} · ${shipment}`, `${subject.ar} · ${shipment}`) : subject, text,
      // the conversation itself: the shipment's folder in Messages, with the one who wrote
      ws === "broker" || ws === "trade" ? `/${ws}/messages/?file=${shipment ?? GENERAL}&with=${a.org}${person && st.people[a.person] ? `&person=${a.person}` : ""}` : ws === "admin" ? `/admin/help/?file=${GENERAL}&with=${a.org}` : HOME_OF[ws], "message", shipment,
      mailTo ? { person: mailTo } : undefined);
  }
}

/** The messages about no shipment (a broker and its client in general), where a shipment is asked for. */
export const GENERAL = "general";
const about = (m: Message, shipment?: string) => !shipment || (shipment === GENERAL ? !m.shipment : m.shipment === shipment);

/** Mark what `other` sent to `org` as read (only on one file when `shipment` is given; `GENERAL`, those on none). */
export function readMessages(st: State, a: Actor, other: string, shipment?: string, person?: string) {
  // what was written to this person (or to the company), from `person` there when named (and what was written to the
  // companies before); a link reads all that reaches it
  const mine = (m: Message) => !m.toPerson || m.toPerson === a.person || byLink(st, a.org);
  for (const m of st.messages) if (m.to === a.org && m.from === other && !m.read && about(m, shipment) && mine(m) && (!person || !m.toPerson || m.by === person)) m.read = true;
}

/** Every message between two organisations, oldest first; only one file's when `shipment` is given (`GENERAL`, none's). */
export const messagesBetween = (st: State, org: string, other: string, shipment?: string): Message[] =>
  st.messages.filter((m) => ((m.from === org && m.to === other) || (m.from === other && m.to === org)) && about(m, shipment))
    .sort((x, y) => x.at.localeCompare(y.at));

export const unreadFor = (st: State, org: string, shipment?: string) =>
  st.messages.filter((m) => m.to === org && !m.read && about(m, shipment)).length;

// ------------------------------------------------------------------ notifications

/** A notice is for this person: their company's, and at customs their post's (the pre-arrival desk sees every post) or their own. */
const forPerson = (n: Notice, ws: Ws, org: string, person?: Person) =>
  n.ws === ws && n.org === org && (!n.person || n.person === person?.id) && (!n.post || !person?.post || n.post === person.post);
export function markRead(st: State, a: Actor, ws: Ws) {
  for (const n of st.notices) if (forPerson(n, ws, a.org, st.people[a.person])) n.read = true;
}
export const noticesFor = (st: State, ws: Ws, org: string, person?: Person): Notice[] => st.notices.filter((n) => forPerson(n, ws, org, person)).map((n) => noticeWords(st, n));
/**
 * A notice in its reader's words: drawn from its messages where it carries them (docs/build/WORDING-ARCHITECTURE.md),
 * so a word the catalogue corrects reads corrected on notices already sent; in the words it was first said in where
 * its values no longer read (a document gone from the reader's file).
 */
export function noticeWords(st: State, n: Notice): Notice {
  if (!n.say) return n;
  const id = n.href.match(/[?&]id=([^&]+)/)?.[1];
  const ctx = { st, s: id ? st.shipments.find((x) => x.id === id) : undefined, viewer: n.org };
  try {
    return { ...n, ...(n.say.title ? { title: renderBi(n.say.title, ctx) } : {}), ...(n.say.body ? { body: renderBi(n.say.body, ctx) } : {}) };
  } catch {
    return n;
  }
}

// ------------------------------------------------------------------ the command list

/** Every change, by the name the browser and the server both use for it. */
/**
 * Consequential acts, signed by the person (or the link's party) who takes them. The live product sends these only with
 * a signature made for them (server: auth/signing.ts), used once inside the command's transaction.
 */
/**
 * The acts signed, because they bind someone in law: a document sent into a file (its sender attests it), the broker's
 * appointment, the licensed broker's approval of the declaration, issuing, transferring and surrendering title (eBL),
 * presenting documents to a bank and the bank's decision on them (and its release of goods consigned to it, and the
 * importer's record of the release by a bank not on Sila). Everything else is a plain act, kept in the file's history
 * with who did it and when.
 */
export const SIGNED = [
  "submitDocument", "addDocument", "addPaper", "renewPaper", "appointBroker", "appointBrokerByEmail", "approveDeclaration", "issueBl", "endorseEbl", "transferEbl", "surrenderEbl", "eblToPaper", "answerSurrender",
  "sendEblAway", "surrenderElsewhere", "askSurrender", "presentBankSet", "presentAsTheyAre", "recordBankAct", "releaseGoods", "instructBankOnGoods", "giveKyb",
  "answerAmendment", "answerWaiver", "declineCredit", "setCollectionTerms", "instructCollection", "declineAmendment", "sendAdvice",
  "sendCreditCancel", "answerCreditCancel", "recordCreditCancel", "recordBankRelease", "recordGuarantee", "closeCompany",
] as const satisfies readonly (keyof typeof COMMANDS)[];
export const isSigned = (name: string) => (SIGNED as readonly string[]).includes(name);

const RAW = {
  openedLink, createShipment, submitDocument, surrenderEbl, eblToPaper, answerSurrender, sendEblAway, surrenderElsewhere, eblAnswered, askSurrender, surrenderAnswered, receiveEbl, eblIssuedByCarrier, attachEbl, askLine, askForOrder, nameForwarder, nameSupplier, startBl, saveBl, sendBlForCheck,
  answerBl, issueBl, endorseEbl, transferEbl, nameSellerBank, askAmendment, endBlAmendment, addDocument, confirmCodes, requestItems, updateDates, addInvoice, dropInvoice,
  cancelShipment, sendCreditCancel, answerCreditCancel, recordCreditCancel, deleteShipment, clearFiles, recordExemption, correctDetails, answerOrder, answerOrderChange, withdrawOrderChange, declineRequest, answerCollection, confirmPayment, markPaid, confirmPriceChange, recordRelease, openAsked, sendAdvice, sendSetOriginals, receiveOriginals, setShared, releaseDocuments, shareWithBank, closeBankSpace, releaseGoods, instructBankOnGoods, appointBroker, appointBrokerByEmail, chooseBroker, setMandateSharing, renewPaper, addPaper, endMandate, inviteOrg,
  papersToAccounts, recheckFiles, retariffFiles, inviteClient, inviteBroker, changeEmail, setContact, setCustomsCode, setOwnEmail, acceptAppointment, declineAppointment, acceptShipment, declineShipment, nameBroker, claimAccount, registerCompany, addMember, addPersonAt, renamePersonAt, addOrg, setAccess, removeMember, closeAccount, deleteAccountOf, closeCompany, joined, openJoinLink, closeJoinLink, askToJoin, decideJoin, returnItem,
  prepareDeclaration, approveDeclaration, recordFiled, recordAfterFiling,
  makeBankSet, nameBank, askFinancing, answerFinancing, recordMurabahaSale, sendOriginals, receiveBills, handOver, takeBack, chooseSender, returnOriginals, setCarriage, releaseByTelex, arrangeClearance, askDocument, withdrawAsk, shareAsk, sendDoc, setCollectionTerms, instructCollection, declineAmendment, presentBankSet, presentAsTheyAre, recordBankAct, answerAmendment, answerWaiver, honourCollection, refuseCollection, recordBankRelease, recordGuarantee, returnGuarantee, returnGuaranteeToBank, cancelGuarantee, askAnotherBank, setIndustry, recordIndustry, recordDutyExempt, declineCredit, recordSetPdf, recordPackagePdf, recordBrief, opsAlert, answerQuestion, replyQuestion, viewPack, setDigest, setPostConfig, setBackstop, recordStep,
  markReviewed, undoReview, askQuestion, askDocuments, passOn, askOptional, viewAgencyFile, markAgencyChecked, planAgency,
  recordOutcome, decideAlert, checkByHand, screened, diligenced, reviewFinding, addAccount, pickAccount,
  decideVerification, resolveReview, suspendOrg, removeOrg, removePersonAt, editOrg, addRule, toggleRule, publishRules, remindDue, sendDigests, sendMessage, readMessages, markRead,
  regulationChanged, decideRegChange, publishBan, liftBan, setDistribution, giveKyb, kybCarried,
} as const;

/** What a company Sila hasn't verified yet may do: finish registering (its papers, its team, its own details), and read. */
const BEFORE_VERIFIED = new Set<string>(["openedLink", "claimAccount", "registerCompany", "joined", "addPaper", "renewPaper", "papersToAccounts", "recheckFiles", "retariffFiles",
  "setOwnEmail", "setContact", "setCustomsCode", "addMember", "removeMember", "setAccess", "readMessages", "markRead", "setDigest"]);

/**
 * Every command (refused to a company Sila hasn't verified yet, but for finishing its registration), and after it the
 * files set to send automatically that it changed (a document in, a correction, the
 * broker named, the file shared with customs) send what the command made due (distribute), and a file paid through a
 * bank whose documents the command completed presents them to it (presentWhenReady). What was due before the command
 * (left by an earlier version of these rules) is not sent by it: an automatic step follows its own cause, never another
 * change to the file, and what it leaves waits on screen for the party whose step it is. A file the command didn't touch
 * is left as it is: on the server it may be one the command only reads.
 */
/** A file whose changes a command is followed by: one sending its documents automatically, or paid through a bank. */
const banked = (s: Shipment) => !!s.bank && (s.payment === "lc" || s.payment === "cad");
/** The companies that keep each other on their accounts once they share a file (customs, the agencies and Sila aside). */
const TRADE_KINDS = ["trading", "broker", "bank", "carrier"];
/**
 * The companies on a file know each other from then on, whatever becomes of the file: each keeps the others on its
 * account, so a file deleted or cleared doesn't take its suppliers, forwarders, brokers, banks or lines from its lists.
 */
function meet(st: State, s: Shipment) {
  // (a company on the file only by a document asked of it meets nobody by it)
  const on = namedParties(s).filter((o) => TRADE_KINDS.includes(st.orgs[o]?.kind ?? ""));
  for (const o of on) {
    // (suppliers on one file don't meet each other, nor whoever sends another's documents for it: strangersOn)
    const apart = strangersOn(s, o);
    const org = st.orgs[o], add = on.filter((x) => x !== o && !apart.includes(x) && !org.partners?.includes(x));
    if (add.length) org.partners = [...(org.partners ?? []), ...add];
  }
}
const watched = (s: Shipment) => !!s.autoRelease || banked(s);
export const COMMANDS = Object.fromEntries(Object.entries(RAW).map(([name, fn]) => [name, (st: State, ...rest: unknown[]) => {
  // an importer or a brokerage acts only once Sila has verified it
  // (its papers first: until they are in, that is what it is asked for)
  const a = rest[0] as Actor | null | undefined;
  if (a?.org && !BEFORE_VERIFIED.has(name) && awaitsVerification(st, a.org)) {
    needPapers(st, a.org);
    need(false, "not_verified", "Sila is verifying your company: you can act on shipments once it is verified", "تتحقق صلة من شركتكم: يمكنكم العمل على الشحنات بعد توثيقها");
  }
  const before = new Map(st.shipments.filter(watched).map((s) => [s.id, { json: JSON.stringify(s), waiting: s.autoRelease ? autoSends(st, s) : undefined, due: banked(s) ? clearDue(st, s) : undefined }]));
  // (as plain text: a file the command didn't touch keeps its keys' order; one whose text moved is compared again by
  // content, as one read back from the database and only checked again reads the same)
  const mine = new Map(a?.org ? st.shipments.filter((s) => fileParties(s).includes(a.org)).map((s) => [s.id, JSON.stringify(s)]) : []);
  const out = (fn as (st: State, ...rest: unknown[]) => unknown)(st, ...rest);
  for (const s of st.shipments) {
    const was = before.get(s.id);
    if (!watched(s) || was?.json === JSON.stringify(s)) continue;
    if (s.autoRelease) distribute(st, s, was?.waiting);
    // the last document the bank's presentation waited for is in: it goes to the bank
    if (banked(s)) presentWhenReady(st, s, was?.due);
  }
  // the companies on the files it changed keep each other
  if (a?.org) for (const s of st.shipments) {
    const was = mine.get(s.id);
    if (fileParties(s).includes(a.org) && was !== JSON.stringify(s) && (was === undefined || canon(JSON.parse(was)) !== canon(s))) meet(st, s);
  }
  return out;
}])) as unknown as typeof RAW;
export type CommandName = keyof typeof COMMANDS;
