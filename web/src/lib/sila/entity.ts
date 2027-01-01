import type { Bi, Tri } from "../i18n";
import { msg, renderBi } from "./msg";
import { catalogued } from "./catalogued";

/**
 * The company behind Sila (audit 228 KBS-08; the owner: Arkan Labs, in the UAE, where the bank account is): its name,
 * where it is registered, its registration number, its registered address and, where it has one, its tax registration
 * number. Filled in once, here, it shows in the Terms, the Privacy policy, the site's footer, the contact page and every
 * receipt; until it is, none of them names it, and no real payment is taken (server pay/setup.ts).
 */
export type SilaEntity = { name: Tri; country: Tri; registration: string; address: Tri; tax?: string };

// (the DIFC Commercial Licence the owner gave on 1 January: licence CL15290, DIFC Registrar of Companies; not registered
// for UAE VAT, so no tax registration number: Q7)
/** The office unit as the licence prints it. */
const OFFICE_UNIT = "IH-00-01-03-OF-05";
export const SILA_ENTITY: SilaEntity | null = {
  name: catalogued("entity.name"), country: catalogued("entity.country"), registration: "CL15290", address: renderBi(msg("entity.address", { unit: { code: OFFICE_UNIT } })),
};

/** The sentence that names the company behind Sila: in full once its registration is set, else by its name alone, in the
 * Terms, the Privacy policy, the footer and the contact page (the owner, 31 December: "Sila is operated by Arkan Labs"). */
export function entityWords(o: SilaEntity | null = SILA_ENTITY): Bi {
  return o ? renderBi(msg("billing.entity", { name: { text: o.name }, country: { text: o.country }, registration: { code: o.registration }, address: { text: o.address } }))
    : renderBi(msg("billing.operator"));
}
