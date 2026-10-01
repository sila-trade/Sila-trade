import {
  Anchor, BookOpen, BriefcaseBusiness, Building2, CircleHelp, Code2, Factory, FileCheck2, FileStack, Handshake, Info, Landmark,
  LayoutGrid, ListChecks, type LucideIcon, Mail, Map, Plane, ScanSearch, ShieldCheck, Ship, Truck,
} from "lucide-react";
import type { Bi } from "./i18n";
import { USE_CASES, caseHref } from "./use-cases";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type NavItem = { href: string; icon: LucideIcon; title: Bi; desc: Bi; group?: Bi };
export type NavMenu = { key: string; title: Bi; items: NavItem[] };

const FILE = b("The shipment file", "ملف الشحنة");
const TRUST = b("Trust and connections", "الثقة والربط");

const CASE_ICON: Record<string, LucideIcon> = {
  "container-ningbo-shuwaikh": Ship, "steel-izmir-shuaiba": Factory, "air-mumbai-kuwait": Plane, "truck-riyadh-nuwaiseeb": Truck,
  "brokerage-desk": BriefcaseBusiness, "customs-post-shuwaikh": Landmark, "bank-verifies-invoice": Handshake,
};

/**
 * The public site's menus. Platform pages explain each mechanic once; Solutions pages say what changes for one
 * audience and link to the mechanics; Use cases follow one shipment from one party's side; Resources are reference;
 * Company is who we are and what comes next.
 */
