import type { Bi } from "../i18n";

// The fixed words of the billing card and the payment button (components/sila/billing.tsx), said here once.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The new file's payment page (components/sila/new-shipment.tsx, the step "payment"). */
export const PAYMENT_STEP_UI = {
  title: b("Payment", "الدفع"),
  item: b("Shipment file", "ملف شحنة"),
  free: b("Free", "مجاناً"),
  payWith: b("Pay with", "الدفع عبر"),
  knet: b("KNET", "كي نت"),
  card: b("Credit or debit card", "بطاقة ائتمان أو خصم"),
  balance: b("Your Sila balance", "رصيدكم في صلة"),
  code: b("A code from Sila", "رمز من صلة"),
  codeHint: b("Opens this file without its fee.", "يفتح هذا الملف دون رسمه."),
  codeField: b("Code", "الرمز"),
  enterCode: b("Enter the code", "أدخلوا الرمز"),
  paid: b("Payment received. Open the file to finish.", "استُلمت الدفعة. افتحوا الملف لإتمام العملية."),
};

export const A_BILLING_UI = {
  title: b("Billing", "الفوترة"),
  amount: b("Amount to add (KWD)", "المبلغ المراد إضافته (د.ك)"),
  payBy: b("Pay by", "الدفع عبر"),
  knet: b("KNET", "كي نت"),
  card: b("Card", "بطاقة"),
  statement: b("Statement", "كشف الحساب"),
  // (the receipt for a payment to the balance: the seller from the server's settings; audit 228 KBS-04)
  receipt: b("Receipt", "إيصال استلام"),
  receiptNumber: b("Receipt number", "رقم الإيصال"),
  receiptDate: b("Date", "التاريخ"),
  receivedBy: b("Received by", "المستلم"),
  sellerAddress: b("Address", "العنوان"),
  sellerCountry: b("Registered in", "بلد التسجيل"),
  sellerRegistration: b("Registration number", "رقم التسجيل"),
  sellerTax: b("Tax registration number", "رقم التسجيل الضريبي"),
  receivedFrom: b("Received from", "مستلم من"),
  buyerRegistration: b("Its commercial registration", "سجله التجاري"),
  receiptAmount: b("Amount received", "المبلغ المستلم"),
  receiptFor: b("For", "مقابل"),
  receiptForBalance: b("Credit to the company's balance with Sila, for its shipment files", "رصيد لحساب الشركة لدى صلة، لملفات شحناتها"),
  printReceipt: b("Receipt", "الإيصال"),
  // (what is left of the balance given back on the company's ask: audit 228 KBS-05)
  askRefund: b("Ask for the balance back", "اطلبوا رد الرصيد"),
  // (payments switched off for the company by Sila: said on its own Billing, never a fee asked; SIM-S1-208)
  off: b("Sila has switched payments off for your company: your files open free.", "أوقفت صلة الدفع لشركتكم: تُفتح ملفاتكم مجاناً."),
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
