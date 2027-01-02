// What a person signs: the statement of a signed act, built from the act's own data (its command and arguments) and
// Sila's records, never from what a screen says. The server builds it when signing begins, from the records the act
// itself reads, and hashes it with the act, its data, the signer and the time; the screen only shows it, and the demo
// builds the same from its own copy (audit 228 KSEC-02: "what you see is what you sign", Law 20/2014 Art. 19).

import type { Bi } from "../i18n";
import { listBi } from "../i18n";
import { fmtDate, fmtMoney } from "../format";
import type { Actor } from "./policy";
import type { BankSet, Shipment, State } from "./types";
import type { SignedAct } from "./actions";
import { DOC } from "./catalog";
import { docAs, docOn, paymentOf } from "./catalog";
import { eblOf } from "./bills";
import { byHand, companyAt, EBL_RULEBOOK_VERSION, rulebookAccepted, surrenderee } from "./parties";
import { actName, DISPOSAL, protestOnReturn, SHORT, tenorText, titleNextNow } from "./bank";
import { actsOf, amendmentOf, financingKind } from "./money";
import { creditOf } from "./bank";
import { billAmending, billStage, draftBill, surrenderAsk } from "./bills";
import { rowDocId } from "./rows";
import { sharedWithCustoms } from "./declared";
import { heldFound, instructionLine, recordActWords, titleStepWords, toBankLabel, unpaidDo } from "./bank-words";
import { surrenderAnswerWords } from "./acts-words";
import { eblHolderWords, sendEblTitleWords } from "./ebl-words";
import { approveTitle } from "./broker-words";
import { blIssueWords } from "./bl-words";
import { blKinds } from "./bl-page";
import { closeTitleWords } from "./org-words";
import { docForFileWords, newPaperWords } from "./upload-words";
import { rulebookAcceptedWords } from "./sign-words";
import { sharedWithWords } from "./file-words";
import { importerSeat, ownWord } from "./engine";
import { fileLine } from "./titles";
import { waitingFor } from "./requests-card";
import { amendmentCard, presentCard } from "./bank-card";
import { docOf, goodsLines, shippedInvoice } from "./engine";
import { valuesSaid } from "./value";
import { L_RULEBOOK_UI } from "./library-ui";
import { APPOINTMENT, UI } from "./ui-words";
import { FILE_UI } from "./file-ui";
import { T_APPOINT_UI, T_BL_SCREEN_UI, T_CLOSE_ACCOUNT_UI, T_CREDIT_CANCEL_UI, T_PAPER_UPLOAD_UI, T_SEND_ELSEWHERE_UI } from "./trade-ui";
import { SURRENDER_UI, TITLE_PASS_UI } from "./bill-ui";
import { ADD_DOC_UI, SIGN_UI, SUBMIT_UI } from "./doc-ui";
import { BANK_ACTS_UI, BANK_PRESENT_UI, BANK_SPACE_UI, FINANCING_UI } from "./bank-ui";
import { msg, renderBi } from "./msg";
import { SEA_BILL_FIELDS } from "./mode-words";
import { VERIFY_ADDRESSED, VERIFY_UI } from "./kyb-ui";
import { DECLARATION_UI } from "./broker-ui";
import { creditCancelWords, financingWords } from "./acts-words";
import { bankReleaseWords, recordGuaranteeWords } from "./bank-words";
import { sendAdviceWords, instructBankWords, goodsInstructionWords, collectionTermsWords, waiverAnswerWords, presentSetWords, goodsAtBankWords } from "./bank-words";

/** One line of a statement: what it is, and its value. */
export type StatementField = { label: Bi; value: Bi; mono?: boolean };
/** A signed act's statement: its title, its lines, and whether the signer certifies what a document states. */
/** What its sender certifies of a document by signing it: its own, that what it states is accurate; one another issued
 * (a supplier's invoice, a bank's letter, an authority's certificate), that it is to the best of its knowledge: it sends
 * a document that already stands, as it would by any other channel. */
