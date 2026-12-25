import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";
import { CONTACT } from "./home";

// The fixed words of shell.tsx, said here once: the screen holds none of its own (the owner's
// consolidation plan, step 2).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const SHELL_UI = {
  account: b("Account", "الحساب"),
  accountAndSecurity: b("Account and security", "الحساب والأمان"),
  companyAndTeam: b("Company and team", "الشركة والفريق"),
  companyPapers: b("Company papers", "أوراق الشركة"),
  correctThisAndGiveYour: renderBi(msg("shellUi.SHELL_UI.1", { cONTACT: { code: `${CONTACT}` } })),
  everyPostPreArrivalDesk: b("Every post (pre-arrival desk)", "كل المراكز (مكتب ما قبل الوصول)"),
  officePapers: b("Office papers", "أوراق المكتب"),
  signOut: b("Sign out", "تسجيل الخروج"),
  silaCouldnTVerifyYour: b("Sila couldn't verify your company", "لم تتمكن صلة من توثيق شركتكم"),
  silaIsVerifyingYourCompany: b("Sila is verifying your company", "تتحقق صلة من شركتكم"),
  silaSReviewerChecksYour: b("Sila's reviewer checks your papers. Your clients' appointments and shipments reach you once your brokerage is verified; Sila e-mails you when it is.", "يراجع مراجع صلة أوراقكم. تصلكم تفويضات عملائكم وشحناتهم بعد توثيق مكتبكم، وتبلغكم صلة بالبريد عند ذلك."),
  silaSReviewerChecksYour2: b("Sila's reviewer checks your papers. You open shipments and appoint your broker once your company is verified; Sila e-mails you when it is.", "يراجع مراجع صلة أوراقكم. تفتحون الشحنات وتفوّضون مخلّصكم بعد توثيق شركتكم، وتبلغكم صلة بالبريد عند ذلك."),
  switchCompany: b("Switch company", "تبديل الشركة"),
  switchPost: b("Switch post", "تبديل المركز"),
  switchToATeamMember: b("Switch to a team member", "التبديل إلى عضو في الفريق"),
  switchToAnOfficer: b("Switch to an officer", "التبديل إلى موظف"),
  switchWorkspace: b("Switch workspace", "تبديل المساحة"),
  team: b("Team", "الفريق"),
  yourPapers: b("Your papers", "أوراقكم"),
  yourTeam: b("Your team", "فريقكم"),
  chooseCompany: b("Choose company", "اختاروا الشركة"),
  menu: b("Menu", "القائمة"),
  openMenu: b("Open menu", "فتح القائمة"),
  closeMenu: b("Close menu", "إغلاق القائمة"),
  notifications: b("Notifications", "الإشعارات"),
  nothingNew: b("Nothing new", "لا إشعارات"),
  backToSilaAdmin: b("Back to Sila admin", "العودة إلى إدارة صلة"),
  suspended: b("Your company's account is suspended", "حساب شركتكم معلّق"),
  // (a company that closed its own account: closed, never "suspended … contact Sila to reinstate it", FC-07)
  closed: b("Your company's account is closed", "أُغلق حساب شركتكم"),
  closedNote: b("Its files are kept as the law requires. To work in Sila again, register again.", "تُحفظ ملفاتها كما يقتضي القانون. وللعمل في صلة من جديد، سجّلوا مرة أخرى."),
  suspendedNote: b("Contact Sila to reinstate it. Your files are kept as they are.", "تواصل مع صلة لإعادة تفعيله. تبقى ملفاتكم محفوظة كما هي."),
} as const;

/** Sila's admin viewing a seat (the preview): whose, and that it is read only. */
export const viewingAsWords = (name: Bi, org: Bi): Bi => renderBi(msg("shell.viewingAs", { name: { text: name }, org: { text: org } }));
/** The notifications' count of the unread: "3 new" */
export const unreadWords = (n: number): Bi => renderBi(msg("shell.unread", { n: { n } }));

