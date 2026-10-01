import {
  Anchor, BriefcaseBusiness, CalendarClock, ChartColumn, ClipboardList, Container, FileCheck2, FileOutput, type LucideIcon, ScanSearch, Send,
} from "lucide-react";
import type { Bi } from "./i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type Role = "importers" | "exporters" | "logistics" | "brokers" | "customs" | "banks";
/** The product views a use case can show, from components/site/previews. */
export type PreviewKey = "file" | "checks" | "request" | "shipments-forwarder" | "ebl" | "desk" | "declaration" | "customs" | "brief" | "verify";

export type UseCase = {
  slug: string;
  /** who uses it; the first is where it sits in menus */
  roles: Role[];
  icon: LucideIcon;
  title: Bi;
  /** a shorter title for menus and the footer */
  menu: Bi;
  /** one sentence, for cards and menus */
  line: Bi;
  /** the page's opening paragraph */
  intro: Bi;
  /** three statements, a heading and a short paragraph each; the product view follows the first */
  points: [Bi, Bi][];
  preview: PreviewKey;
  related: string[];
};

/** Each user, its solutions page, and its photograph for the use-case cards. */
export const ROLE: Record<Role, { name: Bi; for: Bi; href: string; photo: string; alt: Bi }> = {
  importers: { name: b("Importers", "المستوردون"), for: b("For importers", "للمستوردين"), href: "/solutions/importers/", photo: "sea", alt: b("A container ship at sea, seen from above", "سفينة حاويات في البحر من الأعلى") },
  exporters: { name: b("Exporters and suppliers", "المصدّرون والموردون"), for: b("For exporters and suppliers", "للمصدّرين والموردين"), href: "/solutions/exporters/", photo: "exporter", alt: b("The floor of a modern factory", "أرضية مصنع حديث") },
  logistics: { name: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), for: b("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين"), href: "/solutions/logistics/", photo: "air", alt: b("A cargo plane being loaded on the apron", "طائرة شحن تُحمَّل على ساحة المطار") },
  brokers: { name: b("Customs brokers", "المخلّصون الجمركيون"), for: b("For customs brokers", "للمخلّصين الجمركيين"), href: "/solutions/brokers/", photo: "broker", alt: b("Hands working at a laptop", "يدان تعملان على حاسوب محمول") },
  customs: { name: b("Customs authorities", "الجهات الجمركية"), for: b("For customs authorities", "للجهات الجمركية"), href: "/solutions/government/", photo: "port", alt: b("A container terminal under a blue sky", "محطة حاويات تحت سماء زرقاء") },
  banks: { name: b("Banks and trade finance", "البنوك والتمويل التجاري"), for: b("For banks and trade finance", "للبنوك والتمويل التجاري"), href: "/solutions/banks/", photo: "bank", alt: b("Two people reviewing documents at a desk", "شخصان يراجعان مستندات على مكتب") },
};
export const ROLES = Object.keys(ROLE) as Role[];

