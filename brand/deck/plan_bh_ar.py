"""Sila for Bahrain in Arabic: every text of build_plan_bh.py, as DECK_LANG=ar builds it (plan-bh-ar.html).

Each key is a text exactly as the English deck renders it (entities decoded, spaces collapsed); build_plan_bh.py stops on
any text it cannot find here, so a change to the English must be carried here too. Translated by meaning, in the words
Bahrain's own bodies use: شئون الجمارك, نظام أفق, الإفراج for release, التخليص المسبق, بيان الحمولة,
المخلّص, سند الشحن, إذن التسليم, الاعتماد المستندي and التحصيل المستندي; bodies by their Arabic names (هيئة
المعلومات والحكومة الإلكترونية, مصرف البحرين المركزي, وزارة الصناعة والتجارة, وزارة المالية والاقتصاد الوطني, ميناء
خليفة بن سلمان, جسر الملك فهد); laws as their gazette names them (المرسوم بقانون رقم (54) لسنة 2018). Amounts in dinars
(دينار) and Western digits, as in the product; company and product names in Latin script (CargoX, APM Terminals).
"""
import re

TITLE = "صلة لمملكة البحرين: المنتج واقتصادياته"

TEXT = {
    'The product and its economics':
        'المنتج واقتصادياته',
    'A unified digital environment for foreign trade, for business and the state, built on checked data':
        'بيئة رقمية موحّدة للتجارة الخارجية، لقطاع الأعمال والدولة، قائمة على بيانات مفحوصة',
    'Summary':
        'الملخص',
    'Sila is a trade and customs platform.':
        'صلة منصة للتجارة والجمارك.',
    'It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping agents, clearing agents, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive.':
        'تجمع كل أطراف الشحنة في بيئة رقمية موحّدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين والبنوك والجمارك والجهات الرقابية. يُرسل كل مستند مرة واحدة من الجهة التي أصدرته، فيُفحص، ويستخدمه كل طرف يحتاج إليه. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند شحنها من بلد التصدير أو قبل ذلك، فتخطط للمعاينة والفحوص المخبرية قبل وصول البضاعة.',
    'The problem.':
        'المشكلة.',
    'Bahrain imports about BD 5.9bn of non-oil goods a year, and the documents behind it travel as copies by e-mail, WhatsApp and courier: imports take 9 days to clear all border agencies, three times as long as exports. Customs sees most files only at the declaration, on copies uploaded by the declarant: about BD 112m of duty a year, and 10% VAT on most imports, is assessed on them, and about 15% of them enter duty free from GCC states on certificates presented as copies.':
        'تستورد البحرين نحو 5.9 مليار د.ب سنويًا من السلع غير النفطية، وتتنقل مستندات هذه الواردات نسخًا عبر البريد الإلكتروني وواتساب والبريد السريع، وتحتاج الواردات 9 أيام لاجتياز جميع الجهات الحدودية، أي نحو ثلاثة أضعاف ما تحتاجه الصادرات. ولا تطّلع الجمارك على معظم الملفات إلا عند تقديم البيان الجمركي، ومن خلال نسخ يرفعها المصرّح، وعلى هذه النسخ تُربط رسوم جمركية تبلغ نحو 112 مليون د.ب سنويًا، إضافة إلى ضريبة القيمة المضافة بنسبة 10% على معظم الواردات. ونحو 15% من هذه الواردات تأتي من دول مجلس التعاون وتدخل معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    'For importers.':
        'للمستوردين.',
    'Every document of a shipment in one file, from the party that issues it; errors fixed at sea; certificates in place before arrival; declarations right the first time.':
        'جميع مستندات الشحنة في ملف واحد، يرسل كلًّا منها من أصدره؛ وتُصحَّح الأخطاء والبضاعة في البحر؛ وتكون الشهادات جاهزة قبل الوصول؛ ويُقدَّم البيان الجمركي صحيحًا من المرة الأولى.',
    'For clearing agents.':
        'للمخلّصين.',
    "The documents arrive from their senders, checked, and the declaration's values come ready, with nothing retyped.":
        'تصل المستندات من مرسليها مفحوصة، وتأتي قيم البيان جاهزة، دون إعادة إدخال.',
    'For the state.':
        'للدولة.',
    'Up to BD 15m more duty a year at the 13% rise Egypt reported, at no cost to the budget: the importer pays. Customs and the agencies see every import before it lands: undervalued invoices and unbacked duty-free claims found before release, with the duty and VAT at stake; inspections planned while the goods are at sea; checked documents behind every declaration filed before arrival; data from real deals for planning and trade policy. Every decision stays with customs.':
        'حتى 15 مليون د.ب رسومًا إضافية سنويًا إذا تحققت زيادة الـ13% التي سجّلتها مصر، دون أي كلفة على الميزانية، لأن المستورد هو من يدفع. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة قبل وصولها: فتُكتشف قبل الإفراج الفواتير المخفّضة القيمة ومطالبات الإعفاء غير المسندة، مع ما يترتب عليها من رسوم وضريبة؛ وتُخطَّط المعاينة والبضاعة لا تزال في البحر؛ ويستند كل بيان يُقدَّم قبل الوصول إلى مستندات مفحوصة؛ وتتوفر بيانات من صفقات فعلية للتخطيط والسياسة التجارية. ويبقى القرار للجمارك في كل حالة.',
    'The economics.':
        'الاقتصاديات.',
    "The importer pays 0.2% of each shipment's value, from BD 5 to BD 30, once a customs decision makes Sila mandatory in 2027, as CargoX is in Egypt, and BD 20 for each declaration Sila files as a licensed clearing agent. Revenue grows from BD 4.2m in 2027 to BD 9.2m in 2035.":
        'يدفع المستورد 0.2% من قيمة كل شحنة، بحد أدنى 5 د.ب وحد أقصى 30 د.ب، حين يجعل قرار جمركي صلة نظامًا إلزاميًا في 2027، كما هو حال CargoX في مصر؛ وتتقاضى صلة 20 د.ب عن كل بيان تقدّمه بنفسها بصفتها مخلّصًا مرخّصًا. وتنمو الإيرادات من 4.2 مليون د.ب في 2027 إلى 9.2 مليون د.ب في 2035.',
    'BD 5.9bn':
        '5.9 مليار د.ب',
    'non-oil imports in 2024; up 9% in Q4 2025':
        'الواردات غير النفطية في 2024؛ بزيادة 9% في الربع الرابع 2025',
    '≈ 320k':
        '≈ 320 ألف',
    'import files a year, each a shipment Sila can check':
        'ملف استيراد سنويًا، كلٌّ منها شحنة يمكن لصلة فحصها',
    'Up to BD 15m':
        'حتى 15 مليون د.ب',
    'more duty a year, at the 13% rise Egypt reported; each 1% is BD 1.1m':
        'رسوم إضافية سنويًا إذا تحققت زيادة الـ13% التي سجّلتها مصر؛ وكل 1% يساوي 1.1 مليون د.ب',
    'BD 9.2m':
        '9.2 مليون د.ب',
    "Sila's revenue in 2035, from BD 4.2m in 2027":
        'إيرادات صلة في 2035، من 4.2 مليون د.ب في 2027',
    'Source: Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimate from the 2024 volumes, as customs publishes no count of import declarations: 202,292 import TEU at Khalifa Bin Salman Port, 151,205 tonnes of air imports (data.gov.bh), about 180,000 trucks a year over the causeway (ZATCA). Customs duty: 2025–26 state budget. VAT: Decree-Law No. 48 of 2018, 10% from 2022, basic food and medicines zero-rated. Egypt: WCO News 99 (2022). Clearance time: World Bank, B-READY 2025, Bahrain (firm survey, Aug 2024–Feb 2025).':
        'المصدر: الواردات: هيئة المعلومات والحكومة الإلكترونية، التجارة الخارجية (2024 أولية؛ الربع الرابع 2025). ملفات الاستيراد: مُقدَّرة من أحجام 2024، إذ لا تنشر الجمارك عددًا لبيانات الاستيراد: 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان، و151,205 أطنان من الواردات الجوية (data.gov.bh)، ونحو 180,000 شاحنة سنويًا عبر الجسر (هيئة الزكاة والضريبة والجمارك). الرسوم الجمركية: الميزانية العامة 2025–2026. ضريبة القيمة المضافة: المرسوم بقانون رقم (48) لسنة 2018، 10% منذ 2022، والأغذية الأساسية والأدوية بنسبة صفر. مصر: WCO News، العدد 99 (2022). مدة التخليص: البنك الدولي، تقرير جاهزية الأعمال (B-READY) 2025، البحرين (مسح الشركات، أغسطس 2024–فبراير 2025).',
    'Non-oil imports: BD 5.9bn a year without a unified digital environment':
        'الواردات غير النفطية: 5.9 مليار د.ب سنويًا بلا بيئة رقمية موحّدة',
    'Non-oil imports, 2024':
        'الواردات غير النفطية، 2024',
    'Up 9% in Q4 2025; oil BD 2.4bn more (2023)':
        'بزيادة 9% في الربع الرابع 2025؛ ونحو 2.4 مليار د.ب واردات نفطية (2023)',
    'Import files a year':
        'ملف استيراد سنويًا',
    'From containers, air cargo and trucks':
        'من الحاويات والشحن الجوي والشاحنات',
    '9 days':
        '9 أيام',
    'For imports to clear all border agencies':
        'لتخليص الواردات لدى جميع الجهات الحدودية',
    '3 days for exports':
        '3 أيام للصادرات',
    'BD 112m':
        '112 مليون د.ب',
    'Customs duty a year':
        'الرسوم الجمركية سنويًا',
    '2025–26 budget; plus 10% VAT on most imports':
        'ميزانية 2025–2026؛ وضريبة القيمة المضافة 10% على معظم الواردات',
    "How a shipment's documents travel today":
        'كيف تتنقل مستندات الشحنة اليوم',
    'The supplier':
        'المورّد',
    'e-mails or WhatsApps the invoice and packing list; its chamber of commerce issues the certificate of origin':
        'يرسل الفاتورة وقائمة التعبئة بالبريد الإلكتروني أو واتساب؛ وتصدر غرفة تجارته شهادة المنشأ',
    'The carrier':
        'الناقل',
    'issues the bill of lading to the shipper; under a credit the originals travel through the banks':
        'يصدر سند الشحن للشاحن؛ وفي الاعتماد المستندي تمر النسخ الأصلية عبر البنوك',
    'The importer':
        'المستورد',
    'sends copies on to its bank for a credit or a collection':
        'يرسل نسخًا إلى بنكه للاعتماد أو التحصيل',
    'The clearing agent':
        'المخلّص الجمركي',
    'receives scans and uploads them with the declaration in OFOQ':
        'يتسلّم نسخًا ممسوحة ويرفعها مع البيان في أفق',
    'Each party holds its own copy. Nobody checks the copies against each other before the goods arrive.':
        'لكل طرف نسخته الخاصة، ولا أحد يطابق النسخ بعضها ببعض قبل وصول البضاعة.',
    'Who works with the documents':
        'من يعمل على المستندات',
    'active OFOQ users in 2024':
        'مستخدم نشط لنظام أفق في 2024',
    'container terminal: Khalifa Bin Salman Port, run by APM Terminals':
        'محطة حاويات: ميناء خليفة بن سلمان، تشغّلها APM Terminals',
    'retail banks licensed by the Central Bank of Bahrain':
        'بنكًا للتجزئة مرخّصًا من مصرف البحرين المركزي',
    "kinds of restricted goods on customs' list, each needing an authority's approval":
        'أصناف من السلع المقيّدة في قائمة الجمارك، يحتاج كلٌّ منها إلى موافقة جهة حكومية',
    'Source: Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimate from the 2024 volumes, as customs publishes no count of import declarations: 202,292 import TEU at Khalifa Bin Salman Port, 151,205 tonnes of air imports (data.gov.bh), about 180,000 trucks a year over the causeway (ZATCA). Oil imports: iGA (2023). Users: Webb Fontaine, OFOQ. Clearance time: World Bank, B-READY 2025, Bahrain (firm survey, Aug 2024–Feb 2025). Customs duty: 2025–26 state budget. Terminal: APM Terminals Bahrain. Banks: Central Bank of Bahrain (Zawya, Apr 2025). Restricted goods: Bahrain Customs Affairs.':
        'المصدر: الواردات: هيئة المعلومات والحكومة الإلكترونية، التجارة الخارجية (2024 أولية؛ الربع الرابع 2025). ملفات الاستيراد: مُقدَّرة من أحجام 2024، إذ لا تنشر الجمارك عددًا لبيانات الاستيراد: 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان، و151,205 أطنان من الواردات الجوية (data.gov.bh)، ونحو 180,000 شاحنة سنويًا عبر الجسر (هيئة الزكاة والضريبة والجمارك). الواردات النفطية: هيئة المعلومات والحكومة الإلكترونية (2023). المستخدمون: Webb Fontaine، أفق. مدة التخليص: البنك الدولي، تقرير جاهزية الأعمال (B-READY) 2025، البحرين (مسح الشركات، أغسطس 2024–فبراير 2025). الرسوم الجمركية: الميزانية العامة 2025–2026. المحطة: APM Terminals البحرين. البنوك: مصرف البحرين المركزي (Zawya، أبريل 2025). السلع المقيّدة: شئون الجمارك.',
    'Control after arrival: duty at risk for the budget, costs for business':
        'الرقابة بعد الوصول: إيرادات مهدَّدة بالضياع على الميزانية، وتكاليف على قطاع الأعمال',
    'Order':
        'الطلب',
    'Departure':
        'المغادرة',
    'Arrival':
        'الوصول',
    'Release':
        'الإفراج',
    'At sea, for weeks':
        'في البحر، لأسابيع',
    'Before shipment':
        'قبل الشحن',
    'Documents travel by e-mail, WhatsApp and courier':
        'تتنقل المستندات عبر البريد الإلكتروني وواتساب والبريد السريع',
    "The supplier's invoice, the chamber's certificate of origin, the carrier's bill of lading, the bank's credit: each party has its own copy; nobody has the full set.":
        'فاتورة المورّد، وشهادة المنشأ من الغرفة، وسند الشحن من الناقل، والاعتماد من البنك: لكل طرف نسخته، ولا أحد يملك المجموعة كاملة.',
    'Nobody checks them against each other':
        'لا أحد يطابقها بعضها ببعض',
    'A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.':
        'لا يظهر الاختلاف في الوزن أو السعر أو البند الجمركي إلا لدى الجمارك، حين يكون إصلاحه أعلى كلفة.',
    "Customs receives copies, not the issuers' documents":
        'تتسلّم الجمارك نسخًا، لا المستندات من الجهات التي أصدرتها',
    'The manifest is due 24 hours before a ship from outside the GCC arrives, and a declaration may be filed before the goods arrive. The invoice, the bill of lading and the certificates still reach customs as copies uploaded by the clearing agent, not from the parties that issued them.':
        'يُقدَّم بيان الحمولة قبل 24 ساعة من وصول السفينة القادمة من خارج دول المجلس، ويجوز تقديم البيان الجمركي قبل وصول البضاعة. ومع ذلك تصل الفاتورة وسند الشحن والشهادات إلى الجمارك نسخًا يرفعها المخلّص، لا من الجهات التي أصدرتها.',
    'After arrival':
        'بعد الوصول',
    'The declaration is filled from scans':
        'يُعبّأ البيان من نسخ ممسوحة',
    'The clearing agent keys the data into OFOQ from copies of the documents and uploads the copies with it.':
        'يُدخل المخلّص البيانات في أفق يدويًا من نسخ المستندات، ويرفع النسخ معها.',
    'The agencies see the goods only now':
        'الجهات الرقابية لا ترى الشحنة إلا عند وصولها',
    'An authority first sees a shipment when its declaration reaches it; inspection at the port, samples to the lab, and the goods wait.':
        'لا ترى الجهة الرقابية الشحنة إلا حين يصلها بيانها، فتجري المعاينة في الميناء وتُرسل العيّنات إلى المختبر، والبضاعة تنتظر.',
    'Value is checked on copies':
        'القيمة تُفحص على نسخ',
    'About BD 112m of duty a year, and 10% VAT on most imports, is assessed on those copies; GCC imports enter duty free on certificates of origin presented as copies.':
        'تُربط نحو 112 مليون د.ب من الرسوم سنويًا، وضريبة القيمة المضافة 10% على معظم الواردات، على هذه النسخ؛ وتدخل الواردات الخليجية معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    "Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs once the carrier's free days end: BD 10–20 a box a day.":
        'تُكتشف المشكلات بعد الوصول، حين يكون إصلاحها أبطأ وأعلى كلفة. وتبدأ رسوم تأخير الحاويات بانتهاء الأيام المجانية لدى الناقل: 10–20 د.ب للحاوية يوميًا.',
    'Source: OFOQ e-manifest rules (24 hours before arrival by sea, 2 hours by air, from outside the GCC); customs service fees (declarations before arrival); Bahrain Customs Affairs: commercial import and Decision No. 7 of 2018 (the documents attached to a declaration); customs duty: 2025–26 state budget; Maersk Bahrain import tariff (in force since 23 Mar 2022).':
        'المصدر: قواعد البيان الإلكتروني للحمولة في أفق (قبل الوصول بـ24 ساعة بحرًا وساعتين جوًا، من خارج دول المجلس)؛ رسوم الخدمات الجمركية (البيانات قبل الوصول)؛ شئون الجمارك: الاستيراد التجاري والقرار رقم (7) لسنة 2018 (المستندات المرفقة بالبيان)؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ تعرفة الاستيراد لدى Maersk في البحرين (سارية منذ 23 مارس 2022).',
    'Scattered documents cost business and the budget':
        'المستندات المتفرقة تكلّف قطاع الأعمال والميزانية',
    'What business pays':
        'ما يدفعه قطاع الأعمال',
    '≈ BD 26':
        '≈ 26 د.ب',
    'BD 20':
        '20 د.ب',
    "A clearing agent's published fee per declaration (USD 70), plus BD 5 to customs, BD 3 if filed before arrival; the data is keyed in from copies":
        'رسم المخلّص المعلن للبيان (70 دولارًا)، إضافة إلى 5 د.ب للجمارك، أو 3 د.ب إن قُدّم البيان قبل الوصول؛ وتُدخل البيانات يدويًا من النسخ',
    'BD 10–20':
        '10–20 د.ب',
    "A carrier's demurrage per box per day once its free days end; a missing certificate leaves the goods in port, at the importer's cost":
        'رسوم تأخير عن الحاوية الواحدة يوميًا بعد انتهاء الأيام المجانية لدى الناقل؛ والشهادة الناقصة تُبقي البضاعة في الميناء على نفقة المستورد',
    'USD 100':
        '100 دولار',
    "A bank's fee per discrepant presentation under a credit, while the supplier's payment waits":
        'رسم البنك عن كل تقديم مستندات غير مطابق في الاعتماد المستندي، فيما ينتظر المورّد دفعته',
    'The bank, the clearing agent, customs and the agencies each ask for the same set of documents, separately.':
        'يطلب البنك والمخلّص والجمارك والجهات الرقابية مجموعة المستندات نفسها، كلٌّ على حدة.',
    'What the state misses':
        'ما تفقده الدولة',
    'Customs duty a year, assessed on declared values from invoices that reach customs as copies; 10% VAT on most imports rides on the same values':
        'رسوم جمركية سنوية، تُربط على قيم مصرّح بها من فواتير تصل إلى الجمارك نسخًا؛ وتُحتسب ضريبة القيمة المضافة 10% على معظم الواردات على القيم نفسها',
    'Of non-oil imports from GCC states (UAE 7.6%, Saudi Arabia 6.4%, 2024), duty free on certificates of origin presented as copies':
        'من الواردات غير النفطية من دول مجلس التعاون (الإمارات 7.6%، والسعودية 6.4%، 2024)، تدخل معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا',
    "More duty a year at the 13% rise Egypt's single-window operator reported once documents came before the goods":
        'رسوم إضافية سنويًا بزيادة الـ13% التي أفاد بها مشغّل النافذة الواحدة في مصر بعد أن باتت المستندات تسبق البضاعة',
    'BD 1.1m':
        '1.1 مليون د.ب',
    'A year for each 1% more customs duty collected':
        'سنويًا عن كل 1% زيادة في الرسوم الجمركية المحصّلة',
    'None of it is checked before the goods land.':
        'ولا يُفحص شيء من ذلك قبل وصول البضاعة.',
    "Source: Cargo Line Advisor, a Bahrain clearing agent's published rate card (2026); Bahrain Customs Affairs, service fees (Ministerial Resolution No. 80 of 2017); Maersk Bahrain import tariff (in force since 23 Mar 2022); Arab Bank Bahrain corporate tariff; customs duty: 2025–26 state budget; imports by country: iGA, imports 2024 (data.gov.bh); Egypt: WCO News 99 (2022).":
        'المصدر: Cargo Line Advisor، تعرفة معلنة لمخلّص جمركي في البحرين (2026)؛ شئون الجمارك، رسوم الخدمات (القرار الوزاري رقم (80) لسنة 2017)؛ تعرفة الاستيراد لدى Maersk في البحرين (سارية منذ 23 مارس 2022)؛ تعرفة الشركات لدى البنك العربي في البحرين؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ الواردات حسب البلد: هيئة المعلومات والحكومة الإلكترونية، واردات 2024 (data.gov.bh)؛ مصر: WCO News، العدد 99 (2022).',
    'Sila brings business and the state into a unified digital environment':
        'صلة تجمع قطاع الأعمال والدولة في بيئة رقمية موحّدة',
    'A unified environment':
        'بيئة موحّدة',
    'Every party in a unified environment':
        'كل الأطراف في بيئة موحّدة',
    'Each sends its documents once; every party to the deal that needs them uses them.':
        'يرسل كلٌّ مستنداته مرة واحدة، ويستخدمها كل طرف في الصفقة يحتاج إليها.',
    'Checked before arrival':
        'مفحوصة قبل الوصول',
    'Documents checked against each other, the rules and import prices while the goods are at sea.':
        'تُفحص المستندات بعضها مقابل بعض ومقابل القواعد وأسعار الاستيراد والبضاعة في البحر.',
    'Declaration and release':
        'البيان والإفراج',
    'The declaration is prepared from checked data; customs decides on release in OFOQ.':
        'يُعدّ البيان من بيانات مفحوصة؛ وتقرّر شئون الجمارك الإفراج في أفق.',
    'Banks and payments':
        'البنوك والمدفوعات',
    'Letters of credit and collections on the same set; each payment matched with the import.':
        'الاعتمادات المستندية والتحصيل المستندي على المجموعة نفسها؛ وكل دفعة مطابَقة مع الاستيراد.',
    'Analytics on checked data':
        'تحليلات على بيانات مفحوصة',
    'Trade analysis':
        'تحليل التجارة',
    'Prices, countries, routes and outliers for each deal and across all shipments in Sila.':
        'الأسعار والبلدان والمسارات والقيم الشاذة لكل صفقة وعبر كل الشحنات في صلة.',
    'Risk signals':
        'مؤشرات المخاطر',
    'Fixed rules flag reused documents, prices far from import prices and unproven preferences; customs decides what to act on.':
        'تكشف قواعد ثابتة المستندات المعاد استخدامها والأسعار البعيدة عن أسعار الاستيراد والمعاملات التفضيلية بلا إثبات؛ وتقرّر شئون الجمارك ما تتخذه.',
    'Requirements by tariff code':
        'المتطلبات حسب البند الجمركي',
    'For each line, the approvals, bans and duty rate, each with its legal source.':
        'لكل بند الموافقات والمحظورات وفئة الرسم، كلٌّ منها بمصدره القانوني.',
    'Reports and dashboards':
        'التقارير ولوحات المتابعة',
    "For customs, the agencies, ministries, banks and importers, from each shipment's data.":
        'لشئون الجمارك والجهات الرقابية والوزارات والبنوك والمستوردين، من بيانات كل شحنة.',
    'Decisions stay with people:':
        'القرار يبقى لأصحابه:',
    'Sila checks and reports; customs, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.':
        'تفحص صلة وتُعدّ التقارير؛ وشئون الجمارك والجهات الرقابية والبنوك تقرّر في أنظمتها. ويستند كل فحص إلى قاعدة ومصدرها القانوني، ويعطي النتيجة نفسها للمستندات نفسها.',
    'Ten modules on one set of shipment data':
        'عشر وحدات تعمل على بيانات الشحنة نفسها',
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
        'مجموعة مستندات واحدة لكل شحنة؛ وما ينقصها ومن يرسله',
    'Document requests':
        'طلبات المستندات',
    'Any party':
        'أي طرف',
    'A document asked of the party that issues it, by a link':
        'مستند يُطلب من الجهة التي تصدره، عبر رابط',
    'Reading and checks':
        'القراءة والفحوص',
    'The sender, then every party':
        'المرسِل، ثم كل الأطراف',
    'Data read from each upload; documents checked against each other, the rules and import prices':
        'بيانات مقروءة من كل ملف مرفوع؛ ومستندات تُفحص بعضها مقابل بعض ومقابل القواعد وأسعار الاستيراد',
    'Declaration sheet':
        'ورقة البيان',
    'Clearing agent':
        'المخلّص الجمركي',
    'The declaration prepared from checked data, and the filing package for OFOQ':
        'البيان مُعدًّا من بيانات مفحوصة، وحزمة التقديم لأفق',
    'Customs desk':
        'مكتب الجمارك',
    'Customs Affairs':
        'شئون الجمارك',
    "Shipments before arrival ranked by risk; each post's monthly brief":
        'شحنات قبل الوصول مرتّبة حسب المخاطر؛ وتقرير شهري لكل مركز جمركي',
    'Inspection plan':
        'خطة المعاينة',
    'Health, Standards and Metrology':
        'وزارة الصحة، والمواصفات والمقاييس',
    'Inspection and sampling set while the goods are at sea':
        'المعاينة وأخذ العيّنات محدّدة والبضاعة في البحر',
    'Bank set':
        'مجموعة مستندات البنك',
    'Banks':
        'البنوك',
    'Examination under a credit, presentation under a collection, on the same set':
        'فحص المستندات في الاعتماد، وتقديمها في التحصيل، على المجموعة نفسها',
    'Electronic bill of lading':
        'سند الشحن الإلكتروني',
    'Carrier, banks, importer':
        'الناقل والبنوك والمستورد',
    'Title handed over electronically; the delivery order against it':
        'نقل الملكية إلكترونيًا؛ وإذن التسليم مقابله',
    'Analytics':
        'التحليلات',
    'State bodies and business':
        'الجهات الحكومية وقطاع الأعمال',
    'Prices, routes, parties and forecasts from real deals':
        'الأسعار والمسارات والأطراف والتوقعات من صفقات فعلية',
    'Records and verification':
        'السجلات والتحقق',
    'Customs, banks, courts':
        'الجمارك، البنوك، المحاكم',
    'Every act signed, chained and sealed; any document verified by its number':
        'كل إجراء موقَّع ومربوط بما قبله ومختوم؛ ويمكن التحقق من أي مستند برقمه',
    "Sila works beside Bahrain's systems":
        'صلة تعمل إلى جانب أنظمة البحرين',
    'System':
        'النظام',
    'What it does':
        'ما يقوم به',
    'What Sila hands it':
        'ما تسلّمه صلة',
    'Customs Affairs and OFOQ':
        'شئون الجمارك ونظام أفق',
    "The single window for declarations, risk, payment and the agencies' permits; clearing agents upload copies of the documents; OFOQ2 contracted to CrimsonLogic in 2021":
        'النافذة الواحدة للبيانات والمخاطر والدفع وتصاريح الجهات الرقابية؛ ويرفق المخلّصون المستندات نسخًا ممسوحة؛ وتعاقدت الجمارك مع CrimsonLogic على أفق 2 في 2021',
    'The declaration prepared from checked data, with the documents from the parties that issued them; its data on the WCO Data Model, once customs agrees':
        'البيان مُعدًّا من بيانات مفحوصة، مع المستندات من الجهات التي أصدرتها؛ وبياناته وفق نموذج بيانات منظمة الجمارك العالمية، متى وافقت الجمارك',
    'The GCC links':
        'الربط الخليجي',
    'A data link between GCC customs administrations for declaration data; its first phase launched in January 2026':
        'ربط لتبادل معلومات البيانات الجمركية بين إدارات الجمارك في دول مجلس التعاون؛ انطلقت مرحلته الأولى في يناير 2026',
    "The traders' source documents behind that data, for every origin and mode":
        'مستندات التجار الأصلية التي تستند إليها تلك البيانات، لكل منشأ ووسيلة نقل',
    'APM Terminals and the shipping agents':
        'APM Terminals والوكلاء الملاحيون',
    'Khalifa Bin Salman Port, 409,000 TEU in 2024, half of them imports; the agents file the manifest and issue the delivery order':
        'ميناء خليفة بن سلمان، 409,000 حاوية نمطية في 2024، نصفها واردات؛ ويقدّم الوكلاء الملاحيون بيان الحمولة ويصدرون إذن التسليم',
    'The bill of lading and delivery order of each shipment, checked against the file':
        'سند الشحن وإذن التسليم لكل شحنة، مفحوصان مقابل الملف',
    'Permits and releases of regulated goods in OFOQ; Standards and Metrology checks regulated products at the port':
        'تصاريح السلع الخاضعة للرقابة والإفراج عنها عبر أفق؛ وتفحص المواصفات والمقاييس المنتجات الخاضعة للرقابة في الميناء',
    "The certificates in the shipment's set before arrival, checked against the goods":
        'الشهادات ضمن مجموعة الشحنة قبل الوصول، مفحوصة مقابل البضاعة',
    'Clearing agents':
        'المخلّصون الجمركيون',
    'Licensed by customs (Resolution 1 of 2020); each keys the declaration into OFOQ':
        'مرخّصون من شئون الجمارك (القرار رقم (1) لسنة 2020)؛ ويُدخل كلٌّ منهم البيان في أفق',
    'Checked data to file from, with nothing keyed in from scans':
        'بيانات مفحوصة يُعدّ منها البيان، دون إدخال يدوي من نسخ ممسوحة',
    '29 retail banks; each examines credits and presents collections in its own system':
        '29 بنكًا للتجزئة؛ ويفحص كل بنك الاعتمادات ويقدّم مستندات التحصيل في نظامه الخاص',
    'The same checked set for examination or presentation':
        'المجموعة المفحوصة نفسها للفحص أو التقديم',
    "Sila's place":
        'موقع صلة',
    "Sila brings a shipment's documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.":
        'تجمع صلة مستندات الشحنة من أطراف الصفقة، وتفحصها قبل الوصول، وتسلّم كل نظام ما يحتاج إليه. ويحتفظ كل نظام بعمله وقراراته.',
    'Source: Bahrain Customs Affairs (OFOQ, Decision No. 7 of 2018, Resolution No. 1 of 2020); Webb Fontaine; Bahrain Customs Affairs and CrimsonLogic (OFOQ2, 29 Nov 2021); GCC customs data link (Gulf News, Jan 2026); Ministry of Transportation and Telecommunications, container statistics (data.gov.bh, 2024); US Commercial Service, Bahrain import requirements; Central Bank of Bahrain (Zawya, Apr 2025).':
        'المصدر: شئون الجمارك (أفق، القرار رقم (7) لسنة 2018، القرار رقم (1) لسنة 2020)؛ Webb Fontaine؛ شئون الجمارك وCrimsonLogic (أفق 2، 29 نوفمبر 2021)؛ الربط الجمركي الخليجي (Gulf News، يناير 2026)؛ وزارة المواصلات والاتصالات، إحصاءات الحاويات (data.gov.bh، 2024)؛ الخدمة التجارية الأمريكية، متطلبات الاستيراد إلى البحرين؛ مصرف البحرين المركزي (Zawya، أبريل 2025).',
    'How Sila runs':
        'كيف تعمل صلة',
    "Bahrain's own rules":
        'وفق قوانين البحرين',
    'Built to Decree-Law 54 of 2018 on electronic transactions; personal data under Law 30 of 2018.':
        'مبنية وفق المرسوم بقانون رقم (54) لسنة 2018 بشأن الخطابات والمعاملات الإلكترونية؛ والبيانات الشخصية وفق القانون رقم (30) لسنة 2018.',
    'Arabic first':
        'العربية أولًا',
    'Every screen, e-mail and document in Arabic and English.':
        'كل شاشة ورسالة بريد إلكتروني ومستند بالعربية والإنجليزية.',
    'Verified parties':
        'أطراف موثّقة',
    'Each company is verified before it starts; each person signs in to their own account, with rights by role.':
        'يُتحقق من كل شركة قبل أن تبدأ؛ ويدخل كل شخص إلى حسابه الخاص، بصلاحيات حسب دوره.',
    'No change to other systems':
        'لا تغيير في الأنظمة الأخرى',
    'OFOQ, the authorities, APM Terminals and the banks keep their systems; Sila hands them checked documents and data.':
        'يحتفظ أفق والجهات الرقابية وAPM Terminals والبنوك بأنظمتها؛ وتسلّمها صلة مستندات وبيانات مفحوصة.',
    'Fixed rules':
        'قواعد ثابتة',
    'Uploads are read into fields by OCR; every check is a fixed rule with its legal source, and the sender confirms anything uncertain.':
        'تُقرأ الملفات المرفوعة إلى حقول بالتعرّف الضوئي على الحروف؛ وكل فحص قاعدة ثابتة لها مصدرها القانوني، ويؤكد المرسِل كل قراءة غير مؤكدة.',
    'Decisions stay with their owners':
        'القرار يبقى لأصحابه',
    "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body's reference.":
        'تقرّر الجمارك والجهات الرقابية والبنوك في أنظمتها؛ وتسجّل صلة كل قرار بمرجع الجهة التي أصدرته.',
    'Source: Decree-Law No. 54 of 2018 (electronic communications and transactions); Law No. 30 of 2018 (personal data protection).':
        'المصدر: المرسوم بقانون رقم (54) لسنة 2018 (الخطابات والمعاملات الإلكترونية)؛ القانون رقم (30) لسنة 2018 (حماية البيانات الشخصية).',
    'For the state':
        'للدولة',
    'More revenue, control before arrival and data for decisions':
        'إيرادات أكثر، ورقابة قبل الوصول، وبيانات للقرار',
    "The state's path and Sila's place in it":
        'مسار الدولة وموقع صلة فيه',
    'What customs, the banks and the agencies get':
        'ما تحصل عليه شئون الجمارك والبنوك والجهات الرقابية',
    "Analytics for the state's decisions":
        'تحليلات لقرارات الدولة',
    'Revenue, planning and control':
        'الإيرادات والتخطيط والرقابة',
    "Sila continues the state's path to digital customs":
        'صلة تواصل مسار الدولة نحو الجمارك الرقمية',
    'When':
        'متى',
    'What is happening':
        'ما يحدث',
    'What Sila builds for it':
        'ما تبنيه صلة له',
    'Bahrain ratifies the WTO Trade Facilitation Agreement, whose Art. 7.1 asks for pre-arrival processing':
        'البحرين تصادق على اتفاقية تيسير التجارة لمنظمة التجارة العالمية، التي تطلب مادتها 7.1 المعالجة قبل الوصول',
    'For sea and air, the documents before arrival, on the WCO Data Model':
        'للشحن البحري والجوي: المستندات قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية',
    'Nov 2021':
        'نوفمبر 2021',
    'Customs contracts OFOQ2, with customs value and risk management modules':
        'الجمارك تتعاقد على أفق 2، بوحدتين للقيمة الجمركية وإدارة المخاطر',
    'Files ranked by what the checks found, with value and origin checked':
        'ملفات مرتّبة بحسب ما كشفته الفحوص، مع فحص القيمة والمنشأ',
    'Jan 2026':
        'يناير 2026',
    'The GCC customs data link starts, carrying declaration data between GCC customs administrations':
        'يبدأ تشغيل الربط الجمركي الخليجي، ناقلًا معلومات البيانات الجمركية بين إدارات الجمارك في دول المجلس',
    "What the link doesn't carry: the traders' source documents, for every origin and mode":
        'ما لا ينقله الربط: مستندات التجار الأصلية، لكل منشأ ووسيلة نقل',
    'Jun 2026':
        'يونيو 2026',
    "Customs may accept electronic documents for clearance: sent by the goods' owner or its representative through a sender customs approves, and signed electronically (Decision 63/2026)":
        'يجوز للجمارك قبول المستندات الإلكترونية للتخليص: يرسلها مالك البضاعة أو المفوَّض عنه عبر جهة تعتمدها الجمارك، موقّعة إلكترونيًا (القرار رقم (63) لسنة 2026)',
    'The same review, on documents checked against each other before arrival':
        'المراجعة نفسها، على مستندات مفحوصة بعضها مقابل بعض قبل الوصول',
    'Today':
        'اليوم',
    'Documents reach customs as copies from the declarant; differences surface only at the declaration':
        'تصل المستندات إلى الجمارك نسخًا من المصرّح؛ ولا تظهر الاختلافات إلا عند البيان',
    'Each document comes from the party responsible for it and is checked before the goods arrive':
        'يأتي كل مستند من الطرف المسؤول عنه ويُفحص قبل وصول البضاعة',
    'Source: WTO (Bahrain accepts the Trade Facilitation Agreement, 23 Sep 2016; Law No. 17 of 2016); Bahrain Customs Affairs (OFOQ2, 29 Nov 2021); GCC customs data link (Gulf News, Jan 2026); Ministerial Decision No. 63 of 2026 amending the executive regulations of the GCC Common Customs Law (issued 1 Jun 2026).':
        'المصدر: منظمة التجارة العالمية (قبول البحرين لاتفاقية تيسير التجارة، 23 سبتمبر 2016؛ القانون رقم (17) لسنة 2016)؛ شئون الجمارك (أفق 2، 29 نوفمبر 2021)؛ الربط الجمركي الخليجي (Gulf News، يناير 2026)؛ القرار الوزاري رقم (63) لسنة 2026 بتعديل اللائحة التنفيذية لقانون الجمارك الموحد لدول مجلس التعاون (صدر في 1 يونيو 2026).',
    'From checks after arrival to control before arrival':
        'من الفحص بعد الوصول إلى الرقابة قبل الوصول',
    'With Sila':
        'مع صلة',
    'Customs: customs value':
        'شئون الجمارك: القيمة الجمركية',
    'Value checked on copies, after arrival':
        'القيمة تُفحص على نسخ، بعد الوصول',
    'About BD 112m of duty a year, and VAT, is assessed on copies of the documents; GCC imports enter duty free on certificates of origin presented as copies.':
        'تُربط نحو 112 مليون د.ب من الرسوم سنويًا، وضريبة القيمة المضافة، على نسخ المستندات؛ وتدخل الواردات الخليجية معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    'Undervaluation seen before release':
        'التصريح بقيمة أقل يظهر قبل الإفراج',
    'The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.':
        'تُفحص الفاتورة مقابل العقد ومستند النقل وأسعار استيراد السلع نفسها والبضاعة في البحر.',
    'Customs: release':
        'شئون الجمارك: الإفراج',
    'Cargo data early, documents as copies':
        'بيانات الشحنة مبكرًا، والمستندات نسخ',
    'The manifest comes 24 hours before the ship and a declaration may come before the goods, but on copies of the documents.':
        'يصل بيان الحمولة قبل السفينة بـ24 ساعة، وقد يُقدَّم البيان الجمركي قبل البضاعة، لكن على نسخ من المستندات.',
    'Checked documents for pre-clearance':
        'مستندات مفحوصة للتخليص المسبق',
    'Documents come from the parties to the deal and are checked before arrival; the release decision stays with customs.':
        'تأتي المستندات من أطراف الصفقة وتُفحص قبل الوصول؛ ويبقى قرار الإفراج لشئون الجمارك.',
    'The banks':
        'البنوك',
    'Invoices nobody can trace':
        'فواتير لا يمكن تتبّعها',
    "Bahrain's 2018 FATF evaluation rated 8 of 11 outcomes only moderate; invoices nobody can trace are a known laundering channel.":
        'صنّف تقييم مجموعة العمل المالي (فاتف) للبحرين في 2018 ثماني نتائج من الإحدى عشرة بمستوى فعالية متوسط فقط، والفواتير التي لا يمكن تتبّعها قناة معروفة لغسل الأموال.',
    'Every payment matched with the import':
        'كل دفعة تُطابَق مع شحنتها',
    'The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.':
        'يرى البنك فاتورة الشحنة المدفوعة ومستند نقلها وبيانها في مجموعة واحدة.',
    'Approvals chased at the port':
        'ملاحقة الموافقات في الميناء',
    'A missing certificate is requested from abroad while the goods wait.':
        'تُطلب الشهادة الناقصة من الخارج والبضاعة تنتظر.',
    'Control planned before arrival':
        'رقابة مخطّطة قبل الوصول',
    'Documents are visible while the goods are at sea; inspection and sampling are set in advance; the decision stays with the agency.':
        'تكون المستندات متاحة والبضاعة لا تزال في البحر؛ وتُحدَّد المعاينة وأخذ العيّنات مسبقًا؛ ويبقى القرار للجهة الرقابية.',
    'No system changes:':
        'لا تغيير في الأنظمة:',
    "OFOQ and the agencies' systems stay as they are; every decision stays with customs, the banks and the agencies.":
        'تبقى أنظمة أفق والجهات الرقابية كما هي؛ ويبقى كل قرار للجمارك والبنوك والجهات الرقابية.',
    'Source: OFOQ e-manifest rules; Bahrain Customs Affairs, Decision No. 7 of 2018; customs duty: 2025–26 state budget; imports by country: iGA (Q1 2026); FATF–MENAFATF mutual evaluation of Bahrain (2018).':
        'المصدر: قواعد البيان الإلكتروني للحمولة في أفق؛ شئون الجمارك، القرار رقم (7) لسنة 2018؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ الواردات حسب البلد: هيئة المعلومات والحكومة الإلكترونية (الربع الأول 2026)؛ التقييم المتبادل للبحرين من مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2018).',
    'Customs and the agencies see each shipment in Sila and its risks in advance':
        'ترى الجمارك والجهات الرقابية كل شحنة في صلة ومخاطرها مسبقًا',
    'Customs: shipments ranked by risk':
        'شئون الجمارك: شحنات مرتّبة حسب المخاطر',
    'A reused invoice, a duty-free claim that fails, weights that disagree':
        'فاتورة مستخدمة سابقًا، ومطالبة بالإعفاء لا تثبت، وأوزان لا تتطابق',
    'Standards and Metrology: the inspection plan':
        'المواصفات والمقاييس: خطة المعاينة',
    'Port inspection set while the goods are at sea':
        'معاينة في الميناء تُحدَّد والبضاعة في البحر',
    'Imports before arrival':
        'الواردات قبل الوصول',
    'Ranked by risk, at each post':
        'مرتّبة حسب المخاطر، في كل مركز جمركي',
    'Value and origin':
        'القيمة والمنشأ',
    'The duty and VAT at stake on each shipment':
        'فرق الرسوم والضريبة في كل شحنة',
    'Control planned':
        'رقابة مخطّطة',
    'Inspection and sampling set before arrival':
        'المعاينة وأخذ العيّنات محدّدة قبل الوصول',
    'Verify any document':
        'التحقق من أي مستند',
    'By its number or the copy received':
        'برقمه أو بالنسخة المستلمة',
    'A monthly brief':
        'تقرير شهري',
    'For the head of each customs post':
        'لرئيس كل مركز جمركي',
    'No change to OFOQ':
        'لا تغيير في أفق',
    "Decisions stay in customs' and the agencies' systems":
        'تبقى القرارات في أنظمة شئون الجمارك والجهات الرقابية',
    'Source: The shipments shown are examples; the companies are invented.':
        'المصدر: الشحنات المعروضة أمثلة؛ وأسماء الشركات متخيَّلة.',
    'Duty shortfalls show before the goods are released':
        'نقص الرسوم يظهر قبل الإفراج عن البضاعة',
    'Undervalued invoice':
        'فاتورة بقيمة أقل من الحقيقية',
    'The invoice price is compared with import prices of the same goods; the gap is shown with the duty and VAT at stake.':
        'يُقارَن سعر الفاتورة بأسعار استيراد السلع نفسها، ويظهر الفرق مع ما يقابله من رسوم وضريبة.',
    'Unproven preference':
        'إعفاء تفضيلي غير مثبت',
    'A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release.':
        'التفضيل الخليجي أو ضمن منطقة التجارة الحرة العربية الكبرى بلا شهادة منشأ صالحة يظهر قبل الإفراج.',
    'Reused documents':
        'مستندات مستخدمة سابقًا',
    'An invoice or bill of lading already presented on another shipment shows at once.':
        'تظهر فورًا الفاتورة أو سند الشحن المقدَّم سابقًا لشحنة أخرى.',
    "Example: a shipment on the officer's desk":
        'مثال: شحنة على مكتب الموظف',
    'SF-26-0412':
        'SF-26-0412',
    'LED lighting · China → Khalifa Bin Salman Port':
        'مصابيح LED · الصين ← ميناء خليفة بن سلمان',
    'Arrives in 9 days':
        'تصل بعد 9 أيام',
    "Well below Bahrain's import price":
        'أقل بكثير من سعر الاستيراد في البحرين',
    'BD 3,840 at stake':
        'فرق 3,840 د.ب',
    'The invoice prices these goods well below what Bahrain pays for the same product.':
        'تسعّر الفاتورة هذه البضاعة بأقل بكثير مما تستورد به البحرين المنتج نفسه.',
    'Duty and VAT on the declared value':
        'الرسوم والضريبة على القيمة المصرّح بها',
    'BD 2,760':
        '2,760 د.ب',
    "Duty and VAT at Bahrain's import price":
        'الرسوم والضريبة بسعر الاستيراد في البحرين',
    'BD 6,600':
        '6,600 د.ب',
    'Query to the importer':
        'استفسار إلى المستورد',
    "Officer's decision":
        'قرار الموظف',
    'More duty collected':
        'تحصيل رسوم أكثر',
    'Differences are found before release, not after it.':
        'تُكتشف الفروقات قبل الإفراج، لا بعده.',
    'Fewer disputes':
        'نزاعات أقل',
    'Each difference is raised with the importer before release, not in an audit afterwards.':
        'يُطرح كل فرق على المستورد قبل الإفراج، لا في تدقيق لاحق.',
    'Customs decides':
        'الجمارك تقرر',
    'The transaction value stays the basis of customs value (GCC Common Customs Law and its Rules of Implementation, the WTO Valuation Agreement); the flag only points the officer to the shipment.':
        'تبقى قيمة الصفقة أساس القيمة الجمركية (قانون الجمارك الموحد لدول مجلس التعاون ولائحته التنفيذية، واتفاقية التقييم لدى منظمة التجارة العالمية)؛ والتنبيه يوجّه الموظف إلى الشحنة فحسب.',
    "Source: Common Customs Law of the GCC States, Art. 26–27, and its Rules of Implementation, Art. 1 (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 10% (Decree-Law No. 48 of 2018, as amended from 2022). The shipment is an example: BD 17,800 declared against BD 42,600 at Bahrain's import price, duty at 5%.":
        'المصدر: قانون الجمارك الموحد لدول مجلس التعاون، المادتان 26 و27، ولائحته التنفيذية، المادة 1 (القيمة الجمركية وفق اتفاقية منظمة التجارة العالمية بشأن التقييم الجمركي)؛ ضريبة القيمة المضافة على الواردات 10% (المرسوم بقانون رقم (48) لسنة 2018، المعدّل منذ 2022). الشحنة مثال: 17,800 د.ب مصرّح بها مقابل 42,600 د.ب بسعر الاستيراد في البحرين، والرسم 5%.',
    "Import analytics: from a deal's price to a measure's effect":
        'تحليلات الاستيراد: من سعر الصفقة إلى أثر القرار',
    'Deal prices':
        'أسعار الصفقات',
    'Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.':
        'أسعار السوق لكل سلعة وبلد من عقود فعلية؛ والتصريح بقيم أقل من الحقيقية، والإغراق، وأثر الرسوم في الأسعار.',
    'Customs Affairs, Ministry of Industry and Commerce':
        'شئون الجمارك، وزارة الصناعة والتجارة',
    'Supply chains':
        'سلاسل الإمداد',
    'Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.':
        'بلد المنشأ وبلد الشحن ومسار كل شحنة؛ وإعادة الشحن عبر دول ثالثة والتهرب من الرسوم.',
    'Customs Affairs, Standards and Metrology':
        'شئون الجمارك، المواصفات والمقاييس',
    'Links between parties':
        'الروابط بين الأطراف',
    'Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.':
        'المستوردون والموردون والناقلون والبنوك عبر كل صفقاتهم؛ والشركات الوهمية والأساليب المتكررة.',
    'Customs Affairs, Ministry of Industry and Commerce, oversight bodies':
        'شئون الجمارك، وزارة الصناعة والتجارة، الجهات الرقابية',
    'Forecasts':
        'التوقعات',
    'Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.':
        'الرسوم على الشحنات في البحر معروفة قبل وصولها بأسابيع؛ والضغط على الموانئ والمنافذ والمختبرات؛ وإمدادات الغذاء والسلع الحيوية الأخرى.',
    'Ministry of Finance and National Economy, Ministry of Health, Ports and Maritime Affairs':
        'وزارة المالية والاقتصاد الوطني، وزارة الصحة، شئون الموانئ والملاحة البحرية',
    'Modelling measures':
        'نمذجة القرارات',
    'How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.':
        'كيف يؤثر رسم أو اشتراط جديد في الأحجام والأسعار والبلدان والإيرادات؛ وبعد سريانه، يظهر أثره على كل شحنة في صلة.',
    'Ministry of Finance and National Economy, iGA':
        'وزارة المالية والاقتصاد الوطني، هيئة المعلومات والحكومة الإلكترونية',
    'Payments for imports':
        'مدفوعات الواردات',
    'Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.':
        'العملات وشروط الدفع، والدفعات المقدّمة التي لا يقابلها استيراد، والمدفوعات عبر البنوك حسب السلعة والبلد.',
    'Central Bank of Bahrain':
        'مصرف البحرين المركزي',
    "Each deal's data":
        'بيانات كل صفقة',
    'The documents of each shipment in Sila, from the parties to the deal and checked before arrival.':
        'مستندات كل شحنة في صلة، من أطراف الصفقة ومفحوصة قبل الوصول.',
    'Fixed rules and statistics':
        'قواعد ثابتة وإحصاءات',
    "Price bands by product and origin, outliers and forecasts from the shipments' data; every figure shows how it was reached.":
        'نطاقات الأسعار حسب السلعة والمنشأ، والقيم الشاذة والتوقعات من بيانات الشحنات؛ وكل رقم يبيّن كيف احتُسب.',
    'Access by mandate':
        'الوصول بحسب الاختصاص',
    'Each body sees the data its mandate covers; decisions stay with that body.':
        'ترى كل جهة البيانات التي يشملها اختصاصها؛ ويبقى القرار لتلك الجهة.',
    'Pre-clearance for every mode needs reliable data':
        'التخليص المسبق لكل وسائل النقل يحتاج إلى بيانات موثوقة',
    'Imports take 9 days to clear all border agencies, three times as long as exports (World Bank survey)':
        'تحتاج الواردات 9 أيام لاجتياز جميع الجهات الحدودية، أي ثلاثة أضعاف الصادرات (مسح البنك الدولي)',
    'The transport ministry joins IPCSA to support Bahrain as a regional logistics hub':
        'وزارة المواصلات والاتصالات تنضم إلى IPCSA دعمًا لمكانة البحرين مركزًا لوجستيًا إقليميًا',
    'Customs may accept electronic documents for clearance (Decision 63/2026)':
        'يجوز للجمارك قبول المستندات الإلكترونية للتخليص (القرار رقم (63) لسنة 2026)',
    'Clearance today':
        'التخليص اليوم',
    'The manifest comes 24 hours before a ship arrives, and the clearing agent may declare before the goods arrive, from copies of the documents.':
        'يصل بيان الحمولة قبل وصول السفينة بـ24 ساعة، ويجوز للمخلّص التصريح قبل وصول البضاعة، من نسخ المستندات.',
    'Control after arrival':
        'الرقابة بعد الوصول',
    'A wrong or missing certificate is fetched from abroad after arrival; storage and demurrage run meanwhile.':
        'تُطلب الشهادة الخاطئة أو الناقصة من الخارج بعد الوصول، وتتراكم في الأثناء رسوم التخزين ورسوم التأخير.',
    'What pre-clearance still needs':
        'ما ينقص التخليص المسبق',
    'Documents checked against each other and the rules before arrival, sent by the parties to the deal, so customs decides before arrival on documents it can rely on.':
        'مستندات مفحوصة بعضها مقابل بعض ومقابل القواعد قبل الوصول، من أطراف الصفقة، فتقرّر الجمارك قبل الوصول على مستندات يمكنها الاعتماد عليها.',
    'What Sila gives pre-clearance':
        'ما تقدّمه صلة للتخليص المسبق',
    'Documents from the parties, in one set':
        'مستندات من الأطراف، في مجموعة واحدة',
    'Value, origin, documents against each other':
        'القيمة والمنشأ والمستندات بعضها مقابل بعض',
    "Data for OFOQ's risk engine":
        'بيانات لمحرك المخاطر في أفق',
    "On the World Customs Organization's data model":
        'وفق نموذج بيانات منظمة الجمارك العالمية',
    'Government grade':
        'بمستوى حكومي',
    'Signed records under Decree-Law 54/2018, audit, Arabic first':
        'سجلات موقّعة وفق المرسوم بقانون رقم (54) لسنة 2018، وتدقيق، والعربية أولًا',
    'Source: World Bank, B-READY 2025, Bahrain (firm survey, Aug 2024–Feb 2025); Ministry of Transportation and Telecommunications (IPCSA, 24 Apr 2025); Ministerial Decision No. 63 of 2026; Bahrain Customs Affairs: pre-clearance system and service fees; OFOQ e-manifest rules; WCO Data Model; Decree-Law No. 54 of 2018.':
        'المصدر: البنك الدولي، تقرير جاهزية الأعمال (B-READY) 2025، البحرين (مسح الشركات، أغسطس 2024–فبراير 2025)؛ وزارة المواصلات والاتصالات (IPCSA، 24 أبريل 2025)؛ القرار الوزاري رقم (63) لسنة 2026؛ شئون الجمارك: نظام التخليص المسبق ورسوم الخدمات؛ قواعد البيان الإلكتروني للحمولة في أفق؛ نموذج بيانات منظمة الجمارك العالمية؛ المرسوم بقانون رقم (54) لسنة 2018.',
    'Other countries: faster release and more customs revenue':
        'تجارب دول أخرى: إفراج أسرع وإيرادات جمركية أكثر',
    'Egypt':
        'مصر',
    'Documents filed before loading, mandatory for sea freight since October 2021':
        'تقديم المستندات قبل التحميل، إلزامي للشحن البحري منذ أكتوبر 2021',
    '16–29 → 3–9 days':
        '16–29 يومًا → 3–9 أيام',
    "Time to release, by the national single window's operator (WCO News 99)":
        'مدة الإفراج، وفق مشغّل النافذة الوطنية الواحدة (WCO News، العدد 99)',
    'Customs revenue, by the same operator':
        'الإيرادات الجمركية، وفق المشغّل نفسه',
    '26 agencies, 30 ports':
        '26 جهة و30 ميناءً',
    'Linked to the single window, by CargoX':
        'مرتبطة بالنافذة الواحدة، وفق CargoX',
    'Singapore':
        'سنغافورة',
    'TradeNet, one window for every permit, since 1989':
        'TradeNet، نافذة واحدة لكل التصاريح، منذ 1989',
    '2–4 days → minutes':
        '2–4 أيام → دقائق',
    "Permit approval after TradeNet's launch (UNESCAP case study)":
        'الموافقة على التصاريح بعد إطلاق TradeNet (دراسة حالة UNESCAP)',
    'Of permit applications processed within 10 minutes (ERIA study, 2021)':
        'من طلبات التصاريح تُنجز خلال 10 دقائق (دراسة ERIA، 2021)',
    'Rwanda':
        'رواندا',
    'An electronic single window since 2012':
        'نافذة إلكترونية واحدة منذ 2012',
    '11 days → 34 hours':
        '11 يومًا → 34 ساعة',
    'Import clearance time, 2012–2014 (ASYCUDA study)':
        'مدة تخليص الواردات، 2012–2014 (دراسة ASYCUDA)',
    'up to BD 6.8m':
        'حتى 6.8 مليون د.ب',
    "Trade cost savings, by TradeMark Africa's estimate":
        'وفورات في تكاليف التجارة، وفق تقدير TradeMark Africa',
    'In all three countries':
        'في البلدان الثلاثة',
    'the documents go to one window for every agency, and the release decision stays with customs.':
        'تُقدَّم المستندات إلى نافذة واحدة لكل الجهات، ويبقى قرار الإفراج للجمارك.',
    'Source: Egypt: WCO News 99 (2022), CargoX; Singapore: UNESCAP/UNNExT case study on TradeNet, ERIA (2021); Rwanda: ASYCUDA study, TradeMark Africa (USD 18m). Dollar amounts in dinars at BD 1 = USD 2.66.':
        'المصدر: مصر: WCO News، العدد 99 (2022)، وCargoX؛ سنغافورة: دراسة حالة UNESCAP/UNNExT عن TradeNet، وERIA (2021)؛ رواندا: دراسة ASYCUDA، وTradeMark Africa (18 مليون دولار). المبالغ بالدولار محوّلة إلى الدينار بسعر 1 د.ب = 2.66 دولار.',
    'The state gains revenue, analytics and control over imports':
        'الدولة تكسب إيرادات وتحليلات ورقابة على الواردات',
    'Revenue':
        'الإيرادات',
    'more duty a year at the 13% rise Egypt reported, on about BD 112m; each 1% is BD 1.1m':
        'رسوم إضافية سنويًا إذا تحققت على نحو 112 مليون د.ب زيادةُ الـ13% التي سجّلتها مصر؛ وكل 1% يساوي 1.1 مليون د.ب',
    'Shortfalls found before release, with the amount at stake':
        'يُكتشف النقص قبل الإفراج، مع قيمته',
    'Each deal':
        'كل صفقة',
    'its contract prices, countries, routes and parties; fixed rules find outliers, each with its reason':
        'أسعار عقودها وبلدانها ومساراتها وأطرافها؛ وتكشف قواعد ثابتة القيم الشاذة، كلٌّ منها بسببه',
    'Decisions rest on data from real deals':
        'قرارات تستند إلى بيانات من صفقات فعلية',
    'Planning':
        'التخطيط',
    'Before arrival':
        'قبل الوصول',
    'duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead':
        'الرسوم على الشحنات في صلة معروفة وهي في البحر؛ والضغط على الموانئ والمنافذ والمختبرات ظاهر مسبقًا',
    'Revenue and resources planned on actual data':
        'تخطيط الإيرادات والموارد على بيانات فعلية',
    'Control':
        'الرقابة',
    'Before release':
        'قبل الإفراج',
    'value and origin checked while the goods are at sea, not on copies after they land':
        'القيمة والمنشأ يُفحصان والبضاعة في البحر، لا على نسخ بعد وصولها',
    'Control before release without slowing it':
        'رقابة قبل الإفراج دون إبطائه',
    'Trade':
        'التجارة',
    '34th of 139':
        'المرتبة 34 من 139',
    "Bahrain in the World Bank's logistics index 2023: joint second in the GCC with Qatar, and its most improved":
        'ترتيب البحرين في مؤشر الأداء اللوجستي للبنك الدولي 2023: الثانية خليجيًا مناصفةً مع قطر، والأكثر تحسّنًا في المجلس',
    'Faster release without weaker control':
        'إفراج أسرع دون إضعاف الرقابة',
    'Trust':
        'الثقة',
    '8 of 11':
        '8 من 11',
    "FATF outcomes rated only moderate in Bahrain's 2018 evaluation; Sila gives each importer a verified record":
        'نتائج مباشرة قيّمتها مجموعة العمل المالي (فاتف) بمستوى متوسط فقط في تقييم البحرين لعام 2018؛ وتمنح صلة كل مستورد سجلًا موثّقًا',
    'Verified records for every party':
        'سجلات موثّقة لكل طرف',
    'Decisions stay with the state:':
        'القرار يبقى للدولة:',
    'customs, the Central Bank of Bahrain, the agencies and the government decide in their own systems; Sila records each decision with its reference.':
        'تقرّر شئون الجمارك ومصرف البحرين المركزي والجهات الرقابية والحكومة في أنظمتها؛ وتسجّل صلة كل قرار بمرجعه.',
    'Source: Customs duty: 2025–26 state budget; Egypt: WCO News 99 (2022); World Bank, Logistics Performance Index 2023 (GCC-Stat Weekly 241); FATF–MENAFATF mutual evaluation of Bahrain (2018).':
        'المصدر: الرسوم الجمركية: الميزانية العامة 2025–2026؛ مصر: WCO News، العدد 99 (2022)؛ البنك الدولي، مؤشر الأداء اللوجستي 2023 (النشرة الأسبوعية للمركز الإحصائي الخليجي، العدد 241)؛ التقييم المتبادل للبحرين من مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2018).',
    'For importers and clearing agents':
        'للمستوردين والمخلّصين',
    'Fast release, lower costs, no retyping and documents that customs and banks trust':
        'إفراج سريع وتكاليف أقل ولا إعادة إدخال، ومستندات تثق بها الجمارك والبنوك',
    'What importers get':
        'ما يحصل عليه المستوردون',
    'What clearing agents get':
        'ما يحصل عليه المخلّصون',
    'A unified environment for every party to the deal':
        'بيئة موحّدة لكل أطراف الصفقة',
    'Errors found before the goods arrive':
        'أخطاء تُكتشف قبل وصول البضاعة',
    'Records everyone can rely on':
        'سجلات يعتمد عليها الجميع',
    'Weeks at sea become working time':
        'أسابيع البحر تصبح وقت عمل',
    'Importers get fast release, lower costs and certainty':
        'المستوردون يحصلون على إفراج سريع وتكاليف أقل ويقين',
    'Fast release':
        'إفراج سريع',
    "for imports to clear all border agencies, by the World Bank's 2024–25 survey; in Sila the documents and approvals are complete before arrival":
        'لتخليص الواردات لدى جميع الجهات الحدودية، وفق مسح البنك الدولي 2024–2025؛ وفي صلة تكتمل المستندات والموافقات قبل الوصول',
    'Less storage and demurrage at the port':
        'تخزين ورسوم تأخير أقل في الميناء',
    'Filing cost':
        'كلفة التقديم',
    "a declaration filed by Sila, against about BD 26 at a clearing agent's published fee; the data is already checked, nothing is keyed in":
        'للبيان الذي تقدّمه صلة، مقابل نحو 26 د.ب يتقاضاها مخلّص وفق تعرفته المعلنة؛ والبيانات مفحوصة سلفًا، فلا إدخال يدوي',
    'A lower fee, with the work done before arrival':
        'رسم أقل، والعمل منجز قبل الوصول',
    'Fewer amendments':
        'تعديلات أقل',
    'First time':
        'من المرة الأولى',
    'codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes':
        'البنود والقيم والمنشأ والكميات تُفحص مقابل المستندات الأصلية قبل التقديم: تعديلات واستردادات ونزاعات أقل',
    'Fewer disputes and fines after release':
        'نزاعات وغرامات أقل بعد الإفراج',
    'Analytics before the deal':
        'تحليلات قبل الصفقة',
    'requirements for the goods, the approvals to get and the rate of duty, and the supplier checked against registers and sanctions lists':
        'متطلبات البضاعة والموافقات اللازمة وفئة الرسم، والتحقق من المورّد في السجلات وقوائم العقوبات',
    'Supplier and price chosen on data':
        'اختيار المورّد والسعر على أساس البيانات',
    'One set':
        'مجموعة واحدة',
    'the bank works from the same checked documents under a credit or a collection; nothing is sent again':
        'يعمل البنك على المستندات المفحوصة نفسها في الاعتماد أو التحصيل؛ ولا يُعاد إرسال شيء',
    'Faster settlement of the deal':
        'تسوية أسرع للصفقة',
    'Approvals':
        'الموافقات',
    'the health and standards certificates are in the file before departure; today a missing one is found at the port':
        'الشهادات الصحية وشهادات المواصفات في الملف قبل المغادرة؛ واليوم تُكتشف الناقصة في الميناء',
    'No goods waiting in port for a document':
        'لا بضاعة تنتظر في الميناء من أجل مستند',
    'What Sila charges:':
        'ما تتقاضاه صلة:',
    "0.2% of each shipment's value, from BD 5 to BD 30, paid by the importer from 2027, and BD 20 for a declaration Sila files.":
        '0.2% من قيمة كل شحنة، بحد أدنى 5 د.ب وحد أقصى 30 د.ب، يدفعها المستورد من 2027؛ و20 د.ب لكل بيان تقدّمه صلة.',
    "Source: World Bank, B-READY 2025, Bahrain (firm survey, Aug 2024–Feb 2025); clearance fee: Cargo Line Advisor, a Bahrain clearing agent's published rate card (2026); Bahrain Customs Affairs, restricted imports.":
        'المصدر: البنك الدولي، تقرير جاهزية الأعمال (B-READY) 2025، البحرين (مسح الشركات، أغسطس 2024–فبراير 2025)؛ رسم التخليص: Cargo Line Advisor، تعرفة معلنة لمخلّص جمركي في البحرين (2026)؛ شئون الجمارك، السلع المقيّدة.',
    'Clearing agents stop chasing, retyping and correcting':
        'المخلّصون يتوقفون عن الملاحقة وإعادة الإدخال والتصحيح',
    'The clearing agent chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.':
        'يلاحق المخلّص المورّد ووكيل الشحن والوكيل الملاحي للحصول على المستندات، عبر واتساب والبريد الإلكتروني.',
    'The declaration is retyped into OFOQ from scans and photos.':
        'يُعاد إدخال البيان في أفق من النسخ الممسوحة والصور.',
    'Errors show up after filing, as requests from customs and the agencies.':
        'تظهر الأخطاء بعد التقديم، في صورة طلبات من الجمارك والجهات الرقابية.',
    "Each client's papers sit across inboxes, chats and folders.":
        'أوراق كل عميل موزعة بين صناديق البريد والمحادثات والمجلدات.',
    'Each party sends its own documents into the file. Sila asks them, and chases whoever is late.':
        'يرسل كل طرف مستنداته إلى الملف بنفسه، وتطلبها صلة منهم وتتابع من يتأخر.',
    "The declaration's values come ready to copy, from documents their senders confirmed.":
        'تأتي قيم البيان جاهزة للنسخ، من مستندات أكّدها مرسلوها.',
    'Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the clearing agent declares.':
        'يُفحص كل مستند فور وصوله، ويعود الخطأ إلى مرسِله قبل أن يقدّم المخلّص البيان.',
    "Every client's files, papers and messages on one desk, for the whole team.":
        'ملفات كل العملاء وأوراقهم ورسائلهم على مكتب واحد، للفريق كله.',
    'Free for clearing agents, for every client and every file.':
        'مجانًا للمخلّصين، لكل عميل ولكل ملف.',
    'The clearing agent files in OFOQ as today, and customs decides there.':
        'يقدّم المخلّص البيان في أفق كما يفعل اليوم، والجمارك تقرّر هناك.',
    'Every party to the deal works in a unified environment':
        'كل أطراف الصفقة يعملون في بيئة موحّدة',
    'Sent once, by its source':
        'يُرسَل مرة واحدة، من مصدره',
    'Supplier abroad':
        'المورّد في الخارج',
    'Invoice, packing list, certificate of origin from its chamber':
        'الفاتورة وقائمة التعبئة وشهادة المنشأ من غرفة تجارة',
    'Carrier or forwarder':
        'الناقل أو وكيل الشحن',
    'Bill of lading, air waybill or CMR; the delivery order':
        'سند الشحن أو وثيقة الشحن الجوي أو سند النقل البري؛ وإذن التسليم',
    'Bank':
        'البنك',
    'The letter of credit; under a collection, presents the documents':
        'الاعتماد المستندي؛ وفي التحصيل، يقدّم المستندات',
    'Importer':
        'المستورد',
    "Order, tariff codes, its approvals, its clearing agent's appointment":
        'الطلبية والبنود الجمركية وموافقاته وتعيين المخلّص',
    'Used by every party that needs it':
        'يستخدمه كل طرف يحتاج إليه',
    'Prepares the declaration from checked documents before arrival':
        'يُعدّ البيان من مستندات مفحوصة قبل الوصول',
    'Customs':
        'الجمارك',
    'Sees the shipment and its risk signs before arrival; decides in OFOQ':
        'ترى الشحنة ومؤشرات مخاطرها قبل الوصول، وتقرّر في أفق',
    'See the documents of regulated goods; plan control in advance':
        'تطّلع على مستندات السلع الخاضعة للرقابة، وتخطط للرقابة مسبقًا',
    "Examines the documents under a credit, presents them under a collection; the decision is the bank's":
        'يفحص المستندات في الاعتماد، ويقدّمها في التحصيل؛ والقرار للبنك',
    'Sees where each document is and what is missing':
        'يرى أين كل مستند وما الذي ينقص',
    'One file':
        'ملف واحد',
    'Per shipment, checked as each document comes in; each party sees what its role needs':
        'لكل شحنة، يُفحص مع وصول كل مستند، ويرى كل طرف ما يحتاجه دوره',
    'One set per shipment':
        'مجموعة واحدة لكل شحنة',
    "The declaration, the bank's examination and customs' control rest on the same data.":
        'يستند البيان وفحص البنك ورقابة الجمارك إلى البيانات نفسها.',
    'Any mode, any country':
        'أي وسيلة نقل، أي بلد',
    'By sea, air and land, from any country.':
        'بحرًا وجوًا وبرًا، ومن أي بلد.',
    'Any terms of payment':
        'أي شروط دفع',
    'Advance, open account, collection, credit; the bank joins when it is part of the deal.':
        'دفع مقدّم أو حساب مفتوح أو تحصيل مستندي أو اعتماد مستندي؛ وينضم البنك حين يكون طرفًا في الصفقة.',
    'Errors and violations show before the goods arrive':
        'الأخطاء والمخالفات تظهر قبل وصول البضاعة',
    'Documents against each other':
        'المستندات بعضها مقابل بعض',
    'Weight, packages and value in the invoice, packing list and transport document':
        'الوزن والطرود والقيمة في الفاتورة وقائمة التعبئة ومستند النقل',
    'Parties, ports and dates across every document of the shipment':
        'الأطراف والموانئ والتواريخ في كل مستندات الشحنة',
    'Amount, dates and documents against the terms of the credit':
        'المبلغ والتواريخ والمستندات مقابل شروط الاعتماد',
    'Requirements for the goods':
        'متطلبات البضاعة',
    'Tariff code, duty rate, bans and approvals for each line':
        'البند الجمركي وفئة الرسم والمحظورات والموافقات لكل بند',
    'Country of origin and the right to a GCC or Greater Arab Free Trade Area preference':
        'بلد المنشأ والحق في التفضيل الخليجي أو ضمن منطقة التجارة الحرة العربية الكبرى',
    'Price against import prices of the same goods':
        'السعر مقابل أسعار استيراد السلع نفسها',
    'Reuse and screening':
        'إعادة الاستخدام والمطابقة مع القوائم',
    'An invoice or bill of lading already used on another shipment':
        'فاتورة أو سند شحن استُخدم سابقًا لشحنة أخرى',
    'The export declaration of the country of dispatch against the invoice':
        'بيان التصدير في بلد الشحن مقابل الفاتورة',
    'Parties to the deal against sanctions lists':
        'أطراف الصفقة مقابل قوائم العقوبات',
    'Each upload read into data':
        'كل ملف مرفوع يتحوّل إلى بيانات',
    "OCR turns the documents into fields and the rules find what doesn't match; the sender confirms anything uncertain.":
        'يحوّل التعرّف الضوئي المستندات إلى حقول، وتكشف القواعد ما لا يتطابق؛ ويؤكد المرسِل كل قراءة غير مؤكدة.',
    'Rules written from the law':
        'قواعد مستمدّة من القانون',
    'The same documents give the same result; customs sees the result and the rule behind it.':
        'المستندات نفسها تعطي النتيجة نفسها؛ وترى الجمارك النتيجة والقاعدة التي تستند إليها.',
    'Rules kept current':
        'قواعد محدَّثة باستمرار',
    'Changes to the law and the tariff are tracked every week and become a new version of the rule.':
        'تُتابَع تعديلات القانون والتعرفة أسبوعيًا، وتصبح إصدارًا جديدًا من القاعدة.',
    'The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.':
        'يرى المرسِل الفرق فورًا ويرسل مستندًا مصحّحًا قبل وصول البضاعة؛ ومن لديه النسخة السابقة يرى ما تغيّر.',
    "Source: The rules: the GCC Common Customs Tariff as Bahrain applies it, Bahrain's import approvals, and the GCC and GAFTA rules of origin.":
        'المصدر: قواعد صلة: التعرفة الجمركية الموحدة لدول مجلس التعاون كما تطبّقها البحرين، وموافقات الاستيراد في البحرين، وقواعد المنشأ الخليجية وقواعد منطقة التجارة الحرة العربية الكبرى.',
    "Customs, banks and courts can rely on Sila's records":
        'الجمارك والبنوك والمحاكم يمكنها الاعتماد على سجلات صلة',
    'Sent':
        'الإرسال',
    'By its issuer':
        'من جهة إصداره',
    'Fingerprinted':
        'البصمة الرقمية',
    'On arrival':
        'عند الوصول',
    'Signed':
        'التوقيع',
    'Every binding act':
        'كل إجراء مُلزِم',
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
        'لأي جهة، بالرقم أو بالنسخة',
    'For customs':
        'للجمارك',
    "By a document's number or the copy received: who sent it, and whether it has changed since.":
        'برقم المستند أو بالنسخة المستلمة: من أرسله، وهل تغيّر منذ ذلك الحين.',
    'For banks and courts':
        'للبنوك والمحاكم',
    'The record shows who signed what, and when; electronic signatures as Decree-Law 54 of 2018 on electronic transactions provides.':
        'يبيّن السجل من وقّع على ماذا ومتى؛ والتوقيعات الإلكترونية وفق ما ينص عليه المرسوم بقانون رقم (54) لسنة 2018 بشأن الخطابات والمعاملات الإلكترونية.',
    'For every party':
        'لكل الأطراف',
    'Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.':
        'تُفحص الأطراف المقابلة مقابل قوائم العقوبات كلما تغيّرت قائمة؛ ويُتحقق من المستورد قبل أن يبدأ.',
    'No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.':
        'لا يمكن تغيير أي سجل أو حذفه دون أن يُلاحَظ: كل سجل مربوط بما قبله، وختمه في سلسلة كتل عامة يحميه حتى من صلة نفسها. وتبقى الأدلة قائمة مهما تغيّرت الأنظمة.',
    'Source: Decree-Law No. 54 of 2018 on electronic communications and transactions.':
        'المصدر: المرسوم بقانون رقم (54) لسنة 2018 بشأن الخطابات والمعاملات الإلكترونية.',
    'With Sila, the weeks at sea become working time':
        'مع صلة، تصبح أسابيع الإبحار وقتَ عمل',
    'At sea: every party is already at work':
        'في البحر: كل الأطراف تعمل بالفعل',
    'Requirements known at order':
        'المتطلبات معروفة عند الطلب',
    'Bans, restrictions and approvals for each tariff code are known before shipment.':
        'تُعرف المحظورات والقيود والموافقات لكل بند جمركي قبل الشحن.',
    'Documents from each party':
        'مستندات من كل طرف',
    'The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives.':
        'يرسل المورّد والناقل والبنك مستنداتهم إلى الشحنة؛ ويُفحص كلٌّ منها فور وصوله.',
    'Errors fixed by their sender':
        'يصحّح المرسِل أخطاءه',
    'It sees the difference at once and sends a corrected document.':
        'يرى الفرق فورًا ويرسل مستندًا مصحَّحًا.',
    'At sea':
        'في البحر',
    'Customs sees the shipment':
        'شئون الجمارك ترى الشحنة',
    'Documents, checks and risk signs; decisions in OFOQ.':
        'المستندات والفحوص ومؤشرات المخاطر؛ والقرارات في أفق.',
    'The agencies plan control':
        'الجهات الرقابية تخطط للرقابة',
    'Inspection or sampling set while the goods are at sea.':
        'تُحدَّد المعاينة أو أخذ العيّنات والبضاعة في البحر.',
    'The bank works from the same set':
        'البنك يعمل على المجموعة نفسها',
    'Examination under a credit, presentation under a collection.':
        'فحص المستندات في الاعتماد، وتقديمها في التحصيل.',
    'What is missing is asked for early':
        'يُطلب الناقص مبكرًا',
    'A certificate not in the file is sent by the supplier before arrival.':
        'الشهادة غير الموجودة في الملف يرسلها المورّد قبل الوصول.',
    'The declaration is ready':
        'البيان جاهز',
    'The clearing agent prepares it from checked documents, with no keying, and files it before the goods arrive.':
        'يُعدّه المخلّص من مستندات مفحوصة دون إدخال يدوي، ويقدّمه قبل وصول البضاعة.',
    'Every requirement is met before arrival, so customs can clear with the goods, not the paperwork; the decision stays with customs.':
        'تُستوفى كل المتطلبات قبل الوصول، فتُخلِّص الجمارك البضاعة عند وصولها لا عند اكتمال أوراقها؛ ويبقى القرار للجمارك.',
    "In Egypt the documents filed before loading are reviewed before the ship arrives, and green-lane shipments are released without inspection. Time to release fell from 16–29 days to 3–9, the national single window's operator reported in WCO News.":
        'في مصر، تُراجع المستندات المقدّمة قبل التحميل قبل وصول السفينة، وتُفرج شحنات المسار الأخضر دون معاينة. وانخفضت مدة الإفراج من 16–29 يومًا إلى 3–9 أيام، وفق ما أفاد به مشغّل النافذة الوطنية الواحدة في WCO News.',
    'Source: Egypt: Customs Authority Instruction No. 78 of 2021 (release under advance cargo information); CargoX; WCO News 99 (2022).':
        'المصدر: مصر: تعليمات مصلحة الجمارك رقم 78 لسنة 2021 (الإفراج وفق المعلومات المسبقة عن الشحنات)؛ CargoX؛ WCO News، العدد 99 (2022).',
    'Economics':
        'الاقتصاديات',
    'What Sila charges and what it earns':
        'ما تتقاضاه صلة وما تجنيه',
    'Egypt: the reference for the price':
        'مصر: مرجع السعر',
    'Two revenue streams':
        'مصدران للإيرادات',
    'Revenue, 2027–2035':
        'الإيرادات، 2027–2035',
    'Egypt: the reference for the price and its effect':
        'مصر: مرجع السعر وأثره',
    'Oct 2021':
        'أكتوبر 2021',
    'Filing before loading':
        'التقديم قبل التحميل',
    'Mandatory for sea freight':
        'إلزامي بحرًا',
    'BD 11.7–13.2':
        '11.7–13.2 د.ب',
    "CargoX's share of each filing":
        'حصة CargoX من كل تقديم',
    'About USD 31–35':
        'نحو 31–35 دولارًا',
    'Days to release':
        'مدة الإفراج بالأيام',
    'Customs revenue +13%':
        'الإيرادات الجمركية +13%',
    'Egypt and Bahrain: the scale':
        'مصر والبحرين: الحجم',
    'Egypt, sea freight: filings a year':
        'مصر، الشحن البحري: التقديمات سنويًا',
    '≈ 600k':
        '≈ 600 ألف',
    'Bahrain, sea freight: import files a year':
        'البحرين، الشحن البحري: ملفات استيراد سنويًا',
    '≈ 95k':
        '≈ 95 ألف',
    "By sea, Bahrain has about a sixth of Egypt's filings.":
        'بحرًا، لدى البحرين نحو سدس تقديمات مصر.',
    'What the price rests on':
        'على ماذا يستند السعر',
    'Egypt made filing before loading mandatory; CargoX became the channel into its national single window.':
        'جعلت مصر التقديم قبل التحميل إلزاميًا؛ وأصبحت CargoX القناة إلى نافذتها الوطنية الواحدة.',
    "Sila's fee follows the shipment: 0.2% of its value, from BD 5 to BD 30, about BD 13.5 on average, paid by the importer.":
        'رسم صلة يتبع الشحنة: 0.2% من قيمتها، بحد أدنى 5 د.ب وحد أقصى 30 د.ب، بمتوسط نحو 13.5 د.ب، ويدفعه المستورد.',
    "Source: CargoX, advance cargo information and price list; WCO News 99 (2022); Egypt's sea filings: about 2.5 million release certificates under advance cargo information since late 2021 (Minister of Finance, Dec 2025); Bahrain's sea import files: estimate from 202,292 import TEU at Khalifa Bin Salman Port (2024), with cars and general cargo. Dollar amounts in dinars at BD 1 = USD 2.66.":
        'المصدر: CargoX، المعلومات المسبقة عن الشحنات وقائمة الأسعار؛ WCO News، العدد 99 (2022)؛ التقديمات البحرية في مصر: نحو 2.5 مليون شهادة إفراج ضمن منظومة التسجيل المسبق للشحنات منذ أواخر 2021 (وزير المالية، ديسمبر 2025)؛ ملفات الاستيراد البحرية في البحرين: تقدير من 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان (2024)، مع السيارات والبضائع العامة. المبالغ بالدولار محوّلة إلى الدينار بسعر 1 د.ب = 2.66 دولار.',
    'Two revenue streams: the filing fee and the declarations':
        'مصدران للإيرادات: رسم التقديم والبيانات الجمركية',
    'Filing fee':
        'رسم التقديم',
    "of the shipment's value, from BD 5 to BD 30":
        'من قيمة الشحنة، بحد أدنى 5 د.ب وحد أقصى 30 د.ب',
    'Paid by the importer on every import, from 2027, when Sila becomes the mandatory pre-arrival system.':
        'يدفعه المستورد على كل شحنة واردة، من 2027، حين تصبح صلة النظام الإلزامي للتقديم المسبق.',
    'BD 5.30m in 2035':
        '5.30 مليون د.ب في 2035',
    'Declarations':
        'البيانات الجمركية',
    'a declaration':
        'للبيان',
    'Filed by Sila as a licensed clearing agent: half of import declarations from 2028.':
        'تقدّمها صلة بصفتها مخلّصًا مرخّصًا: نصف بيانات الاستيراد من 2028.',
    'BD 3.94m in 2035':
        '3.94 مليون د.ب في 2035',
    'Free:':
        'مجانًا:',
    "joining, the clearing agent's desk, the desks of customs and the agencies, the delivery order and the electronic bill of lading.":
        'الانضمام، ومكتب المخلّص، ومكاتب الجمارك والجهات الرقابية، وإذن التسليم، وسند الشحن الإلكتروني.',
    "Source: Egypt: CargoX price list; clearance fee: Cargo Line Advisor, a Bahrain clearing agent's published rate card (2026); import files: estimate from the 2024 volumes. Dollar amounts in dinars at BD 1 = USD 2.66.":
        'المصدر: مصر: قائمة أسعار CargoX؛ رسم التخليص: Cargo Line Advisor، تعرفة معلنة لمخلّص جمركي في البحرين (2026)؛ ملفات الاستيراد: تقدير من أحجام 2024. المبالغ بالدولار محوّلة إلى الدينار بسعر 1 د.ب = 2.66 دولار.',
    'Revenue grows from BD 4.2m in 2027 to BD 9.2m in 2035':
        'الإيرادات تنمو من 4.2 مليون د.ب في 2027 إلى 9.2 مليون د.ب في 2035',
    'BD 4.2m':
        '4.2 مليون د.ب',
    'Revenue in 2027':
        'الإيرادات في 2027',
    "The mandate's first year":
        'السنة الأولى للإلزام',
    'BD 8.0m':
        '8.0 مليون د.ب',
    'Revenue in 2030':
        'الإيرادات في 2030',
    'Filing fees and declarations':
        'رسم التقديم والبيانات الجمركية',
    'Revenue in 2035':
        'الإيرادات في 2035',
    'Growing with imports':
        'تنمو مع الواردات',
    'BD 71.0m':
        '71.0 مليون د.ب',
    'Before costs':
        'قبل التكاليف، بالقيمة الاسمية',
    'Revenue, BD m a year':
        'الإيرادات، مليون د.ب سنويًا',
    'Source: Import files: estimate from the 2024 volumes (containers, air cargo, trucks); average filing fee about BD 13.5, estimated from the average shipment (about BD 18,400) and a typical spread of shipment values; volume +3% a year. Nominal; BD 1 = USD 2.66.':
        'المصدر: ملفات الاستيراد: تقدير من أحجام 2024 (الحاويات والشحن الجوي والشاحنات)؛ متوسط رسم التقديم نحو 13.5 د.ب، مقدَّرًا من متوسط الشحنة (نحو 18,400 د.ب) وتوزّع معتاد لقيم الشحنات؛ والحجم +3% سنويًا. بالقيمة الاسمية؛ 1 د.ب = 2.66 دولار.',
}


def text(core):
    """the Arabic of one text node, or None"""
    return TEXT.get(core)


def bidi(s):
    """set for right to left (plan_ar.bidi, with Bahraini dinars, د.ب): arrows point the way the line reads; a text that opens with a
    figure gets the Arabic letter mark first, so its figures order as Arabic orders them; an amount never breaks from its
    unit"""
    s = s.replace("→", "←")
    if re.match(r"[^A-Za-z؀-ۿ]*\d", s):
        s = "\u061c" + s
    unit = (r"(?:مليون|ملايين|مليار|مليارات|ألف|د\.ب|دينار|دينارًا|دولار|دولارًا|حاوية|حاويات|شحنة|شحنات|بيان|يومًا|أيام|ساعة|"
            r"ساعات|دقائق|جهة|أطنان|طن|شاحنة|بنكًا|نتيجة)")
    s = re.sub(r"(?<=\d) (?=" + unit + ")", "\u00a0", s)
    return re.sub(r"(?:(?<=مليون)|(?<=ملايين)|(?<=مليار)|(?<=ألف)) (?=د\.ب|دينار|دولار)", "\u00a0", s)
