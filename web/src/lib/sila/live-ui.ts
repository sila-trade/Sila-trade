import type { Bi } from "../i18n";
import { CONTACT } from "./home";
import { msg, renderBi } from "./msg";

// Why the server didn't take a change, or an upload, said plainly in both languages (its codes are for the logs): the
// live layer's words, held here once with the rest of the core's words (lib/live/state.ts reads them; audit CR3-002,
// CR3-009). A code the server can send to a screen has its words here; one that hasn't reads LIVE_UI.notSaved.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const REFUSAL_UI: Record<string, Bi> = {
  // (the ten the screens met with no words, and the billing card's two: round 2 FB-108)
  same_email: b("That is already your sign-in address.", "هذا عنوان دخولكم الحالي."),
  too_many_invitations: b("Your company's invitations for today are used up. Try again tomorrow.", "استُنفدت دعوات شركتكم لهذا اليوم. حاولوا غداً."),
  type_your_name: b("Sign with your name and the code e-mailed to you.", "وقّعوا باسمكم والرمز المرسل إلى بريدكم."),
  use_your_account: b("You have a Sila account: sign with your sign-in.", "لديكم حساب في صلة: وقّعوا بتسجيل دخولكم."),
  already_signed: b("This was signed already.", "سبق توقيع هذا."),
  not_claimable: b("An account for this company can't be opened from this link.", "لا يمكن فتح حساب لهذه الشركة من هذا الرابط."),
  no_contact: b("Sila has no e-mail address for this company's contact. Ask whoever sent you the link.", "لا يوجد لدى صلة بريد إلكتروني لجهة الاتصال في هذه الشركة. راجعوا من أرسل إليكم الرابط."),
  name_required: b("Give your name.", "اذكروا اسمكم."),
  password_needed: b("Choose a password.", "اختاروا كلمة مرور."),
  not_in_the_tariff: b("That code isn't in Kuwait's tariff.", "هذا الرمز غير موجود في التعرفة الجمركية الكويتية."),
  payments_off: b("Payments are switched off on Sila for now.", "الدفع متوقف في صلة حالياً."),
  unverified: b("Sila verifies your company before you can add to its balance.", "تتحقق صلة من شركتكم قبل أن تضيفوا إلى رصيدها."),
  signed_out: b("You were signed out. Sign in again and repeat the change.", "انتهت جلستكم. سجّلوا الدخول مجدداً وأعيدوا التغيير."),
  second_factor_needed: b("Sign in again and repeat the change.", "سجّلوا الدخول مجدداً وأعيدوا التغيير."),
  csrf: b("This page was open too long. Reload it and repeat the change.", "بقيت الصفحة مفتوحة طويلاً. أعيدوا تحميلها وأعيدوا التغيير."),
  seat_gone: b("You no longer work in this company on Sila.", "لم تعودوا تعملون في هذه الشركة على صلة."),
  no_seat: b("You no longer work in this company on Sila.", "لم تعودوا تعملون في هذه الشركة على صلة."),
  no_seat_chosen: b("Choose the company you work in, then repeat the change.", "اختاروا الشركة التي تعملون فيها ثم أعيدوا التغيير."),
  no_company: b("This company isn't on Sila.", "هذه الشركة غير موجودة على صلة."),
  company_suspended: renderBi(msg("live.companySuspended", { contact: { code: CONTACT } })),
  not_for_this_workspace: b("Your company can't take this step.", "لا يمكن لشركتكم اتخاذ هذه الخطوة."),
  not_from_a_link: b("This step is taken signed in to Sila, not from a request link.", "تُتخذ هذه الخطوة بعد تسجيل الدخول إلى صلة، لا من رابط طلب."),
  outside_the_link: b("This link covers only its own shipment.", "يقتصر هذا الرابط على شحنته."),
  register_first: b("This shipment's transport document is an electronic bill of lading (eBL): register your company on Sila from this link first.", "سند شحن هذه الشحنة إلكتروني: سجّلوا شركتكم في صلة من هذا الرابط أولاً."),
  bank_by_contact: renderBi(msg("live.bankByContact", { contact: { code: CONTACT } })),
  link_not_found: b("This link has ended. Ask the sender for a new one.", "انتهى هذا الرابط. اطلبوا رابطاً جديداً من المرسل."),
  // (the address it went to was corrected, and a new link went to the new one: audit t3-26)
  link_replaced: b("This link was replaced: the company that sent it corrected your address, and the new link went there. Open the latest e-mail from Sila, or ask the sender.", "استُبدل هذا الرابط: صحّحت الجهة المرسلة عنوانكم وأُرسل الرابط الجديد إليه. افتحوا أحدث رسالة من صلة أو اطلبوه من المرسل."),
  preview_only: b("You're signed in to Sila at another company: this page only shows what the party sees.", "سجّلتم الدخول في صلة لدى شركة أخرى: تعرض هذه الصفحة ما يراه الطرف فقط."),
  image_too_large: b("Images up to 25 megapixels. Save it smaller, or as a JPEG.", "الصور حتى 25 ميغابكسل. احفظوها بحجم أصغر أو بصيغة JPEG."),
  too_complex: b("This PDF can't be read safely. Save it as a plain PDF (print to PDF) and upload that.", "لا يمكن قراءة ملف PDF هذا بأمان. احفظوه كملف PDF عادي (طباعة إلى PDF) وارفعوه."),
  upload_budget: renderBi(msg("live.uploadBudget", { contact: { code: CONTACT } })),
  busy: b("Sila is busy for a moment. Try again.", "صلة مشغولة للحظة. حاولوا مجدداً."),
  // (no answer within the time a request waits, or work in the background not finished in time: audit t2-01)
  no_answer: b("Sila didn't answer in time. Check the connection and try again.", "لم تُجب صلة في الوقت المحدد. تحققوا من الاتصال وحاولوا مجدداً."),
  // (work Sila does in the background that stopped before it finished: ops/jobs.ts)
  not_made: b("Sila couldn't finish this. Try again.", "تعذّر على صلة إتمام هذا. حاولوا مجدداً."),
  too_large: b("These files are too large together. Send them one by one.", "هذه الملفات كبيرة معاً. أرسلوها واحداً واحداً."),
  // (a command past what Sila takes at once: a file's lines past the schema's own limit; audit t8-12)
  body_too_large: b("This is more than Sila takes at once. Split the invoice's lines across two files, or send fewer at a time.", "هذا أكثر مما تقبله صلة دفعة واحدة. وزّعوا بنود الفاتورة على ملفين، أو أرسلوا عدداً أقل في كل مرة."),
  link_done: b("Nothing more is needed from you: the declaration for this shipment is approved and your part in it is finished, so this link has closed.", "لا شيء مطلوب منكم بعد الآن: اعتُمد البيان لهذه الشحنة وانتهى دوركم فيها، فأُغلق هذا الرابط."),
  link_closed: b("This link no longer works: you are no longer on this shipment, or its exchange space has closed.", "لم يعد هذا الرابط يعمل: لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل."),
  file_cancelled: b("This shipment was cancelled.", "أُلغيت هذه الشحنة."),
  link_withdrawn: b("This request was withdrawn: nothing more is needed from you on it.", "سُحب هذا الطلب: لا شيء مطلوب منكم بشأنه."),
  link_declined: b("You declined this request: nothing more is needed from you on it.", "رفضتم هذا الطلب: لا شيء مطلوب منكم بشأنه."),
  link_taken_back: b("The company you sent documents for took them back and sends them itself: nothing more is needed from you on this shipment.", "استعادت الشركة التي كنتم ترسلون مستنداتها عنها مستنداتها وترسلها بنفسها: لا شيء مطلوب منكم بعد الآن لهذه الشحنة."),
  signature_required: b("Sign this step, then send it.", "وقّعوا هذه الخطوة ثم أرسلوها."),
  too_many_attempts: b("Too many tries. Wait a minute and try again.", "محاولات كثيرة. انتظروا دقيقة ثم حاولوا مجدداً."),
  conflict: b("Someone changed this at the same time. Look again and repeat the change.", "غيّر شخص آخر هذا في الوقت نفسه. راجعوا الصفحة وأعيدوا التغيير."),
  not_found: b("What this change is about is no longer there. Reload the page.", "لم يعد ما يتعلق به هذا التغيير موجوداً. أعيدوا تحميل الصفحة."),
  unknown_file: b("Upload the file again, then send.", "ارفعوا الملف مجدداً ثم أرسلوا."),
  invalid_arguments: b("Something entered isn't in the form Sila expects. Check the fields and try again.", "بعض المدخلات ليست بالصيغة المطلوبة. راجعوا الحقول وحاولوا مجدداً."),
  unknown_platform: b("Sila isn't connected to that platform.", "صلة غير متصلة بتلك المنصة."),
  unknown_carrier: b("Sila can't reach this eBL's carrier.", "لا تصل صلة إلى ناقل سند الشحن الإلكتروني هذا."),
  // (codes the server sends that had no words, so a screen showed the code itself: audit CR3-009)
  preview_read_only: b("This page only shows what the party sees: acting on it stays with them.", "تعرض هذه الصفحة ما يراه الطرف فقط: يبقى الإجراء له."),
  key_reused: b("This change was already sent. Reload the page and look again.", "أُرسل هذا التغيير من قبل. أعيدوا تحميل الصفحة وراجعوها."),
  no_permission: b("Your seat at Sila doesn't hold the permission for this page. Ask Sila's owner seat to give it to you.", "لا يملك مقعدكم في صلة صلاحية هذه الصفحة. اطلبوها من صاحب مقعد المالك في صلة."),
  not_this_person: b("Sign in as yourself to sign.", "سجّلوا الدخول بحسابكم أنتم للتوقيع."),
};

