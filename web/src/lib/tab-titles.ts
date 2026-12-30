import { type Bi } from "./i18n";
import { BRAND } from "./brand";

/**
 * Each page's title in the browser's tab, in both languages: the pages' settings (layout.tsx metadata) carry the English,
 * fixed when the site is built; the language switch puts the Arabic in the tab from here (i18n-provider.tsx). Arabic pages
 * read "For importers · Sila" in their tab before (audit FC-14). The Arabic is the site's own for each page's heading.
 */
export const TAB_TITLES: Record<string, Bi> = {
  "About Sila": { en: "About Sila", ar: "عن صلة" },
  "Analytics": { en: "Analytics", ar: "التحليلات" },
  "Contact": { en: "Contact", ar: "تواصلوا معنا" },
  "Document checks": { en: "Document checks", ar: "فحص المستندات" },
  "Electronic bills of lading": { en: "Electronic bills of lading", ar: "سندات الشحن الإلكترونية" },
  "Example": { en: "Example", ar: "مثال" },
  "For agencies": { en: "For agencies", ar: "للجهات الرقابية" },
  "For banks": { en: "For banks", ar: "للبنوك" },
  "For customs and agencies": { en: "For customs and agencies", ar: "للجمارك والجهات" },
  "For customs brokers": { en: "For customs brokers", ar: "للمخلّصين الجمركيين" },
  "For exporters and suppliers": { en: "For exporters and suppliers", ar: "للمصدّرين والموردين" },
  "For forwarders and shipping agents": { en: "For forwarders and shipping agents", ar: "لوكلاء الشحن والوكلاء الملاحيين" },
  "For importers": { en: "For importers", ar: "للمستوردين" },
  "Pricing": { en: "Pricing", ar: "الأسعار" },
  "Privacy": { en: "Privacy", ar: "الخصوصية" },
  "Questions and answers": { en: "Questions and answers", ar: "أسئلة وأجوبة" },
  "Security and trust": { en: "Security and trust", ar: "الأمان والثقة" },
  "Shipment files": { en: "Shipment files", ar: "ملفات الشحنات" },
  "Sign in": { en: "Sign in", ar: "تسجيل الدخول" },
  "Terms": { en: "Terms", ar: "الشروط" },
  "eBL Rulebook": { en: "eBL Rulebook", ar: "قواعد سند الشحن الإلكتروني" },
  "One system connecting trade and customs": { en: "One system connecting trade and customs", ar: "نظام واحد يربط التجارة بالجمارك" },
};

/** A tab's title in the reader's language: "X · Sila" read as "X · صلة" with X from the table; a title not in it as is. */
export function tabTitle(title: string, lang: "en" | "ar"): string {
  const parts = title.split(" · ").map((p) => p.trim());
  return parts.map((p) => (p === BRAND.name.en || p === BRAND.name.ar ? BRAND.name[lang] : Object.values(TAB_TITLES).find((t) => t.en === p || t.ar === p)?.[lang] ?? p)).join(" · ");
}
