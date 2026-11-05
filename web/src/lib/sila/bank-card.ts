import { nextActs } from "./bank";
import { adviceWords, collectionTermsLine, draweeSaidWords, instructBankWords, presentationAnswerWords, presentSetWords, recordActWords, sendAdviceWords, sendOriginalsWords, setAtBankWords, waiverAnswerWords } from "./bank-words";
import { type Actor, canActOnSet, canAnswerPresentation, canAnswerWaiver, canInstructCollection, canPresentSet, canReceiveOriginals, canSendAdvice, canSendSetOriginals, eblActive, saleBeforeRelease } from "./policy";
import type { BankSet, Shipment, State } from "./types";

// A set's card at the bank ("At the bank", bank-acts.tsx SetAtBank), as one reader sees it: whether it shows, which of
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