/** What an upload refused said, before the refusals above. */
export const UPLOAD_REFUSAL_UI: Record<string, Bi> = {
  file_too_large: b("This file is over 25 MB. Scan it at a lower resolution, or save it smaller, and upload that.", "حجم هذا الملف أكثر من 25 ميغابايت. امسحوه بدقة أقل أو احفظوه بحجم أصغر، ثم ارفعوه."),
  FST_ERR_CTP_BODY_TOO_LARGE: b("This file is over 25 MB. Scan it at a lower resolution, or save it smaller, and upload that.", "حجم هذا الملف أكثر من 25 ميغابايت. امسحوه بدقة أقل أو احفظوه بحجم أصغر، ثم ارفعوه."),
  empty_file: b("This file is empty. Choose the document again.", "هذا الملف فارغ. اختاروا المستند مجدداً."),
  unsupported_file: b("Sila takes a PDF, or photos of the pages (PNG, JPEG, TIFF or WebP). A phone's HEIC photo: save it as JPEG first.", "تقبل صلة ملف PDF أو صوراً للصفحات (PNG أو JPEG أو TIFF أو WebP). صورة الهاتف بصيغة HEIC: احفظوها بصيغة JPEG أولاً."),
  active_content: b("This PDF carries what Sila doesn't take: a script, a file inside it, an action on opening, or protected contents it can't check. Save it as a plain PDF (print to PDF) and upload that.", "يحمل ملف PDF هذا ما لا تقبله صلة: برنامجاً نصياً أو ملفاً داخله أو إجراءً عند فتحه أو محتوى محمياً لا يمكن فحصه. احفظوه كملف PDF عادي (طباعة إلى PDF) ثم ارفعوه."),
  too_complex: b("This PDF can't be checked safely (it may be protected). Save it as a plain PDF (print to PDF) and upload that.", "لا يمكن فحص ملف PDF هذا بأمان (قد يكون محمياً). احفظوه كملف PDF عادي (طباعة إلى PDF) ثم ارفعوه."),
  image_too_large: b("This image is too large to take. Save it as a JPEG, or smaller.", "هذه الصورة أكبر مما تقبله صلة. احفظوها بصيغة JPEG أو بحجم أصغر."),
  unreadable_image: b("A photo can't be read as an image. Take it again, or upload it as it is.", "تعذّرت قراءة إحدى الصور. التقطوها مجدداً أو ارفعوها كما هي."),
  infected: b("The antivirus found something in this file, and it wasn't kept.", "وجد برنامج مكافحة الفيروسات شيئاً في هذا الملف، فلم يُحفظ."),
  scan_unavailable: b("The file can't be checked right now. Try again in a moment.", "تعذّر فحص الملف الآن. حاولوا بعد قليل."),
  storage_full: renderBi(msg("live.storageFull", { contact: { code: CONTACT } })),
  too_large: b("The pages come to more than 25 MB together. Take fewer, or smaller, photos.", "مجموع الصفحات أكثر من 25 ميغابايت. التقطوا صوراً أقل أو أصغر."),
};