export const BITS_UI = {
  afterArrival: b("After arrival", "بعد الوصول"),
  afterTheDeclaration: b("After the declaration", "بعد البيان"),
  amendmentAsked: b("Amendment asked", "طُلب تعديل"),
  andYouConfirmYouHave: b(", and you confirm you have read its ", " لصلة، وتؤكدون اطلاعكم على "),
  answerByIfYouSet: b("Answer by, if you set a day", "الرد قبل، إن حدّدتم يوماً"),
  broker: b("Broker", "المخلّص"),
  byCreatingTheAccountYour: b("By creating the account, your company accepts Sila's ", "بإنشاء الحساب تقبل شركتكم "),
  byRegisteringYourCompanyAccepts: b("By registering, your company accepts Sila's ", "بالتسجيل تقبل شركتكم "),
  cancelled: b("Cancelled", "ملغى"),
  collectingBank: b("Collecting bank", "البنك المحصِّل"),
  documentsAtTheBank: b("Documents at the bank", "المستندات لدى البنك"),
  // (a collection the bank ended unpaid, the documents returned: where the file stands, never "Collecting documents"; SIM-S1-209)
  returnedUnpaid: b("Documents returned unpaid", "أُعيدت المستندات دون سداد"),
  documentsSent: b("Documents sent", "أُرسلت المستندات"),
  documentsToSend: b("Documents to send", "مستندات للإرسال"),
  done: b("Done", "مُنجز"),
  forwarder: b("Forwarder", "وكيل الشحن"),
  generalTermsAndConditions: b("general terms and conditions", "الشروط والأحكام العامة"),
  in: b("In", "ورد"),
  issuingBank: b("Issuing bank", "البنك المُصدِر"),
  needsYou: b("Needs you", "بانتظاركم"),
  notInYet: b("Not in yet", "لم يصل بعد"),
  nothingNeededNow: b("Nothing needed now", "لا شيء مطلوب الآن"),
  privacyPolicy: b("privacy policy", "سياسة الخصوصية"),
  received: b("Received", "ورد"),
  returnedForCorrection: b("Returned for correction", "أُعيد للتصحيح"),
  shippingLine: b("Shipping line", "الخط الملاحي"),
  toAnswer: b("To answer", "للرد"),
  toCorrect: b("To correct", "للتصحيح"),
} as const;

export const SHELL_NAV_UI = {
  allFiles: b("All files", "كل الملفات"),
  analytics: b("Analytics", "التحليلات"),
  auditLog: b("Audit log", "سجل التدقيق"),
  autofill: b("Autofill", "التعبئة التلقائية"),
  companyAndTeam: b("Company and team", "الشركة والفريق"),
  companyPapers: b("Company papers", "أوراق الشركة"),
  companyVerification: b("Company verification", "توثيق الشركات"),
  customsAndAgencies: b("Customs and agencies", "الجمارك والجهات"),
  customsDesks: b("Customs desks", "مكاتب الجمارك"),
  customsQuestions: b("Customs questions", "أسئلة الجمارك"),
  desk: b("Desk", "المكتب"),
  // (a brokerage's first page, beside its "Office" section, المكتب: the home's word, one Arabic name per label; audit
  // t1-17, ARABIC-TERMS.md)
  brokerDesk: b("Desk", "الرئيسية"),
  deskSettings: b("Desk settings", "إعدادات المكتب"),
  documentRules: b("Document rules", "قواعد المستندات"),
  documents: b("Documents", "المستندات"),
  files: b("Files", "الملفات"),
  governmentQuestions: b("Government questions", "أسئلة الجهات الحكومية"),
  help: b("Help", "المساعدة"),
  home: b("Home", "الرئيسية"),
  integrityBrief: b("Integrity brief", "تقرير النزاهة"),
  library: b("Library", "المكتبة"),
  lookUpAndVerify: b("Look up and verify", "البحث والتحقق"),
  measures: b("Measures", "الإجراءات الاحترازية"),
  messages: b("Messages", "الرسائل"),
  newShipment: b("New shipment", "شحنة جديدة"),
  office: b("Office", "المكتب"),
  officePapers: b("Office papers", "أوراق المكتب"),
  officersAndAccess: b("Officers and access", "الموظفون والصلاحيات"),
  organisation: b("Organisation", "المؤسسة"),
  organisations: b("Organisations", "الجهات"),
  overview: b("Overview", "نظرة عامة"),
  platform: b("Platform", "المنصة"),
  platformHealth: b("Platform health", "سلامة المنصة"),
  post: b("Post", "المركز"),
  postSettings: b("Post settings", "إعدادات المركز"),
  preArrival: b("Pre-arrival", "ما قبل الوصول"),
  questions: b("Questions", "الأسئلة"),
  requests: b("Requests", "الطلبات"),
  screening: b("Screening", "الفحص"),
  sentAndReceived: b("Sent and received", "المرسلة والمستلمة"),
  shipments: b("Shipments", "الشحنات"),
  startOver: b("Start over", "البدء من جديد"),
  silaTeam: b("Sila's team", "فريق صلة"),
  suggestions: b("Suggestions", "الاقتراحات"),
  team: b("Team", "الفريق"),
  trust: b("Trust", "الثقة"),
} as const;
