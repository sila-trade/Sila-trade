import type { Bi } from "../i18n";

// The fixed words of the billing card and the payment button (components/sila/billing.tsx), said here once.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const A_BILLING_UI = {
  title: b("Billing", "الفوترة"),
  amount: b("Amount to add (KWD)", "المبلغ المراد إضافته (د.ك)"),
  payBy: b("Pay by", "الدفع عبر"),
  knet: b("KNET", "كي نت"),
  card: b("Card", "بطاقة"),
  statement: b("Statement", "كشف الحساب"),
  paid: b("Your payment is received and added to your balance.", "استُلمت دفعتكم وأضيفت إلى رصيدكم."),
  pending: b("Your payment is still being processed: your balance updates once it is received.", "دفعتكم قيد المعالجة: يُحدَّث رصيدكم عند استلامها."),
  failed: b("The payment didn't go through: nothing was taken. You can try again.", "لم تتم عملية الدفع: لم يُخصم شيء. يمكنكم المحاولة مجدداً."),
  couldNotStart: b("The payment couldn't be started: try again in a moment.", "تعذّر بدء الدفع: حاولوا مجدداً بعد قليل."),
};
