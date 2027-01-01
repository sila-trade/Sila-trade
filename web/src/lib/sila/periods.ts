import { countOf, counted, fragment, msg, type Msg } from "./msg";
import type { Bi } from "../i18n";

/**
 * Every period Sila works to, in one place: those a rule sets (cited) and those that are Sila's own choice. A deployment
 * changes them here, and nothing else in the code counts days itself.
 */
export const PERIODS = {
  /** documents due before arrival, this many days before it (by road, the goods are a day out of the border post) */
  beforeArrivalDays: { sea: 2, air: 2, land: 1 } as Record<"sea" | "air" | "land", number>,
  /** a declaration filed before goods arriving by land: the customs system may cancel it this many days after it was
   * registered if the goods haven't arrived (Customs Instruction 24/2026, item 2). To be confirmed from the instruction's
   * text (the owner's decision on audit 228 KWF-09); its importer and broker are reminded `landFilingRemindDays` ahead,
   * and once it has passed */
  landFilingLapseDays: 30,
  landFilingRemindDays: 3,
  /** documents presented under a credit that sets no period of its own: within 21 days of shipment, and before it expires (UCP 600, Art. 14(c)) */
  presentationDays: 21,
  /** the banking days a bank has to examine a presentation, from the day after it (UCP 600, Art. 14 b) */
  examinationBankingDays: 5,
  /** a bank's exchange space on a file, unless the bank issues the file's credit (it then runs as long as the credit) */
  bankSpaceDays: 30,
  /** documents due within this many days are reminded, at most once in this many hours */
  reminderWindowDays: 2,
  reminderGapHours: 20,
  /** a file opened within this many hours: its first requests went out today */
  freshFileHours: 12,
  /** a paper renewed in the demo is valid this many days */
  renewedPaperDays: 365,
  /** a broker named for a file by the party the clearance was left to registers within this many working days, or that
   * party names another (decision 9, 1 January) */
  brokerRegisterWorkingDays: 3,
  /** a company paper expiring within this many days is shown as expiring, so it is renewed in time */
  paperExpiryWarnDays: 60,
  /** a document due within this many days may be chased: a reminder is offered */
  remindWithinDays: 7,
  /** the hour of the home day from which the day's round runs: briefs, reminders, the day's e-mail */
  dailyRoundHour: 7,
  /** Sila's list of bans is checked again against the publishers' own lists at least this often: older, or never
   * checked, a food file says to check the country there, and the status page shows it (Sila's own; audit 228 KRC-08) */
  banListDays: 14,
};

/** A period in words: whole years as months ("12 months"), any other as days. */
/** The same period as a message, for a sentence that takes it as a value. */
export const periodMsg = (days: number): Msg => (days % 365 ? counted("day", days).msg : msg("period.months", { m: { n: (days / 365) * 12 } }));
export const periodText = (days: number): Bi => {
  if (days % 365) return { en: countOf("day", days).en, ar: countOf("day", days).ar };
  const m = (days / 365) * 12;
  return fragment(msg("period.months", { m: { n: m } }));
};
