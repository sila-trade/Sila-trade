import type { Bi } from "../i18n";
import { adviceWords, collectionStepsWords, collectionTermsLine, draweeSaidWords, goodsAtBankWords, instructBankWords, presentationAnswerWords, recordActWords, sendAdviceWords, sendOriginalsWords, setAtBankWords, waiverAnswerWords } from "./bank-words";
import { canActOnSet, canAnswerPresentation, canReleaseGoods, type Actor, canAnswerWaiver, canInstructCollection, canSendAdvice, canSendSetOriginals } from "./policy";
import { nextActs } from "./bank";
import { guaranteeLine, originalsLine } from "./bills";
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
  return out;
}
