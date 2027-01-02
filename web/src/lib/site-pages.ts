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
  "/about/": { title: TAB_TITLES["About Sila"], description: b("Sila means connection: the digital ecosystem of foreign trade, where business, banks and the state work with the same verified data.", "صلة تعني الربط: منظومة رقمية للتجارة الخارجية، تعمل فيها الشركات والبنوك والدولة على البيانات الموثّقة نفسها.") },
  "/analytics/": { title: TAB_TITLES["Analytics"], description: b("Trade statistics for the state, built from the confirmed data of the files, in aggregate only.", "إحصاءات تجارية للدولة مبنية على البيانات المؤكدة للملفات، مجمّعة فقط.") },
  "/contact/": { title: TAB_TITLES["Contact"], description: b("Talk to the Sila team.", "تحدّثوا إلى فريق صلة.") },
  "/faq/": { title: TAB_TITLES["Questions and answers"], description: b("Answers about Sila for importers, exporters, forwarders, brokers, banks and customs.", "أجوبة عن صلة للمستوردين والمصدّرين ووكلاء الشحن والمخلّصين والبنوك والجمارك.") },
  "/pricing/": { title: TAB_TITLES["Pricing"], description: b("What a shipment file costs in Sila, and who pays.", "تكلفة ملف الشحنة في صلة، ومن يدفعها.") },
  "/terms/": { title: TAB_TITLES["Terms"], description: b("The terms for using Sila.", "شروط استخدام صلة.") },
  "/privacy/": { title: TAB_TITLES["Privacy"], description: b("How Sila handles personal data.", "كيف تعالج صلة البيانات الشخصية.") },
  "/ebl-rulebook/": { title: TAB_TITLES["eBL Rulebook"], description: b("The rules for electronic bills of lading issued and passed on in Sila.", "قواعد سندات الشحن الإلكترونية التي تُصدر وتُنقل في صلة.") },
  "/platform/ebl/": { title: TAB_TITLES["Electronic bills of lading"], description: b("The electronic bill of lading in the shipment file: who holds it, each handover, and the delivery order.", "سند الشحن الإلكتروني في ملف الشحنة: من يحوزه، وكل تسليم، وإذن التسليم.") },
  "/platform/security/": { title: TAB_TITLES["Security and trust"], description: b("Trade records no one can rewrite: every document fingerprinted when signed, and every action chained to the one before.", "سجلات تجارية لا يمكن لأحد إعادة كتابتها: بصمة لكل مستند عند توقيعه، وكل إجراء مرتبط بما قبله.") },
  "/platform/how-it-works/": { title: TAB_TITLES["How Sila works"], description: b("How one shipment file carries a deal from the order to release: who does what at each step.", "كيف يحمل ملف شحنة واحد الصفقة من الطلب حتى الإفراج: من يفعل ماذا في كل خطوة.") },
  "/solutions/agencies/": { title: TAB_TITLES["For agencies"], description: b("The law's requirements for each regulated product, with the act, seen before the goods arrive; certificates checked and sampling planned in advance.", "متطلبات القانون لكل منتج خاضع للرقابة، مع سندها، تُرى قبل وصول البضاعة؛ والشهادات مفحوصة والعينات مخطط لها مسبقاً.") },
  "/solutions/banks/": { title: TAB_TITLES["For banks"], description: b("Documents under credits and collections from the shipment file, checked against each other, and title in step with payment.", "مستندات الاعتمادات والتحصيل من ملف الشحنة، مطابقة فيما بينها، وانتقال الملكية متزامن مع الدفع.") },
  "/solutions/brokers/": { title: TAB_TITLES["For customs brokers"], description: b("Documents arrive checked and corrected by the sender: declarations without rework, and the same team serves more clients.", "تصل المستندات مفحوصة ومصحّحة من مرسلها: بيانات دون إعادة عمل، وفريقكم نفسه يخدم عملاء أكثر.") },
  "/solutions/exporters/": { title: TAB_TITLES["For exporters and suppliers"], description: b("Documents straight into the buyer's file, checked as they are sent, not corrected at the border.", "المستندات مباشرة في ملف المشتري، تُفحص عند إرسالها، ولا تُصحَّح على الحدود.") },
  "/solutions/government/": { title: TAB_TITLES["For customs"], description: b("The shipment file before the goods arrive: documents from those who issued them, signs of undervaluation and the possible duty shortfall.", "ملف الشحنة قبل وصول البضاعة: مستندات من الجهات التي أصدرتها، ومؤشرات خفض القيمة، والفرق المحتمل في الرسوم.") },
  "/solutions/importers/": { title: TAB_TITLES["For importers"], description: b("Requirements known before you buy, duty worked out by the tariff code, documents checked before the goods arrive.", "المتطلبات معروفة قبل الشراء، والرسوم محسوبة ببند التعرفة، والمستندات مفحوصة قبل وصول البضاعة.") },
  "/solutions/logistics/": { title: TAB_TITLES["For forwarders and shipping agents"], description: b("Transport documents in each client's file, bills of lading on paper or as eBLs, and the delivery order in the same file.", "مستندات النقل في ملف كل عميل، وسندات الشحن ورقية أو إلكترونية، وإذن التسليم في الملف نفسه.") },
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
