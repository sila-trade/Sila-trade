import type { Bi } from "../i18n";
import { fmtTime } from "../format";

// What signing says (sign-drawer.tsx, rulebook.tsx): how the signer was confirmed and until when, Kuwait Mobile ID's
// code, and the eBL Rulebook accepted with a signature, as functions (the owner, 5 November: every sentence a screen
// shows from data is a function in the core). Names come in as the reader's language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const codeConfirmedWords = (at: string): Bi => b(`Code confirmed at ${fmtTime(at, "en")}`, `أُكّد الرمز عند ${fmtTime(at, "ar")}`);
export const passwordConfirmedWords = (at: string): Bi => b(`Password confirmed at ${fmtTime(at, "en")}`, `أُكّدت كلمة المرور عند ${fmtTime(at, "ar")}`);
/** Not asked again before a time (the code, masculine in Arabic; the password, feminine). */
export const notAskedUntilWords = (until: string, password = false): Bi => b(`Not asked again until ${fmtTime(until, "en")}`, `${password ? "لا تُطلب" : "لا يُطلب"} مجدداً قبل ${fmtTime(until, "ar")}`);
export const codeSentToWords = (to: string): Bi => b(`Sent to ${to}, then not asked again for 15 minutes`, `أُرسل إلى ${to}، ثم لا يُطلب مجدداً لمدة 15 دقيقة`);
export const mobileIdCodeWords = (code: string | number): Bi => b(`Open Kuwait Mobile ID on your phone and confirm the code ${code}.`, `افتحوا تطبيق هويتي على هاتفكم وأكّدوا الرمز ${code}.`);
/** The eBL Rulebook, accepted once for the company with a signature. */
export const rulebookAcceptWords = (version: string, org: string): Bi => b(`Your signature also accepts Sila's eBL Rulebook (version ${version}) for ${org}, once. `, `يقبل توقيعكم أيضاً قواعد صلة لسند الشحن الإلكتروني (الإصدار ${version}) عن ${org}، مرة واحدة. `);
export const rulebookAcceptedWords = (version: string, org: string): Bi => b(`Version ${version}, accepted for ${org}`, `الإصدار ${version}، مقبولة عن ${org}`);
