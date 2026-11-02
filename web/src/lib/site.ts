import {
  Anchor, Banknote, BriefcaseBusiness, Building2, CircleHelp, FileCheck2, FileStack, Info, Landmark, type LucideIcon, Mail, ShieldCheck, Ship, Truck,
} from "lucide-react";
import type { Bi } from "./i18n";
import { CONTACT } from "./sila/home";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type NavItem = { href: string; icon: LucideIcon; title: Bi; desc: Bi };
export type NavMenu = { key: string; title: Bi; items: NavItem[] };

/** The public site's menus: what the platform does, who it is for (one page per kind of user), and the company. */
export const SITE_NAV: NavMenu[] = [
  {
    key: "platform", title: b("Platform", "المنصة"), items: [
      { href: "/platform/shipment-files/", icon: FileStack, title: b("Shipment files", "ملفات الشحنات"), desc: b("One file per shipment, shared by every party", "ملف واحد لكل شحنة تعمل عليه كل الأطراف") },
      { href: "/platform/checks/", icon: FileCheck2, title: b("Document checks", "فحص المستندات"), desc: b("Each document checked against the rest of the file", "كل مستند يُفحص مقابل بقية الملف") },
      { href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "سندات الشحن الإلكترونية"), desc: b("Title passed by signature, across platforms", "الملكية تنتقل بالتوقيع وعبر المنصات") },
      { href: "/platform/security/", icon: ShieldCheck, title: b("Security and trust", "الأمان والثقة"), desc: b("Signed records anyone can verify", "سجلات موقّعة يمكن لأي شخص التحقق منها") },
    ],
  },
  {
    key: "solutions", title: b("Solutions", "الحلول"), items: [
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون"), desc: b("Every shipment's documents in one file", "مستندات كل شحنة في ملف واحد") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون"), desc: b("What the destination requires, checked before you ship", "متطلبات بلد الوصول، تُفحص قبل الشحن") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), desc: b("Transport documents and delivery orders in the file", "مستندات النقل وأذونات التسليم في الملف") },
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون"), desc: b("Declarations from checked documents", "بيانات من مستندات مفحوصة") },
      { href: "/solutions/banks/", icon: Banknote, title: b("Banks", "البنوك"), desc: b("Documents signed at the source, sent by link", "مستندات موقّعة من مصدرها تُرسل برابط") },
      { href: "/solutions/government/", icon: Landmark, title: b("Customs and agencies", "الجمارك والجهات الحكومية"), desc: b("Shipment files reviewed before the goods arrive", "ملفات الشحنات تُراجع قبل وصول البضاعة") },
    ],
  },
  {
    key: "company", title: b("Company", "الشركة"), items: [
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة"), desc: b("What we build, and the principles behind it", "ما نبنيه والمبادئ التي يقوم عليها") },
      { href: "/faq/", icon: CircleHelp, title: b("Questions and answers", "أسئلة وأجوبة"), desc: b("Answers for every party on a shipment", "أجوبة لكل أطراف الشحنة") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصلوا معنا"), desc: b("Talk to the Sila team", "تحدّثوا إلى فريق صلة") },
    ],
  },
];

/** What the site says about price: nothing is promised; terms are agreed with each business. */
export const PRICING = b(
  "Pricing depends on your role and the shipments you handle. Talk to us and we'll set out the terms for your business.",
  "يعتمد السعر على دوركم والشحنات التي تتولونها. تواصلوا معنا لنعرض عليكم الشروط المناسبة لعملكم.",
);

export const CONTACT_EMAIL = CONTACT;
