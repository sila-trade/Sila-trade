import {
  Anchor, Banknote, BarChart3, BriefcaseBusiness, Building2, CircleHelp, ClipboardCheck, Info, Landmark, type LucideIcon, Mail, Route, ShieldCheck, Ship, Truck,
} from "lucide-react";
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
      { href: "/platform/how-it-works/", icon: Route, title: b("How Sila works", "كيف تعمل صلة", "Как работает Sila"), desc: b("From the order to release", "من الطلب حتى الإفراج", "От заказа до выпуска товаров") },
      { href: "/analytics/", icon: BarChart3, title: b("Analytics", "التحليلات", "Аналитика"), desc: b("Foreign trade for the state and business", "التجارة الخارجية للدولة وقطاع الأعمال", "Внешняя торговля для государства и бизнеса") },
      { href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "سندات الشحن الإلكترونية", "Электронные коносаменты"), desc: b("Title passed by signature, delivery order in the file", "الملكية تنتقل بالتوقيع، وإذن التسليم في الملف", "Право собственности передаётся подписью, деливери-ордер в файле") },
      { href: "/platform/security/", icon: ShieldCheck, title: b("Records you can rely on", "سجلات يمكن الاعتماد عليها", "Записи, которым можно доверять"), desc: b("Signed records, each with its history", "سجلات موقّعة، لكل منها سجلّه", "Подписанные записи, у каждой своя история") },
    ],
  },
  {
    key: "solutions", title: b("Use cases", "حالات الاستخدام", "Применения"), items: [
      { href: "/solutions/government/", icon: Landmark, title: b("Customs", "الجمارك", "Таможня"), desc: b("Files and risks before arrival", "الملفات والمخاطر قبل الوصول", "Файлы и риски до прибытия") },
      { href: "/solutions/agencies/", icon: ClipboardCheck, title: b("Agencies", "الجهات الرقابية", "Контролирующие органы"), desc: b("The law's requirements before arrival", "متطلبات القانون قبل الوصول", "Требования закона до прибытия") },
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون", "Импортёры"), desc: b("Requirements before buying, checks before arrival", "المتطلبات قبل الشراء والفحص قبل الوصول", "Требования до покупки, проверка до прибытия") },
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون", "Таможенные брокеры"), desc: b("Declarations from verified data", "بيانات جمركية من معلومات مفحوصة", "Декларации по проверенным данным") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون", "Экспортёры и поставщики"), desc: b("Documents straight into the buyer's file", "المستندات مباشرة في ملف المشتري", "Документы прямо в файл покупателя") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون", "Экспедиторы и морские агенты"), desc: b("Transport documents and delivery orders in the file", "مستندات النقل وأذونات التسليم في الملف", "Транспортные документы и деливери-ордера в файле поставки") },
      { href: "/solutions/banks/", icon: Banknote, title: b("Banks", "البنوك", "Банки"), desc: b("Credits and collections on verified documents", "اعتمادات وتحصيلات بمستندات مفحوصة", "Аккредитивы и инкассо по проверенным документам") },
    ],
  },
  {
    key: "company", title: b("Company", "الشركة", "Компания"), items: [
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة", "О Sila"), desc: b("What we build, and the principles behind it", "ما نبنيه والمبادئ التي يقوم عليها", "Что мы создаём и на каких принципах") },
      { href: "/faq/", icon: CircleHelp, title: b("Questions and answers", "أسئلة وأجوبة", "Вопросы и ответы"), desc: b("Answers for every party on a shipment", "أجوبة لكل أطراف الشحنة", "Ответы для каждого участника поставки") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصلوا معنا", "Контакты"), desc: b("Talk to the Sila team", "تحدّثوا إلى فريق صلة", "Свяжитесь с командой Sila") },
    ],
  },
];

/** What the site says about price: nothing is promised; terms are agreed with each business. */
export const PRICING = b(
  "Pricing depends on your role and the shipments you handle. Talk to us and we'll set out the terms for your business.",
  "يعتمد السعر على دوركم والشحنات التي تتولونها. تواصلوا معنا لنعرض عليكم الشروط المناسبة لعملكم.", "Стоимость зависит от вашей роли и объёма поставок. Свяжитесь с нами, и мы предложим условия для вашей компании.",
);

export const CONTACT_EMAIL = CONTACT;
