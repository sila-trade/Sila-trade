import {
  Anchor, Banknote, BarChart3, BriefcaseBusiness, Building2, CircleHelp, ClipboardCheck, FileCheck2, FileStack, Info, Landmark, type LucideIcon, Mail, Receipt, ShieldCheck, Ship, Truck,
} from "lucide-react";
import { PRICE } from "./sila/price";
import { fmtFils } from "./format";
import type { Tri } from "./i18n";
import { CONTACT } from "./sila/home";

// (the public site's own copy carries Russian too: it shows on the site's pages, never on the platform's)
const b = (en: string, ar: string, ru?: string): Tri => ({ en, ar, ...(ru ? { ru } : {}) });

export type NavItem = { href: string; icon: LucideIcon; title: Tri; desc: Tri };
export type NavMenu = { key: string; title: Tri; items: NavItem[] };

/** The public site's menus: what the platform does, who it is for (one page per kind of user), and the company. */
export const SITE_NAV: NavMenu[] = [
  {
    key: "platform", title: b("Platform", "المنصة", "Платформа"), items: [
      { href: "/platform/shipment-files/", icon: FileStack, title: b("Shipment files", "ملفات الشحنات", "Файлы поставок"), desc: b("One file per shipment, shared by every party", "ملف واحد لكل شحنة تعمل عليه كل الأطراف", "Один файл на каждую поставку, общий для всех участников") },
      { href: "/platform/checks/", icon: FileCheck2, title: b("Document checks", "فحص المستندات", "Проверка документов"), desc: b("Each document checked against the rest of the file", "كل مستند يُفحص مقابل بقية الملف", "Каждый документ сверяется с остальными документами файла") },
      { href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "سندات الشحن الإلكترونية", "Электронные коносаменты"), desc: b("Title passed by signature, delivery order in the file", "الملكية تنتقل بالتوقيع، وإذن التسليم في الملف", "Право собственности передаётся подписью, деливери-ордер в файле") },
      { href: "/platform/security/", icon: ShieldCheck, title: b("Security and trust", "الأمان والثقة", "Безопасность и доверие"), desc: b("Signed records, each with its history", "سجلات موقّعة، لكل منها سجلّه", "Подписанные записи, у каждой своя история") },
      { href: "/analytics/", icon: BarChart3, title: b("Analytics", "التحليلات", "Аналитика"), desc: b("Trade statistics for the state, in aggregate", "إحصاءات تجارية للدولة، مجمّعة", "Торговая статистика для государства, в сводном виде") },
    ],
  },
  {
    key: "solutions", title: b("Solutions", "الحلول", "Решения"), items: [
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون", "Импортёры"), desc: b("Every shipment's documents in one file", "مستندات كل شحنة في ملف واحد", "Документы каждой поставки в одном файле") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون", "Экспортёры и поставщики"), desc: b("What the destination requires, checked before you ship", "متطلبات بلد الوصول، تُفحص قبل الشحن", "Требования страны назначения проверяются до отгрузки") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون", "Экспедиторы и морские агенты"), desc: b("Transport documents and delivery orders in the file", "مستندات النقل وأذونات التسليم في الملف", "Транспортные документы и деливери-ордера в файле поставки") },
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون", "Таможенные брокеры"), desc: b("Declarations from checked documents", "بيانات من مستندات مفحوصة", "Декларации на основе проверенных документов") },
      { href: "/solutions/banks/", icon: Banknote, title: b("Banks", "البنوك", "Банки"), desc: b("Documents signed at the source, sent by link", "مستندات موقّعة من مصدرها تُرسل برابط", "Документы, подписанные выдавшей их стороной, передаются по ссылке") },
      { href: "/solutions/government/", icon: Landmark, title: b("Customs", "الجمارك", "Таможня"), desc: b("Shipment files reviewed before the goods arrive", "ملفات الشحنات تُراجع قبل وصول البضاعة", "Файлы поставок проверяются до прибытия товаров") },
      { href: "/solutions/agencies/", icon: ClipboardCheck, title: b("Agencies", "الجهات الرقابية", "Разрешительные органы"), desc: b("Regulated goods seen before they arrive", "البضائع الخاضعة للرقابة تُرى قبل وصولها", "Подконтрольные товары видны до прибытия") },
    ],
  },
  {
    key: "company", title: b("Company", "الشركة", "Компания"), items: [
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة", "О Sila"), desc: b("What we build, and the principles behind it", "ما نبنيه والمبادئ التي يقوم عليها", "Что мы создаём и на каких принципах") },
      { href: "/pricing/", icon: Receipt, title: b("Pricing", "الأسعار", "Цены"), desc: b("What a shipment file costs, and who pays", "تكلفة ملف الشحنة ومن يدفعها", "Сколько стоит файл поставки и кто платит") },
      { href: "/faq/", icon: CircleHelp, title: b("Questions and answers", "أسئلة وأجوبة", "Вопросы и ответы"), desc: b("Answers for every party on a shipment", "أجوبة لكل أطراف الشحنة", "Ответы для каждого участника поставки") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصلوا معنا", "Контакты"), desc: b("Talk to the Sila team", "تحدّثوا إلى فريق صلة", "Свяжитесь с командой Sila") },
    ],
  },
];