export type Certify = "own" | "other";
export type SignStatement = { title: Bi; fields: StatementField[]; certify?: Certify };
/** The sentence a sender signs for a document, by whose it is. */
export const certifyWords = (c: Certify) => (c === "own" ? SIGN_UI.iCertifyThatWhatThis : SIGN_UI.toTheBestOfMyKnowledge);

const same = (v: string | undefined): Bi => ({ en: v ?? "", ar: v ?? "" });
const day = (iso: string): Bi => ({ en: fmtDate(iso, "en"), ar: fmtDate(iso, "ar") });
const code = (label: Bi, v: string | undefined): StatementField => ({ label, value: same(v), mono: true });
const line = (label: Bi, value: Bi): StatementField => ({ label, value });
// (one value in parts: a vessel and its voyage, a name and its platform: listed as parts, i18n.ts listBi)
const parts = (...xs: (Bi | string | undefined)[]): Bi => listBi(xs.filter((x) => !!x && (typeof x === "string" || x.en || x.ar)).map((x) => (typeof x === "string" ? same(x) : x!)), { and: false });
const money = (n: number, currency: string): Bi => ({ en: fmtMoney(n, currency, "en"), ar: fmtMoney(n, currency, "ar") });
const none: Bi = { en: "", ar: "" };

/** The statement of a signed act, as `a` signs it now; a document's sender certifies what it states, in the statement. */
export function statementOf(st: State, a: Actor, act: SignedAct): SignStatement {
  const s = built(st, a, act);
  return s.certify ? { ...s, fields: [...s.fields, { label: SIGN_UI.certified, value: certifyWords(s.certify) }] } : s;
}

