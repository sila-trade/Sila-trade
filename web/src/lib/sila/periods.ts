import { type Bi, arDays, arN, enDays } from "../i18n";

/**
 * Every period Sila works to, in one place: those a rule sets (cited) and those that are Sila's own choice. A deployment
 * changes them here, and nothing else in the code counts days itself.
 */
export const PERIODS = {
  /** a carrier's transport document can be sent from this many days before departure */
  transportDocBeforeDepartureDays: 1,
  /** documents due before arrival, this many days before it (by road, the goods are a day out of the border post) */
  beforeArrivalDays: { sea: 2, air: 2, land: 1 } as Record<"sea" | "air" | "land", number>,
  /** an agency's release follows its check of the goods, this many days after they arrive */
  releaseAfterArrivalDays: 3,
  /** the declaration is due this many days after the goods arrive */
  declarationAfterArrivalDays: 1,
  /** documents presented under a credit that sets no period of its own: within 21 days of shipment, and before it expires (UCP 600, Art. 14(c)) */
  presentationDays: 21,
  /** under a credit, the importer's credit is due this many days before the goods ship (the seller ships against it), and
   * the seller's proforma, which it applies with, this many before that; never before the day after the file opens.
   * Paid in advance, the importer's payment the same way: the seller makes and ships once the money is in */
  creditLeadDays: 7,
  proformaLeadDays: 3,
  /** the banking days a bank has to examine a presentation, from the day after it (UCP 600, Art. 14 b) */
  examinationBankingDays: 5,
  /** a bank's exchange space on a file, unless the bank issues the file's credit (it then runs as long as the credit) */
  bankSpaceDays: 30,
  /** documents due within this many days are reminded, at most once in this many hours */
  reminderWindowDays: 2,
  reminderGapHours: 20,
  /** a file opened within this many hours: its first requests went out today */
  freshFileHours: 12,
  /** what customs or an agency asks for is due this many days after it asks */
  questionAnswerDays: 2,
  /** a broker's appointment runs this many days unless the importer sets otherwise */
  appointmentDays: 365,
  /** a paper renewed in the demo is valid this many days */
  renewedPaperDays: 365,
  /** a supplier's refused consignments counted in its record over this many days (PAFN Resolution 6/2023, Art. 6.2) */
  refusalLookbackDays: 365,
  /** a foreign supplier has this many days to give what verifies it, once Sila asks */
  kybDays: 14,
  /** a customs post's heads-up before arrival, unless the post sets its own */
  postNoticeDays: 3,
  /** a company paper expiring within this many days is shown as expiring, so it is renewed in time */
  paperExpiryWarnDays: 60,
  /** documents due within this many days are listed as due soon on a desk */
  dueSoonDays: 14,
  /** a document due within this many days may be chased: a reminder is offered */
  remindWithinDays: 7,
  /** the hour of the home day from which the day's round runs: briefs, reminders, the day's e-mail */
  dailyRoundHour: 7,
};

/** A period in words: whole years as months ("12 months"), any other as days. */
export const periodText = (days: number): Bi => {
  if (days % 365) return { en: enDays(days), ar: arDays(days) };
  const m = (days / 365) * 12;
  return { en: `${m} months`, ar: arN(m, ["شهر واحد", "شهران", "أشهر", "شهراً"]) };
};
