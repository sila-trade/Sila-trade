import { termOf } from "../mode-words";
import { capital, inLang, msg, type Msg } from "../msg";
import { isLicensed, teamOf } from "../roles";
import { surrenderee } from "../parties";
import type { Me, Shipment, State } from "../types";
import { stepsOf, type Step } from "../process";
import { importerSeat, isOpen, issuerOf, UNNAMED_AGENT, UNNAMED_BROKER } from "../engine";
import { creditPending, dealRow, rowDeal, unpaidInstructionKind } from "../bank";
import type { Action, Plan, Words } from "../plan";
import { bankSetHref, correctable, reachable } from "../plan";
import { bankSpace } from "../view";
import { docIn, requestOpen, toAskOf } from "../rows";
import { DOC, TRANSPORT_ITEMS } from "../catalog";
import { bankJoined, canRecordDelivered, canRecordSurrenderAccepted, licenceLapsed, canCancelGuarantee, canDate, canConfirmPayment, canPassOn, canReceiveBills, canRecordBankReleaseFromNotice, canRecordGuarantee, canReturnGuarantee, instructsBankOnGoods } from "../policy";
import { eblDocsOf, eblHeldDoc, eblOf, guaranteeBank, handOverBy, lastEblStep } from "../bills";
import { brokerAwaited } from "../stage";
import { advanceReceivedOf, advanceSentOf, deliveredDay, holdInstruction, holdingBank } from "../money";
import { setAtBank } from "./act-rules";
import { askerOf, bankToLink, leadAct, stepsNow, type ActNow } from "./acts";
import { leadWords } from "./act-words";
import { collectionOver } from "./trace";

/** The collecting bank's step on its collection's list (bank-card.ts collectionStepList) that each of its acts is. */
const COLLECTION_STEP: Record<string, NonNullable<Plan["step"]>> = {
  "collection.take": "agree", "set.receive": "docs", "short.receive": "docs", "collection.present": "present",
  "importer.honour": "settle", "documents.release": "settle", "collection.unpaid": "settle", "unpaid.act": "settle",
  "draft.pay": "draft", "draft.record": "draft", "proceeds.remit": "remit",
};

/**
 * A party's lead as the page draws it (plan.ts Plan), from the act table alone (docs/build/PROCESS-MODEL.md, step 3):
 * its words from `leadWords`, its button from where the act is taken. One place per act, as Pega's assignment opens its
 * own form: the doer goes where it acts; one waiting writes to whoever it waits on.
 */
