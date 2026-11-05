import type { Bi } from "../i18n";
import { adviceWords, bankDeskTodo, eblCardWords, bankFileLine, bankReleaseWords, titlePassWords, titleStepWords, callStatus, collectionStepsWords, comingToBankWords, importerBanksSub, presentToBankWords, recordGuaranteeWords, returnGuaranteeWords, sellerBankWords, collectionTermsLine, draweeSaidWords, goodsAtBankWords, instructBankWords, presentationAnswerWords, recordActWords, sendAdviceWords, sendOriginalsWords, setAtBankWords, waiverAnswerWords } from "./bank-words";
import { canActOnSet, canAnswerPresentation, canNameBank, canPresentNow, canRecordBankRelease, canRecordGuarantee, canReleaseGoods, canReturnGuarantee, type Actor, canAnswerWaiver, canInstructCollection, canSendAdvice, canSendSetOriginals } from "./policy";
import { callsOnFile, creditConfirmed, eblWithPresentation, nextActs, presentationDue, titleNextNow } from "./bank";
import { bankRole } from "./view";
import { nowIso } from "./env";
import { eblReady } from "./kyb";
import { guaranteeLine, originalsLine } from "./bills";
import { isOpen, orderOf } from "./engine";
import { askedItemLine, askedWords, declineAskedWords, linkClosedWords, linkHeadWords, orderAnswerWords, orderChangeWords } from "./link-words";
import type { Shipment, State } from "./types";

/**
 * Every sentence a party's screens say about a file, as the rules core gives them (the owner, 5 November: every sentence
 * about a file is a function in the core, the screens lay it out). The walks hold each to what the file says at every
 * step (server/test/journeys.test.ts staleWords), as they do the steps, notices and e-mails. A screen's words join here
 * as they move out of the screen (server/scripts/check-wording.mjs counts the rest).
 */
