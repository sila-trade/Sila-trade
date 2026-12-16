"""Sila for Bahrain in Arabic: every text of build_plan_bh.py, as DECK_LANG=ar builds it (plan-bh-ar.html).

Each key is a text exactly as the English deck renders it (entities decoded, spaces collapsed); build_plan_bh.py stops on
any text it cannot find here, so a change to the English must be carried here too. Translated by meaning, in the words
Bahrain's own bodies use: شئون الجمارك, نظام أفق, الإفراج for release, التخليص المسبق, بيان الحمولة (المانيفست),
المخلّص الجمركي, بوليصة الشحن, إذن التسليم, الاعتماد المستندي and التحصيل المستندي; bodies by their Arabic names (هيئة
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
        'تجمع كل من يتعامل مع الشحنة في بيئة رقمية موحّدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين الجمركيين والبنوك والجمارك والجهات الرقابية. يُرسَل كل مستند مرة واحدة من مصدره، فيُفحص، ثم يستخدمه كل طرف يحتاج إليه. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند مغادرتها أو قبل ذلك، فتخطط للمعاينة والفحوص المخبرية قبل وصول البضاعة.',
    'The problem.':
        'المشكلة.',
    'Bahrain imports about BD 5.9bn of non-oil goods a year, and the documents behind it travel as copies by e-mail, WhatsApp and courier: 60 hours of document work per import, against 3.4 in high-income OECD economies. Customs sees most files only at the declaration, on copies uploaded by the declarant: about BD 112m of duty a year, and 10% VAT on most imports, is assessed on them, and about 16% of them enter duty free from GCC states on certificates presented as copies.':
        'تستورد البحرين سلعًا غير نفطية بنحو 5.9 مليار دينار سنويًا، وتتنقل مستنداتها نسخًا عبر البريد الإلكتروني وواتساب والبريد السريع: 60 ساعة من العمل المستندي لكل عملية استيراد، مقابل 3.4 ساعات في اقتصادات منظمة التعاون الاقتصادي والتنمية مرتفعة الدخل. ولا ترى الجمارك معظم الملفات إلا عند البيان الجمركي، على نسخ يرفعها المصرّح: فعليها تُقدَّر رسوم جمركية بنحو 112 مليون دينار سنويًا، وضريبة القيمة المضافة 10% على معظم الواردات، ويدخل نحو 16% منها معفًى من دول مجلس التعاون بشهادات منشأ مقدَّمة نسخًا.',
    'For importers.':
        'للمستوردين.',
    'Every document of a shipment in one file, from the party that issues it; errors fixed by their senders while the goods are at sea; health and standards certificates in place before arrival, so no goods wait in port for a document; declarations right the first time.':
        'مستندات الشحنة كلها في ملف واحد، يرسل كلًّا منها الطرف الذي أصدره؛ وتُصحَّح الأخطاء على أيدي مرسليها والبضاعة في البحر؛ وتكتمل الشهادات الصحية وشهادات المواصفات قبل الوصول، فلا تنتظر البضاعة في الميناء مستندًا؛ وبيانات جمركية صحيحة من المرة الأولى.',
    'For clearing agents.':
        'للمخلّصين الجمركيين.',
    "Each party sends its own documents into the client's file, and Sila chases whoever is late; the declaration's values come ready from documents their senders confirmed, with nothing retyped; errors go back to their sender before the clearing agent declares in OFOQ.":
        'يرسل كل طرف مستنداته إلى ملف العميل، وتتابع صلة من يتأخر؛ وتأتي قيم البيان جاهزة من مستندات أكّدها مرسلوها، دون إعادة إدخال؛ وتعود الأخطاء إلى مرسليها قبل أن يقدّم المخلّص البيان في أفق.',
    'For the state.':
        'للدولة.',
    'Undervalued invoices and unbacked duty-free claims found before release, each with the duty and VAT at stake; inspections planned before arrival, and data for planning and trade policy.':
        'كشف الفواتير منخفضة القيمة والإعفاءات غير المسندة قبل الإفراج، مع الرسوم والضريبة المعرّضة للخطر في كل منها؛ والتخطيط للمعاينة قبل الوصول، وبيانات للتخطيط وللسياسة التجارية.',
    'The economics.':
        'الاقتصاديات.',
    "The importer pays 0.2% of each shipment's value, from BD 5 to BD 30, once a customs decision makes Sila mandatory in 2027, as CargoX is in Egypt, and BD 20 for each declaration Sila files as a licensed clearing agent. Revenue grows from BD 4.2m in 2027 to BD 9.2m in 2035.":
        'يدفع المستورد 0.2% من قيمة كل شحنة، من 5 إلى 30 دينارًا، متى جعل قرار جمركي صلة إلزامية في 2027، كما هي CargoX في مصر، و20 دينارًا عن كل بيان تقدّمه صلة بصفتها مخلّصًا جمركيًا مرخّصًا. وتنمو الإيرادات من 4.2 مليون دينار في 2027 إلى 9.2 مليون دينار في 2035.',
    'BD 5.9bn':
        '5.9 مليار دينار',
    'non-oil imports in 2024; up 9% in Q4 2025':
        'قيمة الواردات غير النفطية في 2024؛ بزيادة 9% في الربع الرابع 2025',
    '≈ 320k':
        '≈ 320 ألف',
    'import files a year, each a shipment Sila can check':
        'ملف استيراد سنويًا، كلٌّ منها شحنة يمكن لصلة فحصها',
    'Up to BD 15m':
        'حتى 15 مليون دينار',
    'more duty a year, at the 13% rise Egypt reported; each 1% is BD 1.1m':
        'رسوم إضافية سنويًا بنسبة الزيادة التي أعلنتها مصر (13%)؛ وكل 1% يساوي 1.1 مليون دينار',
    'BD 9.2m':
        '9.2 مليون دينار',
    "Sila's revenue in 2035, from BD 4.2m in 2027":
        'إيرادات صلة في 2035، من 4.2 مليون دينار في 2027',
    'Source: Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimate from the 2024 volumes, as customs publishes no count of import declarations: 202,292 import TEU at Khalifa Bin Salman Port, 151,205 tonnes of air imports (data.gov.bh), about 180,000 trucks a year over the causeway (ZATCA). Customs duty: 2025–26 state budget. VAT: Decree-Law No. 48 of 2018, 10% from 2022, basic food and medicines zero-rated. Egypt: WCO News 99 (2022). Document work: World Bank, Doing Business 2020, Bahrain (2019 data).':
        'المصدر: الواردات: هيئة المعلومات والحكومة الإلكترونية، التجارة الخارجية (2024 أولية؛ الربع الرابع 2025). ملفات الاستيراد: تقدير من أحجام 2024، إذ لا تنشر الجمارك عدد بيانات الاستيراد: 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان، و151,205 أطنان من الواردات الجوية (data.gov.bh)، ونحو 180,000 شاحنة سنويًا عبر الجسر (هيئة الزكاة والضريبة والجمارك). الرسوم الجمركية: الميزانية العامة 2025–2026. ضريبة القيمة المضافة: المرسوم بقانون رقم (48) لسنة 2018، 10% منذ 2022، والأغذية الأساسية والأدوية بنسبة صفر. مصر: مجلة منظمة الجمارك العالمية، العدد 99 (2022). العمل المستندي: البنك الدولي، ممارسة أنشطة الأعمال 2020، البحرين (بيانات 2019).',
    'Non-oil imports: BD 5.9bn a year without a unified digital environment':
        'الواردات غير النفطية: 5.9 مليار دينار سنويًا بلا بيئة رقمية موحّدة',
    'Non-oil imports, 2024':
        'الواردات غير النفطية، 2024',
    'Up 9% in Q4 2025; oil BD 2.4bn more':
        'بزيادة 9% في الربع الرابع 2025؛ والنفطية 2.4 مليار دينار إضافية',
    'Import files a year':
        'ملف استيراد سنويًا',
    'From containers, air cargo and trucks':
        'من الحاويات والشحن الجوي والشاحنات',
    '60 hours':
        '60 ساعة',
    'Of document work per import':
        'من العمل المستندي لكل عملية استيراد',
    '3.4 hours in high-income OECD economies':
        '3.4 ساعات في اقتصادات منظمة التعاون الاقتصادي والتنمية مرتفعة الدخل',
    'BD 112m':
        '112 مليون دينار',
    'Customs duty a year':
        'رسوم جمركية سنويًا',
    '2025–26 budget; plus 10% VAT on most imports':
        'ميزانية 2025–2026؛ وضريبة القيمة المضافة 10% على معظم الواردات',
    "How a shipment's documents travel today":
        'كيف تتنقل مستندات الشحنة اليوم',
    'The supplier':
        'المورّد',
    'e-mails or WhatsApps the invoice and packing list; its chamber of commerce issues the certificate of origin':
        'يرسل الفاتورة وقائمة التعبئة بالبريد الإلكتروني أو واتساب؛ وتصدر غرفته التجارية شهادة المنشأ',
    'The carrier':
        'الناقل',
    'issues the bill of lading to the shipper; under a credit the originals travel through the banks':
        'يُصدر بوليصة الشحن للشاحن، وفي الاعتماد المستندي تنتقل الأصول عبر البنوك',
    'The importer':
        'المستورد',
    'sends copies on to its bank for a credit or a collection':
        'يرسل نسخًا إلى بنكه للاعتماد المستندي أو التحصيل المستندي',
    'The clearing agent':
        'المخلّص الجمركي',
    'receives scans and uploads them with the declaration in OFOQ':
        'يتسلّم النسخ الممسوحة ويرفعها مع البيان الجمركي في أفق',
    'Each party holds its own copy. Nobody checks the copies against each other before the goods arrive.':
        'لكل طرف نسخته. ولا أحد يطابق النسخ بعضها ببعض قبل وصول البضاعة.',
    'Who works with the documents':
        'من يتعامل مع المستندات',
    'active OFOQ users: clearing agents, customs and agencies':
        'مستخدم نشط لنظام أفق: مخلّصون جمركيون وموظفو الجمارك والجهات الرقابية',
    'container terminal: Khalifa Bin Salman Port, run by APM Terminals':
        'محطة حاويات: ميناء خليفة بن سلمان، تشغّلها APM Terminals',
    'retail banks licensed by the Central Bank of Bahrain':
        'من بنوك التجزئة المرخّصة من مصرف البحرين المركزي',
    "kinds of restricted goods on customs' list, each needing an authority's approval":
        'أصناف من السلع المقيّدة في قائمة الجمارك، يحتاج كلٌّ منها إلى موافقة جهة مختصة',
    'Source: Imports: iGA, foreign trade (2024 preliminary; Q4 2025). Import files: estimate from the 2024 volumes, as customs publishes no count of import declarations: 202,292 import TEU at Khalifa Bin Salman Port, 151,205 tonnes of air imports (data.gov.bh), about 180,000 trucks a year over the causeway (ZATCA). Oil imports: iGA (2023). Users: Webb Fontaine, OFOQ. Document work: World Bank, Doing Business 2020, Bahrain (2019 data). Customs duty: 2025–26 state budget. Terminal: APM Terminals Bahrain. Banks: Central Bank of Bahrain (Zawya, Apr 2025). Restricted goods: Bahrain Customs Affairs.':
        'المصدر: الواردات: هيئة المعلومات والحكومة الإلكترونية، التجارة الخارجية (2024 أولية؛ الربع الرابع 2025). ملفات الاستيراد: تقدير من أحجام 2024، إذ لا تنشر الجمارك عدد بيانات الاستيراد: 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان، و151,205 أطنان من الواردات الجوية (data.gov.bh)، ونحو 180,000 شاحنة سنويًا عبر الجسر (هيئة الزكاة والضريبة والجمارك). الواردات النفطية: هيئة المعلومات والحكومة الإلكترونية (2023). المستخدمون: Webb Fontaine، أفق. العمل المستندي: البنك الدولي، ممارسة أنشطة الأعمال 2020، البحرين (بيانات 2019). الرسوم الجمركية: الميزانية العامة 2025–2026. المحطة: APM Terminals البحرين. البنوك: مصرف البحرين المركزي (زاوية، أبريل 2025). السلع المقيّدة: شئون الجمارك.',
    'Control after arrival: duty at risk for the budget, costs for business':
        'رقابة بعد الوصول: رسوم معرّضة للخطر على الميزانية، وتكاليف على قطاع الأعمال',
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
        'فاتورة المورّد، وشهادة المنشأ من الغرفة التجارية، وبوليصة الناقل، واعتماد البنك: لدى كل طرف نسخته، ولا أحد يملك المجموعة كاملة.',
    'Nobody checks them against each other':
        'لا أحد يطابقها بعضها ببعض',
    'A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.':
        'يظهر الفرق في الوزن أو السعر أو البند الجمركي عند الجمارك، حين يكون تصحيحه أعلى كلفة.',
    'Customs receives the declaration, not the documents':
        'الجمارك تتسلّم البيان، لا المستندات',
    'Carriers file their cargo manifest on arrival; land imports may be pre-cleared before trucks reach the causeway. The invoice, the bill of lading and the certificates reach customs as copies uploaded by the clearing agent, not from the parties that issued them.':
        'تقدّم شركات النقل بيان الحمولة (المانيفست) عند الوصول؛ ويجوز التخليص المسبق للواردات البرية قبل وصول الشاحنات إلى الجسر. أما الفاتورة وبوليصة الشحن والشهادات فتصل إلى الجمارك نسخًا يرفعها المخلّص الجمركي، لا من الأطراف التي أصدرتها.',
    'After arrival':
        'بعد الوصول',
    'The declaration is filled from scans':
        'البيان يُعبَّأ من نسخ ممسوحة',
    'The clearing agent keys the data into OFOQ from copies of the documents and uploads the copies with it.':
        'يُدخل المخلّص الجمركي البيانات في أفق من نسخ المستندات ويرفع النسخ معها.',
    'The agencies see the goods only now':
        'الجهات الرقابية لا ترى البضاعة إلا الآن',
    'An authority first sees a shipment when its declaration reaches it; inspection at the port, samples to the lab, and the goods wait.':
        'لا ترى الجهة الشحنة إلا حين يصلها بيانها؛ فتُجرى المعاينة في الميناء وتُرسَل العينات إلى المختبر، والبضاعة تنتظر.',
    'Value is checked on copies':
        'القيمة تُفحص على نسخ',
    'About BD 112m of duty a year, and 10% VAT on most imports, is assessed on those copies; GCC imports enter duty free on certificates of origin presented as copies.':
        'تُقدَّر على هذه النسخ رسوم جمركية بنحو 112 مليون دينار سنويًا، وضريبة القيمة المضافة 10% على معظم الواردات؛ وتدخل الواردات الخليجية معفاةً بشهادات منشأ مقدَّمة نسخًا.',
    'Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs from day 6: BD 10–20 a box a day.':
        'تُكتشف المشكلات بعد الوصول، حين يكون إصلاحها أبطأ وأغلى. وتبدأ غرامات التأخير من اليوم السادس: 10–20 دينارًا للحاوية يوميًا.',
    'Source: GCC Common Customs Law Art. 30, 36, 39 (cargo manifests on arrival); Bahrain Customs Affairs: commercial import and Decision No. 7 of 2018 (the documents attached to a declaration); customs duty: 2025–26 state budget; Maersk Bahrain import tariff (23 Mar 2022).':
        'المصدر: قانون (نظام) الجمارك الموحد لدول مجلس التعاون، المواد 30 و36 و39 (بيان الحمولة عند الوصول)؛ شئون الجمارك: الاستيراد التجاري والقرار رقم (7) لسنة 2018 (المستندات المرفقة بالبيان الجمركي)؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ تعرفة الاستيراد لدى Maersk البحرين (23 مارس 2022).',
    'Scattered documents cost business and the budget':
        'تشتّت المستندات يكلّف قطاع الأعمال والميزانية',
    'What business pays':
        'ما يدفعه قطاع الأعمال',
    'BD 20':
        '20 دينارًا',
    "A clearance fee per shipment, by DHL Bahrain's published price; the data is keyed in from copies of the documents":
        'رسم تخليص للشحنة، بحسب السعر المعلن لدى DHL البحرين؛ وتُدخَل البيانات من نسخ المستندات',
    'BD 10–20':
        '10–20 دينارًا',
    "A carrier's demurrage per box per day after 5 free days; a missing certificate leaves the goods in port, at the importer's cost":
        'غرامة تأخير يفرضها الناقل لكل حاوية يوميًا بعد 5 أيام مجانية؛ والشهادة الناقصة تُبقي البضاعة في الميناء على حساب المستورد',
    'USD 100':
        '100 دولار',
    "A bank's fee per discrepant presentation under a credit, while the supplier's payment waits":
        'رسم يتقاضاه البنك عن كل تقديم مخالف لشروط الاعتماد المستندي، بينما ينتظر المورّد الدفع',
    'The bank, the clearing agent, customs and the agencies each ask for the same set of documents, separately.':
        'يطلب البنك والمخلّص الجمركي والجمارك والجهات الرقابية المجموعة نفسها من المستندات، كلٌّ على حدة.',
    'What the state misses':
        'ما يفوت الدولة',
    'Customs duty a year, assessed on declared values from invoices that reach customs as copies; 10% VAT on most imports rides on the same values':
        'رسوم جمركية سنويًا تُقدَّر على قيم مصرّح بها من فواتير تصل إلى الجمارك نسخًا؛ وتُحتسب ضريبة القيمة المضافة 10% على معظم الواردات على القيم نفسها',
    'Of non-oil imports from GCC states (UAE 7.6%, Saudi Arabia 6.4%, 2024), duty free on certificates of origin presented as copies':
        'من الواردات غير النفطية من دول مجلس التعاون (الإمارات 7.6%، والسعودية 6.4%، 2024)، معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا',
    "More duty a year at the 13% rise Egypt's single-window operator reported once documents came before the goods":
        'رسوم إضافية سنويًا بنسبة الزيادة 13% التي أعلنها مشغّل النافذة الواحدة في مصر بعد أن صارت المستندات تسبق البضاعة',
    'BD 1.1m':
        '1.1 مليون دينار',
    'A year for each 1% more customs duty collected':
        'سنويًا عن كل 1% زيادة في تحصيل الرسوم الجمركية',
    'None of it is checked before the goods land.':
        'ولا يُفحص شيء من ذلك قبل وصول البضاعة.',
    'Source: DHL Express Bahrain, customs services; Maersk Bahrain import tariff (23 Mar 2022); Arab Bank Bahrain corporate tariff; customs duty: 2025–26 state budget; imports by country: iGA, imports 2024 (data.gov.bh); Egypt: WCO News 99 (2022).':
        'المصدر: DHL إكسبريس البحرين، الخدمات الجمركية؛ تعرفة الاستيراد لدى Maersk البحرين (23 مارس 2022)؛ تعرفة الشركات لدى البنك العربي البحرين؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ الواردات بحسب البلد: هيئة المعلومات والحكومة الإلكترونية، واردات 2024 (data.gov.bh)؛ مصر: مجلة منظمة الجمارك العالمية، العدد 99 (2022).',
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
        'البيان والإفراج',
    'The declaration is prepared from checked data; customs decides on release in OFOQ.':
        'يُعَدّ البيان من بيانات مفحوصة؛ وتقرّر الجمارك الإفراج في أفق.',
    'Banks and payments':
        'البنوك والمدفوعات',
    'Letters of credit and collections on the same set; each payment matched with the import.':
        'الاعتمادات والتحصيلات المستندية على المجموعة نفسها، وكل دفعة مطابَقة بالشحنة الواردة.',
    'Analytics on checked data':
        'تحليلات على بيانات مفحوصة',
    'Trade analysis':
        'تحليل التجارة',
    'Prices, countries, routes and outliers for each deal and across all shipments in Sila.':
        'الأسعار والدول والمسارات والحالات الشاذة لكل صفقة، وعلى مستوى كل الشحنات في صلة.',
    'Risk signals':
        'مؤشرات المخاطر',
    'Fixed rules flag reused documents, prices far from import prices and unproven preferences; customs decides what to act on.':
        'تُظهر قواعد ثابتة المستندات المعاد استخدامها والأسعار البعيدة عن أسعار الاستيراد والمعاملات التفضيلية غير المثبتة؛ وتقرّر الجمارك ما تتخذه.',
    'Requirements by tariff code':
        'المتطلبات بحسب البند الجمركي',
    'For each line, the approvals, bans and duty rate, each with its legal source.':
        'لكل بند: الموافقات والمحظورات وفئة الرسم، ولكلٍّ منها سنده القانوني.',
    'Reports and dashboards':
        'تقارير ولوحات متابعة',
    "For customs, the agencies, ministries, banks and importers, from each shipment's data.":
        'للجمارك والجهات الرقابية والوزارات والبنوك والمستوردين، من بيانات كل شحنة.',
    'Decisions stay with people:':
        'القرار يبقى للإنسان:',
    'Sila checks and reports; customs, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.':
        'تفحص صلة وتُعِدّ التقارير؛ وتقرّر الجمارك والجهات الرقابية والبنوك في أنظمتها. وكل فحص يقوم على قاعدة وسندها القانوني، ويعطي النتيجة نفسها للمستندات نفسها.',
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
    'Clearing agent':
        'المخلّص الجمركي',
    'The declaration prepared from checked data, and the filing package for OFOQ':
        'البيان معدًّا من بيانات مفحوصة، وحزمة التقديم إلى أفق',
    'Customs desk':
        'مكتب الجمارك',
    'Customs Affairs':
        'شئون الجمارك',
    "Shipments before arrival ranked by risk; each post's monthly brief":
        'الشحنات قبل الوصول مرتّبة بحسب المخاطر؛ وموجز شهري لكل منفذ',
    'Inspection plan':
        'خطة المعاينة',
    'Health, Standards and Metrology':
        'الصحة، والمواصفات والمقاييس',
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
    "Sila works beside Bahrain's systems":
        'صلة تعمل إلى جانب أنظمة البحرين',
    'System':
        'النظام',
    'What it does':
        'ما يقوم به',
    'What Sila hands it':
        'ما تقدّمه له صلة',
    'Customs Affairs and OFOQ':
        'شئون الجمارك ونظام أفق',
    "The single window for declarations, risk, payment and the agencies' permits; clearing agents upload copies of the documents; OFOQ2 contracted to CrimsonLogic in 2021":
        'النافذة الواحدة للبيانات الجمركية والمخاطر والدفع وتصاريح الجهات الرقابية؛ يرفع المخلّصون نسخ المستندات؛ وأُبرم عقد أفق 2 مع CrimsonLogic في 2021',
    'The declaration prepared from checked data, with the documents from the parties that issued them; its data on the WCO Data Model, once customs agrees':
        'البيان معدًّا من بيانات مفحوصة، مع المستندات من الأطراف التي أصدرتها؛ وبياناته وفق نموذج بيانات منظمة الجمارك العالمية، متى وافقت الجمارك',
    'The GCC links':
        'روابط مجلس التعاون',
    'A data link between GCC customs administrations for declaration data; its first phase launched in January 2026':
        'ربط بين إدارات الجمارك الخليجية لتبادل بيانات البيانات الجمركية؛ أُطلقت مرحلته الأولى في يناير 2026',
    "The traders' source documents behind that data, for every origin and mode":
        'المستندات الأصلية للتجار وراء تلك البيانات، لكل منشأ ووسيلة نقل',
    'APM Terminals and the shipping agents':
        'APM Terminals والوكلاء الملاحيون',
    'Khalifa Bin Salman Port, 409,000 TEU in 2024, half of them imports; the agents file the manifest and issue the delivery order':
        'ميناء خليفة بن سلمان، 409,000 حاوية نمطية في 2024، نصفها واردات؛ ويقدّم الوكلاء بيان الحمولة ويصدرون إذن التسليم',
    'The bill of lading and delivery order of each shipment, checked against the file':
        'بوليصة الشحن وإذن التسليم لكل شحنة، مطابقين للملف',
    'Permits and releases of regulated goods in OFOQ; Standards and Metrology checks regulated products at the port':
        'تصاريح السلع الخاضعة للرقابة والإفراج عنها في أفق؛ وتفحص المواصفات والمقاييس المنتجات المنظّمة في الميناء',
    "The certificates in the shipment's set before arrival, checked against the goods":
        'الشهادات ضمن مستندات الشحنة قبل الوصول، مطابقةً للبضاعة',
    'Clearing agents':
        'المخلّصون الجمركيون',
    'Licensed by customs (Resolution 1 of 2020); each keys the declaration into OFOQ':
        'مرخّصون من الجمارك (القرار رقم (1) لسنة 2020)؛ ويُدخل كلٌّ منهم البيان في أفق',
    'Checked data to file from, with nothing keyed in from scans':
        'بيانات مفحوصة للتقديم منها، دون إدخال يدوي من نسخ ممسوحة',
    '29 retail banks; each examines credits and presents collections in its own system':
        '29 بنكًا للتجزئة؛ يفحص كلٌّ منها الاعتمادات المستندية ويقدّم مستندات التحصيل في نظامه',
    'The same checked set for examination or presentation':
        'مجموعة المستندات المفحوصة نفسها للفحص أو التقديم',
    "Sila's place":
        'موقع صلة',
    "Sila brings a shipment's documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.":
        'تجمع صلة مستندات الشحنة من أطراف الصفقة، وتفحصها قبل الوصول، وتقدّم لكل نظام ما يحتاج إليه. ويحتفظ كل نظام بعمله وقراراته.',
    'Source: Bahrain Customs Affairs (OFOQ, Decision No. 7 of 2018, Resolution No. 1 of 2020); Webb Fontaine; Bahrain Customs Affairs and CrimsonLogic (OFOQ2, 29 Nov 2021); GCC customs data link (Gulf News, Jan 2026); Ministry of Transportation and Telecommunications, container statistics (data.gov.bh, 2024); US Commercial Service, Bahrain import requirements; Central Bank of Bahrain (Zawya, Apr 2025).':
        'المصدر: شئون الجمارك (أفق، القرار رقم (7) لسنة 2018، القرار رقم (1) لسنة 2020)؛ Webb Fontaine؛ شئون الجمارك وCrimsonLogic (أفق 2، 29 نوفمبر 2021)؛ الربط الجمركي الخليجي (غلف نيوز، يناير 2026)؛ وزارة المواصلات والاتصالات، إحصاءات الحاويات (data.gov.bh، 2024)؛ الخدمة التجارية الأمريكية، متطلبات الاستيراد إلى البحرين؛ مصرف البحرين المركزي (زاوية، أبريل 2025).',
    'How Sila runs':
        'كيف تعمل صلة',
    "Bahrain's own rules":
        'قواعد البحرين',
    'Built to Decree-Law 54 of 2018 on electronic transactions; personal data under Law 30 of 2018.':
        'مبنية وفق المرسوم بقانون رقم (54) لسنة 2018 بشأن المعاملات الإلكترونية؛ والبيانات الشخصية وفق القانون رقم (30) لسنة 2018.',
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
    'OFOQ, the authorities, APM Terminals and the banks keep their systems; Sila hands them checked documents and data.':
        'تحتفظ أفق والجهات الرقابية وAPM Terminals والبنوك بأنظمتها؛ وتسلّمها صلة مستندات وبيانات مفحوصة.',
    'Fixed rules':
        'قواعد ثابتة',
    'Uploads are read into fields by OCR; every check is a fixed rule with its legal source, and the sender confirms anything uncertain.':
        'تُقرأ المستندات المرفوعة إلى حقول بالتعرّف الضوئي على الحروف؛ وكل فحص قاعدة ثابتة بسندها القانوني، ويؤكّد المرسل ما لم يُقرأ بثقة.',
    'Decisions stay with their owners':
        'القرار لأصحابه',
    "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body's reference.":
        'تقرر الجمارك والجهات الرقابية والبنوك في أنظمتها، وتسجّل صلة كل قرار برقمه المرجعي لدى الجهة صاحبته.',
    'Source: Decree-Law No. 54 of 2018 (electronic communications and transactions); Law No. 30 of 2018 (personal data protection).':
        'المصدر: المرسوم بقانون رقم (54) لسنة 2018 (الخطابات والمعاملات الإلكترونية)؛ القانون رقم (30) لسنة 2018 (حماية البيانات الشخصية).',
    'For the state':
        'للدولة',
    'More revenue, control before arrival and data for decisions':
        'إيرادات أكبر، ورقابة قبل الوصول، وبيانات لاتخاذ القرار',
    "The state's path and Sila's place in it":
        'مسار الدولة وموقع صلة فيه',
    'What customs, the banks and the agencies get':
        'ما تحصل عليه الجمارك والبنوك والجهات الرقابية',
    "Analytics for the state's decisions":
        'تحليلات لقرارات الدولة',
    'Revenue, planning and control':
        'الإيرادات والتخطيط والرقابة',
    "Sila continues the state's path to digital customs":
        'صلة تواصل مسار الدولة نحو الجمارك الرقمية',
    'When':
        'متى',
    'What is happening':
        'ما يجري',
    'What Sila builds for it':
        'ما تقدّمه صلة',
    'Bahrain ratifies the WTO Trade Facilitation Agreement, whose Art. 7.1 asks for pre-arrival processing':
        'البحرين تصادق على اتفاق تيسير التجارة لمنظمة التجارة العالمية، الذي تدعو مادته 7.1 إلى معالجة البيانات قبل الوصول',
    'For sea and air, the documents before arrival, on the WCO Data Model':
        'للنقل البحري والجوي: المستندات قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية',
    'Nov 2021':
        'نوفمبر 2021',
    'Customs contracts OFOQ2, with customs value and risk management modules':
        'الجمارك تبرم عقد أفق 2، بوحدات للقيمة الجمركية وإدارة المخاطر',
    'Files ranked by what the checks found, with value and origin checked':
        'ملفات مرتّبة بحسب نتائج الفحص، مع فحص القيمة والمنشأ',
    'Jan 2026':
        'يناير 2026',
    'The GCC customs data link starts, carrying declaration data between GCC customs administrations':
        'يبدأ الربط الجمركي الخليجي، لتبادل بيانات البيانات الجمركية بين إدارات الجمارك الخليجية',
    "What the link doesn't carry: the traders' source documents, for every origin and mode":
        'ما لا يحمله الربط: المستندات الأصلية للتجار، لكل منشأ ووسيلة نقل',
    'Jun 2026':
        'يونيو 2026',
    "Customs may accept electronic documents for clearance, sent by the goods' owner or its representative (Decision 63/2026)":
        'يجوز للجمارك قبول المستندات الإلكترونية للتخليص، يرسلها مالك البضاعة أو من يمثّله (القرار رقم (63) لسنة 2026)',
    'The same review, on documents checked against each other before arrival':
        'المراجعة نفسها، على مستندات تُطابَق بعضها ببعض قبل الوصول',
    'Today':
        'اليوم',
    'Documents reach customs as copies from the declarant; differences surface only at the declaration':
        'تصل المستندات إلى الجمارك نسخًا من المصرّح؛ ولا تظهر الفروق إلا عند البيان',
    'Each document comes from the party responsible for it and is checked before the goods arrive':
        'كل مستند يأتي من الطرف المسؤول عنه، ويُفحص قبل وصول البضاعة',
    'Source: WTO (Bahrain accepts the Trade Facilitation Agreement, 23 Sep 2016; Law No. 17 of 2016); Bahrain Customs Affairs (OFOQ2, 29 Nov 2021); GCC customs data link (Gulf News, Jan 2026); Ministerial Decision No. 63 of 2026 amending the executive regulations of the GCC Common Customs Law (Daily Tribune, Jun 2026).':
        'المصدر: منظمة التجارة العالمية (قبول البحرين لاتفاق تيسير التجارة، 23 سبتمبر 2016؛ القانون رقم (17) لسنة 2016)؛ شئون الجمارك (أفق 2، 29 نوفمبر 2021)؛ الربط الجمركي الخليجي (غلف نيوز، يناير 2026)؛ القرار الوزاري رقم (63) لسنة 2026 بتعديل اللائحة التنفيذية لقانون (نظام) الجمارك الموحد لدول مجلس التعاون (ديلي تريبيون، يونيو 2026).',
    'From checks after arrival to control before arrival':
        'من الفحص بعد الوصول إلى الرقابة قبل الوصول',
    'With Sila':
        'مع صلة',
    'Customs: customs value':
        'الجمارك: القيمة الجمركية',
    'Value checked on copies, after arrival':
        'القيمة تُفحص على نسخ، بعد الوصول',
    'About BD 112m of duty a year, and VAT, is assessed on copies of the documents; GCC imports enter duty free on certificates of origin presented as copies.':
        'تُقدَّر على نسخ المستندات رسوم جمركية بنحو 112 مليون دينار سنويًا، وضريبة القيمة المضافة؛ وتدخل الواردات الخليجية معفاةً بشهادات منشأ مقدَّمة نسخًا.',
    'Undervaluation seen before release':
        'تدني القيمة يظهر قبل الإفراج',
    'The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.':
        'تُطابَق الفاتورة بالعقد ومستند النقل وأسعار استيراد السلع نفسها، والبضاعة في البحر.',
    'Customs: release':
        'الجمارك: الإفراج',
    'Cargo data only on arrival':
        'بيانات الشحنة عند الوصول فقط',
    'Carriers file their cargo manifest on arrival; land imports may be pre-cleared, but on the same copies.':
        'تقدّم شركات النقل بيان الحمولة عند الوصول؛ ويجوز التخليص المسبق للواردات البرية، لكن على النسخ نفسها.',
    'Checked documents for pre-clearance':
        'مستندات مفحوصة للتخليص المسبق',
    'Documents come from the parties to the deal and are checked before arrival; the release decision stays with customs.':
        'تأتي المستندات من أطراف الصفقة وتُفحص قبل الوصول؛ ويبقى قرار الإفراج للجمارك.',
    'The banks':
        'البنوك',
    'Invoices nobody can trace':
        'فواتير لا يمكن تتبّعها',
    "Bahrain's 2018 FATF evaluation rated 8 of 11 outcomes only moderate; invoices nobody can trace are a known laundering channel.":
        'قيّم تقرير مجموعة العمل المالي عن البحرين في 2018 فاعلية 8 من 11 نتيجة بأنها متوسطة فقط؛ والفواتير التي لا يمكن تتبّعها قناة معروفة لغسل الأموال.',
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
    "OFOQ and the agencies' systems stay as they are; every decision stays with customs, the banks and the agencies.":
        'تبقى أنظمة أفق والجهات الرقابية كما هي؛ وكل قرار يبقى للجمارك والبنوك والجهات الرقابية.',
    'Source: GCC Common Customs Law Art. 30, 36, 39; Bahrain Customs Affairs, Decision No. 7 of 2018; customs duty: 2025–26 state budget; imports by country: iGA (Q1 2026); FATF–MENAFATF mutual evaluation of Bahrain (2018).':
        'المصدر: قانون (نظام) الجمارك الموحد لدول مجلس التعاون، المواد 30 و36 و39؛ شئون الجمارك، القرار رقم (7) لسنة 2018؛ الرسوم الجمركية: الميزانية العامة 2025–2026؛ الواردات بحسب البلد: هيئة المعلومات والحكومة الإلكترونية (الربع الأول 2026)؛ تقرير التقييم المتبادل للبحرين لدى مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2018).',
    'Customs and the agencies see each shipment in Sila and its risks in advance':
        'الجمارك والجهات الرقابية ترى كل شحنة في صلة ومخاطرها مسبقًا',
    'Customs: shipments ranked by risk':
        'الجمارك: الشحنات مرتّبة بحسب المخاطر',
    'A reused invoice, a duty-free claim that fails, weights that disagree':
        'فاتورة سبق استخدامها، وإعفاء مُطالَب به لا يثبت، وأوزان متعارضة',
    'Standards and Metrology: the inspection plan':
        'المواصفات والمقاييس: خطة المعاينة',
    'Port inspection set while the goods are at sea':
        'تحديد المعاينة في الميناء والبضاعة في البحر',
    'Imports before arrival':
        'الواردات قبل وصولها',
    'Ranked by risk, at each post':
        'مرتّبة بحسب المخاطر، في كل منفذ',
    'Value and origin':
        'القيمة والمنشأ',
    'The duty and VAT at stake on each shipment':
        'الرسوم والضريبة المعرّضة للخطر في كل شحنة',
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
    'For the head of each customs post':
        'لرئيس كل منفذ جمركي',
    'No change to OFOQ':
        'دون تغيير في أفق',
    "Decisions stay in customs' and the agencies' systems":
        'تبقى القرارات في أنظمة الجمارك والجهات الرقابية',
    'Source: The shipments shown are examples; the companies are invented.':
        'المصدر: الشحنات المعروضة أمثلة؛ وأسماء الشركات متخيَّلة.',
    'Duty shortfalls show before the goods are released':
        'نقص الرسوم يظهر قبل الإفراج عن البضاعة',
    'Undervalued invoice':
        'فاتورة بقيمة متدنية',
    'The invoice price is compared with import prices of the same goods; the gap is shown with the duty and VAT at stake.':
        'يُقارَن سعر الفاتورة بأسعار استيراد السلع نفسها؛ ويظهر الفرق مع الرسوم والضريبة المعرّضة للخطر.',
    'Unproven preference':
        'معاملة تفضيلية غير مُثبتة',
    'A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release.':
        'تظهر قبل الإفراج أي معاملة تفضيلية خليجية أو ضمن منطقة التجارة الحرة العربية الكبرى بلا شهادة منشأ صالحة.',
    'Reused documents':
        'مستندات سبق استخدامها',
    'An invoice or bill of lading already presented on another shipment shows at once.':
        'تظهر فورًا أي فاتورة أو بوليصة شحن قُدّمت من قبل على شحنة أخرى.',
    "Example: a shipment on the officer's desk":
        'مثال: شحنة على مكتب الموظف',
    'SF-26-0412':
        'SF-26-0412',
    'LED lighting · China → Khalifa Bin Salman Port':
        'إنارة LED · الصين ← ميناء خليفة بن سلمان',
    'Arrives in 9 days':
        'تصل بعد 9 أيام',
    "Well below Bahrain's import price":
        'أقل بكثير من سعر الاستيراد في البحرين',
    'BD 3,840 at stake':
        '3,840 دينارًا معرّضة للخطر',
    'The invoice prices these goods well below what Bahrain pays for the same product.':
        'تسعّر الفاتورة هذه السلع بأقل بكثير مما تدفعه البحرين للمنتج نفسه.',
    'Duty and VAT on the declared value':
        'الرسوم وضريبة القيمة المضافة على القيمة المصرّح بها',
    'BD 2,760':
        '2,760 دينارًا',
    "Duty and VAT at Bahrain's import price":
        'الرسوم والضريبة بسعر الاستيراد في البحرين',
    'BD 6,600':
        '6,600 دينار',
    'Query to the importer':
        'استفسار إلى المستورد',
    "Officer's decision":
        'قرار الموظف',
    'More duty collected':
        'تحصيل أكبر للرسوم',
    'Differences are found before release, not after it.':
        'تُكتشف الفروق قبل الإفراج، لا بعده.',
    'Fewer disputes':
        'خلافات أقل',
    'Each difference is raised with the importer before release, not in an audit afterwards.':
        'يُطرَح كل فرق على المستورد قبل الإفراج، لا في تدقيق لاحق.',
    'Customs decides':
        'القرار للجمارك',
    'The transaction value stays the basis of customs value (GCC Common Customs Law, WTO Valuation Agreement); the flag only points the officer to the shipment.':
        'تبقى قيمة الصفقة أساس القيمة الجمركية (نظام الجمارك الموحد لدول مجلس التعاون، واتفاقية التقييم الجمركي لمنظمة التجارة العالمية)، والمؤشر يلفت نظر الموظف إلى الشحنة فحسب.',
    "Source: Common Customs Law of the GCC States, Art. 15, 25–27 (customs value by the WTO Agreement on Customs Valuation); VAT on imports at 10% (Decree-Law No. 48 of 2018, as amended from 2022). The shipment is an example: BD 17,800 declared against BD 42,600 at Bahrain's import price, duty at 5%.":
        'المصدر: قانون (نظام) الجمارك الموحد لدول مجلس التعاون، المواد 15 و25–27 (القيمة الجمركية وفق اتفاق منظمة التجارة العالمية للتقييم الجمركي)؛ ضريبة القيمة المضافة على الواردات 10% (المرسوم بقانون رقم (48) لسنة 2018، بتعديله منذ 2022). الشحنة مثال: 17,800 دينار مصرّح بها مقابل 42,600 دينار بسعر الاستيراد في البحرين، والرسم 5%.',
    "Import analytics: from a deal's price to a measure's effect":
        'تحليلات الواردات: من سعر الصفقة إلى أثر التدبير التجاري',
    'Deal prices':
        'أسعار الصفقات',
    'Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.':
        'أسعار السوق لكل منتج ودولة من عقود فعلية؛ وتدني القيم المصرّح بها والإغراق وأثر الرسوم على الأسعار.',
    'Customs Affairs, Ministry of Industry and Commerce':
        'شئون الجمارك، وزارة الصناعة والتجارة',
    'Supply chains':
        'سلاسل الإمداد',
    'Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.':
        'بلد المنشأ وبلد الإرسال ومسار كل شحنة؛ والمرور عبر دول ثالثة والتهرب من الرسوم.',
    'Customs Affairs, Standards and Metrology':
        'شئون الجمارك، المواصفات والمقاييس',
    'Links between parties':
        'الروابط بين الأطراف',
    'Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.':
        'المستوردون والموردون والناقلون والبنوك عبر كل صفقاتهم؛ وشركات الواجهة والأنماط المتكررة.',
    'Customs Affairs, Ministry of Industry and Commerce, oversight bodies':
        'شئون الجمارك، وزارة الصناعة والتجارة، جهات الرقابة',
    'Forecasts':
        'التوقعات',
    'Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.':
        'الرسوم على الشحنات في البحر قبل أسابيع؛ والأحمال في الموانئ والمنافذ والمختبرات؛ وإمدادات الغذاء والسلع الحيوية الأخرى.',
    'Ministry of Finance and National Economy, Ministry of Health, Ports and Maritime Affairs':
        'وزارة المالية والاقتصاد الوطني، وزارة الصحة، شئون الموانئ والملاحة البحرية',
    'Modelling measures':
        'نمذجة التدابير',
    'How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.':
        'كيف يؤثر رسم أو اشتراط جديد في الكميات والأسعار والدول والإيرادات؛ وبعد نفاذه يظهر أثره على كل شحنة في صلة.',
    'Ministry of Finance and National Economy, iGA':
        'وزارة المالية والاقتصاد الوطني، هيئة المعلومات والحكومة الإلكترونية',
    'Payments for imports':
        'مدفوعات الواردات',
    'Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.':
        'العملات وشروط الدفع، والدفعات المقدمة التي لا تقابلها واردات، والمدفوعات عبر البنوك حسب المنتج والدولة.',
    'Central Bank of Bahrain':
        'مصرف البحرين المركزي',
    "Each deal's data":
        'بيانات كل صفقة',
    'The documents of each shipment in Sila, from the parties to the deal and checked before arrival.':
        'مستندات كل شحنة في صلة، من أطراف الصفقة، مفحوصة قبل الوصول.',
    'Fixed rules and statistics':
        'قواعد ثابتة وإحصاءات',
    "Price bands by product and origin, outliers and forecasts from the shipments' data; every figure shows how it was reached.":
        'نطاقات أسعار بحسب المنتج والمنشأ، والقيم الشاذة والتوقعات من بيانات الشحنات؛ وكل رقم يبيّن طريقة الوصول إليه.',
    'Access by mandate':
        'الوصول حسب الاختصاص',
    'Each body sees the data its mandate covers; decisions stay with that body.':
        'ترى كل جهة البيانات التي يشملها اختصاصها، والقرار يبقى لها.',
    'Pre-clearance for every mode needs reliable data':
        'التخليص المسبق لكل وسائل النقل يحتاج إلى بيانات موثوقة',
    "60 hours of document work per import, by the World Bank's last measure":
        '60 ساعة من العمل المستندي لكل عملية استيراد، بحسب آخر قياس للبنك الدولي',
    'The transport ministry joins IPCSA to support Bahrain as a regional logistics hub':
        'وزارة المواصلات تنضم إلى الرابطة الدولية لأنظمة مجتمع الموانئ دعمًا لمكانة البحرين مركزًا لوجستيًا إقليميًا',
    'Customs may accept electronic documents for clearance (Decision 63/2026)':
        'يجوز للجمارك قبول المستندات الإلكترونية للتخليص (القرار رقم (63) لسنة 2026)',
    'Clearance today':
        'التخليص اليوم',
    'Carriers file their cargo manifest on arrival and the clearing agent declares from copies of the documents; land imports may be pre-cleared, on the same copies.':
        'تقدّم شركات النقل بيان الحمولة عند الوصول، ويصرّح المخلّص الجمركي من نسخ المستندات؛ ويجوز التخليص المسبق للواردات البرية، على النسخ نفسها.',
    'Control after arrival':
        'رقابة بعد الوصول',
    'A wrong or missing certificate is fetched from abroad after arrival; storage and demurrage run meanwhile.':
        'تُستقدَم الشهادة الخاطئة أو الناقصة من الخارج بعد الوصول؛ وتستمر رسوم التخزين وغرامات التأخير في الأثناء.',
    'What pre-clearance still needs':
        'ما يحتاج إليه التخليص المسبق',
    'Documents checked against each other and the rules before arrival, sent by the parties to the deal. Customs may then extend pre-clearance to sea and air, as it pre-clears land imports today.':
        'مستندات مطابَقة بعضها ببعض وبالقواعد قبل الوصول، يرسلها أطراف الصفقة. وعندها يمكن للجمارك توسيع التخليص المسبق ليشمل النقل البحري والجوي، كما تفعل اليوم مع الواردات البرية.',
    'What Sila gives pre-clearance':
        'ما تقدّمه صلة للتخليص المسبق',
    'Documents from the parties, in one set':
        'مستندات من الأطراف، في مجموعة واحدة',
    'Value, origin, documents against each other':
        'القيمة والمنشأ ومطابقة المستندات بعضها ببعض',
    "Data for OFOQ's risk engine":
        'بيانات لمحرك المخاطر في أفق',
    "On the World Customs Organization's data model":
        'وفق نموذج بيانات منظمة الجمارك العالمية',
    'Government grade':
        'بمعايير حكومية',
    'Signed records under Decree-Law 54/2018, audit, Arabic first':
        'سجلات موقّعة وفق المرسوم بقانون رقم (54) لسنة 2018، وتدقيق، والعربية أولًا',
    'Source: World Bank, Doing Business 2020, Bahrain (2019 data); Ministry of Transportation and Telecommunications (IPCSA, 24 Apr 2025); Ministerial Decision No. 63 of 2026; Bahrain Customs Affairs: pre-clearance system; GCC Common Customs Law Art. 30, 39; WCO Data Model; Decree-Law No. 54 of 2018.':
        'المصدر: البنك الدولي، ممارسة أنشطة الأعمال 2020، البحرين (بيانات 2019)؛ وزارة المواصلات والاتصالات (الرابطة الدولية لأنظمة مجتمع الموانئ، 24 أبريل 2025)؛ القرار الوزاري رقم (63) لسنة 2026؛ شئون الجمارك: نظام التخليص المسبق؛ قانون (نظام) الجمارك الموحد لدول مجلس التعاون، المادتان 30 و39؛ نموذج بيانات منظمة الجمارك العالمية؛ المرسوم بقانون رقم (54) لسنة 2018.',
    'Other countries: faster release and more customs revenue':
        'تجارب دول أخرى: إفراج أسرع وإيرادات جمركية أعلى',
    'Egypt':
        'مصر',
    'Documents filed before loading, mandatory for sea freight since October 2021':
        'تسجيل المستندات قبل الشحن، إلزامي للشحن البحري منذ أكتوبر 2021',
    '16–29 → 3–9 days':
        '16–29 → 3–9 أيام',
    "Time to release, by the national single window's operator (WCO News 99)":
        'زمن الإفراج، بحسب مشغّل النافذة الوطنية الواحدة (مجلة منظمة الجمارك العالمية، العدد 99)',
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
    'up to BD 6.8m':
        'حتى 6.8 مليون دينار',
    "Trade cost savings, by TradeMark Africa's estimate":
        'وفورات في تكاليف التجارة، بتقدير تريدمارك أفريقيا',
    'In all three countries':
        'في الدول الثلاث',
    'the documents go to one window for every agency, and the release decision stays with customs.':
        'تُقدَّم المستندات إلى نافذة واحدة لكل الجهات، ويبقى قرار الإفراج للجمارك.',
    'Source: Egypt: WCO News 99 (2022), CargoX; Singapore: Singapore Customs, UNESCAP/UNNExT case study on TradeNet; Rwanda: ASYCUDA study, TradeMark Africa (USD 18m). Dollar amounts in dinars at BD 1 = USD 2.66.':
        'المصدر: مصر: مجلة منظمة الجمارك العالمية، العدد 99 (2022)، CargoX؛ سنغافورة: جمارك سنغافورة، ودراسة حالة الإسكاب وUNNExT عن TradeNet؛ رواندا: دراسة أسيكودا، وTradeMark Africa (18 مليون دولار). المبالغ بالدولار محوّلة إلى الدينار بسعر 1 دينار = 2.66 دولار.',
    'The state gains revenue, analytics and control over imports':
        'الدولة تكسب إيرادات وتحليلات ورقابة على الواردات',
    'Revenue':
        'الإيرادات',
    'more duty a year at the 13% rise Egypt reported, on about BD 112m; each 1% is BD 1.1m':
        'رسوم إضافية سنويًا بنسبة الزيادة التي أعلنتها مصر (13%)، على نحو 112 مليون دينار؛ وكل 1% يساوي 1.1 مليون دينار',
    'Shortfalls found before release, with the amount at stake':
        'كشف نقص الرسوم قبل الإفراج، مع المبلغ المعرّض للخطر',
    'Each deal':
        'كل صفقة',
    'its contract prices, countries, routes and parties; fixed rules find outliers, each with its reason':
        'أسعار عقودها وبلدانها ومساراتها وأطرافها؛ وتكشف القواعد الثابتة القيم الشاذة، ولكلٍّ سببه',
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
        'قبل الإفراج',
    'value and origin checked while the goods are at sea, not on copies after they land':
        'فحص القيمة والمنشأ والبضاعة في البحر، لا على نسخ بعد وصولها',
    'Control before release without slowing it':
        'رقابة قبل الإفراج دون إبطائه',
    'Trade':
        'التجارة',
    '34th of 139':
        'المرتبة 34 من 139',
    "Bahrain in the World Bank's logistics index 2023: joint second in the GCC with Qatar, and its most improved":
        'البحرين في مؤشر الأداء اللوجستي للبنك الدولي 2023: الثانية خليجيًا مناصفةً مع قطر، والأكثر تحسّنًا',
    'Faster release without weaker control':
        'إفراج أسرع دون إضعاف الرقابة',
    'Trust':
        'الثقة',
    '8 of 11':
        '8 من 11',
    "FATF outcomes rated only moderate in Bahrain's 2018 evaluation; Sila gives each importer a verified record":
        'نتيجة قُيّمت فاعليتها بأنها متوسطة فقط في تقييم البحرين 2018 لدى مجموعة العمل المالي؛ وتمنح صلة كل مستورد سجلًا موثّقًا',
    'Verified records for every party':
        'سجلات موثّقة لكل طرف',
    'Decisions stay with the state:':
        'القرار للدولة:',
    'customs, the Central Bank of Bahrain, the agencies and the government decide in their own systems; Sila records each decision with its reference.':
        'الجمارك ومصرف البحرين المركزي والجهات الرقابية والحكومة تقرّر في أنظمتها؛ وتسجّل صلة كل قرار مع مرجعه.',
    'Source: Customs duty: 2025–26 state budget; Egypt: WCO News 99 (2022); World Bank, Logistics Performance Index 2023 (GCC-Stat Weekly 241); FATF–MENAFATF mutual evaluation of Bahrain (2018).':
        'المصدر: الرسوم الجمركية: الميزانية العامة 2025–2026؛ مصر: مجلة منظمة الجمارك العالمية، العدد 99 (2022)؛ البنك الدولي، مؤشر الأداء اللوجستي 2023 (المركز الإحصائي الخليجي، النشرة الأسبوعية 241)؛ تقرير التقييم المتبادل للبحرين لدى مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2018).',
    'For importers and clearing agents':
        'للمستوردين والمخلّصين الجمركيين',
    'Fast release, lower costs, no retyping and documents that customs and banks trust':
        'إفراج سريع، وتكاليف أقل، ولا إعادة إدخال، ومستندات تثق بها الجمارك والبنوك',
    'What importers get':
        'ما يحصل عليه المستوردون',
    'What clearing agents get':
        'ما يحصل عليه المخلّصون الجمركيون',
    'A unified environment for every party to the deal':
        'بيئة موحّدة لكل أطراف الصفقة',
    'Errors found before the goods arrive':
        'كشف الأخطاء قبل وصول البضاعة',
    'Records everyone can rely on':
        'سجلات يعتمد عليها الجميع',
    'Weeks at sea become working time':
        'أسابيع البحر تصبح وقت عمل',
    'Importers get fast release, lower costs and certainty':
        'المستوردون يحصلون على إفراج سريع وتكاليف أقل ويقين',
    'Fast release':
        'إفراج سريع',
    "of document work per import today, by the World Bank's last measure; in Sila the documents and approvals are complete before arrival":
        'من العمل المستندي لكل عملية استيراد اليوم، بحسب آخر قياس للبنك الدولي؛ وفي صلة تكتمل المستندات والموافقات قبل الوصول',
    'Less storage and demurrage at the port':
        'رسوم أرضيات وغرامات تأخير أقل في الميناء',
    'Filing cost':
        'كلفة تقديم البيان',
    "a declaration, at today's published clearance fee; the data is already checked, nothing is keyed in":
        'عن البيان الجمركي، بالرسم المعلن للتخليص اليوم؛ والبيانات مفحوصة سلفًا، لا يُدخَل شيء يدويًا',
    'The same fee, with the work done before arrival':
        'الرسم نفسه، والعمل منجز قبل الوصول',
    'Fewer amendments':
        'تعديلات أقل',
    'First time':
        'من المرة الأولى',
    'codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes':
        'البنود والقيم والمنشأ والكميات مطابَقة للمستندات الأصلية قبل التقديم: تعديلات واستردادات وخلافات أقل',
    'Fewer disputes and fines after release':
        'خلافات وغرامات أقل بعد الإفراج',
    'Analytics before the deal':
        'تحليلات قبل الصفقة',
    'requirements for the goods, the approvals to get and the rate of duty, and the supplier checked against registers and sanctions lists':
        'متطلبات السلع والموافقات اللازمة وفئة الرسم، وفحص المورّد في السجلات وقوائم العقوبات',
    'Supplier and price chosen on data':
        'اختيار المورّد والسعر بناءً على البيانات',
    'One set':
        'مجموعة واحدة',
    'the bank works from the same checked documents under a credit or a collection; nothing is sent again':
        'يعمل البنك على المستندات المفحوصة نفسها في الاعتماد أو التحصيل، ولا يُرسل شيء مرة أخرى',
    'Faster settlement of the deal':
        'تسوية أسرع للصفقة',
    'Approvals':
        'الموافقات',
    'the health and standards certificates are in the file before departure; today a missing one is found at the port':
        'الشهادات الصحية وشهادات المواصفات في الملف قبل المغادرة؛ واليوم يُكتشف نقص إحداها في الميناء',
    'No goods waiting in port for a document':
        'لا بضاعة تنتظر في الميناء بسبب مستند',
    'What Sila charges:':
        'ما تتقاضاه صلة:',
    "0.2% of each shipment's value, from BD 5 to BD 30, paid by the importer from 2027, and BD 20 for a declaration Sila files.":
        '0.2% من قيمة كل شحنة، من 5 إلى 30 دينارًا، يدفعها المستورد بدءًا من 2027، و20 دينارًا عن البيان الذي تقدّمه صلة.',
    'Source: World Bank, Doing Business 2020, Bahrain (2019 data); clearance fee: DHL Express Bahrain; Bahrain Customs Affairs, restricted imports.':
        'المصدر: البنك الدولي، ممارسة أنشطة الأعمال 2020، البحرين (بيانات 2019)؛ رسم التخليص: DHL إكسبريس البحرين؛ شئون الجمارك، السلع المقيّدة.',
    'Clearing agents stop chasing, retyping and correcting':
        'المخلّصون الجمركيون يتوقفون عن الملاحقة وإعادة الإدخال والتصحيح',
    'The clearing agent chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.':
        'يلاحق المخلّص الجمركي المورّد ووكيل الشحن والوكيل الملاحي للحصول على المستندات، عبر واتساب والبريد الإلكتروني.',
    'The declaration is retyped into OFOQ from scans and photos.':
        'يُعاد إدخال البيان في أفق من نسخ ممسوحة وصور.',
    'Errors show up after filing, as requests from customs and the agencies.':
        'تظهر الأخطاء بعد التقديم، في صورة طلبات من الجمارك والجهات الرقابية.',
    "Each client's papers sit across inboxes, chats and folders.":
        'أوراق كل عميل موزعة بين صناديق البريد والمحادثات والمجلدات.',
    'Each party sends its own documents into the file. Sila asks them, and chases whoever is late.':
        'يرسل كل طرف مستنداته إلى الملف، وتطلبها صلة منهم وتتابع من يتأخر.',
    "The declaration's values come ready to copy, from documents their senders confirmed.":
        'تأتي قيم البيان جاهزة للنسخ، من مستندات أكّدها مرسلوها.',
    'Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the clearing agent declares.':
        'يُفحص كل مستند لحظة وصوله. وما كان خطأً يعود إلى مرسله قبل أن يقدّم المخلّص البيان.',
    "Every client's files, papers and messages on one desk, for the whole team.":
        'ملفات كل العملاء وأوراقهم ورسائلهم على مكتب واحد، لفريق العمل كله.',
    'Free for clearing agents, for every client and every file.':
        'مجانية للمخلّصين الجمركيين، لكل عميل ولكل ملف.',
    'The clearing agent files in OFOQ as today, and customs decides there.':
        'يقدّم المخلّص البيان في أفق كما اليوم، وتقرّر الجمارك هناك.',
    'Every party to the deal works in a unified environment':
        'كل أطراف الصفقة تعمل في بيئة موحّدة',
    'Sent once, by its source':
        'يُرسَل مرة واحدة، من مصدره',
    'Supplier abroad':
        'المورّد في الخارج',
    'Invoice, packing list, certificate of origin from its chamber':
        'الفاتورة وقائمة التعبئة وشهادة المنشأ من غرفته التجارية',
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
    "Order, tariff codes, its approvals, its clearing agent's appointment":
        'الطلبية والبنود الجمركية وموافقاته وتعيين مخلّصه الجمركي',
    'Used by every party that needs it':
        'يستخدمه كل طرف يحتاج إليه',
    'Prepares the declaration from checked documents before arrival':
        'يُعدّ البيان من مستندات مفحوصة قبل الوصول',
    'Customs':
        'الجمارك',
    'Sees the shipment and its risk signs before arrival; decides in OFOQ':
        'ترى الشحنة ومؤشرات مخاطرها قبل الوصول؛ وتقرّر في أفق',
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
    'By sea, air and land, from any country.':
        'بحرًا وجوًا وبرًا، من أي بلد.',
    'Any terms of payment':
        'أي شروط دفع',
    'Advance, open account, collection, credit; the bank joins when it is part of the deal.':
        'الدفع المقدم والحساب المفتوح والتحصيل والاعتماد؛ وينضم البنك حين يكون طرفًا في الصفقة.',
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
    'Tariff code, duty rate, bans and approvals for each line':
        'البند الجمركي وفئة الرسم والمحظورات والموافقات لكل بند',
    'Country of origin and the right to a GCC or Greater Arab Free Trade Area preference':
        'بلد المنشأ، والأحقية في المعاملة التفضيلية الخليجية أو ضمن منطقة التجارة الحرة العربية الكبرى',
    'Price against import prices of the same goods':
        'السعر مقابل أسعار استيراد السلع نفسها',
    'Reuse and screening':
        'إعادة الاستخدام والتدقيق في القوائم',
    'An invoice or bill of lading already used on another shipment':
        'فاتورة أو بوليصة شحن استُخدمت من قبل في شحنة أخرى',
    'The export declaration of the country of dispatch against the invoice':
        'بيان التصدير في بلد الإرسال مقابل الفاتورة',
    'Parties to the deal against sanctions lists':
        'أطراف الصفقة مقابل قوائم العقوبات',
    'Each upload read into data':
        'كل مستند مرفوع يُقرأ إلى بيانات',
    "OCR turns the documents into fields and the rules find what doesn't match; the sender confirms anything uncertain.":
        'يحوّل التعرّف الضوئي على الحروف المستندات إلى حقول، وتكشف القواعد ما لا يتطابق؛ ويؤكّد المرسل ما لم يُقرأ بثقة.',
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
    "Source: The rules: the GCC Common Customs Tariff as Bahrain applies it, Bahrain's import approvals, and the GCC and GAFTA rules of origin.":
        'المصدر: القواعد: التعرفة الجمركية الموحدة لدول مجلس التعاون كما تطبّقها البحرين، وموافقات الاستيراد في البحرين، وقواعد المنشأ الخليجية وقواعد منطقة التجارة الحرة العربية الكبرى.',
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
    'The record shows who signed what, and when; electronic signatures as Decree-Law 54 of 2018 on electronic transactions provides.':
        'يبيّن السجل من وقّع ماذا ومتى؛ والتوقيعات الإلكترونية كما ينص عليها المرسوم بقانون رقم (54) لسنة 2018 بشأن المعاملات الإلكترونية.',
    'For every party':
        'لكل طرف',
    'Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.':
        'تُفحص الأطراف المقابلة في قوائم العقوبات كلما تغيّرت قائمة، ويُوثَّق المستورد قبل أن يبدأ.',
    'No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.':
        'لا يمكن تعديل أي سجل أو حذفه دون أن يُكشف ذلك: فكل سجل مربوط بما قبله، والختم في سلسلة كتل عامة يحمي السجلات حتى من صلة نفسها. ويبقى الدليل قائمًا بعد أي نظام.',
    'Source: Decree-Law No. 54 of 2018 on electronic communications and transactions.':
        'المصدر: المرسوم بقانون رقم (54) لسنة 2018 بشأن الخطابات والمعاملات الإلكترونية.',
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
    'Customs sees the shipment':
        'الجمارك ترى الشحنة',
    'Documents, checks and risk signs; decisions in OFOQ.':
        'المستندات والفحوص ومؤشرات المخاطر؛ والقرارات في أفق.',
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
    'The clearing agent prepares it from checked documents, with no keying, and files it as the goods arrive.':
        'يُعِدّه المخلّص الجمركي من مستندات مفحوصة، دون إدخال يدوي، ويقدّمه مع وصول البضاعة.',
    'Every requirement is met before arrival, so customs can clear with the goods, not the paperwork; the decision stays with customs.':
        'تُستوفى كل المتطلبات قبل الوصول، فيمكن للجمارك الإفراج مع وصول البضاعة لا مع اكتمال الأوراق؛ ويبقى القرار للجمارك.',
    "In Egypt a shipment whose documents were filed before loading can take the green lane with immediate release. Time to release fell from 16–29 days to 3–9, the national single window's operator reported in WCO News.":
        'في مصر، يمكن للشحنة المسجّلة مستنداتها قبل الشحن أن تمر عبر المسار الأخضر بإفراج فوري. وانخفض زمن الإفراج من 16–29 يومًا إلى 3–9 أيام، بحسب ما أعلنه مشغّل النافذة الوطنية الواحدة في مجلة منظمة الجمارك العالمية.',
    'Source: Egypt: CargoX, advance cargo information; WCO News 99 (2022).':
        'المصدر: مصر: CargoX، المعلومات المسبقة عن الشحنات؛ مجلة منظمة الجمارك العالمية، العدد 99 (2022).',
    'Economics':
        'الاقتصاديات',
    'What Sila charges and what it earns':
        'ما تتقاضاه صلة وما تحققه من إيرادات',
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
        'التسجيل قبل الشحن',
    'Mandatory for sea freight':
        'إلزامي للشحن البحري',
    'BD 11.7–13.2':
        '11.7–13.2 دينار',
    "CargoX's share of each filing":
        'حصة CargoX من كل تسجيل',
    'About USD 31–35':
        'نحو 31–35 دولارًا',
    'Days to release':
        'زمن الإفراج بالأيام',
    'Customs revenue +13%':
        'الإيرادات الجمركية +13%',
    'Egypt and Bahrain: the scale':
        'مصر والبحرين: الحجم',
    'Egypt, sea freight: filings a year':
        'مصر، الشحن البحري: تسجيلات سنويًا',
    '≈ 600k':
        '≈ 600 ألف',
    'Bahrain, sea freight: import files a year':
        'البحرين، الشحن البحري: ملفات استيراد سنويًا',
    '≈ 95k':
        '≈ 95 ألف',
    "By sea, Bahrain has about a sixth of Egypt's filings.":
        'بحرًا، لدى البحرين نحو سدس تسجيلات مصر.',
    'What the price rests on':
        'على ماذا يقوم السعر',
    'Egypt made filing before loading mandatory; CargoX became the channel into its national single window.':
        'جعلت مصر التسجيل قبل الشحن إلزاميًا؛ وأصبحت CargoX القناة إلى نافذتها الوطنية الواحدة.',
    "Sila's fee follows the shipment: 0.2% of its value, from BD 5 to BD 30, about BD 13.5 on average, paid by the importer.":
        'رسم صلة يتبع الشحنة: 0.2% من قيمتها، من 5 إلى 30 دينارًا، بمتوسط نحو 13.5 دينار، يدفعه المستورد.',
    "Source: CargoX, advance cargo information and price list; WCO News 99 (2022); Egypt's sea filings: about 2.5 million release certificates under advance cargo information since late 2021 (Minister of Finance, Dec 2025); Bahrain's sea import files: estimate from 202,292 import TEU at Khalifa Bin Salman Port (2024), with cars and general cargo. Dollar amounts in dinars at BD 1 = USD 2.66.":
        'المصدر: CargoX، المعلومات المسبقة عن الشحنات وقائمة الأسعار؛ مجلة منظمة الجمارك العالمية، العدد 99 (2022)؛ تسجيلات مصر البحرية: نحو 2.5 مليون شهادة إفراج ضمن منظومة التسجيل المسبق للشحنات منذ أواخر 2021 (وزير المالية، ديسمبر 2025)؛ ملفات الاستيراد البحرية في البحرين: تقدير من 202,292 حاوية نمطية واردة في ميناء خليفة بن سلمان (2024)، مع السيارات والبضائع العامة. المبالغ بالدولار محوّلة إلى الدينار بسعر 1 دينار = 2.66 دولار.',
    'Two revenue streams: the filing fee and the declarations':
        'مصدران للإيرادات: رسم التقديم والبيانات الجمركية',
    'Filing fee':
        'رسم التقديم',
    "of the shipment's value, from BD 5 to BD 30":
        'من قيمة الشحنة، من 5 إلى 30 دينارًا',
    'Paid by the importer on every import, from 2027, when Sila becomes the mandatory pre-arrival system.':
        'يدفعه المستورد عن كل شحنة واردة، بدءًا من 2027، حين تصبح صلة النظام الإلزامي لما قبل الوصول.',
    'BD 5.30m in 2035':
        '5.30 مليون دينار في 2035',
    'Declarations':
        'البيانات الجمركية',
    'a declaration':
        'للبيان',
    'Filed by Sila as a licensed clearing agent: half of import declarations from 2028.':
        'تقدّمها صلة بصفتها مخلّصًا جمركيًا مرخّصًا: نصف بيانات الاستيراد بدءًا من 2028.',
    'BD 3.94m in 2035':
        '3.94 مليون دينار في 2035',
    'Free:':
        'مجانًا:',
    "joining, the clearing agent's desk, the desks of customs and the agencies, the delivery order and the electronic bill of lading.":
        'الانضمام، ومكتب المخلّص الجمركي، ومكاتب الجمارك والجهات الرقابية، وإذن التسليم، وبوليصة الشحن الإلكترونية.',
    'Source: Egypt: CargoX price list; clearance fee: DHL Express Bahrain; import files: estimate from the 2024 volumes. Dollar amounts in dinars at BD 1 = USD 2.66.':
        'المصدر: مصر: قائمة أسعار CargoX؛ رسم التخليص: DHL إكسبريس البحرين؛ ملفات الاستيراد: تقدير من أحجام 2024. المبالغ بالدولار محوّلة إلى الدينار بسعر 1 دينار = 2.66 دولار.',
    'Revenue grows from BD 4.2m in 2027 to BD 9.2m in 2035':
        'تنمو الإيرادات من 4.2 مليون دينار في 2027 إلى 9.2 مليون دينار في 2035',
    'BD 4.2m':
        '4.2 مليون دينار',
    'Revenue in 2027':
        'الإيرادات في 2027',
    "The mandate's first year":
        'السنة الأولى للإلزام',
    'BD 8.0m':
        '8.0 مليون دينار',
    'Revenue in 2030':
        'الإيرادات في 2030',
    'Filing fees and declarations':
        'رسوم التقديم والبيانات الجمركية',
    'Revenue in 2035':
        'الإيرادات في 2035',
    'Growing with imports':
        'تنمو مع الواردات',
    'BD 71.0m':
        '71.0 مليون دينار',
    'Before costs':
        'قبل التكاليف',
    'Revenue, BD m a year':
        'الإيرادات، مليون دينار سنويًا',
    'Source: Import files: estimate from the 2024 volumes (containers, air cargo, trucks); average filing fee about BD 13.5, estimated from the average shipment (about BD 18,400) and a typical spread of shipment values; volume +3% a year. Nominal; BD 1 = USD 2.66.':
        'المصدر: ملفات الاستيراد: تقدير من أحجام 2024 (الحاويات والشحن الجوي والشاحنات)؛ متوسط رسم التقديم نحو 13.5 دينار، مقدَّرًا من متوسط الشحنة (نحو 18,400 دينار) وتوزّع معتاد لقيم الشحنات؛ والحجم +3% سنويًا. بالأسعار الاسمية؛ 1 دينار = 2.66 دولار.',
}


def text(core):
    """the Arabic of one text node, or None"""
    return TEXT.get(core)


def bidi(s):
    """set for right to left (plan_ar.bidi, with dinars): arrows point the way the line reads; a text that opens with a
    figure gets the Arabic letter mark first, so its figures order as Arabic orders them; an amount never breaks from its
    unit"""
    s = s.replace("→", "←")
    if re.match(r"[^A-Za-z؀-ۿ]*\d", s):
        s = "\u061c" + s
    unit = (r"(?:مليون|ملايين|مليار|مليارات|ألف|دينار|دينارًا|دولار|دولارًا|حاوية|حاويات|شحنة|شحنات|بيان|يومًا|أيام|ساعة|"
            r"ساعات|دقائق|جهة|أطنان|طن|شاحنة|بنكًا|نتيجة)")
    s = re.sub(r"(?<=\d) (?=" + unit + ")", "\u00a0", s)
    return re.sub(r"(?:(?<=مليون)|(?<=ملايين)|(?<=مليار)|(?<=ألف)) (?=دينار|دولار)", "\u00a0", s)
