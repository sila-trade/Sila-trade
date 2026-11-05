import type { Bi } from "../i18n";
import { collectionStepsWords, goodsAtBankWords, setAtBankWords } from "./bank-words";
import { guaranteeLine, originalsLine } from "./bills";
import { canReleaseGoods, type Actor } from "./policy";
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
  // every sentence in a words function's answer, however nested (its steps, its lists)
  const add = (screen: string, w: unknown): void => {
    if (isBi(w)) out.push({ screen, words: w });
    else if (Array.isArray(w)) for (const x of w) add(screen, x);
    else if (w && typeof w === "object") for (const x of Object.values(w)) add(screen, x);
  };
  add("step rows", { originals: originalsLine(st, s, org), guarantee: guaranteeLine(st, s, org) });
  add("card for the goods consigned to the bank", goodsAtBankWords(st, s, org, { can: canReleaseGoods(st, s, a) }));
  for (const set of (st.bankSets ?? []).filter((x) => x.shipment === s.id)) add(`card for set ${set.id} at the bank`, setAtBankWords(st, s, set, org));
  add("collecting bank's steps", collectionStepsWords(st, s, org));
  return out;
}