/** What a shipment file costs and who pays, one line each, from the published price (sila/price.ts; audit 228 KBS-03):
 * the price page and the FAQ say these, the fee written as the app writes money (format.ts fmtFils; audit run 2 t1-15). */
const KD = PRICE.feeFils / 1000;
export const PRICE_LINES = [
  b(`${fmtFils(KD, "en")} per shipment file, charged from the company's Sila balance when the file is opened.`, `${fmtFils(KD, "ar")} لكل ملف شحنة، تُخصم من رصيد الشركة في صلة عند فتح الملف.`, `${fmtFils(KD, "en")} за файл поставки, списываются с баланса компании в Sila при открытии файла.`),
  b(`The first ${PRICE.free} files of each company are free.`, `أول ${PRICE.free} ملفات لكل شركة مجانية.`, `Первые ${PRICE.free} файлов каждой компании бесплатны.`),
  b("The company that opens the file pays: the importer, or its customs broker opening it for a client.", "تدفع الشركة التي تفتح الملف: المستورد، أو مخلّصه الجمركي حين يفتحه لعميل.", "Платит компания, открывшая файл: импортёр или его таможенный брокер, открывший файл для клиента."),
  b("Exporters, suppliers, forwarders, shipping agents, carriers, banks, customs and the agencies pay nothing.", "لا يدفع المصدّرون والموردون ووكلاء الشحن والوكلاء الملاحيون والناقلون والبنوك والجمارك والجهات الرقابية شيئاً.", "Экспортёры, поставщики, экспедиторы, судовые агенты, перевозчики, банки, таможня и ведомства не платят."),
  b("A file's fee is not refunded if the file is later closed or cancelled.", "لا يُسترد رسم الملف إذا أُغلق لاحقاً أو أُلغي.", "Плата за файл не возвращается, если файл позже закрыт или отменён."),
  b("The balance is topped up by KNET or card through Tap Payments; what is left of it is paid back on the company's request or when it closes its account.", "يُشحن الرصيد عبر كي نت أو البطاقة من خلال Tap Payments، ويُرد ما تبقى منه بطلب الشركة أو عند إغلاق حسابها.", "Баланс пополняется через KNET или картой через Tap Payments; остаток возвращается по запросу компании или при закрытии её учётной записи."),
] as const;
/** The same, as one answer (the FAQ). */
export const PRICING = { en: PRICE_LINES.map((l) => l.en).join(" "), ar: PRICE_LINES.map((l) => l.ar).join(" "), ru: PRICE_LINES.map((l) => l.ru).join(" ") };

export const CONTACT_EMAIL = CONTACT;
