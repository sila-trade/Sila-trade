import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";

// The few words every page uses the same way, whatever it shows (a page model's form, a dialog): said once here so a
// screen writes none of its own (the owner's consolidation plan, step 2: a screen holds no text but its fields' labels).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const UI = {
  /** a figure over nothing yet: an average or a share of no files or documents (stats.ts) */
  noFigure: b("None yet", "لا يوجد بعد"),
  journey: b("Journey", "مسار الشحنة"),
  copy: b("Copy", "نسخ"),
  /** A list's separators, as each language writes them. */
  comma: b(",", "،"),
  semicolon: b("; ", "؛ "),
  cancel: b("Cancel", "إلغاء"),
  /** What a button waits for where the form's first step is a choice among options (stillNeededWords). */
  aChoice: b("a choice above", "اختيار مما سبق"),
  /** What a button that saves a change waits for before anything is changed. */
  nothingChanged: b("Nothing is changed yet.", "لم يتغيّر شيء بعد."),
  // a date field (components/date-field.tsx; OD-66)
  dayExample: b("e.g. 4 Dec 2026", "مثلاً 4 ديسمبر 2026"),
  pickADay: b("Pick the day", "اختاروا اليوم"),
  previousMonth: b("Previous month", "الشهر السابق"),
  nextMonth: b("Next month", "الشهر التالي"),
  notADay: b("Write the day as 4 Dec 2026", "اكتبوا اليوم هكذا: 4 ديسمبر 2026"),
  notBefore: b("Not before", "ليس قبل"),
  notAfter: b("Not after", "ليس بعد"),
  /** beside a day typed with a Hijri year, as the Gregorian day it was read as (audit 228 KDR-09) */
  readAsHijri: b("A Hijri date (Umm al-Qura), read as", "تاريخ هجري (أم القرى)، قُرئ"),
  view: b("View", "عرض"),
  open: b("Open", "فتح"),
  openIt: b("Open it", "افتحوه"),
  choose: b("Choose", "اختاروا"),
  update: b("Update", "حدّثوا"),
  withdraw: b("Withdraw", "اسحبوا الطلب"),
  declineIt: b("Decline it", "اعتذروا عنه"),
  yourName: b("Your name", "اسمكم"),
  company: b("Company", "الشركة"),
  email: b("E-mail", "البريد"),
  itsEmail: b("Its e-mail", "بريدها الإلكتروني"),
  // (a broker's, named in the masculine as the field's button names it: "أضيفوا مخلّصكم · ببريده", ws5-17)
  brokerEmail: b("Its e-mail", "بريده الإلكتروني"),
  /** a company named by its e-mail that is on Sila: the form takes its own name and country (new-company.tsx) */
  onSilaAs: b("On Sila", "على صلة"),
  country: b("Country", "الدولة"),
  signIn: b("Sign in", "تسجيل الدخول"),
  signOut: b("Sign out", "تسجيل الخروج"),
  signedInAs: b("Signed in as", "مسجّل باسم"),
  registerYourCompany: b("Register your company", "سجّلوا شركتكم"),
  close: b("Close", "إغلاق"),
  back: b("Back", "رجوع"),
  loading: b("Loading…", "جارٍ التحميل…"),
  notDone: b("Not done: ", "لم يتم: "),
  you: b("You", "أنتم"),
  today: b("Today", "اليوم"),
  yesterday: b("Yesterday", "أمس"),
  average: b("avg", "المتوسط"),
} as const;

/** What a button waits for before it can be pressed, by the fields' own labels: "Still needed: Reference; Reason". Said
 * under the button (components/ui.tsx Btn): a button never waits without saying for what (GENERATORS.md, N245). */
export const stillNeededWords = (fields: Bi[]): Bi => renderBi(msg("ui.stillNeeded", { fields: { list: fields.map((f) => ({ text: f })), join: "semi" } }));
/** What a button waits for, from [missing, the field's own label] pairs: the missing ones named in order, or nothing once
 * all are given. A rule's own reason, where it isn't a field, is a sentence instead: [missing, its words, "said"], said
 * as it stands. */
export const needOf = (pairs: ([unknown, Bi] | [unknown, Bi, "said"])[]): Bi | null => {
  const said = pairs.find((p) => !!p[0] && p[2] === "said");
  if (said) return said[1];
  const missing = pairs.filter((p) => !!p[0]).map((p) => p[1]);
  return missing.length ? stillNeededWords(missing) : null;
};
/** A term's explanation, as its button names it for a screen reader: "What is FOB?" */
export const whatIsWords = (title: Bi): Bi => renderBi(msg("ui.whatIs", { title: { text: title } }));
/** A chart's first day, counted back from today: "30 days ago", "قبل 30 يوماً" */
export const daysAgoWords = (n: number): Bi => renderBi(msg("ui.daysAgo", { n: { n } }));
/** A weekly chart's week, counted back from this one: "−3w", "قبل 3 أسابيع" */
export const weeksAgoWords = (n: number): Bi => renderBi(msg("ui.weeksAgo", { n: { n } }));

/** A standing appointment of a broker, said the same on every screen that shows or signs one: what it covers, and that a
 * shipment needs no signing of its own (the owner, 7 November; Y1-a). */
export const APPOINTMENT = {
  covers: b("Covers", "يغطّي"),
  everyShipment: b("Every shipment you give it, until either of you ends the appointment", "كل شحنة تسلّمونها إليه، حتى ينهي أحد الطرفين التفويض"),
  coveredNote: b("Your broker: your appointment covers this shipment, nothing to sign. The shipment goes to it once it accepts", "مخلّصكم: يغطّي تفويضكم هذه الشحنة دون توقيع. وتُسلَّم إليه عند قبوله"),
} as const;
