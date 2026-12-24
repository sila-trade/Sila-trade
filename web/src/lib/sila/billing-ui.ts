import type { Bi } from "../i18n";

// The fixed words of the billing card and the payment button (components/sila/billing.tsx), said here once.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The new file's payment page (components/sila/new-shipment.tsx, the step "payment"). */
export const PAYMENT_STEP_UI = {
  title: b("Payment", "الدفع"),
  lead: b("Each shipment file is paid once, as it opens; your first five are free.", "يُدفع رسم كل ملف شحنة مرة واحدة عند فتحه؛ ملفاتكم الخمسة الأولى مجانية."),
  code: b("Code (if you have one)", "الرمز (إن وُجد)"),
  codeHint: b("A code from Sila opens this file without its fee.", "رمز من صلة يفتح هذا الملف دون رسمه."),
};

export const A_BILLING_UI = {
  title: b("Billing", "الفوترة"),
  amount: b("Amount to add (KWD)", "المبلغ المراد إضافته (د.ك)"),
  payBy: b("Pay by", "الدفع عبر"),
  knet: b("KNET", "كي نت"),
  card: b("Card", "بطاقة"),
  statement: b("Statement", "كشف الحساب"),
  // (no top-up before Sila verifies the company: the owner, 21 December; readiness audit ws1-12)
  afterVerified: b("You can add to your balance once Sila has verified your company.", "يمكنكم الإضافة إلى رصيدكم بعد أن تتحقق صلة من شركتكم."),
  paid: b("Your payment is received and added to your balance.", "استُلمت دفعتكم وأضيفت إلى رصيدكم."),
  pending: b("Your payment is still being processed: your balance updates once it is received.", "دفعتكم قيد المعالجة: يُحدَّث رصيدكم عند استلامها."),
  failed: b("The payment didn't go through: nothing was taken. You can try again.", "لم تتم عملية الدفع: لم يُخصم شيء. يمكنكم المحاولة مجدداً."),
  couldNotStart: b("The payment couldn't be started: try again in a moment.", "تعذّر بدء الدفع: حاولوا مجدداً بعد قليل."),
  // the payment simulation's page (app/pay/simulated), in place of the gateway's on Test
  simTitle: b("Test payment", "دفعة تجريبية"),
  simLine: b("This is Sila's payment simulation: no money moves and no card or KNET details are asked. Choose how the payment ends.", "هذه محاكاة الدفع في صلة: لا تنتقل أي أموال ولا تُطلب بيانات بطاقة أو كي نت. اختاروا كيف تنتهي الدفعة."),
  simAmount: b("Amount", "المبلغ"),
  simPaid: b("The payment goes through", "تتم الدفعة"),
  simFailed: b("The payment fails", "تفشل الدفعة"),
  simGone: b("This payment is no longer open. Start it again from Sila.", "لم تعد هذه الدفعة مفتوحة. ابدؤوها مجدداً من صلة."),
};
