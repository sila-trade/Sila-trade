import type { Bi, Tri } from "../i18n";
import { msg, renderBi } from "./msg";

/**
 * The company behind Sila (audit 228 KBS-08; the owner: Arkan Labs, in the UAE, where the bank account is): its name,
 * where it is registered, its registration number, its registered address and, where it has one, its tax registration
 * number. Filled in once, here, it shows in the Terms, the Privacy policy, the site's footer, the contact page and every
 * receipt; until it is, none of them names it, and no real payment is taken (server pay/setup.ts).
 */
export type SilaEntity = { name: Tri; country: Tri; registration: string; address: Tri; tax?: string };

export const SILA_ENTITY: SilaEntity | null = null;

/** The sentence that names the company behind Sila: in full once its registration is set, else by its name alone, in the
 * Terms, the Privacy policy, the footer and the contact page (the owner, 31 December: "Sila is operated by Arkan Labs"). */
export function entityWords(o: SilaEntity | null = SILA_ENTITY): Bi {
  return o ? renderBi(msg("billing.entity", { name: { text: o.name }, country: { text: o.country }, registration: { code: o.registration }, address: { text: o.address } }))
    : renderBi(msg("billing.operator"));
}
