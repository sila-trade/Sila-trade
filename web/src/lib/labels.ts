import type { Bi } from "./i18n";
import type { CheckResult, DocClass, EblState, EnvelopeStatus, FilingStatus, Risk } from "./mock";

export type Tone = "ok" | "warn" | "bad" | "info" | "mark" | "neutral";

export const ENVELOPE_STATUS: Record<EnvelopeStatus, { label: Bi; tone: Tone }> = {
  awaiting: { label: { en: "Awaiting acceptance", ar: "بانتظار القبول" }, tone: "warn" },
  delivered: { label: { en: "Delivered", ar: "تم التسليم" }, tone: "ok" },
  draft: { label: { en: "Draft", ar: "مسودة" }, tone: "neutral" },
  sent: { label: { en: "Sent", ar: "مرسل" }, tone: "info" },
  accomplished: { label: { en: "Accomplished", ar: "مكتمل" }, tone: "mark" },
  returned: { label: { en: "Returned", ar: "مُعاد" }, tone: "bad" },
};

export const EBL_STATE: Record<EblState, { label: Bi; tone: Tone }> = {
  ISSUED: { label: { en: "Issued", ar: "صادرة" }, tone: "ok" },
  SURRENDER_FOR_DELIVERY_REQUESTED: { label: { en: "Surrender requested", ar: "طلب تسليم للإفراج" }, tone: "warn" },
  SURRENDER_FOR_DELIVERY_ACCEPTED: { label: { en: "Surrendered · released", ar: "مسلّمة · تم الإفراج" }, tone: "mark" },
  AMENDMENT_REQUESTED: { label: { en: "Amendment requested", ar: "طلب تعديل" }, tone: "warn" },
  SWITCHED_TO_PAPER: { label: { en: "Switched to paper", ar: "تحويل إلى ورقي" }, tone: "neutral" },
};

export const FILING_STATUS: Record<FilingStatus, { label: Bi; tone: Tone }> = {
  draft: { label: { en: "Draft", ar: "مسودة" }, tone: "neutral" },
  submitted: { label: { en: "Awaiting review", ar: "بانتظار المراجعة" }, tone: "info" },
  review: { label: { en: "In review", ar: "قيد المراجعة" }, tone: "info" },
  rfi: { label: { en: "Information requested", ar: "مطلوب معلومات" }, tone: "warn" },
  inspection: { label: { en: "Inspection", ar: "فحص" }, tone: "mark" },
  accepted: { label: { en: "Accepted · cleared", ar: "مقبول · مُفرج" }, tone: "ok" },
  rejected: { label: { en: "Rejected", ar: "مرفوض" }, tone: "bad" },
};

export const RISK: Record<Risk, { label: Bi; tone: Tone }> = {
  low: { label: { en: "Low", ar: "منخفض" }, tone: "ok" },
  medium: { label: { en: "Medium", ar: "متوسط" }, tone: "warn" },
  high: { label: { en: "High", ar: "مرتفع" }, tone: "bad" },
};

export const CHECK: Record<CheckResult, { label: Bi; tone: Tone }> = {
  pass: { label: { en: "Pass", ar: "ناجح" }, tone: "ok" },
  warn: { label: { en: "Review", ar: "مراجعة" }, tone: "warn" },
  fail: { label: { en: "Fail", ar: "فشل" }, tone: "bad" },
};

export const DOC_CLASS: Record<DocClass, { label: Bi; tone: Tone }> = {
  full: { label: { en: "Title document", ar: "مستند ملكية" }, tone: "mark" },
  partial: { label: { en: "Authenticity record", ar: "سجل أصالة" }, tone: "info" },
  none: { label: { en: "Standard", ar: "عادي" }, tone: "neutral" },
};

export const MODE: Record<"sea" | "air" | "land", Bi> = {
  sea: { en: "Sea", ar: "بحري" },
  air: { en: "Air", ar: "جوي" },
  land: { en: "Land", ar: "بري" },
};
