"""Sila for government in Arabic: every text of build_gov.py the business plan doesn't share, as DECK_LANG=ar builds it.

The keys are the English texts as the deck renders them; a text both decks share comes from plan_ar.py, so the two
read the same. The words are the platform's own Arabic: المركز for a customs post, رئيس المركز, الموظفون, المؤشرات,
مكتب ما قبل الوصول, الرسوم المعرّضة للخطر, تقرير النزاهة الشهري, سجل الاطلاع, الإجراءات الاحترازية, بيان التصدير;
the authorities that approve imports are الجهات التي تُجيز الواردات, the agencies in short الجهات الرقابية.
"""
import plan_ar

TITLE = "صلة للحكومة"

TEXT = {
    # 1 cover
    "Sila for government": "صلة للحكومة",

    # 2 in one page
    "For customs": "للجمارك",
    "For the approving authorities": "للجهات التي تُجيز الواردات",

    # 4 what it costs
    "On filing": "عند التقديم",

    # customs
    "The pre-arrival desk at every post": "مكتب ما قبل الوصول في كل مركز",
    "Value and origin, with the duty at stake": "القيمة والمنشأ، مع الرسوم المعرّضة للخطر",
    "Tools for every officer": "أدوات لكل موظف",
    "Beside MicroClear, not instead of it": "إلى جانب مايكروكلير، لا بديلًا عنه",

    "Before the goods land": "قبل وصول البضاعة",
    "Ranked by what needs attention": "مرتّبة بحسب ما يستدعي الانتباه",
    "Signals, not decisions": "مؤشرات لا قرارات",
    "Each signal names what was found and the rule behind it; the officer decides.": "يذكر كل مؤشر ما وُجد والقاعدة التي يستند إليها، والقرار للموظف.",
    "Every post, every officer": "كل مركز وكل موظف",
    "Every officer sees every file; the list opens on their own post.": "يرى كل موظف كل الملفات، وتُفتح القائمة على مركزه.",
    "Reviewed, or asked": "مراجعة أو سؤال",
    "One press marks a file reviewed before arrival, or asks the trader for a document.": "بضغطة واحدة يُعلَّم الملف بأنه رُوجع قبل الوصول، أو يُطلب من التاجر مستند.",
    "Source: The Sila platform as it runs, on its sample files (15 Oct 2026): the customs desk.":
        "المصدر: منصة صلة كما تعمل، على ملفاتها النموذجية (15 أكتوبر 2026): مكتب الجمارك.",

    "Value against Kuwait's own imports": "القيمة مقابل واردات الكويت نفسها",
    "Each invoice line is compared with what Kuwait pays for the same product from the same country, in its own trade statistics.":
        "يُقارَن كل بند في الفاتورة بما تدفعه الكويت للمنتج نفسه من البلد نفسه، في إحصاءاتها التجارية.",
    "Under half: look closely, as the EU's published method sets it. A post may set its own level.": "دون النصف: يستحق التدقيق، كما تحدده الطريقة المنشورة للاتحاد الأوروبي. ولكل مركز أن يحدد مستواه.",
    "Value against the export declaration": "القيمة مقابل بيان التصدير",
    "Where the exporter's export declaration is on file, each product's quantity and value are compared with the invoice. Customs can ask for it from the file.":
        "إذا كان بيان التصدير الصادر عن المصدّر في الملف، تُقارَن كمية كل منتج وقيمته بالفاتورة. ويمكن للجمارك طلبه من الملف.",
    "An invoice under 95% of the export value is flagged.": "يُنبَّه إلى كل فاتورة تقل عن 95% من قيمة التصدير.",
    "Duty-free origin, backed or not": "المنشأ المعفى من الرسوم: ثابت أم لا",
    "The duty at stake": "الرسوم المعرّضة للخطر",
    "A pointer, never a customs value": "مؤشر، وليس قيمة جمركية أبدًا",
    "The transaction value stays the basis, as the WTO Valuation Agreement sets it; the officer decides, and traders never see the benchmark.":
        "تبقى قيمة الصفقة هي الأساس، كما تقرر اتفاقية التقييم الجمركي لمنظمة التجارة العالمية؛ والقرار للموظف، ولا يرى التجار القيمة المرجعية.",

    "Ask, and it is on the checklist": "اسأل، فيصل السؤال إلى قائمة المستندات",
    "A question or a document asked for lands on the importer's checklist, naming who issues it.": "يصل السؤال أو المستند المطلوب إلى قائمة مستندات المستورد، مع اسم الجهة التي تصدره.",
    "Data on the WCO Data Model": "البيانات وفق نموذج بيانات منظمة الجمارك العالمية",
    "Each file downloads as an import declaration on the WCO Data Model, with its documents' fingerprints.": "يُنزَّل كل ملف بيانَ استيراد وفق نموذج بيانات منظمة الجمارك العالمية، مع بصمات مستنداته.",

    "Sila works beside MicroClear, and every decision stays in it": "صلة تعمل إلى جانب مايكروكلير، ويبقى كل قرار فيه",
    "The parties send": "الأطراف ترسل",
    "Each document comes from its source, into one file per shipment.": "يأتي كل مستند من مصدره، إلى ملف واحد لكل شحنة.",
    "Sila checks; customs reviews": "صلة تفحص والجمارك تراجع",
    "The broker files in MicroClear": "المخلّص يقدّم البيان في مايكروكلير",
    "Customs decides in MicroClear": "الجمارك تقرر في مايكروكلير",
    "Risk, lane, duty and release, as today.": "المخاطر والمسار والرسوم والإفراج، كما هي اليوم.",
    "On Sila": "على صلة",
    "In MicroClear, as today": "في مايكروكلير، كما هي اليوم",
    "Officers sign in to Sila in a browser; MicroClear is untouched.": "يدخل الموظفون إلى صلة من المتصفح، ولا يُمَس مايكروكلير.",
    "The broker's role stays": "دور المخلّص باقٍ",
    "Licensed brokers file the declaration, from data already checked.": "يقدّم المخلّصون المرخّصون البيان، من بيانات مفحوصة مسبقًا.",
    "When customs chooses": "متى شاءت الجمارك",

    # the approving authorities
    "The plan, set before the goods land": "الخطة، محدّدة قبل وصول البضاعة",
    "Every authority Kuwait's tariff names": "كل جهة تسمّيها التعرفة الجمركية الكويتية",
    "Decisions stay in each authority's system": "القرارات تبقى في نظام كل جهة",

    "Its shipments, from the tariff": "شحناتها، من التعرفة",
    "Each tariff line names the authorities whose approval it needs; their files reach them before arrival.": "يسمّي كل بند في التعرفة الجهات التي يحتاج إلى إجازتها، فتصلها ملفاتها قبل الوصول.",
    "Documents against its regulation": "المستندات مقابل لائحتها",
    "Food: health and halal certificates, batches and expiry. Industry: the conformity report and its evaluation.": "الغذاء: الشهادات الصحية وشهادات الحلال، والتشغيلات وتواريخ الانتهاء. الصناعة: تقرير المطابقة وتقييمه الفني.",
    "The plan, from its own rules": "الخطة، من قواعدها",
    "Inspection, samples and lab tests, each with the article behind it; where the law leaves a choice, the inspector makes it.": "المعاينة والعيّنات والفحوص المخبرية، ولكل منها المادة التي تستند إليها؛ وحيث يترك القانون خيارًا، يقرره المفتش.",
    "Decisions stay in its own system": "القرارات تبقى في نظامها",

    "Ministry of Commerce and Industry": "وزارة التجارة والصناعة",
    "Public Authority for Food and Nutrition": "الهيئة العامة للغذاء والتغذية",
    "Public Authority for Agriculture Affairs and Fish Resources": "الهيئة العامة لشئون الزراعة والثروة السمكية",
    "Ministry of Health": "وزارة الصحة",
    "Public Authority for Industry": "الهيئة العامة للصناعة",
    "Ministry of Information": "وزارة الإعلام",
    "Ministry of Interior": "وزارة الداخلية",
    "Central Bank of Kuwait": "بنك الكويت المركزي",
    "Ministry of Communications": "وزارة المواصلات",
    "Ministry of Defence": "وزارة الدفاع",
    "Directorate General of Civil Aviation": "الإدارة العامة للطيران المدني",
    "Kuwait Fire Force": "قوة الإطفاء العام",
    "Kuwait Petroleum Corporation": "مؤسسة البترول الكويتية",
    "National Council for Culture, Arts and Letters": "المجلس الوطني للثقافة والفنون والآداب",
    "Communication and Information Technology Regulatory Authority": "الهيئة العامة للاتصالات وتقنية المعلومات",
    "Environment Public Authority": "الهيئة العامة للبيئة",
    "A desk of its own today": "لها مكتب خاص اليوم",
    "Named on every file whose goods it approves": "مسمّاة على كل ملف تُجيز بضاعته",
    "How an authority joins": "كيف تنضم الجهة",
    "Its regulation, read into Sila": "لائحتها، مقروءة في صلة",
    "Article by article, with its source and date.": "مادةً مادة، مع مصدرها وتاريخها.",
    "Its rules, written from it": "قواعدها، مكتوبة منها",
    "Fixed rules, each citing its article; nothing judged by AI.": "قواعد ثابتة، تستند كل منها إلى مادتها؛ ولا يحكم الذكاء الاصطناعي في شيء.",
    "A desk for its officers": "مكتب لموظفيها",
    "Its decisions in its own system": "قراراتها في نظامها",

    # the state
    "The duty owed, from companies it can trust, on documents that can be proven": "الرسوم المستحقة، من شركات يمكنها الوثوق بها، على مستندات يمكن إثباتها",
    "Every document and act provable": "كل مستند وكل إجراء قابل للإثبات",
    "Kuwait's agenda and commitments": "أولويات الكويت والتزاماتها",

    "A changed or deleted record shows, because each one is chained to those before it; once the batches go to a public chain, that holds against Sila too. The evidence outlives any one system.":
        "أي سجل يُعدَّل أو يُحذف ينكشف، لأن كل سجل مرتبط بما قبله؛ ومتى نُشرت الدفعات على سلسلة عامة، سرى ذلك على صلة نفسها أيضًا. والأدلة تدوم بعد أي نظام.",

    # government grade
    "Decisions stay with their owner": "القرار لصاحبه",
    "Fixed rules, not AI judgement": "قواعد ثابتة، لا أحكام ذكاء اصطناعي",
    "Every check is a fixed rule citing its article. AI only reads uploads into fields, and the sender confirms what it read.":
        "كل فحص قاعدة ثابتة تستند إلى مادتها. ولا يتعدى الذكاء الاصطناعي قراءة المستندات المرفوعة إلى حقولها، ويؤكد المرسل ما قرأه.",
    "Each sees what it needs": "كلٌّ يرى ما يحتاج إليه",
    "Customs and each authority see the documents they use, and every party only what its role needs.": "ترى الجمارك وكل جهة المستندات التي تستخدمها، ولا يرى كل طرف إلا ما يحتاج إليه دوره.",
    "Every opening logged": "كل اطلاع مسجَّل",
    "Signed and provable": "موقَّع وقابل للإثبات",
    "Binding acts are signed; every record is fingerprinted and chained to those before it.": "الإجراءات الملزمة موقَّعة، ولكل سجل بصمة ترتبط بما قبله.",
    "Rules signed by the post": "قواعد يعتمدها المركز",

    # how to start
    "Start with one post: free, with nothing to integrate": "البداية بمركز واحد: مجانًا ودون أي ربط تقني",
    "A letter names one post": "خطاب يسمّي مركزًا واحدًا",
    "Customs, and any authority that wishes, names a post to start with.": "تسمّي الجمارك، وأي جهة ترغب، مركزًا للبدء به.",
    "Its officers sign in": "موظفوه يدخلون",
    "Sila adds the head of the post, who adds the officers.": "تضيف صلة رئيس المركز، وهو يضيف الموظفين.",
    "The results are measured": "النتائج تُقاس",
    "At the post, against the months before.": "في المركز، مقارنةً بالأشهر السابقة.",
    "Days from arrival to release": "الأيام من الوصول إلى الإفراج",
    "Questions per declaration": "الاستفسارات لكل بيان",
    "Documents rejected at the counter": "المستندات المرفوضة عند الشباك",
    "Duty at stake found before arrival": "الرسوم المعرّضة للخطر المكتشفة قبل الوصول",
    "No cost to customs or the authorities": "دون أي تكلفة على الجمارك أو الجهات الرقابية",
    "MicroClear and each authority's system untouched": "لا يُمَس مايكروكلير ولا نظام أي جهة",
    "Every decision stays with customs and the authorities": "يبقى كل قرار للجمارك والجهات الرقابية",
    "Any post or authority can join on the same terms": "يمكن لأي مركز أو جهة الانضمام بالشروط نفسها",

    # restructure: the overview, then customs, the authorities and government as a whole
    "With Sila, the weeks at sea become working time.": "مع صلة، تصبح أسابيع الإبحار وقتَ عمل.",
    "On government's terms.": "بشروط الحكومة.",
    "Shipping agent": "الوكيل الملاحي",
    "The approving authorities": "الجهات التي تُجيز الواردات",
    "Each document checked as it comes in": "كل مستند يُفحص فور وروده",
    "Before the goods arrive": "قبل وصول البضاعة",
    "For government as a whole": "للحكومة ككل",

    # customs, today and with Sila
    "With Sila": "مع صلة",
    "The broker retypes them into MicroClear; a forged certificate looks genuine.": "يعيد المخلّص إدخالها يدويًا في مايكروكلير، والشهادة المزوّرة تبدو أصلية.",
    "The duty at stake, in dinars": "الرسوم المعرّضة للخطر، بالدينار",
    "Problems found while the goods wait": "مشكلات تُكتشف والبضاعة تنتظر",
    "Fixed at origin": "تُصحَّح من المنشأ",
    "Errors go back to their sender before the goods leave; the declaration is ready on arrival.": "تعود الأخطاء إلى مرسلها قبل مغادرة البضاعة، ويكون البيان جاهزًا عند الوصول.",

    # the approving authorities, today and with Sila
    "An authority first sees a shipment when its declaration reaches it through the single window.": "لا ترى الجهة الشحنة إلا حين يصلها بيانها الجمركي عبر النافذة الواحدة.",
    "Planned after landing": "تخطيط بعد الوصول",
    "Inspection is set and samples go to the lab once the goods are in port; they wait for the results.": "تُحدَّد المعاينة وتذهب العيّنات إلى المختبر بعد وصول البضاعة إلى الميناء، وتنتظر النتائج.",
    "Planned at sea": "تخطيط والبضاعة في البحر",
    "Certificates checked at the counter": "شهادات تُفحص عند الشباك",
    "Health, halal and conformity documents checked article by article; what is missing is asked from origin.": "الشهادات الصحية وشهادات الحلال والمطابقة مفحوصة مادةً مادة، ويُطلب الناقص من المنشأ.",
    "Checked against its regulation": "مفحوصة مقابل لائحتها",

    # government as a whole, today and with Sila
    "Duty-free entry, backed or not": "الدخول المعفى من الرسوم: ثابت أم لا",
    "Advance data, on the WCO Data Model": "بيانات مسبقة، وفق نموذج بيانات منظمة الجمارك العالمية",

    # the review of 16 Oct: shared files, issuers, what is built
    '4 of 11 immediate outcomes rated low': '4 من 11 نتيجة مباشرة بفعالية منخفضة',
    'A PAFN suspension or sampling order (Art. 57–58) shows on every consignment on Sila it covers, before the goods leave.':
        'يظهر قرار الإيقاف أو أخذ العيّنات الصادر عن الهيئة العامة للغذاء والتغذية (المادتان 57–58) على كل إرسالية يشملها في صلة، قبل مغادرة البضاعة.',
    'A PAFN suspension or sampling order shows on every consignment on Sila it covers.':
        'يظهر قرار الإيقاف أو أخذ العيّنات الصادر عن الهيئة العامة للغذاء والتغذية على كل إرسالية يشملها في صلة.',
    'A claim that fails shows the duty it would waive; customs decides.':
        'والمطالبة التي لا تثبت تُظهر الرسوم التي كانت ستُعفى، والقرار للجمارك.',
    "A file reaches the post once the importer shares it (on by default) and the supplier's invoice is in, with its arrival date; its documents follow as they are sent.":
        'يصل الملف إلى المركز حين يرسله المستورد (وهو الخيار الافتراضي) وتصل فاتورة المورد، بتاريخ وصوله؛ وتلحقه مستنداته كلما أُرسلت.',
    'A missing or wrong certificate is fetched from abroad; with one major line, demurrage runs from day 6.':
        'تُستقدم الشهادة الناقصة أو الخاطئة من الخارج؛ ولدى أحد كبار الخطوط الملاحية تبدأ رسوم تأخير الحاويات (الديمرج) من اليوم السادس.',
    'A new rule applies at a post once its head signs it.': 'لا تسري قاعدة جديدة في مركز إلا بعد أن يعتمدها رئيسه.',
    'A product suspended, or sampled for a hazard, shows only when the declaration reaches the authority.':
        'المنتج الموقوف، أو الخاضع لأخذ العيّنات بسبب خطر، لا يظهر إلا حين يصل البيان الجمركي إلى الجهة.',
    'About KD 240m of customs revenue a year (KD 201m in the ten months to January 2024).':
        'نحو 240 مليون د.ك من الإيرادات الجمركية سنويًا (201 مليون د.ك في الأشهر العشرة حتى يناير 2024).',
    'Arabic and English': 'العربية والإنجليزية',
    'At no cost to it, with nothing to install on its systems.': 'دون أي تكلفة عليها، ودون تثبيت أي شيء على أنظمتها.',
    'Built for government use': 'مبنية للاستخدام الحكومي',
    'Built for government use, starting with one post': 'مبنية للاستخدام الحكومي، والبداية بمركز واحد',
    'By declaration, bill of lading, air waybill, road consignment note (CMR), container or plate number.':
        'برقم البيان أو البوليصة أو بوليصة الشحن الجوي أو سند النقل البري (CMR) أو الحاوية أو اللوحة.',
    'Customs and the authorities that approve imports see the documents of each shipment shared with them, sent by the parties that issued them and checked, before the goods land.':
        'تطّلع الجمارك والجهات التي تُجيز الواردات على مستندات كل شحنة تُرسَل إليها، مُرسَلةً من مُصدريها ومفحوصةً، قبل وصول البضاعة.',
    "Customs revenue a year (KD 201m in the ten months to January 2024), on copies that can't be checked against their issuer.":
        'إيرادات جمركية سنوية (201 مليون د.ك في الأشهر العشرة حتى يناير 2024)، على نسخ يتعذر التحقق منها لدى مُصدرها.',
    'Customs sees shared imports before they land, already checked':
        'ترى الجمارك الواردات المُرسَلة إليها قبل وصولها، مفحوصةً مسبقًا',
    'Duty and trade integrity, in view before the goods arrive': 'الرسوم ونزاهة التجارة، تحت النظر قبل وصول البضاعة',
    'Duty assessed on those copies': 'رسوم تُقدَّر على تلك النسخ',
    'Duty at stake in view, every party screened, every document provable':
        'الرسوم المعرّضة للخطر ظاهرة، وكل طرف مفحوص، وكل مستند قابل للإثبات',
    'Duty at stake shown before assessment': 'الرسوم المعرّضة للخطر ظاهرة قبل احتسابها',
    'Each authority decides in its own system. Its officer notes the plan on the file before arrival and, once the goods are in, the outcome (release, temporary release under undertaking, re-test, re-export or destruction) with its reference.':
        'تقرر كل جهة في نظامها. ويدوّن موظفها الخطة في الملف قبل الوصول، ثم بعد وصول البضاعة النتيجة (الإفراج، أو الإفراج المؤقت بتعهد، أو إعادة الفحص، أو إعادة التصدير، أو الإتلاف) برقم مرجعها.',
    'Each authority on Sila sees its own shipments before arrival, checked against its own regulation':
        'ترى كل جهة على صلة شحناتها قبل الوصول، مفحوصةً مقابل لائحتها',
    'Each document sent by the party that issued it, and checked against the others, the tariff and the law; one the importer adds for its issuer is marked so.':
        'كل مستند يرسله الطرف الذي أصدره، ويُفحص مقابل المستندات الأخرى والتعرفة والقانون؛ وما يضيفه المستورد عن مُصدره يُبيَّن ذلك عليه.',
    'Each import shared with the post, checked and ranked before it lands':
        'كل شحنة واردة تُرسَل إلى المركز، مفحوصة ومرتّبة قبل وصولها',
    "Each invoice line against Kuwait's import prices and, where on file, the export declaration; officers compare it with the value declared in MicroClear.":
        'كل بند في الفاتورة مقابل أسعار واردات الكويت، ومقابل بيان التصدير إن كان في الملف؛ ويقارنه الموظفون بالقيمة المصرّح بها في مايكروكلير.',
    "Each officer's opening of a file is logged; the trader sees when customs opened it.":
        'يُسجَّل اطلاع كل موظف على كل ملف، ويرى التاجر متى اطّلعت عليه الجمارك.',
    "Each post's monthly brief gives the duty at stake found before arrival, file by file.":
        'يعرض التقرير الشهري لكل مركز الرسوم المعرّضة للخطر المكتشفة قبل الوصول، ملفًا ملفًا.',
    "Each shared file's data is ready before arrival, laid out on the WCO Data Model.":
        'بيانات كل ملف مُرسَل جاهزة قبل الوصول، منظَّمة وفق نموذج بيانات منظمة الجمارك العالمية.',
    'Every company on a file screened against the UN, EU, US and UK sanctions lists, again whenever a list changes; importers and brokers act only once verified; a document already on another file is flagged.':
        'تُفحص كل شركة في الملف مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة، ومن جديد كلما تغيّرت قائمة؛ ولا يعمل المستوردون والمخلّصون إلا بعد توثيقهم؛ ويُنبَّه إلى أي مستند سبق استخدامه في ملف آخر.',
    "Every declaration filed from Sila carries Sila's check report and its documents with their fingerprints, attached in MicroClear.":
        'يحمل كل بيان يُقدَّم من صلة تقرير الفحص ومستنداته ببصماتها، مرفقةً في مايكروكلير.',
    'Every import shared with the post, ranked by what needs attention':
        'كل شحنة واردة تُرسَل إلى المركز، مرتّبة بحسب ما يستدعي الانتباه',
    'Every import shared with the post, ranked, with the duty at stake':
        'كل شحنة واردة تُرسَل إلى المركز، مرتّبة، مع الرسوم المعرّضة للخطر',
    'Every party screened': 'كل طرف مفحوص',
    'Every party screened, every importer verified': 'كل طرف مفحوص، وكل مستورد موثَّق',
    'Every screen, rule and notice in both.': 'كل شاشة وقاعدة وإشعار باللغتين.',
    'Files with problems come first, each with its main finding and, where there is one, the duty at stake.':
        'الملفات التي فيها مشكلات أولًا، ولكل منها أبرز ما وُجد فيه، والرسوم المعرّضة للخطر إن وُجدت.',
    'For the head of each post, kept as a PDF with its fingerprint on the record: files, problems found, signals and the duty at stake.':
        'لرئيس كل مركز، يُحفظ ملف PDF ببصمته في السجل: الملفات، والمشكلات المكتشفة، والمؤشرات، والرسوم المعرّضة للخطر.',
    "From the checked sheet, with Sila's check report attached.": 'من ورقة البيان المفحوصة، مع إرفاق تقرير الفحص من صلة.',
    "From the supplier's invoice": 'منذ وصول فاتورة المورد',
    "GCC and Arab goods enter duty free as national products, on a certificate of origin. Sila checks its form, that it was issued in that country, that it names a producer there registered to make goods, and that the goods don't come out of a free zone.":
        'تدخل السلع الخليجية والعربية معفاة بوصفها منتجات وطنية بشهادة منشأ. وتتحقق صلة من نموذج الشهادة، وصدورها في ذلك البلد، وتسميتها منتِجًا فيه مسجّلًا للتصنيع، وأن البضاعة لم تخرج من منطقة حرة.',
    "Government data is held in Kuwait; today's test deployment holds sample data only.":
        'تُحفظ البيانات الحكومية في الكويت؛ ولا تحوي البيئة التجريبية الحالية إلا بيانات نموذجية.',
    'Hosted in Kuwait for real data': 'استضافة في الكويت للبيانات الفعلية',
    'Importers share their files': 'المستوردون يرسلون ملفاتهم',
    'Imports a year from states whose national products can enter duty free on a certificate of origin (UN Comtrade, 2024).':
        'واردات سنوية من دول يمكن أن تدخل منتجاتها الوطنية معفاة بشهادة منشأ (UN Comtrade، 2024).',
    'Imports checked before they arrive': 'الواردات مفحوصة قبل وصولها',
    "Imports checked, and in government's hands before they arrive":
        'الواردات مفحوصة، وبين يدي الحكومة قبل وصولها',
    'In Egypt, release fell from 16–29 days to 3–9 after the NAFEZA single window and advance cargo information came in, as its operator and its document-platform provider reported in WCO News 99 (2022).':
        'في مصر، انخفضت مدة الإفراج من 16–29 يومًا إلى 3–9 أيام بعد تطبيق النافذة الواحدة «نافذة» والمعلومات المسبقة عن الشحنات، بحسب ما أفادت الشركة المشغّلة ومزوّد منصة المستندات في WCO News، العدد 99 (2022).',
    'Industry authority: port inspection set for a shipment still at sea (sample file)':
        'هيئة الصناعة: معاينة في الميناء محدّدة لشحنة لا تزال في البحر (ملف نموذجي)',
    'Its outcome noted on the file with its reference.': 'تُدوَّن نتيجتها في الملف برقم مرجعها.',
    "Its own shipments, named by Kuwait's tariff, before the goods arrive.":
        'شحناتها، كما تحددها التعرفة الجمركية الكويتية، قبل وصول البضاعة.',
    'KD 2.6bn from GCC and Arab states': '2.6 مليار د.ك من دول الخليج والدول العربية',
    'KD 240m on scanned copies': '240 مليون د.ك على نسخ ممسوحة',
    'Kuwait notified it to the WTO as in place (Trade Facilitation Agreement Art. 7.1). Sila gives it the documents before sea and air goods land, laid out on the WCO Data Model.':
        'أبلغت الكويت منظمة التجارة العالمية بأنها مطبّقة (اتفاقية تيسير التجارة، المادة 7.1). وتقدّم صلة لها المستندات قبل وصول البضائع بحرًا وجوًا، منظَّمة وفق نموذج بيانات منظمة الجمارك العالمية.',
    'Kuwait notified pre-arrival processing to the WTO as in place (TFA Art. 7.1); for sea and air it needs the documents before the goods land.':
        'أبلغت الكويت منظمة التجارة العالمية بأن المعالجة قبل الوصول مطبّقة (اتفاقية تيسير التجارة، المادة 7.1)؛ وتحتاج في البحر والجو إلى المستندات قبل وصول البضاعة.',
    "Kuwait's 2024 FATF mutual evaluation; trade documents nobody can trace are a known laundering channel (FATF–Egmont, 2020).":
        'التقييم المتبادل للكويت من مجموعة العمل المالي (فاتف) لعام 2024؛ والمستندات التجارية التي لا يمكن تتبّعها قناة معروفة لغسل الأموال (فاتف وإيغمونت، 2020).',
    'Look up a shared file': 'ابحث عن ملف مُرسَل',
    'Low values and unbacked duty-free claims, with the duty at stake':
        'القيم المنخفضة ومطالبات الإعفاء غير المُثبتة، مع الرسوم المعرّضة للخطر',
    'Low values and unbacked duty-free claims, with the duty at stake before arrival, on each file and in the monthly brief.':
        'القيم المنخفضة ومطالبات الإعفاء غير المُثبتة، مع الرسوم المعرّضة للخطر قبل الوصول، في كل ملف وفي التقرير الشهري.',
    'No sea or air documents before arrival': 'لا مستندات بحرية أو جوية قبل الوصول',
    "Outcomes are decided there and noted on the file with the authority's reference.":
        'يُبَتّ في النتائج هناك، وتُدوَّن في الملف برقم مرجع الجهة.',
    'PAFN and PAI set inspection, samples and lab tests before arrival, each with the article behind it.':
        'تحدّد الهيئة العامة للغذاء والتغذية والهيئة العامة للصناعة المعاينة والعيّنات والفحوص المخبرية قبل الوصول، ولكل منها المادة التي تستند إليها.',
    'PAFN and PAI set their plan before the goods arrive': 'هيئتا الغذاء والصناعة تضعان خطتهما قبل وصول البضاعة',
    'Pre-arrival processing:': 'المعالجة قبل الوصول:',
    'Precautionary measures before loading': 'الإجراءات الاحترازية قبل الشحن',
    'Precautionary measures found late': 'إجراءات احترازية تُكتشف متأخرة',
    'Precautionary measures on every file': 'الإجراءات الاحترازية على كل ملف',
    'Rules check each document; the post sees a shared file before arrival.':
        'تفحص القواعد كل مستند، ويرى المركز الملف المُرسَل قبل الوصول.',
    'Scan the QR on a document printed from Sila, or enter its number: who sent it, and whether it has changed since.':
        'امسح رمز QR على المستند المطبوع من صلة، أو أدخل رقمه: من أرسله، وهل تغيّر منذ ذلك الحين.',
    'Scanned copies': 'نسخ ممسوحة',
    'Sent by their issuers': 'مُرسَلة من مُصدريها',
    'Sila holds 34 laws, regulations and official guidelines article by article, about 2,400 provisions, and is built to read the government sources it cites every week.':
        'تحفظ صلة 34 قانونًا ولائحة ودليلًا رسميًا مادةً مادة، نحو 2,400 نص، وهي مهيّأة لقراءة المصادر الحكومية التي تستند إليها كل أسبوع.',
    "Sila never grants what customs or an authority decides; the declaration is filed in MicroClear, and an authority's outcome is noted with its reference.":
        'لا تمنح صلة أبدًا ما تقرره الجمارك أو أي جهة؛ يُقدَّم البيان في مايكروكلير، وتُدوَّن نتيجة الجهة برقم مرجعها.',
    'Sila shows whether the certificate backs the claim, and the duty it would waive; customs decides.':
        'تُبيّن صلة هل تُثبت الشهادة المطالبة، والرسوم التي كانت ستُعفى؛ والقرار للجمارك.',
    "Source: Cabinet Resolution 73/2015 (the single window); KGAC's import procedure in MicroClear; WCO Data Model; the Sila platform as built.":
        'المصدر: قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ إجراءات الاستيراد لدى الإدارة العامة للجمارك في مايكروكلير؛ نموذج بيانات منظمة الجمارك العالمية؛ منصة صلة كما هي مبنية.',
    'Source: Cabinet Resolution 73/2015 (the single window); PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, path Art. 32, samples Art. 34–37, Art. 54, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks as built.':
        'المصدر: قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ الهيئة العامة للغذاء والتغذية: القرار الوزاري رقم 6/2023 (المستندات المواد 15–27، والمسار المادة 32، والعيّنات المواد 34–37، والمادة 54، والإجراءات الاحترازية المواد 57–58)؛ الهيئة العامة للصناعة: أدلة KUCAS؛ مكاتب الجهات الرقابية كما هي مبنية.',
    "Source: Customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); imports by partner: UN Comtrade, Kuwait 2024; FATF mutual evaluation of Kuwait (2024); FATF–Egmont Group, Trade-based money laundering (2020); WTO TFA Art. 7.1, Kuwait's notification; WCO Data Model.":
        'المصدر: الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ الواردات حسب الشريك التجاري: UN Comtrade، الكويت 2024؛ التقييم المتبادل للكويت من مجموعة العمل المالي (2024)؛ مجموعة العمل المالي ومجموعة إيغمونت، غسل الأموال القائم على التجارة (2020)؛ اتفاقية تيسير التجارة، المادة 7.1، وإخطار الكويت؛ نموذج بيانات منظمة الجمارك العالمية.',
    'Source: GCC Common Customs Law Art. 30(e) (the manifest within 36 hours of the ship entering port); customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); Maersk Kuwait import tariff; Egypt: WCO News 99 (2022); the customs desk as built.':
        'المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المادة 30 (هـ) (بيان الحمولة خلال 36 ساعة من دخول السفينة الميناء)؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ تعرفة الاستيراد لدى Maersk في الكويت؛ مصر: WCO News، العدد 99 (2022)؛ مكتب الجمارك كما هو مبني.',
    'Source: GCC Common Customs Law Art. 30(e); Cabinet Resolution 73/2015 (the single window); customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); the Sila platform as built (test deployment, October 2026).':
        'المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المادة 30 (هـ)؛ قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ منصة صلة كما هي مبنية (بيئة تجريبية، أكتوبر 2026).',
    "Source: GCC customs link (2 Jan 2026); KGAC Instruction 24/2026 (13 May 2026); KGAC at the WCO Council (Times Kuwait, 28 Jun 2026); the Saudi–Kuwait customs link (TradeArabia, 1 Aug 2026); WTO TFA Art. 7.1, Kuwait's notification; WCO Data Model.":
        'المصدر: الربط الجمركي الخليجي (2 يناير 2026)؛ التعليمات الجمركية رقم 24/2026 (13 مايو 2026)؛ الإدارة العامة للجمارك في مجلس منظمة الجمارك العالمية (Times Kuwait، 28 يونيو 2026)؛ الربط الجمركي السعودي الكويتي (TradeArabia، 1 أغسطس 2026)؛ اتفاقية تيسير التجارة، المادة 7.1، وإخطار الكويت؛ نموذج بيانات منظمة الجمارك العالمية.',
    "Source: Kuwait's customs tariff (the approving bodies by number); Cabinet Resolution 73/2015 (KGAC's single window connects 18 agencies: its WTO notification, June 2025); PAFN Resolution 6/2023; PAI's KUCAS guidelines; the regulatory corpus of the Sila platform (Oct 2026).":
        'المصدر: التعرفة الجمركية الكويتية (الجهات المُجيزة بأرقامها)؛ قرار مجلس الوزراء رقم 73/2015 (تربط النافذة الواحدة للإدارة العامة للجمارك 18 جهة: إخطارها لمنظمة التجارة العالمية، يونيو 2025)؛ قرار الهيئة العامة للغذاء والتغذية رقم 6/2023؛ أدلة KUCAS لدى الهيئة العامة للصناعة؛ المدوّنة التنظيمية في منصة صلة (أكتوبر 2026).',
    "Source: Kuwait's customs tariff; the GCC Common Customs Law and the GCC Economic Agreement (2001); UN Comtrade; the rules core of the Sila platform as built.":
        'المصدر: التعرفة الجمركية الكويتية؛ قانون الجمارك الموحد والاتفاقية الاقتصادية بين دول مجلس التعاون (2001)؛ UN Comtrade؛ محرّك القواعد في منصة صلة كما هي مبنية.',
    'Source: PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, path Art. 32, samples Art. 34–37, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks of the Sila platform as built.':
        'المصدر: الهيئة العامة للغذاء والتغذية: القرار الوزاري رقم 6/2023 (المستندات المواد 15–27، والمسار المادة 32، والعيّنات المواد 34–37، والإجراءات الاحترازية المواد 57–58)؛ الهيئة العامة للصناعة: أدلة KUCAS؛ مكاتب الجهات الرقابية في منصة صلة كما هي مبنية.',
    "Source: The Sila platform as built: authorisation per action, the access log, signatures and the evidence ledger, post rule sign-off; Sila's AI scope; Law 20/2014 on electronic transactions.":
        'المصدر: منصة صلة كما هي مبنية: الصلاحيات لكل إجراء، وسجل الاطلاع، والتوقيعات وسجل الأدلة، واعتماد قواعد المركز؛ نطاق الذكاء الاصطناعي في صلة؛ القانون رقم 20/2014 في شأن المعاملات الإلكترونية.',
    'Source: The Sila platform as built: look-up and verify, questions, the integrity brief, the filing package, the WCO dataset; WCO Data Model.':
        'المصدر: منصة صلة كما هي مبنية: البحث والتحقق، والأسئلة، وتقرير النزاهة، وحزمة التقديم، ومجموعة بيانات منظمة الجمارك العالمية؛ نموذج بيانات منظمة الجمارك العالمية.',
    'Source: The Sila platform as built: posts, officers and heads; pre-arrival sharing on by default; the integrity brief.':
        'المصدر: منصة صلة كما هي مبنية: المراكز والموظفون ورؤساؤها؛ الإرسال قبل الوصول مفعّل افتراضيًا؛ تقرير النزاهة.',
    'Source: The Sila platform as built: the evidence ledger, open verification, signatures, company screening and daily sanctions screening; Law 20/2014 on electronic transactions.':
        'المصدر: منصة صلة كما هي مبنية: سجل الأدلة، والتحقق المفتوح، والتوقيعات، وفحص الشركات، والفحص اليومي مقابل قوائم العقوبات؛ القانون رقم 20/2014 في شأن المعاملات الإلكترونية.',
    "Source: UN Comtrade, Kuwait's imports (CIF) by product and partner, 2023–2024; GCC Common Customs Law (Law 10/2003) Art. 1(32), 15, 85 and 88; the GCC Economic Agreement (2001); GAFTA rules of origin; WTO Customs Valuation Agreement.":
        'المصدر: UN Comtrade، واردات الكويت (سيف) حسب المنتج والشريك، 2023–2024؛ قانون الجمارك الموحد (القانون رقم 10/2003)، المواد 1 (32) و15 و85 و88؛ الاتفاقية الاقتصادية بين دول مجلس التعاون (2001)؛ قواعد المنشأ لمنطقة التجارة الحرة العربية الكبرى؛ اتفاقية التقييم الجمركي لمنظمة التجارة العالمية.',
    "The broker records MicroClear's declaration number on the file; the duty, inspection and release stay in MicroClear.":
        'يسجّل المخلّص رقم البيان في مايكروكلير على الملف؛ وتبقى الرسوم والمعاينة والإفراج في مايكروكلير.',
    'The check report inside the declaration': 'تقرير الفحص داخل البيان',
    "The gap, times the quantity, times the line's duty rate: on each file and in each post's monthly brief.":
        'الفرق مضروبًا في الكمية وفي فئة الرسم على البند: في كل ملف، وفي التقرير الشهري لكل مركز.',
    "The post sees each shared import, with its arrival date, once the supplier's invoice is in; its documents follow as they are sent.":
        'يرى المركز كل شحنة واردة تُرسَل إليه، بتاريخ وصولها، منذ وصول فاتورة المورد؛ وتلحقها مستنداتها كلما أُرسلت.',
    "The pre-arrival data, on the WCO Data Model, could feed MicroClear's risk engine once customs and the system's operator agree.":
        'يمكن أن تغذّي بيانات ما قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية، محرّك المخاطر في مايكروكلير متى اتفقت الجمارك ومشغّل النظام.',
    'The sea manifest is due then; no law requires sea or air cargo data before arrival.':
        'حينها يُستحق بيان الحمولة البحري، ولا يشترط أي نص قانوني تقديم بيانات الشحنات البحرية أو الجوية قبل الوصول.',
    "The sea manifest is due within 36 hours of the ship entering port, and the approving authorities see a shipment only when its declaration reaches them. About KD 240m of customs revenue a year rests on scanned copies that can't be checked against their issuer.":
        'يُستحق بيان الحمولة البحري خلال 36 ساعة من دخول السفينة إلى الميناء، ولا ترى الجهات التي تُجيز الواردات الشحنة إلا حين يصلها بيانها الجمركي. وتقوم إيرادات جمركية بنحو 240 مليون د.ك سنويًا على نسخ ممسوحة يتعذر التحقق منها لدى مُصدرها.',
    'Their own shipments before arrival, checked to their regulation':
        'شحناتها قبل الوصول، مفحوصةً وفق لوائحها',
    'Today, government sees most sea and air imports only once they land.':
        'اليوم، لا تطّلع الحكومة على معظم الواردات البحرية والجوية إلا بعد وصولها.',
    'Tools for every officer, with nothing to install on government systems':
        'أدوات لكل موظف، دون تثبيت أي شيء على الأنظمة الحكومية',
    'Values set against their source': 'القيم مقابل مصدرها',
    'What the post measures, from MicroClear and the brief': 'ما يقيسه المركز، من مايكروكلير والتقرير',
    'Within 36 hours of entering port': 'خلال 36 ساعة من دخول الميناء',

    "Everyone around an import works in one file per shipment: importer, supplier abroad, forwarders and carriers, shipping agents, customs broker and banks. Each sends its own documents once; fixed rules check each one against the others, Kuwait's tariff and the law.":
        'يعمل كل من يحيط بالشحنة الواردة في ملف واحد لكل شحنة: المستورد، والمورّد في الخارج، ووكلاء الشحن والناقلون، والوكلاء الملاحيون، والمخلّص الجمركي، والبنوك. يرسل كلٌّ مستنداته مرة واحدة، وتفحص قواعد ثابتة كل مستند مقابل المستندات الأخرى والتعرفة الجمركية الكويتية والقانون.',
    'Customs and the authorities see each file shared with them before the goods arrive, already checked: ranked by what the checks found, with the duty at stake; inspections planned; problems fixed at origin.':
        'ترى الجمارك والجهات الرقابية كل ملف يُرسَل إليها قبل وصول البضاعة، مفحوصًا مسبقًا: مرتّبًا بحسب ما كشفته الفحوص، مع الرسوم المعرّضة للخطر؛ والمعاينة مخطَّطة؛ والمشكلات تُصحَّح من المنشأ.',
    "Free for government, with nothing to install on its systems. Decisions stay in MicroClear and in each authority's own system; Sila records the declaration number and each authority's outcome with its reference.":
        'مجانية للحكومة، دون تثبيت أي شيء على أنظمتها. تبقى القرارات في مايكروكلير وفي نظام كل جهة؛ وتسجّل صلة رقم البيان ونتيجة كل جهة برقم مرجعها.',
    'Each authority on Sila sees its imports early':
        'ترى كل جهة على صلة وارداتها مبكرًا',
    '16 authorities approve imports; each can see its own early':
        '16 جهة تُجيز الواردات، ويمكن لكل منها أن ترى شحناتها مبكرًا',
    "Aligned with Kuwait's customs agenda and commitments":
        'متوافقة مع أولويات الجمارك الكويتية والتزامات الكويت',
    'Files for that post reach it before arrival; sharing is on by default.':
        'تصل إليه ملفات ذلك المركز قبل الوصول؛ والإرسال مفعّل افتراضيًا.',

    # close
    "sila.team.kw@gmail.com": "sila.team.kw@gmail.com",
}

def text(core):
    return TEXT.get(core) or plan_ar.text(core)

bidi = plan_ar.bidi
