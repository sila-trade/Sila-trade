import type { Bi } from "./i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type Role = "importers" | "exporters" | "logistics" | "brokers" | "customs" | "banks";
/** The product views a use case can show, from components/site/previews. */
export type PreviewKey = "file" | "ebl" | "request" | "shipments-forwarder" | "customs-nuwaiseeb" | "customs-shuwaikh" | "desk" | "declaration" | "sharelog" | "verify";

export type UseCase = {
  slug: string;
  role: Role;
  /** a photograph in /public/photos */
  photo: string;
  alt: Bi;
  title: Bi;
  /** a short title for menus */
  menu: Bi;
  /** one line under it */
  line: Bi;
  /** two sentences for cards */
  short: Bi;
  lead: Bi;
  facts: [Bi, Bi][];
  today: Bi[];
  steps: { when: Bi; who: Bi; title: Bi; body: Bi }[];
  outcomes: [Bi, Bi][];
  previews: PreviewKey[];
};

/** Each role's solutions page, and how to link to it ("For importers"). */
export const ROLE: Record<Role, { name: Bi; for: Bi; href: string }> = {
  importers: { name: b("Importers", "المستوردون"), for: b("For importers", "للمستوردين"), href: "/solutions/importers/" },
  exporters: { name: b("Exporters and suppliers", "المصدّرون والموردون"), for: b("For exporters and suppliers", "للمصدّرين والموردين"), href: "/solutions/exporters/" },
  logistics: { name: b("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), for: b("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين"), href: "/solutions/logistics/" },
  brokers: { name: b("Customs brokers", "المخلّصون الجمركيون"), for: b("For customs brokers", "للمخلّصين الجمركيين"), href: "/solutions/brokers/" },
  customs: { name: b("Customs and border agencies", "الجمارك والجهات الحدودية"), for: b("For customs and border agencies", "للجمارك والجهات الحدودية"), href: "/solutions/government/" },
  banks: { name: b("Banks and trade finance", "البنوك والتمويل التجاري"), for: b("For banks and trade finance", "للبنوك والتمويل التجاري"), href: "/solutions/banks/" },
};

/**
 * One page per use case, each told from one user's side, on the example shipments the app itself runs
 * (lib/sila/seed.ts), so the story on the site and the file in the app agree.
 */
export const USE_CASES: UseCase[] = [
  {
    slug: "container-ningbo-shuwaikh", role: "importers", photo: "sea",
    alt: b("A container ship at sea, seen from above", "سفينة حاويات في البحر من الأعلى"),
    title: b("An importer's container from Ningbo to Shuwaikh Port", "حاوية مستورد من نينغبو إلى ميناء الشويخ"),
    menu: b("An importer's sea container", "حاوية مستورد بحراً"),
    line: b("LED lamps from Ningbo to Shuwaikh Port", "مصابيح LED من نينغبو إلى ميناء الشويخ"),
    short: b("LED lamps by sea. The supplier submits through a secure link, a weight mismatch is corrected 17 days before arrival, and the eBL is surrendered for the delivery order.", "مصابيح LED بحراً. يقدّم المورد عبر رابط آمن، ويُصحَّح اختلاف الوزن قبل الوصول بـ17 يوماً، وتُسلَّم البوليصة الإلكترونية مقابل إذن التسليم."),
    lead: b("Gulf Horizon Trading imports LED lamps from Ningbo Everbright Lighting: two containers, 450 packages, by sea to Shuwaikh Port. Every document for the shipment comes into one file, and each one is checked the moment it is submitted.", "تستورد شركة الأفق الخليجي للتجارة مصابيح LED من نينغبو إيفربرايت للإنارة: حاويتان و450 طرداً بحراً إلى ميناء الشويخ. يدخل كل مستند للشحنة إلى ملف واحد، ويُفحص كل منها لحظة تقديمه."),
    facts: [
      [b("Goods", "البضاعة"), b("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")],
      [b("Route", "المسار"), b("Ningbo-Zhoushan, China → Shuwaikh Port, by sea", "نينغبو-تشوشان، الصين ← ميناء الشويخ، بحراً")],
      [b("Load", "الحمولة"), b("2 containers · 450 packages · 10,900 kg", "حاويتان · 450 طرداً · 10,900 كغ")],
      [b("Importer", "المستورد"), b("Gulf Horizon Trading", "الأفق الخليجي للتجارة")],
      [b("Exporter", "المصدّر"), b("Ningbo Everbright Lighting", "نينغبو إيفربرايت للإنارة")],
      [b("Carrier and agent", "الناقل والوكيل"), b("Pearl Gulf Line · Gulf Maritime Agencies", "خط اللؤلؤ الخليجي · الخليج للوكالات البحرية")],
      [b("Broker", "المخلّص"), b("Al-Mirqab Brokerage", "المرقاب للتخليص")],
    ],
    today: [
      b("The supplier e-mails scans, the importer forwards them, and the broker retypes every value into the declaration.", "يرسل المورد صوراً بالبريد، فيعيد المستورد إرسالها، ويعيد المخلّص كتابة كل قيمة في البيان."),
      b("A weight that differs between the invoice and the packing list is found at the port, with the goods already waiting.", "يُكتشف اختلاف الوزن بين الفاتورة وقائمة التعبئة في الميناء، والبضاعة تنتظر."),
      b("The original bill of lading travels by courier, and the goods cannot be collected until it arrives.", "تُرسل البوليصة الأصلية بالبريد السريع، ولا تُستلم البضاعة قبل وصولها."),
    ],
    steps: [
      { when: b("30 Sep", "30 سبتمبر"), who: b("Gulf Horizon Trading", "الأفق الخليجي"), title: b("The file is opened", "فتح الملف"), body: b("Sila builds the checklist for electrical goods by sea from China: ten documents, who owes each one and by when. The company papers fill four of them straight away.", "تبني صلة قائمة المستندات للأجهزة الكهربائية بحراً من الصين: عشرة مستندات، ومن يقدّم كلاً منها ومتى. وتملأ أوراق الشركة أربعة منها فوراً.") },
      { when: b("30 Sep", "30 سبتمبر"), who: b("Gulf Horizon Trading", "الأفق الخليجي"), title: b("The supplier is asked", "الطلب من المورد"), body: b("Ningbo Everbright gets a secure link to this one request and sees exactly what it owes.", "تتلقى نينغبو إيفربرايت رابطاً آمناً لهذا الطلب وحده، وترى بالضبط ما عليها تقديمه.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("Ningbo Everbright Lighting", "نينغبو إيفربرايت"), title: b("Invoice and packing list submitted", "تقديم الفاتورة وقائمة التعبئة"), body: b("The weight check fails: the packing list says 360 kg less than the invoice. Both go back to the exporter with the figures.", "يفشل فحص الأوزان: تذكر قائمة التعبئة وزناً أقل من الفاتورة بـ360 كغ، فيعود المستندان إلى المصدّر مع الأرقام.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("Gulf Horizon Trading", "الأفق الخليجي"), title: b("Shared with customs", "المشاركة مع الجمارك"), body: b("The importer shares the file with the Shuwaikh Port customs post, 19 days before the ship arrives.", "يشارك المستورد الملف مع منفذ ميناء الشويخ قبل وصول السفينة بـ19 يوماً.") },
      { when: b("3 Oct", "3 أكتوبر"), who: b("Ningbo Everbright Lighting", "نينغبو إيفربرايت"), title: b("Corrected, before shipping", "التصحيح قبل الشحن"), body: b("A corrected packing list arrives and every check passes. The first version stays on the record.", "تصل قائمة تعبئة مصححة وتنجح كل الفحوصات، وتبقى النسخة الأولى في السجل.") },
      { when: b("4 Oct", "4 أكتوبر"), who: b("Pearl Gulf Line", "خط اللؤلؤ الخليجي"), title: b("The eBL is issued and endorsed", "إصدار البوليصة الإلكترونية وتظهيرها"), body: b("The carrier issues the electronic bill of lading, and the exporter endorses it to Gulf Horizon Trading inside the file.", "يصدر الناقل بوليصة الشحن الإلكترونية، ويظهّرها المصدّر للأفق الخليجي داخل الملف.") },
      { when: b("21 Oct", "21 أكتوبر"), who: b("Gulf Horizon Trading", "الأفق الخليجي"), title: b("Surrendered for the delivery order", "التسليم مقابل إذن التسليم"), body: b("A day after arrival, the importer surrenders the eBL to Gulf Maritime Agencies, which issues delivery order DO-SHU-26-0412 into the same file.", "بعد يوم من الوصول، يسلّم المستورد البوليصة إلى الخليج للوكالات البحرية، فتصدر إذن التسليم DO-SHU-26-0412 في الملف نفسه.") },
      { when: b("21 Oct", "21 أكتوبر"), who: b("Al-Mirqab Brokerage", "المرقاب للتخليص"), title: b("Declared from checked data", "البيان من بيانات مفحوصة"), body: b("The clerk prepares the declaration sheet; the licensed broker approves it and keys it into MicroClear.", "يُعدّ موظف المكتب ورقة البيان، ويعتمدها المخلّص المرخّص ويدخلها في مايكروكلير.") },
    ],
    outcomes: [
      [b("Fixed 17 days early", "تصحيح قبل 17 يوماً"), b("The weight mismatch was corrected before the goods left Ningbo, not found at the port.", "صُحّح اختلاف الوزن قبل أن تغادر البضاعة نينغبو، لا في الميناء.")],
      [b("No retyping", "دون إعادة كتابة"), b("The broker copies each value from a checked sheet into the declaration.", "ينسخ المخلّص كل قيمة إلى البيان من ورقة مفحوصة.")],
      [b("No courier for the bill of lading", "دون بريد سريع للبوليصة"), b("Title moved inside the file, one holder at a time, and ended in the delivery order.", "انتقلت الملكية داخل الملف بحامل واحد في كل مرة، وانتهت بإذن التسليم.")],
    ],
    previews: ["file", "ebl"],
  },
  {
    slug: "steel-izmir-shuaiba", role: "exporters", photo: "exporter",
    alt: b("The floor of a bright, modern factory", "أرضية مصنع حديث مضاء"),
    title: b("A steel mill in Izmir answers its first request", "مصنع صلب في إزمير يرد على أول طلب"),
    menu: b("An exporter's first request", "أول طلب لمصدّر"),
    line: b("Steel from Izmir, through one secure link", "حديد من إزمير عبر رابط آمن واحد"),
    short: b("Hot-rolled steel by sea to Shuaiba Port. The mill isn't on Sila yet: it submits through a secure link and sees exactly what the shipment requires.", "حديد مدرفل بحراً إلى ميناء الشعيبة. المصنع غير مسجّل في صلة بعد: يقدّم عبر رابط آمن ويرى بالضبط ما تتطلبه الشحنة."),
    lead: b("Sahara Building Materials buys 244 tonnes of hot-rolled steel from Izmir Steel Profiles, shipped from Aliağa to Shuaiba Port. Izmir Steel has never used Sila. Its export team gets one link, and everything this shipment requires is on the page behind it.", "تشتري الصحراء لمواد البناء 244 طناً من الحديد المدرفل من إزمير لمقاطع الصلب، تُشحن من علي آغا إلى ميناء الشعيبة. لم تستخدم إزمير للصلب صلة من قبل؛ يتلقى فريق التصدير رابطاً واحداً، وخلفه كل ما تتطلبه هذه الشحنة."),
    facts: [
      [b("Goods", "البضاعة"), b("IPE 200 beams and UPN 160 channels, 244 t", "جسور IPE 200 ومجاري UPN 160، 244 طناً")],
      [b("Route", "المسار"), b("Aliağa, Izmir → Shuaiba Port, by sea", "علي آغا، إزمير ← ميناء الشعيبة، بحراً")],
      [b("Terms", "شرط التسليم"), b("CFR Shuaiba", "CFR الشعيبة")],
      [b("Exporter", "المصدّر"), b("Izmir Steel Profiles", "إزمير لمقاطع الصلب")],
      [b("Importer", "المستورد"), b("Sahara Building Materials", "الصحراء لمواد البناء")],
      [b("Broker", "المخلّص"), b("Al-Mirqab Brokerage", "المرقاب للتخليص")],
    ],
    today: [
      b("The buyer e-mails the list of documents it remembers, and requirements that depend on the goods are missed.", "يرسل المشتري بالبريد قائمة المستندات التي يتذكرها، فتفوت المتطلبات المرتبطة بنوع البضاعة."),
      b("Certificates are legalised and couriered, and checked only when the broker files.", "تُصدَّق الشهادات وتُرسل بالبريد السريع، ولا تُراجع إلا عند تقديم البيان."),
      b("Mistakes surface after the ship sails, when correcting them costs days.", "تظهر الأخطاء بعد إبحار السفينة، حين يكلّف تصحيحها أياماً."),
    ],
    steps: [
      { when: b("25 Sep", "25 سبتمبر"), who: b("Sahara Building Materials", "الصحراء لمواد البناء"), title: b("The file is opened and the request sent", "فتح الملف وإرسال الطلب"), body: b("The checklist for steel by sea from Türkiye: invoice, packing list, certificate of origin legalised by the chamber and the Kuwaiti embassy, bill of lading and a conformity certificate.", "قائمة المستندات للحديد بحراً من تركيا: الفاتورة وقائمة التعبئة وشهادة المنشأ المصدّقة من الغرفة والسفارة الكويتية وبوليصة الشحن وشهادة مطابقة.") },
      { when: b("25 Sep", "25 سبتمبر"), who: b("Izmir Steel Profiles", "إزمير للصلب"), title: b("A secure link arrives", "وصول رابط آمن"), body: b("It opens one request: which documents, what each must show, who signs or legalises it, and by when. No account is needed.", "يفتح طلباً واحداً: المستندات المطلوبة، وما يجب أن يتضمنه كل منها، ومن يوقّعه أو يصدّقه، ومتى. دون حاجة إلى حساب.") },
      { when: b("30 Sep", "30 سبتمبر"), who: b("Sila", "صلة"), title: b("A reminder, on the record", "تذكير مسجّل"), body: b("The invoice and packing list are due before the ship sails. When they fall overdue, Sila reminds the mill, and the importer sees it in the file.", "تُستحق الفاتورة وقائمة التعبئة قبل إبحار السفينة، وحين تتأخر تذكّر صلة المصنع، ويرى المستورد ذلك في الملف.") },
      { when: b("Next", "لاحقاً"), who: b("Izmir Steel Profiles", "إزمير للصلب"), title: b("Each document signed and checked", "توقيع كل مستند وفحصه"), body: b("The mill's authorised signatory signs; each document gets a fingerprint and is checked against the others as it is submitted.", "يوقّع المفوض بالتوقيع لدى المصنع، ويُمنح كل مستند بصمة رقمية ويُطابق مع غيره فور تقديمه.") },
      { when: b("Before 17 Oct", "قبل 17 أكتوبر"), who: b("The carrier", "الناقل"), title: b("The bill of lading completes the file", "البوليصة تكمل الملف"), body: b("The bill of lading, with Sahara named as consignee, is in the file before the ship reaches Shuaiba.", "تدخل البوليصة، باسم الصحراء مرسلاً إليه، إلى الملف قبل وصول السفينة إلى الشعيبة.") },
      { when: b("Afterwards", "بعد ذلك"), who: b("Izmir Steel Profiles", "إزمير للصلب"), title: b("Requests in its own inbox", "الطلبات في صندوقه"), body: b("Once the mill joins and Sila verifies the company, its next requests arrive in its own Sila inbox, with its details already on file.", "بعد انضمام المصنع وتوثيق صلة لشركته، تصل طلباته التالية إلى صندوقه في صلة وبياناته محفوظة مسبقاً.") },
    ],
    outcomes: [
      [b("The right documents, first time", "المستندات الصحيحة من المرة الأولى"), b("The checklist comes from the destination's rules for these goods, not from memory.", "تأتي القائمة من قواعد بلد الوصول لهذه البضاعة، لا من الذاكرة.")],
      [b("No account to start", "دون حساب للبدء"), b("One secure link per request; joining Sila is the exporter's choice.", "رابط آمن لكل طلب، والانضمام إلى صلة خيار المصدّر.")],
      [b("Mismatches found at the mill", "اكتشاف الاختلافات في المصنع"), b("Documents are checked as they are submitted, while the goods are still at the mill.", "تُفحص المستندات فور تقديمها والبضاعة ما زالت في المصنع.")],
    ],
    previews: ["request"],
  },
  {
    slug: "air-mumbai-kuwait", role: "logistics", photo: "air",
    alt: b("A cargo plane being loaded on the apron", "طائرة شحن تُحمَّل على ساحة المطار"),
    title: b("A forwarder moves air cargo from Mumbai", "وكيل شحن ينقل شحنة جوية من مومباي"),
    menu: b("A forwarder's air cargo", "شحنة جوية لوكيل شحن"),
    line: b("Spices from Mumbai to Kuwait International Airport", "توابل من مومباي إلى مطار الكويت الدولي"),
    short: b("Turmeric and chillies on an air waybill to Kuwait International Airport. The forwarder adds the transport document; the food release and the declaration are ready when the flight lands.", "كركم وفلفل ببوليصة شحن جوي إلى مطار الكويت الدولي. يضيف وكيل الشحن مستند النقل، وإفراج الغذاء والبيان جاهزان حين تهبط الطائرة."),
    lead: b("Al-Dhow Foodstuff imports 500 bags of turmeric and dried chillies from Mumbai Spice Exports, and Al-Wafra Logistics books the air freight. Air cargo arrives in a day or two, so every document has to be in the file before the flight lands.", "تستورد الداو للمواد الغذائية 500 كيس من الكركم والفلفل المجفف من مومباي لتصدير التوابل، وتحجز الوفرة للخدمات اللوجستية الشحن الجوي. تصل الشحنة الجوية خلال يوم أو يومين، فيجب أن يكون كل مستند في الملف قبل أن تهبط الطائرة."),
    facts: [
      [b("Goods", "البضاعة"), b("Turmeric powder and dried red chillies, 500 bags", "كركم مطحون وفلفل أحمر مجفف، 500 كيس")],
      [b("Route", "المسار"), b("Mumbai (BOM) → Kuwait International Airport", "مومباي ← مطار الكويت الدولي")],
      [b("Air waybill", "بوليصة الشحن الجوي"), b("229-41877302", "229-41877302")],
      [b("Forwarder", "وكيل الشحن"), b("Al-Wafra Logistics", "الوفرة للخدمات اللوجستية")],
      [b("Importer", "المستورد"), b("Al-Dhow Foodstuff", "الداو للمواد الغذائية")],
      [b("Broker", "المخلّص"), b("Al-Mirqab Brokerage", "المرقاب للتخليص")],
    ],
    today: [
      b("The air waybill reaches the broker by e-mail after the flight has left.", "تصل البوليصة الجوية إلى المخلّص بالبريد بعد إقلاع الطائرة."),
      b("Food release starts only when the broker has every paper, so the goods wait in the cargo terminal.", "لا يبدأ إفراج الغذاء إلا حين يجمع المخلّص كل الأوراق، فتنتظر البضاعة في مبنى الشحن."),
      b("The forwarder answers the same questions about every client's shipment by phone.", "يجيب وكيل الشحن هاتفياً عن الأسئلة نفسها لكل شحنة لكل عميل."),
    ],
    steps: [
      { when: b("22 Sep", "22 سبتمبر"), who: b("Al-Dhow Foodstuff", "الداو للمواد الغذائية"), title: b("The file is opened", "فتح الملف"), body: b("The checklist for food by air from India: invoice, packing list, certificate of origin, health certificate, air waybill, food release and delivery order.", "قائمة المستندات لأغذية بالجو من الهند: الفاتورة وقائمة التعبئة وشهادة المنشأ والشهادة الصحية والبوليصة الجوية وإفراج الغذاء وإذن التسليم.") },
      { when: b("25–26 Sep", "25–26 سبتمبر"), who: b("Mumbai Spice Exports", "مومباي للتوابل"), title: b("Commercial documents and the health certificate", "المستندات التجارية والشهادة الصحية"), body: b("Signed by the exporter and checked as they are submitted.", "يوقّعها المصدّر وتُفحص فور تقديمها.") },
      { when: b("28 Sep", "28 سبتمبر"), who: b("Al-Wafra Logistics", "الوفرة للشحن"), title: b("The air waybill is added", "إضافة البوليصة الجوية"), body: b("The forwarder submits the air waybill into the client's file, the same way it does for every client, by sea, air or land.", "يقدّم وكيل الشحن البوليصة الجوية في ملف العميل، كما يفعل مع كل عملائه، بحراً وجواً وبراً.") },
      { when: b("30 Sep", "30 سبتمبر"), who: b("Al-Mirqab Brokerage", "المرقاب للتخليص"), title: b("Food release", "إفراج الغذاء"), body: b("The broker adds the food authority's release to the file.", "يضيف المخلّص إفراج هيئة الغذاء إلى الملف.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("Al-Mirqab Brokerage", "المرقاب للتخليص"), title: b("Delivery order and declaration sheet", "إذن التسليم وورقة البيان"), body: b("With the delivery order in, every document is checked; the clerk prepares the declaration sheet for the licensed broker to approve.", "بوصول إذن التسليم تكتمل الفحوصات، ويُعدّ موظف المكتب ورقة البيان ليعتمدها المخلّص المرخّص.") },
      { when: b("2 Oct", "2 أكتوبر"), who: b("Kuwait International Airport", "مطار الكويت الدولي"), title: b("The flight lands with the file complete", "تهبط الطائرة والملف مكتمل"), body: b("Nothing is waiting on a missing paper.", "لا شيء ينتظر ورقة ناقصة.") },
    ],
    outcomes: [
      [b("Complete before landing", "مكتمل قبل الهبوط"), b("Every document, release and the declaration sheet are ready when the goods arrive.", "كل مستند والإفراج وورقة البيان جاهزة عند وصول البضاعة.")],
      [b("One list for every client", "قائمة واحدة لكل العملاء"), b("Al-Wafra sees each client's files and what they are waiting for, across sea, air and land.", "ترى الوفرة ملفات كل عميل وما تنتظره، بحراً وجواً وبراً.")],
      [b("No chasing", "دون ملاحقة"), b("Requests, reminders and answers happen inside the file, on the record.", "الطلبات والتذكيرات والإجابات داخل الملف وفي السجل.")],
    ],
    previews: ["shipments-forwarder"],
  },
  {
    slug: "truck-riyadh-nuwaiseeb", role: "logistics", photo: "land",
    alt: b("Trucks on a desert highway", "شاحنات على طريق صحراوي"),
    title: b("A truck from Riyadh through Nuwaiseeb", "شاحنة من الرياض عبر النويصيب"),
    menu: b("A truck across a land border", "شاحنة عبر منفذ بري"),
    line: b("Dates from Riyadh through Nuwaiseeb", "تمور من الرياض عبر النويصيب"),
    short: b("Dates and tahini by road. A weight mismatch on the road consignment note is caught in Riyadh, and the pre-clearance reference, the note and the truck plate sit in one file shared with the border post.", "تمور وطحينة براً. يُكتشف اختلاف الوزن في سند النقل البري في الرياض، ويجتمع مرجع التخليص المسبق والسند ولوحة الشاحنة في ملف واحد مشارك مع المنفذ."),
    lead: b("Najd Food Industries sends 3,300 cartons of dates and tahini to Al-Dhow Foodstuff by road. The truck crosses at Nuwaiseeb, where the pre-clearance reference, the road consignment note and the truck plate all have to agree.", "ترسل نجد للصناعات الغذائية 3,300 كرتون من التمور والطحينة إلى الداو للمواد الغذائية براً. تعبر الشاحنة منفذ النويصيب، حيث يجب أن يتطابق مرجع التخليص المسبق وسند النقل البري ولوحة الشاحنة."),
    facts: [
      [b("Goods", "البضاعة"), b("Khalas dates and tahini, 3,300 cartons, 21,900 kg", "تمور خلاص وطحينة، 3,300 كرتون، 21,900 كغ")],
      [b("Route", "المسار"), b("Riyadh, Saudi Arabia → Nuwaiseeb border, by road", "الرياض، السعودية ← منفذ النويصيب، براً")],
      [b("Truck", "الشاحنة"), b("Plate KSA 7734 TRD · note SA-CMR-0098231", "اللوحة KSA 7734 TRD · السند SA-CMR-0098231")],
      [b("Pre-clearance", "التخليص المسبق"), b("PC-26-004418, under Customs Instruction 24/2026", "PC-26-004418، وفق التعميم الجمركي رقم 24 لسنة 2026")],
      [b("Exporter", "المصدّر"), b("Najd Food Industries", "نجد للصناعات الغذائية")],
      [b("Importer and broker", "المستورد والمخلّص"), b("Al-Dhow Foodstuff · Al-Mirqab Brokerage", "الداو للمواد الغذائية · المرقاب للتخليص")],
    ],
    today: [
      b("The road consignment note is filled in at loading and photographed for the broker.", "يُملأ سند النقل البري عند التحميل ويُصوَّر للمخلّص."),
      b("A weight that does not match the invoice is found at the border, with the truck in the queue.", "يُكتشف اختلاف الوزن عن الفاتورة في المنفذ، والشاحنة في الطابور."),
      b("The pre-clearance reference lives apart from the documents behind it.", "يبقى مرجع التخليص المسبق منفصلاً عن المستندات التي يستند إليها."),
    ],
    steps: [
      { when: b("26 Sep", "26 سبتمبر"), who: b("Al-Dhow Foodstuff", "الداو للمواد الغذائية"), title: b("The file is opened", "فتح الملف"), body: b("Food by road from Saudi Arabia: invoice, packing list, GCC certificate of origin, health certificate, road consignment note, food release and pre-clearance.", "أغذية براً من السعودية: الفاتورة وقائمة التعبئة وشهادة المنشأ الخليجية والشهادة الصحية وسند النقل البري وإفراج الغذاء والتخليص المسبق.") },
      { when: b("28–29 Sep", "28–29 سبتمبر"), who: b("Najd Food Industries", "نجد للأغذية"), title: b("Commercial documents and the health certificate", "المستندات التجارية والشهادة الصحية"), body: b("Signed, fingerprinted and checked against each other.", "موقّعة وذات بصمة رقمية ومطابَقة فيما بينها.") },
      { when: b("30 Sep", "30 سبتمبر"), who: b("Najd Food Industries", "نجد للأغذية"), title: b("The road consignment note is caught", "اكتشاف خطأ سند النقل البري"), body: b("The note says 23,140 kg; the invoice and packing list say 21,900 kg. It goes back to Najd with the figures, before the truck leaves Riyadh.", "يذكر السند 23,140 كغ، بينما تذكر الفاتورة وقائمة التعبئة 21,900 كغ، فيعود إلى نجد مع الأرقام قبل أن تغادر الشاحنة الرياض.") },
      { when: b("30 Sep", "30 سبتمبر"), who: b("Al-Mirqab Brokerage", "المرقاب للتخليص"), title: b("The pre-clearance reference is added", "إضافة مرجع التخليص المسبق"), body: b("PC-26-004418 sits in the file next to the road consignment note and the plate KSA 7734 TRD.", "يُحفظ المرجع PC-26-004418 في الملف إلى جانب سند النقل البري واللوحة KSA 7734 TRD.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("Al-Dhow Foodstuff", "الداو للمواد الغذائية"), title: b("Shared with the border post", "المشاركة مع المنفذ"), body: b("Officers at Nuwaiseeb see the file, its checks and the correction under way, a day before the truck arrives.", "يرى موظفو منفذ النويصيب الملف وفحوصاته والتصحيح الجاري، قبل وصول الشاحنة بيوم.") },
      { when: b("2 Oct", "2 أكتوبر"), who: b("Nuwaiseeb border", "منفذ النويصيب"), title: b("The truck arrives", "وصول الشاحنة"), body: b("With a corrected note in the file, the declaration is filed from the same checked data.", "بوجود سند مصحح في الملف، يُقدَّم البيان من البيانات المفحوصة نفسها.") },
    ],
    outcomes: [
      [b("Caught in Riyadh, not at the border", "اكتُشف في الرياض لا في المنفذ"), b("The 1,240 kg difference went back to the exporter before the truck left.", "عاد فرق الـ1,240 كغ إلى المصدّر قبل مغادرة الشاحنة.")],
      [b("Plate, note and reference together", "اللوحة والسند والمرجع معاً"), b("Everything the border post checks is in one file.", "كل ما يفحصه المنفذ في ملف واحد.")],
      [b("A day's notice for the post", "يوم من الإشعار المسبق للمنفذ"), b("Officers see the shipment before it reaches the gate.", "يرى الموظفون الشحنة قبل وصولها إلى البوابة.")],
    ],
    previews: ["customs-nuwaiseeb"],
  },
  {
    slug: "brokerage-desk", role: "brokers", photo: "broker",
    alt: b("Hands working at a laptop", "يدان تعملان على حاسوب محمول"),
    title: b("A brokerage clears its clients' files", "مكتب تخليص ينجز ملفات عملائه"),
    menu: b("A brokerage's day", "يوم في مكتب تخليص"),
    line: b("Client files, from checked sheets to MicroClear", "ملفات العملاء من أوراق مفحوصة إلى مايكروكلير"),
    short: b("Client files by stage, every value copied into MicroClear from a checked sheet, and customs' questions answered inside the file they concern.", "ملفات العملاء حسب المرحلة، وكل قيمة تُنسخ إلى مايكروكلير من ورقة مفحوصة، وأسئلة الجمارك يُجاب عنها داخل الملف المعني."),
    lead: b("Al-Mirqab Customs Brokerage clears for three importers by sea, air and land. Its licensed broker, Khalid Al-Mirqab, and two clerks work from one desk, where each client's files show what they are waiting for and who owes it.", "يخلّص مكتب المرقاب للتخليص الجمركي لثلاثة مستوردين بحراً وجواً وبراً. ويعمل المخلّص المرخّص خالد المرقاب وموظفان من مكتب واحد، تُظهر فيه ملفات كل عميل ما تنتظره ومن عليه تقديمه."),
    facts: [
      [b("Brokerage", "المكتب"), b("Al-Mirqab Customs Brokerage · licence CB-2231", "المرقاب للتخليص الجمركي · رخصة CB-2231")],
      [b("Clients", "العملاء"), b("Gulf Horizon Trading, Al-Dhow Foodstuff, Sahara Building Materials", "الأفق الخليجي، الداو للمواد الغذائية، الصحراء لمواد البناء")],
      [b("Open files", "الملفات المفتوحة"), b("6, by sea, air and land", "6 ملفات، بحراً وجواً وبراً")],
      [b("Team", "الفريق"), b("One licensed broker and two clerks", "مخلّص مرخّص وموظفان")],
      [b("Cost", "التكلفة"), b("Free for licensed brokerages", "مجاني لمكاتب التخليص المرخّصة")],
    ],
    today: [
      b("Documents arrive by WhatsApp and e-mail, in every format, and each value is retyped into MicroClear.", "تصل المستندات عبر واتساب والبريد بكل الصيغ، وتُعاد كتابة كل قيمة في مايكروكلير."),
      b("The broker chases every supplier and forwarder by phone.", "يلاحق المخلّص كل مورد ووكيل شحن هاتفياً."),
      b("Customs' questions arrive by phone, and the answers are on no record.", "تصل أسئلة الجمارك هاتفياً، ولا تُسجَّل الإجابات في أي مكان."),
    ],
    steps: [
      { when: b("08:30", "08:30"), who: b("The desk", "المكتب"), title: b("Every client, every file", "كل عميل وكل ملف"), body: b("Files are grouped by client. Under each file: the documents still needed, grouped by who owes them, with the brokerage's own items first.", "الملفات مجمّعة حسب العميل، وتحت كل ملف المستندات التي ما زالت مطلوبة مجمّعة حسب من عليه تقديمها، وبنود المكتب أولاً.") },
      { when: b("09:00", "09:00"), who: b("SF-26-0389", "SF-26-0389"), title: b("A problem, already sent back", "مشكلة أُعيدت بالفعل"), body: b("Sila has returned the road consignment note to Najd Food Industries with the weight figures. The broker adds the pre-clearance reference meanwhile.", "أعادت صلة سند النقل البري إلى نجد للأغذية مع أرقام الوزن، ويضيف المخلّص مرجع التخليص المسبق في الأثناء.") },
      { when: b("10:15", "10:15"), who: b("Mona Al-Kandari, clerk", "منى الكندري، موظفة"), title: b("A declaration sheet prepared", "إعداد ورقة البيان"), body: b("On SF-26-0398 every document is in and checked. She prepares the declaration sheet in MicroClear order, each value from a checked document.", "اكتملت مستندات الملف SF-26-0398 وفُحصت، فتُعدّ ورقة البيان بترتيب مايكروكلير، وكل قيمة من مستند مفحوص.") },
      { when: b("11:00", "11:00"), who: b("Khalid Al-Mirqab, licensed broker", "خالد المرقاب، مخلّص مرخّص"), title: b("Approved and filed", "الاعتماد والتقديم"), body: b("He approves the sheet with his licence number, keys it into MicroClear and records the temporary declaration number in the file.", "يعتمد الورقة برقم رخصته، ويدخلها في مايكروكلير، ويسجّل رقم البيان المؤقت في الملف.") },
      { when: b("14:00", "14:00"), who: b("Kuwait Customs", "الجمارك"), title: b("A question, in the file", "سؤال داخل الملف"), body: b("An officer asks about a certificate on a shared file. The answer and any new document are added to the file, on the record.", "يسأل موظف جمركي عن شهادة في ملف مشارك، وتُضاف الإجابة وأي مستند جديد إلى الملف وتُسجَّل.") },
      { when: b("16:00", "16:00"), who: b("SF-26-0377", "SF-26-0377"), title: b("A release recorded", "تسجيل الإفراج"), body: b("Declared yesterday as TD-26-0884731; when customs releases it, the final number goes into the file and the file closes.", "قُدّم أمس برقم TD-26-0884731، وعند الإفراج يُسجَّل الرقم النهائي في الملف ويُغلق.") },
    ],
    outcomes: [
      [b("Every value from a checked document", "كل قيمة من مستند مفحوص"), b("No retyping from scans, and fewer queries on the declaration.", "دون إعادة كتابة من الصور، واستفسارات أقل على البيان.")],
      [b("Nobody chases", "لا أحد يلاحق"), b("Suppliers and forwarders see what they owe; Sila reminds them.", "يرى الموردون ووكلاء الشحن ما عليهم، وتذكّرهم صلة.")],
      [b("Every approval on the record", "كل اعتماد مسجّل"), b("Who prepared, who approved, with the licence number, on every declaration.", "من أعدّ ومن اعتمد، برقم الرخصة، على كل بيان.")],
    ],
    previews: ["desk", "declaration"],
  },
  {
    slug: "customs-post-shuwaikh", role: "customs", photo: "port",
    alt: b("A container terminal under a blue sky", "محطة حاويات تحت سماء زرقاء"),
    title: b("A customs post sees shipments before they arrive", "منفذ جمركي يرى الشحنات قبل وصولها"),
    menu: b("A customs post before arrival", "منفذ جمركي قبل الوصول"),
    line: b("Shuwaikh Port sees shipments before they arrive", "ميناء الشويخ يرى الشحنات قبل وصولها"),
    short: b("Shared files by arrival date, with the checks already run. A reused invoice is caught days before the ship docks, and the question to the broker is asked inside the file.", "ملفات مشاركة حسب تاريخ الوصول، والفحوصات منجزة. تُكتشف فاتورة مكررة قبل رسو السفينة بأيام، ويُطرح السؤال على المخلّص داخل الملف."),
    lead: b("At the Shuwaikh Port customs post, officers see the files traders have shared, sorted by arrival date, with Sila's checks already run. A reused invoice is caught on porcelain tiles from Valencia, days before the ship arrives.", "في منفذ ميناء الشويخ يرى موظفو الجمارك الملفات التي شاركها التجار مرتبة حسب تاريخ الوصول، وفحوصات صلة منجزة. وتُكتشف فاتورة مكررة على شحنة بلاط من فالنسيا قبل وصول السفينة بأيام."),
    facts: [
      [b("Post", "المنفذ"), b("Shuwaikh Port", "ميناء الشويخ")],
      [b("Shipment", "الشحنة"), b("Porcelain floor tiles, Valencia → Shuwaikh · SF-26-0416", "بلاط بورسلين، فالنسيا ← الشويخ · SF-26-0416")],
      [b("Found", "ما اكتُشف"), b("Invoice CL-2026-0871, already used on SF-26-0353", "الفاتورة CL-2026-0871، مستخدمة في SF-26-0353")],
      [b("Parties", "الأطراف"), b("Sahara Building Materials · Cerámica Levante · Al-Bahar Clearing", "الصحراء لمواد البناء · سيراميكا ليفانتي · البحر للتخليص")],
      [b("Cost", "التكلفة"), b("Free for officers, with nothing to integrate", "مجاني للموظفين ودون أي ربط تقني")],
    ],
    today: [
      b("Supporting documents reach customs as scans with the declaration, after the goods have arrived.", "تصل المستندات المؤيدة إلى الجمارك صوراً مع البيان بعد وصول البضاعة."),
      b("An invoice used on an earlier shipment can be used again, and nothing connects the two.", "يمكن استخدام فاتورة شحنة سابقة مرة أخرى دون أن يربط شيء بين الاثنتين."),
      b("Questions to the broker go by phone and leave no record.", "تُطرح الأسئلة على المخلّص هاتفياً ولا تترك أي سجل."),
    ],
    steps: [
      { when: b("10 Sep", "10 سبتمبر"), who: b("Sahara Building Materials", "الصحراء لمواد البناء"), title: b("The file is shared with the post", "مشاركة الملف مع المنفذ"), body: b("The importer shares the tiles file with Shuwaikh Port three weeks before arrival.", "يشارك المستورد ملف البلاط مع منفذ ميناء الشويخ قبل الوصول بثلاثة أسابيع.") },
      { when: b("13 Sep", "13 سبتمبر"), who: b("Cerámica Levante", "سيراميكا ليفانتي"), title: b("The invoice is caught", "اكتشاف الفاتورة"), body: b("Sila finds invoice CL-2026-0871 already on SF-26-0353, a shipment released in August. The invoice goes back to the exporter.", "تجد صلة الفاتورة CL-2026-0871 في الملف SF-26-0353، وهي شحنة أُفرج عنها في أغسطس، فتعود الفاتورة إلى المصدّر.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("The officer", "الموظفة الجمركية"), title: b("Both files side by side", "الملفان جنباً إلى جنب"), body: b("The officer opens the check: same exporter and importer, different invoice totals, EUR 43,920 against EUR 80,640.", "تفتح الموظفة الفحص: المصدّر والمستورد أنفسهم، وإجمالي فاتورة مختلف، 43,920 يورو مقابل 80,640 يورو.") },
      { when: b("1 Oct", "1 أكتوبر"), who: b("The officer", "الموظفة الجمركية"), title: b("A question in the file", "سؤال داخل الملف"), body: b("She asks the broker to explain the second shipment. The question lands on the checklist of whoever owes the answer.", "تطلب من المخلّص تفسير الشحنة الثانية، ويصل السؤال إلى قائمة من عليه الإجابة.") },
      { when: b("4 Oct", "4 أكتوبر"), who: b("Shuwaikh Port", "ميناء الشويخ"), title: b("The ship arrives", "وصول السفينة"), body: b("The decision is made in MicroClear, with the facts already on the record.", "يُتخذ القرار في مايكروكلير والوقائع مسجّلة مسبقاً.") },
    ],
    outcomes: [
      [b("Days of notice, not hours", "أيام من الإشعار لا ساعات"), b("Shared files reach the post weeks before arrival, by sea, air and land.", "تصل الملفات المشارَكة إلى المنفذ قبل الوصول بأسابيع، بحراً وجواً وبراً.")],
      [b("Problems before the declaration", "المشكلات قبل البيان"), b("Reused invoices, weight mismatches and short HS codes are flagged as documents arrive.", "تُعلَّم الفواتير المكررة واختلافات الأوزان والرموز الناقصة فور وصول المستندات.")],
      [b("Every view logged", "كل اطلاع مسجّل"), b("Officers see only what traders share, and the trader sees every view.", "لا يرى الموظفون إلا ما يشاركه التجار، ويرى التاجر كل اطلاع.")],
    ],
    previews: ["customs-shuwaikh", "sharelog"],
  },
  {
    slug: "bank-verifies-invoice", role: "banks", photo: "bank",
    alt: b("Two people reviewing documents at a desk", "شخصان يراجعان مستندات على مكتب"),
    title: b("A bank verifies an invoice before it pays", "بنك يتحقق من فاتورة قبل الدفع"),
    menu: b("A bank before it pays", "بنك قبل الدفع"),
    line: b("An invoice verified before payment", "فاتورة يُتحقق منها قبل الدفع"),
    short: b("A trade-finance officer verifies an invoice by its number on Sila Verify: who submitted and signed it, when, and whether it has changed since. Free, with no account.", "يتحقق موظف التمويل التجاري من الفاتورة برقمها عبر صفحة التحقق في صلة: من قدّمها ووقّعها، ومتى، وهل تغيّرت. مجاناً ودون حساب."),
    lead: b("Gulf Horizon Trading asks its bank to pay Jebel Ali Distribution for refrigerators and freezers. Before releasing the payment, the bank's trade-finance officer verifies the invoice on Sila Verify.", "تطلب الأفق الخليجي للتجارة من بنكها الدفع لجبل علي للتوزيع مقابل ثلاجات ومجمّدات. وقبل تنفيذ الدفع يتحقق موظف التمويل التجاري في البنك من الفاتورة عبر صفحة التحقق في صلة."),
    facts: [
      [b("Invoice", "الفاتورة"), b("JAD-26-7731", "JAD-26-7731")],
      [b("Exporter", "المصدّر"), b("Jebel Ali Distribution, verified by Sila", "جبل علي للتوزيع، موثّقة لدى صلة")],
      [b("Signed by", "الموقّع"), b("Rashid Khan, 28 Sep", "راشد خان، 28 سبتمبر")],
      [b("Importer", "المستورد"), b("Gulf Horizon Trading", "الأفق الخليجي للتجارة")],
      [b("Cost", "التكلفة"), b("Free, with no account", "مجاناً ودون حساب")],
    ],
    today: [
      b("Invoices reach the bank as PDFs or paper, which can be edited on the way.", "تصل الفواتير إلى البنك ملفات PDF أو ورقاً، ويمكن تعديلها في الطريق."),
      b("The same invoice can be presented to two banks.", "يمكن تقديم الفاتورة نفسها إلى بنكين."),
      b("Checking a document means calling the exporter or its bank.", "التحقق من مستند يعني الاتصال بالمصدّر أو ببنكه."),
    ],
    steps: [
      { when: b("28 Sep", "28 سبتمبر"), who: b("Jebel Ali Distribution", "جبل علي للتوزيع"), title: b("Signed at the source", "التوقيع عند المصدر"), body: b("The exporter's authorised signatory signs the invoice in Sila, and it is fingerprinted at that moment.", "يوقّع المفوض بالتوقيع لدى المصدّر الفاتورة في صلة، وتُحسب بصمتها الرقمية في تلك اللحظة.") },
      { when: b("Payment request", "طلب الدفع"), who: b("Gulf Horizon Trading", "الأفق الخليجي"), title: b("Presented to the bank", "التقديم إلى البنك"), body: b("The importer sends the invoice to its bank with the payment instruction.", "يرسل المستورد الفاتورة إلى بنكه مع أمر الدفع.") },
      { when: b("Before paying", "قبل الدفع"), who: b("Trade-finance officer", "موظف التمويل التجاري"), title: b("Verified by number", "التحقق بالرقم"), body: b("The officer enters JAD-26-7731 on Sila Verify: registered on Sila, submitted and signed by Jebel Ali Distribution, a company Sila has verified, on 28 Sep.", "يُدخل الموظف الرقم JAD-26-7731 في صفحة التحقق: مسجّلة في صلة، قدّمتها ووقّعتها جبل علي للتوزيع، وهي شركة وثّقتها صلة، في 28 سبتمبر.") },
      { when: b("Before paying", "قبل الدفع"), who: b("Trade-finance officer", "موظف التمويل التجاري"), title: b("Unchanged, character for character", "لم يتغير حرف واحد"), body: b("Dropping the PDF onto Sila Verify confirms it matches the fingerprint taken when it was signed. A copy changed by a single character would not.", "عند إفلات ملف PDF في صفحة التحقق يتأكد أنه يطابق البصمة المأخوذة عند توقيعه، ولو تغيّر حرف واحد لما طابقها.") },
    ],
    outcomes: [
      [b("Seconds, not phone calls", "ثوانٍ لا مكالمات"), b("Any document verified by its number, free, with no account.", "التحقق من أي مستند برقمه، مجاناً ودون حساب.")],
      [b("Altered copies show", "النسخ المعدّلة تنكشف"), b("A file that does not match its fingerprint is not the one that was signed.", "الملف الذي لا يطابق بصمته ليس الملف الذي وُقّع.")],
      [b("Reuse is flagged", "التكرار يُنبَّه إليه"), b("Inside Sila, an invoice number used on another file is flagged to everyone on the file.", "داخل صلة يُنبَّه كل أطراف الملف إلى رقم فاتورة استُخدم في ملف آخر.")],
    ],
    previews: ["verify"],
  },
];

export const caseBySlug = (slug: string) => USE_CASES.find((u) => u.slug === slug);
export const caseHref = (u: UseCase) => `/use-cases/${u.slug}/`;