export function actPlan(s: Shipment, me: Me, now: number, words: Words): Plan {
  const st = me.st, org = me.org.id, ctx = { st, s, viewer: org };
  const say = (m?: Msg) => (m ? inLang(words.tx, m, ctx) : "");
  const label = (m: Msg) => inLang(words.tx, m, ctx);
  const l = leadAct(st, s, now, org), w = leadWords(st, s, now, org);
  // (a title opens its sentence: "An original bill of lading was handed in", whatever its first value)
  // (the collecting bank's step on its collection's list the lead is: the list leads its page with it; file-page.ts)
  const step = org === s.bank && s.payment === "cad" && l.tone !== "done" ? COLLECTION_STEP[l.act.act.id] : undefined;
  const base: Plan = { tone: w.tone, title: capital(say(w.title)), body: [w.body, ...(w.also ?? [])].map(say).filter(Boolean).join(" "), ...(w.offline ? { offline: true as const } : {}), ...(step ? { step } : {}) };
  // (a company the party can write to on the file, never itself)
  const message = (to?: string): Action | undefined => (to && to !== org && st.orgs[to] && reachable(st, st.orgs[to], s)
    ? { kind: "message", org: to, label: label(msg("lead.planOf.3", { name: { org: to } })) } : undefined);
  // (a company that works from its link and hasn't joined the file: the link is the party's to send it)
  const link = (to?: string): Action | undefined => {
    // (never its own link; a bank that has worked on the file has it already)
    const r = to && to !== org && !st.orgs[to]?.member && !(st.orgs[to]?.kind === "bank" && bankJoined(st, s, to)) ? st.requests.filter((x) => x.shipment === s.id && x.to === to && requestOpen(x) && !!x.token).pop() : undefined;
    return r ? { kind: "share", request: r.id, label: label(msg("lead.planOf.114")) } : undefined;
  };
  // (registered from its link, the password e-mail not used yet: that e-mail is its step, never "Register" again; D533)
  // (whom it deals with on the file: the company whose request it answers, else the importer)
  const asker = () => st.requests.filter((r) => r.shipment === s.id && r.to === org && r.from !== org && !!st.orgs[r.from]).pop()?.from ?? s.importer;
  if (me.claimSent && l.tone === "do" && l.act.act.id.endsWith(".verify") && l.act.org === org && !st.orgs[org]?.member)
    return { ...base, tone: "do", title: label(msg("lead.planOf.4")), body: label(msg("lead.planOf.5", { then: { msg: msg("plan.password.then", { as: { key: l.act.act.id.startsWith("issuer") ? "issuer" : "holder" }, ready: { key: "no" } }) } })), ...(message(asker()) ? { secondary: message(asker())! } : {}) };
  // (what customs or an agency asks: answered in the file's conversation with the officer)
  if (w.title.id === "lead.planOf.83" || w.title.id === "lead.planOf.86") return { ...base, primary: { kind: "link", href: "#questions", label: label(msg(w.title.id === "lead.planOf.83" ? "lead.planOf.85" : "lead.planOf.15")) } };
  // (a bar on the goods: the importer opens the document that states it, or writes to its supplier; its broker writes to
  // the importer; a ban, to the other side)
  if (w.hold) {
    const stating = w.hold === "barred" ? s.checklist.find((i) => (i.type === "INV" || i.type === "COO") && docIn(i)) : undefined;
    const primary: Action | undefined = !importerSeat(s, org) || w.hold === "ban" ? message(importerSeat(s, org) ? s.broker : s.importer)
      : stating ? { kind: "sheet", key: stating.key, label: label(msg("lead.planOf.42", { doc: { name: DOC[stating.type].name } })) }
      : w.hold === "bar" ? { kind: "link", href: "#documents", label: label(msg("lead.planOf.45")) } : message(s.exporter);
    const secondary = importerSeat(s, org) && w.hold !== "ban" && primary?.kind !== "message" ? message(s.exporter) : undefined;
    // (only a ban holds the file: a bar the check states is a flag, with what lifts it; law-bars)
    return { ...base, ...(w.hold === "ban" ? { hold: true } : {}), ...(primary ? { primary } : {}), ...(secondary ? { secondary } : {}) };
  }
  // (a condition settled in the file's details: another supplier or broker, a goods line's code)
  // (a condition on the file it waits on: whoever settles it is the one it writes to, the importer, else nothing)
  if (w.cond) { const to = message(importerSeat(s, org) ? undefined : s.importer); return to && w.tone === "wait" ? { ...base, primary: to } : base; }
  // (a document its company declined: another agent asked, the bill uploaded itself, another forwarder named)
  if (w.fix === "agent" && w.row) return { ...base, primary: { kind: "sheet", key: w.row, label: label(msg("lead.planOf.627")) } };
  if (w.fix === "carrier" && w.row) { const other = message(s.importer); return { ...base, primary: { kind: "submit", key: w.row, label: label(msg("lead.planOf.632")) }, ...(other ? { secondary: other } : {}) }; }
  if (w.fix === "close") { const other = message(s.exporter); return { ...base, primary: { kind: "close", label: label(msg("plan.file.close", { form: { key: "do" }, org: { org: s.importer } })) }, ...(other ? { secondary: other } : {}) }; }
  if (w.fix === "forwarder") return { ...base, primary: { kind: "details", label: label(msg("lead.planOf.634")), only: "forwarder" } };
  // (the credit's amendment, the applicant's own instruction to its bank: its signed request, prefilled with nothing)
  if (w.fix === "amend" && w.row) { const other = message(s.exporter); return { ...base, primary: { kind: "amend", key: w.row, label: label(msg("lead.askAmendment")) }, ...(other ? { secondary: other } : {}) }; }
  if (w.fix) {
    const fixLabel = w.fix === "supplier" ? msg("lead.planOf.55") : w.fix === "broker" ? msg("lead.planOf.63") : w.fix === "details" ? msg("lead.planOf.47") : msg("lead.planOf.49");
    const other = message(w.fix === "supplier" ? s.exporter : importerSeat(s, org) ? s.broker : s.importer);
    return { ...base, primary: { kind: "details", label: label(fixLabel) }, ...(other ? { secondary: other } : {}) };
  }
  // (its company's papers, before any act of its own: on its account's papers page)
  if (w.papers) return w.tone === "do" ? { ...base, primary: { kind: "link", href: me.ws === "broker" ? "/broker/papers/" : "/trade/papers/", label: label(msg("lead.planOf.8")) } } : base;
  // (the seller that instructed the bank holding the goods: it may change its instruction until the bank releases them;
  // URC 522 Art. 10; owner, 13 November)
  const regoods: Action | undefined = holdInstruction(s) && instructsBankOnGoods(st, s, me.actor) ? { kind: "goodsInstruction", label: label(msg("lead.planOf.299")) } : undefined;
  if (l.tone === "done") { const to = regoods ? message(holdingBank(s)) : undefined; return regoods ? { ...base, ...(to ? { primary: to } : {}), secondary: regoods } : base; }
  // (nobody at the brokerage holds a licence Sila has checked: said wherever the declaration waits on one, from preparing it
  // to approving it; one being checked, it waits for that; D236, R18)
  if (me.ws === "broker" && !me.licensed && l.act.org === org && ["declaration.prepare", "declaration.approve"].includes(l.act.act.id)) {
    const team = teamOf(st, me.person), checking = !team.some(isLicensed) ? team.find((p) => !!p.licence && !!p.checking) : undefined;
    if (!team.some(isLicensed)) return checking
      ? { tone: "wait", title: label(msg("lead.planOf.508", { name: { person: checking.id, owns: true } })),
        body: label(msg("plan.licence.checking", { licence: { code: checking.licence ?? "" }, name: { person: checking.id } })), primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: label(msg("lead.planOf.479")) } }
      : { tone: "do", title: label(msg("lead.planOf.509")), body: label(msg("lead.planOf.510", { part2: { org: me.org.id } })), primary: { kind: "link", href: "/broker/team/", label: label(msg("lead.planOf.511")) } };
  }
  // (the brokerage's licence run out: the approval and the filing are held on it (procedure.ts approveBlockers,
  // fileBlockers, policy.ts licenceLapsed), so the lead says so and where to renew it, never "Approve the customs
  // declaration" over a sheet that refuses it; run C24, Al-Bahar's licence CB-1874 lapsed)
  // (the lapse is the act table's own "broker:licensed" not met (trace.ts), so the lead says it whatever else the approval
  // waits on, the renewal being the brokerage's to make now; not on a collection that ended with the documents away from
  // the importer, where no approval comes; runs C24, C25, C27)
  if (me.ws === "broker" && l.act.org === org && ["declaration.approve", "declaration.file"].includes(l.act.act.id) && l.act.on.includes("broker:licensed")
    && !collectionOver(st, s)) {
    const lapsed = licenceLapsed(st, org);
    if (lapsed) return { tone: "fix", title: label(msg("account.renewPaperWords.1", { doc: { docType: "CBL" } })),
      body: label(msg("decl.licenceLapsed", { org: { org }, licence: { docType: "CBL" }, number: { code: lapsed.number ?? "" }, on: { date: lapsed.validUntil! } })),
      primary: { kind: "link", href: "/broker/papers/", label: label(msg("lead.brokerLicence.renewLink")) } };
  }
  // (paid in advance, the importer's transfer into another account than the proforma's, or in another currency, and the
  // seller not yet saying the money arrived: the recall leads the file, whatever else is open, as a fix. A changed
  // beneficiary account is the mark of a payment diverted by a forged e-mail, and a recall works only in its first hours
  // or days; a flag, never a hold on the seller, whose word that the money arrived stays its own (audit t3-01, the
  // owner's rule of 6 November). The new transfer's confirmation is one click away.)
  const astray = importerSeat(s, org) && !advanceReceivedOf(s) ? s.checks.find((c) => c.key === "transfer" && c.state !== "pass") : undefined;
  const paid = astray ? s.checklist.find((i) => i.type === "SETTLE" && !i.part && docIn(i)) : undefined;
  if (astray && paid) return { tone: "fix", title: label(msg("lead.transferOff.title", { proforma: { docType: "PROFORMA" } })),
    body: [say(msg("notice.applyRules.2", { note: { text: astray.detail, clause: true } })), say(msg("lead.transferOff.do", { proforma: { docType: "PROFORMA" } }))].join(" "),
    ...(correctable(st, s, me.actor, paid) ? { primary: { kind: "submit", key: paid.key, label: label(msg("lead.transferOff.send")) } } : {}),
    ...(message(s.exporter) ? { secondary: message(s.exporter)! } : {}) };
  if (l.tone === "do") {
    const at = placeOf(s, me, l.act, label, message, words, !!w.held), asker = askerOf(s, l.act.act);
    const second = at.secondary ?? message(asker);
    return { ...base, ...(at.primary ? { primary: at.primary } : {}), ...(second && second.kind !== at.primary?.kind ? { secondary: second } : {}), ...(at.step ? { step: at.step } : {}) };
  }
  const on = l.on && !("time" in l.on) ? l.on : undefined, by = w.to ?? on?.org ?? (l.act.org !== org ? l.act.org : undefined);
  // (waiting on its bank, a bank on Sila holding the documents: the importer may record their release from the bank's
  // notice all the same, so the file never waits on a bank acting here; the goods in and the original bills still at the
  // bank: the bank's shipping guarantee recorded in their place)
  const aside: Action | undefined = regoods ?? (canRecordBankReleaseFromNotice(st, s, me.actor) ? { kind: "bankRelease", label: label(msg("lead.planOf.115")) }
    : canRecordGuarantee(st, s, me.actor) ? { kind: "guarantee", label: label(msg("lead.planOf.90")) } : undefined);
  // (the carrier's agent holding the bank's guarantee, the originals free: it may record the original it took; the
  // bank, its guarantee handed back: it may record it cancelled)
  // (the importer waiting for the original bills, on their way to it: it records them received once they reach it)
  // (the seller paid in advance confirms the money in its account whenever it comes, the importer's word or not; the
  // importer that said it paid may still send its bank's transfer confirmation: the owner, 1 November)
  const settle = s.checklist.find((i) => i.type === "SETTLE" && !docIn(i));
  // (the seller waiting on a bank that doesn't work in Sila to receive the originals: the presentation is its courier's
  // delivery, which it enters from the tracking; nobody records them in at the bank's end: the owner, audit 228 KTF-05)
  // (whichever step it waits on, the bank's receiving them or its examination after: canRecordDelivered says when)
  const onPaper = setAtBank(st, s), offline = !!s.bank && !!onPaper && !bankJoined(st, s, s.bank) && canRecordDelivered(st, s, me.actor, onPaper);
  const own: Action | undefined = offline ? { kind: "link", href: `${bankSetHref(me, s, onPaper!.id)}#set-delivered`, label: label(msg("lead.planOf.recordDelivered")) }
    : org === s.exporter && canConfirmPayment(st, s, me.actor) ? { kind: "payment", act: "arrived", label: label(msg("lead.planOf.604")) }
    : importerSeat(s, org) && canReceiveBills(st, s, me.actor) ? { kind: "billsIn", label: label(msg("lead.originalsIn")) }
    : org === s.agent && canReturnGuarantee(st, s, me.actor) ? { kind: "guaranteeBack", label: label(msg("lead.planOf.456")) }
    : org === guaranteeBank(s) && canCancelGuarantee(st, s, me.actor) ? { kind: "guaranteeCancel", label: label(msg("lead.planOf.318")) } : undefined;
  const sendProof: Action | undefined = importerSeat(s, org) && !!settle && !!advanceSentOf(s) ? { kind: "submit", key: settle.key, label: label(msg("lead.planOf.678")) } : undefined;
  // (its transfer to another account than the proforma's: the new transfer's confirmation, one click away; manual run 9,
  // M132)
  const sent = s.checklist.find((i) => i.type === "SETTLE" && docIn(i));
  const resend: Action | undefined = importerSeat(s, org) && !!sent && s.checks.some((c) => c.key === "transfer" && c.state !== "pass") && correctable(st, s, me.actor, sent)
    ? { kind: "submit", key: sent.key, label: label(msg("lead.transferOff.send")) } : undefined;
  // (its documents handed to another company to send for it: it may take them back)
  const hand = w.title.id === "lead.planOf.638" ? handOverBy(s, org) : undefined;
  if (hand) return { ...base, primary: { kind: "takeBack", label: label(msg("lead.planOf.639")) }, ...(message(hand.to) ? { secondary: message(hand.to) } : {}) };
  // (the importer waiting for the goods to arrive to mark their release: the arrival it records itself, the goods in
  // early, after the filing as before it; audit t3b-08)
  const arrival: Action | undefined = importerSeat(s, org) && l.act.act.id === "release.record" && l.act.on.includes("arrived") && canDate(s, me.actor)
    ? { kind: "dates", label: label(msg("lead.arrival.dates")) } : undefined;
  const primary = own ?? message(by), secondary = aside ?? sendProof ?? resend ?? arrival ?? (own ? message(by) : link(by));
  const more = offline ? say(msg("lead.bankOffline", { entered: { key: deliveredDay(onPaper!) ? "yes" : "no" } })) : "";
  return { ...base, ...(more ? { body: [base.body, more].filter(Boolean).join(" ") } : {}), ...(primary ? { primary } : {}), ...(secondary ? { secondary } : {}) };
}