export function screenWords(st: State, s: Shipment, org: string, a: Actor): { screen: string; words: Bi }[] {
  const out: { screen: string; words: Bi }[] = [];
  const isBi = (v: unknown): v is Bi => !!v && typeof v === "object" && "en" in v && "ar" in v;
  // a company's name on its own (who presented a set, who goods are released to) is a name, not a sentence: it reads the
  // same in both languages where the company gave no Arabic one
  const names = new Set(Object.values(st.orgs).flatMap((o) => [o.name.en, o.short.en]));
  // every sentence in a words function's answer, however nested (its steps, its lists)
  const add = (screen: string, w: unknown): void => {
    if (isBi(w)) { if (w.en && !(w.en === w.ar && names.has(w.en))) out.push({ screen, words: w }); }
    else if (Array.isArray(w)) for (const x of w) add(screen, x);
    else if (w && typeof w === "object") for (const x of Object.values(w)) add(screen, x);
  };
  add("step rows", { originals: originalsLine(st, s, org), guarantee: guaranteeLine(st, s, org) });
  add("card for the goods consigned to the bank", goodsAtBankWords(st, s, org, { can: canReleaseGoods(st, s, a) }));
  for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id)) {
    const card = `card for set ${set.id} at the bank`;
    add(card, setAtBankWords(st, s, set, org));
    // its lines, and the forms on it, each where the card shows it (bank-acts.tsx SetAtBank)
    add(card, [draweeSaidWords(st, s, set), draweeSaidWords(st, s, set, true), adviceWords(st, s, set)]);
    if (set.to && s.payment === "cad" && org !== s.importer) add(card, collectionTermsLine(s));
    if (canSendAdvice(st, s, a, set)) add(card, sendAdviceWords(st, s, set));
    if (canSendSetOriginals(st, s, a, set)) add(card, sendOriginalsWords(st, s, set));
    if (canActOnSet(st, a, set)) for (const k of nextActs(s, set, st.bankSets)) add(card, recordActWords(st, s, set, k));
    if (canInstructCollection(st, s, a, set)) add(card, instructBankWords(st, s, set));
    if (canAnswerWaiver(st, s, a, set)) add(card, waiverAnswerWords(st, set));
    if (canAnswerPresentation(st, s, a, set)) add(card, presentationAnswerWords(st, s, set));
  }
  add("collecting bank's steps", collectionStepsWords(st, s, org));
  // the seller's presentation card, the bank's documents to come, the importer's banks (bank-present.tsx, bank-space.tsx)
  if (org === s.exporter && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) {
    const ebl = eblWithPresentation(st, s, org);
    add("card for the documents to the bank", presentToBankWords(st, s, org, s.bank ? presentationDue(st, s, nowIso()) : undefined, !!ebl && eblReady(st, org) && eblReady(st, ebl.to)));
  }
  if ((org === s.exporter || org === s.bank) && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) {
    if (org === s.bank && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === org)) add("card for the documents coming to the bank", comingToBankWords(st, s));
    add("documents called for", callsOnFile(st, s).map((c) => callStatus(st, c, org)));
  }
  if (org === s.exporter && (s.payment === "lc" || s.payment === "cad")) add("the bank the seller presents through", sellerBankWords(st, s));
  if (org === s.importer && !s.cancelled) add("card for the importer's bank", importerBanksSub(st, s, canNameBank(st, s, a) && !s.bank));
  if (canRecordBankRelease(st, s, a)) add("recording the bank's release", bankReleaseWords(st, s));
  if (canRecordGuarantee(st, s, a)) add("recording the shipping guarantee", recordGuaranteeWords(st, s));
  if (canReturnGuarantee(st, s, a)) add("recording the original handed in", returnGuaranteeWords(st, s, org));
  // the eBL its holder passes on, each step it may take (title-pass.tsx), and a bank's desk and line (titles.tsx)
  for (const doc of s.docs.map((id) => st.docs[id]).filter((d) => d?.ebl?.state === "active" && d.ebl.holder === org)) {
    const withDocs = eblWithPresentation(st, s, org);
    const goes = !!withDocs && canPresentNow(st, s, a) && !!presentationDue(st, s, nowIso());
    add("the eBL's next holder", titlePassWords(st, s, doc, org, goes ? withDocs!.to : undefined));
    add("the eBL's next holder", titleNextNow(st, s, doc.ebl!, doc.consignee).map((x) => titleStepWords(st, doc, x)));
  }
  if (bankRole(s, org)) add("the bank's desk", [bankDeskTodo(st, s, org, a), bankFileLine(st, s, org)]);
  // the eBL's card on the file, for every party it concerns (party-screen.tsx EblHeld)
  const bill = s.checklist.find((i) => (i.type === "BL" || i.type === "EBL") && i.doc), eblDoc = bill?.doc ? st.docs[bill.doc] : undefined;
  if (eblDoc?.ebl) add("card for the eBL", eblCardWords(st, s, eblDoc, org));
  // a party's own page on the file (party-screen.tsx): its head, and each document asked of it with its line
  const o = st.orgs[org], now = Date.parse(nowIso());
  if (o && org !== s.importer) {
    const mine = s.checklist.filter((i) => i.owner === org);
    add("the party's page on the file", [linkHeadWords(st, s, o, { now }), linkClosedWords(st, s, o)]);
    add("the party's page on the file", declineAskedWords(st, s, org));
    if (org === s.exporter) add("the order on the supplier's page", [orderAnswerWords(st, s), orderOf(s)?.change ? orderChangeWords(st, s) : undefined]);
    if (mine.length) add("documents asked of the party", [askedWords(st, s, o, { items: mine.length, left: mine.filter(isOpen).length, fixes: mine.filter((i) => isOpen(i) && i.state === "needs_correction").length, now }),
      ...mine.map((i) => askedItemLine(st, s, i, o, { open: isOpen(i), now }))]);
  }
  return out;
}