export const SITE_NAV: NavMenu[] = [
  {
    key: "platform", title: b("Platform", "المنصة"), items: [
      { group: FILE, href: "/platform/shipment-files/", icon: FileStack, title: b("Shipment files", "ملفات الشحنات"), desc: b("One file per shipment, with its import checklist", "ملف لكل شحنة مع قائمة مستنداتها المطلوبة") },
      { group: FILE, href: "/platform/checks/", icon: FileCheck2, title: b("Document checks", "فحص المستندات"), desc: b("Every document checked as soon as it is submitted", "يُفحص كل مستند فور تقديمه") },
      { group: FILE, href: "/platform/ebl/", icon: Anchor, title: b("Electronic bills of lading", "بوالص الشحن الإلكترونية"), desc: b("From the carrier's eBL to the delivery order", "من البوليصة الإلكترونية إلى إذن التسليم") },
      { group: TRUST, href: "/verify/", icon: ScanSearch, title: b("Verify a document", "التحقق من مستند"), desc: b("Anyone can verify a Sila document, free", "يمكن لأي شخص التحقق من مستند صلة مجاناً") },
      { group: TRUST, href: "/platform/security/", icon: ShieldCheck, title: b("Security and trust", "الأمان والثقة"), desc: b("Signatures, audit trail and data residency", "التوقيعات وسجل التدقيق وحفظ البيانات داخل الكويت") },
      { group: TRUST, href: "/platform/api/", icon: Code2, title: b("API and integrations", "الواجهات البرمجية والربط"), desc: b("Browser and e-mail today; API next", "المتصفح والبريد اليوم، والواجهة البرمجية قريباً") },
    ],
  },
  {
    key: "solutions", title: b("Solutions", "الحلول"), items: [
      { href: "/solutions/brokers/", icon: BriefcaseBusiness, title: b("Customs brokers", "المخلّصون الجمركيون"), desc: b("Your clients' documents, checked; a sheet for MicroClear", "مستندات عملائك مفحوصة، وورقة بيان لمايكروكلير") },
      { href: "/solutions/importers/", icon: Building2, title: b("Importers", "المستوردون"), desc: b("Every shipment complete before it lands", "كل شحنة مكتملة قبل وصولها") },
      { href: "/solutions/exporters/", icon: Ship, title: b("Exporters and suppliers", "المصدّرون والموردون"), desc: b("Get your documents right the first time", "مستنداتك صحيحة من المرة الأولى") },
      { href: "/solutions/logistics/", icon: Truck, title: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), desc: b("Transport documents for every client, by sea, air and land", "مستندات النقل لكل عميل، بحراً وجواً وبراً") },
      { href: "/solutions/government/", icon: Landmark, title: b("Kuwait Customs and government", "الجمارك والجهات الحكومية"), desc: b("The file, ready before the goods land", "الملف جاهز قبل وصول البضائع") },
      { href: "/solutions/banks/", icon: Handshake, title: b("Banks and trade finance", "البنوك والتمويل التجاري"), desc: b("Verify trade documents today; letters of credit later", "تحقق من المستندات اليوم، والاعتمادات لاحقاً") },
    ],
  },
  {
    key: "use-cases", title: b("Use cases", "حالات الاستخدام"), items: [
      ...USE_CASES.map((u) => ({ href: caseHref(u), icon: CASE_ICON[u.slug] ?? FileStack, title: u.menu, desc: u.line })),
      { href: "/use-cases/", icon: LayoutGrid, title: b("All use cases", "كل حالات الاستخدام"), desc: b("Seven shipments, by sea, air and land", "سبع شحنات بحراً وجواً وبراً") },
    ],
  },
  {
    key: "resources", title: b("Resources", "المراجع"), items: [
      { href: "/resources/kuwait-import-requirements/", icon: ListChecks, title: b("Kuwait import requirements", "متطلبات الاستيراد إلى الكويت"), desc: b("What Kuwait asks for, by origin, mode and goods", "ما تطلبه الكويت حسب المنشأ ووسيلة النقل والبضاعة") },
      { href: "/documents/", icon: BookOpen, title: b("Document library", "مكتبة المستندات"), desc: b("85 document types, in eight families", "85 نوعاً من المستندات في ثماني فئات") },
      { href: "/resources/faq/", icon: CircleHelp, title: b("Questions and answers", "أسئلة وأجوبة"), desc: b("Straight answers for every party on the file", "أجوبة واضحة لكل أطراف الملف") },
    ],
  },
  {
    key: "company", title: b("Company", "الشركة"), items: [
      { href: "/about/", icon: Info, title: b("About Sila", "عن صلة"), desc: b("Why we are building it, and how", "لماذا نبنيها وكيف") },
      { href: "/roadmap/", icon: Map, title: b("Roadmap", "خريطة الطريق"), desc: b("From shipment documents to one front door", "من مستندات الشحنات إلى باب واحد للتجارة") },
      { href: "/contact/", icon: Mail, title: b("Contact", "تواصل معنا"), desc: b("Talk to the Sila team", "تحدث إلى فريق صلة") },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = SITE_NAV.flatMap((m) => m.items);
export const navItem = (href: string) => NAV_ITEMS.find((it) => it.href === href);

/** Two or three related pages at the end of every page, so each page leads somewhere. */
export const RELATED: Record<string, string[]> = {
  "/platform/shipment-files/": ["/platform/checks/", "/resources/kuwait-import-requirements/", "/solutions/importers/"],
  "/platform/checks/": ["/platform/shipment-files/", "/solutions/brokers/", "/solutions/government/"],
  "/platform/ebl/": ["/solutions/logistics/", "/solutions/importers/", "/solutions/banks/"],
  "/verify/": ["/solutions/banks/", "/solutions/government/", "/platform/security/"],
  "/platform/security/": ["/solutions/government/", "/platform/api/", "/about/"],
  "/platform/api/": ["/roadmap/", "/solutions/logistics/", "/solutions/banks/"],
  "/solutions/brokers/": ["/platform/checks/", "/platform/shipment-files/", "/solutions/government/"],
  "/solutions/importers/": ["/platform/shipment-files/", "/solutions/brokers/", "/resources/kuwait-import-requirements/"],
  "/solutions/exporters/": ["/resources/kuwait-import-requirements/", "/documents/", "/platform/ebl/"],
  "/solutions/logistics/": ["/platform/ebl/", "/platform/api/", "/roadmap/"],
  "/solutions/government/": ["/verify/", "/platform/checks/", "/platform/security/"],
  "/solutions/banks/": ["/verify/", "/platform/ebl/", "/roadmap/"],
  "/resources/kuwait-import-requirements/": ["/platform/shipment-files/", "/documents/", "/solutions/exporters/"],
  "/documents/": ["/resources/kuwait-import-requirements/", "/platform/ebl/", "/verify/"],
  "/resources/faq/": ["/platform/security/", "/verify/", "/contact/"],
  "/about/": ["/roadmap/", "/contact/"],
  "/roadmap/": ["/about/", "/solutions/government/", "/platform/api/"],
};

/** The one pricing sentence used everywhere until a pricing page exists. */
export const PRICING = b(
  "Free for licensed customs brokers and for customs officers. Document checks and verification are free for every party. For importers and exporters, talk to us.",
  "مجاني للمخلّصين الجمركيين المرخّصين ولموظفي الجمارك. فحص المستندات والتحقق منها مجانيان لكل الأطراف. وللمستوردين والمصدّرين، تواصل معنا.",
);

export const CONTACT_EMAIL = "hello@sila.kw";

export type Stage = { key: string; name: Bi; when: Bi; live?: boolean; promise: Bi; items: Bi[]; who: Bi };

/** The roadmap, read by the roadmap page, the home page and the "coming next" panels. */
export const ROADMAP: Stage[] = [
  {
    key: "documents", live: true, name: b("Shipment documents", "مستندات الشحنات"), when: b("Available", "متاح"),
    promise: b("Every shipment gets one file, with its import checklist and documents checked as soon as they are submitted.", "لكل شحنة ملف واحد بقائمة مستنداتها المطلوبة، ومستندات تُفحص فور تقديمها."),
    items: [
      b("Shipment files with the import checklist, for every mode and origin", "ملفات شحنات بقائمة المستندات المطلوبة، لكل وسيلة نقل ولكل منشأ"),
      b("Documents submitted through Sila by every party; e-mail only carries notices and links", "تقديم المستندات عبر صلة من كل الأطراف، والبريد يحمل الإشعارات والروابط فقط"),
      b("Six document checks: weights, HS codes, arithmetic, licence, reused invoices, senders", "ستة فحوصات: الأوزان ورموز النظام المنسق والحسابات والرخصة والفواتير المكررة والمرسلون"),
      b("A library of 85 document types, and eBL holder, endorsement and surrender in the file", "مكتبة من 85 نوعاً من المستندات، وحامل البوليصة الإلكترونية وتظهيرها وتسليمها في الملف"),
      b("The broker's declaration sheet in MicroClear order", "ورقة البيان للمخلّص بترتيب مايكروكلير"),
      b("Sila for Customs: verification, look-up, arrivals, questions and the monthly integrity brief", "صلة للجمارك: التحقق والبحث والشحنات القادمة والأسئلة والموجز الشهري لسلامة المستندات"),
    ],
    who: b("Customs brokers, importers, exporters, forwarders and customs officers", "المخلّصون الجمركيون والمستوردون والمصدّرون ووكلاء الشحن وموظفو الجمارك"),
  },
  {
    key: "data", name: b("Pre-arrival information", "المعلومات المسبقة"), when: b("Next stage", "المرحلة التالية"),
    promise: b("Checked shipment files screened before the goods arrive, if Kuwait Customs chooses to run it. The customs decision stays in MicroClear.", "ملفات شحنات مفحوصة تُقيَّم قبل وصول البضائع، إن اختارت الإدارة العامة للجمارك ذلك. ويبقى القرار الجمركي في مايكروكلير."),
    items: [
      b("A pre-arrival screening desk for Kuwait Customs, for all modes", "مكتب للتقييم المسبق للمخاطر لدى الجمارك، لكل وسائل النقل"),
      b("The other border agencies see their regulated shipments early and issue permits before arrival", "ترى الجهات الحدودية الأخرى شحناتها المنظمة مبكراً وتصدر التصاريح قبل الوصول"),
      b("Certificates of origin and legalisations verified with the issuers", "شهادات المنشأ والتصديقات يُتحقق منها لدى الجهات المُصدِرة"),
      b("An open API and webhooks for brokers', traders' and banks' systems, with verification by API and connectors for forwarding systems", "واجهة برمجية مفتوحة وإشعارات برمجية (Webhooks) لأنظمة المخلّصين والتجار والبنوك، مع التحقق عبر الواجهة البرمجية والربط مع أنظمة وكلاء الشحن"),
      b("Structured invoices and packing lists, alongside the PDF", "فواتير وقوائم تعبئة مهيكلة إلى جانب ملف PDF"),
      b("eBL amendments and telex release, requested inside the file", "تعديلات البوليصة الإلكترونية والإفراج بالتلكس، تُطلب داخل الملف"),
      b("Read-only status of eBLs held on carrier platforms outside Sila, by bill of lading number", "حالة البوالص الإلكترونية المحفوظة لدى منصات الناقلين خارج صلة، للاطلاع برقم البوليصة"),
      b("Kuwait Mobile ID signing, once Sila completes PACI's service-provider onboarding", "التوقيع عبر هويتي، بعد استكمال صلة إجراءات الربط مع الهيئة العامة للمعلومات المدنية"),
      b("ISO/IEC 27001 certification and an independent security assessment", "شهادة ISO/IEC 27001 وتقييم أمني مستقل"),
    ],
    who: b("Kuwait Customs, the border agencies, issuers and software partners", "الجمارك والجهات الحدودية والجهات المُصدِرة وشركاء البرمجيات"),
  },
  {
    key: "flow", name: b("Release and finance", "الإفراج والتمويل"), when: b("Later", "لاحقاً"),
    promise: b("One shared record from delivery order to the port gate, for agents, terminals, hauliers and customs.", "سجل مشترك واحد من إذن التسليم حتى بوابة الميناء، للوكلاء والمحطات والناقلين البريين والجمارك."),
    items: [
      b("Delivery orders, container release, terminal status and gate appointments", "أذونات التسليم والإفراج عن الحاويات وحالة المحطات ومواعيد البوابات"),
      b("eBLs moving between carrier platforms over the DCSA standard", "انتقال البوالص الإلكترونية بين منصات الناقلين وفق معيار DCSA"),
      b("Banks: presentation under letters of credit, and eBLs as collateral", "البنوك: تقديم المستندات بموجب الاعتمادات، والبوالص الإلكترونية ضماناً"),
      b("Corridors with Saudi Arabia, the UAE and the GCC customs link", "الممرات مع السعودية والإمارات والربط الجمركي الخليجي"),
      b("An approved data connection with MicroClear, if Kuwait Customs wants one", "قناة بيانات معتمدة مع مايكروكلير، إن رغبت الإدارة العامة للجمارك"),
      b("Import checklists for more destination countries", "قوائم المستندات المطلوبة لبلدان وصول أخرى"),
    ],
    who: b("Shipping agents, terminals, carriers, banks and hauliers", "الوكلاء الملاحيون والمحطات والناقلون والبنوك والنقل البري"),
  },
  {
    key: "core", name: b("One front door", "باب واحد للتجارة"), when: b("Our aim", "هدفنا"),
    promise: b("One place for every trader and agency to file, check and follow a shipment, alongside the systems each country already runs.", "مكان واحد لكل تاجر وكل جهة لتقديم الشحنة وفحصها ومتابعتها، إلى جانب الأنظمة التي يعمل بها كل بلد."),
    items: [
      b("Every agency's permits and certificates in one place", "تصاريح كل الجهات وشهاداتها في مكان واحد"),
      b("One record of each shipment, from the exporter's invoice to release", "سجل واحد لكل شحنة، من فاتورة المصدّر حتى الإفراج"),
      b("Trade data held and governed in the country it belongs to", "بيانات التجارة محفوظة ومحكومة في بلدها"),
    ],
    who: b("Traders, customs and every border agency", "التجار والجمارك وكل الجهات الحدودية"),
  },
];