/** The collecting bank's step each of its acts is, on its collection's step list (bank-card.ts collectionStepList). */
const BANK_STEP: Record<string, Plan["step"]> = {
  "collection.take": "agree", "set.receive": "docs", "collection.present": "present", "documents.release": "settle", "draft.record": "draft", "proceeds.remit": "remit",
  "collection.unpaid": "settle", "unpaid.act": "settle", "credit.return": "settle", "credit.decide": "settle",
};

/** Where an act is taken: the page or form its doer opens, and the collecting bank's step it is. */
function placeOf(s: Shipment, me: Me, a: ActNow, label: (m: Msg) => string, message: (to?: string) => Action | undefined, words: Words, held = false): { primary?: Action; secondary?: Action; step?: Plan["step"] } {
  const st = me.st, id = a.act.id;
  const step = s.payment === "cad" ? BANK_STEP[id] : undefined;
  // (a checklist row: sent from its own form, with what it needs beside it)
  // (what customs or an agency asks for, the document another company issues: passed on to that company, or sent by the
  // party itself; policy.ts canPassOn)
  const row = a.row ? s.checklist.find((i) => i.key === a.row) : undefined;
  if (row && canPassOn(s, me.actor, row)) {
    const from = toAskOf(row)!, keys = s.checklist.filter((i) => toAskOf(i) === from && canPassOn(s, me.actor, i)).map((i) => i.key);
    return { primary: { kind: "passOn", keys, label: label(keys.length > 1 ? msg("lead.planOf.79", { name: { org: from } }) : msg("sheetWords.sheetWords.25", { agentName: { org: from } })) }, secondary: { kind: "submit", key: row.key, label: label(msg("lead.planOf.81")) } };
  }
  if (a.row) return { primary: { kind: "submit", key: a.row, label: label(msg("lead.planOf.637")) }, secondary: { kind: "sheet", key: a.row, label: label(msg("lead.planOf.665")) } };
  const set = setAtBank(st, s);
  const atSet = (anchor = ""): Action => ({ kind: "link", href: `${bankSetHref(me, s, set?.id)}${anchor}`, label: label(msg("lead.planOf.138")) });
  const space = bankSpace(st, s, me.org.id), req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop();
  const sheet: Action = { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: label(msg("lead.planOf.479")) };
  switch (id) {
    // (the importer books the carriage itself under E and F terms: its dates, or a forwarder named to book it)
    // (booked, its dates on the file: it tells the seller, and sends the transport document its carrier issues it once the
    // goods are loaded; Incoterms 2020 B4, B10, EXW B6)
    case "carriage.book": { const doc = s.etd ? s.checklist.find((i) => i.owner === me.org.id && TRANSPORT_ITEMS.includes(i.type) && !docIn(i)) : undefined;
      if (doc) return { primary: message(s.exporter), secondary: { kind: "submit", key: doc.key, label: label(msg("lead.planOf.637")) } };
      // (booked, the seller's own transport document to come: the booking given to the seller, run C14)
      if (s.etd && s.checklist.some((i) => i.owner === s.exporter && TRANSPORT_ITEMS.includes(i.type) && !docIn(i))) return { primary: message(s.exporter) };
      // (naming a forwarder is the importer's, booking it itself: the forwarder booking for it isn't asked to name one;
      // manual run of 1 December, air; with none named yet, naming one leads, its own booking's dates after: audit 228
      // KRL-07, the owner; a vessel chartered is fixed with its owners, no forwarder named: its dates lead)
      const dates: Action = { kind: "dates", label: label(msg("lead.bookCarriage.dates", { booking: termOf(s, "booking") })) };
      if (me.org.id === s.forwarder) return { primary: dates };
      const name: Action = { kind: "details", label: label(msg("lead.planOf.643")), only: "forwarder" };
      return s.forwarder || s.bulk ? { primary: dates, secondary: name } : { primary: name, secondary: dates }; }
    case "order.accept": return { primary: { kind: "link", href: "#order", label: label(msg("lead.planOf.653")) } };
    // (the link to a bank not on Sila: the importer sends it as it reaches that bank)
    case "bank.link": { const bank = bankToLink(st, s), r = bank ? st.requests.filter((x) => x.shipment === s.id && x.to === bank && requestOpen(x) && !!x.token).pop() : undefined;
      return r ? { primary: { kind: "share", request: r.id, label: label(msg("lead.planOf.114")) } } : {}; }
    case "broker.accept": return { primary: { kind: "link", href: "/broker/requests/", label: label(msg("lead.planOf.15")) } };
    // (the appointment is signed with the broker chosen: the one the file waits for, confirmed; else one chosen now)
    case "broker.appoint": return { primary: { kind: "broker", label: label(msg(brokerAwaited(s) ? "lead.planOf.589" : "lead.planOf.687")) } };
    case "broker.name": return { primary: { kind: "nameBroker", label: label(msg("lead.planOf.75")) } };
    case "credit.apply": case "collection.bank": return { primary: { kind: "bank", label: label(msg("lead.planOf.531")) } };
    case "credit.issue": { const lc = s.checklist.find((i) => i.type === "LC"); return lc ? { primary: { kind: "submit", key: lc.key, label: label(msg("lead.planOf.637")) }, secondary: { kind: "sheet", key: lc.key, label: label(msg("lead.planOf.665")) } } : {}; }
    // (paid at its bank: its transfer confirmation sent, or its word that it paid)
    // (to the first supplier, or a further one under its own deal against its own proforma: audit SCN-007)
    case "advance.pay": { const seller = a.act.deal, proof = seller ? dealRow(s, seller, "P-SETTLE") : s.checklist.find((i) => i.type === "SETTLE" && !rowDeal(s, i));
      const paid: Action = { kind: "payment", act: "paid", ...(seller ? { seller } : {}), label: label(msg("lead.planOf.681")) };
      return proof ? { primary: { kind: "submit", key: proof.key, label: label(msg("lead.planOf.637")) }, secondary: paid } : { primary: paid }; }
    case "advance.confirm": return { primary: { kind: "payment", act: "arrived", ...(a.act.deal ? { seller: a.act.deal } : {}), label: label(msg("lead.planOf.604")) } };
    case "collection.take": return { step, ...(space ? { primary: { kind: "link", href: `/request/?t=${space.token}#steps`, label: label(msg("lead.planOf.15")) } } : {}) };
    case "collection.instruct": return { primary: { kind: "link", href: "#collection", label: label(msg("lead.planOf.746")) } };
    // (and what the collecting bank advised missing, sent the same way; URC 522 Art. 12(a))
    case "set.originals": case "short.send": return { primary: atSet("#set-originals") };
    // (the bank's own document, its request for payment or acceptance: sending it is presenting them; URC 522 Art. 5)
    case "credit.advise": case "collection.present": return { step, primary: { ...atSet("#advice"), label: label(msg("lead.planOf.313", { requestName: { docType: "BANKADV", short: true } })) } };
    // (the seller presents from its bank card on the file; held by Sila's check, it reviews and decides there)
    case "set.present": return { step, primary: { kind: "link", href: "#bank", label: label(msg(held ? "lead.planOf.751" : "lead.planOf.755")) } };
    // (the importer opens the bank's request for payment: its advice, the documents it holds)
    case "importer.honour": case "draft.pay": return { step, primary: { ...atSet(), label: label(msg("lead.planOf.177")) } };
    // (the applicant's answer to the refusal, given at the set: "Answer the refusal")
    case "waiver.answer": return { step, primary: { ...atSet(), label: label(msg("lead.planOf.161")) } };
    case "set.receive": case "short.receive": case "credit.examine": case "credit.decide": case "credit.return": case "set.again": case "documents.release": case "draft.record": case "proceeds.remit":
      return { step, primary: atSet() };
    // (refused: recorded at the set; the seller instructs on it, and the bank acts there, presenting again with its advice)
    case "collection.unpaid": return { step, primary: atSet() };
    case "unpaid.instruct": return { primary: { ...atSet(), label: label(msg("lead.planOf.287")) }, secondary: message(s.bank) };
    case "unpaid.act": return { step, primary: atSet(set && unpaidInstructionKind(set) === "amend" ? "#advice" : "") };
    // (the sale off with the collection: agreed with the seller first, outside Sila)
    case "goods.instruct": return { primary: { kind: "goodsInstruction", label: label(msg("lead.planOf.300")) }, secondary: message(s.bank) };
    case "file.close": return { primary: { kind: "close", label: label(msg("plan.file.close", { form: { key: "do" }, org: { org: s.importer } })) }, secondary: message(s.exporter) };
    case "originals.return": return { primary: { kind: "link", href: "#originals-back", label: label(msg("lead.planOf.251")) } };
    case "originals.send": return { primary: { kind: "link", href: "#originals", label: label(msg("lead.planOf.251")) } };
    // (the goods in before the original bills: the importer's bank's shipping guarantee may stand in, offered beside it)
    case "originals.receive": return { primary: { kind: "billsIn", label: label(msg("lead.planOf.220")) }, ...(canRecordGuarantee(st, s, me.actor) ? { secondary: { kind: "guarantee", label: label(msg("lead.planOf.90")) } } : {}) };
    // (the eBL's own page: its link's for a company working from one, its workspace's otherwise)
    // (verified from its link where it works from one, else on its account's papers)
    // (the eBL's holder: registers from its link first; then gives its papers on its account, a member, else from its link)
    case "holder.verify": {
      const o = st.orgs[me.org.id];
      if (!o?.member) return req ? { primary: { kind: "link", href: `/request/?t=${req.token}#register`, label: label(msg("lead.planOf.228")) } } : {};
      return { primary: { kind: "link", href: "/trade/papers/", label: label(msg("lead.planOf.229")) } };
    }
    case "issuer.verify": case "shipper.verify": return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#verify` : "/trade/papers/", label: label(msg("lead.planOf.231")) } };
    case "line.name": return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#line` : "#line", label: label(msg("checklist.nameAgentWords.1", { as: { msg: msg("word.term", { term: termOf(s, "carrier") }) } })) } };
    case "bl.draft": case "bl.issue": case "bl.amend": return { primary: { kind: "link", href: req ? `/request/bl/?t=${req.token}` : `/trade/bl/?id=${s.id}`, label: label(msg(id === "bl.issue" ? "lead.planOf.730" : "lead.planOf.722")) } };
    case "bl.check": return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#draft` : `/trade/bl/?id=${s.id}`, label: label(msg("lead.planOf.openDraft")) } };
    case "ebl.release": case "ebl.give": return { primary: { kind: "link", href: me.via ? `/request/?t=${me.via}#ebl` : "/trade/#titles", label: label(msg("lead.planOf.239")) } };
    // (the act itself, signed from the lead, as a surrender is: its page's card offers only the endorsements; run C25)
    case "ebl.toPaper": { const doc = eblHeldDoc(st, s, me.org.id); return doc ? { primary: { kind: "toPaper", doc: doc.id, label: label(msg("lead.planOf.askPaper")) } } : {}; }
    case "ebl.pass": case "ebl.forward": case "ebl.amendAsk": return { primary: { kind: "link", href: "/trade/#titles", label: label(msg("lead.planOf.239")) } };
    case "ebl.surrender": { const doc = eblHeldDoc(st, s, me.org.id), e = eblOf(doc), to = e ? surrenderee(st, s, e) : undefined;
      const no = lastEblStep(doc, "surrendered");
      if (doc && no?.code === "SREJ" && no.by) return { primary: { kind: "surrender", doc: doc.id, label: label(msg("lead.planOf.98", { by: { org: no.by } })) }, secondary: message(no.by) };
      return doc ? { primary: { kind: "surrender", doc: doc.id, label: label(to ? msg("lead.planOf.100", { line: { org: to } }) : msg("lead.planOf.688")) } } : {}; }
    case "ebl.acceptRecord": { const d = eblDocsOf(st, s).find((x) => canRecordSurrenderAccepted(st, me.actor, x));
      return d ? { primary: { kind: "surrenderAccepted", doc: d.id, label: label(msg("lead.planOf.recordAcceptance")) } } : {}; }
    case "ebl.issuePaper": case "ebl.accept": return { primary: { kind: "link", href: me.via ? `/request/?t=${me.via}#ebl` : "/trade/#asked", label: label(msg("lead.planOf.15")) } };
    // (the financing card on the bank's space for the file: its decision)
    case "financing.answer": return { primary: { kind: "link", href: space ? `/request/?t=${space.token}#financing` : `/trade/shipment/?id=${s.id}#financing`, label: label(msg("lead.planOf.325")) } };
    // (the documents the importer sends on itself: all at once, or each by hand)
    case "documents.sendOn": return { primary: { kind: "send", label: label(msg("lead.planOf.210")) }, secondary: { kind: "release", label: label(msg("lead.planOf.211")) } };
    case "goods.release": return { primary: { kind: "link", href: space ? `/request/?t=${space.token}#goods` : `/trade/shipment/?id=${s.id}#goods`, label: label(msg("lead.planOf.423")) } };
    // (at the carrier's agent's counter, outside Sila: the agent is who it writes to)
    case "do.collect": return { primary: message(s.agent ?? s.line) };
    case "declaration.prepare": case "declaration.approve": case "declaration.file": return me.ws === "broker" ? { primary: sheet } : {};
    case "credit.amend": { const lc = s.checklist.find((i) => i.type === "LC"); return lc ? { primary: { kind: "submit", key: lc.key, label: label(msg("lead.planOf.637")) } } : {}; }
    case "amendment.answer": return { primary: { kind: "link", href: "#amendment", label: label(msg("lead.planOf.621")) } };
    case "cancel.send": case "cancel.answer": case "cancel.record":
      return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#credit-cancel` : "#credit-cancel", label: label(msg(id === "cancel.send" ? "lead.planOf.572" : id === "cancel.answer" ? "lead.planOf.621" : "lead.planOf.318")) } };
    // (settled with its bank in the bank's own system: its release recorded here; the link to send a bank that hasn't
    // joined the file, else a message to it)
    case "bank.settle": { const r = s.bank && !bankJoined(st, s, s.bank) ? st.requests.filter((x) => x.shipment === s.id && x.to === s.bank && requestOpen(x) && !!x.token).pop() : undefined;
      // (the goods in and the original bills still at the bank: its shipping guarantee in their place, offered beside it)
      const sg: Action | undefined = canRecordGuarantee(st, s, me.actor) ? { kind: "guarantee", label: label(msg("lead.planOf.90")) } : undefined;
      return { primary: { kind: "bankRelease", label: label(msg("lead.planOf.113")) }, secondary: r ? { kind: "share", request: r.id, label: label(msg("lead.planOf.114")) } : sg ?? message(s.bank) }; }
    // (the bank's shipping guarantee: an original handed in for it, the guarantee returned to the bank, cancelled there)
    case "guarantee.handIn": return { primary: { kind: "guaranteeBack", label: label(msg("lead.planOf.214")) }, ...(message(s.agent) ? { secondary: message(s.agent) } : {}) };
    case "guarantee.toBank": return { primary: { kind: "guaranteeToBank", label: label(msg("lead.planOf.223")) }, ...(message(guaranteeBank(s)) ? { secondary: message(guaranteeBank(s)) } : {}) };
    case "guarantee.cancel": return { primary: { kind: "guaranteeCancel", label: label(msg("lead.planOf.318")) } };
    case "release.record": return { primary: { kind: "released", label: label(msg("lead.planOf.483")) } };
    default: return {};
  }
}

