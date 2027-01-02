import { formType, keptTotals } from "./doc-fields";
import { acceptedGtc, GTC_VERSION } from "./gtc";
import { arrivalDayOf, arrivedInFact } from "./arrival";
import { kwDay, kwDays, roundTo, sentences, validYearsFrom } from "../format";
import { BULK_SEA, carriageName, carriageOf, termOf } from "./mode-words";
import { billAmending, billDraftOpen, eblActive, eblLive, guaranteeBankRef, titleWithImporter } from "./bills";
import { versionChanges } from "./doc-words";
import { canonDay, CONTACT, HOME, isHome, releaseHolidays, setHolidays, type Holiday } from "./home";
import { latinDigits, paperNumber } from "./paper-number";
import { type Bi, listBi, lowerFirst, arFem, noStop, side, upperFirst, listIn } from "../i18n";
import { GCC, NUMBERED, SELF_ISSUED, BUYER_INSURANCE, insuresAtChoice, issuesOriginals, CONSIGNMENT_NOTES, customsAt, itemsNamed, ruleName, nthOf, openingPlace, termsWords, originGroup, postTakes, isBill, billRow, transportRow, transportRowType, transportDocType, LADING_DOCS, CARRIAGE_TYPES, againName, AGENT_NAME, BILL_KINDS, WAYBILLS, COUNTRY, DOC, DOC_GROUPS, billOn, docAs, docNamed, docOn, FROM_ABROAD, hasAgent, incotermOf, PAPER_TYPES, papersAsked, papersFor, PAYMENTS, POSTS, RULES, sellerCarries, TRANSPORT_ITEMS, paymentOf, givesSailing, billType } from "./catalog";
import { landFilingLapse, releaseByCustoms, releaseHead, linksFile, namesFile, importerSeat, signedFor, importerHand, datesInReach, offTheBill, addDays, addEvent, termsPlaceFromInvoice, servedOut, filedInCustoms, onOrAfterFiling, ONCE_KINDS, papersIndexed, goodsLines, measureBody, measureCovers, agentAtOpening, agentIs, agentPartOf, agentRoleOf, arrivalCome, banFacts, blComplete, blDraft, buildChecklist, canonRule, CHECK, codesAt, containerList, creditBank, creditDoc, datesInOrder, DAY, docOf, dueAt, exemptible, fileCodeAt, fileParties, forwarderAsks, fullBanAt, fullBanWords, goodsBySupplier, goodsCallFor, goodsOf, goodToAdd, handable, hasArrived, inParts, invoiceCurrency, isActionable, isAsk, isClosed, isDeclared, isDone, isOpen, isReleased, itemFor, linesAnswering, lotsAnswering, kybNeed, land, namedParties, nameItems, openedSinceAsked, orderOf, originalsHow, owedBy, owedFrom, ownerOf, packingKept, packingListOwed, packingOwedSaid, paperOf, partDocs, partiesOf, partyCountries, partLabel, postNotice, priceDecision, readDocument, recarry, recheck, RELEASED_BY, reorigin, repack, repay, rerule, retariff, reterms, rowSender, ruleApplies, ruleDueAt, ruleNote, rulesAt, shipped, shippedInvoice, stage, standInLines, strangersOn, suppliersOf, uid, wanted } from "./engine";
import { bannedAs, dotted, goodsName, type KwLine, lineOf, linesUnder, nameFileGoods, tariffLines, tariffReady, keepRates } from "./tariff";
import { filesUnder } from "./regulation/impact";
import { type CircularReading, proposes, readCircular } from "./regulation/circular";
import { decisionsOf, type ResearchRecord } from "./regulation/research";
import { codesLeft, codesMeet, regionsLeft, regionsMeet } from "./regulation/scope";
import { placeBi, placeCheck, placeInArabic, placeOn } from "./places";
import { entryProblem } from "./entry-rules";
import { accountOf as billingOf, chargeFile, codeOpens, fileFee, forgoBalance, markRefundAsked, payerOf, refundAsked, reversePayment, setPaymentsOff, topUp } from "./billing";
import { clock, deskActs, deskOpen, digest, eblOn, fabricating, fileRef, helpOn, newToken, nowIso, partialState, sideShared } from "./env";
import { agencyOf, permitsFirst } from "./process";
import { agencyScope, goodsFor, itemOnSila, previewDesk, agencyWhen, bodyOf, bookingKind, finalFor, forAgency, isRefusal, formRequires, measuresFor, measureText, outcomeName, outcomesOf, pathName } from "./agency";
import { AGENCY_BODIES, authority, BODY, type BodyId, bodyShort, DESKS } from "./law";
import { alertsOf, closerMatch, kybByHand, KYB_KEYS, kybKeysOf, KYB_NAME, plainAccount, SANCTION_LIST, UNCHECKED, usListsSaid, usListsOnly, verifiedAccounts } from "./kyb";
import { accountOf, accountProblem, answerOf, checked as ddChecked, ddSaid, findingKey, notOwnPaper, openFindings, weighingOf } from "./diligence";
import { govNeeds, isGov, OPERATOR } from "./gov";
import { codesBlocked, importerIdsNow } from "./filing";
import { clientProblems } from "./client-fields";
import { civilIdDigitOk, civilIdNumber, crNumber, licenceNumber, customsCodeNumber, sameNumber, handChecks, highOn, nameKey, registrationNumberOk, reviewOf, reviewSummary, unscreened } from "./review";
import { PERIODS } from "./periods";
import { actName, reachedOn, actSaid, advanceFirst, docsGoneAway, docsGoneMsg, advancePending, dealRow, dealSeller, heldForAdvance, ownDeal, creditMatures, chargesOnImporter, shortAdviceOk, maturityFrom, adviceSum, setChecks, askedNow, awaitingOriginals, BANK_DOCS, bankCalls, bankSetDocs, BEFORE_PAYMENT, collectionDue, creditAsks, creditConfirmed, creditOf, DISPOSAL, docsWithBank, dueFrom, eblWithPresentation, eucp, goodsInstructionSaid, heldBack, heldOn, importerAsk, inDue, instructionSaid, maturityDiffers, maturityOf, nextActs, notForBank, presentationDue, presentBy, proformaPending, protestOnReturn, refIn, returnFreeFrom, shortDue, shortRef, bankActAlso, shortOwed, titleNextNow, UNPAID_WAIT_DAYS, unpaidAdvice, unpaidCalls, unpaidInstruction } from "./bank";
import { bankEmailDomain, kwBank } from "./banks";
import type { BriefFigures } from "./brief";
import { isAdmin, isLicensed, silaOwner, permsOf } from "./roles";
import { sendsFor, addsFor, approveBlockers, fileBlockers, SHEET_TYPES, outcomeBlockers, prepareBlockers, submitBlockers } from "./procedure";
import { flag, need, needNone, Refused, type Blocker } from "./refuse";
import { namedBrokerLapses, canCorrectClientRecord, canEndFileAppointment, filesAppointmentEnds, canAcceptTerms, canRecordDelivered, canRecordLapse, closesIdle, canWithdrawApproval, givesJournal, givesOwnLicence, bankOnSila, canAddCertificate, type AddedAgain, canAnswerBankRelease, canAnswerStop, canMarkManifestFix, canMarkInvoiceOriginal, canAnswerReturn, canAnswerGaming, canAnswerVehicleException, setsCustomsDetails, setsIndustry, canSetAeo, canAssignClient, working, mandateEndHeldBy, sendersOf, setsSending, opensFor, opensOn, recordsClients, canNameSupplier, actsForImporter, canAnswerQuestion, closesUncleared, canReview, termsFixed, bankingLive, bankActFrom, datesClosedTo, exemptionFrom, bankKeepsGoods, instructsBankOnGoods, bankCredit, fromBank, namesCompany, issuesTheBill, checksDraftBill, asksBillAmendment, isFileBroker, takesBack, isTeamAdmin, onTeam, changesAccess, headsPost, verifiedAsSupplier, actsAsImporter, actsAsSeller, ownsBill, issuesEbl, canSendOriginals, appointsBroker, invitesBroker, invitesClients, canSetMandateSharing, canEndMandate, canShareAsk, canWithdrawAsk, canSendDoc, messageable, canWithdrawBlAmendment, askRefusal, canUndoReview, shareTargets, canAskDocument, canAddSupplier, canChooseSender, senderChoosable, canAskFinancing, canAnswerFinancing, canHandOver, handTargets, canReleaseByTelex, canSetCarriage, bankJoined, remindable, canRecordGuarantee, canAskAnotherBank, canReturnGuarantee, canReturnGuaranteeToBank, canCancelGuarantee, canReceiveBills, canRecordDutyExempt, canDropDutyExempt, exemptionLetter, exemptLines, canReturnOriginals, canRecordAfterFiling, canConfirmPayment, canMarkPaid, canConfirmPriceChange, releaseDue, goodsHere, goodsUnderway, collectionInstructed, sellerEnds, closeDeletes, takesDelivery, canOpenAsked, canSendAdvice, canSendSetOriginals, canReceiveOriginals, unpaidEnded, byLink, agencySees, onBanksSide, canPlanAgency, canRecordSamples, canRecordResults, ofAgency, amends, atCustoms, eblReady, isLive, canNameForwarder, canAskForOrder, canAddOrg, claimsAccount, canClearFiles, canRecordExemption, canRemoveOrg, canRemovePersonAt, canRenamePersonAt, canAskRefund, canCloseCompany, seatEndBlock, canReplace, canSetDistribution, canDelete, leftFile, applicationComplete, canCheckByHand, canAddPersonAt, canChangeEmail, canAnswerAppointment, canAnswerShipment, canKeepPapers, canSetContact, canSetArabicName, canSetOwnEmail, canMakeBankSet, papersMissing, canAddToCorrection, canAnswerBrokerAsk, canAskImporter, canAskSellerFor, canReturn, canReviewRegulation, canSendEblAway, canAnswerSurrender, canRecordSurrenderAccepted, canCorrectFiling, canCorrectRelease, canCorrectCourier, canWithdrawAdvance, canRestoreFile, canChangeDischarge, canShare, customsSees, isParty, isSila, onImporterSide, releaseTargets, canNameBank, canNameSellerBank, canTransferEbl, canPresentSet, canPresentNow, canActOnSet, canAnswerAmendment, canAnswerWaiver, canAnswerPresentation, canDeclineCredit, canAcceptOrder, canDeclineOrder, canAnswerOrderChange, canWithdrawOrderChange, canAnswerCollection, canReleaseGoods, billNotHeld, collectionReleases, canReplyQuestion, canPassOn, awaitsVerification, givesPapers, canSetCollectionTerms, canInstructCollection, canDeclineAmendment, declinableAs, bankHolds, creditStands, canSendCreditCancel, canAnswerCreditCancel, canRecordCreditCancel, canRecordBankReleaseFromNotice, canRecordStep, canAddInvoice, canDropInvoice, canNameBroker, canOpenJoinLink, canCloseJoinLink, closesJoinLink, joinRefusal, canDeclineInsurance, usesPaperNumber, askPost, joinLinkOpen, sendRecipients, canReclassify, holdsEbl, staffCan, changesSilaSeat, canHandOwnership, othersSeat, firstOwnerAt, canInviteAgain, brokerOnFile, canAskCreditAmendment, canSetCreditTerms } from "./policy";
import { acceptRulebook, byHand, companyAt, entitledHolder, NAMES_SIGNERS, rulebookAccepted, namedAs, paperIssuer, partAr, surrenderee, validBic, validCarrierCode, validLei } from "./parties";
import { BANK_PAPERS, clientOffSila, bankAtWork, bankSpace, commercialSetSaid, CUSTOMS, docsOn, inForce, needsDoc, releasePlan, seesChecklist, seesDoc, toRelease, usersOf, getsLater } from "./view";
import type { MailKind } from "./mail";
import { financeable, importerItself, FINANCING_PRODUCTS, OUTSIDE_BANKS, throughBanks, DUTY_BASES, MODES, PERMS, SHORTS, STOP_ANSWERS, RETURN_ANSWERS, GAMING_ANSWERS, MANIFEST_FIX, VEHICLE_EXCEPTION_ANSWERS, CANCEL_REASONS } from "./types";
import { DUTY_BASIS, RETURNED } from "./exemptions";
import { checkLabel } from "./monitoring";
import { endingOf, type Recorded, recordable, workingDaysAfter } from "./ending";
import { lateCerts, originalsFor, originalsOwed, originalsSentBy, originalsWhatList, certsToBank, sentSet } from "./originals";
import type { Accepted, OrgChange, CreditAsked, Request, CarrierProvider, DutyBasis, AgencyPath, BankActKind, Financing, FinancingProduct, BankSet, BlForm, ClearanceBy, Disposal, DdCheck, DdKey, KybGiven, BlKind, ChecklistItem, Doc, DocFile, DocType, Ebl, EblElsewhere, EblStep, Org, KybCheck, KybKey, Line, Measure, Message, Mode, Notice, OtherPlatformParty, Outcome, Perm, Question, PaperFinding, Payment, Person, RegChange, Rule, SanctionMatch, Shipment, State, Verification, Ws, Collection, CollectionInstruction, Short, UnpaidInstruction, OrderTerms, PdfPart } from "./types";
import { fileLine, fileTitle, fileTitled, readyTitle } from "./titles";
import { countOf, counted, fragment, isMessage, type Msg, type MsgCtx, msg, type Ref, type RefOf, renderBi, type Words, wordsOf, edged,  } from "./msg";
import { banHolding, flagsFor } from "./open";
import { flagTitle } from "./flag-words";
import { amendmentAsked, brokerAskOpen, brokerRequest, sentBack, stillToCome } from "./rows";
import { wentAheadAudience, wentAheadSaid } from "./went-ahead";
import { type Acts, actsNow, fromRow, noActs } from "./workflow/acts";
import { deskWork } from "./conformity";
import { brokerAwaited, clearanceNaming, clearanceOf, dealBehind, filesWaitingFor, isCancelled, orderAwaited, supplierUnasked } from "./stage";
import { bankReleaseOf, bankSettledAt, holdingBank, presentedOn, promiseBy } from "./money";
import { adviceNoticeWords, answerNoticeWords, collectingBankSaid, releaseHow } from "./bank-words";
import { actNotices, eblMoved, originalsVia } from "./workflow/act-words";
import { type EventKey, type EventNotice, EVENTS, sellerBankRoleSaid, theEach } from "./workflow/events";
import { catalogued } from "./catalogued";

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
  const sila = SILA;
  const off = (it: ChecklistItem, why: Msg, said?: Bi, by: "national" | "invoice" = "invoice") => {
    if (fresh.includes(it)) return;
    addEvent(s, now(), said ?? renderBi(msg("history.applyInvoice.1", { label: { name: it.label }, why: { msg: why }, by: { key: by } })), sila);
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== it.key);
  };
  const on = (it: ChecklistItem, why?: Msg) => {
    addEvent(s, now(), renderBi(msg("history.applyInvoice.2", { label: { name: it.label }, has: { key: why ? "yes" : "no" }, why: { msg: why ?? msg("invoice.lacksOrigin"), noun: true } })), sila);
    // (on its owner's one request, reopened where it was done, as a document the rules add: once it was asked anything
    // on the file, and unless the document waits for a later step)
    if (onImporterSide(s, it.owner) || heldBack(st, s, it) || !st.requests.some((r) => r.shipment === s.id && r.to === it.owner && !r.until)) return;
    askOwner(st, s, it.owner, [it.key], s.importer);
    tell(st, "rule.documentAsked", { s, it, why });
  };
  for (const it of packed.dropped) off(it, msg("invoice.gives.packing"));
  // (each its own invoice's reason: a further invoice's packing list, numbered as it is)
  for (const it of packed.added) { const why = packingListOwed(st, s, it.part); on(it, why ? packingOwedSaid(why) : undefined); }
  // (the other group's certificate on a file with goods of both: its goods' own reason)
  const group = (it: ChecklistItem) => ({ group: { key: it.rule === "O-COO-GCC" ? "gcc" : "arab" } });
  // (a GCC certificate a GCC state's national invoice stands for is dropped under Instruction 58/2015, not 43/2024:
  // simulation SIM-S2-007)
  const national = (it: ChecklistItem) => it.rule === "O-COO-GCC" && !!s.gccInvoice;
  for (const it of origin.dropped) off(it, national(it) ? msg("invoice.national") : msg("invoice.gives.origin"), origin.mixed.includes(it) ? renderBi(msg("history.origin.groupGone", { ...group(it), coo: { docType: "COO" } })) : undefined, national(it) ? "national" : "invoice");
  for (const it of origin.added) on(it, origin.mixed.includes(it) ? msg("history.origin.groupOn", group(it)) : msg("invoice.lacksOrigin"));
  return { added: [...packed.added, ...origin.added], dropped: [...packed.dropped, ...origin.dropped] };
}

/** The approvals the goods' tariff lines call for (retariff), as applyTariff takes them. */
function applyGoods(st: State, s: Shipment, quiet?: string) {
  const { added, dropped } = retariff(st, s);
  // (with several suppliers, each supplier whose goods call for it sends its own: goodsSender)
  const own = goodsSender(st, s, added).filter((i) => !added.includes(i));
  const sila = SILA;
  for (const it of [...added, ...own]) {
    // (the agency that releases the goods named only where its desk is on Sila: not in the MVP)
    const by = itemOnSila(it) ? agencyOf(it) : undefined;
    addEvent(s, now(), renderBi(it.agencies?.length && by ? msg("history.applyGoods.addedBy", { label: { name: it.label }, by: { text: by } }) : msg("history.applyGoods.added", { label: { name: it.label } })), sila);
    const req = st.requests.find((r) => r.shipment === s.id && r.to === it.owner && r.state === "open");
    if (req) askMore(req, [it.key]);
    // (a supplier asked for it in the same act hears of it there: addInvoice)
    if (it.owner !== quiet) tell(st, "rule.documentAsked", { s, it, goods: true });
  }
  for (const it of dropped) {
    addEvent(s, now(), renderBi(msg("history.applyGoods.1", { label: { name: it.label } })), sila);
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
  const sila = SILA, t = now();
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
    tell(st, "rule.documentAsked", { s, it });
  };
  // (said as what the file now needs, never as "the rules": the owner, 9 November, of a morning e-mail listing "The
  // document rules changed" on four files where nothing had changed for its reader)
  // (the Arabic agrees with the document's name: «مطلوبة الآن أيضاً: الشهادة…», «لم تعد مطلوبة: الشهادة…»)
  const nowNeeded = (it: ChecklistItem) => renderBi(msg("act.applyRules.1", { label: { name: it.label }, from: { org: it.owner } }), { st });
  const noLonger = (it: ChecklistItem) => renderBi(msg("title.applyRules.notNeeded", { label: { name: it.label } }));
  const nowFrom = (it: ChecklistItem) => fragment(msg("act.applyRules.2", { label: { name: it.label }, from: { org: it.owner } }), { st });
  for (const it of asked) { addEvent(s, t, nowNeeded(it), sila); ask(it); }
  for (const it of dropped) { addEvent(s, t, noLonger(it), sila); unask(it); }
  const moved: ChecklistItem[] = [];
  for (const { it, was } of changed) {
    // (a change that leaves who sends it as it was asks nothing of anyone: the file's history keeps it)
    addEvent(s, t, was.owner !== it.owner ? nowFrom(it)
      : renderBi(msg("history.applyRules.1", { label: { name: it.label } })), sila);
    if (was.owner !== it.owner) { unask(it, was.owner); ask(it); moved.push(it); }
  }
  for (const { org, it } of withdrawn) tell(st, "rules.notNeeded", { s, to: org, label: it.label });
  // the importer and its broker hear only what changes what someone sends: a document now needed, one no longer needed,
  // or one now from another company; nothing where the change asks nothing of anyone
  const more = [...asked, ...packed.added], fewer = [...dropped, ...packed.dropped];
  if (more.length || fewer.length || moved.length) tell(st, "rules.changed", { s, more, fewer, moved });
  // (what the payment sets the day for keeps its day: under a credit, by the last day to present)
  redue(st, s);
  recheck(st, s);
}

/** A change to the document rules, then every running file takes it (applyRules), against the rules before it. */
function changingRules<T>(st: State, change: () => T): T {
  const was = JSON.parse(JSON.stringify({ rules: st.rules, posts: st.posts })) as RulesWere;
  const out = change();
  rulesReach(st, null, undefined, was);
  return out;
}
/** The document rules and the posts as they were before a change: what each running file takes the change from. */
export type RulesWere = Pick<State, "rules" | "posts">;
/**
 * A change to the document rules reaching the running files loaded (every file in Sila's core; a page of them on the
 * server, ops/pages.ts, after the change itself was recorded: an admin's change answers at once, audit t8-02).
 */
export function rulesReach(st: State, _a: Actor | null, ids: string[] | undefined, was: RulesWere) {
  for (const s of onPage(st, ids)) applyRules(st, s, rulesAt(was));
}
/**
 * The files a page of platform-wide work reaches: the page's own ids where the server gave them (ops/pages.ts), never
 * the files loaded beside them only to be read (another file carrying the same paper's number, core/slice.ts related),
 * which a later page reaches in turn; every file where the core holds the whole state (final audit FB-12: a page whose
 * file shared a paper with one outside it failed, six times, and the ban, the tariff or the recheck stopped there).
 */
const onPage = (st: State, ids?: string[]) => (ids ? st.shipments.filter((s) => ids.includes(s.id)) : st.shipments);

/**
 * The letter of credit names the documents the seller presents to be paid. Each the file's checklist doesn't hold goes
 * on the seller's list, due by the last day to present under the credit; one a new version of the credit no longer
 * calls for, and not sent yet, comes off it. The seller hears what was added, on its request.
 */
/**
 * Under a credit the importer opens its credit by the day the goods are due to ship (a seller ships against a credit it
 * holds); the proforma itself has no due date, and Sila keeps no day to open the credit by from it (the owner, 31
 * October, FIXES-2026-10-31 F38 and RUNS-2026-12 N196: the proforma holds only what is done on it, no validity and no day
 * to open the credit). Once the credit is in, what it calls for from the seller is due by its last day to present, or
 * before arrival where customs needs it sooner (UCP 600 Art. 14(c), 6(d)). Paid in advance, the sale sets the day, not
 * Sila (docs/build/TRADE-FLOWS.md S3, P1): the seller issues its proforma on accepting the order, which no rule times, and
 * the payment before shipment is undated, the proforma keeping no validity (F38); the seller makes and ships once the
 * money is in. (A validity or a day to open the credit sent with a proforma by any route set these days, which the form
 * never asks: FE-110.)
 */
function paymentDates(st: State, s: Shipment) {
  if (s.payment === "advance") {
    for (const it of s.checklist.filter((i) => (i.rule === "P-PROFORMA" || i.rule === "P-SETTLE") && isOpen(i))) { it.dueAt = undefined; it.dueFrom = undefined; }
    return;
  }
  if (s.payment !== "lc") return;
  const sooner = (x: string, y: string) => (kwDay(x) <= kwDay(y) ? x : y);
  const lc = s.checklist.find((i) => i.type === "LC" && i.owner === s.importer && isOpen(i));
  if (lc) { lc.dueAt = s.etd; lc.dueFrom = "milestone"; }
  for (const it of s.checklist.filter((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && isOpen(i))) it.dueAt = undefined;
  if (s.payment !== "lc" || !creditConfirmed(st, s)) return;
  // (the transport document is issued on shipment: by the credit's latest shipment date, never its last day to present,
  // which is the seller's to present by; manual runs M1 and M6, 12 November: the line was given the presentation day.
  // Before the goods ship, the last day to present is the credit's expiry, and a credit stating none leaves it unknown:
  // the transport document still takes the latest shipment date)
  const by = presentBy(st, s), calls = bankCalls(st, s), shipBy = creditOf(st, s)?.latestShipment;
  if (!by && !shipBy) return;
  // (the transport document whoever issues it: the line or forwarder the seller named issues it by the same day; run
  // C15, N181: the eBL's row fell back to before arrival, 10 Sept, once the line was named, under a credit to ship by 25 Aug)
  for (const it of s.checklist.filter((i) => (i.owner === s.exporter || CARRIAGE_TYPES.includes(i.type)) && isOpen(i) && i.type !== "PROFORMA" && calls.includes(i.type))) {
    const base = it.addedBy === "rules" ? dueAt(it.due, s) : it.dueAt;
    const customs = dueAt("before_arrival", s);
    const cap = CARRIAGE_TYPES.includes(it.type) && shipBy ? (by ? sooner(shipBy, by) : shipBy) : by;
    if (!cap) continue;
    it.dueAt = it.due === "before_shipping" ? (customs ? sooner(customs, cap) : cap) : base ? sooner(base, cap) : cap;
    const capFrom = shipBy && cap === shipBy ? "shipBy" as const : "presentBy" as const;
    it.dueFrom = it.dueAt === cap ? capFrom : it.due === "before_shipping" ? "arrival" : "milestone";
  }
}

/**
 * Every row's due day, from the file as it stands: the one formula a due day comes from (docs/build/GENERATORS.md G4). The
 * law's rows by their rule's milestone (engine.ts ruleDueAt); under a credit or a payment in advance the sale's days over
 * them (paymentDates); what a credit itself calls for, by its last day to present. Run after every command on every file
 * it changed (COMMANDS), so a command that moves a date never leaves a row on the day before it (runs C15 and C16: N181,
 * N182, N186, each a command that set its own rows' days and left the rest).
 */
export function redue(st: State, s: Shipment) {
  for (const x of s.checklist) if (x.addedBy === "rules") { x.dueAt = ruleDueAt(x, s); x.dueFrom = "milestone"; }
  paymentDates(st, s);
  if (s.payment === "lc" && creditConfirmed(st, s)) { const by = presentBy(st, s); for (const it of s.checklist) if (it.addedBy === "credit" && isOpen(it)) { it.dueAt = by; it.dueFrom = "presentBy"; } }
}

export function applyCredit(st: State, s: Shipment) {
  creditDocs(st, s);
  // (a credit that calls for the packing list keeps it on the file)
  applyInvoice(st, s);
}

function creditDocs(st: State, s: Shipment) {
  redue(st, s);
  // nothing follows from a credit until it is in from a bank Sila confirmed
  if (s.payment !== "lc" || !creditConfirmed(st, s)) return;
  const asks = creditAsks(st, s), by = presentBy(st, s), ref = creditOf(st, s)?.ref ?? "";
  const added: ChecklistItem[] = [];
  for (const t of asks) {
    const it = s.checklist.find((i) => i.addedBy === "credit" && i.type === t);
    // (its day is the formula's: redue)
    if (it) continue;
    const x: ChecklistItem = { key: `credit-${t}`, type: t, label: { ...docOn(s, t) }, owner: s.exporter, due: "before_shipping", dueAt: by, state: "to_submit", addedBy: "credit" };
    s.checklist.push(x); added.push(x);
  }
  const dropped = s.checklist.filter((i) => i.addedBy === "credit" && stillToCome(i) && !asks.includes(i.type));
  s.checklist = s.checklist.filter((i) => !dropped.includes(i));
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !dropped.some((i) => i.key === k));
  const sila = SILA;
  for (const it of dropped) addEvent(s, now(), renderBi(msg("history.creditDocs.1", { credit: { docType: "LC", short: true }, ref: { code: `${ref}` }, label: { name: it.label } }), { st, s }), sila, "banks");
  // (each after the first a common noun, lower case in English: the first as its row names it)
  const called = { list: added.map((i, n) => (n ? { text: i.label, noun: true as const } : { text: i.label })), join: "bare" as const };
  if (added.length) addEvent(s, now(), renderBi(by ? msg("history.creditDocs.calledBy", { credit: { docType: "LC", short: true }, ref: { code: ref }, names: called, exporter: { org: s.exporter }, day: { date: by } }) : msg("history.creditDocs.called", { credit: { docType: "LC", short: true }, ref: { code: ref }, names: called, exporter: { org: s.exporter } }), { st, s }), sila, "banks");
  const first = !creditAskedOf(st, s);
  // the proforma was what the credit was applied for with: once the credit counts it is no longer asked for
  const pf = s.checklist.filter((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && stillToCome(i));
  if (pf.length) {
    s.checklist = s.checklist.filter((i) => !pf.includes(i));
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !pf.some((i) => i.key === k));
    addEvent(s, now(), renderBi(msg("history.creditDocs.2", { credit: { docType: "LC", short: true }, proforma: { docType: "PROFORMA" }, ref: { code: `${ref}` } }), { st, s }), sila, "banks");
  }
  // the supplier, held until the credit counted, is asked now for all it owes under it (once)
  // (a file opened before the proforma came first was asked for everything when its credit came in)
  if (first) { s.creditAskedAt = now(); askUnderCredit(st, s); return; }
  if (!added.length) return;
  askOwner(st, s, s.exporter, added.map((i) => i.key), s.importer);
  tell(st, "credit.documentsAdded", { s, keys: added.map((i) => i.key), names: called, ref: `${ref}`, by });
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
  const of = msg("act.askUnderCredit.of", { how: { key: !called ? "under" : called === owed.length ? "all" : "some" }, called: { code: String(called) }, lc: { docType: "LC", short: true }, ref: { code: k.ref } });
  addEvent(s, now(), renderBi(msg("history.askUnderCredit.1", { credit: { docType: "LC", short: true }, ref: { code: `${k.ref}` }, exporter: { org: s.exporter }, count: counted("document", owed.length) }), { st, s }), SILA, "banks");
  if (orderAwaited(s)) { orderSent(st, s); return; }
  tell(st, "credit.supplierAsked", { s, keys: owed, of });
}
/** The supplier hasn't answered the order yet: what it is sent first is the order, its documents asked once it accepts. */
/** The supplier is told it has an order to read, and to accept or decline (its link opens on it). */
function orderSent(st: State, s: Shipment) {
  // (a seller delivering under D terms that the importer left the clearance to hears of it with the order, in one e-mail)
  const clears = s.clearance?.by === s.exporter;
  tell(st, "order.sent", { s, clears: !!clears });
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
    const keys = askedNow(st, s, o).map((i) => i.key);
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
  if (other) need(canAddSupplier(st, a, s), "not_now", catalogued("refuse.notNow"));
  else need(canAddInvoice(st, a, s), "not_now", catalogued("refuse.notNow.2"));
  const sup = !other ? undefined : typeof from === "string" ? (nameable(st, from, "exporter") || s.suppliers?.includes(from) ? from : undefined)
    : from!.name.trim() && from!.email.trim() ? inviteOrg(st, a, from!.name.trim(), from!.country || s.origin.country, from!.email.trim(), "exporter") : undefined;
  // (its goods, picked from Kuwait's tariff as the first supplier's were: the owner, 6 November)
  need(!codes?.length || other, "not_now", catalogued("refuse.notNow.3"));
  const kw = codes?.length ? tariffLines(codes.map((hs) => ({ hs }))) : undefined;
  need(!codes?.length || !!kw || !tariffReady(), "goods_from_tariff", catalogued("refuse.goodsFromTariff.2"));
  notProhibited(kw);
  // (where its goods are made: its own country, unless that is a GCC or Arab one, whose origin is a duty-free claim the
  // importer states; checked before anything changes on the file)
  const home = (typeof from === "string" ? st.orgs[from]?.country : from?.country) || s.origin.country;
  need(!codes?.length || !!origin || originGroup(home) === "other", "origin_needed", catalogued("refuse.originNeeded"));
  // (nor goods the law bars outright, where they are made or who sells them: audit LW-01)
  const barredOther = other ? fullBanAt((codes ?? []).map((hs) => ({ hs, origin: origin || home })), { ...banFacts(st, s), origin: origin || home, parties: partyCountries(st, [s.exporter, ...(s.suppliers ?? []), sup]) }) : undefined;
  needSaid(!barredOther, "prohibited", () => fullBanWords(barredOther!));
  need(!other || (sup && sup !== s.exporter && !partiesOf({ ...s, suppliers: [] }).includes(sup)), "not_a_supplier", catalogued("refuse.notASupplier"));
  const first = (type: DocType) => s.checklist.find((i) => i.type === type && !i.part && !i.question);
  // (the first invoice's packing list, or, where that invoice stood for it, Customs Instruction 43/2024, the rule's: the
  // next invoice's is owed until that invoice is in, repack)
  const r = rulesAt(st).find((x) => x.type === "PL" && x.layer === "baseline");
  // (a certificate of origin asked because the first invoice doesn't certify the origin is that invoice's, not the next's:
  // reorigin asks the next one's once it is in, if it doesn't either)
  // (the next supplier's own certificate of origin is the one its goods' origin calls for, a GCC or an Arab one, or none:
  // never the first supplier's kind, audit CR9-003)
  const cooOf = (): ChecklistItem | undefined => {
    const c = first("COO");
    if (c?.rule === "O-COO-INV") return undefined;
    if (c && c.rule !== "O-COO-GCC" && c.rule !== "O-COO-ARAB") return c;
    // (its goods' origin as stated, or as the file opened with them, else its own country's: a Chinese maker beside a
    // Saudi one owes no GCC certificate)
    const g = originGroup(origin || s.lines.find((l) => l.part === n)?.origin || home), id = g === "gcc" ? "O-COO-GCC" : g === "arab" ? "O-COO-ARAB" : undefined;
    if (!id) return undefined;
    if (c?.rule === id) return c;
    const theirs = rulesAt(st).find((x) => x.id === id && x.active);
    return theirs ? (c ? { ...c, rule: id } : itemFor(theirs, s)) : undefined;
  };
  const n = Math.max(1, ...s.checklist.map((i) => i.part ?? 1)) + 1;
  const inv = first("INV"), pl = first("PL") ?? (r && ruleApplies(r, s) && wanted(r, s) ? itemFor(r, s) : undefined), coo = cooOf();
  need(!!inv && !!pl, "no_invoice", renderBi(msg("refuse.noInvoice", { pl: { docType: "PL", a: true } })));
  const next = (base: ChecklistItem): ChecklistItem => ({ key: `${base.key}-${n}`, type: base.type, label: sup && sup !== s.exporter ? ruleName(base) : nthOf(ruleName(base), n),
    owner: sup ?? base.owner, due: base.due, ...(base.dueAt ? { dueAt: base.dueAt } : {}), state: "to_submit", ...(base.rule ? { rule: base.rule } : {}), ...(base.layer ? { layer: base.layer } : {}),
    addedBy: base.addedBy, part: n });
  // (with its own certificate of origin, where the file asks one: a chamber certifies each invoice)
  // (its packing list only where owed whatever its invoice gives: else the invoice decides it once in, repack)
  const added = [next(inv!), ...(packingKept(st, s) ? [next(pl!)] : []), ...(coo ? [next(coo)] : [])];
  // paid in advance in practice's order, another supplier has its own deal with the importer: its proforma, then the
  // importer's transfer to it, then its documents, as the first's (TRADE-FLOWS S3; audit SCN-007)
  const deal = other && !!sup && sup !== s.exporter && advanceFirst(s) && !ownDeal(s, sup) && !isDeclared(s) && !s.shippedAtOpening;
  if (deal) for (const id of ["P-PROFORMA", "P-SETTLE"]) {
    const r = rulesAt(st).find((x) => x.id === id);
    if (!r) continue;
    const it = itemFor(r, s);
    added.push({ ...it, key: `${it.key}-${n}`, owner: id === "P-PROFORMA" ? sup! : s.importer, state: "to_submit", part: n });
  }
  if (deal) s.advances = { ...s.advances, [sup!]: { part: n } };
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
    // (paid in advance, only what it sends before its money: the rest once the money reached it, confirmPayment; the
    // importer's transfer to it is the importer's own row)
    const mine = [...added, ...s.checklist.filter((i) => i.owner === sup && !added.includes(i) && stillToCome(i))].filter((i) => i.owner === sup && !heldForAdvance(s, i));
    // (asked of it now: nothing of it was due before, though the first supplier's may be late)
    for (const i of mine) if (before.get(i.key) !== sup) owedFrom(i, now());
    // the other supplier is asked at once: its own deal with the importer is outside the file's terms (paid in advance,
    // its proforma first, the rest once its money arrived: confirmPayment)
    requestOf(st, s, sup, s.importer, mine.map((i) => i.key));
    // (another further supplier whose goods call for one too, where the file has three or more: told it is also needed)
    for (const o of new Set(certs.map((i) => i.owner).filter((x) => x !== sup && x !== s.exporter))) {
      const its = certs.filter((i) => i.owner === o);
      requestOf(st, s, o, s.importer, its.map((i) => i.key));
      for (const it of its) tell(st, "rule.documentAsked", { s, it, goods: true });
    }
    tell(st, "invoice.supplierAsked", { s, to: sup, keys: mine.map((i) => i.key) });
    const what = renderBi(msg("act.addInvoice.1", { n: { n: n }, sup: { org: sup } }), { st });
    addEvent(s, now(), what, nameOf(st, a));
    // (another supplier's goods on the declaration: audit DEF-004)
    declarationChanged(st, s);
    audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, what));
    recheck(st, s);
    return;
  }
  const asked = (i: ChecklistItem) => st.requests.some((r) => r.shipment === s.id && r.to === i.owner && r.keys.includes(i.key));
  // (each asked as the first of its kind was; the packing list the first invoice stood for, as that invoice was)
  const askedNow = added.filter((i) => asked(first(i.type) ?? inv!));
  for (const owner of [...new Set(askedNow.map((i) => i.owner))]) requestOf(st, s, owner, s.importer, askedNow.filter((i) => i.owner === owner).map((i) => i.key));
  const withPl = added.some((i) => i.type === "PL");
  // (the certificate by the name the file's rules ask it by: "its GCC certificate of origin", the walks of 14 November)
  const cooName = coo && coo.label.en !== DOC.COO.name.en ? { en: lowerFirst(coo.label.en), ar: coo.label.ar } : fragment(msg("diligence.paperNamed", { doc: { docType: "COO", of: "her" } }));
  const what = withPl ? renderBi(msg("act.addInvoice.withPl", { n: { n: n }, pl: { docType: "PL", of: "her" }, coo: { key: coo ? "yes" : "no" }, cooName: { name: cooName } }))
    : coo ? renderBi(msg("act.addInvoice.3", { n: { n: n }, cooName: { name: cooName } }))
    : renderBi(msg("act.addInvoice.5", { n: { n: n } }));
  addEvent(s, now(), what, nameOf(st, a));
  declarationChanged(st, s);
  if (a.org !== inv!.owner && askedNow.some((i) => i.type === "INV")) tell(st, "invoice.added", { s, to: inv!.owner, n: `${n}`, with: coo && withPl ? "both" : coo ? "coo" : withPl ? "pl" : "none", cooName });
  audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, what));
  recheck(st, s);
}

/**
 * With several suppliers on the file, the importer or its broker says which of them sends a certificate still to send:
 * the one a product needs, from the supplier of that product (policy.ts senderChoosable).
 */
export function chooseSender(st: State, a: Actor, shipId: string, key: string, to: string) {
  const s = ship(st, shipId);
  need(canChooseSender(st, a, s), "not_yours", catalogued("refuse.notYours"));
  const it = s.checklist.find((i) => i.key === key);
  const sups = suppliersOf(s);
  need(it && senderChoosable(s, it), "not_choosable", catalogued("refuse.notChoosable"));
  need(sups.includes(to) && to !== it!.owner, "not_a_supplier", catalogued("refuse.notASupplier.2"));
  need(sendersOf(s, it!).includes(to), "not_choosable", catalogued("refuse.notChoosable.2"));
  const was = it!.owner;
  it!.owner = to;
  owedFrom(it!, now());
  for (const r of st.requests) if (r.shipment === s.id && r.to === was) r.keys = r.keys.filter((k) => k !== key);
  if (!heldBack(st, s, it!)) requestOf(st, s, to, s.importer, [key]);
  tell(st, "sender.chosen", { s, to, key });
  addEvent(s, now(), renderBi(msg("history.chooseSender.1", { label: { name: it!.label }, to: { org: to }, was: { org: was } }), { st }), nameOf(st, a));
}

/** An invoice added to the file, with its packing list (and certificate of origin), taken off again while nothing has been
 * sent for any of them. */
/**
 * A further health certificate for the same invoice (audit 228 KRL-01): a row of its own, owed by whoever owes the
 * first, asked of them with the file's request; each says which of the file's lines it covers (Doc.covers.lines) and
 * the checks read them together (engine.ts certLines). `drop`: one nobody sent yet taken off again.
 */
export function addCertificate(st: State, a: Actor, shipId: string, drop?: number, type: AddedAgain = "HEALTH") {
  const s = ship(st, shipId);
  need(canAddCertificate(st, a, s, type), "not_now", catalogued("refuse.notNow.4"));
  const base = s.checklist.find((i) => i.type === type && !i.also && !i.question && !i.part)!;
  if (drop !== undefined) {
    const it = s.checklist.find((i) => i.type === type && i.also === drop && !i.part);
    need(!!it, "no_such_certificate", catalogued("refuse.noSuchInvoice"));
    need(!it!.doc && it!.state === "to_submit", "already_sent", catalogued("refuse.alreadySent"));
    s.checklist = s.checklist.filter((i) => i !== it);
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== it!.key);
    addEvent(s, now(), renderBi(msg("history.certificateDropped", { label: { name: it!.label } })), nameOf(st, a));
    return;
  }
  const n = Math.max(1, ...s.checklist.filter((i) => i.type === type && !i.part).map((i) => i.also ?? 1)) + 1;
  const it: ChecklistItem = { key: `${base.key}-x${n}`, type, label: nthOf(base.label, n), owner: base.owner, due: base.due, ...(base.dueAt ? { dueAt: base.dueAt } : {}),
    state: "to_submit", ...(base.rule ? { rule: base.rule } : {}), ...(base.layer ? { layer: base.layer } : {}), addedBy: base.addedBy, also: n };
  s.checklist.push(it);
  addEvent(s, now(), renderBi(msg(type === "CMR" ? "history.lorryAdded" : "history.certificateAdded", { label: { name: it.label } })), nameOf(st, a));
  requestsFollow(st, s, s.importer, { added: [it], dropped: [] });
}

export function dropInvoice(st: State, a: Actor, shipId: string, part: number) {
  const s = ship(st, shipId);
  need(canAddInvoice(st, a, s), "not_now", catalogued("refuse.notNow.4"));
  need(canDropInvoice(st, a, s, part), "not_yours", catalogued("refuse.notYours.2"));
  const pair = s.checklist.filter((i) => i.part === part);
  need(pair.length > 0, "no_such_invoice", catalogued("refuse.noSuchInvoice"));
  need(pair.every((i) => !i.doc && i.state === "to_submit"), "already_sent", catalogued("refuse.alreadySent"));
  const keys = pair.map((i) => i.key);
  s.checklist = s.checklist.filter((i) => i.part !== part);
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !keys.includes(k));
  // another supplier with nothing left on the file leaves it: its link stops working
  for (const o of [...new Set(pair.map((i) => i.owner))]) if (s.suppliers?.includes(o) && !s.checklist.some((i) => i.owner === o) && !s.docs.some((d) => st.docs[d]?.submittedBy === o)) {
    s.suppliers = s.suppliers.filter((x) => x !== o);
    if (!s.suppliers.length) delete s.suppliers;
    for (const r of st.requests) if (r.shipment === s.id && r.to === o) { r.state = "done"; r.token = newToken(); }
  }
  const what = renderBi(msg("act.dropInvoice.1", { part: { code: `${part}` } }));
  addEvent(s, now(), what, nameOf(st, a));
  audit(st, a, a.org === s.broker ? "broker" : "trade", fileTitle(s, what));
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
  tell(st, "freight.asked", { s, to: fr.owner, label: fr.label, key: fr.key });
}
/** The documents a "needs N documents" notice asks for, each by name: its e-mail says "Upload what is asked above", so
 * they are what is above (manual run M4 F41, 12 November: "needs 1 document" over nothing). */
const askedLines = (s: Shipment, keys: string[]): Bi[] => s.checklist.filter((i) => keys.includes(i.key)).map((i) => upperBi(i.label));
const upperBi = (x: Bi): Bi => b(upperFirst(x.en), x.ar);
/** What a party owes on the file goes on its one request. */
function askOwner(st: State, s: Shipment, to: string, keys: string[], from: string) {
  // (a supplier named without its e-mail is asked nothing: whoever does the importer's part adds its documents for it,
  // engine.ts rowSender, Shipment.supplierOff)
  if (!st.orgs[to] || !keys.length || (s.supplierOff && to === s.exporter)) return;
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
  tell(st, "forwarder.asked", { s, to, from, keys: fw });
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
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find((d) => d?.consignee === bank), what = tr ? docOn(s, tr.type, "short") : catalogued("actions.t1");
  const declined = s.collecting?.org === bank && s.collecting.answer === "declined";
  // (the fact whole in the title, the line what follows from it: the line said the title again, run of 10 November)
  const ok = bank === s.bank && !declined;
  const title = fileTitled(s, msg("title.consignedToBank.1", { what: { name: what }, nm: { org: bank } }));
  const line = ok
    ? catalogued("actions.t2")
    : renderBi(msg("act.consigned.notCollecting", { declined: { key: declined ? "yes" : "no" }, named: { org: s.bank || s.importer }, nm: { org: bank } }), { st });
  tell(st, "goods.consignedToBank", { s, title, line, agreed: ok });
}

/** The bank the goods are consigned to released them to the importer (or, on the seller's instruction after its
 * collection went unpaid, to the party it named: `other`), under its reference: recorded once. `told`: the parties the
 * act it is part of has told already (the documents' release, which carries the endorsed bill): one act, one notice
 * each (manual run 13, M152). */
function bankReleased(st: State, s: Shipment, a: Actor, ref: string, other?: string, told: string[] = []) {
  if (!s.bankHold || s.bankHold.bank !== a.org || s.bankHold.released) return;
  s.bankHold.released = { at: now(), ref, by: a.person, ...(other ? { to: other } : {}) };
  // with an eBL, endorsing (or returning) it is the release: that act's own history line and its notice to the new
  // holder say so (transferEbl), and the others see where title is in Sila; nothing is said apart (D304)
  if (eblActive(st, s)) return;
  // by sea it endorses the bill of lading to the importer; by air and road it gives its release to the carrier's agent
  const bank = orgName(st, a.org);
  // (the goods themselves are the carrier's to deliver and customs' to release: the bank gives only its own release)
  // (said to each as it reads it: the importer it is released to as "you", the agent it goes through as "you")
  const howFor = (p?: string) => releaseHow(st, s, p, other);
  const how = howFor();
  addEvent(s, now(), renderBi(msg("history.bankReleased.1", { bank: { org: a.org }, how: { text: how }, ref: { code: ref?.trim() ?? "" } }), { st }), bank, "release");
  for (const p of [s.importer, s.agent].filter((x): x is string => !!x && !told.includes(x)))
    // (the act whole in the title, and the line what it adds: its reference, else the file; the line said the title again)
    tell(st, "goods.releasedByBank", { s, bank: a.org, ref: ref.trim(), told: [{ to: p, how: howFor(p) }] });
}

/**
 * The bank the goods are consigned to releases them to the importer under its own reference, once the importer has
 * paid or accepted: it endorsed the bill of lading to the importer, or gave the carrier its release for an air waybill
 * or a truck's consignment note. The carrier's agent issues the delivery order on it. The decision is the bank's.
 */
export function releaseGoods(st: State, a: Actor, shipId: string, ref: string, to = "") {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  // (who may first, then what it waits on: the bank holding the goods is told what is missing, anyone else that it isn't theirs)
  need(holdingBank(s) === a.org, "not_the_bank", catalogued("refuse.notTheBank"));
  need(!billNotHeld(st, s, a.org), "bill_not_held", catalogued("refuse.billNotHeld"));
  // (under a collection the goods follow the documents: once paid or accepted, or as the seller instructs; URC 522 Art. 7, 10)
  need(collectionReleases(st, s, a.org), "collection_open", catalogued("refuse.collectionOpen"));
  need(canReleaseGoods(st, s, a), "not_the_bank", catalogued("refuse.notTheBank"));
  ref = bankRef(ref);
  // to another party only once the collection ended unpaid, where the seller instructs (URC 522 Art. 10)
  const other = to.trim().slice(0, 200);
  need(!other || unpaidEnded(st, s, a.org), "not_ended", catalogued("refuse.notEnded"));
  // one hand-over: the bill endorsed to the importer goes with the documents the bank holds for it, so their release is
  // recorded with it (and releasing the documents releases the goods, recordBankAct)
  const held = other ? undefined : (st.bankSets ?? []).find((x) => x.shipment === s.id && x.to === a.org && !x.replacedBy && nextActs(s, x, st.bankSets).includes("released"));
  if (held) return recordBankAct(st, a, s.id, held.id, "released", ref);
  bankReleased(st, s, a, ref.trim(), other || undefined);
  audit(st, a, "trade", other ? renderBi(msg("audit.releaseGoods.other", { id: { code: s.id }, whom: { code: other }, trim: { code: (ref.trim())?.trim() ?? "" } }))
    : renderBi(msg("audit.releaseGoods.1", { id: { code: s.id }, whom: { org: s.importer }, trim: { code: (ref.trim())?.trim() ?? "" } }), { st }));
}

/**
 * The seller's instruction on goods consigned to the bank, once its collection with it ended unpaid and the documents
 * went back: release them to the party it names (the importer, if it pays after all, or another buyer), or keep them at
 * its disposal. The bank acts on it and records the release (releaseGoods); the decision to release stays the bank's
 * (URC 522 Art. 10; owner, 13 November). A later instruction replaces an earlier one.
 */
export function instructBankOnGoods(st: State, a: Actor, shipId: string, kind: "release" | "keep", to = "") {
  const s = ship(st, shipId);
  need(instructsBankOnGoods(st, s, a), "not_now", catalogued("refuse.notNow.5"));
  need(kind === "release" || kind === "keep", "bad_kind", catalogued("refuse.badKind"));
  const party = kind === "release" ? to.trim().slice(0, 200) : "";
  need(kind !== "release" || party, "no_party", catalogued("refuse.noParty"));
  const hold = s.bankHold!, t = now();
  hold.instruction = { kind, ...(party ? { to: party } : {}), at: t, by: a.person };
  const what = goodsInstructionSaid(hold.instruction);
  addEvent(s, t, renderBi(msg("history.instructCollection.1", { seller: { org: a.org }, bank: { org: hold.bank }, what: { msg: what } }), { st }), nameOf(st, a), "banks");
  tell(st, "goods.instructed", { s, bank: hold.bank, seller: a.org, what, kind });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.instructBankOnGoods.1", { bank: { org: hold.bank }, id: { code: `${s.id}` }, what: { msg: what } }), { st }));
}

/** The platform, as the author of what it does itself (a history line it writes, a check it runs). */
const SILA: Bi = renderBi(msg("word.sila"));
export type { Actor } from "./policy";
type Actor = import("./policy").Actor;

const ship = (st: State, id: string) => { const s = st.shipments.find((x) => x.id === id); if (!s) throw new Missing(id); return s; };
/** A file still being worked: not cancelled, and not closed (a finished file is archived, kept as it is). */
/** Whether a document sent on this row changes what the declaration was made from: a document on its sheet, or a new
 * version of one its filing package carries for customs. */
const changesDeclaration = (st: State, s: Shipment, it: ChecklistItem) => SHEET_TYPES.includes(it.type) || (!!it.doc && govNeeds(st, s, CUSTOMS, it.doc));
/**
 * What the declaration is made from changed while it is prepared or approved and not yet filed (the owner, DOC-001;
 * audit CR5-001, CR8-001, DEF-004): a prepared one is prepared again from the file as it now stands; an approved one goes
 * back to draft, for its licensed broker to approve again, who is told. After filing nothing on the file changes.
 */
function declarationChanged(st: State, s: Shipment) {
  reviewLapsed(st, s);
  if (s.declaration.state === "draft") {
    s.declaration = { ...s.declaration, state: "not_ready" };
    delete s.declaration.preparedBy; delete s.declaration.preparedAt;
    addEvent(s, now(), renderBi(msg("history.correctDetails.prepareAgain")), SILA, "gov");
  } else if (s.declaration.state === "approved") {
    s.declaration = { ...s.declaration, state: "draft" };
    delete s.declaration.approvedBy; delete s.declaration.approvedAt;
    addEvent(s, now(), renderBi(msg("history.declaration.approveAgain")), SILA, "gov");
    if (s.broker && st.orgs[s.broker]) tell(st, "declaration.approveAgain", { s, broker: s.broker });
  }
}
/**
 * Customs reviewed the file as it was: once what the declaration is made from changes, the mark comes off, the file is to
 * review again on the post's desk, and its history says why (audit DOC-002, CR8-002). An agency's check, the same.
 */
function reviewLapsed(st: State, s: Shipment) {
  if (s.customs.reviewed) {
    delete s.customs.reviewed;
    addEvent(s, now(), renderBi(msg("history.reviewLapsed")), SILA, "gov");
    tell(st, "customs.reviewLapsed", { s });
  }
  for (const a of Object.values(s.agencies ?? {})) delete a.checked;
}
const stillOpen = (s: Shipment) => {
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  // (done, its goods released, the file is closed; declared and not released yet it is open, its documents' work over:
  // "closed and archived" was said of every approved file, its release, delivery order and closing still to come; r2 FH-105)
  need(!isDone(s), "closed", catalogued("refuse.closed"));
  need(!isClosed(s), "declared", catalogued("refuse.declared"));
};
// someone on a link Sila knows only by e-mail is named by its company, until it signs with its own name
// who took a step, as it reads, with the company it took it for (the history tells the companies apart by it)
const nameOf = (st: State, a: Actor): Bi & { org: string } => ({ ...((st.people[a.person] && !st.people[a.person].unnamed ? st.people[a.person].name : undefined) ?? st.orgs[a.org]?.short ?? catalogued("actions.t3")), org: a.org });

/**
 * A step taken past what the procedure still had open (its flags), at the discretion of whoever took it: kept on the
 * file and in its history, so everyone who sees the file sees what was open when it went ahead (docs/adr/0018).
 */
function goneAhead(st: State, s: Shipment, a: Actor, step: string, open: readonly Blocker[], type?: DocType) {
  if (!open.length) return;
  // (who reads it, and its history line, is its kind's: went-ahead.ts WENT_AHEAD; an agency's decision that stays on its
  // desk, its own: env.ts sideShared)
  const desk = step.startsWith("outcome:") && !sideShared(authority(st.orgs[a.org] ?? { id: a.org }));
  const audience = desk ? "desk" : wentAheadAudience(step);
  // (what was open as the file keeps it, for anyone who reads it: its record, never the words said to the one going ahead)
  const kept = open.map(({ code, reason, record }) => ({ code, reason: record ?? reason }));
  (s.wentAhead ??= []).push({ step, at: now(), org: a.org, by: a.person, open: kept, ...(type ? { type } : {}) });
  addEvent(s, now(), renderBi(wentAheadSaid(kept)), nameOf(st, a), audience);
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
type NoticeTo = { post?: string; person?: string; shipment?: string; act?: string; group?: string }
  & ({ mail: "documents_asked"; asks: string[]; lines?: never } | { mail?: Exclude<MailKind, "documents_asked">; lines?: Bi[]; asks?: never });
/** The documents a notice asks for, each by name, but those its heading or its line already names (said once). */
function askedMailLines(st: State, shipment: string | undefined, keys: string[], title: Bi, body: Bi): Bi[] {
  const s = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
  if (!s) return [];
  const said = `${title.en} ${body.en}`.toLowerCase();
  return askedLines(s, keys).filter((x) => !said.includes(x.en.toLowerCase()));
}
// A file's notices of the acts told from their rows (acts.ts fromRow) come from the act table: an act that opens tells its
// doer, one done tells who asked for it and who waited on it (workflow/act-words.ts actNotices), on every file
// (docs/build/PROCESS-MODEL.md, step 5). The commands' own notices of those acts are held back while the table tells it.
/** The file the act table tells while a command runs on it, and the files there were before it (one the command opens is
 * told from its rows too): the command's notices of the same acts are held back. */
let tableFile: string | undefined, tableKnown: Set<string> | undefined;
/** A command's notices of acts told from their rows, kept aside until the table has told the file. */
let held: { file: string; org: string; act: string; send: () => void }[] | undefined;
/** The act table's notices for a change on a file, each with the e-mail its act makes: those of the acts told from their
 * rows (acts.ts fromRow), the file's line under what has no line of its own. */
function tellActs(st: State, s: Shipment, before: Acts, by?: string): { to: string; acts: string[] }[] {
  const told = actNotices(st, s, before, actsNow(st, s, clock()), by, clock(), fromRow);
  for (const n of told) {
    const ws = wsOf(st, n.to), where = { shipment: s.id, ...(n.to === CUSTOMS ? { post: s.post } : {}) };
    notify(st, ws, n.to, n.title, n.body ?? fileLine(s), n.href ?? fileHref(ws, s.id), n.mail === "documents_asked" ? { ...where, mail: "documents_asked", asks: n.asks ?? [] } : { ...where, ...(n.mail ? { mail: n.mail } : {}), ...(n.lines ? { lines: n.lines } : {}) });
  }
  return told.map((n) => ({ to: n.to, acts: n.act.split(",").map((k) => k.split("|")[0]) }));
}
/** An event's notices (workflow/events.ts): the command names what happened; the table says who is told, in what words,
 * where it opens and the e-mail it goes as. */
function tell<K extends EventKey>(st: State, key: K, x: Parameters<(typeof EVENTS)[K]>[1]) {
  for (const n of (EVENTS[key] as (st: State, x: unknown) => EventNotice[])(st, x)) {
    const ws = wsOf(st, n.to);
    const href = n.file ? `${n.set ? `${fileHref(ws, n.file).replace("/shipment/?id=", "/bank-set/?id=")}&set=${n.set}` : fileHref(ws, n.file)}${n.part ? `#${n.part}` : ""}` : typeof n.href === "function" ? n.href(ws) : n.href;
    notify(st, ws, n.to, n.title, n.body, href,
      // (a notice opening on a part of the file's page, its questions, goes with no file of its own and so no e-mail, its
      // link's "#questions" read into the file's id: customs' and the agencies' questions and their answers are the file's
      // chat, never e-mailed, the owner, 30 November)
      { ...(n.file && !n.part ? { shipment: n.file } : n.about ? { shipment: n.about } : {}), ...(n.post ? { post: n.post } : {}), ...(n.person ? { person: n.person } : {}), ...(n.mail ? { mail: n.mail } : {}), ...(n.lines ? { lines: n.lines } : {}), ...(n.asks ? { asks: n.asks } : {}), ...(n.act ? { act: n.act } : {}), ...(n.group ? { group: n.group } : {}) } as NoticeTo);
  }
}
/** One e-mail address, no list of them and no display name around it. */
const ONE_EMAIL = /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/;
/** A flag said by a message of the catalogue, its values typed. */
const flagSaid = (code: string, m: Msg, ctx: MsgCtx = {}): Blocker => { const r = renderBi(m, ctx); return flag(code, r); };
/** Refused unless the actor holds the permission at Sila (roles.ts permsOf), naming it. */
function needPerm(st: State, a: Actor, perm: Perm) {
  // (someone outside Sila is refused as before, "not_sila"; someone at Sila without it, "no_permission")
  needSaid(staffCan(st, a, perm), isSila(st, a) ? "no_permission" : "not_sila", msg("refuse.noPermission", { perm: { msg: msg("perm.name", { perm: { key: perm } }) } }));
}
/** Someone at Sila without the permission an act needs is told that permission, never the act's other reason ("Only Sila's
 * reviewers record a body's circulars" said to Sila's reviewer: the audit, FD-104); someone outside Sila keeps the
 * act's own refusal. */
function permFirst(st: State, a: Actor, perm: Perm) {
  if (isSila(st, a)) needPerm(st, a, perm);
}
/** A refusal said by a message of the catalogue, its values typed: rendered only when it refuses. */
function needSaid(ok: unknown, code: string, m: Msg | (() => Msg), ctx: MsgCtx = {}): asserts ok {
  // (`m` as a function: said only when refused, from what the refusal found)
  if (!ok) throw new Refused(code, renderBi(typeof m === "function" ? m() : m, ctx));
}
/** A bank's own act on Sila carries the bank's own reference, as its own messages and letters do (the owner, 11 December;
 * the definition of the consolidated product, 7.5.9): what Sila records of it, the bank answers for under that reference. */
function bankRef(ref: string) {
  const r = (ref ?? "").trim().slice(0, 80);
  needSaid(r, "no_bank_ref", msg("refuse.bankRef"));
  return r;
}
/** What a notice says, or, for one asking for documents, what it says of those asked of its reader (their count). */
type Said = Words | ((asks: string[]) => Words);
function notify(st: State, ws: Ws, org: string, saying: Said, sayingMore: Said, href: string, to?: NoticeTo) {
  // a company Sila removed hears nothing more; nor does an agency's desk while agencies are set aside (none opens: it
  // would only gather notices, and its people e-mails, from the files it was on before)
  if (st.orgs[org]?.removed || (st.orgs[org]?.kind === "agency" && !deskOpen(authority(st.orgs[org])))) return;
  // nor a client its broker recorded, off Sila: its broker runs its files (view.ts clientOffSila)
  if (clientOffSila(st, org)) return;
  // (a command's notice of an act told from its row: the row tells it (tellActs))
  // (kept aside while the command runs, and sent after it unless the table told that company of that act: tellActs)
  if (to?.act && held && fromRow(to.act)) { const id = to.shipment ?? href.match(/[?&]id=([^&]+)/)?.[1];
    if (id && (id === tableFile || (tableKnown && !tableKnown.has(id) && st.shipments.some((x) => x.id === id)))) {
      held.push({ file: id, org, act: to.act, send: () => notify(st, ws, org, saying, sayingMore, href, { ...to, act: undefined }) }); return; } }
  // the shipment it is about, when the link is to one (a link to a client or a company is not)
  // (or the one named, for a link to a list: a broker's requests)
  const id = to?.shipment ?? href.match(/[?&]id=([^&]+)/)?.[1];
  const shipment = id && st.shipments.some((x) => x.id === id) ? id : undefined;
  // documents asked are asked of whoever sends each (engine.ts rowSender): those another company sends for the reader,
  // of that company, on its own e-mail; a reader all of whose are sent for it is told who sends them (manual run E2: the
  // forwarder the supplier handed its documents to heard nothing once the proforma came in, and the supplier was asked
  // for all three)
  if (to?.mail === "documents_asked" && shipment) {
    const s = st.shipments.find((x) => x.id === shipment)!;
    // (a supplier named without its e-mail asks nobody anything: its documents are the opener's, led by its own steps)
    if (s.supplierOff && org === s.exporter) return;
    const by = (k: string) => { const it = s.checklist.find((i) => i.key === k); return it ? rowSender(s, it) : org; };
    const theirs = to.asks.filter((k) => by(k) !== org);
    for (const h of new Set(theirs.map(by))) askHanded(st, s, org, h, theirs.filter((k) => by(k) === h));
    if (theirs.length && theirs.length === to.asks.length) {
      notify(st, ws, org, typeof saying === "function" ? saying(to.asks) : saying, msg("notice.sentForYou", { them: { org: by(theirs[0]) }, count: counted("document", theirs.length) }), href,
        { shipment, mail: "update", lines: askedLines(s, theirs) });
      return;
    }
    if (theirs.length) to = { ...to, asks: to.asks.filter((k) => by(k) === org) };
  }
  const asked = to?.mail === "documents_asked" ? to.asks : [];
  const said = typeof saying === "function" ? saying(asked) : saying, saidMore = typeof sayingMore === "function" ? sayingMore(asked) : sayingMore;
  // (said as catalogue messages, or as words not moved into the catalogue yet: the words as the company reads them)
  const ctx = { st, s: shipment ? st.shipments.find((x) => x.id === shipment) : undefined, viewer: org };
  const title = wordsOf(said, ctx), body = wordsOf(saidMore, ctx);
  // (a body the documents asked for are added to is kept as said: its message is only the first part of it)
  const lines = to?.mail === "documents_asked" ? askedMailLines(st, shipment, to.asks, title, body) : to?.lines;
  const sayBody = isMessage(saidMore) && !lines?.length;
  const say = isMessage(said) || sayBody ? { say: { ...(isMessage(said) ? { title: said } : {}), ...(sayBody ? { body: saidMore as Msg } : {}) } } : {};
  // (its title with the file's number after it: a message said with the file, as the reader's notice says it)
  const subject = !shipment || namesFile(title.en, shipment) ? title
    : isMessage(said) ? fragment(msg("notice.saidOnFile", { what: { msg: said, opens: true }, file: { code: shipment } }), ctx)
    : fragment(msg("notice.toldTaken.1", { what: { text: title }, file: { code: `${shipment}` } }));
  if (byLink(st, org)) {
    // a bank that hasn't joined the file hears from its customer, who sends it the link: never from Sila
    const on = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
    if (st.orgs[org]?.kind === "bank" && !(on && bankJoined(st, on, org))) return;
    const reqs = st.requests.filter((r) => r.to === org && r.shipment === shipment);
    const req = reqs.find((r) => r.state === "open") ?? reqs[reqs.length - 1];
    // a party working outside Sila gets only its own link, once it has one on the file: an e-mail before its request
    // would open Sila's home page (audit run 2 t3-05: a forwarder told of new dates before it was asked for anything);
    // nor a company named without an address (Shipment.supplierOff)
    if (!req || !contactOf(st, org, shipment)) return;
    st.mails.unshift({ id: uid("ML"), at: now(), to: org, email: contactOf(st, org, shipment), shipment, subject, body, token: req.token, ...(lines?.length ? { lines } : {}),
      // a bank: its act to take (documents presented, a collection to take on, a draft falling due), news of the file, or
      // else its exchange space; anyone else: what it is asked, or news (the link opens from either), or else its request
      kind: st.orgs[org]?.kind === "bank" ? (to?.mail && (["bank_act", "update", "collection_asked", "amendment_asked", "decision", "reminder", "correction"] as MailKind[]).includes(to.mail) ? to.mail : "bank") : to?.mail ?? "request" });
    if (!req.sent || (req.lastAsked && req.sent < req.lastAsked)) req.sent = now();
    return;
  }
  const told = lines?.length ? b([body.en, sentences(lines.map((x) => x.en))].join(" ").trim(), [body.ar, sentences(lines.map((x) => x.ar))].join(" ").trim()) : body;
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
function mailPeople(st: State, org: string, subject: Bi, body: Bi, href: string, kind: MailKind, shipment?: string, to?: { post?: string; person?: string; lines?: Bi[]; group?: string }, notice?: string) {
  const all = Object.values(st.people).filter((p) => p.org === org && working(p) && !!p.email && (!to?.person || p.id === to.person) && (!to?.post || !p.post || p.post === to.post));
  const s = shipment && !to?.person && !to?.post ? st.shipments.find((x) => x.id === shipment) : undefined;
  // (news of the company itself, its papers or an appointment, no file named: its admins; FB-09)
  const people = s ? concernedBy(st, s, org, all) : !shipment && !to?.person && !to?.post ? adminsOf(all) : all;
  for (const p of people) st.mails.unshift({ id: uid("ML"), at: now(), to: org, person: p.id, email: p.email, shipment, subject, body, href, kind, ...(to?.lines?.length ? { lines: to.lines } : {}), ...(to?.group ? { group: to.group } : {}), ...(notice ? { notice } : {}) });
  return people.length > 0;
}
/**
 * The people at a company a file's e-mail is for (the owner's decision 5, 21 December: "only the people the shipment
 * concerns. No company-wide mail, no spam"; final audit FB-03): those who worked it in Sila (noteWork); where nobody
 * there has yet, a brokerage's people its admin assigned the client to (assignClient), else the company's admins; a
 * company with no admin among them, everyone (a company of one). The rest read it on their desk and in the morning's
 * e-mail (ownFile). News of the company itself, with no file, goes to its admins (adminsOf).
 */
function concernedBy<P extends Person>(st: State, s: Shipment, org: string, people: P[]): P[] {
  const on = (ids?: string[]) => people.filter((p) => ids?.includes(p.id));
  const worked = on(s.workers?.[org]);
  if (worked.length) return worked;
  const team = on(st.mandates.find((m) => m.broker === org && m.importer === s.importer && m.state !== "ended")?.team);
  if (team.length) return team;
  return adminsOf(people);
}
/** A company's admins among these people; a company with no admin among them, everyone (a company of one). */
function adminsOf<P extends Person>(people: P[]): P[] {
  const admins = people.filter((p) => p.admin);
  return admins.length ? admins : people;
}
export { byLink };
/** Where a company on a link is written to about a file: the contact last named for it, or who last worked it there
 * (the file's workers, as concernedBy reads them for a company in Sila: audit FC-114); else its desk's mailbox. */
const contactOf = (st: State, org: string, shipment?: string) => {
  const s = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
  const onFile = (s?.workers?.[org] ?? []).map((id) => st.people[id]).filter((p) => working(p) && !!p.email);
  return onFile[onFile.length - 1]?.email ?? Object.values(st.people).find((p) => p.org === org && working(p) && p.admin)?.email ?? st.orgs[org]?.email ?? "";
};

/** A company off Sila named without an e-mail: nothing can be sent to it (inviteOrg), so whoever names it adds its
 * documents for it (Shipment.supplierOff). */
const unreachable = (st: State, org: string) => !!st.orgs[org] && !st.orgs[org].member && !st.orgs[org].email.trim() && !contactOf(st, org);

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
  need(r, "no_link", catalogued("refuse.noLink"));
  need(r.to === a.org, "not_your_link", catalogued("refuse.notYourLink"));
  if (openedSinceAsked(r)) return;
  r.opened = now();
  // a foreign supplier sees, on its link, what Sila asks to verify it
  const o = st.orgs[a.org];
  if (o) askKyb(st, o, false);
}
function audit(st: State, a: Actor, ws: Ws, what: Bi, post?: string) {
  const org = orgName(st, a.org);
  // the server acting for Sila (publishing its rules, the daily screening) is Sila, not someone at it
  // (a company's contact no one has named yet, on its request link, is the company itself: named once, manual run 4, M41)
  st.audit.unshift({ id: uid("AU"), at: now(), who: st.people[a.person] && !st.people[a.person].unnamed ? fragment(msg("audit.personOf", { person: { person: a.person }, org: { org: a.org } }), { st }) : b(org.en, org.ar), what, ws, org: a.org, post: ws === "customs" ? post ?? st.people[a.person]?.post : undefined, ...(st.people[a.person] ? { person: a.person } : {}) });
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
function reachCustoms(st: State, s: Shipment, docs: Bi[]) {
  if (s.customs.reachedAt) return;
  s.customs.reachedAt = now();
  // (customs' desk notice, with the documents it was sent: the act table's pre-arrival review is customs' to take or not,
  // and tells no one as it opens, the file reaching the desk after arrival too)
  tell(st, "file.reachedCustoms", { s, docs });
  // an agency desk in preview, whose goods the file carries, lists it from now as well (agency.ts previewDesk): its people
  // hear of it as an acting desk does, with the documents customs was sent (the simulation, SIM-S3-018)
  for (const o of Object.values(st.orgs)) if (o.kind === "agency" && !s.customs.agencies?.includes(o.id) && previewDesk(st, s, o)) tell(st, "file.reachedAgency", { s, agency: o.id, docs, goods: goodsFor(st, s, o) });
}

/**
 * The file reaches an agency with the first documents it uses (PAFN for food, PAI for KUCAS goods), once the invoice
 * confirmed the goods are its own: one notice on its desk, then nothing more per document.
 */
function reachAgency(st: State, s: Shipment, o: string, docs: Bi[]) {
  if (s.customs.agencies?.includes(o)) return;
  s.customs.agencies = [...(s.customs.agencies ?? []), o];
  // (its own goods, as its desk's row names them: round 2 FD-117)
  tell(st, "file.reachedAgency", { s, agency: o, docs, goods: st.orgs[o] ? goodsFor(st, s, st.orgs[o]) : s.goods });
}

/** An agency the file reached whose goods the invoice no longer gives it: it hears so, once, and the file leaves its desk. */
function agenciesLeft(st: State, s: Shipment) {
  const gone = (s.customs.agencies ?? []).filter((o) => !forAgency(st, s, st.orgs[o]));
  if (!gone.length) return;
  s.customs.agencies = s.customs.agencies!.filter((o) => !gone.includes(o));
  for (const o of gone) tell(st, "file.leftAgency", { s, agency: o });
}

/** A document came in: it goes to the importer first, who releases it to the parties (docs/adr/0014). */
function tellImporterOf(st: State, s: Shipment, a: Actor, title: Words, body: Words, mail?: Exclude<MailKind, "documents_asked">, act?: string) {
  tell(st, "importer.told", { s, by: a.org, title, body, mail, act });
}

/**
 * The broker hears a file is ready once every document on it is in, checked and released to it, and, where the goods are
 * paid for through the banks, once the importer's bank has released the documents to the importer (docsWithBank):
 * `bank`, when it is that release that makes it ready.
 */
function tellBrokerIfReady(st: State, s: Shipment, bank?: string, sent?: { by: Bi; n: number; names: Bi }) {
  if (!brokerToBeTold(st, s)) return false;
  // (the documents that made it ready, in the same notice: one act, one e-mail; manual run 6, M99: "Ready to declare"
  // and "Bayan Foods Trading sent you 6 documents" went to the broker together)
  tell(st, "file.ready", { s, title: readyTitle(s), bank, sent });
  return true;
}
/** The broker is to hear the file is ready: every document in and checked, it sees the checklist, nothing waits on the
 * importer's bank, and it hasn't an unread notice saying so already (once, not again while it hasn't read it). */
function brokerToBeTold(st: State, s: Shipment) {
  const ready = readyTitle(s);
  const told = st.notices.some((n) => n.org === s.broker && !n.read && n.title.en === ready.en);
  return !!s.broker && !told && s.declaration.state === "not_ready" && stage(s) === "ready" && seesChecklist(st, s, s.broker) && !docsWithBank(st, s);
}

/** Tell every party on the file (except the one acting); `here`: only those working the goods in Kuwait, not the seller. */
function tellParties(st: State, s: Shipment, except: string | string[], title: Words, body: Words, mail?: Exclude<MailKind, "documents_asked">, here = false, act?: string, suppliers = false) {
  tell(st, "parties.told", { s, except: [except].flat(), title, body, mail, here, act, suppliers });
}

/** A party on a link with nothing left to send on the file (for a link party every notice is an e-mail). */
const doneOnLink = (st: State, s: Shipment, org: string) => byLink(st, org) && !s.checklist.some((i) => owedBy(s, org, i) && isOpen(i));

/** The declaration, its duty and customs' check before release concern only the importer and its broker. */
function tellDeclarant(st: State, s: Shipment, except: string, title: Words, body: Words, mail?: Exclude<MailKind, "documents_asked">, act?: string) {
  tell(st, "declarant.told", { s, except, title, body, mail, act });
}

// ------------------------------------------------------------------ trading company

export type NewShipment = {
  /** where the goods leave from, as its UN/LOCODE (the place's name comes from it), if the importer knows it yet: the
   * transport document's port of loading fills it in */
  locode?: string;
  /** the goods are their lines in Kuwait's tariff (`codes`, or `lines`): their name and kind come from it */
  mode: Mode; country: string; from?: string; place?: Bi; post: string;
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
  /** by sea, the transport document the buyer and seller agreed on: an eBL, a paper bill of lading, or a sea waybill */
  billKind?: BlKind;
  /** a paper bill no bank holds title through (open account, paid in advance): its originals surrendered at origin (a
   * telex release), as the buyer and seller agreed, instead of sent by courier */
  telex?: boolean;
  /** the importer: only the importer opens its files, so it is the one opening it when given */
  importer?: string;
  /** further suppliers whose goods share the shipment, each with its goods' lines in Kuwait's tariff (the owner, 6
   * November): each sends its own invoice, asked at once. Not under a credit or a collection (one beneficiary, one drawer) */
  /** each further supplier: its goods, where they are made, and where they leave from where the importer said (KCF-14) */
  others?: { exporter: string; codes: string[]; origin?: string; from?: string }[];
  /** a brokerage the importer invited, not on Sila yet: the file goes to it once the importer signs its appointment */
  awaitingBroker?: string;
  /** the importer asks its bank to finance the goods (types.ts FINANCING), on a file paid through a credit or a
   * collection against payment */
  financing?: Financing;
  /** the importer sends the file's documents on automatically as they come in (a broker opening a file can't say so) */
  autoRelease?: boolean;
  /** the optional documents (their rules' ids) the importer asks for as it opens the file */
  asked?: string[];
  /** under terms leaving the insurance to the buyer, whether the importer insured the goods (Shipment.insured) */
  insured?: boolean;
  /**
   * the customs clearance left to another party, which names the brokerage: the importer's forwarder or the shipping
   * line (on Sila, or named by its e-mail), or the supplier under D terms (Shipment.clearance)
   */
  clearance?: { as: ClearanceBy; org?: string | NewParty };
  /** a code that opens this one file without its fee (billing.ts codeOpens) */
  code?: string;
};

/** Goods Kuwait prohibits can't be imported: no file opens for them, and the goods can't be corrected to them. */
function notProhibited(kw?: KwLine[]) {
  const banned = kw?.filter((l) => l.prohibited.length) ?? [];
  needSaid(!banned.length, "prohibited", msg("refuse.prohibitedCodes", { codes: { list: banned.map((l) => ({ code: l.code })), join: "bare" }, as: { list: bannedAs(banned).map((g) => ({ msg: msg("ban.group", { g: { key: g } }) })), join: "bare" } }));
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
export function retariffFiles(st: State, _a: Actor, ids?: string[]): number {
  let n = 0;
  for (const s of onPage(st, ids)) {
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
export function recheckFiles(st: State, _a: Actor, ids?: string[]): number {
  let n = 0;
  papersIndexed(st, () => {
    for (const s of onPage(st, ids)) {
      if (isDone(s)) continue;
      const was = JSON.parse(JSON.stringify({ checks: s.checks, checklist: s.checklist })) as Pick<Shipment, "checks" | "checklist">;
      // only the checks: a restart never asks anyone for anything or e-mails anyone (whoever's turn it is acts)
      recheck(st, s);
      // nothing the rules say differently: the file stays exactly as it was, so nothing is written
      if (canon({ checks: s.checks, checklist: s.checklist }) === canon(was)) { s.checks = was.checks; s.checklist = was.checklist; continue; }
      n++;
    }
  });
  return n;
}

/** A company that registers with its papers works once they are on its account (policy: papersMissing). */
function needPapers(st: State, org: string) {
  const missing = papersMissing(st, org);
  const said = renderBi(msg("register.papersMissing", { org: { org }, docs: { list: missing.map((t) => ({ docType: t })), join: "bare" } }), { st });
  need(!missing.length, "papers_missing", said);
}

/** Where eBLs are off (env.ts): a bill is on paper or a sea waybill. */
/** A multimodal bill is the forwarder's, on paper, for goods in containers or packages (UCP 600 Art. 19). */
const MULTIMODAL_PAPER = renderBi(msg("actions.multimodalPaper", { bl: { docType: "BL", a: true }, swb: { docType: "SWB", a: true }, ebl: { docType: "EBL", short: true, a: true } }));
const EBL_OFF = renderBi(msg("actions.eblOff", { bl: { docType: "BL", a: true }, swb: { docType: "SWB", a: true } }));

/** The order's delivery terms as the file opens: the rule and the place the importer named, or else the place Sila
 * fills by the rule (catalog.ts openingPlace), marked so the invoice's own place or a change of carriage replaces it. */
function termsAtOpening(st: State, d: Pick<NewShipment, "incoterm" | "termsCode" | "mode" | "post">, importer: string): Pick<Shipment, "incoterm" | "termsCode" | "termsFrom" | "termsPlace"> {
  const terms = incotermOf(d.incoterm), at = terms.place ? undefined : openingPlace(d.incoterm, d.mode, d.post, st.orgs[importer]);
  if (!at) return { incoterm: d.incoterm.trim(), ...(d.termsCode ? { termsCode: d.termsCode } : {}) };
  return { incoterm: `${terms.rule} ${at.place.en}`, ...(at.locode ? { termsCode: at.locode } : {}), termsFrom: "opening", termsPlace: at.place };
}

/**
 * A presentation's reference, as every party reads it: the file's, and its number in order for a second one
 * ("BDS-26-01018", "BDS-26-01018-2"), never a random token (run C19b: "BDS-26-01018-XVVFD6D7EBK0K8PP").
 */
/**
 * A broker appointment's reference, as a deed's number reads: the year and eight characters of a random identifier, so
 * it says nothing of how many appointments Sila holds and still reads aloud like any document's number (run C23: the
 * importer's send dialog told customs "Broker appointment MDT-QHVQWKKV892YJ48D", a 16-character token where the
 * document's number goes; class of N235).
 */
function mandateId(st: State): string {
  const yy = String(new Date(now()).getUTCFullYear() % 100).padStart(2, "0"), taken = new Set(st.mandates.map((m) => m.id));
  let id = "";
  do id = `MDT-${yy}-${uid("MDT").slice(-8)}`; while (taken.has(id));
  return id;
}
function bankSetId(st: State, s: Shipment): string {
  const base = `BDS-${s.id.slice(3)}`, taken = new Set((st.bankSets ?? []).map((x) => x.id));
  let n = 1, id = base;
  while (taken.has(id)) id = `${base}-${++n}`;
  return id;
}

export function createShipment(st: State, a: Actor, d: NewShipment): string {
  let id = "";
  need(eblOn() || d.billKind !== "ebl", "ebl_off", EBL_OFF);
  const importer = d.importer ?? a.org;
  // the importer opens its own shipments, or its customs broker opens one for it under an appointment in force: the broker
  // clears in the importer's name under its authorization and may run the file for it (the owner, 17 December)
  // (a company that isn't an importer, opening a file as its own importer: the wizard's own words, ws6-01)
  need(importer !== a.org || st.orgs[a.org]?.kind === "broker" || invitesBroker(st, a), "not_importer", catalogued("refuse.importerOpens"));
  need(opensFor(st, a, importer), "client_opens",
    catalogued("refuse.clientOpens"));
  // (the broker opening it is the file's broker, under the appointment that lets it open the file)
  if (importer !== a.org) d = { ...d, broker: a.org };
  need(opensOn(st, importer, d), "client_off_sila", renderBi(msg("refuse.clientOffSila", { lc: { docType: "LC" }, ebl: { docType: "EBL" }, bl: { docType: "BL", a: true }, telex: { docType: "TELEX", a: true }, swb: { docType: "SWB", short: true, a: true } })));
  // (whether the documents go on by themselves is the importer's choice: the broker makes it only for a client off Sila)
  need(!d.autoRelease || setsSending(st, a, importer), "not_yours", catalogued("refuse.notYours.3"));
  // registering is finished once the company's papers are on its account: the importer's, and a broker's opening it
  needPapers(st, importer);
  if (importer !== a.org) needPapers(st, a.org);
  // a file goes to a broker the importer appointed (or to the broker opening it); one the importer gives it waits for
  // the broker's answer, as each shipment is the broker's to accept or decline
  const asking = !!d.broker && d.broker !== a.org && importer === a.org && engaged(st, importer, d.broker);
  need(!st.orgs[d.broker ?? d.awaitingBroker ?? ""]?.suspended, "broker_suspended", catalogued("refuse.brokerSuspended"));
  need(!d.broker || inForce(st, importer, d.broker), "broker_not_appointed",
    catalogued("refuse.brokerNotAppointed"));
  need(!d.awaitingBroker || (!d.broker && st.mandates.some((m) => m.importer === importer && m.broker === d.awaitingBroker && (m.state === "pending" || m.state === "requested"))), "not_invited",
    catalogued("refuse.notInvited"));
  // the supplier and the forwarder are companies of their kind in the importer's world, as the screens offer them (a
  // broker opening the file for its client may leave the supplier to name later: nameSupplier)
  need(importer !== a.org ? !d.exporter || nameable(st, d.exporter, "exporter") : !!d.exporter && nameable(st, d.exporter, "exporter"), "not_a_supplier", catalogued("refuse.notASupplier"));
  // a supplier named without its e-mail can't be issued an eBL in Sila's register as its shipper, the first to hold its
  // title. Paid through the banks, it presents to them in their own systems, and the opener records the bank's release
  // under its reference (policy.ts bankSettlesOutside): nothing asks it to act here
  need(!(d.billKind === "ebl" && !!d.exporter && unreachable(st, d.exporter)), "supplier_email_ebl", catalogued("refuse.supplierEblEmail"));
  need(!d.forwarder || nameable(st, d.forwarder, "forwarder"), "not_a_forwarder", catalogued("refuse.notAForwarder"));
  need(datesInOrder(d.etd, d.eta), "dates_order", catalogued("refuse.datesOrder"));
  need(datesInReach([d.etd, d.eta]), "dates_far_ahead", catalogued("refuse.datesFarAhead"));
  // what the goods are is what Kuwait's tariff says about their lines: their name, their kind, the approvals they need
  const others = d.others ?? [];
  need(!others.length || OUTSIDE_BANKS.includes(d.payment as Payment), "not_now", catalogued("refuse.notNow.6"));
  need(others.every((o) => o.codes.length && !!o.exporter && o.exporter !== d.exporter && nameable(st, o.exporter, "exporter")) && new Set(others.map((o) => o.exporter)).size === others.length,
    "not_a_supplier", catalogued("refuse.notASupplier.3"));
  // (where each one's goods are made: its own country, unless it is a GCC or Arab one, whose origin is a duty-free claim
  // the importer states, as for the first supplier)
  const madeIn = (o: { exporter: string; origin?: string }) => o.origin || st.orgs[o.exporter]?.country || d.country;
  need(others.every((o) => !!o.origin || originGroup(st.orgs[o.exporter]?.country ?? "") === "other"), "origin_needed",
    catalogued("refuse.originNeeded.2"));
  const kw = tariffLines(d.lines ?? [...(d.codes ?? []), ...others.flatMap((o) => o.codes)].map((hs) => ({ hs })));
  need(!!kw || !tariffReady(), "goods_from_tariff", catalogued("refuse.goodsFromTariff.2"));
  notProhibited(kw);
  // nor goods the law bars outright (the boycott law, the UN's goods bans): where they are made, where they are shipped
  // from, who sells them, as the importer states them opening the file (audit LW-01)
  const barred = fullBanAt([...(d.lines ?? (d.codes ?? []).map((hs) => ({ hs }))), ...others.flatMap((o) => o.codes.map((hs) => ({ hs, origin: madeIn(o) })))],
    { origin: d.country, from: d.from ?? d.locode?.slice(0, 2) ?? d.country, parties: partyCountries(st, [d.exporter, ...others.map((o) => o.exporter)]) });
  needSaid(!barred, "prohibited", () => fullBanWords(barred!));
  const goods = kw ? goodsName(kw) : { en: "", ar: "" };
  // where the goods leave from is a place of UN/LOCODE's, in the country they leave
  // (by the file's carriage: a code carriers print for a seaport is the port by sea and road, UN/LOCODE's airport by
  // air, as its documents read it: audit RL-04)
  const at = d.locode ? placeOn(d.locode, d.mode === "air") ?? undefined : undefined;
  need(!d.locode || !!at, "place_from_list", catalogued("refuse.placeFromList"));
  need(!d.locode || d.locode.slice(0, 2) === (d.from ?? d.country), "place_country", catalogued("refuse.placeCountry"));
  // the delivery terms are one of Incoterms 2020's rules; their named place, when given from the list, is one of its places
  need(!!incotermOf(d.incoterm).rule, "incoterm_rule", catalogued("refuse.incotermRule"));
  // under C and D terms the seller contracts the carriage: its forwarder is the seller's to name, on its link
  need(!d.forwarder || !sellerCarries(d.incoterm), "seller_books", catalogued("refuse.sellerBooks"));
  need(!d.termsCode || placeCheck(d.termsCode) !== null, "place_from_list", catalogued("refuse.placeFromList.2"));
  need(!d.billKind || d.mode === "sea", "not_by_sea", renderBi(msg("refuse.notBySea", { bl: { docType: "BL", a: true } })));
  // bulk on a chartered vessel travels under a charter party bill of lading, on paper (UCP 600 Art. 22)
  // one multimodal bill from origin, covering at least two modes of transport to the Kuwaiti port, the airport or the
  // border (UCP 600 Art. 19): the forwarder issues it on paper, for goods in containers or packages, not bulk
  need(!d.multimodal || (!d.bulk && (d.mode !== "sea" || (d.billKind ?? "paper") === "paper")), "multimodal_paper", MULTIMODAL_PAPER);
  // bulk on a chartered vessel goes by sea, on whatever bill the parties agreed: the charter party bill of lading, a sea
  // waybill or an eBL (UCP 600 Art. 22: a bill "however named" subject to a charter party)
  need(!d.bulk || d.mode === "sea", "bulk_sea", BULK_SEA);
  // a telex release surrenders the originals at origin: for a paper bill no bank holds title through
  need(!d.telex || (d.mode === "sea" && (d.billKind ?? "paper") === "paper" && !throughBanks(d)), "telex_banks",
    renderBi(msg("refuse.telexBanks", { telex: { docType: "TELEX" }, bl: { docType: "BL", a: true }, lc: { docType: "LC", a: true } })));
  // the post is one the goods can arrive at: a port by sea, the airport by air, and by land the border facing the
  // neighbour the truck comes from (Saudi Arabia at Nuwaiseeb and Salmi, Iraq at Abdali)
  const post = POSTS[d.post], from = d.from ?? d.country;
  // (a post Sila doesn't have is refused, as setCarriage refuses it: a file at no post reaches no desk; audit CR8-006)
  need(!d.post || (!!post && post.mode === d.mode), "post_mode", catalogued("refuse.postMode"));
  need(!post || postTakes(post, from), "post_border", catalogued("refuse.postBorder"));
  // (FAS, FOB, CFR and CIF by air or road: said by the file's checks, never refused, engine.ts "terms-carriage"; audit
  // 228 KRL-07, the owner)
  // the customs clearance left to another party, which names the brokerage (its appointment stays the importer's to
  // sign): the importer's forwarder, whatever the delivery terms; the shipping line or its agent selling door delivery,
  // by sea; or the supplier delivering under D terms through its forwarder's agent here
  const arranging = d.clearance;
  // (the broker opening the file for its client is its broker, and leaves the clearance to no one; arrangeClearance
  // reaches it too: audit HLD-004)
  need(!arranging || actsAsImporter(st, { importer }, a), "importer_arranges", catalogued("refuse.importerArranges"));
  need(!arranging || (!d.broker && !d.awaitingBroker), "has_broker", catalogued("refuse.hasBroker"));
  const arranger = arranging ? arrangerOf(st, a, arranging, { exporter: d.exporter, incoterm: d.incoterm, mode: d.mode, bulk: !!d.bulk }) : undefined;
  // where Sila charges per file (billing.ts; OD-42): the payer's free files, or the fee from its balance; short of it, the
  // file waits for a payment (the draft kept: the new file's last step offers it)
  // (or a code the owner gives, which opens this one file without its fee: the owner, 24 December 2026)
  need(!d.code?.trim() || codeOpens(d.code), "bad_code", catalogued("refuse.paymentCode"));
  const payer = payerOf(st, importer, a.org), fee = fileFee(st, payer, d.code);
  // (whoever opens the file pays for it, the importer or its broker: billing.ts payerOf, the owner, 22 December)
  needSaid(fee.kind !== "short", "payment_needed", fee.kind === "short" ? msg("billing.short", { fee: { money: fee.fee / 1000, fils: true }, balance: { money: fee.balance / 1000, fils: true } }) : msg("billing.short", { fee: { money: 0, fils: true }, balance: { money: 0, fils: true } }));
  // the server numbers files from a sequence; the demo counts its own
  id = fileRef() ?? "";
  if (!id) {
    const num = 417 + st.shipments.filter((s) => s.createdBy === a.org && s.createdAt > st.seededAt).length;
    id = `SF-26-0${num}`;
    // (taken, the next free number, never a random one: numbers rise in the order files open, which "which file came
    // first" reads when two open in one millisecond, engine.ts openedBefore)
    for (let k = num + 1; st.shipments.some((s) => s.id === id); k++) id = `SF-26-0${k}`;
  }
  // under terms leaving the insurance to the buyer, its word whether it insured the goods: yes asks its insurance document
  // with the premium, the customs value's addition; no adds nothing (the owner's decision 19; Shipment.insured)
  const buyerInsures = insuresAtChoice(d.incoterm);
  const asked = [...new Set([...(d.asked ?? []).filter((r) => !(r === BUYER_INSURANCE && buyerInsures && d.insured === false)), ...(buyerInsures && d.insured ? [BUYER_INSURANCE] : [])])]
    .filter((r) => st.rules.some((x) => x.id === r && x.optional));
  const s: Shipment = {
    id, goods, category: kw ? goodsOf(kw) : "general", mode: d.mode, origin: { country: d.country, ...(at ? { place: placeBi(at.name, at.code), locode: at.code } : {}), ...(d.from && d.from !== d.country ? { from: d.from } : {}),
      ...((d.from && d.from !== d.country && (d.freeZone || (!!d.exporter && !!st.orgs[d.exporter]?.freeZone && st.orgs[d.exporter].country === d.from)))
        // (goods made in a GCC state and leaving from it, out of a free zone there: foreign goods, audit KCF-03)
        || (GCC.includes(d.country) && (d.from ?? d.country) === d.country && (d.freeZone || (!!d.exporter && !!st.orgs[d.exporter]?.freeZone && st.orgs[d.exporter].country === d.country))) ? { freeZone: true as const } : {}) }, post: d.post,
    ...(d.etd ? { etd: d.etd } : {}), ...(d.eta ? { eta: d.eta } : {}),
    importer, exporter: d.exporter ?? "", forwarder: d.forwarder, broker: asking ? undefined : d.broker, ...(d.awaitingBroker ? { awaitingBroker: d.awaitingBroker } : {}), currency: d.currency, ...termsAtOpening(st, d, importer), payment: d.payment, ...(d.payment === "cad" ? { collection: d.collection ?? "dp" } : {}), ...(d.billKind ? { billKind: d.billKind } : {}),
    // (each further supplier's goods stand in for its invoice too, under that invoice's number: addInvoice numbers them so)
    lines: [...(d.lines ?? (d.codes?.length ? standInLines(id, goods, d.country, d.codes, d.value) : [])),
      ...others.flatMap((o, k) => standInLines(id, goods, madeIn(o), o.codes).map((l) => ({ ...l, part: k + 2 })))],
    refs: { ...(d.invoice ? { invoice: d.invoice } : {}), ...(d.mode === "sea" ? { bl: d.transportRef } : d.mode === "air" ? { awb: d.transportRef } : { cmr: d.transportRef }) },
    checklist: [], docs: [], checks: [], declaration: { state: "not_ready" }, customs: { shared: false, questions: [], notes: [], views: [] },
    events: [], createdAt: now(), createdBy: a.org,
    ...(d.autoRelease && setsSending(st, a, importer) ? { autoRelease: { by: a.person, at: now() } } : {}),
    ...(d.telex ? { originals: { how: "telex" as const } } : {}),
    // (opened once the goods had left: the deal and its payment are behind it)
    ...((d.etd && kwDay(d.etd) < kwDay(now())) || arrivalCome(d.eta, now()) ? { shippedAtOpening: true as const } : {}),
    // (the supplier named without its e-mail: its papers are in the opener's hands, who adds them for it; stage.ts dealBehind)
    ...(d.exporter && unreachable(st, d.exporter) ? { supplierOff: a.org } : {}),
    ...(d.financing && importer === a.org && financeable(d) ? { financing: { kind: d.financing, at: now(), by: a.person } } : {}),
    ...(d.bulk && d.mode === "sea" ? { bulk: true as const } : {}),
    ...(d.multimodal ? { multimodal: true as const } : {}),
    // (where a further supplier's goods leave from, as the importer said: audit 228 KCF-14)
    ...(others.some((o) => o.from) ? { shipsFrom: Object.fromEntries(others.filter((o) => o.from).map((o) => [o.exporter, o.from!])) } : {}),
    // only documents that are optional and apply to these goods stay asked for
    ...(asked.length ? { asked } : {}),
    ...(buyerInsures && d.insured !== undefined ? { insured: d.insured } : {}),
    ...(arranger ? { clearance: { by: arranger, as: arranging!.as, at: now() } } : {}),
    };
  if (kw) nameFileGoods(s, kw);
  // (an importer not on Sila: the broker opening the file does its part on it)
  if (clientOffSila(st, importer)) s.clientOff = true;
  const agent = agentAtOpening(d.mode, d.forwarder, d.forwarder ? st.orgs[d.forwarder]?.country : undefined);
  if (agent) s.agent = agent;
  // (the post's notice, which what is due before arrival keeps to: OD-74)
  const notice = postNotice(st, s.post);
  if (notice) s.postNotice = notice;
  s.checklist = buildChecklist(s, rulesAt(st));
  // (the packing list waits for the commercial invoice, which decides it, unless owed whatever it gives: repack)
  applyInvoice(st, s, [...s.checklist]);
  redue(st, s);
  if (s.asked) { s.asked = s.asked.filter((r) => s.checklist.some((i) => i.rule === r)); if (!s.asked.length) delete s.asked; }
  addEvent(s, now(), renderBi(msg("history.createShipment")), nameOf(st, a));
  // the file's appointment item holds the importer's appointment of its broker in force once the broker takes the file
  // (attachAppointment): each shipment signed for on its own file (the owner, 1 January)
  if (d.share && s.broker) shareOpened(st, s, a);
  // the broker hasn't accepted yet: the file goes to customs with it, as the importer consented now; with the clearance
  // left to another party, once the broker it names takes the file (no signature then for one the importer appointed
  // already, which would have carried the answer: the owner, 7 November)
  else if (d.share && (d.awaitingBroker || asking || arranger)) s.customs.shareOnAccept = true;
  // (asked with its broker named, or the party to name one, and said no)
  else if (!d.share && (s.broker || d.awaitingBroker || asking || arranger)) s.customs.declined = true;
  st.shipments.unshift(s);
  // (the broker opening it for its client: the file holds a copy of the appointment that lets it, at once)
  if (s.broker === a.org) attachAppointment(st, s, a.org);
  if (asking) askBroker(st, a, s, d.broker!);
  recheck(st, s);
  // each further supplier: its invoice (and what goes with it) on the file, asked of it at once, with the certificates
  // only its goods call for; the first supplier is asked for its own after
  for (const o of others) addInvoice(st, a, id, o.exporter);
  if (s.exporter) askSupplier(st, s, a);
  if (!s.exporter) addEvent(s, now(), renderBi(msg("history.createShipment.2", { importer: { org: importer } }), { st }), nameOf(st, a));
  if (s.clearance) clearanceAsked(st, s, a);
  const underCredit = s.payment === "lc" && !fabricating();
  // (paid in advance, on a file opened once the goods had shipped: paid already, nothing waits for it)
  const inAdvance = s.payment === "advance" && !fabricating() && !dealBehind(s);
  // the forwarder gets its own request for the transport document (and, by sea, the arrival notice and delivery order);
  // under a credit, once the credit is in, as the credit sets what it issues (askUnderCredit); paid in advance, once the
  // seller has the money (confirmPayment); otherwise once the seller's proforma is in (askAfterProforma)
  if (d.forwarder && !underCredit && !inAdvance && !(proformaPending(s) && !fabricating())) {
    askForwarder(st, s, a.org);
  }
  // (the file given to a broker at once: one only asked hears of it in the ask, and gets it once it accepts)
  tell(st, "file.opened", { s, by: a.org });
  audit(st, a, wsOf(st, a.org), renderBi(importer !== a.org ? msg("audit.createShipment.openedFor", { id: { code: id }, importer: { org: importer } }) : msg("audit.createShipment.opened", { id: { code: id } }), { st }));
  chargeFile(st, payer, id, now(), a.person || undefined, d.code);
  return id;
}

/**
 * The supplier's request: under a letter of credit its proforma comes first (the importer applies for the credit with
 * it); the rest is asked once the credit is in, from a bank Sila confirmed, as what it ships and presents follows the
 * credit's terms (applyCredit asks it then). Paid in advance, the proforma comes first too, with the product's own papers
 * the buyer checks before paying; the rest once the seller confirms the money reached it (confirmPayment asks it then).
 */
function askSupplier(st: State, s: Shipment, a: Actor) {
  // (named without its e-mail: its documents are added for it by whoever holds them, and nothing is sent to it)
  if (s.supplierOff) { addEvent(s, now(), renderBi(msg("history.supplierOff", { org: { org: s.exporter } }), { st }), nameOf(st, a)); return; }
  // (a further shipment under a credit already in: asked for everything as it came in, askUnderCredit)
  if (s.payment === "lc" && creditConfirmed(st, s)) return;
  const underCredit = s.payment === "lc" && !fabricating();
  const inAdvance = s.payment === "advance" && !fabricating() && !dealBehind(s);
  // by collection or on open account the proforma comes first too: the rest follows it (askAfterProforma)
  const dealFirst = proformaPending(s) && !fabricating();
  // (the order comes first: the supplier reads it, and is asked for its proforma once it accepts it)
  const ordered = orderAwaited(s);
  const said = msg("act.askSupplier.head", { ordered: { key: ordered ? "yes" : "no" }, sup: { org: s.exporter }, pro: { docType: "PROFORMA" } });
  if (underCredit) addEvent(s, now(), renderBi(msg("history.askSupplier.1", { credit: { docType: "LC" }, head: { msg: said } }), { st, s }), nameOf(st, a));
  if (inAdvance) addEvent(s, now(), renderBi(msg("history.askSupplier.2", { head: { msg: said } }), { st }), nameOf(st, a));
  if (dealFirst) addEvent(s, now(), s.payment === "cad"
    ? renderBi(msg("history.askSupplier.3", { head: { msg: said } }), { st })
    : renderBi(msg("history.askSupplier.4", { head: { msg: said } }), { st }), nameOf(st, a));
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && (!underCredit || BEFORE_PAYMENT.includes(i.type)) && (!inAdvance || BEFORE_PAYMENT.includes(i.type)) && (!dealFirst || i.type === "PROFORMA")).map((i) => i.key);
  if (!owed.length) return;
  requestOf(st, s, s.exporter, s.importer, owed);
  if (ordered) { orderSent(st, s); return; }
  tell(st, "supplier.asked", { s, keys: owed, proforma: owed.length === 1 && !!(underCredit || inAdvance || dealFirst) });
}

/**
 * By collection or on open account, the seller's proforma is in: the deal stands, so it is asked now for its shipping
 * documents, and under a collection for its collection instruction to the importer's bank, which they go with (URC 522
 * Art. 4); the importer's forwarder, under E and F terms, books the carriage now and issues its transport document.
 */
function askAfterProforma(st: State, s: Shipment) {
  const owed = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && i.type !== "PROFORMA").map((i) => i.key);
  if (owed.length && st.orgs[s.exporter]) {
    askOwner(st, s, s.exporter, owed, s.importer);
    tell(st, "supplier.askedAfterProforma", { s, keys: owed, bank: s.bank, imp: s.importer });
  }
  askForwarder(st, s);
  addEvent(s, now(), renderBi(msg(s.payment === "cad" ? "history.askAfterProforma.inCollection" : "history.askAfterProforma.in", { seller: { org: s.exporter }, proforma: { docType: "PROFORMA" } }), { st, s }), SILA);
}

/**
 * The importer names its supplier on a file its broker opened for it: the supplier is the importer's counterparty, so
 * the importer names it (from the suppliers it has shipped with, or a new one by its e-mail) and the request goes from it.
 */
export function nameSupplier(st: State, a: Actor, shipId: string, pick: string | NewParty) {
  const s = ship(st, shipId);
  need(canNameSupplier(st, a, s), "client_names_supplier", catalogued("refuse.clientNamesSupplier"));
  need(!s.exporter && !s.cancelled, "has_supplier", catalogued("refuse.hasSupplier"));
  const id = typeof pick === "string" ? (nameable(st, pick, "exporter") ? pick : undefined)
    : pick.name.trim() && pick.email.includes("@") && pick.country ? inviteOrg(st, a, pick.name.trim(), pick.country, pick.email.trim()) : undefined;
  need(id && id !== a.org, "not_a_supplier", catalogued("refuse.notASupplier"));
  need(!(s.billKind === "ebl" && unreachable(st, id)), "supplier_email_ebl", catalogued("refuse.supplierEblEmail"));
  // (a supplier the law bars dealing with: audit LW-01)
  const barred = fullBanAt(s.lines, { ...banFacts(st, s), parties: partyCountries(st, [id, ...(s.suppliers ?? [])]) });
  needSaid(!barred, "prohibited", () => fullBanWords(barred!));
  // what the supplier sends (and, with no forwarder, the transport document) is now its own
  swapParty(st, s, "", id);
  s.exporter = id;
  if (unreachable(st, id)) s.supplierOff = a.org;
  // (named without its e-mail: what it presents to the banks with its set is optional now; engine.ts optionalOn)
  offRows(st, s);
  addEvent(s, now(), renderBi(msg("history.nameSupplier.1", { id: { org: id } }), { st }), nameOf(st, a));
  askSupplier(st, s, a);
  recheck(st, s);
  tellParties(st, s, [a.org, id], msg("notice.nameSupplier.1", { file: { org: id }, fileId: { code: s.id } }), msg("notice.nameSupplier.2", { org: { org: a.org, role: true } }));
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
  | "number" | "date" | "currency" | "incoterm" | "total" | "packages" | "grossKg" | "netKg" | "vessel" | "voyage" | "flight" | "plate" | "haulier" | "seals" | "container"
  | "validUntil" | "issuedIn" | "form" | "lines" | "consignee" | "consigneeName" | "notify" | "notifyName" | "covers" | "legalised" | "originCertified" | "cmrForm" | "dutyPaid" | "entitlement" | "partial" | "holder" | "producer" | "producerName" | "agentName" | "verifyRef" | "produced" | "body"
  | "inspectedAt" | "ter" | "gcc" | "basis" | "latestShipment" | "creditBy" | "freeUntil" | "arrives" | "calls" | "creditRef" | "buyerName" | "premium" | "premiumCurrency" | "effective" | "cover" | "toleranceLess" | "availableBy" | "usanceDays" | "usanceFrom" | "availableWith" | "rules" | "presentationDays" | "tolerance" | "marks"
  | "payBank" | "payBic" | "payAccount" | "partials" | "tranship" | "transhipAt" | "shipperName" | "goodsAsPrinted" | "deliveryAt" | "consigneeAsked" | "invoiceStates" | "creditGoods" | "creditConditions" | "confirmation" | "receiptAt" | "finalAt" | "about" | "charterParty" | "afterImport"
  | "onBoard" | "boarding" | "madeOut" | "issuedAs" | "freight" | "releases" | "against" | "masterNo" | "clauses" | "vin" | "firstReg" | "titleBrand" | "drive">> & {
  /** the authority, chamber, carrier or body named on the document as its issuer */
  issuingBody?: string;
  /** the ports or places of loading and discharge: picked from UN/LOCODE's list (the codes), or as the document words them */
  pol?: string; pod?: string; polCode?: string; podCode?: string;
  /** a new version of a letter of credit: the bank's amendment number (none: it corrects the upload) */
  amendment?: string;
  /** and the amendment's date (MT707 field 30), apart from the credit's issue date (31C) */
  amendedOn?: string;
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
  need(fabricating() || !e.date || kwDay(e.date) <= kwDay(new Date(clock() + DAY).toISOString()), "dated_ahead", catalogued("refuse.datedAhead"));
  // an incoterm is one of Incoterms 2020's rules with its place
  need(!e.incoterm?.trim() || !!incotermOf(e.incoterm).rule, "incoterm_rule", catalogued("refuse.incotermRule"));
}

function applyEntered(doc: Doc, e?: Entered) {
  if (!e) return;
  enteredSound(e);
  const { issuingBody, pol, pod, polCode, podCode, amendment: _amendment, amendedOn: _amendedOn, ...rest } = e;
  for (const [k, v] of Object.entries(rest)) if (v !== undefined && v !== "") (doc as Record<string, unknown>)[k] = typeof v === "string" ? v.trim() : v;
  const bi = (x?: string) => (x?.trim() ? { en: x.trim(), ar: x.trim() } : undefined);
  if (bi(issuingBody)) doc.issuingBody = bi(issuingBody);
  if (bi(pol)) doc.pol = bi(pol);
  if (bi(pod)) doc.pod = bi(pod);
  // a port picked from UN/LOCODE's list is named as the list names it, whatever name came with it
  for (const [code, k] of [[polCode, "pol"], [podCode, "pod"]] as const) {
    if (!code) continue;
    const at = placeOn(code, (DOC_GROUPS.air as DocType[]).includes(doc.type));
    need(at !== null, "place_from_list", catalogued("refuse.placeFromList.3"));
    if (at) doc[k] = { en: at.name, ar: at.name };
    doc[k === "pol" ? "polCode" : "podCode"] = code;
  }
  // (an amount kept as it is written: to its currency's smallest unit, a fils for the dinar, so what is kept is what every
  // screen and check shows, never a tenth of a fils more; a unit price keeps its decimals; audit 228 KDR-11)
  for (const k of ["total", "premium", "afterImport"] as const) if (typeof doc[k] === "number") doc[k] = roundTo(doc.currency, doc[k]);
  if (doc.lines?.length) doc.lines = doc.lines.map((l) => (typeof l.value === "number" ? { ...l, value: roundTo(doc.currency, l.value) } : l));
  if (doc.lines?.length) {
    // what a document's lines add up to, where the sender didn't give the totals
    const sum = (k: "value" | "packages" | "grossKg" | "netKg") => Math.round(doc.lines!.reduce((n, l) => n + (Number(l[k]) || 0), 0) * 1000) / 1000;
    if (doc.total === undefined && (doc.type === "INV" || doc.type === "PROFORMA")) doc.total = sum("value");
    // (totals the form keeps unseen beside the lines, a weight certificate's, are the lines' sums: the lines are what
    // the sender confirmed, never a figure the reader took from one of them; audit t5-03)
    const kept = keptTotals(doc.type);
    for (const k of ["packages", "grossKg", "netKg"] as const) if (kept.includes(k)) doc[k] = sum(k) || undefined;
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
  const as = agentPartOf(st, s);
  // (the transport document consigns the goods to a bank: its release comes first; manual run 26)
  tell(st, "agent.asked", { s, to: s.agent, by, as, keys, arrived: hasArrived(s), heldBy: s.bankHold && !s.bankHold.released ? s.bankHold.bank : undefined });
}

/**
 * The importer or its broker asks the agent at arrival for the delivery order: the line on the file, or another agent by
 * its company and e-mail. The agent gets its own request for it (and the one asked before stops being asked).
 */
export function askForOrder(st: State, a: Actor, shipId: string, agent: string | NewParty) {
  const s = ship(st, shipId);
  need(canAskForOrder(s, a), "not_yours", renderBi(msg("refuse.notYours.4", { do: { docType: "DO" } })));
  const next = partyFor(st, agent, "carrier", s.mode, s);
  need(next && next !== a.org && (st.orgs[next].kind === "carrier" || next === s.forwarder), "no_agent", catalogued("refuse.noAgent"));
  moveAgent(st, s, next, a.org);
  addEvent(s, now(), renderBi(msg("history.askForOrder.1", { order: { docType: "DO" }, next: { org: next } }), { st, s }), nameOf(st, a));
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
  for (const i of s.checklist) if (stillToCome(i) && agentItem(st, i)) i.owner = next;
  if (old) for (const r of st.requests) if (r.shipment === s.id && r.to === old && r.state === "open") {
    r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === old);
    if (!r.keys.length) r.state = "done";
  }
  s.agent = next;
  askAgent(st, s, from, by);
}

/** The file's agent at arrival comes off it, nothing issued yet: what it issues waits for the importer's side to collect it
 *  or to ask the agent the transport document names (askForOrder), and the old agent's link stops asking for it. */
function agentOff(st: State, s: Shipment) {
  const old = s.agent;
  s.agent = undefined;
  for (const i of s.checklist) if (stillToCome(i) && agentItem(st, i)) i.owner = ownerOf("agent", s);
  if (old) for (const r of st.requests) if (r.shipment === s.id && r.to === old && r.state === "open") { r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === old); if (!r.keys.length) r.state = "done"; }
}

/** The documents that carry the goods' sailing: their sender gives the departure and the expected arrival. */

/** The transport document's port of loading is where the goods leave from, where the file didn't know it yet: the
 * country they leave from is the port's (a seller in one country shipping from another's port). A new country changes
 * what the file needs: foreign goods leaving from another GCC country entered the customs union there (M-ENTRY-GCC). */
function loadedAt(st: State, s: Shipment, pol?: Bi, code?: string) {
  if (!pol?.en.trim()) return;
  // a GCC port other than where the file says the goods leave from: whether they were cleared there, kept in a free zone
  // or a warehouse, or only transhipped is asked of the importer's side, never assumed from the port (audit KRC-07: a
  // Chinese supplier was asked for a UAE declaration of goods only transhipped at Jebel Ali; KDT-04: on a file that named
  // its place, nothing was asked at all)
  const cc = code?.slice(0, 2).toUpperCase();
  if (cc && GCC.includes(cc) && cc !== s.origin.country && (s.origin.from ?? s.origin.country) !== cc) {
    if (s.origin.stop?.cc !== cc) {
      s.origin = { ...s.origin, stop: { cc, place: placeInArabic(pol, code) } };
      addEvent(s, now(), renderBi(msg("history.loadedAt.stop", { pol: { text: pol } })), SILA);
      // (an earlier answer for another port no longer stands: what it brought in goes)
      const moved = recarry(st, s);
      for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.loadedAt.3", { label: { name: it.label } })), SILA);
      if (moved.added.length || moved.dropped.length) requestsFollow(st, s, s.importer, moved);
    }
    return;
  }
  if (s.origin.place) return;
  s.origin.place = placeInArabic(pol, code);
  const was = s.origin.from;
  if (code) {
    s.origin.locode = code;
    const cc = code.slice(0, 2).toUpperCase();
    if (cc === s.origin.country) delete s.origin.from; else s.origin.from = cc;
  }
  // (a free zone was said of the country the file named: loaded in another, it doesn't hold)
  if (s.origin.from !== was) delete s.origin.freeZone;
  addEvent(s, now(), renderBi(msg("history.loadedAt.1", { pol: { text: pol } })), SILA);
  if (s.origin.from === was) return;
  const moved = recarry(st, s);
  for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.loadedAt.2", { label: { name: it.label } })), SILA);
  for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.loadedAt.3", { label: { name: it.label } })), SILA);
  if (moved.added.length || moved.dropped.length) requestsFollow(st, s, s.importer, moved);
}

export function submitDocument(st: State, a: Actor, shipId: string, key: string, file?: DocFile, via: "member" | "link" = "member", confirmed?: Confirmed, entered?: Entered) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", catalogued("refuse.noItem"));
  // a declared file still takes what customs or an agency asks for on the declaration (an answer to its question), what
  // its owner still owes (the delivery order a declaration approved before it was filed against), and the banks' side:
  // a document a bank refused, one only the credit calls for, the credit's amendments (UCP 600, Art. 4, 10, 16)
  if (it.question || (isClosed(s) && (isOpen(it) || (it.type === "LC" && onBanksSide(s, a.org))))) need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  else stillOpen(s);
  // filed in the customs system: the documents it was filed with stay as they are on Sila (the owner, DOC-001)
  need(it.question || !filedInCustoms(s) || !changesDeclaration(st, s, it), "filed", catalogued("refuse.filed"));
  const changesIt = !it.question && changesDeclaration(st, s, it);
  // (the goods' codes as the file reads them before this document: an invoice may change them, audit CR12-009)
  const codesWere = it.type === "INV" && s.codes ? goodsLines(st, s).map((l) => l.hs).join() : undefined;
  const open = needNone(submitBlockers(st, s, a, it));
  // (what was back with its sender, and why, before this document: what it sends back is told at once, below)
  const backBefore = new Map(s.checklist.map((i) => [i.key, i.state === "needs_correction" ? i.reason?.en ?? "" : undefined]));
  // (whether the supplier had answered the order, before this document's own event reads as its acting on the file)
  const answered = !!orderOf(s);
  // by collection or on open account, the seller's proforma is what the rest waits for
  const dealPending = proformaPending(s);
  // a bank sends into its exchange space while it is open
  need(st.orgs[a.org]?.kind !== "bank" || !!bankSpace(st, s, a.org), "space_closed", catalogued("refuse.spaceClosed"));
  // the real product takes a document only with what it says: at least its own number (and with its file, which the
  // server's command route asks of every call: routes/api.ts, audit 228 KDT-06)
  need(fabricating() || entered?.number?.trim(), "no_number", catalogued("refuse.noNumber"));
  formStated(formType(s, it.type), entered, codesAt(st, s, it.type, it.part), a.org === s.exporter, s.payment, !!s.bulk);
  lawStated(st, s, it.type, entered, a.org === s.exporter);
  // (the file's forwarder says whose transport document it sends, its own house bill or the carrier's: the form's own
  // rule, held however it is sent; audit t3-08)
  need(fabricating() || a.org !== s.forwarder || !CARRIAGE_TYPES.includes(formType(s, it.type)) || !!entered?.issuedAs, "incomplete", catalogued("docFields.whoseBill"));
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
    catalogued("refuse.noArrival"));
  // a paper bill states how many originals were issued (UCP 600 Art. 20(a)(iv)): one to nine
  const issued = confirmed?.originals?.issued;
  need(issued === undefined || (Number.isInteger(issued) && issued >= 1 && issued <= 9), "bad_originals", catalogued("refuse.badOriginals"));
  // the transport document's sailing moves every deadline on the file
  if (confirmed?.dates && (confirmed.dates.etd !== s.etd || (confirmed.dates.eta && confirmed.dates.eta !== s.eta))) {
    const was = s.eta;
    s.etd = confirmed.dates.etd; if (confirmed.dates.eta) s.eta = confirmed.dates.eta;
    redue(st, s);
    agenciesOnArrival(st, s, was);
  }
  // the bill of lading lists the containers, each to be returned empty after collection
  if (confirmed?.containers !== undefined) s.refs.container = listIn(containerList(confirmed.containers), "en", { and: false }) || undefined;
  // the bill of lading names the carrier's agent at the arrival port, who sends the arrival notice and the delivery order
  // (it replaces the line, asked for the delivery order until its agent was known)
  if (confirmed?.agent) { const ag = partyFor(st, confirmed.agent, "carrier", s.mode, s); if (ag && (!s.agent || (s.agent === s.line && ag !== s.line))) moveAgent(st, s, ag, s.importer, a.org); }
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
  // a certificate of analysis for other batches than the one already on the row (one per batch): it joins that one,
  // never replaces it. Both stay on the file, count for their batches and go to the bank (the owner, OD-57; M149)
  const batchesOf = (d?: Doc) => (d?.covers?.batches ?? []).map((x) => x.trim()).filter(Boolean);
  const joins = type === "COA" && !!prev && prev.source !== "papers" && batchesOf(prev).length > 0 && batchesOf(doc).length > 0 && !batchesOf(doc).some((x) => batchesOf(prev).includes(x));
  if (joins) { if (!s.docs.includes(prev!.id)) s.docs.push(prev!.id); }
  else if (prev && prev.source !== "papers") { doc.version = prev.version + 1; doc.supersedes = prev.id; }
  // a credit's bank sending a new version states whether it amends the credit (its number) or corrects the upload
  const amends = type === "LC" && !!prev && st.orgs[a.org]?.kind === "bank" && !!entered?.amendment?.trim();
  // a credit its bank took up the documents under and released them is used: nothing of it is amended or corrected after
  need(!(type === "LC" && prev && s.bankSettled), "credit_used", catalogued("refuse.creditUsed"));
  // a new version that changes what the credit says is an amendment, whoever calls it a correction: the credit's terms
  // stand until the beneficiary accepts it (UCP 600, Art. 10(a)-(c))
  if (type === "LC" && prev && !amends && fromBank(st, prev.id)) {
    const was = creditDoc(st, s) ?? prev;
    // (partial shipments too: field 43P is a term of the credit, B1)
    const terms = (d: Doc) => JSON.stringify([d.total, d.currency?.trim().toUpperCase(), d.validUntil?.slice(0, 10), d.latestShipment?.slice(0, 10), d.tolerance ?? 0, d.toleranceLess ?? 0, d.presentationDays, [...(d.calls ?? [])].sort(), d.partials ?? "", d.invoiceStates ?? ""]);
    // (the very credit already on the file, its same file, says nothing new: what changes is only how it was keyed in, its
    // record corrected; run C18, the weight certificate its 46A called for left off and put back)
    const same = !!file?.sha256 && file.sha256 === was.fingerprint;
    need(same || terms(doc) === terms(was), "terms_changed", catalogued("refuse.termsChanged"));
  }
  // one amendment at a time: each is accepted or rejected on its own before the next (UCP 600, Art. 10(c), (e))
  // (the same amendment sent again while it waits is the bank correcting its own upload to match its paper, as any sender
  // corrects its own: the one sent stays on the record, and the beneficiary answers the corrected one; the owner, 31
  // October. Only a new amendment changes the credit, UCP 600 Art. 10)
  const reamends = amends && prev?.amendment?.state === "pending" && prev.amendment.no.trim().toUpperCase() === entered!.amendment!.trim().toUpperCase();
  needSaid(!amends || reamends || prev?.amendment?.state !== "pending", "amendment_open", msg("refuse.amendmentOpen", { no: { code: prev?.amendment?.no ?? "" }, next: { key: "yes" } }));
  // an amendment its bank issued binds the bank until the beneficiary answers it (UCP 600, Art. 10(b)): no upload
  // without its number replaces it while it waits (D438, run L1: a correction sent then superseded amendment 1, and the
  // beneficiary was never asked)
  needSaid(type !== "LC" || amends || prev?.amendment?.state !== "pending", "amendment_open", msg("refuse.amendmentOpen", { no: { code: prev?.amendment?.no ?? "" }, next: { key: "no" } }));
  // (the amendment's date is its own; the credit's issue date stays as issued: an amendment never reissues it, audit t4-07)
  if (amends) { doc.amendment = { no: entered!.amendment!.trim(), state: "pending", ...(entered!.amendedOn ? { on: entered!.amendedOn } : {}) }; if (prev?.date) doc.date = prev.date; it.amendAsked = undefined; it.amendDeclined = undefined; }
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  // the very file already in, sent again with nothing in it changed, isn't a corrected version: a correction changes the
  // file or what is entered from it (W5: the same invoice sent twice made a third version, every party told of it)
  need(!(prev && file?.sha256 && prev.fingerprint === file.sha256 && sameEntries(prev, doc)), "same_version",
    catalogued("refuse.sameVersion"));
  st.docs[doc.id] = doc;
  it.doc = doc.id;
  it.state = "checked";
  endCorrection(it);
  // the corrected paper bill, issued against the earlier set sent back: its own originals travel as the first set did
  if (type === "BL" && s.originalsBack?.sent) {
    const back = s.originalsBack.to;
    delete s.originalsBack; delete s.originalsSent;
    // (the corrected bill's originals come to the importer afresh)
    if (s.originals?.receivedAt && s.originals.how !== "bank") { const { receivedAt: _, ...rest } = s.originals; s.originals = rest; }
    addEvent(s, now(), renderBi(msg("history.submitDocument.1", { bill: { docType: "BL" }, back: { org: back } }), { st, s }), nameOf(st, a));
  }
  // the bill is uploaded as the line issued it: a draft started in Sila before, never issued, goes
  if (isBill(it.type) && s.bl && !s.bl.doc) delete s.bl;
  // the proforma names the delivery terms' place before any invoice does (run C11)
  if (type === "PROFORMA") termsPlaceFromInvoice(st, s);
  // the supplier's invoice fills in what the importer didn't have when it opened the file
  // (a partial shipment's goods are the part of the invoice its packing list lists: they come in with whichever is last)
  if (type === "INV" || (type === "PL" && inParts(st, s))) {
    // the invoice's number is the file's from now on: the document governs, over a number the importer gave at opening
    // (often the proforma's) and over an earlier invoice it corrects
    // (the file's own invoice, not a copy customs or a party asked for beside it)
    if (type === "INV" && !it.part && !it.question && !isAsk(it) && doc.number) s.refs.invoice = doc.number;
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
    redue(st, s);
  }
  // the transport document's numbers find the file (customs looks it up by them); a corrected one's replace its own
  // (the delivery order's too: a corrected one replaces the number it was sent back for, run I, 10 November: the importer's
  // key facts kept the first, a delivery order issued for another file)
  // (a document's own number is the file's from the document on, over a number given at opening, often the booking's: the
  // document governs; what several documents carry, the vessel or the container, stays the first one's unless corrected)
  const ref = (k: "bl" | "awb" | "cmr" | "do" | "plate" | "flight" | "vessel" | "voyage" | "container", v?: string) => {
    // (a further lorry's consignment note is that lorry's: the file keeps the first one's number, audit 228 KRL-06)
    const own = (k === "bl" || k === "awb" || k === "cmr" || k === "do") && !it.question && !isAsk(it) && !it.also;
    if (v?.trim() && (own || !s.refs[k] || s.refs[k] === (prev ? (k === "bl" || k === "awb" || k === "cmr" || k === "do" ? prev.number : prev[k]) : undefined))) s.refs[k] = v.trim();
  };
  if (type === "DO") ref("do", doc.number);
  if (LADING_DOCS.includes(type)) ref("bl", doc.number);
  if (type === "AWB") ref("awb", doc.number);
  if (CONSIGNMENT_NOTES.includes(type)) ref("cmr", doc.number);
  if (CARRIAGE_TYPES.includes(type)) { ref("plate", doc.plate); ref("flight", doc.flight); ref("vessel", doc.vessel); ref("voyage", doc.voyage); ref("container", doc.container); }
  // goods consigned to a bank wait for its release; the forwarder bills its freight once they are loaded
  if (CARRIAGE_TYPES.includes(type)) { holdFor(st, s, doc.consignee); askFreight(st, s); }
  // the carrier's own bill, which the forwarder in Kuwait passes on: the carrier's agent at arrival issues the delivery
  // order against it, never the forwarder, which Sila took for the agent as the file opened (agentAtOpening); the order
  // is the importer's side's to collect until the importer or its broker asks that agent for it (askForOrder). Carriers'
  // practice: the order is issued by the agent of whoever issued the bill surrendered (audit t3-08)
  if (CARRIAGE_TYPES.includes(type) && doc.issuedAs === "line" && a.org === s.forwarder && s.agent === s.forwarder) agentOff(st, s);
  // a credit the bank uploaded itself: that bank is the file's
  if (type === "LC" && st.orgs[a.org]?.kind === "bank" && s.payment === "lc") s.bank ??= a.org;
  // a paper bill of lading: its originals travel through the banks when they are paid through them, else by courier or,
  // as the importer agreed with the supplier at opening, surrendered at origin; its sender states how many were issued.
  // A sea waybill, as the parties agreed, has none
  // (a paper bill of lading, or by road the multimodal bill from origin: a document of title, issued in originals)
  // (a bill the importer's own carrier issued to it, under EXW, is in its hands as it sends it: Incoterms 2020 EXW B6)
  if (issuesOriginals(type, s)) {
    // (and the bill of a supplier named without its e-mail, whoever sends it, the carrier or forwarder that issued it
    // included: the supplier's papers, the originals among them, are with whoever named it; originals.ts originalsOwed)
    const how = originalsHow(s), held = ((importerSeat(s, a.org) && !doc.addedFor) || supplierUnasked(s)) && how === "courier";
    s.originals = { how, ...(issued ? { issued } : {}), ...(held ? { receivedAt: now() } : {}) };
  }
  // a waybill carries no title: one naming the importer as consignee lets the goods go to it whatever the banks hold
  // (URC 522, Art. 10(a)): kept on the file for the sale's parties and banks, like a telex release
  if (WAYBILLS.includes(type) && throughBanks(s) && !!doc.consignee && doc.consignee === s.importer)
    goneAhead(st, s, a, "consigned", [flagSaid("consigned_to_buyer", msg("refuse.consignedToBuyer", { doc: { docType: type }, imp: { org: s.importer } }), { st, s })], type);
  if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
  // a bank's paper, or one only the credit calls for, is the sale's and its banks': marked so, and with its kind
  const banks = BANK_DOCS.includes(type) || type === "BOE" || it.addedBy === "credit" ? "banks" as const : undefined;
  if (forOwner) addEvent(s, doc.at, renderBi(msg("history.submitDocument.2", { type: { docType: type }, owner: { org: it.owner }, org: { org: a.org } }), { st, s }), nameOf(st, a), banks, type);
  // (an amendment to the credit says so in its own event below, not as a resubmission)
  // (a document asked for by its name, under no kind of its own: by that name, never "Other document"; ws5-03)
  else if (!doc.amendment) addEvent(s, doc.at, renderBi(doc.version > 1 ? msg("history.submitDocument.resubmitted", { type: { docType: type }, version: { code: String(doc.version) } })
    : type === "OTHER" && it.label ? msg("history.submitDocument.submittedNamed", { type: { name: it.label } }) : msg("history.submitDocument.submitted", { type: { docType: type } }), { st, s }), nameOf(st, a), banks, type);
  // (sending before the credit is in is the seller's and its buyer's matter: kept with the banks' steps)
  // an invoice dated after the day it is sent in Sila: off the banks, flagged for its sender and kept with the file
  // (under a credit, UCP 600 Art. 14 settles what its examiner does with it; OD-75)
  const postDated = type === "INV" && !throughBanks(s) && !!entered?.date && kwDay(entered.date) > kwDay(now())
    ? [flag("dated_after_sent", catalogued("block.datedAfterSent"))] : [];
  goneAhead(st, s, a, `submit:${type}`, [...open.filter((x) => x.code !== "before_credit" && x.code !== "before_payment" && x.code !== "asks_open"), ...postDated], type);
  goneAhead(st, s, a, "credit:early", open.filter((x) => x.code === "before_credit"), type);
  goneAhead(st, s, a, "payment:early", open.filter((x) => x.code === "before_payment"), type);
  // the bank issued its credit before what it asked the importer for was in: between them
  goneAhead(st, s, a, "credit:asks", open.filter((x) => x.code === "asks_open"), type);
  recheck(st, s);
  // the credit's documents go on the seller's list, due by the last day to present
  applyCredit(st, s);
  // an amendment is the beneficiary's to accept or reject (the credit stands as before until it does)
  if (doc.amendment?.state === "pending") {
    const k = creditOf(st, s);
    addEvent(s, now(), reamends
      ? renderBi(msg("history.submitDocument.amendFixed", { org: { org: a.org }, no: { code: String(doc.amendment.no) }, credit: { docType: "LC", short: true }, ref: { code: k?.ref ?? doc.number ?? "" }, exporter: { org: s.exporter } }), { st, s })
      : renderBi(msg("history.submitDocument.amendIn", { no: { code: String(doc.amendment.no) }, credit: { docType: "LC", short: true }, ref: { code: k?.ref ?? doc.number ?? "" }, org: { org: a.org }, exporter: { org: s.exporter } }), { st, s }), SILA, "banks");
    if (creditAskedOf(st, s)) tell(st, "credit.amendmentIn", { s, by: a.org, no: doc.amendment.no, ref: k?.ref ?? doc.number ?? "", corrected: !!reamends });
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
    if (q && q.state === "open" && (importerSeat(s, a.org) || (a.org === s.broker && canShare(st, a, s)) || passedTo) && st.orgs[asker]) {
      s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [asker], docs: [doc.id] }];
    }
    answerWith(st, s, doc.id);
  }
  // goods the broker never classified: its confirmation of the codes covered the goods as they were (CR12-009)
  if (codesWere !== undefined && goodsLines(st, s).map((l) => l.hs).join() !== codesWere) delete s.codes;
  // a document the approved declaration is made from, sent after the approval: back to draft (DOC-001); a new version of
  // one customs reviewed the file with: to review again (DOC-002)
  if (s.declaration.state === "approved" && changesIt) declarationChanged(st, s);
  else if (changesIt && doc.version > 1) reviewLapsed(st, s);
  // a new version of a document an agency reads (its certificates, the invoice and the packing list): that agency's
  // "checked" mark comes off, and the file is to check again on its desk (audit AG-03)
  if (doc.version > 1) for (const [o, side] of Object.entries(s.agencies ?? {})) if (side.checked && st.orgs[o] && [...(agencyScope(st.orgs[o])?.reads ?? []), "INV", "PL"].includes(type)) delete side.checked;
  // a document the prepared declaration is made from, sent again: the broker checks the sheet against it before approving
  else if (s.declaration.state === "draft" && s.broker && a.org !== s.broker && doc.version > 1 && !doc.asker && usersOf(st, s, type).includes(s.broker) && st.orgs[s.broker])
    tell(st, "declaration.sourceResent", { s, broker: s.broker, type });
  // asked by the importer's bank: the importer's upload is its answer, and goes to that bank as it is sent
  if (it.askedBy && importerSeat(s, a.org) && st.orgs[it.askedBy]) {
    const space = bankSpace(st, s, it.askedBy);
    s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [it.askedBy], docs: [doc.id], ...(space?.until ? { until: space.until } : {}) }];
    tell(st, "bank.askAnswered", { s, bank: it.askedBy, by: a.org, type });
  }
  // the proforma in, by collection or on open account: the seller is asked for the rest now
  if (type === "PROFORMA" && dealPending && !proformaPending(s)) askAfterProforma(st, s);
  // the goods shipped before it came (a transport document is in, bank.ts proformaPending): the deal stands, and what the
  // seller and the importer's forwarder owe is asked now, no proforma told as received
  else if (dealPending && !proformaPending(s)) {
    askOwner(st, s, s.exporter, s.checklist.filter((i) => i.owner === s.exporter && isOpen(i) && i.type !== "PROFORMA").map((i) => i.key), s.importer);
    askForwarder(st, s);
  }
  // the supplier's invoice in, on open account or by collection: its proforma is no longer asked (engine.ts wanted), and
  // the requests follow
  if (type === "INV" && (s.payment === "open" || s.payment === "cad")) {
    const moved = repay(st, s);
    for (const x of moved.dropped) addEvent(s, now(), renderBi(msg("history.correctDetails.3", { label: { name: x.label } })), SILA);
    if (moved.dropped.length || moved.added.length) requestsFollow(st, s, s.importer, moved);
  }
  // paid in advance: the importer's transfer confirmation goes to the seller it paid, which traces the payment with it
  // and confirms here once the money is in its account
  // (a further supplier's transfer, to that supplier under its own deal: audit SCN-007)
  const paidTo = type === "SETTLE" ? dealSeller(s, it) : s.exporter;
  if (type === "SETTLE" && s.payment === "advance" && importerSeat(s, a.org) && advancePending(s, paidTo) && st.orgs[paidTo])
    tell(st, "advance.transferSent", { s, to: paidTo, by: a.org, number: doc.number ? ` ${doc.number}` : "", off: s.checks.some((c) => c.key === (paidTo === s.exporter ? "transfer" : `transfer-${it.part}`) && c.state !== "pass") });
  // the owner's request closes once everything on it is in, whoever added the last of it (and any other request on
  // the file, by whatever command, after it: closeAnswered)
  const req = st.requests.find((r) => r.shipment === s.id && r.to === it.owner && r.state === "open");
  if (req && !req.until && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return x && !isOpen(x); })) req.state = "done";
  const failed = s.checklist.find((i) => i.key === key)?.state === "needs_correction";
  if (!failed) shareOwn(st, a, s, doc.id);
  // a credit its bank issued is the importer's to check against its application, not to review and send on
  if (type === "LC" && st.orgs[a.org]?.kind === "bank") {
    // (the importer hears it from the act table: credit.issue, credit.amend)
  } else {
    // back for correction, it is with its sender; sent on automatically, the day's e-mail tells it; kept for the
    // importer to send, it is the importer's to review and send on
    const why = it.reason ? fragment(msg("act.submitDocument.1", { reason: { text: it.reason, noun: true } })) : b("", "");
    // (what Sila found may run to several sentences: the notice ends as each of them does)
    // (a document Sila doesn't know by its kind, by the name it was asked by)
    const what = type === "OTHER" ? it.label : docOn(s, type);
    // (a new version of one the importer had: what it changed, in one line)
    const corrected = !!prev && prev.source !== "papers" && doc.version > 1 && !failed;
    const changed = corrected ? versionChanges(prev!, doc, s.mode) : undefined;
    // a document another company asked for is that company's: it hears it is in, and the importer only where it asked or
    // sent it itself (engine.ts isAsk)
    // (its asker hears it is in from the act table: send.<row>)
    // (and whoever its sender shared it with as it sent it, the first version only: shareAsk)
    if (!failed && isAsk(it) && it.sharedWith?.length && doc.version === 1) tellShared(st, s, a.org, it, it.sharedWith);
    // (the importer as its asker or its sender: shared with it, it hears that instead, tellShared)
    const importers = !isAsk(it) || it.asker === s.importer || it.owner === s.importer;
    // (the Arabic verb agrees with the document's name: "قُدّمت شهادة المنشأ", "قُدّم إذن التسليم")
    const fem = arFem(what.ar);
    if (importers && failed) tellImporterOf(st, s, a, msg("notice.submitDocument.7", { what: { name: what }, file: { code: s.id } }),
      renderBi(msg("act.backForCorrection", { back: { org: s.checklist.find((i) => i.key === key)?.owner ?? a.org }, why: { text: { en: noStop(why.en), ar: noStop(why.ar) } }, fem: { key: fem ? "yes" : "no" } }), { st }), "update");
    // (an ask's document goes on to nobody)
    // a corrected version replacing one the importer had: said as a correction, with what it changed (the owner, 7 Nov)
    else if (importers && corrected) tellImporterOf(st, s, a, msg("notice.submitDocument.fixed", { what: { name: what }, file: { code: s.id } }),
      changed ? msg("notice.submitDocument.12", { by: { org: a.org }, changed: { msg: changed } }) : msg("notice.submitDocument.13", { by: { org: a.org } }), "update", `send.${key}`);
    else if (importers && s.autoRelease && !isAsk(it)) tellImporterOf(st, s, a, msg("notice.submitDocument.in", { what: { name: what }, file: { code: s.id } }),
      renderBi(msg("act.submitDocument.2", { fem: { key: fem ? "yes" : "no" }, by: { org: a.org } }), { st, s }), undefined, `send.${key}`);
    else if (importers) tellImporterOf(st, s, a, msg("notice.submitDocument.in", { what: { name: what }, file: { code: s.id } }), msg("notice.addDocument.1", { org: { org: a.org } }), "received", `send.${key}`);
  }
  tellMisaligned(st, s, a, backBefore, failed ? key : undefined);
  tellBrokerIfReady(st, s);
  // the supplier's first document takes the order on, when it hadn't answered it
  if (a.org === s.exporter && it.owner === s.exporter && !answered) {
    s.order = { org: a.org, answer: "accepted", at: now(), by: a.person, sent: true };
    addEvent(s, now(), renderBi(msg("history.submitDocument.3", { actor: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
  }
  // (the seller's own documents on a file paid through banks: its standing consent to Sila presenting them, recorded once
  // in the file's history; OD-13)
  if (a.org === s.exporter && it.owner === s.exporter) consentToPresent(st, s, a);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.submitDocument.1", { type: { docType: type }, id: { code: `${s.id}` } }), { st, s }));
}

/**
 * The documents this one shows no longer agree with the file, back with their senders: each sender, the importer and the
 * file's broker hear it at once (workflow/events.ts documents.backForCorrection). `told`: the row whose going back the
 * importer heard of already, the document just sent.
 */
function tellMisaligned(st: State, s: Shipment, a: Actor, before: Map<string, string | undefined>, told?: string) {
  const rows = s.checklist.filter((i) => i.doc && i.state === "needs_correction" && !i.returnedBy && before.get(i.key) !== (i.reason?.en ?? ""));
  if (!rows.length) return;
  // (each said as a document sent back to its sender, with what the checks found: notice.returnItem.3)
  tell(st, "documents.backForCorrection", { s, by: a.org, told, rows: rows.map((i) => ({ key: i.key, owner: i.owner, type: i.type,
    brokerSees: !!s.broker && seesDoc(st, s, s.broker, i.doc!), reason: i.reason ?? b("", "") })) });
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
/** What surrendering an eBL for delivery needs, whatever platform its carrier is on (audit CR5-004): no amendment
 * open, the holder entitled to the goods, and a bank only against documents it honoured, never for a collection. */
function surrenderable(st: State, s: Shipment, doc: Doc & { ebl: NonNullable<Doc["ebl"]> }, a: Actor) {
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.2"));
  // (the chain of an eBL that came from another platform was endorsed there and is that platform's and its carrier's to
  // check: Sila reads entitlement from the steps it holds)
  if (!doc.ebl.steps.some((x) => x.kind === "received" && !!x.platform))
    need(entitledHolder(doc.ebl, doc.consignee), "not_entitled", catalogued("refuse.notEntitled"));
  need(takesDelivery(st, s, a.org) || s.payment !== "lc", "not_honoured", catalogued("refuse.notHonoured"));
  need(takesDelivery(st, s, a.org), "collecting_bank", catalogued("refuse.collectingBank"));
}

export function surrenderEbl(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  need(holdsEbl(doc, a), "not_holder", catalogued("refuse.notHolder"));
  need(doc.ebl.state === "active", "ebl_not_active", catalogued("refuse.eblNotActive"));
  // asked to be amended, it is with its issuer until reissued (as for passing it on)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.2"));
  need(entitledHolder(doc.ebl, doc.consignee), "not_entitled", catalogued("refuse.notEntitled"));
  need(takesDelivery(st, s, a.org) || s.payment !== "lc", "not_honoured", catalogued("refuse.notHonoured"));
  need(takesDelivery(st, s, a.org), "collecting_bank", catalogued("refuse.collectingBank"));
  if (doc.ebl.dcsa?.api) return askSurrender(st, a, shipId, docId, "delivery");
  // to the carrier's agent at the port of discharge once it is on Sila; else to the line that issued it, which has its
  // agent release the goods (the demo has its own agent)
  const to = !s.agent && fabricating() ? AGENT : surrenderee(st, s, doc.ebl);
  need(to, "no_agent", renderBi(msg("refuse.noAgent.2", { bl: { docType: "BL" } })));
  askBack(st, s, a, doc as Doc & { ebl: Ebl }, "delivery", to);
}

/** The title holder asks the line for paper originals instead (MLETR change of medium): the line answers. */
export function eblToPaper(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  need(holdsEbl(doc, a), "not_holder", catalogued("refuse.notHolder.2"));
  need(doc.ebl.state === "active", "ebl_not_active", catalogued("refuse.eblNotActive"));
  // (no move of title while an amendment is asked: the eBL is with its issuer until reissued, audit CR5-005)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.3"));
  if (doc.ebl.dcsa?.api) return askSurrender(st, a, shipId, docId, "paper");
  const to = surrenderee(st, s, doc.ebl, "paper");
  need(to, "no_carrier", catalogued("refuse.noCarrier"));
  askBack(st, s, a, doc as Doc & { ebl: Ebl }, "paper", to);
}

/** The holder's request, to the line or its agent: the eBL waits for the answer, its holder unchanged meanwhile. */
function askBack(st: State, s: Shipment, a: Actor, doc: Doc & { ebl: Ebl }, why: "delivery" | "paper", to: string) {
  const t = now(), paper = why === "paper";
  doc.ebl.state = "surrendering";
  doc.ebl.ask = { why, to, by: a.org, at: t };
  doc.ebl.steps.push({ at: t, kind: paper ? "paper" : "surrendered", by: a.org, to, code: paper ? "AREQ" : "SREQ", person: a.person });
  const what = paper ? renderBi(msg("act.askBack.1", { them: { org: to } }), { st })
    : fragment(msg("act.askBack.2", { them: { org: to } }), { st });
  addEvent(s, t, what, nameOf(st, a));
  // (asked back for delivery, its holder and the parties hear it from the act table: ebl.accept, ebl.surrender)
  if (paper) tell(st, "ebl.paperAsked", { s, to, holder: a.org });
  if (paper) tellParties(st, s, [a.org, to], fileTitled(s, msg("title.ebl.paperAsked")), msg("notice.askBack.1", { them: { org: to } }));
  audit(st, a, wsOf(st, a.org), paper ? renderBi(msg("audit.askBack.1", { them: { org: to }, id: { code: `${s.id}` } }), { st }) : renderBi(msg("audit.askBack.2", { id: { code: `${s.id}` }, them: { org: to } }), { st }));
}

/** The file runs on a paper bill from here: its originals, issued to the eBL's last holder, travel as a paper bill's do,
 * and the delivery order is issued against one handed in. */
function onPaper(s: Shipment, holder: string) {
  s.billKind = "paper";
  s.originals = { how: throughBanks(s) && !importerSeat(s, holder) ? "bank" : "courier" };
}

/**
 * The line or its agent answers the holder: a surrender accepted (the eBL is handed in, the delivery order follows) or
 * refused (back with the holder); paper originals issued (the eBL ends, the file runs on the paper bill) or refused (it
 * stays electronic). The decision is theirs; a refusal says why.
 */
export function answerSurrender(st: State, a: Actor, shipId: string, docId: string, accepted: boolean, reason = "") {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl && doc.shipment === s.id, "no_ebl", catalogued("refuse.noEbl"));
  const ask = doc.ebl.ask;
  need(doc.ebl.state === "surrendering" && ask, "not_asked", catalogued("refuse.notAsked"));
  needSaid(canAnswerSurrender(st, a, doc), "not_yours", msg("refuse.askedOf", { to: { org: ask.to } }), { st });
  const why = reason.trim().slice(0, 500);
  need(accepted || why, "no_reason", catalogued("refuse.noReason"));
  const t = now(), holder = ask.by, paper = ask.why === "paper";
  delete doc.ebl.ask;
  doc.ebl.steps.push({ at: t, kind: paper ? "paper" : "surrendered", by: a.org, to: holder, code: accepted ? "SURR" : "SREJ", person: a.person, ...(why ? { note: why } : {}) });
  if (!accepted) {
    doc.ebl.state = "active";
    const what = paper ? fragment(msg("act.answerSurrender.1", { by: { org: a.org }, why: { code: `${why}` } }), { st }) : fragment(msg("act.answerSurrender.2", { by: { org: a.org }, why: { code: `${why}` } }), { st });
    addEvent(s, t, what, nameOf(st, a));
    tell(st, "ebl.surrenderRefused", { s, holder, title: paper ? fileTitled(s, msg("title.ebl.paperRefused")) : fileTitled(s, msg("title.ebl.surrenderRefused")), why: `${why}` });
    audit(st, a, wsOf(st, a.org), what);
    return;
  }
  if (paper) {
    doc.ebl.state = "paper";
    onPaper(s, holder);
    const what = renderBi(msg("history.answerSurrender.paper", { by: { org: a.org, role: true }, them: { org: holder } }), { st });
    addEvent(s, t, what, nameOf(st, a));
    const switched = fileTitled(s, msg("title.ebl.toPaper"));
    // (the holder hears it as its own: the originals come to it)
    tellParties(st, s, [a.org, holder], switched, what);
    tell(st, "ebl.switchedToPaper", { s, holder, title: switched, by: a.org });
    audit(st, a, wsOf(st, a.org), what);
    return;
  }
  doc.ebl.state = "surrendered";
  doc.ebl.holder = a.org;
  addEvent(s, t, renderBi(msg("history.surrenderAnswered.accepted", { carrier: { org: a.org } }), { st }), nameOf(st, a));
  // the agent, on its link or its account, issues the delivery order on it
  askAgent(st, s, holder);
  // (the parties hear it from the act table: ebl.accept)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.answerSurrender.1", { id: { code: `${s.id}` } })));
}

// ------------------------------------------------------------------ eBLs between platforms (DCSA PINT)

/**
 * The holder sends the eBL to a party on another eBL platform. It is on its way until that platform's signed answer:
 * received, and the eBL is held there; refused, and it is back with the holder. Sila signs the transfer.
 */
export function sendEblAway(st: State, a: Actor, shipId: string, docId: string, to: OtherPlatformParty) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  // (no move of title while an amendment is asked: the eBL is with its issuer until reissued, audit CR5-005)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.3"));
  need(canSendEblAway(st, a, doc), "not_holder", catalogued("refuse.notHolder.3"));
  need(doc.shipment === s.id, "not_on_file", catalogued("refuse.notOnFile"));
  need(to.name.trim() && to.platform.trim() && to.code.trim(), "no_party", catalogued("refuse.noParty.2"));
  const t = now();
  const party: OtherPlatformParty = { name: to.name.trim(), platform: to.platform.trim().toUpperCase(), code: to.code.trim(), codeList: to.codeList.trim() || to.platform.trim().toUpperCase(), ...(to.codeListName?.trim() ? { codeListName: to.codeListName.trim() } : {}) };
  doc.ebl.state = "transferring";
  doc.ebl.dcsa = { ...doc.ebl.dcsa, td: doc.ebl.dcsa?.td ?? "", to: party, purpose: "transfer" };
  doc.ebl.steps.push({ at: t, kind: "transferred", by: a.org, to: a.org, platform: party.platform, party: party.name, person: a.person });
  addEvent(s, t, renderBi(msg("history.sendEblAway.1", { name: { code: `${party.name}` }, platform: { code: `${party.platform}` } })), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendEblAway.1", { id: { code: `${s.id}` }, name: { code: `${party.name}` }, platform: { code: `${party.platform}` } })));
}

/**
 * The holder of an eBL from another platform surrenders it for delivery to its carrier, on the carrier's own platform
 * (DCSA PINT, SURRENDER_FOR_DELIVERY): the carrier there decides, and its agent releases the goods.
 */
export function surrenderElsewhere(st: State, a: Actor, shipId: string, docId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  const carrier = doc?.ebl?.dcsa?.carrier;
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  // (no move of title while an amendment is asked: the eBL is with its issuer until reissued, audit CR5-005)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.3"));
  need(carrier, "no_carrier", catalogued("refuse.noCarrier.2"));
  need(canSendEblAway(st, a, doc), "not_holder", catalogued("refuse.notHolder.3"));
  need(doc.shipment === s.id, "not_on_file", catalogued("refuse.notOnFile"));
  surrenderable(st, s, doc as Doc & { ebl: NonNullable<Doc["ebl"]> }, a);
  const t = now();
  doc.ebl.state = "transferring";
  doc.ebl.dcsa = { ...doc.ebl.dcsa!, to: carrier, purpose: "surrender" };
  doc.ebl.steps.push({ at: t, kind: "surrendered", by: a.org, to: a.org, platform: carrier.platform, party: carrier.name, person: a.person });
  addEvent(s, t, renderBi(msg("history.surrenderElsewhere.1", { name: { code: `${carrier.name}` }, platform: { code: `${carrier.platform}` } })), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.surrenderElsewhere.1", { id: { code: `${s.id}` }, name: { code: `${carrier.name}` }, platform: { code: `${carrier.platform}` } })));
}

/** Why another platform didn't take an eBL, in words, from its answer (DCSA's response codes, or Sila's own). */
export const refusalOf = (code: string) => msg("ebl.refusal", { code: { key: code } });
export const refusal = (code: string): Bi => fragment(refusalOf(code));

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
    addEvent(s, t, received
      ? surrender ? renderBi(msg("history.eblAnswered.surrendered", { name: { code: to?.name ?? "" }, platform: { code: to?.platform ?? "" } })) : renderBi(msg("history.eblAnswered.received", { name: { code: to?.name ?? "" }, platform: { code: to?.platform ?? "" } }))
      : renderBi(msg("history.eblAnswered.refused", { platform: { code: to?.platform ?? "" }, why: { msg: refusalOf(code) } })), SILA);
    tellParties(st, s, OPERATOR, received
      ? surrender ? fileTitled(s, msg("title.eblAnswered.surrendered", { name: { code: to?.name ?? "" } })) : fileTitled(s, msg("title.eblAnswered.held", { platform: { code: to?.platform ?? "" } }))
      : fileTitled(s, msg("title.eblAnswered.refused", { platform: { code: to?.platform ?? "" } })), received ? renderBi(msg("act.onPlatform", { platform: { code: to?.platform ?? "" } })) : msg("notice.eblAnswered.1", { why: { msg: refusalOf(code) } }));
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
  need(doc?.ebl?.dcsa?.api && doc.shipment === s.id, "not_from_carrier", catalogued("refuse.notFromCarrier"));
  need(canSendEblAway(st, a, doc), "not_holder", catalogued("refuse.notHolder.3"));
  const t = now();
  doc.ebl.state = "surrendering";
  doc.ebl.dcsa = { ...doc.ebl.dcsa, asked: why };
  doc.ebl.steps.push({ at: t, kind: why === "paper" ? "paper" : "surrendered", by: a.org, to: doc.ebl.carrier, code: why === "paper" ? "AREQ" : "SREQ", person: a.person });
  addEvent(s, t, why === "paper" ? renderBi(msg("ebl.eblStepWords.11", { to: { org: doc.ebl.carrier } }), { st }) : renderBi(msg("history.askSurrender.2", { carrier: { org: doc.ebl.carrier } }), { st }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg(why === "paper" ? "audit.askSurrender.paper" : "audit.askSurrender.delivery", { carrier: { org: doc.ebl.carrier }, id: { code: s.id } }), { st }));
}

// ------------------------------------------------------------------ corrections
// (the owner, 24 December 2026: a record another body's decision stands on, recorded wrong, is put right by whoever
// recorded it, with its reason kept in the history; audit round 3, property 11)
function corrected(st: State, s: Shipment, a: Actor, what: NonNullable<Shipment["corrections"]>[number]["what"], why: string, from?: string, to?: string) {
  s.corrections = [...(s.corrections ?? []), { what, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), at: now(), by: a.person, why }];
  addEvent(s, now(), renderBi(msg("history.corrected", { what: { key: what }, from: { code: from ?? "" }, to: { code: to ?? "" }, why: { code: why }, said: { key: why ? "yes" : "no" } }), { st }), nameOf(st, a));
  tellParties(st, s, a.org, renderBi(msg("title.corrected", { what: { key: what }, file: { code: s.id } }), { st }), renderBi(msg("history.corrected", { what: { key: what }, from: { code: from ?? "" }, to: { code: to ?? "" }, why: { code: why }, said: { key: why ? "yes" : "no" } }), { st }), "update");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.corrected", { what: { key: what }, id: { code: s.id } }), { st }));
}
const reasonOf = (why: string) => { const r = why.trim().slice(0, 500); need(r, "no_reason", catalogued("refuse.noReason")); return r; };

/** The brokerage corrects the filing number it recorded: mistyped, or keyed onto the wrong file (which frees it for the
 * file it belongs to). Never a number another live file carries. */
export function correctFiling(st: State, a: Actor, shipId: string, typed: string, why: string) {
  const s = ship(st, shipId);
  need(canCorrectFiling(st, s, a), "not_yours", catalogued("refuse.notYours.8"));
  const no = latinDigits(typed).trim().toUpperCase(), r = reasonOf(why), was = s.declaration.tempNo!;
  need(/^[A-Z0-9][A-Z0-9/.-]{2,39}$/.test(no), "bad_number", catalogued("block.badNumber"));
  need(paperNumber(no) !== paperNumber(was), "same_number", catalogued("refuse.sameNumber"));
  const other = st.shipments.find((o) => o.id !== s.id && !o.cancelled && !!o.declaration.tempNo && paperNumber(o.declaration.tempNo) === paperNumber(no));
  needSaid(!other, "number_used", msg("decl.numberUsed", { no: { code: no }, on: { key: other && (other.broker === a.org || other.importer === s.importer) ? "file" : "other" }, id: { code: other?.id ?? "" } }));
  s.declaration = { ...s.declaration, tempNo: no };
  corrected(st, s, a, "filing", r, was, no);
  tell(st, "customs.filingCorrected", { s, from: was, to: no, why: r });
}

/**
 * A licensed broker of the brokerage withdraws its approval of a declaration not yet filed, with its reason: the
 * declaration goes back to draft, to approve again, and its documents may be sent back for correction meanwhile (the
 * owner's decision on audit 228 KCF-09). Everyone on the file reads who did it, when and why.
 */
export function withdrawApproval(st: State, a: Actor, shipId: string, why: string) {
  const s = ship(st, shipId);
  need(canWithdrawApproval(st, s, a), "not_yours", catalogued("refuse.notYours.8"));
  const r = reasonOf(why);
  const { approvedBy: _a, approvedAt: _b, rates: _c, ...rest } = s.declaration;
  s.declaration = { ...rest, state: "draft" };
  corrected(st, s, a, "approval", r);
  recheck(st, s);
}

/**
 * The broker records that the customs system cancelled the declaration, in any mode (a land declaration filed ahead of
 * goods that didn't arrive within its window, Customs Instruction 24/2026, or any other): the declaration goes back to
 * preparation, made from the file as it stands, for the broker to approve and file again; the broker stays appointed.
 * No reason is asked: what counts is that the broker can close it (the owner, 31 December; audit 228 KWF-09).
 */
export function recordLapse(st: State, a: Actor, shipId: string, why = "") {
  const s = ship(st, shipId);
  need(canRecordLapse(st, s, a), "not_yours", catalogued("refuse.notYours.8"));
  const r = why.trim().slice(0, 500), was = s.declaration.tempNo!;
  const { approvedBy: _a, approvedAt: _b, tempNo: _c, filedAt: _d, registeredOn: _e, rates: _f, ...rest } = s.declaration;
  s.declaration = { ...rest, state: "draft" };
  delete s.lapseWarned;
  corrected(st, s, a, "lapsed", r, was, undefined);
  recheck(st, s);
}

/** The company that recorded customs' release corrects its reference or its day, or takes it off, recorded by mistake. */
export function correctRelease(st: State, a: Actor, shipId: string, d: { ref?: string; on?: string; off?: boolean }, why: string) {
  const s = ship(st, shipId);
  need(canCorrectRelease(st, s, a), "not_yours", catalogued("refuse.notYours.8"));
  const r = reasonOf(why), rel = s.declaration.release!;
  if (d.off) {
    const { release: _gone, ...rest } = s.declaration;
    s.declaration = { ...rest, ...(s.declaration.state === "released" ? { state: "filed" as const } : {}) };
    corrected(st, s, a, "release", r, rel.ref ?? kwDay(rel.on), undefined);
    recheck(st, s);
    return;
  }
  const ref = d.ref?.trim().toUpperCase(), t = now();
  need(!ref || /^[A-Z0-9][A-Z0-9/.-]{2,39}$/.test(ref), "bad_ref", catalogued("refuse.badRef"));
  need(!d.on || kwDay(d.on) <= kwDay(t), "future", catalogued("refuse.future"));
  needSaid(onOrAfterFiling(s, d.on), "before_filing", msg("refuse.releaseBeforeFiling"));
  const next = { ...rel, ...(ref ? { ref } : {}), ...(d.on ? { on: kwDay(d.on) } : {}) };
  need(next.ref !== rel.ref || next.on !== rel.on, "same_number", catalogued("refuse.sameNumber"));
  s.declaration = { ...s.declaration, release: next };
  corrected(st, s, a, "release", r, [rel.ref, kwDay(rel.on)].filter(Boolean).join(" "), [next.ref, kwDay(next.on)].filter(Boolean).join(" "));
}

/** The company that sent the originals corrects the courier or its tracking number. */
export function correctCourier(st: State, a: Actor, shipId: string, courier: string, ref: string, why: string) {
  const s = ship(st, shipId);
  need(canCorrectCourier(st, s, a), "not_yours", catalogued("refuse.notYours.11"));
  const r = reasonOf(why), c = courier.trim().slice(0, 80), n = ref.trim().slice(0, 80);
  need(c || n, "no_courier", catalogued("refuse.noCourier"));
  const rec = s.originalsSentBy?.[a.org] ?? s.originalsSent!, said = (x: { courier?: string; ref?: string }) => [x.courier, x.ref].filter(Boolean).join(" "), was = said(rec);
  const next = { ...rec, ...(c ? { courier: c } : {}), ...(n ? { ref: n } : {}) };
  need(said(next) !== was, "same_number", catalogued("refuse.sameNumber"));
  if (s.originalsSentBy?.[a.org]) s.originalsSentBy = { ...s.originalsSentBy, [a.org]: next };
  else s.originalsSent = next;
  corrected(st, s, a, "courier", r, was, said(next));
}

/** The seller takes back its confirmation that the advance reached it, given in error, before the goods ship: the file
 * waits for the payment again. */
export function withdrawAdvance(st: State, a: Actor, shipId: string, why: string) {
  const s = ship(st, shipId);
  need(canWithdrawAdvance(st, s, a), "not_now", catalogued("refuse.notNow.22"));
  const r = reasonOf(why), was = s.advanceReceived!.on;
  delete s.advanceReceived;
  corrected(st, s, a, "advance", r, kwDay(was), undefined);
  recheck(st, s);
}

/** The company that cancelled a file by mistake restores it: its parties, documents and requests as they were. */
/** A file with no declaration and nothing done on it for this many months Sila closes, its parties told; its importer's
 * side restores it, else it is deleted IDLE_GRACE_DAYS after (audit 228 KBS-10; the owner: 3 months, no law setting a
 * period and Law 20/2014 Arts. 32 and 35 keeping data only for its purpose). */
export const IDLE_MONTHS = 3;
export const IDLE_GRACE_DAYS = 30;
/** The files of a page Sila closes for nothing done on them (IDLE_MONTHS); how many. */
export function closeIdleFiles(st: State, a: Actor, ids?: string[]): number {
  const before = new Date(now());
  before.setUTCMonth(before.getUTCMonth() - IDLE_MONTHS);
  let n = 0;
  for (const s of onPage(st, ids)) {
    if (!closesIdle(s, before.toISOString())) continue;
    closeFile(st, s, a, renderBi(msg("plan.idle", { n: { n: IDLE_MONTHS }, days: { n: IDLE_GRACE_DAYS } })));
    s.cancelled!.idle = true;
    n++;
  }
  return n;
}

/**
 * A broker named for a file by the party the clearance was left to, that hasn't registered on Sila within
 * PERIODS.brokerRegisterWorkingDays working days: the file waits for it no more, and that party is told and names
 * another (decision 9, 1 January). Sila's scheduled job, a page of files at a time.
 */
export function lapseNamedBrokers(st: State, a: Actor, ids?: string[]): number {
  let n = 0;
  for (const s of onPage(st, ids)) {
    if (!namedBrokerLapses(st, s, kwDay(now()), (at) => workingDaysAfter(kwDay(at), PERIODS.brokerRegisterWorkingDays))) continue;
    const named = clearanceNaming(s)!, left = clearanceOf(s)!;
    delete s.awaitingBroker; delete s.brokerAskedAt; delete s.clearance!.named;
    addEvent(s, now(), renderBi(msg("history.brokerUnregistered", { broker: { org: named.broker }, n: { n: PERIODS.brokerRegisterWorkingDays }, arranger: { org: left.by } }), { st }), SILA);
    tell(st, "broker.unregistered", { s, broker: named.broker, arranger: left.by, days: PERIODS.brokerRegisterWorkingDays });
    n++;
  }
  return n;
}

export function restoreCancelled(st: State, a: Actor, shipId: string, why: string) {
  const s = ship(st, shipId);
  need(canRestoreFile(st, s, a), "not_yours", catalogued("refuse.notYours.8"));
  const r = reasonOf(why), was = s.cancelled!;
  for (const q of st.requests) if (q.shipment === s.id && (was.reopen ?? []).includes(q.id)) q.state = "open";
  delete s.cancelled;
  corrected(st, s, a, "restore", r, undefined, undefined);
  for (const o of sharing(st, s)) recheck(st, o);
  recheck(st, s);
}

/** The carrier discharges at another port of the same mode after loading (its bill amended, or the line's notice): the
 * importer's side records it, before the declaration, and the file follows the goods to that post. */
export function changeDischarge(st: State, a: Actor, shipId: string, post: string, why: string) {
  const s = ship(st, shipId);
  need(canChangeDischarge(st, s, a), "not_now", catalogued("refuse.notNow.22"));
  const r = reasonOf(why), at = POSTS[post], from = s.origin.from ?? s.origin.country;
  need(!!at && at.mode === s.mode, "post_mode", catalogued("refuse.postMode"));
  need(postTakes(at, from), "post_border", catalogued("refuse.postBorder"));
  need(post !== s.post, "same_number", catalogued("refuse.sameNumber"));
  const was = s.post;
  s.post = post;
  corrected(st, s, a, "discharge", r, POSTS[was]?.name.en ?? was, at.name.en);
  recheck(st, s);
}

/**
 * The holder records that the carrier accepted, in its own system, the surrender it asked there, under the carrier's
 * reference: Sila holds no connection that brings the carrier's answer, so the one that surrendered it records it, as the
 * importer records its bank's release (audit R3-1-019). The decision is the carrier's; Sila keeps its reference.
 */
export function recordSurrenderAccepted(st: State, a: Actor, shipId: string, docId: string, ref: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  const doc = st.docs[docId];
  need(doc?.ebl && doc.shipment === s.id, "no_ebl", catalogued("refuse.noEbl"));
  need(canRecordSurrenderAccepted(st, a, doc), "not_now", catalogued("refuse.notNow.26"));
  const theirs = ref.trim().slice(0, 80);
  need(theirs, "no_ref", catalogued("refuse.noRef.4"));
  const carrier = doc.ebl.carrier;
  surrenderAnswered(st, a, docId, true, theirs);
  addEvent(s, now(), renderBi(msg("history.recordSurrenderAccepted", { imp: { org: a.org }, carrier: { org: carrier }, ref: { code: theirs } }), { st }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.recordSurrenderAccepted", { carrier: { org: carrier }, id: { code: s.id }, ref: { code: theirs } }), { st }));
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
    addEvent(s, t, accepted ? (paper ? renderBi(msg("history.surrenderAnswered.paper", { carrier: { org: carrier } }), { st }) : renderBi(msg("history.surrenderAnswered.accepted", { carrier: { org: carrier } }), { st }))
      : renderBi(msg("history.surrenderAnswered.1", { c: { org: carrier }, holder: { org: holder } }), { st }), c);
    tellParties(st, s, carrier, accepted ? fileTitled(s, msg("title.ebl.surrenderAccepted")) : fileTitled(s, msg("title.ebl.surrenderRefused")), comment?.trim() ? b(comment.trim(), comment.trim()) : c, "ebl");
  }
}

export type ReceivedEbl = {
  number: string; holder: string; platform: string; td: string; toOrder: boolean; issuedAt: string;
  carrier: { name: string; code?: string; provider?: CarrierProvider };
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
    ebl: { carrier: carrier.id, form: r.toOrder ? "to_order" : "straight", state: "active", holder: r.holder, platform, steps: [step], dcsa } };
  if (s) attachTo(st, s, st.docs[id]);
  tell(st, "ebl.placed", { holder: r.holder, number: `${r.number}`, carrier: carrier.id, file: s?.id });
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
    if (s) addEvent(s, t, renderBi(msg("history.receiveEbl.1", { platform: { code: `${r.platform}` }, holder: { org: r.holder } }), { st }), SILA);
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
  return placeEbl(st, { ...r, carrier: { name: carrier.name.en }, platform: "", history: [] }, carrier, step, SILA, { td: r.td, shipper: r.shipper, api: true, ...dated(r) });
}

function attachTo(st: State, s: Shipment, doc: Doc) {
  doc.shipment = s.id;
  // a bill "to order" that names no consignee is to the shipper's order: the file's supplier, when it is the shipper
  if (doc.ebl?.form === "to_order" && !doc.consignee && namedAs(st.orgs[s.exporter], doc.ebl.dcsa?.shipper)) doc.consignee = s.exporter;
  const it = blItemOf(s);
  if (it && isOpen(it)) { it.doc = doc.id; it.state = "checked"; endCorrection(it); }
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
  addEvent(s, now(), renderBi(doc.ebl?.platform ? msg("history.attachTo.from", { number: { code: doc.number ?? "" }, platform: { text: doc.ebl.platform } }) : msg("history.attachTo.elsewhere", { number: { code: doc.number ?? "" } })), SILA);
  recheck(st, s);
}

/** The holder attaches a received eBL to its shipment file. */
export function attachEbl(st: State, a: Actor, docId: string, shipId: string) {
  const s = ship(st, shipId);
  const doc = st.docs[docId];
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  need(!doc.shipment, "already_attached", catalogued("refuse.alreadyAttached"));
  need(holdsEbl(doc, a), "not_holder", catalogued("refuse.notHolder.4"));
  need([s.importer, s.exporter, s.broker].includes(a.org), "not_on_file", catalogued("refuse.notOnFile.2"));
  attachTo(st, s, doc);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.attachEbl.1", { number: { code: `${doc.number}` }, id: { code: `${s.id}` } })));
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
  need(it, "no_bill", renderBi(msg("refuse.noBill", { bl: { docType: "BL", a: true } })));
  needSaid(ownsBill(s, a), "not_yours", msg("refuse.bill.othersToArrange", { bill: { docType: billType(s) } }), { s });
  needSaid(isOpen(it), "already_in", () => msg("decl.alreadyIn", { doc: { row: it.key } }), { s });
  const id = partyFor(st, line, "carrier", s.mode, s);
  need(id, "no_line", catalogued("refuse.noLine"));
  s.line = id;
  it.owner = id;
  // the line delivers the goods through its agent at the port, a company in Kuwait on the Ports Authority's list of
  // shipping agents, which issues the delivery order against the endorsed bill (KPA, shipping agents; the lines' Kuwait
  // import pages). A line in Kuwait is that agent: it is asked for the order too, on the same request, until the bill
  // names another (and the importer or its broker can ask another: askForOrder). A line abroad issues none: the order
  // waits for the agent its bill names, or the one the importer or its broker asks (run C1, N7: Pearl Gulf Line, in
  // Dubai, was asked for it), as a forwarder abroad doesn't act as the agent either (correctDetails)
  const order = s.mode === "sea" && !s.agent && isHome(st.orgs[id]?.country);
  if (order) { s.agent = id; for (const i of s.checklist) if (stillToCome(i) && agentItem(st, i)) i.owner = id; }
  closeRequest(st, s, a.org);
  requestOf(st, s, id, a.org, s.checklist.filter((i) => i.owner === id && isOpen(i)).map((i) => i.key));
  // an eBL the line issues in Sila; a paper bill or a sea waybill it sends as it issued it (its e-mail asks it to send
  // the documents: "Open the transport document" asked it to open one it hadn't sent, 9 November)
  const ebl = s.billKind === "ebl";
  tell(st, "line.asked", { s, to: id, by: a.org, ebl: !!ebl, order: order ? (hasArrived(s) ? "now" : "later") : "none", asks: ebl ? [] : s.checklist.filter((i) => i.owner === id && isOpen(i)).map((i) => i.key) });
  addEvent(s, now(), renderBi(msg("history.askLine.1", { id: { org: id }, act: { key: ebl ? "issue" : "send" }, billOn: { docType: billType(s) } }), { st, s }), nameOf(st, a));
  tellParties(st, s, [a.org, id], ebl ? fileTitled(s, msg("title.askLine.1", { billOn: { docType: billType(s) }, id: { org: id } }))
    : fileTitled(s, msg("title.askLine.2", { billOn: { name: billOn(s) }, id: { org: id } })), msg("notice.askLine.2", { org: { org: a.org } }));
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
  need(!s.handedTo?.some((h) => h.from === a.org), "already_handed", catalogued("refuse.alreadyHanded"));
  need(st.people[a.person]?.org === a.org && canHandOver(st, s, a), "not_yours", catalogued("refuse.notYours.5"));
  const id = typeof to === "string" ? (handTargets(st, s, a).includes(to) ? to : undefined)
    : to.name.trim() && to.email.trim() ? inviteOrg(st, a, to.name.trim(), to.country, to.email.trim(), "forwarder") : undefined;
  need(id && id !== a.org && !onImporterSide(s, id), "no_company", catalogued("refuse.noCompany"));
  const own = s.checklist.filter((i) => i.owner === a.org && handable(s, i) && stillToCome(i));
  const chosen = keys ? [...new Set(keys)] : undefined;
  need(!chosen || (chosen.length > 0 && chosen.every((k) => own.some((i) => i.key === k))), "not_handable", catalogued("refuse.notHandable"));
  (s.handedTo ??= []).push({ from: a.org, to: id!, ...(chosen ? { keys: chosen } : {}), at: now(), by: a.person });
  // what the party was asked for so far goes on the company's request (one asked by none yet, all it owes now)
  const mine = st.requests.filter((r) => r.shipment === s.id && r.to === a.org);
  const asked = new Set(mine.flatMap((r) => r.keys));
  const sent = s.checklist.filter((i) => stillToCome(i) && sendsFor(s, { org: id!, person: "" }, i) && !heldBack(st, s, i) && (!mine.length || asked.has(i.key))).map((i) => i.key);
  requestOf(st, s, id!, a.org, sent);
  // (none asked yet: told what they wait for, never "0 documents to send", manual run E2)
  const wait = heldOn(st, s, id!);
  if (sent.length) askHanded(st, s, a.org, id!, sent);
  else tell(st, "handOver.held", { s, from: a.org, to: id!, wait });
  addEvent(s, now(), chosen ? renderBi(msg("history.handOver.some", { from: { org: a.org, role: true }, count: { n: chosen.length }, them: { org: id!, role: true } }), { st, s })
    : renderBi(msg("history.handOver.all", { from: { org: a.org, role: true }, them: { org: id!, role: true } }), { st, s }), nameOf(st, a));
  tellParties(st, s, [a.org, id!], msg("notice.handOver.3", { them: { org: id!, role: true }, from: { org: a.org }, file: { code: s.id } }), renderBi(msg("act.handOver.line", { some: { key: chosen ? "yes" : "no" }, docs: { text: chosen ? { en: String(chosen.length), ar: countOf("document", chosen.length, "obj").ar } : b("", "") }, from: { org: a.org } }), { st }));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.handOver.1", { id: { code: `${s.id}` }, them: { org: id! } }), { st }));
}

/** The payment rows again once the supplier is named with or without its e-mail: what it presents to the banks with its
 * set is asked, or optional (engine.ts optionalOn); the requests follow. */
function offRows(st: State, s: Shipment) {
  const moved = repay(st, s);
  for (const x of moved.dropped) addEvent(s, now(), renderBi(msg("history.correctDetails.3", { label: { name: x.label } })), SILA);
  if (moved.dropped.length || moved.added.length) requestsFollow(st, s, s.importer, moved);
}

/** A company another handed its documents to is asked for those it sends for it, as it gives them over (handOver). */
function askHanded(st: State, s: Shipment, from: string, to: string, keys: string[]) {
  tell(st, "handOver.asked", { s, from, to, keys });
}

/** The party takes its documents back from the company it handed them to: it sends the rest itself. */
export function takeBack(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const h = s.handedTo?.find((x) => x.from === a.org);
  need(takesBack(st, s, a) && h, "not_handed", catalogued("refuse.notHanded"));
  s.handedTo = s.handedTo!.filter((x) => x !== h);
  if (!s.handedTo.length) delete s.handedTo;
  // the company's request keeps what is its own to send, or another party's it still sends for
  for (const r of st.requests) if (r.shipment === s.id && r.to === h!.to && r.state === "open") {
    r.keys = r.keys.filter((k) => { const i = s.checklist.find((x) => x.key === k); return !!i && owedBy(s, h!.to, i); });
    if (!r.keys.length) { r.state = "done"; r.takenBack = now(); }
  }
  tell(st, "handOver.takenBack", { s, from: a.org, to: h!.to });
  addEvent(s, now(), renderBi(msg("history.takeBack.1", { from: { org: a.org, role: true }, to: { org: h!.to } }), { st, s }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.takeBack.1", { id: { code: `${s.id}` } })));
}

/**
 * Under C and D terms the supplier books the transport: from its link it names its forwarder, which sends the transport
 * document from its own request. A forwarder already known by its e-mail is the same company.
 */
export function nameForwarder(st: State, a: Actor, shipId: string, fwd: string | NewParty) {
  const s = ship(st, shipId);
  // (under E and F terms the buyer contracts the carriage and names its forwarder: said so, with who, to the supplier
  // asking; Incoterms 2020 B4, audit 228 KRL-07)
  needSaid(a.org !== s.exporter || sellerCarries(s.incoterm), "buyer_carries", msg("refuse.buyerNamesForwarder", { terms: { text: termsWords(s) }, buyer: { org: s.importer } }), { st, s });
  need(canNameForwarder(s, a), "not_yours", catalogued("refuse.notYours.6"));
  const id = typeof fwd === "string" ? (nameable(st, fwd, "forwarder") ? fwd : undefined)
    : fwd.name.trim() && fwd.email.trim() ? inviteOrg(st, a, fwd.name.trim(), fwd.country, fwd.email.trim(), "forwarder") : undefined;
  need(id && id !== a.org, "no_forwarder", catalogued("refuse.noForwarder"));
  s.forwarder = id;
  // what a forwarder sends follows it: the transport document
  for (const i of s.checklist) {
    const kind = st.rules.find((r) => r.id === i.rule)?.owner;
    if (stillToCome(i) && i.owner === a.org && kind === "forwarder") i.owner = ownerOf(kind, s);
  }
  // the supplier's link stops asking for it; the forwarder gets its own
  for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.state === "open") r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === a.org);
  // (its freight invoice follows the loading, as for the first forwarder: askFreight; manual run M4 F42, the second
  // forwarder asked for 3 documents where the first was asked for 1)
  const keys = askedNow(st, s, id).map((i) => i.key);
  if (keys.length) {
    requestOf(st, s, id, a.org, keys);
    tell(st, "documents.asked", { s, to: id, by: a.org, keys });
  }
  addEvent(s, now(), renderBi(msg("history.nameForwarder.1", { id: { org: id } }), { st }), nameOf(st, a));
  tellParties(st, s, [a.org, id], msg("notice.nameForwarder.2", { file: { org: id }, fileId: { code: s.id } }), msg("notice.askLine.2", { org: { org: a.org } }));
}

/**
 * A paper bill or a sea waybill is uploaded as the line or forwarder issued it in its own system: one made in Sila
 * can't carry the carrier's authority. An eBL is the one bill issued in Sila, by the line or the forwarder (its house
 * bill), between companies Sila has verified, and its title passes on Sila's register.
 */
export const UPLOAD_ONLY = renderBi(msg("actions.n1", { d: { docType: "SWB" } }));

/** The line or forwarder starts the eBL in Sila: from Sila's form, pre-filled from the file. */
export function startBl(st: State, a: Actor, shipId: string, source: BlForm["source"]) {
  const s = ship(st, shipId);
  const it = blItemOf(s);
  need(it, "no_bill", renderBi(msg("refuse.noBill", { bl: { docType: "BL", a: true } })));
  needSaid(ownsBill(s, a), "not_yours", msg("refuse.bill.othersToIssue", { bill: { docType: billType(s) } }), { s });
  need(s.billKind === "ebl", "upload_only", UPLOAD_ONLY);
  need(issuesEbl(st, a), "not_carrier", catalogued("refuse.notCarrier"));
  if (s.bl) return;
  s.bl = blDraft(st, s, a.org, source);
  addEvent(s, now(), renderBi(msg("history.startBl.1", { billOn: { docType: billType(s) } }), { s }), nameOf(st, a));
}

/** What the issuer edits on a draft bill: the rest (who issues it, its state, its history) is the rules'. */
export const BL_EDITABLE = ["number", "vessel", "voyage", "pol", "polCode", "pod", "onBoard", "eta", "containers", "shared", "goods", "marks", "freight", "originals", "consignee", "toOrder", "notify", "booking", "terms", "receipt", "delivery"] as const;
export const blEdits = (f: BlForm): Partial<BlForm> => Object.fromEntries(BL_EDITABLE.filter((k) => f[k] !== undefined).map((k) => [k, f[k]]));

/** The issuer saves the draft (or the amendment). */
export function saveBl(st: State, a: Actor, shipId: string, patch: Partial<BlForm>) {
  const s = ship(st, shipId);
  needSaid(s.bl, "no_bill", msg("refuse.bill.notStarted", { bill: { docType: billType(s) } }), { s });
  need(issuesTheBill(s, a), "not_issuer", catalogued("refuse.notIssuer"));
  need(billDraftOpen(s), "bill_locked", catalogued("refuse.billLocked"));
  const { number, vessel, voyage, onBoard, eta, containers, shared, goods, marks, freight, originals, consignee, toOrder, notify: to, booking, terms, receipt, delivery } = patch;
  need(originals === undefined || (Number.isInteger(originals) && originals >= 1 && originals <= 9), "bad_originals", catalogued("refuse.badOriginals"));
  // (against the arrival the bill already has when this change gives none: audit CR12-008)
  need(datesInOrder(onBoard ?? s.bl.onBoard, eta ?? s.bl.eta), "arrives_before_loading", catalogued("refuse.arrivesBeforeLoading"));
  // consigned to the importer, to the shipper's own order (under any terms: the seller keeps control until it endorses
  // it on), or to the order of the bank a credit or collection goes through, as the parties instructed (a bank only with
  // its agreement, URC 522, Art. 10(a)); notify the importer or its broker
  need(consignee === undefined || consignee === s.importer || consignee === creditBank(st, s) || consignee === s.exporter, "bad_consignee",
    catalogued("refuse.badConsignee"));
  // a bill to the shipper's order is to order: it reaches the importer only by endorsement
  need((consignee ?? s.bl.consignee) !== s.exporter || (toOrder ?? s.bl.toOrder), "shipper_to_order", catalogued("refuse.shipperToOrder"));
  // amending a bill already issued: its consignee, and whether it is to order, stay as issued (title passes as it was
  // issued, and the eBL's record keeps both)
  need(!s.bl.doc || ((consignee === undefined || consignee === s.bl.consignee) && (toOrder === undefined || toOrder === s.bl.toOrder)), "title_fixed",
    catalogued("refuse.titleFixed"));
  need(to === undefined || importerSeat(s, to) || to === s.broker, "bad_notify", catalogued("refuse.badNotify"));
  let { pol, polCode } = patch;
  // the port of loading picked from UN/LOCODE's list is named as the list names it; the port of discharge is a post
  if (polCode) {
    const at = placeOn(polCode, false);
    need(at !== null, "place_from_list", catalogued("refuse.placeFromList.4"));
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
  needSaid(s.bl, "no_bill", msg("refuse.bill.notStarted", { bill: { docType: billType(s) } }), { s });
  need(issuesTheBill(s, a), "not_issuer", catalogued("refuse.notIssuer"));
  need(billDraftOpen(s), "bill_locked", catalogued("refuse.billLocked"));
  need(blComplete(s.bl, !!s.bulk), "bill_incomplete", catalogued("refuse.billIncomplete"));
  s.bl.state = "checking";
  // the dates its carrier's schedule gives are the file's where it has none yet: its shipper isn't asked them again (run
  // C10: "Add the booking's dates" under a draft stating both); the bill as issued states them for good (issueBl)
  if (!s.etd && !s.eta) billDates(s, s.bl);
  // (its shipper hears it from the act table: bl.check)
  addEvent(s, now(), renderBi(msg("history.sendBlForCheck.1", { bill: { docType: billType(s) }, shipper: { org: s.bl.shipper } }), { st, s }), nameOf(st, a));
}

/** The company an approved draft eBL still waits on, its issuer or its shipper, until Sila has verified it: an eBL is
 * issued only between verified companies (issueBl). */
const eblWaitsOn = (st: State, s: Shipment) => (s.bl ? [s.bl.issuer, s.bl.shipper].find((o) => !eblReady(st, o)) : undefined);
/** A company just verified: the issuer of each approved draft eBL that waited on it is told it can issue now. */
function eblIssuable(st: State, org: string) {
  // (a bank now on Sila: the files waiting on it to hold their eBL are back on it)
  for (const s of st.shipments) if (s.eblAwaits === org) eblHolderFollows(st, s);
  for (const s of st.shipments)
    if (s.bl?.state === "approved" && !s.cancelled && (s.bl.issuer === org || s.bl.shipper === org) && !eblWaitsOn(st, s))
      tell(st, "ebl.issuable", { s, issuer: s.bl.issuer, verified: org });
}

/** The shipper approves the draft or asks for a change. */
export function answerBl(st: State, a: Actor, shipId: string, approve: boolean, note = "") {
  const s = ship(st, shipId);
  needSaid(s.bl, "no_bill", msg("refuse.bill.notStarted", { bill: { docType: billType(s) } }), { s });
  need(checksDraftBill(s, a), "not_shipper", catalogued("refuse.notShipper"));
  need(s.bl.state === "checking", "not_with_you", catalogued("refuse.notWithYou"));
  s.bl.state = approve ? "approved" : "changes"; delete s.bl.revise;
  if (note.trim()) s.bl.notes.push({ at: now(), by: a.person, text: note.trim() });
  // (its issuer hears it from the act table: bl.check, bl.draft)
  addEvent(s, now(), approve ? renderBi(msg("history.answerBl.1", { org: { org: a.org } }), { st }) : renderBi(msg("history.answerBl.2", { org: { org: a.org }, trim: { code: `${note.trim()}` } }), { st }), nameOf(st, a));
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
/** A new company's id: short in the demo, the full random id in the real product. The demo's short id keeps the id's
 * end, its counter and random part, never its start, the clock's: two made in one millisecond (the first six were the
 * clock's five and the counter's first digit, "1" for the 36th and the 37th alike) never share one. */
const newOrgId = (demoLen = 7) => { const full = uid("").toLowerCase().slice(1); return `org-${fabricating() ? full.slice(-(demoLen - 1)) : full}`; };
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
function named(st: State, x: string | NewParty, kind: "carrier" | "bank", mode?: Mode, on?: Shipment): string {
  const id = partyFor(st, x, kind, mode, on);
  need(id, kind === "bank" ? "not_a_bank" : "not_a_carrier", kind === "bank" ? catalogued("refuse.notABank.list") : catalogued("refuse.notACarrier"));
  return id!;
}
/** The party named; one named by its company and e-mail is added, a carrier with the mode of the file it was named on
 * (an airline's cargo agent named on an air file isn't offered as a shipping agent at a seaport). A company Sila already
 * knows, named at an address of its own Sila doesn't hold, keeps that address as its contact, on the file it was named
 * for (`on`): never dropped for the one already known (audit FC-114: a collection's bank named again at another
 * officer's address went on asking the officer that had declined it). */
function partyFor(st: State, x: string | NewParty, kind: "carrier" | "bank", mode?: Mode, on?: Shipment): string | undefined {
  if (typeof x === "string") return nameable(st, x, kind) ? x : undefined;
  const known = companyAt(st, x.email, kind);
  if (known) return contactKept(st, known.id, x.email, kind, on);
  // (a company Sila adds is named: one given by e-mail alone isn't added, and the command refuses it as it refuses a
  // company that isn't a carrier or a bank; audit HLD-003)
  if (!x.name.trim()) return undefined;
  // (the same company typed again by its name, at an address of the same domain, not on Sila and in the same country: the
  // one already added, never a second of the same name; audit t3-18, an agent the importer's earlier file named typed again
  // by its supplier. A namesake at another domain is another company, or another bank's branch: never taken for it)
  const key = nameKey(x.name), domain = (e?: string) => e?.trim().toLowerCase().split("@")[1];
  const same = key ? Object.values(st.orgs).find((o) => o.kind === kind && !o.member && !o.removed && o.country === x.country && nameKey(o.name.en) === key
    && !!domain(o.email) && domain(o.email) === domain(x.email)) : undefined;
  if (same) return contactKept(st, same.id, x.email, kind, on);
  const id = newOrgId();
  const n = (kind === "bank" ? kwBank(x.name)?.name : undefined) ?? { en: x.name.trim(), ar: x.name.trim() };
  st.orgs[id] = { id, kind, name: n, short: n, country: x.country, city: b("", ""), verified: "unverified", member: false, email: x.email.trim(), ids: {}, ...(kind === "carrier" && mode ? { modes: [mode] } : {}) };
  st.people[`p-${id}`] = contactFor(id, x.email, kind);
  return id;
}
/**
 * A known company named at this address: the address kept as a contact of the company (its desk's mailbox, a person
 * there by that address, or one added for it), and, named for a file, that contact the one there the file's e-mails go
 * to, in place of any named or working it before (concernedBy reads the file's workers). The company's id.
 */
function contactKept(st: State, org: string, email: string, kind: "carrier" | "bank", on?: Shipment): string {
  const e = email.trim().toLowerCase();
  if (!e) return org;
  let person = Object.values(st.people).find((p) => p.org === org && working(p) && p.email?.trim().toLowerCase() === e);
  if (!person) {
    const c = contactFor(org, email, kind);
    person = { ...c, id: `p-${org}-${uid("").toLowerCase().slice(1, fabricating() ? 6 : undefined)}`, admin: false };
    st.people[person.id] = person;
  }
  // (the contact named now is the one the file's e-mails go to there, the earlier ones no longer: the owner, 23 December)
  if (on && on.workers?.[org]?.join() !== person.id) on.workers = { ...on.workers, [org]: [person.id] };
  return org;
}
/** Shipped on board: the file leaves on the bill's date and arrives when the carrier's schedule has it, and the deadlines that count from them follow. */
function billDates(s: Shipment, bl: { onBoard?: string; eta?: string }) {
  if ((!bl.onBoard || bl.onBoard === s.etd) && (!bl.eta || bl.eta === s.eta)) return;
  if (bl.onBoard) s.etd = bl.onBoard;
  if (bl.eta) s.eta = bl.eta;
  // (the rows' days follow from the dates by the one formula, redue, which the command runs after)
}

/** The desk at a carrier or a bank that isn't on Sila: named by its mailbox until someone claims the account. */
const contactFor = (org: string, mail: string, kind: "carrier" | "bank" = "carrier"): Person => {
  const at = mail.trim().toLowerCase().split("@")[0];
  return { id: `p-${org}`, org, name: { en: at, ar: at }, role: kind === "bank" ? catalogued("actions.t4") : catalogued("actions.t5"), admin: true, email: mail.trim(), unnamed: true };
};

export function issueBl(st: State, a: Actor, shipId: string, kind: BlKind, acceptTerms = false, agent?: string | NewParty, onBoard?: string) {
  const s = ship(st, shipId);
  const bl = s.bl;
  const it = blItemOf(s);
  needSaid(bl && it, "no_bill", msg("refuse.bill.notStarted", { bill: { docType: billType(s) } }), { s });
  need(issuesTheBill(s, a), "not_issuer", catalogued("refuse.notIssuer.2"));
  // the day the goods actually went on board, which the carrier states as it issues: the draft's day was planned, and
  // the on-board notation is the carrier's own (UCP 600 Art. 20(a)(ii)). Not a day still to come
  if (onBoard && !billAmending(s)) {
    need(!Number.isNaN(Date.parse(onBoard)) && onBoardYet({ onBoard }), "not_on_board", catalogued("refuse.notOnBoard.2"));
    bl.onBoard = onBoard;
  }
  // (never a bill on board after its own arrival day: the file would arrive before it left, audit CR12-008)
  need(datesInOrder(bl!.onBoard, bl!.eta), "arrives_before_loading", catalogued("refuse.arrivesBeforeLoading"));
  need(fabricating() || blComplete(bl, !!s.bulk), "bill_incomplete", catalogued("refuse.billIncomplete"));
  const amending = billAmending(s);
  needSaid(amending || bl.state !== "issued", "already_issued", msg("refuse.bill.alreadyIssued", { bill: { docType: billType(s) } }), { s });
  // the form the buyer and seller agreed, as the importer recorded it: the issuer issues that one, or the importer changes it
  needSaid(amending || !s.billKind || kind === s.billKind, "bill_kind_agreed", () => msg("refuse.bill.kindAgreed", { kind: { key: s.billKind ?? "paper" }, doc: { docType: billType(s) } }), { s });
  needSaid(onBoardYet(bl), "not_on_board", msg("refuse.notOnBoard", { on: { date: bl.onBoard ?? "" } }));
  // the shipper's approval of the draft: the issuer may issue without it, at its discretion (recorded)
  const open = amending || bl.state === "approved" ? [] : [flag("not_approved", catalogued("block.notApproved.2"))];
// only an eBL is issued in Sila: a paper bill or a sea waybill is uploaded as its issuer issued it (startBl)
  need(kind === "ebl", "upload_only", UPLOAD_ONLY);
  need(eblOn(), "ebl_off", EBL_OFF);
  // (stated at issue, never the planned departure the draft carried: audit DCT-09)
  needSaid(!!onBoard || billAmending(s) || fabricating(), "on_board_unstated", msg("refuse.onBoardUnstated", { bill: { docType: billType(s) } }), { s });
  // (the eBL is issued to its shipper, a straight one too, which hands it to the consignee it names: both the issuer and
  // that first holder verified, as the line's step says, plan.ts)
  need(eblReady(st, a.org) && eblReady(st, bl.shipper), "not_verified", catalogued("refuse.notVerified"));
  // the issuer's signature accepts Sila's eBL Rulebook for its company, once a version (eBL Rulebook, 2.2)
  if (acceptTerms) acceptRulebook(st.orgs[a.org], a.person, now());
  need(rulebookAccepted(st.orgs[a.org]), "no_terms", catalogued("refuse.noTerms"));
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
    if (it.state === "needs_correction") { it.state = "checked"; it.reason = undefined; endCorrection(it); }
    s.refs.vessel = bl.vessel || undefined; s.refs.voyage = bl.voyage || undefined; s.refs.container = containers;
    // the ports it states as amended (Maritime Commercial Law, Art. 176(3)), as on issue
    if (bl.pol.trim()) { doc.pol = { en: bl.pol.trim(), ar: bl.pol.trim() }; if (bl.polCode) doc.polCode = bl.polCode; }
    if (POSTS[bl.pod]) doc.pod = { ...POSTS[bl.pod].name };
    // the amended dates are the file's from now on
    { const was = s.eta; billDates(s, bl); redue(st, s); agenciesOnArrival(st, s, was); }
    // and the file's checks read the bill as amended
    recheck(st, s);
    addEvent(s, t, renderBi(msg("history.issueBl.amended", { bill: { docType: billType(s) }, number: { code: bl.number }, version: { code: String(bl.version) } }), { s }), nameOf(st, a));
    tellParties(st, s, a.org, msg("notice.issueBl.1", { bill: { docType: billType(s) }, file: { code: s.id } }), msg("notice.issueBl.2", { version: { code: `${bl.version}` } }), "bill_of_lading");
    return;
  }
  const type: DocType = "EBL";
  const doc = readDocument(s, type, a.org, a.person, t, { source: "link", issuer: a.org, number: bl.number });
  doc.vessel = bl.vessel; doc.voyage = bl.voyage; doc.container = containers; doc.consignee = bl.consignee; doc.notify = bl.notify;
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
  doc.ebl = { carrier: a.org, form: bl.toOrder ? "to_order" : "straight", state: "active", holder, platform: SILA, steps: [{ at: t, kind: "issued", by: a.org, to: holder, person: a.person }] };
  st.docs[doc.id] = doc;
  it.doc = doc.id; it.state = "checked"; endCorrection(it);
  if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
  bl.kind = kind; bl.state = "issued"; bl.doc = doc.id;
  s.refs.bl = bl.number; s.refs.vessel = bl.vessel || undefined; s.refs.voyage = bl.voyage || undefined; s.refs.container = containers;
  loadedAt(st, s, bl.pol.trim() ? { en: bl.pol.trim(), ar: bl.pol.trim() } : undefined, bl.polCode);
  { const was = s.eta; billDates(s, bl); redue(st, s); agenciesOnArrival(st, s, was); }
  // an eBL travels on the register: no originals on paper
  s.originals = undefined;
  // the delivery order is issued at the port of discharge: a forwarder in Kuwait issues it for its house bill; a
  // forwarder abroad, like the line, through the agent it names there (the demo has its own)
  const ownOrder = bl.house && isHome(st.orgs[a.org]?.country);
  const lineAgent = agent ? named(st, agent, "carrier", s.mode, s) : fabricating() && !ownOrder ? AGENT : undefined;
  // the agent the bill names takes the delivery order over from the line asked for it until then (as on an upload)
  const toAgent = ownOrder ? a.org : lineAgent;
  if (s.mode === "sea" && toAgent && (!s.agent || (s.agent === s.line && toAgent !== s.line))) moveAgent(st, s, toAgent, s.importer, a.org);
  addEvent(s, t, renderBi(msg("history.issueBl.1", { number: { code: `${bl.number}` }, holder: { org: holder } }), { st }), nameOf(st, a));
  goneAhead(st, s, a, "bl:issue", open, type);
  recheck(st, s);
  applyCredit(st, s);
  closeRequest(st, s, a.org);
  // the bill goes to the importer first, and to its shipper, who checked the draft
  // (the holder reads it as its own)
  // (the eBL by its name, never a bill of lading as well: D474)
  // (its line gives its number and who holds it, never "eBL" again under the title that names it: manual run 10, M142)
  const issued = fileTitled(s, msg("wentAhead.issued", { type: { docType: "EBL", short: true } })), how = (p: string) => (p === holder ? msg("notice.eblIssued.heldYou", { number: { code: `${bl.number}` } }) : msg("notice.eblIssued.held", { number: { code: `${bl.number}` }, holder: { org: holder } }));
  tellImporterOf(st, s, a, issued, how(s.importer), "bill_of_lading", "bl.issue");
  // (the shipper hears it from the act table: bl.issue)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.issueBl.1", { type: { code: `${type}` }, number: { code: `${bl.number}` }, id: { code: `${s.id}` } })));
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
  need(doc?.ebl, "no_ebl", catalogued("refuse.noEbl"));
  need(doc.shipment === s.id, "not_on_file", catalogued("refuse.notOnFile"));
  need(holdsEbl(doc, a), "not_holder", catalogued("refuse.notHolder.5"));
  need(doc.ebl.state === "active", "ebl_not_active", catalogued("refuse.eblNotActive"));
  need(canTransferEbl(st, a, doc.ebl), "not_holder", catalogued("refuse.notHolder.5"));
  // asked to be amended, it is with its issuer until reissued: it doesn't move meanwhile (DCSA, surrender for amendment)
  need(!(s.bl?.amend && s.bl.doc === doc.id), "amendment_open", catalogued("refuse.amendmentOpen.4"));
  const step = titleNextNow(st, s, doc.ebl, doc.consignee).find((x) => x.to === to);
  // (the importer, from the bank the documents went to, only as it releases them: refused, they are returned)
  needSaid(step || !(importerSeat(s, to) && a.org === s.bank), "not_released", msg("refuse.endorseRefused", { to: { org: s.importer } }), { st });
  need(step, "not_next", catalogued("refuse.notNext"));
  need(eblReady(st, a.org) && eblReady(st, to), "not_verified", catalogued("refuse.notVerified.2"));
  // the holder's signature accepts Sila's eBL Rulebook for its company, once a version (eBL Rulebook, 2.2)
  if (acceptTerms) acceptRulebook(st.orgs[a.org], a.person, now());
  need(rulebookAccepted(st.orgs[a.org]), "no_terms", catalogued("refuse.noTerms"));
  need(step.kind !== "return" || note.trim(), "no_reason", catalogued("refuse.noReason.2"));
  const t = now();
  // against acceptance, the bank endorsing it to the importer records the draft accepted, with its maturity
  const accepting = importerSeat(s, to) && st.orgs[a.org]?.kind === "bank" && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).includes("accepted"));
  const off = accepting ? acceptedMaturity(st, s, a, t, maturity) : {};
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
  need(!(importerSeat(s, to) && st.orgs[a.org]?.kind === "bank" && s.payment === "cad" && s.collection === "da") || (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === a.org && !!x.presentedAt),
    "no_set", catalogued("refuse.noSet"));
  if (importerSeat(s, to)) {
    bankReleased(st, s, a, ref.trim() || doc.number);
    // a bank endorsing the eBL to the importer releases the documents presented to it: one act, its one reference;
    // against acceptance, the importer accepted the draft (its maturity given), and the bank's part runs to maturity;
    // under a collection it ends once the proceeds are remitted (URC 522, Art. 16), as on a paper bill
    if (a.org === s.bank && s.payment === "lc" && !paysLater(st, s, t)) s.bankSettled = t;
    if (st.orgs[a.org]?.kind === "bank") for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).some((k) => k === "released" || k === "accepted"))) {
      const kind = nextActs(s, set, st.bankSets).includes("accepted") ? "accepted" as const : "released" as const;
      set.acts = [...(set.acts ?? []), { kind, ref: ref.trim() || doc.number, at: t, by: a.person, ...(kind === "accepted" ? { maturity, ...off } : {}) }];
      addEvent(s, t, kind === "accepted"
        ? renderBi(msg("history.transferEbl.3", { actor: { org: a.org }, maturity: { date: maturity! }, id: { code: `${set.id}` }, importer: { org: s.importer }, number: { code: `${ref.trim() || doc.number}` } }), { st })
        : renderBi(msg("history.transferEbl.1", { org: { org: a.org }, id: { code: `${set.id}` }, importer: { org: s.importer }, number: { code: `${ref.trim() || doc.number}` } }), { st }), orgName(st, a.org), "banks");
    }
    if (a.org === s.bank) tellBrokerIfReady(st, s, a.org);
  }
  // a bank returning the eBL to whoever passed it returns the documents presented with it: one act, its one reference,
  // as recording the return returns the eBL with them (URC 522 Art. 26; UCP 600 Art. 16(c)(iii)(b))
  if (step.kind === "return" && st.orgs[a.org]?.kind === "bank") for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === a.org && nextActs(s, x, st.bankSets).includes("returned"))) {
    set.acts = [...(set.acts ?? []), { kind: "returned", ref: ref.trim() || doc.number, at: t, by: a.person, ...(note.trim() ? { note: note.trim() } : {}), ...(protestOnReturn(s, set) ? { protested: true as const } : {}) }];
    addEvent(s, t, renderBi(msg("history.transferEbl.2", { org: { org: a.org }, id: { code: `${set.id}` }, to: { org: to }, number: { code: `${ref.trim() || doc.number}` } }), { st }), orgName(st, a.org), "banks");
    bankReleased(st, s, a, ref.trim() || doc.number, to);
  }
  const said = step.kind === "return"
    ? fragment(msg("act.transferEbl.1", { from: { org: a.org }, toName: { org: to }, trim: { code: ref.trim() ? `${ref.trim()}` : "" }, trim2: { code: `${note.trim()}` } }), { st })
    // a straight bill passes by hand, unendorsed
    : doc.ebl.form === "straight" ? renderBi(msg("act.transferEbl.2", { from: { org: a.org }, toName: { org: to }, trim: { code: ref.trim() ? `${ref.trim()}` : "" } }), { st })
    : hand ? fragment(msg("act.transferEbl.3", { from: { org: a.org }, toName: { org: to }, trim: { code: ref.trim() ? `${ref.trim()}` : "" } }), { st })
    : fragment(msg("act.transferEbl.4", { from: { org: a.org }, toName: { org: to }, trim: { code: ref.trim() ? `${ref.trim()}` : "" } }), { st });
  addEvent(s, t, said, nameOf(st, a), st.orgs[a.org]?.kind === "bank" || st.orgs[to]?.kind === "bank" ? "banks" : undefined);
  // (the eBL reaching the importer outside the banks completes the sale's handing over, whoever passed it: the seller, or a
  // bank the goods were consigned to on a file no longer paid through the banks)
  const give = step.kind !== "return" && importerSeat(s, to) && (a.org === s.exporter || !throughBanks(s));
  // (through the banks: the seller to a bank, the seller's bank to the importer's, the importer's bank to the importer;
  // told by the act table, act-words.ts ebl.pass, ebl.forward, ebl.release)
  const banked = step.kind === "return" || give || !throughBanks(s) ? undefined : a.org === s.exporter && (to === s.bank || to === s.sellerBank) ? "ebl.pass"
    : a.org === s.sellerBank && to === s.bank ? "ebl.forward" : a.org === s.bank && importerSeat(s, to) ? "ebl.release" : undefined;
  const act = give ? "ebl.give" : banked;
  // (the new holder through the banks, or given it by the seller, hears it from the act's row: ebl.forward, ebl.release,
  // ebl.give)
  if (act !== "ebl.forward" && act !== "ebl.release" && act !== "ebl.give")
    tell(st, "ebl.transferred", { s, to, returned: step.kind === "return" ? fileTitled(s, msg("title.ebl.returned")) : undefined, number: `${doc.number}`, from: a.org, act });
  // the others on the file see where title is in Sila; only the new holder is e-mailed (above): it has to act. Title
  // passing through the banks is the sale's: outside it, only title reaching the importer is news (the broker collects
  // the delivery order on it)
  // (a straight bill names its consignee and isn't to order: it passes unendorsed, transferred)
  const straight = doc.ebl.form === "straight";
  const moved = step.kind === "return" ? "returned" : eblMoved({ form: doc.ebl.form, steps: doc.ebl.steps.slice(0, -1) }, doc.consignee);
  const viaBanks = st.orgs[a.org]?.kind === "bank" || st.orgs[to]?.kind === "bank";
  // (the new holder has its own notice, above)
  // (an act of the table, ebl.*: the others hear it from its row)
  if (!act && viaBanks && !importerSeat(s, to)) tellParties(st, s, [a.org, to, ...partiesOf(s).filter((p) => !importerSeat(s, p) && p !== s.exporter)],
    msg("notice.transferEbl.2", { how: { key: moved }, file: { code: s.id } }), msg("notice.transferEbl.3", { toName: { org: to } }));
  else if (!act) tellParties(st, s, [a.org, to], msg("notice.transferEbl.2", { how: { key: moved }, file: { code: s.id } }), msg("notice.transferEbl.3", { toName: { org: to } }));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.transferEbl.moved", { how: { key: step.kind === "return" ? "return" : straight ? "transfer" : hand ? "hand" : "endorse" }, id: { code: s.id }, to: { org: to } }), { st }));
}

/**
 * The seller names its own bank on a file paid through the banks: the bank its credit nominates to present the
 * documents (UCP 600, Art. 6, 12), or its remitting bank for a collection (URC 522, Art. 3). Only a bank verified on
 * Sila takes part in an eBL's title.
 */
export function nameSellerBank(st: State, a: Actor, shipId: string, pick: string | NewParty) {
  const s = ship(st, shipId);
  need(canNameSellerBank(st, s, a), "not_seller", catalogued("refuse.notSeller"));
  need(typeof pick !== "string" || (st.orgs[pick]?.kind === "bank" && !st.orgs[pick].removed), "not_a_bank", catalogued("refuse.notABank"));
  need(typeof pick === "string" || (!!pick.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pick.email.trim()) && !!pick.country), "no_bank", catalogued("refuse.noBank"));
  // a bank not on Sila yet works from the link the seller sends it, and takes an eBL once Sila's team has opened its account
  const bank = named(st, pick, "bank", undefined, s);
  need(bank !== s.bank, "same_bank", catalogued("refuse.sameBank"));
  if (s.sellerBank === bank) return;
  // once its bank took the eBL, the seller changes bank only after the bill came back to it
  const ebl = s.docs.map((id) => st.docs[id]?.ebl).find((e) => e?.state === "active");
  need(!ebl || ebl.holder === s.exporter || !ebl.steps.some((x) => x.kind === "endorsed" && x.to === s.sellerBank), "already_holding", catalogued("refuse.alreadyHolding"));
  s.sellerBank = bank;
  // its link to the file, from the seller: where it sees the eBL come to it and passes it on
  spaceFor(st, s, a.org, bank);
  addEvent(s, now(), renderBi(msg("history.nameSellerBank.1", { actor: { org: a.org, role: true }, bank: { org: bank }, role: { msg: sellerBankRoleSaid(s) } }), { st, s }), nameOf(st, a), "banks");
  tell(st, "sellerBank.named", { s, seller: a.org, bank });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.nameSellerBank.1", { bank: { org: bank }, id: { code: `${s.id}` } }), { st }));
}

/** The holder asks the issuer to amend the bill of lading (a wrong consignee, a changed port). */
export function askAmendment(st: State, a: Actor, shipId: string, text: string) {
  const s = ship(st, shipId);
  const doc = s.bl?.doc ? st.docs[s.bl.doc] : undefined;
  needSaid(s.bl && doc, "not_issued", msg("refuse.bill.notIssued", { bill: { docType: billType(s) } }), { s });
  need(!s.bl.amend, "amendment_open", catalogued("refuse.amendmentOpen.5"));
  need(text.trim(), "no_text", catalogued("refuse.noText"));
  need(asksBillAmendment(st, s, a), "not_holder", catalogued("refuse.notHolder.6"));
  const { amend: _a, notes: _n, ...was } = s.bl;
  s.bl.amend = { at: now(), by: a.person, text: text.trim(), was: structuredClone(was) };
  s.bl.notes.push({ at: now(), by: a.person, text: text.trim() });
  s.bl.state = "draft";
  tell(st, "bl.amendAsked", { s, issuer: s.bl.issuer, number: s.bl.number ?? "", text: text.trim() });
  // the issuer works from its link again
  const it = blItemOf(s);
  if (it) requestOf(st, s, s.bl.issuer, a.org, [it.key]);
  addEvent(s, now(), renderBi(msg("history.askAmendment.1", { trim: { code: `${text.trim()}` } })), nameOf(st, a));
}

/**
 * The amendment asked of the bill's issuer ends without a new version: the issuer declines it, with its reason, or the
 * holder that asked withdraws it, before the issuer reissues. The bill stands as issued (any draft change is dropped),
 * and an eBL passes on or is surrendered again (eBL Rulebook, 11.3).
 */
export function endBlAmendment(st: State, a: Actor, shipId: string, reason = "") {
  const s = ship(st, shipId);
  need(s.bl?.amend, "no_amendment", catalogued("refuse.noAmendment"));
  const issuer = a.org === s.bl.issuer;
  need(issuer || canWithdrawBlAmendment(st, s, a), "not_yours", catalogued("refuse.notYours.7"));
  const why = reason.trim().slice(0, 500);
  need(!issuer || why, "no_reason", catalogued("refuse.noReason.3"));
  const { text, was, by } = s.bl.amend;
  if (was) Object.assign(s.bl, was);
  s.bl.state = "issued";
  delete s.bl.amend;
  const t = now();
  const asker = st.people[by]?.org;
  if (issuer) {
    addEvent(s, t, renderBi(msg("history.endBlAmendment.1", { who: { org: a.org }, text: { code: `${text}` }, why: { code: `${why}` } }), { st }), nameOf(st, a));
    tell(st, "blAmendment.ended", { s, number: `${s.bl.number}`, byIssuer: true, to: asker, why: `${why}`, who: a.org });
  } else {
    addEvent(s, t, renderBi(msg("history.endBlAmendment.2", { who: { org: a.org }, text: { code: `${text}` } }), { st }), nameOf(st, a));
    tell(st, "blAmendment.ended", { s, number: `${s.bl.number}`, byIssuer: false, to: s.bl.issuer, why: `${why}`, who: a.org });
  }
  audit(st, a, wsOf(st, a.org), issuer ? renderBi(msg("audit.endBlAmendment.1", { id: { code: `${s.id}` } })) : renderBi(msg("audit.endBlAmendment.2", { id: { code: `${s.id}` } })));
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
  // where the file codes the heading one way only: a further invoice of the same goods. A supplier's code that isn't one
  // of Kuwait's lines, shorter or its own country's twelve digits, classifies nothing: the file's code under its heading,
  // never the supplier's on the file's goods; run E, 9403.20.90.00.00 printed by a Chinese supplier for a second kind of
  // shelving, D349. One rule with the form's, engine.ts fileCodeAt)
  const fileCodes = s.lines.map((x) => x.hs);
  // (another document's line takes the code of the file's line it answers, by its code and goods, never its place: audit
  // DCT-01, a packing list in reverse order took each line's code from the other goods. The invoice's lines are the file's)
  // (a packing list's further lots of a goods line take that line's code too: engine.ts lotsAnswering)
  const lots = doc.type !== "INV" && part < 2 && codes.length === s.lines.length;
  const mine = lots ? (doc.type === "PL" ? lotsAnswering(s.lines, doc.lines).map((k) => k ?? -1) : ((at) => { const of = doc.lines!.map(() => -1); at.forEach((j, i) => { if (j !== undefined && of[j] < 0) of[j] = i; }); return of; })(linesAnswering(s.lines, doc.lines))) : undefined;
  doc.lines = doc.lines.map((l, i) => {
    const k = mine ? mine[i] : i;
    const f = k < 0 ? fileCodeAt(fileCodes, [], i, l.hs) : fileCodeAt(fileCodes, codes, k, l.hs);
    // (a line that gave no code of its own says so: its code is the file's, audit DCT-07)
    return f && (!l.hs || l.hs.slice(0, 6) === f.slice(0, 6)) ? { ...l, hs: f, ...(!l.hs?.trim() ? { fileCode: true as const } : {}) } : l;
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
function formStated(type: DocType, e: Entered | undefined, codes: string[] = [], seller = false, payment?: Payment, bulk = false) {
  if (fabricating()) return;
  if (e) enteredSound(e);
  const say = (ar: boolean) => entryProblem(type, e ?? {}, (en, a) => (ar ? a : en), codes, seller, payment, bulk);
  const en = say(false);
  need(!en, "incomplete", { en: en ?? "", ar: say(true) ?? "" });
}
/**
 * What the law and the credit require a document to state on this file (agency.ts formRequires): the sender's form marks the same
 * fields and won't sign without them, and a document sent any other way (the API) is held to them too.
 */
function lawStated(st: State, s: Shipment, type: DocType, e: Entered | undefined, seller: boolean) {
  if (fabricating()) return;
  const has = (key: string) => {
    const v = key.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), e);
    return v !== undefined && v !== null && String(v).trim() !== "";
  };
  const missing = formRequires(st, s, type, { lines: e?.lines }, seller).filter((r) => !has(r.key));
  if (!missing.length) return;
  const field = (k: string): Bi => k.endsWith(".year") ? catalogued("actions.t6") : k.endsWith(".batch") ? catalogued("actions.t7") : k.endsWith(".packSize") ? catalogued("actions.t8") : k.endsWith(".produced") ? catalogued("actions.t9") : k.endsWith(".expires") ? catalogued("actions.t10") : k === "verifyRef" ? catalogued("actions.t11")
    : k.endsWith(".origin") ? catalogued("actions.t12") : k.endsWith(".packages") ? catalogued("actions.t13") : k.endsWith(".netKg") ? catalogued("actions.t14") : k.endsWith(".grossKg") ? catalogued("actions.t15") : k === "marks" ? catalogued("actions.t16") : k === "premium" ? catalogued("actions.premium") : b(k, k);
  const lines = [...new Set(missing.map((r) => r.key.match(/^lines\.(\d+)\./)?.[1]).filter((x): x is string => !!x))].map((i) => Number(i) + 1);
  const what = [...new Map(missing.map((r) => [field(r.key).en, field(r.key)])).values()];
  const why = [...new Map(missing.map((r) => [r.why.en, r.why])).values()];
  needSaid(false, "law_requires", msg("refuse.lawRequires", { what: { list: what.map((x) => ({ text: x })) }, has: { key: lines.length ? "yes" : "no" }, lines: { list: lines.map((n) => ({ n })), join: "bare" },
    why: { list: why.map((x) => ({ text: x, clause: true as const })), join: "stop" } }));
}

export function addDocument(st: State, a: Actor, shipId: string, type: DocType, file?: DocFile, entered?: Entered, replaces?: string, via: "member" | "link" = "member") {
  const s = ship(st, shipId);
  // past the declaration only the banks' side adds to the file, for the credit or collection it still runs
  if (!onBanksSide(s, a.org)) stillOpen(s);
  need(isParty(s, a.org), "not_on_file", catalogued("refuse.notOnFile.3"));
  need(fabricating() || entered?.number?.trim(), "no_number", catalogued("refuse.noNumber"));
  formStated(formType(s, type), entered, s.lines.map((l) => l.hs), a.org === s.exporter, s.payment, !!s.bulk);
  lawStated(st, s, type, entered, a.org === s.exporter);
  // a new version of a document the company added itself (a corrected insurance certificate, say): it replaces the
  // latest one, and goes to whoever had it
  const old = replaces ? st.docs[replaces] : undefined;
  need(!replaces || (!!old && canReplace(st, s, a, old) && old.type === type), "not_replaceable",
    catalogued("refuse.notReplaceable"));
  // a new version of the company's own paper (its import licence renewed) is the paper renewed on its account, one for
  // every file: the file's checks read the account's (a licence renewed from the file left the file failing on the old
  // expiry; run C14)
  if (old && st.papers.some((p) => p.org === a.org && p.type === type && p.doc === old.id)) return renewPaper(st, a, type, file, entered);
  const t = now();
  // (how it came in, as the server says: from a link or from an account; manual run E1 again, a packing list added from
  // the supplier's link read "from a verified account")
  const doc = readDocument(s, type, a.org, a.person, t, { source: via, ...(type === "FINLETTER" && s.bank ? { issuer: s.bank } : {}) });
  applyEntered(doc, entered);
  keepFileCodes(st, s, doc, entered);
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  if (old) { doc.supersedes = old.id; doc.version = old.version + 1; }
  st.docs[doc.id] = doc;
  s.docs.push(doc.id);
  addEvent(s, t, old ? renderBi(msg("history.addDocument.replaced", { type: { docType: type }, version: { code: String(doc.version) } }), { st, s })
    : renderBi(msg("history.addDocument.added", { type: { docType: type } }), { st, s }), nameOf(st, a));
  recheck(st, s); // an export declaration is checked against the invoice
  shareOwn(st, a, s, doc.id);
  tellImporterOf(st, s, a, old ? fileTitled(s, msg("title.addDocument.1", { type: { docType: type } })) : fileTitled(s, msg("title.addDocument.2", { type: { docType: type } })),
    msg("notice.addDocument.1", { org: { org: a.org } }), "received");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.addDocument.1", { type: { docType: type }, id: { code: `${s.id}` } }), { st, s }));
}

/** The broker confirms the HS codes on the invoice against the tariff; the importer sees who confirmed them and when. */
export function confirmCodes(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(isFileBroker(s, a), "not_the_broker", catalogued("refuse.notTheBroker"));
  stillOpen(s);
  if (s.codes) return;
  // (what the screen blocks, the act refuses: audit CR10-002)
  need(!codesBlocked(st, s), "codes_blocked", catalogued("refuse.codesBlocked"));
  s.codes = { by: a.person, at: now() };
  addEvent(s, now(), renderBi(msg("history.confirmCodes")), nameOf(st, a));
  tellParties(st, s, a.org, msg("notice.confirmCodes.1", { file: { code: s.id } }), msg("notice.addDocument.1", { org: { org: a.org } }));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.confirmCodes.1", { id: { code: `${s.id}` } })));
}

/** Ask the party who owes items to submit them (inside Sila, or by request link if they are not a member). */
export function requestItems(st: State, a: Actor, shipId: string, to: string, keys: string[]) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(onImporterSide(s, a.org), "not_importer_side", catalogued("refuse.notImporterSide"));
  need(keys.length, "nothing_asked", catalogued("refuse.nothingAsked"));
  need(remindable(st, s, to), "send_the_link", catalogued("refuse.sendTheLink"));
  // a party is asked only for what it owes on this file: no request, and no link, for anyone else
  need(!importerSeat(s, to) && keys.every((k) => s.checklist.some((i) => i.key === k && i.owner === to && isOpen(i))), "not_theirs",
    catalogued("refuse.notTheirs"));
  // (asked at any time, before the credit, the payment or the proforma too: no rule bars asking, and what the supplier
  // sends early is flagged as it sends it, procedure.ts; the owner, batch 2, OD-09. Sila's own reminders still wait.)
  // one request per party on the file: a reminder adds to it (and the e-mail carries the same link)
  requestOf(st, s, to, a.org, keys).reminded = now();
  tell(st, "documents.reminded", { s, to, by: a.org, items: keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i) });
  addEvent(s, now(), renderBi(msg("history.requestItems.1", { to: { org: to } }), { st }), nameOf(st, a));
}

/**
 * An agency that planned its check for a day hears a new arrival date on its desk (no e-mail to agencies): the goods now
 * come after that day, or wait for it. The plan stays the agency's to change.
 */
function agenciesOnArrival(st: State, s: Shipment, was?: string) {
  const eta = s.eta;
  if (!eta || !was || kwDay(was) === kwDay(eta)) return;
  for (const [o, side] of Object.entries(s.agencies ?? {})) if (side.booked && !side.outcome) {
    tell(st, "agency.arrivalMoved", { s, to: o, kind: side.booked.kind, late: !datesInOrder(eta, side.booked.on), on: eta, then: side.booked.on });
  }
}

/**
 * New dates for the goods (the supplier confirmed the sailing, the carrier moved the arrival): every deadline that
 * hangs off them moves too, and everyone on the file hears about it.
 */
/** The dates the goods ship and arrive: set once known, or moved, until the goods are released (a declaration filed
 *  before arrival leaves the truck, flight or ship to come early or late). A date left out stays as it is. */
/** `seen`: the dates the form showed when it opened; another party's change made meanwhile is said, never written over
 *  in silence (audit t2-11). Left out, the new dates are taken as they come. */
export function updateDates(st: State, a: Actor, shipId: string, setEtd?: string, setEta?: string, seen?: { etd?: string; eta?: string }, why?: string) {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  need(isParty(s, a.org), "not_on_file", catalogued("refuse.notOnFile.4"));
  need(!isReleased(s), "released", catalogued("refuse.released"));
  // (the dates follow the carrier once the goods ship, and are corrected only by it, its agent or the broker once the
  // declaration is filed: policy.ts datesClosedTo, audit PRC-03)
  // (the ship date moved or not: the importer records the arrival after the filing, never the ship date; audit t3b-08)
  const movesShip = setEtd !== undefined && Date.parse(setEtd) !== Date.parse(s.etd ?? "");
  const closed = datesClosedTo(s, a.org, movesShip ? undefined : "arrive");
  need(closed !== "filed", "dates_filed", catalogued(datesClosedTo(s, a.org, "arrive") ? "refuse.datesFiled" : "refuse.datesFiledShip"));
  need(closed !== "shipped", "dates_shipped", catalogued("refuse.datesShipped"));
  const etd = setEtd ?? s.etd, eta = setEta ?? s.eta;
  // (dates another party changed since the form opened: said as they now stand, for the reader to look again, unless
  // they are already the ones asked for)
  const meanwhile = !!seen && (seen.etd !== s.etd || seen.eta !== s.eta) && (s.etd !== etd || s.eta !== eta);
  // (each as the history says a date: in the past once its day has come, its year named when it isn't this year's)
  const standing = (which: "ship" | "arrive", d?: string): Ref[] => (d ? [{ msg: msg("dates.moved", { which: { key: which }, tense: { key: arrivalCome(d, now()) ? "past" : "future" },
    to: { date: d, ...(kwDay(d).slice(0, 4) === kwDay(now()).slice(0, 4) ? { year: false as const } : {}) }, from: { date: undefined } }) }] : []);
  needSaid(!meanwhile, "dates_changed", () => msg("refuse.datesChanged", { changes: { list: [...standing("ship", s.etd), ...standing("arrive", s.eta)], join: "bare" } }), { st, s });
  need(!!etd || !!eta, "no_dates", catalogued("refuse.noDates"));
  // (a day more than a year before the file was opened is a year typed short, "4/12/202": audit UI-02)
  const far = (d?: string) => !!d && d !== s.etd && d !== s.eta && Date.parse(d) < Date.parse(s.createdAt) - 365 * DAY;
  needSaid(!far(setEtd) && !far(setEta), "dates_far_back", msg("refuse.datesFarBack", { opened: { date: s.createdAt } }), { st, s });
  need(datesInReach([setEtd !== s.etd ? setEtd : undefined, setEta !== s.eta ? setEta : undefined]), "dates_far_ahead", catalogued("refuse.datesFarAhead"));
  need(datesInOrder(etd, eta), "dates_order", catalogued("refuse.datesOrder"));
  // (a ship date other than the transport document's is given with its reason, kept in the history; audit 228 KRL-09)
  const offBill = movesShip && offTheBill(st, s, a.org, etd);
  need(!offBill || !!why?.trim(), "reason_needed", catalogued("refuse.shipDateOffBill"));
  // (the goods in by the carrier's own document: their arrival moves earlier, never to a later day; audit 228 KWF-06)
  needSaid(!(arrivedInFact(s) && setEta && s.eta && kwDay(setEta) > kwDay(s.eta)), "arrived", msg("refuse.arrivedAlready", { do: { docType: "DO" }, an: { docType: "ARRIVAL" }, on: { date: s.eta } }), { st, s });
  if (s.etd === etd && s.eta === eta) return;
  const was = { etd: s.etd, eta: s.eta };
  s.etd = etd; s.eta = eta;
  redue(st, s);
  // the credit's documents are due by its last day to present, which counts from the ship date
  applyCredit(st, s);
  // the checks run again on the new dates, so every screen shows what they find now; one a declaration approved on the
  // old dates now fails is told to the importer and its broker at once (audit HRD-08)
  const failedBefore = new Set(s.checks.filter((c) => c.state === "fail").map((c) => c.key));
  const backBefore = new Map(s.checklist.map((i) => [i.key, i.state === "needs_correction" ? i.reason?.en ?? "" : undefined]));
  recheck(st, s);
  // (a document the new dates send back is told to its sender, the importer and the broker, as any other: tellMisaligned)
  tellMisaligned(st, s, a, backBefore);
  const contradicted = isDeclared(s) ? s.checks.filter((c) => c.state === "fail" && !failedBefore.has(c.key)) : [];
  // each date moved: a day that has come reads in the past ("arrived 10 Nov", never "arrives 10 Nov" on the day the goods
  // came in; run K, 10 November), and a moved date says what it was ("arrived 15 Nov, not 5 Dec"; manual run 4, M56)
  // (the year named on both days where they fall in different years: "shipped 4 Dec 2020, not 8 Dec 2026"; audit UI-02)
  const moved = (which: "ship" | "arrive", to: string | undefined, from: string | undefined): Ref[] => (to && from !== to
    ? [{ msg: msg("dates.moved", { which: { key: which }, tense: { key: arrivalCome(to, now()) ? "past" : "future" }, to: { date: to, ...(kwDay(to).slice(0, 4) === kwDay(from ?? to).slice(0, 4) ? { year: false as const } : {}) }, from: { date: from, ...(kwDay(to).slice(0, 4) === kwDay(from ?? to).slice(0, 4) ? { year: false as const } : {}) } }) }] : []);
  const changes = { list: [...moved("ship", etd, was.etd), ...moved("arrive", eta, was.eta)], join: "bare" as const };
  addEvent(s, now(), renderBi(msg("dates.history", { first: { key: was.etd || was.eta ? "no" : "yes" }, changes, why: { code: offBill ? why!.trim() : "" } }), { st, s }), nameOf(st, a));
  // (the parties hear who moved them, as the file's history says: "By Formosa Pacific Container Line: arrived 15 Nov, not 5 Dec")
  // (every supplier hears of new shipping dates: its goods are loaded with the others')
  tellParties(st, s, a.org, msg("dates.new.title", { file: { code: s.id } }), msg("dates.new.body", { by: { org: a.org }, changes }), "update", false, undefined, true);
  if (contradicted.length) tellDeclarant(st, s, a.org, msg("notice.datesContradict.title", { file: { code: s.id } }),
    msg("notice.datesContradict.body", { by: { org: a.org }, found: { list: contradicted.map((c) => ({ text: { en: noStop(c.detail.en), ar: noStop(c.detail.ar) } })), join: "semi" } }), "update");
  agenciesOnArrival(st, s, was.eta);
  audit(st, a, wsOf(st, a.org), renderBi(msg("dates.audit", { file: { code: s.id } })));
}

/** A party who hasn't sent anything yet can still be swapped. */
export const untouched = (s: Shipment, org?: string) => !!org && !s.checklist.some((i) => i.owner === org && !!i.doc);

/** The importer, or the broker who opened the file, changes it until the declaration is approved. */
function needAmend(st: State, s: Shipment, a: Actor) {
  stillOpen(s);
  need(amends(st, s, a), "not_importer", catalogued("refuse.notImporter"));
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", catalogued("refuse.declared"));
}

/**
 * The supplier answers the order on its file: it takes it on, or declines it with its reason. The importer and its
 * broker hear it either way. Declined, the supplier's requests on the file close, and the importer names another
 * supplier or cancels the file (correctDetails, cancelShipment).
 */
export function answerOrder(st: State, a: Actor, shipId: string, accept: boolean, reason = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(a.org === s.exporter, "not_supplier", catalogued("refuse.notSupplier"));
  if (accept) {
    need(!dealBehind(s), "shipped", catalogued("refuse.shipped.2"));
    need(canAcceptOrder(s, a), "answered", catalogued("refuse.answered"));
  }
  else {
    need(canDeclineOrder(s, a), "documents_sent", catalogued("refuse.documentsSent"));
    need(reason.trim(), "no_reason", catalogued("refuse.noReason.4"));
  }
  const t = now(), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  s.order = { org: a.org, answer: accept ? "accepted" : "declined", at: t, by: a.person, ...(accept ? {} : { reason: why }) };
  if (accept) consentToPresent(st, s, a);
  if (!accept) for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && r.state === "open") r.state = "done";
  const title = accept ? fileTitled(s, msg("title.answerOrder.1", { sup: { org: a.org } })) : fileTitled(s, msg("plan.declined", { org: { org: a.org } }));
  const body = accept ? msg("plan.order.accepted")
    : msg("act.answerOrder.1", { why: { code: `${why}` } });
  // under Murabaha the purchase is made through the importer's bank once it agrees: accepted before then, subject to it
  // (the owner, 3 November)
  const subjected = accept && s.financing?.kind === "murabaha" && !s.financing.answer?.granted;
  const subject = msg("act.subjectToFinancing", { named: { key: s.bank ? "yes" : "no" }, bank: { org: s.bank ?? "", owns: true }, imp: { org: s.importer, owns: true } });
  addEvent(s, t, accept ? renderBi(msg("history.answerOrder.1", { sup: { org: a.org }, subject: { msg: subject }, subj: { key: subjected ? "yes" : "no" } }), { st }) : renderBi(msg("history.answerOrder.2", { sup: { org: a.org }, why: { code: `${why}` } }), { st }), nameOf(st, a));
  // (accepted, they hear it from the act table: order.accept)
  if (!accept) tell(st, "order.declinedTold", { s, title, body });
  // declined: the forwarder and the agent already asked hold off until the importer names another supplier or cancels
  if (!accept) tell(st, "order.declined", { s, by: a.org, title });
  audit(st, a, wsOf(st, a.org), accept ? renderBi(msg("audit.answerOrder.1", { id: { code: `${s.id}` } })) : renderBi(msg("audit.answerOrder.2", { id: { code: `${s.id}` } })));
}

/** A change to the order put to the supplier (correctDetails): it hears each term from what to what, to accept or decline. */
function putOrderChange(st: State, a: Actor, s: Shipment, { fields, ...put }: { c: OrderTerms; lines: Bi[]; fields: ChangeField[] }) {
  const t = now();
  s.order = { ...orderOf(s)!, change: { at: t, by: a.person, org: a.org, ...put } };
  // (the terms it changes, by name: each from what to what is in what the supplier reads)
  addEvent(s, t, renderBi(msg("history.putOrderChange.1", { sup: { org: s.exporter }, what: { list: fields.map((f) => ({ msg: msg("act.changeField", { field: { key: f }, role: { text: { en: "", ar: "" } } }) })), join: "bare" } }), { st }), nameOf(st, a));
  // (what stands; what to do is the e-mail's request, and the screen's step: said once)
  tell(st, "orderChange.put", { s, by: a.org, lines: put.lines });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.putOrderChange.1", { id: { code: `${s.id}` }, sup: { org: s.exporter } }), { st }));
}

/**
 * The supplier answers a change to the order it accepted. Accepted, the change is made as the importer's side made it
 * (correctDetails), and everyone on the file hears of it as of any correction; declined, with its reason, the order
 * stands as accepted. The importer, and the broker who opened the file where it made the change, hear the answer.
 */
export function answerOrderChange(st: State, a: Actor, shipId: string, accept: boolean, reason = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(a.org === s.exporter, "not_supplier", catalogued("refuse.notSupplier"));
  need(canAnswerOrderChange(s, a), "no_change", catalogued("refuse.noChange"));
  const ch = orderOf(s)?.change;
  need(accept || reason.trim(), "no_reason", catalogued("refuse.noReason.5"));
  const t = now(), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  // (the answer first in the file's history, then what the accepted change made: the details corrected, a document
  // the new terms ask)
  addEvent(s, t, accept ? renderBi(msg("history.answerOrderChange.1", { sup: { org: a.org } }), { st }) : renderBi(msg("history.answerOrderChange.2", { sup: { org: a.org }, why: { code: `${why}` } }), { st }), nameOf(st, a));
  // (made as the party that made it: its right to change the file is checked again)
  if (accept) correctDetails(st, { org: ch!.org, person: ch!.by }, s.id, { ...ch!.c }, "agreed");
  // (a payment through banks agreed now: the seller's consent to present with it, OD-13)
  if (accept) consentToPresent(st, s, a);
  delete s.order!.change;
  const title = accept ? fileTitled(s, msg("history.answerOrderChange.1", { sup: { org: a.org } })) : fileTitled(s, msg("title.answerOrderChange.2", { sup: { org: a.org } }));
  // (the broker hears of an accepted change as of any correction)
  tell(st, "orderChange.answered", { s, by: ch!.org, title, accepted: accept, why, lines: ch!.lines });
  audit(st, a, wsOf(st, a.org), accept ? renderBi(msg("audit.answerOrderChange.1", { id: { code: `${s.id}` } })) : renderBi(msg("audit.answerOrderChange.2", { id: { code: `${s.id}` } })));
}

/** The importer's side withdraws a change to the order the supplier hasn't answered: the order stands as accepted. */
export function withdrawOrderChange(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  needAmend(st, s, a);
  need(canWithdrawOrderChange(st, s, a), "no_change", catalogued("refuse.noChange.2"));
  const ch = orderOf(s)?.change;
  delete s.order!.change;
  addEvent(s, now(), renderBi(msg("history.withdrawOrderChange")), nameOf(st, a));
  tell(st, "orderChange.withdrawn", { s, by: a.org, lines: ch!.lines });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.withdrawOrderChange.1", { id: { code: `${s.id}` } })));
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
  need(as, "not_asked", catalogued("refuse.notAsked.2"));
  need(reason.trim(), "no_reason", catalogued("refuse.noReason.3"));
  const t = now(), why = reason.trim().slice(0, 500).replace(/[.\s]+$/, "");
  // (named in Arabic by the part it declines: "اعتذر الناقل" read for an agent once its part had ended, 9 November)
  const asWas = { ...s, [as]: a.org };
  // whoever names the next one: the supplier books the carriage under its terms and names its line; the importer names
  // its own forwarder, and it or its broker asks the agent at arrival
  const namer = as === "line" || (as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
  // its part on the file ends: what it was to send goes to whoever has it without one
  if (s.forwarder === a.org) s.forwarder = undefined;
  if (s.line === a.org) s.line = undefined;
  if (s.agent === a.org) s.agent = undefined;
  const moved: ChecklistItem[] = [];
  for (const i of s.checklist) if (i.owner === a.org && stillToCome(i)) {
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
  const what = { msg: msg("act.declined.what", { as: { key: as }, bill: { docType: billType(s) }, do: { docType: "DO" }, booking: termOf(s, "booking") }) };
  const next = as === "agent" ? msg("lead.planOf.626") : msg("notice.declineRequest.next", { carrier: termOf(s, "carrier"), as: { key: as } });
  // (said as the file was, while the company still had its part on it)
  const title = fileTitle(s, renderBi(msg("title.declineRequest.1", { who: { org: a.org, role: true }, what }), { st, s: asWas }));
  addEvent(s, t, renderBi(msg("history.declineRequest.1", { who: { org: a.org, role: true }, what, why: { code: why } }), { st, s: asWas }), nameOf(st, a));
  tell(st, "request.declined", { s, by: a.org, as, namer, title, why, next });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.declineRequest.1", { what, id: { code: `${s.id}` } }), { s }));
}

/** Cancelling a file (opened by mistake, the order fell through): its links stop working and everyone is told. */
export function cancelShipment(st: State, a: Actor, shipId: string, reason: string) {
  const s = ship(st, shipId);
  // the goods on their way, or the collection instructed: the importer can't call it off; the seller ends the file once
  // it takes the goods elsewhere (policy.ts goodsUnderway, sellerEnds; OD-17)
  const seller = sellerEnds(st, s, a);
  // (the seller, once the importer has paid or holds title: closing is the two of them to agree, never the seller alone)
  need(seller || a.org !== s.exporter || !titleWithImporter(st, s), "paid_or_title_passed",
    catalogued("refuse.paidOrTitlePassed"));
  // after the declaration, goods customs didn't release: the file's broker or importer closes it (policy.ts
  // closesUncleared; audit SCN-003). Before it, the importer closes it whether the goods arrived or not (the owner,
  // 9 December): what becomes of goods at the port is customs' and the broker's, in customs' system
  if (seller) stillOpen(s);
  else if (isDeclared(s)) {
    need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
    need(!isReleased(s), "released", catalogued("refuse.released.2"));
    need(closesUncleared(s, a), "not_yours", catalogued("refuse.notYours.8"));
  } else needAmend(st, s, a);
  // a bank holding the file's documents acts on them as its credit or its collection instructions require (UCP 600
  // Art. 14-16; URC 522 Art. 4): the file stays open, and the bank's link with it, until it settles them
  needSaid(!bankHolds(st, s), "bank_at_work", msg("refuse.bankAtWork", { bank: { org: s.bank ?? "" } }), { st });
  // an eBL issued on the file is title to goods on board: the file stays open until it ends (policy.ts eblLive)
  // goods consigned to a bank that hasn't released them: it holds them at the seller's disposal, and the file stays open
  // until it records them released, where the seller instructs (URC 522 Art. 10; owner, 13 November)
  if (bankKeepsGoods(st, s)) needSaid(false, "bank_holds_goods", msg("refuse.bankHoldsGoods", { bank: { org: s.bankHold!.bank } }), { st });
  const live = eblLive(st, s);
  if (live) needSaid(false, "ebl_live", msg("refuse.eblLive", { carrier: termOf(s, "carrier"), holder: { org: live.ebl!.holder ?? "" } }), { st });
  const k = creditOf(st, s), issuer = k ? st.docs[k.doc]?.submittedBy ?? "" : "";
  // (a credit standing: the applicant asks its bank to cancel it, with the beneficiary's agreement, UCP 600 Art. 10(a))
  needSaid(!seller || !k || !creditStands(st, s), "credit_stands", msg("refuse.creditStandsSeller", { credit: { docType: "LC", short: true }, importer: { org: s.importer, or: msg("part.importer") } }), { st, s });
  needSaid(!s.creditCancel || !!s.creditCancel.outcome, "cancelling", msg("refuse.cancelling", { credit: { docType: "LC", short: true }, ref: { code: k?.ref ?? "" }, bank: { org: issuer } }), { st, s });
  if (!seller && !closeDeletes(st, s, a)) {
    needSaid(!goodsUnderway(st, s), "shipped", msg("refuse.shipped", { seller: { org: s.exporter, or: msg("part.supplier") } }), { st });
    needSaid(!collectionInstructed(st, s), "collection_instructed", msg("refuse.collectionInstructed", { seller: { org: s.exporter, or: msg("part.supplier") } }), { st });
  }
  need(reason.trim(), "no_reason", catalogued("refuse.noReason.6"));
  // (a reason from the list reads in each party's language; the person's own words stay as they wrote them)
  const said = reason.trim(), why = (CANCEL_REASONS as readonly string[]).includes(said) ? renderBi(msg("cancel.reason", { r: { key: said } })) : { en: said, ar: said };
  // a credit its bank issued stands until it is cancelled with its beneficiary's agreement (UCP 600 Art. 10(a)): the
  // file's cancellation asks the bank to cancel it, and the file closes once the bank records it cancelled
  if (k && creditStands(st, s)) {
    need(actsAsImporter(st, s, a), "not_importer", catalogued("refuse.notImporter.2"));
    s.creditCancel = { reason: why, at: now(), by: a.person };
    addEvent(s, now(), renderBi(msg("history.cancelShipment.1", { credit: { docType: "LC", short: true }, ref: { code: `${k.ref}` }, issuer: { org: issuer }, why: { text: why } }), { st, s }), nameOf(st, a), "applicant");
    tell(st, "credit.fileCancelled", { s, issuer, importer: a.org, ref: k.ref, why, seller: s.exporter });
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.cancelShipment.1", { credit: { docType: "LC", short: true }, ref: { code: `${k.ref}` }, id: { code: `${s.id}` } }), { st, s }));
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
function dropUnsigned(st: State, s: Shipment, only?: string) {
  const waits = (broker: string) => st.shipments.some((o) => o.id !== s.id && o.importer === s.importer && o.awaitingBroker === broker && !o.broker && !o.cancelled);
  st.mandates = st.mandates.filter((m) => !(m.file === s.id && m.state === "pending" && !m.invitedBy && (!only || m.broker === only) && !waits(m.broker)));
}
/**
 * The file waits for this brokerage. One it waited for before, invited for this file alone and waited on by no other
 * file, loses its unsigned invitation, never offered again as the file's broker (audit t3-25).
 */
function awaitBroker(st: State, s: Shipment, broker: string) {
  const before = s.awaitingBroker;
  s.awaitingBroker = broker;
  if (before && before !== broker) dropUnsigned(st, s, before);
}

/** The other live files a file's going changes: those whose checks name it, and those carrying one of its papers issued
 * for one consignment, by number or by its PDF (reusedOn, samePdfOn, lotsOver), whoever's. */
function sharing(st: State, s: Shipment): Shipment[] {
  const mine = docsOn(s).map((d) => st.docs[d]).filter((d): d is Doc => !!d && ONCE_KINDS.includes(d.type));
  const shares = (d: Doc) => mine.some((m) => (!!paperNumber(m.number) && paperNumber(m.number) === paperNumber(d.number)) || (!!m.file?.sha256 && m.file.sha256 === d.file?.sha256));
  return st.shipments.filter((o) => o.id !== s.id && !o.cancelled
    && (o.checks?.some((c) => namesFile(c.detail.en, s.id)) || docsOn(o).some((d) => !!st.docs[d] && ONCE_KINDS.includes(st.docs[d].type) && shares(st.docs[d]))));
}

function closeFile(st: State, s: Shipment, a: Actor, why: Bi, by = a.person, told: Bi = why, gone?: string) {
  // (filed and never released: the goods weren't cleared, said so in the history; audit SCN-003)
  const uncleared = filedInCustoms(s) && !isReleased(s);
  // (the company that closed it, read by everyone on the file with its reason: manual run 4.4; the company of whoever
  // asked, the importer where its bank records the credit cancelled; and a company Sila removed, whose own file says
  // only when, release run 474)
  // (the requests it closes are kept with it: a file cancelled by mistake is restored with its links)
  const open = st.requests.filter((r) => r.shipment === s.id && r.state === "open").map((r) => r.id);
  s.cancelled = { at: now(), by, org: st.people[by]?.org ?? a.org, reason: why, ...(gone ? { gone } : {}), ...(open.length ? { reopen: open } : {}) };
  dropUnsigned(st, s);
  for (const r of st.requests) if (r.shipment === s.id) r.state = "done";
  // the files whose checks named this one, and every other live file carrying one of its papers (another importer's
  // too, whose checks never name it: audit CR12-001), are checked again, without it
  for (const o of sharing(st, s)) recheck(st, o);
  addEvent(s, now(), renderBi(msg(uncleared ? "history.closeFile.2" : "history.closeFile.1", { why: { text: why } })), nameOf(st, a));
  tell(st, "file.closed", { s, by: a.org, gone, told, why });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.closeFile.1", { id: { code: `${s.id}` } })));
}

/** The credit's bank sends the cancellation the applicant asked for to the beneficiary, under its reference (MT707, a cancellation request). */
export function sendCreditCancel(st: State, a: Actor, shipId: string, ref: string) {
  const s = ship(st, shipId);
  need(canSendCreditCancel(st, s, a), "not_now", catalogued("refuse.notNow.7"));
  ref = bankRef(ref);
  const k = creditOf(st, s)!, c = s.creditCancel!;
  c.sent = { at: now(), by: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}) };
  addEvent(s, now(), renderBi(msg("history.sendCreditCancel.1", { credit: { docType: "LC", short: true }, bank: { org: a.org }, ref: { code: `${k.ref}` }, seller: { org: s.exporter }, ref2: { code: (ref)?.trim() ?? "" } }), { st, s }), nameOf(st, a), "banks");
  tell(st, "credit.cancelSent", { s, bank: a.org, ref: `${k.ref}`, reason: c.reason, until: k.expiry });
  // (the importer hears it from the act table: cancel.send)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendCreditCancel.1", { credit: { docType: "LC", short: true }, ref: { code: `${k.ref}` }, id: { code: `${s.id}` } }), { st, s }));
}

/** The beneficiary agrees to its credit's cancellation, or keeps the credit (UCP 600 Art. 10(a)), signed: its bank records the outcome. */
export function answerCreditCancel(st: State, a: Actor, shipId: string, accept: boolean, why = "") {
  const s = ship(st, shipId);
  need(canAnswerCreditCancel(st, s, a), "not_now", catalogued("refuse.notNow.8"));
  const k = creditOf(st, s)!, c = s.creditCancel!;
  c.answer = { accept, at: now(), by: a.person, ...(why.trim() ? { why: { en: why.trim(), ar: why.trim() } } : {}) };
  const lc = { docType: "LC" as const, short: true as const };
  addEvent(s, now(), renderBi(msg("act.cancelAnswered", { accept: { key: accept ? "yes" : "no" }, seller: { org: a.org }, lc, ref: { code: k.ref }, why: { code: why.trim() } }), { st, s }), nameOf(st, a), "banks");
  // (the bank and the importer hear it from the act table: cancel.answer)
  audit(st, a, wsOf(st, a.org), renderBi(msg("act.cancelAnswered.audit", { accept: { key: accept ? "yes" : "no" }, lc, ref: { code: k.ref }, file: { code: s.id } }), { s }));
}

/**
 * The credit's bank records the outcome of the cancellation it sent, under its reference: cancelled with the
 * beneficiary's agreement (given in Sila, or through its bank), and the file closes; or standing, and the file stays
 * open with the credit to its expiry.
 */
export function recordCreditCancel(st: State, a: Actor, shipId: string, cancelled: boolean, ref: string) {
  const s = ship(st, shipId);
  const said = s.creditCancel?.answer?.accept;
  need(canRecordCreditCancel(st, s, a, cancelled), "not_now", said === !cancelled ? (cancelled ? catalogued("refuse.creditKept") : catalogued("refuse.creditCancelAgreed")) : catalogued("refuse.creditCancelBank"));
  need(!(cancelled && bankHolds(st, s)), "bank_at_work", catalogued("refuse.bankAtWork.2"));
  ref = bankRef(ref);
  const k = creditOf(st, s)!, c = s.creditCancel!;
  c.outcome = { cancelled, at: now(), by: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}) };
  addEvent(s, now(), renderBi(msg("act.creditCancelRecorded", { cancelled: { key: cancelled ? "yes" : "no" }, bank: { org: a.org }, lc: { docType: "LC", short: true }, k: { code: k.ref }, seller: { org: s.exporter, owns: true }, ref: { code: (ref)?.trim() ?? "" } }), { st, s }), nameOf(st, a), "banks");
  const lc = { docType: "LC" as const, short: true as const };
  audit(st, a, wsOf(st, a.org), renderBi(msg("act.creditRecorded", { cancelled: { key: cancelled ? "yes" : "no" }, lc, ref: { code: k.ref }, file: { code: s.id } }), { s }));
  if (cancelled) { closeFile(st, s, a, c.reason, c.by, renderBi(msg("act.creditCancelledClose", { reason: { text: c.reason }, bank: { org: a.org }, lc, k: { code: k.ref }, ref: { code: (ref)?.trim() ?? "" } }), { st, s })); return; }
  tell(st, "credit.cancelRecorded", { s, ref: `${k.ref}`, bank: a.org, theirs: `${refIn(ref)}`, until: k.expiry });
}

/**
 * Deleting a file (opened by mistake or twice, a test): it goes with everything on it, its documents (not the company's
 * papers, which outlive it), its links, reviews and bank sets, the messages, e-mails and notices about it. The ledger
 * keeps the file's history, as it keeps every change; the companies still working in Sila that were on it are told it is
 * gone, without a link to it. A later file whose checks named it is checked again.
 */
export function deleteShipment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(amends(st, s, a), "not_importer", catalogued("refuse.notImporter.3"));
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", catalogued("refuse.declared"));
  need(!leftFile(st, s), "documents_out", catalogued("refuse.documentsOut"));
  needSaid(!brokerOnFile(s, a), "broker_on_file", msg("refuse.brokerOnFile", { broker: { org: s.broker ?? "" } }), { st });
  need(canDelete(st, s, a), "title_on_file", catalogued("refuse.titleOnFile"));
  const id = s.id;
  // the companies told (those working in Sila, besides whoever deletes it; a party on a link has nothing left to open);
  // customs never: a file that reached it is cancelled, never deleted
  // (the brokerage only asked to take it on too: the request leaves its list, and its page says the file was deleted;
  // audit t2-09)
  const told = [...new Set([...partiesOf(s), s.bank, s.sellerBank, brokerAwaited(s)].filter((x): x is string => !!x && x !== a.org && !!st.orgs[x] && !byLink(st, x)))];
  const others = sharing(st, s);
  const gone = removeFile(st, s);
  tell(st, "file.deleted", { id, told: [...told], by: a.org, part: a.org === s.broker ? "broker" : "importer" });
  // the files whose checks named this one, or that carry one of its papers, are checked again, against the files there still are
  for (const o of others) recheck(st, o);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.deleteShipment.1", { id: { code: `${id}` } })));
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
  const about = (n: Notice) => linksFile(n.href, id) || namesFile(n.title.en, id) || namesFile(n.body.en, id);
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
  need(it && canRecordExemption(st, s, a, it), "not_exemptible", catalogued("refuse.notExemptible"));
  const no = ref.trim().slice(0, 80);
  need(no, "no_ref", catalogued("refuse.noRef"));
  const t = now();
  need(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t)), "bad_day", catalogued("refuse.badDay.2"));
  const q = exemptible(st, s, it)!;
  const day = on ? new Date(on).toISOString() : t;
  s.exemptions = [...(s.exemptions ?? []), { rule: it.rule!, type: it.type, label: it.label, body: q.body, ref: no, on: day, by: a.person, at: t }];
  s.checklist = s.checklist.filter((i) => i !== it);
  for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => k !== key);
  addEvent(s, t, renderBi(msg("history.recordExemption.1", { body: { body: q.body }, label: { name: it.label }, no: { code: `${no}` }, day: { date: day } }), { s }), nameOf(st, a));
  recheck(st, s);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.recordExemption.1", { body: { body: q.body, owns: true }, label: { name: it.label }, id: { code: `${s.id}` }, no: { code: `${no}` } }), { s }));
}

/**
 * In a sandbox, Sila's staff clear every shipment file at once, so trying Sila starts again from no files: each goes
 * as its importer's delete takes it, whatever it reached (the companies, their people and papers stay). Each company
 * that was on one is told once; the ledger keeps every file's history, as it keeps every change. Never outside a
 * sandbox, where files are records others keep.
 */
export function clearFiles(st: State, a: Actor, reason: string) {
  permFirst(st, a, "ops");
  need(canClearFiles(st, a), "not_sandbox", catalogued("refuse.notSandbox"));
  const why = reason.trim();
  need(why, "no_reason", catalogued("refuse.noReason.7"));
  const told = new Set<string>(), out = { docs: new Set<string>(), files: new Set<string>(), mails: new Set<string>() };
  let shared = false;
  const n = st.shipments.length;
  for (const s of [...st.shipments]) {
    for (const o of [...partiesOf(s), s.bank, s.sellerBank]) if (o && st.orgs[o] && !byLink(st, o)) told.add(o);
    shared ||= atCustoms(s);
    const r = removeFile(st, s);
    r.docs.forEach((x) => out.docs.add(x)); r.files.forEach((x) => out.files.add(x)); r.mails.forEach((x) => out.mails.add(x));
  }
  tell(st, "files.cleared", { told: [...told], customs: shared, why });
  audit(st, a, "admin", renderBi(msg("audit.clearFiles.1", { n: { n: n }, why: { code: `${why}` } })));
  return { docs: [...out.docs].sort(), files: [...out.files].sort(), mails: [...out.mails].sort() };
}

const TELEX = catalogued("actions.t17");

/** `awaiting`: a brokerage the importer invited, not on Sila yet, that the file is to wait for */
export type Correction = { codes?: string[];
  /** the goods' codes the form was opened on, sent with `codes`: a list someone changed meanwhile is refused, never
   * overwritten unseen (audit 228 KDR-13) */
  fromCodes?: string[]; payment?: Payment; collection?: Collection;
  /** by sea, the transport document the buyer and seller agreed on, until it is issued */
  billKind?: BlKind; exporter?: string; forwarder?: string | null; broker?: string; awaiting?: string;
  /** the agent at arrival who issues the delivery order (the line's at the port, the airline's cargo agent at the airport): one on Sila, or a company named by e-mail */
  agent?: string | NewParty;
  /** the delivery terms, when the deal changed: the Incoterms rule, and its named place from UN/LOCODE's list if the contract names one */
  terms?: { rule: string; place?: string; code?: string };
  /** by sea on a paper bill no bank holds title through: its originals surrendered at origin (a telex release), as the
   * buyer and seller agree, until the bill is in */
  telex?: boolean;
  /** the country the goods originate in, as the supplier's invoice states it and the certificate of origin certifies it */
  origin?: string };

/** The goods a correction names, as lines of Kuwait's tariff: once the supplier's invoice lists them, one per line. */
function codesNamed(st: State, s: Shipment, codes: string[]) {
  const listed = !!docOf(st, s, "INV")?.lines?.length;
  need(!listed || codes.length === s.lines.length, "invoice_lists_goods", catalogued("refuse.invoiceListsGoods"));
  const kw = tariffLines(codes.map((hs) => ({ hs })));
  need(!!kw || !tariffReady(), "goods_from_tariff", catalogued("refuse.goodsFromTariff.2"));
  notProhibited(kw);
  return { listed, kw };
}

/** The delivery terms a correction names, as the file writes them: the rule and its place (under C terms without one,
 *  the port or place the goods arrive at). */
function termsNamed(s: Shipment, t: NonNullable<Correction["terms"]>) {
  const rule = incotermOf(t.rule).rule;
  need(!!rule, "incoterm_rule", catalogued("refuse.incotermRule"));
  need(!t.code || placeCheck(t.code) !== null, "place_from_list", catalogued("refuse.placeFromList.2"));
  const arrival = !t.code && /^C/.test(rule) ? POSTS[s.post] : undefined;
  const code = t.code ?? arrival?.locode;
  const place = (t.code ? placeOn(t.code, s.mode === "air")?.name : undefined) ?? t.place?.trim() ?? arrival?.name.en ?? "";
  return { rule, code, next: `${rule} ${place}`.trim() };
}

/**
 * A change from one value to another, said once for every notice, e-mail and history line: none where the value didn't
 * change ("Goods: Flags and paving, hearth or wall tiles → Flags and paving, hearth or wall tiles", manual run E1, D803).
 * The correction's notices and the change put to the supplier each had their own builder; the walks hold every text to
 * it (workflow/text-props.ts changedToItself).
 */
/** What a change line names, as the trade names it; or a party by the part it plays (the agent, by mode). */
type ChangeField = "goods" | "code" | "codes" | "payment" | "delivery" | "transport" | "originals" | "arrives" | "terms" | "origin" | "supplier" | "forwarder" | "broker";
function changeLine(field: ChangeField | Bi, from: Bi, to: Bi): Bi | undefined {
  // (in either language: a code taken onto another line of the same heading, its English name the heading's both times
  // and its Arabic the line's own words, read "Luminaires and lighting fittings → Luminaires and lighting fittings";
  // the code's own line says the change. The facts plan's exceptions in the walks, D811)
  return from.en === to.en || from.ar === to.ar ? undefined : fragment(msg("act.change", { name: { msg: msg("act.changeField", { field: { key: typeof field === "string" ? field : "role" }, role: { text: typeof field === "string" ? { en: "", ar: "" } : field } }), opens: true }, from: { text: { en: from.en, ar: side(from.ar) } }, to: { text: { en: to.en, ar: side(to.ar) } } }));
}

/**
 * What a correction changes of the order the buyer and the seller agreed (`OrderTerms`), each term from what to what;
 * nothing when it changes none of them. Checked as it would be applied, so a change put to the supplier is one it can
 * accept.
 */
function orderChanges(st: State, s: Shipment, c: Correction): { c: OrderTerms; lines: Bi[]; fields: ChangeField[] } | undefined {
  const out: OrderTerms = {}, lines: Bi[] = [], fields: ChangeField[] = [];
  const line = (field: ChangeField, from: Bi, to: Bi) => { const said = changeLine(field, from, to); if (said) { lines.push(said); fields.push(field); } return !!said; };
  const unset = catalogued("actions.t18");
  // (the goods ordered, while they are the file's own lines; once the supplier's invoice lists them, new codes classify
  // the same goods again: the importer's and its broker's to decide for customs, not a change to the order)
  const codes = c.codes?.map((x) => x.replace(/\D/g, ""));
  if (codes?.length && codes.join() !== s.lines.map((l) => l.hs).join() && !docOf(st, s, "INV")?.lines?.length) {
    const { kw } = codesNamed(st, s, codes);
    out.codes = codes;
    // (a line added under the same heading keeps the goods' name: the codes say the change)
    const was = s.lines.map((l) => l.hs), many = codes.length > 1 || was.length > 1;
    if (!line("goods", s.goods, kw ? goodsName(kw) : b(listIn(codes, "en", { and: false }), listIn(codes, "ar", { and: false }))))
      line(many ? "codes" : "code", b(listIn(was, "en", { and: false }), listIn(was, "ar", { and: false })), b(listIn(codes, "en", { and: false }), listIn(codes, "ar", { and: false })));
  }
  if ((c.payment && c.payment !== s.payment) || (c.collection && c.collection !== s.collection)) {
    need(!s.bank || !bankAtWork(st, s, s.bank), "bank_at_work", catalogued("policy.t1"));
    const payment = c.payment ?? s.payment, collection = payment === "cad" ? c.collection ?? s.collection ?? "dp" : undefined;
    out.payment = payment; if (collection) out.collection = collection;
    line("payment", paymentOf(s)?.name ?? unset, paymentOf({ payment, collection })?.name ?? unset);
  }
  if (c.terms) {
    const { next } = termsNamed(s, c.terms);
    if (next !== s.incoterm) { out.terms = c.terms; line("delivery", termsWords({ incoterm: s.incoterm }), termsWords({ incoterm: next })); }
  }
  if (c.billKind && c.billKind !== s.billKind) {
    const name = (k?: BlKind) => BILL_KINDS.find((x) => x.k === k)?.name ?? unset;
    out.billKind = c.billKind; line("transport", name(s.billKind), name(c.billKind));
  }
  if (c.telex !== undefined && c.telex !== (s.originals?.how === "telex")) {
    const how = (t: boolean) => (t ? TELEX : catalogued("actions.t19"));
    out.telex = c.telex; line("originals", how(!c.telex), how(c.telex));
  }
  return lines.length ? { c: out, lines, fields } : undefined;
}

/**
 * Correcting a file's details after it was opened. The goods are corrected as their lines in Kuwait's tariff (once the
 * supplier's invoice lists them, its lines are the goods, each corrected to its line of the tariff);
 * the approvals follow the new lines, keeping everything already sent. The payment changes freely; a supplier or
 * forwarder can be swapped while they haven't sent anything (the old link stops, the new party gets its own); the
 * broker can change to another appointed broker.
 */
export function correctDetails(st: State, a: Actor, shipId: string, c: Correction, via?: "agreed") {
  // (the forwarder taken off by this correction, told once the rest are: audit R3-V-002)
  let forwarderOff: string | undefined;
  need(eblOn() || c.billKind !== "ebl", "ebl_off", EBL_OFF);
  const s = ship(st, shipId);
  // (a correction of the goods' codes alone: the file's broker gives them too, classifying the goods it declares)
  const codesOnly = !!c.codes?.length && (Object.keys(c) as (keyof Correction)[]).every((k) => k === "codes" || k === "fromCodes" || c[k] === undefined);
  need(!c.codes || !c.fromCodes || c.fromCodes.join() === s.lines.map((l) => l.hs).join(), "codes_changed", catalogued("refuse.codesChanged"));
  if (codesOnly && !amends(st, s, a)) {
    stillOpen(s);
    need(canReclassify(st, s, a), "not_importer", catalogued("refuse.notImporter.4"));
  } else needAmend(st, s, a);
  need(!c.exporter || c.exporter === s.exporter || actsForImporter(st, s, a), "client_names_supplier", catalogued("refuse.clientNamesSupplier"));
  // (one Sila removed from the platform is replaced whatever it sent)
  const gone = (org?: string) => !!org && !!st.orgs[org]?.removed;
  need(!c.exporter || c.exporter === s.exporter || untouched(s, s.exporter) || gone(s.exporter), "supplier_sent", catalogued("refuse.supplierSent"));
  need(c.forwarder === undefined || (c.forwarder ?? undefined) === s.forwarder || !s.forwarder || untouched(s, s.forwarder) || gone(s.forwarder), "forwarder_sent", catalogued("refuse.forwarderSent"));
  need(!c.exporter || c.exporter === s.exporter || nameable(st, c.exporter, "exporter"), "not_a_supplier", catalogued("refuse.notASupplier"));
  // (an eBL in Sila's register is issued to the supplier as its shipper: changing to one, or to it, with the supplier
  // named without its e-mail is refused)
  const offAfter = c.exporter && c.exporter !== s.exporter ? unreachable(st, c.exporter) : supplierUnasked(s);
  need((c.billKind ?? s.billKind) !== "ebl" || !offAfter, "supplier_email_ebl", catalogued("refuse.supplierEblEmail"));
  need(!c.forwarder || c.forwarder === s.forwarder || nameable(st, c.forwarder, "forwarder"), "not_a_forwarder", catalogued("refuse.notAForwarder"));
  need(!c.broker || c.broker === s.broker || !st.orgs[c.broker]?.suspended, "broker_suspended", catalogued("refuse.brokerSuspended"));
  need(!c.broker || c.broker === s.broker || inForce(st, s.importer, c.broker), "not_appointed", catalogued("refuse.notAppointed"));
  // what the shipping agent issues: the arrival notice and the delivery order
  need(!c.agent || hasAgent(s.mode), "no_agent_by_land", catalogued("refuse.noAgentByLand"));
  need(!c.billKind || s.mode === "sea", "not_by_sea", renderBi(msg("refuse.notBySea", { bl: { docType: "BL", a: true } })));
  // once the bill is in (issued in Sila, or sent), it is what it is: its holder can still ask for paper originals
  const bill = blItemOf(s);
  needSaid(!c.billKind || c.billKind === s.billKind || (!bill?.doc && s.bl?.state !== "issued"), "bill_in", msg("refuse.bill.inStays", { bill: { docType: billType(s) } }), { s });
  need(!c.agent || !s.agent || !s.checklist.some((i) => i.owner === s.agent && agentItem(st, i) && !!i.doc), "agent_sent", catalogued("refuse.agentSent"));
  // the telex release is the buyer's and the seller's to agree, for a paper bill no bank holds title through
  let telexNow = c.telex !== undefined && c.telex !== (s.originals?.how === "telex");
  needSaid(!telexNow || (!bill?.doc && s.bl?.state !== "issued"), "bill_in", msg("refuse.bill.inTelex", { bill: { docType: billType(s) } }), { s });
  need(!c.telex || !telexNow || (s.mode === "sea" && (c.billKind ?? s.billKind ?? "paper") === "paper" && !throughBanks({ payment: c.payment ?? s.payment })), "telex_banks",
    renderBi(msg("refuse.telexBanks", { telex: { docType: "TELEX" }, bl: { docType: "BL", a: true }, lc: { docType: "LC", a: true } })));
  // goods of no commercial value turned into a sale: the deal's proforma comes first, so only while the supplier has sent
  // nothing (once it has, the sale is a file of its own)
  // (a client off Sila: its file stays outside the banks and paper, whatever is corrected: policy.ts opensOn)
  need(opensOn(st, s.importer, { payment: c.payment ?? s.payment, billKind: c.billKind ?? s.billKind }), "client_off_sila",
    renderBi(msg("refuse.clientOffSila", { lc: { docType: "LC" }, ebl: { docType: "EBL" }, bl: { docType: "BL", a: true }, telex: { docType: "TELEX", a: true }, swb: { docType: "SWB", short: true, a: true } })));
  need(!c.payment || c.payment === "ncv" || s.payment !== "ncv" || untouched(s, s.exporter), "ncv_sent", catalogued("policy.t2"));
  // the country of origin: one of the world's, and not one the law bars
  need(!c.origin || !!COUNTRY[c.origin], "not_a_country", catalogued("refuse.notACountry"));
  // (the file as it would be: its goods, their origin, its supplier; one the law bars outright isn't made: audit LW-01)
  // (the first supplier's lines take the new origin; another supplier's keep their own)
  const anew = (l: { hs: string; origin?: string }) => ({ hs: l.hs, origin: c.origin && (!l.origin || l.origin === s.origin.country) ? c.origin : l.origin });
  const barred = c.origin || c.codes || c.exporter ? fullBanAt(c.codes ? c.codes.map((hs) => anew({ hs })) : s.lines.map(anew),
    { ...banFacts(st, s), ...(c.origin ? { origin: c.origin, originGroup: originGroup(c.origin) } : {}), ...(c.exporter ? { parties: partyCountries(st, [c.exporter, ...(s.suppliers ?? [])]) } : {}) }) : undefined;
  needSaid(!barred, "prohibited", () => fullBanWords(barred!));
  need(!c.awaiting || (!s.broker && !c.broker && st.mandates.some((m) => m.importer === s.importer && m.broker === c.awaiting && (m.state === "requested" || (m.state === "pending" && !st.orgs[c.awaiting!]?.member)))), "not_invited",
    catalogued("refuse.notInvited.2"));
  // the order the supplier accepted changes only as it agrees (the goods ordered, the delivery terms, the payment, the
  // transport document and its originals): the change is put to it, and the order stands as accepted until it answers
  // (answerOrderChange); another supplier named takes the order with any change waiting, as it reads it before accepting
  // an issued credit governs what the seller presents: its delivery terms change only by the credit's amendment, which
  // the issuing bank and the beneficiary agree to (UCP 600 Art. 10(a); audit SCN-002)
  const sameTerms = !c.terms || (c.terms.rule === incotermOf(s.incoterm).rule && (!c.terms.place || c.terms.place === incotermOf(s.incoterm).place));
  const fixedTerms = termsFixed(st, s);
  need(sameTerms || !fixedTerms, "credit_issued", fixedTerms ?? { en: "", ar: "" });
  const order = orderOf(s), waiting = order?.change, swapping = !!c.exporter && c.exporter !== s.exporter;
  if (waiting && swapping) { c = { ...waiting.c, ...c }; delete s.order!.change; }
  const put = via !== "agreed" && !swapping && order?.answer === "accepted" && !dealBehind(s) ? orderChanges(st, s, c) : undefined;
  if (put) {
    needSaid(!waiting, "change_pending", msg("refuse.changePending", { sup: { org: s.exporter } }), { st });
    // (what is put to the supplier leaves this correction; the rest of it, a reclassification among it, applies now)
    c = { ...c };
    for (const k of Object.keys(put.c) as (keyof OrderTerms)[]) delete c[k];
    if (put.c.payment) delete c.collection;
    if (put.c.telex !== undefined) telexNow = false;
  }
  const changed: DetailTerm[] = [];
  // what it was, to say each change from what to what
  const before = { goods: s.goods, codes: s.lines.map((l) => l.hs), payment: s.payment, billKind: s.billKind, exporter: s.exporter, forwarder: s.forwarder, agent: s.agent, broker: s.broker ?? s.awaitingBroker, origin: s.origin.country, telex: s.originals?.how === "telex" };
  const swap = (from: string, to: string) => swapParty(st, s, from, to);
  // a party the correction brings in hears of the file from its own request, not as a correction
  const fresh = new Set<string>();
  const ask = (to: string) => {
    fresh.add(to);
    // (not what waits for the credit, the payment or the proforma, nor a freight invoice before the loading: bank.ts askedNow)
    const keys = askedNow(st, s, to).map((i) => i.key);
    if (!keys.length) return;
    requestOf(st, s, to, a.org, keys);
    // a supplier named in place of another reads the order first, as the first one did: its documents follow its acceptance
    if (to === s.exporter && orderAwaited(s)) { orderSent(st, s); return; }
    tell(st, "documents.asked", { s, to, by: a.org, keys });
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
    for (const it of moved.added) if (!it.doc) { const paper = paperOf(st, s.importer, it.type, s.broker); if (paper) { it.doc = paper.id; it.state = "checked"; } }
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
      s.bl.state = "changes"; s.bl.revise = "goods";
      // (its issuer hears it from the act table: bl.draft)
      addEvent(s, now(), renderBi(msg("history.correctDetails.1", { issuer: { org: s.bl.issuer } }), { st }), SILA);
    }
    changed.push("goods");
  }
  if ((c.payment && c.payment !== s.payment) || (c.collection && c.collection !== s.collection)) {
    // a bank that issued the credit is bound by it (UCP 600, Art. 7(b), 10(a)), and one presenting a collection acts on
    // its instructions: the payment stays while either is at work
    need(!s.bank || !bankAtWork(st, s, s.bank), "bank_at_work", catalogued("policy.t1"));
    s.payment = c.payment ?? s.payment;
    if (s.payment === "cad") s.collection = c.collection ?? s.collection ?? "dp"; else delete s.collection;
    // financing goes with a payment through the banks against payment: another payment ends it
    if (s.financing && !financeable(s)) { delete s.financing; changed.push("financing"); }
    // the payment's own papers follow: the proforma and the credit under a credit, the draft under a collection against acceptance
    const moved = repay(st, s);
    // (the invoice is the supplier's proforma for customs with goods of no commercial value, its commercial invoice otherwise)
    nameItems(st, s);
    for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.correctDetails.2", { label: { name: it.label } })), SILA);
    for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.correctDetails.3", { label: { name: it.label } })), SILA);
    // what the supplier and the forwarder are asked for follows: a deal that now comes first, a credit or a payment to wait for
    requestsFollow(st, s, s.importer, moved);
    changed.push("payment");
  }
  if (c.billKind && c.billKind !== s.billKind) {
    // (one multimodal bill from origin is the forwarder's, on paper)
    need(!s.multimodal || c.billKind === "paper", "multimodal_paper", MULTIMODAL_PAPER);
    s.billKind = c.billKind;
    if (bill) bill.label = { ...DOC[transportDocType(s)].name };
    // a draft in the making follows: a sea waybill is straight to its consignee, never the shipper's order; a bill of
    // lading to order, as drafted
    // a draft eBL in the making goes: a paper bill or a sea waybill is uploaded as the line or forwarder issued it
    if (s.bl && !s.bl.doc && c.billKind !== "ebl") { delete s.bl; addEvent(s, now(), renderBi(msg("history.correctDetails.draftDropped")), nameOf(st, a)); }
    changed.push("transport");
  }
  if (telexNow) {
    if (c.telex) s.originals = { how: "telex" }; else delete s.originals;
    changed.push("originals");
  }
  // a telex release agreed at opening lapses with a bank holding title through the bill, or with another kind of bill
  if (s.originals?.how === "telex" && !bill?.doc && (throughBanks(s) || (s.billKind ?? "paper") !== "paper")) delete s.originals;
  if (c.origin && c.origin !== s.origin.country) {
    // the importer's own lines take it (the supplier's invoice states each line's own); the goods still leave from where
    // they did
    const from = s.origin.from ?? s.origin.country;
    s.origin = { country: c.origin, ...(from !== c.origin ? { from } : {}), ...(from !== c.origin && s.origin.freeZone ? { freeZone: true as const } : {}), ...(s.origin.place ? { place: s.origin.place } : {}), ...(s.origin.locode ? { locode: s.origin.locode } : {}) };
    s.lines = s.lines.map((l) => (l.estimate ? { ...l, origin: c.origin! } : l));
    // the certificate of origin's form follows (GCC, Arab, other), and the goods' approvals by origin
    const moved = recarry(st, s), goods = retariff(st, s);
    moved.added.push(...goods.added); moved.dropped.push(...goods.dropped);
    for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.correctDetails.5", { label: { name: it.label } })), SILA);
    for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.correctDetails.6", { label: { name: it.label } })), SILA);
    requestsFollow(st, s, s.importer, moved);
    // and the certificate each invoice calls for under the new origin, asked of its sender with the reason
    applyInvoice(st, s);
    agenciesLeft(st, s);
    changed.push("origin");
  }
  if (c.terms) {
    const { rule, code, next } = termsNamed(s, c.terms);
    if (next !== s.incoterm) {
      s.incoterm = next; delete s.termsFrom; delete s.termsPlace;
      if (code) s.termsCode = code; else delete s.termsCode;
      const moved = reterms(st, s);
      // (who sends the transport document follows: under EXW the buyer's own carrier issues it to the buyer)
      for (const i of s.checklist) if (stillToCome(i) && i.owner !== s.line && st.rules.find((r) => r.id === i.rule)?.owner === "forwarder") i.owner = ownerOf("forwarder", s);
      requestsFollow(st, s, s.importer, moved);
      for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.correctDetails.7", { rule: { code: `${rule}` }, label: { name: it.label } })), SILA);
      for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.correctDetails.8", { rule: { code: `${rule}` }, label: { name: it.label } })), SILA);
      changed.push("terms");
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
    // (the new one named without its e-mail: asked nothing, its documents added for it; Shipment.supplierOff)
    if (unreachable(st, c.exporter)) s.supplierOff = a.org; else delete s.supplierOff;
    s.exporter = c.exporter; ask(c.exporter); changed.push("supplier"); offRows(st, s);
  }
  if (c.forwarder !== undefined && (c.forwarder ?? undefined) !== s.forwarder && (!s.forwarder || untouched(s, s.forwarder))) {
    const next = c.forwarder ?? undefined, was = s.forwarder;
    // a forwarder in Kuwait acts as the agent at arrival too, as at opening: the new one takes the place of the one it
    // replaces there, or the place one that declined left empty (without a forwarder, the line's agent handles arrival)
    const asAgent = hasAgent(s.mode) && (!s.agent || s.agent === was);
    if (was) swap(was, next ?? s.exporter);
    s.forwarder = next;
    if (was) forwarderOff = was;
    if (asAgent) s.agent = next && isHome(st.orgs[next]?.country) ? next : undefined;
    // what a forwarder issues follows it: the transport document, the freight invoice under E and F terms, and as the
    // agent at arrival the delivery order (with no agent, the broker collects it)
    for (const i of s.checklist) {
      const kind = st.rules.find((r) => r.id === i.rule)?.owner;
      if (stillToCome(i) && (kind === "forwarder" || kind === "freight" || (kind === "agent" && asAgent))) i.owner = ownerOf(kind, s);
    }
    if (next) ask(next);
    changed.push("forwarder");
  }
  if (c.agent) {
    const next = partyFor(st, c.agent, "carrier", s.mode, s);
    need(next && (st.orgs[next].kind === "carrier" || next === s.forwarder), "no_agent", catalogued("refuse.noAgent"));
    if (next !== s.agent) {
      // the old agent's link stops asking for them (a forwarder keeps what else it owes); the new one gets its own,
      // told what it issues and when: the delivery order, once the goods arrive
      moveAgent(st, s, next, a.org);
      fresh.add(next);
      changed.push("agent");
    }
  }
  const was = s.broker;
  // the importer's choice of its broker is put to the broker, as each shipment is the broker's to accept or decline: the
  // file stays with the one it has until then (askBroker tells the broker and records it)
  const putTo = !!c.broker && c.broker !== s.broker && a.org !== c.broker && engaged(st, s.importer, c.broker);
  if (putTo && !(s.awaitingBroker === c.broker && s.brokerAskedAt)) askBroker(st, a, s, c.broker!);
  if (!putTo && c.broker && c.broker !== s.broker && inForce(st, s.importer, c.broker)) {
    giveToBroker(st, s, c.broker);
    tell(st, "file.givenToBroker", { s, broker: c.broker });
    changed.push("broker");
  }
  if (c.awaiting && c.awaiting !== s.awaitingBroker) {
    awaitBroker(st, s, c.awaiting);
    delete s.brokerAskedAt;
    changed.push("broker");
  }
  if (put) putOrderChange(st, a, s, put);
  if (!changed.length) return;
  recheck(st, s);
  // a declaration prepared from the file as it was is prepared again from the corrected one: back to be prepared, with
  // what changed said to its broker (the licensed broker approves it on the file as it now stands)
  const onSheet: DetailTerm[] = ["goods", "payment", "terms", "origin", "supplier", "transport", "originals", "credit"];
  const reprepare = s.declaration.state === "draft" && changed.some((x) => onSheet.includes(x));
  if (changed.some((x) => onSheet.includes(x))) declarationChanged(st, s);
  // (the goods' codes, each one changed from what to what: a classification is on record by its codes, never only by the
  // goods' new name; run G, 10 November: the broker's change read "Details corrected: goods")
  const recoded = before.codes.length === s.lines.length ? s.lines.map((l, i) => [before.codes[i], l.hs] as const).filter(([x, y]) => x !== y) : [];
  const codesWas = listIn(recoded.map(([x]) => dotted(x)), "en", { and: false }), codesNow = listIn(recoded.map(([, y]) => dotted(y)), "en", { and: false });
  const list = { list: changed.map((k) => ({ msg: msg("detail.term", { k: { key: k }, agent: { text: lowerAgent(s.mode) }, lc: { docType: "LC" } }) })), join: "bare" as const };
  const recodedIn = msg("act.recoded", { n: { n: recoded.length }, was: { text: { en: codesWas, ar: side(codesWas) } }, now: { text: { en: codesNow, ar: side(codesNow) } } });
  addEvent(s, now(), renderBi(msg("history.correctDetails.9", { list, recoded: { key: recoded.length ? "yes" : "no" }, recodedIn: { msg: recodedIn, inside: true } }), { st, s }), nameOf(st, a));
  // each party hears what concerns it, each change from what to what: the goods, the terms and the parties go to
  // everyone on the file, the importer's choice of broker to the brokers alone (the one it goes to hears of the file)
  const none = catalogued("actions.t20"), name = (id?: string) => (id ? orgName(st, id) : none);
  const pay = (k?: Payment) => PAYMENTS.find((x) => x.k === k)?.name ?? catalogued("actions.t18");
  const billName = (k?: BlKind) => BILL_KINDS.find((x) => x.k === k)?.name ?? catalogued("actions.t18");
  // (a line from a value to the same value isn't a change: a code changed under the same heading keeps the goods' name,
  // and read "Goods: Flags and paving, hearth or wall tiles → Flags and paving, hearth or wall tiles"; manual run E1)
  const line = changeLine;
  const lines = (which: "shared" | "all") => [
    changed.includes("goods") && line("goods", before.goods, s.goods),
    recoded.length > 0 && line(recoded.length > 1 ? "codes" : "code", b(codesWas, codesWas), b(codesNow, codesNow)),
    changed.includes("payment") && line("payment", pay(before.payment), pay(s.payment)),
    changed.includes("transport") && line("transport", billName(before.billKind), billName(s.billKind)),
    changed.includes("originals") && line("originals", before.telex ? TELEX : catalogued("actions.t19"), s.originals?.how === "telex" ? TELEX : catalogued("actions.t19")),
    changed.includes("origin") && line("origin", land(before.origin), land(s.origin.country)),
    changed.includes("supplier") && line("supplier", name(before.exporter), name(s.exporter)),
    changed.includes("forwarder") && line("forwarder", name(before.forwarder), name(s.forwarder)),
    changed.includes("agent") && line(agentRoleOf(st, s), name(before.agent), name(s.agent)),
    which === "all" && changed.includes("broker") && line("broker", name(before.broker), name(s.broker ?? s.awaitingBroker)),
    which === "all" && reprepare && catalogued("actions.t21"),
  ].filter((x): x is Bi => !!x);
  const shared = changed.filter((x) => x !== "broker"), brokers = [...new Set([was, s.broker].filter((x): x is string => !!x))];
  // (the act whole in the title; the line the file, and the list what changed: the line said the title again)
  const title = fileTitled(s, msg("title.correctDetails.1", { actor: { org: a.org, role: true } }));
  const tellOne = (org: string, which: "shared" | "all") => {
    if (doneOnLink(st, s, org)) return;
    // the broker it was taken from reads that, not the correction: the file is no longer its to read
    if (org === was && was !== s.broker) toldTaken(st, s, org, msg("act.correctDetails.1", { actor: { org: a.org, role: true } }));
    else tell(st, "file.corrected", { s, to: org, title, lines: lines(which) });
  };
  // (a classification alone is told on the importer's side: the supplier, its forwarder and the carrier send nothing new)
  const onlyClassified = classified && changed.every((x) => x === "goods");
  if (shared.length) for (const p of new Set(partiesOf(s))) if (p !== a.org && !brokers.includes(p) && !fresh.has(p) && !(via === "agreed" && p === s.exporter) && !(onlyClassified && !importerSeat(s, p))) tellOne(p, "shared");
  for (const p of brokers) if (p !== a.org && (p === was || shared.length)) tellOne(p, "all");
  // the forwarder it was taken from reads that it went to another (it is no longer on the file, so the loop above passes it)
  if (forwarderOff && forwarderOff !== a.org && !partiesOf(s).includes(forwarderOff) && !doneOnLink(st, s, forwarderOff))
    tell(st, "forwarder.fileTaken", { s, forwarder: forwarderOff, what: msg("act.correctDetails.forwarder", { actor: { org: a.org, role: true } }) });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.correctDetails.1", { list, id: { code: s.id } }), { st, s }));
}

/** A term of the file a correction changes, by its key: named by the catalogue's "detail.term". */
type DetailTerm = "goods" | "financing" | "payment" | "credit" | "transport" | "originals" | "origin" | "terms" | "supplier" | "forwarder" | "agent" | "broker";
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
  need(s.declaration.state === "not_ready" || s.declaration.state === "draft", "declared", catalogued("refuse.declared"));
  const moving = (c.mode !== undefined && c.mode !== s.mode) || (c.post !== undefined && c.post !== s.post);
  need(canSetCarriage(st, s, a) && (!moving || amends(st, s, a)), "not_yours", catalogued("refuse.notYours.9"));
  needSaid(!shipped(s) && s.bl?.state !== "issued", "transport_in", msg("refuse.transportIn", { doc: { docType: transportRow(s)?.type ?? transportRowType(s) } }), { s });
  need(s.payment !== "lc" || !creditOf(st, s), "credit_in", renderBi(msg("refuse.creditIn", { lc: { docType: "LC" } })));
  const mode = c.mode ?? s.mode, post = c.post ?? (mode === s.mode ? s.post : ""), at = POSTS[post], from = s.origin.from ?? s.origin.country;
  need(!!at && at.mode === mode, "post_mode", catalogued("refuse.postMode"));
  need(postTakes(at, from), "post_border", catalogued("refuse.postBorder"));
  const bulk = c.bulk ?? (mode === "sea" && !!s.bulk), multimodal = c.multimodal ?? (mode === s.mode && !!s.multimodal);
  // (a line arranges it as its door delivery, by sea in containers: a chartered vessel has no line, run C18)
  need(carriageOf({ mode, bulk }) === "sea" || s.clearance?.as !== "line", "line_by_sea", catalogued("refuse.lineBySea"));
  need(!multimodal || (!bulk && (mode !== "sea" || (s.billKind ?? "paper") === "paper")), "multimodal_paper", MULTIMODAL_PAPER);
  need(!bulk || mode === "sea", "bulk_sea", BULK_SEA);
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
      for (const i of s.checklist) if (stillToCome(i) && agentItem(st, i)) i.owner = ownerOf("agent", s);
      for (const r of st.requests) if (r.shipment === s.id && r.to === old && r.state === "open") { r.keys = r.keys.filter((k) => s.checklist.find((i) => i.key === k)?.owner === old); if (!r.keys.length) r.state = "done"; }
    }
  }
  s.post = post;
  // (the new post's notice: what is due before arrival keeps to it; OD-74)
  const notice = postNotice(st, post);
  if (notice) s.postNotice = notice; else delete s.postNotice;
  redue(st, s);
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
  for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.setCarriage.1", { label: { name: it.label } })), SILA);
  for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.setCarriage.2", { label: { name: it.label } })), SILA);
  requestsFollow(st, s, s.importer, moved);
  recheck(st, s);
  const way = carriageName(s);
  const lines = [
    (was.mode !== s.mode || was.post !== s.post) && changeLine("arrives", POSTS[was.post]?.name ?? b(was.post, was.post), POSTS[s.post].name),
    way.en !== was.way.en && fragment(msg("filePage.amendmentBlock.1", { was: { text: { en: was.way.en, ar: side(was.way.ar) } }, now: { text: { en: way.en, ar: side(way.ar) } } })),
    termsMoved && fragment(msg("act.change", { name: { msg: msg("act.changeField", { field: { key: "terms" }, role: { text: { en: "", ar: "" } } }), opens: true }, from: { text: { en: termsWere.en, ar: side(termsWere.ar) } }, to: { text: { en: s.incoterm ?? "", ar: side(termsWords(s).ar) } } })),
  ].filter((x): x is Bi => !!x);
  addEvent(s, now(), renderBi(msg("history.setCarriage.how", { lines: { list: lines.map((x) => ({ text: x })), join: "semi" } })), nameOf(st, a));
  // (the post, the mode or the terms the declaration is made from: audit CR5-001)
  declarationChanged(st, s);
  for (const p of new Set(partiesOf(s))) if (p !== a.org && !doneOnLink(st, s, p))
    // (each change once: the lines say them, in the notice and the e-mail alike; the line said them again before it)
    tell(st, "carriage.set", { s, to: p, by: a.org, lines });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setCarriage.1", { id: { code: `${s.id}` } })));
}


/**
 * A paper bill of lading no bank holds title through: whoever holds its full set of originals has the carrier release it
 * by telex instead of sending them, surrendering them at the carrier's office at origin, as it agrees with the buyer
 * (usually once paid). No original goes to the importer then; the agent at arrival issues the delivery order on its
 * carrier's release.
 */
export function releaseByTelex(st: State, a: Actor, shipId: string, ref = "") {
  const s = ship(st, shipId);
  need(canReleaseByTelex(st, s, a), "not_yours", catalogued("refuse.notYours.10"));
  const no = ref.trim().slice(0, 80);
  s.originals = { ...s.originals!, how: "telex", ...(no ? { ref: no } : {}) };
  addEvent(s, now(), renderBi(msg("history.releaseByTelex.surrendered", { from: { org: a.org, role: true }, ref: { code: (no)?.trim() ?? "" } }), { st, s }), nameOf(st, a));
  const title = fileTitled(s, msg("title.releaseByTelex.1", { from: { org: a.org, role: true }, bill: { docType: "BL" } }));
  tell(st, "bills.telexReleased", { s, by: a.org, title, agent: agentIs(st, s) });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.releaseByTelex.1", { bill: { docType: "BL" }, id: { code: `${s.id}` } }), { st, s }));
}

export function setShared(st: State, a: Actor, shipId: string, shared: boolean) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canShare(st, a, s), "not_consented", catalogued("refuse.notConsented"));
  if (shared) delete s.customs.declined; else s.customs.declined = true;
  // the consent given as the file opened, to send it as the broker accepts, withdrawn before they do
  if (!shared && s.customs.shareOnAccept && !s.customs.shared) {
    delete s.customs.shareOnAccept;
    addEvent(s, now(), renderBi(msg("history.setShared.notOnAccept")), nameOf(st, a), "gov");
    return;
  }
  if (s.customs.shared === shared) return;
  s.customs.shared = shared;
  if (shared) { s.customs.sharedAt = now(); s.customs.sharedBy = a.person; delete s.customs.withdrawnAt; }
  // (withdrawn from a desk that had it: the desk keeps its number alone, "Access withdrawn"; audit PRC-02)
  else if (s.customs.reachedAt) s.customs.withdrawnAt = now();
  addEvent(s, now(), renderBi(msg("history.setShared", { shared: { key: shared ? "yes" : "no" } })), nameOf(st, a), "gov");
  // only a desk the file had reached hears of it again, or that it is withdrawn; consent alone sends nothing
  const reached = [...(s.customs.reachedAt ? [CUSTOMS] : []), ...(s.customs.agencies ?? [])];
  tell(st, "file.shared", { s, by: a.org, shared, desks: reached });
  audit(st, a, wsOf(st, a.org), shared ? renderBi(msg("audit.setShared.1", { id: { code: `${s.id}` } })) : renderBi(msg("audit.setShared.2", { id: { code: `${s.id}` } })));
}

/** The name a party has on a file, for a release: its role there, or (customs) the post. */
export function partyName(st: State, s: Shipment, org: string): Bi {
  if (org === CUSTOMS) return customsAt(s.post);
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
  // customs and the agencies get a file together (the owner, 14 December: the same trigger): sending to one of them
  // sends what each uses to every body the file reaches, never to one ahead of the others
  if (!plan?.length && tags.some((o) => isGov(st, o)))
    for (const o of targets) if (isGov(st, o) && !tags.includes(o) && !getsLater(st, s, o) && ids.some((d) => needsDoc(st, s, o, d) && !seesDoc(st, s, o, d))) tags.push(o);
  const on = docsOn(s);
  // a declared file sends only answers to what customs or an agency asked on the declaration, to the body that asked
  const answers = (d: string) => s.checklist.some((i) => i.doc === d && !!i.question);
  if (!isClosed(s) || !ids.every(answers) || !tags.every((o) => isGov(st, o))) stillOpen(s);
  need(targets.length, "not_releaser", catalogued("refuse.notReleaser"));
  need(tags.length && ids.length, "nothing_to_release", catalogued("refuse.nothingToRelease"));
  const early = tags.find((o) => getsLater(st, s, o));
  const set = commercialSetSaid(s);
  const when = early === CUSTOMS ? renderBi(msg("act.sendDocs.1", { many: { key: set.many ? "yes" : "no" }, set: { msg: set.said } }))
    : early ? agencyWhen(st, st.orgs[early]) : undefined;
  need(!when, "not_yet", when ?? { en: "", ar: "" });
  need(tags.every((o) => targets.includes(o)), "not_a_party", catalogued("refuse.notAParty"));
  need(ids.every((d) => on.includes(d) && seesDoc(st, s, a.org, d)), "not_your_document", catalogued("refuse.notYourDocument"));
  // each party gets only the documents it uses (view.ts needsDoc): a party that uses none of them isn't sent any
  const idle = tags.find((o) => !ids.some((d) => needsDoc(st, s, o, d)));
  needSaid(!idle, "not_used_by_gov", msg("refuse.notUsedByGov", { gov: { org: idle ?? "" } }), { st, s });
  const route = plan?.length ? new Map(plan.map((x) => [x.doc, new Set(x.to)])) : undefined;
  need(!plan?.length || plan.every((x) => ids.includes(x.doc) && x.to.every((o) => tags.includes(o))) && ids.every((d) => route!.has(d)), "plan_mismatch",
    catalogued("refuse.planMismatch"));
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
    const n = docNamed(s, st.docs[d]), o = to ? st.orgs[to] : undefined;
    return o && [o.short.en, o.name.en].some((x) => n.en.endsWith(` (${x})`)) ? b(n.en.replace(/ \([^)]*\)$/, ""), n.ar.replace(/ \([^)]*\)$/, "")) : n;
  };
  // (a list in one line: "Commercial invoice, bill of lading", never "…, Bill of lading", run K3's e-mails)
  // (two of a kind, each by its number: customs' notice of a file with two suppliers' invoices read "Broker appointment,
  // commercial invoice, commercial invoice", the walks of 14 November)
  const each = (xs: string[], to?: string) => {
    const ns = xs.map((d) => named(d, to)), twice = (n: Bi) => ns.filter((m) => m.en === n.en).length > 1;
    return ns.map((n, i) => { const no = st.docs[xs[i]].number; return twice(n) && no ? fragment(msg("act.sendDocs.2", { n: { text: n }, no: { code: `${no}` } })) : n; });
  };
  const names = (xs: string[], to?: string) => listBi(each(xs, to), { things: true, and: false });
  // the same documents as typed values, for a sentence that names them inside it (two of a kind, each by its number)
  const docRefs = (xs: string[]): RefOf["list"] => {
    const ns = xs.map((d) => docNamed(s, st.docs[d]).en);
    return { list: xs.map((d, i) => ({ doc: d, ...(ns.filter((m) => m === ns[i]).length > 1 && st.docs[d].number ? { numbered: true as const } : {}) })), join: "bare" };
  };
  // what went out: only the documents someone received
  const out = [...new Set([...groups.values()].flatMap((g) => g.docs))];
  const n = out.length;
  // one step for what went to the trade's parties, and one for what went to customs and the agencies, which is the
  // importer's side's and theirs to read (view.ts seesGovSide)
  const step = (who: string[], audience?: "gov") => {
    const gs = [...groups.values()].map((g) => ({ to: g.to.filter((o) => who.includes(o)), docs: g.docs })).filter((g) => g.to.length && g.docs.length);
    if (!gs.length) return;
    const docs = [...new Set(gs.flatMap((g) => g.docs))], k = docs.length;
    const cnt = counted("document", k, "obj"), how = { key: auto ? "yes" : "no" };
    const to = (xs: string[]) => ({ list: xs.map((o) => ({ org: o })) });
    // (the documents as typed values: inside the sentence each reads in lower case, as the catalogue places it; manual
    // run 5, M73: "…: Certificate of analysis, commercial invoice")
    const said = gs.length === 1 ? msg("history.sent", { auto: how, count: cnt, to: to(gs[0].to), docs: docRefs(docs) })
      : msg("history.sentEach", { auto: how, count: cnt, groups: { list: gs.map((g) => ({ msg: msg("history.sentTo", { to: to(g.to), docs: docRefs(g.docs) }) })), join: "semi" } });
    addEvent(s, now(), renderBi(said, { st, s }), auto ? orgName(st, a.org) : nameOf(st, a), audience);
  };
  step(tags.filter((o) => !isGov(st, o)));
  step(tags.filter((o) => isGov(st, o)), "gov");
  // sending to customs or an agency is the importer's consent to their seeing the file before arrival
  if (tags.some((o) => o === CUSTOMS || st.orgs[o]?.kind === "agency") && !s.customs.shared) s.customs = { ...s.customs, shared: true, sharedAt: now(), sharedBy: a.person };
  let readyWith: { by: Bi; n: number; names: Bi } | undefined;
  for (const [o, xs] of fresh) {
    if (!xs.length) continue;
    // customs and the agencies: the file reaches them with these documents, one notice; later ones show on their desk
    if (o === CUSTOMS) { reachCustoms(st, s, each(xs)); continue; }
    if (st.orgs[o]?.kind === "agency") { reachAgency(st, s, o, each(xs, o)); continue; }
    // (one replacing a version this party had: said as a correction, with what changed, as the importer hears it; the
    // owner, 7 November; manual run M8 F110, the broker and forwarder read only "sent you the commercial invoice")
    const one = xs.length === 1 ? st.docs[xs[0]] : undefined, was = one?.supersedes ? st.docs[one.supersedes] : undefined;
    if (one && was && seesDoc(st, s, o, was.id)) {
      const changed = versionChanges(was, one, s.mode);
      if (byLink(st, o)) requestOf(st, s, o, s.importer);
      const fem = arFem(named(xs[0]).ar);
      tell(st, "documents.correctedSent", { s, to: o, by: a.org, what: named(xs[0]), changed, fem });
      continue;
    }
    // (to the broker, documents that make the file ready to declare go in that notice, after this loop: one e-mail)
    if (o === s.broker && brokerToBeTold(st, s)) { readyWith = { by: b(orgName(st, a.org).en, subjAr(st, s, a.org)), n: xs.length, names: { en: lowerFirst(names(xs).en), ar: names(xs).ar } }; continue; }
    // a party that works from links gets one for the file if it has none (a line asked only to look)
    if (byLink(st, o)) requestOf(st, s, o, s.importer);
    // (one document is named by the title already: its line says the file, never the name again; several, their names)
    // (the documents another party sent into Sila are named as theirs, passed on by the sender: the broker read the
    // importer as the sender of the supplier's documents, audit run 2 t4-18)
    const from = [...new Set(xs.map((d) => st.docs[d].addedFor ?? st.docs[d].submittedBy))];
    tell(st, "documents.sent", { s, to: o, by: a.org, one: xs.length === 1 ? named(xs[0]) : undefined, n: xs.length, names: names(xs),
      ...(from.length === 1 && from[0] !== a.org && from[0] !== o ? { from: from[0], fem: arFem(named(xs[0]).ar) } : {}) });
  }
  for (const d of ids) answerWith(st, s, d);
  // what reached the broker may make the file ready for it; what went only to others leaves it as it was (it heard)
  if (s.broker && fresh.get(s.broker)?.length) tellBrokerIfReady(st, s, undefined, readyWith);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendDocs.1", { auto: { key: auto ? "yes" : "no" }, count: counted("document", n, "obj"), id: { code: `${s.id}` }, parties: { list: tags.map((o) => ({ org: o })), join: "and" } }), { st, s }));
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
  // (in the name of whoever holds the importer's seat: the importer, or the broker doing its part for a client off Sila,
  // which has no people; before, a client off Sila's file sent nothing automatically: audit t5-01, ws4-25)
  const hand = importerHand(s), set = st.people[s.autoRelease.by];
  const who = set && set.org === hand && !set.left ? s.autoRelease.by : Object.keys(st.people).find((k) => st.people[k].org === hand && !st.people[k].left);
  if (!who) return undefined;
  const a = { org: hand, person: who };
  const targets = releaseTargets(st, a, s);
  const plan = (releasePlan(st, s)?.plan ?? [])
    .map((x) => ({ doc: x.doc, to: x.to.filter((o) => targets.includes(o) && needsDoc(st, s, o, x.doc)) }))
    .filter((x) => x.to.length && seesDoc(st, s, hand, x.doc));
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
  need(canSetDistribution(st, a, s), "not_importer", catalogued("refuse.notImporter.5"));
  if (!!s.autoRelease === auto) return;
  if (auto) s.autoRelease = { by: a.person, at: now() }; else delete s.autoRelease;
  addEvent(s, now(), renderBi(msg("history.setDistribution", { auto: { key: auto ? "yes" : "no" } })), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), auto ? renderBi(msg("audit.setDistribution.1", { id: { code: `${s.id}` } })) : renderBi(msg("audit.setDistribution.2", { id: { code: `${s.id}` } })));
  distribute(st, s);
}

/**
 * The importer's own document, signed into its file, goes in the same act to the parties that use it (its broker, and
 * customs and the agencies once the file is shared with customs): sending it is its consent, so there's no second
 * release. Anyone else's waits for the importer's release, or goes as it comes in on a file set to send
 * automatically (docs/adr/0014).
 */
function shareOwn(st: State, a: Actor, s: Shipment, id: string) {
  if (!importerSeat(s, a.org) || s.cancelled) return;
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
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  need(actsAsImporter(st, s, a), "not_importer", catalogued("refuse.notImporter.6"));
  const ids = [...new Set(docs)], keys = [...new Set(ask)];
  need(ids.length || keys.length, "nothing_shared", catalogued("refuse.nothingShared"));
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", catalogued("refuse.notABank.2"));
  const on = docsOn(s);
  need(ids.every((d) => on.includes(d) && seesDoc(st, s, a.org, d)), "not_your_document", catalogued("refuse.notYourDocument"));
  // a bank works with the trade documents: never the broker's appointment or the company's own papers
  need(!ids.some((d) => notForBank(st.docs[d])), "not_for_bank", catalogued("refuse.notForBank"));
  const items = keys.map((k) => s.checklist.find((i) => i.key === k));
  need(items.every((i) => i && i.owner === s.importer && isOpen(i) && BANK_DOCS.includes(i.type)), "not_askable",
    catalogued("refuse.notAskable"));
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
  const id = named(st, bank, "bank", undefined, s);
  const collecting = s.payment === "cad" && !s.bank;
  if (throughBanks(s) && !s.bank) s.bank = id;
  // one space per bank on the file, open for SPACE_DAYS from when it opened
  let space = bankSpace(st, s, id);
  if (!space) {
    space = { id: uid("REQ"), shipment: s.id, from: a.org, to: id, keys: [], at: now(), token: newToken(), via: "link", state: "open", until: addDays(now(), SPACE_DAYS) };
    st.requests.push(space);
  }
  for (const it of items) it!.owner = id;
  space.keys = [...new Set([...space.keys, ...keys])];
  if (ids.length) s.releases = [...(s.releases ?? []), { id: uid("RL"), at: now(), org: a.org, by: a.person, to: [id], docs: ids, until: space.until }];
  const list = (xs: Bi[]) => ({ en: listIn(xs.map((x) => x.en), "en", { and: false }), ar: listIn(xs.map((x) => x.ar), "ar") });
  const shared = list(ids.map((d) => docOn(s, st.docs[d].type))), asked = list(items.map((i) => i!.label));
  // one sentence: "Shared the invoice with X; asked it for the letter of credit", or "Asked X for the letter of credit"
  // ("the proforma invoice and the import licence": the last of a list joined by "and")
  addEvent(s, now(), renderBi(msg("act.bankShared", { sent: { key: ids.length ? "yes" : "no" }, shared: theEach(ids.map((d) => docOn(s, st.docs[d].type))), bank: { org: id }, asked: { key: keys.length ? "yes" : "no" }, askedList: theEach(items.map((i) => i!.label)) }), { st }), nameOf(st, a), "applicant");
  if (lcAsk && !proforma) goneAhead(st, s, a, "bank:lc", [flag("no_proforma", renderBi(msg("block.noProforma", { pro: { docType: "PROFORMA" } })))]);
  const missing = permits.filter(isOpen);
  if (missing.length) { const r = renderBi(msg("act.creditBeforePermits", { items: theEach(itemsNamed(s, missing)), many: { key: missing.length > 1 ? "yes" : "no" } })); goneAhead(st, s, a, "bank:permit", [flag("no_permit", r)]); }
  tell(st, "bank.sharedWith", { s, bank: id, by: a.org, asked: keys.length ? items.map((i) => i!.label) : [], against: !!(lcAsk && proforma), proforma: proforma?.number ?? "", body: ids.length ? shared : asked });
  // (the bank this makes the collecting bank: the seller hears which bank collects, as when the importer names it, nameBank)
  if (collecting && s.exporter) tellCollectingBank(st, s, a, id);
  audit(st, a, "trade", renderBi(msg("audit.shareWithBank.1", { id: { code: `${s.id}` }, bankName: { org: id }, length: { n: ids.length }, length2: { n: keys.length } }), { st }));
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
  need(!!licensed, "bank_not_licensed", catalogued("refuse.bankNotLicensed"));
  // the bank's own mailbox: its link, and the code it signs with, go there and nowhere the importer chose (an address no
  // mailbox can have, as tests use, receives neither)
  const at = bankEmailDomain(st.orgs, bank.name, email);
  needSaid(!at, "not_the_banks_email", msg("refuse.banksEmail", { at: { code: at ?? "" } }));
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
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  const owed = originalsFor(st, s, a.org), other = !!s.suppliers?.includes(a.org);
  need(owed && canSendOriginals(st, s, a), "not_yours", catalogued("refuse.notYours.11"));
  // a certificate signed after the courier left goes in a second sending, as practice does (OD-55): only those
  const first = originalsSentBy(s, a.org), late = first ? lateCerts(st, s, a.org) : [];
  need(!first || late.length > 0, "already_sent", catalogued("refuse.alreadySent.2"));
  need(owed.how !== "courier" || courier.trim(), "no_courier", catalogued("refuse.noCourier"));
  if (first) {
    first.later = [...(first.later ?? []),
      { by: a.person, at: now(), ...(courier.trim() ? { courier: courier.trim() } : {}), ...(ref.trim() ? { ref: ref.trim() } : {}), certs: late }];
    const lateSet = { ...owed, bills: false, certs: late }, what = originalsWhatList(s, lateSet), via = originalsVia(lateSet, { courier: courier.trim(), ref: ref.trim() });
    addEvent(s, now(), renderBi(msg("history.sendOriginals.1", { from: { org: a.org, role: true }, what, via: { msg: via } }), { st, s }), nameOf(st, a));
    for (const p of [...new Set([owed.to, s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))]) tell(st, "originals.sent", { s, to: p, by: a.org, what, via });
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendOriginals.1", { id: { code: `${s.id}` }, via: { msg: via } }), { st }));
    return;
  }
  const rec = { by: a.person, at: now(), ...(courier.trim() ? { courier: courier.trim() } : {}), ...(ref.trim() ? { ref: ref.trim() } : {}), what: { bills: owed.bills, certs: [...owed.certs] } };
  if (other) s.originalsSentBy = { ...(s.originalsSentBy ?? {}), [a.org]: rec };
  else s.originalsSent = rec;
  if (owed!.bills && s.originals && ref.trim()) s.originals.ref = ref.trim();
  const what = originalsWhatList(s, owed);
  const via = originalsVia(owed, { courier: courier.trim(), ref: ref.trim() });
  addEvent(s, now(), renderBi(msg("history.sendOriginals.1", { from: { org: a.org, role: true }, what, via: { msg: via } }), { st, s }), nameOf(st, a));
  // (the main sender's, to the importer and its broker, told from the act's row: originals.send)
  for (const p of [...new Set([owed.to, s.importer, s.broker].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
    if (other || (!importerSeat(s, p) && p !== s.broker)) tell(st, "originals.sent", { s, to: p, by: a.org, what, via });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendOriginals.1", { id: { code: `${s.id}` }, via: { msg: via } }), { st }));
}
/**
 * Outside the banks, the original bills of lading reached the importer, by courier from whoever sent them (or with the
 * truck): it records them received, once. The delivery order is collected with one, endorsed by it; delivered meanwhile
 * against its bank's shipping guarantee, one now goes to the agent in exchange for the guarantee. Its broker hears it.
 */
export function receiveBills(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReceiveBills(st, s, a), "not_now", catalogued("refuse.notNow.9"));
  const t = now(), owed = originalsOwed(st, s)!, sent = s.originalsSent;
  s.originals = { ...(s.originals ?? { how: originalsHow(s) }), receivedAt: t };
  const what = originalsWhatList(s, sentSet(sent, owed));
  addEvent(s, t, renderBi(sent?.courier ? msg("history.receiveBills.by", { imp: { org: a.org }, what, courier: { code: sent.courier }, ref: { code: (sent.ref ?? "")?.trim() ?? "" } }) : msg("history.receiveBills.1", { imp: { org: a.org }, what }), { st, s }), nameOf(st, a));
  audit(st, a, "trade", renderBi(msg("audit.receiveBills.1", { id: { code: `${s.id}` } })));
  // whoever collects the delivery order with one hears it, and the agent that issues it
  // (the broker hears it from the act table: originals.receive)
  // (certificates alone give the agent nothing to issue its order against: OD-83)
  if (s.agent && st.orgs[s.agent] && s.agent !== a.org && !s.guarantee && sentSet(sent, owed).bills) tell(st, "bills.received", { s, agent: s.agent, by: a.org });
}
/**
 * A paper bill sent back for correction once its originals were out: whoever holds the full set sends it back to the
 * bill's sender by courier, with the tracking number, and the carrier issues the corrected bill against it.
 */
export function returnOriginals(st: State, a: Actor, shipId: string, courier: string, ref = "") {
  const s = ship(st, shipId);
  need(canReturnOriginals(st, a, s), "not_yours", catalogued("refuse.notYours.12"));
  need(courier.trim(), "no_courier", catalogued("refuse.noCourier"));
  const back = s.originalsBack!;
  back.sent = { at: now(), by: a.person, courier: courier.trim(), ...(ref.trim() ? { ref: ref.trim() } : {}) };
  const via = msg("act.returnOriginals.1", { trim: { code: `${courier.trim()}` }, trim2: { code: ref.trim() ? `${ref.trim()}` : "" } });
  addEvent(s, now(), renderBi(msg("history.returnOriginals.1", { from: { org: a.org, role: true }, to: { org: back.to }, via: { msg: via } }), { st, s }), nameOf(st, a));
  tell(st, "originals.returned", { s, by: a.org, to: back.to, via });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.returnOriginals.1", { id: { code: `${s.id}` }, via: { msg: via } })));
}
/** The seller hears which bank collects: its collection instruction names it, and its documents go to it (URC 522 Art. 4;
 * a collection's, told by the act table, act-words.ts "collection.bank", this its words where the table tells it nothing). */
function tellCollectingBank(st: State, s: Shipment, a: Actor, id: string) {
  tell(st, "collectingBank.named", { s, by: a.org, bank: id, line: collectingBankSaid(s) });
}
/**
 * An eBL under a credit is the issuing bank's security: the bank holds it. A bank that can't hold it yet (no account Sila
 * has verified) blocks nothing: the bill is issued on paper until it joins, the importer is told, and Sila's team is
 * asked to invite the bank; once it joins, while no bill is issued yet, the file is back on the eBL (the owner's decision
 * 12; audit t4-04). Run when the bank is named, and when a bank's account is verified (eblIssuable).
 */
function eblHolderFollows(st: State, s: Shipment) {
  if (s.payment !== "lc" || !s.bank || s.cancelled) return;
  const bill = blItemOf(s);
  if (bill?.doc || s.bl?.state === "issued") return;
  const ready = eblReady(st, s.bank);
  if (s.billKind === "ebl" && !ready) {
    s.billKind = "paper"; s.eblAwaits = s.bank;
    if (bill) bill.label = { ...DOC[transportDocType(s)].name };
    if (s.bl) delete s.bl;
    addEvent(s, now(), renderBi(msg("history.eblAwaitsBank", { bank: { org: s.bank }, ebl: { docType: "EBL", short: true }, bl: { docType: "BL" } }), { st, s }), SILA);
    tell(st, "ebl.awaitsBank", { s, bank: s.bank, joined: false });
  } else if (s.eblAwaits === s.bank && ready && (s.billKind ?? "paper") === "paper" && eblOn()) {
    s.billKind = "ebl"; delete s.eblAwaits;
    if (bill) bill.label = { ...DOC[transportDocType(s)].name };
    addEvent(s, now(), renderBi(msg("history.eblBankJoined", { bank: { org: s.bank }, ebl: { docType: "EBL", short: true } }), { st, s }), SILA);
    tell(st, "ebl.awaitsBank", { s, bank: s.bank, joined: true });
  }
}

export function nameBank(st: State, a: Actor, shipId: string, bank: string | NewParty) {
  const s = ship(st, shipId);
  // a credit issued binds its bank until it is cancelled with the beneficiary's agreement (UCP 600, Art. 7(b), 10(a))
  const issued = s.payment === "lc" && s.bank ? creditOf(st, s) : undefined;
  needSaid(!(issued && importerSeat(s, a.org) && st.docs[issued.doc]?.submittedBy === s.bank), "credit_issued",
    msg("refuse.creditIssued", { credit: { docType: "LC", short: true }, ref: { code: issued?.ref ?? "" }, bank: { org: s.bank ?? "" }, seller: { org: s.exporter, owns: true } }), { st, s });
  need(canNameBank(st, s, a), "not_importer", catalogued("refuse.notImporter.7"));
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", catalogued("refuse.notABank.2"));
  licensedBank(st, a, bank);
  const contacts = JSON.stringify(s.workers ?? {});
  const id = named(st, bank, "bank", undefined, s);
  if (s.bank === id) {
    // (the collecting bank named again, at another officer's address or after it declined: asked afresh, there; the
    // owner, 23 December: a new contact is why it is named again)
    if (s.payment === "cad" && (JSON.stringify(s.workers ?? {}) !== contacts || s.collecting?.answer === "declined")) {
      delete s.collecting;
      tell(st, "collection.bankAsked", { s, bank: id, by: a.org });
    }
    return;
  }
  need(!(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to && x.to === s.bank), "already_presented", catalogued("refuse.alreadyPresented"));
  // a collecting bank replaced: the importer's instruction withdraws the collection from it (URC 522, Art. 1(c), 4): its
  // requests close, what it was sent ends, what it owed comes back to the importer, and a bank that took the collection
  // on is told, as a first bank asked for a credit is (askAnotherBank; audit CR5-008)
  const was = s.bank;
  if (s.payment === "cad" && was && was !== id) {
    if (s.collecting?.org === was && s.collecting.answer === "accepted") tell(st, "collection.bankWithdrawn", { s, bank: was, imp: a.org });
    const t = now();
    for (const r of st.requests.filter((x) => x.shipment === s.id && x.to === was && x.state === "open")) { r.state = "done"; r.withdrawn = t; if (!r.until || r.until > t) r.until = t; }
    for (const r of s.releases ?? []) if (r.to.includes(was)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
    for (const i of s.checklist.filter((x) => x.owner === was && isOpen(x))) i.owner = s.importer;
  }
  s.bank = id;
  // a fresh nomination is asked afresh, a bank that declined an earlier one included
  delete s.collecting;
  spaceFor(st, s, a.org, id);
  // (the bank applied to for a credit is the applicant's business until it issues; a collecting bank is the seller's to
  // send the documents to)
  addEvent(s, now(), renderBi(s.payment === "lc" ? msg("history.nameBank.credit", { bank: { org: id }, credit: { docType: "LC" } }) : msg("history.nameBank.collection", { bank: { org: id } }), { st, s }), nameOf(st, a), s.payment === "lc" ? "applicant" : "banks");
  // under a credit, no e-mail for being named: the bank is e-mailed once it is asked for the credit (shareWithBank); a
  // collecting bank is asked now to take the collection on, or decline it (URC 522, Art. 1(c)): its documents wait for it
  // (a collection's: told by the act table to the bank and the seller, act-words.ts "collection.bank")
  // (what comes, never what to do: the e-mail's request says that, mail.ts; run K, 10 November, said it twice)
  if (s.payment === "cad") tell(st, "collection.bankAsked", { s, bank: id, by: a.org });
  else if (!byLink(st, id)) tell(st, "bank.namedUnderCredit", { s, bank: id, by: a.org });
  // (an eBL under the credit: held by this bank, on paper until it is on Sila)
  eblHolderFollows(st, s);
  // the seller presents to it: it hears which bank that is (under a credit, with the credit itself: askUnderCredit)
  // the seller hears which bank collects: its collection instruction names it, and its documents go to it (URC 522 Art. 4)
  if (s.payment !== "lc") tellCollectingBank(st, s, a, id);
  audit(st, a, "trade", renderBi(msg("audit.nameBank.1", { id: { org: id }, id2: { code: `${s.id}` } }), { st }));
  // financing asked at opening goes to the bank now named, the same way (another bank's answer doesn't carry over)
  if (s.financing) { delete s.financing.answer; delete s.financing.promiseReminded; financingAsked(st, s, a); }
}

/**
 * The importer asks another bank for its credit, until one is issued: nothing binds it to the bank it asked first (a
 * credit binds its issuing bank only from issue, UCP 600 Art. 7(b)). The first bank's request is withdrawn: its space
 * closes, and it is told where it works on the file. The other bank is named and asked for the credit with the documents
 * the first was sent (and financing asked of the first goes to it afresh: nameBank).
 */
export function askAnotherBank(st: State, a: Actor, shipId: string, bank: string | NewParty) {
  const s = ship(st, shipId);
  need(canAskAnotherBank(st, s, a), "not_now", catalogued("refuse.notNow.10"));
  need(typeof bank !== "string" || st.orgs[bank]?.kind === "bank", "not_a_bank", catalogued("refuse.notABank.2"));
  licensedBank(st, a, bank);
  const was = s.bank!, id = named(st, bank, "bank", undefined, s);
  need(id !== was, "same_bank", catalogued("refuse.sameBank.2"));
  const keys = s.checklist.filter((i) => i.type === "LC" && i.owner === was && isOpen(i)).map((i) => i.key);
  // what the first bank was sent, still on the file: the second is asked with the same (the import licence and permits
  // a credit request carries are added as before: shareWithBank)
  const on = docsOn(s);
  // (only what the importer may send again: checked before the first bank's request is withdrawn, so nothing after fails)
  const sent = [...new Set((s.releases ?? []).filter((r) => r.to.includes(was)).flatMap((r) => r.docs))].filter((d) => on.includes(d) && !!st.docs[d] && !notForBank(st.docs[d]) && seesDoc(st, s, a.org, d));
  // the first bank's request is withdrawn by the applicant: its space closes, what it was asked comes back to the importer
  if (remindable(st, s, was)) tell(st, "credit.bankWithdrawn", { s, bank: was, imp: a.org });
  const t = now();
  for (const r of st.requests.filter((x) => x.shipment === s.id && x.to === was && importerSeat(s, x.from) && x.state === "open")) { r.state = "done"; r.withdrawn = t; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(was)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  for (const i of s.checklist.filter((x) => x.owner === was && isOpen(x))) i.owner = s.importer;
  addEvent(s, t, renderBi(msg("history.askAnotherBank.1", { credit: { docType: "LC" }, imp: { org: a.org }, first: { org: was } }), { st, s }), nameOf(st, a), "applicant");
  audit(st, a, "trade", renderBi(msg("audit.askAnotherBank.1", { first: { org: was }, id: { code: `${s.id}` } }), { st }));
  nameBank(st, a, s.id, id);
  shareWithBank(st, a, s.id, id, sent, keys);
}

const FINANCING_NAME: Record<Financing, Bi> = {
  trust_receipt: fragment(msg("word.financing", { kind: { key: "trust_receipt" } })),
  murabaha: fragment(msg("word.financing", { kind: { key: "murabaha" } })) };
/** The bank hears the importer asks it to finance the goods (Sila e-mails no bank that hasn't joined the file). */
function financingAsked(st: State, s: Shipment, a: Actor) {
  const f = s.financing!, what = FINANCING_NAME[f.kind];
  addEvent(s, now(), renderBi(s.bank ? msg("history.passOn.1", { actor: { org: s.importer, role: true }, to: { org: s.bank }, theirs: { list: [{ text: what }] } }) : msg("history.financingAsked.own", { imp: { org: s.importer }, what: { msg: msg("word.financing", { kind: { key: f.kind } }) } }), { st, s }), nameOf(st, a), "applicant");
  if (s.bank && remindable(st, s, s.bank)) tell(st, "financing.asked", { s, bank: s.bank, what: msg("word.financing", { kind: { key: f.kind } }) });
}

/**
 * The importer asks its bank to finance the goods (types.ts FINANCING), changes what it asks, or withdraws it, while the
 * bank hasn't granted it. The bank decides, under its own reference.
 */
export function askFinancing(st: State, a: Actor, shipId: string, kind: Financing | null) {
  const s = ship(st, shipId);
  need(canAskFinancing(st, s, a), "not_now", catalogued("refuse.notNow.11"));
  if (!kind) {
    need(s.financing, "not_asked", catalogued("refuse.notAsked.3"));
    delete s.financing;
    addEvent(s, now(), renderBi(msg("history.askFinancing.1", { importer: { org: s.importer } }), { st }), nameOf(st, a), "applicant");
    if (s.bank && remindable(st, s, s.bank)) tell(st, "financing.asked", { s, bank: s.bank });
    return;
  }
  need(s.financing?.kind !== kind || !!s.financing.answer, "already_asked", catalogued("refuse.alreadyAsked"));
  s.financing = { kind, at: now(), by: a.person };
  financingAsked(st, s, a);
}

/**
 * The bank's decision on the financing: granted, under its reference and with the day it is repaid, or declined with
 * its reason. The bank records it, or the importer records it from the bank's letter under the bank's reference. Under
 * an Islamic financing, with the bank's product and the day the importer's promise to purchase stands until, from its
 * letter, which carries its own terms (the owner, audit 228 KTF-14).
 */
export function answerFinancing(st: State, a: Actor, shipId: string, granted: boolean, ref: string, due = "", reason = "", product?: FinancingProduct, promise = "") {
  const s = ship(st, shipId);
  need(canAnswerFinancing(st, s, a), "not_now", catalogued("refuse.notNow.12"));
  const theirs = ref.trim().slice(0, 80), t = now();
  need(!granted || theirs, "no_ref", catalogued("refuse.noRef.2"));
  // a decline is the bank's to record: the importer, told outside Sila, names another bank (the owner, batch 1, OD-11)
  need(granted || a.org === s.bank, "bank_declines", catalogued("refuse.bankDeclines"));
  need(granted || reason.trim(), "no_reason", catalogued("refuse.noReason.8"));
  need(!due || (!Number.isNaN(Date.parse(due)) && kwDay(due) > kwDay(t)), "bad_day", catalogued("refuse.badDay.3"));
  const islamic = s.financing?.kind === "murabaha";
  need(!product || (granted && islamic && FINANCING_PRODUCTS.includes(product)), "bad_product", catalogued("refuse.badProduct"));
  need(!promise || (granted && islamic && !Number.isNaN(Date.parse(promise)) && kwDay(promise) > kwDay(t)), "bad_day", catalogued("refuse.badDay.3"));
  // granted, recorded by the importer: once it has added the bank's letter, seen by the importer and its bank only (the
  // owner, 3 November)
  need(!granted || !importerSeat(s, a.org) || s.docs.some((id) => st.docs[id]?.type === "FINLETTER" && st.docs[id].submittedBy === a.org), "no_letter", catalogued("refuse.noLetter"));
  const f = s.financing!, bank = orgName(st, s.bank);
  f.answer = { granted, ref: theirs, at: t, by: a.person, recordedBy: a.org, ...(granted && due ? { due: new Date(due).toISOString() } : {}), ...(!granted ? { reason: reason.trim().slice(0, 300) } : {}),
    ...(product ? { product } : {}), ...(promise ? { promiseBy: new Date(promise).toISOString() } : {}) };
  const recorder = msg("act.answerFinancing.1", { imp: { org: s.importer } });
  const financing = msg("word.financing", { kind: { key: f.kind } });
  addEvent(s, t, granted ? renderBi(due ? msg("history.answerFinancing.grantedDue", { bank: { org: s.bank ?? "" }, what: { msg: financing }, ref: { code: (theirs)?.trim() ?? "" }, until: { key: f.kind === "murabaha" ? "murabaha" : "loan" }, due: { date: due }, by: { msg: recorder }, recorded: { key: importerSeat(s, a.org) ? "yes" : "no" } }) : msg("history.answerFinancing.granted", { bank: { org: s.bank ?? "" }, what: { msg: financing }, ref: { code: (theirs)?.trim() ?? "" }, by: { msg: recorder }, recorded: { key: importerSeat(s, a.org) ? "yes" : "no" } }), { st })
    : renderBi(msg("history.answerFinancing.1", { bank: { org: s.bank ?? "" }, what: { msg: financing }, theirs: { code: (theirs)?.trim() ?? "" }, trim: { code: `${reason.trim()}` }, by: { msg: recorder }, recorded: { key: importerSeat(s, a.org) ? "yes" : "no" } }), { st }), nameOf(st, a), "applicant");
  // (the importer hears its bank's answer from the act table: financing.answer)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.answerFinancing.1", { id: { code: `${s.id}` }, theirs: { code: theirs?.trim() ?? "" } })));
  // under Murabaha, the order the supplier accepted subject to the bank's financing now stands firm: the purchase is made
  // through the bank (the supplier hears only that, never the bank's terms)
  if (granted && f.kind === "murabaha" && s.order?.answer === "accepted" && st.orgs[s.exporter]) {
    addEvent(s, t, renderBi(msg("history.answerFinancing.2", { sup: { org: s.exporter }, bank: { org: s.bank ?? "" } }), { st }), bank, "applicant");
    // (the supplier hears it from the act's row: act-words.ts "financing.answer")
  }
}

/**
 * The seller presents a document set it made to the buyer's bank on the file, through its own bank: the set's
 * documents reach the bank's link, and the bank examines them (a credit) or presents them to the buyer (a
 * collection), and records what it did. The buyer hears it was presented, and sees the set.
 */
export function presentBankSet(st: State, a: Actor, shipId: string, setId: string, through: string) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(!set.to, "already_presented", catalogued("refuse.alreadyPresented.2"));
  needSaid(!!s.bank, "no_bank", msg("refuse.noBankNamed", { imp: { org: s.importer } }), { st });
  need(canPresentSet(st, s, a, set), "not_seller", catalogued("refuse.notSeller.2"));
  // a set without every document called for, or one Sila's pre-check found something in: the seller's call, on the
  // file, and the bank examines it as it would any presentation (UCP 600 Art. 14, 16; URC 522 Art. 12)
  const held = setChecks(st, s, { docs: set.docs }).filter((r) => r.ok === false);
  if (held.length) goneAhead(st, s, a, "bank:present", held.map((r, i) => flagSaid(`precheck_${i}`, msg("line.docSays", { doc: { name: r.label }, said: { text: r.detail } }))));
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
  needSaid(!taken, "already_taken_up", msg("refuse.takenUp", { bank: { org: bank }, set: { code: taken?.id ?? "" } }), { st });
  // refused and held by the bank (not returned): it still holds the originals it received, so only the documents
  // corrected since go to it again (UCP 600 Art. 16(c)(iii)(a), (b))
  const keptBy = earlier.find((x) => !!x.received && (x.acts ?? []).some((k) => k.kind === "discrepant" && k.disposal !== "returning") && !(x.acts ?? []).some((k) => k.kind === "returned"));
  const kept = keptBy ? set.docs.filter((d) => keptBy.docs.includes(d)) : [];
  if (kept.length) set.kept = kept;
  for (const x of earlier) x.replacedBy = set.id;
  // presented after the last day to present, or the credit's expiry: the seller's call, on the file (UCP 600 Art. 14 c, 6 d)
  const last = presentBy(st, s);
  if (s.payment === "lc" && last && kwDay(t) > kwDay(last))
    goneAhead(st, s, a, "bank:present", [flagSaid("presented_late", msg("refuse.presentedLate", { last: { date: last } }))]);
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
  // Sila's checks as they stand the day it is presented, not the day the set was made
  set.terms = setChecks(st, s, { docs: set.docs });
  // through the seller's own bank: the one it named on the file, else the one it says
  const own = s.sellerBank ? orgName(st, s.sellerBank).en : "";
  if (own || through.trim()) set.through = own || through.trim();
  // the seller's bank on Sila sees what went through it (UCP 600, Art. 12; URC 522, Art. 3); the decision stays the
  // presented bank's
  if (s.sellerBank && st.orgs[s.sellerBank]) set.via = s.sellerBank;
  s.releases = [...(s.releases ?? []), { id: uid("RL"), at: t, org: a.org, by: a.person, to: [bank, ...(set.via ? [set.via] : [])], docs: set.docs, until: space.until, set: set.id }];
  const via = { code: set.through ?? "" }, kindOf = { msg: msg("word.kindOf", { lc: { key: s.payment === "lc" ? "yes" : "no" }, credit: { docType: "LC" } }) };
  const replaced = { key: earlier.length ? "yes" : "no" }, instead = { msg: msg("act.inPlaceOf", { ids: { list: earlier.map((x) => ({ code: x.id })), join: "bare" } }) };
  // a bank that doesn't work in Sila has nothing presented to it here: the set is ready, and the seller presents the
  // originals to it outside Sila (the owner, audit 228 KTF-05)
  const offline = !set.received && !bankJoined(st, s, bank);
  addEvent(s, t, offline ? renderBi(msg("history.presentSet.ready", { id: { code: `${set.id}` }, bank: { org: bank }, through: via, lc: { key: s.payment === "lc" ? "yes" : "no" }, replaced, instead }), { st })
    : auto
    ? s.payment === "lc" ? renderBi(msg("history.presentSet.1", { bank: { org: bank }, through: via, kindOf, replaced, instead, id: { code: `${set.id}` } }), { st })
      : renderBi(msg("history.presentSet.2", { bank: { org: bank }, through: via, replaced, instead, id: { code: `${set.id}` } }), { st })
    : s.payment === "lc" ? renderBi(msg("history.presentSet.3", { id: { code: `${set.id}` }, bank: { org: bank }, through: via, kindOf, replaced, instead }), { st })
    : renderBi(msg("history.presentSet.4", { id: { code: `${set.id}` }, bank: { org: bank }, through: via, replaced, instead }), { st }), auto ? SILA : nameOf(st, a), "banks");
  // (the scans now, to check ahead; the originals follow by courier, and the bank examines or presents them once it has
  // them; the seller too, when Sila presented on its last document)
  tell(st, "set.presented", { s, set, bank, by: a.org, electronic, eblAway: !!eblAway, auto: !!auto, offline, how: s.docs.some((d) => !!st.docs[d]?.ebl) ? "ebl" : electronic ? "eucp" : "other" });
  // (under a collection the seller sends the documents for collection; the collecting bank presents them: URC 522, audit
  // 15 November, N12)
  tell(st, "set.presentedToImporter", { s, by: a.org, bank, set, offline });
  audit(st, a, wsOf(st, a.org), s.payment === "lc" ? renderBi(msg("audit.presentSet.1", { id: { code: `${set.id}` }, bank: { org: bank } }), { st }) : renderBi(msg("audit.presentSet.2", { id: { code: `${set.id}` }, bank: { org: bank } }), { st }));
}

/**
 * The documents the credit (or the collection) calls for go to the buyer's bank as they come into the file, and with the
 * last of them they are presented to it: the seller's signed uploads are its presentation, with no set to make and no
 * second step (UCP 600 Art. 14, 15; URC 522 Art. 2, 3). When Sila's pre-check against the credit finds something wrong
 * (an amount over the credit, a late shipment), nothing is presented: the seller corrects the document, and the
 * corrected set goes the same way, or presents the documents as they are (presentAsTheyAre). The bank decides.
 */
/** The seller's standing consent to Sila presenting for it, recorded once as it takes the order on a file paid through
 * banks (OD-13). */
function consentToPresent(st: State, s: Shipment, a: Actor) {
  if (!throughBanks(s) || s.presentConsent) return;
  s.presentConsent = { at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("history.presentConsent", { seller: { org: a.org }, bank: { key: s.payment === "lc" ? "lc" : "cad" } }), { st }), nameOf(st, a), "banks");
}

function presentWhenReady(st: State, s: Shipment, was?: string) {
  // (only under the seller's standing consent: presentation is its act, UCP 600 Art. 2; without it, it presents itself)
  if (!s.presentConsent) return;
  const due = presentationDue(st, s);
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
  const due = presentationDue(st, s);
  return due && !due.held.length ? dueKey(st, due.docs) : "";
};

/** A set of the documents presented now, in the seller's name. */
function presentDocs(st: State, a: Actor, s: Shipment, docs: string[], auto: boolean) {
  const at = now();
  const id = bankSetId(st, s);
  const set: BankSet = { id, shipment: s.id, org: s.exporter, by: a.person, at, docs, terms: setChecks(st, s, { docs }), ...(auto ? { auto: true as const } : {}) };
  (st.bankSets ??= []).push(set);
  presentSet(st, a, s, set, "", auto);
}

/**
 * The seller presents the documents as they are, signed, where Sila's pre-check found something in them: its call,
 * on the file, and the bank examines them as it would any presentation (UCP 600 Art. 14, 16).
 */
export function presentAsTheyAre(st: State, a: Actor, shipId: string, withEbl = false, acceptTerms = false) {
  const s = ship(st, shipId);
  need(canPresentNow(st, s, a), "not_seller", catalogued("refuse.notSeller.3"));
  const due = presentationDue(st, s);
  need(due, "not_due", catalogued("refuse.notDue"));
  // the eBL the seller holds goes with them, under the same signature, when that bank is its next holder
  const ebl = withEbl ? eblWithPresentation(st, s, a.org) : undefined;
  need(!withEbl || ebl, "ebl_not_with_it", catalogued("refuse.eblNotWithIt"));
  // (all or nothing: what the eBL's passing needs is settled before anything is presented)
  if (ebl) {
    need(eblReady(st, a.org) && eblReady(st, ebl.to), "not_verified", catalogued("refuse.notVerified.2"));
    need(acceptTerms || rulebookAccepted(st.orgs[a.org]), "no_terms", catalogued("refuse.noTerms"));
  }
  if (due.held.length) goneAhead(st, s, a, "bank:present", due.held.map((r, i) => flagSaid(`precheck_${i}`, msg("line.docSays", { doc: { name: r.label }, said: { text: r.detail } }))));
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
  needSaid(kind !== "presented" || s.payment !== "cad", "advice_first", msg("refuse.adviceFirst", { request: { docType: "BANKADV", short: true } }), { s });
  bankAct(st, a, s, setId, kind, ref, note, docs, extra);
}
/** Under a credit paying at maturity, honoured with a day still ahead: the issuing bank's part runs until it pays
 * (remindDue ends it on the day; audit FL-05). */
const paysLater = (st: State, s: Shipment, t: string) => s.payment === "lc" && (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy
  && (x.acts ?? []).some((k) => k.kind === "complying" && !!k.maturity && kwDay(k.maturity) > kwDay(t)));
/** The accepted draft's maturity, the bank's to record on paper or as it endorses the eBL: given, and on or after the day
 * it is accepted, the draft being dishonoured only if unpaid at maturity (URC 522, Art. 26(c)(iii)); one other than the
 * tenor in the seller's instruction gives is flagged. */
function acceptedMaturity(st: State, s: Shipment, a: Actor, t: string, maturity?: string, presentedAt?: string): { tenorDue?: string } {
  const lc = s.payment === "lc";
  need(maturity, "no_maturity", lc ? catalogued("refuse.noMaturity.credit") : catalogued("refuse.noMaturity.draft"));
  need(kwDay(maturity) >= kwDay(t), "maturity_past", lc ? catalogued("refuse.maturityPast.credit") : catalogued("refuse.maturityPast.draft"));
  const differs = maturityDiffers(st, s, maturity, t, presentedAt);
  if (differs) goneAhead(st, s, a, "bank:maturity", [flag("maturity_differs", differs)]);
  // (kept on the act it is recorded with: every line that gives the maturity says the tenor's beside it)
  return differs ? { tenorDue: maturityFrom(st, s, t, presentedAt) } : {};
}
/** The act of the table each of a bank's acts on the documents does (workflow/acts.ts): its notice told from the row. */
const BANK_ACT_OF: Partial<Record<BankActKind, string>> = { complying: "credit.examine", discrepant: "credit.examine", returned: "credit.return", presented: "collection.present",
  released: "documents.release", accepted: "documents.release", unpaid: "collection.unpaid", dishonoured: "collection.unpaid", delivered: "unpaid.act", paid: "draft.record", remitted: "proceeds.remit" };
function bankAct(st: State, a: Actor, s: Shipment, setId: string, kind: BankActKind, ref: string, note = "", docs: string[] = [], extra: { disposal?: Disposal; maturity?: string } = {}) {
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canActOnSet(st, a, set), "not_the_bank", catalogued("refuse.notTheBank.2"));
  ref = bankRef(ref);
  need(nextActs(s, set, st.bankSets).includes(kind), "not_now", catalogued("refuse.notNow.14"));
  // (the importer recorded the bank's release from its notice: the documents are no longer the bank's to refuse, leave
  // unpaid or return; audit FL-04)
  const released = bankReleaseOf(s);
  needSaid(!released || !["unpaid", "returned", "discrepant", "dishonoured"].includes(kind), "released_recorded", msg("refuse.releaseRecorded", { imp: { org: s.importer }, ref: { code: (released?.ref ?? "")?.trim() ?? "" }, day: { date: released?.on ?? "" } }), { st });
  need(kind !== "discrepant" || note.trim(), "no_discrepancies", catalogued("refuse.noDiscrepancies"));
  // a refusal states what the bank does with the documents (UCP 600, Art. 16 (c)(iii))
  need(kind !== "discrepant" || !!extra.disposal, "no_disposal", catalogued("refuse.noDisposal"));
  const matures = (set.acts ?? []).find((x) => x.kind === "accepted")?.maturity;
  needSaid(kind !== "dishonoured" || !matures || kwDay(now()) >= kwDay(matures), "before_maturity", msg("refuse.beforeMaturity", { on: { date: matures ?? "" } }));
  // with an eBL on the file, the bank releases the documents by endorsing it to the importer, never apart from it
  needSaid((kind !== "released" && kind !== "accepted") || !eblActive(st, s), "endorse_ebl", msg("refuse.endorseEbl", { to: { org: s.importer } }), { st });
  // the documents the discrepancies are on: of this set, and still the file's latest version
  const returned = kind === "discrepant" ? [...new Set(docs)].map((id) => s.checklist.find((i) => i.doc === id && set.docs.includes(id))).filter((i): i is ChecklistItem => !!i && !isOpen(i)) : [];
  need(kind === "discrepant" || !docs.length, "not_refused", catalogued("refuse.notRefused"));
  const t = now();
  // (how long the bank takes to examine is the bank's to answer for under its credit, not Sila's to time: the owner, 6 November)
  // (and honouring a credit available by deferred payment or acceptance, the day it pays: UCP 600 Art. 2 "honour")
  const maturing = kind === "accepted" || (kind === "complying" && creditMatures(st, s));
  const off = maturing ? acceptedMaturity(st, s, a, t, extra.maturity, presentedOn(set)) : {};
  // presented again on the seller's new terms: the importer answers afresh
  const again = kind === "presented" && (set.acts ?? []).some((x) => x.kind === "unpaid");
  if (again) delete set.drawee;
  set.acts = [...(set.acts ?? []), { kind, ref: ref.trim(), at: t, by: a.person, ...(note.trim() ? { note: note.trim() } : {}), ...(returned.length ? { docs: returned.map((i) => i.doc!) } : {}),
    ...(kind === "discrepant" && extra.disposal ? { disposal: extra.disposal } : {}), ...(maturing && extra.maturity ? { maturity: extra.maturity, ...off } : {}),
    // (returned where the seller called for the draft to be protested: the bank records it protested, URC 522 Art. 24)
    ...(kind === "returned" && protestOnReturn(s, set) ? { protested: true as const } : {}) }];
  const what = actName(s, kind, set.acts), bank = orgName(st, a.org);
  // the documents returned (refused under a credit, or unpaid under a collection): the eBL among them goes back with
  // them, to whoever passed it to the bank, under the same reference (UCP 600 Art. 16(c)(iii)(b); URC 522 Art. 26)
  const title = kind === "returned" ? s.docs.map((id) => st.docs[id]).find((d) => d?.ebl?.state === "active" && d.ebl.holder === a.org) : undefined;
  if (title?.ebl) {
    const from = [...title.ebl.steps].reverse().find((x) => x.to === a.org && x.by !== a.org)?.by ?? s.exporter;
    title.ebl.steps.push({ at: t, kind: "returned", by: a.org, to: from, person: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
    title.ebl.holder = from;
    addEvent(s, t, renderBi(msg("history.bankAct.1", { bank: { org: a.org }, from: { org: from }, trim: { code: (ref.trim())?.trim() ?? "" } }), { st }), bank, "banks");
    tell(st, "ebl.returnedByBank", { s, to: from, number: `${title.number}`, bank: a.org });
    // (passing title back, the bank the goods are consigned to gives them up with it: the eBL's holder controls them)
    bankReleased(st, s, a, ref.trim(), from);
  }
  const also = { msg: bankActAlso(kind, extra, maturing), inside: true as const };
  addEvent(s, t, renderBi(note.trim() ? msg("history.bankAct.actNote", { bank: { org: a.org }, what: { text: what, noun: true }, ref: { code: ref.trim() }, also, note: { code: note.trim() } }) : msg("history.bankAct.act", { bank: { org: a.org }, what: { text: what, noun: true }, ref: { code: ref.trim() }, also }), { st }), bank, "banks");
  // the refused documents go back for correction (UCP 600, Art. 16(c)): the refusal is the presenter's to hear, with the
  // bank's words; a document the seller didn't issue (the carrier's) it asks its issuer to amend, who sees only that an
  // amended copy is asked for (view.ts)
  for (const it of returned) { it.state = "needs_correction"; it.reason = fragment(msg("line.orgNote", { org: { org: a.org }, note: { code: note.trim() } }), { st }); it.returnedBy = a.person; it.returnedAt = now(); it.bankReturn = a.org; }
  // (open again, each is due as the credit has it: by the last day to present (UCP 600 Art. 14(c)), never the day it
  // was first due; run C15, N186: the packing list read "Due 19 Aug 2027", the sailing day, beside "present by 9 Sept")
  if (returned.length) redue(st, s);
  // (its issuer is asked for an amended copy on its own request, in the seller's name: it doesn't see the bank's words.
  // An eBL is amended only at its holder's request: the seller asks once the bank has returned it, askAmendment)
  const eblIn = (i: ChecklistItem) => !!i.doc && st.docs[i.doc]?.ebl?.state === "active";
  const others = returned.filter((i) => i.owner !== s.exporter && !!st.orgs[i.owner] && !eblIn(i));
  const titled = returned.find((i) => i.owner !== s.exporter && eblIn(i));
  for (const owner of [...new Set(others.map((i) => i.owner))]) {
    const mine = others.filter((i) => i.owner === owner);
    askOwner(st, s, owner, mine.map((i) => i.key), s.exporter);
    tell(st, "bank.amendmentAsked", { s, owner, items: mine, seller: s.exporter });
  }
  if (kind === "discrepant" && st.orgs[s.exporter]) {
    const owners = [...new Set(others.map((i) => i.owner))];
    const ask = others.length ? edged(renderBi(msg("act.askedInYourName", { owners: { list: owners.map((o) => ({ text: orgName(st, o) })) }, many: { key: owners.length > 1 ? "yes" : "no" }, docs: { list: others.map((i) => ({ text: i.label, noun: true as const })) } })), " ", "") : b("", "");
    const holderAsks = titled ? edged(fragment(msg("act.bankAct.6", { owner: { org: titled.owner, role: true }, bank: { org: a.org } }), { st, s }), " ", "") : b("", "");
    tell(st, "bank.refusedToSeller", { s, bank: a.org, note: note.trim(), also: also.msg, ask, holder: holderAsks });
  }
  if (returned.length) addEvent(s, t, renderBi(msg("history.bankAct.2", { bank: { org: a.org }, returned: { list: returned.map((i) => ({ text: i.label, noun: true as const })), join: "bare" as const } }), { st }), bank, "banks");
  // released: the documents it refused and took as they are stand again as they were sent; goods consigned to the bank
  // are released with them
  if (kind === "released" || kind === "accepted") {
    // against acceptance, the collecting bank's part runs on until the draft is paid or dishonoured at maturity
    if (set.to === s.bank && kind === "released" && s.payment === "lc" && !paysLater(st, s, t)) s.bankSettled = t;
    for (const it of s.checklist) if (it.bankReturn && it.state === "needs_correction" && it.doc) { it.state = "checked"; it.reason = undefined; endCorrection(it); }
    // (the importer hears the documents' release, the endorsed bill with them; the agent hears the bill's endorsement)
    bankReleased(st, s, a, ref.trim(), undefined, [s.importer]);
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
  if (handed?.drawee) { bankReleased(st, s, a, ref.trim(), undefined, [s.importer]); if (set.to === s.bank) tellBrokerIfReady(st, s, a.org); }
  else if (handed?.to) bankReleased(st, s, a, ref.trim(), handed.to);
  // a collection presented to the importer: it hears the bank's advice at once, with the documents (URC 522 Art. 5, 6:
  // the presenting bank presents the documents to the drawee in the form received)
  const presenting = kind === "presented" && s.payment === "cad" && !!st.orgs[s.importer];
  if (presenting) adviceNotice(st, s, set, a.org, again);
  // not paid, or the accepted draft not paid at maturity: the seller hears it at once, with the importer's reasons, and
  // instructs the bank (URC 522 Art. 26(c)(iii))
  const unpaid = s.payment === "cad" && (kind === "unpaid" || kind === "dishonoured") && !!st.orgs[s.exporter];
  if (unpaid) {
    // (the importer's reason where it gave one; else the bank's own note, said as the bank's: SIM-S2-205)
    const drawee = (kind === "dishonoured" ? set.atMaturity?.reason : set.drawee?.reason)?.trim(), why = drawee || note.trim();
    // (at maturity, the instruction that stands is the one for the accepted draft, its protest: the documents went to the
    // importer on its acceptance, and the one for non-acceptance no longer applies, B3 by hand on Test, 8 Nov)
    const terms = unpaidCalls(s, set);
    // (as the seller's step reads it, plan.ts: one wording for what the standing instruction says, bank.ts instructionWhat;
    // the notice wrote its own, "protest the draft and return it", for documents still at the bank: audit of 15 November)
    const said = terms ? instructionSaid(st, s, set, { kind: terms, at: "", by: "" }) : undefined;
    const held = kind === "dishonoured" ? "draft" : "docs";
    const options = kind === "dishonoured" ? msg("act.bankAct.3", { importer: { org: s.importer } }) : msg("act.bankAct.4", { importer: { org: s.importer } });
    tell(st, "bank.unpaidToSeller", { s, set: set.id, bank: a.org, what: actSaid(s, kind, set.acts, undefined, "seller"), ref: ref.trim(), why: why ? why.replace(/[.\s]+$/, "") : "", whose: drawee ? "importer" : "bank", imp: s.importer, said, options,
      until: addDays(t, UNPAID_WAIT_DAYS), held });
  }
  // released on the seller's word: the importer hears it has the documents (and the goods), or that they went to the
  // party the seller named
  if (handed && st.orgs[s.importer])
    tell(st, "bank.delivered", { s, bank: a.org, drawee: !!handed.drawee, to: `${handed.to}`, pay: !!handed.against, due: handed.drawee && handed.against ? inDue(st, set, handed.against) : "", ref: refIn(ref.trim()), goods: s.bankHold?.bank === a.org });
  // under a credit, the applicant hears what it is asked at once, with the facts: settle what complies, or answer the
  // refusal while the bank holds the documents for it (UCP 600 Art. 7, 16(b))
  const applicant = s.payment === "lc" && set.to === s.bank && (kind === "complying" || kind === "discrepant") && !!st.orgs[s.importer];
  if (applicant) {
    // (taken up after a refusal, on the applicant's waiver, the documents stay discrepant: UCP 600 Art. 16(b))
    const waived = kind === "complying" && !!set.acts?.some((x) => x.kind === "discrepant");
    const fin = s.financing?.answer?.granted ? s.financing.kind : undefined;
    // (financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now; a
    // credit paying at maturity: nothing to settle now, the reimbursement falls due on the day, audit FL-05; a credit
    // available by deferred payment or acceptance: the day the bank pays, which it recorded as it honoured)
    const next = fin === "trust_receipt" ? "tr" : fin === "murabaha" ? "murabaha" : maturing && extra.maturity ? "maturity" : "other";
    tell(st, "credit.examined", { s, set: set.id, bank: a.org, complying: kind === "complying", waived, next, pays: maturing ? extra.maturity : undefined, note: note.trim().replace(/[.\s]+$/, ""), disposal: extra.disposal,
      ref: ref.trim(), waive: ["holding", "waiver"].includes(extra.disposal ?? "") });
  }
  // the seller and the buyer each hear it, with the bank's reference (the goods' release reaches the agent on its own),
  // and the seller's bank the documents came through, when it is on Sila
  for (const p of [...new Set([s.exporter, s.importer, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org && !(kind === "discrepant" && x === s.exporter) && !(presenting && importerSeat(s, x)) && !(unpaid && x === s.exporter) && !(applicant && importerSeat(s, x)) && !(handed && importerSeat(s, x))))])
    tell(st, "bank.actedTold", { s, to: [p], bank: a.org, kind, acts: set.acts, set: set.id, ref: ref.trim(), also: also.msg, note: note.trim(), act: BANK_ACT_OF[kind] });
  audit(st, a, "trade", renderBi(msg("audit.bankAct.1", { id: { code: `${set.id}` }, what: { text: what }, trim: { code: ref.trim() } })));
}

/** What the importer hears with the bank's advice: the documents, what it asks and by when; it pays through the bank. */
function adviceNotice(st: State, s: Shipment, set: BankSet, bank: string, again = false, corrected = false) {
  const w = adviceNoticeWords(st, s, set, bank, again, corrected);
  if (!w) return;
  // (under a credit, the act table tells the importer of the bank's advice as it is sent: act-words.ts "credit.advise")
  tell(st, "advice.told", { s, title: w.title, body: w.body, href: w.href });
}

/**
 * The importer's bank sends its advice: the document its own system issues (a collecting bank's advice of documents
 * arrived, URC 522 Art. 5, 6; an issuing bank's notice of the bill under the credit), uploaded as it is, with what it
 * states confirmed by the bank: its number, the amount it asks and the currency, and the day to pay or accept by. Under
 * a collection it is the presentation to the importer. A new one takes the last one's place while the importer hasn't
 * answered. The importer pays (or accepts) through the bank, never in Sila, and marks it done.
 */
export function sendAdvice(st: State, a: Actor, shipId: string, setId: string, file?: DocFile, entered?: Entered, via: "member" | "link" = "member") {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canSendAdvice(st, s, a, set), "not_now", catalogued("refuse.notNow.15"));
  // (the request as its form holds it: its number, the amount it asks and the currency; actions.ts formStated, D591)
  formStated("BANKADV", entered);
  // (the day to pay or accept by as the request prints it, past or not: a past one is flagged to the importer, never
  // refused, bank.ts payByOf; the owner, 31 October)
  need(!entered?.validUntil || !Number.isNaN(Date.parse(entered.validUntil)), "bad_day", catalogued("refuse.badDay.4"));
  const t = now(), due = dueFrom(st, set);
  const doc = readDocument(s, "BANKADV", a.org, a.person, t, { source: via, ...(entered ? {} : { extra: { total: set.amended?.amount ?? due?.total, currency: (due?.currency ?? s.currency ?? "USD").toUpperCase() } }) });
  applyEntered(doc, entered);
  if (file) { doc.fingerprint = file.sha256 ?? digest(`${file.name}|${file.size}|${doc.id}`); doc.file = file; }
  const old = set.advice?.doc ? st.docs[set.advice.doc] : undefined;
  // (the same advice again, its number, amount, currency, day and file as they were, is that advice: audit R3-4-004)
  if (old && old.number === doc.number && old.total === doc.total && old.currency === doc.currency && old.validUntil === doc.validUntil
    && (old.file?.sha256 ?? "") === (doc.file?.sha256 ?? "")) return;
  if (old) { doc.supersedes = old.id; doc.version = old.version + 1; }
  st.docs[doc.id] = doc;
  s.docs.push(doc.id);
  const amount = Math.round((doc.total ?? 0) * 1000) / 1000, payBy = entered?.validUntil ?? doc.validUntil;
  set.advice = { doc: doc.id, ...(doc.number ? { ref: doc.number } : {}), amount, currency: (doc.currency ?? "").toUpperCase(), ...(payBy ? { payBy: new Date(payBy).toISOString() } : {}), at: t, by: a.person };
  // under a collection the advice presents the documents to the importer (and again, on the seller's new terms)
  if (s.payment === "cad" && nextActs(s, set, st.bankSets).includes("presented")) return bankAct(st, a, s, set.id, "presented", doc.number ?? "");
  const bank = orgName(st, a.org);
  addEvent(s, t, renderBi(msg(old ? "history.sendAdvice.new" : "history.sendAdvice.sent", { bank: { org: a.org }, request: { docType: "BANKADV", short: true }, imp: { org: s.importer }, ref: { code: (doc.number)?.trim() ?? "" }, total: adviceSum(set.advice) }), { s, st }), bank, "banks");
  audit(st, a, "trade", renderBi(msg("audit.sendAdvice.1", { requestName: { docType: "BANKADV", short: true }, id: { code: `${set.id}` }, number: { code: (doc.number)?.trim() ?? "" } }), { s }));
  adviceNotice(st, s, set, a.org, false, !!old);
}

/**
 * The seller records sending a set's originals to the importer's bank: by courier, itself or through its own bank (the
 * nominated or remitting bank, which forwards them). The bank has the scans to check ahead; it examines or presents the
 * originals once it records them received.
 */
export function sendSetOriginals(st: State, a: Actor, shipId: string, setId: string, courier: string, ref = "") {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canSendSetOriginals(st, s, a, set), "not_now", catalogued("refuse.notNow.16"));
  need(courier.trim(), "no_courier", catalogued("refuse.noCourier"));
  const t = now(), tracking = ref.trim().slice(0, 80);
  const via = { msg: msg("act.returnOriginals.1", { trim: { code: `${courier.trim()}` }, trim2: { code: tracking ? `${tracking}` : "" } }) };
  // the ones the collecting bank advised missing or other than listed (URC 522 Art. 12(a)): sent to it now
  if (shortOwed(set)) {
    const list = shortRef(st, set, false);
    set.short!.sent = { at: t, by: a.person, courier: courier.trim().slice(0, 80), ...(tracking ? { ref: tracking } : {}) };
    addEvent(s, t, renderBi(msg("history.sendSetOriginals.1", { seller: { org: a.org }, bank: { org: set.to! }, id: { code: `${set.id}` }, list, via }), { st, s }), nameOf(st, a), "banks");
    tell(st, "short.sent", { s, bank: set.to!, seller: a.org, set: set.id, list, via });
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendSetOriginals.1", { bank: { org: set.to! }, id: { code: `${set.id}` } }), { st }));
    return;
  }
  // (under eUCP the paper goes beside the presentation in Sila, which the bank may examine without waiting for it; its
  // five days run from the paper's receipt, eUCP 2.1 Art. e7(a); no examination day is shown, OD-14)
  const electronic = s.payment === "lc" && eucp(st, s);
  set.originalsSent = { at: t, by: a.person, courier: courier.trim().slice(0, 80), ...(tracking ? { ref: tracking } : {}), ...(electronic ? { beside: true as const } : {}) };
  addEvent(s, t, renderBi(msg("history.sendSetOriginals.2", { seller: { org: a.org }, id: { code: `${set.id}` }, bank: { org: set.to! }, via }), { st }), nameOf(st, a), "banks");
  // (the bank and the importer hear it from the act table: set.originals)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendSetOriginals.2", { id: { code: `${set.id}` }, bank: { org: set.to! } }), { st }));
}

/**
 * The seller records the day its courier delivered the set's originals to the credit's bank, as the tracking shows it:
 * Sila reads the presentation as of that day, the bank's own record of receiving them, once made, coming first (UCP
 * 600 Art. 14(c), 29; the owner, audit 228 KTF-06). Entered again, the later entry stands.
 */
export function recordDelivered(st: State, a: Actor, shipId: string, setId: string, on: string) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canRecordDelivered(st, s, a, set), "not_now", catalogued("refuse.notNow.16"));
  const sent = set.originalsSent!, t = now();
  need(!Number.isNaN(Date.parse(on)) && kwDay(on) >= kwDay(sent.at) && kwDay(on) <= kwDay(t), "bad_day", renderBi(msg("refuse.badDay.delivered", { from: { date: sent.at } })));
  const day = `${kwDay(on)}T12:00:00Z`;
  set.originalsSent = { ...sent, delivered: day };
  addEvent(s, t, renderBi(msg("history.recordDelivered", { seller: { org: a.org }, id: { code: set.id }, bank: { org: set.to! }, on: { date: day } }), { st }), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.recordDelivered", { id: { code: set.id }, on: { date: day } })));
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
export function receiveOriginals(st: State, a: Actor, shipId: string, setId: string, ref: string, short: { doc: string; how: Short; note?: string }[] = []) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canReceiveOriginals(st, s, a, set), "not_now", catalogued("refuse.notNow.17"));
  const t = now(), bank = orgName(st, a.org), yours = bankRef(ref);
  // the originals it advised missing or other than listed, sent since: received now
  if (shortDue(set)) {
    const list = shortRef(st, set, false);
    set.short!.in = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    addEvent(s, t, renderBi(msg("history.receiveOriginals.1", { bank: { org: a.org }, id: { code: `${set.id}` }, list, yours: { code: (yours)?.trim() ?? "" } }), { st, s }), bank, "banks");
    for (const p of [...new Set([s.exporter, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org))])
      tell(st, "short.received", { s, to: p, bank: a.org, set: set.id, list, yours });
    audit(st, a, "trade", renderBi(msg("audit.receiveOriginals.1", { id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } })));
    return;
  }
  // a collecting bank checks that the documents appear as the collection instruction lists them, and advises at once
  // any missing or other than listed (URC 522 Art. 12(a)); under a credit, a document not presented is the bank's to
  // raise when it examines the presentation (UCP 600 Art. 14, 16)
  const listed = [...new Map(short.map((x) => [x.doc, { doc: x.doc, how: x.how, ...(x.how === "other" && x.note?.trim() ? { note: x.note.trim().slice(0, 200) } : {}) }])).values()];
  need(!listed.length || s.payment === "cad", "not_collection", catalogued("refuse.notCollection"));
  need(listed.every((x) => set.docs.includes(x.doc) && SHORTS.includes(x.how)), "bad_short", catalogued("refuse.badShort"));
  need(shortAdviceOk(set.docs, listed), "short_how", catalogued("refuse.shortHow"));
  need(listed.filter((x) => x.how === "missing").length < set.docs.length, "nothing_received", catalogued("refuse.nothingReceived"));
  const advise = () => {
    if (!listed.length) return;
    set.short = { docs: listed, at: t, by: a.person };
    const list = shortRef(st, set);
    addEvent(s, t, renderBi(msg("history.receiveOriginals.2", { bank: { org: a.org }, exporter: { org: s.exporter }, list }), { st, s }), bank, "banks");
    // the advice goes to whoever the collection came from: the seller, and its remitting bank where it is on Sila
    // (the seller and its remitting bank hear it from the act table: set.receive)
  };
  // under eUCP, paper originals sent beside the presentation in Sila: recorded as they arrive, nothing waits on them
  if (s.payment === "lc" && eucp(st, s)) {
    set.paperIn = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    addEvent(s, t, renderBi(msg("history.receiveOriginals.3", { bank: { org: a.org }, id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } }), { st }), bank, "banks");
    audit(st, a, "trade", renderBi(msg("audit.receiveOriginals.2", { id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } })));
    return;
  }
  // with an eBL, the paper certificates reach the bank apart from it: the set counts as received once the eBL has too
  const title = s.docs.map((d) => st.docs[d]?.ebl).find((e) => !!e);
  if (title && !title.steps.some((x) => x.to === a.org)) {
    set.paperIn = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
    // (named, a bill of exchange among them: the owner, 6 November)
    const paper = certsToBank(st, s, set.docs), named = paper.some((d) => st.docs[d]?.type === "BOE") ? originalsWhatList(s, { bills: false, certs: paper.map((d) => st.docs[d].type) }) : undefined;
    addEvent(s, t, named ? renderBi(msg("history.receiveOriginals.4", { bank: { org: a.org }, named, id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } }), { st, s })
      : renderBi(msg("history.receiveOriginals.5", { bank: { org: a.org }, id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } }), { st }), bank, "banks");
    advise();
    audit(st, a, "trade", named ? renderBi(msg("audit.receiveOriginals.3", { named, id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } }), { s }) : renderBi(msg("audit.receiveOriginals.4", { id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } })));
    return;
  }
  set.received = { at: t, by: a.person, ...(yours ? { ref: yours } : {}) };
  const by = s.payment === "lc" ? presentBy(st, s) : undefined;
  if (by && !set.through && kwDay(t) > kwDay(by))
    goneAhead(st, s, a, "bank:received", [flagSaid("received_late", msg("refuse.receivedLate", { by: { date: by } }))]);
  addEvent(s, t, renderBi(msg("history.receiveOriginals.6", { bank: { org: a.org }, id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } }), { st }), bank, "banks");
  advise();
  // (the importer reads that they are presented to it)
  const then = (p: string) => s.payment === "lc" || importerSeat(s, p) ? msg("act.receiveOriginals.then", { lc: { key: s.payment === "lc" ? "yes" : "no" } }) : msg("act.receiveOriginals.1", { importer: { org: s.importer } });
  // (the seller, and its bank, hear of documents not as listed in the advice above, which says it all)
  for (const p of [...new Set([s.exporter, s.importer, set.via].filter((x): x is string => !!x && !!st.orgs[x] && x !== a.org && !(listed.length && (x === s.exporter || x === set.via))))])
    tell(st, "set.received", { s, to: p, bank: a.org, set: set.id, yours, then: then(p) });
  audit(st, a, "trade", renderBi(msg("audit.receiveOriginals.5", { id: { code: `${set.id}` }, yours: { code: (yours)?.trim() ?? "" } })));
}

/**
 * The seller answers an amendment to the credit: accepted, it binds it and the credit's documents follow it; rejected,
 * the credit stands as before (UCP 600, Art. 10). The bank and the buyer hear it.
 */
export function answerAmendment(st: State, a: Actor, shipId: string, docId: string, accept: boolean) {
  const s = ship(st, shipId);
  need(canAnswerAmendment(st, s, a, docId), "not_now", catalogued("refuse.notNow.18"));
  const d = st.docs[docId], am = d.amendment!;
  d.amendment = { ...am, state: accept ? "accepted" : "rejected", at: now(), by: a.person };
  const answered = msg("word.amendmentAnswered", { a: { key: accept ? "yes" : "no" } });
  addEvent(s, now(), renderBi(msg("history.answerAmendment.1", { credit: { docType: "LC", short: true }, org: { org: a.org }, said: { msg: answered }, no: { code: `${am.no}` }, number: { code: `${d.number}` } }), { st, s }), nameOf(st, a), "banks");
  if (accept) { recheck(st, s); applyCredit(st, s); }
  // the issuing bank and the applicant, and the bank that advised it to the beneficiary (UCP 600, Art. 9(d), 10(c))
  for (const p of [...new Set([d.submittedBy, s.importer, ...(s.sellerBank ? [s.sellerBank] : [])])].filter((x) => !!st.orgs[x]))
    tell(st, "amendment.answered", { s, to: p, by: a.org, said: answered, no: `${am.no}`, number: `${d.number}` });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.answerAmendment.1", { answer: { key: accept ? "accept" : "reject" }, no: { code: String(am.no) }, id: { code: s.id } })));
}

/**
 * The applicant answers its bank's refusal, signed: it waives the discrepancies, or it doesn't. The bank sees the answer
 * on the set; whether it takes up the documents stays its own decision (UCP 600, Art. 16 (b)).
 */
export function answerWaiver(st: State, a: Actor, shipId: string, setId: string, waive: boolean) {
  const s = ship(st, shipId);
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id);
  need(set, "no_set", catalogued("refuse.noSet.2"));
  const disposal = set.acts?.at(-1)?.disposal;
  needSaid(!importerSeat(s, a.org) || set.acts?.at(-1)?.kind !== "discrepant" || set.waiver || ["holding", "waiver"].includes(disposal ?? ""), "not_held", msg("refuse.notHeld", { bank: { org: set.to ?? "" }, disposal: { text: DISPOSAL[disposal ?? "returning"], noun: true } }), { st });
  need(canAnswerWaiver(st, s, a, set), "not_now", catalogued("refuse.notNow.19"));
  set.waiver = { waive, at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("act.waiverAnswered", { waive: { key: waive ? "yes" : "no" }, org: { org: a.org }, set: { code: set.id }, bank: { org: set.to! } }), { st }), nameOf(st, a), "applicant");
  // (the bank hears it, and the presenter: its documents are taken up or come back, or it presents corrected ones; told
  // from the act's row, act-words.ts waiverNews)
  audit(st, a, "trade", renderBi(msg("audit.answerWaiver.1", { set: { code: set.id }, waive: { key: waive ? "yes" : "no" } })));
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
  need(canConfirmPriceChange(st, s, a), "not_now", catalogued("refuse.notNow.20"));
  const c = priceDecision(s)!;
  s.priceAgreed = { at: now(), by: a.person, invoices: [...c.docs], prices: [...(c.about ?? [])] };
  addEvent(s, now(), renderBi(msg("history.confirmPriceChange.1", { exporter: { org: s.exporter } }), { st }), nameOf(st, a), "applicant");
  recheck(st, s);
}

export function markPaid(st: State, a: Actor, shipId: string, seller?: string) {
  const s = ship(st, shipId);
  // (to the first supplier, or to a further one under its own deal: audit SCN-007)
  const to = seller || s.exporter;
  need(canMarkPaid(st, s, a, to), "not_now",
    catalogued("refuse.notNow.21"));
  const t = now();
  const day = t;
  const own = ownDeal(s, to);
  if (own) own.sent = { on: day, at: t, by: a.person };
  else s.advanceSent = { on: day, at: t, by: a.person };
  addEvent(s, t, renderBi(msg("history.markPaid.1", { imp: { org: s.importer }, seller: { org: to }, pro: { docType: "PROFORMA" }, day: { date: day } }), { st }), nameOf(st, a), "banks");
  // (the seller hears it from the act table: advance.confirm, the first supplier's or the further one's deal)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.markPaid.1", { id: { code: `${s.id}` } })));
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
  need(canConfirmPayment(st, s, a), "not_now", catalogued("refuse.notNow.22"));
  const t = now();
  const day = t;
  // (the first supplier, or a further one under its own deal: audit SCN-007)
  const own = ownDeal(s, a.org), seller = own ? a.org : s.exporter;
  if (own) own.received = { on: day, at: t, by: a.person };
  else s.advanceReceived = { on: day, at: t, by: a.person };
  const sila = SILA;
  const settle = dealRow(s, seller, "P-SETTLE");
  const ref = settle?.doc ? st.docs[settle.doc]?.number : undefined;
  addEvent(s, t, renderBi(ref ? msg("history.confirmPayment.reachedRef", { seller: { org: seller }, imp: { org: s.importer, owns: true }, ref: { code: ref }, day: { date: day } }) : msg("history.confirmPayment.reached", { seller: { org: seller }, imp: { org: s.importer, owns: true }, day: { date: day } }), { st }), nameOf(st, a), "banks");
  const gone = [dealRow(s, seller, "P-PROFORMA"), settle].filter((i): i is ChecklistItem => !!i && stillToCome(i));
  if (gone.length) {
    s.checklist = s.checklist.filter((i) => !gone.includes(i));
    for (const r of st.requests) if (r.shipment === s.id) r.keys = r.keys.filter((k) => !gone.some((i) => i.key === k));
    addEvent(s, t, renderBi(msg("history.confirmPayment.1", { gone: { list: gone.map((i) => ({ text: i.label, noun: true as const })), join: "bare" as const } })), sila, "banks");
  }
  // the seller makes and ships now: asked for all it owes (it acted itself, so its request is enough)
  const owed = s.checklist.filter((i) => i.owner === seller && isOpen(i));
  if (own) for (const i of owed) if (!i.owedSince) owedFrom(i, t);
  askOwner(st, s, seller, owed.map((i) => i.key), s.importer);
  // the importer's forwarder books the carriage now, and issues its transport document (its freight invoice follows the
  // loading): once the first supplier is paid, as the carriage is booked for the file
  if (!own) askForwarder(st, s);
  // (the importer hears it from the act table: advance.confirm, the first supplier's or the further one's deal)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.confirmPayment.1", { id: { code: `${s.id}` } })));
}


/**
 * The credit's bank declines the applicant's request to amend it, with its reference and reason: the credit stands as
 * issued (amending it is the bank's decision, UCP 600 Art. 10(a)). The applicant hears it.
 */
export function declineAmendment(st: State, a: Actor, shipId: string, key: string, ref: string, reason: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && canDeclineAmendment(st, s, a, it), "not_now", catalogued("refuse.notNow.23"));
  ref = bankRef(ref);
  need(reason.trim(), "no_reason", catalogued("refuse.noReason.9"));
  const asked = it.amendAsked!;
  it.amendAsked = undefined;
  const why = reason.trim().slice(0, 1000).replace(/[.\s]+$/, "");
  // (kept on the credit's row, its last decision there: manual run E5 found nothing of it on the file)
  it.amendDeclined = { asked: asked.reason, at: now(), by: a.person, ...(ref.trim() ? { ref: ref.trim() } : {}), reason: why };
  addEvent(s, now(), renderBi(msg("history.declineAmendment.1", { credit: { docType: "LC" }, bank: { org: a.org }, ref: { code: (ref.trim())?.trim() ?? "" }, why: { code: `${why}` } }), { st, s }), nameOf(st, a), "applicant");
  tell(st, "credit.amendmentDeclined", { s, bank: a.org, asked: asked.reason, ref: ref.trim(), why: `${why}` });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.declineAmendment.1", { id: { code: `${s.id}` }, trim: { code: ref.trim() } })));
}

/**
 * The seller's collection instruction (URC 522 Art. 4): where the proceeds go, who bears the charges, whether the draft
 * is protested and what the bank does with documents that go unpaid, and under D/A the draft's tenor. Its documents go
 * for collection with it; the collecting bank and the importer see it.
 */
export function setCollectionTerms(st: State, a: Actor, shipId: string, terms: { account: string; remitting?: string; charges: "drawee" | "drawer"; chargesNoWaiver?: boolean; protest: boolean; onUnpaid: CollectionInstruction; tenor?: { days: number; from: "sight" | "bl" };
  interest?: NonNullable<Shipment["collectionTerms"]>["interest"]; caseOfNeed?: NonNullable<Shipment["collectionTerms"]>["caseOfNeed"]; other?: string }) {
  const s = ship(st, shipId);
  need(s.payment === "cad" && actsAsSeller(st, s, a), "not_seller", catalogued("refuse.notSeller.4"));
  need(!proformaPending(s), "wait_for_proforma", renderBi(msg("refuse.waitForProforma", { pro: { docType: "PROFORMA", of: "you" } })));
  needSaid(!!s.bank, "no_bank", msg("refuse.collectingBankFirst", { imp: { org: s.importer, role: true, or: msg("part.importer") } }), { st, s });
  need(canSetCollectionTerms(st, s, a), "not_now", catalogued("refuse.notNow.24"));
  const account = terms.account.trim().slice(0, 80);
  need(account, "no_account", catalogued("refuse.noAccount"));
  // the proceeds go to an account Sila verified for the seller when it has any: named among them, never typed, from a
  // link least of all (the owner, 3 November); it is then the file's account
  const verified = verifiedAccounts(st.orgs[s.exporter]);
  need(!verified.length || verified.some((x) => plainAccount(x.iban) === plainAccount(account)), "not_verified_account", catalogued("refuse.notVerifiedAccount"));
  if (verified.length) s.sellerAccount = plainAccount(account);
  need(["drawee", "drawer"].includes(terms.charges) && ["hold", "return", "protest"].includes(terms.onUnpaid), "bad_terms", catalogued("refuse.badTerms"));
  const da = s.collection === "da", days = terms.tenor?.days;
  need(!da || (Number.isInteger(days) && days! >= 1 && days! <= 360 && ["sight", "bl"].includes(terms.tenor!.from)), "no_tenor", catalogued("refuse.noTenor"));
  // interest (URC 522 Art. 20): a rate a year, from a day the file has, on a year of 360 or 365 days; from maturity only
  // where a draft matures (D/A)
  const i = terms.interest;
  need(!i || (i.rate > 0 && i.rate <= 50 && ["presentation", "bl", "maturity"].includes(i.from) && (i.basis === 360 || i.basis === 365) && (i.from !== "maturity" || da)), "bad_interest",
    catalogued("refuse.badInterest"));
  // a case-of-need (Art. 25): named, with its powers stated, or the bank takes no instructions from it
  const need_ = terms.caseOfNeed, needName = need_?.name.trim().slice(0, 120);
  need(!need_ || (!!needName && ["advise", "act"].includes(need_.powers)), "bad_case_of_need", catalogued("refuse.badCaseOfNeed"));
  const had = !!s.collectionTerms;
  s.collectionTerms = { account, ...(terms.remitting?.trim() ? { remitting: terms.remitting.trim().slice(0, 120) } : {}), charges: terms.charges, ...(terms.charges === "drawee" && terms.chargesNoWaiver ? { chargesNoWaiver: true as const } : {}), protest: !!terms.protest, onUnpaid: terms.onUnpaid,
    ...(da ? { tenor: { days: days!, from: terms.tenor!.from } } : {}),
    ...(i ? { interest: { rate: Math.round(i.rate * 100) / 100, from: i.from, basis: i.basis, noWaiver: !!i.noWaiver } } : {}), ...(need_ && needName ? { caseOfNeed: { name: needName, powers: need_.powers } } : {}),
    ...(terms.other?.trim() ? { other: terms.other.trim().slice(0, 500) } : {}), at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("history.setCollectionTerms.1", { org: { org: a.org }, had: { key: had ? "changed" : "gave" } }), { st }), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setCollectionTerms.1", { id: { code: `${s.id}` } })));
  // (the seller's own instruction to the bank: its consent to Sila sending the documents for collection, OD-13)
  consentToPresent(st, s, a);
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
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canInstructCollection(st, s, a, set), "not_now", catalogued("refuse.notNow.25"));
  need(["hold", "return", "protest", "amend", "deliver"].includes(kind), "bad_kind", catalogued("refuse.badKind.2"));
  const advice = unpaidAdvice(set)!, dishonoured = advice.kind === "dishonoured";
  need(!dishonoured || ["hold", "return", "protest"].includes(kind), "documents_released", catalogued("refuse.documentsReleased"));
  // a draft to protest: one in the documents, or the accepted one
  need(kind !== "protest" || dishonoured || set.docs.some((id) => st.docs[id]?.type === "BOE"), "no_draft", catalogued("refuse.noDraft"));
  const full = dueFrom(st, set);
  // (to the currency's smallest unit: fils for a dinar collection, audit CR5-002)
  const amount = kind === "amend" && terms.amount !== undefined ? roundTo(full?.currency, terms.amount) : undefined;
  if (kind === "amend") {
    need(amount !== undefined || !!terms.waiveCharges, "no_terms", catalogued("refuse.noTerms.2"));
    need(amount === undefined || (amount > 0 && (full?.total === undefined || amount <= full.total)), "bad_amount", catalogued("refuse.badAmount"));
    need(!terms.waiveCharges || chargesOnImporter(s, set), "not_charges", catalogued("refuse.notCharges"));
  }
  // released to the importer itself, the drawee: it is named as the file names it
  const drawee = kind === "deliver" && !!terms.drawee;
  const to = drawee ? orgName(st, s.importer).en : kind === "deliver" ? (terms.to ?? "").trim().slice(0, 200) : "", against = kind === "deliver" && terms.against ? roundTo(full?.currency, terms.against) : undefined;
  need(kind !== "deliver" || to, "no_party", catalogued("refuse.noParty"));
  need(against === undefined || against > 0, "bad_amount", catalogued("refuse.badAmount.2"));
  const t = now();
  set.instruction = { kind, at: t, by: a.person, after: set.acts?.length ?? 0, ...(note.trim() ? { note: note.trim().slice(0, 1000) } : {}), ...(amount !== undefined ? { amount } : {}), ...(kind === "amend" && terms.waiveCharges ? { waiveCharges: true } : {}),
    ...(kind === "deliver" ? { to, ...(against !== undefined ? { against } : {}), ...(drawee ? { drawee: true as const } : {}) } : {}) };
  if (kind === "amend") set.amended = { ...(amount !== undefined ? { amount } : {}), ...(terms.waiveCharges ? { waiveCharges: true } : {}), at: t, by: a.person };
  const what = instructionSaid(st, s, set, set.instruction);
  addEvent(s, t, renderBi(note.trim() ? msg("history.instructCollection.note", { seller: { org: a.org }, bank: { org: set.to! }, what: { msg: what }, note: { code: note.trim() } }) : msg("history.instructCollection.1", { seller: { org: a.org }, bank: { org: set.to! }, what: { msg: what } }), { st }), nameOf(st, a), "banks");
  tell(st, "unpaid.instructed", { s, bank: set.to!, seller: a.org, what, set: set.id, note: note.trim() });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.instructCollection.1", { bank: { org: set.to! }, id: { code: `${set.id}` }, what: { msg: what } }), { st }));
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
  need(canRecordBankReleaseFromNotice(st, s, a), "not_now", catalogued("refuse.notNow.26"));
  const theirs = ref.trim().slice(0, 80), t = now();
  need(theirs, "no_ref", catalogued("refuse.noRef.4"));
  needSaid(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= bankActFrom(st, s)), "bad_day", msg("refuse.badDay", { act: { key: "released" }, from: { date: bankActFrom(st, s) } }));
  const day = on ? new Date(on).toISOString() : t;
  // (where the bank works on Sila the importer's record is its word until the bank confirms it: audit KWF-03)
  const onSila = bankOnSila(st, s);
  s.bankRelease = { bank: s.bank!, ref: theirs, on: day, at: t, by: a.person, ...(onSila ? { onSila: true as const } : {}) };
  // (goods consigned to a bank working in its own system: it releases them to the importer there with the documents,
  // the same notice, the same reference; URC 522 Art. 10)
  const hold = s.bankHold;
  if (!onSila && hold && hold.bank === s.bank && !hold.released) hold.released = { at: day, ref: theirs, by: a.person };
  // (the seller hears of it every time; the bank where it works on Sila, to confirm it)
  tell(st, "bank.releaseRecorded", { s, bank: s.bank!, imp: a.org, onSila });
  addEvent(s, t, renderBi(msg("history.recordBankRelease.1", { imp: { org: a.org }, bank: { org: s.bank ?? "" }, day: { date: day }, theirs: { code: (theirs)?.trim() ?? "" } }), { st }), nameOf(st, a), "banks");
  audit(st, a, "trade", renderBi(msg("audit.recordBankRelease.1", { bank: { org: s.bank ?? "" }, id: { code: `${s.id}` }, theirs: { code: (theirs)?.trim() ?? "" } }), { st }));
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
/** The bank, working on Sila, says whether the importer's record of its release is right: confirmed, it stands as the
 * bank's; refused, the record is taken off, the documents still with the bank, and the importer told (audit KWF-03). */
export function answerBankRelease(st: State, a: Actor, shipId: string, confirm: boolean) {
  const s = ship(st, shipId);
  need(canAnswerBankRelease(st, s, a), "not_yours", catalogued("refuse.notYoursRelease"));
  const r = s.bankRelease!, t = now();
  if (confirm) s.bankRelease = { ...r, confirmed: { at: t, by: a.person } };
  else delete s.bankRelease;
  addEvent(s, t, renderBi(msg("history.answerBankRelease", { bank: { org: a.org }, imp: { org: s.importer }, ok: { key: confirm ? "yes" : "no" } }), { st }), nameOf(st, a), "banks");
  tell(st, "bank.releaseAnswered", { s, bank: a.org, ok: confirm });
}

export function recordGuarantee(st: State, a: Actor, shipId: string, ref: string, on = "", bank = "") {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canRecordGuarantee(st, s, a), "not_now", renderBi(msg("refuse.notNow.27", { do: { docType: "DO" } })));
  const theirs = ref.trim().slice(0, 80), t = now();
  need(theirs, "no_ref", catalogued("refuse.noRef.5"));
  needSaid(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= bankActFrom(st, s)), "bad_day", msg("refuse.badDay", { act: { key: "issued" }, from: { date: bankActFrom(st, s) } }));
  const day = on ? new Date(on).toISOString() : t;
  // the bank that issued it, as the importer names it: the file's own bank under a credit or a collection; else one on
  // Sila it picks, or another by its name (audit t3-04: an open-account guarantee named no bank, read "your bank", and
  // the agent released on a reference whose bank nobody named). No act of the bank's: the importer adds it, the agent
  // records the delivery order it issued against it (decision 13)
  const named = bank.trim().slice(0, 120), onSila = !s.bank && named && st.orgs[named]?.kind === "bank" ? named : undefined;
  need(!!s.bank || !!named, "no_bank", catalogued("refuse.noGuaranteeBank"));
  s.guarantee = { ...(s.bank ? { bank: s.bank } : onSila ? { bank: onSila } : { bankName: named }), ref: theirs, on: day, at: t, by: a.person };
  const bankOr = msg("lead.planOf.89", { owns: { org: a.org, owns: true } }), bankRef = guaranteeBankRef(s, bankOr);
  // under Murabaha the importer takes delivery as the bank's agent, the goods the bank's until it sells them (the owner, 3 November)
  const murabahaAgent = s.financing?.kind === "murabaha" && s.financing.answer?.granted
    ? fragment(msg("act.recordGuarantee.2", { imp: { org: a.org }, bank: { ...bankRef, owns: true } }), { st }) : b("", "");
  addEvent(s, t, renderBi(msg("history.recordGuarantee", { imp: { org: a.org }, bank: { ...bankRef, owns: true }, day: { date: day }, ref: { code: (theirs)?.trim() ?? "" }, named: { key: s.agent ? "yes" : "no" }, agent: { org: s.agent ?? "", role: true }, agentRole: { msg: agentPartOf(st, s) }, order: { docType: "DO" }, murabaha: { text: murabahaAgent } }), { st, s }), nameOf(st, a), "banks");
  audit(st, a, "trade", renderBi(msg("audit.recordGuarantee.1", { bank: { ...bankRef, owns: true }, id: { code: `${s.id}` }, theirs: { code: (theirs)?.trim() ?? "" } }), { st }));
  // the agent issues the delivery order against it, and the broker collects it there (the broker isn't told which bank)
  tell(st, "guarantee.recorded", { s, importer: s.importer, by: a.org, bank: s.guarantee.bank, bankName: s.guarantee.bankName, theirs, ref: refIn(theirs) });
}

/**
 * Delivered against the bank's shipping guarantee: once the bank has released the original bills, one is handed to the
 * shipping agent, which gives the guarantee back to the importer in exchange. The importer records it (or the agent,
 * that it took the bill and gave the guarantee back), once. The importer then returns the guarantee to its bank.
 */
export function returnGuarantee(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReturnGuarantee(st, s, a), "not_now", renderBi(msg("refuse.notNow.28", { do: { docType: "DO" } })));
  const g = s.guarantee!, t = now();
  g.back = { at: t, by: a.person };
  addEvent(s, t, renderBi(msg("history.returnGuarantee.1", { bill: { docType: "BL" }, agent: agentIs(st, s), bank: { ...guaranteeBankRef(s, msg("lead.planOf.89", { owns: { org: s.importer, owns: true } })), owns: true }, ref: { code: `${refIn(g.ref)}` }, imp: { org: s.importer } }), { st, s }), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.returnGuarantee.1", { bill: { docType: "BL" }, id: { code: `${s.id}` }, ref: { code: (g.ref)?.trim() ?? "" } }), { st, s }));
  // (the act whole in each title; the line what it was for and what follows)
  // (the agent hears it from the act table: guarantee.handIn)
  // (the importer reads the agent as an Arabic sentence's subject: its part on the file, then its name)
  tell(st, "guarantee.returned", { s, by: a.org, bank: g.bank, bankName: g.bankName, bankJoined: !!g.bank && remindable(st, s, g.bank), ref: g.ref, agent: agentIs(st, s) });
}

/**
 * The shipping guarantee given back by the shipping agent: the importer returns it to its bank, outside Sila, and
 * records it here, once. The bank records it cancelled, its liability under it ended.
 */
export function returnGuaranteeToBank(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canReturnGuaranteeToBank(st, s, a), "not_now", catalogued("refuse.notNow.29"));
  const g = s.guarantee!, t = now();
  g.returned = { at: t, by: a.person };
  const bankOr = msg("lead.planOf.89", { owns: { org: s.importer, owns: true } });
  addEvent(s, t, renderBi(msg("history.returnGuaranteeToBank.1", { imp: { org: s.importer }, bank: { ...guaranteeBankRef(s, bankOr), owns: true }, ref: { code: (g.ref)?.trim() ?? "" } }), { st }), nameOf(st, a), "banks");
  audit(st, a, "trade", renderBi(msg("audit.returnGuaranteeToBank.1", { bank: guaranteeBankRef(s, bankOr), id: { code: `${s.id}` }, ref: { code: (g.ref)?.trim() ?? "" } }), { st }));
  // (the bank hears it from the act table: guarantee.toBank)
}

/**
 * The bank records its shipping guarantee cancelled, once an original bill of lading was handed in in its place and the
 * guarantee came back to it: its liability under it ends. Its own act, once; the importer hears it.
 */
export function cancelGuarantee(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canCancelGuarantee(st, s, a), "not_now", renderBi(msg("refuse.notNow.30", { bl: { docType: "BL" } })));
  const g = s.guarantee!, t = now();
  g.cancelled = { at: t, by: a.person };
  addEvent(s, t, renderBi(msg("history.cancelGuarantee.1", { bank: { org: g.bank! }, ref: { code: (g.ref)?.trim() ?? "" } }), { st }), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.cancelGuarantee.1", { id: { code: `${s.id}` }, ref: { code: (g.ref)?.trim() ?? "" } })));
  // (the importer hears it from the act table: guarantee.cancel)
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
  need(set, "no_set", catalogued("refuse.noSet.2"));
  need(canAnswerPresentation(st, s, a, set), "not_now", catalogued("refuse.notNow.31"));
  const ask = importerAsk(s, set)!;
  need(pay || ask !== "settle", "complying", catalogued("refuse.complying"));
  need(pay || reason.trim(), "no_reason", catalogued("refuse.noReason.10"));
  // the importer pays (or accepts) on the bank's advice, through the bank: marking it done needs the advice
  needSaid(!pay || ask === "maturity" || !!set.advice, "no_advice", msg("refuse.noAdvice", { bank: { org: set.to! }, request: { docType: "BANKADV", short: true } }), { st, s });
  const t = now(), asked = set.acts?.at(-1)?.at ?? set.presentedAt ?? t;
  // the day it paid (accepted, settled) at the bank: today unless it says otherwise; not before the bank asked, nor ahead
  needSaid(!on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && kwDay(on) >= kwDay(asked)), "bad_day", msg("refuse.badDay", { act: { key: "yours" }, from: { date: asked } }));
  const day = on ? new Date(on).toISOString() : t, yours = ref.trim().slice(0, 80);
  const answer = { pay, at: t, by: a.person, ...(pay ? { on: day, ...(yours ? { ref: yours } : {}) } : { reason: reason.trim() }) };
  if (ask === "maturity") set.atMaturity = answer; else set.drawee = answer;
  const { said, head, then, unpaid } = answerNoticeWords(st, s, set, ask, answer);
  addEvent(s, t, pay ? fragment(said, { st }) : renderBi(msg("history.answerPresentation.reason", { said: { msg: said }, reason: { code: reason.trim() } }), { st }), nameOf(st, a), "banks");
  // (paid, accepted or settled: the act table tells the bank, act-words.ts "importer.honour", "draft.pay")
  tell(st, "presentation.answered", { s, bank: set.to!, pay, title: pay ? head : said, then, imp: a.org, reason: reason.trim().replace(/[.\s]+$/, ""), unpaid, seller: s.exporter, act: pay ? (ask === "maturity" ? "draft.pay" : "importer.honour") : undefined });
  audit(st, a, "trade", renderBi(msg("audit.answerPresentation.1", { id: { code: `${set.id}` }, said: { msg: said } }), { st }));
}

/**
 * The bank asked for the credit declines to issue it, with its reference and its reason: the credit is the importer's
 * to arrange again (with this bank or another), and it hears why.
 */
export function declineCredit(st: State, a: Actor, shipId: string, ref: string, reason: string) {
  const s = ship(st, shipId);
  need(canDeclineCredit(st, s, a), "not_now", catalogued("refuse.notNow.32"));
  ref = bankRef(ref);
  need(reason.trim(), "no_reason", catalogued("refuse.noReason.11"));
  for (const i of s.checklist) if (i.type === "LC" && i.owner === a.org && isOpen(i)) i.owner = s.importer;
  // it is no longer the file's bank: its space closes, what was sent to it is no longer its to see, and the importer
  // names the bank it applies to next (P4.3)
  const t = now();
  for (const r of st.requests) if (r.shipment === s.id && r.to === a.org && importerSeat(s, r.from) && r.state === "open") { r.state = "done"; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(a.org)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  if (s.bank === a.org) s.bank = undefined;
  s.creditDeclined = { org: a.org, at: t, ref: ref.trim().slice(0, 80), reason: reason.trim().slice(0, 1000).replace(/[.\s]+$/, "") };
  const bank = orgName(st, a.org);
  addEvent(s, t, renderBi(msg("history.declineCredit.1", { credit: { docType: "LC" }, bank: { org: a.org }, ref: { code: (ref.trim())?.trim() ?? "" }, reason: { code: `${reason.trim()}` } }), { st, s }), bank, "applicant");
  tell(st, "credit.declined", { s, bank: a.org, ref: ref.trim(), reason: reason.trim() });
  audit(st, a, "trade", renderBi(msg("audit.declineCredit.1", { credit: { docType: "LC", short: true }, id: { code: `${s.id}` }, ref: { code: (ref.trim())?.trim() ?? "" } }), { st, s }));
}

/**
 * The bank the importer named for its collection answers it, with its own reference if it gives one (URC 522, Art. 1(c)): taken on,
 * the seller's documents go to it (with the last of them, at once if they are all in); declined, with its reason, it is
 * no longer the file's bank, what was sent to it is no longer its to see, and the importer names another bank.
 */
export function answerCollection(st: State, a: Actor, shipId: string, accept: boolean, ref = "", reason = "") {
  const s = ship(st, shipId);
  need(canAnswerCollection(st, s, a), "not_now", catalogued("refuse.notNow.33"));
  need(accept || reason.trim(), "no_reason", catalogued("refuse.noReason.11"));
  const t = now(), bank = orgName(st, a.org), r = ref.trim().slice(0, 80), why = reason.trim().slice(0, 1000).replace(/[.\s]+$/, "");
  const at = refIn(r);
  s.collecting = { org: a.org, answer: accept ? "accepted" : "declined", at: t, by: a.person, ref: r, ...(accept ? {} : { reason: why }) };
  const goods = s.bankHold?.bank === a.org && !s.bankHold.released;
  if (accept) {
    addEvent(s, t, goods ? renderBi(msg("history.answerCollection.1", { bank: { org: a.org }, at: { code: `${at}` } }), { st }) : renderBi(msg("history.answerCollection.2", { bank: { org: a.org }, at: { code: `${at}` } }), { st }), bank, "banks");
    // (the importer and the seller hear it from the act table, collection.take: the seller's documents go to the bank
    // with its collection instruction, URC 522 Art. 4)
    audit(st, a, "trade", renderBi(msg("audit.answerCollection.1", { id: { code: `${s.id}` }, at: { code: `${at}` } })));
    presentWhenReady(st, s);
    return;
  }
  // declined: its space closes and nothing presented to it stays with it
  for (const x of st.requests) if (x.shipment === s.id && x.to === a.org && importerSeat(s, x.from) && x.state === "open") { x.state = "done"; if (!x.until || x.until > t) x.until = t; }
  for (const x of s.releases ?? []) if (x.to.includes(a.org)) { if (!x.until || x.until > t) x.until = t; x.closed = true; }
  for (const x of st.bankSets ?? []) if (x.shipment === s.id && x.to === a.org && !x.declined) x.declined = t;
  // what it asked the importer for and hasn't come is no longer asked
  s.checklist = s.checklist.filter((i) => !(i.askedBy === a.org && stillToCome(i)));
  s.bank = undefined;
  addEvent(s, t, renderBi(msg("history.answerCollection.3", { bank: { org: a.org }, at: { code: `${at}` }, why: { code: `${why}` } }), { st }), bank, "banks");
  tell(st, "collection.declined", { s, bank: a.org, ref: r, why, goods });
  // (its own record of its answer, which the file no longer shows it: its reference and its reason; manual run M9 F97)
  audit(st, a, "trade", renderBi(msg("audit.answerCollection.2", { id: { code: `${s.id}` }, at: { code: `${at}` }, why: { code: `${why}` } })));
}

/**
 * The importer closes its bank's exchange space: what it shared is no longer the bank's to see, and what it asked the
 * bank for and hasn't come is the importer's again. A space that ran out is closed the same way.
 */
export function closeBankSpace(st: State, a: Actor, shipId: string, bank: string) {
  const s = ship(st, shipId);
  need(actsAsImporter(st, s, a), "not_importer", catalogued("refuse.notImporter.8"));
  need(st.orgs[bank]?.kind === "bank", "not_a_bank", catalogued("refuse.notABank.4"));
  // only a space the importer opened: the seller's bank keeps the link the seller gave it
  // a bank whose credit or collection runs keeps its space: what is presented to it is its own to examine and decide
  // (UCP 600, Art. 14–16); the importer instructs it, it doesn't withdraw the documents
  need(!bankAtWork(st, s, bank), "bank_at_work",
    catalogued("refuse.bankAtWork.3"));
  const spaces = st.requests.filter((r) => r.shipment === s.id && r.to === bank && importerSeat(s, r.from) && r.state === "open");
  const owed = s.checklist.filter((i) => i.owner === bank && isOpen(i));
  if (!spaces.length && !owed.length) return;
  const t = now();
  for (const r of spaces) { r.state = "done"; if (!r.until || r.until > t) r.until = t; }
  for (const r of s.releases ?? []) if (r.to.includes(bank)) { if (!r.until || r.until > t) r.until = t; r.closed = true; }
  for (const i of owed) i.owner = s.importer;
  addEvent(s, t, renderBi(msg("history.closeBankSpace.1", { bank: { org: bank } }), { st }), nameOf(st, a), "applicant");
  audit(st, a, "trade", renderBi(msg("audit.closeBankSpace.1", { bank: { org: bank, owns: true }, id: { code: `${s.id}` } }), { st }));
}

/**
 * An importer signs a customs broker's appointment. The broker answers it (acceptAppointment, declineAppointment): until
 * then the shipments it was signed for wait for them, and the broker sees it in its requests. A brokerage that invited
 * the importer asked for it already, and an appointment in force is signed again: both take effect as signed. It runs
 * until the importer or the broker ends it: no law sets a period. A broker is appointed per shipment and its
 * authorization ended per shipment (the owner, 1 January, audit run 2 t2-06; the 16 October decision A7): each file
 * carries its own authorization, signed for it (Shipment.brokerSigned), the owner's authorisation for that shipment's
 * customs procedures (GCC Common Customs Law Arts. 110–111). Signed from a file (`file`), the file goes to the broker
 * with it; files that wait for the broker go with it only where they were signed for it.
 */
export function appointBroker(st: State, a: Actor, broker: string, shareWithCustoms: boolean, file?: string): "active" | "requested" {
  need(appointsBroker(st, a), "not_importer", catalogued("refuse.notImporter.9"));
  need(st.orgs[broker]?.kind === "broker", "not_a_broker", catalogued("refuse.notABroker"));
  // (a suspended brokerage can't answer: no file is given to it; audit CR8-004)
  need(!st.orgs[broker]?.suspended, "broker_suspended", catalogued("refuse.brokerSuspended"));
  // one not on Sila yet: only one this importer invited, its appointment signed now and asked of it once it is verified
  const ahead = !st.orgs[broker].member;
  const invited = st.mandates.some((x) => x.importer === a.org && x.broker === broker && x.state !== "ended");
  need(!ahead || (!st.orgs[broker].removed && invited), "not_registered", catalogued("refuse.notRegistered"));
  // one on Sila: one Sila verified, as the importer's list shows them (engine.ts brokersToName), or one this importer
  // invited; never one that registered a moment ago under any name it liked (audit 228 KON-02)
  need(ahead || st.orgs[broker].verified === "verified" || invited, "broker_unverified", catalogued("refuse.brokerUnverified"));
  needPapers(st, a.org);
  const m = st.mandates.find((x) => x.importer === a.org && x.broker === broker);
  const s0 = file ? ship(st, file) : undefined;
  need(!s0 || (actsAsImporter(st, s0, a) && !s0.cancelled && !isDeclared(s0)), "not_your_file", catalogued("refuse.notYourFile"));
  // one appointment per importer and broker; its reference made from the two companies in the demo, numbered in the real product (mandateId)
  const id = m?.id ?? (fabricating() ? `MDT-${a.org.toUpperCase()}-${broker.toUpperCase()}` : mandateId(st));
  const inForce = m?.state === "active" || (m?.state === "pending" && m.invitedBy === broker);
  const state = inForce ? "active" as const : "requested" as const;
  // signed for one shipment under an appointment in force, the consent is that shipment's: the appointment keeps its own
  // (signed again for a file under an appointment in force: the file is given to the broker,
  // and the appointment keeps its own signature)
  const again = !!s0 && m?.state === "active";
  if (m) { Object.assign(m, { state, from: m.state === "active" ? m.from : now(), ...(again ? {} : { shareWithCustoms, signed: { by: a.person, at: now() } }) }); delete m.declined; delete m.until; }
  else st.mandates.push({ id, importer: a.org, broker, state, from: now(), shareWithCustoms, signed: { by: a.person, at: now() } });
  // (signed for this shipment: its own authorization, the one its copy of the appointment carries; the owner, 1 January)
  if (s0) signBroker(s0, broker, a.person);
  // the answer this signature gives for the file, where it isn't on its way to customs already
  if (s0 && !s0.customs.shared) { if (shareWithCustoms) delete s0.customs.declined; else s0.customs.declined = true; }
  audit(st, a, "trade", s0 ? renderBi(msg("audit.appointBroker.1", { broker: { org: broker }, id: { code: `${s0.id}` } }), { st }) : renderBi(msg("audit.appointBroker.2", { broker: { org: broker } }), { st }));
  // signed for a file that is the broker's already: it goes to customs where this signature consents
  if (inForce && s0?.broker === broker) { if (shareWithCustoms && !s0.customs.shared) shareOpened(st, s0, a); return "active"; }
  // appointed from a file, and the open files that were waiting for this brokerage: each shipment is the broker's to
  // accept or decline, under an appointment in force as under a new one, so each waits for its answer
  // (the files waiting for the brokerage, each named in what is signed, one list with the statement: stage.ts filesWaitingFor)
  const files = [...new Set([file, ...filesWaitingFor(st, a.org, broker).map((x) => x.id)].filter((x): x is string => !!x))];
  if (inForce) {
    for (const f of files) {
      const s = ship(st, f);
      needAmend(st, s, a);
      // to customs as the file was opened to go once it had its broker, or as signed from it, where this signature consents
      if ((s.customs.shareOnAccept || (f === file && shareWithCustoms)) && shareWithCustoms && !s.customs.shared) s.customs.shareOnAccept = true;
      else delete s.customs.shareOnAccept;
      if (!(s.awaitingBroker === broker && s.brokerAskedAt)) askBroker(st, a, s, broker);
    }
    if (!files.length) tell(st, "appointment.made", { importer: a.org, broker });
    return "active";
  }
  const asked = files.map((f) => ship(st, f));
  for (const s of asked) {
    needAmend(st, s, a);
    need(!s.broker, "has_broker", catalogued("refuse.hasBroker.2"));
    // signed from this file, consenting: it goes to customs once the broker accepts
    if (s.id === file && shareWithCustoms && !s.customs.shared) s.customs.shareOnAccept = true;
    // (each shipment named in the signature has its own authorization by it: appointed per shipment, the owner, 1 January)
    signBroker(s, broker, a.person);
    if (s.awaitingBroker === broker && !s.brokerAskedAt) continue;
    awaitBroker(st, s, broker);
    delete s.brokerAskedAt;
    addEvent(s, now(), ahead ? renderBi(msg("history.appointBroker.1", { broker: { org: broker } }), { st })
      : renderBi(msg("history.appointBroker.2", { broker: { org: broker } }), { st }), nameOf(st, a));
  }
  // not on Sila yet: Sila's invitation is its news; the appointment is asked of it once it has registered and Sila
  // has verified it (settled)
  if (ahead) return "requested";
  appointmentAsked(st, a.org, broker, asked);
  return "requested";
}


/** The appointment a client signed, asked of its broker: accept or decline, with the shipments that wait on it. A
 * brokerage still being verified can't answer it (its commands wait for the verification): it is asked once Sila has
 * verified it (settled), not before. */
function appointmentAsked(st: State, importer: string, broker: string, asked: Shipment[]) {
  if (awaitsVerification(st, broker)) return;
  tell(st, "appointment.asked", { importer, broker, asked });
}

/**
 * Who the importer leaves the customs clearance to: its forwarder, whatever the delivery terms; the shipping line or its
 * agent selling door delivery, by sea; or the supplier delivering under D terms. One on Sila, or named by its e-mail.
 */
function arrangerOf(st: State, a: Actor, arranging: { as: ClearanceBy; org?: string | NewParty }, f: { exporter?: string; incoterm: string; mode: Mode; bulk?: boolean }) {
  need(arranging.as !== "supplier" || /^D/.test(incotermOf(f.incoterm).rule ?? ""), "supplier_delivers", catalogued("refuse.supplierDelivers"));
  // (the supplier names the broker on Sila: one named without its e-mail can't; Shipment.supplierOff)
  need(arranging.as !== "supplier" || !f.exporter || !unreachable(st, f.exporter), "supplier_email_arranges", catalogued("refuse.supplierArrangesEmail"));
  need(arranging.as !== "line" || carriageOf(f) === "sea", "line_by_sea", catalogued("refuse.lineBySea"));
  const arranger = arranging.as === "supplier" ? f.exporter
    : typeof arranging.org === "string" ? (nameable(st, arranging.org, arranging.as === "line" ? "carrier" : "forwarder") ? arranging.org : undefined)
    : !arranging.org?.name.trim() || !arranging.org.email.trim() ? undefined
    : arranging.as === "line" ? partyFor(st, arranging.org, "carrier") : inviteOrg(st, a, arranging.org.name.trim(), arranging.org.country, arranging.org.email.trim(), "forwarder");
  need(!!arranger && arranger !== a.org, "no_arranger", catalogued("refuse.noArranger"));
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
  need(actsAsImporter(st, s, a), "importer_arranges", catalogued("refuse.importerArranges"));
  need(!s.clearance, "arranged", catalogued("refuse.arranged"));
  need(!s.broker && !s.awaitingBroker, "has_broker", catalogued("refuse.hasBroker"));
  const by = arrangerOf(st, a, arranging, { exporter: s.exporter, incoterm: s.incoterm, mode: s.mode, bulk: !!s.bulk });
  s.clearance = { by, as: arranging.as, at: now() };
  delete s.brokerAskedAt;
  clearanceAsked(st, s, a);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.arrangeClearance.1", { id: { code: `${s.id}` }, by: { org: by } }), { st }));
}

/**
 * The party the importer left the customs clearance to is asked to name the brokerage, from its link to the file (a
 * supplier's is the request it has) or its account.
 */
function clearanceAsked(st: State, s: Shipment, a: Actor) {
  const by = s.clearance!.by;
  requestOf(st, s, by, a.org);
  addEvent(s, now(), renderBi(msg("history.clearanceAsked.1", { by: { org: by } }), { st }), nameOf(st, a));
  // (the seller whose order is still to be read hears of it with the order: orderSent)
  if (by === s.exporter && orderAwaited(s)) return;
  // (it hears it from the act table: broker.name)
}

/**
 * The party the importer left the customs clearance to names the brokerage that clears the shipment: one on Sila, or
 * one by its e-mail, which Sila invites. Naming isn't appointing: the importer signs the brokerage's appointment for
 * the shipment (appointBroker), the authorisation being the goods owner's (GCC Common Customs Law Arts. 110–111), and
 * the broker then accepts it, as when the importer chose it. Until it is named, the importer may choose one itself.
 */
export function nameBroker(st: State, a: Actor, shipId: string, pick: string | { email: string; name?: string }) {
  const s = ship(st, shipId);
  need(canNameBroker(s, a), "not_yours", catalogued("refuse.notYours.13"));
  const email = typeof pick === "string" ? "" : pick.email.trim();
  need(typeof pick === "string" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "no_broker", catalogued("refuse.noBroker"));
  const known = typeof pick === "string" ? st.orgs[pick] : brokerageAt(st, email);
  need(typeof pick !== "string" || (known?.kind === "broker" && known.member && !known.removed), "not_a_broker", catalogued("refuse.notABroker.2"));
  need(!known?.suspended, "broker_suspended", catalogued("refuse.brokerSuspended"));
  // one not on Sila yet is invited: it registers, and its appointment then waits for the importer's signature
  const id = known?.id ?? newOrgId();
  if (!known) {
    const n = { en: (typeof pick === "string" ? "" : pick.name?.trim()) || email, ar: (typeof pick === "string" ? "" : pick.name?.trim()) || email };
    st.orgs[id] = { id, kind: "broker", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email, ids: {} };
  }
  if (!known?.member) st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: known?.email ?? email, shipment: s.id,
    subject: fragment(msg("act.nameBroker.1", { actor: { org: a.org }, importer: { org: s.importer, owns: true } }), { st }), href: `/register/?invite=${id}`, kind: "invite_broker" });
  // the importer signs the named broker's authorization for this shipment, whether or not it works with that broker
  // already (a broker is appointed per shipment: the owner, 1 January; the importer only signs: R6)
  if (!st.mandates.some((m) => m.importer === s.importer && m.broker === id && m.state !== "ended"))
    st.mandates.push({ id: mandateId(st), importer: s.importer, broker: id, state: "pending", file: s.id, from: now(), shareWithCustoms: false });
  awaitBroker(st, s, id);
  delete s.brokerAskedAt;
  s.clearance!.named = { broker: id, by: a.person, at: now() };
  closeRequest(st, s, a.org);
  addEvent(s, now(), renderBi(msg("history.nameBroker.2", { id: { org: id }, importer: { org: s.importer, owns: true } }), { st }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.nameBroker.1", { id: { org: id }, id2: { code: `${s.id}` } }), { st }));
  // (the importer hears it from the act table: broker.name)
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
  need(id, "no_broker", catalogued("refuse.noBroker"));
  const state = appointBroker(st, a, id!, shareWithCustoms, file);
  // not on Sila yet: the invitation says the appointment is signed and waits for its answer
  const inv = st.mails[0];
  if (!st.orgs[id!].member && inv?.to === id && inv.kind === "invite_broker")
    inv.subject = fragment(msg("act.appointBrokerByEmail.1", { actor: { org: a.org } }), { st });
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
  addEvent(s, now(), renderBi(msg("history.shareOpened.1", { name: { post: s.post } })), nameOf(st, a), "gov");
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
  tell(st, "broker.turnedDown", { s, to: by, broker: a.org, why });
  return by;
}

/** The broker accepts an appointment the importer signed: it is the importer's broker, and the shipments it was signed for are its. */
export function acceptAppointment(st: State, a: Actor, importer: string) {
  need(canAnswerAppointment(st, a, importer), "not_asked", catalogued("refuse.notAsked.4"));
  needPapers(st, a.org);
  const m = st.mandates.find((x) => x.importer === importer && x.broker === a.org && x.state === "requested")!;
  m.state = "active";
  m.from = now();
  const files = askedFiles(st, importer, a.org);
  offRequests(st, files.map((x) => x.id));
  for (const s of files) {
    giveToBroker(st, s, a.org);
    addEvent(s, now(), renderBi(msg("history.acceptAppointment.1", { actor: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
    // shared with customs as the importer consented when it opened the file, where the appointment consents too
    if (s.customs.shareOnAccept) { if (m.shareWithCustoms && !s.customs.shared) shareOpened(st, s, a); else delete s.customs.shareOnAccept; }
    recheck(st, s);
  }
  audit(st, a, "broker", renderBi(msg("audit.acceptAppointment.1", { importer: { org: importer, owns: true } }), { st }));
  tell(st, "appointment.accepted", { importer, broker: a.org, files: files.map((s) => s.id) });
}

/** The broker declines an appointment: it ends, and the importer chooses another broker for the shipments it was signed for. */
export function declineAppointment(st: State, a: Actor, importer: string, reason?: string) {
  need(canAnswerAppointment(st, a, importer), "not_asked", catalogued("refuse.notAsked.4"));
  const m = st.mandates.find((x) => x.importer === importer && x.broker === a.org && x.state === "requested")!;
  const why = reason?.trim();
  m.state = "ended";
  m.declined = now();
  m.ended = { at: m.declined, by: a.org, ...(why ? { reason: why.slice(0, 500) } : {}) };
  const files = askedFiles(st, importer, a.org);
  offRequests(st, files.map((x) => x.id));
  for (const s of files) {
    delete s.awaitingBroker;
    delete s.brokerAskedAt;
    brokerTurnedDown(st, a, s, why);
    addEvent(s, now(), renderBi(why ? msg("history.declineShipment.why", { org: { org: a.org, role: true }, why: { code: why } }) : msg("history.declineShipment.1", { org: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
  }
  audit(st, a, "broker", renderBi(msg("audit.declineAppointment.1", { importer: { org: importer, owns: true } }), { st }));
  tell(st, "appointment.declined", { importer, broker: a.org, files: files.map((s) => s.id), why });
}

/** The brokerage is the importer's broker: it accepted its appointment (one it invited the importer under is signed only). */
const engaged = (st: State, importer: string, broker: string) => st.mandates.some((m) => m.importer === importer && m.broker === broker && m.state === "active");

/** The importer asks its broker to take this shipment on: the file waits for the broker's answer (acceptShipment, declineShipment). */
function askBroker(st: State, a: Actor, s: Shipment, broker: string) {
  awaitBroker(st, s, broker);
  s.brokerAskedAt = now();
  // (asked by the importer itself, its authorization of this broker for this shipment: appointed per shipment, the owner,
  // 1 January; the file's copy of the appointment carries it, attachAppointment)
  if (importerItself(s, a.org)) signBroker(s, broker, a.person);
  addEvent(s, now(), renderBi(msg("history.appointBroker.2", { broker: { org: broker } }), { st }), nameOf(st, a));
  // (the brokerage hears it from the act table: broker.accept)
}

/** The broker accepts a shipment its client asked it to clear: the file is the broker's, with its appointment for it. */
export function acceptShipment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  // (a colleague accepted it first: said who and when, never "you weren't asked"; audit t2-18)
  if (s.broker === a.org && s.brokerAccepted && !s.awaitingBroker)
    needSaid(false, "already_accepted", msg("refuse.alreadyAccepted", { person: { person: s.brokerAccepted.by }, at: { date: s.brokerAccepted.at } }), { st, s });
  need(canAnswerShipment(st, a, s), "not_asked", catalogued("refuse.notAsked.5"));
  // (the collection ended with the documents away from the importer: nothing to declare, so nothing to take on; it may
  // still decline; URC 522 Art. 26, audit t4-05)
  const gone = docsGoneAway(st, s);
  if (gone) needSaid(false, "collection_over", msg("refuse.collectionOver", { what: { msg: docsGoneMsg(s, gone) }, imp: { org: s.importer } }), { st, s });
  needPapers(st, a.org);
  const was = s.broker;
  offRequests(st, [s.id]);
  giveToBroker(st, s, a.org);
  addEvent(s, now(), renderBi(msg("history.acceptAppointment.1", { actor: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
  s.brokerAccepted = { by: a.person, at: now() };
  if (s.customs.shareOnAccept) { if (!s.customs.shared) shareOpened(st, s, a); else delete s.customs.shareOnAccept; }
  recheck(st, s);
  audit(st, a, "broker", renderBi(msg("audit.acceptShipment.1", { id: { code: `${s.id}` }, importer: { org: s.importer } }), { st }));
  tell(st, "shipment.accepted", { s, by: a.org });
  // the broker it was taken from reads that it went to another
  if (was) toldTaken(st, s, was, msg("act.correctDetails.1", { actor: { org: s.importer } }));
}

/**
 * The broker a file was taken from reads that it went to another, in the shipment's own e-mails: sent to its desk, as
 * the file is no longer its to open (its e-mail said "Open the file", 9 November).
 */
function toldTaken(st: State, s: Shipment, was: string, by: Msg) {
  tell(st, "broker.fileTaken", { s, broker: was, what: by });
}

/** The broker declines a shipment its client asked it to clear: the client chooses another broker for it. */
export function declineShipment(st: State, a: Actor, shipId: string, reason?: string) {
  const s = ship(st, shipId);
  need(canAnswerShipment(st, a, s), "not_asked", catalogued("refuse.notAsked.5"));
  const why = reason?.trim().slice(0, 500);
  offRequests(st, [s.id]);
  delete s.awaitingBroker;
  delete s.brokerAskedAt;
  // (the importer's consent to customs stays as it gave it: only the importer withdraws it; audit run 2 t3-01)
  const arranger = brokerTurnedDown(st, a, s, why);
  addEvent(s, now(), renderBi(why ? msg("history.declineShipment.why", { org: { org: a.org, role: true }, why: { code: why } }) : msg("history.declineShipment.1", { org: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
  recheck(st, s);
  audit(st, a, "broker", renderBi(msg("audit.declineShipment.1", { id: { code: `${s.id}` }, importer: { org: s.importer } }), { st }));
  tell(st, "shipment.declined", { s, broker: a.org, arranger, why });
}

/**
 * The file's appointment item holds the importer's authorization of its broker for this shipment, signed for it
 * (Shipment.brokerSigned; the owner, 1 January: appointed per shipment), the shipment's paper for its customs procedures
 * (GCC Common Customs Law Arts. 110–111); one signed before files carried their own reads the appointment's signature.
 * With no appointment in force it waits.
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
  // (one the broker recorded from the client's authorization signed outside Sila: the authorization, by its number and
  // date, as the broker received it from its client)
  const outside = m.outside && m.authorization;
  // (the file's own authorization, signed for this shipment and this broker)
  const own = signedFor(s, broker);
  if (!st.docs[docId]) st.docs[docId] = { id: docId, type: "MANDATE", number: outside ? m.authorization!.no : m.id, shipment: s.id, issuer: s.importer, submittedBy: outside ? broker : s.importer,
    person: own?.by ?? m.signed?.by ?? "", at: now(), version: before ? before.version + 1 : 1, ...(before ? { supersedes: before.id } : {}),
    fingerprint: digest(`${docId}|${now()}`), source: "member", date: outside ? m.authorization!.on : own?.at ?? m.signed?.at ?? m.from, holder: broker, ...(outside ? { addedFor: s.importer } : {}) };
  it.doc = docId; it.state = "checked"; delete it.reason;
  if (!s.docs.includes(docId)) s.docs.push(docId);
}

/** A file goes to its broker: what the one before owed on it moves to them, and a copy of its appointment in force is the file's paper. */
/**
 * The importer signs its authorization of a broker for this shipment: the file's own, or, while another broker holds the
 * file, the one the asked broker takes it over under (Shipment.askedSigned): the holder keeps its own until then.
 */
function signBroker(s: Shipment, broker: string, by: string) {
  const signed = { broker, by, at: now() };
  if (s.broker && s.broker !== broker) s.askedSigned = signed;
  else { s.brokerSigned = signed; delete s.askedSigned; }
}

function giveToBroker(st: State, s: Shipment, broker: string) {
  delete s.brokerDeclined;
  delete s.brokerOff;
  // the declaration another brokerage prepared or approved was its act under its appointment: the new broker prepares
  // its own (Common Customs Law Art. 110-111; audit CR8-001)
  if (s.broker && s.broker !== broker && (s.declaration.state === "draft" || s.declaration.state === "approved")) {
    s.declaration = { ...s.declaration, state: "not_ready" };
    delete s.declaration.preparedBy; delete s.declaration.preparedAt; delete s.declaration.approvedBy; delete s.declaration.approvedAt;
    addEvent(s, now(), renderBi(msg("history.correctDetails.prepareAgain")), SILA, "gov");
  }
  // (the broker it leaves keeps the file read-only, with what it had: it answers for what it did under its authorization,
  // as when its authorization ends, t2-03; and the authorization given the new broker is the file's now)
  if (s.broker && s.broker !== broker) s.workedBy = [...(s.workedBy ?? []).filter((w) => w.broker !== s.broker && w.broker !== broker), { broker: s.broker, until: now() }];
  if (s.askedSigned?.broker === broker) { s.brokerSigned = s.askedSigned; delete s.askedSigned; }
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
  // the links sent to the party that left stop working: opened, each says it is no longer on the shipment (view.ts
  // linkLive "closed"; manual run E2: a new token made the replaced supplier's link read "not valid, may have expired")
  for (const r of st.requests) if (r.shipment === s.id && r.to === from) { r.state = "done"; delete r.opened; delete r.sent; }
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
  need(m, "no_appointment", catalogued("refuse.noAppointment"));
  need(canSetMandateSharing(m, a), "not_importer", catalogued("refuse.notImporter.10"));
  m.shareWithCustoms = on;
  audit(st, a, "trade", on ? renderBi(msg("audit.setMandateSharing.on", { broker: { org: m?.broker ?? "" } }), { st }) : catalogued("actions.t22"));
}

/** A renewed company paper: the new version is used on every file from now on. */
/** What a commercial registration states about the company itself, as the company gives it with the paper. */
/**
 * What a paper states beside its number: on a commercial registration, the legal name and address; on a bank's licence,
 * its BIC and LEI; on a carrier's terms, its carrier code (a line's SMDG code, an NVOCC's SCAC).
 */
export type PaperDetails = { name?: string; nameAr?: string; address?: string; bic?: string; lei?: string; code?: string; provider?: CarrierProvider;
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
  const verified = o.verified === "verified";
  // (a verified company's change waits on Sila's reviewer, the record unchanged until approved; one still registering
  // takes it at once, its application reviewed whole: audit KON-01)
  const pending: OrgChange[] = [];
  const change = (label: Bi, was: string | undefined, next: string | undefined, apply: (v: string) => void, key?: OrgChange["key"], list?: string[]) => {
    const v = next?.trim();
    if (!v || v === (was ?? "").trim()) return;
    if (key) needSaid(!takenByAnother(st, o.id, key, v), "taken", msg("refuse.takenByAnother", { what: { name: label } }));
    changes.push({ label, was: was ?? "", now: v });
    if (verified && key) pending.push({ key, now: v, doc: docId, ...(list ? { list } : {}) }); else apply(v);
  };
  const key = ({ CR: "cr", IL: "importLicence", CBL: "brokerLicence", KCCI: "chamber" } as const)[type as "CR" | "IL" | "CBL" | "KCCI"];
  // (its own line, beside the paper's: "Import licence number IL-1 → IL-2")
  if (key && verified) change(renderBi(msg("act.docNumber", { doc: { docType: type } })), o.ids[key], d.number, (v) => { o.ids = { ...o.ids, [key]: v }; }, key);
  if (type === "CR" && details) {
    change(catalogued("actions.t23"), o.name.en, details.name, (v) => {
      if (o.short.en === o.short.ar && o.short.en === o.name.en) o.short = { en: v, ar: v };
      o.name = { en: v, ar: o.name.ar === o.name.en ? v : o.name.ar };
    }, "name");
    // (its legal name in Arabic, as the registration prints it: a verified company's changes only this way, on the
    // reviewer's approval, audit run 2 t1-03)
    if (details.nameAr?.trim()) need(arabicOnly(details.nameAr), "bad_name", catalogued("refuse.badName"));
    change(catalogued("actions.nameAr"), /[\u0600-\u06FF]/.test(o.name.ar) ? o.name.ar : "", details.nameAr?.replace(/\s+/g, " "), (v) => nameInArabic(o, v), "nameAr");
    change(catalogued("actions.t24"), o.city.en, details.address, (v) => { o.city = { en: v, ar: v }; }, "city");
  }
  // the identifiers a bank's licence and a carrier's terms carry: their form is checked as given (parties.ts); the
  // registers that issue them (SWIFT, GLEIF, SMDG, NMFTA) are for Sila's checks and its reviewer
  if (type === "BANKLIC" && details) {
    change(catalogued("actions.t25"), o.ids.bic, details.bic?.toUpperCase(), (v) => { o.ids = { ...o.ids, bic: v }; }, "bic");
    change(catalogued("actions.t26"), o.ids.lei, details.lei?.toUpperCase(), (v) => { o.ids = { ...o.ids, lei: v }; }, "lei");
  }
  if (type === "CARRIAGE" && details?.code)
    change(catalogued("actions.t27"), o.carrier?.code, details.code.toUpperCase(), (v) => { o.carrier = { ...o.carrier, code: v, provider: details.provider ?? o.carrier?.provider ?? "SMDG" }; }, "carrierCode");
  // who the authority names as signing for the company: its signer on a request link is one of them
  const names = NAMES_SIGNERS.includes(type) ? signerNames(details?.signatories) : [];
  if (names.length) change(catalogued("actions.t28"), o.signatories && listIn(o.signatories, "en", { and: false }), listIn(names, "en", { and: false }), () => { o.signatories = names; }, "signatories", names);
  if (!verified) {
    // still being verified: what it gave goes beside its papers on the application
    const open = st.verifications.find((x) => x.org === a.org && !x.person && x.state === "pending_review");
    for (const c of changes.filter((x) => !/name|address|الاسم|العنوان/i.test(x.label.en)))
      if (open && !open.evidence.some((e) => e.label.en === c.label.en && e.note?.en.startsWith(c.now))) open.evidence.push({ label: c.label, ok: null, doc: docId, note: fragment(msg("act.givenWith", { now: { code: c.now }, doc: { docType: type } })) });
    return;
  }
  // a verified company: its paper and what changed with it go to Sila's reviewer; the company keeps working meanwhile
  let v = st.verifications.find((x) => x.org === a.org && !x.person && x.state === "pending_review");
  if (!v) {
    v = { id: uid("KYB"), org: a.org, at: now(), state: "pending_review", evidence: [] };
    st.verifications.unshift(v);
    tell(st, "kyb.fromPaper", { short: o.short, doc: DOC[type].name, changes: changes.map((c) => c.label) });
  }
  if (pending.length) v.pending = [...(v.pending ?? []).filter((x) => !pending.some((y) => y.key === x.key)), ...pending];
  for (const c of changes) v.evidence.push({ label: c.label, ok: null, doc: docId,
    note: fragment(msg("act.asOnTheNew", { was: { text: { en: c.was || "—", ar: side(c.was || "—") } }, now: { text: { en: c.now, ar: side(c.now) } }, doc: { docType: type } })) });
  attachToVerification(st, a.org, type, docId);
  if (changes.length) audit(st, a, wsOf(st, a.org), renderBi(msg("audit.fromPaper.updated", { changes: { list: changes.map((c) => ({ msg: msg("audit.fromPaper.change", { label: { name: c.label }, now: { code: `${c.now}` } }) })) } })));
}

/** A value another company on Sila holds already: its legal name, its registration, licence, customs code or AEO
 * certificate number (audit KON-01: one company took another's). */
function takenByAnother(st: State, org: string, key: OrgChange["key"], v: string) {
  const same = (x?: string) => !!x && x.trim().toLowerCase() === v.trim().toLowerCase();
  return Object.values(st.orgs).some((o) => o.id !== org && !o.removed && (key === "name" || key === "nameAr" ? same(o.name.en) || same(o.name.ar)
    : key === "cr" || key === "importLicence" || key === "brokerLicence" || key === "customsCode" || key === "aeo" ? same(o.ids[key]) : false));
}
/** A verified company asks Sila's reviewer for a change of its record: on its open application, or a new one. */
function askChange(st: State, a: Actor, c: OrgChange, label: Bi, was?: string) {
  const o = st.orgs[a.org];
  let v = st.verifications.find((x) => x.org === a.org && !x.person && x.state === "pending_review");
  if (!v) { v = { id: uid("KYB"), org: a.org, at: now(), state: "pending_review", evidence: [] }; st.verifications.unshift(v); tell(st, "kyb.fromPaper", { short: o.short, doc: label, changes: [label] }); }
  v.pending = [...(v.pending ?? []).filter((x) => x.key !== c.key), c];
  v.evidence.push({ label, ok: null, note: fragment(msg("act.asOnTheNew", { was: { text: { en: was || "—", ar: side(was || "—") } }, now: { text: { en: c.now, ar: side(c.now) } }, doc: { docType: "OTHER" } })) });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.changeAsked", { label: { name: label }, now: { code: c.now } })));
}
/** A part of a company's record by its own name: its papers' by the library's, the rest as the record names them. */
const changeLabel = (k: OrgChange["key"]): Bi => k === "nameAr" ? catalogued("actions.nameAr") : k === "cr" ? DOC.CR.name : k === "importLicence" ? DOC.IL.name : k === "brokerLicence" ? DOC.CBL.name : k === "chamber" ? DOC.KCCI.name
  : catalogued(({ name: "actions.t23", city: "actions.t24", bic: "actions.t25", lei: "actions.t26", carrierCode: "actions.t27", signatories: "actions.t28", customsCode: "actions.t39", aeo: "actions.aeo" } as const)[k]);
/** The changes a verified company asked for, made on its record once Sila's reviewer approves them, each logged. */
function applyChanges(st: State, a: Actor, o: Org, cs: OrgChange[]) {
  for (const c of cs) {
    if (c.key === "name") o.name = { en: c.now, ar: o.name.ar === o.name.en ? c.now : o.name.ar };
    else if (c.key === "nameAr") nameInArabic(o, c.now);
    else if (c.key === "city") o.city = { en: c.now, ar: c.now };
    else if (c.key === "carrierCode") o.carrier = { ...o.carrier, code: c.now, provider: o.carrier?.provider ?? "SMDG" };
    else if (c.key === "signatories") o.signatories = c.list ?? [c.now];
    else if (c.key === "aeo") o.ids = { ...o.ids, aeo: c.now, aeoBy: c.by };
    else o.ids = { ...o.ids, [c.key]: c.now };
    // (a new customs code the reviewer approved is checked: the one its declarations state as verified; KON-04)
    if (c.key === "customsCode") o.customsCodeChecked = c.now;
    audit(st, a, "admin", renderBi(msg("audit.changeApplied", { org: { org: o.id }, what: { name: changeLabel(c.key) }, now: { code: c.now } }), { st }));
  }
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
  need(!byLink(st, a.org) || fabricating() || ns.length, "no_signatories", catalogued("refuse.noSignatories"));
  need(ns.length <= 30 && ns.every((n) => n.length >= 3 && n.length <= 120), "bad_signatories", catalogued("refuse.badSignatories"));
}

/** The identifiers a paper carries, in the form their standards set: a bank's BIC and LEI, a carrier's code. */
function paperIds(type: DocType, d?: PaperDetails) {
  need(type !== "BANKLIC" || fabricating() || !!d?.bic?.trim(), "no_bic", catalogued("refuse.noBic"));
  need(!d?.bic?.trim() || validBic(d.bic), "bad_bic", catalogued("refuse.badBic"));
  need(!d?.lei?.trim() || validLei(d.lei), "bad_lei", catalogued("refuse.badLei"));
  need(type !== "CARRIAGE" || fabricating() || !!d?.code?.trim(), "no_code", catalogued("refuse.noCode"));
  need(!d?.code?.trim() || validCarrierCode(d.code, d.provider), "bad_code", catalogued("refuse.badCode.2"));
}

export function renewPaper(st: State, a: Actor, type: DocType, file?: DocFile, entered?: Entered, details?: PaperDetails) {
  const p = st.papers.find((x) => x.org === a.org && x.type === type);
  need(p, "no_paper", catalogued("refuse.noPaper"));
  // the real product: the renewed paper's own number and expiry, from the paper itself
  need(fabricating() || (file?.sha256 && (entered?.number?.trim() || !NUMBERED(type))), "no_file", catalogued("refuse.noFile"));
  formStated(type, entered);
  if (details) paperIds(type, { ...details, bic: details.bic ?? st.orgs[a.org].ids.bic, code: details.code ?? st.orgs[a.org].carrier?.code });
  paperSigners(st, a, type, details?.signatories ? details : { signatories: st.orgs[a.org].signatories });
  const old = st.docs[p.doc];
  const id = uid("DOC");
  const valid = !fabricating() ? undefined : old?.validUntil ? addDays(now(), PERIODS.renewedPaperDays) : undefined;
  // (the company's own paper now, given and signed by it: a copy its broker recorded for it is not carried on, SIM-S3-204)
  st.docs[id] = { ...old, id, at: now(), date: now(), version: (old?.version ?? 1) + 1, supersedes: old?.id, fingerprint: file?.sha256 ?? digest(id + now()), validUntil: valid, submittedBy: a.org, person: a.person, ...(file ? { file } : {}) };
  delete st.docs[id].addedFor;
  applyEntered(st.docs[id], entered);
  issuedAsTyped(st, a, type, st.docs[id]);
  p.doc = id; p.validUntil = st.docs[id].validUntil; if (entered?.number) p.number = st.docs[id].number;
  if (st.docs[id].issuingBody) p.issuedBy = st.docs[id].issuingBody!;
  if (file) attachToVerification(st, a.org, type, id);
  fromPaper(st, a, type, id, details);
  intoOpenFiles(st, a.org);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.renewPaper.1", { name: { docType: type } })));
}

/** A Kuwaiti company's paper is issued by the body its type names (parties.ts PAPER_ISSUER), never by what was typed or
 * read (audit run 2 t1-27). */
function issuedAsTyped(st: State, a: Actor, type: DocType, doc: Doc) {
  // (the statement of legal address is the company's own, stamped with its stamp)
  const by = SELF_ISSUED(type) ? st.orgs[a.org].name : isHome(st.orgs[a.org].country) ? paperIssuer(type) : undefined;
  if (by) doc.issuingBody = by;
}

/**
 * A trading company's paper uploaded for the first time (after registering, a registration that gave only its number)
 * or replaced: the file and what it states. Sila's reviewer opens it beside the company's verification.
 */
export function addPaper(st: State, a: Actor, type: DocType, file?: DocFile, entered?: Entered, details?: PaperDetails) {
  need(canKeepPapers(st, a), "not_your_papers", catalogued("refuse.notYourPapers"));
  need(papersAsked(st.orgs[a.org]).includes(type), "not_a_paper", catalogued("refuse.notAPaper"));
  need(fabricating() || (file?.sha256 && (entered?.number?.trim() || !NUMBERED(type))), "no_file", catalogued("refuse.noFile"));
  formStated(type, entered);
  paperIds(type, details);
  const cur = st.papers.find((x) => x.org === a.org && x.type === type);
  if (cur) return renewPaper(st, a, type, file, entered, details);
  paperSigners(st, a, type, details);
  const id = uid("DOC"), t = now();
  const doc: Doc = { id, type, number: "", issuer: a.org, submittedBy: a.org, person: a.person, at: t, version: 1, fingerprint: file?.sha256 ?? digest(`${id}|${t}`), source: "papers", date: t, holder: a.org, ...(file ? { file } : {}) };
  applyEntered(doc, entered);
  issuedAsTyped(st, a, type, doc);
  st.docs[id] = doc;
  st.papers.push({ org: a.org, type, number: doc.number, issuedBy: doc.issuingBody ?? b("", ""), validUntil: doc.validUntil, doc: id });
  if (file) attachToVerification(st, a.org, type, id);
  fromPaper(st, a, type, id, details);
  intoOpenFiles(st, a.org);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.addPaper.1", { name: { docType: type }, number: { code: `${doc.number}` } })));
}

/**
 * A company paper uploaded or renewed: the files not yet declared that carry the old version, or still wait for the
 * paper, take the new one.
 */
function intoOpenFiles(st: State, org: string) {
  // the company's open files read its papers from its account: their checks are read again with the new one
  for (const s of st.shipments) {
    // (every file not yet declared: one being prepared reads the renewed paper too, audit CR12-007)
    if (!importerSeat(s, org) || s.cancelled || isDeclared(s)) continue;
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
  // (each paper by the library's name, as the reviewer's card rebuilds it from the paper itself: never the registration's
  // line naming who signs for the company, which the signature paper took over and left "uploaded, to be checked" beside
  // the checked paper: audit run 2 t1-24)
  const d = st.docs[doc];
  const note = fragment(msg("act.attachToVerification.1", { number: { code: `${d.number}` } }));
  const e = v.evidence.find((x) => x.label.en === DOC[type].name.en);
  if (e) { e.doc = doc; e.ok = null; e.note = note; }
  else v.evidence.push({ label: DOC[type].name, ok: null, note, doc });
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
  tell(st, "checks.in", { org: o, found: ([["high", n.high], ["medium", n.medium], ["manual", n.manual]] as const).filter(([, k]) => !!k).map(([level, k]) => msg("act.riskCount", { level: { key: level }, n: { code: String(k) } })) });
}

export function endMandate(st: State, a: Actor, id: string) {
  const m = st.mandates.find((x) => x.id === id);
  need(m, "no_appointment", catalogued("refuse.noAppointment"));
  need(canEndMandate(m, a), "not_party", catalogued("refuse.notParty"));
  if (m.state === "ended") return;
  // one nobody signed yet is withdrawn: it never appointed anyone (the files waiting for the brokerage to register and
  // accept them wait for another broker, brokerOff)
  if (m.state === "pending") {
    brokerOff(st, m.importer, m.broker, false, a.org);
    st.mandates = st.mandates.filter((x) => x.id !== id);
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.endMandate.1", { broker: { org: m.broker } }), { st }));
    return;
  }
  // (a client off Sila has no one to take its files back: ending the appointment with one open left it with nobody, its
  // supplier still asked to accept its order; readiness audit ws4-26)
  const left = mandateEndHeldBy(st, m);
  needSaid(!left.length, "client_files_open", msg("refuse.clientFilesOpen", { client: { org: m.importer }, n: { n: left.length } }), { st });
  m.state = "ended";
  m.ended = { at: now(), by: a.org };
  // (an approved declaration not filed yet comes off too: the appointment it was approved under no longer authorises its
  // filing, audit FL-02; a company closing keeps its approved declarations to file, OD-18, closeCompany)
  brokerOff(st, m.importer, m.broker, true, a.org);
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.endMandate.2", { doc: { docType: "MANDATE" }, id: { code: `${id}` } })));
  // the other side is told, by e-mail too: an importer, to name another broker for its files not yet declared (manual
  // run E2: the brokerage ended it, the importer's files lost their broker, and the importer heard of it only in Sila)
  tell(st, "appointment.ended", { m, by: a.org });
}

/**
 * The importer, or the broker, ends the broker's authorization for one shipment (the owner, 1 January: a broker is
 * appointed per shipment and its authorization ended per shipment; audit run 2 t2-06): the broker comes off that file
 * only, as an appointment's end takes it off every file (brokerOff), its other files and the two companies' appointment
 * staying as they are. The importer then names another broker for the shipment; the broker hears it, where the importer
 * ended it, and the importer, where the broker did.
 */
export function endFileAppointment(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canEndFileAppointment(st, s, a), "not_party", catalogued("refuse.notParty"));
  const broker = (s.broker ?? s.awaitingBroker)!;
  brokerOff(st, s.importer, broker, true, a.org, s.id);
  delete s.brokerSigned; delete s.askedSigned;
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.endFileAppointment", { broker: { org: broker }, id: { code: s.id } }), { st }));
  if (a.org !== broker) tell(st, "broker.fileTaken", { s, broker, what: msg("act.fileAppointmentEnded", { by: { org: a.org } }) });
}

/**
 * An appointment that ended authorises nothing (Common Customs Law, Art. 108–110): the broker comes off the importer's
 * files not yet declared, what it held goes back to the importer, and each file waits for a broker again. `approved`: the
 * files whose declaration is approved and not filed yet too (the importer or the broker ended the appointment).
 */
function brokerOff(st: State, importer: string, broker: string, approved = false, by?: string, only?: string) {
  // (the files say who ended the appointment, and when, until another broker has them: audit t3b-11)
  const ended = by ? { org: broker, at: now(), by } : undefined;
  // (the files its confirmation named, the same list: policy.ts filesAppointmentEnds)
  const ends = new Set(filesAppointmentEnds(st, importer, broker, approved, only).map((x) => x.id));
  // (and the files that asked it and wait for its answer, or for it to register: each waits for another broker, told so
  // as the files it took are; manual run E2, the brokerage ended it while a file waited for it, which lost its broker
  // with nothing on the file or to the importer)
  for (const s of st.shipments.filter((x) => ends.has(x.id) && x.awaitingBroker === broker && x.broker !== broker)) {
    delete s.awaitingBroker; delete s.brokerAskedAt;
    if (ended) s.brokerOff = ended;
    addEvent(s, now(), renderBi(msg("history.brokerOff.asked", { broker: { org: broker } }), { st }), SILA);
    tell(st, "broker.off", { s, broker });
  }
  for (const s of st.shipments.filter((x) => ends.has(x.id) && x.broker === broker)) {
    for (const it of s.checklist) {
      if (it.type === "MANDATE") { it.state = "to_submit"; delete it.doc; }
      else if (it.owner === broker && isOpen(it)) it.owner = importer;
    }
    delete s.broker;
    if (ended) s.brokerOff = ended;
    // (it keeps the file read-only, with what it had: it answers for what it did under the authorization; t2-03)
    s.workedBy = [...(s.workedBy ?? []).filter((w) => w.broker !== broker), { broker, until: now() }];
    addEvent(s, now(), renderBi(msg("history.brokerOff.1", { broker: { org: broker } }), { st }), SILA);
    // the declaration its people prepared was an act under the appointment: it doesn't pass to the next broker, which
    // is appointed as the first was and prepares its own (History keeps who prepared this one)
    // (a release recorded on it keeps the declaration it was released under: audit KWF-02)
    if ((s.declaration.state === "draft" || s.declaration.state === "approved") && !s.declaration.release) {
      s.declaration = { ...s.declaration, state: "not_ready" };
      delete s.declaration.preparedBy; delete s.declaration.preparedAt; delete s.declaration.approvedBy; delete s.declaration.approvedAt; delete s.declaration.rates;
      addEvent(s, now(), renderBi(msg("history.brokerOff.2", { broker: { org: broker } }), { st }), SILA, "gov");
    }
    tell(st, "broker.off", { s, broker });
  }
}

/** Add a supplier who is not on Sila yet: they get a request link by e-mail and submit inside Sila. */
export function inviteOrg(st: State, a: Actor, name: string, country: string, email: string, profile: "exporter" | "forwarder" | null = "exporter"): string {
  need(namesCompany(st, a), "not_member", catalogued("refuse.notMember"));
  // (a supplier may be named without its e-mail: whoever names it holds its papers, and Sila writes to it never
  // (Shipment.supplierOff); a forwarder or another party is asked on its link, so it always has one)
  need(!!email.trim() || profile === "exporter", "bad_email", catalogued("refuse.partyEmail"));
  // the same company, by its e-mail, is invited once: its later files go to the same record (companyAt)
  const known = companyAt(st, email, profile ?? "contact");
  if (known) return known.id;
  const id = newOrgId();
  {
    st.orgs[id] = { id, kind: "trading", ...(profile ? { profile } : {}), name: { en: name, ar: name }, short: { en: name, ar: name }, country, city: { en: "", ar: "" }, verified: "unverified", member: false, email, ids: {},
      // a foreign supplier is verified and monitored from the start: its three checks wait for Sila to make them
      ...(profile === "exporter" && !isHome(country) ? { kyb: { checks: UNCHECKED(), alerts: [] } } : {}) };
    if (email.trim()) st.people[`p-${id}`] = { id: `p-${id}`, org: id, name: { en: email.split("@")[0], ar: email.split("@")[0] }, admin: true, email, unnamed: true,
      // (a company asked for a document on a file, of no profile yet: an inspection company, an insurer)
      role: profile === "forwarder" ? catalogued("actions.t29") : profile ? catalogued("actions.t30") : catalogued("actions.t31") };
    audit(st, a, "trade", renderBi(email.trim() ? msg("audit.inviteOrg.1", { name: { code: `${name}` }, email: { code: `${email}` } }) : msg("audit.inviteOrg.noEmail", { name: { code: `${name}` } })));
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
    need(invitesClients(st, a), "not_broker", catalogued("refuse.notBroker"));
    // (an address whose company is on Sila already: it appoints its broker there, as "Record a client" says; an invitation
    // to register made a second, invited company and a dead link: readiness audit ws2-30)
    const at = email.trim().toLowerCase(), onSila = Object.values(st.people).find((p) => !p.left && p.email?.toLowerCase() === at && !!st.orgs[p.org]?.member && !st.orgs[p.org]?.removed);
    need(!onSila, "client_on_sila", catalogued("refuse.clientOnSila"));
    const n = { en: name.trim(), ar: name.trim() };
    st.orgs[id] = { id, kind: "trading", profile: "importer", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email: email.trim(), ids: {} };
    st.mandates.push({ id: mandateId(st), importer: id, broker: a.org, state: "pending", invitedBy: a.org, from: now(), shareWithCustoms: false });
    st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: email.trim(), subject: fragment(msg("act.inviteClient.1", { actor: { org: a.org } }), { st }), href: `/register/?invite=${id}`, kind: "invite_client" });
    audit(st, a, "broker", renderBi(msg("audit.inviteClient.1", { n: { text: n }, trim: { code: `${email.trim()}` } })));
  }
  return id;
}

/**
 * A brokerage records a client that authorized it, outside Sila, to clear its goods: the client by its name, its
 * commercial registration and its customs code, the authorization by its number and date.
 * The appointment is in force at once, and the broker opens and runs the client's shipments itself; the client need not
 * be on Sila (the owner, 17 December). A client already on Sila appoints its broker there.
 */
export function recordClient(st: State, a: Actor, c: { name: string; nameAr?: string; cr: string; licence: string; customsCode: string; email?: string; address?: string; authorization: { no: string; on: string; file?: DocFile } },
  copy?: { file?: DocFile; validUntil: string }): string {
  need(recordsClients(st, a), "not_broker", catalogued("refuse.notBroker.2"));
  // (every field by the one rule set the form reads, each refused with its reason: client-fields.ts, audit run 2 t2-17;
  // the registration and the customs code as their papers print them, readiness audit ws4-17, audit C3)
  const problem = clientProblems({ name: c.name, cr: c.cr, licence: c.licence, until: copy?.validUntil ?? "", code: c.customsCode, address: c.address ?? "", email: c.email ?? "",
    no: c.authorization.no, on: c.authorization.on, copy: fabricating() || !!copy?.file?.sha256, auth: fabricating() || !!c.authorization.file?.sha256 }, kwDay(now()))[0];
  need(!problem, problem?.code ?? "", problem?.words ?? b("", ""));
  const pair = namePair(c.name, c.nameAr), name = pair.en, nameAr = pair.ar, cr = crNumber(c.cr)!, code = customsCodeNumber(c.customsCode)!, email = c.email?.trim() ?? "", licence = c.licence.trim();
  const no = c.authorization.no.trim(), on = c.authorization.on.trim().slice(0, 10);
  // (the copy of its import licence the broker holds: the file's checks read it as an importer's own, paperOf)
  const until = copy!.validUntil.trim().slice(0, 10), address = c.address?.trim() ?? "";
  // (the same client, by its commercial registration, is recorded once: one on Sila appoints its broker there)
  const known = Object.values(st.orgs).find((o) => !o.removed && o.kind === "trading" && !!o.ids.cr && crNumber(o.ids.cr) === cr);
  need(!known?.member, "client_on_sila", catalogued("refuse.clientOnSila"));
  const id = known?.id ?? newOrgId();
  // (its registered address, as registration asks it, the same company fact: audit run 2 t5-23)
  if (!known) st.orgs[id] = { id, kind: "trading", profile: "importer", name: { en: name, ar: nameAr }, short: { en: name, ar: nameAr }, country: HOME.country, city: address ? { en: address, ar: address } : HOME.city,
    verified: "unverified", member: false, email, ids: { cr, importLicence: licence, customsCode: code } };
  // (a client another broker recorded already keeps that broker's record: each broker's is its own, on its appointment,
  // and the company's numbers are the first record's until the client registers and gives its own; audit run 2 t2-02)
  // (the authorization's copy as the appointment's own document, as a signed appointment's is: Mandate.doc)
  const authDoc = uid("DOC");
  st.docs[authDoc] = { id: authDoc, type: "MANDATE", number: no, issuer: id, submittedBy: a.org, addedFor: id, person: a.person, at: now(), version: 1,
    fingerprint: c.authorization.file?.sha256 ?? digest(`${authDoc}|${now()}`), source: "papers", date: new Date(`${on}T12:00:00+03:00`).toISOString(), holder: a.org,
    ...(c.authorization.file ? { file: c.authorization.file } : {}) };
  const m = st.mandates.find((x) => x.importer === id && x.broker === a.org && x.state !== "ended");
  if (m) Object.assign(m, { state: "active", outside: true, authorization: { no, on }, doc: authDoc, record: { importLicence: licence, customsCode: code } });
  // (in force since the client signed it)
  else st.mandates.push({ id: mandateId(st), importer: id, broker: a.org, state: "active", invitedBy: a.org, from: new Date(`${on}T12:00:00+03:00`).toISOString(), shareWithCustoms: false, outside: true, authorization: { no, on }, doc: authDoc, record: { importLicence: licence, customsCode: code } });
  // (the licence copy as the client's paper, kept as this broker recorded it, sent by the broker for it; its own new copy
  // replaces its old one, never another broker's: audit run 2 t2-02)
  const t = now(), doc = uid("DOC"), cur = st.papers.find((x) => x.org === id && x.type === "IL" && x.by === a.org), old = cur ? st.docs[cur.doc] : undefined;
  st.docs[doc] = { id: doc, type: "IL", number: licence, issuer: id, submittedBy: a.org, addedFor: id, person: a.person, at: t, version: (old?.version ?? 0) + 1, ...(old ? { supersedes: old.id } : {}),
    fingerprint: copy?.file?.sha256 ?? digest(`${doc}|${t}`), source: "papers", date: t, holder: id, validUntil: until, ...(copy?.file ? { file: copy.file } : {}) };
  if (cur) Object.assign(cur, { doc, number: licence, validUntil: until });
  else st.papers.push({ org: id, type: "IL", number: licence, issuedBy: b("", ""), validUntil: until, doc, by: a.org });
  intoOpenFiles(st, id);
  audit(st, a, "broker", renderBi(msg("audit.recordClient", { client: { org: id }, no: { code: no }, on: { date: on } }), { st }));
  return id;
}

/** The brokerage at an e-mail: its own address, or (on Sila) the address of someone working there. */
export const brokerageAt = (st: Pick<State, "orgs" | "people">, email: string): Org | undefined => companyAt(st, email, "broker");

export { companyAt, foundOf, type CompanyFound, type CompanyRole } from "./parties";

/**
 * An importer inviting its customs broker, not on Sila yet: Sila e-mails the brokerage a link to register. Its name is
 * the one it registers with: until then it goes by its e-mail (`name` only where one is given). Its appointment is
 * signed as it is invited (appointBrokerByEmail) and waits for its answer once it has registered; one invited without
 * (before) is signed once it has. `file`: invited for that file, which waits for them.
 */
export function inviteBroker(st: State, a: Actor, name: string, email: string, file?: string): string | undefined {
  need(invitesBroker(st, a), "not_importer", catalogued("refuse.notImporter.11"));
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), "no_broker", catalogued("refuse.noBroker"));
  const s = file ? ship(st, file) : undefined;
  need(!s || (importerSeat(s, a.org) && !s.broker && !s.cancelled), "has_broker", catalogued("refuse.hasBroker.3"));
  // the same brokerage, by its e-mail (its own, or on Sila, someone's working there), is one record
  const known = brokerageAt(st, email);
  // one on Sila already becomes this importer's broker to appoint: its appointment waits for the importer's signature
  if (known?.member) {
    need(!known.suspended, "broker_suspended", catalogued("refuse.brokerSuspended"));
    need(!st.mandates.some((m) => m.importer === a.org && m.broker === known.id && m.state === "active"), "already_your_broker", catalogued("refuse.alreadyYourBroker"));
    if (!st.mandates.some((m) => m.importer === a.org && m.broker === known.id && m.state !== "ended"))
      st.mandates.push({ id: mandateId(st), importer: a.org, broker: known.id, state: "pending", ...(s ? { file: s.id } : {}), from: now(), shareWithCustoms: false });
    audit(st, a, "trade", renderBi(msg("audit.inviteBroker.1", { name: { text: known.name } })));
    if (s) {
      awaitBroker(st, s, known.id);
      delete s.brokerAskedAt;
      addEvent(s, now(), renderBi(msg("history.inviteBroker.1", { short: { org: known.id } }), { st }), nameOf(st, a));
    }
    return known.id;
  }
  const id = known?.id ?? newOrgId();
  const n = { en: name.trim() || email.trim(), ar: name.trim() || email.trim() };
  if (!known) st.orgs[id] = { id, kind: "broker", name: n, short: n, country: HOME.country, city: HOME.city, verified: "unverified", member: false, email: email.trim(), ids: {} };
  if (!st.mandates.some((m) => m.importer === a.org && m.broker === id && m.state !== "ended"))
    st.mandates.push({ id: mandateId(st), importer: a.org, broker: id, state: "pending", ...(s ? { file: s.id } : {}), from: now(), shareWithCustoms: false });
  st.mails.unshift({ id: uid("ML"), at: now(), to: id, email: email.trim(), subject: fragment(msg("act.inviteBroker.1", { actor: { org: a.org } }), { st }), href: `/register/?invite=${id}`, kind: "invite_broker" });
  audit(st, a, "trade", renderBi(msg("audit.inviteBroker.2", { n: { text: n }, trim: { code: `${email.trim()}` } })));
  if (s) {
    awaitBroker(st, s, id);
    delete s.brokerAskedAt;
    addEvent(s, now(), renderBi(msg("history.inviteBroker.2", { n: { text: n } })), nameOf(st, a));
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
  need(o, "no_company", catalogued("refuse.noCompany.2"));
  need(canChangeEmail(st, a, org), "not_yours", catalogued("refuse.notYours.14"));
  const e = email.trim();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", catalogued("refuse.badEmail.3"));
  if (e.toLowerCase() === o.email.trim().toLowerCase()) return undefined;
  const was = o.email;
  o.email = e;
  // its people are placeholders until it registers: the contact Sila writes to takes the new address
  for (const p of Object.values(st.people)) if (p.org === org && !p.left) { p.email = e; if (p.unnamed) p.name = { en: e.split("@")[0], ar: e.split("@")[0] }; }
  // (one named without an e-mail has no contact yet: it gets one at the address given)
  if (!was.trim() && !Object.values(st.people).some((p) => p.org === org && !p.left))
    st.people[`p-${org}`] = { id: `p-${org}`, org, name: { en: e.split("@")[0], ar: e.split("@")[0] }, admin: true, email: e, unnamed: true, role: catalogued("actions.t30") };
  // the links that went to the old address stop working; nothing goes out again until it is asked for, on the shipment
  // it is for (requestItems) or as the invitation again (inviteBroker)
  for (const r of st.requests.filter((x) => x.to === org && x.state === "open")) {
    const s = st.shipments.find((x) => x.id === r.shipment);
    if (!s || s.cancelled) continue;
    r.replaced = [...(r.replaced ?? []), { token: r.token, at: now() }].slice(-5);
    r.token = newToken(); delete r.opened; delete r.sent;
    addEvent(s, now(), renderBi(msg("history.changeEmail.1", { o: { org: o.id, owns: true }, e: { code: `${e}` } }), { st }), nameOf(st, a));
    // (the order it never received: sent again now, to the address corrected)
    if (s.exporter === org && orderAwaited(s)) orderSent(st, s);
  }
  const invited = st.mandates.some((x) => x.state === "pending" && (x.broker === org || x.importer === org)) ? org : undefined;
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.changeEmail.1", { short: { org: o.id }, was: { code: `${was}` }, e: { code: `${e}` } }), { st }));
  return invited;
}

/** A company on Sila gives the address it is contacted at: its own, set by its people. */
export function setContact(st: State, a: Actor, email: string) {
  need(canSetContact(st, a), "not_yours", catalogued("refuse.notYours.15"));
  const e = email.trim();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", catalogued("refuse.badEmail.3"));
  const o = st.orgs[a.org];
  if (o.email === e) return;
  o.email = e;
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setContact.1", { e: { code: `${e}` } })));
}

/** Arabic letters only, as an Arabic name is written (the one rule every name-taking command reads; round 2 FD-125). */
/** A company's name in Arabic set; its short name follows where it was the Latin one or the old Arabic. */
function nameInArabic(o: Org, v: string) {
  if (!/[\u0600-\u06FF]/.test(o.short.ar) || o.short.ar === o.name.ar) o.short = { ...o.short, ar: v };
  o.name = { ...o.name, ar: v };
}
export const arabicOnly = (v: string) => /[\u0600-\u06FF]/.test(v) && !/[A-Za-z]/.test(v) && v.trim().length >= 2;
/**
 * A name as Sila holds it, from its Latin form and its Arabic where given: the Latin in no Arabic letters, the Arabic in
 * Arabic letters only, and the Latin standing in for an Arabic not given (round 2 FD-125: registration, a broker's
 * recorded client, a company Sila adds and the team forms took Latin as the Arabic and Arabic as the Latin; FD-103,
 * FF-119: the team forms asked no Arabic name at all).
 */
export function namePair(en: string, ar?: string): Bi {
  const e = en.trim().replace(/\s+/g, " "), r = (ar ?? "").trim().replace(/\s+/g, " ");
  need(!/[\u0600-\u06FF]/.test(e), "bad_name_latin", catalogued("refuse.badNameLatin"));
  if (r) need(arabicOnly(r), "bad_name", catalogued("refuse.badName"));
  return { en: e, ar: r || e };
}

/** A company on Sila gives its name in Arabic, as its commercial registration states it (Arabic screens name it so), and
 *  so a person their own: the company's admin for the company, anyone for themselves (run C8). */
export function setArabicName(st: State, a: Actor, ar: string, whose: "company" | "person") {
  // (a verified company's legal name in Arabic is its registration's: it changes with the registration that states it,
  // on Sila's reviewer's approval, never by typing it; audit run 2 t1-03, KON-01)
  if (whose === "company") need(st.orgs[a.org]?.verified !== "verified", "verified_name", renderBi(msg("refuse.verifiedName", { cr: { docType: "CR" } }), { st }));
  if (whose === "company") need(canSetArabicName(st, a), "not_yours", catalogued("refuse.notYours.16"));
  else need(canSetContact(st, a), "not_yours", catalogued("refuse.notYours.17"));
  const v = ar.trim().replace(/\s+/g, " ");
  need(arabicOnly(v), "bad_name", catalogued("refuse.badName"));
  if (whose === "person") { const p = st.people[a.person]; if (p.name.ar === v) return; p.name = { ...p.name, ar: v }; }
  else {
    const o = st.orgs[a.org];
    if (o.name.ar === v) return;
    nameInArabic(o, v);
  }
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setArabicName.1", { whose: { key: whose }, to: { code: v } })));
}

/** An importer gives its code in Kuwait Customs' system: the one its broker files its declarations under. */
/**
 * The number a company registered, corrected to the one its own paper prints (the owner's decision 9: the uploader sees
 * both and one press takes the paper's): the commercial registration, the import licence, or a brokerage's licence.
 * Before Sila verifies the company only; the reviewer then sees one number (final audit FC-01).
 */
export function takePaperNumber(st: State, a: Actor, type: "CR" | "IL" | "CBL", number: string) {
  need(usesPaperNumber(st, a), "number_locked", catalogued("refuse.numberLocked"));
  const o = st.orgs[a.org];
  need(type !== "CBL" || o.kind === "broker", "not_a_paper", catalogued("refuse.notAPaper"));
  // (a licence as printed, as registration keeps it; a commercial registration as its digits)
  const n = type === "CR" ? crNumber(number) : licenceNumber(number);
  need(n, "bad_number", renderBi(msg("refuse.badCr", { cr: { docType: type } })));
  const key = type === "CR" ? "cr" : type === "IL" ? "importLicence" : "brokerLicence";
  if (o.ids[key] === n) return;
  const was = o.ids[key];
  o.ids = { ...o.ids, [key]: n };
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.takePaperNumber", { paper: { docType: type }, was: { code: was ?? "" }, now: { code: n! } })));
}

export function setCustomsCode(st: State, a: Actor, code: string) {
  need(setsCustomsDetails(st, a), "not_yours", catalogued("refuse.notYours.18"));
  // (the rule registration holds it to: digits, as customs' system gives it; audit RUN-001, C3)
  const c = customsCodeNumber(code);
  need(c, "bad_customs_code", catalogued("refuse.badCustomsCode"));
  const o = st.orgs[a.org];
  if (o.ids.customsCode === c) return;
  needSaid(!takenByAnother(st, o.id, "customsCode", c), "taken", msg("refuse.takenByAnother", { what: { name: catalogued("actions.t39") } }));
  // (a verified company's new code waits on the reviewer, the declaration stating the one checked: audit KON-01, KON-04)
  if (o.verified === "verified") { askChange(st, a, { key: "customsCode", now: c }, catalogued("actions.t39"), o.ids.customsCode); return; }
  o.ids = { ...o.ids, customsCode: c };
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setCustomsCode.1", { c: { code: `${c}` } })));
}

/**
 * The importer's GCC authorised economic operator certificate, as its customs issued it: the number and the GCC state;
 * or none (null). Its own to give, as its customs code; the declaration states it in box 44 (audit LKW-014).
 */
export function setAeo(st: State, a: Actor, number: string | null, by?: string) {
  need(canSetAeo(st, a), "not_yours", catalogued("refuse.notYours.19"));
  const o = st.orgs[a.org];
  if (number === null) {
    if (!o.ids.aeo) return;
    const was = o.ids.aeo;
    o.ids = { ...o.ids, aeo: undefined, aeoBy: undefined };
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setAeo.removed", { was: { code: was } })));
    return;
  }
  const n = number.trim();
  need(n.length >= 2 && registrationNumberOk(n), "bad_aeo", catalogued("refuse.badAeo"));
  need(!!by && originGroup(by) === "gcc", "aeo_gcc", catalogued("refuse.aeoGcc"));
  if (o.ids.aeo === n && o.ids.aeoBy === by) return;
  needSaid(!takenByAnother(st, o.id, "aeo", n), "taken", msg("refuse.takenByAnother", { what: { name: catalogued("actions.aeo") } }));
  // (an AEO certificate is taken once Sila's reviewer has checked it with the customs that issued it: audit KON-01)
  if (o.verified === "verified") { askChange(st, a, { key: "aeo", now: n, by }, catalogued("actions.aeo"), o.ids.aeo); return; }
  o.ids = { ...o.ids, aeo: n, aeoBy: by };
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setAeo.gave", { n: { code: n }, by: { text: COUNTRY[by!] ?? b(by!, by!) } })));
}

/**
 * The importer's industrial exemption certificate from the Public Authority for Industry (a licensed plant's inputs,
 * exempt from duty: GCC Unified Industrial Regulation Art. 17(1)): its number, the day issued, and the tariff codes or
 * headings it lists, as the importer gives them; or none. PAI's to grant; Sila keeps it as the importer states it.
 */
export function setIndustry(st: State, a: Actor, cert: { ref: string; on: string; codes: string[] } | null) {
  need(setsIndustry(st, a), "not_yours", catalogued("refuse.notYours.20"));
  const o = st.orgs[a.org];
  if (!cert) {
    if (!o.industry) return;
    const was = o.industry.ref;
    delete o.industry;
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setIndustry.1", { was: { code: `${was}` } })));
    return;
  }
  const ref = cert.ref.trim().slice(0, 80), t = now();
  need(ref, "no_ref", catalogued("refuse.noRef.6"));
  need(!Number.isNaN(Date.parse(cert.on)) && kwDay(cert.on) <= kwDay(t), "bad_day", catalogued("refuse.badDay.5"));
  const codes = [...new Set(cert.codes.map((c) => c.replace(/\D/g, "")).filter(Boolean))];
  need(codes.length > 0 && codes.length <= 300 && codes.every((c) => c.length >= 4 && c.length <= 12), "bad_codes", catalogued("refuse.badCodes"));
  o.industry = { ref, on: new Date(cert.on).toISOString(), codes, by: a.person, at: t };
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setIndustry.gave", { ref: { code: ref }, count: { n: codes.length } })));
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
  need(DUTY_BASES.includes(basis), "bad_basis", catalogued("refuse.badBasis"));
  const x = DUTY_BASIS[basis];
  need(canRecordDutyExempt(st, s, a, basis), "not_now", basis === "industry" ? catalogued("refuse.dutyExempt.industry") : catalogued("refuse.dutyExempt.other"));
  // the body's letter, on the file from the importer's side: the exemption's number and day are the letter's, and customs
  // checks it with the body, Sila doesn't (goods returned: their export declaration stands for it; audit 228 KCF-01)
  const returned = RETURNED.includes(basis), letter = returned ? undefined : exemptionLetter(st, s);
  need(returned || letter, "no_letter", renderBi(msg("refuse.noExemptionLetter", { letter: { docType: "EXEMPTION" } })));
  if (letter?.date) on = letter.date;
  const theirs = (letter?.number || ref).trim().slice(0, 80), t = now();
  needSaid(theirs, "no_ref", msg("refuse.giveRef", { ref: { text: x.ref, noun: true } }));
  // the body's decision for this shipment comes after the invoice it rests on; an export declaration before it
  const dayOk = !on || (!Number.isNaN(Date.parse(on)) && kwDay(on) <= kwDay(t) && (returned || kwDay(on) >= exemptionFrom(st, s)));
  if (returned) need(dayOk, "bad_day", renderBi(msg("refuse.badDay.6", { exp: { docType: "EXPORTDECL" } })));
  else needSaid(dayOk, "bad_day", msg("refuse.issuedFrom", { from: { date: exemptionFrom(st, s) } }));
  need(!returned || on, "no_day", renderBi(msg("refuse.noDay", { exp: { docType: "EXPORTDECL" } })));
  const day = on ? new Date(on).toISOString() : t;
  const may = exemptLines(st, s, basis), codes = basis === "industry" || !lines?.length ? may : [...new Set(lines)];
  need(codes.length > 0 && codes.every((c) => may.includes(c)), "bad_lines", catalogued("refuse.badLines"));
  // foreign goods re-exported are exempt only if they come back within a year of it (Art. 105(2)); Kuwaiti goods any time
  const foreign = s.lines.some((l) => codes.includes(l.hs) && l.origin !== HOME.country);
  // (counted in Kuwait days to the same day a year on, against the day the goods come back, never the hour of the
  // click: audit CR1-005)
  need(basis !== "returned" || !foreign || validYearsFrom(day, 1, arrivalDayOf(st, s) ?? t), "over_a_year", catalogued("refuse.overAYear"));
  need(basis !== "repaired" || (typeof added === "number" && Number.isFinite(added) && added > 0), "no_added", catalogued("refuse.noAdded"));
  const cert = basis === "industry" ? st.orgs[s.importer].industry!.ref : undefined;
  s.dutyExempt = { basis, ref: theirs, on: day, ...(cert ? { cert } : {}), codes, ...(basis === "repaired" ? { added } : {}), by: a.person, at: t, ...(letter ? { letter: letter.id } : {}) };
  const n = s.lines.filter((l) => codes.includes(l.hs)).length;
  const what = basis === "repaired" ? msg("dutyExempt.repairedValue", { amount: { money: added!, currency: invoiceCurrency(st, s) } }) : (msg("act.exempt.ofLines", { n: { code: String(n) }, total: { n: s.lines.length } }));
  declarationChanged(st, s);
  addEvent(s, t, renderBi(msg("history.recordDutyExempt.1", { imp: { org: s.importer }, exemption: { name: x.name }, theirs: { code: `${theirs}` }, cert: { code: cert ?? "" }, what: { msg: what } }), { st }), nameOf(st, a));
  audit(st, a, "trade", renderBi(msg("audit.recordDutyExempt.1", { exemption: { name: x.name }, id: { code: `${s.id}` }, theirs: { code: theirs?.trim() ?? "" } })));
  // what customs reads for goods returned goes on the file for the broker to attach: the export declaration, the
  // importer's own, and for a repair the repairer's invoice showing the value it added (the owner, OD-82)
  // (the importer's own document, on its list for its broker to attach: never a request to itself)
  if (returned && s.broker && !s.checklist.some((i) => i.type === "EXPORTDECL"))
    s.checklist.push({ key: `A-${uid("K")}`, type: "EXPORTDECL", label: { ...docOn(s, "EXPORTDECL") }, owner: s.importer, due: "before_arrival", state: "to_submit", addedBy: "broker" });
  // (the repairer's invoice, a document of its own whose total the duty reads and the importer's figure is checked
  // against: engine.ts repairAdded, the repair check; run C28, asked as an untyped document it carried no amount)
  // (what the claim rests on, GCC Common Customs Law Art. 105(3): a requirement of the file, the repairer asked for it)
  if (basis === "repaired" && st.orgs[s.exporter] && !s.checklist.some((i) => i.type === "REPAIR")) {
    const it: ChecklistItem = { key: `A-${uid("K")}`, type: "REPAIR", label: { ...docOn(s, "REPAIR") }, owner: s.exporter, due: "before_arrival", state: "to_submit", addedBy: "rules", askedAt: t };
    s.checklist.push(it);
    if (!heldBack(st, s, it)) { askOwner(st, s, s.exporter, [it.key], a.org); tell(st, "document.askedBy", { s, to: s.exporter, by: a.org, label: it.label, key: it.key }); }
  }
  // the broker claims it on the declaration
  if (s.broker && st.orgs[s.broker]) tell(st, "duty.exempted", { s, broker: s.broker, imp: s.importer, exemption: x.name, repaired: basis === "repaired", theirs: `${theirs}`, cert, n });
}

/**
 * The importer withdraws the duty exemption it recorded, with its reason, until the declaration is approved: to correct
 * it, it records it again. The history keeps both, and the broker, who claims it on the declaration, hears it (audit 228
 * KCF-01).
 */
export function dropDutyExempt(st: State, a: Actor, shipId: string, reason: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canDropDutyExempt(st, s, a), "not_now", catalogued("refuse.dropDutyExempt"));
  need(reason.trim(), "no_reason", catalogued("refuse.noReason.11"));
  const ex = s.dutyExempt!, x = DUTY_BASIS[ex.basis], why = { en: reason.trim(), ar: reason.trim() }, t = now();
  delete s.dutyExempt;
  declarationChanged(st, s);
  addEvent(s, t, renderBi(msg("history.dropDutyExempt", { imp: { org: s.importer }, exemption: { name: x.name }, theirs: { code: ex.ref }, why: { text: why } }), { st }), nameOf(st, a));
  audit(st, a, "trade", renderBi(msg("audit.dropDutyExempt", { exemption: { name: x.name }, id: { code: s.id }, theirs: { code: ex.ref } })));
  if (s.broker && st.orgs[s.broker]) tell(st, "duty.exemptionWithdrawn", { s, broker: s.broker, imp: s.importer, exemption: x.name, theirs: ex.ref, why });
}

/**
 * A person's own address, once they opened the link Sila sent to it (routes/auth.ts): what Sila writes to them at, at
 * each company they work for. Nobody sets it for them.
 */
export function setOwnEmail(st: State, a: Actor, email: string) {
  need(canSetOwnEmail(st, a), "not_yours", catalogued("refuse.notYours.21"));
  const e = email.trim().toLowerCase();
  need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "bad_email", catalogued("refuse.badEmail.3"));
  const p = st.people[a.person];
  if (p.email.toLowerCase() === e) return;
  const was = p.email;
  p.email = e;
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.setOwnEmail.1", { was: { code: `${was}` }, e: { code: `${e}` } })));
}

/**
 * A link's contact Sila knew only by its mailbox, named by the name it gives (signing on the link, or claiming the
 * account): the one formula for both. "Supplier contact" said only that it was the mailbox, never a title, so it goes with
 * the mailbox name; the title is the one the company gives (giveKyb). Run C25: Somchai Wongsakul, named by signing on his
 * link, still signed as "Supplier contact" after the company named him its Export manager.
 */
export function nameContact(p: Person, name: string) {
  if (!p.unnamed) return;
  p.name = { en: name.trim(), ar: name.trim() };
  p.role = b("", "");
  delete p.unnamed;
}
/** A supplier who answered a request link finishes the pre-filled sign-up; Sila admin then verifies the company. */
export function claimAccount(st: State, a: Actor, orgId: string, contactName: string, accepted?: Accepted) {
  const o = st.orgs[orgId];
  need(o && orgId === a.org, "not_your_company", catalogued("refuse.notYourCompany"));
  needSaid(claimsAccount(o), "bank_by_contact", msg("refuse.bankByContact", { contact: { code: CONTACT } }));
  o.member = true;
  if (o.verified === "unverified") o.verified = "pending";
  const p = Object.values(st.people).find((x) => x.org === orgId);
  // (named, the person is no longer the mailbox the link went to: "Supplier contact" said only that, never their title;
  // the one they sign for the company under is the title the company gives, giveKyb; run C10)
  if (p && contactName.trim()) nameContact(p, contactName);
  // (the GT&C the contact ticked on asking for the account, for the company: gtc.ts)
  if (p && accepted) acceptFor(st, p.id, accepted);
  audit(st, a, wsOf(st, orgId), catalogued("actions.t32"));
  // a foreign supplier's application is the checklist it gives (giveKyb); one it already gave is under review
  if (o.kyb) { if (o.kyb.given && !o.kyb.since) applicationOf(st, o); return; }
  if (!st.verifications.some((v) => v.org === orgId && v.state === "pending_review")) {
    // what its role asks it to give (parties.ts partyPapers), each to be uploaded on its papers and checked
    const papers = papersFor(o);
    // vouched for only by a verified Kuwaiti company that sent it its link (a supplier abroad naming its bank vouches nothing)
    const by = st.requests.filter((r) => r.to === orgId).map((r) => st.orgs[r.from]).find((x) => isHome(x?.country) && x.verified === "verified");
    st.verifications.unshift({ id: uid("KYB"), org: orgId, at: now(), state: "pending_review", evidence: [
      ...(papers.length ? papers : ["EXTRACT" as DocType]).map((t) => ({ label: DOC[t].name, ok: null, note: fabricating() ? catalogued("actions.t33") : catalogued("actions.t34") })),
      ...(papers.length ? [] : [{ label: catalogued("actions.t35"), ok: null, note: catalogued("actions.t36") }]),
      ...(by ? [{ label: catalogued("actions.t37"), ok: true, note: renderBi(msg("act.claimAccount.1", { by: { text: by.name } })) }] : []),
      NOT_SCREENED(),
    ] });
  }
  tell(st, "account.claimed", { org: o });
}

/** A company registering itself: a trading company (importer) or a customs brokerage, with its signatory and papers. */
export type Registration = {
  kind: "trading" | "broker"; name: string; /** its name in Arabic, as its commercial registration gives it */ nameAr?: string; cr: string; city: string; email: string; licence: string;
  /** a trading company's code in Kuwait Customs' system (MicroClear) */
  customsCode?: string;
  person: { name: string; nameAr?: string; role: string; email: string };
  /** the version of the GT&C its person ticked on registering, and when (the server's registration; gtc.ts) */
  accepted?: Accepted;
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
  // a client a broker recorded off Sila, registering itself by the same commercial registration: it takes up that record,
  // one company a registration, as an invited one does; the record's files open to it once Sila has verified it (the
  // server's projection, scopeOf; owner's decision 7)
  const crGiven = crNumber(r.cr);
  const recorded = !invited && r.kind === "trading" && crGiven ? Object.values(st.orgs).find((o) => !o.member && !o.removed && o.kind === "trading" && o.profile === "importer" && !!o.ids.cr && crNumber(o.ids.cr) === crGiven) : undefined;
  const org = invited ?? recorded?.id ?? newOrgId(8), person = `p-${org.slice(4)}`;
  // (the registration and customs code as their papers print them, by the rules the server's registration reads: C3)
  const cr = crNumber(r.cr), customsCode = r.customsCode?.trim() ? customsCodeNumber(r.customsCode) : undefined;
  need(cr, "bad_cr", renderBi(msg("refuse.badCr", { cr: { docType: "CR" } })));
  need(!r.customsCode?.trim() || customsCode, "bad_customs_code", catalogued("refuse.badCustomsCode"));
  {
    const t = now();
    // (its name in Arabic as its registration gives it, where given: Arabic screens show it; run C6)
    const name = namePair(r.name, r.nameAr);
    st.orgs[org] = {
      id: org, kind: r.kind, profile: r.kind === "trading" ? "importer" : undefined, name, short: name, country: HOME.country, city: { en: r.city.trim() || HOME.city.en, ar: r.city.trim() || HOME.city.ar },
      verified: "pending", member: true, unconfirmed: t, email: r.email.trim(), ...(recorded ? { fromRecord: t } : {}),
      ids: r.kind === "trading" ? { cr, importLicence: r.licence.trim() || undefined, customsCode } : { cr, brokerLicence: r.licence.trim() } };
    // (registering the brokerage makes no one a broker: the person gives their own licence on the team, audit 228 KON-03)
    st.people[person] = { id: person, org, name: namePair(r.person.name, r.person.nameAr), role: r.person.role.trim() ? { en: r.person.role.trim(), ar: r.person.role.trim() } : catalogued("kyb.t2"), admin: true, email: r.person.email.trim() };
    // the numbers it registers with; the papers themselves are the registration's next step (addPaper), before it
    // opens a file or takes an appointment (papersMissing)
    st.verifications.unshift({ id: uid("KYB"), org, at: t, state: "pending_review", evidence: [
      { label: DOC.CR.name, ok: null, note: fragment(msg("act.registerCompany.1", { trim: { code: `${cr}` } })) },
      r.kind === "broker"
        ? { label: DOC.CBL.name, ok: null, note: fragment(msg("act.registerCompany.2", { trim: { code: `${r.licence.trim()}` } })) }
        : { label: DOC.IL.name, ok: r.licence.trim() ? null : false, note: r.licence.trim() ? fragment(msg("act.registerCompany.3", { trim: { code: `${r.licence.trim()}` } })) : catalogued("actions.t38") },
      ...(r.kind === "trading" ? [{ label: catalogued("actions.t39"), ok: customsCode ? null : false, note: customsCode ? fragment(msg("act.registerCompany.2", { trim: { code: `${customsCode}` } })) : catalogued("actions.t40") }] : []),
      // (the record it takes up, for the reviewer: whose client it was, and its files waiting for the verification)
      ...(recorded ? [{ label: catalogued("act.fromRecord.label"), ok: null as null, note: renderBi(msg("act.fromRecord.note", { broker: { org: st.mandates.find((m) => m.importer === org && m.state !== "ended")?.broker ?? "" }, files: { n: st.shipments.filter((s) => importerSeat(s, org)).length } }), { st }) }] : []),
      { label: catalogued("actions.t35"), ok: null, note: fragment(msg("act.registerCompany.5", { trim: { code: `${r.person.name.trim()}` }, trim2: { code: `${r.person.email.trim()}` } })) },
      NOT_SCREENED(),
    ] });
    // Sila's reviewers hear of it once its papers are all given and Sila's checks are in (applicationReady, checksIn)
    // the broker who invited them hears they're on Sila; the appointment waits for their signature
    // the importer who invited its broker hears it is on Sila (the appointment waits for its signature), and so does one
    // that signed as it invited them (asked of the brokerage once Sila has verified it, appointmentAsked)
    tell(st, "company.registered", { org });
    st.audit.unshift({ at: t, who: fragment(msg("act.registerCompany.6", { trim: { code: `${r.person.name.trim()}` }, trim2: { code: `${r.name.trim()}` } })), what: catalogued("actions.t41"), ws: r.kind === "broker" ? "broker" : "trade", org, id: uid("AU") });
  }
  if (r.accepted) acceptFor(st, person, r.accepted);
  return { org, person };
}

// ------------------------------------------------------------------ teams

/** A broker's own licence as KGAC issues it: its number, the name it is in, the day it runs out, and the holder's Civil ID. */
export type LicenceGiven = { no: string; name: string; expires: string; civilId: string };
export type NewMember = { name: string; nameAr?: string; email: string; title?: string; admin?: boolean; licence?: LicenceGiven;
  /** at Sila: what the new seat may do, each held by whoever adds it (none: nothing beyond seeing the workspace) */
  perms?: Perm[] };

/** A broker's own licence as given, in the form Sila keeps it: refused only where it can't be one, or has run out. */
function licenceOf(g: LicenceGiven): Pick<Person, "licence" | "licenceName" | "licenceExpires" | "civilId"> {
  const no = licenceNumber(g.no), name = g.name.trim(), civilId = civilIdNumber(g.civilId);
  need(no, "licence_invalid", catalogued("refuse.licenceAsPrinted"));
  need(name.length >= 3, "no_licence_name", catalogued("refuse.licenceName"));
  need(!Number.isNaN(Date.parse(g.expires)), "bad_day", catalogued("refuse.licenceExpires"));
  need(kwDay(g.expires) >= kwDay(new Date(clock()).toISOString()), "licence_expired", catalogued("refuse.licenceRanOutGiven"));
  need(civilId, "bad_civil_id", catalogued("refuse.civilId"));
  return { licence: no, licenceName: name, licenceExpires: kwDay(g.expires), civilId };
}

/**
 * Sila checks a broker's own licence before they can approve declarations (audit 228 KON-03): what it gives, against
 * KGAC's licence itself or KGAC's e-services, and KGAC's circulars revoking and suspending licences; with the reviewer's
 * warnings where the number is another person's on Sila, or the brokerage's own, or the Civil ID's check digit fails;
 * confirmed only once the brokerage itself is verified.
 */
function checkLicence(st: State, p: Person) {
  const o = st.orgs[p.org];
  const id = uid("KYB");
  const other = Object.values(st.people).find((x) => x.id !== p.id && !x.left && !!x.licence && sameNumber(x.licence, p.licence));
  const company = !!o.ids?.brokerLicence && sameNumber(o.ids.brokerLicence, p.licence);
  st.verifications.unshift({ id, org: p.org, person: p.id, at: now(), state: "pending_review", evidence: [
    { label: DOC.CBL.name, ok: null, note: renderBi(msg("act.checkLicence.given", { no: { code: `${p.licence ?? ""}` }, name: { code: `${p.licenceName ?? ""}` }, until: { date: p.licenceExpires ?? "" }, civil: { code: `${p.civilId ?? ""}` } }), { st }) },
    ...(other ? [{ label: catalogued("act.checkLicence.dupLabel"), ok: false as const, note: renderBi(msg("act.checkLicence.dup", { person: { text: other.name }, org: { org: other.org } }), { st }) }] : []),
    ...(company ? [{ label: catalogued("act.checkLicence.dupLabel"), ok: false as const, note: renderBi(msg("act.checkLicence.company", { org: { org: o.id } }), { st }) }] : []),
    ...(p.civilId && !civilIdDigitOk(p.civilId) ? [{ label: catalogued("act.checkLicence.civilLabel"), ok: false as const, note: catalogued("act.checkLicence.civilDigit") }] : []),
    { label: catalogued("act.checkLicence.circularsLabel"), ok: null, note: catalogued("act.checkLicence.circulars") },
    { label: catalogued("actions.t42"), ok: true, note: renderBi(msg("act.checkLicence.2", { o: { org: o.id } }), { st }) },
  ] });
  p.checking = id;
  tell(st, "licence.toCheck", { short: o.short, person: p.name });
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
  // (off the clients its company assigned them, the whole team handling a client left with no one: audit 4 FD-10, a
  // person who left stayed "handling" clients and every later save of that client's team was refused)
  for (const m of st.mandates) if (m.team?.includes(p.id)) { m.team = m.team.filter((x) => x !== p.id); if (!m.team.length) delete m.team; }
  // (and the links they made for colleagues to ask to join: a link of an officer who left kept taking asks in their
  // name, audit R3-6-011)
  for (const l of st.orgs[p.org]?.joins?.links ?? []) if (l.by === p.id && !l.off) l.off = { at, by: p.id };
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
    if (ws === "admin") needPerm(st, a, "admins");
    need(isTeamAdmin(st, a), "not_admin", catalogued("refuse.notAdmin"));
    // (at Sila, the seat gets the permissions it is given, each one its adder holds: the owner, 5 December)
    const perms = ws === "admin" ? PERMS.filter((x) => m.perms?.includes(x)) : undefined;
    needSaid(!perms || perms.every((x) => staffCan(st, a, x)), "beyond_yours", msg("refuse.beyondYours"));
    const email = m.email.trim().toLowerCase();
    need(!Object.values(st.people).some((x) => x.org === a.org && !x.left && x.email?.trim().toLowerCase() === email), "already_on_team", catalogued("refuse.alreadyOnTeam"));
    const name = namePair(m.name, m.nameAr);
    const licence = ws === "broker" && m.licence ? licenceOf(m.licence) : undefined;
    const title = m.title?.trim();
    const p: Person = { id, org: a.org, name, email: m.email.trim(), invited: now(),
      role: title ? { en: title, ar: title } : ws === "customs" && by.post ? fragment(msg("people.customsRole", { head: { key: "no" }, post: { post: by.post } })) : b("", ""),
      admin: ws === "customs" ? undefined : perms ? perms.includes("admins") || undefined : m.admin || undefined, ...licence, post: ws === "customs" ? by.post : undefined, ...(perms ? { perms } : {}) };
    st.people[id] = p;
    if (licence) checkLicence(st, p);
    audit(st, a, ws, renderBi(msg("audit.addMember.1", { name: { text: name }, email: { code: `${p.email}` } })), p.post);
    if (perms) auditPerms(st, a, p);
  }
  return id;
}

// ---------------------------------------------------------------- people asking to join customs from a colleague's link
/** How long a link to join can be made for, in days: a week unless its maker picks otherwise. */
export const JOIN_DAYS = { min: 1, max: 30, usual: 7 };
/** The domain a join link's refusal gives as its example: customs' own (data, as an address is). */
export const JOIN_DOMAIN_EXAMPLE = "customs.gov.kw";
/** Asks waiting at one link at once: a link passed too far stops taking more until a head decides them. */
export const JOIN_WAITING = 50;
const joinsOf = (o: Org) => (o.joins ??= { links: [], asks: [] });
const domainOk = (d: string) => /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d);
/** The heads at customs: who hears of an ask, and decides it. */
const customsHeads = (st: State, org: string) => Object.values(st.people).filter((p) => p.org === org && isAdmin(p));

/**
 * Anyone at customs makes a link for colleagues to ask to join (the owner, 1 November: every officer invites, a head
 * approves), for some days, from addresses at one domain if they give one. Their link before it stops: one open link a
 * person. Whoever opens it confirms their address and waits; a head of its maker's post decides (decideJoin), and
 * the officer starts at that post (every officer sees every post's files, customsSees).
 */
export function openJoinLink(st: State, a: Actor, o: { days?: number; domain?: string }) {
  need(canOpenJoinLink(st, a), "not_customs", catalogued("refuse.notCustoms"));
  const days = Math.round(o.days ?? JOIN_DAYS.usual);
  needSaid(days >= JOIN_DAYS.min && days <= JOIN_DAYS.max, "join_days", msg("refuse.joinDays", { min: { n: JOIN_DAYS.min }, max: counted("day", JOIN_DAYS.max, "of") }));
  const domain = o.domain?.trim().toLowerCase().replace(/^@/, "") || undefined;
  needSaid(!domain || domainOk(domain), "join_domain", msg("refuse.joinDomain", { example: { code: JOIN_DOMAIN_EXAMPLE } }));
  const j = joinsOf(st.orgs[a.org]), at = now();
  for (const l of j.links) if (l.by === a.person && !l.off) l.off = { at, by: a.person };
  const id = uid("JL");
  j.links.unshift({ id, by: a.person, at, until: new Date(clock() + days * DAY).toISOString(), ...(domain ? { domain } : {}) });
  audit(st, a, "customs", renderBi(domain ? msg("audit.openJoinLink.domain", { days: { n: days }, domain: { code: domain } }) : msg("audit.openJoinLink.1", { days: { n: days } })));
  return id;
}

/** Its maker, or a head, switches a link off: it opens no more; the asks already made still wait for a decision. */
export function closeJoinLink(st: State, a: Actor, link: string) {
  // (one already off, by someone who may switch it off, is the change already made: nothing changes, nothing refused;
  // refuse.ts, and the audit, FD-107: its maker was told only its maker or a head switches it off)
  const was = st.orgs[a.org]?.joins?.links.find((x) => x.id === link);
  if (was?.off && closesJoinLink(st, a, was)) return;
  need(canCloseJoinLink(st, a, link), "not_yours", catalogued("refuse.notYours.22"));
  const l = st.orgs[a.org].joins!.links.find((x) => x.id === link)!;
  l.off = { at: now(), by: a.person };
  audit(st, a, "customs", catalogued("actions.t43"));
}

/**
 * Someone asking to join from a link, once their address is confirmed (the server's /api/join, or the e-mail a
 * colleague had Sila send them): it waits for a head, and every head hears of it. Only the server sends it.
 */
export function askToJoin(st: State, a: Actor, link: string, m: { name: string; email: string; title?: string; lang?: "en" | "ar" }) {
  const org = Object.values(st.orgs).find((o) => o.kind === "customs" && o.joins?.links.some((l) => l.id === link));
  const l = org?.joins?.links.find((x) => x.id === link);
  need(!!org && joinLinkOpen(l), "join_closed", catalogued("refuse.joinClosed"));
  const email = m.email.trim(), name = m.name.trim(), title = m.title?.trim() || undefined, low = email.toLowerCase();
  need(name.length >= 2, "no_name", catalogued("refuse.noName.2"));
  needSaid(!l!.domain || low.endsWith(`@${l!.domain}`), "join_domain_only", msg("refuse.joinDomainOnly", { domain: { code: l!.domain ?? "" } }));
  need(!Object.values(st.people).some((p) => p.org === org!.id && !p.left && p.email.trim().toLowerCase() === low), "already_on_team", catalogued("refuse.alreadyOnTeam.2"));
  const j = joinsOf(org!);
  need(!j.asks.some((x) => !x.decided && x.email.toLowerCase() === low), "join_waiting", catalogued("refuse.joinWaiting"));
  need(j.asks.filter((x) => x.link === link && !x.decided).length < JOIN_WAITING, "join_full", catalogued("refuse.joinFull"));
  const id = uid("JA"), via = st.people[l!.by]?.name;
  j.asks.unshift({ id, link, name, email, ...(title ? { title } : {}), ...(m.lang ? { lang: m.lang } : {}), at: now() });
  // (in the log of the post whose head made the link: the asker has none yet)
  audit(st, a, "customs", renderBi(via ? msg("audit.askToJoin.via", { name: { code: name }, email: { code: email }, via: { text: via, owns: true } }) : msg("audit.askToJoin.link", { name: { code: name }, email: { code: email } })), st.people[l!.by]?.post);
  // (the heads of the post whose colleague made the link, and the heads at no post: SIM-S3-002)
  const post = st.people[l!.by]?.post;
  tell(st, "officer.askedToJoin", { org: org!.id, heads: customsHeads(st, org!.id).filter((h) => !post || !h.post || h.post === post).map((h) => h.id), name: `${name}`, email: `${email}`, title, via });
  return id;
}

/**
 * A head approves an ask (the person is added as an officer at customs, under the title they gave, at the link
 * maker's post, and invited by e-mail to set their sign-in) or refuses it (the server tells them by e-mail). Returns the new person, when
 * approved.
 */
export function decideJoin(st: State, a: Actor, ask: string, ok: boolean): string | undefined {
  const no = joinRefusal(st, a, ask);
  need(!no, no?.code ?? "", no ?? { en: "", ar: "" });
  const x = st.orgs[a.org].joins!.asks.find((y) => y.id === ask)!, at = now(), low = x.email.toLowerCase();
  if (!ok) {
    x.decided = { ok: false, by: a.person, at };
    audit(st, a, "customs", renderBi(msg("audit.decideJoin.refused", { name: { text: { en: x.name, ar: x.name }, owns: true }, email: { code: x.email } })));
    return undefined;
  }
  need(!Object.values(st.people).some((p) => p.org === a.org && !p.left && p.email.trim().toLowerCase() === low), "already_on_team", catalogued("refuse.alreadyOnTeam.2"));
  const id = `p-${uid("").toLowerCase().slice(1, fabricating() ? 9 : undefined)}`;
  // (at the post of the colleague who made the link, else the deciding head's: an officer starts at a post, SIM-S3-002;
  // which post's files a desk shows stays the officer's choice)
  const post = askPost(st, a.org, x) ?? st.people[a.person]?.post;
  st.people[id] = { id, org: a.org, name: { en: x.name, ar: x.name }, email: x.email, invited: at,
    role: x.title ? { en: x.title, ar: x.title } : catalogued("actions.t44"), ...(post ? { post } : {}) };
  x.decided = { ok: true, by: a.person, at, person: id };
  audit(st, a, "customs", renderBi(msg("audit.decideJoin.1", { name: { code: `${x.name}` }, email: { code: `${x.email}` } })));
  return id;
}

/**
 * Sila adds a person at a company: the head of a customs post (with the post), an agency's head, a line's or a bank's
 * first person, or another seat at a trading company or brokerage. They get an invitation by e-mail and add their own
 * colleagues from then on; a trading company or brokerage hears that Sila added someone to its team.
 */
export function addPersonAt(st: State, a: Actor, org: string, m: NewMember & { post?: string }): string | undefined {
  need(!!st.orgs[org] && !st.orgs[org].removed, "no_company", catalogued("refuse.noCompany.3"));
  permFirst(st, a, "companies");
  need(canAddPersonAt(st, a, org), "not_sila", catalogued("refuse.notSila"));
  const o = st.orgs[org];
  need(o.kind !== "customs" || !m.post || POSTS[m.post], "no_post", catalogued("refuse.noPost"));
  // (customs' people by the role Sila chose for each, a post's head or an officer: none is its head by default; the head
  // then invites and sets up the post's own officers, audit 228 KGV-05)
  need(o.kind !== "customs" || m.admin !== undefined, "no_role", catalogued("refuse.noRole"));
  const email = m.email.trim().toLowerCase();
  // a line's, agent's or bank's desk named by its mailbox (it opened the links Sila sent): opening its account gives
  // that mailbox a name and a seat, rather than a second person with the same address
  // (named or not: whoever signed on the bank's link named themselves, and is still that mailbox with no account;
  // manual run M6, 12 November: "Someone there already has this e-mail" for the bank's own contact)
  const desk = o.kind === "carrier" || o.kind === "bank" ? Object.values(st.people).find((x) => x.org === org && !x.left && !x.invited && x.email?.trim().toLowerCase() === email) : undefined;
  need(!!desk || !Object.values(st.people).some((x) => x.org === org && !x.left && x.email?.trim().toLowerCase() === email), "already_on_team", catalogued("refuse.alreadyOnTeam.3"));
  const id = desk?.id ?? `p-${uid("").toLowerCase().slice(1, fabricating() ? 9 : undefined)}`;
  const name = namePair(m.name, m.nameAr);
  const title = m.title?.trim();
  // (another seat on a company's own team is no one's head: the title it is given, if any)
  const team = o.kind === "trading" || o.kind === "broker";
  // (an agency's first person Sila adds heads it, and those after are its officers unless named its head: the
  // simulation, SIM-S3-018, every agency officer read "Head"; customs' heads, one a post, and others as before)
  const head = o.kind === "customs" ? m.admin === true : m.admin ?? (o.kind !== "agency" || !Object.values(st.people).some((x) => x.org === org && !x.left && x.id !== id && x.admin));
  st.people[id] = { ...(desk ?? {}), id, org, name, email: m.email.trim(), invited: now(), ...(head ? { admin: true } : {}),
    role: title ? { en: title, ar: title } : team ? b("", "") : o.kind === "customs" ? (m.post ? fragment(msg("people.customsRole", { head: { key: head ? "yes" : "no" }, post: { post: m.post } })) : head ? catalogued("actions.t45") : catalogued("actions.t64")) : head ? catalogued("actions.t46") : b("", ""),
    post: o.kind === "customs" ? m.post : undefined };
  delete st.people[id].unnamed;
  // the company hears that someone was added to its team other than by its own admins
  if (team) {
    tell(st, "team.personAdded", { org, name, email: m.email.trim(), short: o.short });
  }
  // a bank's, line's or ship agent's first person opens its account: Sila's team onboarded it when it got in touch, so
  // it is verified (the owner, 3 November: lines and agents as banks). One that came in from a file's link registers
  // there and gives its papers to Sila's reviewer instead
  if ((o.kind === "bank" || o.kind === "carrier") && (!o.member || o.verified !== "verified")) {
    o.member = true; o.verified = "verified";
    audit(st, a, "admin", renderBi(msg("audit.addPersonAt.2", { o: { org: o.id, owns: true } }), { st }));
    // (a bank now on Sila: an eBL under its credit waiting for it is back on the eBL; decision 12)
    eblIssuable(st, o.id);
  }
  audit(st, a, "admin", renderBi(msg("audit.addPersonAt.1", { name: { text: name }, trim: { code: `${m.email.trim()}` }, short: { org: o.id } }), { st }));
  return id;
}

/** Sila removing someone it added at customs, an agency, a line or a bank: one who left, or added by mistake. */
export function removePersonAt(st: State, a: Actor, org: string, personId: string) {
  permFirst(st, a, "companies");
  need(canRemovePersonAt(st, a, org, personId), "not_removable", catalogued("refuse.notRemovable"));
  const p = st.people[personId], o = st.orgs[org];
  seatEnds(st, p);
  audit(st, a, "admin", renderBi(msg("audit.removePersonAt.1", { p: { text: p.name, owns: true }, o: { org: o.id } }), { st }), p.post);
}

/** Sila corrects the name of someone at customs, an agency, a line or a bank. */
export function renamePersonAt(st: State, a: Actor, org: string, personId: string, name: Bi) {
  permFirst(st, a, "companies");
  need(canRenamePersonAt(st, a, org, personId), "not_yours", catalogued("refuse.notYours.23"));
  const en = name.en.trim(), ar = name.ar.trim() || en;
  need(en, "no_name", catalogued("refuse.noName.3"));
  const p = st.people[personId], was = p.name;
  p.name = { en, ar };
  audit(st, a, "admin", renderBi(msg("audit.renamePersonAt.1", { was: { text: was }, to: { text: { en, ar } }, org: { org } }), { st }), p.post);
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
  permFirst(st, a, "companies");
  need(canAddOrg(st, a), "not_sila", catalogued("refuse.notSila.2"));
  if (d.kind === "agency") {
    // (agencies are set aside in the MVP: no desk opens for one: docs/build/MVP-PLAN.md §1)
    need(deskOpen(d.body), "agencies_set_aside", catalogued("refuse.agenciesSetAside"));
    const body = AGENCY_BODIES.find((x) => x.id === d.body);
    need(body, "not_a_body", catalogued("refuse.notABody"));
    const known = Object.values(st.orgs).find((o) => o.kind === "agency" && !o.removed && authority(o) === body.id);
    if (known) return known.id;
    const id = newOrgId();
    st.orgs[id] = { id, kind: "agency", name: body.name, short: bodyShort(body.id), country: HOME.country, city: HOME.city,
      verified: "verified", member: true, email: d.email.trim(), ids: {}, agencies: DESKS[body.id] };
    audit(st, a, "admin", renderBi(msg("audit.addOrg.1", { name: { text: body.name }, trim: { code: `${d.email.trim()}` } })));
    return id;
  }
  const email = d.email.trim().toLowerCase();
  const known = Object.values(st.orgs).find((o) => o.kind === d.kind && !o.removed && o.email.trim().toLowerCase() === email);
  if (known) return known.id;
  const id = newOrgId();
  const name = (d.kind === "bank" ? kwBank(d.name.en)?.name : undefined) ?? namePair(d.name.en, d.name.ar);
  const city = d.city?.trim() ?? "";
  st.orgs[id] = { id, kind: d.kind, name, short: name, country: d.country, city: { en: city, ar: city }, verified: "verified", member: false, email: d.email.trim(), ids: {},
    ...(d.kind === "carrier" && d.modes?.length ? { modes: MODES.filter((m) => d.modes!.includes(m)) } : {}) };
  // its desk, who opens the links Sila sends and signs on them by name
  st.people[`p-${id}`] = contactFor(id, d.email, d.kind);
  audit(st, a, "admin", renderBi(msg("audit.addOrg.2", { name: { text: name }, trim: { code: `${d.email.trim()}` } })));
  return id;
}

/** A brokerage's admin assigns a client to people on its team (none: back to the whole team): its own work list, which
 * changes nothing any other party sees or may do (the owner, 11 December: "assign clients to their team from admin
 * rights accounts"). */
/**
 * The brokerage corrects the customs code it recorded for a client off Sila: its own record, which no other broker's
 * changes; a declaration filed keeps the code it stated (filing.ts keptIds). The rule registration holds it to: digits, as
 * Kuwait Customs issued it (audit run 2 t2-16).
 */
export function correctClientCode(st: State, a: Actor, mandateId: string, code: string) {
  const m = st.mandates.find((x) => x.id === mandateId);
  need(m, "no_appointment", catalogued("refuse.noAppointment"));
  need(canCorrectClientRecord(st, a, m), "not_yours", catalogued("refuse.notClientRecord"));
  const c = customsCodeNumber(code);
  need(c, "bad_code", catalogued("client.field.codeDigits"));
  if (m.record!.customsCode === c) return;
  const was = m.record!.customsCode;
  m.record = { ...m.record!, customsCode: c };
  audit(st, a, "broker", renderBi(msg("audit.correctClientCode", { client: { org: m.importer }, was: { code: was }, now: { code: c } }), { st }));
}

export function assignClient(st: State, a: Actor, mandateId: string, people: string[]) {
  const m = st.mandates.find((x) => x.id === mandateId);
  need(m, "no_appointment", catalogued("refuse.noAppointment"));
  need(canAssignClient(st, a, m), "not_admin", catalogued("refuse.notAdmin.2"));
  const team = [...new Set(people)];
  need(team.every((p) => onTeam(st, a, p)), "not_colleague", catalogued("refuse.notColleague"));
  need(team.every((p) => working(st.people[p])), "not_joined", catalogued("refuse.notJoinedYet"));
  if (team.length) m.team = team; else delete m.team;
  audit(st, a, wsOf(st, a.org), team.length
    ? renderBi(msg("audit.assignClient.to", { client: { org: m.importer }, people: { list: team.map((p) => ({ text: st.people[p].name })) } }), { st })
    : renderBi(msg("audit.assignClient.all", { client: { org: m.importer } }), { st }));
}

/** Turning someone's admin or licence on or off. Admins change others, not themselves; customs heads are appointed. A
 * broker gives their own licence themselves (Sila checks it: no admin grants it; audit 228 KON-03). */
export function setAccess(st: State, a: Actor, personId: string, change: { admin?: boolean; licence?: LicenceGiven | null; journal?: boolean }) {
  const p = st.people[personId];
  const ws = wsOf(st, a.org);
  // (the post's whole journal, given to an officer by the post's head: audit 228 KGV-06)
  if (change.journal !== undefined) {
    need(givesJournal(st, a, personId), "not_admin", catalogued("refuse.notAdmin"));
    p.journal = change.journal || undefined;
    audit(st, a, ws, renderBi(msg(change.journal ? "audit.setAccess.journalOn" : "audit.setAccess.journalOff", { name: { text: p.name } })));
    if (change.admin === undefined && change.licence === undefined) return;
  }
  // (at Sila, the admin switch is the permission to manage admins, set with the others)
  if (ws === "admin") {
    if (change.admin !== undefined) setPerms(st, a, personId, change.admin ? [...permsOf(p, "operator"), "admins"] : permsOf(p, "operator").filter((x) => x !== "admins"));
    return;
  }
  const own = change.admin === undefined && !!change.licence && givesOwnLicence(st, a, personId);
  need(own || isTeamAdmin(st, a), "not_admin", catalogued("refuse.notAdmin"));
  need(own || onTeam(st, a, personId), "not_colleague", catalogued("refuse.notColleague"));
  need(own || changesAccess(st, a, personId), "own_access", catalogued("refuse.ownAccess"));
  need(ws !== "customs", "appointed", catalogued("refuse.appointed"));
  if (change.admin !== undefined) {
    p.admin = change.admin || undefined;
    audit(st, a, ws, change.admin ? renderBi(msg("audit.setAccess.1", { name: { text: p.name } })) : renderBi(msg("audit.setAccess.2", { name: { text: p.name } })));
  }
  if (change.licence !== undefined && ws === "broker") {
    const given = change.licence ? licenceOf(change.licence) : undefined;
    dropCheck(st, p);
    Object.assign(p, { licence: undefined, licenceName: undefined, licenceExpires: undefined, civilId: undefined }, given);
    if (p.licence) checkLicence(st, p);
    audit(st, a, ws, p.licence ? renderBi(msg("audit.setAccess.4", { p: { text: p.name, owns: true }, licence: { code: `${p.licence}` } })) : renderBi(msg("audit.setAccess.3", { name: { text: p.name } })));
  }
}

/** A colleague's invitation sent again (one that never went, or was lost): a new link; the e-mail is the server's
 * (core/hooks.ts invitePerson). Returns the person. */
export function inviteAgain(st: State, a: Actor, personId: string): string {
  need(canInviteAgain(st, a, personId), "not_invited", catalogued("refuse.notInvited.3"));
  const p = st.people[personId];
  p.invited = now();
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.inviteAgain", { p: { text: p.name, owns: true } })));
  return personId;
}

/** Removing someone's access. Their name stays on what they did. A head of post removes officers of that post only. */
export function removeMember(st: State, a: Actor, personId: string) {
  const by = st.people[a.person], p = st.people[personId];
  const ws = wsOf(st, a.org);
  if (ws === "admin") silaSeatChange(st, a, personId);
  need(isTeamAdmin(st, a), "not_admin", catalogued("refuse.notAdmin"));
  need(onTeam(st, a, personId), "not_colleague", catalogued("refuse.notColleague"));
  need(changesAccess(st, a, personId), "own_access", catalogued("refuse.ownAccess"));
  // (a head removes the officers of its post, and those who joined from a link, not placed at a post yet; the officers
  // of the pre-arrival desk, at no post, only a head there or Sila: audit AG-06)
  const joined = !p.post && !!st.orgs[a.org]?.joins?.asks.some((x) => x.decided?.ok && x.decided.person === p.id);
  need(ws !== "customs" || ((p.post ? p.post === by.post : joined || !by.post) && !p.admin), "other_post", catalogued("refuse.otherPost"));
  leavesBehind(st, p, "theirs");
  seatEnds(st, p);
  audit(st, a, ws, renderBi(msg("audit.removeMember.1", { p: { text: p.name, owns: true } })), p.post);
}

/**
 * A seat at Sila changed by someone else there: they hold "admins", it is a colleague's (never their own), not the
 * owner's, and holds no permission they don't (policy.ts changesSilaSeat), each refusal said.
 */
function silaSeatChange(st: State, a: Actor, personId: string) {
  needPerm(st, a, "admins");
  const p = st.people[personId];
  need(onTeam(st, a, personId), "not_colleague", catalogued("refuse.notColleague"));
  need(othersSeat(a, personId), "own_access", catalogued("refuse.ownAccess"));
  needSaid(!p.owner, "owner_stays", msg("refuse.ownerStays"));
  needSaid(changesSilaSeat(st, a, personId), "beyond_yours", msg("refuse.beyondYours"));
}
/** The history line saying a seat's permissions at Sila, each named. */
function auditPerms(st: State, a: Actor, p: Person) {
  const has = permsOf(p, "operator");
  audit(st, a, "admin", renderBi(msg("audit.setPerms", { name: { text: p.name }, none: { key: has.length ? "no" : "yes" }, perms: { list: has.map((x) => ({ msg: msg("perm.name", { perm: { key: x } }) })), join: "and" } })));
}

/**
 * Setting what a seat at Sila may do (the owner, 5 December): by someone holding "admins", for a colleague, never the
 * owner, and changing only permissions they hold themselves. The admin switch follows "admins".
 */
export function setPerms(st: State, a: Actor, personId: string, perms: Perm[]) {
  silaSeatChange(st, a, personId);
  const p = st.people[personId], was = permsOf(p, "operator"), next = PERMS.filter((x) => perms.includes(x));
  const changed = PERMS.filter((x) => was.includes(x) !== next.includes(x));
  needSaid(changed.every((x) => staffCan(st, a, x)), "beyond_yours", msg("refuse.beyondYours"));
  if (!changed.length && p.perms) return;
  p.perms = next;
  p.admin = next.includes("admins") || undefined;
  auditPerms(st, a, p);
}

/**
 * Sila's owner hands its ownership to another seat there, one signed in already. The new owner holds every permission;
 * the one before stays an admin with every permission, until someone with "admins" changes that.
 */
export function handOwnership(st: State, a: Actor, personId: string) {
  needSaid(canHandOwnership(st, a, personId), "owner_only", msg("refuse.ownerOnly"));
  const was = st.people[a.person], to = st.people[personId];
  delete was.owner;
  was.perms = [...PERMS];
  was.admin = true;
  to.owner = true;
  delete to.perms;
  to.admin = true;
  audit(st, a, "admin", renderBi(msg("audit.ownerHanded", { name: { text: to.name } })));
}

/**
 * At a start with no owner at Sila (before there were permissions): the server names its first admin, the seat made
 * earliest with the admin switch on and no list of permissions, its owner. Nothing changes once there is one.
 */
export function fillOwner(st: State, a: Actor, personId: string) {
  if (silaOwner(st)) return;
  const p = st.people[personId];
  need(firstOwnerAt(st, personId), "not_admin", catalogued("refuse.notAdmin.3"));
  p.owner = true;
  audit(st, a, "admin", renderBi(msg("audit.ownerFirst", { name: { text: p.name } })));
}

/** What ending a seat would leave its company without (policy.ts seatEndBlock), refused. */
function leavesBehind(st: State, p: Person, who: "own" | "theirs") {
  const block = seatEndBlock(st, p, who);
  need(!block, block?.code ?? "", block?.reason ?? { en: "", ar: "" });
}

/**
 * A person deleting their own account, a seat at a time: the server ends every seat the account holds after they sign in
 * again, then its sign-in (routes/auth.ts). They come off the team as when an admin removes them.
 */
export function closeAccount(st: State, a: Actor) {
  const p = st.people[a.person];
  need(onTeam(st, a, a.person), "not_colleague", catalogued("refuse.notColleague"));
  leavesBehind(st, p, "own");
  seatEnds(st, p);
  audit(st, a, wsOf(st, a.org), catalogued("actions.t47"), p.post);
}

/**
 * Sila deleting someone's account at their request, a seat at a time (the server ends every seat the account holds:
 * routes/admin.ts), on the same terms as their own deletion.
 */
export function deleteAccountOf(st: State, a: Actor, personId: string, reason: string) {
  needPerm(st, a, "accounts");
  const p = st.people[personId], why = reason.trim();
  need(p && !p.left, "no_person", catalogued("refuse.noPerson"));
  // (a seat at Sila itself: never one holding more than whoever deletes it, as when a seat is removed; never the owner's,
  // seatEndBlock)
  needSaid(st.orgs[p.org]?.kind !== "operator" || permsOf(p, "operator").every((x) => staffCan(st, a, x)), "beyond_yours", msg("refuse.beyondYours"));
  need(why, "no_reason", catalogued("refuse.noReason.13"));
  const o = st.orgs[p.org];
  leavesBehind(st, p, "theirs");
  seatEnds(st, p);
  audit(st, a, "admin", renderBi(msg("audit.deleteAccountOf.1", { p: { text: p.name, owns: true }, o: { org: o.id }, why: { code: `${why}` } }), { st }));
}

/**
 * A company's admin closing its account. Its people's seats end and its appointments with brokers or clients end, as when
 * Sila removes a company (removeOrg), once no file it is on is still in progress, so no other party's file is left
 * waiting on it. Its declared and cancelled files stay, as the record the law keeps.
 */
export function closeCompany(st: State, a: Actor, balance?: "refund" | "forgo") {
  need(isTeamAdmin(st, a), "not_admin", catalogued("refuse.notAdmin.4"));
  need(canCloseCompany(st, a), "not_closable", catalogued("refuse.notClosable"));
  // (and a bank whose credit or collection still runs on a file, declared or not: audit CR12-010)
  const open = st.shipments.filter((s) => (!s.cancelled && !isDeclared(s) && (partiesOf(s).includes(a.org) || s.line === a.org || s.awaitingBroker === a.org))
    || (throughBanks(s) && bankingLive(s) && [s.bank, s.sellerBank, s.bankHold?.bank].includes(a.org)));
  needSaid(!open.length, "files_in_progress", msg("refuse.filesInProgress", { ids: { list: open.map((s) => ({ code: s.id })), join: "bare" } }));
  // (money left on the balance: given back or given up, as the admin says, never kept unsaid: audit 228 KBS-05)
  const left = billingOf(st.orgs[a.org]).balance > 0;
  need(!left || !!balance, "balance_left", catalogued("refuse.balanceLeft"));
  const at = now(), why = "Closed by the company";
  if (left && balance === "refund" && !refundAsked(st.orgs[a.org])) { markRefundAsked(st, a.org, at, a.person); audit(st, a, wsOf(st, a.org), catalogued("audit.refundAsked")); }
  if (left && balance === "forgo") { forgoBalance(st, a.org, at, a.person); audit(st, a, wsOf(st, a.org), catalogued("audit.balanceForgone")); }
  // (the company as the balance left it)
  const c = st.orgs[a.org];
  c.removed = { at, reason: why };
  c.suspended = { at, reason: why };
  for (const p of Object.values(st.people)) if (p.org === a.org && !p.left) seatEnds(st, p, at);
  // the company it worked with under each appointment hears it ended, with the declarations approved and still to file
  // between them: a company may close with them waiting (the owner, batch 2, OD-18; RUN-002)
  for (const m of st.mandates) if ((m.importer === a.org || m.broker === a.org) && m.state !== "ended") {
    m.state = "ended";
    const to = m.importer === a.org ? m.broker : m.importer;
    const waiting = st.shipments.filter((s) => !s.cancelled && s.importer === m.importer && s.broker === m.broker && s.declaration.state === "approved").map((s) => s.id);
    if (st.orgs[to] && !st.orgs[to].removed) tell(st, "company.closed", { org: a.org, to, waiting });
  }
  audit(st, a, wsOf(st, a.org), catalogued("actions.t48"));
}

/** The company's admin asks Sila for what is left of its balance (audit 228 KBS-05): Sila refunds it through the gateway,
 * payment by payment, each a line on the statement (paymentReversed); the ask stands until nothing is left. */
export function askBalanceRefund(st: State, a: Actor) {
  need(canAskRefund(st, a), "no_refund", catalogued("refuse.noRefund"));
  markRefundAsked(st, a.org, now(), a.person);
  audit(st, a, wsOf(st, a.org), catalogued("audit.refundAsked"));
}

/** An invited colleague signing in for the first time. */
/**
 * A person accepts a version of the GT&C and privacy policy, and for their company where it holds none in force: the
 * first of its people to accept that version accepts it for the company (audit 228 KBS-12).
 */
function acceptFor(st: State, person: string, accepted: Accepted) {
  const p = st.people[person], o = st.orgs[p.org];
  p.accepted = { ...accepted };
  if (!acceptedGtc(o)) o.accepted = { ...accepted, person };
}

/** A person accepts the version of the GT&C in force, the one their screen showed them (gtc.ts). */
export function acceptTerms(st: State, a: Actor, version: string) {
  need(canAcceptTerms(st, a), "not_yours", catalogued("refuse.acceptsOwn"));
  need(version === GTC_VERSION, "gtc_changed", catalogued("refuse.gtcChanged"));
  acceptFor(st, a.person, { version, at: now() });
}

/** A party acting on its link accepts the GT&C in force by acting, as the link's page says (the server, before the act). */
export function actedOnLink(st: State, a: Actor) {
  if (canAcceptTerms(st, a) && !acceptedGtc(st.people[a.person])) acceptFor(st, a.person, { version: GTC_VERSION, at: now() });
}

/** `accepted`: the GT&C ticked on the invitation's page, the version in force (audit run 2 t1-12) */
export function joined(st: State, a: Actor, accepted?: Accepted) {
  const p = st.people[a.person];
  if (p?.invited && p.org === a.org) p.invited = undefined;
  if (p && p.org === a.org && accepted?.version === GTC_VERSION && canAcceptTerms(st, a) && !acceptedGtc(p)) acceptFor(st, a.person, accepted);
  // (someone at a company registered from an address no one had confirmed signs in from a confirmed one: it is theirs)
  if (p && p.org === a.org && st.orgs[a.org]?.unconfirmed) delete st.orgs[a.org].unconfirmed;
}

// ------------------------------------------------------------------ broker

/**
 * A row's correction ends (its corrected document is in, or the bank's refusal is over): who sent it back and when, the
 * bank that refused it, the point the importer added to the seller's correction, and the broker's request the importer
 * answered all go with it.
 */
function endCorrection(it: ChecklistItem) {
  it.returnedBy = undefined; delete it.returnedAt; delete it.bankReturn; delete it.alsoAsked;
  if (brokerRequest(it)?.answer) delete it.brokerAsk;
}

/**
 * Under a credit, the broker asks the importer for a corrected copy of a document presented to the bank: the importer
 * decides what to do about it (asks the seller, or its bank to amend the credit), and the broker never reads what the
 * bank found (policy.ts canAskImporter; manual run E5, D854).
 */
export function askImporter(st: State, a: Actor, shipId: string, key: string, reason: Bi) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", catalogued("refuse.noItem"));
  stillOpen(s);
  need(!brokerAskOpen(it), "already_asked", catalogued("refuse.alreadyAsked.2"));
  need(canAskImporter(st, a, s, it), "not_askable", catalogued("refuse.notAskable.2"));
  need(reason.en.trim(), "no_reason", catalogued("refuse.noReason.14"));
  it.brokerAsk = { reason, at: now(), by: a.person };
  tell(st, "importer.correctionAsked", { s, by: a.org, type: it.type, reason });
  audit(st, a, "broker", renderBi(msg("audit.askImporter.1", { doc: { docType: it.type }, file: { code: s.id } }), { st, s }));
}

/**
 * The importer answers its broker's request: it asks the seller for the correction (sent back, or added to the seller's
 * correction of a document the bank refused), or answers in its own words (it asked its bank to amend the credit, or
 * asks the seller for a corrected copy once the bank released the documents).
 */
export function answerBrokerAsk(st: State, a: Actor, shipId: string, key: string, answer: { seller: true } | { text: string }) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", catalogued("refuse.noItem"));
  stillOpen(s);
  need(canAnswerBrokerAsk(st, a, s, it), "not_asked", catalogued("refuse.notAsked.6"));
  const ask = brokerRequest(it)!, doc = { docType: it.type };
  if ("seller" in answer) {
    need(canAskSellerFor(st, a, s, it), "not_returnable", catalogued("refuse.notReturnable"));
    if (canReturn(st, a, s, it)) returnItem(st, a, shipId, key, ask.reason);
    else addToCorrection(st, a, shipId, key, ask.reason);
    it.brokerAsk = { ...ask, answer: { at: now(), by: a.person, seller: true } };
    tell(st, "brokerAsk.answered", { s, by: a.org, it, seller: true, said: ask.reason });
    audit(st, a, "trade", renderBi(msg("audit.answerBrokerAsk.seller", { doc, file: { code: s.id } }), { st, s }));
    return;
  }
  const text = answer.text.trim();
  need(text, "no_answer", catalogued("refuse.noAnswer"));
  it.brokerAsk = { ...ask, answer: { at: now(), by: a.person, text } };
  tell(st, "brokerAsk.answered", { s, by: a.org, it, seller: false, said: b(text, text) });
  audit(st, a, "trade", renderBi(msg("audit.answerBrokerAsk.words", { doc, file: { code: s.id } }), { st, s }));
}

/**
 * The applicant asks its bank to amend the credit it issued, in its words, signed: its instruction to its bank, as the
 * application was (audit t4-11). A credit is amended, never corrected: it stands and binds as issued until the
 * beneficiary accepts an amendment (UCP 600 Art. 7(b), 10). One at a time, until the bank answers it.
 */
export function askCreditAmendment(st: State, a: Actor, shipId: string, key: string, reason: Bi) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", catalogued("refuse.noItem"));
  stillOpen(s);
  need(bankCredit(st, it), "not_a_credit", renderBi(msg("refuse.notACredit", { credit: { docType: "LC", a: true } })));
  need(actsAsImporter(st, s, a), "not_importer", catalogued("refuse.notImporter.12"));
  need(!amendmentAsked(it), "amendment_asked", catalogued("refuse.amendmentAsked"));
  need(canAskCreditAmendment(st, a, s, it), "not_released", catalogued("refuse.notReleased"));
  need(reason.en.trim(), "no_reason", catalogued("refuse.noReason.14"));
  it.amendAsked = { reason, at: now(), by: a.person }; it.amendDeclined = undefined;
  addEvent(s, now(), renderBi(msg("history.returnItem.1", { credit: { docType: "LC" }, owner: { org: it.owner } }), { st, s }), nameOf(st, a), "applicant");
  tell(st, "credit.amendAsked", { s, bank: it.owner, by: a.org, reason });
}

/**
 * The applicant states the terms it asks its bank to issue the credit on (SWIFT MT700 44C, 31D, 48, 43P, 43T, 41a, 42C):
 * shown on the application the bank reads, and read for the last day to present until the credit is in. The bank's
 * credit decides; Sila records what was asked (audit t4-08). Each date is a day to come, the expiry on or after the latest
 * shipment date (UCP 600 Art. 6(d), 14(c), 29); a credit by deferred payment or acceptance names its tenor.
 */
export function setCreditTerms(st: State, a: Actor, shipId: string, t: CreditAsked) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(canSetCreditTerms(st, s, a), "not_now", catalogued("refuse.creditTermsNow"));
  const day = (x?: string) => (x ? kwDay(x) : undefined), today = kwDay(new Date(clock()).toISOString());
  need(!t.latestShipment || day(t.latestShipment)! >= today, "past", catalogued("refuse.creditTermsPast"));
  need(!t.expiry || day(t.expiry)! >= today, "past", catalogued("refuse.creditTermsPast"));
  need(!t.expiry || !t.latestShipment || day(t.expiry)! >= day(t.latestShipment)!, "expiry_before_shipment", catalogued("refuse.expiryBeforeShipment"));
  need(t.presentationDays === undefined || (Number.isInteger(t.presentationDays) && t.presentationDays >= 1 && t.presentationDays <= 180), "bad_days", catalogued("refuse.creditTermsDays"));
  const usance = t.availableBy === "deferred" || t.availableBy === "acceptance";
  need(!usance || (Number.isInteger(t.usanceDays) && t.usanceDays! >= 1 && t.usanceDays! <= 360), "no_tenor", catalogued("refuse.creditTermsTenor"));
  const asked: CreditAsked = {
    ...(t.latestShipment ? { latestShipment: t.latestShipment } : {}), ...(t.expiry ? { expiry: t.expiry } : {}), ...(t.expiryPlace?.trim() ? { expiryPlace: t.expiryPlace.trim().slice(0, 80) } : {}),
    ...(t.presentationDays ? { presentationDays: t.presentationDays } : {}), ...(t.partials ? { partials: t.partials } : {}), ...(t.tranship ? { tranship: t.tranship } : {}),
    ...(t.availableBy ? { availableBy: t.availableBy } : {}), ...(usance ? { usanceDays: t.usanceDays } : {}) };
  if (Object.keys(asked).length) s.creditAsked = asked; else delete s.creditAsked;
  addEvent(s, now(), renderBi(msg("history.setCreditTerms", { credit: { docType: "LC" } }), { st, s }), nameOf(st, a), "applicant");
}

/** The importer adds a point to the seller's correction of a document the bank refused (policy.ts canAddToCorrection). */
function addToCorrection(st: State, a: Actor, shipId: string, key: string, reason: Bi) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it, "no_item", catalogued("refuse.noItem"));
  stillOpen(s);
  need(canAddToCorrection(st, a, s, it), "not_correcting", catalogued("refuse.notCorrecting"));
  need(reason.en.trim(), "no_reason", catalogued("refuse.noReason.14"));
  it.alsoAsked = { reason, at: now(), by: a.person };
  tell(st, "seller.alsoAsked", { s, to: it.owner, by: a.org, type: it.type, reason });
}

export function returnItem(st: State, a: Actor, shipId: string, key: string, reason: Bi, seen?: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  // the importer, or the broker it released the document to, sends it back
  need(it, "no_item", catalogued("refuse.noItem"));
  stillOpen(s);
  need(it.doc, "nothing_sent", catalogued("refuse.nothingSent"));
  need(importerSeat(s, a.org) || a.org === s.broker, "not_importer_side", catalogued("refuse.notImporterSide.2"));
  need(it.owner !== a.org, "own_document", catalogued("refuse.ownDocument"));
  // a credit its bank issued is amended, never corrected: the applicant asks its bank for an amendment, signed
  // (askCreditAmendment)
  need(!bankCredit(st, it), "amend_the_credit", renderBi(msg("refuse.amendTheCredit", { credit: { docType: "LC" } })));
  need(!sentBack(it), "already_returned", catalogued("refuse.alreadyReturned"));
  // (the version its sender read: one that came in since, the corrected one perhaps, is read before it goes back; the
  // simulation, SIM-S2-005: sent back from a screen still showing version 1, 0.4 s after version 2 came in, the corrected
  // invoice went back and its sender could no longer send it)
  need(!seen || it.doc === seen, "doc_changed", catalogued("refuse.docChanged"));
  need(canReturn(st, a, s, it), "not_released", catalogued("refuse.notReleased"));
  need(reason.en.trim(), "no_reason", catalogued("refuse.noReason.14"));
  // a bill issued in Sila is corrected by its issuer as an amendment: a new version of the same bill
  if (s.bl?.doc && it.doc === s.bl.doc) { askAmendment(st, a, shipId, reason.en); return; }
  // a paper bill whose originals are out is corrected against the full set: it goes back to the bill's sender, which has
  // the carrier issue the corrected bill, so no earlier original stays in circulation (whoever holds one may claim the
  // goods). Gone through the banks, the set is with the bank: the correction goes through it
  const owed = it.type === "BL" && !st.docs[it.doc]?.ebl && s.originalsSent ? originalsOwed(st, s) : undefined;
  needSaid(!owed?.bills || owed.how !== "bank", "originals_at_bank", msg("refuse.originalsAtBank", { bank: { org: owed?.to ?? "" } }), { st });
  it.state = "needs_correction"; it.reason = reason; it.returnedBy = a.person; it.returnedAt = now();
  // (the importer's own send back answers its broker's request on it)
  if (importerSeat(s, a.org) && brokerAskOpen(it)) it.brokerAsk = { ...it.brokerAsk!, answer: { at: now(), by: a.person, seller: true } };
  addEvent(s, now(), renderBi(msg("history.returnItem.2", { label: { name: it.label } })), nameOf(st, a));
  if (owed?.bills) {
    s.originalsBack = { from: owed.to, to: owed.from, at: now(), by: a.person };
    addEvent(s, now(), renderBi(msg("history.returnItem.3", { from: { org: owed.from } }), { st }), nameOf(st, a));
  }
  // (and the importer, who deals with its supplier, unless it sent it back)
  tell(st, "document.returned", { s, it, by: a.org, reason });
}

export function prepareDeclaration(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const open = needNone(prepareBlockers(st, s, a));
  s.declaration = { ...s.declaration, state: "draft", preparedBy: a.person, preparedAt: now() };
  addEvent(s, now(), renderBi(msg("history.prepareDeclaration")), nameOf(st, a), "gov");
  goneAhead(st, s, a, "prepare", open);
  // prepared by someone without the licence: the brokerage's licensed brokers approve it, and hear of it
  if (!isLicensed(st.people[a.person])) tell(st, "declaration.toApprove", { s, brokerage: a.org, brokers: Object.values(st.people).filter((x) => x.org === a.org && isLicensed(x)).map((p) => p.id), by: a.person });
  audit(st, a, "broker", renderBi(msg("audit.prepareDeclaration.1", { id: { code: `${s.id}` } })));
}

export function approveDeclaration(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  const open = needNone(approveBlockers(st, s, a));
  s.declaration = { ...s.declaration, state: "approved", approvedBy: a.person, approvedAt: now(), ...keptRatesNow(st, s) };
  addEvent(s, now(), renderBi(msg("history.approveDeclaration")), nameOf(st, a), "gov");
  // approved past what only flags (a difference a check found, a reading its sender hasn't confirmed, a document the
  // importer chose to add): the file records it, for customs to read beside the declaration
  goneAhead(st, s, a, "approve", open.filter((x) => x.code !== "not_arrived"));
  // Sila's last step on the file: the broker files it in MicroClear from the sheet, and the rest is that system's
  // what follows is recorded on the file as it happens, to the goods free to sell (ending.ts)
  // (the importer, the broker and the post hear it from the act table: declaration.approve)
  audit(st, a, "broker", renderBi(msg("audit.approveDeclaration.1", { id: { code: `${s.id}` } })));
}

/** The rate table in use, kept on the declaration as it is approved and as it is filed (audit DAT-06); the one kept
 * before stays where there is no table to keep. */
/**
 * What the declaration is kept at once approved, then filed: the exchange rates, the tariff lines its goods were rated on,
 * and the importer's and the broker's numbers it states. After the filing nothing on it changes (the owner, DOC-001):
 * a later tariff or a changed account no longer moves its duty or its boxes (audit DT-03).
 */
export const keptRatesNow = (st: State, s: Shipment) => {
  const r = keepRates() ?? s.declaration.rates;
  const codes = [...new Set([...s.lines, ...goodsLines(st, s)].map((l) => (l.hs ?? "").replace(/\D/g, "")).filter(Boolean))];
  const lines = Object.fromEntries(codes.flatMap((c) => { const k = lineOf(c); return k ? [[c, k]] : []; }));
  const imp = st.orgs[s.importer], broker = s.broker ? st.orgs[s.broker] : undefined;
  // (the licence as the sheet states it while prepared: the one on the file where one is, filing.ts importerIds)
  const parties = { ...importerIdsNow(st, s), brokerLicence: broker?.ids.brokerLicence, ...(imp?.ids.aeo ? { aeo: imp.ids.aeo, aeoBy: imp.ids.aeoBy } : {}) };
  const kept = Object.keys(lines).length ? { lines } : {};
  return { ...(r ? { rates: { ...r, ...kept } } : Object.keys(kept).length ? { rates: { kwd: {}, date: "", source: "", ...kept } } : {}), parties };
};

/**
 * The broker filed the approved declaration in MicroClear and records the number MicroClear gave it: the file is done
 * on Sila, with that reference. What customs decides on it (the duty, an inspection, the release) stays in MicroClear.
 */
export function recordFiled(st: State, a: Actor, shipId: string, typed: string, printout?: DocFile | null, d: { on?: string } = {}) {
  const s = ship(st, shipId);
  // the day customs registered it in its system, which the duties and the exchange rate are those of (GCC CCL Art. 13;
  // the amended Rules, Art. (1) first, para. 4): the broker gives it, as it may record the number days later (audit
  // R3-2-006); left out, today's. Never a day to come, nor one before the declaration was approved.
  const on = d.on ? kwDay(d.on) : undefined;
  need(!on || on <= kwDay(now()), "future", catalogued("refuse.future"));
  need(!on || !s.declaration.approvedAt || on >= kwDay(s.declaration.approvedAt), "before_approval", catalogued("refuse.registeredBeforeApproval"));
  // (typed on an Arabic keyboard, its digits as the customs system shows them: audit DAT-12)
  const number = latinDigits(typed);
  // (a ban published after the approval flags only, kept on the file with the filing: the owner, HLD-001)
  const flagged = needNone(fileBlockers(st, s, a, number));
  const no = number.trim().toUpperCase();
  s.declaration = { ...s.declaration, state: "filed", tempNo: no, filedAt: now(), registeredOn: on ?? kwDay(now()), ...keptRatesNow(st, s) };
  // MicroClear's printout, when the broker took the number from it: kept on the file as the declaration
  if (printout) {
    const doc = readDocument(s, "DECL", a.org, a.person, now(), { source: "member" });
    applyEntered(doc, { number: no } as Entered);
    doc.fingerprint = printout.sha256 ?? digest(`${printout.name}|${printout.size}|${doc.id}`); doc.file = printout;
    st.docs[doc.id] = doc;
    s.docs.push(doc.id);
    shareOwn(st, a, s, doc.id);
  }
  addEvent(s, now(), renderBi(msg("history.recordFiled.1", { no: { code: `${no}` } })), nameOf(st, a), "gov");
  goneAhead(st, s, a, "file", flagged);
  // (the importer, the broker and the post hear it from the act table: declaration.file)
  // MicroClear routes the declaration to each agency its lines name, which decides on it (S14–S15): the agencies the
  // file reached hear its number, to find it there
  tell(st, "declaration.filedForAgencies", { s, agencies: s.customs.agencies ?? [], no: `${no}` });
  audit(st, a, "broker", renderBi(msg("audit.recordFiled.1", { no: { code: `${no}` }, id: { code: `${s.id}` } })));
}

/**
 * Customs released the goods: the importer marks it, once its broker has filed the declaration in the customs system
 * and recorded its number (the owner, 5 December: never before the declaration is in customs' hands, audit PRC-01) and
 * the goods have arrived (the owner, 6 November: customs releases goods that are here), confirming the day and, where
 * it has it, customs' release reference. The file stays on both
 * desks until then, and its story ends on it. The release is customs' decision, in MicroClear; Sila records who
 * marked it and when.
 */
/** Released, a document good to add that served only the declaration and never came (the buyer's own insurance, for the
 * value) leaves the checklist: nothing is left to use it for, and no list, count or reminder asks for it after (run C9:
 * "Later, once the goods are loaded, around 14 Mar 2027" on a file released on 10 April). */
function servedOutLeave(s: Shipment) { s.checklist = s.checklist.filter((i) => !servedOut(i, s)); }
export function recordRelease(st: State, a: Actor, shipId: string, d: { on?: string; ref?: string } = {}) {
  const s = ship(st, shipId);
  // customs' release is its decision, recorded as made: a full ban standing on the goods is kept on the file with it (the
  // owner, HLD-001); the release waits on the approval, not on the filing's number (OD-08)
  const ban = banHolding(st, s);
  needSaid(releaseDue(st, a, s), "not_now", msg("refuse.releaseFiled"));
  need(hasArrived(s), "not_arrived", catalogued("refuse.notArrived"));
  const t = now(), ref = d.ref?.trim().toUpperCase();
  need(!d.on || kwDay(d.on) <= kwDay(t), "future", catalogued("refuse.future"));
  needSaid(onOrAfterFiling(s, d.on), "before_filing", msg("refuse.releaseBeforeFiling"));
  need(!ref || /^[A-Z0-9][A-Z0-9/.-]{2,39}$/.test(ref), "bad_ref", catalogued("refuse.badRef"));
  // (the day customs released them, as Kuwait's day: the screens send one; left out, today's, never the UTC moment that
  // reads as the day before between midnight and three in Kuwait, round 2 FB-102)
  s.declaration.release = { ...(ref ? { ref } : {}), on: d.on ?? kwDay(t), by: a.person, org: a.org, at: t, ...(st.orgs[a.org]?.kind === "customs" ? { customs: true as const } : {}) };
  servedOutLeave(s);
  const what = renderBi(msg("act.recordRelease.1", { ref: { code: ref ?? "" }, checked: { key: releaseByCustoms(s) ? "yes" : "no" } }));
  addEvent(s, t, what, nameOf(st, a), "gov");
  if (ban) goneAhead(st, s, a, "release", [flag("banned", ban.detail)]);
  // (the act whole in the title, the line customs' reference or the file: the line said the title again)
  // (the importer, the broker and the post hear it from the act table: release.record)
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.recordRelease.1", { id: { code: `${s.id}` } })));
}

/**
 * After the filing, what customs decided as MicroClear shows it, recorded on Sila by choice: the goods' physical
 * examination and its result, or their release with MicroClear's reference. An officer or the file's broker records
 * it, and the importer's side and customs read it on the file; the decision stays customs', in MicroClear (docs/adr/0028).
 */
export function recordAfterFiling(st: State, a: Actor, shipId: string, kind: "examination" | "release", d: { result?: "matches" | "differs"; note?: string; ref?: string; on?: string }) {
  const s = ship(st, shipId);
  need(canRecordAfterFiling(st, a, s), "not_yours", catalogued("refuse.notYours.24"));
  need(!d.on || kwDay(d.on) <= kwDay(now()), "future", catalogued("refuse.future"));
  need(onOrAfterFiling(s, d.on), "before_filing", catalogued("refuse.beforeFiling"));
  const t = now(), on = d.on ?? kwDay(t), who = { by: a.person, org: a.org, at: t };
  const note = d.note?.trim(), ref = d.ref && latinDigits(d.ref).trim().toUpperCase();
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  // what was recorded, and its head as the declarant's notice and the post's desk read it
  let whatMsg: Msg;
  if (kind === "examination") {
    need(d.result === "matches" || d.result === "differs", "no_result", catalogued("refuse.noResult"));
    need(d.result === "matches" || !!note, "no_note", catalogued("refuse.noNote"));
    s.declaration.examination = { result: d.result!, ...(note ? { note } : {}), on, ...who };
    whatMsg = d.result === "matches" ? msg("act.recordAfterFiling.matches") : msg("act.recordAfterFiling.1", { note: { code: `${note}` } });
  } else {
    need(!s.declaration.release, "not_now", catalogued("refuse.notNow.34"));
    need(/^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref ?? ""), "bad_number", catalogued("refuse.badNumber"));
    s.declaration.release = { ref: ref!, on, ...who, ...(st.orgs[a.org]?.kind === "customs" ? { customs: true as const } : {}) };
    servedOutLeave(s);
    whatMsg = msg("act.recordAfterFiling.2", { ref: { code: `${ref}` }, checked: { key: releaseByCustoms(s) ? "yes" : "no" } });
  }
  const what = renderBi(whatMsg), head = kind === "examination" ? msg("act.afterFiling.examined") : msg(releaseHead(s));
  addEvent(s, t, what, nameOf(st, a), "gov");
  tellDeclarant(st, s, a.org, msg("notice.saidOnFile", { what: { msg: head }, file: { code: s.id } }), what, kind === "examination" && d.result === "differs" ? "decision" : "update");
  // recorded by the broker: the post reads it on its desk, without an e-mail (the release in its own words: its own act)
  const toPost = kind === "release" ? msg("notice.recordRelease.2", { file: { code: `${ref}` } }) : whatMsg;
  if (a.org === s.broker && atCustoms(s)) tell(st, "post.toldRecorded", { s, head: kind === "release" ? msg("act.afterFiling.releaseRecorded") : head, what: toPost });
  audit(st, a, a.org === s.broker ? "broker" : "customs", renderBi(msg("audit.recordAfterFiling.1", { id: { code: `${s.id}` }, what: { msg: whatMsg } })), a.org === s.broker ? undefined : s.post);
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
  need(canRecordStep(st, a, s), "not_yours", catalogued("refuse.notYours.25"));
  const it = endingOf(st, s).find((x) => x.id === step);
  need(it && recordable(step), "no_such_step", catalogued("refuse.noSuchStep"));
  need(it!.state !== "done", "already_recorded", catalogued("refuse.alreadyRecorded"));
  // a body's decision or hold, from its notice: what it decided, in its own terms
  const decision = !!it!.says;
  need(!decision || it!.says!.some((x) => x.kind === d.kind), "no_kind", catalogued("refuse.noKind"));
  const ref = d.ref && latinDigits(d.ref).trim().toUpperCase(), note = d.note?.trim();
  need(step === "delivered" || /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref ?? ""), "bad_number", catalogued("refuse.badNumber.2"));
  need(!d.on || kwDay(d.on) <= kwDay(now()), "future", catalogued("refuse.future"));
  need(onOrAfterFiling(s, d.on), "before_filing", catalogued("refuse.beforeFiling"));
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  const t = now(), on = d.on ?? t;
  s.after = { ...s.after, [step]: { ...(ref ? { ref } : {}), on, by: a.person, org: a.org, at: t, ...(decision ? { kind: d.kind } : {}), ...(note ? { note } : {}) } };
  // the step as it now reads (a body's decision in its own terms: the Ministry of Health's release is to the warehouse)
  const done = endingOf(st, s).find((x) => x.id === step)?.done ?? it!.done;
  const whatMsg = msg("act.recordStep.1", { done: { text: done }, ref: { code: ref ? `${ref}` : "" } }), what = fragment(whatMsg);
  addEvent(s, t, what, nameOf(st, a), "gov");
  tellDeclarant(st, s, a.org, msg("notice.toldTaken.1", { what: { text: done }, file: { code: s.id } }), what, decision && d.kind !== "released" ? "decision" : "update");
  // customs releases on the bodies' decisions: the post reads a recorded one on its desk (a hold after the release is
  // the importer's business, not the post's)
  if (step.startsWith("decision:") && atCustoms(s)) tell(st, "post.toldRecorded", { s, head: done, what });
  audit(st, a, a.org === s.broker ? "broker" : "trade", renderBi(msg("audit.recordAfterFiling.1", { id: { code: `${s.id}` }, what: { msg: whatMsg } })));
  tellIfFree(st, s, wasFree);
}

/** The goods became free to sell with the last step: the importer and its broker hear it once. */
function tellIfFree(st: State, s: Shipment, wasFree: boolean) {
  if (wasFree || endingOf(st, s).find((x) => x.id === "free")?.state !== "done") return;
  addEvent(s, now(), renderBi(msg("history.recordStep.free")), SILA, "gov");
  tell(st, "file.free", { s });
}

/**
 * Sila made the set's PDF on the server, from the documents' own files: its fingerprint is kept with the set, once, so
 * the same PDF is served after and anyone can check a copy against it. Sila's own act, never a person's.
 */
export function recordSetPdf(st: State, _a: Actor | null, shipId: string, setId: string, pdf: { sha256: string; size: number; pages: number; parts?: PdfPart[] }): string {
  const set = (st.bankSets ?? []).find((x) => x.id === setId && x.shipment === shipId);
  need(set, "not_found", catalogued("refuse.notFound"));
  set.pdf ??= { ...pdf, at: now() };
  return set.pdf.sha256;
}

/**
 * Sila made the filing package for the file's current check report, on the server, from the documents as the broker
 * holds them: its fingerprint is kept on the declaration (a later report, after a change on the file, makes a new
 * one; the ledger keeps each). Sila's own act, never a person's.
 */
export function recordPackagePdf(st: State, _a: Actor | null, shipId: string, report: string, pdf: { sha256: string; size: number; pages: number; parts?: PdfPart[] }): string {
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
/**
 * A payment received through the payment gateway (the server's routes/pay.ts, once it has read the payment from the
 * gateway as paid): added to the company's balance, once per payment however often the gateway or the payer's return
 * reports it.
 */
export function toppedUp(st: State, _a: Actor | null, org: string, p: { ref: string; amount: number; method: "knet" | "card"; receipt?: string; by?: string }) {
  const o = st.orgs[org];
  need(o, "not_found", catalogued("refuse.notFound.2"));
  need(Number.isInteger(p.amount) && p.amount > 0, "bad_amount", catalogued("refuse.badAmount.3"));
  if (!topUp(st, org, p, now())) return;
  audit(st, { org, person: p.by ?? "" }, "trade", renderBi(msg("audit.toppedUp", { amount: { money: p.amount / 1000, fils: true }, ref: { code: p.ref } })));
  tell(st, "payment.received", { org, ...(p.by ? { person: p.by } : {}), amount: p.amount, balance: billingOf(st.orgs[org]).balance, ref: p.ref });
}

/**
 * A payment taken back (audit 228 KBS-02): a refund Sila made through the gateway, or a chargeback the payer's bank made,
 * recorded by Sila's staff with the gateway's reference (the server's scripts/payment-reversal.ts); a line with a negative
 * amount on the company's statement.
 */
export function paymentReversed(st: State, _a: Actor | null, org: string, p: { kind: "refund" | "chargeback"; payment: string; ref: string; amount: number; by?: string }) {
  need(st.orgs[org], "not_found", catalogued("refuse.notFound.2"));
  need(Number.isInteger(p.amount) && p.amount > 0, "bad_amount", catalogued("refuse.badAmount.3"));
  const r = reversePayment(st, org, p, now());
  need(r !== "no_payment", "not_found", catalogued("refuse.reverseNoPayment.1"));
  need(r !== "too_much", "bad_amount", catalogued("refuse.reverseTooMuch.1"));
  need(r !== "beyond_balance", "bad_amount", catalogued("refuse.refundBeyondBalance.1"));
  if (r !== "taken") return;
  audit(st, { org, person: p.by ?? "" }, "trade", renderBi(msg(p.kind === "refund" ? "audit.refunded" : "audit.chargedBack", { amount: { money: p.amount / 1000, fils: true }, ref: { code: p.ref }, payment: { code: p.payment } })));
}

export function opsAlert(st: State, _a: Actor | null, name: string, ok: boolean, detail: Bi) {
  const what = checkLabel(name);
  tell(st, "ops.alert", { ok, what, detail });
}

export function recordBrief(st: State, _a: Actor | null, post: string, month: string, figures: BriefFigures, pdf: { sha256: string; size: number; pages: number }): string {
  need(POSTS[post], "not_found", catalogued("refuse.notFound.3"));
  const id = briefId(post, month);
  st.briefs ??= [];
  if (st.briefs.some((x) => x.id === id)) return id;
  st.briefs.unshift({ id, post, month, at: now(), figures, pdf });
  const customs = Object.values(st.orgs).find((o) => o.kind === "customs");
  const where = POSTS[post].name;
  if (customs) tell(st, "brief.ready", { customs: customs.id, heads: Object.values(st.people).filter((p) => p.org === customs.id && isAdmin(p) && (!p.post || p.post === post)),
    month, where, files: figures.files, caught: figures.caught });
  return id;
}

/**
 * A document set for a bank, made on request: the documents picked (each at its current version), Sila's pre-check
 * against the credit's terms, and a reference the bank verifies the set by. The maker presents it through its bank,
 * outside Sila, and names that bank and the credit's or the collection's number there.
 */
export function makeBankSet(st: State, a: Actor, shipId: string, docs: string[], other?: { bank: string; ref: string }): string | undefined {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled"));
  need(throughBanks(s), "not_through_banks", catalogued("refuse.notThroughBanks"));
  need(s.payment !== "lc" || creditConfirmed(st, s), "no_credit", renderBi(msg("refuse.noCredit", { lc: { docType: "LC" } })));
  need(canMakeBankSet(st, s, a), "not_party", catalogued("refuse.notParty.2"));
  const allowed = new Set(bankSetDocs(st, s).map((d) => d.id).filter((d) => seesDoc(st, s, a.org, d)));
  const picked = [...new Set(docs)], pick = picked.filter((d) => allowed.has(d));
  need(pick.length, "no_documents", catalogued("refuse.noDocuments"));
  // (every document picked, or none: one replaced since the screen was opened, or not of a set, is said, never left out,
  // so a set the bank would refuse as incomplete isn't made; audit R3-4-003)
  need(pick.length === picked.length, "doc_changed", catalogued("refuse.docChanged"));
  // (the same documents again, while a set of them waits to be presented, are that set: audit R3-4-004)
  const same = (st.bankSets ?? []).find((x) => x.shipment === s.id && x.org === a.org && !x.replacedBy && !x.presentedAt && !x.to
    && x.docs.length === pick.length && pick.every((d) => x.docs.includes(d)));
  if (same) return same.id;
  const at = now();
  // a reference the bank verifies the set by, random enough that no one finds a set by guessing; never one another set has
  const id = bankSetId(st, s);
  const bank = other?.bank.trim(), ref = other?.ref.trim();
  (st.bankSets ??= []).push({ id, shipment: s.id, org: a.org, by: a.person, at, docs: pick, terms: setChecks(st, s, { docs: pick }), ...(bank ? { bank } : {}), ...(ref ? { ref } : {}) });
  const n = pick.length;
  addEvent(s, at, renderBi(msg("history.makeBankSet.1", { id: { code: `${id}` }, count: counted("document", n) })), nameOf(st, a), "banks");
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.makeBankSet.1", { id: { code: `${id}` }, id2: { code: `${s.id}` } })));
  return id;
}


export function answerQuestion(st: State, a: Actor, shipId: string, qid: string, text: Bi) {
  const s = ship(st, shipId);
  const q = s.customs.questions.find((x) => x.id === qid);
  need(q, "no_question", catalogued("refuse.noQuestion"));
  need(onImporterSide(s, a.org), "not_importer_side", catalogued("refuse.notImporterSide.3"));
  need(q.state === "open", "already_answered", catalogued("refuse.alreadyAnswered"));
  // (as on the screen and for a reply: no answer on a cancelled file; audit CR12-011)
  need(canAnswerQuestion(s), "cancelled", catalogued("refuse.cancelled.2"));
  need(text.en.trim(), "no_text", catalogued("refuse.noText.2"));
  q.state = "answered";
  // (answered again after the officer followed up: the answer joins the conversation, the first stays as given; manual
  // run E3, the importer's second answer replaced its first)
  if (q.answer || q.thread?.length) q.thread = [...(q.thread ?? []), { by: a.person, org: a.org, at: now(), text }];
  else q.answer = { text, by: a.person, at: now() };
  const it = s.checklist.find((i) => i.question === qid);
  if (it && isOpen(it)) s.checklist = s.checklist.filter((i) => i !== it); // answered in words: the extra item is no longer needed
  addEvent(s, now(), renderBi(msg("history.answerQuestion.1", { by: { org: q.org ?? CUSTOMS } }), { st }), nameOf(st, a), "gov");
  tellAsker(st, s, q, renderBi(msg("notice.answerQuestion.1", { id: { code: `${s.id}` }, text: { text: text } })));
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
  need(q, "no_question", catalogued("refuse.noQuestion"));
  // (said for what it is: the file was cancelled; audit CR10-007)
  need(!isCancelled(s), "cancelled", catalogued("refuse.cancelled.2"));
  need(canReplyQuestion(st, a, s, q), "not_in_conversation", catalogued("refuse.notInConversation"));
  need(text.en.trim(), "no_text", catalogued("refuse.noText.3"));
  const t = now(), trader = onImporterSide(s, a.org);
  // a document sent with the answer: one on the file the answering side sees, sent on to whoever asked (a release, as
  // the importer's side sends any document; the owner, 1 November)
  if (doc) need(trader && docsOn(s).includes(doc) && seesDoc(st, s, a.org, doc), "not_your_document", catalogued("refuse.notYourDocument"));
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
    tellAsker(st, s, q, renderBi(msg("notice.answerQuestion.1", { id: { code: `${s.id}` }, text: { text: text } })));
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
    tell(st, "question.asked", { s, by: q.org, text, again: true });
  }
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.replyQuestion.1", { id: { code: `${s.id}` } })), trader ? undefined : s.post);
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
    q.answer = { text: renderBi(msg("act.answerWith.1", { type: { docType: d.type } }), { st, s }), by: d.person, at: now(), doc: docId };
    if (it.state === "checked") it.reason = undefined;
    // (a document asked for and sent is no answered question: the document is in)
    tell(st, "question.answered", { s, q, body: renderBi(msg("notice.answerWith.1", { id: { code: `${s.id}` }, type: { docType: d.type } }), { st, s }), with: "document" });
  }
}

/** The officer who asked hears it was answered, by e-mail too: the one e-mail customs or an agency gets about a file. */
function tellAsker(st: State, s: Shipment, q: Question, body: Bi) {
  tell(st, "question.answered", { s, q, body });
}

// ------------------------------------------------------------------ customs

export function viewPack(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(customsSees(st, a, s), "not_sent", catalogued("refuse.notSent"));
  // (every opening in the audit log, repeats too: who, when and which file, for Sila's audit and the post head; the file's
  // own list keeps one line per officer's sitting, ten minutes; audit 228 KGV-01)
  audit(st, a, "customs", renderBi(msg("audit.viewPack.1", { id: { code: `${s.id}` } })), s.post);
  const last = s.customs.views[s.customs.views.length - 1];
  if (last && last.by === a.person && clock() - new Date(last.at).getTime() < 10 * 60_000) return;
  s.customs.views.push({ by: a.person, at: now() });
}

/**
 * The day's reminders, from Sila's daily round (run by the server once a day, Kuwait morning): whoever owes a document
 * on an open file that is overdue or due within two days hears of it, once a day per document: a supplier, forwarder
 * or agent by e-mail with its request link (the link lists them), anyone else in their workspace. The file records it.
 */
export function remindDue(st: State, _a: Actor, page?: string[], first = true) {
  // (a round in pages, server ops/round.ts: the companies are asked for their papers once, on the first; each page
  // reminds its own files only, never another loaded beside them, such as one carrying the same document number)
  if (first) { kybRound(st); papersRound(st); }
  const ours = page && new Set(page);
  const files = ours ? st.shipments.filter((s) => ours.has(s.id)) : st.shipments;
  const at = clock(), again = PERIODS.reminderGapHours * 3_600_000;
  // an accepted draft falling due (it runs past the declaration): the importer a week and a day ahead, until it has told
  // its bank to pay it; the collecting bank on the day, to record whether it was paid (URC 522 Art. 26(c)(iii))
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    const matures = maturityOf(set);
    if (!s || s.cancelled || s.bankSettled || s.payment !== "cad" || s.collection !== "da" || set.acts?.at(-1)?.kind !== "accepted" || !matures || !set.to) continue;
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    const left = Math.round((Date.parse(kwDay(matures)) - Date.parse(kwDay(new Date(at).toISOString()))) / DAY);
    const due = collectionDue(st, set), to = { ...set, to: set.to };
    if ((left === 7 || left === 1) && !set.atMaturity?.pay && st.orgs[s.importer]) {
      tell(st, "reminder.draftDue", { s, set: to, matures, due });
      set.remindedAt = now();
    } else if (left <= 0) {
      tell(st, "reminder.draftMatured", { s, set: to, matures });
      set.remindedAt = now();
    }
  }
  // a credit paying at maturity: the importer a week and a day ahead, to have the reimbursement ready; on the day, the
  // issuing bank's part ends once it released the documents (UCP 600 Art. 7(a); audit FL-05)
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    const matures = (set.acts ?? []).find((k) => k.kind === "complying" && !!k.maturity)?.maturity;
    if (!s || s.cancelled || s.bankSettled || s.payment !== "lc" || !matures || !set.to || set.to !== s.bank || set.replacedBy) continue;
    const left = Math.round((Date.parse(kwDay(matures)) - Date.parse(kwDay(new Date(at).toISOString()))) / DAY);
    if (left <= 0) { if ((set.acts ?? []).some((k) => k.kind === "released") || s.bankRelease) s.bankSettled = now(); continue; }
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    if ((left === 7 || left === 1) && st.orgs[s.importer]) { tell(st, "reminder.creditMatures", { s, set: { ...set, to: set.to }, matures }); set.remindedAt = now(); }
  }
  // a credit's originals on their way on paper: the seller, within the reminder window of the last day they must be at
  // the bank by, while the bank hasn't recorded them received and no delivery was entered (UCP 600 Art. 14(c), 29; the
  // owner, audit 228 KTF-06)
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    if (!s || s.cancelled || s.bankSettled || s.payment !== "lc" || eucp(st, s) || !set.to || set.to !== s.bank || set.replacedBy || set.declined || set.acts?.length || reachedOn(set) || !st.orgs[s.exporter]) continue;
    const by = presentBy(st, s);
    if (!by || kwDays(by, at) > PERIODS.reminderWindowDays || kwDay(by) < kwDay(new Date(at).toISOString())) continue;
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    tell(st, "reminder.originalsDue", { s, set: { ...set, to: set.to }, by });
    set.remindedAt = now();
  }
  // under an Islamic financing, the day the importer's promise to purchase stands until: the importer, within the
  // reminder window, while the bank hasn't passed the documents (the owner, audit 228 KTF-14)
  for (const s of files) {
    const by = promiseBy(s);
    if (!by || s.cancelled || bankReleaseOf(s) || bankSettledAt(s) || !st.orgs[s.importer]) continue;
    if (kwDays(by, at) > PERIODS.reminderWindowDays || kwDay(by) < kwDay(new Date(at).toISOString())) continue;
    if (s.financing!.promiseReminded && at - Date.parse(s.financing!.promiseReminded) < again) continue;
    tell(st, "reminder.financingPromise", { s, by });
    s.financing!.promiseReminded = now();
  }
  // a collection gone unpaid with no instruction from the seller: the seller a month and a week before the 60 days are
  // up, the bank on the day it may return the documents (URC 522 Art. 26(c)(iii))
  for (const set of st.bankSets ?? []) {
    const s = files.find((x) => x.id === set.shipment);
    const last = set.acts?.at(-1), free = returnFreeFrom(set);
    if (!s || s.cancelled || s.payment !== "cad" || !set.to || set.to !== s.bank || last?.kind !== "unpaid" || !free || unpaidInstruction(set) || ["return", "protest"].includes(s.collectionTerms?.onUnpaid ?? "")) continue;
    if (set.remindedAt && at - Date.parse(set.remindedAt) < again) continue;
    const left = kwDays(free, at), to = { ...set, to: set.to };
    if ((left === 30 || left === 7) && st.orgs[s.exporter]) {
      tell(st, "reminder.unpaidInstruct", { s, set: to, free });
      set.remindedAt = now();
    } else if (left === 0) {
      tell(st, "reminder.unpaidReturn", { s, set: to });
      set.remindedAt = now();
    }
  }
  for (const s of files) {
    if (isClosed(s)) continue;
    const owed = new Map<string, ChecklistItem[]>();
    for (const it of s.checklist) {
      // (due within the window by Kuwait's days, as the free time and the unpaid collection are counted: items due the
      // same day were reminded on different days by the hour each was stored at, audit R3-V-001)
      if (!isOpen(it) || !it.owner || !st.orgs[it.owner] || !it.dueAt || kwDays(it.dueAt, at) > PERIODS.reminderWindowDays) continue;
      if (it.remindedAt && at - Date.parse(it.remindedAt) < again) continue;
      // the delivery order is issued once the goods have arrived: no reminder before
      if (it.type === "DO" && !arrivalCome(s.eta, now())) continue;
      // under a credit still to count, the supplier owes only its proforma; paid in advance, what comes before the order
      if (heldBack(st, s, it)) continue;
      owed.set(it.owner, [...(owed.get(it.owner) ?? []), it]);
    }
    for (const [org, items] of owed) {
      // the deal's and the banks' papers are the sale's: the reminder for them is kept with the banks' steps
      const sale = items.filter((i) => BANK_DOCS.includes(i.type) || i.type === "PROFORMA" || i.addedBy === "credit");
      const rest = items.filter((i) => !sale.includes(i));
      const late = items.filter((i) => !!i.dueAt && kwDay(i.dueAt) < kwDay(at)).length;
      if (byLink(st, org)) {
        // the open request carries them, so the link shows what is due
        requestOf(st, s, org, s.importer, items.map((i) => i.key)).reminded = now();
      }
      // (by the documents' full names, the goods said once: the e-mail's own lines name the file and its goods; manual run 1,
      // round 2: R1-F2)
      tell(st, "reminder.documentsDue", { s, org, items, late });
      for (const it of items) it.remindedAt = now();
      for (const [its, audience] of [[rest, undefined], [sale, "banks"]] as const) {
        const ns = itemsNamed(s, its, "short");
        if (ns.length) addEvent(s, now(), renderBi(msg("history.remindDue.1", { org: { org }, items: { list: ns.map((n) => ({ text: n, noun: true as const })), join: "bare" } }), { st }), SILA, audience);
      }
    }
  }
  // the carrier's free time running out on goods not released yet: the importer and its broker three days ahead and the
  // day before, since every day after it costs demurrage and storage (the owner, 11 December: "Yes"). Once released the
  // goods are the importer's to collect, which Sila doesn't see
  for (const s of files) {
    // (through the declaration to the release: demurrage runs in that window too, audit R3-4-007)
    if (s.cancelled || !s.freeUntil || isReleased(s) || !st.orgs[s.importer]) continue;
    // (once in each band, whatever day the round first finds the file in it: a delivery order coming with two days left,
    // or on the last day, is warned too; audit 4 FD-06)
    const left = kwDays(s.freeUntil, at), band = left < 0 ? "" : left <= 1 ? "last" : left <= 3 ? "soon" : "", key = `${kwDay(s.freeUntil)}:${band}`;
    if (!band || s.freeWarned === key) continue;
    tell(st, "reminder.freeTime", { s, until: s.freeUntil });
    s.freeWarned = key;
  }
  // a land declaration filed ahead of goods not in yet: its importer and broker a few days before the window the customs
  // system may cancel it after ends, and once it has passed; a reminder, never a hold (audit 228 KWF-09)
  for (const s of files) {
    const lapse = landFilingLapse(s, at);
    if (!lapse || !st.orgs[s.importer]) continue;
    const left = kwDays(lapse, at), band = left < 0 ? "past" : left <= PERIODS.landFilingRemindDays ? "soon" : "", key = `${kwDay(lapse)}:${band}`;
    if (!band || s.lapseWarned === key) continue;
    tell(st, "reminder.landLapse", { s, on: lapse, past: band === "past" });
    s.lapseWarned = key;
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
    if (!working(p) || !p.email || p.daily === false || !st.orgs[p.org] || byLink(st, p.org) || (st.orgs[p.org].kind === "agency" && !deskOpen(authority(st.orgs[p.org])))) continue;
    const ws = wsOf(st, p.org);
    // (a company's files are its people's own in a trading company and a brokerage; customs and the agencies work as one desk)
    const own = (s: Shipment | undefined) => !s || !(ws === "trade" || ws === "broker") || ownFile(st, s, p);
    // (the last three days' news, as the server reads it for the day's e-mail: core/slice.ts digests; older news went in
    // an earlier day's)
    // (news still open: not read, not e-mailed already, and nobody at the company acted on its file since, as the file's
    // history has it (the owner, 22 December: the e-mail lists what is still open; SIM-S3-019); Sila's application notices
    // stand for the queue, said below as what waits there now)
    const dealt = (n: Notice) => { const f = noticeFile(st, n); return !!f && f.events.some((e) => e.by === p.org && e.at > n.at); };
    const fresh = st.notices.filter((n) => n.org === p.org && n.ws === ws && !n.read && !n.mailed && !n.desk && !dealt(n) && !(ws === "admin" && (n.href.startsWith("/admin/verifications/") || n.href.startsWith("/admin/monitoring/"))) && (!p.digestAt || n.at > p.digestAt) && Date.parse(n.at) > day - DIGEST_DAYS * 86_400_000
      && (n.person ? n.person === p.id : own(noticeFile(st, n))) && (!n.post || !p.post || n.post === p.post));
    // (the same news twice, a check run again with the same finding, says it once)
    const said = new Set<string>();
    // (a title that names the file already, over the file's own line: the line gives only the goods, never the number
    // twice; SIM-S1-201)
    const lineOf = (n: Notice) => { const f = noticeFile(st, n); return f && n.title.en.includes(f.id) && n.body.en === fileLine(f).en ? f.goods : n.body; };
    const news = fresh.map((n) => fragment(msg("check.place.same", { doc: { text: n.title }, here: { text: lineOf(n) } }))).filter((x) => !said.has(x.en) && !!said.add(x.en));
    // what is the person's to do today, first: their company's documents due today or overdue on their own files, then
    // their goods arriving today
    // (once a day: a second round the same day tells only what is new since)
    const due: Bi[] = [];
    if ((ws === "trade" || ws === "broker") && (!p.digestAt || kwDay(p.digestAt) < today)) {
      const files = st.shipments.filter((s) => !s.cancelled && !isDeclared(s) && partiesOf(s).includes(p.org) && own(s));
      // (what a reminder e-mailed today is left out: one e-mail a day on the same items; audit RUN-006)
      const owed = files.flatMap((s) => s.checklist.filter((i) => rowSender(s, i) === p.org && isOpen(i) && !!i.dueAt && kwDay(i.dueAt) <= today && isActionable(i, s, day) && !heldBack(st, s, i)
        && !(i.remindedAt && kwDay(i.remindedAt) === today)).map((i) => ({ s, i })))
        .sort((x, y) => x.i.dueAt!.localeCompare(y.i.dueAt!));
      for (const { s, i } of owed) due.push(kwDay(i.dueAt!) < today
        ? fragment(fileTitled(s, msg("title.sendDigests.1", { dueAt: { date: i.dueAt }, label: { name: i.label } })))
        : fragment(fileTitled(s, msg("title.sendDigests.2", { label: { name: i.label } }))));
      // what the file's checks leave the company to settle (open.ts flagsOnFile): a decision the importer's step asks too
      // (the importer's own licence to renew, in its own step's words, never "the importer … renews it" to the importer
      // itself; SIM-S1-203)
      for (const s of files) for (const f of flagsFor(st, s, p.org)) if (!f.holds) due.push(fileTitle(s, f.check.key === CHECK.licence && s.importer === p.org ? renderBi(msg("account.renewPaperWords.1", { doc: { docType: "IL" } })) : flagTitle(f)));
      for (const s of files.filter((x) => !!x.eta && kwDay(x.eta) === today && (x.importer === p.org || x.broker === p.org)))
        due.push(renderBi(msg("act.sendDigests.2", { id: { code: `${s.id}` }, goods: { text: s.goods } })));
      // the agent at arrival: its delivery order is due as the goods arrive, declared or not (the owner, 24 December;
      // audit R3-1-012)
      for (const s of st.shipments.filter((x) => !x.cancelled && x.agent === p.org && x.importer !== p.org && !!x.eta && kwDay(x.eta) === today && own(x)
        && x.checklist.some((i) => i.type === "DO" && isOpen(i))))
        due.push(renderBi(msg("act.sendDigests.agentDue", { order: { docType: "DO" }, id: { code: `${s.id}` }, goods: { text: s.goods } })));
    }
    const lines = [...due.slice(0, 10), ...(due.length > 10 ? [fragment(msg("act.sendDigests.3", { length: { n: due.length - 10 } }))] : []), ...news.slice(0, 12)];
    if (news.length > 12) lines.push(fragment(msg("act.sendDigests.4", { length: { n: news.length - 12 } })));
    // the count says how many things are new, the ones counted in "and N more" too
    let count = news.length;
    // Sila's reviewers: the applications waiting for a decision now, whatever their notices said (once a day, as what is
    // due is)
    if (ws === "admin" && (!p.digestAt || kwDay(p.digestAt) < today)) { const n = st.verifications.filter((v) => v.state === "pending_review" && applicationComplete(st, v)).length;
      if (n) { lines.unshift(renderBi(msg("act.sendDigests.toReview", { n: { n } }))); count++; }
      // and Screening's: what waits for a decision there now, as the overview counts it (its news, decided or not, left
      // out above: SIM-S3-202)
      const m = Object.values(st.orgs).reduce((k, o) => k + alertsOf(o).filter((x) => x.state === "open").length + openFindings(o).length, 0);
      if (m) { lines.unshift(renderBi(msg("admin.screeningToDecide", { n: { n: m } }))); count++; } }
    if (ws === "customs" && p.digest) {
      // each post's files arriving within the notice its head set (a post that set none has no such line); an officer
      // at the pre-arrival desk (no post) gets every post's
      const notice = (post: string) => postNotice(st, post) ?? 0;
      const coming = (post: string) => st.shipments.filter((s) => s.post === post && !s.cancelled && atCustoms(s) && !!s.eta && kwDays(s.eta, day) >= 0 && kwDays(s.eta, day) <= notice(post)).length;
      for (const post of (p.post ? [p.post] : Object.keys(POSTS)).reverse()) {
        const n = notice(post) ? coming(post) : 0;
        if (n) { lines.unshift(renderBi(msg("act.arrivingAt", { files: { text: countOf("file", n) }, post: { text: POSTS[post]?.name ?? b(post, post) }, days: { text: { en: countOf("day", notice(post)).en, ar: countOf("day", notice(post), "of").ar } } }))); count++; }
      }
    }
    if (!lines.length) continue;
    // what is due leads the subject too, where there is any
    const subject = !due.length ? renderBi(msg("act.sendDigests.5", { count: { n: count } }))
      : count ? renderBi(msg("act.sendDigests.6", { length: { n: due.length }, count: { n: count } }))
      : renderBi(msg("act.sendDigests.7", { length: { n: due.length } }));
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
  need(headsPost(st, a, post), "not_head", catalogued("refuse.notHead.2"));
  // the notice is the head's to set, or to clear (0); nothing else is kept on the post
  st.posts[post] = c.notice ? { notice: c.notice, noticeBy: { at: now(), by: a.person } } : {};
  // the post's open files keep to it: what is due before arrival falls due by its day (OD-74)
  for (const s of st.shipments) {
    if (s.post !== post || s.cancelled || isDeclared(s)) continue;
    if (c.notice) s.postNotice = c.notice; else delete s.postNotice;
    redue(st, s);
    applyCredit(st, s);
  }
}

/** Agencies only view on Sila unless they act there (env.ts), in the preview too: an act of theirs is refused, with
 * where it is made. */
function viewOnly(st: State, a: Actor) {
  if (st.orgs[a.org]?.kind !== "agency" || deskActs(authority(st.orgs[a.org]))) return;
  need(false, "view_only", catalogued("refuse.viewOnly"));
}


export function markReviewed(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(customsSees(st, a, s), "not_sent", catalogued("refuse.notSent"));
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled.3"));
  if (s.customs.reviewed) return;
  // (the screen's rule: a review before arrival, never after it or the approval; audit CR8-003)
  need(canReview(s), "too_late", catalogued("refuse.tooLate"));
  s.customs.reviewed = { by: a.person, at: now() };
  addEvent(s, now(), renderBi(msg("history.markReviewed")), { ...catalogued("actions.t49"), org: a.org }, "gov");
  // (the act whole in the title, the line the file: the line said the title again)
  // (the importer and the broker hear it from the act table: customs.review)
  audit(st, a, "customs", renderBi(msg("audit.markReviewed.1", { id: { code: `${s.id}` } })), s.post);
}

/** The officer who marked the file reviewed takes the mark back the same day: the file is to review again on the desk; its history keeps both. */
export function undoReview(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(canUndoReview(s, a), "not_yours", catalogued("refuse.notYours.26"));
  delete s.customs.reviewed;
  addEvent(s, now(), renderBi(msg("history.undoReview")), { ...catalogued("actions.t49"), org: a.org }, "gov");
  // (those told it was reviewed are told it no longer is, on the desk alone as the mark was: round 2 FD-112)
  tellDeclarant(st, s, a.org, msg("notice.reviewUndone.1", { file: { code: s.id } }), msg("notice.reviewUndone.2"));
  audit(st, a, "customs", renderBi(msg("audit.undoReview.1", { id: { code: `${s.id}` } })), s.post);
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
  need(customsSees(st, a, s) || agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible"));
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled")); // (customs and the agencies ask on the declaration too)
  need(text.en.trim(), "no_text", catalogued("refuse.noText.4"));
  const agency = st.orgs[a.org]?.kind === "agency" ? st.orgs[a.org] : undefined;
  const who = agency?.short ?? catalogued("actions.t49");
  s.customs.questions.push({ id: uid("Q"), by: a.person, ...(agency ? { org: agency.id } : {}), at: now(), text, state: "open" });
  // a question in words is answered in words, in the file's conversation with the officer
  addEvent(s, now(), renderBi(msg("history.askQuestion.1", { who: { org: agency?.id ?? CUSTOMS }, text: { text } }), { st }), who, "gov");
  tell(st, "question.asked", { s, by: agency?.id, text });
  audit(st, a, agency ? "agency" : "customs", renderBi(msg("audit.askQuestion.1", { id: { code: `${s.id}` } })), s.post);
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
  need(customsSees(st, a, s) || agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible"));
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled")); // (customs and the agencies ask on the declaration too)
  need(asks.length && asks.every((x) => x.text.en.trim()), "no_text", catalogued("refuse.noText.5"));
  need(!answerBy || kwDay(answerBy) >= kwDay(now()), "bad_day", catalogued("refuse.badDay.7"));
  const agency = st.orgs[a.org]?.kind === "agency" ? st.orgs[a.org] : undefined;
  const who = agency?.short ?? catalogued("actions.t49");
  const by = { org: agency?.id ?? "", or: msg("part.customs") };
  // (an ask still open from the same body, for the same document in the same words, is that ask: given again it puts
  // nothing on the checklist a second time, audit R3-4-004)
  const asked = (type: DocType, text: Bi) => s.customs.questions.some((q) => q.state === "open" && q.type === type && (q.org ?? "") === (agency?.id ?? "")
    && q.text.en.trim() === text.en.trim() && s.checklist.some((i) => i.question === q.id && isOpen(i)));
  const fresh = asks.filter((x) => !asked(x.type, x.text));
  if (!fresh.length) return;
  const items = fresh.map(({ type, text }) => {
    const qid = uid("Q");
    s.customs.questions.push({ id: qid, by: a.person, ...(agency ? { org: agency.id } : {}), at: now(), text, type, ...(answerBy ? { answerBy } : {}), state: "open" });
    // the request is the importer's to answer, as it decides (the supplier's document, or another way: an inspection in
    // Kuwait): its broker's own document stays the broker's; another party's (the supplier's, or one issued in the
    // exporting country) waits with the importer to pass on
    const base = s.checklist.find((i) => i.type === type && !i.question);
    const issuer = base?.owner ?? (FROM_ABROAD.includes(type) ? s.exporter : undefined);
    const owner = issuer && onImporterSide(s, issuer) ? issuer : s.importer;
    const label = base?.doc ? againName(type)
      : renderBi(msg("act.askDocuments.1", { type: { docType: type }, by }), { st, s });
    const item: ChecklistItem = {
      key: `Q-${qid}`, type, label,
      owner, due: "before_arrival", ...(answerBy ? { dueAt: answerBy } : {}), state: "to_submit", addedBy: "customs", reason: text, question: qid,
      ...(issuer && !onImporterSide(s, issuer) ? { from: issuer } : {}) };
    s.checklist.push(item);
    addEvent(s, now(), renderBi(msg("history.askDocuments.1", { who: { org: agency?.id ?? CUSTOMS }, owner: { org: owner }, label: { name: label }, text: { text } }), { st }), who, "gov");
    return item;
  });
  // one line per document (the notice and the e-mail end each with a full stop)
  const bare = (x: string) => x.trim().replace(/[.。]+$/, "");
  // (each document by its name: its row's label adds who asked, which the notice says already; manual run E3, "Kuwait
  // General Administration of Customs asks for the sales contract, asked by customs")
  const named = (it: ChecklistItem): Bi => (s.checklist.some((i) => i.type === it.type && !i.question && !!i.doc) ? againName(it.type) : docOn(s, it.type));
  const line = (it: ChecklistItem): Bi => renderBi(msg("line.docSays", { doc: { name: named(it) }, said: { text: { en: bare(it.reason!.en), ar: bare(it.reason!.ar) } } }));
  const what = (its: ChecklistItem[]): Msg => (its.length === 1 ? msg("plan.owed.docs", { docs: { list: [{ name: named(its[0]) }] } }) : counted("document", its.length, "obj").msg);
  // the importer and its broker, only: what was asked and by when; the supplier hears once the importer passes it on
  const issuers = [...new Set(items.map((i) => i.from).filter((x): x is string => !!x))];
  tell(st, "customs.documentsAsked", { s, full: agency?.id ?? CUSTOMS, what: what(items), answerBy, issuers, one: items.length === 1, lines: items.map(line) });
  audit(st, a, agency ? "agency" : "customs", renderBi(msg("audit.askDocuments.1", { items: { list: items.map((i) => ({ text: i.label, noun: true as const })) }, id: { code: `${s.id}` } })), s.post);
}

/**
 * The importer's side passes on what customs or an agency asked for to whoever issues it (the supplier abroad): one
 * message to each, with what was asked, by whom and why, and its request link where it works from one.
 */
export function passOn(st: State, a: Actor, shipId: string, keys: string[]) {
  const s = ship(st, shipId);
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled")); // (customs and the agencies ask on the declaration too)
  const items = keys.map((k) => s.checklist.find((i) => i.key === k));
  need(items.length && items.every((i) => i && canPassOn(s, a, i)), "not_passable", catalogued("refuse.notPassable"));
  const bare = (x: string) => x.trim().replace(/[.。]+$/, "");
  for (const to of [...new Set(items.map((i) => i!.from!))]) {
    const theirs = items.filter((i): i is ChecklistItem => i?.from === to);
    for (const it of theirs) { it.owner = to; delete it.from; }
    askOwner(st, s, to, theirs.map((i) => i.key), a.org);
    // who asked, in full: a supplier abroad doesn't know the initials
    const askers = [...new Set(theirs.map((i) => s.customs.questions.find((q) => q.id === i.question)?.org ?? CUSTOMS))];
    const what = theirs.length === 1 ? msg("plan.owed.docs", { docs: { list: [{ name: theirs[0].label }] } }) : counted("document", theirs.length, "obj").msg;
    const due = theirs.map((i) => i.dueAt).filter((x): x is string => !!x).sort()[0];
    tell(st, "question.passedOn", { s, to, what, askers, due,
      lines: theirs.map((i) => renderBi(msg("line.docSays", { doc: { name: i.label }, said: { text: { en: bare(i.reason?.en ?? ""), ar: bare(i.reason?.ar ?? "") } } }))) });
    addEvent(s, now(), renderBi(msg("history.passOn.1", { actor: { org: a.org, role: true }, to: { org: to }, theirs: { list: theirs.map((i) => ({ text: i.label, noun: true as const })) } }), { st, s }), nameOf(st, a));
  }
}

/**
 * The importer's side says the goods aren't insured, where the terms leave the insurance to the buyer (decision 19):
 * customs adds nothing for it, and the insurance certificate stays only good to add (FA-03: unanswered was read as "no").
 */
export function declineInsurance(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(onImporterSide(s, a.org), "not_importer_side", catalogued("refuse.notImporterSide.4"));
  need(canDeclineInsurance(st, s, a), "insurance_answered", catalogued("refuse.insuranceAnswered"));
  s.insured = false;
  addEvent(s, now(), renderBi(msg("history.declineInsurance", { actor: { org: a.org, role: true } }), { st, s }), nameOf(st, a));
}

/**
 * The importer's side asks for a document no rule requires that helps the goods through (goodToAdd): it goes on the
 * file, and to whoever issues it, with what it gets the importer.
 */
export function askOptional(st: State, a: Actor, shipId: string, ruleId: string) {
  const s = ship(st, shipId);
  stillOpen(s);
  need(onImporterSide(s, a.org), "not_importer_side", catalogued("refuse.notImporterSide.4"));
  const r = goodToAdd(st, s).find((x) => x.id === ruleId);
  need(r, "not_optional", catalogued("refuse.notOptional"));
  s.asked = [...(s.asked ?? []), r.id];
  // (its own insurance added: it insured the goods, and the premium is part of the value; decision 19)
  if (r.id === BUYER_INSURANCE) s.insured = true;
  const it = itemFor(r, s, tariffLines(s.lines));
  // (asked now: not due before, though the file's other documents may be late)
  owedFrom(it, now());
  s.checklist.push(it);
  // (with several suppliers, each whose goods call for it sends its own, for its own goods: a KUCAS technical inspection
  // report is issued for one shipment invoice, after an inspection at the exporter's; goodsSender)
  const each = [it, ...goodsSender(st, s, [it]).filter((x) => x !== it)];
  for (const x of each) owedFrom(x, now());
  // (its own document, the importer's insurance certificate, or one it sends as the file's sender: it adds it)
  for (const x of each) addEvent(s, now(), x.owner === a.org || rowSender(s, x) === a.org ? renderBi(msg("history.askOptional.1", { actor: { org: a.org, role: true }, label: { row: x.key } }), { st, s })
    : renderBi(msg("history.askDocument.asked", { by: { org: a.org, role: true }, them: { org: x.owner }, label: { row: x.key } }), { st, s }), nameOf(st, a));
  // (what the seller makes for the shipment waits, like its other documents, for the deal, the credit or the payment
  // in advance: it is asked with them then)
  for (const x of each) {
    // (nor asked of the importer's side, whoever sends it: a row of a supplier named without its e-mail is its opener's)
    if (onImporterSide(s, x.owner) || onImporterSide(s, rowSender(s, x)) || heldBack(st, s, x)) continue;
    askOwner(st, s, x.owner, [x.key], a.org);
    tell(st, "rule.optionalAsked", { s, to: x.owner, label: x.label, key: x.key, note: ruleNote(r, s, st) });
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
  need(canAskDocument(st, s, a), "not_on_file", catalogued("policy.ask.onFileOnly"));
  // a company that holds a document for the shipment and isn't on the file yet (an inspection company, an insurer, the
  // airline's cargo agent before it is named): asked by its name and e-mail, it is on the file through what it is asked
  // and sees only what it sends and what is sent to it (the owner, 31 October: any party related to the shipment)
  const email = typeof to === "string" ? "" : to.email.trim().toLowerCase();
  need(typeof to === "string" || (!!to.name.trim() && ONE_EMAIL.test(email)), "no_company", catalogued("refuse.noCompany.4"));
  const named = name.trim().slice(0, 80);
  // (as "Request a document" offers it, policy.ts askRefusal; a company named by its e-mail joins the file by it, one on
  // the file already by that e-mail asked as itself, and nothing is recorded of a company new to Sila before the checks)
  const onFile = typeof to === "string" ? to : fileParties(s).find((o) => st.orgs[o]?.email.trim().toLowerCase() === email);
  const no = askRefusal(st, s, a, type, onFile, named, typeof to !== "string");
  need(!no, no?.code ?? "", no ?? { en: "", ar: "" });
  const from = onFile ?? inviteOrg(st, a, (to as NewParty).name.trim().slice(0, 200), (to as NewParty).country, email, null);
  // (the name as typed, its first letter a capital: "Inspection report", whoever typed "inspection report")
  const label = named ? b(upperFirst(named), upperFirst(named)) : { ...docOn(s, type) };
  // a document the asker owes on the file itself, asked of the company that issues it (the importer's own insurance
  // certificate, of its insurer): that row passes to it, never a second one beside it left for the asker to send; run C9
  const insurance = (t: DocType) => t === "INSCERT" || t === "INSPOL";
  const own = !named && from !== a.org ? s.checklist.find((i) => i.owner === a.org && !isAsk(i) && stillToCome(i) && (i.type === type || (insurance(i.type) && insurance(type)))) : undefined;
  if (own) {
    own.owner = from;
    owedFrom(own, now());
    addEvent(s, now(), renderBi(msg("history.askDocument.asked", { by: { org: a.org, role: true }, them: { org: from }, label: { row: own.key } }), { st, s }), nameOf(st, a));
    audit(st, a, wsOf(st, a.org), renderBi(msg("audit.askDocument.1", { them: { org: from }, label: { row: own.key }, id: { code: `${s.id}` } }), { st, s }));
    if (!heldBack(st, s, own)) { askOwner(st, s, from, [own.key], a.org); tell(st, "document.askedBy", { s, to: from, by: a.org, label: own.label, key: own.key }); }
    return;
  }
  addAsked(st, s, a, type, from, label);
}
/** A document asked on the file of `from`, by its name: on the checklist, in the history, and asked of it (unless it is
 * the asker's own, or held for the deal, the credit or the payment). */
function addAsked(st: State, s: Shipment, a: Actor, type: DocType, from: string, label: Bi) {
  const it: ChecklistItem = { key: `A-${uid("K")}`, type, label, owner: from, due: "before_arrival", state: "to_submit", addedBy: "asked", asker: a.org, askedAt: now() };
  s.checklist.push(it);
  addEvent(s, now(), renderBi(msg("history.askDocument.asked", { by: { org: a.org, role: true }, them: { org: from }, label: { row: it.key } }), { st, s }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.askDocument.1", { them: { org: from }, label: { row: it.key }, id: { code: `${s.id}` } }), { st, s }));
  // (what the seller makes for the shipment waits, like its other documents, for the deal, the credit or the payment in
  // advance: it is asked with them then)
  if (heldBack(st, s, it) || from === a.org) return;
  askOwner(st, s, from, [it.key], a.org);
  // (the document by the name its asker gave it, and nothing else: the file and its goods are the e-mail's own box,
  // each party's own goods as it sees them; manual run 1 of round 2, D895)
  tell(st, "document.askedBy", { s, to: from, by: a.org, label, key: it.key });
}

/**
 * Whoever asked for a document opens what was sent for it. Until it does, its step leads with what came in for it; once
 * it has, the step moves on (the owner, 1 November: nothing on the screen said it had come). A read, recorded quietly.
 */
export function openAsked(st: State, a: Actor, shipId: string, key: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  if (it?.opened && it.asker === a.org) return;
  need(canOpenAsked(st, s, a, key), "not_yours", catalogued("refuse.notYours.27"));
  it!.opened = { by: a.person, at: now() };
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.openAsked.1", { label: { row: it!.key }, id: { code: `${s.id}` } }), { s }));
}

/**
 * A document a party asked for, shared with other companies on the file (the owner, 31 October): by its sender, as it
 * sends it or after, or by its asker once it is in (policy.ts shareTargets). They see it as the two of them do, and each
 * hears of it once it is in; nobody is sent it otherwise.
 */
export function shareAsk(st: State, a: Actor, shipId: string, key: string, to: string[]) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && isAsk(it), "not_found", catalogued("refuse.notFound.4"));
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled.4"));
  need(canShareAsk(it, a), "not_yours", catalogued("refuse.notYours.28"));
  const targets = shareTargets(st, s, a, it), chosen = [...new Set(to)];
  need(chosen.length > 0 && chosen.every((o) => targets.includes(o)), "not_on_file", catalogued("refuse.notOnFile.5"));
  it.sharedWith = [...(it.sharedWith ?? []), ...chosen];
  addEvent(s, now(), renderBi(msg("history.shareAsk.1", { actor: { org: a.org, role: true }, label: { row: it.key }, names: { list: chosen.map((o) => ({ org: o })), join: "and" } }), { st, s }), nameOf(st, a));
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
  need(!s.cancelled, "cancelled", catalogued("refuse.cancelled.4"));
  const d = st.docs[docId];
  need(d && docsOn(s).includes(docId), "not_found", catalogued("refuse.notFound.5"));
  need(canSendDoc(st, s, a, docId), "not_yours", catalogued("refuse.notYours.29"));
  // (the choice offers those that don't see it yet, as the sender's view tells; one that saw it already is sent it all the same)
  const targets = sendRecipients(st, s, a, docId), chosen = [...new Set(to)];
  need(chosen.length > 0 && chosen.every((o) => targets.includes(o)), "not_on_file", catalogued("refuse.notOnFile.6"));
  const key = s.checklist.find((i) => i.doc === docId)?.key, t = now();
  for (const o of chosen) (s.sent ??= []).push({ doc: docId, ...(key ? { key } : {}), to: o, org: a.org, by: a.person, at: t });
  const what = docAs(s, d), no = d.number?.trim() ? ` ${d.number.trim()}` : "", names = { list: chosen.map((o) => ({ org: o })), join: "and" as const };
  addEvent(s, t, renderBi(msg("history.sendDoc.1", { from: { org: a.org, role: true }, what: { name: what }, no: { code: no }, names }), { st, s }), nameOf(st, a), BANK_PAPERS.includes(d.type) ? "banks" : undefined);
  tell(st, "document.sentTo", { s, to: chosen, by: a.org, what, no: `${no}` });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.sendDoc.1", { what: { name: what }, no: { code: `${no}` }, id: { code: `${s.id}` }, names }), { st }));
}
/** Each company a document asked for was shared with hears it is in, from whoever shared it or sent it. */
function tellShared(st: State, s: Shipment, byOrg: string, it: ChecklistItem, to: string[]) {
  tell(st, "document.sharedIn", { s, by: byOrg, label: it.label, to });
}

/** Whoever asked for a document beyond the law's withdraws the ask while nothing was sent for it. */
export function withdrawAsk(st: State, a: Actor, shipId: string, key: string) {
  const s = ship(st, shipId);
  const it = s.checklist.find((i) => i.key === key);
  need(it && canWithdrawAsk(it, a), "not_yours", catalogued("refuse.notYours.30"));
  s.checklist = s.checklist.filter((i) => i !== it);
  for (const r of st.requests) if (r.shipment === s.id && r.keys.includes(key)) { r.keys = r.keys.filter((k) => k !== key); if (!r.keys.length && r.state === "open" && r.to !== s.importer) r.state = "done"; }
  addEvent(s, now(), renderBi(msg("history.withdrawAsk.1", { actor: { org: a.org, role: true }, label: { name: it.label } }), { st, s }), nameOf(st, a));
  // the invoice's own reason may still call for it (Customs Instruction 43/2024: a certificate of origin where the
  // invoice doesn't give each line's origin, a packing list where it doesn't give each line's packages and weights):
  // asked again for that reason, its sender told why, in place of hearing it is no longer asked
  const again = it.type === "COO" || it.type === "PL" ? applyInvoice(st, s).added.some((x) => x.type === it.type && x.owner === it.owner) : false;
  if (!again) tell(st, "ask.withdrawn", { s, to: it.owner, by: a.org, label: it.label });
}

// ------------------------------------------------------------------ agencies

/** What an agency does on a file concerns the importer and its broker (not the supplier abroad). */
function tellImporter(st: State, s: Shipment, title: Words, body: Words, mail?: Exclude<MailKind, "documents_asked">) {
  tell(st, "agencyAct.told", { s, title, body, mail });
}

const sideOf = (s: Shipment, org: string) => {
  s.agencies = s.agencies ?? {};
  return (s.agencies[org] = s.agencies[org] ?? { views: [] });
};

/** An agency officer opens a file: kept on the file, as customs' views are. */
export function viewAgencyFile(st: State, a: Actor, shipId: string) {
  const s = ship(st, shipId);
  need(agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible.2"));
  const side = sideOf(s, a.org);
  // (every opening in the audit log, repeats too, as customs'; audit 228 KGV-01)
  audit(st, a, "agency", renderBi(msg("audit.viewAgencyFile.1", { id: { code: `${s.id}` } })));
  const last = side.views[side.views.length - 1];
  if (last && last.by === a.person && clock() - new Date(last.at).getTime() < 10 * 60_000) return;
  side.views.push({ by: a.person, at: now() });
}

/** An agency's step on its desk: its own alone, unless its work is shared (env.ts sideShared), then under its name for
 * everyone who reads the government side. */
const deskActor = (o: Org): Bi & { org?: string } => (sideShared(authority(o)) ? o.short : { ...o.short, org: o.id });
const deskAudience = (o: Org): "gov" | "desk" => (sideShared(authority(o)) ? "gov" : "desk");
/** The agency checked the documents before arrival. Not a release: that is given in the agency's own system. */
export function markAgencyChecked(st: State, a: Actor, shipId: string) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = st.orgs[a.org];
  need(o?.kind === "agency" && agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible.2"));
  const decided = s.agencies?.[a.org]?.outcome;
  need(!decided || !finalFor(o, decided.kind), "already_decided", catalogued("refuse.alreadyDecided"));
  sideOf(s, a.org).checked = { by: a.person, at: now() };
  addEvent(s, now(), renderBi(msg("history.markAgencyChecked.1", { short: { org: o.id } }), { st }), deskActor(o), deskAudience(o));
  if (sideShared(authority(o))) tellImporter(st, s, fileTitled(s, msg("title.markAgencyChecked.1", { o: { org: o.id } })), catalogued("actions.t50"));
  audit(st, a, "agency", renderBi(msg("audit.markAgencyChecked.1", { id: { code: `${s.id}` } })));
}

/**
 * The agency's plan for the goods on arrival (a visual inspection, an inspection, or samples held for the lab), with the
 * day and place it expects: a heads-up for the importer and the broker, who see what it means for them. The appointment
 * itself is made in the agency's own system.
 */
export function planAgency(st: State, a: Actor, shipId: string, path: AgencyPath, booking?: Booking) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = st.orgs[a.org];
  need(agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible.2"));
  need(canPlanAgency(st, a, s) && !!agencyScope(o)?.paths.includes(path), "no_plan", catalogued("refuse.noPlan"));
  const decided = s.agencies?.[a.org]?.outcome;
  need(!decided || !finalFor(o, decided.kind), "already_decided", catalogued("refuse.alreadyDecided"));
  const side = sideOf(s, a.org);
  const again = !!side.plan;
  side.plan = { path, by: a.person, at: now() };
  // (the appointment as the agency's own system made it: its reference, the containers, the inspector, cold storage)
  // (a booking names where the goods are seen: never one with no place; audit CR7-008)
  need(!booking || !!booking.place?.en, "no_place", catalogued("refuse.noPlace"));
  const inspector = booking?.inspector;
  need(!inspector || ofAgency(st, a, inspector), "not_member", catalogued("refuse.notMember.2"));
  const ref = booking?.ref?.trim(), units = booking?.units?.map((u) => u.trim()).filter(Boolean);
  // (the quarantine's last day: under a plan to hold the goods in quarantine, on or after the day it starts)
  const until = path === "quarantine" ? booking?.until : undefined;
  need(!until || kwDay(until) >= kwDay(booking!.on), "until_before", catalogued("refuse.untilBefore"));
  side.booked = booking ? { on: booking.on, kind: bookingKind(path), place: booking.place, by: a.person, at: now(),
    ...(ref ? { ref } : {}), ...(units?.length ? { units } : {}), ...(inspector ? { inspector } : {}), ...(booking.cold ? { cold: true } : {}), ...(until ? { until } : {}) } : undefined;
  const planned = msg("act.planAgency.1", { o: { org: o.id }, path: { text: pathName(o, path), noun: true }, on: { date: booking?.on }, place: { text: booking ? booking.place : { en: "", ar: "" } }, booking: { key: booking ? "yes" : "no" } }), what = fragment(planned, { st });
  addEvent(s, now(), again ? renderBi(msg("history.planAgency.1", { what: { msg: planned } }), { st }) : what, deskActor(o), deskAudience(o));
  if (sideShared(authority(o))) tellImporter(st, s, fileTitled(s, msg("title.planCheck.1", { org: { org: a.org }, again: { key: again ? "yes" : "no" } })), what, "update");
  audit(st, a, "agency", what);
}

/** The agency's appointment for the goods, as its own system made it (AgencySide.booked). */
export type Booking = { on: string; place: Bi; ref?: string; units?: string[]; inspector?: string; cold?: boolean; until?: string };

/** The desk may still work on the goods: the file is its, and no final outcome is recorded. */
function onTheGoods(st: State, a: Actor, s: Shipment) {
  const o = st.orgs[a.org];
  need(o?.kind === "agency" && agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible.2"));
  const decided = s.agencies?.[a.org]?.outcome;
  need(!decided || !finalFor(o, decided.kind), "already_decided", catalogued("refuse.alreadyDecided"));
  return o;
}

/**
 * A sample the agency drew from the goods (Resolution 6/2023 Art. 34–37): the goods line it is of, the batch, how much,
 * the seal on it, who drew it and when, and the laboratory it went to. Drawn under a plan for samples.
 */
export function recordSample(st: State, a: Actor, shipId: string, x: { line: number; batch?: string; qty: string; seal: string; drawnBy: string; on: string; lab: string }) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = onTheGoods(st, a, s);
  const side = sideOf(s, a.org);
  need(canRecordSamples(st, a, s), "no_samples", catalogued("refuse.noSamples"));
  const work = deskWork(st, s, o), line = work.lines[x.line];
  need(!!line, "no_line", catalogued("refuse.noLine.2"));
  need(!!x.qty.trim() && !!x.seal.trim() && !!x.lab.trim(), "sample_details", catalogued("refuse.sampleDetails"));
  need(ofAgency(st, a, x.drawnBy), "not_member", catalogued("refuse.notMember.3"));
  // (a sample is recorded once drawn: never on a day still to come; audit CR8, own suspicion 4)
  need(!!x.on && kwDay(x.on) <= kwDay(now()), "sample_ahead", catalogued("refuse.sampleAhead"));
  const no = (side.samples ?? []).reduce((m, y) => Math.max(m, y.no), 0) + 1;
  side.samples = [...(side.samples ?? []), { no, line: x.line, batch: x.batch?.trim() ?? "", qty: x.qty.trim(), seal: x.seal.trim(), drawnBy: x.drawnBy, on: x.on, lab: x.lab.trim(), by: a.person, at: now() }];
  const what = fragment(msg("act.recordSample.1", { o: { org: o.id }, no: { code: `${no}` }, goods: { goods: line }, seal: { code: x.seal.trim() }, lab: { code: x.lab.trim() } }), { st });
  addEvent(s, now(), what, deskActor(o), deskAudience(o));
  audit(st, a, "agency", what);
}

/**
 * What the laboratory found on a sample (`sample`: its number), or the inspector on the consignment (none), test by
 * test, with the report and its day. A test recorded again (the laboratory repeated it) reads by the latest.
 */
export function recordResults(st: State, a: Actor, shipId: string, sample: number | null, report: string, on: string, marks: { test: string; pass: boolean }[]) {
  viewOnly(st, a);
  const s = ship(st, shipId), o = onTheGoods(st, a, s);
  need(canRecordResults(st, a, s), "no_plan", catalogued("refuse.noPlan.2"));
  const side = sideOf(s, a.org), work = deskWork(st, s, o);
  const tests = sample === null ? work.inspection : work.samples.find((x) => x.sample.no === sample)?.tests;
  need(!!tests?.length, "no_tests", sample === null ? catalogued("refuse.noTests.plan") : catalogued("refuse.noTests.sample"));
  need(!!report.trim(), "no_report", catalogued("refuse.noReport"));
  need(marks.length > 0 && marks.every((m) => tests!.some((t) => t.test.en === m.test)), "not_a_test", catalogued("refuse.notATest"));
  // (a report is dated on or after the sample it is on was drawn, and never on a day still to come)
  const drawn = sample === null ? undefined : side.samples?.find((x) => x.no === sample)?.on;
  need(!!on && kwDay(on) <= kwDay(now()), "report_ahead", catalogued("refuse.reportAhead"));
  need(!drawn || kwDay(on) >= kwDay(drawn), "report_before_sample", catalogued("refuse.reportBeforeSample"));
  const t = now();
  side.results = [...(side.results ?? []), ...marks.map((m) => ({ ...(sample !== null ? { sample } : {}), test: m.test, pass: m.pass, report: report.trim(), on, by: a.person, at: t }))];
  const failed = marks.filter((m) => !m.pass).map((m) => ({ text: tests!.find((x) => x.test.en === m.test)!.test, noun: true as const }));
  const what = fragment(msg("act.recordResults.1", { o: { org: o.id }, kind: { key: sample === null ? "inspection" : "sample" }, no: { code: `${sample ?? ""}` }, report: { code: report.trim() },
    result: { key: failed.length ? "fail" : "pass" }, failed: { list: failed } }), { st });
  addEvent(s, now(), what, deskActor(o), deskAudience(o));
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
  need(agencySees(st, a, s), "not_visible", catalogued("refuse.notVisible.2"));
  need(outcomesOf(o).includes(kind), "not_an_outcome", catalogued("refuse.notAnOutcome"));
  const open = needNone(outcomeBlockers(st, s, a.org, ref));
  const wasFree = endingOf(st, s).find((x) => x.id === "free")?.state === "done";
  const side = sideOf(s, a.org);
  side.outcome = { kind, ref: ref.trim(), by: a.person, at: now(), note: note || undefined };
  // a release is the agency's approval on the file (its food release, its conformity clearance), with its reference
  // (while its work stays on its desk, the release does too: the trade records the agency's release as it does today;
  // env.ts sideShared)
  const acts = deskActs(authority(o)), shared = sideShared(authority(o));
  if (kind === "released" && shared) for (const it of s.checklist) {
    if (RELEASED_BY[it.type] !== bodyOf(st.orgs[a.org]) || !isOpen(it)) continue;
    const id = uid("DOC"), t = now();
    st.docs[id] = { id, type: it.type, number: ref.trim(), shipment: s.id, issuer: a.org, submittedBy: a.org, person: a.person, at: t, version: 1, fingerprint: digest(`${id}|${it.type}|${ref.trim()}`), source: "member", date: t, issuingBody: o.name };
    it.doc = id; it.state = "checked"; endCorrection(it);
    if (!s.docs.includes(id)) s.docs.push(id);
  }
  const what = fragment(msg("act.recordOutcome.1", { o: { org: o.id }, kind: { text: outcomeName(o, kind) }, trim: { code: `${ref.trim()}` }, note: { code: note ? `${note}` : "" } }), { st });
  addEvent(s, now(), what, deskActor(o), deskAudience(o));
  if (acts) goneAhead(st, s, a, `outcome:${a.org}`, open);
  const exp = st.orgs[s.exporter];
  if (isRefusal(kind) && exp && acts) {
    exp.refused = [...(exp.refused ?? []).filter((r) => r.file !== s.id || r.org !== o.id), { org: o.id, at: now(), ref: ref.trim(), outcome: kind, goods: s.goods, file: s.id }];
  }
  // a refusal, a re-test or a release under undertaking changes what the importer and its broker do: told at once
  if (shared) tellImporter(st, s, fileTitled(s, msg("line.orgSays", { org: { org: o.id }, said: { text: outcomeName(o, kind) } })), what, isRefusal(kind) || !finalFor(o, kind) ? "decision" : "update");
  // customs releases the goods after the agencies: it hears of the decision at the post, without an e-mail, until its own
  // release (the permission to circulate that follows it is the importer's business, not the post's)
  if (shared && atCustoms(s) && !s.declaration.release) tell(st, "post.toldOutcome", { s, agency: o.id, outcome: outcomeName(o, kind), what });
  audit(st, a, "agency", what);
  if (shared) tellIfFree(st, s, wasFree);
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
export function publishBan(st: State, a: Actor, c: { body: string; ref: string; issued: string; from?: string; url?: string; change?: string; product: Bi; hazard: Bi; hs: string[]; countries: string[]; action?: Measure["action"];
  issuer?: string; instrument?: string; regions?: Bi[]; except?: Bi; exceptOn?: string[]; conditions?: Bi }) {
  permFirst(st, a, "approve");
  need(canReviewRegulation(st, a), "not_sila", catalogued("refuse.notSila.3"));
  need(isGov(st, c.body) && !!st.orgs[c.body], "no_body", catalogued("refuse.noBody"));
  need(c.ref.trim(), "no_reference", catalogued("refuse.noReference"));
  need(c.product.en.trim() && c.hazard.en.trim(), "no_text", catalogued("refuse.noText.6"));
  const hs = [...new Set(c.hs.map((x) => x.replace(/\D/g, "")))];
  need(hs.length && hs.every((x) => [2, 4, 6, 8, 10, 12].includes(x.length) && (!tariffReady() || linesUnder(x, 1).length > 0)), "hs_not_in_tariff", catalogued("refuse.hsNotInTariff"));
  const countries = [...new Set(c.countries)];
  need(countries.every((x) => !!COUNTRY[x]), "no_country", catalogued("refuse.noCountry"));
  // a ban read from research records is on the countries its records name, never every origin by a country Sila couldn't read (audit CR9-002)
  need(countries.length || !c.change?.startsWith("RC-R-"), "no_country", catalogued("refuse.noCountry.2"));
  // the authority whose decision it is, where that isn't the body applying it (MOCI's decision on PAFN's letter): one
  // of the bodies of Kuwait's law Sila knows
  need(!c.issuer || !!BODY[c.issuer as BodyId], "no_issuer", catalogued("refuse.noIssuer"));
  // a ban on some of a country's regions names the country they are in
  const regions = (c.regions ?? []).filter((r) => r.en.trim());
  need(!regions.length || countries.length === 1, "regions_one_country", catalogued("refuse.regionsOneCountry"));
  const exceptOn = [...new Set((c.exceptOn ?? []).map((x) => x.replace(/\D/g, "")).filter(Boolean))];
  need(!exceptOn.length || (!!c.except?.en.trim() && exceptOn.every((x) => hs.some((h) => x.startsWith(h) || h.startsWith(x)))), "except_not_covered", catalogued("refuse.exceptNotCovered"));
  const change = c.change ? st.regChanges?.find((x) => x.id === c.change) : undefined;
  need(!c.change || change?.state === "open", "already_decided", catalogued("refuse.alreadyDecided.2"));
  const since = c.issued ? new Date(c.issued).toISOString() : now();
  // the day it takes effect, where it is still to come: the day its decision sets after its own date, or its date
  // itself when recorded ahead of it (audit R3-2-003)
  const from = [c.from?.slice(0, 10), kwDay(since)].filter((d): d is string => !!d).sort().at(-1)!;
  const ahead = from > kwDay(now()) ? from : undefined;
  const made: Measure[] = hs.flatMap((code) => (countries.length ? countries : [undefined]).map((country) => ({
    id: uid("PM"), org: c.body, ref: c.ref.trim(), hs: code, product: c.product, ...(country ? { country } : {}), action: c.action ?? "ban", hazard: c.hazard, since, ...(ahead ? { from: ahead } : {}), by: a.person,
    // (the day its source was checked: its research records', else today, the reviewer reading it at the publisher)
    checked: change?.proposal?.checked ?? kwDay(now()),
    circular: { ...(c.url ? { url: c.url } : {}), ...(change ? { change: change.id } : {}) },
    ...(c.issuer && c.issuer !== c.body ? { issuer: c.issuer } : {}), ...(c.instrument?.trim() ? { instrument: c.instrument.trim() } : {}),
    ...(regions.length ? { regions } : {}), ...(c.except?.en.trim() ? { except: c.except } : {}),
    ...(exceptOn.filter((x) => x.startsWith(code) || code.startsWith(x)).length ? { exceptOn: exceptOn.filter((x) => x.startsWith(code) || code.startsWith(x)) } : {}),
    ...(c.conditions?.en.trim() ? { conditions: c.conditions } : {}) })));
  st.measures = [...(st.measures ?? []), ...made];
  const by = measureBody(st, made[0]);
  if (change) { change.state = "measure"; change.decided = { by: a.person, at: now(), note: `${by.en} ${c.ref.trim()}`, rules: [], measures: made.map((m) => m.id) }; }
  // every open file whose goods it covers (those loaded: on the server, a page at a time after this, ops/pages.ts)
  measureReaches(st, a, undefined, made.map((m) => m.id));
  const kind = c.action === "test" ? "test" : "ban";
  const how = readingTaken(change?.proposal, { action: c.action ?? "ban", body: c.body, ref: c.ref.trim(), issued: kwDay(since), product: c.product, hazard: c.hazard, hs, countries });
  audit(st, a, "admin", renderBi(countries.length ? msg("audit.publishBan.from", { body: { text: by }, ref: { code: c.ref.trim() }, kind: { key: kind }, hs: { list: hs.map((h) => ({ code: h })), join: "bare" }, countries: { list: countries.map((x) => ({ code: x })) }, how: { key: how } }) : msg("audit.publishBan.1", { body: { text: by }, ref: { code: c.ref.trim() }, kind: { key: kind }, hs: { list: hs.map((h) => ({ code: h })), join: "bare" }, how: { key: how } }), { st }));
  return made.map((m) => m.id);
}

/**
 * A ban or measure just recorded, reaching the open files loaded whose goods it covers: on each file's history, to its
 * importer and broker, and its checks run again. Sila's core runs it over every file with the act; the server over a page
 * of files at a time after the act is recorded (ops/pages.ts), so the reviewer's act answers at once (audit t8-02).
 */
export function measureReaches(st: State, _a: Actor | null, ids: string[] | undefined, measures: string[]) {
  const made = (st.measures ?? []).filter((m) => measures.includes(m.id) && !m.lifted);
  if (!made.length) return;
  const by = measureBody(st, made[0]), o = st.orgs[made[0].org], ref = made[0].ref;
  // (its countries, where each of its measures names one; none, every origin)
  const countries = made.every((m) => !!m.country) ? [...new Set(made.map((m) => m.country!))] : [];
  papersIndexed(st, () => {
    for (const s of filesUnder(st, [...new Set(made.map((m) => m.hs))], countries).filter((x) => !ids || ids.includes(x.id))) {
      const hit = measuresFor(st, s).filter((m) => made.some((x) => x.id === m.id));
      if (!hit.length) continue;
      const what = { en: hit.map((m) => measureText(st, m).en).join(" "), ar: hit.map((m) => measureText(st, m).ar).join(" ") };
      addEvent(s, now(), renderBi(msg("history.publishBan.1", { short: { text: by }, trim: { code: ref }, what: { text: what } }), { st }), o?.short ?? by, "gov");
      tell(st, "measure.published", { s, kind: measureKind(hit), body: { short: by }, ref, what });
      recheck(st, s);
    }
  });
}

/**
 * A lift just recorded, reaching the files loaded that the lifted part was on: each one the rest of the ban no longer
 * reaches hears of it, on its history and to its importer and broker; every one is checked again. As measureReaches: all
 * files in the core, a page at a time on the server.
 */
export function liftReaches(st: State, _a: Actor | null, ids: string[] | undefined, lifted: string[], keptIds: string[], ref: string, bodyId: string) {
  const ms = (st.measures ?? []).filter((m) => lifted.includes(m.id));
  if (!ms.length) return;
  const short = st.orgs[bodyId]?.short ?? b(bodyId, bodyId), refs = [...new Set(ms.map((m) => m.ref))];
  const what = renderBi(msg("act.measureLifted", { body: { org: bodyId, named: bodyId }, ref: { code: ref }, codes: { list: refs.map((x) => ({ code: x })), join: "bare" } }), { st });
  papersIndexed(st, () => {
    // (the files the ban reached: not cancelled and not released, declared or not, regulation/impact.ts filesUnder. The
    // lift was told only to files not yet declared, and checked again the ones released under the ban, which the server
    // never pages: audit R3-2-004, R3-2-005)
    for (const s of onPage(st, ids).filter((x) => !x.cancelled && !isReleased(x) && ms.some((m) => measureCovers(st, x, m)))) {
      const still = measuresFor(st, s).some((m) => keptIds.includes(m.id));
      if (!still) { addEvent(s, now(), what, short, "gov"); tell(st, "measure.lifted", { s, kind: measureKind(ms), body: short, ref, what }); }
      recheck(st, s);
    }
  });
}

/**
 * Sila's reviewer withdraws a circular's measures entered on Sila in error (no such circular, or not what it says): they
 * leave Sila, in force or lifted, the change they were recorded from waits for the reviewer again, and the audit keeps
 * who entered them and who withdrew them, and why. A body's measure ends only by the body's own lift (liftBan): this
 * undoes Sila's own entry, never the body's decision.
 */
export function withdrawMeasure(st: State, a: Actor, c: { body: string; ref: string; why: string; changes?: string[] }) {
  permFirst(st, a, "approve");
  need(canReviewRegulation(st, a), "not_sila", catalogued("refuse.notSila.3"));
  const ref = c.ref.trim(), why = c.why.trim();
  need(why, "no_reason", catalogued("refuse.noReason.11"));
  const ms = (st.measures ?? []).filter((m) => m.org === c.body && m.ref === ref);
  need(ms.length, "no_measure", catalogued("refuse.noMeasure"));
  const by = measureBody(st, ms[0]);
  // what those in force covered: the files they reached hear they no longer apply (those loaded, as measureReaches)
  const scope = ms.filter((m) => !m.lifted).map((m) => ({ hs: m.hs, ...(m.country ? { country: m.country } : {}), ...(m.exporter ? { exporter: m.exporter } : {}) }));
  st.measures = (st.measures ?? []).filter((m) => !ms.includes(m));
  // (the change they were recorded from, named by the reviewer's screen: it waits again, to be recorded as it should be)
  const from = new Set(ms.map((m) => m.circular?.change).filter((x): x is string => !!x));
  for (const ch of (st.regChanges ?? []).filter((x) => from.has(x.id) && (c.changes ?? []).includes(x.id) && x.state === "measure")) { ch.state = "open"; delete ch.decided; }
  withdrawReaches(st, a, undefined, scope, c.body, ref, why);
  audit(st, a, "admin", renderBi(msg("audit.withdrawMeasure.1", { body: { text: by }, ref: { code: ref }, why: { code: why } }), { st }));
  return ms.map((m) => m.id);
}

/**
 * A measure withdrawn as entered in error, reaching the open files loaded it was on: on each file's history, to its
 * importer and broker, and its checks run again; on the server a page of files at a time after the act (ops/pages.ts).
 */
export function withdrawReaches(st: State, _a: Actor | null, ids: string[] | undefined, scope: { hs: string; country?: string; exporter?: string }[], bodyId: string, ref: string, why: string) {
  if (!scope.length) return;
  const short = st.orgs[bodyId]?.short ?? b(bodyId, bodyId), sila = { ...(st.orgs[OPERATOR]?.short ?? short), org: OPERATOR };
  const what = renderBi(msg("act.measureWithdrawn", { body: { org: bodyId, named: bodyId }, ref: { code: ref }, why: { code: why } }), { st });
  papersIndexed(st, () => {
    // (as a lift: the files the measure reached, liftReaches)
    for (const s of onPage(st, ids).filter((x) => !x.cancelled && !isReleased(x) && scope.some((m) => measureCovers(st, x, m as Measure)))) {
      addEvent(s, now(), what, sila, "gov"); tell(st, "measure.withdrawn", { s, body: short, ref, what });
      recheck(st, s);
    }
  });
}

/** What a circular's measures are, by the trade's name: a ban on the goods' import, or (sampling every consignment) a
 * precautionary measure (PAFN Resolution 6/2023 Art. 57–58). */
/** A ban, or a precautionary measure short of one, as its notices name it (title.publishBan.1, title.liftBan.1). */
const measureKind = (ms: Pick<Measure, "action">[]): "ban" | "measure" => (ms.some((m) => m.action === "ban") ? "ban" : "measure");

/**
 * The body lifted its measure by another circular: Sila's reviewer records that circular's number and date (as Sila read
 * it in a change at a source, or corrected), and what it lifts: the circulars it ends, and, where it ends only part of
 * them, the goods, the countries and the regions it names (PAAF 240/2022 lifts German cattle, 0102, from customs
 * circular 9/2019 on German ruminants and camels). Only that part stops applying; the rest of the ban stays in force as
 * it was, under its own circular (audit CR9-001). Every open file the lifted part was on is checked again, its importer
 * and broker told.
 */
export function liftBan(st: State, a: Actor, c: { body: string; lifts: string[]; ref: string; issued: string; from?: string; url?: string; change?: string; hs?: string[]; countries?: string[]; regions?: Bi[] }) {
  permFirst(st, a, "approve");
  need(canReviewRegulation(st, a), "not_sila", catalogued("refuse.notSila.3"));
  const ref = c.ref.trim();
  need(ref, "no_reference", catalogued("refuse.noReference.2"));
  const codes = [...new Set((c.hs ?? []).map((x) => x.replace(/\D/g, "")).filter(Boolean))];
  const countries = [...new Set(c.countries ?? [])];
  const regions = (c.regions ?? []).filter((r) => r.en.trim());
  need(countries.every((x) => !!COUNTRY[x]), "no_country", catalogued("refuse.noCountry"));
  // the measures of the circulars it ends that it reaches: on its goods, from its countries, in its regions
  const ms = (st.measures ?? []).filter((m) => m.circular && m.org === c.body && c.lifts.includes(m.ref) && !m.lifted
    && (!countries.length || !m.country || countries.includes(m.country)) && codesMeet(m.hs, codes) && regionsMeet(m.regions ?? [], regions));
  need(ms.length, "no_measure", catalogued("refuse.noMeasure"));
  // a ban on every origin can't be lifted for some countries only, nor a ban on a whole country for some of its regions:
  // the reviewer records the lift of the whole circular, then the ban that stands
  need(!countries.length || ms.every((m) => !!m.country), "lift_every_origin", catalogued("refuse.liftEveryOrigin"));
  need(!regions.length || ms.every((m) => !!m.regions?.length), "lift_whole_country", catalogued("refuse.liftWholeCountry"));
  // what each measure keeps: its goods outside the lift (in all its regions), and on the lifted goods, its regions outside the lift
  const parts = ms.map((m) => {
    const lifted = !codes.length || codes.some((x) => m.hs.startsWith(x)) ? [m.hs] : codes.filter((x) => x.startsWith(m.hs));
    return { m, codes: codesLeft(m.hs, codes), lifted, regions: regions.length ? regionsLeft(m.regions ?? [], regions) : [] };
  });
  need(parts.every((x) => !!x.codes), "tariff_loading", catalogued("refuse.tariffLoading"));
  const change = c.change ? st.regChanges?.find((x) => x.id === c.change) : undefined;
  need(!c.change || change?.state === "open", "already_decided", catalogued("refuse.alreadyDecided.2"));
  const issued = c.issued ? new Date(c.issued).toISOString() : now();
  // the day the lift takes effect, where it is still to come: goods arriving before it stay under the ban
  const liftDay = [c.from?.slice(0, 10), kwDay(issued)].filter((d): d is string => !!d).sort().at(-1)!;
  const liftFrom = liftDay > kwDay(now()) ? liftDay : undefined;
  const kept: Measure[] = [];
  for (const { m, codes: left, lifted, regions: still } of parts) {
    m.lifted = { by: a.person, at: now(), circular: { ref, issued, ...(liftFrom ? { from: liftFrom } : {}), ...(c.url ? { url: c.url } : {}), ...(change ? { change: change.id } : {}) } };
    const { lifted: _done, ...rest } = m;
    const on = (code: string) => (m.exceptOn ?? []).filter((x) => x.startsWith(code) || code.startsWith(x));
    const keep = (code: string, rs: Bi[] | undefined): Measure => {
      const { exceptOn: _e, regions: _r, ...base } = rest;
      return { ...base, id: uid("PM"), hs: code, ...(rs?.length ? { regions: rs } : {}), ...(on(code).length ? { exceptOn: on(code) } : {}) };
    };
    kept.push(...left!.map((code) => keep(code, m.regions)), ...(still.length ? lifted.map((code) => keep(code, still)) : []));
  }
  st.measures = [...(st.measures ?? []), ...kept];
  const o = st.orgs[c.body], short = o?.short ?? b(c.body, c.body), lifted = [...new Set(ms.map((m) => m.ref))];
  if (change) { change.state = "measure"; change.decided = { by: a.person, at: now(), note: `${short.en} ${ref}: lifts ${listIn(lifted, "en", { and: false })}`, rules: [], measures: [...ms.map((m) => m.id), ...kept.map((m) => m.id)] }; }
  // every open file the lifted part was on: on its history, to its importer and broker, and its checks run again (a file
  // the rest of the ban still reaches hears nothing: nothing changed for it); those loaded, as measureReaches
  const body = { org: c.body, named: c.body };
  liftReaches(st, a, undefined, ms.map((m) => m.id), kept.map((m) => m.id), ref, c.body);
  const how = readingTaken(change?.proposal, { action: "lift", body: c.body, ref, issued: kwDay(issued), lifts: lifted, hs: codes, countries });
  audit(st, a, "admin", renderBi(msg("audit.liftBan.1", { body, ref: { code: ref }, lifted: { list: lifted.map((h) => ({ code: h })), join: "bare" }, how: { key: how } }), { st }));
  if (kept.length) audit(st, a, "admin", renderBi(msg("audit.liftBan.kept", { ref: { code: ref }, lifted: { list: lifted.map((h) => ({ code: h })), join: "bare" },
    codes: { list: [...new Set(kept.map((m) => m.hs))].map((h) => ({ code: h })), join: "bare" } })));
  return { lifted: ms.map((m) => m.id), kept: kept.map((m) => m.id) };
}

/** Whether the reviewer recorded what Sila read in a circular as it read it, or corrected it: said in the audit. */
function readingTaken(read: CircularReading | undefined, got: Omit<CircularReading, "hs" | "countries" | "missing"> & Partial<Pick<CircularReading, "hs" | "countries">>): "none" | "as" | "corrected" {
  if (!read) return "none";
  const same = (x?: string[], y?: string[]) => [...(x ?? [])].sort().join() === [...(y ?? [])].sort().join();
  const as = read.action === got.action && read.body === got.body && read.ref === got.ref && read.issued === got.issued
    && (got.action === "lift" ? same(read.lifts, got.lifts) && same(read.hs, got.hs) && same(read.countries, got.countries) : read.product?.en === got.product?.en && read.hazard?.en === got.hazard?.en && same(read.hs, got.hs) && same(read.countries, got.countries));
  return as ? "as" : "corrected";
}

// ------------------------------------------------------------------ verification of foreign companies

/**
 * A reviewer at Sila decides what monitoring found. Cleared: the check it held is made again and stands. Confirmed: the
 * company is suspended, and every file it is on shows it.
 */
export function decideAlert(st: State, a: Actor, org: string, alert: string, clear: boolean, note: string) {
  needPerm(st, a, "companies");
  const o = st.orgs[org];
  const al = [...(o?.kyb?.alerts ?? []), ...(o?.alerts ?? [])].find((x) => x.id === alert);
  need(o && al, "no_alert", catalogued("refuse.noAlert"));
  need(al.state === "open", "already_decided", catalogued("refuse.alreadyDecided.3"));
  need(clear || note.trim(), "no_reason", catalogued("refuse.noReason.15"));
  al.state = clear ? "cleared" : "confirmed";
  al.decided = { by: a.person, at: now(), note };
  // the same company, on a US export-control list only: on its record and in its risk, suspending nothing; its buyers
  // hear it on each file, as the public fact it is
  if (!clear && usListsOnly(al)) {
    const on = usListsSaid(al);
    for (const s of st.shipments) if (partiesOf(s).includes(org)) {
      recheck(st, s);
      tellParties(st, s, org, msg("notice.decideAlert.1", { short: { org: o.id }, on: { msg: on }, file: { code: s.id } }),
        msg("notice.decideAlert.2"), "update");
    }
    audit(st, a, "admin", renderBi(msg("audit.decideAlert.1", { short: { org: o.id }, on: { msg: on }, note: { code: `${note}` } }), { st }));
    return;
  }
  if (!clear) o.suspended = { at: now(), reason: note };
  for (const s of st.shipments) if (partiesOf(s).includes(org)) {
    recheck(st, s);
    if (!clear) tellParties(st, s, org, msg("notice.suspendOrg.1", { o: { org }, id: { code: s.id } }), { en: note, ar: note }, "update");
  }
  audit(st, a, "admin", clear ? renderBi(msg("audit.decideAlert.2", { short: { org: o.id }, text: { text: al.text } }), { st }) : renderBi(msg("audit.suspendOrg.suspended", { org: { org: o.id }, reason: { code: `${note}` } }), { st }));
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
    if (accountProblem(acc.iban, o.country) || at.problem || !at.country) { ask(at.problem ?? catalogued("actions.t51"), "high"); continue; }
    const letter = read.find((x) => x.id === acc.id);
    if (!letter) continue;
    if (papers?.items?.some((i) => i.paper === "BANKREF" && i.doc === acc.letter && notOwnPaper(i.finding))) { ask(catalogued("actions.t52"), "high"); continue; }
    if (!letter.read) { ask(catalogued("actions.t53"), "medium"); continue; }
    if (!letter.account) { ask(catalogued("actions.t54"), "high"); continue; }
    if (!letter.name) { ask(renderBi(msg("act.accountsByRules.1", { o: { text: o.name } })), "high"); continue; }
    // (its row names the account: the check says only what Sila found)
    acc.check = { state: "ok", at: now(), ref: acc.iban, source: fragment(msg("act.accountsByRules.3", { bic: { key: at.bic ? "yes" : "no" }, bic2: { code: at.bic ? `${at.bic}` : "" }, c: { country: at.country } })) };
    st.audit.unshift({ at: now(), who: AUTO, what: renderBi(msg("act.accountsByRules.2", { o: { org: o.id, owns: true }, iban: { code: `${acc.iban}` } }), { st }), ws: "admin", org: OPERATOR, id: uid("AU") });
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
  need(verifiedAsSupplier(st, a) && o?.kyb, "not_monitored", catalogued("refuse.notMonitored"));
  need(!!o.kyb.since, "not_verified", catalogued("refuse.notVerified.3"));
  const acct = plainAccount(account);
  need(acct, "no_detail", catalogued("refuse.noDetail"));
  const bad = accountProblem(acct, o.country) ?? accountOf(acct, bank).problem;
  need(!bad, "account_bank", bad ?? { en: "", ar: "" });
  need(!!letterFile, "no_letter", catalogued("actions.t60"));
  need(plainAccount(o.kyb.given?.iban) !== acct && !(o.kyb.accounts ?? []).some((x) => plainAccount(x.iban) === acct), "already_given", catalogued("refuse.alreadyGiven"));
  const letter = bankLetter(st, a, o, acct, bank, letterFile);
  (o.kyb.accounts ??= []).push({ id: uid("AC"), iban: acct, bank: bank.trim() || undefined, letter, at: now(), by: a.person,
    check: { state: "pending", at: now(), source: catalogued("actions.t55") } });
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.addAccount.1", { acct: { code: `${acct}` } })));
}

/**
 * The seller names, of the accounts Sila verified for it, the one this file's payments go to: the invoices are checked
 * against it, and a collection instruction pays the proceeds to it. From its link too: it chooses among verified
 * accounts only.
 */
export function pickAccount(st: State, a: Actor, shipId: string, account: string) {
  const s = ship(st, shipId);
  need(actsAsSeller(st, s, a), "not_seller", catalogued("refuse.notSeller.5"));
  const acct = plainAccount(account);
  // (on a file still open, and before documents went to the bank under it: then the instruction it went with stands;
  // audit CR8-005)
  stillOpen(s);
  need(!(st.bankSets ?? []).some((x) => x.shipment === s.id && !!x.presentedAt), "presented", catalogued("refuse.presented"));
  need(verifiedAccounts(st.orgs[a.org]).some((x) => plainAccount(x.iban) === acct), "not_verified_account", catalogued("refuse.notVerifiedAccount.2"));
  if (s.sellerAccount === acct) return;
  const was = s.sellerAccount;
  s.sellerAccount = acct;
  // one account per file: the collection instruction's goes with it
  if (s.collectionTerms) s.collectionTerms.account = acct;
  if (was) tell(st, "account.changedOnFile", { s, seller: orgName(st, a.org), account: acct });
  addEvent(s, now(), renderBi(msg("history.pickAccount.1", { org: { org: a.org }, acct: { code: `${acct}` } }), { st }), nameOf(st, a));
  audit(st, a, wsOf(st, a.org), renderBi(msg("audit.pickAccount.1", { acct: { code: `${acct}` }, id: { code: `${s.id}` } })));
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
  const kybList = { list: what.map((k) => ({ text: { en: KYB_NAME[k].en.toLowerCase(), ar: KYB_NAME[k].ar } })), join: "bare" as const };
  const files = st.shipments.filter((s) => s.exporter === o.id && !s.cancelled && !isDeclared(s));
  tell(st, "kyb.changedForImporters", { short: o.short, what: what.map((k) => KYB_NAME[k]), via: c.from === "link" ? "link" : "workspace", at: c.at,
    importers: [...new Set(files.map((s) => s.importer))].map((imp) => ({ org: imp, files: files.filter((s) => s.importer === imp).map((s) => s.id) })) });
  // the company's own address hears of it too
  if (o.email) st.mails.unshift({ id: uid("ML"), at: now(), to: o.id, email: o.email, subject: renderBi(msg("act.kybChanged.subject", { what: kybList })),
    body: renderBi(msg("act.toldOfKybChange.1", { from: { key: c.from === "link" ? "link" : "other" }, on: { date: c.at }, cONTACT: { code: `${CONTACT}` } })), kind: "verification" });
  st.audit.unshift({ at: now(), who: AUTO, what: renderBi(msg("act.kybChanged.told", { org: { org: o.id, owns: true }, what: kybList }), { st }), ws: "admin", org: OPERATOR, id: uid("AU") });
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
const SCREENING = catalogued("actions.t56");
/** a new verification's sanctions line until the screening has run, so the reviewer sees it hasn't */
function NOT_SCREENED() { return { label: SCREENING, ok: null, note: catalogued("actions.t57") }; }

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
  const more = ms.length > 1 ? fragment(msg("act.andMoreMatches", { n: { n: ms.length - 1 } })) : b("", "");
  const who = r.person ? st.people[r.person]?.name ?? b(r.name, r.name) : r.signatory ? b(r.name, r.name) : undefined;
  const said = !top ? msg("act.sanctionsNone")
    : (msg("act.sanctionsMatch", { signs: { key: r.signatory ? "yes" : who ? "works" : "no" }, name: { text: who ?? b("", "") }, listed: { code: top.listed }, list: { text: SANCTION_LIST[top.list] }, ref: { code: top.ref }, more: { text: more } }));
  const text = renderBi(said);
  if (pending) {
    const line = pending.evidence.find((e) => e.label.en === SCREENING.en);
    if (!line) pending.evidence.push({ label: SCREENING, ok: !top, note: text, ...(top ? { matches: ms } : {}) });
    else if (top) {
      line.note = line.ok === false ? fragment(msg("check.notes", { was: { text: line.note }, now: { msg: said } })) : text; line.ok = false;
      line.matches = [...(line.matches ?? []), ...ms].sort(closerMatch).filter((m, i, all) => all.findIndex((n) => n.list === m.list && n.ref === m.ref) === i).slice(0, 20);
    }
    else if (line.ok === null) { line.ok = true; line.note = text; }
    if (top) tell(st, "company.screened", { org: o, said: text, at: "verifications" });
    return;
  }
  if (!top) return;
  const alert = { id: uid("KA"), at: now(), kind: "sanctions" as const, state: "open" as const, text, matches: ms };
  if (o.kyb) o.kyb.alerts.unshift(alert); else (o.alerts ??= []).unshift(alert);
  tell(st, "company.screened", { org: o, said: text, at: "monitoring" });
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
export type Diligenced = { checks: Omit<DdCheck, "review" | "weighed">[]; extract?: ExtractRead; letter?: LetterRead; vat?: VatRead;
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
    // (and the verification it was weighed on, with its reason as written: FE-101)
    return before && (before.review || before.weighed) && findingKey(before) === findingKey(c)
      ? { ...c, ...(before.review ? { review: before.review } : {}), ...(before.weighed ? { weighed: before.weighed } : {}) } : { ...c };
  });
  const fresh = checks.filter((c) => c.state === "found" && !answerOf(c) && !weighingOf(c) && findingKey(c) !== (was.get(c.key) ? findingKey(was.get(c.key)!) : ""));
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
    tell(st, "dd.fresh", { short: o.short, checks: fresh.map((c) => c.key) });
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
    source: renderBi(msg("act.leiRegister", { reg: { code: reg.registeredAs }, lei: { code: reg.lei } })) };
  st.audit.unshift({ at: now(), who: AUTO, what: renderBi(msg("act.leiConfirmed", { org: { org: o.id }, reg: { code: reg.registeredAs } }), { st }), ws: "admin", org: OPERATOR, id: uid("AU") });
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
  const usable = !found("made") && !found("copied") && !found("same");
  const unread = catalogued("actions.t58");
  // checked only by a source outside the company's own files: the EU's VAT register (VIES) here, the Global LEI register
  // holding it under the number it gave (kybByLei); its extract naming it and its number is the reviewer's to check with
  // the registry, or by the extract's verification code, by hand (a text match is no check: audit 228 KON-07)
  if (open("registry")) {
    if (r.vat?.valid && r.vat.fits) make("registry", renderBi(msg("act.viesValid", { number: { code: r.vat.number ?? "" }, name: { code: r.vat.name ?? "" } })), `VAT ${r.vat.number}`);
    else if (x?.read && x.number && x.name && usable && !found("old"))
      k.checks.registry = { state: "pending", at: now(), source: renderBi(msg("act.extractPrinted", { authority: { code: g.authority ?? "" }, no: { code: g.registryNo ?? "" }, on: { date: g.issued ?? doc?.date ?? g.at } })) };
    else if (x && !x.read) ask("registry", unread, "medium");
    else if (x && !x.number) ask("registry", renderBi(msg("act.kybByRules.2", { registryNo: { code: `${g.registryNo}` } })), "high");
    else if (x && !x.name) ask("registry", renderBi(msg("act.kybByRules.3", { o: { text: o.name } })), "high");
    else if (x && found("old")) ask("registry", catalogued("actions.t59"), "medium");
  }
  if (open("signatory") && x && usable) {
    if (x.read && x.signatory) make("signatory", fragment(msg("act.kybByRules.4", { signatory: { code: `${g.signatory}` }, title: { code: g.title ? `${g.title}` : "" } })));
    else ask("signatory", x.read ? fragment(msg("act.kybByRules.5", { signatory: { code: `${g.signatory}` } })) : unread, "medium");
  }
  made.push(...bankByRules(st, o, r.letter));
  if (made.length) kybChecked(st, o, made);
  // what the rules newly ask of the supplier, told to it once, with its link
  const asks = kybKeysOf(o).filter((key) => (k.checks[key].state === "missing" || k.checks[key].state === "suspended") && !!k.checks[key].source.en);
  if (asks.some((key) => k.checks[key].source.en !== before[key])) {
    const file = lastFileOf(st, o.id);
    tell(st, "kyb.asked", { org: o.id, file: file && byLink(st, o.id) ? file : undefined, refused: false, why: sentence(asks.map((key) => k.checks[key].source)) });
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
  if (!g.letter) return ask(catalogued("actions.t60"), "medium");
  if (!letter) return [];
  const papers = o.dd?.checks.find((x) => x.key === "papers");
  if (papers?.items?.some((i) => i.paper === "BANKREF" && notOwnPaper(i.finding))) return [];
  if (!letter.read) return ask(catalogued("actions.t53"), "medium");
  if (!letter.account) return ask(renderBi(msg("act.bankByRules.1", { iban: { code: `${g.iban}` } })), "high");
  if (!letter.name) return ask(renderBi(msg("act.accountsByRules.1", { o: { text: o.name } })), "high");
  const source = fragment(msg("act.bankByRules.3", { iban: { code: `${g.iban}` }, bic: { code: at.bic ? `${at.bic}` : "" }, c: { country: at.country } }));
  k.checks.bank = { state: "ok", at: now(), ref: g.iban, source };
  return ["bank"];
}

/** What the rules made, on the record, and the supplier's files checked again. */
function kybChecked(st: State, o: Org, made: KybKey[]) {
  st.audit.unshift({ at: now(), who: AUTO, what: renderBi(msg("act.checkedByRules", { org: { org: o.id }, what: { list: made.map((key) => ({ text: { en: KYB_NAME[key].en.toLowerCase(), ar: KYB_NAME[key].ar } })), join: "bare" } }), { st }), ws: "admin", org: OPERATOR, id: uid("AU") });
  for (const s of st.shipments) if (partiesOf(s).includes(o.id)) recheck(st, s);
}

/**
 * Sila's reviewer looks at what a due diligence check found on a party: relevant (the same person, a real concern) or
 * not, with why. The party's risk follows from what is left (diligence.ts).
 */
export function reviewFinding(st: State, a: Actor, org: string, key: DdKey, relevant: boolean, note: string) {
  needPerm(st, a, "companies");
  const c = st.orgs[org]?.dd?.checks.find((x) => x.key === key);
  need(c && c.state === "found", "no_finding", catalogued("refuse.noFinding"));
  // (one weighed on a verification is still the reviewer's to answer, its reason there kept as written: FE-101)
  need(!answerOf(c), "already_reviewed", catalogued("refuse.alreadyReviewed"));
  need(note.trim(), "no_reason", catalogued("refuse.noReason.11"));
  c.weighed ??= weighingOf(c);
  c.review = { relevant, by: a.person, at: now(), note: note.trim() };
  const o = st.orgs[org];
  audit(st, a, "admin", renderBi(msg("audit.reviewFinding.1", { check: { msg: ddSaid(key) }, org: { org: o.id }, relevant: { key: relevant ? "yes" : "no" }, note: { code: note.trim() } }), { st }));
}

// ------------------------------------------------------------------ Sila's automatic checks: the verdict acted on

const AUTO = catalogued("actions.t61");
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
  tell(st, "kyb.asked", { org: o.id, file: file && byLink(st, o.id) ? file : undefined, refused: true, why });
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
export function giveKyb(st: State, a: Actor, g: Omit<KybGiven, "at" | "extract" | "letter" | "auth">, file?: DocFile, letterFile?: DocFile, authFile?: DocFile) {
  const o = st.orgs[a.org];
  need(verifiedAsSupplier(st, a) && o?.kyb, "not_monitored", catalogued("refuse.notMonitored.2"));
  need(!!file || !!o.kyb.given?.extract, "no_extract", catalogued("refuse.noExtract"));
  need(g.registryNo?.trim() && g.authority?.trim(), "no_registry", catalogued("refuse.noRegistry"));
  need(g.signatory?.trim(), "no_signatory", catalogued("refuse.noSignatory"));
  // the account is optional; one given that isn't an IBAN comes with its bank's SWIFT code (one in another country than
  // the IBAN's is a finding)
  const iban = g.iban?.trim() ? g.iban.replace(/\s+/g, "").toUpperCase() : undefined;
  const held = iban ? accountOf(g.iban!, g.bank) : undefined;
  need(!held?.problem || !!held.country, "account_bank", held?.problem ?? { en: "", ar: "" });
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
    bank: !!prev && (prev.iban !== iban || (prev.bank ?? "") !== ((iban && g.bank?.trim()) || "")) };
  const letter = !iban ? undefined : letterFile ? bankLetter(st, a, o, g.iban!, g.bank, letterFile) : moved.bank ? undefined : prev?.letter;
  // an authority to sign naming a signer the extract doesn't (a board resolution, a power of attorney): kept beside it, and
  // the signatory checked against it; one given for an earlier signatory goes with the change (OD-78)
  let auth = moved.signatory ? undefined : prev?.auth;
  if (authFile) {
    auth = uid("DOC");
    st.docs[auth] = { id: auth, type: "AUTH", number: g.signatory!.trim(), issuer: o.id, submittedBy: o.id, person: a.person, at: now(), version: 1, fingerprint: authFile.sha256 ?? digest(auth), source: byLink(st, o.id) ? "link" : "member", date: now(), holder: o.id, file: authFile };
  }
  const given: KybGiven = { at: now(), extract, ...(letter ? { letter } : {}), ...(auth ? { auth } : {}), registryNo: g.registryNo!.trim(), authority: g.authority!.trim(), issued: g.issued || undefined, signatory: g.signatory!.trim(), title: g.title?.trim() || undefined, ...(iban ? { iban, bank: g.bank?.trim() || undefined } : {}) };
  o.kyb.given = given;
  // the person giving it, named as the signatory and of no title on Sila yet: theirs is the one the company gives (run C10)
  const me = st.people[a.person];
  if (me && given.title && !me.unnamed && !me.role?.en.trim() && me.name.en.replace(/\s+/g, " ").trim().toLowerCase() === (given.signatory ?? "").replace(/\s+/g, " ").toLowerCase()) me.role = { en: given.title, ar: given.title };
  // given again after Sila's reviewer refused it: a new application, the refusal kept on the one it decided
  const again = !!o.kyb.refused;
  delete o.kyb.refused;
  const waiting = (m: Msg): KybCheck => ({ state: "pending", at: now(), source: renderBi(m) });
  if (o.kyb.checks.registry.state !== "ok" || moved.registry) o.kyb.checks.registry = waiting(msg("kyb.waiting.registry", { authority: { code: given.authority ?? "" }, no: { code: given.registryNo ?? "" } }));
  if (o.kyb.checks.signatory.state !== "ok" || moved.signatory || !!authFile) o.kyb.checks.signatory = waiting(msg("kyb.waiting.signatory", { name: { code: given.signatory ?? "" }, title: { code: given.title ?? "" }, against: { key: auth ? "auth" : "extract" }, auth: { docType: "AUTH" } }));
  // no account given: none is checked, asked for or waited on (kybKeysOf)
  if (!iban) o.kyb.checks.bank = UNCHECKED().bank;
  else if (o.kyb.checks.bank.state !== "ok" || moved.bank) o.kyb.checks.bank = waiting(msg("kyb.waiting.bank", { iban: { code: given.iban ?? "" }, bank: { code: given.bank ?? "" } }));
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
  audit(st, a, wsOf(st, a.org), catalogued("actions.t62"));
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
  const reason = renderBi(msg("actions.n5", { d: { docType: "BL" } }));
  if (mail && file) tell(st, "kyb.askedForEbl", { org: o.id, file, reason });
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
/** The days ahead a company is told one of its papers runs out, and on the day (audit t8-11). */
const PAPER_TOLD = [60, 30, 7, 0];
/**
 * A company's papers running out: its people told 60, 30 and 7 days ahead and on the day, once each for the paper's
 * validity (a renewed paper starts again). A round that missed a day tells the step it is at, once (audit t8-11: an
 * import licence and every chamber membership ran out with no word but a row on the desk).
 */
function papersRound(st: State) {
  const today = kwDay(new Date(clock()).toISOString());
  for (const p of st.papers) {
    const o = st.orgs[p.org];
    if (!p.validUntil || !o?.member || o.removed || o.kind === "operator") continue;
    const left = kwDays(p.validUntil, today), step = PAPER_TOLD.filter((d) => left <= d).at(-1);
    if (step === undefined || left < -1 || (p.told?.until === p.validUntil && p.told.days <= step)) continue;
    tell(st, "paper.runsOut", { org: p.org, type: p.type, until: p.validUntil, days: Math.max(left, 0) });
    p.told = { until: p.validUntil, days: step };
  }
}

// ------------------------------------------------------------------ Sila admin

/**
 * Sila's reviewer decides an application. `activity`, verifying a foreign supplier: what its registry says it does, make
 * goods or trade them (a duty-free GCC or Arab origin needs a producer that makes them).
 */
/** `note`: a refusal's reason, in English, or an approval's note for the record; `noteAr`: a refusal's reason in Arabic,
 * asked with it (the company read the reviewer's English in the Arabic half of its e-mail: audit run 2 t1-20) */
export function decideVerification(st: State, a: Actor, id: string, approve: boolean, note = "", activity?: "maker" | "trader", noteAr = "") {
  needPerm(st, a, "companies");
  const v = st.verifications.find((x) => x.id === id);
  need(v, "no_verification", catalogued("refuse.noVerification"));
  need(v.state === "pending_review", "already_decided", catalogued("refuse.alreadyDecided.4"));
  need(approve || note.trim(), "no_reason", catalogued("refuse.noReason.16"));
  need(approve || noteAr.trim(), "no_reason", catalogued("refuse.noReasonAr"));
  // (the reason the company reads, each language its own; an approval's note stays on the record)
  const reason: Bi | undefined = approve ? undefined : { en: note.trim(), ar: noteAr.trim() };
  // only a complete application, each paper checked with its issuer by the reviewer (Sila can't ask MOCI, KGAC, the
  // Chamber or a bank's regulator itself)
  // (a verified company's change is decided by itself, its papers checked when the company was: audit KON-01)
  const changeOnly = !v.person && st.orgs[v.org]?.verified === "verified" && !!v.pending?.length;
  need(!approve || changeOnly || applicationComplete(st, v), "incomplete", catalogued("refuse.incomplete"));
  const unchecked = approve && !changeOnly ? handChecks(st, v).filter((c) => !c.done) : [];
  needSaid(!unchecked.length, "not_checked", msg("refuse.checkPapersFirst", { papers: { list: unchecked.map((c) => ({ text: c.label, noun: true as const })), join: "bare" } }));
  // verified despite what weighs high: the reviewer's reason goes on the record
  const high = highOn(st, v, now());
  need(!approve || !high || note.trim(), "no_reason", catalogued("refuse.noReason.17"));
  // and before its sanctions screening has run (review.ts unscreened)
  needSaid(!approve || !!note.trim() || !unscreened(st, v, now()), "not_screened", msg("review.unscreened"));
  v.state = approve ? "verified" : "rejected"; v.note = note; if (reason) v.noteAr = reason.ar; else delete v.noteAr; v.decidedAt = now(); v.decidedBy = a.person;
  // (a verified company's changes made on its record only now, approved: audit KON-01)
  if (approve && v.pending?.length && st.orgs[v.org]) applyChanges(st, a, st.orgs[v.org], v.pending);
  if (approve) { delete v.auto; delete v.reasons; }
  // a sanctions match shown on the application is decided with it: verified with the reason given, it no longer holds
  // the company (decideAlert decides one that comes up later)
  const org = st.orgs[v.org];
  if (approve && !v.person && org) for (const al of [...(org.kyb?.alerts ?? []), ...(org.alerts ?? [])])
    if (al.state === "open" && al.kind === "sanctions") Object.assign(al, { state: "cleared", decided: { by: a.person, at: now(), note: note.trim() } });
  // and so is a due diligence finding the application showed, weighed with its reason as written: decided once, here,
  // never asked again on Screening (the simulation, SIM-S3-008), and still the reviewer's to answer there, relevant or
  // not: the verification answers nothing about the finding itself (FE-101: a namesake cleared in the note was recorded
  // "Counted as a risk"). It still counts on the company's next application until answered
  if (!v.person && org && note.trim()) for (const c of org.dd?.checks ?? [])
    if (c.state === "found" && !answerOf(c) && !weighingOf(c)) c.weighed = { verification: v.id, by: a.person, at: now(), note: note.trim() };
  if (v.person) {
    const p = st.people[v.person];
    need(p, "no_person", catalogued("refuse.noPerson.2"));
    // (a broker's own licence is confirmed once the brokerage is verified: audit 228 KON-03)
    need(!approve || st.orgs[v.org]?.verified === "verified", "company_unverified", catalogued("refuse.licenceBeforeCompany"));
    p.checking = undefined;
    // not confirmed: they keep working on files, without approving declarations
    if (!approve) Object.assign(p, { licence: undefined, licenceName: undefined, licenceExpires: undefined, civilId: undefined });
    tell(st, "licence.checked", { org: v.org, person: p, approved: approve, reason });
    audit(st, a, "admin", renderBi(msg("audit.decideVerification.licence", { answer: { key: approve ? "yes" : "no" }, person: { text: p.name, owns: true }, org: { org: v.org } }), { st }));
    return;
  }
  // a foreign supplier: verified (and monitored) from now, or rejected with the reviewer's reason, on every file it is on
  const k = st.orgs[v.org]?.kyb;
  if (k) {
    const o = st.orgs[v.org];
    if (approve) {
      // what the reviewer checked with its issuer, the rules not having made it: made, on the company's record
      for (const key of KYB_KEYS) if (k.checks[key].state === "pending" && v.handChecked?.[key])
        k.checks[key] = { state: "ok", at: v.handChecked[key].at, source: kybByHand(o, key, catalogued("part.silaReviewer")) };
      k.since ??= now();
      delete k.refused;
      o.verified = "verified";
      if (activity) o.activity = activity;
      const file = lastFileOf(st, o.id);
      tell(st, "company.verified", { org: o.id, file: file && byLink(st, o.id) ? file : undefined });
      carryKyb(st, o);
      eblIssuable(st, o.id);
    } else {
      k.refused = { at: now(), reasons: [reason!], by: a.person };
      o.verified = "unverified";
      supplierRejected(st, o);
    }
    audit(st, a, "admin", renderBi(note.trim() ? msg("audit.decideVerification.orgNote", { answer: { key: approve ? "yes" : "no" }, org: { org: o.id }, note: { code: note.trim() } }) : msg("audit.decideVerification.org", { answer: { key: approve ? "yes" : "no" }, org: { org: o.id } }), { st }));
    return;
  }
  settled(st, v, approve, reason);
  audit(st, a, "admin", renderBi(msg("audit.decideVerification.org", { answer: { key: approve ? "yes" : "no" }, org: { org: v.org } }), { st }));
}

/**
 * Sila's reviewer checked one of an application's papers with its issuer (the registry, the licensing body, the Chamber,
 * the bank's regulator), which Sila can't ask itself: on the application with who and when, and in the log.
 */
export function checkByHand(st: State, a: Actor, id: string, key: string) {
  const v = st.verifications.find((x) => x.id === id);
  permFirst(st, a, "companies");
  need(canCheckByHand(st, a, v), "not_sila", catalogued("refuse.notSila.4"));
  const c = handChecks(st, v!).find((x) => x.key === key);
  need(c, "no_check", catalogued("refuse.noCheck"));
  if (c.done) return;
  v!.handChecked = { ...v!.handChecked, [key]: { by: a.person, at: now() } };
  // (the customs code checked: the one its declarations state as verified, until it changes; audit 228 KON-04)
  if (key === "customs" && st.orgs[v!.org]?.ids.customsCode) st.orgs[v!.org].customsCodeChecked = st.orgs[v!.org].ids.customsCode;
  audit(st, a, "admin", renderBi(msg("audit.checkByHand.1", { org: { org: v!.org, owns: true }, label: { name: c.label } }), { st }));
}

/** A company's verification decided: where it stands, its files checked again, and the company told. */
function settled(st: State, v: Verification, approve: boolean, reason?: Bi) {
  const o = st.orgs[v.org];
  if (o) { o.verified = approve ? "verified" : "unverified"; if (approve) o.member = true; }
  // a brokerage verified: the appointments its clients signed meanwhile are asked of it now, with the files waiting
  if (approve && o?.kind === "broker") for (const m of st.mandates.filter((x) => x.broker === o.id && x.state === "requested"))
    appointmentAsked(st, m.importer, o.id, st.shipments.filter((s) => s.importer === m.importer && s.awaitingBroker === o.id && !s.broker && !s.cancelled));
  for (const s of st.shipments) if (partiesOf(s).includes(v.org)) { recheck(st, s); if (approve && o?.kind === "bank") applyCredit(st, s); }
  if (approve) eblIssuable(st, v.org);
  if (o) tell(st, "verification.decided", { org: v.org, approve, profile: o.profile, reason });
}

/** Sila suspends a company (its licence lapsed, a registry problem) or reinstates it. Everyone on its files is told. */
/** Sila's admin switches payments off for a company, or back on (the owner, 24 December 2026): off, every file it opens
 * is free and uncounted; its free files and balance wait for payments to be on again. */
/** The importer's side says what the goods did at the GCC port the transport document says they were loaded at: cleared
 * there, the first point of entry's declaration is asked of it; kept in a free zone or a warehouse, or only transhipped,
 * nothing is (GCC Common Customs Law, Arts. 85, 88). It may say it again, until the declaration is approved. */
export function answerStop(st: State, a: Actor, shipId: string, answer: (typeof STOP_ANSWERS)[number]) {
  const s = ship(st, shipId);
  need(canAnswerStop(st, s, a), "not_yours", catalogued("refuse.notYoursStop"));
  need(STOP_ANSWERS.includes(answer), "bad_answer", catalogued("refuse.badAnswer"));
  if (s.origin.stop!.answer === answer) return;
  s.origin = { ...s.origin, stop: { ...s.origin.stop!, answer, at: now(), by: a.person } };
  addEvent(s, now(), renderBi(msg("history.answerStop", { place: { text: s.origin.stop!.place }, answer: { key: answer } })), nameOf(st, a));
  const moved = recarry(st, s);
  for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.loadedAt.2", { label: { name: it.label } })), SILA);
  for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.loadedAt.3", { label: { name: it.label } })), SILA);
  if (moved.added.length || moved.dropped.length) requestsFollow(st, s, s.importer, moved);
  // (its check reads what was said now, not the question)
  recheck(st, s);
}

/** The importer's side says whether goods of Kuwait's own origin, coming in from abroad, are goods Kuwait exported coming
 * back: returned, their Kuwaiti export declaration is asked of the importer in place of the GCC certificate of origin
 * (GCC Common Customs Law, Art. 105); not, the certificate stays. It may say it again, until the declaration is
 * approved (audit 228 KCF-12). */
/** The broker confirms whether a right-hand drive vehicle on the file falls under an exception of Article 41 of Decision
 * 76/1981; until it does, the vehicle is barred (customs' prohibited list, item 19). It may say it again until the
 * declaration is approved (audit 228 KRG-07). */
export function answerVehicleException(st: State, a: Actor, shipId: string, answer: (typeof VEHICLE_EXCEPTION_ANSWERS)[number]) {
  const s = ship(st, shipId);
  need(canAnswerVehicleException(st, s, a), "not_yours", catalogued("refuse.notYoursVehicleException"));
  need(VEHICLE_EXCEPTION_ANSWERS.includes(answer), "bad_answer", catalogued("refuse.badAnswer"));
  if (s.vehicleException?.answer === answer) return;
  s.vehicleException = { answer, at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("history.vehicleException", { answer: { key: answer } })), nameOf(st, a));
  recheck(st, s);
}

/** The broker marks the invoice's paper original received, or takes the mark back (audit 228 KDT-13): customs sees the
 * paper only on its request, so Sila neither asks for it nor reminds of it. */
export function markInvoiceOriginal(st: State, a: Actor, shipId: string, received: boolean) {
  const s = ship(st, shipId);
  need(canMarkInvoiceOriginal(st, s, a), "not_yours", catalogued("refuse.notYoursStop"));
  if (!!s.invoiceOriginal === received) return;
  if (received) s.invoiceOriginal = { at: now(), by: a.person }; else delete s.invoiceOriginal;
  addEvent(s, now(), renderBi(msg("history.invoiceOriginal", { got: { key: received ? "yes" : "no" }, doc: { docType: "INV" } })), nameOf(st, a));
}

/** The forwarder or the carrier's agent marks the manifest's correction, asked or accepted, with its number (audit 228
 * KDT-07): Sila records it; the correction is the carrier's agent's to make before customs. */
export function markManifestFix(st: State, a: Actor, shipId: string, state: (typeof MANIFEST_FIX)[number], ref: string) {
  const s = ship(st, shipId);
  need(canMarkManifestFix(st, s, a), "not_yours", catalogued("refuse.notYoursStop"));
  need(MANIFEST_FIX.includes(state), "bad_answer", catalogued("refuse.badAnswer"));
  const no = ref.trim();
  need(!!no, "no_reference", catalogued("refuse.manifestRef"));
  if (s.manifestFix?.state === state && s.manifestFix.ref === no) return;
  s.manifestFix = { state, ref: no, at: now(), by: a.person, org: a.org };
  addEvent(s, now(), renderBi(msg("history.manifestFix", { state: { key: state }, ref: { code: no } })), nameOf(st, a));
  recheck(st, s);
}

export function answerGaming(st: State, a: Actor, shipId: string, answer: (typeof GAMING_ANSWERS)[number]) {
  const s = ship(st, shipId);
  need(canAnswerGaming(st, s, a), "not_yours", catalogued("refuse.notYoursStop"));
  need(GAMING_ANSWERS.includes(answer), "bad_answer", catalogued("refuse.badAnswer"));
  if (s.gaming?.answer === answer) return;
  s.gaming = { answer, at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("history.answerGaming", { answer: { key: answer } })), nameOf(st, a));
  recheck(st, s);
}

export function answerReturn(st: State, a: Actor, shipId: string, answer: (typeof RETURN_ANSWERS)[number]) {
  const s = ship(st, shipId);
  need(canAnswerReturn(st, s, a), "not_yours", catalogued("refuse.notYoursStop"));
  need(RETURN_ANSWERS.includes(answer), "bad_answer", catalogued("refuse.badAnswer"));
  if (s.kwReturn?.answer === answer) return;
  s.kwReturn = { answer, at: now(), by: a.person };
  addEvent(s, now(), renderBi(msg("history.answerReturn", { answer: { key: answer } })), nameOf(st, a));
  const moved = recarry(st, s);
  for (const it of moved.added) addEvent(s, now(), renderBi(msg("history.kwReturn.added", { label: { name: it.label } })), SILA);
  for (const it of moved.dropped) addEvent(s, now(), renderBi(msg("history.kwReturn.dropped", { label: { name: it.label } })), SILA);
  if (moved.added.length || moved.dropped.length) requestsFollow(st, s, s.importer, moved);
  // (its check reads what was said now, not the question)
  recheck(st, s);
}

export function setPayments(st: State, a: Actor, org: string, on: boolean) {
  needPerm(st, a, "remove");
  const o = st.orgs[org];
  need(o && (o.kind === "trading" || o.kind === "broker"), "not_paying", catalogued("refuse.notPaying"));
  setPaymentsOff(st, org, !on, now(), a.person);
  audit(st, a, "admin", renderBi(msg(on ? "audit.paymentsOn" : "audit.paymentsOff", { org: { org } }), { st }));
}

export function suspendOrg(st: State, a: Actor, id: string, reason: string | null) {
  needPerm(st, a, "remove");
  const o = st.orgs[id];
  // (a public body's desk, an agency's as customs', is never suspended by Sila: as it is never removed, audit R3-6-009)
  need(o && o.kind !== "operator" && o.kind !== "customs" && o.kind !== "agency", "not_suspendable", catalogued("refuse.notSuspendable"));
  need(reason === null || reason.trim(), "no_reason", catalogued("refuse.noReason.15"));
  o.suspended = reason ? { at: now(), reason: reason.trim() } : undefined;
  // it hears it, and so do the importer and its broker on each of its files not yet declared: they decide what the file
  // does meanwhile
  tell(st, "company.suspended", { org: o, reason, files: st.shipments.filter((x) => !isClosed(x) && partiesOf(x).includes(id)) });
  audit(st, a, "admin", renderBi(reason ? msg("audit.suspendOrg.suspended", { org: { org: id }, reason: { code: reason.trim() } }) : msg("audit.suspendOrg.reinstated", { org: { org: id } }), { st }));
}

/**
 * Sila removes a company from the platform: one registered by mistake, a duplicate, a test. It goes from every list and
 * picker; its people's access ends, its links stop, its appointments end and its own files are cancelled, everyone on
 * them told. Its record stays for the audit, and its address can register or be invited again as a new company.
 */
export function removeOrg(st: State, a: Actor, id: string, reason: string) {
  permFirst(st, a, "remove");
  need(canRemoveOrg(st, a, id), "not_removable", catalogued("refuse.notRemovable.2"));
  const why = reason.trim();
  need(why, "no_reason", catalogued("refuse.noReason.19"));
  removed(st, a, id, why, msg("audit.removeOrg.1", { short: { org: id }, why: { code: why } }));
}

/** The days a company registered from an address no one confirms stays on Sila (audit 228 KON-02, the owner). */
export const CONFIRM_DAYS = 7;

/**
 * A company registered from an address nobody confirmed within CONFIRM_DAYS goes, as Sila removes one (audit 228
 * KON-02, the owner): nobody's company, its name and numbers count against no one, and its address can register again.
 */
export function expireUnconfirmed(st: State, a: Actor, id: string) {
  const o = st.orgs[id];
  need(!!o?.unconfirmed && !o.removed && Date.parse(now()) - Date.parse(o.unconfirmed) >= CONFIRM_DAYS * DAY, "not_expired", catalogued("refuse.notExpired"));
  // (nobody is told: no one ever signed in to it)
  removed(st, a, id, "", msg("audit.expireUnconfirmed", { short: { org: id }, n: { n: CONFIRM_DAYS } }));
}

/** A company off Sila, whoever removes it and why (removeOrg, expireUnconfirmed): its audit line says which. */
function removed(st: State, a: Actor, id: string, why: string, line: Msg) {
  const o = st.orgs[id], at = now();
  // its people are told, while they still work there (a company on links only has nothing to open)
  if (why && !byLink(st, id)) tell(st, "company.removed", { org: id, why });
  o.removed = { at, reason: why };
  o.suspended = { at, reason: why };
  for (const p of Object.values(st.people)) if (p.org === id && !p.left) seatEnds(st, p, at);
  // an importer's files whose goods have arrived, or whose declaration is approved, stay open for its broker to finish:
  // they are cleared, sent back or given up under customs' rules, whatever Sila does with the account (the owner, batch
  // 3, OD-16); its appointment of that broker stands for them
  const kept = (s: Shipment) => s.importer === id && !s.cancelled && (goodsHere(st, s) || isDeclared(s));
  for (const m of st.mandates) if ((m.importer === id || m.broker === id) && m.state !== "ended" && !(m.importer === id && st.shipments.some((s) => kept(s) && s.broker === m.broker))) {
    for (const s of st.shipments) if (s.importer === m.importer && s.awaitingBroker === m.broker && s.broker !== m.broker && (m.state === "requested" || s.brokerAskedAt)) { delete s.awaitingBroker; delete s.brokerAskedAt; }
    m.state = "ended";
  }
  for (const r of st.requests) if ((r.to === id || r.from === id) && r.state !== "done") r.state = "done";
  for (const s of st.shipments) {
    if (s.cancelled || !(partiesOf(s).includes(id) || s.line === id || s.awaitingBroker === id)) continue;
    if (s.awaitingBroker === id) { delete s.awaitingBroker; delete s.brokerAskedAt; }
    if (kept(s)) { tellParties(st, s, id, msg("notice.removeOrg.2", { short: { org: id }, file: { code: s.id } }), msg("notice.removeOrg.kept"), "update"); continue; }
    // the importer's files close as any cancelled file does: every party, bank, customs and agency on them is told
    if (s.importer === id) closeFile(st, s, a, fragment(msg("plan.removed", { org: { org: id, role: true } }), { st, s }), a.person, undefined, id);
    else {
      // what it was still to send goes back to whoever named it, who names another in its place: a forwarder's or a
      // line's to the party that books the carriage, an agent's to the importer; a broker comes off the file as when its
      // appointment ends (the supplier's stay its own until the importer names another)
      const books = sellerCarries(s.incoterm) ? s.exporter : importerHand(s);
      const back = id === s.forwarder || id === s.line ? books : id === s.agent ? importerHand(s) : undefined;
      if (back) for (const i of s.checklist) if (i.owner === id && stillToCome(i)) i.owner = back;
      if (s.forwarder === id) delete s.forwarder;
      if (s.line === id) delete s.line;
      if (s.agent === id) delete s.agent;
      if (s.broker === id) brokerOff(st, s.importer, id);
      recheck(st, s);
      tellParties(st, s, id, msg("notice.removeOrg.2", { short: { org: id }, file: { code: s.id } }), msg("notice.removeOrg.3"), "update");
    }
  }
  audit(st, a, "admin", renderBi(line, { st }));
}

export type OrgDetails = {
  name: string; email: string; cr?: string; importLicence?: string; brokerLicence?: string; customsCode?: string;
  street?: string; postCode?: string; carrierCode?: string; carrierProvider?: CarrierProvider; terms?: string; modes?: Mode[];
};

/** Sila fixing a company's details (a typo in the name, a renewed licence number), recorded in the audit log. */
export function editOrg(st: State, a: Actor, id: string, d: OrgDetails) {
  needPerm(st, a, "companies");
  const o = st.orgs[id];
  need(o, "no_company", catalogued("refuse.noCompany.2"));
  // (each number by the rule registration, "Record a client" and the company's own customs code hold it to: a commercial
  // registration and a customs code in digits, a licence as letters and digits, kept as the paper prints it: audit C3,
  // B4; final audit FC-09, where "41AB99" was kept as a registration)
  const cr = d.cr?.trim() ? crNumber(d.cr) : undefined, code = d.customsCode?.trim() ? customsCodeNumber(d.customsCode) : undefined;
  need(!d.cr?.trim() || cr, "bad_cr", renderBi(msg("refuse.crDigits", { cr: { docType: "CR" } })));
  need(!d.customsCode?.trim() || code, "bad_customs_code", catalogued("refuse.badCustomsCode"));
  for (const l of [d.importLicence, d.brokerLicence]) need(!l?.trim() || registrationNumberOk(l), "bad_licence", catalogued("refuse.licenceAsPrinted"));
  need(!d.email.trim() || ONE_EMAIL.test(d.email.trim()), "bad_email", catalogued("refuse.badEmail.4"));
  const name = d.name.trim();
  // (the name screens and e-mails show, `short`, follows the correction in each language where it was the legal name
  // there: a company registered with its Arabic name kept the misspelt English one everywhere; final audit FC-15)
  if (name && name !== o.name.en) {
    const was = o.name;
    o.name = { en: name, ar: was.ar === was.en ? name : was.ar };
    o.short = { en: o.short.en === was.en ? name : o.short.en, ar: o.short.ar === was.ar ? o.name.ar : o.short.ar };
  }
  o.email = d.email.trim() || o.email;
  // a company not on Sila yet: the contact Sila writes to is a placeholder, and takes the corrected address
  if (!o.member) for (const p of Object.values(st.people)) if (p.org === id && !p.left) p.email = o.email;
  o.ids = { ...o.ids, cr, importLicence: d.importLicence?.trim() || undefined, brokerLicence: d.brokerLicence?.trim() || undefined,
    ...(d.customsCode !== undefined ? { customsCode: code } : {}) };
  if (d.street !== undefined) o.address = d.street.trim() ? { street: d.street.trim(), postCode: d.postCode?.trim() || undefined } : undefined;
  if (o.kind === "carrier" && d.modes !== undefined) o.modes = d.modes.length ? MODES.filter((m) => d.modes!.includes(m)) : undefined;
  if (o.kind === "carrier" && d.carrierCode !== undefined) o.carrier = d.carrierCode.trim() ? { code: d.carrierCode.trim().toUpperCase(), provider: d.carrierProvider ?? "SMDG", terms: d.terms?.trim() || undefined } : undefined;
  audit(st, a, "admin", renderBi(msg("audit.editOrg.1", { short: { org: o.id } }), { st }));
}

/** A new document rule from Sila's rules editor. Like any change to the rules, running files take it (applyRules). */
export function addRule(st: State, a: Actor, r: Omit<Rule, "id" | "active">) {
  needPerm(st, a, "rules");
  need(st.rules.filter((x) => x.id.startsWith("R-")).length < 500, "too_many_rules", catalogued("refuse.tooManyRules"));
  const id = `R-${uid("").slice(1, 6)}`;
  changingRules(st, () => st.rules.push({ ...r, id, active: true }));
  audit(st, a, "admin", renderBi(msg("audit.addRule.1", { id: { code: `${id}` }, name: { docType: r.type } })));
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
  const parts = [[added, "added"], [changed, "updated"], [back, "back"], [retired, "retired"]] as const;
  const said = parts.filter(([ids]) => ids.length);
  if (said.length) audit(st, a, "admin", renderBi(msg("audit.publishRules.1", { parts: { list: said.map(([ids, en]) => ({ msg: msg("audit.publishRules.part", { how: { key: en }, ids: { list: ids.map((x) => ({ code: x })), join: "bare" } }) })), join: "semi" } })));
  return { added, changed, retired, back };
}

/**
 * A rule switched on or off. The screen says which (`on`): the same act sent twice within seconds is taken as one
 * (live/keys.ts), so "switch it" alone, sent again to switch it back, was taken as the first and did nothing (FUN-016).
 */
export function toggleRule(st: State, a: Actor, id: string, on?: boolean) {
  needPerm(st, a, "rules");
  const r = st.rules.find((x) => x.id === id);
  need(r, "no_rule", catalogued("refuse.noRule"));
  if (on !== undefined && r.active === on) return;
  changingRules(st, () => { r.active = on ?? !r.active; if (r.active) delete r.offByAdmin; else r.offByAdmin = true; });
  audit(st, a, "admin", renderBi(msg("audit.toggleRule.1", { on: { key: r.active ? "on" : "off" }, id: { code: id } })));
}

// ------------------------------------------------------------------ Sila's calendar (audit 228 KTF-03)

/** Sila's calendar, the release's until it holds its own (a database before its first publish, the browser's own). */
const calendarOf = (st: State): Holiday[] => (st.holidays?.length ? st.holidays : (st.holidays = releaseHolidays()));
const isDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

/**
 * A day in Sila's calendar, from Sila's admin as its announcement reads (the Cabinet's or the Civil Service Commission's
 * circular, the Central Bank's or the banks' announcement): added, confirmed (no longer tentative), or moved from `was`.
 * The rules count by it at once: a credit's last day and its banking days (UCP 600 Art. 29(a), 33), every due date.
 */
export function setHoliday(st: State, a: Actor, h: { day: string; name: Bi; by: Bi; at: string; url?: string; banks?: boolean; tentative?: boolean; was?: string }) {
  needPerm(st, a, "rules");
  need(isDay(h.day) && isDay(h.at) && (!h.was || isDay(h.was)), "bad_day", catalogued("refuse.badHoliday"));
  const cal = calendarOf(st);
  const day: Holiday = { day: h.day, name: { en: h.name.en.trim(), ar: h.name.ar.trim() }, by: { en: h.by.en.trim(), ar: h.by.ar.trim() }, at: h.at, ...(h.url?.trim() ? { url: h.url.trim() } : {}),
    ...(h.banks ? { banks: true as const } : {}), ...(h.tentative ? { tentative: true as const } : {}), edited: { by: a.person, at: now() } };
  const i = cal.findIndex((x) => x.day === h.day);
  if (i >= 0) cal[i] = day; else cal.push(day);
  // (a day moved on its announcement: the day it was expected on stays off, so no release brings it back)
  const was = h.was && h.was !== h.day ? cal.find((x) => x.day === h.was) : undefined;
  if (was) { was.off = true; was.edited = { by: a.person, at: now() }; }
  cal.sort((x, y) => x.day.localeCompare(y.day));
  setHolidays(cal);
  audit(st, a, "admin", renderBi(msg("audit.setHoliday", { day: { date: h.day }, name: { text: day.name }, moved: { key: was ? "yes" : "no" }, was: { date: h.was } })));
}

/** A day taken off Sila's calendar by Sila's admin: kept as off, so no release brings it back. */
export function removeHoliday(st: State, a: Actor, day: string) {
  needPerm(st, a, "rules");
  const h = calendarOf(st).find((x) => x.day === day && !x.off);
  need(h, "no_holiday", catalogued("refuse.noHoliday"));
  h.off = true; h.edited = { by: a.person, at: now() };
  setHolidays(st.holidays);
  audit(st, a, "admin", renderBi(msg("audit.removeHoliday", { day: { date: day } })));
}

/**
 * The release's days into Sila's calendar, run by the server on start (server/src/reference/holidays.ts): a day new to
 * the release added, a day the release corrected updated, and a day Sila's admin set, moved or removed left as the
 * admin left it.
 */
export function publishHolidays(st: State, a: Actor) {
  const cal = st.holidays ?? (st.holidays = []);
  const added: string[] = [], changed: string[] = [];
  for (const r of releaseHolidays()) {
    const i = cal.findIndex((x) => x.day === r.day);
    if (i < 0) { cal.push(r); added.push(r.day); } else if (!cal[i].edited && canonDay(cal[i]) !== canonDay(r)) { cal[i] = r; changed.push(r.day); }
  }
  cal.sort((x, y) => x.day.localeCompare(y.day));
  setHolidays(cal);
  const days = [...added, ...changed].sort();
  if (days.length) audit(st, a, "admin", renderBi(msg("audit.publishHolidays", { days: { list: days.map((d) => ({ date: d })) } })));
  return { added, changed };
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
  const said = c.file ? catalogued("actions.t63")
    : renderBi(msg("reg.linesChangedRead", { lines: { msg: msg("reg.linesChanged", { n: { n } }) }, found: { key: !proposal ? "none" : proposal.action === "lift" ? "lift" : "measure" } }));
  (st.regChanges ??= []).unshift({ ...c, id: uid("RC"), at: now(), state: "open", ...(proposal ? { proposal } : {}) });
  tell(st, "regulation.changed", { title: c.title, publisher: c.publisher, said });
  audit(st, a, "admin", renderBi(msg("audit.regulationChanged.1", { title: { text: c.title }, publisher: { text: c.publisher } })));
}


/**
 * Sila's reviewer loads research records (regulation/research.ts): each decision they make waits as a change, with the
 * measure read from them for the reviewer to approve as read, correct or set aside, exactly as a change the watcher
 * found. Nothing reaches a file until the reviewer records it. Records not in force, not found, of an issuer Sila
 * doesn't know, or of a decision already on Sila or already waiting, make none, and are said back.
 */
export function loadResearch(st: State, a: Actor, c: { records: ResearchRecord[] }) {
  permFirst(st, a, "approve");
  need(canReviewRegulation(st, a), "not_sila", catalogued("refuse.notSila.5"));
  need(c.records.length, "no_records", catalogued("refuse.noRecords"));
  const { decisions, skipped, rechecked } = decisionsOf(st, c.records);
  // a decision already on Sila whose records were checked again against the publisher: its measures carry the day
  for (const r of rechecked) for (const m of st.measures ?? []) if (r.measures.includes(m.id) && (!m.checked || m.checked < r.checked)) m.checked = r.checked;
  for (const d of decisions) {
    const issuer = BODY[d.issuer], name = issuer.abbr ? b(issuer.abbr, bodyShort(d.issuer).ar) : bodyShort(d.issuer);
    // (a decision's kind, as Kuwait's instruments are called in Arabic; another kind keeps the research's words)
    const kind = msg("reg.instrument", { k: { key: d.instrument.toLowerCase().replace(/\s+/g, "_") }, raw: { code: d.instrument } });
    const title = renderBi(msg("reg.researchTitle", { issuer: { text: name }, kind: { msg: kind }, ref: { code: d.reading.ref ?? "" } }));
    (st.regChanges ??= []).unshift({ id: d.id, source: "research", at: now(), publisher: issuer.name, title, url: d.url, rules: [], added: d.lines, removed: [], state: "open", proposal: d.reading });
  }
  if (decisions.length) audit(st, a, "admin", renderBi(msg("audit.loadResearch.1", { n: { n: decisions.length }, records: { n: c.records.length } })));
  return { loaded: decisions.map((d) => d.id), skipped };
}

/**
 * Sila's reviewer reads a change and says what it means for Sila's own rules: nothing, or the rules changed for it
 * (in the rules editor, or in a release). Signed. What the publisher decided stays the publisher's; this records what
 * Sila did about its rules, and why.
 */
export function decideRegChange(st: State, a: Actor, id: string, outcome: "no_change" | "rules_changed", note: string, rules: string[] = []) {
  permFirst(st, a, "approve");
  need(canReviewRegulation(st, a), "not_sila", catalogued("refuse.notSila.6"));
  const c = st.regChanges?.find((x) => x.id === id);
  const why = note.trim();
  need(c, "no_change", catalogued("refuse.noChange.3"));
  need(c.state === "open", "already_decided", catalogued("refuse.alreadyDecided.2"));
  need(why, "no_reason", catalogued("refuse.noReason.11"));
  const changed = outcome === "rules_changed" ? [...new Set(rules)].filter((r) => st.rules.some((x) => x.id === r)) : [];
  need(outcome !== "rules_changed" || changed.length, "no_rules_named", catalogued("refuse.noRulesNamed"));
  c.state = outcome;
  c.decided = { by: a.person, at: now(), note: why, rules: changed };
  audit(st, a, "admin", outcome === "no_change"
    ? renderBi(msg("audit.decideRegChange.1", { title: { text: c.title }, publisher: { text: c.publisher }, why: { code: `${why}` } }))
    : renderBi(msg("audit.decideRegChange.rules", { title: { text: c.title }, publisher: { text: c.publisher }, rules: { list: changed.map((x) => ({ code: x })), join: "bare" }, why: { code: why } })));
}

// ------------------------------------------------------------------ messages

/** A message to another organisation, about a file (and one of its documents) or in general. Kept, never edited. */
export function sendMessage(st: State, a: Actor, to: string, text: Bi, shipment?: string, type?: DocType, toPerson?: string) {
  const s = shipment ? st.shipments.find((x) => x.id === shipment) : undefined;
  // a company asks Sila's team for help, about no file, and Sila's team answers it (help.tsx): every company the Help
  // button is shown to, each reading the answer in its Messages, banks, shipping agents and lines too (audit UI-04)
  const asker = st.orgs[to === OPERATOR ? a.org : to];
  const help = helpOn() && !s && (to === OPERATOR || a.org === OPERATOR) && (["trading", "broker", "bank", "carrier"] as (string | undefined)[]).includes(asker?.kind);
  // otherwise as the message screen offers it (policy.ts messageable)
  const related = help || messageable(st, a.org, to, s);
  need(text.en.trim(), "no_text", catalogued("refuse.noText.7"));
  need(a.org !== to, "to_self", catalogued("refuse.toSelf"));
  need(related, "not_related", catalogued("refuse.notRelated"));
  // a cancelled file's conversations are kept as they are, with it (a declared file's go on: the broker files it after)
  need(!s?.cancelled, "closed", catalogued("refuse.cancelled.4"));
  // to a person, read only by them and whoever wrote it (Sila's team is a desk: a company writes to it, and it answers
  // the company). A company working from a link reads what reaches its link, through its contact; its answer goes to
  // whoever on the other side wrote to it last about the file
  // (only one written to a person is theirs alone: one routed to a link's contact, or to whoever wrote last, stays the
  // companies', its e-mail going to that person; manual run M8 F112, 13 November: a colleague's message to the
  // forwarder was hidden from the rest of the importer's company, and the forwarder's answer would reach no one once he left)
  const desk = to === OPERATOR || a.org === OPERATOR;
  const person = desk ? undefined : toPerson;
  let mailTo = person;
  if (person) need(st.people[person]?.org === to && !st.people[person].left, "no_person", catalogued("refuse.noPerson.3"));
  else if (!desk && byLink(st, to)) mailTo = Object.values(st.people).find((p) => p.org === to && !p.left)?.id;
  else if (!desk && shipment && byLink(st, a.org)) mailTo = st.messages.filter((m) => m.from === to && m.to === a.org && m.shipment === shipment).sort((x, y) => y.at.localeCompare(x.at))
    .map((m) => m.by).find((p) => st.people[p]?.org === to && !st.people[p].left);
  const waiting = st.messages.some((m) => m.from === a.org && m.to === to && m.shipment === shipment && m.toPerson === person && !m.read);
  st.messages.push({ id: uid("M"), from: a.org, by: a.person, to, at: now(), text, shipment, type, ...(person ? { toPerson: person } : {}), read: false });
  const subjectMsg = msg("act.sendMessage.1", { actor: { org: a.org } }), subject = renderBi(subjectMsg, { st });
  // someone without an inbox hears about it by e-mail, with their link; someone in Sila by e-mail too; either once
  // until they read the conversation
  if (waiting) return;
  if (shipment && byLink(st, to)) tell(st, "message.sent", { to, file: shipment, subject, text });
  else if (!byLink(st, to)) {
    const ws = wsOf(st, to);
    mailPeople(st, to, shipment && !namesFile(subject.en, shipment) ? fragment(msg("notice.saidOnFile", { what: { msg: subjectMsg }, file: { code: `${shipment}` } }), { st }) : subject, text,
      // the conversation itself: the shipment's folder in Messages, with the one who wrote
      ws === "broker" || ws === "trade" ? `/${ws}/messages/?file=${shipment ?? GENERAL}&with=${a.org}${person && st.people[a.person] ? `&person=${a.person}` : ""}` : ws === "admin" ? `/admin/help/?file=${GENERAL}&with=${a.org}` : HOME_OF[ws], "message", shipment,
      mailTo ? { person: mailTo } : undefined);
  }
}

/** The messages about no shipment (a broker and its client in general), where a shipment is asked for. */
export const GENERAL = "general";
/** A message about this file, or about none (`GENERAL`), or any (none given): every reader of a conversation reads this one
 * (the store's own test before marking read included: the audit, FD-119). */
export const messageAbout = (m: Pick<Message, "shipment">, shipment?: string) => !shipment || (shipment === GENERAL ? !m.shipment : m.shipment === shipment);
const about = messageAbout;

/** Mark what `other` sent to `org` as read (only on one file when `shipment` is given; `GENERAL`, those on none). */
export function readMessages(st: State, a: Actor, other: string, shipment?: string, person?: string) {
  // (on a file: one the reader works on, as the messages screen opens it; another's reads as a file that doesn't exist,
  // as every command on it answers: audit run 2 t5-26)
  if (shipment && shipment !== GENERAL) need(messageable(st, a.org, other, ship(st, shipment)), "not_related", catalogued("refuse.notRelated"));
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
/** Marks read what the bell showed (`ids`), never a notice it didn't: past the latest the bell lists, a notice stays
 * unread until it is shown (audit t8-08). Without ids, every notice of the seat (no screen sends that now). */
export function markRead(st: State, a: Actor, ws: Ws, ids?: string[]) {
  const shown = ids ? new Set(ids) : undefined;
  for (const n of st.notices) if (forPerson(n, ws, a.org, st.people[a.person]) && (!shown || shown.has(n.id))) n.read = true;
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
 * importer's record of the release by a bank not on Sila); a bank's decision on the file: taking a collection on or
 * declining it, the originals recorded received (the examination runs from them: UCP 600 Art. 14(b); URC 522 Art. 12),
 * financing granted or declined (and the importer's record of it from the bank's letter); and the applicant's
 * instruction to its bank, the credit's amendment it asks (UCP 600 Art. 10) (audit t4-11). Everything else is a plain act, kept in the file's history
 * with who did it and when.
 */
export const SIGNED = [
  "submitDocument", "addDocument", "addPaper", "renewPaper", "appointBroker", "appointBrokerByEmail", "approveDeclaration", "issueBl", "transferEbl", "surrenderEbl", "eblToPaper", "answerSurrender",
  "sendEblAway", "surrenderElsewhere", "askSurrender", "presentBankSet", "presentAsTheyAre", "recordBankAct", "releaseGoods", "instructBankOnGoods", "giveKyb",
  "answerAmendment", "answerWaiver", "declineCredit", "setCollectionTerms", "instructCollection", "declineAmendment", "sendAdvice",
  "sendCreditCancel", "answerCreditCancel", "recordCreditCancel", "recordBankRelease", "recordGuarantee", "closeCompany",
  "answerCollection", "receiveOriginals", "answerFinancing", "askCreditAmendment",
] as const satisfies readonly (keyof typeof COMMANDS)[];
export const isSigned = (name: string) => (SIGNED as readonly string[]).includes(name);
type SignedName = (typeof SIGNED)[number];
/** A signed act and the arguments it goes with: what the signer signs, and what is sent (audit 228 KSEC-02). */
export type SignedAct = { [N in SignedName]: { name: N; args: (typeof COMMANDS)[N] extends (st: State, a: never, ...args: infer P) => unknown ? P : never } }[SignedName];
/** The commands that make a document from what their sender uploads, and the place of the argument that says how it came
 * in: inside Sila from an account, or on a request link. The server sets it from who sent the command, never the
 * sender (server/src/core/execute.ts parseArgs); each command records it as its document's source (audit FC-111: a
 * bank's request for payment sent on its link read "Inside Sila, from a verified account"). */
export const VIA_ARG = { submitDocument: 3, addDocument: 5, sendAdvice: 4 } as const satisfies Partial<Record<keyof typeof COMMANDS, number>>;

const RAW = {
  recordLapse, withdrawApproval, openedLink, createShipment, answerStop, answerReturn, answerGaming, markManifestFix, markInvoiceOriginal, answerVehicleException, addCertificate, answerBankRelease, submitDocument, surrenderEbl, eblToPaper, answerSurrender, recordSurrenderAccepted, correctFiling, correctRelease, correctCourier, withdrawAdvance, restoreCancelled, changeDischarge, setPayments, sendEblAway, surrenderElsewhere, eblAnswered, askSurrender, surrenderAnswered, receiveEbl, eblIssuedByCarrier, attachEbl, askLine, askForOrder, nameForwarder, nameSupplier, startBl, saveBl, sendBlForCheck,
  answerBl, issueBl, transferEbl, nameSellerBank, askAmendment, askCreditAmendment, setCreditTerms, endBlAmendment, addDocument, confirmCodes, requestItems, updateDates, addInvoice, dropInvoice,
  cancelShipment, sendCreditCancel, answerCreditCancel, recordCreditCancel, deleteShipment, clearFiles, recordExemption, correctDetails, answerOrder, answerOrderChange, withdrawOrderChange, declineRequest, answerCollection, confirmPayment, markPaid, confirmPriceChange, recordRelease, openAsked, sendAdvice, sendSetOriginals, recordDelivered, receiveOriginals, setShared, releaseDocuments, shareWithBank, closeBankSpace, releaseGoods, instructBankOnGoods, appointBroker, appointBrokerByEmail, setMandateSharing, renewPaper, addPaper, endMandate, endFileAppointment, inviteOrg,
  papersToAccounts, paymentReversed, recheckFiles, closeIdleFiles, lapseNamedBrokers, retariffFiles, measureReaches, liftReaches, withdrawReaches, rulesReach, inviteClient, recordClient, correctClientCode, inviteBroker, askImporter, answerBrokerAsk, changeEmail, setContact, setArabicName, setCustomsCode, setOwnEmail, setAeo, toppedUp, assignClient, acceptAppointment, declineAppointment, acceptShipment, declineShipment, nameBroker, claimAccount, registerCompany, addMember, addPersonAt, renamePersonAt, addOrg, setAccess, setPerms, handOwnership, fillOwner, removeMember, inviteAgain, closeAccount, deleteAccountOf, closeCompany, askBalanceRefund, joined, openJoinLink, closeJoinLink, askToJoin, decideJoin, returnItem,
  prepareDeclaration, approveDeclaration, recordFiled, recordAfterFiling,
  makeBankSet, nameBank, askFinancing, answerFinancing, sendOriginals, receiveBills, handOver, takeBack, chooseSender, returnOriginals, setCarriage, releaseByTelex, arrangeClearance, askDocument, withdrawAsk, shareAsk, sendDoc, setCollectionTerms, instructCollection, declineAmendment, presentBankSet, presentAsTheyAre, recordBankAct, answerAmendment, answerWaiver, honourCollection, refuseCollection, recordBankRelease, recordGuarantee, returnGuarantee, returnGuaranteeToBank, cancelGuarantee, askAnotherBank, setIndustry, recordDutyExempt, dropDutyExempt, declineCredit, recordSetPdf, recordPackagePdf, recordBrief, opsAlert, answerQuestion, replyQuestion, viewPack, setDigest, setPostConfig, recordStep,
  markReviewed, undoReview, askQuestion, askDocuments, passOn, askOptional, declineInsurance, takePaperNumber, viewAgencyFile, markAgencyChecked, planAgency, recordSample, recordResults,
  recordOutcome, decideAlert, checkByHand, screened, diligenced, reviewFinding, addAccount, pickAccount,
  acceptTerms, decideVerification, suspendOrg, removeOrg, expireUnconfirmed, removePersonAt, editOrg, addRule, toggleRule, publishRules, setHoliday, removeHoliday, publishHolidays, remindDue, sendDigests, sendMessage, readMessages, markRead,
  regulationChanged, decideRegChange, loadResearch, publishBan, liftBan, withdrawMeasure, setDistribution, giveKyb, kybCarried } as const;

/** What a company Sila hasn't verified yet may do: finish registering (its papers, its team, its own details), and read. */
const BEFORE_VERIFIED = new Set<string>(["openedLink", "claimAccount", "registerCompany", "joined", "acceptTerms", "addPaper", "renewPaper", "papersToAccounts", "recheckFiles", "retariffFiles",
  "setOwnEmail", "setContact", "setArabicName", "setCustomsCode", "takePaperNumber", "setAeo", "addMember", "removeMember", "inviteAgain", "setAccess", "readMessages", "markRead", "setDigest",
  // (leaving is no trade act: a company that registered and changed its mind closes before it is verified; audit t1-28)
  "closeCompany", "closeAccount",
  // (nor is asking for its money back: audit 228 KBS-05)
  "askBalanceRefund"]);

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
const banked = (s: Shipment) => !!s.bank && throughBanks(s);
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
/**
 * The commands that take an act's reference, each by where the reference stands among its arguments after the state
 * (the actor first). A bank's own act carries the bank's own reference (bankRef): any of them a bank's person sends is
 * refused without one, here, for every one of them at once, never by each command remembering to ask (audit 4 FD-03:
 * the collection's answer and a financing declined went through without one). A command that takes a reference is on
 * this table or on NOT_BANK_ACTS with why (server/test/bank-refs.test.ts holds both over every command).
 */
export const BANK_REF_AT: Partial<Record<keyof typeof RAW, number>> = {
  releaseGoods: 2, sendCreditCancel: 2, recordCreditCancel: 3, answerFinancing: 3, recordBankAct: 4,
  receiveOriginals: 3, declineAmendment: 3, honourCollection: 4, recordBankRelease: 2, recordGuarantee: 2, declineCredit: 2, answerCollection: 3,
};
/** commands whose reference is not a bank's own for its act: a courier's tracking number, a carrier's, a body's own
 * (customs', an agency's, a ministry's), or a step of title whose bank decision is recorded on its own */
export const NOT_BANK_ACTS: Partial<Record<keyof typeof RAW, string>> = {
  sendOriginals: "the courier's tracking number",
  markManifestFix: "the vessel's manifest number, or its correction's, in the customs system",
  recordSurrenderAccepted: "the carrier's reference for the surrender it accepted in its own system",
  correctFiling: "the customs system's declaration number, corrected by the brokerage that recorded it",
  correctRelease: "customs' release reference, corrected by the company that recorded it",
  correctCourier: "the courier's tracking number, corrected by the company that sent the originals",
  returnOriginals: "the courier's tracking number",
  sendSetOriginals: "the courier's tracking number",
  releaseByTelex: "the carrier's telex release number",
  transferEbl: "a step of title: the bank's own decision on it (honoured, refused, released) is recorded under its reference by recordBankAct",
  recordExemption: "the exempting body's reference, recorded by the importer or its broker",
  setIndustry: "the industrial licence's reference, the importer's own paper",
  recordDutyExempt: "the exempting body's letter's number, recorded by the importer with the letter",
  recordOutcome: "customs' or an agency's reference for its decision",
  publishBan: "the banning body's instrument",
  liftBan: "the banning body's instrument",
  liftReaches: "the banning body's instrument, as liftBan recorded it, on each page of files it reaches",
  withdrawMeasure: "the banning body's instrument Sila entered in error, withdrawn by Sila's reviewer",
  withdrawReaches: "the banning body's instrument Sila withdrew, on each page of files it reaches",
};
/**
 * Every open request on a file whose rows are all in closes, whoever sent the last of them and by whichever command:
 * the supplier's request stayed open once the line's bill filled the last of its rows, as only the submission of the
 * row's owner closed one (audit R3-4-009). A request kept open until a day (\`until\`) stays so.
 */
function closeAnswered(st: State, s: Shipment) {
  for (const req of st.requests) if (req.shipment === s.id && req.state === "open" && !req.until && req.keys.length
    && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return !!x && !isOpen(x); })) req.state = "done";
}
export const COMMANDS = Object.fromEntries(Object.entries(RAW).map(([name, fn]) => [name, (st: State, ...rest: unknown[]) => {
  // an importer or a brokerage acts only once Sila has verified it
  // (its papers first: until they are in, that is what it is asked for)
  const a = rest[0] as Actor | null | undefined;
  if (a?.org && !BEFORE_VERIFIED.has(name) && awaitsVerification(st, a.org)) {
    needPapers(st, a.org);
    need(false, "not_verified", catalogued("refuse.notVerified.4"));
  }
  // a bank's act, with the bank's own reference (BANK_REF_AT)
  const refAt = BANK_REF_AT[name as keyof typeof RAW];
  if (refAt !== undefined && a?.org && st.orgs[a.org]?.kind === "bank") rest[refAt] = bankRef(String(rest[refAt] ?? ""));
  const before = new Map(st.shipments.filter(watched).map((s) => [s.id, { json: JSON.stringify(s), waiting: s.autoRelease ? autoSends(st, s) : undefined, due: banked(s) ? clearDue(st, s) : undefined }]));
  // (as plain text: a file the command didn't touch keeps its keys' order; one whose text moved is compared again by
  // content, as one read back from the database and only checked again reads the same)
  const mine = new Map(a?.org ? st.shipments.filter((s) => fileParties(s).includes(a.org)).map((s) => [s.id, JSON.stringify(s)]) : []);
  const shipIds = new Set(st.shipments.map((s) => s.id));
  // (the file the command acts on, its acts before it: told from its rows once it is done)
  const told = typeof rest[1] === "string" ? st.shipments.find((s) => s.id === rest[1]) : undefined;
  const pre = told ? actsNow(st, told, clock()) : undefined, outer = tableFile, outerKnown = tableKnown, outerHeld = held;
  tableFile = told?.id ?? outer;
  tableKnown = outerKnown ?? new Set(st.shipments.map((s) => s.id));
  held = outerHeld ?? [];
  const mineHeld = held && !outerHeld ? held : undefined;
  let out: unknown;
  try {
    out = (fn as (st: State, ...rest: unknown[]) => unknown)(st, ...rest);
    for (const s of st.shipments) {
      const was = before.get(s.id);
      if (!watched(s) || was?.json === JSON.stringify(s)) continue;
      // (every row's due day from the one formula, whatever the command moved: redue)
      redue(st, s);
      // (a request closes once every row on it is in, whatever command filled the last: closeAnswered)
      closeAnswered(st, s);
      if (s.autoRelease) distribute(st, s, was?.waiting);
      // the last document the bank's presentation waited for is in: it goes to the bank
      if (banked(s)) presentWhenReady(st, s, was?.due);
    }
  } finally { tableFile = outer; tableKnown = outerKnown; held = outerHeld; }
  const said: { file: string; to: string; acts: string[] }[] = [];
  { const s = told && st.shipments.find((x) => x.id === told.id); if (s && pre) said.push(...tellActs(st, s, pre, a?.org).map((x) => ({ ...x, file: s.id }))); }
  // (a file the command opened: its acts told from nothing before, as they open)
  if (!outerKnown) for (const s of st.shipments.filter((x) => !shipIds.has(x.id))) said.push(...tellActs(st, s, noActs(), a?.org).map((x) => ({ ...x, file: s.id })));
  // (what the command said of those acts to a company the table told nothing of that file: a corrected transfer
  // confirmation, its act open already; one the table told hears its one notice, as the table words it)
  for (const h of mineHeld ?? []) if (!said.some((x) => x.file === h.file && x.to === h.org)) h.send();
  // the companies on the files it changed keep each other
  if (a?.org) for (const s of st.shipments) {
    const was = mine.get(s.id);
    if (fileParties(s).includes(a.org) && was !== JSON.stringify(s) && (was === undefined || canon(JSON.parse(was)) !== canon(s))) meet(st, s);
  }
  return out;
}])) as unknown as typeof RAW;
export type CommandName = keyof typeof COMMANDS;
