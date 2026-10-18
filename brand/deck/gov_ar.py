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

    # customs
    "The pre-arrival desk at every post": "مكتب ما قبل الوصول في كل مركز",

    "Source: The Sila platform as it runs, on its sample files (15 Oct 2026): the customs desk.":
        "المصدر: منصة صلة كما تعمل، على ملفاتها النموذجية (15 أكتوبر 2026): مكتب الجمارك.",

    "Value against the export declaration": "القيمة مقابل بيان التصدير",
    "A pointer, never a customs value": "مؤشر، وليس قيمة جمركية أبدًا",
    "The transaction value stays the basis, as the WTO Valuation Agreement sets it; the officer decides, and traders never see the benchmark.":
        "تبقى قيمة الصفقة هي الأساس، كما تقرر اتفاقية التقييم الجمركي لمنظمة التجارة العالمية؛ والقرار للموظف، ولا يرى التجار القيمة المرجعية.",

    "On Sila": "على صلة",

    # the approving authorities
    "Decisions stay in each authority's system": "القرارات تبقى في نظام كل جهة",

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
    "A desk for its officers": "مكتب لموظفيها",
    "Its decisions in its own system": "قراراتها في نظامها",

    # the state
    "Kuwait's agenda and commitments": "أولويات الكويت والتزاماتها",

    # government grade
    "Fixed rules, not AI judgement": "قواعد ثابتة، لا أحكام ذكاء اصطناعي",
    "Every check is a fixed rule citing its article. AI only reads uploads into fields, and the sender confirms what it read.":
        "كل فحص قاعدة ثابتة تستند إلى مادتها. ولا يتعدى الذكاء الاصطناعي قراءة المستندات المرفوعة إلى حقولها، ويؤكد المرسل ما قرأه.",

    # restructure: the overview, then customs, the authorities and government as a whole
    "On government's terms.": "بشروط الحكومة.",
    "Shipping agent": "الوكيل الملاحي",
    "The approving authorities": "الجهات التي تُجيز الواردات",
    "Each document checked as it comes in": "كل مستند يُفحص فور وروده",
    "Before the goods arrive": "قبل وصول البضاعة",

    # customs, today and with Sila
    "With Sila": "مع صلة",

    # the review of 16 Oct: shared files, issuers, what is built
    'A new rule applies at a post once its head signs it.': 'لا تسري قاعدة جديدة في مركز إلا بعد أن يعتمدها رئيسه.',
    'Built for government use': 'مبنية للاستخدام الحكومي',
    'Customs and the authorities that approve imports see the documents of each shipment shared with them, sent by the parties that issued them and checked, before the goods land.':
        'تطّلع الجمارك والجهات التي تُجيز الواردات على مستندات كل شحنة تُرسَل إليها، مُرسَلةً من مُصدريها ومفحوصةً، قبل وصول البضاعة.',
    'Each import shared with the post, checked and ranked before it lands':
        'كل شحنة واردة تُرسَل إلى المركز، مفحوصة ومرتّبة قبل وصولها',
    'Imports checked before they arrive': 'الواردات مفحوصة قبل وصولها',
    'Sent by their issuers': 'مُرسَلة من مُصدريها',

    "Aligned with Kuwait's customs agenda and commitments":
        'متوافقة مع أولويات الجمارك الكويتية والتزامات الكويت',

    # the deck as rewritten on 18 Oct 2026
    'One checked file per import, with government before arrival':
        'ملف واحد مفحوص لكل شحنة واردة، تطّلع عليه الحكومة قبل الوصول',
    'It puts everyone around a shipment into one ecosystem: importers, exporters, forwarders, shipping agents, brokers, banks, customs and the authorities that approve imports. Each document is sent once by its source, checked, and used by every party that needs it.':
        'تجمع كل من حول الشحنة في منظومة واحدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين والبنوك والجمارك والجهات التي تُجيز الواردات. يُرسَل كل مستند مرة واحدة من مصدره، فيُفحَص، ويستخدمه كل طرف يحتاج إليه.',
    'Today, customs sees most imports only once they are in port.':
        'اليوم، لا ترى الجمارك معظم الواردات إلا بعد دخولها الميناء.',
    'Ships file their manifest up to 36 hours after entering port and aircraft on landing; land imports may be pre-cleared since May 2026, but on the same scanned papers. Nobody checks those papers with their issuers: brokers retype them, the authorities first see a shipment at its declaration, and errors surface at the counter while the goods wait.':
        'تقدّم السفن بيان حمولتها خلال 36 ساعة من دخول الميناء، والطائرات عند هبوطها؛ ويجوز منذ مايو 2026 تخليص الواردات البرية مسبقًا، لكن على النسخ الممسوحة نفسها. ولا يتحقق أحد من تلك المستندات لدى مُصدِريها: يعيد المخلّصون إدخالها، ولا ترى الجهات الشحنة إلا عند بيانها، وتظهر الأخطاء عند الشباك والبضاعة تنتظر.',
    'With Sila, the time in transit becomes working time.':
        'مع صلة، يصبح وقت النقل وقت عمل.',
    "Every document is checked against the others, Kuwait's tariff and the law as it arrives, and errors go back to their sender at origin. Customs gets each file ranked, with the duty at stake; each authority plans its inspection and tests; the declaration is ready when the goods land.":
        'يُفحص كل مستند عند وصوله مقابل المستندات الأخرى والتعرفة الجمركية الكويتية والقانون، وتعود الأخطاء إلى مرسلها في المنشأ. وتتلقى الجمارك كل ملف مرتّبًا مع الرسوم المعرّضة للخطر، وتخطط كل جهة لمعاينتها وفحوصها، ويكون البيان جاهزًا عند وصول البضاعة.',
    "Free for every government entity, its branches and posts. Sila works beside the Kuwaiti customs system and each authority's own system, and replaces neither: every decision is taken there, and Sila records it with that system's reference.":
        'مجانية لكل جهة حكومية وفروعها ومراكزها. تعمل صلة إلى جانب نظام الجمارك الكويتي ونظام كل جهة، ولا تحلّ محلّ أيٍّ منهما: كل قرار يُتخذ هناك، وتسجّله صلة برقم مرجعه في ذلك النظام.',
    'For Kuwait':
        'للكويت',
    'Every shared import ranked before it lands, with the duty at stake':
        'كل شحنة واردة مُرسَلة مرتّبة قبل وصولها، مع الرسوم المعرّضة للخطر',
    'Their own shipments before arrival, checked against their regulation':
        'شحناتها قبل الوصول، مفحوصةً وفق لوائحها',
    'Duty protected, trade faster and cheaper, records that hold up':
        'رسوم محميّة، وتجارة أسرع وأقل كلفة، وسجلات يُعتدّ بها',
    'Source: GCC Common Customs Law Art. 30, 36 and 39 (cargo manifests on arrival); KGAC Instruction 24/2026 (land pre-clearance, 13 May 2026); Cabinet Resolution 73/2015 (the single window); the Sila platform as built.':
        'المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المواد 30 و36 و39 (بيانات الحمولة عند الوصول)؛ التعليمات الجمركية رقم 24/2026 (التخليص المسبق للواردات البرية، 13 مايو 2026)؛ قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ منصة صلة كما هي مبنية.',
    'Every check written from Kuwaiti and Gulf law':
        'كل فحص مكتوب من القانون الكويتي والخليجي',
    'Undervaluation and false origin, before assessment':
        'خفض القيمة والمنشأ غير الصحيح، قبل التقدير',
    'Any paper verified, any file found':
        'التحقق من أي مستند، والوصول إلى أي ملف',
    'Beside the Kuwaiti customs system':
        'إلى جانب نظام الجمارك الكويتي',
    'Every import checked before arrival, by sea, air or land':
        'كل شحنة واردة مفحوصة قبل الوصول، بحرًا أو جوًا أو برًا',
    'Cargo data once in port':
        'بيانات الشحنة بعد دخول الميناء',
    'Ships file their manifest up to 36 hours after entering port, aircraft on landing (GCC Common Customs Law Art. 30, 39); land pre-clearance runs on the same scans.':
        'تقدّم السفن بيان حمولتها خلال 36 ساعة من دخول الميناء، والطائرات عند هبوطها (قانون الجمارك الموحد، المادتان 30 و39)؛ والتخليص المسبق البري يجري على النسخ الممسوحة نفسها.',
    'Every mode, before arrival':
        'كل وسائل النقل، قبل الوصول',
    "The post sees each shared import, with its arrival date, from the supplier's invoice on, by sea, air or land; the other documents follow as they are sent.":
        'يرى المركز كل شحنة واردة مُرسَلة إليه، مع موعد وصولها، ابتداءً من فاتورة المورّد، بحرًا أو جوًا أو برًا، وتلحق بها المستندات الأخرى عند إرسالها.',
    'Papers nobody can verify':
        'مستندات لا يمكن التحقق منها',
    'Scans by e-mail and WhatsApp, retyped by the broker into the customs system; a forged invoice or certificate looks genuine.':
        'نسخ ممسوحة عبر البريد الإلكتروني وواتساب، يعيد المخلّص إدخالها في النظام الجمركي، وتبدو الفاتورة أو الشهادة المزوّرة أصلية.',
    'Each document comes from the party that issued it, fingerprinted on arrival, and is checked against the others, the tariff and the law.':
        'يأتي كل مستند من الجهة التي أصدرته، وتُسجَّل بصمته عند وصوله، ويُفحص مقابل المستندات الأخرى والتعرفة والقانون.',
    'Duty on values nobody checked':
        'رسوم على قيم لم يتحقق منها أحد',
    'About KD 240m of customs revenue a year is assessed on those copies; KD 2.6bn of GCC and Arab imports enter duty free on certificates nobody checks.':
        'نحو 240 مليون د.ك من الإيرادات الجمركية سنويًا تُقدَّر على تلك النسخ، و2.6 مليار د.ك من الواردات الخليجية والعربية تدخل معفاة بشهادات لا يتحقق منها أحد.',
    'The duty at stake, before assessment':
        'الرسوم المعرّضة للخطر، قبل التقدير',
    "Low values and duty-free claims their certificate doesn't back are flagged before arrival, each with the duty it would cost Kuwait.":
        'تُعلَّم قبل الوصول القيم المنخفضة ومطالبات الإعفاء التي لا تسندها شهاداتها، كلٌّ مع الرسوم التي ستخسرها الكويت.',
    'Problems found while the goods wait':
        'مشكلات تُكتشف والبضاعة تنتظر',
    'A wrong or missing certificate is fetched from abroad after landing; port storage and demurrage run meanwhile.':
        'تُطلب الشهادة الخاطئة أو الناقصة من الخارج بعد الوصول، وتتراكم في الأثناء رسوم التخزين في الميناء وغرامات التأخير.',
    'Fixed before departure':
        'تُصحَّح قبل الشحن',
    'Errors go back to their sender at origin; the declaration is ready when the goods land.':
        'تعود الأخطاء إلى مرسلها في المنشأ، ويكون البيان جاهزًا عند وصول البضاعة.',
    'Where the documents come first:':
        'حيث تسبق المستندات البضاعة:',
    'Egypt cut release from 16–29 days to 3–9 and reported 13% more tax revenue; Saudi Arabia, with documents 72 hours ahead, cut clearance from 12 days to about 2 hours.':
        'خفّضت مصر مدة الإفراج من 16–29 يومًا إلى 3–9 أيام، وأعلنت زيادة إيراداتها الضريبية 13%؛ وخفّضت السعودية، بتقديم المستندات قبل الوصول بـ72 ساعة، مدة التخليص من 12 يومًا إلى نحو ساعتين.',
    'Source: GCC Common Customs Law Art. 30, 36, 39; KGAC Instruction 24/2026; customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); imports by partner: UN Comtrade, Kuwait 2024; Egypt: WCO News 99 (2022) and CargoX; Saudi Arabia: ZATCA (2022).':
        'المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المواد 30 و36 و39؛ التعليمات الجمركية رقم 24/2026؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ الواردات حسب الشريك: UN Comtrade، الكويت 2024؛ مصر: WCO News، العدد 99 (2022)، وCargoX؛ السعودية: هيئة الزكاة والضريبة والجمارك (2022).',
    'Each post sees its imports before arrival, riskiest first':
        'يرى كل مركز وارداته قبل الوصول، الأعلى خطورة أولًا',
    'What is coming, before it lands':
        'ما هو قادم، قبل وصوله',
    "Each shared import at the post, by sea, air or land, with its arrival date, from the supplier's invoice on.":
        'كل شحنة واردة مُرسَلة إلى المركز، بحرًا أو جوًا أو برًا، مع موعد وصولها، ابتداءً من فاتورة المورّد.',
    'The riskiest files first':
        'الملفات الأعلى خطورة أولًا',
    "Ordered by what the checks found: an invoice already used on another file, a value far below Kuwait's import price, a duty-free claim its certificate doesn't back.":
        'مرتّبة بحسب ما كشفته الفحوص: فاتورة مستخدمة في ملف آخر، وقيمة أقل بكثير من سعر استيراد الكويت، ومطالبة بالإعفاء لا تسندها شهادتها.',
    'Each finding with its reason':
        'كل ملاحظة مع سببها',
    'Every signal names the rule that raised it and, for value and origin, the duty at stake.':
        'يذكر كل مؤشر القاعدة التي أثارته، ومع القيمة والمنشأ الرسومَ المعرّضة للخطر.',
    'Acted on before arrival':
        'الإجراء قبل الوصول',
    "One press asks the importer for a document, or marks the file reviewed; the importer's checklist shows it at once.":
        'بضغطة واحدة يُطلب من المستورد مستند، أو يُعلَّم الملف بأنه رُوجع، وتُظهر ذلك قائمة المستورد فورًا.',
    'The officer decides':
        'القرار للموظف',
    'Signals point; risk, lanes and release stay in the Kuwaiti customs system.':
        'المؤشرات ترشد، والمخاطر والمسارات والإفراج تبقى في نظام الجمارك الكويتي.',
    "A post's desk: a reused invoice, a duty-free claim that fails, weights that disagree":
        'مكتب أحد المراكز: فاتورة مستخدمة من قبل، ومطالبة بالإعفاء لا تثبت، وأوزان لا تتطابق',
    'Inspection where the checks found something:':
        'المعاينة حيث وجدت الفحوص شيئًا:',
    "compliant files move, and the officer's time goes to the few that need it.":
        'تمضي الملفات الممتثلة، ويذهب وقت الموظف إلى القليل الذي يحتاجه.',
    'Every check is written from Kuwaiti and Gulf law, and cites it':
        'كل فحص مكتوب من القانون الكويتي والخليجي، ويستشهد به',
    'The check':
        'الفحص',
    'What it catches':
        'ما يكشفه',
    'The law it is written from':
        'القانون الذي كُتب منه',
    'Tariff codes and prohibitions':
        'بنود التعرفة والمحظورات',
    "A code that isn't in Kuwait's tariff, or goods the tariff prohibits":
        'بند غير موجود في التعرفة الجمركية الكويتية، أو بضاعة تحظرها التعرفة',
    "Kuwait's customs tariff; GCC Common Customs Law Art. 29 (classification by the Harmonized System)":
        'التعرفة الجمركية الكويتية؛ قانون الجمارك الموحد، المادة 29 (التصنيف وفق النظام المنسق)',
    'Approvals the goods need':
        'الموافقات التي تحتاجها البضاعة',
    'The authority whose approval each line needs, and whether it is on file':
        'الجهة التي يحتاج كل بند إلى موافقتها، وهل الموافقة في الملف',
    "Kuwait's customs tariff (the approving bodies by line); Cabinet Resolution 73/2015":
        'التعرفة الجمركية الكويتية (الجهات المُجيزة لكل بند)؛ قرار مجلس الوزراء رقم 73/2015',
    'The invoice':
        'الفاتورة',
    "No supplier's invoice, or one already used on another file":
        'لا فاتورة من المورّد، أو فاتورة مستخدمة في ملف آخر',
    'GCC Common Customs Law Art. 27(1) (an original invoice with every declaration), Art. 143(11) (false or fabricated documents)':
        'قانون الجمارك الموحد، المادة 27 (1) (فاتورة أصلية مع كل بيان)، والمادة 143 (11) (المستندات الكاذبة أو المصطنعة)',
    'The value':
        'القيمة',
    'A line far below what Kuwait pays for the same product from the same country':
        'بند أقل بكثير مما تدفعه الكويت للمنتج نفسه من البلد نفسه',
    'GCC Common Customs Law Art. 26–27; WTO Customs Valuation Agreement (the transaction value stays the basis)':
        'قانون الجمارك الموحد، المادتان 26–27؛ اتفاقية التقييم الجمركي لمنظمة التجارة العالمية (تبقى قيمة الصفقة هي الأساس)',
    'Duty-free origin':
        'المنشأ المعفى',
    "A GCC or Arab origin its certificate doesn't back, or goods out of a free zone":
        'منشأ خليجي أو عربي لا تسنده شهادته، أو بضاعة خارجة من منطقة حرة',
    'GCC Economic Agreement (2001) Art. 1–3; GCC Common Customs Law Art. 15, 25, 85, 88; GAFTA rules of origin':
        'الاتفاقية الاقتصادية بين دول مجلس التعاون (2001)، المواد 1–3؛ قانون الجمارك الموحد، المواد 15 و25 و85 و88؛ قواعد المنشأ لمنطقة التجارة الحرة العربية الكبرى',
    'Packages and weights':
        'الطرود والأوزان',
    'Counts and weights that differ between the invoice, the packing list and the transport document':
        'أعداد وأوزان تختلف بين الفاتورة وقائمة التعبئة ومستند النقل',
    "GCC Common Customs Law Art. 30 (the manifest's contents), Art. 34 (shortages against the manifest)":
        'قانون الجمارك الموحد، المادة 30 (محتويات بيان الحمولة)، والمادة 34 (النقص عن بيان الحمولة)',
    'Health and halal certificates, batches and expiry dates':
        'الشهادات الصحية وشهادات الحلال، والتشغيلات وتواريخ الانتهاء',
    'PAFN Resolution 6/2023 Art. 15–27':
        'قرار الهيئة العامة للغذاء والتغذية رقم 6/2023، المواد 15–27',
    'Conformity':
        'المطابقة',
    'The proof of conformity Kuwait accepts for the goods, and its validity on arrival':
        'إثبات المطابقة الذي تقبله الكويت للبضاعة، وصلاحيته عند الوصول',
    "PAI's KUCAS guidelines; GSO technical regulation BD-142004-01":
        'أدلة KUCAS لدى الهيئة العامة للصناعة؛ اللائحة الفنية الخليجية BD-142004-01',
    'Who sent and signed':
        'من أرسل ومن وقّع',
    "Each document's sender, its fingerprint, and the signatures on binding acts":
        'مرسل كل مستند، وبصمته، والتوقيعات على الإجراءات الملزمة',
    'Law 20/2014 on electronic transactions Art. 3, 14':
        'القانون رقم 20/2014 في شأن المعاملات الإلكترونية، المادتان 3 و14',
    'Fixed rules':
        'قواعد ثابتة',
    'The same file always gets the same answer; AI only reads uploads into fields.':
        'يحصل الملف نفسه دائمًا على النتيجة نفسها، والذكاء الاصطناعي يقتصر على قراءة الملفات المرفوعة إلى حقول.',
    'The article on every finding':
        'المادة على كل ملاحظة',
    'Customs sees which rule raised each finding, and the law behind it.':
        'ترى الجمارك القاعدة التي أثارت كل ملاحظة، والقانون الذي تستند إليه.',
    'Signed by each post':
        'يوقّعها كل مركز',
    'A new or changed rule applies at a post once its head signs it.':
        'تسري القاعدة الجديدة أو المعدّلة في المركز بعد أن يوقّعها رئيسه.',
    "Source: Kuwait's customs tariff; GCC Common Customs Law (Law 10/2003) and its rules of implementation; GCC Economic Agreement (2001); GAFTA rules of origin; WTO Customs Valuation Agreement; PAFN Resolution 6/2023; PAI's KUCAS guidelines; Law 20/2014; the rules core of the Sila platform.":
        'المصدر: التعرفة الجمركية الكويتية؛ قانون الجمارك الموحد (القانون رقم 10/2003) ولائحته التنفيذية؛ الاتفاقية الاقتصادية بين دول مجلس التعاون (2001)؛ قواعد المنشأ لمنطقة التجارة الحرة العربية الكبرى؛ اتفاقية التقييم الجمركي لمنظمة التجارة العالمية؛ قرار الهيئة العامة للغذاء والتغذية رقم 6/2023؛ أدلة KUCAS لدى الهيئة العامة للصناعة؛ القانون رقم 20/2014؛ محرّك القواعد في منصة صلة.',
    'Undervaluation and false origin, caught before assessment':
        'خفض القيمة والمنشأ غير الصحيح، يُكشفان قبل التقدير',
    "Value against Kuwait's own import prices":
        'القيمة مقابل أسعار استيراد الكويت نفسها',
    'Each invoice line is set against what Kuwait paid for the same product from the same country, in its official trade statistics.':
        'يُقارَن كل بند في الفاتورة بما دفعته الكويت للمنتج نفسه من البلد نفسه، في إحصاءاتها التجارية الرسمية.',
    'A line under half that price is flagged for a close look, with the duty the gap would cost.':
        'يُعلَّم البند الذي يقل عن نصف ذلك السعر للتدقيق، مع الرسوم التي يكلّفها الفرق.',
    "Where the exporter's own export declaration is on file, its quantities and values are compared with the invoice, line by line.":
        'حين يكون بيان التصدير الخاص بالمصدّر في الملف، تُقارَن كمياته وقيمه بالفاتورة بندًا بندًا.',
    'An invoice lower than what the exporter declared to its own customs is flagged.':
        'تُعلَّم الفاتورة التي تقل عمّا صرّح به المصدّر لجمارك بلده.',
    'Duty-free origin, backed or not':
        'المنشأ المعفى، مُسنَد أم لا',
    "GCC and Arab goods enter duty free on a certificate of origin. Sila checks its form, that it was issued in that country, that it names a producer registered there, and that the goods don't come out of a free zone.":
        'تدخل البضائع الخليجية والعربية معفاة بشهادة منشأ. وتفحص صلة نموذجها، وأنها صادرة في ذلك البلد، وأنها تسمّي منتجًا مسجّلًا فيه، وأن البضاعة غير خارجة من منطقة حرة.',
    'A claim that fails shows the duty it would waive.':
        'المطالبة التي لا تثبت تُظهر الرسوم التي كانت ستُعفى.',
    'Where revenue leaks':
        'أين تتسرّب الإيرادات',
    'About KD 240m of customs revenue a year rests on declared values, and KD 2.6bn of GCC and Arab imports enter duty free on certificates of origin.':
        'نحو 240 مليون د.ك من الإيرادات الجمركية سنويًا تقوم على القيم المصرّح بها، و2.6 مليار د.ك من الواردات الخليجية والعربية تدخل معفاة بشهادات منشأ.',
    'Found before assessment':
        'تُكتشف قبل التقدير',
    "Each finding shows the duty at stake, file by file and in each post's monthly brief, while the declaration can still be questioned, not years later in an audit.":
        'تُظهر كل ملاحظة الرسوم المعرّضة للخطر، ملفًا ملفًا وفي تقرير النزاهة الشهري لكل مركز، والبيان لا يزال قابلًا للمراجعة، لا بعد سنوات في تدقيق لاحق.',
    "Source: UN Comtrade, Kuwait's imports (CIF) by product and partner, 2023–2024; customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); GCC Common Customs Law (Law 10/2003) Art. 15, 25–27, 85 and 88; the GCC Economic Agreement (2001); GAFTA rules of origin; WTO Customs Valuation Agreement.":
        'المصدر: UN Comtrade، واردات الكويت (سيف) حسب المنتج والشريك، 2023–2024؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ قانون الجمارك الموحد (القانون رقم 10/2003)، المواد 15 و25–27 و85 و88؛ الاتفاقية الاقتصادية بين دول مجلس التعاون (2001)؛ قواعد المنشأ لمنطقة التجارة الحرة العربية الكبرى؛ اتفاقية التقييم الجمركي لمنظمة التجارة العالمية.',
    'Officers verify any paper in seconds, and find any file':
        'يتحقق الموظفون من أي مستند في ثوانٍ، ويصلون إلى أي ملف',
    'Verify a paper at the counter or in the yard':
        'التحقق من مستند عند الشباك أو في الساحة',
    'Every document printed from Sila, and the check report attached to each declaration, carries a QR code. Scanning it shows who sent the document, when, and whether this copy matches the original.':
        'يحمل كل مستند يُطبع من صلة، وتقرير الفحص المرفق بكل بيان، رمز QR. ومسحه يُظهر من أرسل المستند ومتى، وهل تطابق هذه النسخة الأصل.',
    'Find any shared file':
        'الوصول إلى أي ملف مُرسَل',
    'By declaration, bill of lading, air waybill, road consignment note, container or truck plate: the documents and checks behind it, in one place.':
        'برقم البيان أو بوليصة الشحن أو بوليصة الشحن الجوي أو سند الشحن البري أو الحاوية أو لوحة الشاحنة: المستندات والفحوص وراءه في مكان واحد.',
    'Ask once, tracked to the answer':
        'سؤال واحد، متابَع حتى الإجابة',
    "A question or a document asked for lands on the importer's checklist with the officer's date, and is answered in the file.":
        'يصل السؤال أو المستند المطلوب إلى قائمة المستورد بالموعد الذي حدده الموظف، ويُجاب عنه في الملف.',
    'The check report inside the declaration':
        'تقرير الفحص داخل البيان',
    "Each declaration filed from Sila carries Sila's check report in the Kuwaiti customs system, so the officer there sees what was checked.":
        'يحمل كل بيان يُقدَّم من صلة تقرير فحص صلة في نظام الجمارك الكويتي، فيرى الموظف هناك ما فُحص.',
    'A monthly integrity brief per post':
        'تقرير النزاهة الشهري لكل مركز',
    'Files, problems found, signals and the duty at stake, month by month, kept as a fingerprinted PDF for the head of the post.':
        'الملفات والمشكلات المكتشفة والمؤشرات والرسوم المعرّضة للخطر، شهرًا بشهر، محفوظة ملف PDF ذا بصمة لرئيس المركز.',
    "Data ready for Kuwait's systems":
        'بيانات جاهزة لأنظمة الكويت',
    'Each file downloads as an import declaration on the WCO Data Model, ready for customs to load when it chooses.':
        'يُنزَّل كل ملف بيانَ استيراد وفق نموذج بيانات منظمة الجمارك العالمية، جاهزًا لتحمّله الجمارك متى شاءت.',
    'Source: The Sila platform as built: verification by QR or number, look-up, questions, the filing package, the integrity brief, the WCO dataset; WCO Data Model.':
        'المصدر: منصة صلة كما هي مبنية: التحقق برمز QR أو بالرقم، والبحث، والأسئلة، وحزمة التقديم، وتقرير النزاهة، ومجموعة بيانات منظمة الجمارك العالمية؛ نموذج بيانات منظمة الجمارك العالمية.',
    'Every document and act on Sila can be proven, years later':
        'كل مستند وإجراء على صلة يمكن إثباته، ولو بعد سنوات',
    'By anyone, by QR or number':
        'من أي أحد، برمز QR أو بالرقم',
    'In a customs audit':
        'في التدقيق الجمركي',
    'Years later, the file as it was: who sent each document, when, and every version since.':
        'بعد سنوات، الملف كما كان: من أرسل كل مستند، ومتى، وكل نسخة منذ ذلك الحين.',
    'In a dispute or in court':
        'في النزاع أو أمام القضاء',
    'Electronic records and signatures carry legal effect under Law 20/2014 (Art. 3, 14); the record shows who signed what, and when.':
        'للسجلات والتوقيعات الإلكترونية أثرها القانوني وفق القانون رقم 20/2014 (المادتان 3 و14)، ويُظهر السجل من وقّع ماذا ومتى.',
    'Against forgery':
        'في مواجهة التزوير',
    'A paper that differs from what its issuer sent shows it at once; nobody, Sila included, can change a record unseen.':
        'يظهر فورًا أي مستند يختلف عمّا أرسله مُصدِره، ولا يستطيع أحد، ولا صلة نفسها، تغيير سجل دون أن يظهر ذلك.',
    'The evidence stands apart from Sila:':
        'الدليل مستقل عن صلة:',
    'each batch of records is sealed with a fingerprint anyone can check against the record, without asking Sila.':
        'تُختم كل دفعة من السجلات ببصمة يستطيع أي أحد مطابقتها مع السجل، دون الرجوع إلى صلة.',
    'Source: The Sila platform as built: the evidence ledger, open verification, signatures; Law 20/2014 on electronic transactions Art. 3 and 14.':
        'المصدر: منصة صلة كما هي مبنية: سجل الأدلة، والتحقق المفتوح، والتوقيعات؛ القانون رقم 20/2014 في شأن المعاملات الإلكترونية، المادتان 3 و14.',
    'Beside the Kuwaiti customs system; every decision stays in it':
        'إلى جانب نظام الجمارك الكويتي، وكل قرار يبقى فيه',
    'The parties send':
        'الأطراف ترسل',
    'Each document comes from its source, into one file per shipment.':
        'يأتي كل مستند من مصدره، إلى ملف واحد لكل شحنة.',
    'Sila checks; customs reviews':
        'صلة تفحص، والجمارك تراجع',
    'Rules check each document; the post sees a shared file before arrival.':
        'تفحص القواعد كل مستند، ويرى المركز الملف المُرسَل قبل الوصول.',
    'The broker files':
        'المخلّص يقدّم البيان',
    "In the Kuwaiti customs system, from the checked declaration sheet, with Sila's check report attached.":
        'في نظام الجمارك الكويتي، من ورقة البيان المفحوصة، مع إرفاق تقرير فحص صلة.',
    'Customs decides':
        'الجمارك تقرر',
    'Risk, lane, duty and release, in its own system, as today.':
        'المخاطر والمسار والرسوم والإفراج، في نظامها، كما هي اليوم.',
    'In the Kuwaiti customs system, as today':
        'في نظام الجمارك الكويتي، كما هو اليوم',
    'What changes for customs:':
        'ما يتغيّر للجمارك:',
    "each file is known, checked and ranked before arrival. What doesn't: how customs decides, and where.":
        'كل ملف معروف ومفحوص ومرتّب قبل الوصول. وما لا يتغيّر: كيف تقرر الجمارك وأين.',
    'In use from the first day':
        'قيد الاستخدام من اليوم الأول',
    'Officers open Sila from their own computers; the Kuwaiti customs system is not changed.':
        'يفتح الموظفون صلة من أجهزتهم، ولا يتغيّر نظام الجمارك الكويتي.',
    "The broker's role stays":
        'دور المخلّص باقٍ',
    'Licensed brokers file every declaration, from data already checked.':
        'يقدّم المخلّصون المرخَّصون كل بيان، من بيانات مفحوصة مسبقًا.',
    'Connected when customs chooses':
        'الربط متى اختارته الجمارك',
    "Sila's data, on the WCO Data Model, can feed the Kuwaiti customs system's risk engine once customs and the system's operator agree.":
        'يمكن لبيانات صلة، وفق نموذج بيانات منظمة الجمارك العالمية، أن تغذّي محرّك المخاطر في نظام الجمارك الكويتي متى وافقت الجمارك ومشغّل النظام.',
    "Source: Cabinet Resolution 73/2015 (the single window); KGAC's import procedure; WCO Data Model; the Sila platform as built.":
        'المصدر: قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ إجراءات الاستيراد في الإدارة العامة للجمارك؛ نموذج بيانات منظمة الجمارك العالمية؛ منصة صلة كما هي مبنية.',
    'Each authority sees its own shipments before arrival, checked against its own regulation':
        'ترى كل جهة شحناتها قبل الوصول، مفحوصةً وفق لوائحها',
    'The plan, set while the goods are in transit':
        'الخطة، تُحدَّد والبضاعة في الطريق',
    'The certificates Kuwait recognises, counted':
        'الشهادات التي تعترف بها الكويت، محتسبة',
    'Every authority the tariff names':
        'كل جهة تسمّيها التعرفة',
    'Each authority plans its shipments before they arrive':
        'كل جهة تخطط لشحناتها قبل وصولها',
    'On filing, after arrival':
        'عند تقديم البيان، بعد الوصول',
    'An authority first sees a shipment when its declaration reaches it, with the goods already in port.':
        'لا ترى الجهة الشحنة أول مرة إلا حين يصلها بيانها، والبضاعة في الميناء.',
    "From the supplier's invoice":
        'من فاتورة المورّد',
    'Its own shipments, named by their tariff lines, before arrival, by sea, air and land.':
        'شحناتها، محددة ببنود التعرفة، قبل الوصول، بحرًا وجوًا وبرًا.',
    'Planned after landing':
        'التخطيط بعد الوصول',
    'Inspection is booked and samples go to the lab once the goods are in; containers wait and food ages meanwhile.':
        'تُحجز المعاينة وتُرسل العيّنات إلى المختبر بعد وصول البضاعة، والحاويات تنتظر والغذاء يتقادم في الأثناء.',
    'Planned in transit':
        'التخطيط أثناء النقل',
    'Inspection, sampling and tests set before arrival, each with the article behind it; the inspector is ready when the goods land.':
        'المعاينة وسحب العيّنات والفحوص محددة قبل الوصول، كلٌّ مع المادة التي يستند إليها، والمفتش جاهز عند وصول البضاعة.',
    'Certificates found missing at the counter':
        'نقص الشهادات يُكتشف عند الشباك',
    'A missing or expired certificate is discovered with the goods in port, then fetched from abroad.':
        'تُكتشف الشهادة الناقصة أو المنتهية والبضاعة في الميناء، ثم تُطلب من الخارج.',
    'Certificates checked in the file':
        'الشهادات مفحوصة في الملف',
    'Health, halal and conformity certificates checked against the regulation and their validity; what is missing is asked from origin.':
        'الشهادات الصحية وشهادات الحلال والمطابقة مفحوصة وفق اللائحة وصلاحيتها، ويُطلب الناقص من المنشأ.',
    'Measures found late':
        'الإجراءات الاحترازية تُكتشف متأخرة',
    'A product suspended, or under a sampling order, shows only when its declaration reaches the authority.':
        'لا يظهر المنتج الموقوف أو الخاضع لقرار سحب عيّنات إلا حين يصل بيانه إلى الجهة.',
    'Measures before loading':
        'الإجراءات الاحترازية قبل الشحن',
    'A PAFN suspension or sampling order (Art. 57–58) shows on every consignment it covers, before the goods leave.':
        'يظهر قرار الهيئة العامة للغذاء والتغذية بالإيقاف أو بسحب العيّنات (المادتان 57–58) على كل إرسالية يشملها، قبل مغادرة البضاعة.',
    'Each authority decides in its own system. Its officer notes the plan on the file before arrival and, once the goods are in, the outcome with its reference.':
        'تقرر كل جهة في نظامها. يدوّن موظفها الخطة على الملف قبل الوصول، ثم النتيجة برقم مرجعها بعد وصول البضاعة.',
    'Source: Cabinet Resolution 73/2015 (the single window); PAFN: Ministerial Resolution 6/2023 (documents Art. 15–27, samples Art. 34–37, measures Art. 57–58); PAI: KUCAS guidelines; the agency desks as built.':
        'المصدر: قرار مجلس الوزراء رقم 73/2015 (النافذة الواحدة)؛ الهيئة العامة للغذاء والتغذية: القرار الوزاري رقم 6/2023 (المستندات المواد 15–27، والعيّنات المواد 34–37، والإجراءات الاحترازية المواد 57–58)؛ الهيئة العامة للصناعة: أدلة KUCAS؛ مكاتب الجهات الرقابية كما هي مبنية.',
    'The certificates Kuwait recognises count before arrival':
        'الشهادات التي تعترف بها الكويت تُحتسب قبل الوصول',
    'Industrial goods (PAI, KUCAS)':
        'السلع الصناعية (الهيئة العامة للصناعة، KUCAS)',
    'Kuwait Quality Mark: no tests':
        'علامة الجودة الكويتية: دون فحوص',
    'IECEE CB certificate: valid 3 years':
        'شهادة IECEE CB: صالحة 3 سنوات',
    'ISO/IEC 17025 accredited lab report: valid 2 years':
        'تقرير مختبر معتمد وفق ISO/IEC 17025: صالح سنتين',
    "A PAI-approved body's inspection report for each shipment":
        'تقرير فحص لكل شحنة من جهة معتمدة لدى الهيئة العامة للصناعة',
    'Gulf-regulated appliances (G-mark)':
        'الأجهزة الخاضعة للوائح الخليجية (علامة المطابقة الخليجية G)',
    "A GSO notified body's certificate":
        'شهادة من جهة مُخطَرة لدى هيئة التقييس الخليجية',
    "The maker's declaration of conformity":
        'إقرار المطابقة من الصانع',
    'Test reports only where there is doubt':
        'تقارير الفحص عند الشك فقط',
    'Food (PAFN)':
        'الغذاء (الهيئة العامة للغذاء والتغذية)',
    "Health certificate from the exporting country's authority":
        'شهادة صحية من الجهة المختصة في بلد التصدير',
    'Halal certificate from a body Kuwait accredits':
        'شهادة حلال من جهة تعتمدها الكويت',
    'A lab analysis helps; PAFN may still sample':
        'التحليل المخبري يساعد، وللهيئة أن تسحب عيّنات مع ذلك',
    'How Sila counts them':
        'كيف تحتسبها صلة',
    'Read and confirmed':
        'مقروءة ومؤكَّدة',
    'Each certificate is read from the upload into fields its sender confirms.':
        'تُقرأ كل شهادة من الملف المرفوع إلى حقول يؤكدها مرسلها.',
    'Valid on arrival':
        'صالحة عند الوصول',
    'Its expiry is checked against the arrival date, not the upload date.':
        'يُفحص تاريخ انتهائها مقابل موعد الوصول، لا تاريخ الرفع.',
    'Set against the goods':
        'مقابل البضاعة',
    'Each kind of goods is matched to the proof Kuwait accepts for it.':
        'يُطابَق كل نوع من البضائع مع الإثبات الذي تقبله الكويت له.',
    'Testing where proof is missing':
        'الفحص حيث ينقص الإثبات',
    'The authority sees what is on file and what is missing, and whether the goods need testing.':
        'ترى الجهة ما في الملف وما ينقصه، وهل تحتاج البضاعة إلى فحص.',
    'Fewer repeat tests:':
        'فحوص مكرّرة أقل:',
    'proof Kuwait already recognises is counted before arrival, so testing goes where the certificates leave a gap; the authority still decides.':
        'يُحتسب قبل الوصول الإثبات الذي تعترف به الكويت أصلًا، فيتجه الفحص إلى حيث تترك الشهادات فجوة، ويبقى القرار للجهة.',
    'Source: PAI: KUCAS guidelines and data sheet (rev. 8.2, 2022); GSO technical regulation BD-142004-01 and its customs guidance; PAFN: Ministerial Resolution 6/2023 Art. 18–26, 34–35; the conformity rules of the Sila platform.':
        'المصدر: الهيئة العامة للصناعة: أدلة KUCAS ونشرتها (الإصدار 8.2، 2022)؛ اللائحة الفنية الخليجية BD-142004-01 وإرشاداتها الجمركية؛ الهيئة العامة للغذاء والتغذية: القرار الوزاري رقم 6/2023، المواد 18–26 و34–35؛ قواعد المطابقة في منصة صلة.',
    'Every authority the tariff names can work its imports early':
        'كل جهة تسمّيها التعرفة تستطيع العمل على وارداتها مبكرًا',
    'What each authority gets':
        'ما تحصل عليه كل جهة',
    'Its own shipments, early':
        'شحناتها، مبكرًا',
    'Every file whose goods need its approval, from the tariff line, before arrival.':
        'كل ملف تحتاج بضاعته إلى موافقتها، من بند التعرفة، قبل الوصول.',
    'Documents checked to its rules':
        'مستندات مفحوصة وفق قواعدها',
    'Its regulation written into fixed rules, each citing its article.':
        'لوائحها مكتوبة قواعد ثابتة، كلٌّ منها يستشهد بمادته.',
    'Free for the authority, its officers and branches, with no change to its own system.':
        'مجانًا للجهة وموظفيها وفروعها، دون أي تغيير في نظامها.',
    'Noted on the file with its reference; the importer and broker see them at once.':
        'تُدوَّن على الملف برقم مرجعها، ويراها المستورد والمخلّص فورًا.',
    'Less chasing, fewer goods held:':
        'متابعة أقل، وبضائع محتجزة أقل:',
    'documents arrive checked, inspections are planned instead of improvised, and the counter stops being where problems are found.':
        'تصل المستندات مفحوصة، وتُخطَّط المعاينات بدل ارتجالها، ولا يبقى الشباك هو المكان الذي تُكتشف فيه المشكلات.',
    "Source: Kuwait's customs tariff (the approving bodies by number); Cabinet Resolution 73/2015 (KGAC's single window connects 18 agencies: its WTO notification, June 2025); the agency desks of the Sila platform.":
        'المصدر: التعرفة الجمركية الكويتية (الجهات المُجيزة بأرقامها)؛ قرار مجلس الوزراء رقم 73/2015 (تربط النافذة الواحدة للإدارة العامة للجمارك 18 جهة: إخطارها لمنظمة التجارة العالمية، يونيو 2025)؛ مكاتب الجهات الرقابية في منصة صلة.',
    'Duty protected, trade faster and cheaper, and records that hold up':
        'رسوم محميّة، وتجارة أسرع وأقل كلفة، وسجلات يُعتدّ بها',
    "Where Kuwait's imports stand today":
        'أين تقف واردات الكويت اليوم',
    'What documents before the goods did elsewhere':
        'ما حققته المستندات قبل البضاعة في دول أخرى',
    'From one post to every import':
        'من مركز واحد إلى كل الواردات',
    "Kuwait's imports are slow, costly and checked too late":
        'واردات الكويت بطيئة ومكلفة وتُفحص متأخرة',
    'Last in the GCC for logistics':
        'الأخيرة خليجيًا في الأداء اللوجستي',
    "Kuwait scored 3.2 on the World Bank's Logistics Performance Index 2023, 51st of 139 and last in the GCC; the UAE scored 4.0.":
        'سجّلت الكويت 3.2 في مؤشر الأداء اللوجستي للبنك الدولي 2023، في المرتبة 51 من 139 والأخيرة خليجيًا، فيما سجّلت الإمارات 4.0.',
    'Clearance ready when the goods land':
        'التخليص جاهز عند وصول البضاعة',
    "Each import's documents are in and checked before arrival, so clearance starts with the goods, not with the paperwork.":
        'تكون مستندات كل شحنة واردة مكتملة ومفحوصة قبل الوصول، فيبدأ التخليص بالبضاعة لا بالأوراق.',
    '96 hours of paperwork per import':
        '96 ساعة من الأعمال الورقية لكل شحنة واردة',
    "The World Bank's last measure: 96 hours and USD 332 of document work per import, against 3.4 hours and USD 24 in high-income OECD economies.":
        'آخر قياس للبنك الدولي: 96 ساعة و332 دولارًا من الأعمال المستندية لكل شحنة واردة، مقابل 3.4 ساعات و24 دولارًا في اقتصادات منظمة التعاون الاقتصادي والتنمية مرتفعة الدخل.',
    'Sent once, used by every party':
        'يُرسَل مرة، ويستخدمه كل طرف',
    'Each document is sent once by its issuer and used by the broker, customs and every authority, with nothing retyped or couriered.':
        'يرسل المُصدِر كل مستند مرة واحدة، ويستخدمه المخلّص والجمارك وكل جهة، دون إعادة إدخال أو إرسال بالبريد.',
    'Revenue resting on unverified papers':
        'إيرادات تقوم على مستندات غير متحقَّق منها',
    'About KD 240m of customs revenue a year, and KD 2.6bn of duty-free imports from GCC and Arab states, rest on scans nobody verifies with their issuer.':
        'نحو 240 مليون د.ك من الإيرادات الجمركية سنويًا، و2.6 مليار د.ك من الواردات المعفاة من دول الخليج والدول العربية، تقوم على نسخ ممسوحة لا يتحقق منها أحد لدى مُصدِرها.',
    "Low values and unbacked duty-free claims are flagged with the duty they would cost, file by file and in each post's monthly brief.":
        'تُعلَّم القيم المنخفضة ومطالبات الإعفاء غير المسنَدة مع الرسوم التي تكلّفها، ملفًا ملفًا وفي تقرير النزاهة الشهري لكل مركز.',
    'Trade-based money laundering':
        'غسل الأموال القائم على التجارة',
    "Kuwait's 2024 FATF evaluation rated 4 of 11 outcomes low; invoices nobody can trace are a known laundering channel.":
        'صنّف تقييم مجموعة العمل المالي (فاتف) للكويت في 2024 أربع نتائج من 11 بمستوى منخفض، والفواتير التي لا يمكن تتبّعها قناة معروفة لغسل الأموال.',
    'Every party known':
        'كل طرف معروف',
    'Every company screened against the UN, EU, US and UK sanctions lists, again whenever a list changes; an invoice reused on another file is flagged.':
        'تُفحص كل شركة مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة، ومن جديد كلما تغيّرت قائمة؛ وتُعلَّم الفاتورة المستخدمة في ملف آخر.',
    'Kuwait Vision 2035':
        'رؤية الكويت 2035',
    'aims to make Kuwait a regional trade and financial hub. A hub clears its imports in hours, on documents it can trust.':
        'تهدف إلى جعل الكويت مركزًا تجاريًا وماليًا إقليميًا. والمركز التجاري يخلّص وارداته في ساعات، على مستندات يثق بها.',
    'Source: World Bank, Logistics Performance Index 2023 (GCC-Stat Weekly 241); World Bank, Doing Business 2020, Kuwait (trading across borders, 162nd of 190); customs revenue: Ministry of Finance via Times Kuwait (3 Apr 2024); UN Comtrade, Kuwait 2024; FATF mutual evaluation of Kuwait (2024); FATF–Egmont Group (2020); New Kuwait 2035.':
        'المصدر: البنك الدولي، مؤشر الأداء اللوجستي 2023 (النشرة الأسبوعية للمركز الإحصائي الخليجي، العدد 241)؛ البنك الدولي، ممارسة أنشطة الأعمال 2020، الكويت (التجارة عبر الحدود، المرتبة 162 من 190)؛ الإيرادات الجمركية: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ UN Comtrade، الكويت 2024؛ التقييم المتبادل للكويت من مجموعة العمل المالي (2024)؛ مجموعة العمل المالي ومجموعة إيغمونت (2020)؛ كويت جديدة 2035.',
    'Documents before the goods: faster release, more revenue':
        'المستندات قبل البضاعة: إفراج أسرع وإيرادات أكثر',
    'Egypt':
        'مصر',
    'Advance cargo information, sea since 2021':
        'معلومات الشحنات المسبقة، بحرًا منذ 2021',
    '16–29 → 3–9 days':
        '16–29 يومًا → 3–9 أيام',
    'Release time (WCO News 99)':
        'مدة الإفراج (WCO News، العدد 99)',
    'Tax revenue, as reported':
        'الإيرادات الضريبية، وفق ما أُعلن',
    'USD 600+ → 165':
        '600+ → 165 دولارًا',
    'Compliance cost per shipment, as reported':
        'تكلفة الامتثال لكل شحنة، وفق ما أُعلن',
    'Saudi Arabia':
        'السعودية',
    'FASAH, documents 72 hours before arrival':
        'منصة فسح، المستندات قبل الوصول بـ72 ساعة',
    '12 days → 2 hours':
        '12 يومًا → ساعتان',
    'Clearance time, 2017 to 2022 (ZATCA)':
        'مدة التخليص، من 2017 إلى 2022 (هيئة الزكاة والضريبة والجمارك)',
    'Documents an importer files':
        'المستندات التي يقدّمها المستورد',
    'Rwanda':
        'رواندا',
    'Electronic single window since 2012':
        'نافذة واحدة إلكترونية منذ 2012',
    '11 days → 34 hours':
        '11 يومًا → 34 ساعة',
    'Import clearance, 2012 to 2014 (ASYCUDA)':
        'تخليص الواردات، من 2012 إلى 2014 (ASYCUDA)',
    'Up to USD 18m':
        'حتى 18 مليون دولار',
    'Trade costs saved, as estimated (TradeMark Africa)':
        'وفر في تكاليف التجارة، وفق التقديرات (TradeMark Africa)',
    'Ghana':
        'غانا',
    'National single window, paperless ports':
        'نافذة وطنية واحدة، وموانئ بلا ورق',
    'Port revenue, first half of 2018 (GRA)':
        'إيرادات الموانئ، النصف الأول من 2018 (هيئة الإيرادات الغانية)',
    'USD 500m':
        '500 مليون دولار',
    'Saved in its first two years, as reported':
        'وفر في أول سنتين، وفق ما أُعلن',
    'What it would mean for Kuwait':
        'ما يعنيه ذلك للكويت',
    'About KD 30m more duty a year':
        'نحو 30 مليون د.ك رسومًا إضافية سنويًا',
    "Egypt's reported 13% on Kuwait's customs revenue of about KD 240m a year, as an illustration.":
        'نسبة 13% التي أعلنتها مصر، مطبّقةً على إيرادات الكويت الجمركية البالغة نحو 240 مليون د.ك سنويًا، للتوضيح.',
    'At least 1% more trade per day saved':
        'زيادة التجارة 1% على الأقل لكل يوم',
    'Each extra day a shipment is delayed cuts trade by at least 1%, a World Bank study of 126 countries found.':
        'كل يوم تأخير إضافي للشحنة يخفض التجارة بنسبة 1% على الأقل، وفق دراسة للبنك الدولي شملت 126 دولة.',
    'A better place on the logistics index':
        'مرتبة أفضل في مؤشر الأداء اللوجستي',
    "Customs, timeliness, and tracking and tracing are three of the six measures of the World Bank's index, on which Kuwait ranks last in the GCC.":
        'الجمارك، والالتزام بالمواعيد، والتتبّع ثلاثة من المعايير الستة في مؤشر البنك الدولي، الذي تأتي فيه الكويت أخيرة خليجيًا.',
    'Source: Egypt: WCO News 99 (2022), CargoX (advance cargo information), Ministry of Finance (Nov 2025); Saudi Arabia: ZATCA (2022), WCO News; Rwanda: ASYCUDA case study, TradeMark Africa; Ghana: Ghana Revenue Authority via Citi Newsroom (2018), University of Ghana Business School; Kuwait: Ministry of Finance via Times Kuwait (3 Apr 2024); Djankov, Freund and Pham, Trading on Time (World Bank, 2006); World Bank, Logistics Performance Index 2023.':
        'المصدر: مصر: WCO News، العدد 99 (2022)، وCargoX (معلومات الشحنات المسبقة)، ووزارة المالية (نوفمبر 2025)؛ السعودية: هيئة الزكاة والضريبة والجمارك (2022)، وWCO News؛ رواندا: دراسة حالة ASYCUDA، وTradeMark Africa؛ غانا: هيئة الإيرادات الغانية عبر Citi Newsroom (2018)، وكلية إدارة الأعمال بجامعة غانا؛ الكويت: وزارة المالية عبر Times Kuwait (3 أبريل 2024)؛ Djankov وFreund وPham، Trading on Time (البنك الدولي، 2006)؛ البنك الدولي، مؤشر الأداء اللوجستي 2023.',
    'What Kuwait set out':
        'ما أعلنته الكويت',
    'What Sila gives it':
        'ما تقدّمه صلة',
    'The GCC customs link goes live, carrying declaration data between GCC customs administrations':
        'تشغيل الربط الجمركي الخليجي، لتبادل معلومات البيانات الجمركية بين إدارات الجمارك في دول المجلس',
    "Sila carries the traders' documents for every origin, by sea, air and land":
        'تنقل صلة مستندات التجار لكل منشأ، بحرًا وجوًا وبرًا',
    'Land imports are pre-cleared before trucks reach the border (Instruction 24/2026)':
        'تخليص الواردات البرية مسبقًا قبل وصول الشاحنات إلى الحدود (التعليمات رقم 24/2026)',
    'Sila brings the same review to sea and air, on documents checked at their source':
        'تقدّم صلة المراجعة نفسها للبحري والجوي، على مستندات مفحوصة من مصدرها',
    'Files ranked by what the checks found, with value and origin checked':
        'ملفات مرتّبة بحسب ما كشفته الفحوص، مع فحص القيمة والمنشأ',
    'Saudi Arabia and Kuwait agree a customs data link at Al Khafji and Al Ruqai':
        'السعودية والكويت تتفقان على ربط بيانات جمركي في الخفجي والرقعي',
    "Sila works beside government links, carrying what they don't: the documents":
        'تعمل صلة إلى جانب الروابط الحكومية، وتنقل ما لا تنقله: المستندات',
    'WTO TFA':
        'اتفاقية تيسير التجارة',
    'Kuwait notified pre-arrival processing (Art. 7.1) to the WTO as in place':
        'أخطرت الكويت منظمة التجارة العالمية بأن المعالجة قبل الوصول (المادة 7.1) مطبّقة',
    'For sea and air, Sila gives it the documents before arrival, on the WCO Data Model':
        'للبحري والجوي، تقدّم صلة المستندات قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية',
    'Vision 2035':
        'رؤية 2035',
    'New Kuwait sets out to make Kuwait a regional trade and financial hub':
        'تسعى كويت جديدة إلى جعل الكويت مركزًا تجاريًا وماليًا إقليميًا',
    "Clearance at a hub's pace, on documents Kuwait can trust":
        'تخليص بوتيرة المراكز التجارية، على مستندات تثق بها الكويت',
    "Source: GCC customs link (2 Jan 2026); KGAC Instruction 24/2026 (13 May 2026); KGAC at the WCO Council (Times Kuwait, 28 Jun 2026); the Saudi–Kuwait customs link (TradeArabia, 1 Aug 2026); WTO TFA Art. 7.1, Kuwait's notification; New Kuwait 2035.":
        'المصدر: الربط الجمركي الخليجي (2 يناير 2026)؛ التعليمات الجمركية رقم 24/2026 (13 مايو 2026)؛ الإدارة العامة للجمارك في مجلس منظمة الجمارك العالمية (Times Kuwait، 28 يونيو 2026)؛ الربط الجمركي السعودي الكويتي (TradeArabia، 1 أغسطس 2026)؛ اتفاقية تيسير التجارة، المادة 7.1، وإخطار الكويت؛ كويت جديدة 2035.',
    'Government-grade: lawful, secure and auditable':
        'بمستوى حكومي: نظامية وآمنة وقابلة للتدقيق',
    'Decisions stay with their owner':
        'القرارات تبقى لأصحابها',
    'Sila never grants what customs or an authority decides; each outcome is recorded with its reference.':
        'لا تمنح صلة ما تقرره الجمارك أو أي جهة، وتُسجَّل كل نتيجة برقم مرجعها.',
    'Each sees only what it needs':
        'يرى كلٌّ ما يحتاجه فقط',
    'Customs and each authority see the documents they use; every party only what its role needs.':
        'ترى الجمارك وكل جهة المستندات التي تستخدمها، ويرى كل طرف ما يحتاجه دوره فقط.',
    'Every access logged':
        'كل اطلاع مسجَّل',
    "Each officer's opening of a file is logged, and the trader sees when customs opened it.":
        'يُسجَّل كل اطلاع لموظف على ملف، ويرى التاجر متى فتحته الجمارك.',
    'Signed and fingerprinted':
        'موقَّعة وذات بصمة',
    'Binding acts are signed; every record is fingerprinted and chained, with legal effect under Law 20/2014.':
        'الإجراءات الملزمة موقَّعة، ولكل سجل بصمة ترتبط بما قبله، ولها أثرها القانوني وفق القانون رقم 20/2014.',
    'Rules signed by each post':
        'قواعد يوقّعها كل مركز',
    'Open standards, no lock-in':
        'معايير مفتوحة، دون ارتهان لمورّد',
    'The WCO Data Model, the Harmonized System and UN/LOCODE; each file downloads in full.':
        'نموذج بيانات منظمة الجمارك العالمية، والنظام المنسق، وUN/LOCODE؛ ويُنزَّل كل ملف كاملًا.',
    'Government data hosted in Kuwait':
        'البيانات الحكومية مستضافة في الكويت',
    "Real government data is hosted in Kuwait with a CITRA-licensed provider; today's test deployment holds sample data only.":
        'تُستضاف البيانات الحكومية الفعلية في الكويت لدى مزوّد مرخَّص من هيئة الاتصالات وتقنية المعلومات، ولا تحوي النسخة التجريبية الحالية إلا بيانات نموذجية.',
    "Built to Kuwait's own rules:":
        'مبنية وفق قواعد الكويت:',
    "Law 20/2014 on electronic transactions; CITRA's Data Privacy Protection Regulation 26/2024; CITRA's cloud framework 112/2021, which keeps government data in Kuwait; NCSC Decision 2/2026, the national cybersecurity controls.":
        'القانون رقم 20/2014 في شأن المعاملات الإلكترونية؛ لائحة حماية خصوصية البيانات رقم 26/2024 الصادرة عن هيئة الاتصالات وتقنية المعلومات؛ الإطار التنظيمي للحوسبة السحابية رقم 112/2021 الذي يُبقي البيانات الحكومية في الكويت؛ قرار المركز الوطني للأمن السيبراني رقم 2/2026 بشأن الضوابط الوطنية للأمن السيبراني.',
    "Source: The Sila platform as built: authorisation per action, the access log, signatures and the evidence ledger, post rule sign-off, the WCO dataset; Sila's AI scope; Law 20/2014; CITRA Regulation 26/2024 and Resolution 112/2021; NCSC Decision 2/2026.":
        'المصدر: منصة صلة كما هي مبنية: الصلاحيات لكل إجراء، وسجل الاطلاع، والتوقيعات وسجل الأدلة، واعتماد قواعد المركز، ومجموعة بيانات منظمة الجمارك العالمية؛ نطاق الذكاء الاصطناعي في صلة؛ القانون رقم 20/2014؛ لائحة هيئة الاتصالات وتقنية المعلومات رقم 26/2024 وقرارها رقم 112/2021؛ قرار المركز الوطني للأمن السيبراني رقم 2/2026.',
    'From one post to every import, with the gains measured':
        'من مركز واحد إلى كل الواردات، مع قياس المكاسب',
    'One post':
        'مركز واحد',
    "Customs names a post; its head and officers sign in; importers' files reach it before arrival, measured against the months before.":
        'تحدد الجمارك مركزًا، فيسجّل رئيسه وموظفوه الدخول، وتصله ملفات المستوردين قبل الوصول، وتُقاس النتائج مقابل الأشهر السابقة.',
    'Every post and authority':
        'كل مركز وكل جهة',
    'Each joins on the same terms, free, as the results come in.':
        'ينضم كلٌّ بالشروط نفسها، مجانًا، مع ظهور النتائج.',
    'Every import, before arrival':
        'كل الواردات، قبل الوصول',
    'Customs may then make pre-arrival filing the rule for sea and air, as Instruction 24/2026 did for land.':
        'ويمكن للجمارك عندها أن تجعل التقديم قبل الوصول هو القاعدة للبحري والجوي، كما فعلت التعليمات رقم 24/2026 للبري.',
    'What each post measures':
        'ما يقيسه كل مركز',
    'Days from arrival to release':
        'الأيام من الوصول إلى الإفراج',
    'Duty at stake found before arrival':
        'الرسوم المعرّضة للخطر المكتشفة قبل الوصول',
    'Documents rejected at the counter':
        'المستندات المرفوضة عند الشباك',
    'Questions per declaration':
        'الأسئلة لكل بيان',
    'Free for every government entity, its branches and posts':
        'مجانية لكل جهة حكومية وفروعها ومراكزها',
    "The Kuwaiti customs system and each authority's own system unchanged":
        'نظام الجمارك الكويتي ونظام كل جهة دون تغيير',
    'Every decision stays with customs and the authorities':
        'كل قرار يبقى للجمارك والجهات',
    'Any post or authority joins on the same terms':
        'ينضم أي مركز أو جهة بالشروط نفسها',
    'As in Egypt:':
        'كما في مصر:',
    'advance cargo information started with sea freight, compulsory from October 2021 after a trial period; air freight was phased in later, with a trial of its own.':
        'بدأت معلومات الشحنات المسبقة بالشحن البحري، وأصبحت إلزامية من أكتوبر 2021 بعد فترة تجريبية، ثم أُدخل الشحن الجوي لاحقًا بفترة تجريبية خاصة به.',
    'Source: The Sila platform as built: posts, officers and heads; pre-arrival sharing on by default; the integrity brief; KGAC Instruction 24/2026; Egypt: Customs Law 207/2020 and CargoX (advance cargo information).':
        'المصدر: منصة صلة كما هي مبنية: المراكز والموظفون والرؤساء؛ الإرسال قبل الوصول مفعّل افتراضيًا؛ تقرير النزاهة؛ التعليمات الجمركية رقم 24/2026؛ مصر: قانون الجمارك رقم 207/2020 وCargoX (معلومات الشحنات المسبقة).',

    # close
    "sila.team.kw@gmail.com": "sila.team.kw@gmail.com",
}

def text(core):
    return TEXT.get(core) or plan_ar.text(core)

bidi = plan_ar.bidi
