import {
  Anchor, BookOpen, BriefcaseBusiness, Building2, Code2, FileCheck2, FileStack, Handshake, Info, Landmark,
  type LucideIcon, Mail, Map, ScanSearch, ShieldCheck, Ship, Truck,
} from "lucide-react";
import type { Bi } from "./i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type NavItem = { href: string; icon: LucideIcon; title: Bi; desc: Bi };
export type NavMenu = { key: string; title: Bi; items: NavItem[] };

/** The public site's menus (research/08 §4), modelled on the depth of CargoX's site but organised by who the client is. */
export const SITE_NAV: NavMenu[] = [
  {
    key: "platform", title: b("Platform", "المنصة"), items: [
      { href: "/platform/shipment-files/", icon: FileStack, title: b("Shipment files", "ملفات الشحن"), desc: b("One file per import, with Kuwait's checklist", "ملف لكل استيراد مع القائمة الكويتية") },
      { href: "/platform/checks/", icon: FileCheck2, title: b("Document checks", "تحقق المستندات"), desc: b("Every document checked the moment it lands", "تحقق كل مستند لحظة وصوله") },
      { href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "بوالص الشحن الإلكترونية"), desc: b("Title that ends in a delivery order", "ملكية تنتهي بإذن التسليم") },
      { href: "/documents/", icon: BookOpen, title: b("Document library", "مكتبة المستندات"), desc: b("85 document types, by family", "85 نوعاً من المستندات حسب الفئة") },
      { href: "/verify/", icon: ScanSearch, title: b("Verify a document", "التحقق من مستند"), desc: b("Anyone can check a Sila document", "يمكن لأي أحد التحقق من مستند صلة") },
      { href: "/platform/security/", icon: ShieldCheck, title: b("Security and hosting", "الأمان والاستضافة"), desc: b("Hosted in Kuwait, signed, audited", "مستضافة في الكويت وموقّعة ومدققة") },
      { href: "/platform/api/", icon: Code2, title: b("API and integrations", "الواجهات البرمجية والتكامل"), desc: b("Connect your systems to the file", "اربط أنظمتك بالملف") },
    ],
  },
  {
    key: "solutions", title: b("Solutions", "الحلول"), items: [
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون"), desc: b("Every shipment complete before it lands", "كل شحنة مكتملة قبل وصولها") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون"), desc: b("Send to Kuwait right the first time", "أرسل إلى الكويت صحيحاً من المرة الأولى") },
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون"), desc: b("Files that fill themselves; a sheet for MicroClear", "ملفات تكتمل تلقائياً وورقة للمايكروكلير") },
      { href: "/solutions/government/", icon: Landmark, title: b("Kuwait Customs and government", "الجمارك والجهات الحكومية"), desc: b("The file before the goods land", "الملف قبل وصول البضائع") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), desc: b("Bills of lading, eBLs and delivery orders", "البوالص والبوالص الإلكترونية وأذونات التسليم") },
      { href: "/solutions/banks/", icon: Handshake, title: b("Banks and trade finance", "البنوك والتمويل التجاري"), desc: b("Documents for letters of credit, from the file", "مستندات الاعتمادات من الملف") },
    ],
  },
  {
    key: "company", title: b("Company", "الشركة"), items: [
      { href: "/roadmap/", icon: Map, title: b("Roadmap", "خريطة الطريق"), desc: b("From documents to Kuwait's single window", "من المستندات إلى النافذة الواحدة") },
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة"), desc: b("Why we are building it, and how", "لماذا نبنيها وكيف") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصل معنا"), desc: b("Talk to the team in Kuwait", "تحدث إلى الفريق في الكويت") },
    ],
  },
];
