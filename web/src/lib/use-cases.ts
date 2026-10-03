import {
  BriefcaseBusiness, CalendarClock, ChartColumn, ClipboardList, Container, FileCheck2, FileOutput, type LucideIcon, ScanSearch, Send,
} from "lucide-react";
import type { Bi } from "./i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type Role = "importers" | "exporters" | "logistics" | "brokers" | "customs";
/** The product views a use case can show, from components/site/previews. */
export type PreviewKey = "file" | "checks" | "request" | "shipments-forwarder" | "desk" | "declaration" | "customs" | "brief" | "verify";

export type UseCase = {
  slug: string;
  /** who uses it; the first is where it sits in menus */
  roles: Role[];
  icon: LucideIcon;
  title: Bi;
  /** a shorter title for menus and the footer */
  menu: Bi;
  /** the page's headline: the value, in a few words */
  headline: Bi;
  /** one sentence, for cards and menus */
  line: Bi;
  /** the page's opening lines: what it does for you, in one or two short sentences */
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
};
export const ROLES = Object.keys(ROLE) as Role[];

/** What each user does with Sila, one page each: an opening paragraph and three statements, with the product beside them. */
export const USE_CASES: UseCase[] = [
  {
    slug: "supplier-document-collection", roles: ["importers"], icon: ClipboardList, preview: "file",
    title: b("Supplier document collection", "جمع مستندات الموردين"),
    menu: b("Supplier documents", "مستندات الموردين"),
    headline: b("Every document your shipment needs, on time", "كل مستند تحتاجه شحنتك، في موعده"),
    line: b("Every document a shipment requires, requested from the party that issues it, with an owner and a deadline for each.", "كل مستند تتطلبه الشحنة، يُطلب من الجهة التي تصدره، ولكل مستند جهة مسؤولة وموعد."),
    intro: b("Sila lists the documents each shipment needs and asks each supplier and forwarder for theirs. They come back into one file, signed and checked, and you see at a glance what is still missing.",
      "تحدد صلة المستندات التي تحتاجها كل شحنة، وتطلب من كل مورد ووكيل شحن ما عليه. وتعود إلى ملف واحد موقّعة ومفحوصة، وترى بنظرة واحدة ما زال ناقصاً."),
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
    headline: b("Catch document errors before the goods arrive", "اكتشف أخطاء المستندات قبل وصول البضاعة"),
    line: b("Each document compared with the rest of the file as it is submitted, so discrepancies can be corrected before the goods arrive.", "يُقارن كل مستند ببقية الملف فور تقديمه، فيمكن تصحيح الاختلافات قبل وصول البضاعة."),
    intro: b("Every document is checked against the rest of the file the moment it is submitted. A weight, total or number that doesn't match goes straight back to whoever issued it, while there is still time to fix it.",
      "يُطابَق كل مستند مع بقية الملف لحظة تقديمه، فيعود أي وزن أو مبلغ أو رقم غير مطابق فوراً إلى من أصدره، ما دام في الوقت متسع لتصحيحه."),
    points: [
      [b("Nine checks on every file", "تسعة فحوصات على كل ملف"),
        b("Weights and package counts across the invoice, packing list and transport document; tariff codes against the destination's tariff; invoice arithmetic; the consignee against the import licence holder; invoice numbers already used on another file; the documents against the goods the file declares; the origin and any duty-free claim; the invoice against the exporter's export declaration; and whether the issuer is a verified company.",
          "الأوزان وعدد الطرود بين الفاتورة وقائمة التعبئة ومستند النقل، ورموز التعرفة مقابل تعرفة بلد الوصول، وحسابات الفاتورة، والمرسل إليه مقابل صاحب رخصة الاستيراد، وأرقام الفواتير المستخدمة في ملف آخر، والمستندات مقابل البضاعة التي يصرّح بها الملف، والمنشأ وأي طلب إعفاء، والفاتورة مقابل بيان التصدير، وما إذا كانت الجهة المصدِرة شركة موثّقة.")],
      [b("Corrected at the source", "التصحيح من المصدر"),
        b("The party that issued the document corrects it and submits a new version, which is checked again. Nobody edits a copy, and every earlier version stays on record, so the file shows what was wrong, who fixed it and when.",
          "تصحّح الجهة التي أصدرت المستند مستندها وتقدّم نسخة جديدة تُفحص من جديد. لا يعدّل أحد نسخة، وتبقى كل نسخة سابقة في السجل، فيُظهر الملف ما كان خاطئاً ومن صحّحه ومتى.")],
      [b("Ready before arrival", "جاهز قبل الوصول"),
        b("When every required document is in and nothing is flagged, the broker can prepare the declaration. Problems that would otherwise surface at the port, as queries, holds or amended declarations, can be resolved while the goods are still in transit.",
          "حين تكتمل المستندات المطلوبة دون تنبيهات يستطيع المخلّص إعداد البيان. ويمكن حل المشكلات التي كانت ستظهر في الميناء، استفساراتٍ أو احتجازاً أو تعديلاً للبيان، والبضاعة ما زالت في الطريق.")],
    ],
    related: ["supplier-document-collection", "declaration-preparation", "pre-arrival-review"],
  },
  {
    slug: "export-document-submission", roles: ["exporters"], icon: Send, preview: "request",
    title: b("Export document submission", "تقديم مستندات التصدير"),
    menu: b("Export documents", "مستندات التصدير"),
    headline: b("One request, everything the destination needs", "طلب واحد بكل ما تحتاجه دولة الوصول"),
    line: b("One request per shipment that sets out what the destination requires, with each document signed and checked as it is submitted.", "طلب واحد لكل شحنة يحدد ما يتطلبه بلد الوصول، ويُوقَّع كل مستند ويُفحص فور تقديمه."),
    intro: b("Your buyer's request sets out exactly what the destination requires for this shipment, and each document is checked as you submit it. No back-and-forth after the goods have sailed.",
      "يحدد طلب المشتري بالضبط ما تشترطه دولة الوصول لهذه الشحنة، ويُفحص كل مستند لحظة تقديمه، فلا مراسلات ذهاباً وإياباً بعد إبحار البضاعة."),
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
    headline: b("Submit it once, and every party has it", "قدّمه مرة واحدة، فيصل إلى كل الأطراف"),
    line: b("Bills of lading, air waybills and road consignment notes submitted once, into the shipment file every party works from.", "بوالص الشحن البحري والجوي وسندات النقل البري تُقدَّم مرة واحدة، في ملف الشحنة الذي تعمل منه كل الأطراف."),
    intro: b("Upload each bill of lading, air waybill or road consignment note once, into the shipment it belongs to. The importer and the broker see it there, checked against the commercial documents, with no further e-mails.",
      "ارفع كل بوليصة شحن بحري أو جوي أو سند نقل بري مرة واحدة في شحنتها، فيراه المستورد والمخلّص هناك مفحوصاً مقابل المستندات التجارية، دون رسائل إضافية."),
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
    related: ["pre-arrival-document-checks", "supplier-document-collection", "declaration-preparation"],
  },
  {
    slug: "client-file-management", roles: ["brokers"], icon: BriefcaseBusiness, preview: "desk",
    title: b("Client file management", "إدارة ملفات العملاء"),
    menu: b("Client files", "ملفات العملاء"),
    headline: b("Every client file on one desk, the urgent ones first", "كل ملفات عملائك في مكتب واحد، والعاجل أولاً"),
    line: b("Every client's open shipments on one desk, with what each file is waiting for and which party owes it.", "كل الشحنات المفتوحة لكل عميل في مكتب واحد، مع ما ينتظره كل ملف والجهة المسؤولة عنه."),
    intro: b("See each client's shipments in one place, what every file is waiting for and who owes it. Your team works on what is ready and follows up only what is late.",
      "ترى شحنات كل عميل في مكان واحد، وما ينتظره كل ملف ومن عليه. فيعمل فريقك على الجاهز ولا يتابع إلا المتأخر."),
    points: [
      [b("Appointed electronically", "تفويض إلكتروني"),
        b("The client's appointment of the brokerage is a signed electronic record that replaces the paper letter of representation. It covers every file the client opens until it is withdrawn, and customs can see which brokerage acts for whom.",
          "تفويض العميل لمكتب التخليص سجل إلكتروني موقّع يحل محل خطاب التفويض الورقي. ويشمل كل ملف يفتحه العميل إلى أن يُسحب، وتستطيع الجمارك معرفة أي مكتب يمثّل أي عميل.")],
      [b("Work in order of priority", "العمل حسب الأولوية"),
        b("Each client's files are sorted with problems first, then documents the brokerage itself owes, then files ready to declare. Documents owed by suppliers and forwarders are requested and reminded from the file, and questions go to the client as messages in the file, not by phone.",
          "تُرتّب ملفات كل عميل بحيث تأتي المشكلات أولاً، ثم المستندات المطلوبة من المكتب نفسه، ثم الملفات الجاهزة للبيان. وتُطلب المستندات المستحقة على الموردين ووكلاء الشحن ويُذكَّر بها من الملف، وتذهب الأسئلة إلى العميل رسائلَ في الملف، لا بالهاتف.")],
      [b("One team, clear roles", "فريق واحد وأدوار واضحة"),
        b("Your whole team works the same client files: anyone prepares, a licensed broker approves and signs. Every action is recorded against the person who took it.",
          "يعمل فريقك كله على ملفات العملاء نفسها: يُعدّ أي عضو، ويعتمد مخلّص مرخّص ويوقّع. ويُسجَّل كل إجراء باسم من قام به.")],
    ],
    related: ["declaration-preparation", "pre-arrival-document-checks", "supplier-document-collection"],
  },
  {
    slug: "declaration-preparation", roles: ["brokers"], icon: FileOutput, preview: "declaration",
    title: b("Declaration preparation", "إعداد البيان الجمركي"),
    menu: b("Declaration preparation", "إعداد البيان"),
    headline: b("A ready declaration sheet, every value checked", "ورقة بيان جاهزة، وكل قيمة مفحوصة"),
    line: b("The customs declaration prepared from checked documents, in the customs system's order, and approved by the licensed broker.", "يُعدّ البيان الجمركي من مستندات مفحوصة، بترتيب النظام الجمركي، ويعتمده المخلّص المرخّص."),
    intro: b("When a file is ready, Sila lays out each declaration value from the checked documents, in the order you key them into the customs system. A clerk prepares it and the licensed broker approves it.",
      "حين يجهز الملف تعرض صلة كل قيمة في البيان من المستندات المفحوصة، بترتيب إدخالها في النظام الجمركي. يُعدّها الموظف ويعتمدها المخلّص المرخّص."),
    points: [
      [b("Values with their source", "قيم مع مصدرها"),
        b("Each value on the sheet links to the document and line it came from, with a copy action beside it. The broker keys values that have already been checked, rather than retyping them from scans and photographs.",
          "ترتبط كل قيمة في الورقة بالمستند والبند الذي جاءت منه، وبجانبها زر للنسخ. فيُدخل المخلّص قيماً سبق فحصها، بدلاً من إعادة كتابتها من صور ومسوحات.")],
      [b("Prepared and approved", "الإعداد والاعتماد"),
        b("Someone on the team prepares the sheet and a licensed broker approves it under their licence number. A one-page check report can be attached to the declaration, and the broker remains the declarant in the customs system.",
          "يُعدّ أحد أعضاء الفريق الورقة ويعتمدها مخلّص مرخّص برقم رخصته. ويمكن إرفاق تقرير فحص من صفحة واحدة بالبيان، ويبقى المخلّص مقدّم البيان في النظام الجمركي.")],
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
    headline: b("See the documents before the goods arrive", "اطّلع على المستندات قبل وصول البضاعة"),
    line: b("Shipment files shared with a customs post, listed by arrival date with the checks already run, before the goods arrive.", "ملفات الشحنات المشارَكة مع المنفذ الجمركي، مرتبة حسب تاريخ الوصول والفحوصات منجزة، قبل وصول البضاعة."),
    intro: b("With the importer's consent, the shipment file reaches your post before arrival, with the checks already run. Officers ask their questions inside the file, and the decision stays in your customs system.",
      "بموافقة المستورد يصل ملف الشحنة إلى منفذك قبل الوصول والفحوصات منجزة. ويطرح الموظفون أسئلتهم داخل الملف، ويبقى القرار في نظامك الجمركي."),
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
    headline: b("A monthly picture of what was caught before declaration", "صورة شهرية لما اكتُشف قبل البيان"),
    line: b("A monthly brief for each customs post: the discrepancies, reused invoices and unverified senders caught before declarations were filed.", "موجز شهري لكل منفذ جمركي: الاختلافات والفواتير المكررة والمرسلون غير الموثّقين الذين اكتُشفوا قبل تقديم البيانات."),
    intro: b("Each month the head of the post gets a brief of the problems caught on shared files: mismatches, reused invoices and unverified senders, by type, origin and stage. Totals only, never file details.",
      "يتلقى رئيس المنفذ كل شهر تقريراً بالمشكلات المكتشفة في الملفات المشاركة: عدم التطابق والفواتير المكررة والمرسلون غير الموثّقين، حسب النوع والمنشأ والمرحلة. أرقام مجمّعة فقط، دون تفاصيل الملفات."),
    points: [
      [b("Problems fixed before filing", "مشكلات تُصحَّح قبل البيان"),
        b("Weights that disagree, invalid tariff codes, invoices that do not add up or have been used on another file: each is corrected by the trader before the declaration reaches customs, not found by an officer afterwards.",
          "أوزان غير متطابقة، ورموز تعرفة غير صالحة، وفواتير لا تصح حساباتها أو استُخدمت في ملف آخر: يصحّح التاجر كلاً منها قبل أن يصل البيان إلى الجمارك، بدلاً من أن يكتشفها موظف لاحقاً.")],
      [b("Patterns across files", "أنماط عبر الملفات"),
        b("The brief shows where problems come from and how they change over time: advance notice, the share of files reviewed before arrival, problems by type and origin, and the duty at stake from low values and unbacked duty-free origins. It points the post to patterns rather than individual cases.",
          "يُظهر الموجز من أين تأتي المشكلات وكيف تتغير مع الوقت: الإشعار المسبق، ونسبة الملفات المراجَعة قبل الوصول، والمشكلات حسب النوع والمنشأ، والرسوم المعرّضة للخطر من القيم المنخفضة والمنشأ المعفى غير المُثبت. فيوجّه المنفذ إلى الأنماط بدلاً من الحالات الفردية.")],
      [b("Aggregates only", "بيانات مجمّعة فقط"),
        b("No commercial details leave the shipment files: the brief counts and classifies, it does not disclose. It fits on one page, ready to print for the post's monthly review.",
          "لا تخرج أي تفاصيل تجارية من ملفات الشحنات: فالموجز يعدّ ويصنّف ولا يكشف. ويتسع لصفحة واحدة جاهزة للطباعة للمراجعة الشهرية في المنفذ.")],
    ],
    related: ["pre-arrival-review", "document-verification", "pre-arrival-document-checks"],
  },
  {
    slug: "document-verification", roles: ["customs"], icon: ScanSearch, preview: "verify",
    title: b("Document verification", "التحقق من المستندات"),
    menu: b("Document verification", "التحقق من المستندات"),
    headline: b("Prove any document is genuine in seconds", "أثبت أصالة أي مستند في ثوانٍ"),
    line: b("Any Sila document confirmed by its number, QR code or file: who issued it, when, and whether it has changed since.", "تأكيد أي مستند في صلة برقمه أو رمزه أو ملفه: من أصدره، ومتى، وهل تغيّر منذ ذلك."),
    intro: b("Anyone holding a Sila document, whether a bank, an officer or a buyer, can check who issued it, when, and whether it has changed since. Scan the QR code or drop in the file, with no account.",
      "يستطيع أي حامل لمستند من صلة، بنكاً كان أو موظفاً جمركياً أو مشترياً، التحقق ممن أصدره ومتى وهل تغيّر منذ ذلك الحين. امسح رمز QR أو أفلت الملف، دون حساب."),
    points: [
      [b("Who stands behind it", "من يقف وراءه"),
        b("The document number shows whether it is registered on Sila, the company that submitted it, whether Sila has verified that company, and who signed it and when. For an eBL, it also shows who holds title now.",
          "يُظهر رقم المستند ما إذا كان مسجّلاً في صلة، والشركة التي قدّمته، وهل وثّقتها صلة، ومن وقّعه ومتى. وفي البوليصة الإلكترونية يُظهر أيضاً من يحمل الملكية الآن.")],
      [b("Unchanged, character for character", "لم يتغير حرف واحد"),
        b("Dropping the PDF onto Sila Verify compares it with the fingerprint taken when it was signed. A copy altered by a single character does not match, and a newer version, if one exists, is shown.",
          "عند إفلات ملف PDF في صفحة التحقق يُقارن ببصمته المأخوذة عند توقيعه. فالنسخة المعدّلة ولو بحرف واحد لا تطابق، ويظهر الإصدار الأحدث إن وُجد.")],
      [b("Before payment or release", "قبل الدفع أو الإفراج"),
        b("Buyers verify invoices and transport documents before paying; customs officers verify certificates at the counter. Verification informs the decision; it does not replace it.",
          "يتحقق المشترون من الفواتير ومستندات النقل قبل الدفع، ويتحقق موظفو الجمارك من الشهادات عند الشباك. والتحقق يُعين على القرار ولا يحل محله.")],
    ],
    related: ["integrity-monitoring", "pre-arrival-review", "export-document-submission"],
  },
];

export const caseBySlug = (slug: string) => USE_CASES.find((u) => u.slug === slug);
export const caseHref = (u: UseCase) => `/use-cases/${u.slug}/`;
/** A user's use cases, the ones it leads first. */
export const casesFor = (r: Role) => [...USE_CASES.filter((u) => u.roles[0] === r), ...USE_CASES.filter((u) => u.roles.indexOf(r) > 0)];
