import type { Bi } from "../i18n";
import { awaitingOriginals, bankOpen, callsOnFile, creditConfirmed, eblWithPresentation, nextActs, presentationDue } from "./bank";
import { adviceWords, amendmentWords, callStatus, collectionTermsLine, comingToBankWords, decideByWords, docsCount, draweeSaidWords, goodsAtBankWords, importerBankRow, importerBanksSub, instructBankWords, presentationAnswerWords, presentedSetOf, presentSetWords, presentToBankWords, recordActWords, sellerBankWords, sendAdviceWords, sendOriginalsWords, setAtBankWords, setStandingWords, waiverAnswerWords } from "./bank-words";
import { isOpen } from "./engine";
import { eblReady } from "./kyb";
import { type Actor, bankJoined, billNotHeld, canActOnSet, canAnswerAmendment, canAnswerPresentation, canAnswerWaiver, canInstructCollection, canNameBank, canPresentNow, canPresentSet, canReceiveOriginals, canReleaseGoods, canSendAdvice, canSendSetOriginals, eblActive, saleBeforeRelease } from "./policy";
import type { BankSet, Shipment, State } from "./types";
import { bankAtWork, bankSpace } from "./view";

const b = (en: string, ar: string): Bi => ({ en, ar });

// The bank's cards on a file (bank-acts.tsx, bank-present.tsx, bank-space.tsx), each as one reader sees it: whether it shows, which of
// its lines and forms show, and what each says. The screen lays it out and decides nothing; the walks read the same
// (screen-words.ts), so what the walks hold to the file is what the screen shows (the owner, 5 November: the same
// scenario reads the same, for every company).

/** The card for a presented set, for one reader; undefined where it doesn't show. */
export function setCard(st: State, s: Shipment, set: BankSet, org: string, a: Actor) {
  const present = canPresentSet(st, s, a, set);
  // (a set not presented yet shows to its seller, who presents it from here)
  if (!set.to && !present && !(set.org === org && org === s.exporter)) return undefined;
  // with an eBL on the file the documents are released by endorsing it to the importer, never recorded apart; a
  // collection is presented to the importer by sending it the bank's advice; under Murabaha the documents are the
  // bank's until it sells the goods, released once sold
  const viaEbl = eblActive(st, s), acting = canActOnSet(st, a, set), next = acting ? nextActs(s, set, st.bankSets) : [];
  const acts = next.filter((k) => (k !== "released" || !viaEbl) && (k !== "presented" || s.payment !== "cad") && ((k !== "released" && k !== "accepted") || saleBeforeRelease(s)));
  const seesAdvice = !!set.advice && (org === s.importer || org === set.to);
  return {
    present,
    /** the acts the bank may record here */
    acts,
    /** released by endorsing the eBL, said instead of recorded */
    toEndorse: viaEbl && acting && next.includes("released"),
    /** the bank's advice: shown, and with which presentation it went (its number is the act's), or on its own line */
    seesAdvice,
    advisedBy: set.advice?.ref ? (set.acts ?? []).findLastIndex((x) => x.kind === "presented" && x.ref === set.advice!.ref) : -1,
    /** the applicant's answer to a refusal, in its place: after the act it answers */
    waiverAfter: set.waiver ? (set.acts ?? []).findLastIndex((x) => x.at <= set.waiver!.at) : -1,
    words: setAtBankWords(st, s, set, org),
    presentWords: present ? presentSetWords(st, s, set) : undefined,
    drawee: set.drawee ? draweeSaidWords(st, s, set) : undefined,
    atMaturity: set.atMaturity ? draweeSaidWords(st, s, set, true) : undefined,
    advice: seesAdvice ? adviceWords(st, s, set) : undefined,
    // the seller's instruction is for its bank: the importer sees what it is asked (the amount, the charges, the tenor)
    terms: set.to && s.payment === "cad" && s.collectionTerms && org !== s.importer ? collectionTermsLine(s) : undefined,
    sendAdvice: canSendAdvice(st, s, a, set) ? sendAdviceWords(st, s, set) : undefined,
    sendOriginals: canSendSetOriginals(st, s, a, set) ? sendOriginalsWords(st, s, set) : undefined,
    receiveOriginals: canReceiveOriginals(st, s, a, set),
    record: acts.map((k) => recordActWords(st, s, set, k)),
    instruct: canInstructCollection(st, s, a, set) ? instructBankWords(st, s, set) : undefined,
    waiver: canAnswerWaiver(st, s, a, set) ? waiverAnswerWords(st, set) : undefined,
    presentation: canAnswerPresentation(st, s, a, set) ? presentationAnswerWords(st, s, set) : undefined,
  };
}
export type SetCard = NonNullable<ReturnType<typeof setCard>>;

