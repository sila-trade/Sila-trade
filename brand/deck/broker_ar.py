"""Sila for customs brokers in Arabic: every text of build_broker.py, as DECK_LANG=ar builds it.

The keys are the English texts as the deck renders them. The words are the platform's own Arabic (web/src/lib/sila and
its screens): المخلّص الجمركي for the broker, مكتب التخليص for the brokerage, التفويض for its appointment, الملف for a
shipment's file, ورقة البيان for the declaration sheet, حزمة التقديم for the filing package, النظام الجمركي for the customs
system, الجهات الرقابية for the agencies, الإفراج for release, البصمة الرقمية for a fingerprint. Plural of respect for
the reader (أنتم), as every screen of the platform.
"""
import plan_ar

TITLE = "صلة للمخلّصين الجمركيين"

TEXT = {
    # 1 cover, and the close
    "Sila for customs brokers": "صلة للمخلّصين الجمركيين",
    "Every client file, checked before you declare": "كل ملف لعملائكم مفحوص قبل أن تقدّموا البيان",
    "Sila": "صلة",
    "sila.team.kw@gmail.com": "sila.team.kw@gmail.com",
    "Source: The Sila platform as it runs, with sample companies and files.": "المصدر: منصة صلة كما تعمل، بشركات وملفات نموذجية.",

    # 2 in one page
    "Declare from documents checked before they reach you": "قدّموا البيان من مستندات فُحصت قبل أن تصلكم",
    "Sila is a trade and customs platform.": "صلة منصة للتجارة والجمارك.",
    "Each shipment, by sea, air or land and from any origin, has one file, and every party to it sends its documents into that file, through Sila.":
        "لكل شحنة، بحرًا أو جوًا أو برًا ومن أي منشأ، ملف واحد، ويرسل كل طرف فيها مستنداته إلى هذا الملف عبر صلة.",
    "Each document is checked as it arrives.": "يُفحص كل مستند فور وصوله.",
    "Fixed rules compare it with the other documents and Kuwait's tariff. What is wrong goes back to whoever sent it, while the goods are on their way.":
        "تقارنه قواعد ثابتة بالمستندات الأخرى وبالتعريفة الجمركية الكويتية، وما كان فيه خطأ يعود إلى من أرسله والبضاعة لا تزال في طريقها.",
    "Ready to clear on arrival.": "الشحنة جاهزة للتخليص فور وصولها.",
    "Documents are collected and checked while the goods are in transit and, with your client's consent, customs and the agencies review the file before arrival. Any inspection and the duty are known in advance, and you declare as soon as the goods arrive, in the customs system as you do today.":
        "تُجمع المستندات وتُفحص والبضاعة في الطريق، وبموافقة عميلكم تراجع الجمارك والجهات الرقابية الملف قبل الوصول. وتُعرف أي معاينة والرسوم مسبقًا، فتقدّمون البيان فور وصول البضاعة، في النظام الجمركي كما تفعلون اليوم.",
    "Each document from whoever issues it": "كل مستند من الجهة التي تصدره",
    "Supplier": "المورد",
    "Forwarder": "وكيل الشحن",
    "Shipping agent": "الوكيل الملاحي",
    "Your client": "عميلكم",
    "Sends each document on to you, by hand or automatically": "يرسل إليكم كل مستند، يدويًا أو تلقائيًا",
    "Adds its own permits, and sends each document on to you, by hand or automatically":
        "يضيف تصاريحه، ويرسل إليكم كل مستند، يدويًا أو تلقائيًا",
    "Its bank": "بنكه",
    "Releases the documents once paid, under a credit or a collection": "يُفرج عن المستندات بعد السداد، في الاعتماد المستندي أو التحصيل المستندي",
    "Your office": "مكتبكم",
    "Your team prepares the declaration sheet; you approve it": "يُعدّ فريقكم ورقة البيان، وتعتمدونها أنتم",
    "You file in the customs system": "تقدّمون البيان في النظام الجمركي",
    "Customs decides": "القرار للجمارك",

    # 3 what changes for you
    "Your office stops chasing, retyping and correcting": "مكتبكم بلا ملاحقة ولا إعادة إدخال ولا تصحيح",
    "Today": "اليوم",
    "With Sila": "مع صلة",
    "You chase the supplier, the forwarder and the shipping agent for documents, on WhatsApp and e-mail.":
        "تلاحقون المورد ووكيل الشحن والوكيل الملاحي لطلب المستندات، عبر واتساب والبريد الإلكتروني.",
    "You retype the declaration from scans and photos.": "تعيدون إدخال البيان من نسخ ممسوحة وصور.",
    "Errors show up after you file, as questions from customs.": "تظهر الأخطاء بعد تقديم البيان، في صورة أسئلة من الجمارك.",
    "Each client's papers and files sit across chats, inboxes and folders.": "أوراق كل عميل وملفاته موزّعة بين المحادثات والبريد والمجلدات.",
    "Each party sends its own documents into the file. Sila asks them, and chases whoever is late.":
        "يرسل كل طرف مستنداته إلى الملف بنفسه، وتطلبها صلة منهم وتتابع من يتأخر.",
    "The declaration's values come ready to copy, from documents their senders confirmed.":
        "تصلكم قيم البيان جاهزة للنسخ، من مستندات أكّدها مرسلوها.",
    "Each document is checked as it arrives. What is wrong goes back to whoever sent it, before you declare.":
        "يُفحص كل مستند فور وصوله، وما كان فيه خطأ يعود إلى من أرسله قبل أن تقدّموا البيان.",
    "Every client's files, papers and messages are on one desk, for your whole team.":
        "ملفات كل عملائكم وأوراقهم ورسائلهم في مكتب واحد، لفريقكم كله.",
    "Free for brokers, for every client and every file.": "مجانًا للمخلّصين، لكل عميل ولكل ملف.",

    # 4 appointments
    "Clients appoint you in Sila, and their documents come to you": "يفوّضكم عملاؤكم في صلة، وتصلكم مستنداتهم",
    "Appointed once, signed": "تفويض واحد موقَّع",
    "Your client signs your appointment in Sila once. It stands for every shipment it asks you to clear, until either of you ends it.":
        "يوقّع عميلكم تفويضكم في صلة مرة واحدة، ويسري على كل شحنة يطلب منكم تخليصها، إلى أن ينهيه أحد الطرفين.",
    "Each shipment in brief": "موجز كل شحنة",
    "Before you answer: the route and dates, the terms, the goods by tariff line, the approvals and the documents.":
        "قبل أن تردّوا: المسار والمواعيد، وشرط التسليم، والبضاعة حسب البند الجمركي، والموافقات والمستندات.",
    "Accept or decline": "القبول أو الاعتذار",
    "A new client, and each shipment. If you decline, the client is told and chooses another broker.":
        "للعميل الجديد، ولكل شحنة. وإن اعتذرتم يُبلَّغ العميل ويختار مخلّصًا آخر.",
    "Each document goes where it is used, with nobody forwarding it": "يصل كل مستند إلى حيث يُستخدم، دون أن يعيد أحد إرساله",
    "With one consent on the file, your client's documents go on as they come in, each to the parties that use it.":
        "بموافقة واحدة على الملف، تُرسل مستندات عميلكم فور وصولها، كلٌّ منها إلى الأطراف التي تستخدمه.",
    "the documents you declare from": "المستندات التي تقدّمون البيان منها",
    "Customs and the agencies": "الجمارك والجهات الرقابية",
    "the documents each reviews, before the goods arrive": "المستندات التي تراجعها كل جهة، قبل وصول البضاعة",
    "Whoever had a document": "من كان لديه مستند",
    "its corrected version, your client's bank included": "نسخته المصحّحة، بما في ذلك بنك عميلكم",
    "A client's shipment, in brief, before you answer": "موجز شحنة أحد العملاء، قبل أن تردّوا",

    # 5 the desk
    "The desk shows what needs you across every client": "يعرض المكتب ما ينتظركم لدى كل عملائكم",
    "Your next step on every file": "خطوتكم التالية في كل ملف",
    "A client to answer, a declaration to prepare, approve or file, a question from customs: each opens where you act.":
        "عميل ينتظر ردكم، أو بيان للإعداد أو الاعتماد أو التقديم، أو سؤال من الجمارك: كلٌّ منها يُفتح حيث تتخذون الإجراء.",
    "Every client at a glance": "كل عملائكم في لمحة",
    "Its open files, what each still needs and what is ready to declare, without opening one.":
        "ملفاته المفتوحة، وما ينقص كلًّا منها، وما هو جاهز للبيان، دون أن تفتحوا أيًّا منها.",
    "Arrivals and what is due": "مواعيد الوصول والمستندات المستحقة",
    "Every client's arrivals by date, and each document still owed, soonest first.":
        "شحنات كل عملائكم بحسب موعد وصولها، وكل مستند لم يصل بعد، الأقرب موعدًا أولًا.",
    "New work from here": "عمل جديد من هنا",
    "Open a file for a client, or invite a new client by e-mail.": "افتحوا ملفًا لعميل، أو ادعوا عميلًا جديدًا بالبريد الإلكتروني.",

    # 6 a client's profile
    "Answer any client at a glance, and never ask for the same paper twice": "أجيبوا أي عميل في لمحة، ولا تطلبوا منه الورقة نفسها مرتين أبدًا",
    "Where every file stands, on one page": "وضع كل ملف، في صفحة واحدة",
    "Each open file, what each party still owes and by when, and any document being corrected: the answer to your client's call, without opening a file.":
        "كل ملف مفتوح، وما لا يزال على كل طرف وموعده، وأي مستند قيد التصحيح: جوابكم حين يتصل عميلكم، دون فتح أي ملف.",
    "Company papers, asked for once": "أوراق الشركة، تُطلب مرة واحدة",
    "Its commercial registration, import licence, signature authentication and chamber membership, kept with their expiry dates and added to every new file. One about to expire shows in time to renew it.":
        "سجله التجاري ورخصة الاستيراد واعتماد التوقيع وعضوية غرفة التجارة، محفوظة بتواريخ انتهائها وتُضاف إلى كل ملف جديد، وما قارب الانتهاء منها يظهر في وقت يسمح بتجديده.",

    # 7 signed and sealed
    "Every document arrives signed by its sender and sealed against change": "يصل كل مستند موقَّعًا من مرسله ومحميًّا من أي تغيير",
    "Each party sends its own": "كل طرف يرسل مستنداته",
    "The supplier, the forwarder and the shipping agent each send their documents into the file, from a link if they have no account.":
        "يرسل كلٌّ من المورد ووكيل الشحن والوكيل الملاحي مستنداته إلى الملف، عبر رابط إن لم يكن له حساب.",
    "Signed and sealed": "موقَّع ومختوم",
    "Each document is signed by the person who sent it and sealed by its fingerprint: nobody can alter or adjust it between the parties.":
        "يوقّع كل مستند الشخصُ الذي أرسله، وتختمه بصمته الرقمية، فلا يستطيع أحد تعديله أو تغييره بين الأطراف.",
    "A correction is a new version": "التصحيح نسخة جديدة",
    "It comes from its sender again, and every version stays on the file.": "يأتي من مرسله مرة أخرى، وتبقى كل نسخة في الملف.",
    "Customs sees the same file before arrival": "ترى الجمارك الملف نفسه قبل الوصول",
    "With your client's consent, customs and the agencies read the signed documents while the goods travel, and ask you their questions on the file.":
        "بموافقة عميلكم، تطّلع الجمارك والجهات الرقابية على المستندات الموقَّعة والبضاعة في الطريق، وتوجّه إليكم أسئلتها في الملف.",
    "A shipping agent's delivery order, checked by its fingerprint on Sila's verify page": "إذن تسليم صادر عن وكيل ملاحي، يُتحقَّق منه ببصمته الرقمية في صفحة التحقق في صلة",
    "A question from customs about a client's invoice, on your desk": "سؤال من الجمارك عن فاتورة أحد العملاء، في مكتبكم",

    # 8 checks
    "Errors are caught before you declare, and put right by whoever sent them": "تُكتشف الأخطاء قبل تقديم البيان، ويصحّحها من أرسلها",
    "The checks on a file, each with the documents it compared": "فحوصات أحد الملفات، كلٌّ منها مع المستندات التي قارنها",
    "A document its sender is correcting: nothing for you to do": "مستند يصحّحه مرسله: لا شيء مطلوب منكم",
    "Holds your approval until put right": "يوقف اعتمادكم حتى يُصحَّح",
    "Sent back to its sender with the reason; you approve once the corrected one is in.": "يعود إلى مرسله مع السبب، وتعتمدون البيان بعد وصول المستند المصحّح.",
    "A required document not in yet": "مستند مطلوب لم يصل بعد",
    "An invoice that doesn't add up": "فاتورة لا تتطابق مجاميعها",
    "A document already used on another file": "مستند سبق استخدامه في ملف آخر",
    "A consignee who isn't the import licence's holder": "مرسل إليه ليس صاحب رخصة الاستيراد",
    "A code not in Kuwait's tariff, or goods it prohibits": "رمز غير موجود في التعريفة الجمركية الكويتية، أو بضاعة تحظرها",
    "A certificate out of date on arrival": "شهادة منتهية الصلاحية عند الوصول",
    "Flagged for you to weigh": "تنبيهات تقدّرونها أنتم",
    "Your call: approving past a flag is recorded on the file.": "القرار لكم، والاعتماد رغم التنبيه يُسجَّل في الملف.",
    "Weights a kilogram or more apart, or packages that differ": "أوزان يختلف بعضها عن بعض بكيلوغرام أو أكثر، أو عدد طرود مختلف",
    "An invoice that differs from the exporter's export declaration": "فاتورة تختلف عن بيان التصدير الخاص بالمصدّر",
    "An origin the documents don't agree on": "منشأ لا تتفق عليه المستندات",
    "Goods that differ from what the file declares": "بضاعة تختلف عمّا يذكره الملف",
    "A value Sila read that its sender hasn't confirmed": "قيمة قرأتها صلة ولم يؤكّدها مرسلها",
    "You don't chase the correction, and customs doesn't find the error after you file.": "لا تلاحقون التصحيح، ولا تكتشف الجمارك الخطأ بعد تقديمكم البيان.",

    # 9 Autofill
    "Documents reach you as data their senders confirmed, not scans to retype": "تصلكم المستندات بيانات أكّدها مرسلوها، لا نسخًا ممسوحة تعيدون إدخالها",
    "A supplier's commercial invoice, read by Autofill, before the supplier signs it": "فاتورة تجارية لمورد، قرأها الملء التلقائي، قبل أن يوقّعها المورد",
    "The sender uploads its document": "يرفع المرسل مستنده",
    "The supplier, the forwarder or the shipping agent, on its request in Sila.": "المورد أو وكيل الشحن أو الوكيل الملاحي، عبر طلبه في صلة.",
    "Autofill reads it into the form": "يقرؤه الملء التلقائي ويملأ النموذج",
    "Each field Sila filled is tinted; a value read with low confidence is marked.": "كل حقل ملأته صلة مُظلَّل، والقيمة المقروءة بثقة منخفضة مُعلَّمة.",
    "The sender checks and signs": "يراجع المرسل ويوقّع",
    "Against the document beside the form: it corrects what is wrong, and only it confirms a marked value.":
        "مقابل المستند المعروض بجانب النموذج: يصحّح ما فيه خطأ، ولا يؤكّد القيمة المعلَّمة إلا هو.",
    "You get the data": "تصلكم البيانات",
    "On your declaration sheet as its sender confirmed it, with nothing to retype.": "في ورقة البيان كما أكّدها مرسلها، دون أي إعادة إدخال.",
    "Fixed rules, not AI judgement.": "قواعد ثابتة، لا تقدير للذكاء الاصطناعي.",
    "Sila's reading only fills the sender's form; every check is a fixed rule that gives the same answer every time.":
        "قراءة صلة تملأ نموذج المرسل فقط، وكل فحص قاعدة ثابتة تعطي الجواب نفسه في كل مرة.",

    # 10 the sheet and the filing package
    "File without retyping: every value ready to copy, one package to attach": "قدّموا البيان دون إعادة إدخال: كل قيمة جاهزة للنسخ، وملف تقديم واحد للإرفاق",
    "Every value ready to copy": "كل قيمة جاهزة للنسخ",
    "Grouped as on the customs declaration, each with a copy button: you key the customs system from the sheet, not from scans.":
        "مرتّبة كما في البيان الجمركي، ولكلٍّ منها زر نسخ: تُدخلون البيان في النظام الجمركي من الورقة، لا من النسخ الممسوحة.",
    "Each value names its document": "كل قيمة تذكر مستندها",
    "The checked document it came from is beside it, so a question from customs is answered from the file.":
        "المستند المفحوص الذي أُخذت منه بجانبها، فيُجاب عن سؤال الجمارك من الملف.",
    "One filing package to attach": "ملف تقديم واحد للإرفاق",
    "The check report, the declaration values and the signed documents in one PDF, which customs can verify on Sila; or each document on its own.":
        "تقرير الفحص وقيم البيان والمستندات الموقَّعة في ملف PDF واحد تستطيع الجمارك التحقق منه في صلة، أو كل مستند على حدة.",
    "Your client sees it filed": "يرى عميلكم أن البيان قُدِّم",
    "Record the temporary declaration number, and your client and your team see it on the file.": "سجّلوا رقم البيان المؤقت، فيراه عميلكم وفريقكم في الملف.",
    "Sila isn't connected to the customs system: you file there, as today, and customs decides there.":
        "صلة غير مرتبطة بالنظام الجمركي: تقدّمون البيان فيه كما تفعلون اليوم، وفيه تتخذ الجمارك قرارها.",

    # 11 codes, value, duty, agencies
    "Know the codes, the duty and the agencies' plans before the goods land": "اعرفوا الرموز والرسوم وخطط الجهات الرقابية قبل وصول البضاعة",
    "Codes checked before you declare": "رموز مفحوصة قبل تقديم البيان",
    "Each line's 12-digit code against Kuwait's tariff, with its description, its rate and the agencies it names. A code not in the tariff, or goods it prohibits, is caught before you file.":
        "يُفحص رمز كل بند، المكوّن من 12 رقمًا، مقابل التعريفة الجمركية الكويتية، مع وصفه ونسبة رسمه والجهات الرقابية التي يذكرها. والرمز غير الموجود في التعريفة، أو البضاعة التي تحظرها، يُكتشف قبل التقديم.",
    "Your client's duty, before the goods land": "رسوم عميلكم، قبل وصول البضاعة",
    "The customs value and the estimated duty, at the Central Bank of Kuwait's rates, so your client knows what to pay. The customs system makes the final calculation.":
        "القيمة الجمركية والرسوم التقديرية، بأسعار صرف بنك الكويت المركزي، ليعرف عميلكم ما سيدفعه. والحساب النهائي للنظام الجمركي.",
    "Agencies ready well before arrival": "جهات رقابية مستعدة قبل الوصول بوقت كافٍ",
    "Each agency reads the documents while the goods travel and knows what to test, and how, well in advance. Any inspection or sampling is set with its day, so arrival runs smoothly: you and your client know what happens, and when.":
        "تطّلع كل جهة رقابية على المستندات والبضاعة في الطريق، فتعرف ما تفحصه وكيف قبل الوصول بوقت كافٍ. وتُحدَّد أي معاينة أو أخذ عينات بموعده، فيسير الوصول بسلاسة، وتعرفون أنتم وعميلكم ما سيجري، ومتى.",

    # 12 the library
    "Kuwait's import rules in one place: advise clients before they ship": "قواعد الاستيراد في الكويت في مكان واحد: أرشدوا عملاءكم قبل الشحن",
    "The tariff, line by line": "التعريفة، بندًا بندًا",
    "Each code's duty, prohibitions, the approvals it needs and any trade measure in force, in Arabic and English.":
        "رسوم كل رمز ومحظوراته والموافقات التي يحتاجها وأي إجراء تجاري نافذ عليه، بالعربية والإنجليزية.",
    "What each agency requires": "ما تطلبه كل جهة رقابية",
    "The certificates and tests each body asks of the goods, with the law and the article behind it.":
        "الشهادات والفحوص التي تطلبها كل جهة من البضاعة، مع القانون والمادة التي يستند إليها الطلب.",
    "Customs circulars, by subject": "التعاميم الجمركية حسب الموضوع",
    "Every circular in force, found by its subject.": "كل تعميم نافذ، يُبحث عنه بموضوعه.",
    "Kept current": "محدّثة باستمرار",
    "Sila follows the regulators' published sources, and the checks on your files change with them.":
        "تتابع صلة ما تنشره الجهات التنظيمية، وتتغيّر الفحوص على ملفاتكم معه.",
    "Before your client buys:": "قبل أن يشتري عميلكم:",
    "the approvals to get and the rate of duty, from the same rules customs and the agencies read.":
        "الموافقات اللازمة ونسبة الرسم، من القواعد نفسها التي تقرؤها الجمارك والجهات الرقابية.",

    # 13 your team and every file
    "Declarations prepared by your staff, approved by your brokers": "بيانات يُعدّها موظفوكم ويعتمدها مخلّصوكم",
    "Your staff prepare": "موظفوكم يُعدّون",
    "Anyone in your office prepares the declaration sheet from the checked documents; you are told when one waits for your approval.":
        "يُعدّ أي موظف في مكتبكم ورقة البيان من المستندات المفحوصة، وتُبلَّغون حين تنتظر إحداها اعتمادكم.",
    "Only a broker approves": "لا يعتمد البيان إلا المخلّص",
    "A declaration is approved only by a broker on your team, with their signature; your staff can't. The signature stays on the file.":
        "لا يعتمد البيان إلا مخلّص من فريقكم بتوقيعه، ولا يملك ذلك سائر الموظفين، ويبقى التوقيع في الملف.",
    "Each person's work, on record": "عمل كل شخص، مسجَّل",
    "Every step on every file, with who took it and when: what each person prepared and approved.":
        "كل خطوة في كل ملف، ومن قام بها ومتى: ما أعدّه كل شخص وما اعتمده.",
    "Any file, found at once": "أي ملف، في الحال",
    "Search by file, invoice, bill of lading, goods or company; declared files stay under Archive.":
        "ابحثوا برقم الملف أو الفاتورة أو سند الشحن أو البضاعة أو الشركة، وتبقى الملفات التي قُدّم بيانها في الأرشيف.",
    "Your office software": "برامج مكتبكم",
    "API keys that read your files, or act, as the person who made them. A key never signs.":
        "مفاتيح API تقرأ ملفاتكم أو تتخذ الإجراءات باسم الشخص الذي أنشأها، ولا يوقّع المفتاح أبدًا.",

    # 13 what you need to start
    "Start free, with your brokerage's four papers": "ابدأوا مجانًا، بأوراق مكتبكم الأربع",
    "Register your brokerage": "سجّلوا مكتبكم",
    "Its details and the papers below, uploaded as PDFs or photos.": "بياناته والأوراق أدناه، تُرفع ملفات PDF أو صورًا.",
    "Sila verifies it": "توثّقه صلة",
    "Each paper is checked with its issuer before your brokerage works on a file.": "يُتحقَّق من كل ورقة لدى الجهة المصدرة قبل أن يعمل مكتبكم على أي ملف.",
    "Add your team": "أضيفوا فريقكم",
    "Each person by e-mail. Each broker who approves declarations adds their own licence.": "كل شخص ببريده الإلكتروني، وكل مخلّص يعتمد البيانات يضيف رخصته.",
    "Bring your clients": "ادعوا عملاءكم",
    "Invite them by e-mail, or they appoint you from Sila.": "بالبريد الإلكتروني، أو يفوّضونكم هم من صلة.",
    "What you need": "ما تحتاجون إليه",
    "Paper": "الورقة",
    "Issued by": "الجهة المصدرة",
    "Commercial registration": "السجل التجاري",
    "Ministry of Commerce and Industry": "وزارة التجارة والصناعة",
    "Customs broker licence": "رخصة التخليص الجمركي",
    "General Administration of Customs": "الإدارة العامة للجمارك",
    "Signature authentication": "اعتماد التوقيع",
    "Kuwait Chamber of Commerce and Industry": "غرفة تجارة وصناعة الكويت",
    "Chamber of commerce membership": "عضوية غرفة التجارة",
    "And for your team: an e-mail address for each person, and each broker who approves declarations, their own customs broker licence.":
        "ولفريقكم: بريد إلكتروني لكل شخص، ولكل مخلّص يعتمد البيانات رخصة التخليص الجمركي الخاصة به.",
    "Free for brokers": "مجاني للمخلّصين",
    "No fee to register, to work your clients' files or to add your team.": "لا رسوم على التسجيل، ولا على العمل في ملفات عملائكم، ولا على إضافة فريقكم.",
    "A browser, on a computer or a phone": "متصفح، على حاسوب أو هاتف",
    "Nothing to install.": "دون تثبيت أي برنامج.",
    "Arabic and English": "العربية والإنجليزية",
    "Every screen, for everyone on your team.": "كل الشاشات، لكل فرد في فريقكم.",
}


def text(core):
    return TEXT.get(core)


bidi = plan_ar.bidi
