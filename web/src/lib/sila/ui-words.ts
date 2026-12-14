import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";

// The few words every page uses the same way, whatever it shows (a page model's form, a dialog): said once here so a
// screen writes none of its own (the owner's consolidation plan, step 2: a screen holds no text but its fields' labels).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const UI = {
  journey: b("Journey", "مسار الشحنة"),
  copy: b("Copy", "نسخ"),
  /** A list's separators, as each language writes them. */
  comma: b(",", "،"),
  semicolon: b("; ", "؛ "),
  cancel: b("Cancel", "إلغاء"),
  // a date field (components/date-field.tsx; OD-66)
  dayExample: b("e.g. 4 Dec 2026", "مثلاً 4 ديسمبر 2026"),
  pickADay: b("Pick the day", "اختاروا اليوم"),
  previousMonth: b("Previous month", "الشهر السابق"),
  nextMonth: b("Next month", "الشهر التالي"),
  notADay: b("Write the day as 4 Dec 2026", "اكتبوا اليوم هكذا: 4 ديسمبر 2026"),
  notBefore: b("Not before", "ليس قبل"),
  notAfter: b("Not after", "ليس بعد"),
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
