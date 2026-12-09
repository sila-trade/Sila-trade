import type { Bi } from "../i18n";

// The fixed words of kyb.tsx, said here once: the screen holds none of its own (the owner's
// consolidation plan, step 2).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const KYB_UI = {
  toAddABankAccount: b("To add a bank account for your invoices, ", "لإضافة حساب مصرفي لفواتيركم، "),
  signInToYourAccount: b("sign in to your account", "سجّلوا الدخول إلى حسابكم"),
  addABankAccount: b("Add a bank account", "أضيفوا حساباً مصرفياً"),
  addTheAccount: b("Add the account", "أضيفوا الحساب"),
  againstThe: b("against the", "مقابل"),
  anotherFile: b("Another file", "ملف آخر"),
  anotherSpelling: b(", another spelling", "، بتهجئة أخرى"),
  bankAndSwiftCode: b("Bank and SWIFT code", "البنك ورمز السويفت"),
  chooseTheFile: b("Choose the file", "اختاروا الملف"),
  confirmingThisAccountIsIn: b("Confirming this account is in the company's name", "يؤكد أن هذا الحساب باسم الشركة"),
  hasnTGivenWhatVerifies: b("Hasn't given what verifies it yet", "لم تقدّم ما يوثّقها بعد"),
  hideTheMatches: b("Hide the matches", "أخفوا التطابقات"),
  ibanOrAccountNumber: b("IBAN or account number", "رقم الآيبان أو رقم الحساب"),
  letterFromYourBank: b("Letter from your bank", "خطاب من بنككم"),
  matched: b("Matched: ", "تطابق: "),
  notMatched: b("Not matched: ", "دون تطابق: "),
  notScreenedAgainstTheSanctions: b("Not screened against the sanctions lists yet.", "لم تُفحص مقابل قوائم العقوبات بعد."),
  screened: b("Screened", "فُحص"),
  screenedDaily: b("screened daily", "تُفحص يومياً"),
  silaChecksTheLetterThe: b("Sila checks the letter. The account is used once it stands, beside any account you gave before.", "تتحقق صلة من الخطاب، ويُستخدم الحساب بعد ثبوته، إلى جانب أي حساب قدّمتموه من قبل."),
  silaIsVerifyingIt: b("Sila is verifying it", "تتحقق صلة منها"),
  suspendedBySila: b("Suspended by Sila", "علّقتها صلة"),
  theSameWord: b(", the same word", "، الكلمة نفسها"),
  thisFileSPaymentsGo: b("This file's payments go to", "تُدفع مدفوعات هذا الملف إلى"),
  verifiedBySila: b("Verified by Sila", "وثّقتها صلة"),
} as const;

/** Words a company is told on a link (Arabic plural) and a person in its workspace (Arabic singular). */
export type Addressed = Bi & { arOne: string };
const a = (en: string, ar: string, arOne: string): Addressed => ({ en, ar, arOne });

export const VERIFY_ADDRESSED = {
  chooseTheFile: a("Choose the file", "اختاروا الملف", "اختر الملف"),
  extractOlderThanSixMonths: a("This extract was issued more than six months ago: give a recent one.", "صدر هذا المستخرج قبل أكثر من ستة أشهر: قدّموا مستخرجاً حديثاً.", "صدر هذا المستخرج قبل أكثر من ستة أشهر: قدّم مستخرجاً حديثاً."),
  reviewAndSign: a("Review and sign", "راجعوا ووقّعوا", "راجع ووقّع"),
  theAccountYourInvoicesArePaidTo: a("The account your invoices are paid to (optional)", "الحساب الذي تُدفع إليه فواتيركم (اختياري)", "الحساب الذي تُدفع إليه فواتيركم (اختياري)"),
  theBankSLetterYouGave: a("The bank's letter you gave", "خطاب البنك الذي قدّمتموه", "خطاب البنك الذي قدّمته"),
  theExtractYouGave: a("The extract you gave", "المستخرج الذي قدّمتموه", "المستخرج الذي قدّمته"),
  useAnExampleDocument: a("Use an example document", "استخدموا مستنداً مثالاً", "استخدم مستنداً مثالاً"),
  verifyYourCompany: a("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم"),
} as const;

export const VERIFY_UI = {
  account: b("Account", "الحساب"),
  anotherFile: b("Another file", "ملف آخر"),
  bankAndSwiftCode: b("Bank and SWIFT code", "البنك ورمز السويفت"),
  confirmingTheAccountIsIn: b("Confirming the account is in the company's name", "يؤكد أن الحساب باسم الشركة"),
  ibanOrAccountNumber: b("IBAN or account number", "رقم الآيبان أو رقم الحساب"),
  issuedOn: b("Issued on", "تاريخ الإصدار"),
  letterFromYourBank: b("Letter from your bank", "خطاب من بنككم"),
  nameAsOnTheExtract: b("Name, as on the extract or the authority to sign", "الاسم كما في المستخرج أو تفويض التوقيع"),
  authorityToSign: b("Authority to sign (optional)", "تفويض التوقيع (اختياري)"),
  whereTheExtractDoesnTName: b("A board resolution or power of attorney, where the extract doesn't name them", "قرار مجلس إدارة أو وكالة، إن لم يذكره المستخرج"),
  registrationNumber: b("Registration number", "رقم التسجيل"),
  registry: b("Registry", "السجل"),
  registryThatKeepsIt: b("Registry that keeps it", "الجهة التي تحفظ السجل"),
  signsForIt: b("Signs for it", "المفوض بالتوقيع"),
  title: b("Title", "المنصب"),
  whoSignsForTheCompany: b("Who signs for the company", "المفوض بالتوقيع عن الشركة"),
  yourRegistryExtract: b("Your registry extract", "مستخرج السجل التجاري"),
} as const;
