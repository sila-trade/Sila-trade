import { type Bi, arFor, arN, upperFirst } from "../i18n";
import { fmtDate } from "../format";

// What the rules library says (regulation.tsx, circulars.tsx, law-corpus.tsx, kb.tsx): what the regulation watcher read
// and found, a circular as recorded, the instruments held, and a tariff line's duty, as functions of what Sila holds
// (the owner, 5 November: every sentence a screen shows from data is a function in the core, the screens lay it out).
// Names come in as the reader's language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });
const list = (xs: Bi[]) => b(xs.map((x) => x.en).join(", "), xs.map((x) => x.ar).join("، "));

/** How many lines of a source changed, and how many more are left at the source. */
export const linesChangedWords = (n: number): Bi => n === 1 ? b("1 line changed", "تغيّر سطر واحد") : b(`${n} lines changed`, `تغيّر ${arN(n, ["سطر واحد", "سطران", "أسطر", "سطراً"])}`);
export const moreAtSourceWords = (n: number): Bi => b(`and ${n} more at the source`, `و${n} غيرها في المصدر`);
/** How often the watcher reads its sources (every N hours, or days, or a day, or a week). */
export function readEveryWords(hours: number): Bi {
  const every = hours % 24 === 0
    ? (hours === 24 ? b("every day", "كل يوم") : hours === 168 ? b("every week", "كل أسبوع") : b(`every ${hours / 24} days`, `كل ${arN(hours / 24, ["يوم", "يومين", "أيام", "يوماً"])}`))
    : b(`every ${hours} hours`, `كل ${arN(hours, ["ساعة", "ساعتين", "ساعات", "ساعة"])}`);
  return b(`Read ${every.en}`, `تُقرأ ${every.ar}`);
}
/** What a read found: the sources that changed, and those that couldn't be read. */
export const readFoundWords = (changed: number, failed: number): Bi => {
  const c = changed ? b(`${changed} changed`, `تغيّر ${changed}`) : b("Nothing changed", "لم يتغيّر شيء");
  return failed ? b(`${c.en} · ${failed} couldn't be read`, `${c.ar} · تعذّرت قراءة ${failed}`) : c;
};
/** What the reviewer decided on a change: no change to the rules, a ban recorded, or the rules it touches. */
export const changeDecidedWords = (state: string, note?: string, rules: string[] = []): Bi => state === "no_change" ? b("no change to the rules", "لا تغيير في القواعد")
  : state === "measure" ? b(`ban recorded: ${note ?? ""}`, `سُجّل الحظر: ${note ?? ""}`)
  : b(`rules ${rules.join(", ")}`, `القواعد ${rules.join("، ")}`);

/** A circular as read: what it lifts, or the measure, goods, origins and hazard. */
export const liftsWords = (refs: string[]): Bi => b(`lifts ${refs.join(", ")}`, `يرفع ${refs.join("، ")}`);
export const fromCountriesWords = (countries: Bi[]): Bi => b(`from ${list(countries).en}`, `من ${list(countries).ar}`);
export const couldntReadWords = (fields: Bi[]): Bi => b(`Sila couldn't read ${list(fields).en}: give them before you record it.`, `لم تقرأ صلة ${list(fields).ar}: أدخلوها قبل التسجيل.`);
export const removeCountryWords = (country: Bi): Bi => b(`Remove ${country.en}`, `إزالة ${country.ar}`);
export const liftingCircularWords = (body: string): Bi => b(`${body}: the circular that lifts it`, `${body}: التعميم الذي يرفعه`);

/** The instruments the corpus holds article by article, and the rest cited from their publisher. */
export const withDepartmentsWords = (n: number): Bi => b(`With ${n} of its departments`, `مع ${n} من إداراتها`);
export const instrumentsHeldWords = (n: number): Bi => b(`${n} held article by article. The rest cited from their publisher`, `${n} محفوظة مادةً مادة، والباقي مذكور من ناشره`);
export const heldWords = (n: number): Bi => b(`${n} held article by article`, `${n} محفوظة مادةً مادة`);
export const kgacAgencyWords = (codes: (string | number)[]): Bi => b(`KGAC agency ${codes.join(", ")}`, `جهة الجمارك رقم ${codes.join("، ")}`);
export const requirementsWords = (n: number): Bi => b(`${n} requirements`, `${n} متطلبات`);
export const latestWords = (at: string): Bi => b(`Latest ${fmtDate(at, "en")}`, `آخرها ${fmtDate(at, "ar")}`);

/** A code that isn't a line of the tariff; a line's specific duty. */
export const notALineWords = (code: string): Bi => b(`${code} isn't a line of Kuwait's tariff.`, `${code} ليس بنداً في التعرفة الكويتية.`);
export const specificDutyWords = (note: string): Bi => b(`Specific: ${note}`, `نوعية: ${note}`);

/** A law's item numbers cited, and a law cited as a whole. */
export const itemsWords = (items: (string | number)[]): Bi => b(`item ${items.join(", ")}`, `البند ${items.join("، ")}`);
export const citedWholeWords = (n: number): Bi => b(`Cited as a whole: ${n} articles.`, `مذكورة كاملة: ${n} مادة.`);
/** The open files a measure reaches (more than one). */
export const measureReachesWords = (n: number): Bi => b(`${n} open files have these goods: each shows the measure, and their importers and brokers are told.`, `${n} من الملفات المفتوحة فيها هذه البضاعة: يظهر الإجراء في كل منها ويُبلَّغ المستوردون والمخلّصون.`);
/** A tariff line's ad valorem duty; removing a code; how many codes. */
export const rateDutyWords = (rate: number): Bi => b(`${rate}% duty`, `رسوم ${rate}%`);
export const removeCodeWords = (code: string): Bi => b(`Remove ${code}`, `إزالة ${code}`);
export const tariffCodesWords = (n: number): Bi => b(`${n} tariff ${n === 1 ? "code" : "codes"}`, `${n} من البنود الجمركية`);
/** A duty exemption: the industrial certificate's lines, or the body that decides it, sending it to the customs system. */
export const certCoversWords = (cert: string, n: number, total: number): Bi => b(`Your certificate ${cert} covers ${n} of the shipment's ${total} lines. Apply to PAI with the shipment's documents. It sends the exemption to the customs system. Give its reference here: your broker claims it on the declaration.`,
  `تشمل شهادتكم ${cert} ${n} من بنود الشحنة الـ${total}. تقدّموا إلى الهيئة بمستندات الشحنة، فترسل الإعفاء إلى النظام الجمركي. أدخلوا مرجعه هنا: ويطلبه مخلّصكم في البيان.`);
export const bodyDecidesWords = (body: Bi): Bi => b(`${upperFirst(body.en)} decides it and sends it to the customs system. Give its reference here: your broker claims it on the declaration.`, `القرار فيه ${arFor(body.ar)}، ويُرسل إلى النظام الجمركي. أدخلوا مرجعه هنا: ويطلبه مخلّصكم في البيان.`);
