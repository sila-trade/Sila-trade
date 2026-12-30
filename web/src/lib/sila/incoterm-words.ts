import { termsWords } from "./catalog";
import { msg, renderBi, fragment } from "./msg";
import type { Bi } from "../i18n";
import { landIn, landInMsg } from "./engine";
import { HOME } from "./home";
import { ANY_MODE_RULE, INCOTERMS, offeredIncoterms, seaRule, termsOf } from "./incoterms";
import type { Mode, State } from "./types";
import { modeTerms, termOf } from "./mode-words";
import { catalogued } from "./catalogued";

// What the new-shipment form says of each Incoterms 2020 rule (components/sila/new-shipment.tsx): who does what under
// it, for the way the goods travel, as a function of the mode and the home country.


// the supplier pays the main carriage to Kuwait (CFR, CPT), and the insurance too (CIF, CIP)
// (`client`: said to the customs broker opening the file for its client)
const supplierPays = (m: Mode, insured: boolean, client = false): Bi => renderBi(msg("incoterm.supplierPays", { carriage: termOf(m, "freight"), insured: { key: insured ? "yes" : "no" }, land: { text: landIn(HOME.country) }, buyer: { key: client ? "client" : "you" } }));
// (the F rules by sea name the vessel the buyer books, or charters for goods in bulk: run C18, where the buyer's
// charter read as a booking; mode-words.ts carriageOf)
const HINTS: Record<(typeof INCOTERMS)[number], (m: Mode, bulk: boolean, client: boolean) => Bi> = {
  EXW: (_m, _b, client) => client ? catalogued("incotermWords.t1") : catalogued("incotermWords.t2"),
  FCA: (m, _b, client) => renderBi(msg("incoterm.handed", { to: { text: client ? modeTerms(m).clientHandedTo : modeTerms(m).handedTo } })),
  // (the sea rules: by air or road, the hint says the rule for any transport that stands for it, incotermChoices)
  FAS: (_m, bulk, client) => renderBi(msg("incoterm.alongside", { craft: { text: modeTerms({ mode: "sea", bulk })[client ? "clientBooks" : "youBook"] } })),
  FOB: (_m, bulk, client) => renderBi(msg("incoterm.onBoard", { craft: { text: modeTerms({ mode: "sea", bulk })[client ? "clientBooks" : "youBook"] } })),
  CFR: (m, _b, client) => supplierPays(m, false, client),
  CIF: (m, _b, client) => supplierPays(m, true, client),
  // by sea, the C rules for any transport pass the risk when the goods reach the first carrier, not on board
  CPT: (m, _b, client) => m === "sea" ? renderBi(msg("incoterm.HINTS.1", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } }))
    : supplierPays(m, false, client),
  CIP: (m, _b, client) => m === "sea" ? renderBi(msg("incoterm.HINTS.2", { country: { msg: landInMsg(HOME.country) } }))
    : supplierPays(m, true, client),
  DAP: (_m, _b, client) => renderBi(msg("incoterm.HINTS.3", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } })),
  DPU: (_m, _b, client) => renderBi(msg("incoterm.HINTS.4", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } })),
  DDP: () => renderBi(msg("incoterm.HINTS.5", { country: { msg: landInMsg(HOME.country) } })),
};
/** The rules a file may be opened on, in the table's order, every one whatever its carriage: by air or road, a sea rule's
 * hint says the rule Incoterms 2020 give instead (audit 228 KRL-07). `client`: said to the customs broker opening the
 * file for its client. */
export const incotermChoices = (m: Mode, bulk = false, client = false) => offeredIncoterms().map((k) => ({ k: k as string,
  hint: m !== "sea" && seaRule(k) ? renderBi(msg("incoterm.seaRuleOff", { instead: { code: ANY_MODE_RULE[k as keyof typeof ANY_MODE_RULE] } })) : HINTS[k](m, m === "sea" && bulk, client) }));

/**
 * Under DDP the seller clears the goods for import and bears Kuwait's duty and taxes (Incoterms 2020 DDP A7, A9), while
 * the importer's broker files the declaration in the importer's name: said to the supplier on its order and to the broker
 * on the request it answers (audit t3-16). No figure of the duty is kept on the file for it (the owner's decision 20).
 * Undefined under every other rule.
 */
export const dutyBySellerWords = (st: Pick<State, "orgs">, s: { incoterm?: string; importer: string }, to: "supplier" | "broker"): Bi | undefined =>
  termsOf(s.incoterm)?.sellerClears ? fragment(msg("terms.ddpDuty", { to: { key: to }, imp: { org: s.importer } }), { st: { docs: {}, ...st } }) : undefined;

/** A rule as its help names it: "FOB (Incoterms 2020)". */
export const incotermTitle = (rule: string): Bi => fragment(msg("credit.creditDetails.2", { term: { text: termsWords({ incoterm: rule }) } }));
