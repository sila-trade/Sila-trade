import type { Bi } from "../i18n";
import { landIn } from "./engine";
import { HOME } from "./home";
import { INCOTERMS } from "./incoterms";
import type { Mode } from "./types";

// What the new-shipment form says of each Incoterms 2020 rule (components/sila/new-shipment.tsx): who does what under
// it, for the way the goods travel, as a function of the mode and the home country.

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Every Incoterms 2020 rule, whatever the way the goods travel, each in a line, by who books and pays the main
 * transport: the importer under E and F terms, the supplier under C and D terms. A sea rule chosen for air or road
 * says so, and names the rule ICC gives for that transport; the contract still decides.
 */
const CARRIAGE_NOUN: Record<Mode, Bi> = { sea: b("sea freight", "الشحن البحري"), air: b("air freight", "الشحن الجوي"), land: b("trucking", "النقل البري") };
const BY: Record<Mode, Bi> = { sea: b("sea", "البحري"), air: b("air transport", "النقل الجوي"), land: b("road transport", "النقل البري") };
/** a sea rule on a file by air or road: said to be one, with the rule for any transport in its place */
const seaRule = (m: Mode, h: Bi, instead: string): Bi => m === "sea" ? h
  : b(`${h.en}. A sea rule: ${instead} fits ${BY[m].en}`, `${h.ar}. قاعدة للنقل البحري، وتناسب ${instead} ${BY[m].ar}`);
const HINTS: Record<(typeof INCOTERMS)[number], (m: Mode) => Bi> = {
  EXW: () => b("You collect the goods at the supplier's premises", "تستلمون البضاعة من مقر المورد"),
  FCA: (m) => m === "sea" ? b("The supplier hands the goods to your forwarder in its country", "يسلّم المورد البضاعة لوكيل شحنكم في بلده")
    : m === "air" ? b("The supplier hands the goods to your forwarder or airline", "يسلّم المورد البضاعة لوكيل شحنكم أو شركة الطيران")
      : b("The supplier hands the goods to your trucking company", "يسلّم المورد البضاعة لشركة النقل التي تختارونها"),
  FAS: (m) => seaRule(m, m === "sea" ? b("The supplier places the goods alongside the ship you book", "يضع المورد البضاعة بجانب السفينة التي تحجزونها")
    : b("The supplier places the goods alongside the transport you book", "يضع المورد البضاعة بجانب النقل الذي تحجزونه"), "FCA"),
  FOB: (m) => seaRule(m, m === "sea" ? b("The supplier loads the goods on the ship you book", "يحمّل المورد البضاعة على السفينة التي تحجزونها")
    : b("The supplier loads the goods on the transport you book", "يحمّل المورد البضاعة على النقل الذي تحجزونه"), "FCA"),
  CFR: (m) => seaRule(m, b(`The supplier pays the ${CARRIAGE_NOUN[m].en} to ${landIn(HOME.country).en}, and you insure the goods`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} حتى ${landIn(HOME.country).ar}، وتؤمّنون أنتم البضاعة`), "CPT"),
  CIF: (m) => seaRule(m, b(`The supplier pays the ${CARRIAGE_NOUN[m].en} and the insurance to ${landIn(HOME.country).en}`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} والتأمين حتى ${landIn(HOME.country).ar}`), "CIP"),
  // by sea, the C rules for any transport pass the risk when the goods reach the first carrier, not on board
  CPT: (m) => m === "sea" ? b(`The supplier hands the goods to the carrier at its terminal and pays the sea freight to ${landIn(HOME.country).en}. You insure the goods`, `يدفع المورد الشحن البحري حتى ${landIn(HOME.country).ar} ويسلّم البضاعة للناقل في محطته، وتؤمّنون أنتم البضاعة`)
    : b(`The supplier pays the ${CARRIAGE_NOUN[m].en} to ${landIn(HOME.country).en}, and you insure the goods`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} حتى ${landIn(HOME.country).ar}، وتؤمّنون أنتم البضاعة`),
  CIP: (m) => m === "sea" ? b(`The supplier pays the sea freight and the insurance to ${landIn(HOME.country).en}, handing the goods to the carrier at its terminal`, `يدفع المورد الشحن البحري والتأمين حتى ${landIn(HOME.country).ar} ويسلّم البضاعة للناقل في محطته`)
    : b(`The supplier pays the ${CARRIAGE_NOUN[m].en} and the insurance to ${landIn(HOME.country).en}`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} والتأمين حتى ${landIn(HOME.country).ar}`),
  DAP: () => b(`The supplier delivers to ${landIn(HOME.country).en}, and you clear customs`, `يسلّم المورد البضاعة في ${landIn(HOME.country).ar}، وتخلّصونها أنتم جمركياً`),
  DPU: () => b(`The supplier delivers and unloads the goods in ${landIn(HOME.country).en}, and you clear customs`, `يسلّم المورد البضاعة في ${landIn(HOME.country).ar} ويفرّغها، وتخلّصونها أنتم جمركياً`),
  DDP: () => b(`The supplier delivers to ${landIn(HOME.country).en}, cleared and with the duty paid`, `يسلّم المورد البضاعة في ${landIn(HOME.country).ar} مخلّصة ومدفوعة الرسوم`),
};
/** The rules a file may be opened on, in the table's order: all of them, by any transport. */
export const incotermChoices = (m: Mode) => INCOTERMS.map((k) => ({ k: k as string, hint: HINTS[k](m) }));

/** A rule as its help names it: "FOB (Incoterms 2020)". */
export const incotermTitle = (rule: string): Bi => b(`${rule} (Incoterms 2020)`, `${rule} (إنكوترمز 2020)`);