/** Each document called for, in or still to come, and where it stands as the reader reads it. */
const callsOf = (st: State, s: Shipment, org: string) => callsOnFile(st, s).map((c) => ({ call: { type: c.type, doc: c.doc, in: c.in }, status: callStatus(st, c, org) }));
export type CardCall = ReturnType<typeof callsOf>[number];

/** The seller's card for presenting to the buyer's bank (bank-present.tsx PresentToBank), for one reader; undefined where it
 * doesn't show. `now`: the day the presentation is worked out for. */
export function presentCard(st: State, s: Shipment, org: string, a: Actor, now: string) {
  if (org !== s.exporter || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return undefined;
  const set = presentedSetOf(st, s), due = s.bank ? presentationDue(st, s, now) : undefined;
  // the eBL the seller holds goes with the documents, under the same signature, when the bank is its next holder
  const ebl = eblWithPresentation(st, s, org), eblGoes = !!ebl && eblReady(st, org) && eblReady(st, ebl.to);
  const words = presentToBankWords(st, s, org, due, eblGoes);
  // presented: where the bank stands on them, and the set itself; presented without a set of its own here: nothing
  if (words.presented && !set) return undefined;
  return {
    words, set, due, ebl, eblGoes,
    can: canPresentNow(st, s, a),
    sendOriginals: set && words.presented && canSendSetOriginals(st, s, a, set) ? sendOriginalsWords(st, s, set) : undefined,
    // (before anything is due: each document called for, in or still to come)
    calls: !words.presented && !due && s.bank ? callsOf(st, s, org) : undefined,
  };
}

/** The buyer's bank before anything is presented to it (bank-present.tsx ComingToBank); undefined where it doesn't show. */
export function comingCard(st: State, s: Shipment, org: string) {
  if (org !== s.bank || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return undefined;
  if ((st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === org)) return undefined;
  return { words: comingToBankWords(st, s), calls: callsOf(st, s, org) };
}

/** The importer's card for its banks on the file (bank-space.tsx BankSpaceCard); undefined where it doesn't show. */
export function importerBanksCard(st: State, s: Shipment, org: string, a: Actor) {
  if (org !== s.importer || s.cancelled) return undefined;
  // the importer's own banks: the seller's bank has its link from the seller, never the importer's to manage
  const banks = [...new Set(st.requests.filter((r) => r.shipment === s.id && r.from === s.importer && st.orgs[r.to]?.kind === "bank").map((r) => r.to))];
  if (!banks.length && s.payment !== "lc" && s.payment !== "cad") return undefined;
  // paid through the banks: the bank the credit or the collection goes through, named first
  const unnamed = canNameBank(st, s, a) && !s.bank;
  // the bank's part on the file done (the documents released under the credit, the collection settled): its space
  // shows as finished, nothing more to send it (the owner, 3 November)
  const done = (bank: string) => bank === s.bank && !!s.bankSettled;
  return {
    unnamed, allDone: banks.length > 0 && banks.every(done),
    sub: importerBanksSub(st, s, unnamed),
    banks: banks.map((bank) => {
      const space = !!bankSpace(st, s, bank), finished = done(bank);
      const last = st.requests.filter((r) => r.shipment === s.id && r.to === bank).sort((x, y) => y.at.localeCompare(x.at))[0];
      const owed = s.checklist.some((i) => i.owner === bank && isOpen(i));
      return { bank, row: importerBankRow(st, s, bank), last,
        sendMore: space && !finished, close: (space || owed) && !finished && !bankAtWork(st, s, bank),
        // (a bank that hasn't joined the file hears of it only by the link the importer sends it)
        notOnSila: space && !!last && !finished && !bankJoined(st, s, bank) };
    }),
  };
}

/** The bank the seller presents through, on its card (bank-space.tsx SellerBankLine); undefined where it doesn't show. */
export function sellerBankCard(st: State, s: Shipment, org: string) {
  if (org !== s.exporter || (s.payment !== "lc" && s.payment !== "cad")) return undefined;
  const named = s.sellerBank ? st.orgs[s.sellerBank] : undefined;
  const link = named && !bankJoined(st, s, named.id) ? st.requests.find((r) => r.shipment === s.id && r.to === named.id && r.from === s.exporter && r.state === "open") : undefined;
  return { named, link, words: sellerBankWords(st, s) };
}

/** The goods consigned to the bank, on its link (bank-acts.tsx GoodsAtBank); undefined where it doesn't show. */
export function goodsCard(st: State, s: Shipment, org: string, a: Actor) {
  const hold = s.bankHold;
  // with an eBL, the bank releases the goods by endorsing it to the importer (its own card): nothing here till then
  if (!hold || hold.bank !== org || (!hold.released && eblActive(st, s))) return undefined;
  const can = canReleaseGoods(st, s, a), words = goodsAtBankWords(st, s, org, { can })!;
  // released; or what it says while the bank can't release them yet; or the release itself
  const form = !hold.released && can && (saleBeforeRelease(s) || !!words.ended) && !billNotHeld(st, s, org);
  return { released: !!hold.released, form, words };
}

/** An amendment to the credit, on the seller's link, to accept or reject (bank-acts.tsx AmendmentAnswer). */
export function amendmentCard(st: State, s: Shipment, a: Actor) {
  const d = s.docs.map((id) => st.docs[id]).find((x) => x?.type === "LC" && x.amendment?.state === "pending" && canAnswerAmendment(st, s, a, x.id));
  if (!d) return undefined;
  // what it changes, against the credit in force: an amendment the beneficiary rejected never changed it (UCP 600, Art. 10)
  let was = d.supersedes ? st.docs[d.supersedes] : undefined;
  while (was?.amendment && was.amendment.state !== "accepted") was = was.supersedes ? st.docs[was.supersedes] : undefined;
  return { doc: d, was, words: amendmentWords(st, d) };
}

/** On the bank's link: the sets presented to it, or (the seller's bank) those that went through it (bank-acts.tsx
 * PresentedToYou); undefined where there are none. */
export function presentedCard(st: State, s: Shipment, org: string) {
  const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === org || x.via === org)).sort((x, y) => (y.presentedAt ?? "").localeCompare(x.presentedAt ?? ""));
  if (!sets.length) return undefined;
  const through = sets.every((x) => x.via === org);
  return {
    title: through ? b("Presented through you", "مقدّمة عبركم") : s.payment === "lc" ? b("Presented under the credit", "مقدّمة بموجب الاعتماد") : b("For collection", "للتحصيل"),
    sets: sets.map((x) => {
      const todo = x.to === org && bankOpen(s, x, st.bankSets), next = todo ? nextActs(s, x, st.bankSets) : [];
      const deciding = next.includes("complying") || next.includes("discrepant"), waiting = !next.length && awaitingOriginals(x);
      // the examination's deadline while the decision is to make; after it, the set to open (what to do next is the
      // bank's banner's: an act's name is its record, never an order to act)
      const todoLabel = !todo ? undefined : s.payment === "lc" && deciding && decideByWords(x) ? decideByWords(x)
        : !deciding && next.length ? b("Open", "افتحوا") : awaitingOriginals(x) ? (x.docs.some((id) => !!st.docs[id]?.ebl) ? b("Waiting for the eBL", "بانتظار سند الشحن الإلكتروني") : b("Waiting for the originals", "بانتظار الأصول")) : b("Record your decision", "سجّلوا قراركم");
      return { set: x, count: docsCount(x.docs.length), standing: setStandingWords(st, s, x, org), todo: todoLabel, waiting };
    }),
  };
}
