import type { Metadata } from "next";
import { BRAND } from "./brand";
import type { Bi } from "./i18n";
import { TAB_TITLES } from "./tab-titles";

/**
 * The pages of the public site, each at its English address and at its Arabic one under /ar/, built in that language
 * and direction (audit 228 KBS-11): their titles (the tab's, tab-titles.ts) and descriptions in both languages, and
 * the addresses, canonical and alternate, search engines and link previews read.
 */
const b = (en: string, ar: string): Bi => ({ en, ar });
export const SITE_PAGES: Record<string, { title: Bi; description: Bi }> = {
  "/": { title: TAB_TITLES["One system connecting trade and customs"], description: b("Trade and customs on one platform: importers, exporters, forwarders, customs brokers, banks, customs and the approving agencies work from the same shipment file, with every document checked as it is submitted.", "التجارة والجمارك على منصة واحدة: يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون الجمركيون والبنوك والجمارك والجهات الرقابية على ملف الشحنة نفسه، ويُفحص كل مستند عند إرساله.") },
  "/about/": { title: TAB_TITLES["About Sila"], description: b("Why Sila exists, and the principles behind every decision.", "لماذا وُجدت صلة، والمبادئ التي يقوم عليها كل قرار.") },
  "/analytics/": { title: TAB_TITLES["Analytics"], description: b("Trade statistics for the state, built from the confirmed data of the files, in aggregate only.", "إحصاءات تجارية للدولة مبنية على البيانات المؤكدة للملفات، مجمّعة فقط.") },
  "/contact/": { title: TAB_TITLES["Contact"], description: b("Talk to the Sila team, in Arabic or English.", "تحدّثوا إلى فريق صلة بالعربية أو الإنجليزية.") },
  "/faq/": { title: TAB_TITLES["Questions and answers"], description: b("Answers about Sila for importers, exporters, forwarders, brokers, banks and customs.", "أجوبة عن صلة للمستوردين والمصدّرين ووكلاء الشحن والمخلّصين والبنوك والجمارك.") },
  "/pricing/": { title: TAB_TITLES["Pricing"], description: b("What a shipment file costs in Sila, and who pays.", "تكلفة ملف الشحنة في صلة، ومن يدفعها.") },
  "/terms/": { title: TAB_TITLES["Terms"], description: b("The terms for using Sila.", "شروط استخدام صلة.") },
  "/privacy/": { title: TAB_TITLES["Privacy"], description: b("How Sila handles personal data.", "كيف تعالج صلة البيانات الشخصية.") },
  "/ebl-rulebook/": { title: TAB_TITLES["eBL Rulebook"], description: b("The rules for electronic bills of lading issued and passed on in Sila.", "قواعد سندات الشحن الإلكترونية التي تُصدر وتُنقل في صلة.") },
  "/platform/checks/": { title: TAB_TITLES["Document checks"], description: b("What Sila checks on each shipment file: weights, tariff codes, invoice totals, the import licence, reused invoices, the declared goods, origin, the export declaration and signed senders.", "ما تفحصه صلة في كل ملف شحنة: الأوزان، والرموز الجمركية، ومجاميع الفواتير، وترخيص الاستيراد، والفواتير المعاد استخدامها، والبضائع المصرّح بها، والمنشأ، وبيان التصدير، والمرسلون الموقّعون.") },
  "/platform/ebl/": { title: TAB_TITLES["Electronic bills of lading"], description: b("The electronic bill of lading in the shipment file: who holds it, each handover, and the delivery order.", "سند الشحن الإلكتروني في ملف الشحنة: من يحوزه، وكل تسليم، وإذن التسليم.") },
  "/platform/security/": { title: TAB_TITLES["Security and trust"], description: b("Trade records no one can rewrite: every document fingerprinted when signed, and every action chained to the one before.", "سجلات تجارية لا يمكن لأحد إعادة كتابتها: بصمة لكل مستند عند توقيعه، وكل إجراء مرتبط بما قبله.") },
  "/platform/shipment-files/": { title: TAB_TITLES["Shipment files"], description: b("Every document a shipment requires, who provides it and by when, submitted by every party into one file and checked as it arrives.", "كل مستند تتطلبه الشحنة، ومن يقدّمه ومتى، يرسله كل طرف إلى ملف واحد ويُفحص عند وصوله.") },
  "/solutions/agencies/": { title: TAB_TITLES["For agencies"], description: b("Approving agencies see the files with goods they regulate before arrival, with the certificates already checked.", "ترى الجهات الرقابية الملفات التي تضم بضائع تختص بها قبل وصولها، مع الشهادات مفحوصة مسبقاً.") },
  "/solutions/banks/": { title: TAB_TITLES["For banks"], description: b("The documents for a letter of credit or a collection, sent to the bank from the shipment file through a secure link: every document signed by its sender and checked against the credit's documents, dates and amount, with the examination and the payment left to the bank.", "مستندات الاعتماد المستندي أو التحصيل، تُرسل إلى البنك من ملف الشحنة عبر رابط آمن: كل مستند موقّع من مرسله ومطابق لمستندات الاعتماد وتواريخه ومبلغه، ويبقى الفحص والسداد للبنك.") },
  "/solutions/brokers/": { title: TAB_TITLES["For customs brokers"], description: b("Declare faster, with every value already checked: your clients' documents in one file per shipment, cross-checked as they arrive, with a declaration sheet ready to key in.", "صرّحوا أسرع بقيم مفحوصة مسبقاً: مستندات عملائكم في ملف واحد لكل شحنة، تُطابق عند وصولها، مع ورقة بيان جاهزة للإدخال.") },
  "/solutions/exporters/": { title: TAB_TITLES["For exporters and suppliers"], description: b("Get your documents right the first time. Submit through a secure link, no account needed.", "قدّموا مستنداتكم صحيحة من المرة الأولى، عبر رابط آمن ودون حاجة إلى حساب.") },
  "/solutions/government/": { title: TAB_TITLES["For customs and agencies"], description: b("Sila for Customs: tools for officers, with nothing to integrate.", "صلة للجمارك: أدوات للموظفين دون أي ربط تقني.") },
  "/solutions/importers/": { title: TAB_TITLES["For importers"], description: b("All your shipment documents in one file: the documents each shipment needs, from your supplier, forwarder and broker, with anything missing or mismatched shown before the goods arrive.", "كل مستندات شحنتكم في ملف واحد: ما تحتاجه كل شحنة من المورد ووكيل الشحن والمخلّص، مع إظهار أي نقص أو اختلاف قبل وصول البضائع.") },
  "/solutions/logistics/": { title: TAB_TITLES["For forwarders and shipping agents"], description: b("Bills of lading, air waybills and road consignment notes in the shipment file, by sea, air and land.", "سندات الشحن البحري وبوالص الشحن الجوي وإشعارات الشحن البري في ملف الشحنة، بحراً وجواً وبراً.") },
};

