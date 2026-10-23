"""The business plan in Arabic: every text of build_plan.py, by slide, as DECK_LANG=ar builds it.

Each key is a text exactly as the English deck renders it (entities decoded, spaces collapsed); build_plan.py stops on any
text it cannot find here, so a change to the English must be carried here too. The words follow the platform's own
Arabic (the site and the product): صلة, المخلّص الجمركي, الجهات الرقابية, البيان الجمركي, ورقة البيان, التقديم المسبق,
الاعتماد المستندي, التحصيل المستندي; agencies are named in full; Western digits, as in the product; amounts in د.ك.
Product and company names stay in Latin script (CargoX, MicroClear, GCS), as on the Arabic one-pager.
"""
import re

TITLE = "خطة أعمال صلة"

TEXT = {
    # 1 cover
    "Business plan": "خطة الأعمال",
    "Trade and customs on one platform": "التجارة والجمارك على منصة واحدة",
    "The companies, brokers, banks, customs and agencies around every shipment, connected.":
        "الشركات والمخلّصون والبنوك والجمارك والجهات الرقابية حول كل شحنة، مترابطون.",

    # 2 executive summary
    "Executive summary": "الملخص التنفيذي",
    "Sila is a trade and customs platform.": "صلة منصة للتجارة والجمارك.",
    "It puts everyone around a shipment into one ecosystem: importers, exporters, forwarders, shipping agents, brokers, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive.":
        "تجمع كل من حول الشحنة في منظومة واحدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين والبنوك والجمارك والجهات الرقابية. يُرسَل كل مستند مرة واحدة من مصدره، فيُفحَص، ويستخدمه كل طرف يحتاج إليه. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند مغادرتها أو قبل ذلك، فتخطط للمعاينة والفحوصات المخبرية قبل وصول البضاعة.",
    "The problem.": "المشكلة.",
    "Kuwait's KD 11.7bn of imports a year clear on documents passed around by e-mail, WhatsApp and courier. Customs sees most files only at the declaration, after the goods have landed.":
        "تُخلَّص واردات الكويت البالغة 11.7 مليار د.ك سنويًا بمستندات تتنقل عبر البريد الإلكتروني وواتساب والبريد السريع. ولا ترى الجمارك معظم الملفات إلا عند تقديم البيان، بعد وصول البضاعة.",
    "The product works end to end,": "المنتج يعمل من البداية إلى النهاية،",
    "from a company's registration to the declaration. Everyone in Kuwait uses it free, so it is adopted quickly. Sila earns from the mandate, the declarations it files and the customs system contract.":
        "من تسجيل الشركة حتى البيان الجمركي. ويستخدمه الجميع في الكويت مجانًا، فينتشر استخدامه بسرعة. وتجني صلة إيراداتها من الإلزام، ومن البيانات الجمركية التي تقدّمها، ومن عقد النظام الجمركي.",
    "The plan.": "الخطة.",
    "Give customs and the agencies so much value that in 2027 a customs instruction makes Sila the only pre-arrival channel for imports, as CargoX is in Egypt, and customs lets Sila file declarations itself, so brokerage becomes optional. Then, at the 2030 decision on MicroClear's contract, Kuwait contracts Sila for its own customs system, already proven, and keeps its fees.":
        "تقدّم صلة للجمارك والجهات الرقابية من القيمة ما يدفع الجمارك في 2027 إلى إصدار تعليمات تجعل صلة القناة الوحيدة للتقديم المسبق للواردات، كما هي CargoX في مصر، وإلى السماح لها بتقديم البيانات الجمركية بنفسها، فيصبح المخلّص اختياريًا. ثم في قرار 2030 بشأن عقد MicroClear، تتعاقد الكويت مع صلة على نظامها الجمركي الخاص، وقد أثبت كفاءته، وتحتفظ بالرسوم.",
    "of imports a year, their documents passed around by e-mail, WhatsApp and courier":
        "قيمة الواردات سنويًا، تتنقل مستنداتها عبر البريد الإلكتروني وواتساب والبريد السريع",
    "≈ 490k": "≈ 490 ألف",
    "import files a year, each through a licensed customs broker": "ملف استيراد سنويًا، يمر كلٌّ منها عبر مخلّص جمركي مرخّص",
    "At departure": "عند المغادرة",
    "customs and the agencies see each import at or before departure for Kuwait":
        "تطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند مغادرتها إلى الكويت أو قبل ذلك",
    "a year of revenue by 2030 on the plan; about KD 18m by 2035 with the customs system":
        "إيرادات سنوية بحلول 2030 وفق الخطة، ونحو 18 مليون د.ك بحلول 2035 مع النظام الجمركي",
    "Value": "القيمة",
    "Free for everyone in Kuwait, for quick adoption": "مجانية للجميع في الكويت، لتسريع انتشارها",
    "Mandate, 2027": "الإلزام، 2027",
    "Sila becomes the only pre-arrival channel": "تصبح صلة القناة الوحيدة للتقديم المسبق",
    "Brokerage optional, 2027": "المخلّص اختياري، 2027",
    "Sila files declarations itself": "تقدّم صلة البيانات الجمركية بنفسها",
    "The customs system, 2030": "النظام الجمركي، 2030",
    "Kuwait's own, run by Sila": "نظام الكويت الخاص، تشغّله صلة",
    "In parallel, from launch:": "بالتوازي، منذ الإطلاق:",
    "government technology contracts, from customs to any government system": "عقود تقنية حكومية، من الجمارك إلى أي نظام حكومي",
    "Source: Imports: CSB via Al-Rai (18 Mar 2025). Files: research 09 §2.2. MicroClear's BOT of 9 Feb 2005: note 14 §1.1. Revenue: the plan's model (slide 22).":
        "المصدر: الواردات: الإدارة المركزية للإحصاء عبر جريدة الراي (18 مارس 2025). الملفات: البحث 09 §2.2. عقد MicroClear بنظام البناء والتشغيل ونقل الملكية، المؤرخ 9 فبراير 2005: المذكرة 14 §1.1. الإيرادات: نموذج الخطة (الشريحة 22).",

    # 3 market
    "490,000 import files a year, with no shared place for their documents": "490,000 ملف استيراد سنويًا، بلا مكان مشترك لمستنداتها",
    "Imports, 2024": "الواردات، 2024",
    "About KD 13.0bn in 2025": "نحو 13.0 مليار د.ك في 2025",
    "Brokered import files a year": "ملف استيراد سنويًا عبر المخلّصين",
    "Each with a full document set": "لكلٍّ منها مجموعة مستندات كاملة",
    "Containers (TEU), 2024": "الحاويات (TEU)، 2024",
    "Shuwaikh 613k · Shuaiba 283k": "الشويخ 613 ألفًا · الشعيبة 283 ألفًا",
    "189,500 t": "189,500 طن",
    "Air cargo landed, 2024": "الشحن الجوي الوارد، 2024",
    "At Kuwait International Airport": "في مطار الكويت الدولي",
    "Import files a year, by mode": "ملفات الاستيراد سنويًا، حسب وسيلة النقل",
    "Estimate for a normal year": "تقدير لسنة اعتيادية",
    "Sea 195k": "بحرًا 195 ألفًا",
    "Air 125k": "جوًا 125 ألفًا",
    "Land 170k": "برًا 170 ألفًا",
    "Each is filed in MicroClear by a licensed customs broker.": "يقدّم مخلّص جمركي مرخّص كلَّ ملف منها في MicroClear.",
    "KGAC publishes no count: 490,000 is triangulated from containers, air tonnage and trucks.":
        "لا تنشر الإدارة العامة للجمارك عددًا لها: الرقم 490,000 مُقدَّر بمطابقة أعداد الحاويات وأطنان الشحن الجوي والشاحنات.",
    "Who does the work": "من يقوم بالعمل",
    "customs broker offices": "مكتب تخليص جمركي",
    "shipping agents approved by KPA": "وكيلًا ملاحيًا معتمدًا لدى مؤسسة الموانئ الكويتية",
    "banks: 9 Kuwaiti and 11 foreign branches": "بنكًا: 9 بنوك كويتية و11 فرعًا لبنوك أجنبية",
    "authorities that approve imports": "جهة حكومية تُجيز الواردات",
    "Source: CSB via Al-Rai (18 Mar 2025) and Times Kuwait; KPA; DGCA; research 09 §2.1–2.2 and report 2; note 14 §1.3, §2.3; banks: CBK, banking system structure (30 Sep 2025); authorities: research 25.":
        "المصدر: الإدارة المركزية للإحصاء عبر جريدة الراي (18 مارس 2025) وTimes Kuwait؛ مؤسسة الموانئ الكويتية؛ الإدارة العامة للطيران المدني؛ البحث 09 §2.1–2.2 والتقرير 2؛ المذكرة 14 §1.3 و§2.3؛ البنوك: بنك الكويت المركزي، هيكل الجهاز المصرفي (30 سبتمبر 2025)؛ الجهات: البحث 25.",

    # 4 today's system
    "Today, Kuwait first sees a sea or air import after it lands": "اليوم، لا ترى الكويت الشحنة الواردة بحرًا أو جوًا إلا بعد وصولها",
    "Order": "الطلب",
    "Departure": "المغادرة",
    "Arrival": "الوصول",
    "Release": "الإفراج",
    "At sea, for weeks": "في البحر، لأسابيع",
    "Before departure": "قبل المغادرة",
    "Scans by e-mail and WhatsApp": "نسخ ممسوحة عبر البريد الإلكتروني وواتساب",
    "The supplier, forwarder and bank each send a piece; nobody holds the whole set.":
        "يرسل كلٌّ من المورّد ووكيل الشحن والبنك جزءًا، ولا يملك أحدٌ المجموعة كاملة.",
    "Nothing is checked": "لا يُفحص شيء",
    "Not against each other, Kuwait's rules or their source: a forged certificate looks genuine.":
        "لا تُطابَق المستندات ببعضها، ولا بأنظمة الكويت، ولا بمصدرها: فالشهادة المزوّرة تبدو أصلية.",
    "Nobody in Kuwait has the documents": "لا أحد في الكويت لديه المستندات",
    "Customs and the agencies don't know the goods are coming. The sea manifest is due 36 hours after the ship arrives.":
        "لا تعلم الجمارك والجهات الرقابية بقدوم البضاعة. ولا يحلّ موعد تقديم بيان الحمولة البحري إلا بعد 36 ساعة من وصول السفينة.",
    "After arrival": "بعد الوصول",
    "Retyped into MicroClear": "إعادة إدخال يدوي في MicroClear",
    "The broker keys in the documents' data; customs and the agencies see the import for the first time.":
        "يُدخل المخلّص بيانات المستندات يدويًا، فترى الجمارك والجهات الرقابية الشحنة للمرة الأولى.",
    "The agencies plan only now": "الجهات الرقابية لا تخطط إلا الآن",
    "Inspection at the port, samples to the lab; the goods wait for the results.": "معاينة في الميناء، وعيّنات إلى المختبر، والبضاعة تنتظر النتائج.",
    "Problems surface now": "المشكلات تظهر الآن",
    "A missing or wrong certificate is fetched from abroad while the goods wait; food can be seized for it.":
        "تُستجلَب الشهادة الناقصة أو الخاطئة من الخارج والبضاعة تنتظر، وقد تُحجز الأغذية بسببها.",
    "Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs from day 6: KD 10–20 a box a day.":
        "تُكتشف المشكلات بعد الوصول، حين يكون إصلاحها أبطأ وأعلى كلفة. وتبدأ رسوم تأخير الحاويات من اليوم السادس: 10–20 د.ك للحاوية يوميًا.",
    "Source: GCC Common Customs Law Art. 30(e) (manifest within 36 hours of the ship entering port; note 14); KGAC import workflow and MicroClear (note 14 §1); PAFN Resolution 6/2023 Art. 54; Maersk Kuwait import tariff.":
        "المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المادة 30 (هـ) (بيان الحمولة خلال 36 ساعة من دخول السفينة الميناء؛ المذكرة 14)؛ إجراءات الاستيراد في الإدارة العامة للجمارك وMicroClear (المذكرة 14 §1)؛ قرار الهيئة العامة للغذاء والتغذية رقم 6/2023، المادة 54؛ تعرفة الاستيراد لدى Maersk في الكويت.",

    # 5 cost today
    "The paperwork costs traders money and the state duty": "الأعمال الورقية تكلّف التجار مالًا وتُفوّت على الدولة رسومًا جمركية",
    "What traders pay": "ما يدفعه التجار",
    "Demurrage per box per day after 5 free days;": "رسوم تأخير عن الحاوية الواحدة يوميًا بعد 5 أيام مجانية؛",
    "after day 21": "بعد اليوم 21",
    "Per discrepant presentation at the bank, while the supplier's payment waits": "عن كل تقديم غير مطابق لدى البنك، بينما تنتظر دفعة المورّد",
    "The broker's fee per sea declaration": "أتعاب المخلّص عن كل بيان بحري",
    "The broker's fee per air, land or export declaration": "أتعاب المخلّص عن كل بيان جوي أو بري أو بيان تصدير",
    "One container released ten days late pays KD 100–200 in demurrage alone.": "الحاوية التي يتأخر الإفراج عنها عشرة أيام تدفع 100–200 د.ك رسوم تأخير وحدها.",
    "What the state loses": "ما تخسره الدولة",
    "Customs revenue a year, assessed on scans nobody verified at their source (KD 201m in ten months of 2023/24)":
        "إيرادات جمركية سنويًا، تُقدَّر على نسخ ممسوحة لم يتحقق منها أحد لدى مصدرها (201 مليون د.ك في عشرة أشهر من 2023/24)",
    "Imports a year from GCC and Arab states, duty free only on a genuine certificate of origin":
        "واردات سنوية من دول مجلس التعاون والدول العربية، لا تُعفى من الرسوم إلا بشهادة منشأ أصلية",
    "Egypt's customs revenue once documents came before the goods, as its single-window operator reported":
        "إيرادات الجمارك في مصر بعد أن باتت المستندات تسبق البضاعة، كما أفاد مشغّل نافذتها الواحدة",
    "4 of 11": "4 من 11",
    "FATF outcomes rated low in Kuwait's 2024 evaluation; unverified invoices are a laundering channel":
        "نتيجة مباشرة قيّمتها مجموعة العمل المالي (فاتف) بمستوى منخفض في تقييم الكويت لعام 2024؛ والفواتير غير الموثّقة قناة لغسل الأموال",
    "None of it is checked before the goods land.": "ولا يُفحص شيء من ذلك قبل وصول البضاعة.",
    "Source: Maersk Kuwait import tariff; RCL (8 Dec 2023) and Emirates Line local charges; NBK fee structure; broker fees: research 09 §2.3; customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); imports by partner: UN Comtrade, Kuwait 2024; Egypt: WCO News 99 (2022); FATF mutual evaluation of Kuwait (2024).":
        "المصدر: تعرفة الاستيراد لدى Maersk في الكويت؛ الرسوم المحلية لدى RCL (8 ديسمبر 2023) وEmirates Line؛ جدول رسوم بنك الكويت الوطني؛ أتعاب المخلّصين: البحث 09 §2.3؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ الواردات حسب الشريك التجاري: UN Comtrade، الكويت 2024؛ مصر: WCO News، العدد 99 (2022)؛ التقييم المتبادل للكويت من مجموعة العمل المالي (2024).",

    # 6 why now
    "Kuwait's customs agenda points where Sila is built to go": "أولويات الجمارك الكويتية تسير في الاتجاه الذي بُنيت له صلة",
    "When": "متى",
    "What is happening": "ما يحدث",
    "What Sila builds for it": "ما تبنيه صلة له",
    "2 Jan 2026": "2 يناير 2026",
    "The GCC customs link goes live, carrying declaration data between GCC customs": "تشغيل الربط الجمركي الخليجي، لتبادل بيانات البيان الجمركي بين جمارك دول المجلس",
    "Sila carries every other origin, in every mode": "تنقل صلة كل المناشئ الأخرى، بكل وسائل النقل",
    "13 May 2026": "13 مايو 2026",
    "Kuwait starts pre-clearing land imports (Instruction 24/2026)": "الكويت تبدأ التخليص المسبق للواردات البرية (التعليمات الجمركية رقم 24/2026)",
    "Sila brings the same review to sea and air, at or before departure": "تنقل صلة المراجعة نفسها إلى الشحن البحري والجوي، عند المغادرة أو قبلها",
    "June 2026": "يونيو 2026",
    "KGAC names pre-clearance, risk targeting and information-sharing as its agenda": "الإدارة العامة للجمارك تحدد أولوياتها: التخليص المسبق، واستهداف المخاطر، وتبادل المعلومات",
    "Sila for Customs gives customs these: files ranked by what the checks found, checked values and origin": "«صلة للجمارك» تقدّم ذلك كله: ملفات مرتّبة بحسب ما كشفته الفحوص، وقيم ومنشأ مفحوصة",
    "End 2026": "نهاية 2026",
    "1 Aug 2026": "1 أغسطس 2026",
    "Saudi Arabia and Kuwait agree a customs data link at Al Khafji and Al Ruqai, so clearance can start before trucks reach the border": "اتفاق سعودي كويتي على ربط البيانات الجمركية في منفذي الخفجي والرقعي، لتبدأ إجراءات التخليص قبل وصول الشاحنات",
    "Sila is built to work beside government links, not compete with them": "صلة مبنية لتعمل إلى جانب الروابط الحكومية، لا لتنافسها",
    "Today": "اليوم",
    "Kuwait has no layer that checks trade documents, sent by their issuers, before sea and air goods arrive": "لا تملك الكويت طبقة تفحص مستندات التجارة، مُرسَلةً من مُصدريها، قبل وصول البضائع بحرًا وجوًا",
    "Sila is that layer: one file per shipment, each document sent by its issuer and checked": "صلة هي هذه الطبقة: ملف واحد لكل شحنة، كل مستند فيه يرسله مُصدره ويُفحص",
    "About 2030": "نحو 2030",
    "MicroClear's 25-year contract ends, with no successor tendered": "ينتهي عقد MicroClear الممتد 25 عامًا، دون طرح مناقصة لنظام يخلفه",
    "Sila offers the next customs system, proven beside MicroClear": "تقدّم صلة النظام الجمركي التالي، وقد أثبت كفاءته إلى جانب MicroClear",
    "Source: note 14 §0–2: GCC customs link (2 Jan 2026), Instruction 24/2026 (13 May 2026), KGAC at the WCO Council (Times Kuwait, 28 Jun 2026), Saudi–Kuwait customs link (TradeArabia, 1 Aug 2026), KPA; MicroClear BOT (9 Feb 2005).":
        "المصدر: المذكرة 14 §0–2: الربط الجمركي الخليجي (2 يناير 2026)، التعليمات الجمركية رقم 24/2026 (13 مايو 2026)، الإدارة العامة للجمارك في مجلس منظمة الجمارك العالمية (Times Kuwait، 28 يونيو 2026)، الربط الجمركي السعودي الكويتي (TradeArabia، 1 أغسطس 2026)، مؤسسة الموانئ الكويتية؛ عقد MicroClear بنظام البناء والتشغيل ونقل الملكية (9 فبراير 2005).",

    # 7 the platform
    "Sila connects every party to a shipment on one platform": "صلة تربط كل أطراف الشحنة على منصة واحدة",
    "Importers": "المستوردون",
    "Exporters": "المصدّرون",
    "Forwarders and carriers": "وكلاء الشحن والناقلون",
    "Shipping agents": "الوكلاء الملاحيون",
    "Banks": "البنوك",
    "Approving agencies": "الجهات الرقابية",
    "Customs": "الجمارك",
    "Customs brokers": "المخلّصون الجمركيون",
    "Sila": "صلة",
    "one platform": "منصة واحدة",
    "One file per shipment": "ملف واحد لكل شحنة",
    "Every party works from the same file and sees what its role needs.": "يعمل كل طرف على الملف نفسه، ويرى ما يحتاجه دوره.",
    "Verified at the source": "التحقق لدى المصدر",
    "Each party sends its own documents; rules check each one as it comes in.": "يرسل كل طرف مستنداته بنفسه، وتفحص القواعد كل مستند فور وصوله.",
    "Customs and agencies early": "الجمارك والجهات الرقابية مبكرًا",
    "They see each import at or before departure; their decisions stay in their own systems.": "تطّلع على كل شحنة واردة عند مغادرتها أو قبلها، وتبقى قراراتها في أنظمتها.",
    "Any mode, any origin": "أي وسيلة نقل، أي منشأ",
    "Sea, air and land, from any country; nothing to integrate.": "بحرًا وجوًا وبرًا، من أي بلد، دون أي ربط تقني.",
    "Any payment terms": "أي شروط دفع",
    "Open account, collection or letter of credit; a bank joins only where one is involved.": "حساب مفتوح أو تحصيل مستندي أو اعتماد مستندي، ولا ينضم البنك إلا حيث يكون طرفًا.",
    "Source: The Sila platform as deployed, October 2026, with live end-to-end runs by sea (credit and collection), air and land (research 07, 22; docs/build/STATUS.md).":
        "المصدر: منصة صلة كما هي منشورة، أكتوبر 2026، مع تشغيل فعلي متكامل بحرًا (اعتماد مستندي وتحصيل مستندي) وجوًا وبرًا (البحث 07 و22؛ docs/build/STATUS.md).",

    # 8 checks
    "Each document is checked against the others and the law": "يُفحص كل مستند مقابل المستندات الأخرى والقانون",
    "Do the documents agree?": "هل تتطابق المستندات؟",
    "Weights, packages and values across invoice, packing list and transport document": "الأوزان والطرود والقيم بين الفاتورة وقائمة التعبئة ومستند النقل",
    "Parties, ports and dates against the file": "الأطراف والموانئ والتواريخ مقابل الملف",
    "A credit's amounts, dates and the documents it calls for": "مبالغ الاعتماد وتواريخه والمستندات التي يشترطها",
    "Does the import follow the rules?": "هل يلتزم الاستيراد بالأنظمة؟",
    "Tariff code, duty, approvals and prohibitions for every line": "رمز التعرفة والرسوم والموافقات والمحظورات لكل بند",
    "Origin, and every duty-free claim backed by its certificate": "المنشأ، وكل مطالبة بالإعفاء مدعومة بشهادتها",
    "Values against Kuwait's own imports of the product": "القيم مقابل واردات الكويت نفسها من السلعة",
    "Is it genuine?": "هل هي أصلية؟",
    "Invoices and numbers already used on other files": "فواتير وأرقام سبق استخدامها في ملفات أخرى",
    "The export declaration against the invoice": "بيان التصدير مقابل الفاتورة",
    "Every party screened against sanctions lists and registries": "فحص كل طرف مقابل قوائم العقوبات والسجلات الرسمية",
    "Fixed rules, written from the law": "قواعد ثابتة مستمدة من القانون",
    "Each rule cites the article it comes from; the same file always gets the same answer.": "تذكر كل قاعدة المادة المستمدة منها، والملف نفسه يحصل دائمًا على النتيجة نفسها.",
    "Customs sees every result": "الجمارك ترى كل نتيجة",
    "Customs and the agencies see the checks on each file shared with them, and the rule behind each, before arrival.": "تطّلع الجمارك والجهات الرقابية على فحوصات كل ملف يُرسَل إليها، والقاعدة وراء كل فحص، قبل الوصول.",
    "Rules kept current": "قواعد محدَّثة باستمرار",
    "Sila is built to read the government sources weekly; a change becomes a new version of the rule.": "صلة مهيّأة لقراءة المصادر الحكومية كل أسبوع، وكل تغيير يصبح إصدارًا جديدًا من القاعدة.",
    "A failed check goes back to the document's sender with exactly what to correct, so it can be fixed before the goods leave.":
        "يعود الفحص غير المستوفى إلى مرسل المستند مع ما يجب تصحيحه تحديدًا، ليُصحَّح قبل مغادرة البضاعة.",
    "Source: research 15 (tariff checks), 18 §7–9 (value, origin, export declaration), 25 (regulatory corpus); the rules core in the platform.":
        "المصدر: البحث 15 (فحوصات التعرفة)، و18 §7–9 (القيمة والمنشأ وبيان التصدير)، و25 (المدوّنة التنظيمية)؛ محرّك القواعد في المنصة.",

    # 9 evidence
    "Every document and every act on Sila can be proven": "كل مستند وكل إجراء على صلة قابل للإثبات",
    "Sent": "الإرسال",
    "By its issuer": "من جهة إصداره",
    "Fingerprinted": "البصمة الرقمية",
    "On arrival": "عند الوصول",
    "Signed": "التوقيع",
    "Every binding act": "كل إجراء مُلزِم",
    "Chained": "التسلسل",
    "Events in order": "الأحداث بترتيبها",
    "Sealed": "الختم",
    "In batches, for a public chain": "على دفعات، لسلسلة عامة",
    "Verified": "التحقق",
    "By anyone, by number or copy": "لأي أحد، بالرقم أو بالنسخة",
    "For customs": "للجمارك",
    "Verify a document from Sila by its number or the copy received: who sent it, and whether it has changed since.": "تحقّق من مستند من صلة برقمه أو بالنسخة المستلمة: من أرسله، وهل تغيّر منذ ذلك الحين.",
    "For banks and courts": "للبنوك والمحاكم",
    "Who signed what, and when, provable from the record itself.": "من وقّع على ماذا ومتى، يُثبَت من السجل نفسه.",
    "For everyone": "للجميع",
    "Every party screened against sanctions lists, again whenever a list changes; importers verified before they act.": "يُفحص كل طرف مقابل قوائم العقوبات، ومن جديد كلما تغيّرت قائمة؛ ويُوثَّق المستوردون قبل أن يتخذوا أي إجراء.",
    "A changed or deleted record shows, because each one is chained to those before it; once the batches go to a public chain, that holds against Sila too. The evidence outlives any one system, so it can carry into the customs system of 2030.":
        "أي سجل يُعدَّل أو يُحذف ينكشف، لأن كل سجل مرتبط بما قبله؛ ومتى نُشرت الدفعات على سلسلة عامة، سرى ذلك على صلة نفسها أيضًا. والأدلة تدوم بعد أي نظام، فيمكن نقلها إلى النظام الجمركي في 2030.",
    "Source: The Sila platform as deployed: evidence ledger, Merkle batches and anchoring, open verifier, signatures and daily sanctions screening (docs/build/STATUS.md; ADR 0009, 0011, 0013).":
        "المصدر: منصة صلة كما هي منشورة: سجل الأدلة، ودفعات Merkle وتثبيتها، والمتحقِّق المفتوح، والتواقيع، والفحص اليومي مقابل قوائم العقوبات (docs/build/STATUS.md؛ ADR 0009 و0011 و0013).",

    # 10 customs and agencies
    "Customs and the agencies see imports before they leave": "الجمارك والجهات الرقابية ترى الواردات قبل مغادرتها",
    "Customs: every arriving import, ranked": "الجمارك: كل شحنة واردة، مرتّبة",
    "The pre-arrival desk: a reused invoice, a duty-free claim that fails, weights that disagree": "مكتب ما قبل الوصول: فاتورة مستخدمة من قبل، ومطالبة بالإعفاء لم تثبت، وأوزان غير متطابقة",
    "Industry authority: the plan, before arrival": "هيئة الصناعة: الخطة، قبل الوصول",
    "Port inspection set for a shipment still at sea": "معاينة في الميناء محدّدة لشحنة لا تزال في البحر",
    "Imports before they leave": "الواردات قبل مغادرتها",
    "Ranked by what needs attention, at each post": "مرتّبة حسب ما يستدعي الانتباه، في كل مركز جمركي",
    "Values and origin checked": "فحص القيم والمنشأ",
    "With the duty at stake on every file": "مع الرسوم المعرّضة للخطر في كل ملف",
    "The agencies plan ahead": "الجهات الرقابية تخطط مسبقًا",
    "Inspections and samples set before arrival": "المعاينة والعيّنات تُحدَّد قبل الوصول",
    "Verify any document": "التحقق من أي مستند",
    "By its number or the copy received": "برقمه أو بالنسخة المستلمة",
    "A monthly integrity brief": "تقرير النزاهة الشهري",
    "For the head of each post": "لرئيس كل مركز جمركي",
    "Nothing to integrate": "دون ربط تقني",
    "Every decision stays in their own systems": "يبقى كل قرار في أنظمتها",
    "Source: The Sila platform as it runs, on its sample files (15 Oct 2026); research 18 §3–§9; research 06; research 20 (the agency desks).":
        "المصدر: منصة صلة كما تعمل، على ملفاتها النموذجية (15 أكتوبر 2026)؛ البحث 18 §3–§9؛ البحث 06؛ البحث 20 (مكاتب الجهات الرقابية).",

    # 11 the weeks at sea
    "With Sila, the weeks at sea become working time": "مع صلة، تصبح أسابيع الإبحار وقتَ عمل",
    "At sea: customs and the agencies at work": "في البحر: الجمارك والجهات الرقابية تعمل",
    "Each party sends its own documents": "كل طرف يرسل مستنداته بنفسه",
    "Into one file, checked by rules as they come in.": "إلى ملف واحد، تفحصها القواعد فور وصولها.",
    "Errors go back to their sender": "الأخطاء تعود إلى مرسل المستند",
    "While the supplier can still fix them.": "والمورّد لا يزال قادرًا على تصحيحها.",
    "Bans and suspensions show first": "الحظر والإيقاف يظهران أولًا",
    "Goods Kuwait won't admit are flagged before loading, not after the voyage.": "يُنبَّه إلى البضائع التي لن تقبلها الكويت قبل الشحن، لا بعد الرحلة.",
    "At sea": "في البحر",
    "Customs ranks every file": "الجمارك ترتّب كل ملف",
    "Value and origin checked against the source documents.": "القيمة والمنشأ مفحوصان مقابل مستندات المصدر.",
    "Inspection and samples set and dated in their own systems; a warehouse release decided.":
        "تُحدَّد المعاينة والعيّنات ومواعيدها في أنظمتها، ويُبتّ في الإفراج إلى المستودع.",
    "What the plan needs comes from origin": "ما تتطلبه الخطة يأتي من بلد المنشأ",
    "A missing certificate or a pre-shipment inspection report, not fetched while the goods wait.": "شهادة ناقصة أو تقرير فحص ما قبل الشحن، لا يُستجلَب والبضاعة تنتظر.",
    "The declaration is prepared": "البيان الجمركي يُعَدّ",
    "From the checked data, ready to file.": "من البيانات المفحوصة، جاهزًا للتقديم.",
    "Ready to file": "جاهز للتقديم",
    "The declaration is ready on arrival, with the inspection already planned.": "البيان جاهز عند الوصول، والمعاينة مخطط لها مسبقًا.",
    "Problems fixed at sea": "المشكلات تُحلّ في البحر",
    "The goods leave the port on the plan made before arrival.": "تغادر البضاعة الميناء وفق الخطة الموضوعة قبل الوصول.",
    "In Egypt a file sent in good time gets the green line and immediate release; one sent hours before arrival loses it. Release fell from 16–29 days to 3–9, its single-window operator reported in WCO News.":
        "في مصر، يحصل الملف المرسل في الوقت المناسب على المسار الأخضر والإفراج الفوري، ويفقده الملف المرسل قبل الوصول بساعات. وانخفضت مدة الإفراج من 16–29 يومًا إلى 3–9 أيام، بحسب ما أفاد مشغّل النافذة الواحدة في WCO News.",
    "Source: PAFN Resolution 6/2023 (plan, samples, warehouse release, measures) and PAI's KUCAS route (research 20, 25); the agency and customs desks as deployed; Egypt: CargoX ACI help centre (note 04); WCO News 99 (2022).":
        "المصدر: قرار الهيئة العامة للغذاء والتغذية رقم 6/2023 (الخطة والعيّنات والإفراج إلى المستودع والإجراءات) ومسار KUCAS لدى الهيئة العامة للصناعة (البحث 20 و25)؛ مكاتب الجهات الرقابية والجمارك كما هي منشورة؛ مصر: مركز مساعدة CargoX لنظام ACI (المذكرة 04)؛ WCO News، العدد 99 (2022).",

    # 12 one ecosystem
    "One ecosystem: what one party sends, every party uses": "منظومة واحدة: ما يرسله طرف، يستخدمه كل طرف",
    "Sent once, by its source": "يُرسَل مرة واحدة، من مصدره",
    "Supplier abroad": "المورّد في الخارج",
    "Invoice, packing list, certificate of origin": "الفاتورة، قائمة التعبئة، شهادة المنشأ",
    "Forwarder or carrier": "وكيل الشحن أو الناقل",
    "Bill of lading or air waybill": "بوليصة الشحن البحري أو الجوي",
    "Certificate issuers": "جهات إصدار الشهادات",
    "Health, halal and conformity certificates": "الشهادات الصحية وشهادات الحلال والمطابقة",
    "Bank": "البنك",
    "The letter of credit": "الاعتماد المستندي",
    "Importer": "المستورد",
    "Licence, terms and the goods, from the tariff": "الترخيص والشروط والبضاعة، من التعرفة",
    "Used by every party that needs it": "يستخدمه كل طرف يحتاج إليه",
    "Customs broker": "المخلّص الجمركي",
    "The declaration sheet, ready before arrival": "ورقة البيان، جاهزة قبل الوصول",
    "Value and origin checked against the source": "القيمة والمنشأ مفحوصان مقابل المصدر",
    "The agencies": "الجهات الرقابية",
    "Their plan, from the certificates": "خطتها، من الشهادات",
    "The presentation, checked against the credit, for their own examination": "المستندات المقدَّمة، مطابَقةً مع الاعتماد، لتفحصها بنفسها",
    "One view of what is in and what is missing": "رؤية واحدة لما وصل وما ينقص",
    "One file": "ملف واحد",
    "Per shipment, checked as each document comes in; each party sees what its role needs": "لكل شحنة، يُفحص مع وصول كل مستند، ويرى كل طرف ما يحتاجه دوره",
    "One set of data": "مجموعة بيانات واحدة",
    "The broker's sheet, the bank's check and customs' review read the same data.": "ورقة المخلّص وفحص البنك ومراجعة الجمارك تقرأ البيانات نفسها.",
    "Fixed once, at the source": "يُصحَّح مرة واحدة، لدى المصدر",
    "A correction comes from its sender, and every party works from it.": "يأتي التصحيح من مرسل المستند، ويعمل به كل طرف.",
    "Each party adds to the others": "كل طرف يضيف إلى الآخرين",
    "Every party that joins a file makes it more complete for the rest.": "كل طرف ينضم إلى الملف يجعله أكثر اكتمالًا للبقية.",
    "Source: The Sila platform as deployed: request links, release on consent and automatic distribution, the checks, the declaration sheet and the bank presentation (docs/build/STATUS.md; research 22).":
        "المصدر: منصة صلة كما هي منشورة: روابط الطلب، والإرسال بموافقة المستورد والتوزيع التلقائي، والفحوصات، وورقة البيان، وتقديم المستندات إلى البنك (docs/build/STATUS.md؛ البحث 22).",

    # 13 go-to-market
    "Brokers bring the files; the files bring everyone else": "المخلّصون يجلبون الملفات، والملفات تجلب الجميع",
    "Brokers use the free Desk": "المخلّصون يستخدمون المكتب المجاني",
    "Customs backs Sila; more files follow": "الجمارك تدعم صلة، فتتبعها ملفات أكثر",
    "Their clients' files open on Sila": "ملفات عملائهم تُفتح على صلة",
    "Customs and agencies see files early": "الجمارك والجهات الرقابية ترى الملفات مبكرًا",
    "Suppliers, agents and banks join by link": "المورّدون والوكلاء والبنوك ينضمون برابط",
    "More files": "ملفات أكثر",
    "each one leaves verified data": "كلٌّ منها يترك بيانات موثّقة",
    "Brokers are the way in": "المخلّصون هم المدخل",
    "Licensed brokers file the import declarations. The Desk is free, so brokers can adopt it without anyone else changing anything.":
        "يقدّم المخلّصون المرخّصون بيانات الاستيراد. والمكتب مجاني، فيمكنهم البدء باستخدامه دون أن يغيّر أحد غيرهم شيئًا.",
    "Each file brings its parties": "كل ملف يجلب أطرافه",
    "Suppliers, forwarders, shipping agents and banks join through a link on the files they are part of.":
        "ينضم المورّدون ووكلاء الشحن والوكلاء الملاحيون والبنوك عبر رابط في الملفات التي هم أطراف فيها.",
    "Customs sees the value": "الجمارك ترى القيمة",
    "Files reach customs and the agencies before the goods leave; that value is the case for the mandate.":
        "تصل الملفات إلى الجمارك والجهات الرقابية قبل مغادرة البضاعة، وهذه القيمة هي حجّة الإلزام.",
    "Then Sila declares itself": "ثم تقدّم صلة البيان بنفسها",
    "Once Sila is the only channel and may declare, it files the declarations, and the brokers' fees come to Sila.":
        "متى أصبحت صلة القناة الوحيدة وسُمح لها بتقديم البيان، قدّمت البيانات الجمركية بنفسها، وصارت أتعاب المخلّصين إليها.",
    "Source: research 05 §2 (the start), §5 (brokers as distribution); research 09 §4.2 (adoption).":
        "المصدر: البحث 05 §2 (البداية)، و§5 (المخلّصون قناةً للانتشار)؛ البحث 09 §4.2 (الانتشار).",

    # 14 four steps
    "Four steps to Kuwait's customs system": "أربع خطوات نحو نظام الكويت الجمركي",
    "From launch": "منذ الإطلاق",
    "Everyone in Kuwait uses Sila free, so it is adopted quickly: importers, brokers, banks, customs and the agencies.":
        "يستخدم الجميع في الكويت صلة مجانًا، فينتشر استخدامها بسرعة: المستوردون والمخلّصون والبنوك والجمارك والجهات الرقابية.",
    "Needs": "المتطلبات",
    "Brokers on Sila and a customs pilot": "مخلّصون على صلة وتجربة مع الجمارك",
    "Earns": "العائد",
    "Nothing: free by design, for quick adoption": "لا شيء: مجانية عن قصد، لتسريع الانتشار",
    "Mandate": "الإلزام",
    "A customs instruction makes Sila the only pre-arrival channel for imports, as CargoX is in Egypt; Instruction 24/2026 is the precedent.":
        "تعليمات جمركية تجعل صلة القناة الوحيدة للتقديم المسبق للواردات، كما هي CargoX في مصر؛ والتعليمات رقم 24/2026 سابقة لذلك.",
    "Proven value to customs and the agencies": "قيمة مُثبتة للجمارك والجهات الرقابية",
    "A filing fee on every import, paid by the foreign exporter; in full from 2028": "رسم تقديم على كل شحنة واردة يدفعه المصدّر الأجنبي، كاملًا من 2028",
    "Brokerage optional": "المخلّص اختياري",
    "Sila files declarations itself; importers no longer need a broker.": "تقدّم صلة البيانات الجمركية بنفسها، فلا يعود المستورد بحاجة إلى مخلّص.",
    "A customs rule letting Sila declare; today only licensed brokers may": "قاعدة جمركية تسمح لصلة بتقديم البيان، إذ لا يحق ذلك اليوم إلا للمخلّصين المرخّصين",
    "The declaration fees brokers earn today": "رسوم البيانات التي يتقاضاها المخلّصون اليوم",
    "The 2030 decision": "قرار 2030",
    "The customs system": "النظام الجمركي",
    "Sila builds it and runs it beside MicroClear; at the 2030 decision, Kuwait contracts Sila for it as the state's own.":
        "تبنيه صلة وتشغّله إلى جانب MicroClear، وفي قرار 2030 تتعاقد الكويت مع صلة عليه نظامًا مملوكًا للدولة.",
    "Winning the 2030 decision": "الفوز بقرار 2030",
    "A state contract for the system: an estimated KD 5m a year of profit from running it": "عقد حكومي للنظام: ربح تقديري قدره 5 ملايين د.ك سنويًا من تشغيله",
    "government technology contracts, built from the same platform": "عقود تقنية حكومية، مبنية من المنصة نفسها",
    "Source: research 05 §3 (stages), research 18 §4 (what customs gets, by level); note 13 §6.1 (pre-arrival duties come from KGAC instructions, like 24/2026); note 14 §1.3 (declarations by licensed brokers only; KGAC FAQ).":
        "المصدر: البحث 05 §3 (المراحل)، والبحث 18 §4 (ما تحصل عليه الجمارك، حسب المستوى)؛ المذكرة 13 §6.1 (التزامات ما قبل الوصول تصدر بتعليمات من الإدارة العامة للجمارك، مثل 24/2026)؛ المذكرة 14 §1.3 (البيانات من المخلّصين المرخّصين فقط؛ الأسئلة الشائعة للإدارة العامة للجمارك).",

    # 15 government technology contracts
    "Imports root Sila across government; any contract can follow": "الواردات تمدّ جذور صلة في أنحاء الحكومة، ويمكن أن يتبعها أي عقد",
    "Food": "الغذاء",
    "Industry": "الصناعة",
    "Health": "الصحة",
    "Commerce": "التجارة",
    "Agriculture": "الزراعة",
    "Interior": "الداخلية",
    "Environment": "البيئة",
    "and 9 more": "و9 جهات أخرى",
    "Through every import": "عبر كل شحنة واردة",
    "Customs and the 16 authorities that approve imports": "الجمارك و16 جهة حكومية تُجيز الواردات",
    "Licences and permits": "التراخيص والتصاريح",
    "Inspections and labs": "التفتيش والمختبرات",
    "Registries": "السجلات الرسمية",
    "Signed records": "السجلات الموقّعة",
    "Tenders": "المناقصات",
    "E-services": "الخدمات الإلكترونية",
    "Into their own systems": "إلى أنظمتها الخاصة",
    "What each one runs beyond imports": "ما تشغّله كل جهة إلى جانب الواردات",
    "Justice": "العدل",
    "Municipality": "البلدية",
    "Labour": "القوى العاملة",
    "Finance": "المالية",
    "Education": "التربية",
    "The GCC next door": "دول الخليج المجاورة",
    "Further": "وما بعدها",
    "Then every ministry, and other governments": "ثم كل وزارة، وحكومات أخرى",
    "Each body brings the ones it works with": "كل جهة تجلب الجهات التي تتعامل معها",
    "How a root becomes a contract": "كيف يصبح الجذر عقدًا",
    "In free, through every import": "دخول مجاني، عبر كل شحنة واردة",
    "Customs and the authorities see their shipments before arrival, at no cost to them.": "ترى الجمارك والجهات شحناتها قبل الوصول، دون أي تكلفة عليها.",
    "Rooted in their daily work": "متجذّرة في عملها اليومي",
    "Their officers, rules and records run on Sila, hosted and audited to government grade.": "يعمل موظفوها وقواعدها وسجلاتها على صلة، باستضافة وتدقيق بمستوى حكومي.",
    "Present before any tender": "حاضرة قبل أي مناقصة",
    "Sila knows each body's work and people, and runs a working reference inside government.": "تعرف صلة عمل كل جهة وموظفيها، وتشغّل مرجعًا عاملًا داخل الحكومة.",
    "Their next system is Sila's": "نظامها التالي من صلة",
    "Licences, inspections, registries, e-services: built from what already runs there.": "التراخيص والتفتيش والسجلات والخدمات الإلكترونية: تُبنى مما يعمل هناك بالفعل.",
    "The roots keep spreading": "الجذور تواصل الامتداد",
    "Each body brings the bodies it works with, in Kuwait and next door.": "كل جهة تجلب الجهات التي تتعامل معها، في الكويت وفي الجوار.",
    "Each award pays to build, then to run, for years.": "كل ترسية تموّل البناء، ثم التشغيل لسنوات.",
    "Source: Kuwait's tariff: the authorities that approve imports (research 25, the regulatory corpus); Cabinet Resolution 73/2015 (the single window); the Sila platform as deployed (docs/build/STATUS.md; research 22).":
        "المصدر: التعرفة الجمركية للكويت: الجهات التي تُجيز الواردات (البحث 25، المدوّنة التنظيمية)؛ قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ منصة صلة كما هي منشورة (docs/build/STATUS.md؛ البحث 22).",

    # 16 the 2030 decision
    "In 2030 the customs contract ends, with no successor chosen": "في 2030 ينتهي عقد النظام الجمركي، دون اختيار نظام يخلفه",
    "GCS signs a 25-year contract to build and run MicroClear": "GCS توقّع عقدًا لمدة 25 عامًا لبناء MicroClear وتشغيله",
    "The court orders customs to pay GCS KD 64.5m; still unpaid": "المحكمة تُلزم الجمارك بدفع 64.5 مليون د.ك لشركة GCS، ولم تُدفع بعد",
    "The contract ends; the system passes to customs": "ينتهي العقد، وينتقل النظام إلى الجمارك",
    "How customs runs today": "كيف تعمل الجمارك اليوم",
    "GCS, a private company, built MicroClear and runs it under a 25-year build-operate-transfer contract, paid by fees on traders. When the contract ends, the system becomes the state's.":
        "بنت شركة GCS الخاصة نظام MicroClear، وتشغّله بعقد بناء وتشغيل ونقل ملكية مدته 25 عامًا، تموّله رسوم يدفعها التجار. وعند انتهاء العقد، يصبح النظام ملكًا للدولة.",
    "Customs and GCS are in court": "الجمارك وGCS أمام القضاء",
    "In 2022 Kuwait's highest court ordered customs to pay GCS KD 64.5m for its failures under the contract, including a guarantee customs cashed in 2007. It was still unpaid at the end of 2025, and other claims run both ways.":
        "في 2022 ألزمت أعلى محكمة في الكويت الجمارك بدفع 64.5 مليون د.ك لشركة GCS عن إخلالها بالعقد، بما في ذلك كفالة سيّلتها الجمارك في 2007. ولم يُدفع المبلغ حتى نهاية 2025، وثمة مطالبات أخرى متبادلة بين الطرفين.",
    "No successor chosen": "لم يُختر نظام يخلفه",
    "No tender has been issued, and tenders take years. The neighbours each built a national single window: Saudi Arabia's FASAH, Bahrain's OFOQ, Abu Dhabi's ATLP.":
        "لم تُطرح أي مناقصة، والمناقصات تستغرق سنوات. وقد بنت كل دولة مجاورة نافذتها الوطنية الواحدة: «فسح» في السعودية، و«أفق» في البحرين، وATLP في أبوظبي.",
    "The decision is open, and this is what Sila brings to it": "القرار لم يُحسم بعد، وهذا ما تقدّمه صلة له",
    "The trade on Sila": "التجارة على صلة",
    "Every import's parties and documents, in one place": "أطراف كل شحنة واردة ومستنداتها، في مكان واحد",
    "Customs and the agencies working in it": "الجمارك والجهات الرقابية تعمل فيها",
    "At every post, before the goods leave": "في كل مركز جمركي، قبل مغادرة البضاعة",
    "Data ready for a customs core": "بيانات جاهزة لنظام جمركي أساسي",
    "Laid out on the WCO Data Model": "منظَّمة وفق نموذج بيانات منظمة الجمارك العالمية",
    "Built to government grade": "مبنية بمستوى حكومي",
    "Audit, security controls and Arabic first, for a Kuwaiti host": "التدقيق وضوابط الأمن والعربية أولًا، لاستضافة كويتية",
    "Source: GCS's parent's annual report 2025 (Makhazen, formerly Agility; note 15: Court of Cassation, 11 May 2022; KD 58.9m compensation and KD 5.6m of the encashed guarantee); research 09 §6.1; note 14 §1.1; Elm prospectus (FASAH); Bahrain OFOQ; ATLP.":
        "المصدر: التقرير السنوي 2025 للشركة الأم لشركة GCS (مخازن، أجيليتي سابقًا؛ المذكرة 15: محكمة التمييز، 11 مايو 2022؛ تعويض بقيمة 58.9 مليون د.ك و5.6 مليون د.ك من الكفالة المُسيَّلة)؛ البحث 09 §6.1؛ المذكرة 14 §1.1؛ نشرة إصدار شركة علم («فسح»)؛ «أفق» في البحرين؛ ATLP.",

    # 17 the transition
    "Kuwait gains its own customs system, its fees and more duty": "الكويت تكسب نظامًا جمركيًا تملكه، ورسومه، وتحصيلًا جمركيًا أكبر",
    "It keeps the fees": "تحتفظ بالرسوم",
    "The fees traders pay for the customs system become public revenue.": "الرسوم التي يدفعها التجار مقابل النظام الجمركي تصبح إيرادًا عامًا.",
    "Today: the operator collects them; customs has kept 5% of the handling fees since 2015": "اليوم: يحصّلها المشغّل، وللجمارك 5% من رسوم المناولة منذ 2015",
    "It collects more duty": "تحصّل رسومًا جمركية أكثر",
    "Values and origin checked against source documents before arrival. In Egypt, its single-window operator reported revenue up 13%.":
        "تُفحص القيم والمنشأ مقابل مستندات المصدر قبل الوصول. وفي مصر، أفاد مشغّل النافذة الواحدة بارتفاع الإيرادات 13%.",
    "Today: duty assessed on scans nobody verified, after landing": "اليوم: تُقدَّر الرسوم على نسخ ممسوحة لم يتحقق منها أحد، بعد الوصول",
    "It owns its system and data": "تملك نظامها وبياناتها",
    "Built for Kuwait on the WCO Data Model, and the state's from the first day.": "مبني للكويت وفق نموذج بيانات منظمة الجمارك العالمية، ومملوك للدولة من اليوم الأول.",
    "Today: a private operator's system under a 25-year contract": "اليوم: نظام لمشغّل خاص بعقد مدته 25 عامًا",
    "It pays only for a proven system": "لا تدفع إلا مقابل نظام مُثبت",
    "Sila builds the system and proves it beside MicroClear; the state contracts for it once customs accepts it.":
        "تبني صلة النظام وتُثبت كفاءته إلى جانب MicroClear، ولا تتعاقد الدولة عليه إلا بعد أن تقبله الجمارك.",
    "Today: a 25-year concession paid for by traders' fees": "اليوم: امتياز لمدة 25 عامًا تموّله رسوم التجار",
    "It works on clear terms": "تعمل بشروط واضحة",
    "A service contract with set terms the state can renew or end.": "عقد خدمة بشروط محدّدة، للدولة أن تجدّده أو تنهيه.",
    "Today: customs and GCS in court both ways; KD 64.5m ordered against customs in 2022": "اليوم: نزاعات قضائية متبادلة بين الجمارك وGCS، وحُكم على الجمارك بدفع 64.5 مليون د.ك في 2022",
    "It has no gap in 2030": "لا فجوة في 2030",
    "A successor already running when MicroClear's contract ends.": "نظام بديل يعمل فعلًا حين ينتهي عقد MicroClear.",
    "Today: no successor tendered, and tenders take years": "اليوم: لم تُطرح مناقصة لنظام بديل، والمناقصات تستغرق سنوات",
    "How the transition runs": "كيف يجري الانتقال",
    "From 2027": "من 2027",
    "Every import's documents and data on Sila before arrival": "مستندات كل شحنة واردة وبياناتها على صلة قبل الوصول",
    "Side by side": "جنبًا إلى جنب",
    "Sila's system runs beside MicroClear until customs accepts it": "يعمل نظام صلة إلى جانب MicroClear حتى تقبله الجمارك",
    "Kuwait contracts Sila for the system, as the state's own": "تتعاقد الكويت مع صلة على النظام، نظامًا مملوكًا للدولة",
    "Handover": "التسليم",
    "The state's system takes over, and its fees stay with the state": "يتولى نظام الدولة العمل، وتبقى رسومه للدولة",
    "Source: GCS's parent's annual report 2025 (Makhazen: the KD 64.5m award, note 15); Kuwait Times, 7 Dec 2015 (customs' 5% of handling fees); Egypt: WCO News 99 (2022); GCS, 2019 (the 2005 contract).":
        "المصدر: التقرير السنوي 2025 للشركة الأم لشركة GCS (مخازن: حكم بقيمة 64.5 مليون د.ك، المذكرة 15)؛ Kuwait Times، 7 ديسمبر 2015 (نسبة 5% للجمارك من رسوم المناولة)؛ مصر: WCO News، العدد 99 (2022)؛ GCS، 2019 (عقد 2005).",

    # 18 competition
    "Where Sila competes, and why it starts ahead": "أين تنافس صلة، ولماذا تبدأ متقدّمة",
    "Who else, and what they have": "من غيرها، وما لديهم",
    "Why Sila starts ahead": "لماذا تبدأ صلة متقدّمة",
    "For the mandate, 2027": "المنافسة على الإلزام، 2027",
    "CargoX": "CargoX",
    "The mandated channel in Egypt since 2021; certified in the UAE in 2025": "القناة الإلزامية في مصر منذ 2021، ومعتمدة في الإمارات في 2025",
    "Already in use when the mandate comes, with every party to the shipment and a working desk for officers and agencies":
        "مستخدمة فعلًا حين يأتي الإلزام، مع كل أطراف الشحنة ومكتب عامل للموظفين والجهات الرقابية",
    "AD Ports' Maqta Gateway": "بوابة المقطع التابعة لمجموعة موانئ أبوظبي",
    "A UAE–Kuwait pre-arrival corridor under a 2022 MoU with customs": "ممر للتقديم المسبق بين الإمارات والكويت بموجب مذكرة تفاهم مع الجمارك في 2022",
    "One corridor; Sila covers every origin and every mode": "ممر واحد، بينما تغطي صلة كل المناشئ وكل وسائل النقل",
    "For the customs system, 2030": "المنافسة على النظام الجمركي، 2030",
    "GCS and ICS: MicroClear": "GCS وICS: نظام MicroClear",
    "Kuwait's customs system: GCS runs it on ICS's software": "النظام الجمركي للكويت: تشغّله GCS على برمجيات ICS",
    "Brokers file in it from Sila's checked sheet; by 2030 the trade, officers and agencies already work on Sila":
        "يقدّم المخلّصون البيانات فيه من ورقة صلة المفحوصة، وبحلول 2030 يكون التجار والموظفون والجهات الرقابية يعملون على صلة",
    "Webb Fontaine, CrimsonLogic, Korea's UNIPASS": "Webb Fontaine وCrimsonLogic وUNIPASS الكوري",
    "Single windows for other states, such as Bahrain, Oman and Ghana": "نوافذ واحدة لدول أخرى، مثل البحرين وعُمان وغانا",
    "They bring software to install; Sila brings the trade already on it": "تجلب برمجيات للتثبيت، وتجلب صلة التجارة العاملة عليها فعلًا",
    "Connected, not rivals:": "ربطٌ لا منافسة:",
    "the GCC data links carry data on trade between GCC states; forwarders keep their own systems (CargoWise) and banks their own checks (Komgo).":
        "تنقل روابط البيانات الخليجية بيانات التجارة بين دول المجلس، ويحتفظ وكلاء الشحن بأنظمتهم (CargoWise) والبنوك بفحوصاتها (Komgo).",
    "Source: research 09 §8.3; research 18 §2–3 (what CargoX gives governments); note 14 §1–2, §6–7 (Kuwait landscape: MicroClear, Maqta Gateway, the GCC links).":
        "المصدر: البحث 09 §8.3؛ البحث 18 §2–3 (ما تقدّمه CargoX للحكومات)؛ المذكرة 14 §1–2 و§6–7 (المشهد في الكويت: MicroClear وبوابة المقطع والروابط الخليجية).",

    # 19 pricing
    "Free until mandatory, then pricing power at every step": "مجانية حتى الإلزام، ثم قوة تسعير في كل خطوة",
    "Until the mandate": "حتى الإلزام",
    "Free": "مجانية",
    "Free for everyone in Kuwait: importers, brokers, banks, customs and the agencies": "مجانية للجميع في الكويت: المستوردون والمخلّصون والبنوك والجمارك والجهات الرقابية",
    "Free on purpose, so it is adopted quickly": "مجانية عن قصد، فينتشر استخدامها بسرعة",
    "The costs it cuts": "التكاليف التي تخفّضها",
    "Bank discrepancy: KD 30 a presentation": "عدم المطابقة لدى البنك: 30 د.ك عن كل تقديم",
    "Demurrage: KD 10–20 a box a day": "رسوم التأخير: 10–20 د.ك للحاوية يوميًا",
    "Documents fixed after the goods land": "تصحيح المستندات بعد وصول البضاعة",
    "Mandatory": "إلزامية",
    "A filing fee on every import": "رسم تقديم على كل شحنة واردة",
    "Pricing power: every import pays, at a fee agreed with the state": "قوة تسعير: كل شحنة واردة تدفع، برسم متفق عليه مع الدولة",
    "Who pays": "من يدفع",
    "The foreign exporter, as in Egypt": "المصدّر الأجنبي، كما في مصر",
    "Rising through 2027 to the full fee from 2028": "يرتفع خلال 2027 ليبلغ الرسم كاملًا من 2028",
    "Sila declares": "صلة تقدّم البيان",
    "A declaration fee in place of the broker's": "رسم بيان بدل أتعاب المخلّص",
    "At or below today's lowest broker fees": "عند أدنى أتعاب المخلّصين اليوم أو دونها",
    "The importer, who no longer needs a broker": "المستورد، الذي لم يعد بحاجة إلى مخلّص",
    "Brokers today: KD 30–100 by sea, KD 15–50 otherwise": "المخلّصون اليوم: 30–100 د.ك بحرًا، و15–50 د.ك لغير ذلك",
    "Pricing power": "قوة التسعير",
    "Source: Charges today: Maersk Kuwait import tariff, RCL and Emirates Line local charges, NBK fee structure. Egypt: CargoX (R1 §2). Broker fees: research 09 §2.3, §3.":
        "المصدر: الرسوم الحالية: تعرفة الاستيراد لدى Maersk في الكويت، والرسوم المحلية لدى RCL وEmirates Line، وجدول رسوم بنك الكويت الوطني. مصر: CargoX (R1 §2). أتعاب المخلّصين: البحث 09 §2.3 و§3.",

    # 20 Egypt
    "Egypt shows what a mandate is worth": "مصر تُظهر قيمة الإلزام",
    "Oct 2021": "أكتوبر 2021",
    "Pre-arrival filing made mandatory": "التقديم المسبق يصبح إلزاميًا",
    "By sea; by air since 1 Jan 2026": "بحرًا، وجوًا منذ 1 يناير 2026",
    "≈ 425k": "≈ 425 ألف",
    "Paid sea filings a year": "تقديم بحري مدفوع سنويًا",
    "Estimated from CargoX's accounts": "تقدير من حسابات CargoX",
    "USD 31–35": "31–35 دولارًا",
    "CargoX's share per filing": "حصة CargoX من كل تقديم",
    "Of USD 160–175 paid per filing": "من 160–175 دولارًا تُدفع عن كل تقديم",
    "Days to release": "مدة الإفراج بالأيام",
    "Reported in WCO News, with revenue up 13%": "وفق WCO News، مع ارتفاع الإيرادات 13%",
    "Egypt and Kuwait, like for like": "مصر والكويت، على الأساس نفسه",
    "Egypt, by sea: paid filings a year": "مصر، بحرًا: التقديمات المدفوعة سنويًا",
    "Kuwait, by sea: import files a year": "الكويت، بحرًا: ملفات الاستيراد سنويًا",
    "Kuwait, every mode: import files a year": "الكويت، كل وسائل النقل: ملفات الاستيراد سنويًا",
    "Sea": "بحرًا",
    "Air": "جوًا",
    "Land": "برًا",
    "By sea Kuwait is under half of Egypt, as its imports are: USD 38bn against USD 95bn in 2024. Egypt's channel began with sea and added air in 2026.":
        "بحرًا، تقل الكويت عن نصف مصر، وكذلك وارداتها: 38 مليار دولار مقابل 95 مليار دولار في 2024. وقد بدأت القناة المصرية بالشحن البحري وأضافت الجوي في 2026.",
    "What made Egypt work": "ما الذي أنجح التجربة المصرية",
    "The law. Customs Law 207 requires the foreign exporter to send its documents through an approved channel before the goods leave, against a reference the national single window issues.":
        "القانون. يُلزم قانون الجمارك رقم 207 المصدّرَ الأجنبي بإرسال مستنداته عبر قناة معتمدة قبل مغادرة البضاعة، مقابل رقم مرجعي تصدره النافذة الوطنية الواحدة.",
    "CargoX connected to NAFEZA, the state's single window, and became the channel every exporter uses.":
        "ارتبطت CargoX بمنصة «نافذة»، النافذة الواحدة للدولة، فأصبحت القناة التي يستخدمها كل مصدّر.",
    "The state sets the fee and the foreign exporter pays it; CargoX keeps about a fifth.": "تحدد الدولة الرسم ويدفعه المصدّر الأجنبي، وتحتفظ CargoX بنحو الخُمس.",
    "Sila goes further: the checks, the officers' desk and every party to the shipment, not only the channel.":
        "وتذهب صلة أبعد: الفحوصات، ومكتب الموظفين، وكل أطراف الشحنة، لا القناة وحدها.",
    "Source: CargoX ACI and governments pages, price list, help centre (note 04 §4); WCO News 99 (2022); imports: UN Comtrade 2024; Kuwait files by mode: research 09 §2.2; CargoX and MTS (NAFEZA), ELA award 2023; AEB 2024; research 01 §9, 18 §2, 09 §1 and §6.2.":
        "المصدر: صفحات CargoX عن ACI والحكومات، وقائمة الأسعار، ومركز المساعدة (المذكرة 04 §4)؛ WCO News، العدد 99 (2022)؛ الواردات: UN Comtrade 2024؛ ملفات الكويت حسب وسيلة النقل: البحث 09 §2.2؛ CargoX وMTS («نافذة»)، جائزة ELA 2023؛ AEB 2024؛ البحث 01 §9، و18 §2، و09 §1 و§6.2.",

    # 21 revenue streams
    "Four revenue streams, each opened by a step of the plan": "أربعة مصادر للإيرادات، تفتح كلًّا منها خطوةٌ من الخطة",
    "Stream and who pays": "مصدر الإيراد ومن يدفع",
    "Opened by": "الخطوة التي تفتحه",
    "What it is worth": "قيمته",
    "Filing fee": "رسم التقديم",
    "Foreign exporters, on every import filed through Sila": "المصدّرون الأجانب، عن كل شحنة واردة تُقدَّم عبر صلة",
    "2027; in full from 2028": "2027، وكاملًا من 2028",
    "At CargoX's take in Egypt": "بنسبة ما تتقاضاه CargoX في مصر",
    "Declaration fees": "رسوم البيانات الجمركية",
    "Importers, in place of a broker's fee": "المستوردون، بدل أتعاب المخلّص",
    "What brokers earn today, estimated": "ما يجنيه المخلّصون اليوم، تقديرًا",
    "Customs system contract": "عقد النظام الجمركي",
    "The state, under a contract for its own system; the national fees stay with the state": "الدولة، بعقد لنظامها الخاص، وتبقى الرسوم الوطنية للدولة",
    "A separate product": "منتج مستقل",
    "An estimated KD 5m a year of profit from running it": "ربح تقديري قدره 5 ملايين د.ك سنويًا من تشغيله",
    "Other government contracts": "عقود حكومية أخرى",
    "Any government system, from customs outward": "أي نظام حكومي، انطلاقًا من الجمارك",
    "In parallel": "بالتوازي",
    "Not forecast: priced by each contract": "لا تقدير لها: يُسعَّر كل عقد على حدة",
    "Free in Kuwait, for quick adoption:": "مجانية في الكويت لتسريع الانتشار:",
    "importers, brokers, banks, customs and the agencies pay nothing.": "لا يدفع المستوردون والمخلّصون والبنوك والجمارك والجهات الرقابية شيئًا.",
    "Not Sila's money": "أموال ليست لصلة",
    "Delivery orders, port and terminal charges and demurrage belong to shipping agents, terminals and carriers. Sila carries their documents and earns none of those fees.":
        "أذونات التسليم ورسوم الموانئ والمحطات ورسوم التأخير تعود إلى الوكلاء الملاحيين والمحطات والناقلين. تنقل صلة مستنداتهم ولا تجني شيئًا من تلك الرسوم.",
    "Source: research 09 §2.3: broker fees (215k sea declarations at KD 30–100, 442k others at KD 15–50); CargoX take: R1 §2.":
        "المصدر: البحث 09 §2.3: أتعاب المخلّصين (215 ألف بيان بحري بأتعاب 30–100 د.ك، و442 ألف بيان آخر بأتعاب 15–50 د.ك)؛ حصة CargoX: R1 §2.",

    # 22 modelled revenue
    "Modelled revenue: about KD 18m a year by 2035 on the plan": "الإيرادات وفق النموذج: نحو 18 مليون د.ك سنويًا بحلول 2035 وفق الخطة",
    "The plan, KD m a year": "الخطة، مليون د.ك سنويًا",
    "The plan": "الخطة",
    "Customs system": "النظام الجمركي",
    "Profit on running it, from 2031": "ربح تشغيله، من 2031",
    "Declarations": "البيانات الجمركية",
    "Sila declares, 2027": "صلة تقدّم البيان، 2027",
    "The mandate, 2027; in full from 2028": "الإلزام، 2027، وكاملًا من 2028",
    "Other paths: 2035 · 2027–35": "مسارات أخرى: 2035 · 2027–2035",
    "Mandate in 2030": "الإلزام في 2030",
    "The same steps, three years later": "الخطوات نفسها، بعد ثلاث سنوات",
    "Accredited, no mandate": "اعتماد بلا إلزام",
    "Customs accredits Sila; importers pay for a fast lane": "تعتمد الجمارك صلة، ويدفع المستوردون مقابل مسار سريع",
    "A customs pilot": "تجربة مع الجمارك",
    "A pilot and a paid fast lane on its lanes": "تجربة، ومسار سريع مدفوع على الخطوط المشمولة بها",
    "No government decision": "لا قرار حكومي",
    "Sila stays free, so it earns nothing": "تبقى صلة مجانية، فلا تجني شيئًا",
    "Revenue before costs, except the customs system, shown as Sila's profit on running it.": "الإيرادات قبل التكاليف، باستثناء النظام الجمركي الذي يظهر ربحًا لصلة من تشغيله.",
    # the bold labels of the note keep their words on one line
    "Free in Kuwait:": "مجانية في الكويت:",
    "no fees on importers, brokers, banks, customs or the agencies, for quick adoption.": "لا رسوم على المستوردين أو المخلّصين أو البنوك أو الجمارك أو الجهات الرقابية، لتسريع الانتشار.",
    "Filing fee:": "رسم التقديم:",
    "rises through 2027 and is charged in full from 2028.": "يرتفع خلال 2027 ويُستوفى كاملًا من 2028.",
    "Declarations:": "البيانات الجمركية:",
    "5% of all declarations in 2027, rising to half by 2032, at today's lowest broker fees (KD 30 by sea, KD 15 otherwise), filed automatically from the checked sheet.":
        "5% من جميع البيانات في 2027، ترتفع إلى النصف بحلول 2032، بأدنى أتعاب المخلّصين اليوم (30 د.ك بحرًا، و15 د.ك لغير ذلك)، وتُقدَّم آليًا من الورقة المفحوصة.",
    "Customs system:": "النظام الجمركي:",
    "an estimated KD 5m a year from 2031; fixed payments, such as for the build, are not included.": "ربح تقديري قدره 5 ملايين د.ك سنويًا من 2031، دون احتساب المدفوعات الثابتة، كمقابل البناء.",
    "Not included:": "غير مشمول:",
    "the other government contracts.": "العقود الحكومية الأخرى.",
    "Source: Model: research/models/kuwait-financials/plan.py (the mandate at CargoX's take and Sila declaring, both from 2027); research 09 §2.3. Nominal; KD 1 = USD 3.25.":
        "المصدر: النموذج: research/models/kuwait-financials/plan.py (الإلزام بنسبة ما تتقاضاه CargoX، وتقديم صلة للبيانات، وكلاهما من 2027)؛ البحث 09 §2.3. بالقيم الاسمية؛ 1 د.ك = 3.25 دولار.",

    # 23 roadmap
    "Roadmap: from launch to the 2030 customs decision": "خارطة الطريق: من الإطلاق إلى قرار 2030 الجمركي",
    "First month": "الشهر الأول",
    "2028–29": "2028–2029",
    "Brokers and traders": "المخلّصون والتجار",
    "10+ brokerages on Sila": "أكثر من 10 مكاتب تخليص على صلة",
    "Their clients' imports on Sila, then every import by mandate; Sila declares directly: brokerage optional":
        "واردات عملائهم على صلة، ثم كل الواردات بالإلزام، وصلة تقدّم البيانات مباشرة: المخلّص اختياري",
    "Sila declares a growing share: a quarter of all declarations by 2029": "حصة متنامية تقدّمها صلة: ربع جميع البيانات بحلول 2029",
    "Over a third of all declarations filed by Sila": "أكثر من ثلث جميع البيانات تقدّمها صلة",
    "Customs and agencies": "الجمارك والجهات الرقابية",
    "A limited pilot with customs": "تجربة محدودة مع الجمارك",
    "The approving agencies on Sila; a customs instruction makes Sila mandatory and lets it declare":
        "الجهات الرقابية على صلة، وتعليمات جمركية تجعل صلة إلزامية وتسمح لها بتقديم البيان",
    "Customs and the agencies see every import before it arrives": "الجمارك والجهات الرقابية ترى كل شحنة واردة قبل وصولها",
    "Kuwait chooses its next customs system, already proven": "الكويت تختار نظامها الجمركي التالي، وقد أثبت كفاءته",
    "Government contracts": "العقود الحكومية",
    "Start securing government contracts": "البدء في الفوز بعقود حكومية",
    "First contracts around customs and the agencies": "أولى العقود حول الجمارك والجهات الرقابية",
    "Pre-arrival analytics, agency systems and systems for authorities beyond trade": "تحليلات ما قبل الوصول، وأنظمة الجهات الرقابية، وأنظمة لجهات خارج نطاق التجارة",
    "The customs system: run for the state under its own contract": "النظام الجمركي: تشغيله للدولة بعقد خاص به",
    "Product": "المنتج",
    "Live: documents, checks, the customs and agency desks": "قيد التشغيل: المستندات، والفحوصات، ومكاتب الجمارك والجهات الرقابية",
    "The customs data link and uploads read in Kuwait; filing at national scale; direct declarations":
        "الربط بالبيانات الجمركية، وقراءة المستندات المرفوعة داخل الكويت؛ التقديم على نطاق وطني؛ تقديم البيانات مباشرة",
    "Declarations filed automatically; Kuwait's customs system run beside MicroClear": "تقديم البيانات آليًا؛ وتشغيل النظام الجمركي للكويت إلى جانب MicroClear",
    "The customs system handed to the state, run by Sila": "تسليم النظام الجمركي للدولة، وتشغيله بواسطة صلة",
    "To secure": "المطلوب إنجازه",
    "Ten brokerages declaring their clients' live files from Sila": "عشرة مكاتب تخليص تقدّم بيانات ملفات عملائها الفعلية من صلة",
    "The largest brokerages and their importers on Sila before the mandate": "كبرى مكاتب التخليص ومستوردوها على صلة قبل الإلزام",
    "Importers moving their declarations from brokers to Sila": "مستوردون ينقلون تقديم بياناتهم من المخلّصين إلى صلة",
    "Brokers kept as partners, filing the rest of the declarations through Sila": "المخلّصون شركاء، يقدّمون بقية البيانات عبر صلة",
    "Customs' written agreement to a pilot at one post, its officers on the desk": "موافقة الجمارك المكتوبة على تجربة في مركز واحد، يعمل موظفوه على مكتب الجمارك في صلة",
    "The customs instruction for the mandate, and the rule letting Sila declare": "التعليمات الجمركية بالإلزام، والقاعدة التي تسمح لصلة بتقديم البيان",
    "Customs' own figures on release time and duty; every agency on its desk": "أرقام الجمارك نفسها عن مدة الإفراج والرسوم، وكل جهة رقابية على مكتبها",
    "Customs' acceptance of Sila's system after its run beside MicroClear": "قبول الجمارك نظام صلة بعد تشغيله إلى جانب MicroClear",
    "Supplier registration with the Central Agency for Public Tenders": "التسجيل مورّدًا لدى الجهاز المركزي للمناقصات العامة",
    "First awards from customs or an agency, each a working reference": "أولى الترسيات من الجمارك أو جهة رقابية، وكلٌّ منها مرجع عامل",
    "Contracts beyond trade, from the bodies the first ones work with": "عقود خارج نطاق التجارة، من الجهات التي تتعامل معها الجهات الأولى",
    "The customs system's service contract, on terms the state can renew or end": "عقد خدمة النظام الجمركي، بشروط تستطيع الدولة تجديدها أو إنهاءها",
    "Hosting in Kuwait with a licensed provider; the national cybersecurity controls": "استضافة في الكويت لدى مزوّد مرخَّص، وتطبيق الضوابط الوطنية للأمن السيبراني",
    "The data-exchange agreement for the customs link; capacity for every import": "اتفاقية تبادل البيانات للربط الجمركي، وقدرة تستوعب كل الواردات",
    "Customs' consent to run the system beside MicroClear on live declarations": "موافقة الجمارك على تشغيل النظام إلى جانب MicroClear على بيانات فعلية",
    "Acceptance tests passed; the handover agreed with customs": "اجتياز اختبارات القبول، والاتفاق مع الجمارك على التسليم",
}


