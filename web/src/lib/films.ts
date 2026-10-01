import { Anchor, Landmark, PackageCheck, ScanSearch, type LucideIcon } from "lucide-react";
import type { Bi } from "./i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type Role = "importers" | "exporters" | "logistics" | "brokers" | "customs";

/** Each user and its solutions page. */
export const ROLE: Record<Role, { name: Bi; for: Bi; href: string }> = {
  importers: { name: b("Importers", "المستوردون"), for: b("For importers", "للمستوردين"), href: "/solutions/importers/" },
  exporters: { name: b("Exporters and suppliers", "المصدّرون والموردون"), for: b("For exporters and suppliers", "للمصدّرين والموردين"), href: "/solutions/exporters/" },
  logistics: { name: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), for: b("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين"), href: "/solutions/logistics/" },
  brokers: { name: b("Customs brokers", "المخلّصون الجمركيون"), for: b("For customs brokers", "للمخلّصين الجمركيين"), href: "/solutions/brokers/" },
  customs: { name: b("Customs authorities", "الجهات الجمركية"), for: b("For customs authorities", "للجهات الجمركية"), href: "/solutions/government/" },
};

/** One step of a film: who acts, what happens (one line), and how long it plays. */
export type Chapter = { who: Bi; text: Bi; ms: number };

/**
 * A short film of one workflow, played with the product's own screens (components/site/film.tsx). The films replace
 * the nine use-case pages: four workflows, each shown rather than described. `roles` lists who it is for, the first
 * being the solutions page it sits on.
 */
export type Film = { slug: string; roles: Role[]; icon: LucideIcon; title: Bi; menu: Bi; desc: Bi; line: Bi; chapters: Chapter[] };

