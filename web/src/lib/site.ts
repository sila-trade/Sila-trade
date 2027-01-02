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
      { href: "/analytics/", icon: BarChart3, title: b("Analytics", "التحليلات", "Аналитика"), desc: b("Foreign trade policy on evidence", "سياسة التجارة الخارجية مبنية على البيانات", "Внешнеторговая политика на основе данных") },
      { href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "سندات الشحن الإلكترونية", "Электронные коносаменты"), desc: b("Title that moves across platforms", "ملكية تنتقل عبر المنصات", "Право собственности, которое переходит между платформами") },
      { href: "/platform/security/", icon: ShieldCheck, title: b("Records you can rely on", "سجلات يمكن الاعتماد عليها", "Записи, которым можно доверять"), desc: b("Evidence no one can rewrite", "سجل لا يستطيع أحد تغييره", "Записи, которые никто не может переписать") },
    ],
  },
  {
    key: "solutions", title: b("Who it's for", "لمن صلة", "Для кого"), items: [
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون", "Импортёры"), desc: b("Clearance without delays or port charges", "تخليص دون تأخير أو رسوم أرضيات", "Оформление без простоев и сборов за хранение") },
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون", "Таможенные брокеры"), desc: b("Documents checked, declarations prepared", "مستندات مفحوصة وبيانات جمركية جاهزة", "Документы проверены, декларации подготовлены") },
      { href: "/solutions/government/", icon: Landmark, title: b("Customs", "الجمارك", "Таможня"), desc: b("Risk and revenue before arrival", "المخاطر والإيرادات قبل الوصول", "Риски и платежи до прибытия") },
      { href: "/solutions/agencies/", icon: ClipboardCheck, title: b("Agencies", "الجهات الرقابية", "Контролирующие органы"), desc: b("Inspections planned before arrival", "تخطيط المعاينة قبل الوصول", "Досмотр спланирован до прибытия") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون", "Экспортёры и поставщики"), desc: b("Paid on time, no rejected documents", "مستحقات في موعدها دون مستندات مرفوضة", "Оплата вовремя, без отклонённых документов") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون", "Экспедиторы и морские агенты"), desc: b("Clients' shipments on one screen", "شحنات العملاء على شاشة واحدة", "Поставки клиентов на одном экране") },
      { href: "/solutions/banks/", icon: Banknote, title: b("Banks", "البنوك", "Банки"), desc: b("More trade financed, with less risk", "تمويل تجارة أكثر بمخاطر أقل", "Больше финансирования при меньшем риске") },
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

/** The company behind Sila: Sila is a platform of Arkan Labs (the owner, 2 January 2027). */
export const ARKAN = { name: "Arkan Labs", legal: "Arkan Labs AI Ltd", url: "https://arkanlabs.ae", licence: "CL15290", logo: "/brand/arkan-labs-logo.webp" };

/** Sila's contact in Kuwait: Arkan Labs' head of Kuwait (the owner, 2 January 2027; the number from his CV). */
export const KUWAIT = { name: "Turki Al Noumas", role: "Head of Kuwait", phone: "+965 9697 8815", photo: "turki" };