def money(num, unit):
    """KD amounts as Kuwait writes them in Arabic: 11.7 مليار د.ك, 9 ملايين د.ك, 10–20 د.ك"""
    few = re.fullmatch(r"\d+", num) and 3 <= int(num) <= 10
    word = {"m": "ملايين" if few else "مليون", "bn": "مليارات" if few else "مليار", "": ""}[unit]
    return f"{num} {word} د.ك".replace("  ", " ")


RULES = [
    (re.compile(r"(≈ )?KD ([\d.]+(?:–[\d.]+)?)(m|bn|)"), lambda m: (m[1] or "") + money(m[2], m[3])),
    (re.compile(r"(· )?([\d.]+) in 2027–35"), lambda m: f"{m[1] or ''}{m[2]} في 2027–2035"),
]


def text(core):
    """the Arabic of one text node, or None"""
    if core in TEXT:
        return TEXT[core]
    for rx, fn in RULES:
        m = rx.fullmatch(core)
        if m:
            return fn(m)
    return None


def bidi(s):
    """set for right to left: arrows point the way the line reads, and figures order as Arabic orders them. A number keeps
    its digits left to right, but a sequence of numbers reads from the right like the words around it: 10–20 shows its 10
    on the right, where the reader starts (W3C, "Strings and bidi"), % stands to the left of its number and a sign to the
    right. After an Arabic word Unicode's bidi does this by itself; a text that opens with a figure gets the invisible
    Arabic letter mark first, so its figures order the same way."""
    s = s.replace("→", "←")
    if re.match(r"[^A-Za-z؀-ۿ]*\d", s):
        s = "؜" + s
    # an amount never breaks from its unit: 64.5 مليون د.ك, 30–100 د.ك, 490 ألف
    unit = r"(?:مليون|ملايين|مليار|مليارات|ألف|ألفًا|د\.ك|دولار|دولارًا|طن)"
    s = re.sub(r"(?<=\d) (?=" + unit + ")", " ", s)
    return re.sub(r"(?:(?<=مليون)|(?<=ملايين)|(?<=مليار)) (?=د\.ك|دولار)", " ", s)
