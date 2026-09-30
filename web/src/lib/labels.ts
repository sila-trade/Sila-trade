import type { Bi } from "./i18n";
import type { EblState, EnvelopeStatus, FilingStatus, Risk, DocClass } from "./mock";

export type Tone = "green" | "amber" | "red" | "blue" | "slate" | "violet";

export const ENVELOPE_STATUS: Record<EnvelopeStatus, { label: Bi; tone: Tone }> = {
  awaiting: { label: { en: "Awaiting acceptance", ar: "بانتظار القبول" }, tone: "amber" },
  delivered: { label: { en: "Delivered", ar: "تم التسليم" }, tone: "green" },
  draft: { label: { en: "Draft", ar: "مسودة" }, tone: "slate" },
  sent: { label: { en: "Sent", ar: "مرسل" }, tone: "blue" },
  accomplished: { label: { en: "Accomplished", ar: "مكتمل" }, tone: "violet" },
  returned: { label: { en: "Returned", ar: "مُعاد" }, tone: "red" },
};

export const EBL_STATE: Record<EblState, { label: Bi; tone: Tone }> = {
  ISSUED: { label: { en: "Issued", ar: "صادرة" }, tone: "green" },
  SURRENDER_FOR_DELIVERY_REQUESTED: { label: { en: "Surrender requested", ar: "طلب تسليم للإفراج" }, tone: "amber" },
  SURRENDER_FOR_DELIVERY_ACCEPTED: { label: { en: "Surrendered · delivered", ar: "مسلّمة · تم الإفراج" }, tone: "violet" },
  AMENDMENT_REQUESTED: { label: { en: "Amendment requested", ar: "طلب تعديل" }, tone: "amber" },
  SWITCHED_TO_PAPER: { label: { en: "Switched to paper", ar: "تحويل إلى ورقي" }, tone: "slate" },
};

export const FILING_STATUS: Record<FilingStatus, { label: Bi; tone: Tone }> = {
  draft: { label: { en: "Draft", ar: "مسودة" }, tone: "slate" },
  submitted: { label: { en: "Submitted", ar: "مقدَّم" }, tone: "blue" },
  review: { label: { en: "Under review", ar: "قيد المراجعة" }, tone: "blue" },
  rfi: { label: { en: "Information requested", ar: "مطلوب معلومات" }, tone: "amber" },
  accepted: { label: { en: "Accepted", ar: "مقبول" }, tone: "green" },
  rejected: { label: { en: "Rejected", ar: "مرفوض" }, tone: "red" },
};

export const RISK: Record<Risk, { label: Bi; tone: Tone }> = {
  low: { label: { en: "Low", ar: "منخفض" }, tone: "green" },
  medium: { label: { en: "Medium", ar: "متوسط" }, tone: "amber" },
  high: { label: { en: "High", ar: "مرتفع" }, tone: "red" },
};

export const DOC_CLASS: Record<DocClass, { label: Bi; tone: Tone }> = {
  full: { label: { en: "Title document", ar: "مستند ملكية" }, tone: "violet" },
  partial: { label: { en: "Authenticity record", ar: "سجل أصالة" }, tone: "blue" },
  none: { label: { en: "Standard", ar: "عادي" }, tone: "slate" },
};

export const MODE: Record<"sea" | "air" | "land", Bi> = {
  sea: { en: "Sea", ar: "بحري" },
  air: { en: "Air", ar: "جوي" },
  land: { en: "Land", ar: "بري" },
};
