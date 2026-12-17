import { termsWords } from "./catalog";
import { msg, renderBi, fragment } from "./msg";
import type { Bi } from "../i18n";
import { landIn, landInMsg } from "./engine";
import { HOME } from "./home";
import { INCOTERMS } from "./incoterms";
import type { Mode } from "./types";
import { modeTerms } from "./mode-words";

// What the new-shipment form says of each Incoterms 2020 rule (components/sila/new-shipment.tsx): who does what under
// it, for the way the goods travel, as a function of the mode and the home country.

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Every Incoterms 2020 rule, whatever the way the goods travel, each in a line, by who books and pays the main
 * transport: the importer under E and F terms, the supplier under C and D terms. A sea rule chosen for air or road
 * says so, and names the rule ICC gives for that transport; the contract still decides.
 */
/** a sea rule on a file by air or road: said to be one, with the rule for any transport in its place */
const seaRule = (m: Mode, h: Bi, instead: string): Bi => m === "sea" ? h
  : renderBi(msg("incoterm.seaRule", { h: { text: h }, instead: { code: instead }, by: { text: modeTerms(m).transport } }));
// the supplier pays the main carriage to Kuwait (CFR, CPT), and the insurance too (CIF, CIP)
// (`client`: said to the customs broker opening the file for its client)
const supplierPays = (m: Mode, insured: boolean, client = false): Bi => renderBi(msg("incoterm.supplierPays", { carriage: { text: modeTerms(m).freight }, insured: { key: insured ? "yes" : "no" }, land: { text: landIn(HOME.country) }, buyer: { key: client ? "client" : "you" } }));
// (the F rules by sea name the vessel the buyer books, or charters for goods in bulk: run C18, where the buyer's
// charter read as a booking; mode-words.ts carriageOf)
const HINTS: Record<(typeof INCOTERMS)[number], (m: Mode, bulk: boolean, client: boolean) => Bi> = {
  EXW: (_m, _b, client) => client ? b("Your client collects the goods at the supplier's premises", "يستلم عميلكم البضاعة من مقر المورد") : b("You collect the goods at the supplier's premises", "تستلمون البضاعة من مقر المورد"),
  FCA: (m, _b, client) => renderBi(msg("incoterm.handed", { to: { text: client ? modeTerms(m).clientHandedTo : modeTerms(m).handedTo } })),
  FAS: (m, bulk, client) => seaRule(m, renderBi(msg("incoterm.alongside", { craft: { text: modeTerms(m === "sea" ? { mode: m, bulk } : undefined)[client ? "clientBooks" : "youBook"] } })), "FCA"),
  FOB: (m, bulk, client) => seaRule(m, renderBi(msg("incoterm.onBoard", { craft: { text: modeTerms(m === "sea" ? { mode: m, bulk } : undefined)[client ? "clientBooks" : "youBook"] } })), "FCA"),
  CFR: (m, _b, client) => seaRule(m, supplierPays(m, false, client), "CPT"),
  CIF: (m, _b, client) => seaRule(m, supplierPays(m, true, client), "CIP"),
  // by sea, the C rules for any transport pass the risk when the goods reach the first carrier, not on board
  CPT: (m, _b, client) => m === "sea" ? renderBi(msg("incoterm.HINTS.1", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } }))
    : supplierPays(m, false, client),
  CIP: (m, _b, client) => m === "sea" ? renderBi(msg("incoterm.HINTS.2", { country: { msg: landInMsg(HOME.country) } }))
    : supplierPays(m, true, client),
  DAP: (_m, _b, client) => renderBi(msg("incoterm.HINTS.3", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } })),
  DPU: (_m, _b, client) => renderBi(msg("incoterm.HINTS.4", { country: { msg: landInMsg(HOME.country) }, buyer: { key: client ? "client" : "you" } })),
  DDP: () => renderBi(msg("incoterm.HINTS.5", { country: { msg: landInMsg(HOME.country) } })),
};
/** The rules a file may be opened on, in the table's order: all of them, by any transport. `client`: said to the
 * customs broker opening the file for its client. */
export const incotermChoices = (m: Mode, bulk = false, client = false) => INCOTERMS.map((k) => ({ k: k as string, hint: HINTS[k](m, m === "sea" && bulk, client) }));

/** A rule as its help names it: "FOB (Incoterms 2020)". */
export const incotermTitle = (rule: string): Bi => fragment(msg("credit.creditDetails.2", { term: { text: termsWords({ incoterm: rule }) } }));