export const FILMS: Film[] = [
  {
    slug: "import-to-release", roles: ["importers", "brokers", "exporters"], icon: PackageCheck,
    title: b("An import, from order to release", "استيراد، من الطلب إلى الإفراج"),
    menu: b("An import, start to finish", "استيراد من البداية إلى النهاية"),
    desc: b("Order to release, every party in one file", "من الطلب إلى الإفراج، وكل الأطراف في ملف واحد"),
    line: b("Every party works in one file, so problems are fixed before the goods arrive.", "تعمل كل الأطراف في ملف واحد، فتُحل المشكلات قبل وصول البضاعة."),
    chapters: [
      { who: b("Importer", "المستورد"), text: b("Opens a file. Sila lists the documents the shipment needs and who owes each one.", "يفتح ملفاً، فتحدد صلة المستندات التي تحتاجها الشحنة ومن عليه كل منها."), ms: 5200 },
      { who: b("Supplier", "المورد"), text: b("Gets one request and submits its documents, each signed by its authorised signatory.", "يتلقى طلباً واحداً ويقدّم مستنداته، وكل منها موقّع من المفوض بالتوقيع لديه."), ms: 5200 },
      { who: b("Sila", "صلة"), text: b("Checks each document against the rest. The packing list's weight doesn't match the invoice.", "تطابق كل مستند مع البقية، فوزن قائمة التعبئة لا يطابق الفاتورة."), ms: 5400 },
      { who: b("Supplier", "المورد"), text: b("Sends a corrected packing list. The check passes, and the first version stays on record.", "يرسل قائمة تعبئة مصححة، فينجح الفحص وتبقى النسخة الأولى في السجل."), ms: 4600 },
      { who: b("Shipping line", "الخط الملاحي"), text: b("The electronic bill of lading arrives, and passes to the buyer.", "تصل بوليصة الشحن الإلكترونية وتنتقل إلى المشتري."), ms: 4600 },
      { who: b("Broker", "المخلّص"), text: b("The declaration sheet fills itself from checked documents, and the licensed broker approves it.", "تمتلئ ورقة البيان من المستندات المفحوصة، ويعتمدها المخلّص المرخّص."), ms: 5400 },
      { who: b("Broker", "المخلّص"), text: b("Declares in the customs system and records the result. The goods are released.", "يقدّم البيان في النظام الجمركي ويسجّل النتيجة، فيُفرج عن البضاعة."), ms: 5000 },
    ],
  },
  {
    slug: "customs-before-arrival", roles: ["customs"], icon: Landmark,
    title: b("Customs, before the goods arrive", "الجمارك، قبل وصول البضاعة"),
    menu: b("Customs before arrival", "الجمارك قبل الوصول"),
    desc: b("Files reviewed before the goods land", "ملفات تُراجع قبل وصول البضاعة"),
    line: b("Shared files reach the post early, already checked, with every question answered on record.", "تصل الملفات المشاركة إلى المنفذ مبكراً ومفحوصة، وكل سؤال يُجاب عنه في السجل."),
    chapters: [
      { who: b("Customs post", "المنفذ الجمركي"), text: b("Shared files arrive days before the goods, sorted by arrival, with the checks already run.", "تصل الملفات المشاركة قبل البضاعة بأيام، مرتبة حسب الوصول والفحوصات منجزة."), ms: 5000 },
      { who: b("Officer", "الموظف"), text: b("Opens a file. Every document is signed by the verified company that issued it.", "يفتح ملفاً، وكل مستند فيه موقّع من الشركة الموثّقة التي أصدرته."), ms: 5000 },
      { who: b("Officer", "الموظف"), text: b("Asks the broker a question inside the file instead of calling.", "يسأل المخلّص داخل الملف بدل الاتصال."), ms: 5400 },
      { who: b("Broker", "المخلّص"), text: b("Answers with the legalised certificate, and both stay on the record.", "يجيب بالشهادة المصدّقة، ويبقى الاثنان في السجل."), ms: 4800 },
      { who: b("Officer", "الموظف"), text: b("Marks the file reviewed before arrival. The decision stays in the customs system.", "يعلّم الملف مراجَعاً قبل الوصول، ويبقى القرار في النظام الجمركي."), ms: 4400 },
      { who: b("Head of the post", "رئيس المنفذ"), text: b("Each month, sees what was caught before declarations were filed.", "يرى كل شهر ما اكتُشف قبل تقديم البيانات."), ms: 5200 },
    ],
  },
  {
    slug: "ebl-to-delivery", roles: ["logistics", "importers"], icon: Anchor,
    title: b("A bill of lading, from issue to delivery", "بوليصة شحن، من الإصدار إلى التسليم"),
    menu: b("eBL to delivery order", "من البوليصة إلى إذن التسليم"),
    desc: b("Title handed over, delivery order back", "انتقال الملكية وعودة إذن التسليم"),
    line: b("Title passes between the parties inside the file, and the delivery order comes back to the same place.", "تنتقل الملكية بين الأطراف داخل الملف، ويعود إذن التسليم إلى المكان نفسه."),
    chapters: [
      { who: b("Shipping line", "الخط الملاحي"), text: b("Issues the eBL on its own platform. It reaches the shipment file over the DCSA standard.", "يصدر البوليصة الإلكترونية على منصته، فتصل إلى ملف الشحنة وفق معيار DCSA."), ms: 4600 },
      { who: b("Exporter", "المصدّر"), text: b("Endorses it to the buyer. The buyer now holds title.", "يظهّرها إلى المشتري، فتصبح الملكية له."), ms: 4600 },
      { who: b("Importer", "المستورد"), text: b("Surrenders it to the shipping agent to collect the goods.", "يسلّمها إلى الوكيل الملاحي لاستلام البضاعة."), ms: 4600 },
      { who: b("Shipping agent", "الوكيل الملاحي"), text: b("Issues the delivery order straight into the file, and the broker can declare.", "يصدر إذن التسليم في الملف مباشرة، فيستطيع المخلّص تقديم البيان."), ms: 5000 },
    ],
  },
  {
    slug: "verify-a-document", roles: ["customs", "exporters"], icon: ScanSearch,
    title: b("Is this document genuine?", "هل هذا المستند أصلي؟"),
    menu: b("Verify a document", "التحقق من مستند"),
    desc: b("Who issued it, and whether it changed", "من أصدره، وهل تغيّر"),
    line: b("Anyone holding a copy can confirm who issued it, when, and that nothing has changed.", "يستطيع أي حامل لنسخة أن يتأكد ممن أصدرها ومتى، وأن شيئاً لم يتغير."),
    chapters: [
      { who: b("A bank, an officer or a buyer", "بنك أو موظف جمركي أو مشترٍ"), text: b("Scans the QR code on a printed or PDF copy.", "يمسح رمز QR على نسخة مطبوعة أو PDF."), ms: 4400 },
      { who: b("Sila Verify", "التحقق في صلة"), text: b("Shows who issued it, who signed it and when, and that it matches the original.", "يعرض من أصدره ومن وقّعه ومتى، وأنه يطابق الأصل."), ms: 5200 },
      { who: b("Sila Verify", "التحقق في صلة"), text: b("A copy edited after signing is caught at once.", "تُكشف فوراً أي نسخة عُدّلت بعد التوقيع."), ms: 5000 },
    ],
  },
];

export const filmBySlug = (slug: string) => FILMS.find((f) => f.slug === slug);
export const filmHref = (f: Film) => `/use-cases/${f.slug}/`;
export const filmsFor = (r: Role) => FILMS.filter((f) => f.roles.includes(r));

/** The nine use-case pages these films replaced, so old links still land on the right film. */
export const OLD_SLUGS: Record<string, string> = {
  "supplier-document-collection": "import-to-release",
  "pre-arrival-document-checks": "import-to-release",
  "export-document-submission": "import-to-release",
  "client-file-management": "import-to-release",
  "declaration-preparation": "import-to-release",
  "transport-documents": "ebl-to-delivery",
  "pre-arrival-review": "customs-before-arrival",
  "integrity-monitoring": "customs-before-arrival",
  "document-verification": "verify-a-document",
};