function built(st: State, a: Actor, act: SignedAct): SignStatement {
  const org = (id: string | undefined) => st.orgs[id ?? ""];
  const full = (id: string | undefined) => org(id)?.name ?? none;
  const short = (id: string | undefined) => org(id)?.short ?? same(id);
  const file = (id: string) => st.shipments.find((x) => x.id === id) as Shipment;
  const setOf = (s: Shipment, id: string) => (st.bankSets ?? []).find((x) => x.id === id && x.shipment === s.id) as BankSet;
  // the company signing accepts Sila's eBL Rulebook with the act, once a version
  const rulebook = (accepts: boolean | undefined): StatementField[] => accepts && !rulebookAccepted(st.orgs[a.org]) ? [line(L_RULEBOOK_UI.eblRulebook, rulebookAcceptedWords(EBL_RULEBOOK_VERSION, st, a.org))] : [];
  const yes = (v: boolean | undefined, words: { yes: Bi; no: Bi }) => (v ? words.yes : words.no);
  // a company appointed as its broker, for the shipments named: signed from a file, that file, else the files waiting for
  // this broker that were signed for it (a broker is appointed per shipment: the owner, 1 January)
  const appointment = (o: { id?: string; name: Bi; ids: { brokerLicence?: string } } | undefined, email: string | undefined, share: boolean, fileId: string | undefined): SignStatement => {
    const on = fileId ? file(fileId) : undefined;
    const files = on || !o?.id || !st.orgs[a.org] ? [] : waitingFor({ st, org: st.orgs[a.org] }, o.id);
    return { title: FILE_UI.customsBrokerAppointment, fields: [
      line(FILE_UI.customsBroker, o ? o.name : same(email)),
      line(FILE_UI.licence, o ? same(o.ids.brokerLicence) : FILE_UI.checkedBySilaAsIt),
      line(APPOINTMENT.covers, APPOINTMENT.everyShipment),
      ...(on ? [line(FILE_UI.thisShipment, parts(on.id, on.goods))] : files.length ? [line(files.length === 1 ? T_APPOINT_UI.shipment : T_APPOINT_UI.shipments, listBi(files.map(fileLine), { and: false }))] : []),
      ...(on && sharedWithCustoms(on) ? [] : [line(FILE_UI.sendToCustomsBeforeArrival, share ? FILE_UI.yes : FILE_UI.no)]),
    ] };
  };

  switch (act.name) {
    case "transferEbl": {
      const [sid, docId, to, ref, , acceptTerms, maturity] = act.args;
      const s = file(sid), doc = st.docs[docId], e = eblOf(doc)!;
      const step = titleNextNow(st, s, e, doc.consignee).find((x) => x.to === to) ?? { to, kind: "endorse" as const };
      const label = step.kind === "return" ? TITLE_PASS_UI.returnTo : e.form === "straight" ? TITLE_PASS_UI.transferTo : byHand(e, doc.consignee) ? TITLE_PASS_UI.handOverTo : TITLE_PASS_UI.endorseTo;
      return { title: titleStepWords(st, doc, step).signTitle, fields: [code(TITLE_PASS_UI.ebl, doc.number), line(TITLE_PASS_UI.issuedBy, short(e.carrier)), line(label, org(to)?.name ?? same(to)),
        ...(ref?.trim() ? [code(TITLE_PASS_UI.reference, ref.trim())] : []), ...(maturity ? [line(TITLE_PASS_UI.draftAcceptedMaturing, day(maturity))] : []), code(TITLE_PASS_UI.shipment, s.id), ...rulebook(acceptTerms)] };
    }
    case "addDocument": {
      const [sid, type, , entered] = act.args;
      const s = file(sid);
      // a bank's letter granting the financing: from its bank
      if (type === "FINLETTER") return { certify: "other", title: financingWords(st, s, a.org).letterTitle, fields: [code(FINANCING_UI.shipment, s.id), line(FINANCING_UI.from, s.bank ? short(s.bank) : FINANCING_UI.yourBank), ...numbered(entered)] };
      if (type === "EXEMPTION") return { certify: "other", title: docOn(s, "EXEMPTION"), fields: [code(FINANCING_UI.shipment, s.id), ...numbered(entered)] };
      // (a document added to the file is another's, the party's own word or signature aside: engine.ts ownWord)
      return { certify: ownWord(type) ? "own" : "other", title: docForFileWords(docOn(s, type), s.id), fields: [line(ADD_DOC_UI.document, docOn(s, type)), code(ADD_DOC_UI.shipment, s.id),
        ...(!importerSeat(s, a.org) ? [line(ADD_DOC_UI.intoTheFileOf, short(s.importer))] : []), ...sharedWithWords(st, a, s, type).map((x) => line(x.label, x.value))] };
    }
    case "sendAdvice": {
      const [sid, setId, , entered] = act.args;
      const s = file(sid), set = setOf(s, setId), w = sendAdviceWords(st, s, set);
      return { certify: "own", title: w.sheetTitle, fields: [code(BANK_ACTS_UI.set, set.id), code(BANK_ACTS_UI.shipment, s.id), line(BANK_ACTS_UI.to, short(s.importer)),
        ...(w.withIt ? [line(BANK_ACTS_UI.withIt, w.withIt)] : []), ...numbered(entered),
        // a bank's request: what it asks, and by when
        ...(entered?.total && entered.currency ? [{ label: ADD_DOC_UI.amount, value: money(Number(entered.total), entered.currency), mono: true }] : []),
        ...(entered?.validUntil ? [line(ADD_DOC_UI.by, day(entered.validUntil))] : [])] };
    }
    case "submitDocument": {
      const [sid, key, , , , entered] = act.args;
      const s = file(sid), it = s.checklist.find((i) => i.key === key)!;
      // (its own: the row is the sender's, or the importer's sent from its seat; any other it sends as it stands)
      const own = it.owner === a.org || (importerSeat(s, a.org) && it.owner === s.importer);
      return { certify: own ? "own" : "other", title: docForFileWords(it.label, s.id), fields: [line(SUBMIT_UI.document, it.label), code(SUBMIT_UI.number, entered?.number), code(SUBMIT_UI.shipment, s.id),
        ...(!importerSeat(s, a.org) ? [line(SUBMIT_UI.intoTheFileOf, (org(s.importer) ?? org(it.asker))?.short ?? none)] : []), ...sharedWithWords(st, a, s, it.type).map((x) => line(x.label, x.value))] };
    }
    case "appointBroker": {
      const [broker, share, fileId] = act.args;
      return appointment(org(broker), undefined, share, fileId);
    }
    case "appointBrokerByEmail": {
      const [email, share, fileId] = act.args;
      return appointment(companyAt(st, email, "broker"), email, share, fileId);
    }
    case "askCreditAmendment": {
      const [sid, key, reason] = act.args;
      const s = file(sid), row = s.checklist.find((i) => i.key === key);
      const credit = st.docs[rowDocId(row) ?? ""];
      return { title: FILE_UI.creditAmendmentRequest, fields: [code(FILE_UI.thisShipment, s.id), line(FILE_UI.issuingBank, full(row?.owner)), code(DOC.LC.name, credit?.number), line(FILE_UI.amendmentAsked, reason)] };
    }
    case "surrenderEbl": case "eblToPaper": case "askSurrender": case "surrenderElsewhere": {
      const [sid, docId] = act.args;
      const s = file(sid), d = st.docs[docId], e = eblOf(d)!;
      const paper = act.name === "eblToPaper" || (act.name === "askSurrender" && act.args[2] === "paper");
      // (to the carrier's own platform, or through its interface, the carrier takes it: no one else is named)
      const reach = act.name === "surrenderElsewhere" ? e.dcsa?.carrier : undefined, direct = act.name === "surrenderEbl";
      const to = direct ? surrenderee(st, s, e) : undefined;
      return { title: eblHolderWords(st, d, s, { agent: to, reach }).signTitle(paper ? "paper" : "surrender"), fields: [code(SURRENDER_UI.ebl, d.number),
        line(SURRENDER_UI.carrier, reach ? parts(reach.name, reach.platform) : full(e.carrier)), ...(to && to !== e.carrier ? [line(SURRENDER_UI.surrenderTo, full(to))] : [])] };
    }
    case "answerSurrender": {
      const [sid, docId, accepted, why] = act.args;
      const s = file(sid), doc = st.docs[docId], sw = surrenderAnswerWords(st, s, doc)!;
      return { title: sw.title(accepted), fields: [code(SURRENDER_UI.ebl, doc.number), line(SURRENDER_UI.holder, short(surrenderAsk(doc)?.by)), ...(!accepted ? [line(SURRENDER_UI.why, same(why?.trim()))] : [])] };
    }
    case "issueBl": {
      const [sid, kind, acceptTerms, , boarded] = act.args;
      const s = file(sid), bl = draftBill(s)!, kinds = blKinds(s, !!bl.toOrder, bl.consignee), issuer = bl.issuer ?? a.org;
      const bw = blIssueWords(st, { ...s, bl }, issuer);
      return { title: bw.signTitle(kind), fields: [code(T_BL_SCREEN_UI.number, bl.number), code(T_BL_SCREEN_UI.shipment, s.id), line(T_BL_SCREEN_UI.issuedAs, kinds[kind].name),
        ...(!billAmending(s) && billStage(s) !== "approved" ? [line(T_BL_SCREEN_UI.draft, bw.notApproved)] : []), line(T_BL_SCREEN_UI.to, full(bl.shipper)),
        line(SEA_BILL_FIELDS.vessel, parts(bl.vessel, bl.voyage)), ...(boarded ? [line(T_BL_SCREEN_UI.shippedOnBoard, day(boarded))] : []), ...(kind === "ebl" ? rulebook(acceptTerms) : [])] };
    }
    case "addPaper": case "renewPaper": {
      const [type, upload, entered, changed] = act.args;
      const name = DOC[type].name, cur = st.papers.find((p) => p.org === a.org && p.type === type), isNew = !cur || !st.docs[cur.doc]?.file;
      return { title: isNew ? name : newPaperWords(type), fields: [line(T_PAPER_UPLOAD_UI.document, name), line(T_PAPER_UPLOAD_UI.file, same(upload?.name)), ...(entered?.number ? [line(T_PAPER_UPLOAD_UI.number, same(entered.number))] : []),
        ...(changed?.name ? [line(T_PAPER_UPLOAD_UI.legalName, same(changed.name))] : []), ...(changed?.address ? [line(T_PAPER_UPLOAD_UI.registeredAddress, same(changed.address))] : []),
        ...(changed?.bic ? [code(same("BIC"), changed.bic)] : []), ...(changed?.lei ? [code(same("LEI"), changed.lei)] : []), ...(changed?.code ? [code(T_PAPER_UPLOAD_UI.carrierCode, changed.code)] : []),
        ...(changed?.signatories?.length ? [line(T_PAPER_UPLOAD_UI.authorisedToSign, listBi(changed.signatories.map(same), { and: false }))] : []), line(UI.company, full(a.org))] };
    }
    case "closeCompany": {
      // (money left on the balance: what the admin chose for it, given back or given up; audit 228 KBS-05)
      const [balance] = act.args;
      return { title: closeTitleWords(st, a.org), fields: [line(UI.company, full(a.org)), line(T_CLOSE_ACCOUNT_UI.access, T_CLOSE_ACCOUNT_UI.endsForEveryoneAtThe), line(T_CLOSE_ACCOUNT_UI.files, T_CLOSE_ACCOUNT_UI.declaredAndCancelledFilesStay),
        ...(balance ? [line(T_CLOSE_ACCOUNT_UI.balance, balance === "refund" ? T_CLOSE_ACCOUNT_UI.balanceBack : T_CLOSE_ACCOUNT_UI.balanceForgo)] : [])] };
    }
    case "answerFinancing": {
      const [sid, granted, ref, due, why] = act.args;
      const s = file(sid), k = financingKind(s);
      const kind = k === "murabaha" ? FINANCING_UI.murabaha : k ? FINANCING_UI.importLoanAgainstATrust : none;
      return { title: granted ? FINANCING_UI.financingGranted : FINANCING_UI.financingDeclined, fields: [code(FINANCING_UI.shipment, s.id), line(FINANCING_UI.financing, kind),
        ...(ref?.trim() ? [code(FINANCING_UI.bankSReference, ref.trim())] : []), ...(granted && due ? [line(k === "murabaha" ? FINANCING_UI.pricePayableBy : FINANCING_UI.repaidBy, day(due))] : []),
        ...(!granted ? [line(FINANCING_UI.reason, same(why?.trim()))] : [])] };
    }
    case "giveKyb": {
      const [g] = act.args;
      return { title: { en: VERIFY_ADDRESSED.verifyYourCompany.en, ar: VERIFY_ADDRESSED.verifyYourCompany.arOne }, fields: [line(UI.company, full(a.org)), line(VERIFY_UI.registry, parts(g.authority, g.registryNo)),
        line(VERIFY_UI.signsForIt, parts(g.signatory, g.title)), ...(g.iban ? [line(VERIFY_UI.account, parts(g.iban, g.bank))] : [])] };
    }
    case "presentAsTheyAre": {
      const [sid, eblGoes, acceptTerms] = act.args;
      const s = file(sid), m = presentCard(st, s, a.org, a);
      const bank = s.bank ? short(s.bank) : none, ref = creditOf(st, s)?.ref, eblDoc = m?.ebl ? st.docs[m.ebl.doc] : undefined;
      return { title: m?.words.signTitle ?? none, fields: [code(BANK_PRESENT_UI.shipment, s.id), ...(ref ? [code(BANK_PRESENT_UI.credit, ref)] : []),
        line(BANK_PRESENT_UI.documents, listBi((m?.due?.docs ?? []).map((d) => docAs(s, st.docs[d])), { things: true, and: false })),
        ...(m?.due?.held.length ? [line(BANK_PRESENT_UI.foundBySilaSCheck, heldFound(m.due.held))] : []), ...(eblGoes ? rulebook(acceptTerms) : []),
        ...(eblGoes && eblDoc ? [{ label: m!.ebl!.hand ? BANK_PRESENT_UI.eblHandedOver : BANK_PRESENT_UI.eblEndorsed, value: parts(eblDoc.number, bank), mono: true }] : [])] };
    }
    case "sendEblAway": {
      const [sid, docId, to] = act.args;
      const doc = st.docs[docId];
      return { title: sendEblTitleWords(sid, to.name, to.platform), fields: [code(T_SEND_ELSEWHERE_UI.ebl, doc?.number), line(T_SEND_ELSEWHERE_UI.to, same(to.name)), line(T_SEND_ELSEWHERE_UI.platform, same(to.platform)), code(T_SEND_ELSEWHERE_UI.code, to.code)] };
    }
    case "recordBankRelease": case "recordGuarantee": {
      const [sid, ref, on] = act.args;
      const s = file(sid), issuer = act.name === "recordGuarantee" ? s.bank ?? act.args[3] : s.bank;
      const bank = org(issuer) ? short(issuer) : same(issuer), w = act.name === "recordGuarantee" ? recordGuaranteeWords(st, s) : bankReleaseWords(st, s);
      return { title: w.signTitle, fields: [code(BANK_SPACE_UI.shipment, s.id), line(BANK_SPACE_UI.bank, bank), code(BANK_SPACE_UI.theBankSReference, ref.trim()),
        ...(on ? [line(act.name === "recordGuarantee" ? BANK_SPACE_UI.issuedOn : BANK_SPACE_UI.releasedOn, day(on))] : [])] };
    }
    case "sendCreditCancel": case "answerCreditCancel": case "recordCreditCancel": {
      const s = file(act.args[0]), k = creditOf(st, s), cw = creditCancelWords(st, s, a.org)!;
      const which = act.name === "sendCreditCancel" ? { kind: "send" as const } : act.name === "answerCreditCancel" ? { kind: "answer" as const, accept: act.args[1] } : { kind: "record" as const, cancelled: act.args[1] };
      const ref = act.name === "sendCreditCancel" ? act.args[1] : act.name === "recordCreditCancel" ? act.args[2] : "";
      const why = act.name === "answerCreditCancel" && !act.args[1] ? act.args[2] : "";
      return { title: cw.act(which), fields: [code(DOC.LC.name, k?.ref), ...(ref?.trim() ? [code(T_CREDIT_CANCEL_UI.yourReference, ref.trim())] : []), ...(why?.trim() ? [line(T_CREDIT_CANCEL_UI.why, same(why.trim()))] : [])] };
    }
    case "receiveOriginals": {
      const [sid, setId, ref, short_] = act.args;
      const s = file(sid), set = setOf(s, setId);
      return { title: BANK_ACTS_UI.originalsReceived, fields: [code(BANK_ACTS_UI.set, set.id), code(BANK_ACTS_UI.shipment, s.id), code(BANK_ACTS_UI.yourReference, ref.trim()),
        ...(short_ ?? []).map((x) => line(docAs(s, st.docs[x.doc]) ?? same(x.doc), x.how === "other" && x.note ? parts(SHORT[x.how], x.note) : SHORT[x.how]))] };
    }
    case "instructCollection": {
      const [sid, setId, kind, note, terms] = act.args;
      const s = file(sid), set = setOf(s, setId), w = instructBankWords(st, s, set);
      return { title: w.signTitle, fields: [code(BANK_ACTS_UI.set, set.id), line(BANK_ACTS_UI.bank, short(set.to)), line(BANK_ACTS_UI.instruction, instructionLine(st, s, set, { kind, at: "", by: "", ...terms } as NonNullable<BankSet["instruction"]>)),
        ...(note?.trim() ? [line(BANK_ACTS_UI.note, same(note.trim()))] : [])] };
    }
    case "instructBankOnGoods": {
      const [sid, kind, to] = act.args;
      const s = file(sid), w = goodsInstructionWords(st, s);
      return { title: w.signTitle, fields: [code(BANK_ACTS_UI.shipment, s.id), line(BANK_ACTS_UI.instruction, w.what(kind, (to ?? "").trim()))] };
    }
    case "setCollectionTerms": {
      const [sid, t] = act.args;
      const s = file(sid), da = s.collection === "da", w = collectionTermsWords(st, s, { can: true, editing: true });
      return { title: w.signTitle, fields: [
        { label: BANK_ACTS_UI.proceedsTo, value: parts(t.account.trim(), t.remitting?.trim()), mono: true },
        line(BANK_ACTS_UI.collectionCharges, t.charges === "drawer" ? BANK_ACTS_UI.ours : BANK_ACTS_UI.theImporterS),
        // (charges for the importer: whether the bank may deliver without them if it refuses them, URC 522 Art. 21(b))
        ...(t.charges === "drawee" ? [line(BANK_ACTS_UI.chargesRefused, t.chargesNoWaiver ? BANK_ACTS_UI.notToBeWaived : BANK_ACTS_UI.mayBeWaived)] : []),
        ...(da ? [line(BANK_ACTS_UI.protestAtMaturity, yes(t.protest, { yes: BANK_ACTS_UI.yes, no: BANK_ACTS_UI.no }))] : []),
        line(da ? BANK_ACTS_UI.ifNotAccepted : BANK_ACTS_UI.ifUnpaid, unpaidDo(t.onUnpaid)),
        ...(da && t.tenor ? [line(BANK_ACTS_UI.tenor, tenorText(t.tenor))] : []),
        ...(t.interest ? [line(BANK_ACTS_UI.interest, renderBi(msg("bank.collectionTerms.interest", { rate: { n: t.interest.rate }, from: { key: t.interest.from }, basis: { n: t.interest.basis }, waive: { key: t.interest.noWaiver ? "no" : "yes" } })))] : []),
        ...(t.caseOfNeed ? [line(BANK_ACTS_UI.caseOfNeed, parts(t.caseOfNeed.name, t.caseOfNeed.powers === "act" ? BANK_ACTS_UI.fullPowersToAct : BANK_ACTS_UI.forInformationOnly))] : []),
        ...(t.other?.trim() ? [line(BANK_ACTS_UI.otherInstructions, same(t.other.trim()))] : []),
      ] };
    }
    case "answerWaiver": {
      const [sid, setId, waive] = act.args;
      const s = file(sid), set = setOf(s, setId), w = waiverAnswerWords(st, set), last = actsOf(set)?.[actsOf(set)!.length - 1];
      return { title: waive ? w.waive : w.keep, fields: [code(BANK_ACTS_UI.set, set.id), line(BANK_ACTS_UI.bank, short(set.to)), line(BANK_ACTS_UI.discrepancies, same(last?.note)),
        ...(last?.ref ? [code(BANK_ACTS_UI.bankSReference, last.ref)] : []), line(BANK_ACTS_UI.yourAnswer, waive ? BANK_ACTS_UI.waiveTheDiscrepanciesAnswer : BANK_ACTS_UI.donTWaiveAnswer)] };
    }
    case "presentBankSet": {
      const [sid, setId, through] = act.args;
      const s = file(sid), set = setOf(s, setId), w = presentSetWords(st, s, set);
      return { title: w.signTitle, fields: [code(BANK_ACTS_UI.set, set.id), line(BANK_ACTS_UI.documents, w.docs), line(toBankLabel(s), s.bank ? short(s.bank) : none),
        ...(s.sellerBank ? [line(BANK_ACTS_UI.through, full(s.sellerBank))] : through.trim() ? [line(BANK_ACTS_UI.through, same(through.trim()))] : []),
        line(BANK_ACTS_UI.under, paymentOf(s)?.name ?? BANK_ACTS_UI.documentaryCollection)] };
    }
    case "recordBankAct": {
      const [sid, setId, kind, ref, note, sent, more] = act.args;
      const s = file(sid), set = setOf(s, setId), w = recordActWords(st, s, set, kind), said = note?.trim();
      return { title: w.signTitle, fields: [code(BANK_ACTS_UI.set, set.id), code(BANK_ACTS_UI.shipment, s.id), line(BANK_ACTS_UI.recorded, actName(s, kind, actsOf(set), kind === "returned" && protestOnReturn(s, set))),
        ...(ref.trim() ? [code(BANK_ACTS_UI.yourReference, ref.trim())] : []), ...(said ? [line(kind === "discrepant" ? BANK_ACTS_UI.discrepancies : BANK_ACTS_UI.note, same(said))] : []),
        ...(kind === "discrepant" && more?.disposal ? [line(BANK_ACTS_UI.theDocuments, DISPOSAL[more.disposal])] : []), ...(more?.maturity ? [line(BANK_ACTS_UI.maturesOn, day(more.maturity))] : []),
        ...(sent?.length ? [line(BANK_ACTS_UI.returnedForCorrection, listBi(sent.map((id) => docAs(s, st.docs[id]) ?? same(id)), { things: true, and: false }))] : [])] };
    }
    case "releaseGoods": {
      const [sid, ref, to] = act.args;
      const s = file(sid), w = goodsAtBankWords(st, s, a.org, { can: true, to })!;
      return { title: w.signTitle, fields: [code(BANK_ACTS_UI.shipment, s.id), line(BANK_ACTS_UI.releasedTo, w.releasedTo), ...(ref.trim() ? [code(BANK_ACTS_UI.yourReference, ref.trim())] : [])] };
    }
    case "answerAmendment": {
      const [sid, docId, accept] = act.args;
      const s = file(sid), d = st.docs[docId], w = amendmentCard(st, s, a)?.words;
      return { title: (accept ? w?.accept : w?.reject) ?? none, fields: [code(DOC.LC.name, d.number), code(BANK_ACTS_UI.amendment, amendmentOf(d)?.no), line(BANK_ACTS_UI.from, short(d.submittedBy)), line(BANK_ACTS_UI.yourAnswer, accept ? BANK_ACTS_UI.accept : BANK_ACTS_UI.reject)] };
    }
    case "declineAmendment": case "declineCredit": {
      const ref = act.name === "declineAmendment" ? act.args[2] : act.args[1], why = act.name === "declineAmendment" ? act.args[3] : act.args[2];
      return { title: act.name === "declineAmendment" ? BANK_ACTS_UI.declineTheAmendmentTitle : BANK_ACTS_UI.declineTheLetterOfCredit, fields: [...(ref.trim() ? [code(BANK_ACTS_UI.yourReference, ref.trim())] : []), line(BANK_ACTS_UI.reason, same(why.trim()))] };
    }
    case "answerCollection": {
      const [sid, accept, ref, why] = act.args;
      const s = file(sid);
      return { title: accept ? BANK_ACTS_UI.handleTheCollection : BANK_ACTS_UI.declineTheCollection, fields: [code(BANK_ACTS_UI.shipment, s.id), code(BANK_ACTS_UI.yourReferenceForTheCollection, ref?.trim()), ...(!accept ? [line(BANK_ACTS_UI.reason, same(why?.trim()))] : [])] };
    }
    case "approveDeclaration": {
      const [sid] = act.args;
      const s = file(sid), inv = docOf(st, s, "INV"), lines = inv?.lines?.length ? goodsLines(st, s) : [];
      return { title: approveTitle(s), fields: [code(DECLARATION_UI.file, s.id), line(DECLARATION_UI.importer, full(s.importer)), line(DECLARATION_UI.lines, same(String(lines.length))),
        { label: DECLARATION_UI.hsCodes, value: listBi([...new Set(lines.map((l) => l.hs))].map(same), { and: false }), mono: true }, line(DECLARATION_UI.invoiceTotal, total(valuesSaid(st, s, lines), shippedInvoice(st, s) ?? docOf(st, s, "INV")))] };
    }
  }
  // (every signed act has its statement above: a new one doesn't compile without its own)
  return noStatement(act);
}

function noStatement(act: never): never {
  throw new Error(`no statement for ${(act as { name: string }).name}`);
}

/** A document's own number, where one was entered for it. */
function numbered(entered: { number?: string } | undefined): StatementField[] {
  return entered?.number ? [{ label: ADD_DOC_UI.itsNumber, value: { en: entered.number, ar: entered.number }, mono: true }] : [];
}

/** An invoice's total as a declaration states it: in its one currency, or by currency. */
function total(vs: ReturnType<typeof valuesSaid>, shipped: { total?: number } | undefined): Bi {
  return vs.one ? money(shipped?.total ?? 0, vs.one) : listBi(vs.totals.map((x) => money(x.amount, x.currency)), { and: false });
}
