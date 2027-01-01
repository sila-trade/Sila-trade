import type { Bi } from "../i18n";

/**
 * Where this deployment of Sila runs: the country whose customs and agencies it serves, its capital as a company's city
 * when none is given, the time zone every date counts in, and how dates are written there. A deployment for another
 * country changes this, not the code.
 */
export const HOME: { country: string; city: Bi; timeZone: string; locale: Record<"en" | "ar", string>; weekend: number[]; currency: { code: string; ar: string; decimals: number } } = {
  country: "KW",
  city: { en: "Kuwait", ar: "الكويت" },
  timeZone: "Asia/Kuwait",
  locale: { en: "en-GB", ar: "ar-KW-u-nu-latn" },
  /** the days banks and offices close, by the day of the week (0 Sunday … 6 Saturday): Friday and Saturday */
  weekend: [5, 6],
  /** the money duty is paid in, as written in each language, and to how many places it is quoted (the fils) */
  currency: { code: "KWD", ar: "د.ك", decimals: 3 },
};

/**
 * The documents customs here does not accept, with who says so and when it was read (audit 228 KCF-04, the owner): Kuwait
 * is not in the ICC's ATA carnet chain, so goods enter temporarily on a declaration for temporary admission with a
 * guarantee (GCC Common Customs Law Arts. 89-94). Said on the file, never refusing the upload.
 */
/**
 * Excise (box 48B): Kuwait approved the GCC Unified Agreement on Excise Tax and has announced neither when it is levied,
 * on which goods nor at what rates, so the box says it isn't levied yet, with its source and the day Sila checked, and
 * the lines of the goods the agreement names say it is expected. Other Gulf states' rates are never put in its place
 * (the owner's decision on audit 228 KDL-06). `expected`: the tariff headings, tobacco (chapter 24) and soft and energy
 * drinks (2202), the agreement's goods as Sila reads them, not announced by Kuwait.
 */
export const EXCISE = {
  levied: false as const,
  source: { by: "Decree-Law 140/2026 approving the GCC Unified Agreement on Excise Tax (Kuwait Al-Youm No. 1819, 29 November 2026): its start, goods and rates not announced by Kuwait (the owner's decision on audit 228 KDL-06)", at: "2026-12-30" },
  expected: ["24", "2202"],
};

export const NOT_ACCEPTED: { type: "ATA"; source: { by: string; at: string } }[] = [
  { type: "ATA", source: { by: "ICC World Chambers Federation, the ATA carnet countries (the owner's decision on audit 228 KCF-04)", at: "2026-12-30" } },
];

/**
 * The weekdays Kuwait's banks and government close beyond the weekend: the official holidays as the Central Bank of
 * Kuwait announced its closures (cbk.gov.kw, Announcements, Holiday), which the Civil Service Commission's circulars
 * match. A day the banks close extends a credit's expiry or last day to present (UCP 600 Art. 29(a)) and isn't counted
 * as a banking day (Art. 14(b), 33). The holidays that follow the Hijri calendar are announced each year shortly before
 * they fall. This is the calendar a release carries: Sila's admin adds, confirms, moves and removes days in the calendar
 * itself without a release (`calendarDays`, the owner, 31 December, audit 228 KTF-03), and a release publishes its own days
 * into it without undoing an admin's (actions.ts publishHolidays; OD-47; audit PST-001, DEF-008).
 */