export const LIVE_UI = {
  notSaved: renderBi(msg("live.notSaved", { contact: { code: CONTACT } })),
  notReached: b("The change didn't reach Sila. Check the connection and try again.", "لم يصل التغيير إلى صلة. تحققوا من الاتصال وحاولوا مجدداً."),
  // (a change made, but the screen couldn't fetch what it changed, tried again: audit t2-01, t4-15)
  notUpToDate: b("Your change was made, but this page couldn't show it. Reload the page.", "تم تغييركم، لكن تعذّر على هذه الصفحة عرضه. أعيدوا تحميل الصفحة."),
  // (a link a mail client cut, or opened bare: said at once, never a spinner for ever; audit CR3-015)
  linkIncomplete: b("This link isn't complete. Open it again from the e-mail, the whole link, or sign in.", "هذا الرابط غير مكتمل. افتحوه مجدداً من البريد الإلكتروني كاملاً، أو سجّلوا الدخول."),
  fileNotFetched: b("Sila couldn't get this file. Check the connection and try again; if your session ended, sign in again.", "تعذّر على صلة جلب هذا الملف. تحققوا من الاتصال وحاولوا مجدداً، وإن انتهت جلستكم فسجّلوا الدخول مجدداً."),
  uploadNotReached: b("The upload didn't reach Sila. Check the connection and try again.", "لم يصل الملف إلى صلة. تحققوا من الاتصال وحاولوا مجدداً."),
  onePdfOrPhotos: b("Choose one PDF, or several photos of the pages (one photo a page).", "اختاروا ملف PDF واحداً، أو عدة صور للصفحات (صورة لكل صفحة)."),
  notUploaded: b("That couldn't be uploaded. Use a PDF or photos (PNG, JPEG, TIFF, WebP) under 25 MB.", "تعذّر الرفع. استخدموا ملف PDF أو صوراً (PNG أو JPEG أو TIFF أو WebP) بحجم أقل من 25 ميغابايت."),
} as const;

/** A refusal's words for a screen that reads the server itself: never its code or its English sentence (audit SCR-008). */
export const refusalWords = (e: unknown): Bi => REFUSAL_UI[(e as { code?: string })?.code ?? ""] ?? LIVE_UI.notSaved;
