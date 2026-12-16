"""Sila for Qatar in Arabic: every text of build_plan_qa.py, as DECK_LANG=ar builds it (plan-qa-ar.html).

Each key is a text exactly as the English deck renders it; build_plan_qa.py stops on any text it cannot find here. The
wording follows the Kuwaiti Arabic deck (المخلّص, سند الشحن, الأعمال المستندية, رسوم التأخير, مدة الإفراج) with Qatar's own
names: الهيئة العامة للجمارك, النديب, موانئ قطر, ميناء حمد, مصرف قطر المركزي; amounts in ر.ق.
"""
import re

TITLE = "صلة لدولة قطر: المنتج واقتصادياته"

TEXT = {
    '11 days → 34 hours':
        '11 يومًا → 34 ساعة',
    '16–29 → 3–9 days':
        '16–29 يومًا → 3–9 أيام',
    '26 agencies, 30 ports':
        '26 جهة و30 ميناءً',
    '2–4 days → minutes':
        '2–4 أيام → دقائق',
    '34th of 139':
        'المرتبة 34 من 139',
    'A GCC or Greater Arab Free Trade Area preference without a valid certificate of origin shows before release.':
        'التفضيل الخليجي أو ضمن منطقة التجارة الحرة العربية الكبرى بلا شهادة منشأ صالحة يظهر قبل الإفراج.',
    "A bank's fee per discrepant presentation under a credit, while the supplier's payment waits":
        'رسم البنك عن كل تقديم مستندات غير مطابق في الاعتماد المستندي، فيما ينتظر المورّد دفعته',
    "A carrier's demurrage per box per day once its free days end; a missing certificate leaves the goods in port, at the importer's cost":
        'رسوم تأخير عن الحاوية الواحدة يوميًا بعد انتهاء الأيام المجانية لدى الناقل؛ والشهادة الناقصة تُبقي البضاعة في الميناء على نفقة المستورد',
    'A certificate not in the file is sent by the supplier before arrival.':
        'الشهادة غير الموجودة في الملف يرسلها المورّد قبل الوصول.',
    'A difference in weight, price or tariff code surfaces at customs, when fixing it costs the most.':
        'لا يظهر الاختلاف في الوزن أو السعر أو البند الجمركي إلا لدى الجمارك، حين يكون إصلاحه أعلى كلفة.',
    'A document asked of the party that issues it, by a link':
        'مستند يُطلب من الجهة التي تصدره، عبر رابط',
    'A missing certificate is requested from abroad while the goods wait.':
        'تُطلب الشهادة الناقصة من الخارج والبضاعة تنتظر.',
    'A monthly brief':
        'تقرير شهري',
    'A reused invoice, a duty-free claim that fails, weights that disagree':
        'فاتورة مستخدمة سابقًا، ومطالبة بالإعفاء لا تثبت، وأوزان لا تتطابق',
    'A unified digital environment for foreign trade, for business and the state, built on checked data':
        'بيئة رقمية موحّدة للتجارة الخارجية، لقطاع الأعمال والدولة، قائمة على بيانات مفحوصة',
    'A unified environment':
        'بيئة موحّدة',
    'A unified environment for every party to the deal':
        'بيئة موحّدة لكل أطراف الصفقة',
    'A wrong or missing certificate is fetched from abroad after arrival; storage and demurrage run meanwhile.':
        'تُطلب الشهادة الخاطئة أو الناقصة من الخارج بعد الوصول، وتتراكم في الأثناء رسوم التخزين ورسوم التأخير.',
    'About USD 31–35':
        'نحو 31–35 دولارًا',
    'Access by mandate':
        'الوصول بحسب الاختصاص',
    'Advance, open account, collection, credit; the bank joins when it is part of the deal.':
        'دفع مقدّم أو حساب مفتوح أو تحصيل مستندي أو اعتماد مستندي؛ وينضم البنك حين يكون طرفًا في الصفقة.',
    'After arrival':
        'بعد الوصول',
    'Amount, dates and documents against the terms of the credit':
        'المبلغ والتواريخ والمستندات مقابل شروط الاعتماد',
    'An authority first sees a shipment when its declaration reaches it; inspection at the port, samples to the lab, and the goods wait.':
        'لا ترى الجهة الرقابية الشحنة إلا حين يصلها بيانها، فتجري المعاينة في الميناء وتُرسل العيّنات إلى المختبر، والبضاعة تنتظر.',
    'An electronic single window since 2012':
        'نافذة إلكترونية واحدة منذ 2012',
    'An invoice or bill of lading already presented on another shipment shows at once.':
        'تظهر فورًا الفاتورة أو سند الشحن المقدَّم سابقًا لشحنة أخرى.',
    'An invoice or bill of lading already used on another shipment':
        'فاتورة أو سند شحن استُخدم سابقًا لشحنة أخرى',
    'Analytics':
        'التحليلات',
    'Analytics before the deal':
        'تحليلات قبل الصفقة',
    "Analytics for the state's decisions":
        'تحليلات لقرارات الدولة',
    'Analytics on checked data':
        'تحليلات على بيانات مفحوصة',
    'Any mode, any country':
        'أي وسيلة نقل، أي بلد',
    'Any party':
        'أي طرف',
    'Any terms of payment':
        'أي شروط دفع',
    'Approvals':
        'الموافقات',
    'Approvals chased at the port':
        'ملاحقة الموافقات في الميناء',
    'Arabic first':
        'العربية أولًا',
    'Arrival':
        'الوصول',
    'Arrives in 9 days':
        'تصل بعد 9 أيام',
    'At sea':
        'في البحر',
    'At sea, for weeks':
        'في البحر، لأسابيع',
    'At sea: every party is already at work':
        'في البحر: كل الأطراف تعمل بالفعل',
    'Bank':
        'البنك',
    'Bank set':
        'مجموعة مستندات البنك',
    'Banks':
        'البنوك',
    'Banks and payments':
        'البنوك والمدفوعات',
    'Bans, restrictions and approvals for each tariff code are known before shipment.':
        'تُعرف المحظورات والقيود والموافقات لكل بند جمركي قبل الشحن.',
    'Before arrival':
        'قبل الوصول',
    'Before costs':
        'قبل التكاليف، بالقيمة الاسمية',
    'Before release':
        'قبل الإفراج',
    'Before shipment':
        'قبل الشحن',
    'Bill of lading, air waybill or CMR; the delivery order':
        'سند الشحن أو وثيقة الشحن الجوي أو سند النقل البري؛ وإذن التسليم',
    "By a document's number or the copy received: who sent it, and whether it has changed since.":
        'برقم المستند أو بالنسخة المستلمة: من أرسله، وهل تغيّر منذ ذلك الحين.',
    'By anyone, by number or copy':
        'لأي جهة، بالرقم أو بالنسخة',
    'By its issuer':
        'من جهة إصداره',
    'By its number or the copy received':
        'برقمه أو بالنسخة المستلمة',
    'By sea, air and land, from any country.':
        'بحرًا وجوًا وبرًا، ومن أي بلد.',
    "CargoX's share of each filing":
        'حصة CargoX من كل تقديم',
    'Carrier or forwarder':
        'الناقل أو وكيل الشحن',
    'Carrier, banks, importer':
        'الناقل والبنوك والمستورد',
    'Chained':
        'التسلسل',
    'Changes to the law and the tariff are tracked every week and become a new version of the rule.':
        'تُتابَع تعديلات القانون والتعرفة أسبوعيًا، وتصبح إصدارًا جديدًا من القاعدة.',
    'Checked before arrival':
        'مفحوصة قبل الوصول',
    'Checked data to file from, with nothing keyed in from scans':
        'بيانات مفحوصة يُعدّ منها البيان، دون إدخال يدوي من نسخ ممسوحة',
    'Checked documents for pre-clearance':
        'مستندات مفحوصة للتخليص المسبق',
    'Clearance today':
        'التخليص اليوم',
    'Clearing agent':
        'المخلّص الجمركي',
    'Clearing agents':
        'المخلّصون الجمركيون',
    'Clearing agents stop chasing, retyping and correcting':
        'المخلّصون يتوقفون عن الملاحقة وإعادة الإدخال والتصحيح',
    'Control':
        'الرقابة',
    'Control after arrival':
        'الرقابة بعد الوصول',
    'Control after arrival: duty at risk for the budget, costs for business':
        'الرقابة بعد الوصول: إيرادات مهدَّدة بالضياع على الميزانية، وتكاليف على قطاع الأعمال',
    'Control before release without slowing it':
        'رقابة قبل الإفراج دون إبطائه',
    'Control planned':
        'رقابة مخطّطة',
    'Control planned before arrival':
        'رقابة مخطّطة قبل الوصول',
    'Counterparties screened against sanctions lists whenever a list changes; the importer is verified before it starts.':
        'تُفحص الأطراف المقابلة مقابل قوائم العقوبات كلما تغيّرت قائمة؛ ويُتحقق من المستورد قبل أن يبدأ.',
    'Country of origin and the right to a GCC or Greater Arab Free Trade Area preference':
        'بلد المنشأ والحق في التفضيل الخليجي أو ضمن منطقة التجارة الحرة العربية الكبرى',
    'Country of origin, country of dispatch and route of each shipment; transshipment through third countries and duty evasion.':
        'بلد المنشأ وبلد الشحن ومسار كل شحنة؛ وإعادة الشحن عبر دول ثالثة والتهرب من الرسوم.',
    'Currencies and terms of payment, advances with no import behind them, payments through banks by product and country.':
        'العملات وشروط الدفع، والدفعات المقدّمة التي لا يقابلها استيراد، والمدفوعات عبر البنوك حسب السلعة والبلد.',
    'Customs':
        'الجمارك',
    'Customs and the agencies see each shipment in Sila and its risks in advance':
        'ترى الجمارك والجهات الرقابية كل شحنة في صلة ومخاطرها مسبقًا',
    'Customs decides':
        'الجمارك تقرر',
    'Customs desk':
        'مكتب الجمارك',
    "Customs receives copies, not the issuers' documents":
        'تتسلّم الجمارك نسخًا، لا المستندات من الجهات التي أصدرتها',
    'Customs revenue +13%':
        'الإيرادات الجمركية +13%',
    'Customs revenue, by the same operator':
        'الإيرادات الجمركية، وفق المشغّل نفسه',
    'Customs sees the shipment':
        'الجمارك ترى الشحنة',
    "Customs, banks and courts can rely on Sila's records":
        'الجمارك والبنوك والمحاكم يمكنها الاعتماد على سجلات صلة',
    'Customs, banks, courts':
        'الجمارك، البنوك، المحاكم',
    "Customs, the agencies and the banks decide in their own systems; Sila records each decision with that body's reference.":
        'تقرّر الجمارك والجهات الرقابية والبنوك في أنظمتها؛ وتسجّل صلة كل قرار بمرجع الجهة التي أصدرته.',
    'Customs: customs value':
        'الجمارك: القيمة الجمركية',
    'Customs: release':
        'الجمارك: الإفراج',
    'Customs: shipments ranked by risk':
        'الجمارك: شحنات مرتّبة حسب المخاطر',
    'Data read from each upload; documents checked against each other, the rules and import prices':
        'بيانات مقروءة من كل ملف مرفوع؛ ومستندات تُفحص بعضها مقابل بعض ومقابل القواعد وأسعار الاستيراد',
    'Days to release':
        'مدة الإفراج بالأيام',
    'Deal prices':
        'أسعار الصفقات',
    'Decisions rest on data from real deals':
        'قرارات تستند إلى بيانات من صفقات فعلية',
    "Decisions stay in customs' and the agencies' systems":
        'تبقى القرارات في أنظمة الجمارك والجهات الرقابية',
    'Decisions stay with people:':
        'القرار يبقى لأصحابه:',
    'Decisions stay with the state:':
        'القرار يبقى للدولة:',
    'Decisions stay with their owners':
        'القرار يبقى لأصحابه',
    'Declaration and release':
        'البيان والإفراج',
    'Declaration sheet':
        'ورقة البيان',
    'Declarations':
        'البيانات الجمركية',
    'Departure':
        'المغادرة',
    'Differences are found before release, not after it.':
        'تُكتشف الفروقات قبل الإفراج، لا بعده.',
    'Document requests':
        'طلبات المستندات',
    'Documents against each other':
        'المستندات بعضها مقابل بعض',
    'Documents are visible while the goods are at sea; inspection and sampling are set in advance; the decision stays with the agency.':
        'تكون المستندات متاحة والبضاعة لا تزال في البحر؛ وتُحدَّد المعاينة وأخذ العيّنات مسبقًا؛ ويبقى القرار للجهة الرقابية.',
    'Documents checked against each other, the rules and import prices while the goods are at sea.':
        'تُفحص المستندات بعضها مقابل بعض ومقابل القواعد وأسعار الاستيراد والبضاعة في البحر.',
    'Documents come from the parties to the deal and are checked before arrival; the release decision stays with customs.':
        'تأتي المستندات من أطراف الصفقة وتُفحص قبل الوصول؛ ويبقى قرار الإفراج للجمارك.',
    'Documents filed before loading, mandatory for sea freight since October 2021':
        'تقديم المستندات قبل التحميل، إلزامي للشحن البحري منذ أكتوبر 2021',
    'Documents from each party':
        'مستندات من كل طرف',
    'Documents from the parties, in one set':
        'مستندات من الأطراف، في مجموعة واحدة',
    'Documents reach customs as copies from the declarant; differences surface only at the declaration':
        'تصل المستندات إلى الجمارك نسخًا من المصرّح؛ ولا تظهر الاختلافات إلا عند البيان',
    'Documents travel by e-mail, WhatsApp and courier':
        'تتنقل المستندات عبر البريد الإلكتروني وواتساب والبريد السريع',
    'Duty on shipments at sea weeks ahead; loads at ports, crossings and labs; supply of food and other critical goods.':
        'الرسوم على الشحنات في البحر معروفة قبل وصولها بأسابيع؛ والضغط على الموانئ والمنافذ والمختبرات؛ وإمدادات الغذاء والسلع الحيوية الأخرى.',
    'Duty shortfalls show before the goods are released':
        'نقص الرسوم يظهر قبل الإفراج عن البضاعة',
    'Each body sees the data its mandate covers; decisions stay with that body.':
        'ترى كل جهة البيانات التي يشملها اختصاصها؛ ويبقى القرار لتلك الجهة.',
    "Each client's papers sit across inboxes, chats and folders.":
        'أوراق كل عميل موزعة بين صناديق البريد والمحادثات والمجلدات.',
    'Each company is verified before it starts; each person signs in to their own account, with rights by role.':
        'يُتحقق من كل شركة قبل أن تبدأ؛ ويدخل كل شخص إلى حسابه الخاص، بصلاحيات حسب دوره.',
    'Each deal':
        'كل صفقة',
    "Each deal's data":
        'بيانات كل صفقة',
    'Each difference is raised with the importer before release, not in an audit afterwards.':
        'يُطرح كل فرق على المستورد قبل الإفراج، لا في تدقيق لاحق.',
    'Each document comes from the party responsible for it and is checked before the goods arrive':
        'يأتي كل مستند من الطرف المسؤول عنه ويُفحص قبل وصول البضاعة',
    'Each document is checked as it arrives. What is wrong goes back to whoever sent it, before the clearing agent declares.':
        'يُفحص كل مستند فور وصوله، ويعود الخطأ إلى مرسِله قبل أن يقدّم المخلّص البيان.',
    'Each party holds its own copy. Nobody checks the copies against each other before the goods arrive.':
        'لكل طرف نسخته الخاصة، ولا أحد يطابق النسخ بعضها ببعض قبل وصول البضاعة.',
    'Each party sends its own documents into the file. Sila asks them, and chases whoever is late.':
        'يرسل كل طرف مستنداته إلى الملف بنفسه، وتطلبها صلة منهم وتتابع من يتأخر.',
    'Each sends its documents once; every party to the deal that needs them uses them.':
        'يرسل كلٌّ مستنداته مرة واحدة، ويستخدمها كل طرف في الصفقة يحتاج إليها.',
    'Each upload read into data':
        'كل ملف مرفوع يتحوّل إلى بيانات',
    'Economics':
        'الاقتصاديات',
    'Egypt':
        'مصر',
    'Egypt made filing before loading mandatory; CargoX became the channel into its national single window.':
        'جعلت مصر التقديم قبل التحميل إلزاميًا؛ وأصبحت CargoX القناة إلى نافذتها الوطنية الواحدة.',
    'Egypt, sea freight: filings a year':
        'مصر، الشحن البحري: التقديمات سنويًا',
    'Egypt: the reference for the price':
        'مصر: مرجع السعر',
    'Egypt: the reference for the price and its effect':
        'مصر: مرجع السعر وأثره',
    'Electronic bill of lading':
        'سند الشحن الإلكتروني',
    'Errors and violations show before the goods arrive':
        'الأخطاء والمخالفات تظهر قبل وصول البضاعة',
    'Errors fixed by their sender':
        'يصحّح المرسِل أخطاءه',
    'Errors found before the goods arrive':
        'أخطاء تُكتشف قبل وصول البضاعة',
    'Errors show up after filing, as requests from customs and the agencies.':
        'تظهر الأخطاء بعد التقديم، في صورة طلبات من الجمارك والجهات الرقابية.',
    'Events in order':
        'الأحداث بترتيبها',
    'Every act signed, chained and sealed; any document verified by its number':
        'كل إجراء موقَّع ومربوط بما قبله ومختوم؛ ويمكن التحقق من أي مستند برقمه',
    'Every binding act':
        'كل إجراء مُلزِم',
    "Every client's files, papers and messages on one desk, for the whole team.":
        'ملفات كل العملاء وأوراقهم ورسائلهم على مكتب واحد، للفريق كله.',
    'Every document of a shipment in one file, from the party that issues it; errors fixed at sea; certificates in place before arrival; declarations right the first time.':
        'جميع مستندات الشحنة في ملف واحد، يرسل كلًّا منها من أصدره؛ وتُصحَّح الأخطاء والبضاعة في البحر؛ وتكون الشهادات جاهزة قبل الوصول؛ ويُقدَّم البيان الجمركي صحيحًا من المرة الأولى.',
    'Every party in a unified environment':
        'كل الأطراف في بيئة موحّدة',
    'Every party to the deal':
        'كل أطراف الصفقة',
    'Every party to the deal works in a unified environment':
        'كل أطراف الصفقة يعملون في بيئة موحّدة',
    'Every payment matched with the import':
        'كل دفعة تُطابَق مع شحنتها',
    'Every requirement is met before arrival, so customs can clear with the goods, not the paperwork; the decision stays with customs.':
        'تُستوفى كل المتطلبات قبل الوصول، فتُخلِّص الجمارك البضاعة عند وصولها لا عند اكتمال أوراقها؛ ويبقى القرار للجمارك.',
    'Every screen, e-mail and document in Arabic and English.':
        'كل شاشة ورسالة بريد إلكتروني ومستند بالعربية والإنجليزية.',
    'Examination under a credit, presentation under a collection, on the same set':
        'فحص المستندات في الاعتماد، وتقديمها في التحصيل، على المجموعة نفسها',
    'Examination under a credit, presentation under a collection.':
        'فحص المستندات في الاعتماد، وتقديمها في التحصيل.',
    "Examines the documents under a credit, presents them under a collection; the decision is the bank's":
        'يفحص المستندات في الاعتماد، ويقدّمها في التحصيل؛ والقرار للبنك',
    "Example: a shipment on the officer's desk":
        'مثال: شحنة على مكتب الموظف',
    'Fast release':
        'إفراج سريع',
    'Fast release, lower costs, no retyping and documents that customs and banks trust':
        'إفراج سريع وتكاليف أقل ولا إعادة إدخال، ومستندات تثق بها الجمارك والبنوك',
    'Faster release without weaker control':
        'إفراج أسرع دون إضعاف الرقابة',
    'Faster settlement of the deal':
        'تسوية أسرع للصفقة',
    'Fewer amendments':
        'تعديلات أقل',
    'Fewer disputes':
        'نزاعات أقل',
    'Fewer disputes and fines after release':
        'نزاعات وغرامات أقل بعد الإفراج',
    'Files ranked by what the checks found, with value and origin checked':
        'ملفات مرتّبة بحسب ما كشفته الفحوص، مع فحص القيمة والمنشأ',
    'Filing before loading':
        'التقديم قبل التحميل',
    'Filing cost':
        'كلفة التقديم',
    'Filing fee':
        'رسم التقديم',
    'Filing fees and declarations':
        'رسم التقديم والبيانات الجمركية',
    'Fingerprinted':
        'البصمة الرقمية',
    'First time':
        'من المرة الأولى',
    'Fixed rules':
        'قواعد ثابتة',
    'Fixed rules and statistics':
        'قواعد ثابتة وإحصاءات',
    'Fixed rules flag reused documents, prices far from import prices and unproven preferences; customs decides what to act on.':
        'تكشف قواعد ثابتة المستندات المعاد استخدامها والأسعار البعيدة عن أسعار الاستيراد والمعاملات التفضيلية بلا إثبات؛ وتقرّر الجمارك ما تتخذه.',
    'For banks and courts':
        'للبنوك والمحاكم',
    'For clearing agents.':
        'للمخلّصين.',
    'For customs':
        'للجمارك',
    "For customs, the agencies, ministries, banks and importers, from each shipment's data.":
        'للجمارك والجهات الرقابية والوزارات والبنوك والمستوردين، من بيانات كل شحنة.',
    'For each line, the approvals, bans and duty rate, each with its legal source.':
        'لكل بند الموافقات والمحظورات وفئة الرسم، كلٌّ منها بمصدره القانوني.',
    'For every party':
        'لكل الأطراف',
    'For importers and clearing agents':
        'للمستوردين والمخلّصين',
    'For importers.':
        'للمستوردين.',
    'For imports to clear all border agencies':
        'لتخليص الواردات لدى جميع الجهات الحدودية',
    'For sea and air, the documents before arrival, on the WCO Data Model':
        'للشحن البحري والجوي: المستندات قبل الوصول، وفق نموذج بيانات منظمة الجمارك العالمية',
    'For the head of each customs post':
        'لرئيس كل مركز جمركي',
    'For the state':
        'للدولة',
    'For the state.':
        'للدولة.',
    'Forecasts':
        'التوقعات',
    'Free for clearing agents, for every client and every file.':
        'مجانًا للمخلّصين، لكل عميل ولكل ملف.',
    'Free:':
        'مجانًا:',
    'From checks after arrival to control before arrival':
        'من الفحص بعد الوصول إلى الرقابة قبل الوصول',
    'Government grade':
        'بمستوى حكومي',
    'Growing with imports':
        'تنمو مع الواردات',
    'How Sila runs':
        'كيف تعمل صلة',
    'How a new duty or requirement affects volumes, prices, countries and revenue; once in force, its effect shows on each shipment in Sila.':
        'كيف يؤثر رسم أو اشتراط جديد في الأحجام والأسعار والبلدان والإيرادات؛ وبعد سريانه، يظهر أثره على كل شحنة في صلة.',
    "How a shipment's documents travel today":
        'كيف تتنقل مستندات الشحنة اليوم',
    "Import analytics: from a deal's price to a measure's effect":
        'تحليلات الاستيراد: من سعر الصفقة إلى أثر القرار',
    'Import clearance time, 2012–2014 (ASYCUDA study)':
        'مدة تخليص الواردات، 2012–2014 (دراسة ASYCUDA)',
    'Import files a year':
        'ملف استيراد سنويًا',
    'Importer':
        'المستورد',
    'Importers get fast release, lower costs and certainty':
        'المستوردون يحصلون على إفراج سريع وتكاليف أقل ويقين',
    'Importers, suppliers, carriers and banks across all their deals; front companies and repeated schemes.':
        'المستوردون والموردون والناقلون والبنوك عبر كل صفقاتهم؛ والشركات الوهمية والأساليب المتكررة.',
    'Imports before arrival':
        'الواردات قبل الوصول',
    "In Egypt the documents filed before loading are reviewed before the ship arrives, and green-lane shipments are released without inspection. Time to release fell from 16–29 days to 3–9, the national single window's operator reported in WCO News.":
        'في مصر، تُراجع المستندات المقدّمة قبل التحميل قبل وصول السفينة، وتُفرج شحنات المسار الأخضر دون معاينة. وانخفضت مدة الإفراج من 16–29 يومًا إلى 3–9 أيام، وفق ما أفاد به مشغّل النافذة الوطنية الواحدة في WCO News.',
    'In all three countries':
        'في البلدان الثلاثة',
    'In batches, for a public chain':
        'على دفعات، في سلسلة كتل عامة',
    'Inspection and sampling set before arrival':
        'المعاينة وأخذ العيّنات محدّدة قبل الوصول',
    'Inspection and sampling set while the goods are at sea':
        'المعاينة وأخذ العيّنات محدّدة والبضاعة في البحر',
    'Inspection or sampling set while the goods are at sea.':
        'تُحدَّد المعاينة أو أخذ العيّنات والبضاعة في البحر.',
    'Inspection plan':
        'خطة المعاينة',
    'Invoice, packing list, certificate of origin from its chamber':
        'الفاتورة وقائمة التعبئة وشهادة المنشأ من غرفة تجارة',
    'Invoices nobody can trace':
        'فواتير لا يمكن تتبّعها',
    'It puts everyone around a shipment into a unified digital environment: importers, exporters, forwarders, shipping agents, clearing agents, banks, customs and the approving agencies. Each document is sent once by its source, checked, and used by every party that needs it. Customs and the agencies see each import at or before departure, so they plan their inspections and tests before the goods arrive.':
        'تجمع كل أطراف الشحنة في بيئة رقمية موحّدة: المستوردين والمصدّرين ووكلاء الشحن والوكلاء الملاحيين والمخلّصين والبنوك والجمارك والجهات الرقابية. يُرسل كل مستند مرة واحدة من الجهة التي أصدرته، فيُفحص، ويستخدمه كل طرف يحتاج إليه. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة عند شحنها من بلد التصدير أو قبل ذلك، فتخطط للمعاينة والفحوص المخبرية قبل وصول البضاعة.',
    'It sees the difference at once and sends a corrected document.':
        'يرى الفرق فورًا ويرسل مستندًا مصحَّحًا.',
    'Less storage and demurrage at the port':
        'تخزين ورسوم تأخير أقل في الميناء',
    'Letters of credit and collections on the same set; each payment matched with the import.':
        'الاعتمادات المستندية والتحصيل المستندي على المجموعة نفسها؛ وكل دفعة مطابَقة مع الاستيراد.',
    'Linked to the single window, by CargoX':
        'مرتبطة بالنافذة الواحدة، وفق CargoX',
    'Links between parties':
        'الروابط بين الأطراف',
    'Mandatory for sea freight':
        'إلزامي بحرًا',
    'Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.':
        'أسعار السوق لكل سلعة وبلد من عقود فعلية؛ والتصريح بقيم أقل من الحقيقية، والإغراق، وأثر الرسوم في الأسعار.',
    'Modelling measures':
        'نمذجة القرارات',
    'Module':
        'الوحدة',
    'More duty collected':
        'تحصيل رسوم أكثر',
    'More revenue, control before arrival and data for decisions':
        'إيرادات أكثر، ورقابة قبل الوصول، وبيانات للقرار',
    'No change to other systems':
        'لا تغيير في الأنظمة الأخرى',
    'No goods waiting in port for a document':
        'لا بضاعة تنتظر في الميناء من أجل مستند',
    'No record can be changed or deleted unnoticed: each is chained to those before it, and sealing in a public blockchain protects them even from Sila. The evidence outlives any one system.':
        'لا يمكن تغيير أي سجل أو حذفه دون أن يُلاحَظ: كل سجل مربوط بما قبله، وختمه في سلسلة كتل عامة يحميه حتى من صلة نفسها. وتبقى الأدلة قائمة مهما تغيّرت الأنظمة.',
    'No system changes:':
        'لا تغيير في الأنظمة:',
    'Nobody checks them against each other':
        'لا أحد يطابقها بعضها ببعض',
    'None of it is checked before the goods land.':
        'ولا يُفحص شيء من ذلك قبل وصول البضاعة.',
    "OCR turns the documents into fields and the rules find what doesn't match; the sender confirms anything uncertain.":
        'يحوّل التعرّف الضوئي المستندات إلى حقول، وتكشف القواعد ما لا يتطابق؛ ويؤكد المرسِل كل قراءة غير مؤكدة.',
    'Oct 2021':
        'أكتوبر 2021',
    'Of permit applications processed within 10 minutes (ERIA study, 2021)':
        'من طلبات التصاريح تُنجز خلال 10 دقائق (دراسة ERIA، 2021)',
    "Officer's decision":
        'قرار الموظف',
    'On arrival':
        'عند الوصول',
    "On the World Customs Organization's data model":
        'وفق نموذج بيانات منظمة الجمارك العالمية',
    'One file':
        'ملف واحد',
    'One set':
        'مجموعة واحدة',
    'One set of documents per shipment; what is missing and who sends it':
        'مجموعة مستندات واحدة لكل شحنة؛ وما ينقصها ومن يرسله',
    'One set per shipment':
        'مجموعة واحدة لكل شحنة',
    'Order':
        'الطلب',
    "Order, tariff codes, its approvals, its clearing agent's appointment":
        'الطلبية والبنود الجمركية وموافقاته وتعيين المخلّص',
    'Other countries: faster release and more customs revenue':
        'تجارب دول أخرى: إفراج أسرع وإيرادات جمركية أكثر',
    'Paid by the importer on every import, from 2027, when Sila becomes the mandatory pre-arrival system.':
        'يدفعه المستورد على كل شحنة واردة، من 2027، حين تصبح صلة النظام الإلزامي للتقديم المسبق.',
    'Parties to the deal against sanctions lists':
        'أطراف الصفقة مقابل قوائم العقوبات',
    'Parties, ports and dates across every document of the shipment':
        'الأطراف والموانئ والتواريخ في كل مستندات الشحنة',
    'Payments for imports':
        'مدفوعات الواردات',
    'Per shipment, checked as each document comes in; each party sees what its role needs':
        'لكل شحنة، يُفحص مع وصول كل مستند، ويرى كل طرف ما يحتاجه دوره',
    "Permit approval after TradeNet's launch (UNESCAP case study)":
        'الموافقة على التصاريح بعد إطلاق TradeNet (دراسة حالة UNESCAP)',
    'Planning':
        'التخطيط',
    'Prepares the declaration from checked documents before arrival':
        'يُعدّ البيان من مستندات مفحوصة قبل الوصول',
    'Price against import prices of the same goods':
        'السعر مقابل أسعار استيراد السلع نفسها',
    "Price bands by product and origin, outliers and forecasts from the shipments' data; every figure shows how it was reached.":
        'نطاقات الأسعار حسب السلعة والمنشأ، والقيم الشاذة والتوقعات من بيانات الشحنات؛ وكل رقم يبيّن كيف احتُسب.',
    'Prices, countries, routes and outliers for each deal and across all shipments in Sila.':
        'الأسعار والبلدان والمسارات والقيم الشاذة لكل صفقة وعبر كل الشحنات في صلة.',
    'Prices, routes, parties and forecasts from real deals':
        'الأسعار والمسارات والأطراف والتوقعات من صفقات فعلية',
    'Query to the importer':
        'استفسار إلى المستورد',
    'Ranked by risk, at each post':
        'مرتّبة حسب المخاطر، في كل مركز جمركي',
    'Reading and checks':
        'القراءة والفحوص',
    'Records and verification':
        'السجلات والتحقق',
    'Records everyone can rely on':
        'سجلات يعتمد عليها الجميع',
    'Release':
        'الإفراج',
    'Reports and dashboards':
        'التقارير ولوحات المتابعة',
    'Requirements by tariff code':
        'المتطلبات حسب البند الجمركي',
    'Requirements for the goods':
        'متطلبات البضاعة',
    'Requirements known at order':
        'المتطلبات معروفة عند الطلب',
    'Reuse and screening':
        'إعادة الاستخدام والمطابقة مع القوائم',
    'Reused documents':
        'مستندات مستخدمة سابقًا',
    'Revenue':
        'الإيرادات',
    'Revenue and resources planned on actual data':
        'تخطيط الإيرادات والموارد على بيانات فعلية',
    'Revenue in 2027':
        'الإيرادات في 2027',
    'Revenue in 2030':
        'الإيرادات في 2030',
    'Revenue in 2035':
        'الإيرادات في 2035',
    'Revenue, 2027–2035':
        'الإيرادات، 2027–2035',
    'Revenue, planning and control':
        'الإيرادات والتخطيط والرقابة',
    'Risk signals':
        'مؤشرات المخاطر',
    'Rules kept current':
        'قواعد محدَّثة باستمرار',
    'Rules written from the law':
        'قواعد مستمدّة من القانون',
    'Rwanda':
        'رواندا',
    'SF-26-0412':
        'SF-26-0412',
    'Scattered documents cost business and the budget':
        'المستندات المتفرقة تكلّف قطاع الأعمال والميزانية',
    'Sealed':
        'الختم',
    'See the documents of regulated goods; plan control in advance':
        'تطّلع على مستندات السلع الخاضعة للرقابة، وتخطط للرقابة مسبقًا',
    'Sees where each document is and what is missing':
        'يرى أين كل مستند وما الذي ينقص',
    'Sent':
        'الإرسال',
    'Sent once, by its source':
        'يُرسَل مرة واحدة، من مصدره',
    'Shipment file':
        'ملف الشحنة',
    "Shipments before arrival ranked by risk; each post's monthly brief":
        'شحنات قبل الوصول مرتّبة حسب المخاطر؛ وتقرير شهري لكل مركز جمركي',
    'Shortfalls found before release, with the amount at stake':
        'يُكتشف النقص قبل الإفراج، مع قيمته',
    'Signed':
        'التوقيع',
    "Sila brings a shipment's documents from the parties to the deal, checks them before arrival and hands each system what it needs. Each system keeps its work and its decisions.":
        'تجمع صلة مستندات الشحنة من أطراف الصفقة، وتفحصها قبل الوصول، وتسلّم كل نظام ما يحتاج إليه. ويحتفظ كل نظام بعمله وقراراته.',
    'Sila brings business and the state into a unified digital environment':
        'صلة تجمع قطاع الأعمال والدولة في بيئة رقمية موحّدة',
    'Sila checks and reports; customs, the agencies and the banks decide in their own systems. Every check rests on a rule and its legal source, and gives the same result for the same documents.':
        'تفحص صلة وتُعدّ التقارير؛ والجمارك والجهات الرقابية والبنوك تقرّر في أنظمتها. ويستند كل فحص إلى قاعدة ومصدرها القانوني، ويعطي النتيجة نفسها للمستندات نفسها.',
    "Sila continues the state's path to digital customs":
        'صلة تواصل مسار الدولة نحو الجمارك الرقمية',
    'Sila is a trade and customs platform.':
        'صلة منصة للتجارة والجمارك.',
    "Sila's place":
        'موقع صلة',
    'Singapore':
        'سنغافورة',
    'Source: Egypt: Customs Authority Instruction No. 78 of 2021 (release under advance cargo information); CargoX; WCO News 99 (2022).':
        'المصدر: مصر: تعليمات مصلحة الجمارك رقم 78 لسنة 2021 (الإفراج وفق المعلومات المسبقة عن الشحنات)؛ CargoX؛ WCO News، العدد 99 (2022).',
    'Source: The shipments shown are examples; the companies are invented.':
        'المصدر: الشحنات المعروضة أمثلة؛ وأسماء الشركات متخيَّلة.',
    'State bodies and business':
        'الجهات الحكومية وقطاع الأعمال',
    'Summary':
        'الملخص',
    'Supplier abroad':
        'المورّد في الخارج',
    'Supplier and price chosen on data':
        'اختيار المورّد والسعر على أساس البيانات',
    'Supply chains':
        'سلاسل الإمداد',
    'System':
        'النظام',
    'Tariff code, duty rate, bans and approvals for each line':
        'البند الجمركي وفئة الرسم والمحظورات والموافقات لكل بند',
    'Ten modules on one set of shipment data':
        'عشر وحدات تعمل على بيانات الشحنة نفسها',
    'The GCC links':
        'الربط الخليجي',
    'The agencies plan control':
        'الجهات الرقابية تخطط للرقابة',
    'The agencies see the goods only now':
        'الجهات الرقابية لا ترى الشحنة إلا عند وصولها',
    'The bank sees the invoice, the transport document and the declaration of the paid shipment in one set.':
        'يرى البنك فاتورة الشحنة المدفوعة ومستند نقلها وبيانها في مجموعة واحدة.',
    'The bank works from the same set':
        'البنك يعمل على المجموعة نفسها',
    'The bank, the clearing agent, customs and the agencies each ask for the same set of documents, separately.':
        'يطلب البنك والمخلّص والجمارك والجهات الرقابية مجموعة المستندات نفسها، كلٌّ على حدة.',
    'The banks':
        'البنوك',
    'The bill of lading and delivery order of each shipment, checked against the file':
        'سند الشحن وإذن التسليم لكل شحنة، مفحوصان مقابل الملف',
    'The carrier':
        'الناقل',
    "The certificates in the shipment's set before arrival, checked against the goods":
        'الشهادات ضمن مجموعة الشحنة قبل الوصول، مفحوصة مقابل البضاعة',
    'The clearing agent':
        'المخلّص الجمركي',
    'The clearing agent chases the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.':
        'يلاحق المخلّص المورّد ووكيل الشحن والوكيل الملاحي للحصول على المستندات، عبر واتساب والبريد الإلكتروني.',
    'The clearing agent prepares it from checked documents, with no keying, and files it before the goods arrive.':
        'يُعدّه المخلّص من مستندات مفحوصة دون إدخال يدوي، ويقدّمه قبل وصول البضاعة.',
    'The declaration is filled from scans':
        'يُعبّأ البيان من نسخ ممسوحة',
    'The declaration is ready':
        'البيان جاهز',
    'The declaration prepared from checked data, with the documents from the parties that issued them; its data on the WCO Data Model, once customs agrees':
        'البيان مُعدًّا من بيانات مفحوصة، مع المستندات من الجهات التي أصدرتها؛ وبياناته وفق نموذج بيانات منظمة الجمارك العالمية، متى وافقت الجمارك',
    "The declaration's values come ready to copy, from documents their senders confirmed.":
        'تأتي قيم البيان جاهزة للنسخ، من مستندات أكّدها مرسلوها.',
    "The declaration, the bank's examination and customs' control rest on the same data.":
        'يستند البيان وفحص البنك ورقابة الجمارك إلى البيانات نفسها.',
    "The documents arrive from their senders, checked, and the declaration's values come ready, with nothing retyped.":
        'تصل المستندات من مرسليها مفحوصة، وتأتي قيم البيان جاهزة، دون إعادة إدخال.',
    'The documents of each shipment in Sila, from the parties to the deal and checked before arrival.':
        'مستندات كل شحنة في صلة، من أطراف الصفقة ومفحوصة قبل الوصول.',
    'The economics.':
        'الاقتصاديات.',
    'The export declaration of the country of dispatch against the invoice':
        'بيان التصدير في بلد الشحن مقابل الفاتورة',
    'The importer':
        'المستورد',
    'The invoice is checked against the contract, the transport document and import prices of the same goods while they are at sea.':
        'تُفحص الفاتورة مقابل العقد ومستند النقل وأسعار استيراد السلع نفسها والبضاعة في البحر.',
    'The letter of credit; under a collection, presents the documents':
        'الاعتماد المستندي؛ وفي التحصيل، يقدّم المستندات',
    "The mandate's first year":
        'السنة الأولى للإلزام',
    'The problem.':
        'المشكلة.',
    'The product and its economics':
        'المنتج واقتصادياته',
    'The same checked set for examination or presentation':
        'المجموعة المفحوصة نفسها للفحص أو التقديم',
    'The same documents give the same result; customs sees the result and the rule behind it.':
        'المستندات نفسها تعطي النتيجة نفسها؛ وترى الجمارك النتيجة والقاعدة التي تستند إليها.',
    'The same review, on documents checked against each other before arrival':
        'المراجعة نفسها، على مستندات مفحوصة بعضها مقابل بعض قبل الوصول',
    'The sender sees the difference at once and sends a corrected document before the goods arrive; whoever had the earlier version sees what changed.':
        'يرى المرسِل الفرق فورًا ويرسل مستندًا مصحّحًا قبل وصول البضاعة؛ ومن لديه النسخة السابقة يرى ما تغيّر.',
    'The sender, then every party':
        'المرسِل، ثم كل الأطراف',
    'The state gains revenue, analytics and control over imports':
        'الدولة تكسب إيرادات وتحليلات ورقابة على الواردات',
    "The state's path and Sila's place in it":
        'مسار الدولة وموقع صلة فيه',
    'The supplier':
        'المورّد',
    "The supplier's invoice, the chamber's certificate of origin, the carrier's bill of lading, the bank's credit: each party has its own copy; nobody has the full set.":
        'فاتورة المورّد، وشهادة المنشأ من الغرفة، وسند الشحن من الناقل، والاعتماد من البنك: لكل طرف نسخته، ولا أحد يملك المجموعة كاملة.',
    'The supplier, carrier and bank send their documents to the shipment; each is checked as it arrives.':
        'يرسل المورّد والناقل والبنك مستنداتهم إلى الشحنة؛ ويُفحص كلٌّ منها فور وصوله.',
    "The traders' source documents behind that data, for every origin and mode":
        'مستندات التجار الأصلية التي تستند إليها تلك البيانات، لكل منشأ ووسيلة نقل',
    "Time to release, by the national single window's operator (WCO News 99)":
        'مدة الإفراج، وفق مشغّل النافذة الوطنية الواحدة (WCO News، العدد 99)',
    'Title handed over electronically; the delivery order against it':
        'نقل الملكية إلكترونيًا؛ وإذن التسليم مقابله',
    'Today':
        'اليوم',
    'Trade':
        'التجارة',
    'Trade analysis':
        'تحليل التجارة',
    "Trade cost savings, by TradeMark Africa's estimate":
        'وفورات في تكاليف التجارة، وفق تقدير TradeMark Africa',
    'TradeNet, one window for every permit, since 1989':
        'TradeNet، نافذة واحدة لكل التصاريح، منذ 1989',
    'Trust':
        'الثقة',
    'Two revenue streams':
        'مصدران للإيرادات',
    'Two revenue streams: the filing fee and the declarations':
        'مصدران للإيرادات: رسم التقديم والبيانات الجمركية',
    'Undervaluation seen before release':
        'التصريح بقيمة أقل يظهر قبل الإفراج',
    'Undervalued invoice':
        'فاتورة بقيمة أقل من الحقيقية',
    'Unproven preference':
        'إعفاء تفضيلي غير مثبت',
    'Uploads are read into fields by OCR; every check is a fixed rule with its legal source, and the sender confirms anything uncertain.':
        'تُقرأ الملفات المرفوعة إلى حقول بالتعرّف الضوئي على الحروف؛ وكل فحص قاعدة ثابتة لها مصدرها القانوني، ويؤكد المرسِل كل قراءة غير مؤكدة.',
    'Used by every party that needs it':
        'يستخدمه كل طرف يحتاج إليه',
    'Value and origin':
        'القيمة والمنشأ',
    'Value checked on copies, after arrival':
        'القيمة تُفحص على نسخ، بعد الوصول',
    'Value is checked on copies':
        'القيمة تُفحص على نسخ',
    'Value, origin, documents against each other':
        'القيمة والمنشأ والمستندات بعضها مقابل بعض',
    'Verified':
        'التحقق',
    'Verified parties':
        'أطراف موثّقة',
    'Verified records for every party':
        'سجلات موثّقة لكل طرف',
    'Verify any document':
        'التحقق من أي مستند',
    'Weeks at sea become working time':
        'أسابيع البحر تصبح وقت عمل',
    'Weight, packages and value in the invoice, packing list and transport document':
        'الوزن والطرود والقيمة في الفاتورة وقائمة التعبئة ومستند النقل',
    'What Sila builds for it':
        'ما تبنيه صلة له',
    'What Sila charges and what it earns':
        'ما تتقاضاه صلة وما تجنيه',
    'What Sila charges:':
        'ما تتقاضاه صلة:',
    'What Sila gives pre-clearance':
        'ما تقدّمه صلة للتخليص المسبق',
    'What Sila hands it':
        'ما تسلّمه صلة',
    'What business pays':
        'ما يدفعه قطاع الأعمال',
    'What clearing agents get':
        'ما يحصل عليه المخلّصون',
    'What customs, the banks and the agencies get':
        'ما تحصل عليه الجمارك والبنوك والجهات الرقابية',
    'What importers get':
        'ما يحصل عليه المستوردون',
    'What is happening':
        'ما يحدث',
    'What is missing is asked for early':
        'يُطلب الناقص مبكرًا',
    'What it does':
        'ما يقوم به',
    'What it produces':
        'ما تنتجه',
    'What pre-clearance still needs':
        'ما ينقص التخليص المسبق',
    'What the price rests on':
        'على ماذا يستند السعر',
    'What the state misses':
        'ما تفقده الدولة',
    'When':
        'متى',
    'Who uses it':
        'من يستخدمها',
    'Who works with the documents':
        'من يعمل على المستندات',
    'With Sila':
        'مع صلة',
    'With Sila, the weeks at sea become working time':
        'مع صلة، تصبح أسابيع الإبحار وقتَ عمل',
    'a declaration':
        'للبيان',
    'codes, values, origin and quantities checked against the source documents before filing: fewer amendments, refunds and disputes':
        'البنود والقيم والمنشأ والكميات تُفحص مقابل المستندات الأصلية قبل التقديم: تعديلات واستردادات ونزاعات أقل',
    'duty on the shipments in Sila known while they are at sea; loads at ports, crossings and labs visible ahead':
        'الرسوم على الشحنات في صلة معروفة وهي في البحر؛ والضغط على الموانئ والمنافذ والمختبرات ظاهر مسبقًا',
    'e-mails or WhatsApps the invoice and packing list; its chamber of commerce issues the certificate of origin':
        'يرسل الفاتورة وقائمة التعبئة بالبريد الإلكتروني أو واتساب؛ وتصدر غرفة تجارته شهادة المنشأ',
    'import files a year, each a shipment Sila can check':
        'ملف استيراد سنويًا، كلٌّ منها شحنة يمكن لصلة فحصها',
    'issues the bill of lading to the shipper; under a credit the originals travel through the banks':
        'يصدر سند الشحن للشاحن؛ وفي الاعتماد المستندي تمر النسخ الأصلية عبر البنوك',
    'its contract prices, countries, routes and parties; fixed rules find outliers, each with its reason':
        'أسعار عقودها وبلدانها ومساراتها وأطرافها؛ وتكشف قواعد ثابتة القيم الشاذة، كلٌّ منها بسببه',
    "joining, the clearing agent's desk, the desks of customs and the agencies, the delivery order and the electronic bill of lading.":
        'الانضمام، ومكتب المخلّص، ومكاتب الجمارك والجهات الرقابية، وإذن التسليم، وسند الشحن الإلكتروني.',
    'requirements for the goods, the approvals to get and the rate of duty, and the supplier checked against registers and sanctions lists':
        'متطلبات البضاعة والموافقات اللازمة وفئة الرسم، والتحقق من المورّد في السجلات وقوائم العقوبات',
    'sends copies on to its bank for a credit or a collection':
        'يرسل نسخًا إلى بنكه للاعتماد أو التحصيل',
    'the bank works from the same checked documents under a credit or a collection; nothing is sent again':
        'يعمل البنك على المستندات المفحوصة نفسها في الاعتماد أو التحصيل؛ ولا يُعاد إرسال شيء',
    'the documents go to one window for every agency, and the release decision stays with customs.':
        'تُقدَّم المستندات إلى نافذة واحدة لكل الجهات، ويبقى قرار الإفراج للجمارك.',
    'value and origin checked while the goods are at sea, not on copies after they land':
        'القيمة والمنشأ يُفحصان والبضاعة في البحر، لا على نسخ بعد وصولها',
    '≈ 600k':
        '≈ 600 ألف',
    "0.2% of each shipment's value, from QAR 50 to QAR 300, paid by the importer from 2027, and QAR 193 for a declaration Sila files.":
        '0.2% من قيمة كل شحنة، بحد أدنى 50 ر.ق وحد أقصى 300 ر.ق، يدفعها المستورد من 2027؛ و193 ر.ق لكل بيان تقدّمه صلة.',
    '15 commercial banks; each examines credits and presents collections in its own system':
        '15 بنكًا تجاريًا؛ ويفحص كل بنك الاعتمادات ويقدّم مستندات التحصيل في نظامه الخاص',
    '155 licensed clearance companies; each keys the declaration into Al Nadeeb':
        '155 شركة تخليص مرخّصة؛ وتُدخل كلٌّ منها البيان في النديب',
    '2025, from 6.8m declarations of every kind':
        '2025، من 6.8 مليون بيان من جميع الأنواع',
    '7 of 11':
        '7 من 11',
    "A formal customs entry per shipment, by DHL Qatar's published 2026 fee, plus QAR 250 to customs; the data is keyed in from copies":
        'بيان جمركي رسمي للشحنة، بحسب الرسم المعلن لدى DHL قطر لعام 2026، إضافة إلى 250 ر.ق للجمارك؛ وتُدخل البيانات يدويًا من النسخ',
    'A year for each 1% more customs revenue collected':
        'سنويًا عن كل 1% زيادة في الإيرادات الجمركية المحصّلة',
    'About QAR 4bn of customs revenue a year is assessed on copies of the documents; GCC and Arab imports enter duty free on certificates of origin presented as copies.':
        'تُربط نحو 4 مليارات ر.ق من الإيرادات الجمركية سنويًا على نسخ من المستندات؛ وتدخل الواردات الخليجية والعربية معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    'About QAR 4bn of customs revenue a year is assessed on those copies; GCC and Arab imports enter duty free on certificates of origin presented as copies.':
        'تُربط نحو 4 مليارات ر.ق من الإيرادات الجمركية سنويًا على تلك النسخ؛ وتدخل الواردات الخليجية والعربية معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    "Al Nadeeb and the agencies' systems stay as they are; every decision stays with customs, the banks and the agencies.":
        'يبقى النديب وأنظمة الجهات الرقابية كما هي؛ ويبقى كل قرار للجمارك والبنوك والجهات الرقابية.',
    'Al Nadeeb, the authorities, Mwani Qatar and the banks keep their systems; Sila hands them checked documents and data.':
        'يحتفظ النديب والجهات الحكومية وموانئ قطر والبنوك بأنظمتها؛ وتسلّمها صلة مستندات وبيانات مفحوصة.',
    'As shipping routes change, customs urges importers and clearing agents to use advance clearance':
        'مع تغيّر مسارات الشحن، تحثّ الجمارك المستوردين والمخلّصين على استخدام التخليص المسبق',
    'Built to Decree-Law 16 of 2010 on electronic transactions; personal data under Law 13 of 2016.':
        'مبنية وفق المرسوم بقانون رقم (16) لسنة 2010 بإصدار قانون المعاملات والتجارة الإلكترونية؛ والبيانات الشخصية وفق القانون رقم (13) لسنة 2016.',
    "By sea, Qatar has about a third of Egypt's filings.":
        'بحرًا، لدى قطر نحو ثلث تقديمات مصر.',
    'Customs opens pre-clearance to every mode (Decision 3/2025)':
        'الجمارك تفتح التخليص المسبق لكل وسائل النقل (القرار رقم (3) لسنة 2025)',
    'Customs opens pre-clearance to every mode: declare and pay once the goods have shipped (Decision 3/2025)':
        'الجمارك تفتح التخليص المسبق لكل وسائل النقل: التصريح والدفع بمجرد شحن البضاعة (القرار رقم (3) لسنة 2025)',
    'Customs releases most within an hour':
        'تُفرج الجمارك عن معظم البيانات خلال ساعة',
    'Customs renews its partnership with Malomatia to develop Al Nadeeb, for five years':
        'الجمارك تجدّد شراكتها مع معلوماتية لتطوير النديب، لخمس سنوات',
    'Customs revenue a year':
        'الإيرادات الجمركية سنويًا',
    'Customs revenue a year, assessed on declared values from invoices that reach customs as copies':
        'إيرادات جمركية سنوية، تُربط على قيم مصرّح بها من فواتير تصل إلى الجمارك نسخًا',
    'Customs urges importers to use advance clearance as shipping routes change':
        'الجمارك تحثّ المستوردين على استخدام التخليص المسبق مع تغيّر مسارات الشحن',
    "Data for Al Nadeeb's risk engine":
        'بيانات لمحرك المخاطر في النديب',
    'Dec 2024':
        'ديسمبر 2024',
    'Dec 2026':
        'ديسمبر 2026',
    'Documents checked against each other and the rules before arrival, sent by the parties to the deal, so the declaration is filed as soon as the manifest is.':
        'مستندات مفحوصة بعضها مقابل بعض ومقابل القواعد قبل الوصول، من أطراف الصفقة، فيُقدَّم البيان الجمركي فور تقديم بيان الحمولة.',
    'Documents, checks and risk signs; decisions in Al Nadeeb.':
        'المستندات والفحوص ومؤشرات المخاطر؛ والقرارات في النديب.',
    "Duty at Qatar's import price":
        'الرسوم بسعر الاستيراد في قطر',
    'Duty on the declared value':
        'الرسوم على القيمة المصرّح بها',
    'Egypt and Qatar: the scale':
        'مصر وقطر: الحجم',
    "FATF outcomes rated moderate or low in Qatar's 2023 evaluation; Sila gives each importer a verified record":
        'نتائج مباشرة قيّمتها مجموعة العمل المالي (فاتف) بمستوى متوسط أو منخفض في تقييم قطر لعام 2023؛ وتمنح صلة كل مستورد سجلًا موثّقًا',
    'Feb 2025':
        'فبراير 2025',
    'Filed by Sila as a licensed clearance company: half of import declarations from 2028.':
        'تقدّمها صلة بصفتها شركة تخليص مرخّصة: نصف بيانات الاستيراد من 2028.',
    'Food registered in Watheq, linked to Al Nadeeb since 2022; food control passed from the Ministry of Public Health to a new authority in November 2026':
        'الأغذية مسجّلة في منظومة وثّق المرتبطة بالنديب منذ 2022؛ وانتقلت الرقابة على الغذاء من وزارة الصحة العامة إلى هيئة جديدة في نوفمبر 2026',
    'Food safety and other agencies':
        'سلامة الغذاء والجهات الرقابية الأخرى',
    'Food safety: the inspection plan':
        'سلامة الغذاء: خطة المعاينة',
    'General Authority of Customs':
        'الهيئة العامة للجمارك',
    'General Authority of Customs and Al Nadeeb':
        'الهيئة العامة للجمارك ونظام النديب',
    'General Authority of Customs, Ministry of Commerce and Industry':
        'الهيئة العامة للجمارك، وزارة التجارة والصناعة',
    'General Authority of Customs, Ministry of Commerce and Industry, oversight bodies':
        'الهيئة العامة للجمارك، وزارة التجارة والصناعة، الجهات الرقابية',
    'General Authority of Customs, Qatar Standards':
        'الهيئة العامة للجمارك، الهيئة العامة للتقييس',
    'Hamad Port, 1.43m TEU in 2025, a third of them imports; MWANINA books berths, gates and payments; the lines issue the delivery order':
        'ميناء حمد، 1.43 مليون حاوية نمطية في 2025، ثلثها واردات؛ وتحجز منصة موانينا الأرصفة والبوابات والمدفوعات؛ وتصدر الخطوط الملاحية إذن التسليم',
    'Imports, 2025':
        'الواردات، 2025',
    'LED lighting · China → Hamad Port':
        'مصابيح LED · الصين → ميناء حمد',
    'Ministry of Finance, General Authority for Food Safety, Mwani Qatar':
        'وزارة المالية، الهيئة العامة لسلامة الغذاء، موانئ قطر',
    'Ministry of Finance, National Planning Council':
        'وزارة المالية، المجلس الوطني للتخطيط',
    "More customs revenue a year at the 13% rise Egypt's single-window operator reported once documents came before the goods":
        'إيرادات جمركية إضافية سنويًا بزيادة الـ13% التي أفاد بها مشغّل النافذة الواحدة في مصر بعد أن باتت المستندات تسبق البضاعة',
    'Mwani Qatar, QTerminals and the shipping lines':
        'موانئ قطر وQTerminals والخطوط الملاحية',
    'No change to Al Nadeeb':
        'لا تغيير في النديب',
    'Of imports from GCC and Arab states (QAR 14.5bn, 2025), duty free on certificates of origin presented as copies':
        'من الواردات من دول مجلس التعاون والدول العربية (14.5 مليار ر.ق، 2025)، تدخل معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا',
    'Pre-clearance for every mode needs reliable documents':
        'التخليص المسبق لكل وسائل النقل يحتاج إلى مستندات موثوقة',
    'Pre-clearance is open to every mode, but it rests on copies the clearing agent gathers; customs still has to urge importers to use it.':
        'التخليص المسبق متاح لكل وسائل النقل، لكنه يقوم على نسخ يجمعها المخلّص؛ ولا تزال الجمارك تحثّ المستوردين على استخدامه.',
    'Pre-clearance without ready documents':
        'تخليص مسبق دون مستندات جاهزة',
    "Problems are found after landing, when they are slowest and dearest to fix. Demurrage runs once the carrier's free days end: QAR 100–210 a box a day.":
        'تُكتشف المشكلات بعد الوصول، حين يكون إصلاحها أبطأ وأعلى كلفة. وتبدأ رسوم تأخير الحاويات بانتهاء الأيام المجانية لدى الناقل: 100–210 ر.ق للحاوية يوميًا.',
    'QAR 1.14bn':
        '1.14 مليار ر.ق',
    'QAR 100–210':
        '100–210 ر.ق',
    'QAR 113–127':
        '113–127 ر.ق',
    'QAR 12,000 at stake':
        'فرق 12,000 ر.ق',
    'QAR 128m':
        '128 مليون ر.ق',
    'QAR 130.3bn in 2024':
        '130.3 مليار ر.ق في 2024',
    'QAR 138.5bn':
        '138.5 مليار ر.ق',
    'QAR 148m':
        '148 مليون ر.ق',
    'QAR 193':
        '193 ر.ق',
    'QAR 20,600':
        '20,600 ر.ق',
    'QAR 365':
        '365 ر.ق',
    'QAR 40m':
        '40 مليون ر.ق',
    'QAR 4bn':
        '4 مليارات ر.ق',
    'QAR 520m':
        '520 مليون ر.ق',
    'QAR 57.0m in 2035':
        '57.0 مليون ر.ق في 2035',
    'QAR 71m':
        '71 مليون ر.ق',
    'QAR 8,600':
        '8,600 ر.ق',
    'QAR 91.4m in 2035':
        '91.4 مليون ر.ق في 2035',
    'Qatar Central Bank':
        'مصرف قطر المركزي',
    'Qatar imports about QAR 138bn of goods a year, and the documents behind it travel as copies by e-mail, WhatsApp and courier. Imports take about 3 days to clear all border agencies, though customs releases most declarations within an hour of filing. QAR 4bn of customs revenue a year is assessed on copies uploaded by the declarant, and about 10% of imports enter duty free from GCC and Arab states on certificates presented as copies.':
        'تستورد قطر نحو 138 مليار ر.ق من السلع سنويًا، وتتنقل مستندات هذه الواردات نسخًا عبر البريد الإلكتروني وواتساب والبريد السريع. وتحتاج الواردات نحو 3 أيام لاجتياز جميع الجهات الحدودية، مع أن الجمارك تُفرج عن معظم البيانات خلال ساعة من تقديمها. وعلى نسخ يرفعها المصرّح تُربط إيرادات جمركية تبلغ 4 مليارات ر.ق سنويًا، ونحو 10% من الواردات تأتي من دول مجلس التعاون والدول العربية وتدخل معفاة من الرسوم بشهادات منشأ مقدَّمة نسخًا.',
    "Qatar in the World Bank's logistics index 2023, tied with Bahrain; its customs ranked 43rd":
        'ترتيب قطر في مؤشر الأداء اللوجستي للبنك الدولي 2023، مناصفةً مع البحرين؛ وجاءت جماركها في المرتبة 43',
    'Qatar ratifies the WTO Trade Facilitation Agreement, whose Art. 7.1 asks for pre-arrival processing':
        'قطر تصادق على اتفاقية تيسير التجارة لمنظمة التجارة العالمية، التي تطلب مادتها 7.1 المعالجة قبل الوصول',
    "Qatar's 2023 FATF evaluation rated 7 of 11 outcomes moderate or low and questioned how it monitors trade-finance flows with Iran.":
        'صنّف تقييم مجموعة العمل المالي (فاتف) لقطر في 2023 سبع نتائج من الإحدى عشرة بمستوى متوسط أو منخفض، وأبدى تساؤلات حول رقابتها على تدفقات تمويل التجارة مع إيران.',
    "Qatar's imports: QAR 138bn a year without a unified digital environment":
        'واردات قطر: 138 مليار ر.ق سنويًا بلا بيئة رقمية موحّدة',
    "Qatar's own rules":
        'وفق قوانين قطر',
    'Qatar, sea freight: import files a year':
        'قطر، الشحن البحري: ملفات استيراد سنويًا',
    'Revenue grows from QAR 71m in 2027 to QAR 148m in 2035':
        'الإيرادات تنمو من 71 مليون ر.ق في 2027 إلى 148 مليون ر.ق في 2035',
    'Revenue, QAR m a year':
        'الإيرادات، مليون ر.ق سنويًا',
    'Sea 185k · land 170k · air 125k':
        'بحرًا 185 ألفًا · برًا 170 ألفًا · جوًا 125 ألفًا',
    'Sees the shipment and its risk signs before arrival; decides in Al Nadeeb':
        'ترى الشحنة ومؤشرات مخاطرها قبل الوصول؛ وتقرّر في النديب',
    'Signed records under Decree-Law 16/2010, audit, Arabic first':
        'سجلات موقّعة وفق المرسوم بقانون رقم (16) لسنة 2010، وتدقيق، والعربية أولًا',
    "Sila works beside Qatar's systems":
        'صلة تعمل إلى جانب أنظمة قطر',
    "Sila's fee follows the shipment: 0.2% of its value, from QAR 50 to QAR 300, about QAR 155 on average, paid by the importer.":
        'رسم صلة يتبع الشحنة: 0.2% من قيمتها، بحد أدنى 50 ر.ق وحد أقصى 300 ر.ق، بمتوسط نحو 155 ر.ق، ويدفعه المستورد.',
    "Sila's revenue in 2035, from QAR 71m in 2027":
        'إيرادات صلة في 2035، من 71 مليون ر.ق في 2027',
    "Source: CargoX, advance cargo information and price list; WCO News 99 (2022); Egypt's sea filings: about 2.5 million release certificates under advance cargo information since late 2021 (Minister of Finance, Dec 2025); Qatar's sea import files: estimate from customs' 2025 declarations at the sea ports (200,363 of every kind) and 456,842 import TEU at Hamad Port. Dollar amounts in riyals at USD 1 = QAR 3.64.":
        'المصدر: CargoX، المعلومات المسبقة عن الشحنات وقائمة الأسعار؛ WCO News، العدد 99 (2022)؛ التقديمات البحرية في مصر: نحو 2.5 مليون شهادة إفراج ضمن منظومة التسجيل المسبق للشحنات منذ أواخر 2021 (وزير المالية، ديسمبر 2025)؛ ملفات الاستيراد البحرية في قطر: تقدير من بيانات الجمارك لعام 2025 في الموانئ البحرية (200,363 بيانًا من جميع الأنواع) و456,842 حاوية نمطية واردة في ميناء حمد. المبالغ بالدولار محوّلة إلى الريال بسعر 1 دولار = 3.64 ر.ق.',
    'Source: Customs Decision No. 3 of 2025 on pre-clearance; customs revenue: QNA (26 Jan 2026); imports by country: National Planning Council (2025); the head of customs (The Peninsula, 14 Dec 2026); FATF–MENAFATF mutual evaluation of Qatar (2023).':
        'المصدر: قرار الجمارك رقم (3) لسنة 2025 بشأن التخليص المسبق؛ الإيرادات الجمركية: قنا (26 يناير 2026)؛ الواردات حسب البلد: المجلس الوطني للتخطيط (2025)؛ رئيس الهيئة العامة للجمارك (The Peninsula، 14 ديسمبر 2026)؛ التقييم المتبادل لقطر من مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2023).',
    'Source: Customs Decision No. 4 of 2024 (manifests 48 hours before arrival) and No. 3 of 2025 (pre-clearance); General Authority of Customs, import procedures (the documents attached to a declaration); customs revenue: QNA (26 Jan 2026); Maersk and Hapag-Lloyd import tariffs for Qatar.':
        'المصدر: قرارا الجمارك رقم (4) لسنة 2024 (بيانات الحمولة قبل الوصول بـ48 ساعة) ورقم (3) لسنة 2025 (التخليص المسبق)؛ الهيئة العامة للجمارك، إجراءات الاستيراد (المستندات المرفقة بالبيان)؛ الإيرادات الجمركية: قنا (26 يناير 2026)؛ تعرفات الاستيراد لدى Maersk وHapag-Lloyd في قطر.',
    'Source: Customs Decision No. 4 of 2024 (manifests) and No. 3 of 2025 (pre-clearance); Customs Law Art. 46 bis and 47 bis (Law No. 10 of 2023); the head of customs (The Peninsula, 14 Dec 2026); WCO Data Model; Decree-Law No. 16 of 2010.':
        'المصدر: قرارا الجمارك رقم (4) لسنة 2024 (بيانات الحمولة) ورقم (3) لسنة 2025 (التخليص المسبق)؛ قانون الجمارك، المادتان 46 مكررًا و47 مكررًا (القانون رقم (10) لسنة 2023)؛ رئيس الهيئة العامة للجمارك (The Peninsula، 14 ديسمبر 2026)؛ نموذج بيانات منظمة الجمارك العالمية؛ المرسوم بقانون رقم (16) لسنة 2010.',
    "Source: Customs Law No. 40 of 2002, Art. 24–25, and its executive regulations (customs value by the WTO Agreement on Customs Valuation); Qatar levies no VAT. The shipment is an example: QAR 172,000 declared against QAR 412,000 at Qatar's import price, duty at 5%.":
        'المصدر: قانون الجمارك الصادر بالقانون رقم (40) لسنة 2002، المادتان 24 و25، ولائحته التنفيذية (القيمة الجمركية وفق اتفاقية منظمة التجارة العالمية بشأن التقييم الجمركي)؛ ولا تفرض قطر ضريبة القيمة المضافة. الشحنة مثال: 172,000 ر.ق مصرّح بها مقابل 412,000 ر.ق بسعر الاستيراد في قطر، والرسم 5%.',
    'Source: Customs revenue: QNA (26 Jan 2026); Egypt: WCO News 99 (2022); World Bank, Logistics Performance Index 2023; FATF–MENAFATF mutual evaluation of Qatar (2023).':
        'المصدر: الإيرادات الجمركية: قنا (26 يناير 2026)؛ مصر: WCO News، العدد 99 (2022)؛ البنك الدولي، مؤشر الأداء اللوجستي 2023؛ التقييم المتبادل لقطر من مجموعة العمل المالي ومجموعة العمل المالي لمنطقة الشرق الأوسط وشمال أفريقيا (2023).',
    'Source: DHL Express Qatar, rate guide 2026; customs fee: Minister of Finance Decision No. 13 of 2023; Maersk and Hapag-Lloyd import tariffs for Qatar; Al Rayan Bank, trade finance tariff 2026; customs revenue: QNA (26 Jan 2026); imports by country: National Planning Council (2025); Egypt: WCO News 99 (2022).':
        'المصدر: DHL Express قطر، دليل الأسعار 2026؛ رسم الجمارك: قرار وزير المالية رقم (13) لسنة 2023؛ تعرفات الاستيراد لدى Maersk وHapag-Lloyd في قطر؛ مصرف الريان، تعرفة تمويل التجارة 2026؛ الإيرادات الجمركية: قنا (26 يناير 2026)؛ الواردات حسب البلد: المجلس الوطني للتخطيط (2025)؛ مصر: WCO News، العدد 99 (2022).',
    'Source: Decree-Law No. 16 of 2010 (electronic transactions and commerce); Law No. 13 of 2016 (personal data privacy).':
        'المصدر: المرسوم بقانون رقم (16) لسنة 2010 (المعاملات والتجارة الإلكترونية)؛ القانون رقم (13) لسنة 2016 (حماية خصوصية البيانات الشخصية).',
    'Source: Decree-Law No. 16 of 2010 on electronic transactions and commerce.':
        'المصدر: المرسوم بقانون رقم (16) لسنة 2010 بإصدار قانون المعاملات والتجارة الإلكترونية.',
    "Source: Egypt: CargoX price list; clearance fee: DHL Express Qatar, rate guide 2026; import files: estimate from customs' 2025 declarations. Dollar amounts in riyals at USD 1 = QAR 3.64.":
        'المصدر: مصر: قائمة أسعار CargoX؛ رسم التخليص: DHL Express قطر، دليل الأسعار 2026؛ ملفات الاستيراد: تقدير من بيانات الجمارك لعام 2025. المبالغ بالدولار محوّلة إلى الريال بسعر 1 دولار = 3.64 ر.ق.',
    'Source: Egypt: WCO News 99 (2022), CargoX; Singapore: UNESCAP/UNNExT case study on TradeNet, ERIA (2021); Rwanda: ASYCUDA study, TradeMark Africa (USD 18m). Dollar amounts in riyals at USD 1 = QAR 3.64.':
        'المصدر: مصر: WCO News، العدد 99 (2022)، وCargoX؛ سنغافورة: دراسة حالة UNESCAP/UNNExT عن TradeNet، وERIA (2021)؛ رواندا: دراسة ASYCUDA، وTradeMark Africa (18 مليون دولار). المبالغ بالدولار محوّلة إلى الريال بسعر 1 دولار = 3.64 ر.ق.',
    'Source: General Authority of Customs (Al Nadeeb; WCO News 73, Feb 2014); General Authority of Customs and Malomatia (Gulf Times, 24 Dec 2024); GCC customs data platform (KUNA, 2 Jan 2026; Al Eqtisadiah, Dec 2026); Mwani Qatar, Annual Report 2025; Ministry of Public Health and customs (QNA, 17 Nov 2026); Amiri Decision No. 41 of 2026 (General Authority for Food Safety); clearance companies: customs open data (2025); Qatar Central Bank, Financial Stability Review 2025.':
        'المصدر: الهيئة العامة للجمارك (النديب؛ WCO News، العدد 73، فبراير 2014)؛ الهيئة العامة للجمارك ومعلوماتية (Gulf Times، 24 ديسمبر 2024)؛ منصة البيانات الجمركية الخليجية (كونا، 2 يناير 2026؛ الاقتصادية، ديسمبر 2026)؛ موانئ قطر، التقرير السنوي 2025؛ وزارة الصحة العامة والجمارك (قنا، 17 نوفمبر 2026)؛ القرار الأميري رقم (41) لسنة 2026 (الهيئة العامة لسلامة الغذاء)؛ شركات التخليص: البيانات المفتوحة للجمارك (2025)؛ مصرف قطر المركزي، تقرير الاستقرار المالي 2025.',
    "Source: Import files: estimate from customs' 2025 declarations by port (sea, land, and the commercial share of air); average filing fee about QAR 155, estimated from the average file (about QAR 274,000) and a typical spread of shipment values; volume +3% a year from the 2025 base. Nominal; USD 1 = QAR 3.64.":
        'المصدر: ملفات الاستيراد: تقدير من بيانات الجمارك لعام 2025 حسب المنفذ (البحري والبري، والحصة التجارية من الجوي)؛ متوسط رسم التقديم نحو 155 ر.ق، مقدَّرًا من متوسط الملف (نحو 274,000 ر.ق) وتوزّع معتاد لقيم الشحنات؛ والحجم +3% سنويًا من أساس 2025. بالقيمة الاسمية؛ 1 دولار = 3.64 ر.ق.',
    "Source: Imports: National Planning Council (2025; 2024 via QNA, 17 Aug 2025). Import files: estimate from customs' 2025 declarations by port (General Authority of Customs, open data): 200,363 at the sea ports and 234,431 at Abu Samra of every kind, and the commercial share of the air cargo office's 2.7m, most of them courier entries; courier and postal parcels left out. Clearance time: World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator. Release within an hour: 97% of declarations (General Authority of Customs, newsletter 61, Jun 2025). Customs revenue: General Authority of Customs via QNA (26 Jan 2026). Clearance companies: General Authority of Customs, open data (2025). Banks: Qatar Central Bank, Financial Stability Review 2025. Restricted items: the head of customs (The Peninsula, 14 Dec 2026).":
        'المصدر: الواردات: المجلس الوطني للتخطيط (2025؛ و2024 عبر قنا، 17 أغسطس 2025). ملفات الاستيراد: تقدير من بيانات الجمارك لعام 2025 حسب المنفذ (الهيئة العامة للجمارك، البيانات المفتوحة): 200,363 في الموانئ البحرية و234,431 في أبو سمرة من جميع الأنواع، والحصة التجارية من 2.7 مليون بيان في مكتب الشحن الجوي، معظمها بيانات بريد سريع؛ واستُبعدت طرود البريد السريع والبريد. مدة التخليص: البنك الدولي، مسح المؤسسات في قطر (يونيو 2025–يناير 2026)، مؤشر التجارة في تقرير جاهزية الأعمال (B-READY). الإفراج خلال ساعة: 97% من البيانات (الهيئة العامة للجمارك، النشرة 61، يونيو 2025). الإيرادات الجمركية: الهيئة العامة للجمارك عبر قنا (26 يناير 2026). شركات التخليص: الهيئة العامة للجمارك، البيانات المفتوحة (2025). البنوك: مصرف قطر المركزي، تقرير الاستقرار المالي 2025. البنود المقيّدة: رئيس الهيئة العامة للجمارك (The Peninsula، 14 ديسمبر 2026).',
    "Source: Imports: National Planning Council (2025; 2024 via QNA, 17 Aug 2025). Import files: estimate from customs' 2025 declarations by port (General Authority of Customs, open data): 200,363 at the sea ports and 234,431 at Abu Samra of every kind, and the commercial share of the air cargo office's 2.7m, most of them courier entries; courier and postal parcels left out. Customs revenue: General Authority of Customs via QNA (26 Jan 2026). Release within an hour: 97% of declarations (General Authority of Customs, newsletter 61, Jun 2025). Egypt: WCO News 99 (2022). Clearance time: World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator.":
        'المصدر: الواردات: المجلس الوطني للتخطيط (2025؛ و2024 عبر قنا، 17 أغسطس 2025). ملفات الاستيراد: تقدير من بيانات الجمارك لعام 2025 حسب المنفذ (الهيئة العامة للجمارك، البيانات المفتوحة): 200,363 في الموانئ البحرية و234,431 في أبو سمرة من جميع الأنواع، والحصة التجارية من 2.7 مليون بيان في مكتب الشحن الجوي، معظمها بيانات بريد سريع؛ واستُبعدت طرود البريد السريع والبريد. الإيرادات الجمركية: الهيئة العامة للجمارك عبر قنا (26 يناير 2026). الإفراج خلال ساعة: 97% من البيانات (الهيئة العامة للجمارك، النشرة 61، يونيو 2025). مصر: WCO News، العدد 99 (2022). مدة التخليص: البنك الدولي، مسح المؤسسات في قطر (يونيو 2025–يناير 2026)، مؤشر التجارة في تقرير جاهزية الأعمال (B-READY).',
    "Source: The rules: the GCC Common Customs Tariff as Qatar applies it, Qatar's import approvals, and the GCC and GAFTA rules of origin.":
        'المصدر: قواعد صلة: التعرفة الجمركية الموحدة لدول مجلس التعاون كما تطبّقها قطر، وموافقات الاستيراد في قطر، وقواعد المنشأ الخليجية وقواعد منطقة التجارة الحرة العربية الكبرى.',
    'Source: WTO Trade Policy Review of Qatar (2021): the Trade Facilitation Agreement ratified in June 2017 (Decree No. 81 of 2017); General Authority of Customs and Malomatia (Gulf Times, 24 Dec 2024); Customs Decision No. 3 of 2025 on pre-clearance; the head of customs (The Peninsula, 14 Dec 2026).':
        'المصدر: مراجعة السياسة التجارية لقطر في منظمة التجارة العالمية (2021): التصديق على اتفاقية تيسير التجارة في يونيو 2017 (المرسوم رقم (81) لسنة 2017)؛ الهيئة العامة للجمارك ومعلوماتية (Gulf Times، 24 ديسمبر 2024)؛ قرار الجمارك رقم (3) لسنة 2025 بشأن التخليص المسبق؛ رئيس الهيئة العامة للجمارك (The Peninsula، 14 ديسمبر 2026).',
    'Source: World Bank, Enterprise Survey of Qatar (Jun 2025–Jan 2026), B-READY trade indicator; clearance fee: DHL Express Qatar, rate guide 2026; General Authority of Customs, restricted goods.':
        'المصدر: البنك الدولي، مسح المؤسسات في قطر (يونيو 2025–يناير 2026)، مؤشر التجارة في تقرير جاهزية الأعمال (B-READY)؛ رسم التخليص: DHL Express قطر، دليل الأسعار 2026؛ الهيئة العامة للجمارك، السلع المقيّدة.',
    'The Customs Law allows clearance before arrival and accepts electronic documents as originals (Law No. 10 of 2023)':
        'قانون الجمارك يجيز التخليص قبل الوصول ويقبل المستندات الإلكترونية بوصفها أصولًا (القانون رقم (10) لسنة 2023)',
    'The GCC customs data platform: declaration data exchanged between GCC customs administrations, its first phase in January 2026, completion due by March 2027':
        'منصة البيانات الجمركية الخليجية: تبادل معلومات البيانات الجمركية بين إدارات الجمارك في دول المجلس، مرحلتها الأولى في يناير 2026، واكتمالها متوقع بحلول مارس 2027',
    'The clearing agent files in Al Nadeeb as today, and customs decides there.':
        'يقدّم المخلّص البيان في النديب كما يفعل اليوم، والجمارك تقرّر هناك.',
    'The clearing agent keys the data into Al Nadeeb from copies of the documents and uploads the copies with it.':
        'يُدخل المخلّص البيانات في النديب يدويًا من نسخ المستندات، ويرفع النسخ معها.',
    'The declaration is prepared from checked data; customs decides on release in Al Nadeeb.':
        'يُعدّ البيان من بيانات مفحوصة؛ وتقرّر الجمارك الإفراج في النديب.',
    'The declaration is retyped into Al Nadeeb from scans and photos.':
        'يُعاد إدخال البيان في النديب من النسخ الممسوحة والصور.',
    'The declaration prepared from checked data, and the filing package for Al Nadeeb':
        'البيان مُعدًّا من بيانات مفحوصة، وحزمة التقديم للنديب',
    'The documents complete and checked when the manifest is filed':
        'المستندات مكتملة ومفحوصة عند تقديم بيان الحمولة',
    'The duty at stake on each shipment':
        'فرق الرسوم في كل شحنة',
    "The importer pays 0.2% of each shipment's value, from QAR 50 to QAR 300, once a customs decision makes Sila mandatory in 2027, as CargoX is in Egypt, and QAR 193 for each declaration Sila files as a licensed clearance company. Revenue grows from QAR 71m in 2027 to QAR 148m in 2035.":
        'يدفع المستورد 0.2% من قيمة كل شحنة، بحد أدنى 50 ر.ق وحد أقصى 300 ر.ق، حين يجعل قرار جمركي صلة نظامًا إلزاميًا في 2027، كما هو حال CargoX في مصر؛ وتتقاضى صلة 193 ر.ق عن كل بيان تقدّمه بنفسها بصفتها شركة تخليص مرخّصة. وتنمو الإيرادات من 71 مليون ر.ق في 2027 إلى 148 مليون ر.ق في 2035.',
    'The invoice price is compared with import prices of the same goods; the gap is shown with the duty at stake.':
        'يُقارَن سعر الفاتورة بأسعار استيراد السلع نفسها، ويظهر الفرق مع ما يقابله من رسوم.',
    'The invoice prices these goods well below what Qatar pays for the same product.':
        'تسعّر الفاتورة هذه البضاعة بأقل بكثير مما تستورد به قطر المنتج نفسه.',
    'The manifest is filed 48 hours before a ship arrives and the clearing agent declares from copies of the documents; pre-clearance is open to every mode, on the same copies.':
        'يُقدَّم بيان الحمولة قبل وصول السفينة بـ48 ساعة، ويصرّح المخلّص من نسخ المستندات؛ والتخليص المسبق متاح لكل وسائل النقل، على النسخ نفسها.',
    'The manifest is filed 48 hours before a ship arrives, and pre-clearance is open to every mode. The invoice, the bill of lading and the certificates still reach customs as copies uploaded by the clearing agent, not from the parties that issued them.':
        'يُقدَّم بيان الحمولة قبل وصول السفينة بـ48 ساعة، والتخليص المسبق متاح لكل وسائل النقل. ومع ذلك تصل الفاتورة وسند الشحن والشهادات إلى الجمارك نسخًا يرفعها المخلّص، لا من الجهات التي أصدرتها.',
    'The record shows who signed what, and when; electronic signatures as Decree-Law 16 of 2010 on electronic transactions provides.':
        'يبيّن السجل من وقّع على ماذا ومتى؛ والتوقيعات الإلكترونية وفق ما ينص عليه المرسوم بقانون رقم (16) لسنة 2010 بشأن المعاملات والتجارة الإلكترونية.',
    'The same fee, with the work done before arrival':
        'الرسم نفسه، والعمل منجز قبل الوصول',
    "The single window since 2013 for declarations, risk, payment and the agencies' approvals; clearing agents upload copies of the documents; built with Malomatia, renewed for five years in 2024":
        'النافذة الواحدة منذ 2013 للبيانات والمخاطر والدفع وموافقات الجهات الرقابية؛ ويرفع المخلّصون نسخًا من المستندات؛ أُنشئت بالتعاون مع معلوماتية، وجُدّدت الشراكة معها لخمس سنوات في 2024',
    "The transaction value stays the basis of customs value (Qatar's Customs Law and its executive regulations, the WTO Valuation Agreement); the flag only points the officer to the shipment.":
        'تبقى قيمة الصفقة أساس القيمة الجمركية (قانون الجمارك القطري ولائحته التنفيذية، واتفاقية التقييم لدى منظمة التجارة العالمية)؛ والتنبيه يوجّه الموظف إلى الشحنة فحسب.',
    'Up to QAR 520m':
        'حتى 520 مليون ر.ق',
    'Up to QAR 520m more customs revenue a year at the 13% rise Egypt reported, at no cost to the budget: the importer pays. Customs and the agencies see every import before it lands: undervalued invoices and unbacked duty-free claims found before release, with the duty at stake; inspections planned while the goods are at sea; checked documents for the pre-clearance customs is urging; data from real deals for planning and trade policy. Every decision stays with customs.':
        'حتى 520 مليون ر.ق إيرادات جمركية إضافية سنويًا إذا تحققت زيادة الـ13% التي سجّلتها مصر، دون أي كلفة على الميزانية، لأن المستورد هو من يدفع. وتطّلع الجمارك والجهات الرقابية على كل شحنة واردة قبل وصولها: فتُكتشف قبل الإفراج الفواتير المخفّضة القيمة ومطالبات الإعفاء غير المسندة، مع ما يترتب عليها من رسوم؛ وتُخطَّط المعاينة والبضاعة لا تزال في البحر؛ وتصل مستندات مفحوصة للتخليص المسبق الذي تحثّ عليه الجمارك؛ وتتوفر بيانات من صفقات فعلية للتخطيط والسياسة التجارية. ويبقى القرار للجمارك في كل حالة.',
    "Well below Qatar's import price":
        'أقل بكثير من سعر الاستيراد في قطر',
    "a declaration filed by Sila, the same as DHL's published fee for a formal entry; the data is already checked, nothing is keyed in":
        'للبيان الذي تقدّمه صلة، وهو الرسم نفسه الذي تعلنه DHL للبيان الرسمي؛ والبيانات مفحوصة سلفًا، فلا إدخال يدوي',
    'commercial banks under Qatar Central Bank':
        'بنكًا تجاريًا تحت إشراف مصرف قطر المركزي',
    'customs, Qatar Central Bank, the agencies and the government decide in their own systems; Sila records each decision with its reference.':
        'الجمارك ومصرف قطر المركزي والجهات الرقابية والحكومة تقرّر في أنظمتها؛ وتسجّل صلة كل قرار بمرجعه.',
    "for imports to clear all border agencies, by the World Bank's 2025 survey; in Sila the documents and approvals are complete before arrival":
        'لتخليص الواردات لدى جميع الجهات الحدودية، وفق مسح البنك الدولي 2025؛ وفي صلة تكتمل المستندات والموافقات قبل الوصول',
    'imports in 2025; QAR 130.3bn in 2024':
        'واردات 2025؛ و130.3 مليار ر.ق في 2024',
    'licensed clearance companies, each filing in Al Nadeeb':
        'شركة تخليص مرخّصة، تقدّم كلٌّ منها البيانات في النديب',
    'main container port: Hamad Port, run by QTerminals':
        'ميناء حاويات رئيسي: ميناء حمد، تشغّله QTerminals',
    'more customs revenue a year at the 13% rise Egypt reported, on about QAR 4bn; each 1% is QAR 40m':
        'إيرادات جمركية إضافية سنويًا إذا تحققت على نحو 4 مليارات ر.ق زيادةُ الـ13% التي سجّلتها مصر؛ وكل 1% يساوي 40 مليون ر.ق',
    'more customs revenue a year, at the 13% rise Egypt reported; each 1% is QAR 40m':
        'إيرادات جمركية إضافية سنويًا إذا تحققت زيادة الـ13% التي سجّلتها مصر؛ وكل 1% يساوي 40 مليون ر.ق',
    "of the shipment's value, from QAR 50 to QAR 300":
        'من قيمة الشحنة، بحد أدنى 50 ر.ق وحد أقصى 300 ر.ق',
    'receives scans and uploads them with the declaration in Al Nadeeb':
        'يتسلّم نسخًا ممسوحة ويرفعها مع البيان في النديب',
    "restricted tariff items, each needing an agency's approval":
        'بندًا جمركيًا مقيّدًا، يحتاج كلٌّ منها إلى موافقة جهة رقابية',
    'the food and product conformity certificates are in the file before departure; today a missing one is found at the port':
        'شهادات الغذاء ومطابقة المنتجات في الملف قبل المغادرة؛ واليوم تُكتشف الناقصة في الميناء',
    'up to QAR 66m':
        'حتى 66 مليون ر.ق',
    '≈ 185k':
        '≈ 185 ألف',
    '≈ 3 days':
        '≈ 3 أيام',
    '≈ 480k':
        '≈ 480 ألف',
}


def text(core):
    """the Arabic of one text node, or None"""
    return TEXT.get(core)


def bidi(s):
    """set for right to left (plan_ar.bidi, with Qatari riyals, ر.ق): arrows point the way the line reads; a text that opens with a
    figure gets the Arabic letter mark first, so its figures order as Arabic orders them; an amount never breaks from its
    unit"""
    s = s.replace("→", "←")
    if re.match(r"[^A-Za-z؀-ۿ]*\d", s):
        s = "\u061c" + s
    unit = (r"(?:مليون|ملايين|مليار|مليارات|ألف|ر\.ق|ريال|ريالًا|دولار|دولارًا|حاوية|حاويات|شحنة|شحنات|بيان|يومًا|أيام|ساعة|"
            r"ساعات|دقائق|جهة|أطنان|طن|شاحنة|بنكًا|نتيجة)")
    s = re.sub(r"(?<=\d) (?=" + unit + ")", "\u00a0", s)
    return re.sub(r"(?:(?<=مليون)|(?<=ملايين)|(?<=مليار)|(?<=ألف)) (?=ر\.ق|ريال|دولار)", "\u00a0", s)
