import type { Bi } from "../i18n";

// The fixed words of correct-record.tsx, said here once: the screen holds none of its own.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const CORRECT_UI = {
  correctARecord: b("Correct a record", "صحّحوا سجلاً"),
  record: b("Record", "السجل"),
  approval: b("Your approval of the declaration, before filing", "اعتمادكم البيان، قبل تقديمه"),
  filing: b("The filing number", "رقم البيان"),
  lapsed: b("The filing, cancelled in the customs system", "البيان، ملغى في النظام الجمركي"),
  release: b("Customs release", "إفراج الجمارك"),
  courier: b("The originals' courier", "بريد الأصول"),
  advance: b("Your confirmation of the advance payment", "تأكيدكم الدفعة المقدمة"),
  restore: b("The cancellation of this file", "إلغاء هذا الملف"),
  approvalHint: b("The declaration goes back to draft, to approve again; meanwhile its documents may be sent back for correction.", "يعود البيان مسودة ليُعتمد من جديد؛ ويمكن في الأثناء إعادة مستنداته للتصحيح."),
  filingHint: b("The number the customs system gave this declaration, where it was mistyped or keyed onto another file.", "الرقم الذي أعطاه النظام الجمركي لهذا البيان، إذا أُدخل خطأً أو على ملف آخر."),
  lapsedHint: b("The customs system cancelled this declaration, filed before the goods reached the land post, as they didn't arrive in time. It goes back to preparation, to approve and file again; you stay the broker.", "ألغى النظام الجمركي هذا البيان، المقدَّم قبل وصول البضاعة إلى المنفذ البري، لعدم وصولها في المهلة. يعود إلى الإعداد لاعتماده وتقديمه من جديد، وتبقون المخلّص."),
  releaseHint: b("The release reference or day as customs shows them; or take the release off if it was recorded by mistake.", "مرجع الإفراج أو يومه كما تظهرهما الجمارك؛ أو ألغوا الإفراج إن سُجّل خطأً."),
  courierHint: b("The courier and its tracking number as the courier gave them.", "شركة البريد ورقم التتبع كما أعطتهما شركة البريد."),
  advanceHint: b("Only if the payment did not in fact reach your account: the file waits for it again.", "فقط إذا لم تصل الدفعة إلى حسابكم فعلاً: ينتظرها الملف من جديد."),
  restoreHint: b("The file comes back as it was before you cancelled it, with its requests.", "يعود الملف كما كان قبل إلغائه، مع طلباته."),
  dischargeHint: b("Where the carrier now brings the goods in, as its transport document or notice says.", "حيث يُدخل الناقل البضاعة الآن، كما يذكر مستند النقل أو إشعاره."),
  newNumber: b("Correct number", "الرقم الصحيح"),
  reference: b("Release reference", "مرجع الإفراج"),
  releasedOn: b("Released on", "تاريخ الإفراج"),
  recordedByMistake: b("The release was recorded by mistake: take it off", "سُجّل الإفراج خطأً: ألغوه"),
  courierName: b("Courier", "شركة البريد"),
  tracking: b("Tracking number", "رقم التتبع"),
  reason: b("Reason (everyone on the file reads it in the history)", "السبب (يقرؤه كل من في الملف في السجل)"),
  correct: b("Correct", "صحّحوا"),
};
