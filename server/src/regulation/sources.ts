import type { Bi } from "../../../web/src/lib/i18n";

// The government sources Sila's document rules rest on, that the regulation watcher reads (ADR 0016). Each says who
// publishes it, where, which rules cite it, and where on the page its content runs: the watcher compares that part,
// line by line, with what it read last time, so a site's menus, banners and visitor counters don't count as a change.
// A page whose markers aren't found any more has changed its layout: the watcher reports it, and this list is updated.
//
// Kuwait's tariff itself (the agencies, duty and restrictions on each line, which most goods rules read) and PAI's
// conformity list are data, refreshed with `npm run ref:tariff` and imported as a new tariff version.

export type Source = {
  id: string;
  publisher: Bi;
  title: Bi;
  url: string;
  /** the rules whose `source` this is */
  rules: string[];
  /** a page read as text (the default), or a document compared by its bytes */
  kind?: "page" | "file";
  /** the page's content starts after the first line matching `from`, and stops at the first after it matching `until` */
  from?: RegExp;
  until?: RegExp;
  /** lines that change without the rules changing (a date stamp the page prints) */
  ignore?: RegExp[];
};

export const SOURCES: Source[] = [
  {
    id: "kgac-circulars",
    publisher: { en: "General Administration of Customs", ar: "الإدارة العامة للجمارك" },
    title: { en: "Customs circulars and instructions", ar: "التعاميم والتعليمات الجمركية" },
    url: "https://www.customs.gov.kw/CustomAnnouncement",
    rules: ["B-CR", "B-SIG", "B-IL", "M-DO", "M-PRE", "M-AWB", "M-CMR"],
    // the table of circulars: its column headings end with the number; the page's side links follow it
    from: /^موضوع المستند الجمركي · النوع · التاريخ · الرقم$/,
    until: /^النظام الجمركي$/,
  },
  {
    id: "kpa-shipping-agents",
    publisher: { en: "Kuwait Ports Authority", ar: "مؤسسة الموانئ الكويتية" },
    title: { en: "Shipping agent process and approved agents", ar: "إجراءات الوكيل الملاحي والوكلاء المعتمدون" },
    url: "https://www.kpa.gov.kw/en/services/shipping-agent-process/",
    rules: ["M-ARR", "M-DO"],
    from: /^Shipping Agent Process$/,
    until: /^The Official Kuwait Ports Authority App$/,
  },
  {
    id: "kpa-fees",
    publisher: { en: "Kuwait Ports Authority", ar: "مؤسسة الموانئ الكويتية" },
    title: { en: "Port tariffs and fees", ar: "تعرفة ورسوم الموانئ" },
    url: "https://www.kpa.gov.kw/en/services/tariffs-fees/",
    rules: ["M-ARR"],
    from: /^Tariff & Fees$/,
    until: /^The Official Kuwait Ports Authority App$/,
  },
  {
    id: "pafn-procedures",
    publisher: { en: "Public Authority for Food and Nutrition", ar: "الهيئة العامة للغذاء والتغذية" },
    title: { en: "Procedures manual: what imported food needs", ar: "دليل الإجراءات: ما تحتاجه الأغذية المستوردة" },
    url: "https://www.pafn.gov.kw/AR/ProceduresManual",
    rules: ["G-FOOD", "G-HALAL"],
    from: /^دليل الإجراءات$/,
    // the footer's social media heading, spelt either way
    until: /^(Social Media|التواصل الاجتماع[يى])$/,
  },
  {
    id: "ita-kuwait-import",
    publisher: { en: "US International Trade Administration", ar: "إدارة التجارة الدولية الأمريكية" },
    title: { en: "Kuwait: import requirements and documentation", ar: "الكويت: متطلبات الاستيراد ومستنداته" },
    url: "https://www.trade.gov/country-commercial-guides/kuwait-import-requirements-and-documentation",
    rules: ["B-INV", "B-PL", "B-MANDATE", "O-COO", "M-BL"],
    from: /^Select Country Guide$/,
    until: /^Global Business Navigator Chatbot/,
  },
];
