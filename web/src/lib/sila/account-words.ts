import { msg, renderBi, fragment } from "./msg";
import { type Bi } from "../i18n";
import { paperOf } from "./engine";
import { kwDay } from "../format";
import { clock } from "./env";
import type { DocType, OrgKind, State } from "./types";

// What a person's own account page says (app/account/page.tsx): their company's papers, how they sign in, their API
// keys, their e-mail and their time zone, as functions of what Sila holds for them (the owner, 5 November: every
// sentence a screen shows from data is a function in the core, the screens lay it out). Names come in as the reader's
// language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The company's papers Sila holds: a brokerage's licence, a trader's import licence and chamber membership. */
export const companyPapersWords = (broker: boolean, org: string): Bi => broker
  ? fragment(msg("account.companyPapersWords.1", { same: { code: `${org}` } }))
  : renderBi(msg("account.papersHeld", { org: { text: { en: org, ar: org }, owns: true }, il: { docType: "IL" } }));

/** When an authenticator app was set up, or a passkey added. */
/** A company paper's validity where it has one, beside it where the company keeps its papers: run out, it says so there,
 *  where it is renewed (run C8: the broker's licence ran out on 2 March, said on the declaration sheet only). */
export const paperValidityWords = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, org: string, type: DocType): { said: Bi; ran: boolean } | undefined => {
  const d = paperOf(st, org, type);
  if (!d?.validUntil) return undefined;
  const ran = kwDay(d.validUntil) < kwDay(new Date(clock()).toISOString());
  return { said: renderBi(msg("account.paperValidity", { ran: { key: ran ? "yes" : "no" }, date: { date: d.validUntil } })), ran };
};
export const setUpOnWords = (at: string): Bi => renderBi(msg("account.setUpOnWords.1", { at: { date: at } }));
export const addedOnWords = (at: string): Bi => renderBi(msg("account.addedOnWords.1", { at: { date: at } }));
/** Removing a passkey, by its name. */
export const removePasskeyWords = (name?: string): Bi => renderBi(msg("account.removePasskey", { name: { code: name ?? "" } }));

/** What a key does: the person's own systems use Sila as them, at their company, and never sign. */
export const apiKeysWords = (org: string): Bi => renderBi(msg("account.apiKeysWords.1", { same: { code: `${org}` } }));
/** A person holds at most `max` keys. */
export const tooManyKeysWords = (max: number): Bi => renderBi(msg("account.tooManyKeysWords.1", { max: { n: max } }));
/** A key's dates: until when it works, and when it was last used. */
export const keyDatesWords = (k: { expiresAt: string; lastUsedAt: string | null }): Bi => {
  return fragment(msg("account.keyDatesWords.1", { last: { key: k.lastUsedAt ? "yes" : "no" }, until: { date: k.expiresAt }, last2: { date: k.lastUsedAt ?? undefined } }));
};
/** Revoking a key, by its name. */
export const revokeKeyWords = (name: string): Bi => renderBi(msg("account.revokeKeyWords.1", { same: { code: `${name}` } }));

/** A change of e-mail: the link went to the new address, and Sila writes to the current one until it is opened. */
export const emailLinkSentWords = (to?: string | null): Bi => to ? renderBi(msg("account.emailLinkSentWords.1", { to: { code: `${to}` } })) : b("Open the link sent to the new address", "افتحوا الرابط المرسل إلى العنوان الجديد");
export const emailUntilWords = (current: string): Bi => renderBi(msg("account.emailUntilWords.1", { current: { code: `${current}` } }));

/** The device's own time zone, by its name where the browser gives it. */
export const deviceZoneWords = (device?: string | null): Bi => {
  const z = device ? ` (${device.replace(/_/g, " ")})` : "";
  return renderBi(msg("account.deviceZoneWords.1", { z: { code: `${z}` } }));
};

/** A company paper about to expire: renew it, as every new file uses it. */
/** What a renewed paper replaces, as the company that holds it reads it: its shipments and its broker's, its clients'. */
export const paperReplacesWords = (kind: OrgKind): Bi => renderBi(msg("account.paperReplaces", { on: { key: kind === "trading" || kind === "broker" ? kind : "other" } }));
export const renewPaperWords = (doc: Bi): Bi => renderBi(msg("account.renewPaperWords.1", { doc: { text: doc, noun: true } }));
/** A company paper's expiry on the desk's line to renew it: said as past once its day has gone (run C16, N193: "Expires
 * 13 May 2027" read on 17 Sept 2027). */
export const paperExpiresWords = (at: string, now: number): Bi => renderBi(msg("account.paperExpiresWords.1", { at: { date: at }, gone: { key: kwDay(at) < kwDay(new Date(now).toISOString()) ? "yes" : "no" } }));
/** Why the company's papers are needed now, and whether they are missing or being checked. */
export const papersNeededWords = (why: "ebl" | string, missing: boolean): Bi => {
  const r = why === "ebl" ? b("An electronic bill of lading passes only between verified companies", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة")
    : b("Sila confirms a credit comes from your bank before the supplier is asked under it", "تتحقق صلة من صدور الاعتماد عن بنككم قبل أن يُطلب من المورد بموجبه");
  return missing ? fragment(msg("account.papersNeededWords.1", { r: { text: r } })) : fragment(msg("account.papersNeededWords.2", { r: { text: r } }));
};
/** The company's papers, used by its shipments from here. */
export const shipmentsUseWords = (n: number): Bi => renderBi(msg("account.shipmentsUse", { n: { n } }));
