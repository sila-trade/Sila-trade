import { msg, renderBi, edged } from "./msg";
import type { Bi } from "../i18n";
import { fmtTime } from "../format";
import type { State } from "./types";

// What signing says (sign-drawer.tsx, rulebook.tsx): how the signer was confirmed and until when, Kuwait Mobile ID's
// code, and the eBL Rulebook accepted with a signature, as functions (the owner, 5 November: every sentence a screen
// shows from data is a function in the core). Names come in as the reader's language shows them.


const timeOf = (at: string): Bi => ({ en: fmtTime(at, "en"), ar: fmtTime(at, "ar") });
export const codeConfirmedWords = (at: string): Bi => renderBi(msg("sign.confirmed", { what: { key: "code" }, at: { text: timeOf(at) } }));
export const passwordConfirmedWords = (at: string): Bi => renderBi(msg("sign.confirmed", { what: { key: "password" }, at: { text: timeOf(at) } }));
/** Not asked again before a time (the code, masculine in Arabic; the password, feminine). */
export const notAskedUntilWords = (until: string, password = false): Bi => renderBi(msg("sign.notAskedUntil", { password: { key: password ? "yes" : "no" }, at: { text: timeOf(until) } }));
/** When the latest code went, once one was sent again (audit run 2 t2-01). */
export const codeSentAtWords = (at: string): Bi => renderBi(msg("sign.codeSentAt", { at: { text: timeOf(at) } }));
export const codeSentToWords = (to: string): Bi => renderBi(msg("sign.codeSentToWords.1", { to: { code: `${to}` } }));
export const mobileIdCodeWords = (code: string | number): Bi => renderBi(msg("sign.mobileIdCodeWords.1", { code: { code: `${code}` } }));
/** The eBL Rulebook, accepted once for the company with a signature. */
export const rulebookAcceptWords = (version: string, st: Pick<State, "orgs">, org: string): Bi => edged(renderBi(msg("sign.rulebookAcceptWords.1", { version: { code: `${version}` }, same: { org } }), { st }), "", " ");
export const rulebookAcceptedWords = (version: string, st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("sign.rulebookAcceptedWords.1", { version: { code: `${version}` }, same: { org } }), { st });
