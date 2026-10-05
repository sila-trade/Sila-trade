import {
  Anchor, Banknote, BriefcaseBusiness, Building2, CircleHelp, FileCheck2, FileStack, Info, Landmark, type LucideIcon, Mail, ScanSearch, ShieldCheck, Ship, Truck,
} from "lucide-react";
import type { Bi } from "./i18n";
import { caseHref, ROLE, ROLES, USE_CASES } from "./use-cases";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type NavItem = { href: string; icon: LucideIcon; title: Bi; desc: Bi; group?: Bi };
/** `compact` shows titles only, in three columns; `more` is a link under the items ("All use cases"). */
export type NavMenu = { key: string; title: Bi; items: NavItem[]; compact?: boolean; more?: { href: string; title: Bi } };

const FILE = b("The shipment file", "ملف الشحنة");
const TRUST = b("Trust", "الثقة");

/**
 * The public site's menus. Platform pages explain each mechanic once; Solutions pages say what changes for one
 * audience and link to the mechanics; Use cases are the jobs each party does in Sila;
 * Company is who we are, questions and answers, and contact.
 */
export const SITE_NAV: NavMenu[] = [
  {
    key: "platform", title: b("Platform", "المنصة"), items: [
      { group: FILE, href: "/platform/shipment-files/", icon: FileStack, title: b("Shipment files", "ملفات الشحنات"), desc: b("Every document collected, without the chasing", "كل المستندات تُجمع دون عناء الملاحقة") },
      { group: FILE, href: "/platform/checks/", icon: FileCheck2, title: b("Document checks", "فحص المستندات"), desc: b("Mismatches between documents flagged as they arrive", "التنبيه إلى التعارضات بين المستندات فور وصولها") },
      { group: FILE, href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "بوالص الشحن الإلكترونية"), desc: b("From the shipping line to the delivery order", "من الخط الملاحي إلى إذن التسليم") },
      { group: TRUST, href: "/verify/", icon: ScanSearch, title: b("Verify a document", "التحقق من مستند"), desc: b("Anyone can verify a Sila document", "يمكن لأي شخص التحقق من مستند صلة") },
      { group: TRUST, href: "/platform/security/", icon: ShieldCheck, title: b("Security and trust", "الأمان والثقة"), desc: b("Records no one can rewrite, anchored to a public blockchain", "سجلات لا تُعاد كتابتها، مثبّتة على سلسلة كتل عامة") },
    ],
  },
  {
    key: "solutions", title: b("Solutions", "الحلول"), items: [
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون"), desc: b("Your clients' documents, checked; a declaration sheet ready to key in", "مستندات عملائك مفحوصة، وورقة بيان جاهزة للإدخال") },
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون"), desc: b("All your shipment documents in one file", "كل مستندات شحنتك في ملف واحد") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون"), desc: b("Get your documents right the first time", "مستنداتك صحيحة من المرة الأولى") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), desc: b("Transport documents for every client, by sea, air and land", "مستندات النقل لكل عميل، بحراً وجواً وبراً") },
      { href: "/solutions/banks/", icon: Banknote, title: b("Banks", "البنوك"), desc: b("Presentations that arrive complete, signed and checked", "تقديمات تصلك مكتملة وموقّعة ومفحوصة") },
      { href: "/solutions/government/", icon: Landmark, title: b("Customs authorities", "الجهات الجمركية"), desc: b("Shipment files reviewed before the goods arrive", "ملفات الشحنات تُراجع قبل وصول البضاعة") },
    ],
  },
  {
    key: "use-cases", title: b("Use cases", "حالات الاستخدام"), compact: true,
    more: { href: "/use-cases/", title: b("All use cases", "كل حالات الاستخدام") },
    items: ROLES.flatMap((r) => USE_CASES.filter((u) => u.roles[0] === r)
      .map((u) => ({ group: ROLE[r].name, href: caseHref(u), icon: u.icon, title: u.menu, desc: u.line }))),
  },
  {
    key: "company", title: b("Company", "الشركة"), items: [
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة"), desc: b("Why we are building it, and how", "لماذا نبنيها وكيف") },
      { href: "/faq/", icon: CircleHelp, title: b("Questions and answers", "أسئلة وأجوبة"), desc: b("Straight answers for every party on the file", "أجوبة واضحة لكل أطراف الملف") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصل معنا"), desc: b("Talk to the Sila team", "تحدث إلى فريق صلة") },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = SITE_NAV.flatMap((m) => m.items);
export const navItem = (href: string) => NAV_ITEMS.find((it) => it.href === href);

/** Two or three related pages at the end of every page, so each page leads somewhere. */
export const RELATED: Record<string, string[]> = {
  "/platform/shipment-files/": ["/platform/checks/", "/solutions/importers/", "/solutions/brokers/"],
  "/platform/checks/": ["/platform/shipment-files/", "/solutions/brokers/", "/solutions/government/"],
  "/platform/ebl/": ["/solutions/logistics/", "/solutions/importers/", "/verify/"],
  "/verify/": ["/solutions/government/", "/platform/security/", "/platform/ebl/"],
  "/platform/security/": ["/verify/", "/solutions/government/", "/about/"],
  "/solutions/brokers/": ["/platform/checks/", "/platform/shipment-files/", "/solutions/government/"],
  "/solutions/importers/": ["/platform/shipment-files/", "/solutions/brokers/", "/solutions/banks/"],
  "/solutions/exporters/": ["/platform/shipment-files/", "/solutions/banks/", "/platform/ebl/"],
  "/solutions/banks/": ["/verify/", "/solutions/importers/", "/platform/security/"],
  "/solutions/logistics/": ["/platform/ebl/", "/solutions/brokers/", "/solutions/importers/"],
  "/solutions/government/": ["/verify/", "/platform/checks/", "/platform/security/"],
  "/faq/": ["/platform/security/", "/verify/", "/contact/"],
  "/about/": ["/faq/", "/contact/"],
};

/** What the site says about price: nothing is promised; terms are agreed with each business. */
export const PRICING = b(
  "Pricing depends on your role and the shipments you handle. Talk to us and we'll set out the terms for your business.",
  "يعتمد السعر على دورك والشحنات التي تتولاها. تواصل معنا لنعرض عليك الشروط المناسبة لعملك.",
);

export const CONTACT_EMAIL = "hello@sila.kw";
