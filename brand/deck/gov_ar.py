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
    "Every import, checked before it arrives": "كل شحنة واردة، مفحوصة قبل وصولها",
    "Customs and the authorities that approve imports see each shipment's documents, checked at their source, before the goods land.":
        "تطّلع الجمارك والجهات التي تُجيز الواردات على مستندات كل شحنة، مفحوصةً لدى مصدرها، قبل وصول البضاعة.",

    # 2 in one page
    "Every import checked, and in government's hands before it arrives": "كل شحنة واردة مفحوصة، وبين يدي الحكومة قبل وصولها",
    "Sila is a trade platform: each shipment's documents are sent by their source into one file and checked by rules as they come in. Customs and the authorities see the file before the goods arrive.":
        "صلة منصة للتجارة: يرسل كل مصدر مستنداته إلى ملف واحد للشحنة، وتفحصها القواعد فور وصولها. وتطّلع الجمارك والجهات الرقابية على الملف قبل وصول البضاعة.",
    "For customs": "للجمارك",
    "Every arriving import at each post, ranked by what needs attention": "كل شحنة واردة إلى كل مركز، مرتّبة بحسب ما يستدعي الانتباه",
    "Values and origin checked against the source documents, with the duty at stake": "القيم والمنشأ مفحوصة مقابل مستندات المصدر، مع الرسوم المعرّضة للخطر",
    "Scan to verify, look-up, and a monthly integrity brief for each post": "التحقق بمسح الرمز، والبحث، وتقرير نزاهة شهري لكل مركز",
    "For the approving authorities": "للجهات التي تُجيز الواردات",
    "Their own shipments before arrival, named by Kuwait's tariff": "شحناتها قبل الوصول، كما تحددها التعرفة الجمركية الكويتية",
    "Documents checked against their regulation, article by article": "مستندات مفحوصة مقابل لوائحها، مادةً مادة",
    "Inspections, samples and lab tests planned before the goods land": "المعاينة والعيّنات والفحوص المخبرية مخطَّطة قبل وصول البضاعة",
    "For the state": "للدولة",
    "Undervaluation and false origin claims found before the duty is assessed": "خفض القيمة وادعاءات المنشأ غير الصحيحة تُكتشف قبل احتساب الرسوم",
    "Only verified companies act, and every document can be proven": "لا تتعامل إلا الشركات الموثّقة، ويمكن إثبات كل مستند",
    "Pre-arrival processing, as the WTO and the WCO expect": "المعالجة قبل الوصول، كما تتوقعها منظمة التجارة العالمية ومنظمة الجمارك العالمية",
    "Free for government": "مجانية للحكومة",
    "Nothing to install or integrate": "لا تثبيت ولا ربط تقني",
    "Decisions stay in your own systems": "القرارات تبقى في أنظمتكم",
    "Arabic first; any mode, any origin": "العربية أولًا؛ لأي وسيلة نقل ومن أي منشأ",
    "Source: The Sila platform as deployed, October 2026; WTO Trade Facilitation Agreement Art. 7.1; WCO SAFE Framework of Standards.":
        "المصدر: منصة صلة كما هي منشورة، أكتوبر 2026؛ اتفاقية تيسير التجارة لمنظمة التجارة العالمية، المادة 7.1؛ إطار معايير SAFE لمنظمة الجمارك العالمية.",

    # 3 today
    "Source: GCC Common Customs Law Art. 30(e) (the manifest within 36 hours of the ship entering port); Cabinet Resolution 73/2015 (the single window); PAFN Resolution 6/2023 Art. 54; Maersk Kuwait import tariff.":
        "المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المادة 30 (هـ) (بيان الحمولة خلال 36 ساعة من دخول السفينة الميناء)؛ قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ قرار الهيئة العامة للغذاء والتغذية رقم 6/2023، المادة 54؛ تعرفة الاستيراد لدى Maersk في الكويت.",

    # 4 what it costs
    "Paper checked after landing costs the state duty and the border time": "فحص الأوراق بعد الوصول يُفوّت على الدولة رسومًا ويُضيّع على المنافذ وقتًا",
    "Time lost at the border": "الوقت الضائع في المنافذ",
    "36 h": "36 ساعة",
    "After the ship arrives, the sea manifest is due. No rule asks for sea or air data before.": "بعد وصول السفينة يُستحق بيان الحمولة البحري، ولا تشترط أي قاعدة بيانات بحرية أو جوية قبل ذلك.",
    "On filing": "عند التقديم",
    "The approving authorities first see a shipment when its declaration reaches them through the single window.": "لا ترى الجهات الرقابية الشحنة إلا حين يصلها بيانها الجمركي عبر النافذة الواحدة.",
    "After landing": "بعد الوصول",
    "Inspections are set and samples go to the lab; the goods wait for the results.": "تُحدَّد المعاينة وتذهب العيّنات إلى المختبر، والبضاعة تنتظر النتائج.",
    "Day 6": "اليوم السادس",
    "Demurrage starts, at KD 10–20 a box a day, while the goods wait.": "تبدأ رسوم تأخير الحاويات، 10–20 د.ك للحاوية يوميًا، والبضاعة تنتظر.",
    "The weeks at sea, when all of this could be done, pass unused.": "وتمضي أسابيع الرحلة البحرية، وكان يمكن إنجاز ذلك كله خلالها، دون أن يُستفاد منها.",
    "Source: Customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); imports by partner: UN Comtrade, Kuwait 2024; Egypt: WCO News 99 (2022); FATF mutual evaluation of Kuwait (2024); GCC Common Customs Law Art. 30(e); Cabinet Resolution 73/2015; Maersk Kuwait import tariff.":
        "المصدر: الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ الواردات حسب الشريك التجاري: UN Comtrade، الكويت 2024؛ مصر: WCO News، العدد 99 (2022)؛ التقييم المتبادل للكويت من مجموعة العمل المالي (2024)؛ قانون الجمارك الموحد، المادة 30 (هـ)؛ قرار مجلس الوزراء رقم 73/2015؛ تعرفة الاستيراد لدى Maersk في الكويت.",

    # 5, 6 checks and the weeks at sea
    "Source: Kuwait's customs tariff; the GCC Common Customs Law and Unified Economic Agreement; UN Comtrade; the rules core of the Sila platform as deployed.":
        "المصدر: التعرفة الجمركية الكويتية؛ قانون الجمارك الموحد والاتفاقية الاقتصادية الموحدة لدول مجلس التعاون؛ UN Comtrade؛ محرّك القواعد في منصة صلة كما هي منشورة.",
    "Source: PAFN Resolution 6/2023 (plan, samples, warehouse release, measures); PAI's KUCAS guidelines; the customs and agency desks as deployed; Egypt: WCO News 99 (2022).":
        "المصدر: قرار الهيئة العامة للغذاء والتغذية رقم 6/2023 (الخطة والعيّنات والإفراج إلى المستودع والإجراءات)؛ أدلة KUCAS لدى الهيئة العامة للصناعة؛ مكاتب الجمارك والجهات الرقابية كما هي منشورة؛ مصر: WCO News، العدد 99 (2022).",

    # customs
    "Every arriving import, checked and ranked before it lands": "كل شحنة واردة، مفحوصة ومرتّبة قبل وصولها",
    "The pre-arrival desk at every post": "مكتب ما قبل الوصول في كل مركز",
    "Value and origin, with the duty at stake": "القيمة والمنشأ، مع الرسوم المعرّضة للخطر",
    "Tools for every officer": "أدوات لكل موظف",
    "Beside MicroClear, not instead of it": "إلى جانب MicroClear، لا بديلًا عنه",

    "Every arriving import at the post, ranked by what needs attention": "كل شحنة واردة إلى المركز، مرتّبة بحسب ما يستدعي الانتباه",
    "Before the goods land": "قبل وصول البضاعة",
    "A file shared with customs reaches the post as it opens, with its arrival date and its documents as they come in.":
        "يصل الملف المشارك مع الجمارك إلى المركز منذ فتحه، بتاريخ وصوله ومستنداته فور ورودها.",
    "Ranked by what needs attention": "مرتّبة بحسب ما يستدعي الانتباه",
    "Files with problems come first, each with the reason and the duty at stake.": "الملفات التي فيها مشكلات أولًا، ولكل منها السبب والرسوم المعرّضة للخطر.",
    "Signals, not decisions": "مؤشرات لا قرارات",
    "Each signal names what was found and the rule behind it; the officer decides.": "يذكر كل مؤشر ما وُجد والقاعدة التي يستند إليها، والقرار للموظف.",
    "Every post, every officer": "كل مركز وكل موظف",
    "Every officer sees every file; the list opens on their own post.": "يرى كل موظف كل الملفات، وتُفتح القائمة على مركزه.",
    "Reviewed, or asked": "مراجعة أو سؤال",
    "One press marks a file reviewed before arrival, or asks the trader for a document.": "بضغطة واحدة يُعلَّم الملف بأنه رُوجع قبل الوصول، أو يُطلب من التاجر مستند.",
    "Source: The Sila platform as it runs, on its sample files (15 Oct 2026): the customs desk.":
        "المصدر: منصة صلة كما تعمل، على ملفاتها النموذجية (15 أكتوبر 2026): مكتب الجمارك.",

    "Undervaluation and false origin claims, priced in dinars before arrival": "خفض القيمة وادعاءات المنشأ غير الصحيحة، مقدّرة بالدينار قبل الوصول",
    "Value against Kuwait's own imports": "القيمة مقابل واردات الكويت نفسها",
    "Each invoice line is compared with what Kuwait pays for the same product from the same country, in its own trade statistics.":
        "يُقارَن كل بند في الفاتورة بما تدفعه الكويت للمنتج نفسه من البلد نفسه، في إحصاءاتها التجارية.",
    "Under 70%: worth a check. Under half: look closely.": "دون 70%: يستحق المراجعة. دون النصف: يستحق التدقيق.",
    "Value against the export declaration": "القيمة مقابل بيان التصدير",
    "Where the exporter's export declaration is on file, each product's quantity and value are compared with the invoice. Customs can ask for it from the file.":
        "إذا كان بيان التصدير الصادر عن المصدّر في الملف، تُقارَن كمية كل منتج وقيمته بالفاتورة. ويمكن للجمارك طلبه من الملف.",
    "An invoice under 95% of the export value is flagged.": "تُنبَّه الجمارك إلى كل فاتورة تقل عن 95% من قيمة التصدير.",
    "Duty-free origin, backed or not": "المنشأ المعفى من الرسوم: ثابت أم لا",
    "GCC and Arab goods enter free only on a genuine certificate: the right form, from that country, naming a producer registered there to make goods, not in a free zone.":
        "لا تُعفى السلع الخليجية والعربية إلا بشهادة أصلية: بالنموذج الصحيح، وصادرة في ذلك البلد، وتسمّي منتِجًا مسجّلًا فيه للتصنيع، لا في منطقة حرة.",
    "A claim that fails shows the duty it would waive.": "والمطالبة التي لا تثبت تُظهر الرسوم التي كانت ستُعفى.",
    "The duty at stake": "الرسوم المعرّضة للخطر",
    "The gap, times the quantity, times the line's duty rate: on each file, on the desk's total and in the monthly brief.":
        "الفرق مضروبًا في الكمية وفي فئة الرسم على البند: في كل ملف، وفي مجموع المكتب، وفي التقرير الشهري.",
    "A pointer, never a customs value": "مؤشر، وليست قيمة جمركية أبدًا",
    "The transaction value stays the basis, as the WTO Valuation Agreement sets it; the officer decides, and traders never see the benchmark.":
        "تبقى قيمة الصفقة هي الأساس، كما تقرر اتفاقية التقييم الجمركي لمنظمة التجارة العالمية؛ والقرار للموظف، ولا يرى التجار القيمة المرجعية.",
    "Source: UN Comtrade, Kuwait's imports (CIF) by product and partner, 2023–2024; GCC Common Customs Law (Law 10/2003) Art. 1(32), 15, 85 and 88; GCC Unified Economic Agreement; GAFTA rules of origin; WTO Customs Valuation Agreement.":
        "المصدر: UN Comtrade، واردات الكويت (سيف) حسب المنتج والشريك، 2023–2024؛ قانون الجمارك الموحد (القانون رقم 10/2003)، المواد 1 (32) و15 و85 و88؛ الاتفاقية الاقتصادية الموحدة لدول مجلس التعاون؛ قواعد المنشأ لمنطقة التجارة الحرة العربية الكبرى؛ اتفاقية التقييم الجمركي لمنظمة التجارة العالمية.",

    "Tools for every officer, with nothing to install": "أدوات لكل موظف، دون تثبيت أي شيء",
    "Scan a document's QR code: who issued it, and whether it has changed since.": "امسح رمز QR على المستند: من أصدره، وهل تغيّر منذ ذلك الحين.",
    "Look up any shipment": "ابحث عن أي شحنة",
    "By declaration, bill of lading, air waybill, road note, container or plate number.": "برقم البيان أو البوليصة أو بوليصة الشحن الجوي أو سند النقل البري أو الحاوية أو اللوحة.",
    "Ask, and it is on the checklist": "اسأل، فيصل السؤال إلى قائمة المستندات",
    "A question or a document asked for lands on the importer's checklist, naming who issues it.": "يصل السؤال أو المستند المطلوب إلى قائمة مستندات المستورد، مع اسم الجهة التي تصدره.",
    "For the head of each post, kept as a sealed PDF: files, problems found, signals and the duty at stake.":
        "لرئيس كل مركز، يُحفظ ملف PDF مختومًا: الملفات، والمشكلات المكتشفة، والمؤشرات، والرسوم المعرّضة للخطر.",
    "Posts, officers and heads": "المراكز والموظفون ورؤساء المراكز",
    "The head of each post sets its notice period and signs its rules; each opening of a file is logged.": "يحدد رئيس كل مركز مدة الإشعار المسبق ويعتمد قواعده، ويُسجَّل كل اطلاع على ملف.",
    "Data on the WCO Data Model": "البيانات وفق نموذج بيانات منظمة الجمارك العالمية",
    "Each file downloads as an import declaration on the WCO Data Model, with its documents' fingerprints.": "يُنزَّل كل ملف بيانَ استيراد وفق نموذج بيانات منظمة الجمارك العالمية، مع بصمات مستنداته.",
    "Source: The Sila platform as deployed: look-up and verify, questions, the integrity brief, post settings and the access log, the WCO dataset; WCO Data Model.":
        "المصدر: منصة صلة كما هي منشورة: البحث والتحقق، والأسئلة، وتقرير النزاهة، وإعدادات المركز وسجل الاطلاع، ومجموعة بيانات منظمة الجمارك العالمية؛ نموذج بيانات منظمة الجمارك العالمية.",

    "Sila works beside MicroClear, and every decision stays in it": "صلة تعمل إلى جانب MicroClear، ويبقى كل قرار فيه",
    "The parties send": "الأطراف ترسل",
    "Each document comes from its source, into one file per shipment.": "يأتي كل مستند من مصدره، إلى ملف واحد لكل شحنة.",
    "Sila checks; customs reviews": "صلة تفحص والجمارك تراجع",
    "Rules check each document; the post sees the file before arrival.": "تفحص القواعد كل مستند، ويرى المركز الملف قبل الوصول.",
    "The broker files in MicroClear": "المخلّص يقدّم البيان في MicroClear",
    "From the checked sheet, as licensed brokers file today.": "من ورقة البيان المفحوصة، كما يقدّم المخلّصون المرخّصون اليوم.",
    "Customs decides in MicroClear": "الجمارك تقرر في MicroClear",
    "Risk, lane, duty and release, as today.": "المخاطر والمسار والرسوم والإفراج، كما هي اليوم.",
    "On Sila": "على صلة",
    "In MicroClear, as today": "في MicroClear، كما هي اليوم",
    "The broker records the declaration number, duty and release on the file, so every party sees where the goods stand.":
        "يسجّل المخلّص رقم البيان والرسوم والإفراج في الملف، فيرى كل طرف أين وصلت البضاعة.",
    "Officers sign in to Sila in a browser; MicroClear is untouched.": "يدخل الموظفون إلى صلة من المتصفح، ولا يُمَس MicroClear.",
    "The broker's role stays": "دور المخلّص باقٍ",
    "Licensed brokers file the declaration, from data already checked.": "يقدّم المخلّصون المرخّصون البيان، من بيانات مفحوصة مسبقًا.",
    "When customs chooses": "متى شاءت الجمارك",
    "The pre-arrival data, on the WCO Data Model, can feed MicroClear's risk engine under a data agreement.":
        "يمكن أن تغذّي بيانات ما قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية، محرّك المخاطر في MicroClear بموجب اتفاقية بيانات.",
    "Source: Cabinet Resolution 73/2015 (the single window); KGAC's import procedure in MicroClear; WCO Data Model; the Sila platform as deployed.":
        "المصدر: قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ إجراءات الاستيراد لدى الإدارة العامة للجمارك في MicroClear؛ نموذج بيانات منظمة الجمارك العالمية؛ منصة صلة كما هي منشورة.",

    # the approving authorities
    "Each authority sees its own shipments before arrival, checked against its own regulation": "ترى كل جهة شحناتها قبل الوصول، مفحوصةً مقابل لائحتها",
    "The plan, set before the goods land": "الخطة، محدّدة قبل وصول البضاعة",
    "Every authority Kuwait's tariff names": "كل جهة تسمّيها التعرفة الجمركية الكويتية",
    "Decisions stay in each authority's system": "القرارات تبقى في نظام كل جهة",

    "Each authority sets its plan before the goods arrive": "كل جهة تضع خطتها قبل وصول البضاعة",
    "Its shipments, from the tariff": "شحناتها، من التعرفة",
    "Each tariff line names the authorities whose approval it needs; their files reach them before arrival.": "يسمّي كل بند في التعرفة الجهات التي يحتاج إلى إجازتها، فتصلها ملفاتها قبل الوصول.",
    "Documents against its regulation": "المستندات مقابل لائحتها",
    "Food: health and halal certificates, batches and expiry. Industry: the conformity report and its evaluation.": "الغذاء: الشهادات الصحية وشهادات الحلال، والتشغيلات وتواريخ الانتهاء. الصناعة: تقرير المطابقة وتقييمه الفني.",
    "The plan, from its own rules": "الخطة، من قواعدها",
    "Inspection, samples and lab tests, each with the article behind it; where the law leaves a choice, the inspector makes it.": "المعاينة والعيّنات والفحوص المخبرية، ولكل منها المادة التي تستند إليها؛ وحيث يترك القانون خيارًا، يقرره المفتش.",
    "Measures on every file they cover": "الإجراءات على كل ملف تشمله",
    "A product suspended, or sampled for a hazard, shows on every consignment it covers.": "المنتج الموقوف، أو الخاضع لأخذ العيّنات بسبب خطر، يظهر على كل إرسالية يشملها.",
    "Decisions stay in its own system": "القرارات تبقى في نظامها",
    "Warehouse releases and outcomes are decided there and recorded on the file with the authority's reference.": "يُبَتّ في الإفراج إلى المستودع وفي النتائج هناك، وتُسجَّل في الملف برقم مرجع الجهة.",
    "Industry authority: port inspection set for a shipment still at sea": "هيئة الصناعة: معاينة في الميناء محدّدة لشحنة لا تزال في البحر",
    "Source: PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, path Art. 32, samples Art. 34–37, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks of the Sila platform as deployed.":
        "المصدر: الهيئة العامة للغذاء والتغذية: القرار الوزاري رقم 6/2023 (المستندات المواد 15–27، والمسار المادة 32، والعيّنات المواد 34–37، والإجراءات المواد 57–58)؛ الهيئة العامة للصناعة: أدلة KUCAS؛ مكاتب الجهات الرقابية في منصة صلة كما هي منشورة.",

    "16 authorities approve imports; each can see its own early": "16 جهة تُجيز الواردات، ويمكن لكل منها أن ترى شحناتها مبكرًا",
    "Ministry of Commerce and Industry": "وزارة التجارة والصناعة",
    "Public Authority for Food and Nutrition": "الهيئة العامة للغذاء والتغذية",
    "Public Authority for Agriculture Affairs and Fish Resources": "الهيئة العامة لشؤون الزراعة والثروة السمكية",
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
    "At no cost to it, with nothing to install.": "دون أي تكلفة عليها، ودون تثبيت أي شيء.",
    "Its decisions in its own system": "قراراتها في نظامها",
    "Recorded on the file with its reference.": "تُسجَّل في الملف برقم مرجعها.",
    "Sila holds 34 laws and regulations article by article, about 2,300 provisions, and reads the government sources it cites every week.":
        "تحفظ صلة 34 قانونًا ولائحة مادةً مادة، نحو 2,300 حكم، وتقرأ المصادر الحكومية التي تستند إليها كل أسبوع.",
    "Source: Kuwait's customs tariff (the approving bodies by number); Cabinet Resolution 73/2015; PAFN Resolution 6/2023; PAI's KUCAS guidelines; the regulatory corpus of the Sila platform (Oct 2026).":
        "المصدر: التعرفة الجمركية الكويتية (الجهات المُجيزة بأرقامها)؛ قرار مجلس الوزراء رقم 73/2015؛ قرار الهيئة العامة للغذاء والتغذية رقم 6/2023؛ أدلة KUCAS لدى الهيئة العامة للصناعة؛ المدوّنة التنظيمية في منصة صلة (أكتوبر 2026).",

    # the state
    "The duty owed, from companies it can trust, on documents that can be proven": "الرسوم المستحقة، من شركات يمكنها الوثوق بها، على مستندات يمكن إثباتها",
    "Duty protected before it is assessed": "الرسوم محميّة قبل احتسابها",
    "Only verified companies act": "لا تتعامل إلا الشركات الموثّقة",
    "Every document and act provable": "كل مستند وكل إجراء قابل للإثبات",
    "Kuwait's agenda and commitments": "أولويات الكويت والتزاماتها",

    "The state protects its duty and the integrity of its trade": "الدولة تحمي رسومها ونزاهة تجارتها",
    "The duty owed": "الرسوم المستحقة",
    "Trade it can trust": "تجارة يمكن الوثوق بها",
    "Screened against sanctions lists and registries at registration, and watched every day after.": "تُفحص مقابل قوائم العقوبات والسجلات الرسمية عند التسجيل، وتُتابَع كل يوم بعد ذلك.",
    "No document used twice": "لا مستند يُستخدم مرتين",
    "An invoice or inspection report already used on another file is caught.": "تُكشف الفاتورة أو تقرير المعاينة المستخدم من قبل في ملف آخر.",
    "Values traced to their source": "القيم مردودة إلى مصدرها",
    "Each declared value can be read against the exporter's own signed invoice and export declaration.": "يمكن مطابقة كل قيمة مصرَّح بها بفاتورة المصدّر الموقّعة وبيان التصدير الصادر عنه.",
    "FATF outcomes were rated low in Kuwait's 2024 evaluation. Trade documents checked at their source narrow one laundering channel.":
        "نتائج قيّمتها مجموعة العمل المالي (فاتف) بمستوى منخفض في تقييم الكويت لعام 2024. والمستندات التجارية المفحوصة لدى مصدرها تضيّق إحدى قنوات غسل الأموال.",
    "Source: Customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); UN Comtrade, Kuwait 2024; Egypt: WCO News 99 (2022); FATF mutual evaluation of Kuwait (2024); Law 106/2013 on anti-money laundering.":
        "المصدر: الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ UN Comtrade، الكويت 2024؛ مصر: WCO News، العدد 99 (2022)؛ التقييم المتبادل للكويت من مجموعة العمل المالي (2024)؛ القانون رقم 106/2013 في شأن مكافحة غسل الأموال.",
    "A changed or deleted record shows, because each one is chained to those before it; once the batches go to a public chain, that holds against Sila too. The evidence outlives any one system.":
        "أي سجل يُعدَّل أو يُحذف ينكشف، لأن كل سجل مرتبط بما قبله؛ ومتى نُشرت الدفعات على سلسلة عامة، سرى ذلك على صلة نفسها أيضًا. والأدلة تدوم بعد أي نظام.",
    "Source: The Sila platform as deployed: the evidence ledger, open verification, signatures, company screening and the daily registry watch; Law 20/2014 on electronic transactions.":
        "المصدر: منصة صلة كما هي منشورة: سجل الأدلة، والتحقق المفتوح، والتوقيعات، وفحص الشركات، والمتابعة اليومية للسجلات؛ القانون رقم 20/2014 في شأن المعاملات الإلكترونية.",

    "Built for Kuwait's customs agenda and its international commitments": "مبنية لأولويات الجمارك الكويتية والتزامات الكويت الدولية",
    "Kuwait's commitments:": "التزامات الكويت:",
    "pre-arrival processing (WTO Trade Facilitation Agreement, Art. 7.1) and advance electronic information (WCO SAFE Framework). Sila's data is laid out on the WCO Data Model.":
        "المعالجة قبل الوصول (اتفاقية تيسير التجارة لمنظمة التجارة العالمية، المادة 7.1) والمعلومات الإلكترونية المسبقة (إطار SAFE لمنظمة الجمارك العالمية). وبيانات صلة منظَّمة وفق نموذج بيانات منظمة الجمارك العالمية.",
    "Source: GCC customs link (2 Jan 2026); KGAC Instruction 24/2026 (13 May 2026); KGAC at the WCO Council (Times Kuwait, 28 Jun 2026); the Saudi–Kuwait land link; WTO TFA Art. 7.1; WCO SAFE Framework.":
        "المصدر: الربط الجمركي الخليجي (2 يناير 2026)؛ التعليمات الجمركية رقم 24/2026 (13 مايو 2026)؛ الإدارة العامة للجمارك في مجلس منظمة الجمارك العالمية (Times Kuwait، 28 يونيو 2026)؛ الربط البري السعودي الكويتي؛ اتفاقية تيسير التجارة، المادة 7.1؛ إطار SAFE لمنظمة الجمارك العالمية.",

    # government grade
    "Built to government grade from the first day": "بمعايير حكومية من اليوم الأول",
    "Decisions stay with their owner": "القرار لصاحبه",
    "Sila never grants what customs or an authority decides; it carries the request and records the decision with its reference.":
        "لا تمنح صلة أبدًا ما تقرره الجمارك أو أي جهة؛ بل تنقل الطلب وتسجّل القرار برقم مرجعه.",
    "Fixed rules, not AI judgement": "قواعد ثابتة، لا أحكام ذكاء اصطناعي",
    "Every check is a fixed rule citing its article. AI only reads uploads into fields, and the sender confirms what it read.":
        "كل فحص قاعدة ثابتة تستند إلى مادتها. ولا يتعدى الذكاء الاصطناعي قراءة المستندات المرفوعة إلى حقولها، ويؤكد المرسل ما قرأه.",
    "Each sees what it needs": "كلٌّ يرى ما يحتاج إليه",
    "Customs and each authority see the documents they use, and every party only what its role needs.": "ترى الجمارك وكل جهة المستندات التي تستخدمها، ولا يرى كل طرف إلا ما يحتاج إليه دوره.",
    "Every opening logged": "كل اطلاع مسجَّل",
    "Who opened which file, and when, in an access log the trader can see too.": "من اطّلع على أي ملف ومتى، في سجل اطلاع يراه التاجر أيضًا.",
    "Signed and provable": "موقَّع وقابل للإثبات",
    "Binding acts are signed; every record is fingerprinted and chained to those before it.": "الإجراءات الملزمة موقَّعة، ولكل سجل بصمة ترتبط بما قبله.",
    "Rules signed by the post": "قواعد يعتمدها المركز",
    "The head of each post approves the rules its files run under.": "يعتمد رئيس كل مركز القواعد التي تسري على ملفاته.",
    "Arabic first": "العربية أولًا",
    "Every screen and every rule in Arabic and English.": "كل شاشة وكل قاعدة بالعربية والإنجليزية.",
    "Built for a host in Kuwait": "مبنية للاستضافة في الكويت",
    "Security controls and audit to government grade.": "ضوابط أمنية وتدقيق بمعايير حكومية.",
    "Source: The Sila platform as deployed: authorisation per action, the access log, signatures and the evidence ledger, post rule sign-off; Sila's AI scope; Law 20/2014 on electronic transactions.":
        "المصدر: منصة صلة كما هي منشورة: الصلاحيات لكل إجراء، وسجل الاطلاع، والتوقيعات وسجل الأدلة، واعتماد قواعد المركز؛ نطاق الذكاء الاصطناعي في صلة؛ القانون رقم 20/2014 في شأن المعاملات الإلكترونية.",

    # how to start
    "Start with one post: free, with nothing to integrate": "البداية بمركز واحد: مجانًا ودون أي ربط تقني",
    "A letter names one post": "خطاب يسمّي مركزًا واحدًا",
    "Customs, and any authority that wishes, names a post to start with.": "تسمّي الجمارك، وأي جهة ترغب، مركزًا للبدء به.",
    "Its officers sign in": "موظفوه يدخلون",
    "Sila adds the head of the post, who adds the officers.": "تضيف صلة رئيس المركز، وهو يضيف الموظفين.",
    "Brokers share their files": "المخلّصون يشاركون ملفاتهم",
    "Brokers on Sila share their files for that post with it before arrival.": "يشارك المخلّصون على صلة ملفاتهم الخاصة بذلك المركز معه قبل الوصول.",
    "The results are measured": "النتائج تُقاس",
    "At the post, against the months before.": "في المركز، مقارنةً بالأشهر السابقة.",
    "What the post measures": "ما يقيسه المركز",
    "Days from arrival to release": "الأيام من الوصول إلى الإفراج",
    "Questions per declaration": "الاستفسارات لكل بيان",
    "Documents rejected at the counter": "المستندات المرفوضة عند الشباك",
    "Duty at stake found before arrival": "الرسوم المعرّضة للخطر المكتشفة قبل الوصول",
    "No cost to customs or the authorities": "دون أي تكلفة على الجمارك أو الجهات الرقابية",
    "MicroClear and each authority's system untouched": "لا يُمَس MicroClear ولا نظام أي جهة",
    "Every decision stays with customs and the authorities": "يبقى كل قرار للجمارك والجهات الرقابية",
    "Any post or authority can join on the same terms": "يمكن لأي مركز أو جهة الانضمام بالشروط نفسها",
    "Source: The Sila platform as deployed: posts, officers and heads; pre-arrival sharing on by default; the integrity brief.":
        "المصدر: منصة صلة كما هي منشورة: المراكز والموظفون ورؤساؤها؛ المشاركة قبل الوصول مفعّلة افتراضيًا؛ تقرير النزاهة.",

    # close
    "sila.team.kw@gmail.com": "sila.team.kw@gmail.com",
}


def text(core):
    return TEXT.get(core) or plan_ar.text(core)


bidi = plan_ar.bidi