/** An address with its trailing slash, as the site is built (next.config.ts trailingSlash). */
const slashed = (p: string) => (p.endsWith("/") ? p : `${p}/`);
/** The page's Arabic address, and its English one. */
export const arPath = (p: string) => (slashed(p) === "/" ? "/ar/" : `/ar${slashed(p)}`);
export const enPath = (p: string) => { const s = slashed(p); return s.startsWith("/ar/") ? s.slice(3) : s; };
/** The language a site page's address gives it: Arabic under /ar/, English at its own; none for any other page. */
export function pathLang(p: string | null | undefined): "en" | "ar" | undefined {
  if (!p) return undefined;
  const s = slashed(p.split(/[?#]/)[0]);
  if (!SITE_PAGES[enPath(s)]) return undefined;
  return s.startsWith("/ar/") ? "ar" : "en";
}

/** A site page's settings in a language: its title, description, canonical and alternate addresses, link preview. */
export function siteMetadata(path: string, lang: "en" | "ar"): Metadata {
  const page = SITE_PAGES[path], url = lang === "ar" ? arPath(path) : path;
  const title = path === "/" ? `${BRAND.name[lang]} · ${page.title[lang]}` : `${page.title[lang]} · ${BRAND.name[lang]}`;
  return {
    title: { absolute: title }, description: page.description[lang],
    alternates: { canonical: url, languages: { en: path, ar: arPath(path), "x-default": path } },
    openGraph: { type: "website", siteName: BRAND.name[lang], title, description: page.description[lang], url, locale: lang === "ar" ? "ar_KW" : "en_GB", alternateLocale: lang === "ar" ? ["en_GB"] : ["ar_KW"] },
  };
}
