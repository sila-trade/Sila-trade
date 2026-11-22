"""Sila for Saudi Arabia in Arabic: every text of build_plan_sa.py, by slide, as DECK_LANG=ar builds it (plan-sa-ar.html).

Each key is a text exactly as the English deck renders it (entities decoded, spaces collapsed); build_plan_sa.py stops on
any text it cannot find here, so a change to the English must be carried here too. Translated by meaning, in the words
Saudi practice uses, ZATCA's own where it has them (its annual reports 2023 and 2025): الفسح for release, الفسح خلال
ساعتين, التدقيق اللاحق, محرك المخاطر, تدني قيمة الصفقة المصرح بها, عدم صحة المستندات المقدمة مع البيان الجمركي,
التقديم المسبق, بيان الحمولة (المانيفست), المشغل الاقتصادي المعتمد, المنافذ; بوليصة الشحن (ZATCA's word for the bill
of lading), إذن التسليم, المخلّص الجمركي, الاعتماد المستندي and التحصيل المستندي, شهادة الإرسالية (SABER); the
platform's own words for its parts (ورقة البيان, مكتب المخلّص, الرسوم المعرّضة للخطر, الجهات الرقابية). Bodies by their
Arabic names (هيئة الزكاة والضريبة والجمارك, الهيئة العامة للغذاء والدواء, الهيئة السعودية للمواصفات والمقاييس والجودة,
البنك المركزي السعودي, الهيئة العامة للإحصاء, موانئ); FASAH, SABER and LOGISTI as فسح, سابر, لوجستي. Amounts in riyals
(ريال) and Western digits, as in the product; company and product names in Latin script (CargoX, TradeNet).
"""
import re

TITLE = "صلة للمملكة العربية السعودية: المنتج واقتصادياته"