export const HOLIDAY_SOURCES = {
  cbk2026: { by: { en: "Central Bank of Kuwait, holiday announcements, matching the Civil Service Commission's circulars", ar: "بنك الكويت المركزي، إعلانات العطل، المطابقة لتعاميم ديوان الخدمة المدنية" }, at: "2026-01-01", url: "https://www.cbk.gov.kw" },
  cabinet2027: { by: { en: "The Cabinet, 8 December 2026; Civil Service Commission circulars 15 and 16 of 2026", ar: "مجلس الوزراء، 8 ديسمبر 2026؛ تعميما ديوان الخدمة المدنية 15 و16 لسنة 2026" }, at: "2026-12-08",
    url: "https://cmgs.gov.kw/Weekly-Statement?enc=4RGEe7KxNYh2o8DQq7N9Lw%3D%3D" },
  // (the days the law sets, on their own dates: the Cabinet's session of 8 December 2026 didn't announce them, and any day
  // in lieu waits on its decision: audit run 2, t6-13)
  labour2010: { by: { en: "Law 6 of 2010 on labour in the private sector, Art. 68 (Kuwait Al-Youm 963, 21 February 2010)", ar: "القانون رقم 6 لسنة 2010 في شأن العمل في القطاع الأهلي، المادة 68 (الكويت اليوم 963، 21 فبراير 2010)" }, at: "2010-02-21",
    url: "https://www.manpower.gov.kw/docs/LaborLaw/Labor_Law_Eng.pdf" },
  nbk2027: { by: { en: "National Bank of Kuwait, 2027 List of Bank Holidays in Kuwait", ar: "بنك الكويت الوطني، قائمة عطل البنوك في الكويت لعام 2027" }, at: "2026-12-15" },
} as const;
export const HOLIDAYS: { day: string; name: Bi; /** who announced it, and when it was read (audit 228 KTF-03) */ source: keyof typeof HOLIDAY_SOURCES;
  /** a day the banks close that the government hasn't announced (yet): counted
  * for banking days only (final audit FA-07) */ banks?: true;
  /** a day the banks expect, not announced yet (the religious days follow the moon): confirmed or moved on the Central
   * Bank's announcement (round 2 FA-108); the monitor warns 60 days before one still unconfirmed (audit 228 KTF-03) */ tentative?: true }[] = [
  { day: "2026-01-01", name: { en: "New Year's Day", ar: "رأس السنة الميلادية" }, source: "cbk2026" },
  { day: "2026-01-18", name: { en: "Isra' and Mi'raj, in lieu of Friday 16 January", ar: "ذكرى الإسراء والمعراج، بدلاً من الجمعة 16 يناير" }, source: "cbk2026" },
  { day: "2026-02-25", name: { en: "National Day", ar: "العيد الوطني" }, source: "cbk2026" },
  { day: "2026-02-26", name: { en: "Liberation Day", ar: "عيد التحرير" }, source: "cbk2026" },
  { day: "2026-03-19", name: { en: "Eid al-Fitr holiday", ar: "عطلة عيد الفطر" }, source: "cbk2026" },
  { day: "2026-03-22", name: { en: "Eid al-Fitr holiday", ar: "عطلة عيد الفطر" }, source: "cbk2026" },
  { day: "2026-03-23", name: { en: "Eid al-Fitr holiday", ar: "عطلة عيد الفطر" }, source: "cbk2026" },
  { day: "2026-05-26", name: { en: "Arafat Day", ar: "يوم عرفة" }, source: "cbk2026" },
  { day: "2026-05-27", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, source: "cbk2026" },
  { day: "2026-05-28", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, source: "cbk2026" },
  { day: "2026-05-31", name: { en: "Eid al-Adha holiday", ar: "عطلة عيد الأضحى" }, source: "cbk2026" },
  { day: "2026-06-16", name: { en: "Hijri New Year", ar: "رأس السنة الهجرية" }, source: "cbk2026" },
  { day: "2026-08-27", name: { en: "The Prophet's Birthday", ar: "المولد النبوي الشريف" }, source: "cbk2026" },
  { day: "2027-01-01", name: { en: "New Year's Day", ar: "رأس السنة الميلادية" }, source: "labour2010" },
  // (the Cabinet, 8 December 2026, and Civil Service Commission circulars 15 and 16 of 2026, for the days in lieu; the law
  // for National Day and Liberation Day on their own dates)
  { day: "2027-01-03", name: { en: "New Year's Day, in lieu of Friday 1 January", ar: "رأس السنة الميلادية، بدلاً من الجمعة 1 يناير" }, source: "cabinet2027" },
  { day: "2027-01-07", name: { en: "Isra' and Mi'raj, in lieu of Tuesday 5 January", ar: "ذكرى الإسراء والمعراج، بدلاً من الثلاثاء 5 يناير" }, source: "cabinet2027" },
  { day: "2027-02-25", name: { en: "National Day", ar: "العيد الوطني" }, source: "labour2010" },
  { day: "2027-02-26", name: { en: "Liberation Day", ar: "عيد التحرير" }, source: "labour2010" },
  // (NBK, "2027 List of Bank Holidays in Kuwait", 15 December 2026: in lieu of Friday 26 February; the Cabinet hasn't
  // announced it for the government)
  { day: "2027-02-28", name: { en: "Liberation Day, in lieu of Friday 26 February", ar: "عيد التحرير، بدلاً من الجمعة 26 فبراير" }, banks: true, source: "nbk2027" },
  // (NBK, "2027 List of Bank Holidays in Kuwait", 15 December 2026: the religious days as the banks expect them, decided
  // on the moon; counted for banking days now, and confirmed or moved when the Central Bank announces each: round 2 FA-108.
  // A credit presented on Sunday 7 March 2027 counted its fifth banking day inside the Eid al-Fitr closure.)
  { day: "2027-03-08", name: { en: "Last day of Ramadan", ar: "آخر أيام رمضان" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-03-09", name: { en: "Eid al-Fitr", ar: "عيد الفطر" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-03-10", name: { en: "Eid al-Fitr", ar: "عيد الفطر" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-03-11", name: { en: "Eid al-Fitr", ar: "عيد الفطر" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-05-15", name: { en: "Arafat Day", ar: "يوم عرفة" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-05-16", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-05-17", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-05-18", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-05-19", name: { en: "Eid al-Adha, in lieu", ar: "عيد الأضحى، بدلاً من يوم عطلة" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-06-06", name: { en: "Hijri New Year", ar: "رأس السنة الهجرية" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-08-14", name: { en: "The Prophet's Birthday", ar: "المولد النبوي الشريف" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-08-15", name: { en: "The Prophet's Birthday, in lieu", ar: "المولد النبوي الشريف، بدلاً من يوم عطلة" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-12-25", name: { en: "Isra' and Mi'raj", ar: "ذكرى الإسراء والمعراج" }, banks: true, tentative: true, source: "nbk2027" },
  { day: "2027-12-26", name: { en: "Isra' and Mi'raj, in lieu", ar: "ذكرى الإسراء والمعراج، بدلاً من يوم عطلة" }, banks: true, tentative: true, source: "nbk2027" },
];

/**
 * A day in Sila's calendar: who announced it and when (`by`, `at`, and where it is published), whether only the banks
 * close (`banks`: counted for banking days alone), whether it still waits on the announcement (`tentative`), and, once
 * Sila's admin changed it, who did (`edited`); a day removed by the admin stays as `off`, so no release brings it back.
 */
export type Holiday = { day: string; name: Bi; by: Bi; at: string; url?: string; banks?: true; tentative?: true; edited?: { by: string; at: string }; off?: true };

/** A calendar day as one text, its keys in order and who edited it aside: the same day whatever stored it (the database
 * keeps its keys in an order of its own). */
export const canonDay = ({ edited: _e, ...h }: Holiday) => JSON.stringify(h, Object.keys(h).flatMap((k) => (k === "name" || k === "by" ? [k, "en", "ar"] : [k])).sort());

/** The release's days as calendar days, each with its source written out. */
export const releaseHolidays = (): Holiday[] => HOLIDAYS.map(({ source, ...h }) => ({ ...h, ...HOLIDAY_SOURCES[source] }));

let calendar: readonly Holiday[] = releaseHolidays();
/** The calendar the rules count by: Sila's own, as its state carries it, or the release's before any is read. */
export const calendarDays = () => calendar;
/** Put Sila's calendar into the rules (the server on reading its state, the browser on each state it is sent); none, or
 * an empty one: the release's. */
export function setHolidays(list?: readonly Holiday[]) { calendar = list?.length ? list : releaseHolidays(); }

/** Sila's own address, for what only its team does: a bank's account, a suspended company. */
export const CONTACT = "sila.team.kw@gmail.com";

/** A company in the home country (a Kuwaiti importer, broker, bank or shipping agent). */
export const isHome = (country?: string) => country === HOME.country;