/** What each user does with Sila, one page each: an opening paragraph and three statements, with the product beside them. */
export const USE_CASES: UseCase[] = [
  {
    slug: "supplier-document-collection", roles: ["importers"], icon: ClipboardList, preview: "file",
    title: b("Supplier document collection", "جمع مستندات الموردين"),
    menu: b("Supplier documents", "مستندات الموردين"),
    line: b("Every document a shipment requires, requested from the party that issues it, with an owner and a deadline for each.", "كل مستند تتطلبه الشحنة، يُطلب من الجهة التي تصدره، ولكل مستند جهة مسؤولة وموعد."),
    intro: b("Sila turns each shipment into a list of the documents it requires, set by its origin, mode of transport and goods, and assigns each one to the supplier, forwarder or carrier that issues it. Requests go out from the shipment file and documents come back into it, signed and checked.",
      "تحوّل صلة كل شحنة إلى قائمة بالمستندات التي تتطلبها، وفق منشئها ووسيلة نقلها وبضاعتها، وتُسند كل مستند إلى المورد أو وكيل الشحن أو الناقل الذي يصدره. تخرج الطلبات من ملف الشحنة، وتعود المستندات إليه موقّعة ومفحوصة."),
    points: [
      [b("What the shipment requires", "ما تتطلبه الشحنة"),
        b("The checklist comes from the import rules for the goods, not from memory or an earlier e-mail: commercial and transport documents, certificates of origin and any permits the goods need. Each item names the party that owes it and when it is due, before sailing or before arrival.",
          "تأتي القائمة من قواعد الاستيراد الخاصة بالبضاعة، لا من الذاكرة أو رسالة سابقة: المستندات التجارية ومستندات النقل وشهادات المنشأ وأي تصاريح تحتاجها البضاعة. ويحدد كل بند الجهة المطالبة به وموعد استحقاقه، قبل الشحن أو قبل الوصول.")],
      [b("Requests that reach the right party", "طلبات تصل إلى الجهة الصحيحة"),
        b("Each supplier and forwarder sees only the documents it owes on that shipment. A party not yet on Sila responds through a secure link to that one request, without opening an account; once it joins, requests arrive in its own inbox with its company details already on file.",
          "يرى كل مورد ووكيل شحن المستندات المطلوبة منه في تلك الشحنة فقط. ويرد الطرف غير المسجّل في صلة عبر رابط آمن لهذا الطلب وحده دون فتح حساب، وبعد انضمامه تصل الطلبات إلى صندوقه وبيانات شركته محفوظة مسبقاً.")],
      [b("A record instead of a chase", "سجل بدلاً من المطاردة"),
        b("Outstanding and overdue documents are visible in the file at any time, and reminders are sent and logged automatically. Every document arrives signed by the issuer's authorised signatory, fingerprinted and versioned, so the file shows who provided what, and when.",
          "تظهر المستندات المتبقية والمتأخرة في الملف في أي وقت، وتُرسل التذكيرات وتُسجَّل تلقائياً. ويصل كل مستند موقّعاً من المفوض بالتوقيع لدى الجهة المصدِرة، ببصمة رقمية ورقم إصدار، فيُظهر الملف من قدّم ماذا ومتى.")],
    ],
    related: ["pre-arrival-document-checks", "export-document-submission", "client-file-management"],
  },
  {
    slug: "pre-arrival-document-checks", roles: ["importers", "brokers"], icon: FileCheck2, preview: "checks",
    title: b("Pre-arrival document checks", "فحص المستندات قبل الوصول"),
    menu: b("Document checks", "فحص المستندات"),
    line: b("Each document cross-checked against the rest of the file as it is submitted, so discrepancies are corrected before the goods arrive.", "يُطابق كل مستند مع بقية الملف فور تقديمه، فتُصحَّح الاختلافات قبل وصول البضاعة."),
    intro: b("Sila reads every document as it is submitted and tests it against the rest of the shipment file and the import rules. A discrepancy goes back to the party that issued the document, with the figures that conflict, while there is still time to correct it.",
      "تقرأ صلة كل مستند فور تقديمه وتطابقه مع بقية ملف الشحنة وقواعد الاستيراد. ويعود أي اختلاف إلى الجهة التي أصدرت المستند، مع الأرقام المتعارضة، والوقت ما زال متاحاً لتصحيحه."),
    points: [
      [b("Six checks on every document", "ستة فحوصات على كل مستند"),
        b("Weights and package counts across the invoice, packing list and transport document; tariff codes against the destination's format; invoice arithmetic; the consignee against the import licence holder; invoice numbers already used on another file; and whether the issuer is a verified company.",
          "الأوزان وعدد الطرود بين الفاتورة وقائمة التعبئة ومستند النقل، ورموز التعرفة وفق صيغة بلد الوصول، وحسابات الفاتورة، والمرسل إليه مقابل صاحب رخصة الاستيراد، وأرقام الفواتير المستخدمة في ملف آخر، وما إذا كانت الجهة المصدِرة شركة موثّقة.")],
      [b("Corrected at the source", "التصحيح من المصدر"),
        b("The party that issued the document corrects it and submits a new version, which is checked again. Nobody edits a copy, and every earlier version stays on record, so the file shows what was wrong, who fixed it and when.",
          "تصحّح الجهة التي أصدرت المستند مستندها وتقدّم نسخة جديدة تُفحص من جديد. لا يعدّل أحد نسخة، وتبقى كل نسخة سابقة في السجل، فيُظهر الملف ما كان خاطئاً ومن صحّحه ومتى.")],
      [b("Ready before arrival", "جاهز قبل الوصول"),
        b("When every required document is in and every check passes, the file is ready to declare. Problems that would have surfaced at the port, as queries, holds or amended declarations, are resolved while the goods are still in transit.",
          "حين تكتمل المستندات المطلوبة وتنجح كل الفحوصات يصبح الملف جاهزاً للبيان. وتُحل المشكلات التي كانت ستظهر في الميناء، استفساراتٍ أو احتجازاً أو تعديلاً للبيان، والبضاعة ما زالت في الطريق.")],
    ],
    related: ["supplier-document-collection", "declaration-preparation", "pre-arrival-review"],
  },
  {
    slug: "export-document-submission", roles: ["exporters"], icon: Send, preview: "request",
    title: b("Export document submission", "تقديم مستندات التصدير"),
    menu: b("Export documents", "مستندات التصدير"),
    line: b("One request per shipment that sets out what the destination requires, with each document signed and checked as it is submitted.", "طلب واحد لكل شحنة يحدد ما يتطلبه بلد الوصول، ويُوقَّع كل مستند ويُفحص فور تقديمه."),
    intro: b("Exporters receive a single request for each shipment, listing the documents the destination requires, what each must contain, who must sign or legalise it, and when it is due. Documents are submitted, signed and checked in one place, while the goods are still at origin.",
      "يتلقى المصدّر طلباً واحداً لكل شحنة، يعرض المستندات التي يتطلبها بلد الوصول، وما يجب أن يتضمنه كل منها، ومن يوقّعه أو يصدّقه، وموعد استحقاقه. وتُقدَّم المستندات وتُوقَّع وتُفحص في مكان واحد، والبضاعة ما زالت في بلد المنشأ."),
    points: [
      [b("Requirements, not guesswork", "متطلبات لا تخمين"),
        b("The request is built from the destination's rules for the goods, so certificates and permits that depend on the product are listed from the start. Each item states its required content, its signatory or legalisation, and its deadline relative to sailing.",
          "يُبنى الطلب من قواعد بلد الوصول الخاصة بالبضاعة، فتُدرج الشهادات والتصاريح المرتبطة بنوع المنتج منذ البداية. ويوضح كل بند محتواه المطلوب، والموقّع عليه أو جهة تصديقه، وموعده بالنسبة إلى تاريخ الشحن.")],
      [b("Signed at the source", "التوقيع عند المصدر"),
        b("The exporter's authorised signatory signs each document as it is uploaded, and Sila records its fingerprint. Buyers, banks and customs can later confirm that the document came from the exporter and has not changed since it was signed.",
          "يوقّع المفوض بالتوقيع لدى المصدّر كل مستند عند رفعه، وتسجّل صلة بصمته الرقمية. ويستطيع المشترون والبنوك والجمارك لاحقاً التأكد من أن المستند صادر من المصدّر ولم يتغيّر منذ توقيعه.")],
      [b("No account to start", "دون حساب للبدء"),
        b("The first request opens through a secure link, without registration. An exporter that joins Sila receives every buyer's requests in one inbox, with its company details and verified status carried into each new shipment.",
          "يُفتح الطلب الأول عبر رابط آمن دون تسجيل. وحين ينضم المصدّر إلى صلة تصله طلبات كل مشتريه في صندوق واحد، وتنتقل بيانات شركته وحالة توثيقها إلى كل شحنة جديدة.")],
    ],
    related: ["supplier-document-collection", "pre-arrival-document-checks", "document-verification"],
  },
  {
    slug: "transport-documents", roles: ["logistics"], icon: Container, preview: "shipments-forwarder",
    title: b("Transport document management", "إدارة مستندات النقل"),
    menu: b("Transport documents", "مستندات النقل"),
    line: b("Bills of lading, air waybills and road consignment notes submitted once, into the shipment file every party works from.", "بوالص الشحن البحري والجوي وسندات النقل البري تُقدَّم مرة واحدة، في ملف الشحنة الذي تعمل منه كل الأطراف."),
    intro: b("Forwarders and shipping agents submit each transport document once, into the shipment it belongs to. It is checked against the commercial documents on arrival, and the importer, the broker and, where the file is shared, customs see it without a separate e-mail.",
      "يقدّم وكلاء الشحن والوكلاء الملاحيون كل مستند نقل مرة واحدة، في الشحنة التي ينتمي إليها. ويُطابق مع المستندات التجارية فور وصوله، ويراه المستورد والمخلّص، والجمارك حين يكون الملف مشاركاً، دون بريد منفصل."),
    points: [
      [b("Every client in one view", "كل العملاء في عرض واحد"),
        b("A forwarder sees every shipment it handles across its clients, by stage and next action, by sea, air and land. The documents it owes are listed on each file, with the deadline that applies to that mode of transport.",
          "يرى وكيل الشحن كل شحنة يتولاها لدى كل عملائه، حسب مرحلتها وخطوتها التالية، بحراً وجواً وبراً. وتُدرج المستندات المطلوبة منه في كل ملف، مع الموعد الذي ينطبق على وسيلة النقل.")],
      [b("Checked against the invoice", "مطابقة مع الفاتورة"),
        b("Gross weight, package count and consignee on the transport document are reconciled with the invoice and packing list as soon as it is submitted. A mismatch is raised with the party that owes the correction, before the goods arrive.",
          "يُطابق الوزن الإجمالي وعدد الطرود والمرسل إليه في مستند النقل مع الفاتورة وقائمة التعبئة فور تقديمه. ويُبلَّغ أي اختلاف إلى الجهة المسؤولة عن تصحيحه، قبل وصول البضاعة.")],
      [b("Fewer status calls", "اتصالات أقل للاستفسار"),
        b("Clients and brokers follow the file instead of calling for updates. For land shipments, the truck plate and pre-clearance reference are recorded with the consignment note, so the border post has what it needs before the truck arrives.",
          "يتابع العملاء والمخلّصون الملف بدلاً من الاتصال للاستفسار. وفي الشحن البري تُسجَّل لوحة الشاحنة ومرجع التخليص المسبق مع سند النقل، فيجد المنفذ الحدودي ما يحتاجه قبل وصول الشاحنة.")],
    ],
    related: ["ebl-and-delivery-orders", "pre-arrival-document-checks", "supplier-document-collection"],
  },
  {
    slug: "ebl-and-delivery-orders", roles: ["logistics", "importers"], icon: Anchor, preview: "ebl",
    title: b("eBLs and delivery orders", "البوالص الإلكترونية وأذونات التسليم"),
    menu: b("eBLs and delivery orders", "البوالص الإلكترونية وأذونات التسليم"),
    line: b("Title to the cargo tracked in the shipment file, and the eBL surrendered for the delivery order without paper originals.", "تُتابع ملكية البضاعة في ملف الشحنة، وتُسلَّم البوليصة الإلكترونية مقابل إذن التسليم دون أصول ورقية."),
    intro: b("The electronic bill of lading sits in the shipment file with its full chain of title, from issue to surrender. The holder surrenders it to the carrier's agent on arrival, and the delivery order is issued into the same file, ready for the broker and the terminal.",
      "توجد بوليصة الشحن الإلكترونية في ملف الشحنة بسلسلة ملكيتها الكاملة، من الإصدار حتى التسليم. ويسلّمها حاملها إلى وكيل الناقل عند الوصول، فيصدر إذن التسليم في الملف نفسه، جاهزاً للمخلّص والمحطة."),
    points: [
      [b("One holder at a time", "حامل واحد في كل مرة"),
        b("The eBL arrives from the carrier's platform and every endorsement is recorded: to a named party, to order or in blank. Each party on the file sees who holds title now and how it passed, without relying on a copy.",
          "تصل البوليصة من منصة الناقل ويُسجَّل كل تظهير: لجهة مسمّاة أو للأمر أو على بياض. ويرى كل طرف في الملف من يحمل الملكية الآن وكيف انتقلت، دون الاعتماد على نسخة.")],
      [b("Surrender and release", "التسليم والإفراج"),
        b("On arrival the holder surrenders the eBL to the carrier's agent from the file, and the agent issues the delivery order against it. There is no courier to wait for and no original to lose, so release is not held up by paper.",
          "عند الوصول يسلّم الحامل البوليصة إلى وكيل الناقل من الملف، فيصدر الوكيل إذن التسليم مقابلها. لا بريد سريع يُنتظر ولا أصل يضيع، فلا يتأخر الإفراج بسبب الورق.")],
      [b("A fallback to paper", "العودة إلى الورق عند الحاجة"),
        b("Where a party in the chain cannot accept an electronic document, the eBL can be switched to paper, and the switch is recorded in the file. Sea waybills and electronic delivery orders follow the same file without a title chain.",
          "حين لا يستطيع طرف في السلسلة قبول مستند إلكتروني يمكن تحويل البوليصة إلى ورقية، ويُسجَّل التحويل في الملف. وتسير بوالص الشحن غير القابلة للتداول وأذونات التسليم الإلكترونية في الملف نفسه دون سلسلة ملكية.")],
    ],
    related: ["transport-documents", "declaration-preparation", "document-verification"],
  },
  {
    slug: "client-file-management", roles: ["brokers"], icon: BriefcaseBusiness, preview: "desk",
    title: b("Client file management", "إدارة ملفات العملاء"),
    menu: b("Client files", "ملفات العملاء"),
    line: b("Every client's open shipments on one desk, with what each file is waiting for and which party owes it.", "كل الشحنات المفتوحة لكل عميل في مكتب واحد، مع ما ينتظره كل ملف والجهة المسؤولة عنه."),
    intro: b("Clients appoint the brokerage once, and every shipment file they open arrives on its desk. Files are grouped by client, and the documents still outstanding are listed by the party that owes them, so the team works on what is ready and follows up only what is late.",
      "يفوّض العميل مكتب التخليص مرة واحدة، فيصل كل ملف شحنة يفتحه إلى مكتبه. وتُجمع الملفات حسب العميل، وتُدرج المستندات المتبقية حسب الجهة المسؤولة عنها، فيعمل الفريق على ما هو جاهز ولا يتابع إلا ما تأخر."),
    points: [
      [b("Appointed electronically", "تفويض إلكتروني"),
        b("The client's appointment of the brokerage is a signed electronic record that replaces the paper letter of representation. It covers every file the client opens until it is withdrawn, and customs can see which brokerage acts for whom.",
          "تفويض العميل لمكتب التخليص سجل إلكتروني موقّع يحل محل خطاب التفويض الورقي. ويشمل كل ملف يفتحه العميل إلى أن يُسحب، وتستطيع الجمارك معرفة أي مكتب يمثّل أي عميل.")],
      [b("Work in order of priority", "العمل حسب الأولوية"),
        b("Each client's files are sorted with problems first, then documents the brokerage itself owes, then files ready to declare. Documents owed by suppliers and forwarders are requested and reminded from the file, not chased by phone.",
          "تُرتّب ملفات كل عميل بحيث تأتي المشكلات أولاً، ثم المستندات المطلوبة من المكتب نفسه، ثم الملفات الجاهزة للبيان. وتُطلب المستندات المستحقة على الموردين ووكلاء الشحن ويُذكَّر بها من الملف، لا بالهاتف.")],
      [b("One team, clear roles", "فريق واحد وأدوار واضحة"),
        b("Clerks and licensed brokers work on the same client files, each within their role: clerks prepare, the licensed broker approves and signs. Every action is recorded against the person who took it.",
          "يعمل الموظفون والمخلّصون المرخّصون على ملفات العملاء نفسها، كلٌّ ضمن دوره: يُعدّ الموظفون، ويعتمد المخلّص المرخّص ويوقّع. ويُسجَّل كل إجراء باسم من قام به.")],
    ],
    related: ["declaration-preparation", "pre-arrival-document-checks", "supplier-document-collection"],
  },
  {
    slug: "declaration-preparation", roles: ["brokers"], icon: FileOutput, preview: "declaration",
    title: b("Declaration preparation", "إعداد البيان الجمركي"),
    menu: b("Declaration preparation", "إعداد البيان"),
    line: b("The customs declaration prepared from checked documents, in the customs system's order, and approved by the licensed broker.", "يُعدّ البيان الجمركي من مستندات مفحوصة، بترتيب النظام الجمركي، ويعتمده المخلّص المرخّص."),
    intro: b("When a file is ready to declare, Sila sets out every declaration value from checked documents, in the order the broker keys them into the customs system. A clerk prepares the sheet, the licensed broker approves it, and the declaration and release numbers are recorded in the file.",
      "حين يصبح الملف جاهزاً للبيان تعرض صلة كل قيم البيان من مستندات مفحوصة، بالترتيب الذي يدخلها به المخلّص في النظام الجمركي. يُعدّ الموظف الورقة، ويعتمدها المخلّص المرخّص، ويُسجَّل رقما البيان والإفراج في الملف."),
    points: [
      [b("Values with their source", "قيم مع مصدرها"),
        b("Each value on the sheet links to the document and line it came from, with a copy action beside it. The broker keys values that have already been checked, rather than retyping them from scans and photographs.",
          "ترتبط كل قيمة في الورقة بالمستند والبند الذي جاءت منه، وبجانبها زر للنسخ. فيُدخل المخلّص قيماً سبق فحصها، بدلاً من إعادة كتابتها من صور ومسوحات.")],
      [b("Prepared and approved", "الإعداد والاعتماد"),
        b("A clerk prepares the sheet and the licensed broker approves it under their licence number. A one-page check report can be attached to the declaration, and the broker remains the declarant in the customs system.",
          "يُعدّ الموظف الورقة ويعتمدها المخلّص المرخّص برقم رخصته. ويمكن إرفاق تقرير فحص من صفحة واحدة بالبيان، ويبقى المخلّص مقدّم البيان في النظام الجمركي.")],
      [b("Queries answered from the file", "الرد على الاستفسارات من الملف"),
        b("When customs raises a question, the supporting documents are already in the file, and the answer is given inside it. The release number closes the file, with every document, version and approval kept on record.",
          "حين تطرح الجمارك سؤالاً تكون المستندات الداعمة في الملف أصلاً، ويُجاب عنه داخله. ويُغلق رقم الإفراج الملف، وتبقى كل المستندات والإصدارات والاعتمادات في السجل.")],
    ],
    related: ["client-file-management", "pre-arrival-document-checks", "pre-arrival-review"],
  },
  {
    slug: "pre-arrival-review", roles: ["customs"], icon: CalendarClock, preview: "customs",
    title: b("Pre-arrival review", "المراجعة قبل الوصول"),
    menu: b("Pre-arrival review", "المراجعة قبل الوصول"),
    line: b("Shipment files shared with a customs post, listed by arrival date with the checks already run, before the goods arrive.", "ملفات الشحنات المشارَكة مع المنفذ الجمركي، مرتبة حسب تاريخ الوصول والفحوصات منجزة، قبل وصول البضاعة."),
    intro: b("With the importer's consent, a shipment file is shared with the customs post where the goods will arrive. Officers see shared files by arrival date with the checks already run, put questions inside the file and receive the answers on record. The decision remains in the customs system.",
      "بموافقة المستورد يُشارك ملف الشحنة مع المنفذ الجمركي الذي ستصل إليه البضاعة. ويرى الموظفون الملفات المشارَكة حسب تاريخ الوصول والفحوصات منجزة، ويطرحون أسئلتهم داخل الملف وتعود الإجابات مسجّلة. ويبقى القرار في النظام الجمركي."),
    points: [
      [b("Notice measured in days", "إشعار يُقاس بالأيام"),
        b("Documents reach the post as they are submitted, often weeks before arrival, rather than as scans attached to the declaration. Officers can review a shipment while there is still time to ask about it.",
          "تصل المستندات إلى المنفذ فور تقديمها، وكثيراً قبل الوصول بأسابيع، لا صوراً مرفقة بالبيان. فيستطيع الموظفون مراجعة الشحنة والوقت ما زال متاحاً للسؤال عنها.")],
      [b("Questions on the record", "أسئلة مسجّلة"),
        b("A question from an officer becomes an item on the file for whoever owes the answer, the importer or the broker. The reply and any new document are added to the file, with no phone call and nothing off the record.",
          "يصبح سؤال الموظف بنداً في الملف على من عليه الإجابة، المستورد أو المخلّص. وتُضاف الإجابة وأي مستند جديد إلى الملف، دون اتصال هاتفي ودون أي شيء خارج السجل.")],
      [b("Nothing to integrate", "دون ربط تقني"),
        b("Each file is shared with one post, for as long as it is open, and every view is logged. Sila runs in a browser beside the customs system, with nothing to install or integrate.",
          "يُشارك كل ملف مع منفذ واحد طوال فترة فتحه، ويُسجَّل كل اطلاع. وتعمل صلة في المتصفح إلى جانب النظام الجمركي، دون أي تثبيت أو ربط تقني.")],
    ],
    related: ["integrity-monitoring", "document-verification", "pre-arrival-document-checks"],
  },
  {
    slug: "integrity-monitoring", roles: ["customs"], icon: ChartColumn, preview: "brief",
    title: b("Integrity monitoring", "رصد سلامة البيانات"),
    menu: b("Integrity monitoring", "رصد سلامة البيانات"),
    line: b("A monthly brief for each customs post: the discrepancies, reused invoices and unverified senders caught before declarations were filed.", "موجز شهري لكل منفذ جمركي: الاختلافات والفواتير المكررة والمرسلون غير الموثّقين الذين اكتُشفوا قبل تقديم البيانات."),
    intro: b("Every document on a shared file is checked as it arrives, and each problem goes back to the trader who owes the correction. The integrity brief summarises those problems for the head of the post each month, by type, origin and stage, from aggregates only.",
      "يُفحص كل مستند في ملف مشارك فور وصوله، وتعود كل مشكلة إلى التاجر المسؤول عن تصحيحها. ويلخّص موجز السلامة هذه المشكلات لرئيس المنفذ كل شهر، حسب النوع والمنشأ والمرحلة، من بيانات مجمّعة فقط."),
    points: [
      [b("Problems fixed before filing", "مشكلات تُصحَّح قبل البيان"),
        b("Weights that disagree, invalid tariff codes, invoices that do not add up or have been used on another file: each is corrected by the trader before the declaration reaches customs, not found by an officer afterwards.",
          "أوزان غير متطابقة، ورموز تعرفة غير صالحة، وفواتير لا تصح حساباتها أو استُخدمت في ملف آخر: يصحّح التاجر كلاً منها قبل أن يصل البيان إلى الجمارك، بدلاً من أن يكتشفها موظف لاحقاً.")],
      [b("Patterns across files", "أنماط عبر الملفات"),
        b("The brief shows where problems come from and how they change over time: advance notice, the share of files reviewed before arrival, and problems by type and origin. It points the post to patterns rather than individual cases.",
          "يُظهر الموجز من أين تأتي المشكلات وكيف تتغير مع الوقت: الإشعار المسبق، ونسبة الملفات المراجَعة قبل الوصول، والمشكلات حسب النوع والمنشأ. فيوجّه المنفذ إلى الأنماط بدلاً من الحالات الفردية.")],
      [b("Aggregates only", "بيانات مجمّعة فقط"),
        b("No commercial details leave the shipment files: the brief counts and classifies, it does not disclose. It fits on one page, ready to print for the post's monthly review.",
          "لا تخرج أي تفاصيل تجارية من ملفات الشحنات: فالموجز يعدّ ويصنّف ولا يكشف. ويتسع لصفحة واحدة جاهزة للطباعة للمراجعة الشهرية في المنفذ.")],
    ],
    related: ["pre-arrival-review", "document-verification", "pre-arrival-document-checks"],
  },
  {
    slug: "document-verification", roles: ["banks", "customs"], icon: ScanSearch, preview: "verify",
    title: b("Document verification", "التحقق من المستندات"),
    menu: b("Document verification", "التحقق من المستندات"),
    line: b("Any Sila document confirmed by its number, QR code or file: who issued it, when, and whether it has changed since.", "تأكيد أي مستند في صلة برقمه أو رمزه أو ملفه: من أصدره، ومتى، وهل تغيّر منذ ذلك."),
    intro: b("Every document signed in Sila carries a fingerprint and a QR code. Anyone holding a copy, whether a bank, a customs officer or a buyer, can verify it on Sila Verify in seconds, free and without an account.",
      "يحمل كل مستند موقّع في صلة بصمة رقمية ورمز استجابة سريعة. ويستطيع كل من يحمل نسخة، بنكاً كان أو موظف جمارك أو مشترياً، التحقق منه عبر صفحة التحقق في صلة خلال ثوانٍ، مجاناً ودون حساب."),
    points: [
      [b("Who stands behind it", "من يقف وراءه"),
        b("The document number shows whether it is registered on Sila, the company that submitted it, whether Sila has verified that company, and who signed it and when. For an eBL, it also shows who holds title now.",
          "يُظهر رقم المستند ما إذا كان مسجّلاً في صلة، والشركة التي قدّمته، وهل وثّقتها صلة، ومن وقّعه ومتى. وفي البوليصة الإلكترونية يُظهر أيضاً من يحمل الملكية الآن.")],
      [b("Unchanged, character for character", "لم يتغير حرف واحد"),
        b("Dropping the PDF onto Sila Verify compares it with the fingerprint taken when it was signed. A copy altered by a single character does not match, and a newer version, if one exists, is shown.",
          "عند إفلات ملف PDF في صفحة التحقق يُقارن ببصمته المأخوذة عند توقيعه. فالنسخة المعدّلة ولو بحرف واحد لا تطابق، ويظهر الإصدار الأحدث إن وُجد.")],
      [b("Before payment or release", "قبل الدفع أو الإفراج"),
        b("Trade-finance teams verify invoices and transport documents before paying or financing; customs officers verify certificates at the counter. Verification informs the decision; it does not replace it.",
          "تتحقق فرق التمويل التجاري من الفواتير ومستندات النقل قبل الدفع أو التمويل، ويتحقق موظفو الجمارك من الشهادات عند الشباك. والتحقق يُعين على القرار ولا يحل محله.")],
    ],
    related: ["integrity-monitoring", "ebl-and-delivery-orders", "export-document-submission"],
  },
];

export const caseBySlug = (slug: string) => USE_CASES.find((u) => u.slug === slug);
export const caseHref = (u: UseCase) => `/use-cases/${u.slug}/`;
/** A user's use cases, the ones it leads first. */
export const casesFor = (r: Role) => [...USE_CASES.filter((u) => u.roles[0] === r), ...USE_CASES.filter((u) => u.roles.indexOf(r) > 0)];