TEXT = {

    # slide 1
    'The product and its economics':
        'المنتج واقتصادياته',
    'A unified digital environment for foreign trade, for business and the state, built on data and artificial intelligence':
        'بيئة رقمية موحّدة للتجارة الخارجية، لقطاع الأعمال والدولة، قائمة على البيانات والذكاء الاصطناعي',

    # slide 2
    'Summary':
        'الملخص',
    'Sila is a trade and customs platform.':
        'صلة منصة للتجارة والجمارك.',
    'It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping agents, brokers, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive.':
        'تجمع كل من يتعامل مع الشحنة في بيئة رقمية موحّدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين الجمركيين والبنوك والجمارك والجهات الرقابية. يُرسَل كل مستند مرة واحدة من مصدره، فيُفحص، ثم يستخدمه كل طرف يحتاج إليه. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند مغادرتها أو قبل ذلك، فتخطط للمعاينة والفحوص المخبرية قبل وصول البضاعة.',
    'The problem.':
        'المشكلة.',
    'Saudi Arabia imports about SAR 950bn a year, and the documents behind it travel as copies by e-mail. Customs receives them only as uploads with the declaration. To keep release within two hours, ZATCA checks value after release, by audit, when the goods are often already sold.':
        'تستورد المملكة ما قيمته نحو 950 مليار ريال سنويًا، وتتنقل مستندات هذه الواردات نسخًا عبر البريد الإلكتروني، ولا تصل إلى الجمارك إلا مرفقةً بالبيان الجمركي. وللحفاظ على الفسح خلال ساعتين، تتحقق هيئة الزكاة والضريبة والجمارك من القيمة بعد الفسح بالتدقيق اللاحق، وكثيرًا ما تكون البضاعة قد بيعت حينها.',
    'For importers.':
        'للمستوردين.',
    'Every document of a shipment in one file, from the party that issues it; errors fixed by their senders while the goods are at sea; SABER and SFDA certificates in place before arrival, so the shipment is ready for two-hour clearance; fewer duty claims after release.':
        'مستندات الشحنة كلها في ملف واحد، يرسل كلًّا منها الطرف الذي أصدره؛ وتُصحَّح الأخطاء على أيدي مرسليها والبضاعة في البحر؛ وتكتمل شهادات سابر والهيئة العامة للغذاء والدواء قبل الوصول، فتكون الشحنة جاهزة للفسح خلال ساعتين؛ وتقلّ المطالبة بفروقات الرسوم بعد الفسح.',
    'For brokers.':
        'للمخلّصين الجمركيين.',
    "Each party sends its own documents into the client's file, and Sila chases whoever is late; the declaration's values come ready from documents their senders confirmed, with nothing retyped; errors go back to their sender before the broker declares in FASAH.":
        'يرسل كل طرف مستنداته إلى ملف العميل، وتتابع صلة من يتأخر؛ وتأتي قيم البيان جاهزة من مستندات أكّدها مرسلوها، دون إعادة إدخال؛ وتعود الأخطاء إلى مرسليها قبل أن يقدّم المخلّص البيان في فسح.',
    'For the state.':
        'للدولة.',
    'Duty shortfalls found before release, inspections planned before arrival, and data for planning and trade policy.':
        'كشف نقص الرسوم قبل الفسح، والتخطيط للمعاينة قبل الوصول، وبيانات للتخطيط وللسياسة التجارية.',
    'The economics.':
        'الاقتصاديات.',
    "Sila charges SAR 130 to check a shipment and SAR 300 for a declaration; joining, the broker's desk and the desks of customs and the agencies are free. Each 1% of the Kingdom's 6.18m import declarations is SAR 8.0m a year in checks and SAR 18.5m in declarations; revenue grows from SAR 69m in 2027 to SAR 536m in 2035.":
        'تتقاضى صلة 130 ريالًا عن فحص الشحنة و300 ريال عن البيان الجمركي، أما الانضمام ومكتب المخلّص ومكاتب الجمارك والجهات الرقابية فمجانية. وكل 1% من بيانات الاستيراد في المملكة، البالغة 6.18 مليون بيان، يحقق 8.0 مليون ريال سنويًا من الفحص و18.5 مليون ريال من البيانات الجمركية؛ وتنمو الإيرادات من 69 مليون ريال في 2027 إلى 536 مليون ريال في 2035.',
    'SAR 950bn':
        '950 مليار ريال',
    'imports in 2025, a record':
        'قيمة الواردات في 2025، وهي الأعلى على الإطلاق',
    '6.18m':
        '6.18 مليون',
    'import declarations a year, each a shipment Sila can check':
        'بيان استيراد سنويًا، كلٌّ منها شحنة يمكن لصلة فحصها',
    'SAR 243m':
        '243 مليون ريال',
    'to the budget for each 1% more customs duty collected':
        'للميزانية عن كل 1% زيادة في تحصيل الرسوم الجمركية',
    'SAR 536m':
        '536 مليون ريال',
    "Sila's revenue in 2035, from SAR 69m in 2027":
        'إيرادات صلة في 2035، ارتفاعًا من 69 مليون ريال في 2027',
    'Source: Imports: GASTAT (Argaam, Arab News, 2026). Import declarations: ZATCA annual report 2025. Customs duty: SAR 24.3bn in 2025, Ministry of Finance actuals (Argaam). Revenue: the slide “Revenue”.':
        'المصدر: الواردات: الهيئة العامة للإحصاء (أرقام، عرب نيوز، 2026). بيانات الاستيراد: التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025. الرسوم الجمركية: 24.3 مليار ريال في 2025، الأرقام الفعلية لوزارة المالية (أرقام). الإيرادات: شريحة «نمو الإيرادات».',

    # slide 3
    'Saudi imports: SAR 950bn a year without a unified digital environment':
        'واردات المملكة: 950 مليار ريال سنويًا بلا بيئة رقمية موحّدة',
    'SAR 949.8bn':
        '949.8 مليار ريال',
    'Imports, 2025':
        'الواردات، 2025',
    "Up 9%, a record, by GASTAT's figures":
        'بارتفاع 9%، وهو رقم قياسي، بحسب الهيئة العامة للإحصاء',
    'Import declarations, 2025':
        'بيانات الاستيراد، 2025',
    'And 760,000 export declarations, by ZATCA':
        'و760 ألف بيان تصدير، بحسب هيئة الزكاة والضريبة والجمارك',
    '8.32m TEU':
        '8.32 مليون حاوية قياسية',
    'Containers at Saudi ports, 2025':
        'الحاويات في الموانئ السعودية، 2025',
    'Up 10.6%; 3.24m TEU of imports':
        'بارتفاع 10.6%؛ منها 3.24 مليون حاوية قياسية واردة',
    'SAR 24.3bn':
        '24.3 مليار ريال',
    'Customs duty, 2025':
        'الرسوم الجمركية، 2025',
    'Taxes on international trade, Ministry of Finance':
        'الضرائب على التجارة والمعاملات الدولية، وزارة المالية',
    "How a shipment's documents travel today":
        'كيف تتنقل مستندات الشحنة اليوم',
    'The supplier':
        'المورّد',
    'e-mails the invoice and packing list; its chamber of commerce attests the invoice and certificate of origin':
        'يرسل الفاتورة وقائمة التعبئة بالبريد الإلكتروني، وتصادق غرفته التجارية على الفاتورة وشهادة المنشأ',
    'The carrier':
        'الناقل',
    'issues the bill of lading to the shipper; under a credit the originals travel through the banks':
        'يُصدر بوليصة الشحن للشاحن، وفي الاعتماد المستندي تنتقل الأصول عبر البنوك',
    'The importer':
        'المستورد',
    'sends copies on to its bank for a credit or a collection':
        'يرسل نسخًا إلى بنكه للاعتماد المستندي أو التحصيل المستندي',
    'The customs broker':
        'المخلّص الجمركي',
    'receives scans and uploads them to FASAH with the declaration':
        'يتسلّم نسخًا ممسوحة ويرفعها إلى فسح مع البيان الجمركي',
    'Each party holds its own copy. Nobody checks the copies against each other or against their source.':
        'لدى كل طرف نسخته الخاصة، ولا أحد يطابق النسخ بعضها ببعض أو بمصدرها.',
    'Who works with the documents':
        'من يتعامل مع المستندات',
    'customs clearance licences issued by ZATCA':
        'ترخيصًا للتخليص الجمركي أصدرتها الهيئة',
    "authorized economic operators: half of the Kingdom's trade":
        'مشغلًا اقتصاديًا معتمدًا: نصف تجارة المملكة',
    'import and export services on FASAH':
        'خدمةً للاستيراد والتصدير على منصة فسح',
    'government agencies take part in clearance':
        'جهةً حكوميةً تشارك في الفسح',
    'Source: Imports: GASTAT (Argaam, 2026). Declarations and authorized economic operators: ZATCA annual report 2025. Containers: Mawani (Argaam, Arab News). Brokers: ZATCA (Argaam, 2022). Customs duty: Ministry of Finance, 2025 actuals (Argaam). FASAH: WCO report on clearance within two hours (ZATCA). Agencies: ZATCA (2025).':
        'المصدر: الواردات: الهيئة العامة للإحصاء (أرقام، 2026). البيانات الجمركية والمشغلون الاقتصاديون المعتمدون: التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025. الحاويات: الهيئة العامة للموانئ «موانئ» (أرقام، عرب نيوز). المخلّصون: هيئة الزكاة والضريبة والجمارك (أرقام، 2022). الرسوم الجمركية: الأرقام الفعلية لوزارة المالية 2025 (أرقام). فسح: تقرير منظمة الجمارك العالمية عن مبادرة الفسح خلال ساعتين (هيئة الزكاة والضريبة والجمارك). الجهات: هيئة الزكاة والضريبة والجمارك (2025).',

    # slide 4
    'Control after release: duty lost to the budget, costs for business':
        'الرقابة بعد الفسح: رسوم تفوت الميزانية، وتكاليف على قطاع الأعمال',
    'Order':
        'الطلب',
    'Departure':
        'المغادرة',
    'Arrival':
        'الوصول',
    'Release':
        'الفسح',
    'At sea, for weeks':
        'في البحر، لأسابيع',
    'Before shipment':
        'قبل الشحن',
    'Documents travel by e-mail and courier':
        'المستندات تتنقل بالبريد الإلكتروني والبريد السريع',
    "The supplier's invoice, the chamber's certificate of origin, the carrier's bill of lading, the bank's credit: each party has its own copy; nobody has the full set.":
        'فاتورة المورّد، وشهادة المنشأ من الغرفة التجارية، وبوليصة الناقل، واعتماد البنك: لدى كل طرف نسخته، ولا أحد يملك المجموعة كاملة.',
    'Nobody checks them against each other':
        'لا أحد يطابقها بعضها ببعض',
    'A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.':
        'يظهر الفرق في الوزن أو السعر أو البند الجمركي عند الجمارك، حين يكون تصحيحه أعلى كلفة.',
    'Customs receives the declaration, not the documents':
        'الجمارك تتسلّم البيان، لا المستندات',
    'At the seaports the manifest and the declaration have been filed in advance since 29 October 2025. The invoice, the bill of lading and the certificates reach customs as copies uploaded by the declarant, not from the parties that issued them.':
        'في المنافذ البحرية، يُقدَّم بيان الحمولة (المانيفست) والبيان الجمركي مسبقًا منذ 29 أكتوبر 2025. أما الفاتورة وبوليصة الشحن والشهادات فتصل إلى الجمارك نسخًا يرفعها المصرِّح، لا من الأطراف التي أصدرتها.',
    'After arrival':
        'بعد الوصول',
    'The declaration is filled from scans':
        'البيان يُعبَّأ من نسخ ممسوحة',
    'The broker keys the data in from copies of the documents and uploads the copies to FASAH.':
        'يُدخل المخلّص البيانات يدويًا من نسخ المستندات، ويرفع النسخ إلى فسح.',
    'Customs and the agencies ask for documents':
        'الجمارك والجهات الرقابية تطلب المستندات',
    'Each of the 26 agencies answers within two hours: release, inspection, or a request for more documentation. Until then the goods wait.':
        'تردّ كل جهة من الجهات الـ26 خلال ساعتين: بالفسح، أو بالمعاينة، أو بطلب مستندات إضافية. وحتى ذلك الحين تنتظر البضاعة.',
    'Value is checked after release':
        'القيمة تُدقَّق بعد الفسح',
    'ZATCA moved control from before release to after it: its audit finds left-out costs and understated invoices months later, and the dispute goes to the customs committees.':
        'نقلت هيئة الزكاة والضريبة والجمارك الرقابة من مرحلة ما قبل الفسح إلى ما بعده: فيكشف تدقيقها اللاحق التكاليف المُغفلة والفواتير المخفّضة بعد أشهر، ويُحال الخلاف إلى اللجان الجمركية.',
    "Customs evasion, in ZATCA's own list: an understated transaction value in the declaration, incorrect documents submitted with it, and fabricated documents to avoid duty.":
        'التهرب الجمركي كما تعدّده الهيئة نفسها: تدني قيمة الصفقة المصرّح بها في البيان الجمركي، وعدم صحة المستندات المقدّمة معه، وتقديم مستندات مزوّرة للتهرب من الرسوم.',
    'Source: ZATCA: annual report 2023 (post-clearance audit, the risk engine) and 2025 (forms of customs evasion), advance submission at the seaports (29 Oct 2025), clearance within two hours and its extension to 26 agencies; customs committees: GSTC, decisions of 2025.':
        'المصدر: هيئة الزكاة والضريبة والجمارك: التقرير السنوي 2023 (التدقيق اللاحق، محرك المخاطر) و2025 (صور التهرب الجمركي)، والتقديم المسبق في المنافذ البحرية (29 أكتوبر 2025)، والفسح خلال ساعتين وتوسيعه ليشمل 26 جهةً؛ اللجان الجمركية: الأمانة العامة للجان الزكوية والضريبية والجمركية، قرارات 2025.',

    # slide 5
    'Scattered documents cost business and the budget':
        'تشتّت المستندات يكلّف قطاع الأعمال والميزانية',
    'What business pays':
        'ما يدفعه قطاع الأعمال',
    'SAR 300–800':
        '300–800 ريال',
    'A declaration through a customs broker, by open price guides; the data is keyed in from copies of the documents':
        'للبيان الجمركي الواحد عبر مخلّص جمركي، وفق الأسعار المعلنة؛ وتُدخَل البيانات يدويًا من نسخ المستندات',
    '72 hours':
        '72 ساعةً',
    "Before arrival: complete documents are the condition for two-hour clearance; a missing certificate leaves the goods in port, at the importer's cost":
        'قبل الوصول: اكتمال المستندات شرط للفسح خلال ساعتين، وغياب شهادة واحدة يُبقي البضاعة في الميناء على حساب المستورد',
    'Final decisions of the customs committees in 2025, among them duty differences claimed after audit for understated invoices':
        'قرار نهائي للجان الجمركية في 2025، منها فروقات رسوم طولب بها بعد التدقيق بسبب فواتير مخفّضة',
    'Fines':
        'الغرامات',
    'For late or missing advance submission of the manifest and the declaration at the seaports, since 29 October 2025':
        'على تأخر التقديم المسبق لبيان الحمولة والبيان الجمركي أو إغفاله في المنافذ البحرية، منذ 29 أكتوبر 2025',
    'The bank, the broker, customs and the agencies each ask for the same set of documents, separately.':
        'البنك والمخلّص والجمارك والجهات الرقابية يطلب كلٌّ منهم المستندات نفسها، كلٌّ على حدة.',
    'What the state misses':
        'ما يفوت الدولة',
    'A year for each 1% more customs duty collected, on SAR 24.3bn of duty in 2025':
        'سنويًا عن كل 1% زيادة في تحصيل الرسوم الجمركية، على أساس 24.3 مليار ريال من الرسوم في 2025',
    'Smuggling attempts stopped at the ports in 2024; risk targeting works from the declared data':
        'محاولة تهريب أُحبطت في المنافذ في 2024، ويعتمد استهداف المخاطر على البيانات المصرّح بها',
    'Routes':
        'المسارات',
    'Origin and route are read one declaration at a time; transshipment through a third country is hard to see':
        'يُقرأ المنشأ والمسار في كل بيان على حدة، فيصعب رصد المرور عبر بلد ثالث',
    'Payments':
        'المدفوعات',
    'Transfers abroad are not matched to the goods they paid for; an advance with no import is hard to spot':
        'لا تُطابَق الحوالات إلى الخارج بالبضائع التي دُفعت ثمنًا لها، فيصعب رصد دفعة مقدّمة لا تقابلها واردات',
    'Forecasts':
        'التوقعات',
    'Duty due and the load on ports and labs are known days ahead, from the declaration, not from the order':
        'تُعرف الرسوم المستحقة والأحمال على الموانئ والمختبرات من البيان الجمركي قبل الوصول بأيام، لا من الطلب',
    'Measures':
        'التدابير',
    'A new duty or rule shows its effect in statistics months later, not shipment by shipment':
        'يظهر أثر الرسم أو الاشتراط الجديد في الإحصاءات بعد أشهر، لا شحنةً بشحنة',
    'Underpaid duty is found after release, often when the goods are already sold.':
        'يُكتشف نقص الرسوم بعد الفسح، وكثيرًا ما تكون البضاعة قد بيعت.',
    'Source: Broker prices: open price guides (msct.sa, KDL, 2025–26); ZATCA: advance submission rules (2025), clearance within two hours, smuggling (Customs Day 2025), the declaration at least 48 hours before arrival (FASAH); customs committees: GSTC, decisions of 2025; customs duty: Ministry of Finance, 2025 actuals (Argaam); trade statistics: GASTAT, monthly.':
        'المصدر: أسعار المخلّصين: الأسعار المعلنة (msct.sa، KDL، 2025–2026)؛ هيئة الزكاة والضريبة والجمارك: ضوابط التقديم المسبق (2025)، والفسح خلال ساعتين، والتهريب (اليوم الدولي للجمارك 2025)، وتقديم البيان الجمركي قبل الوصول بما لا يقل عن 48 ساعة (فسح)؛ اللجان الجمركية: الأمانة العامة للجان الزكوية والضريبية والجمركية، قرارات 2025؛ الرسوم الجمركية: الأرقام الفعلية لوزارة المالية 2025 (أرقام)؛ إحصاءات التجارة: الهيئة العامة للإحصاء، شهريًا.',

    # slide 6
    'Sila brings business and the state into a unified digital environment':
        'صلة تجمع قطاع الأعمال والدولة في بيئة رقمية موحّدة',
    'A unified environment':
        'بيئة موحّدة',
    'Every party in a unified environment':
        'كل الأطراف في بيئة موحّدة',
    'Each sends its documents once; every party to the deal that needs them uses them.':
        'يرسل كل طرف مستنداته مرة واحدة، ويستخدمها كل طرف في الصفقة يحتاج إليها.',
    'Checked before arrival':
        'الفحص قبل الوصول',
    'Documents checked against each other, the rules and import prices while the goods are at sea.':
        'تُطابَق المستندات بعضها ببعض وبالأنظمة وبأسعار الاستيراد، والبضاعة في البحر.',
    'Declaration and release':
        'البيان والفسح',
    'The declaration is prepared from checked data; ZATCA decides on release in FASAH.':
        'يُعدّ البيان من بيانات مفحوصة، وتقرر هيئة الزكاة والضريبة والجمارك الفسح في منصة فسح.',
    'Banks and payments':
        'البنوك والمدفوعات',
    'Letters of credit and collections on the same set; each payment matched with the import.':
        'الاعتمادات والتحصيلات المستندية على المجموعة نفسها، وكل دفعة مطابَقة بالشحنة الواردة.',
    'Analytics built on artificial intelligence':
        'تحليلات قائمة على الذكاء الاصطناعي',
    'Trade analysis':
        'تحليل التجارة',
    'Prices, countries, routes and outliers for each deal and across all shipments in Sila.':
        'الأسعار والدول والمسارات والحالات الشاذة لكل صفقة، وعلى مستوى كل الشحنات في صلة.',
    'Risk profiles':
        'ملفات المخاطر',
    'AI finds new patterns of violations and proposes risk profiles; ZATCA decides whether to apply them.':
        'يكشف الذكاء الاصطناعي أنماطًا جديدة من المخالفات ويقترح ملفات مخاطر، وتقرر الهيئة تطبيقها من عدمه.',
    'Answers to questions':
        'إجابات عن الأسئلة',
    'Parties and officers ask about a shipment, a requirement or the law and get an answer with its source.':
        'يسأل أطراف الصفقة وموظفو الجهات الحكومية عن شحنة أو اشتراط أو نص نظامي، فيحصلون على إجابة مع مصدرها.',
    'Reports and dashboards':
        'تقارير ولوحات متابعة',
    "For ZATCA, the agencies, ministries, banks and importers, from each shipment's data.":
        'لهيئة الزكاة والضريبة والجمارك والجهات الرقابية والوزارات والبنوك والمستوردين، من بيانات كل شحنة.',
    'Decisions stay with people:':
        'القرار يبقى للإنسان:',
    'AI analyses and proposes; ZATCA, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.':
        'الذكاء الاصطناعي يحلّل ويقترح، والقرار لهيئة الزكاة والضريبة والجمارك والجهات الرقابية والبنوك، كلٌّ في أنظمته. ويستند كل فحص إلى قاعدة ومصدرها النظامي، ويعطي النتيجة نفسها للمستندات نفسها.',
    'Source: The Sila platform in the form proposed for Saudi Arabia.':
        'المصدر: منصة صلة بالصيغة المقترحة للمملكة العربية السعودية.',

    # slide 7
    'Ten modules on one set of shipment data':
        'عشر وحدات على مجموعة واحدة من بيانات الشحنة',
    'Module':
        'الوحدة',
    'Who uses it':
        'من يستخدمها',
    'What it produces':
        'ما تنتجه',
    'Shipment file':
        'ملف الشحنة',
    'Every party to the deal':
        'كل أطراف الصفقة',
    'One set of documents per shipment; what is missing and who sends it':
        'مجموعة مستندات واحدة لكل شحنة: ما الناقص ومن يرسله',
    'Document requests':
        'طلبات المستندات',
    'Any party':
        'أي طرف',
    'A document asked of the party that issues it, by a link':
        'طلب المستند من الطرف الذي يصدره، برابط',
    'Reading and checks':
        'القراءة والفحص',
    'The sender, then every party':
        'المرسل، ثم كل الأطراف',
    'Data read from each upload; documents checked against each other, the rules and import prices':
        'قراءة البيانات من كل ملف مرفوع، ومطابقة المستندات بعضها ببعض وبالأنظمة وبأسعار الاستيراد',
    'Declaration sheet':
        'ورقة البيان',
    'Customs broker':
        'المخلّص الجمركي',
    'The declaration prepared from checked data, and the filing package for FASAH':
        'البيان مُعدًّا من بيانات مفحوصة، وحزمة التقديم إلى فسح',
    'Customs desk':
        'مكتب الجمارك',
    'ZATCA':
        'هيئة الزكاة والضريبة والجمارك',
    "Shipments before arrival ranked by risk; each port's monthly brief":
        'الشحنات قبل وصولها مرتبة حسب المخاطر، وتقرير شهري لكل منفذ',
    'Inspection plan':
        'خطة المعاينة',
    'SASO and the SFDA':
        'هيئة المواصفات وهيئة الغذاء والدواء',
    'Inspection and sampling set while the goods are at sea':
        'تحديد المعاينة وسحب العينات والبضاعة في البحر',
    'Bank set':
        'مجموعة مستندات البنك',
    'Banks':
        'البنوك',
    'Examination under a credit, presentation under a collection, on the same set':
        'فحص المستندات في الاعتماد، وتقديمها في التحصيل، على المجموعة نفسها',
    'Electronic bill of lading':
        'بوليصة الشحن الإلكترونية',
    'Carrier, banks, importer':
        'الناقل والبنوك والمستورد',
    'Title handed over electronically; the delivery order against it':
        'نقل ملكية البضاعة إلكترونيًا، وإذن التسليم بموجبها',
    'Analytics':
        'التحليلات',
    'State bodies and business':
        'الجهات الحكومية وقطاع الأعمال',
    'Prices, routes, parties and forecasts from real deals':
        'الأسعار والمسارات والأطراف والتوقعات من صفقات فعلية',
    'Records and verification':
        'السجلات والتحقق',
    'Customs, banks, courts':
        'الجمارك والبنوك والمحاكم',
    'Every act signed, chained and sealed; any document verified by its number':
        'كل إجراء موقَّع ومتسلسل ومختوم، ويمكن التحقق من أي مستند برقمه',
    'Source: The Sila platform: the modules in service, October 2026, in the form proposed for Saudi Arabia.':
        'المصدر: منصة صلة: الوحدات العاملة، أكتوبر 2026، بالصيغة المقترحة للمملكة العربية السعودية.',

    # slide 8
    "Sila works beside the Kingdom's systems":
        'صلة تعمل إلى جانب أنظمة المملكة',
    'System':
        'النظام',
    'What it does':
        'ما يقوم به',
    'What Sila hands it':
        'ما تقدّمه له صلة',
    'ZATCA and FASAH':
        'هيئة الزكاة والضريبة والجمارك ومنصة فسح',
    'The single window: the declaration and uploaded documents, linked to 26 agencies; run by Tabadul, part of Elm':
        'النافذة الواحدة: البيان الجمركي والمستندات المرفوعة، مرتبطة بـ26 جهةً؛ وتشغّلها شركة تبادل التابعة لشركة علم',
    'The declaration prepared from checked data, with the documents from the parties that issued them':
        'البيان مُعدًّا من بيانات مفحوصة، مع المستندات من الأطراف التي أصدرتها',
    'LOGISTI':
        'منصة لوجستي',
    'Transport and logistics services, with the Ports Community System':
        'خدمات النقل والخدمات اللوجستية، ومعها نظام مجتمع الموانئ',
    'The bill of lading and delivery order of each shipment':
        'بوليصة الشحن وإذن التسليم لكل شحنة',
    'SABER and the SFDA':
        'سابر وهيئة الغذاء والدواء',
    'Product registration and conformity, and shipment certificates for regulated goods':
        'تسجيل المنتجات ومطابقتها، وشهادات الإرسالية للسلع الخاضعة للرقابة',
    "The certificates in the shipment's set before arrival, beside the documents of the goods":
        'الشهادات ضمن مستندات الشحنة قبل الوصول، إلى جانب مستندات البضاعة',
    'Customs brokers':
        'المخلّصون الجمركيون',
    '4,230 clearance licences; SAR 300–800 a declaration by open price guides':
        '4,230 ترخيصًا للتخليص؛ و300–800 ريال للبيان وفق الأسعار المعلنة',
    'Checked data to file from, with nothing keyed in from scans':
        'بيانات مفحوصة للتقديم منها، دون إدخال يدوي من نسخ ممسوحة',
    "Credits, collections and guarantees, each in the bank's own portal":
        'الاعتمادات والتحصيلات والضمانات، كلٌّ في بوابة البنك الخاصة',
    'The same checked set for examination or presentation':
        'مجموعة المستندات المفحوصة نفسها للفحص أو التقديم',
    "Sila's place":
        'موقع صلة',
    "Sila brings a shipment's documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.":
        'تجمع صلة مستندات الشحنة من أطراف الصفقة، وتفحصها قبل الوصول، وتقدّم لكل نظام ما يحتاج إليه. ويحتفظ كل نظام بعمله وقراراته.',
    'Source: ZATCA and the WCO (FASAH, Tabadul); Ministry of Transport and Logistic Services (LOGISTI); SASO (SABER), SFDA; brokers: ZATCA (Argaam, 2022) and open price guides; research/notes/16 §9.':
        'المصدر: هيئة الزكاة والضريبة والجمارك ومنظمة الجمارك العالمية (فسح، تبادل)؛ وزارة النقل والخدمات اللوجستية (لوجستي)؛ الهيئة السعودية للمواصفات والمقاييس والجودة (سابر)، والهيئة العامة للغذاء والدواء؛ المخلّصون: هيئة الزكاة والضريبة والجمارك (أرقام، 2022) والأسعار المعلنة؛ research/notes/16 §9.',

    # slide 9
    'How Sila runs':
        'كيف تعمل صلة',
    'In the Kingdom':
        'داخل المملكة',
    "Hosted in Saudi Arabia under the National Cybersecurity Authority's controls; personal data under the Personal Data Protection Law.":
        'مستضافة في المملكة وفق ضوابط الهيئة الوطنية للأمن السيبراني، والبيانات الشخصية وفق نظام حماية البيانات الشخصية.',
    'Arabic first':
        'العربية أولًا',
    'Every screen, e-mail and document in Arabic and English.':
        'كل شاشة ورسالة بريد ومستند بالعربية والإنجليزية.',
    'Verified parties':
        'أطراف موثّقة',
    'Each company is verified before it starts; each person signs in to their own account, with rights by role.':
        'تُوثَّق كل شركة قبل أن تبدأ، ويدخل كل شخص بحسابه الخاص، بصلاحيات حسب دوره.',
    'No change to other systems':
        'دون تغيير في الأنظمة الأخرى',
    'FASAH, SABER, LOGISTI and the banks keep their systems; Sila hands them checked documents and data.':
        'تحتفظ فسح وسابر ولوجستي والبنوك بأنظمتها، وتقدّم لها صلة مستندات وبيانات مفحوصة.',
    'Fixed rules':
        'قواعد ثابتة',
    'AI reads uploads into fields; every check is a fixed rule with its legal source, and the sender confirms anything uncertain.':
        'يقرأ الذكاء الاصطناعي الملفات المرفوعة ويعبّئ منها الحقول؛ وكل فحص قاعدة ثابتة لها مصدرها النظامي، ويؤكد المرسل كل ما لم يُقرأ بثقة.',
    'Decisions stay with their owners':
        'القرار لأصحابه',
    "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body's reference.":
        'تقرر الجمارك والجهات الرقابية والبنوك في أنظمتها، وتسجّل صلة كل قرار برقمه المرجعي لدى الجهة صاحبته.',
    'Source: The Sila platform (docs/build/STATUS.md; research/21_AI_SCOPE.md) in the form proposed for Saudi Arabia; National Cybersecurity Authority (ECC, CCC); Personal Data Protection Law.':
        'المصدر: منصة صلة (docs/build/STATUS.md؛ research/21_AI_SCOPE.md) بالصيغة المقترحة للمملكة العربية السعودية؛ الهيئة الوطنية للأمن السيبراني (الضوابط الأساسية للأمن السيبراني، وضوابط الأمن السيبراني للحوسبة السحابية)؛ نظام حماية البيانات الشخصية.',

    # slide 10
    'For the state':
        'للدولة',
    'More revenue, control before arrival and data for decisions':
        'إيرادات أكبر، ورقابة قبل الوصول، وبيانات لاتخاذ القرار',
    "The state's path and Sila's place in it":
        'مسار الدولة وموقع صلة فيه',
    'What ZATCA, SAMA and the agencies get':
        'ما تحصل عليه هيئة الزكاة والضريبة والجمارك والبنك المركزي السعودي والجهات الرقابية',
    "Analytics for the state's decisions":
        'تحليلات لقرارات الدولة',
    'Revenue, planning and control':
        'الإيرادات والتخطيط والرقابة',

    # slide 11
    "Sila continues the state's path to digital customs":
        'صلة تواصل مسار الدولة نحو الجمارك الرقمية',
    'When':
        'متى',
    'What is happening':
        'ما يجري',
    'What Sila builds for it':
        'ما تقدّمه صلة',
    'Clearance falls from 12 days to two hours; the risk engine releases automatically every shipment with no risk alert':
        'زمن الفسح ينخفض من 12 يومًا إلى ساعتين، ومحرك المخاطر يفسح آليًا كل شحنة لا تنبيه مخاطر عليها',
    'Documents that can be trusted: the condition for automatic release':
        'مستندات موثوقة: شرط الفسح الآلي',
    'Post-clearance audit: ZATCA moves control from before release to after it, to keep release fast':
        'التدقيق اللاحق: الهيئة تنقل الرقابة من مرحلة ما قبل الفسح إلى ما بعده، ليبقى الفسح سريعًا',
    'Value and origin checked before arrival, without slowing release':
        'التحقق من القيمة والمنشأ قبل الوصول، دون إبطاء الفسح',
    'October 2025':
        'أكتوبر 2025',
    'SABER: the shipment certificate is applied for before the customs declaration':
        'سابر: طلب شهادة الإرسالية قبل تقديم البيان الجمركي',
    'Requirements known at order; certificates in the file before departure':
        'الاشتراطات معروفة عند الطلب، والشهادات في الملف قبل المغادرة',
    '29 Oct 2025':
        '29 أكتوبر 2025',
    'Advance submission of the manifest and the declaration becomes mandatory at the seaports':
        'التقديم المسبق لبيان الحمولة والبيان الجمركي يصبح إلزاميًا في المنافذ البحرية',
    'Behind the advance declaration, documents from the parties to the deal, checked':
        'وراء البيان المسبق مستندات من أطراف الصفقة، مفحوصة',
    'Today':
        'اليوم',
    "Understated values, incorrect and fabricated documents: ZATCA's own list of customs evasion":
        'تدني القيمة المصرّح بها، والمستندات غير الصحيحة أو المزوّرة: صور التهرب الجمركي كما تعدّدها الهيئة نفسها',
    'Each document comes from the party responsible for it and is checked before the goods arrive':
        'كل مستند يأتي من الطرف المسؤول عنه، ويُفحص قبل وصول البضاعة',
    'Source: ZATCA: clearance within two hours (January 2023), annual reports 2023 (risk engine, post-clearance audit) and 2025 (forms of customs evasion), advance submission at the seaports (29 Oct 2025, decision 1283-99-1446); WCO report on the initiative; SABER shipment certificates (SASO; GTAI).':
        'المصدر: هيئة الزكاة والضريبة والجمارك: الفسح خلال ساعتين (يناير 2023)، والتقريران السنويان 2023 (محرك المخاطر، التدقيق اللاحق) و2025 (صور التهرب الجمركي)، والتقديم المسبق في المنافذ البحرية (29 أكتوبر 2025، القرار 1283-99-1446)؛ تقرير منظمة الجمارك العالمية عن المبادرة؛ شهادات الإرسالية في سابر (الهيئة السعودية للمواصفات والمقاييس والجودة؛ GTAI).',

    # slide 12
    'From checks after release to control before arrival':
        'من التدقيق بعد الفسح إلى الرقابة قبل الوصول',
    'With Sila':
        'مع صلة',
    'ZATCA: customs value':
        'هيئة الزكاة والضريبة والجمارك: القيمة الجمركية',
    'Undervaluation found after release':
        'تدني القيمة يُكتشف بعد الفسح',
    'The audit finds left-out costs and understated invoices months later; the dispute goes to the customs committees.':
        'يكشف التدقيق اللاحق التكاليف المُغفلة والفواتير المخفّضة بعد أشهر، ويُحال الخلاف إلى اللجان الجمركية.',
    'Undervaluation seen before release':
        'تدني القيمة يظهر قبل الفسح',
    'The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.':
        'تُطابَق الفاتورة بالعقد ومستند النقل وأسعار استيراد السلع نفسها، والبضاعة في البحر.',
    'ZATCA: release':
        'هيئة الزكاة والضريبة والجمارك: الفسح',
    'Automatic release on declared data':
        'فسح آلي على بيانات مصرّح بها',
    'The risk engine releases shipments with no alert; the documents behind them are copies uploaded by the declarant.':
        'يفسح محرك المخاطر الشحنات التي لا تنبيه عليها، ومستنداتها نسخ رفعها المصرِّح.',
    'Verified documents for automatic release':
        'مستندات موثّقة للفسح الآلي',
    'Documents come from the parties to the deal and are checked before arrival; the release decision stays with ZATCA.':
        'تأتي المستندات من أطراف الصفقة وتُفحص قبل الوصول، ويبقى قرار الفسح للهيئة.',
    'SAMA and the banks':
        'البنك المركزي السعودي والبنوك',
    'Payment not tied to the import':
        'دفعات غير مرتبطة بالشحنة الواردة',
    'A bank pays an advance or a credit on documents it cannot match with the goods that arrived.':
        'يدفع البنك دفعة مقدمة أو قيمة اعتماد على مستندات لا يستطيع مطابقتها بالبضاعة التي وصلت.',
    'Every payment matched with the import':
        'كل دفعة مطابَقة بالشحنة الواردة',
    'The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.':
        'يرى البنك فاتورة الشحنة المدفوعة ومستند نقلها وبيانها الجمركي في مجموعة واحدة.',
    'Approvals chased at the port':
        'ملاحقة الموافقات في الميناء',
    'A missing certificate is requested from abroad while the goods wait.':
        'تُطلب الشهادة الناقصة من الخارج والبضاعة تنتظر.',
    'Control planned before arrival':
        'رقابة مخطط لها قبل الوصول',
    'Documents are visible while the goods are at sea; inspection and sampling are set in advance; the decision stays with the agency.':
        'المستندات متاحة والبضاعة في البحر، والمعاينة وسحب العينات يُحدَّدان مسبقًا، والقرار للجهة الرقابية.',
    'No system changes:':
        'لا تغيير في أي نظام:',
    "ZATCA's and the agencies' systems stay as they are; every decision stays with customs, the banks and the agencies.":
        'تبقى أنظمة هيئة الزكاة والضريبة والجمارك والجهات الرقابية كما هي، وكل قرار يبقى للجمارك والبنوك والجهات الرقابية.',
    'Source: ZATCA: annual reports 2023 and 2025 (post-clearance audit, risk engine), Import Instructions; customs committees: GSTC, decisions of 2025; SABER (SASO).':
        'المصدر: هيئة الزكاة والضريبة والجمارك: التقريران السنويان 2023 و2025 (التدقيق اللاحق، محرك المخاطر)، وتعليمات الاستيراد؛ اللجان الجمركية: الأمانة العامة للجان الزكوية والضريبية والجمركية، قرارات 2025؛ سابر (الهيئة السعودية للمواصفات والمقاييس والجودة).',

    # slide 13
    'Customs and the agencies see each shipment in Sila and its risks in advance':
        'الجمارك والجهات الرقابية ترى كل شحنة في صلة ومخاطرها مسبقًا',
    'ZATCA: shipments ranked by risk':
        'هيئة الزكاة والضريبة والجمارك: الشحنات مرتبة حسب المخاطر',
    'A reused invoice, a duty-free claim that fails, weights that disagree':
        'فاتورة سبق استخدامها، وإعفاء مُطالَب به لا يثبت، وأوزان متعارضة',
    'SASO: the inspection plan':
        'هيئة المواصفات: خطة المعاينة',
    'Port inspection set while the goods are at sea':
        'تحديد المعاينة في الميناء والبضاعة في البحر',
    'Imports before arrival':
        'الواردات قبل وصولها',
    'Ranked by risk, at each port and crossing':
        'مرتبة حسب المخاطر، في كل ميناء ومنفذ',
    'Value and origin':
        'القيمة والمنشأ',
    'The duty at stake on each shipment':
        'الرسوم المعرّضة للخطر في كل شحنة',
    'Control planned':
        'رقابة مخطط لها',
    'Inspection and sampling set before arrival':
        'المعاينة وسحب العينات يُحدَّدان قبل الوصول',
    'Verify any document':
        'التحقق من أي مستند',
    'By its number or the copy received':
        'برقمه أو بالنسخة المستلمة',
    'A monthly brief':
        'تقرير شهري',
    'For the head of each customs port':
        'لمدير كل منفذ جمركي',
    'No change to FASAH':
        'دون تغيير في فسح',
    "Decisions stay in ZATCA's and the agencies' systems":
        'القرارات تبقى في أنظمة الهيئة والجهات الرقابية',
    "Source: The Sila platform's pre-arrival desk and agency plan, shown on Saudi sample shipments (companies invented); the screens as they read for Saudi Arabia.":
        'المصدر: مكتب ما قبل الوصول وخطة المعاينة في منصة صلة، على شحنات سعودية نموذجية (الشركات متخيَّلة)؛ والشاشات كما تبدو للمملكة العربية السعودية.',

    # slide 14
    'Duty shortfalls show before the goods are released':
        'نقص الرسوم يظهر قبل فسح البضاعة',
    'Undervalued invoice':
        'فاتورة بقيمة متدنية',
    'The invoice price is compared with import prices of the same goods; the gap is shown with the duty at stake.':
        'يُقارَن سعر الفاتورة بأسعار استيراد السلع نفسها، ويظهر الفرق مع الرسوم المعرّضة للخطر.',
    'Unproven preference':
        'معاملة تفضيلية غير مُثبتة',
    'A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release.':
        'تظهر قبل الفسح أي معاملة تفضيلية خليجية أو ضمن منطقة التجارة الحرة العربية الكبرى بلا شهادة منشأ صالحة.',
    'Reused documents':
        'مستندات سبق استخدامها',
    'An invoice or bill of lading already presented on another shipment shows at once.':
        'تظهر فورًا أي فاتورة أو بوليصة شحن قُدّمت من قبل على شحنة أخرى.',
    "Example: a shipment on the officer's desk":
        'مثال: شحنة على مكتب الموظف',
    'SF-26-0412':
        'SF-26-0412',
    'LED luminaires · China → Jeddah Islamic Port':
        'وحدات إنارة LED · الصين → ميناء جدة الإسلامي',
    'Arrives in 9 days':
        'تصل بعد 9 أيام',
    'Price far below import prices':
        'السعر أدنى بكثير من أسعار الاستيراد',
    'SAR 114,000 at stake':
        'رسوم معرّضة للخطر: 114 ألف ريال',
    'The invoice price is far below the average price of the same goods imported into Saudi Arabia.':
        'سعر الفاتورة أدنى بكثير من متوسط سعر السلع نفسها المستوردة إلى المملكة.',
    'Duty and VAT on the declared value':
        'الرسوم وضريبة القيمة المضافة على القيمة المصرّح بها',
    'SAR 83,000':
        '83 ألف ريال',
    'Duty and VAT at import prices':
        'الرسوم وضريبة القيمة المضافة بأسعار الاستيراد',
    'SAR 197,000':
        '197 ألف ريال',
    'Query to the importer':
        'استفسار إلى المستورد',
    "Officer's decision":
        'قرار الموظف',
    'More duty collected':
        'تحصيل أكبر للرسوم',
    'Differences are found before release, not after it.':
        'تُكتشف الفروق قبل الفسح، لا بعده.',
    'Fewer disputes':
        'خلافات أقل',
    'Each document comes from the party to the deal responsible for it; nobody asks for the original a year later.':
        'كل مستند يأتي من طرف الصفقة المسؤول عنه، فلا يُطلب الأصل بعد عام.',
    'Customs decides':
        'القرار للجمارك',
    'The transaction value stays the basis of customs value (GCC Common Customs Law, WTO Valuation Agreement); the flag only points the officer to the shipment.':
        'تبقى قيمة الصفقة أساس القيمة الجمركية (نظام الجمارك الموحد لدول مجلس التعاون، واتفاقية التقييم الجمركي لمنظمة التجارة العالمية)، والمؤشر يلفت نظر الموظف إلى الشحنة فحسب.',
    'Source: Common Customs Law of the GCC States (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 15%. The shipment is illustrative: SAR 400,000 declared against SAR 950,000 at import prices, duty at 5%.':
        'المصدر: نظام (قانون) الجمارك الموحد لدول مجلس التعاون لدول الخليج العربية (القيمة الجمركية وفق اتفاقية التقييم الجمركي لمنظمة التجارة العالمية)؛ ضريبة القيمة المضافة على الواردات 15%. الشحنة توضيحية: 400 ألف ريال مصرّح بها مقابل 950 ألف ريال بأسعار الاستيراد، ورسوم جمركية 5%.',

    # slide 15
    "Import analytics: from a deal's price to a measure's effect":
        'تحليلات الواردات: من سعر الصفقة إلى أثر التدبير التجاري',
    'Deal prices':
        'أسعار الصفقات',
    'Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.':
        'أسعار السوق لكل منتج ودولة من عقود فعلية؛ وتدني القيم المصرّح بها والإغراق وأثر الرسوم على الأسعار.',
    'ZATCA, General Authority for Foreign Trade':
        'هيئة الزكاة والضريبة والجمارك، الهيئة العامة للتجارة الخارجية',
    'Supply chains':
        'سلاسل الإمداد',
    'Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.':
        'بلد المنشأ وبلد الإرسال ومسار كل شحنة؛ والمرور عبر دول ثالثة والتهرب من الرسوم.',
    'ZATCA, Ministry of Industry, Local Content Authority':
        'هيئة الزكاة والضريبة والجمارك، وزارة الصناعة والثروة المعدنية، هيئة المحتوى المحلي والمشتريات الحكومية',
    'Links between parties':
        'الروابط بين الأطراف',
    'Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.':
        'المستوردون والموردون والناقلون والبنوك عبر كل صفقاتهم؛ وشركات الواجهة والأنماط المتكررة.',
    'ZATCA, Ministry of Commerce, oversight bodies':
        'هيئة الزكاة والضريبة والجمارك، وزارة التجارة، جهات الرقابة',
    'Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.':
        'الرسوم على الشحنات في البحر قبل أسابيع؛ والأحمال في الموانئ والمنافذ والمختبرات؛ وإمدادات الغذاء والسلع الحيوية الأخرى.',
    'Ministry of Finance, Food Security Authority, Mawani':
        'وزارة المالية، الهيئة العامة للأمن الغذائي، موانئ',
    'Modelling measures':
        'نمذجة التدابير',
    'How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.':
        'كيف يؤثر رسم أو اشتراط جديد في الكميات والأسعار والدول والإيرادات؛ وبعد نفاذه يظهر أثره على كل شحنة في صلة.',
    'Ministry of Economy and Planning, GASTAT':
        'وزارة الاقتصاد والتخطيط، الهيئة العامة للإحصاء',
    'Payments for imports':
        'مدفوعات الواردات',
    'Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.':
        'العملات وشروط الدفع، والدفعات المقدمة التي لا تقابلها واردات، والمدفوعات عبر البنوك حسب المنتج والدولة.',
    'SAMA':
        'البنك المركزي السعودي',
    "Each deal's data":
        'بيانات كل صفقة',
    'The documents of each shipment in Sila, from the parties to the deal and checked before arrival. ZATCA already shares 5,500+ data reports a year with 100+ bodies.':
        'مستندات كل شحنة في صلة، من أطراف الصفقة ومفحوصة قبل الوصول. وتشارك الهيئة اليوم أكثر من 5,500 تقرير بيانات سنويًا مع أكثر من 100 جهة.',
    'Artificial intelligence':
        'الذكاء الاصطناعي',
    "Finds patterns and outliers, builds forecasts and scenarios, answers the agencies' questions with a reference to the data.":
        'يكشف الأنماط والحالات الشاذة، ويبني التوقعات والسيناريوهات، ويجيب عن أسئلة الجهات مع الإحالة إلى البيانات.',
    'Access by mandate':
        'الوصول حسب الاختصاص',
    'Each body sees the data its mandate covers; decisions stay with that body.':
        'ترى كل جهة البيانات التي يشملها اختصاصها، والقرار يبقى لها.',
    "Source: Sila's analytics on the documents of the shipments in Sila; the bodies named by their mandates and among those ZATCA shares data with (ZATCA annual report 2025).":
        'المصدر: تحليلات صلة على مستندات الشحنات في صلة؛ والجهات مذكورة باختصاصاتها ومن بين الجهات التي تشاركها الهيئة البيانات (التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025).',

    # slide 16
    'Fully automated release needs reliable data':
        'الفسح الآلي الكامل يحتاج إلى بيانات موثوقة',
    'Clearance takes up to 12 days, 8 on average':
        'الفسح يستغرق حتى 12 يومًا، و8 أيام في المتوسط',
    'Clearance within two hours; shipments with no risk alert released automatically':
        'الفسح خلال ساعتين، والشحنات التي لا تنبيه مخاطر عليها تُفسح آليًا',
    "The national strategy's goal: among the top 10 of the World Bank's logistics index":
        'هدف الاستراتيجية الوطنية: بين أفضل 10 دول في مؤشر الأداء اللوجستي للبنك الدولي',
    'Release today':
        'الفسح اليوم',
    'The risk engine scores importers, exporters, brokers and declarations, with AI and network analysis, and releases automatically every shipment with no alert. It scores declared data and uploaded copies.':
        'يقيّم محرك المخاطر المستوردين والمصدّرين والمخلّصين والبيانات الجمركية بالذكاء الاصطناعي وتحليل الشبكات، ويفسح آليًا كل شحنة لا تنبيه عليها. لكنه يقيّم بيانات مصرّحًا بها ونسخًا مرفوعة.',
    'Control after release':
        'الرقابة بعد الفسح',
    'Value is audited after release; disputes go to the customs committees: 4,200+ final decisions in 2025.':
        'تُدقَّق القيمة بعد الفسح، وتُحال الخلافات إلى اللجان الجمركية: أكثر من 4,200 قرار نهائي في 2025.',
    'What full automation still needs':
        'ما يحتاج إليه الفسح الآلي الكامل',
    'Documents it can trust: from the parties to the deal and checked before arrival. ZATCA already has the systems to release automatically.':
        'مستندات يمكن الوثوق بها: من أطراف الصفقة ومفحوصة قبل الوصول. أما أنظمة الفسح الآلي فلدى الهيئة بالفعل.',
    'What Sila gives automated release':
        'ما تقدّمه صلة للفسح الآلي',
    'Documents from the parties, in one set':
        'مستندات من الأطراف، في مجموعة واحدة',
    'Value, origin, documents against each other':
        'القيمة والمنشأ ومطابقة المستندات بعضها ببعض',
    "Data for ZATCA's risk engine":
        'بيانات لمحرك المخاطر في الهيئة',
    "On the World Customs Organization's data model":
        'وفق نموذج بيانات منظمة الجمارك العالمية',
    'Government grade':
        'بمعايير حكومية',
    'Hosted in the Kingdom, NCA controls, audit, Arabic first':
        'استضافة داخل المملكة، وضوابط الهيئة الوطنية للأمن السيبراني، وسجل تدقيق، والعربية أولًا',
    'Source: ZATCA: clearance within two hours (2023), annual reports 2023 and 2025 (risk engine, AI); customs committees: GSTC, decisions of 2025; WCO report on the initiative; National Transport and Logistics Strategy (mot.gov.sa); National Cybersecurity Authority controls.':
        'المصدر: هيئة الزكاة والضريبة والجمارك: الفسح خلال ساعتين (2023)، والتقريران السنويان 2023 و2025 (محرك المخاطر، الذكاء الاصطناعي)؛ اللجان الجمركية: الأمانة العامة للجان الزكوية والضريبية والجمركية، قرارات 2025؛ تقرير منظمة الجمارك العالمية عن المبادرة؛ الاستراتيجية الوطنية للنقل والخدمات اللوجستية (mot.gov.sa)؛ ضوابط الهيئة الوطنية للأمن السيبراني.',

    # slide 17
    'Other countries: faster release and more customs revenue':
        'تجارب دول أخرى: فسح أسرع وإيرادات جمركية أعلى',
    'Egypt':
        'مصر',
    'Documents filed before loading, mandatory for sea freight since October 2021':
        'تسجيل المستندات قبل الشحن، إلزامي للشحن البحري منذ أكتوبر 2021',
    '16–29 → 3–9 days':
        '16–29 → 3–9 أيام',
    "Time to release, by the national single window's operator (WCO News 99)":
        'زمن الفسح، بحسب مشغّل النافذة الوطنية الواحدة (مجلة منظمة الجمارك العالمية، العدد 99)',
    'Customs revenue, by the same operator':
        'الإيرادات الجمركية، بحسب المشغّل نفسه',
    '26 agencies, 30 ports':
        '26 جهةً، و30 ميناءً',
    'Linked to the single window, by CargoX':
        'مرتبطة بالنافذة الواحدة، بحسب CargoX',
    'Singapore':
        'سنغافورة',
    'TradeNet, one window for every permit, since 1989':
        'TradeNet: نافذة واحدة لكل التصاريح، منذ 1989',
    '2–4 days → minutes':
        '2–4 أيام → دقائق',
    "Permit approval after TradeNet's launch (UNESCAP case study)":
        'اعتماد التصاريح بعد إطلاق TradeNet (دراسة حالة للإسكاب)',
    'Of permit applications processed within 10 minutes today (Singapore Customs)':
        'من طلبات التصاريح تُنجز اليوم خلال 10 دقائق (جمارك سنغافورة)',
    'Rwanda':
        'رواندا',
    'An electronic single window since 2012':
        'نافذة إلكترونية واحدة منذ 2012',
    '11 days → 34 hours':
        '11 يومًا → 34 ساعةً',
    'Import clearance time, 2012–2014 (ASYCUDA study)':
        'زمن تخليص الواردات، 2012–2014 (دراسة أسيكودا)',
    'up to USD 18m':
        'حتى 18 مليون دولار',
    "Trade cost savings, by TradeMark Africa's estimate":
        'وفورات في تكاليف التجارة، بتقدير تريدمارك أفريقيا',
    'In all three countries':
        'في الدول الثلاث',
    'the documents go to one window for every agency, and the release decision stays with customs.':
        'تُقدَّم المستندات إلى نافذة واحدة لكل الجهات، ويبقى قرار الفسح للجمارك.',
    'Source: Egypt: WCO News 99 (2022), CargoX; Singapore: Singapore Customs, UNESCAP/UNNExT case study on TradeNet; Rwanda: ASYCUDA study, TradeMark Africa.':
        'المصدر: مصر: مجلة منظمة الجمارك العالمية، العدد 99 (2022)، CargoX؛ سنغافورة: جمارك سنغافورة، ودراسة حالة الإسكاب/UNNExT عن TradeNet؛ رواندا: دراسة أسيكودا، تريدمارك أفريقيا.',

    # slide 18
    'The state gains revenue, analytics and control over imports':
        'الدولة تكسب إيرادات وتحليلات ورقابة على الواردات',
    'Revenue':
        'الإيرادات',
    'a year for each 1% more customs duty collected, on SAR 24.3bn of duty in 2025':
        'سنويًا عن كل 1% زيادة في تحصيل الرسوم الجمركية، على أساس 24.3 مليار ريال من الرسوم في 2025',
    'Shortfalls found before release, with the amount at stake':
        'كشف نقص الرسوم قبل الفسح، مع المبلغ المعرّض للخطر',
    'Each deal':
        'كل صفقة',
    "its contract prices, countries, routes and parties; AI finds outliers and answers the agencies' questions":
        'بأسعار عقدها ودولها ومساراتها وأطرافها؛ ويكشف الذكاء الاصطناعي الحالات الشاذة ويجيب عن أسئلة الجهات',
    'Decisions rest on data from real deals':
        'قرارات تستند إلى بيانات صفقات فعلية',
    'Planning':
        'التخطيط',
    'Before arrival':
        'قبل الوصول',
    'duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead':
        'الرسوم على الشحنات في صلة معروفة وهي في البحر، والأحمال في الموانئ والمنافذ والمختبرات ظاهرة مسبقًا',
    'Revenue and resources planned on actual data':
        'تخطيط الإيرادات والموارد على بيانات فعلية',
    'Control':
        'الرقابة',
    'Before release':
        'قبل الفسح',
    'value and origin checked while the goods are at sea, not by audit after release; release still within two hours':
        'التحقق من القيمة والمنشأ والبضاعة في البحر، لا بالتدقيق بعد الفسح؛ ويبقى الفسح خلال ساعتين',
    'Control before release without slowing it':
        'رقابة قبل الفسح دون إبطائه',
    'Trade':
        'التجارة',
    'Top 10':
        'أفضل 10',
    "the national strategy's target in the World Bank's logistics index by 2030; Saudi Arabia was 38th in 2023":
        'هدف الاستراتيجية الوطنية في مؤشر الأداء اللوجستي للبنك الدولي بحلول 2030؛ وكانت المملكة في المرتبة 38 في 2023',
    'Faster release without weaker control':
        'فسح أسرع دون إضعاف الرقابة',
    'Trust':
        'الثقة',
    "of the Kingdom's trade comes from its 755 authorized economic operators; Sila gives each importer in it a verified record":
        'من تجارة المملكة تأتي من 755 مشغلًا اقتصاديًا معتمدًا؛ وتمنح صلة كل مستورد فيها سجلًا موثّقًا',
    'Verified records beyond the authorized operators':
        'سجلات موثّقة تتجاوز المشغلين المعتمدين',
    'Decisions stay with the state:':
        'القرار للدولة:',
    'ZATCA, SAMA, the agencies and the government decide in their own systems; Sila records each decision with its reference.':
        'تقرر هيئة الزكاة والضريبة والجمارك والبنك المركزي السعودي والجهات الرقابية والحكومة في أنظمتها، وتسجّل صلة كل قرار برقمه المرجعي.',
    'Source: Customs duty: Ministry of Finance, 2025 actuals (Argaam); ZATCA annual reports 2023 and 2025 (post-clearance audit, authorized economic operators); National Transport and Logistics Strategy; World Bank LPI 2023.':
        'المصدر: الرسوم الجمركية: الأرقام الفعلية لوزارة المالية 2025 (أرقام)؛ التقريران السنويان لهيئة الزكاة والضريبة والجمارك 2023 و2025 (التدقيق اللاحق، المشغلون الاقتصاديون المعتمدون)؛ الاستراتيجية الوطنية للنقل والخدمات اللوجستية؛ مؤشر الأداء اللوجستي للبنك الدولي 2023.',

    # slide 19
    'For importers and brokers':
        'للمستوردين والمخلّصين',
    'Fast release, lower costs, no retyping and documents that customs and banks trust':
        'فسح سريع، وتكاليف أقل، ولا إعادة إدخال، ومستندات تثق بها الجمارك والبنوك',
    'What importers get':
        'ما يحصل عليه المستوردون',
    'What brokers get':
        'ما يحصل عليه المخلّصون',
    'A unified environment for every party to the deal':
        'بيئة موحّدة لكل أطراف الصفقة',
    'Errors found before the goods arrive':
        'كشف الأخطاء قبل وصول البضاعة',
    'Records everyone can rely on':
        'سجلات يعتمد عليها الجميع',
    'Weeks at sea become working time':
        'أسابيع البحر تصبح وقت عمل',

    # slide 20
    'Importers get fast release, lower costs and certainty':
        'المستوردون يحصلون على فسح سريع وتكاليف أقل ويقين',
    'Fast release':
        'فسح سريع',
    '2 hours':
        'ساعتان',
    "ZATCA's clearance time once every requirement is met; in Sila the documents and approvals are complete before arrival":
        'زمن الفسح لدى الهيئة متى اكتملت الاشتراطات؛ وفي صلة تكتمل المستندات والموافقات قبل الوصول',
    'Less storage and demurrage at the port':
        'رسوم أرضيات وغرامات تأخير أقل في الميناء',
    'Filing cost':
        'كلفة تقديم البيان',
    'SAR 300':
        '300 ريال',
    "a declaration, the bottom of today's open prices (SAR 300–800); the data is already checked, nothing is keyed in":
        'للبيان، أدنى الأسعار المعلنة اليوم (300–800 ريال)؛ والبيانات مفحوصة سلفًا، فلا يُدخل شيء يدويًا',
    'A lower cost on each shipment':
        'كلفة أقل على كل شحنة',
    'Fewer duty claims':
        'مطالبات أقل بالرسوم',
    'final decisions of the customs committees in 2025, among them duty claimed after audit; in Sila differences are fixed before release':
        'قرار نهائي للجان الجمركية في 2025، منها رسوم طولب بها بعد التدقيق؛ وفي صلة تُصحَّح الفروق قبل الفسح',
    'Fewer disputes and fines after release':
        'خلافات وغرامات أقل بعد الفسح',
    'Analytics before the deal':
        'تحليلات قبل الصفقة',
    'requirements for the goods, import prices of the same goods, and the supplier checked against registers and sanctions lists; AI answers questions':
        'اشتراطات البضاعة، وأسعار استيراد السلع نفسها، والتحقق من المورّد في السجلات وقوائم العقوبات؛ ويجيب الذكاء الاصطناعي عن الأسئلة',
    'Supplier and price chosen on data':
        'اختيار المورّد والسعر بناءً على البيانات',
    'One set':
        'مجموعة واحدة',
    'the bank works from the same checked documents under a credit or a collection; nothing is sent again':
        'يعمل البنك على المستندات المفحوصة نفسها في الاعتماد أو التحصيل، ولا يُرسل شيء مرة أخرى',
    'Faster settlement of the deal':
        'تسوية أسرع للصفقة',
    'Advance submission':
        'التقديم المسبق',
    'On time':
        'في موعده',
    'mandatory at the seaports and fined when late; in Sila the documents and the SABER and SFDA certificates are complete before the deadline':
        'إلزامي في المنافذ البحرية وعليه غرامة عند التأخر؛ وفي صلة تكتمل المستندات وشهادات سابر والهيئة العامة للغذاء والدواء قبل الموعد',
    'No goods waiting in port for a document':
        'لا بضاعة تنتظر في الميناء بسبب مستند',
    'What Sila charges:':
        'ما تتقاضاه صلة:',
    'SAR 130 to check a shipment before arrival, and SAR 300 for its declaration.':
        '130 ريالًا لفحص الشحنة قبل الوصول، و300 ريال لبيانها الجمركي.',
    'Source: ZATCA: clearance within two hours, advance submission at the seaports (2025); customs committees: GSTC, decisions of 2025; broker prices: open price guides (msct.sa, KDL, 2025–26); SABER (SASO), SFDA.':
        'المصدر: هيئة الزكاة والضريبة والجمارك: الفسح خلال ساعتين، والتقديم المسبق في المنافذ البحرية (2025)؛ اللجان الجمركية: الأمانة العامة للجان الزكوية والضريبية والجمركية، قرارات 2025؛ أسعار المخلّصين: الأسعار المعلنة (msct.sa، KDL، 2025–2026)؛ سابر (الهيئة السعودية للمواصفات والمقاييس والجودة)، الهيئة العامة للغذاء والدواء.',

    # slide 21
    'Brokers stop chasing, retyping and correcting':
        'المخلّصون يتوقفون عن الملاحقة وإعادة الإدخال والتصحيح',
    'The broker chases the supplier, the forwarder and the shipping agent for documents, by e-mail and phone.':
        'يلاحق المخلّص المورّد ووكيل الشحن والوكيل الملاحي للحصول على المستندات، بالبريد الإلكتروني والهاتف.',
    'The declaration is retyped into FASAH from scans and photos.':
        'يُعاد إدخال البيان في فسح من نسخ ممسوحة وصور.',
    'Errors show up after filing, as requests from customs and the agencies.':
        'تظهر الأخطاء بعد التقديم، في صورة طلبات من الجمارك والجهات الرقابية.',
    "Each client's papers sit across inboxes, chats and folders.":
        'أوراق كل عميل موزعة بين صناديق البريد والمحادثات والمجلدات.',
    'Each party sends its own documents into the file. Sila asks them, and chases whoever is late.':
        'يرسل كل طرف مستنداته إلى الملف، وتطلبها صلة منهم وتتابع من يتأخر.',
    "The declaration's values come ready to copy, from documents their senders confirmed.":
        'تأتي قيم البيان جاهزة للنسخ، من مستندات أكّدها مرسلوها.',
    'Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the broker declares.':
        'يُفحص كل مستند فور وصوله، ويعود الخطأ إلى مرسله قبل أن يقدّم المخلّص البيان.',
    "Every client's files, papers and messages on one desk, for the whole team.":
        'ملفات كل العملاء وأوراقهم ورسائلهم على مكتب واحد، لفريق العمل كله.',
    'Free for brokers, for every client and every file.':
        'مجانية للمخلّصين، لكل عميل وكل ملف.',
    'The broker files in FASAH as today, and customs decides there.':
        'ويقدّم المخلّص البيان في فسح كما يفعل اليوم، والقرار للجمارك هناك.',
    "Source: Sila for customs brokers: the broker's desk, the declaration sheet and the filing package, on the platform in service (October 2026), with FASAH as the customs system.":
        'المصدر: صلة للمخلّصين الجمركيين: مكتب المخلّص، وورقة البيان، وحزمة التقديم، على المنصة العاملة (أكتوبر 2026)، مع فسح بوصفها النظام الجمركي.',

    # slide 22
    'Every party to the deal works in a unified environment':
        'كل أطراف الصفقة تعمل في بيئة موحّدة',
    'Sent once, by its source':
        'يُرسَل مرة واحدة، من مصدره',
    'Supplier abroad':
        'المورّد في الخارج',
    'Invoice, packing list, certificate of origin attested by its chamber':
        'الفاتورة وقائمة التعبئة وشهادة المنشأ المصادق عليها من غرفته التجارية',
    'Carrier or forwarder':
        'الناقل أو وكيل الشحن',
    'Bill of lading, air waybill or CMR; the delivery order':
        'بوليصة الشحن البحري أو الجوي أو البري (CMR)، وإذن التسليم',
    'Bank':
        'البنك',
    'The letter of credit; under a collection, presents the documents':
        'الاعتماد المستندي، وفي التحصيل يقدّم المستندات',
    'Importer':
        'المستورد',
    "Order, tariff codes, SABER and SFDA approvals, its broker's appointment":
        'الطلب، والبنود الجمركية، وموافقات سابر والهيئة العامة للغذاء والدواء، وتفويض مخلّصه',
    'Used by every party that needs it':
        'يستخدمه كل طرف يحتاج إليه',
    'Prepares the declaration from checked documents before arrival':
        'يُعدّ البيان من مستندات مفحوصة قبل الوصول',
    'Sees the shipment and its risk signs before arrival; decides in FASAH':
        'ترى الشحنة ومؤشرات مخاطرها قبل الوصول، وتقرر في فسح',
    'See the documents of regulated goods; plan control in advance':
        'تطّلعان على مستندات السلع الخاضعة للرقابة، وتخططان للرقابة مسبقًا',
    "Examines the documents under a credit, presents them under a collection; the decision is the bank's":
        'يفحص المستندات في الاعتماد ويقدّمها في التحصيل، والقرار للبنك',
    'Sees where each document is and what is missing':
        'يرى أين وصل كل مستند وما الناقص',
    'One file':
        'ملف واحد',
    'Per shipment, checked as each document comes in; each party sees what its role needs':
        'لكل شحنة، يُفحص مع وصول كل مستند، ويرى كل طرف ما يحتاج إليه دوره',
    'One set per shipment':
        'مجموعة واحدة لكل شحنة',
    "The declaration, the bank's examination and customs' control rest on the same data.":
        'البيان الجمركي وفحص البنك ورقابة الجمارك تستند كلها إلى البيانات نفسها.',
    'Any mode, any country':
        'أي وسيلة نقل، أي دولة',
    'By sea, air, road and rail, from any country.':
        'بحرًا وجوًا وبرًا وبالسكك الحديدية، ومن أي دولة.',
    'Any terms of payment':
        'أي شروط دفع',
    'Advance, open account, collection, credit; the bank joins when it is part of the deal.':
        'الدفع المقدم والحساب المفتوح والتحصيل والاعتماد؛ وينضم البنك حين يكون طرفًا في الصفقة.',
    "Source: The Sila platform in service, October 2026: end-to-end deals by sea (credit and collection), air and road; requests for documents by link, release on consent, the declaration sheet and the bank's set.":
        'المصدر: منصة صلة العاملة، أكتوبر 2026: صفقات كاملة بحرًا (اعتماد وتحصيل) وجوًا وبرًا؛ طلب المستندات برابط، والإتاحة بالموافقة، وورقة البيان، ومجموعة مستندات البنك.',

    # slide 23
    'Errors and violations show before the goods arrive':
        'الأخطاء والمخالفات تظهر قبل وصول البضاعة',
    'Documents against each other':
        'مطابقة المستندات بعضها ببعض',
    'Weight, packages and value in the invoice, packing list and transport document':
        'الوزن وعدد الطرود والقيمة في الفاتورة وقائمة التعبئة ومستند النقل',
    'Parties, ports and dates across every document of the shipment':
        'الأطراف والموانئ والتواريخ في كل مستندات الشحنة',
    'Amount, dates and documents against the terms of the credit':
        'المبلغ والتواريخ والمستندات مقابل شروط الاعتماد',
    'Requirements for the goods':
        'اشتراطات البضاعة',
    'Tariff code, duty rate, bans and SABER or SFDA requirements for each line':
        'البند الجمركي، وفئة الرسم، والمحظورات، واشتراطات سابر أو الهيئة العامة للغذاء والدواء لكل صنف',
    'Country of origin and the right to a GCC or Greater Arab Free Trade Area preference':
        'بلد المنشأ، والأحقية في المعاملة التفضيلية الخليجية أو ضمن منطقة التجارة الحرة العربية الكبرى',
    'Price against import prices of the same goods':
        'السعر مقابل أسعار استيراد السلع نفسها',
    'Authenticity':
        'صحة المستندات',
    'An invoice or bill of lading already used on another shipment':
        'فاتورة أو بوليصة شحن استُخدمت من قبل في شحنة أخرى',
    'The export declaration of the country of dispatch against the invoice':
        'بيان التصدير في بلد الإرسال مقابل الفاتورة',
    'Parties to the deal against sanctions lists':
        'أطراف الصفقة مقابل قوائم العقوبات',
    'AI reads the documents':
        'الذكاء الاصطناعي يقرأ المستندات',
    "It turns them into data and finds what doesn't match; the sender confirms anything uncertain.":
        'يحوّلها إلى بيانات ويكشف ما لا يتطابق، ويؤكد المرسل كل ما لم يُقرأ بثقة.',
    'Rules written from the law':
        'قواعد مكتوبة من النصوص النظامية',
    'The same documents give the same result; customs sees the result and the rule behind it.':
        'المستندات نفسها تعطي النتيجة نفسها، وترى الجمارك النتيجة والقاعدة التي وراءها.',
    'Rules kept current':
        'قواعد محدّثة باستمرار',
    'Changes to the law and the tariff are tracked every week and become a new version of the rule.':
        'تُتابَع تعديلات الأنظمة والتعرفة أسبوعيًا، وتصبح إصدارًا جديدًا من القاعدة.',
    'The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.':
        'يرى المرسل الفرق فورًا ويرسل مستندًا مصحَّحًا قبل وصول البضاعة، ويرى من لديه النسخة السابقة ما الذي تغيّر.',
    "Source: Sila's rules core: checks on the tariff, value, origin and the export declaration (research 15, 18 §7–9, 25); for Saudi Arabia, the Integrated Customs Tariff, SABER and SFDA requirements and GCC and GAFTA origin rules.":
        'المصدر: نواة القواعد في صلة: فحوص التعرفة والقيمة والمنشأ وبيان التصدير (البحوث 15، 18 §7–9، 25)؛ وللمملكة العربية السعودية: التعرفة الجمركية المتكاملة، واشتراطات سابر والهيئة العامة للغذاء والدواء، وقواعد المنشأ الخليجية وقواعد منطقة التجارة الحرة العربية الكبرى.',

    # slide 24
    "Customs, banks and courts can rely on Sila's records":
        'الجمارك والبنوك والمحاكم يمكنها الاعتماد على سجلات صلة',
    'Sent':
        'الإرسال',
    'By its issuer':
        'من مُصدِره',
    'Fingerprinted':
        'البصمة الرقمية',
    'On arrival':
        'عند الوصول',
    'Signed':
        'التوقيع',
    'Every binding act':
        'كل إجراء مُلزم',
    'Chained':
        'التسلسل',
    'Events in order':
        'الأحداث بترتيبها',
    'Sealed':
        'الختم',
    'In batches, for a public chain':
        'على دفعات، في سلسلة كتل عامة',
    'Verified':
        'التحقق',
    'By anyone, by number or copy':
        'من أي أحد، بالرقم أو بالنسخة',
    'For customs':
        'للجمارك',
    "By a document's number or the copy received: who sent it, and whether it has changed since.":
        'برقم المستند أو بالنسخة المستلمة: من أرسله، وهل تغيّر منذ ذلك الحين.',
    'For banks and courts':
        'للبنوك والمحاكم',
    'The record shows who signed what, and when; electronic signatures as the Electronic Transactions Law provides.':
        'يبيّن السجل من وقّع على ماذا ومتى، بتوقيعات إلكترونية وفق ما ينص عليه نظام التعاملات الإلكترونية.',
    'For every party':
        'لكل طرف',
    'Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.':
        'تُفحص الأطراف المقابلة في قوائم العقوبات كلما تغيّرت قائمة، ويُوثَّق المستورد قبل أن يبدأ.',
    'No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.':
        'لا يمكن تعديل أي سجل أو حذفه دون أن يُكشف ذلك: فكل سجل مربوط بما قبله، والختم في سلسلة كتل عامة يحمي السجلات حتى من صلة نفسها. ويبقى الدليل قائمًا بعد أي نظام.',
    'Source: The Sila platform: evidence ledger, Merkle batches and their sealing, open verification, signatures and daily sanctions screening (docs/build/STATUS.md; ADR 0009, 0011, 0013); Saudi Electronic Transactions Law.':
        'المصدر: منصة صلة: سجل الأدلة، ودفعات ميركل وختمها، والتحقق المفتوح، والتوقيعات، والفحص اليومي في قوائم العقوبات (docs/build/STATUS.md؛ ADR 0009، 0011، 0013)؛ نظام التعاملات الإلكترونية السعودي.',

    # slide 25
    'With Sila, the weeks at sea become working time':
        'مع صلة، تصبح أسابيع البحر وقت عمل',
    'At sea: every party is already at work':
        'في البحر: كل الأطراف تعمل بالفعل',
    'Requirements known at order':
        'الاشتراطات معروفة عند الطلب',
    'Bans, restrictions and approvals for each tariff code are known before shipment.':
        'المحظورات والقيود والموافقات لكل بند جمركي معروفة قبل الشحن.',
    'Documents from each party':
        'مستندات من كل طرف',
    'The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives.':
        'يرسل المورّد والناقل والبنك مستنداتهم إلى ملف الشحنة، ويُفحص كل مستند فور وصوله.',
    'Errors fixed by their sender':
        'الأخطاء يصحّحها مرسلها',
    'It sees the difference at once and sends a corrected document.':
        'يرى الفرق فورًا ويرسل مستندًا مصحَّحًا.',
    'At sea':
        'في البحر',
    'ZATCA sees the shipment':
        'هيئة الزكاة والضريبة والجمارك ترى الشحنة',
    'Documents, checks and risk signs; decisions in FASAH.':
        'المستندات والفحوص ومؤشرات المخاطر، والقرارات في فسح.',
    'The agencies plan control':
        'الجهات الرقابية تخطط للرقابة',
    'Inspection or sampling set while the goods are at sea.':
        'تحديد المعاينة أو سحب العينات والبضاعة في البحر.',
    'The bank works from the same set':
        'البنك يعمل على المجموعة نفسها',
    'Examination under a credit, presentation under a collection.':
        'الفحص في الاعتماد، والتقديم في التحصيل.',
    'What is missing is asked for early':
        'الناقص يُطلب مبكرًا',
    'A certificate not in the file is sent by the supplier before arrival.':
        'يرسل المورّد الشهادة الناقصة من الملف قبل الوصول.',
    'The declaration is ready':
        'البيان جاهز',
    'The broker prepares it from checked documents, with no keying, and files it in advance.':
        'يُعدّه المخلّص من مستندات مفحوصة دون إدخال يدوي، ويقدّمه مسبقًا.',
    'ZATCA decides':
        'القرار لهيئة الزكاة والضريبة والجمارك',
    'Every requirement is met before arrival, so clearance takes two hours; the decision stays with customs.':
        'تكتمل الاشتراطات كلها قبل الوصول، فيتم الفسح خلال ساعتين، ويبقى القرار للجمارك.',
    "In Egypt a shipment whose documents were filed before loading can take the green lane with immediate release. Time to release fell from 16–29 days to 3–9, the national single window's operator reported in WCO News.":
        'في مصر، يمكن للشحنة المسجّلة مستنداتها قبل الشحن أن تمر عبر المسار الأخضر بفسح فوري. وانخفض زمن الفسح من 16–29 يومًا إلى 3–9 أيام، بحسب ما أعلنه مشغّل النافذة الوطنية الواحدة في مجلة منظمة الجمارك العالمية.',
    'Source: The Sila platform: the shipment, its checks, and the desks of customs, the agencies and banks; Egypt: CargoX ACI help centre (note 04); WCO News 99 (2022).':
        'المصدر: منصة صلة: الشحنة وفحوصها، ومكاتب الجمارك والجهات الرقابية والبنوك؛ مصر: مركز مساعدة CargoX لنظام ACI (المذكرة 04)؛ مجلة منظمة الجمارك العالمية، العدد 99 (2022).',

    # slide 26
    'Economics':
        'الاقتصاديات',
    'What Sila charges and what it earns':
        'ما تتقاضاه صلة وما تحققه من إيرادات',
    'Egypt: the reference for the price':
        'مصر: مرجع السعر',
    'Prices and revenue for each 1% of import declarations':
        'الأسعار والإيرادات عن كل 1% من بيانات الاستيراد',
    'Revenue and growth, 2027–2035':
        'الإيرادات والنمو، 2027–2035',

    # slide 27
    'Egypt: the reference for the price and its effect':
        'مصر: مرجع السعر وأثره',
    'Oct 2021':
        'أكتوبر 2021',
    'Filing before loading':
        'التسجيل قبل الشحن',
    'Sea; air from 1 January 2026':
        'بحرًا؛ وجوًا منذ 1 يناير 2026',
    '≈ 425k':
        '≈ 425 ألف',
    'Paid sea filings a year':
        'تسجيل بحري مدفوع سنويًا',
    "Estimate from CargoX's reporting":
        'تقدير من بيانات CargoX المنشورة',
    'USD 31–35':
        '31–35 دولارًا',
    "CargoX's share of each filing":
        'حصة CargoX من كل تسجيل',
    'Of USD 160–175 paid for a filing':
        'من 160–175 دولارًا تُدفع عن التسجيل',
    'Days to release':
        'زمن الفسح بالأيام',
    'WCO News; customs revenue +13%':
        'مجلة منظمة الجمارك العالمية؛ الإيرادات الجمركية +13%',
    'Egypt and Saudi Arabia: the scale':
        'مصر والمملكة: الحجم',
    'Egypt, sea freight: paid filings a year':
        'مصر، الشحن البحري: التسجيلات المدفوعة سنويًا',
    'Saudi Arabia, every mode: import declarations a year':
        'المملكة، كل وسائل النقل: بيانات الاستيراد سنويًا',
    'Saudi Arabia has 14.5 times as many import declarations as Egypt has paid sea filings.':
        'بيانات الاستيراد في المملكة تعادل 14.5 ضعف التسجيلات البحرية المدفوعة في مصر.',
    'What the price covers':
        'ما يغطيه السعر',
    "Each sea shipment's documents are filed and checked before loading; a filing costs USD 160–175, of which CargoX's share is USD 31–35.":
        'تُسجَّل مستندات كل شحنة بحرية وتُفحص قبل الشحن؛ وكلفة التسجيل 160–175 دولارًا، حصة CargoX منها 31–35 دولارًا.',
    "Sila's check, SAR 130 a shipment, equals that share.":
        'وفحص صلة، بـ130 ريالًا للشحنة، يعادل هذه الحصة.',
    "Egypt's channel is linked to NAFEZA, its national single window: customs sees the shipment before it is loaded.":
        'وقناة مصر مرتبطة بمنصة نافذة، النافذة الوطنية الواحدة: فترى الجمارك الشحنة قبل تحميلها.',
    "At that price, the check on all of Saudi Arabia's import declarations is SAR 803m a year.":
        'بهذا السعر، يبلغ فحص بيانات الاستيراد كلها في المملكة 803 ملايين ريال سنويًا.',
    'Source: CargoX ACI, price list and help centre (note 04 §4); WCO News 99 (2022); Saudi import declarations: ZATCA annual report 2025. Riyal amounts in US dollars at the peg, SAR 3.75 to the dollar.':
        'المصدر: نظام ACI من CargoX، قائمة الأسعار ومركز المساعدة (المذكرة 04 §4)؛ مجلة منظمة الجمارك العالمية، العدد 99 (2022)؛ بيانات الاستيراد في المملكة: التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025. المبالغ بالريال محوّلة إلى الدولار بسعر الربط، 3.75 ريال للدولار.',

    # slide 28
    'Each 1% of import declarations: checks SAR 8.0m, declarations SAR 18.5m':
        'كل 1% من بيانات الاستيراد: 8.0 مليون ريال للفحص و18.5 مليون للبيانات الجمركية',
    'Check before arrival':
        'الفحص قبل الوصول',
    'SAR 130':
        '130 ريالًا',
    'a shipment':
        'للشحنة',
    'Every document of the shipment read and checked against each other, the rules and import prices.':
        'تُقرأ مستندات الشحنة كلها وتُطابَق بعضها ببعض وبالأنظمة وبأسعار الاستيراد.',
    "Reference: CargoX's share of one Egyptian filing: USD 31–35":
        'المرجع: حصة CargoX من التسجيل الواحد في مصر: 31–35 دولارًا',
    'Declaration':
        'البيان الجمركي',
    'a declaration':
        'للبيان',
    'Prepared from checked data, nothing keyed in from scans, and filed in FASAH.':
        'يُعدّ من بيانات مفحوصة، دون إدخال يدوي من نسخ ممسوحة، ويُقدَّم في فسح.',
    "Reference: The bottom of today's open prices: SAR 300–800":
        'المرجع: أدنى الأسعار المعلنة اليوم: 300–800 ريال',
    'Free':
        'مجانًا',
    'SAR 0':
        '0 ريال',
    "Joining for every party to a deal, the broker's desk, the desks of customs and the agencies, verifying a document by its number.":
        'الانضمام لكل أطراف الصفقة، ومكتب المخلّص، ومكاتب الجمارك والجهات الرقابية، والتحقق من المستند برقمه.',
    "Charged to the importer, per shipment. Storage, port and terminal charges, demurrage and customs duties are not Sila's.":
        'يدفع المستورد المقابل عن كل شحنة. أما رسوم الأرضيات والموانئ والمحطات، وغرامات التأخير، والرسوم الجمركية، فليست لصلة.',
    'For each 1% of import declarations':
        'عن كل 1% من بيانات الاستيراد',
    'Checks, SAR 130 each':
        'الفحص، 130 ريالًا للشحنة',
    'SAR 8.0m':
        '8.0 مليون ريال',
    'a year for each 1%: 61,800 shipments':
        'سنويًا عن كل 1%: 61,800 شحنة',
    'All 6.18m:':
        'لجميع بيانات الاستيراد البالغة 6.18 مليون:',
    'SAR 803m a year':
        '803 ملايين ريال سنويًا',
    'Declarations, SAR 300 each':
        'البيانات الجمركية، 300 ريال للبيان',
    'SAR 18.5m':
        '18.5 مليون ريال',
    'SAR 1.85bn a year':
        '1.85 مليار ريال سنويًا',
    "at the market's lowest price":
        'بأدنى سعر في السوق',
    'Source: Egypt: CargoX, price list and help centre (note 04 §4); broker prices: open price guides (msct.sa, KDL, 2025–26); import declarations: ZATCA annual report 2025; model: research/models/saudi-financials/plan.py.':
        'المصدر: مصر: CargoX، قائمة الأسعار ومركز المساعدة (المذكرة 04 §4)؛ أسعار المخلّصين: الأسعار المعلنة (msct.sa، KDL، 2025–2026)؛ بيانات الاستيراد: التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025؛ النموذج: research/models/saudi-financials/plan.py.',

    # slide 29
    'Revenue grows from SAR 69m in 2027 to SAR 536m in 2035':
        'الإيرادات تنمو من 69 مليون ريال في 2027 إلى 536 مليون ريال في 2035',
    'SAR 277m':
        '277 مليون ريال',
    'Revenue in 2030':
        'الإيرادات في 2030',
    '16% checked, 8% filed':
        '16% مفحوصة و8% مقدَّمة',
    'Revenue in 2035':
        'الإيرادات في 2035',
    '31% checked, 15.5% filed':
        '31% مفحوصة و15.5% مقدَّمة',
    'SAR 3.01bn':
        '3.01 مليار ريال',
    'Revenue, 2027–2035':
        'الإيرادات، 2027–2035',
    'Before costs, in 2026 prices':
        'قبل التكاليف، بأسعار 2026',
    'Average growth a year':
        'متوسط النمو السنوي',
    '2027 to 2035':
        'من 2027 إلى 2035',
    'Revenue, SAR m a year':
        'الإيرادات، مليون ريال سنويًا',
    'Declarations':
        'البيانات الجمركية',
    'Checks':
        'الفحص',
    'Checked, of import declarations':
        'نسبة الفحص من بيانات الاستيراد',
    'Checks, SAR m':
        'الفحص، مليون ريال',
    'Filed, of import declarations':
        'نسبة التقديم من بيانات الاستيراد',
    'Declarations, SAR m':
        'البيانات الجمركية، مليون ريال',
    'Total, SAR m':
        'الإجمالي، مليون ريال',
    "Each stream has its own share of the 6.18m import declarations of 2025, held flat, though imports grew 9% in 2025 to a record. Exports, banks and other countries' imports are not included.":
        'لكل مصدر إيراد نسبته الخاصة من بيانات الاستيراد البالغة 6.18 مليون بيان في 2025، وهي ثابتة دون نمو رغم ارتفاع الواردات 9% في 2025 إلى مستوى قياسي. ولا تشمل الأرقام الصادرات ولا البنوك ولا واردات الدول الأخرى.',
    'Source: Model: research/models/saudi-financials/plan.py; import declarations: ZATCA annual report 2025; imports: GASTAT (Argaam, 2026).':
        'المصدر: النموذج: research/models/saudi-financials/plan.py؛ بيانات الاستيراد: التقرير السنوي لهيئة الزكاة والضريبة والجمارك 2025؛ الواردات: الهيئة العامة للإحصاء (أرقام، 2026).',

    # slide 30
    'Thank you':
        'شكرًا لكم',
    'sila-trading.com':
        'sila-trading.com',
}


def text(core):
    """the Arabic of one text node, or None"""
    return TEXT.get(core)


def bidi(s):
    """set for right to left (plan_ar.bidi, with riyals): arrows point the way the line reads; a text that opens with a
    figure gets the Arabic letter mark first, so its figures order as Arabic orders them; an amount never breaks from its
    unit"""
    s = s.replace("→", "←")
    if re.match(r"[^A-Za-z؀-ۿ]*\d", s):
        s = "\u061c" + s
    unit = r"(?:مليون|ملايين|مليار|مليارات|ألف|ريال|ريالًا|دولار|دولارًا|حاوية|شحنة|بيان|يومًا|أيام|ساعة|دقائق|جهة|ميناءً)"
    s = re.sub(r"(?<=\d) (?=" + unit + ")", "\u00a0", s)
    return re.sub(r"(?:(?<=مليون)|(?<=ملايين)|(?<=مليار)|(?<=ألف)) (?=ريال|دولار)", "\u00a0", s)
