import { type Bi, lowerFirst } from "../i18n";
import { fmtDate } from "../format";

// What a person's own account page says (app/account/page.tsx): their company's papers, how they sign in, their API
// keys, their e-mail and their time zone, as functions of what Sila holds for them (the owner, 5 November: every
// sentence a screen shows from data is a function in the core, the screens lay it out). Names come in as the reader's
// language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });
const on = (iso: string) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));

/** The company's papers Sila holds: a brokerage's licence, a trader's import licence and chamber membership. */
export const companyPapersWords = (broker: boolean, org: string): Bi => broker
  ? b(`${org}'s registration, broker licence and signatories, as Sila holds them.`, `سجل ${org} ورخصة التخليص والمفوّضون بالتوقيع، كما تحفظها صلة.`)
  : b(`${org}'s registration, import licence, signatories and chamber membership, as Sila holds them.`, `سجل ${org} ورخصة الاستيراد والمفوّضون بالتوقيع وعضوية الغرفة، كما تحفظها صلة.`);

/** When an authenticator app was set up, or a passkey added. */
export const setUpOnWords = (at: string): Bi => b(`Set up ${on(at).en}`, `أُعدّ ${on(at).ar}`);
export const addedOnWords = (at: string): Bi => b(`Added ${on(at).en}`, `أُضيف ${on(at).ar}`);
/** Removing a passkey, by its name. */
export const removePasskeyWords = (name?: string): Bi => b(`Remove ${name || "the passkey"}`, `إزالة ${name || "مفتاح المرور"}`);

/** What a key does: the person's own systems use Sila as them, at their company, and never sign. */
export const apiKeysWords = (org: string): Bi => b(`Your own systems use Sila as you, at ${org}. A key never signs: acts that need your signature stay in Sila.`, `تستخدم أنظمتكم صلة باسمكم لدى ${org}. لا يوقّع المفتاح أبداً: الأعمال التي تحتاج توقيعكم تبقى في صلة.`);
/** A person holds at most `max` keys. */
export const tooManyKeysWords = (max: number): Bi => b(`You have ${max} keys. Revoke one first.`, `لديكم ${max} مفاتيح. ألغوا أحدها أولاً.`);
/** A key's dates: until when it works, and when it was last used. */
export const keyDatesWords = (k: { expiresAt: string; lastUsedAt: string | null }): Bi => {
  const until = on(k.expiresAt), last = k.lastUsedAt ? on(k.lastUsedAt) : undefined;
  return b(`until ${until.en} · ${last ? `last used ${last.en}` : "not used yet"}`, `حتى ${until.ar} · ${last ? `آخر استخدام ${last.ar}` : "لم يُستخدم بعد"}`);
};
/** Revoking a key, by its name. */
export const revokeKeyWords = (name: string): Bi => b(`Revoke ${name}`, `إلغاء ${name}`);

/** A change of e-mail: the link went to the new address, and Sila writes to the current one until it is opened. */
export const emailLinkSentWords = (to?: string | null): Bi => to ? b(`Open the link sent to ${to}`, `افتحوا الرابط المرسل إلى ${to}`) : b("Open the link sent to the new address", "افتحوا الرابط المرسل إلى العنوان الجديد");
export const emailUntilWords = (current: string): Bi => b(`Until then Sila writes to ${current}.`, `حتى ذلك الحين تراسلكم صلة على ${current}.`);

/** The device's own time zone, by its name where the browser gives it. */
export const deviceZoneWords = (device?: string | null): Bi => {
  const z = device ? ` (${device.replace(/_/g, " ")})` : "";
  return b(`Your device's${z}`, `منطقة جهازكم${z}`);
};

/** A company paper about to expire: renew it, as every new file uses it. */
export const renewPaperWords = (doc: Bi): Bi => b(`Renew your ${lowerFirst(doc.en)}`, `جدّد ${doc.ar}`);
export const paperExpiresWords = (at: string): Bi => b(`Expires ${on(at).en}. Every new file uses it`, `تنتهي ${on(at).ar}، وتُستخدم في كل ملف جديد`);
/** Why the company's papers are needed now, and whether they are missing or being checked. */
export const papersNeededWords = (why: "ebl" | string, missing: boolean): Bi => {
  const r = why === "ebl" ? b("An electronic bill of lading passes only between verified companies", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة")
    : b("Sila confirms a credit comes from your bank before the supplier is asked under it", "تتحقق صلة من صدور الاعتماد عن بنككم قبل أن يُطلب من المورد بموجبه");
  return missing ? b(`${r.en}: add your company's papers.`, `${r.ar}: أضيفوا أوراق شركتكم.`) : b(`${r.en}. Sila is checking your papers.`, `${r.ar}. تراجع صلة أوراقكم.`);
};
/** The company's papers, used by its shipments from here. */
export const shipmentsUseWords = (n: number): Bi => b(`Your ${n} shipment${n === 1 ? "" : "s"} use them from here.`, `تستخدمها شحناتكم (${n}) من هنا.`);