/**
 * The file's step list from the act table (acts.ts stepsNow): each step, where it stands and who does it, with the
 * documents its acts send. A step's day is the one the file's dates give it (process.ts stepsOf).
 */
export function stepsFromActs(st: State, s: Shipment, now: number): Step[] {
  const live = stepsNow(st, s, now);
  const drawn = stepsOf(s, now, !creditPending(st, s), st.bankSets ?? [], st.docs, new Map(live.map((x) => [x.key, x.state]))), dated = new Map(drawn.map((x) => [x.key, x]));
  // (in the order the file's steps fall due, as every party reads them: the broker's papers where they are due, after the
  // supplier's documents and before the loading; steps-order, manual run 2)
  // (the whole file's order where the view carries it, so a party shown less of the file reads its steps in the same
  // order as everyone; a step that order doesn't have stays after the step it followed: one rank each, a total order)
  const order = s.stepOrder?.length ? s.stepOrder : drawn.map((x) => x.key);
  let prev = -1;
  const rank = new Map(live.map((x) => { const i = order.indexOf(x.key); prev = i >= 0 ? i : prev + 0.001; return [x.key, prev] as const; }));
  return [...live].sort((x, y) => rank.get(x.key)! - rank.get(y.key)!).map((x): Step => {
    const was = dated.get(x.key), rows = x.acts.flatMap((a) => (a.row ? s.checklist.filter((i) => i.key === a.row) : []));
    // (who does it: whoever the trade gives an act in it still to do; finished, whoever did it. The trade's doer, never the
    // party chasing an act of a company off Sila (CFR's bill of lading is the seller's, Incoterms 2020 A4/A6: audit run 2
    // t3-10); a broker's act before the file names one, a customs broker's, never the importer's alone (OD-12; t3-17))
    const doerOf = (a: ActNow) => a.doer ?? a.org ?? (a.act.by === "broker" ? UNNAMED_BROKER : undefined);
    // (the credit is the importer's to apply for and its bank's to issue: the supplier's proforma is in the step, never the
    // supplier, steps-order.test.ts)
    const inStep = (a: ActNow) => !(x.key === "credit" && a.row && s.checklist.find((i) => i.key === a.row)?.type === "PROFORMA");
    const doing = x.acts.filter((a) => a.state !== "done" && !!doerOf(a) && inStep(a));
    // (a document of the step its issuer, the carrier's agent, is to send before the file names it: the step is that
    // agent's, as the file's brief says it; manual run 1, M3)
    const unnamed = rows.some((i) => isOpen(i) && issuerOf(s, i) === UNNAMED_AGENT);
    // (finished, an act done outside Sila that no one recorded, the delivery order collected at the agent's counter, names
    // no one: Sila saw only the order come in, so the step is its issuer's; run C5, 14 December, "By you and Al-Wafra" to
    // a broker that had done nothing in it)
    const seen = x.acts.filter((a) => inStep(a) && !(a.act.outside && !a.act.recorded));
    const who = unnamed ? [UNNAMED_AGENT] : [...new Set((doing.length ? doing : seen.length ? seen : x.acts.filter(inStep)).map(doerOf).filter((o): o is string => !!o))];
    return { key: x.key, state: x.state, who, items: rows, ...(was?.when ? { when: was.when } : {}), ...(was?.since ? { since: was.since } : {}), ...(was?.released ? { released: true as const } : {}) };
  })
    // (a finished step a party is shown nothing of, no one, no document, no day, is off its list: the broker, withheld
    // the importer's transfer, read "Payment in advance" with nothing under it; run C9)
    .filter((x) => x.state !== "done" || x.who.length || x.items.length || x.when);
}

/** The file's steps, from the act table, each dated as stepsOf dates it. */
export const fileSteps = (st: State, s: Shipment, now: number): Step[] => stepsFromActs(st, s, now);
