# Message catalogue

Every notice and e-mail Sila sends about a file, by who is told. Generated from `server/test/spec/messages.json`
(`scripts/messages/merge.mjs`), which every walk is checked against. `{file}`, `{goods}`, `{name}`, `{ref}`, `{date}` and `{n}` stand
for the file's particulars.

## To the agent (15)

| English | Arabic | E-mail |
|---|---|---|
| {bill} endorsed · {file} | ظُهّر {bill} · {file} | notice only |
| {bill} surrendered to you for delivery · {file} | سُلّم إليكم {bill} لاستلام البضاعة · {file} | ebl |
| {bill} transferred · {file} | نُقل {bill} · {file} | notice only |
| {name} gave its release to you for {name} · {file} | {name} أعطى إفراجه إليكم لصالح {name} · {file} | update |
| {name} gave its release to you for Al Rawdah Foods, Kuwait · {file} | {name} أعطى إفراجه إليكم لصالح Al Rawdah Foods, Kuwait · {file} | update |
| {name} names you as the airline's cargo agent | سمّاكم المخلّص {name} بصفة وكيل الشحن لشركة الطيران | notice only |
| {name} names you as the airline's cargo agent · {file} | سمّاكم المورد {name} بصفة وكيل الشحن لشركة الطيران · {file} | documents_asked |
| {name} names you as the forwarder's agent at the airport | سمّاكم وكيل الشحن {name} بصفة وكيل الشحن في المطار | notice only |
| {name} names you as the forwarder's agent at the airport · {file} | سمّاكم وكيل الشحن {name} بصفة وكيل الشحن في المطار · {file} | documents_asked |
| {name} names you as the forwarder's agent at the port | سمّاكم وكيل الشحن {name} بصفة وكيل الشحن في ميناء الوصول | notice only |
| {name} names you as the forwarder's agent at the port · {file} | سمّاكم وكيل الشحن {name} بصفة وكيل الشحن في ميناء الوصول · {file} | documents_asked |
| {name} names you as the shipping agent | سمّاكم الخط الملاحي {name} بصفة الوكيل الملاحي | notice only |
| {name} names you as the shipping agent · {file} | سمّاكم المستورد {name} بصفة الوكيل الملاحي · {file} | documents_asked |
| Cancelled · {file} | أُلغي · {file} | update |
| Original bills of lading received · {file} | استُلمت أصول {bill} · {file} | update |

## To the broker (50)

| English | Arabic | E-mail |
|---|---|---|
| {bill} endorsed · {file} | ظُهّر {bill} · {file} | notice only |
| {bill} submitted · {file} | قُدّم {bill} · {file} | received |
| {bill} surrender accepted · {file} | قُبل تسلّم {bill} · {file} | notice only |
| {bill} surrendered for delivery · {file} | سُلّم {bill} لاستلام البضاعة · {file} | notice only |
| {bill} transferred · {file} | نُقل {bill} · {file} | notice only |
| {bill}: {name} issues it in {name} · {file} | {bill}: يصدره {name} في {name} · {file} | notice only |
| {bill}: {name} sends it · {file} | {bill}: يرسلها {name} · {file} | notice only |
| {name} accepted the order | قبل المورد {name} الطلب | notice only |
| {name} accepted the order · {file} | قبل المورد {name} الطلب · {file} | update |
| {name} asks · {file} | {name} تسأل · {file} | notice only |
| {name} asks you to clear shipment {file} | يطلب المستورد {name} أن تخلّصوا الشحنة {file} | appointment_asked |
| {name} corrected the shipment's details · {file} | صحّح المستورد {name} تفاصيل الشحنة · {file} | update |
| {name} declined the booking · {file} | اعتذر وكيل الشحن {name} عن الحجز · {file} | declined |
| {name} declined the order · {file} | اعتذر المورد {name} عن الطلب · {file} | declined |
| {name} marked the goods released by customs · {file} | سجّل المستورد {name} إفراج {name} عن البضاعة · {file} | update |
| {name} sent the originals · {file} | أرسل المورد {name} الأصول · {file} | bank_act, update |
| {name} sent you {n} documents · {file} | أرسل المستورد {name} إليكم مستندين · {file} | released |
| {name} sent you the {bill} · {file} | أرسل المستورد {name} إليكم {bill} · {file} | released |
| {name} sent you the air waybill · {file} | أرسل المستورد {name} إليكم وثيقة الشحن الجوي · {file} | released |
| {name} sent you the Arab certificate of origin (GAFTA) · {file} | أرسل المستورد {name} إليكم شهادة المنشأ العربية (منطقة التجارة الحرة العربية) · {file} | released |
| {name} sent you the certificate of analysis · {file} | أرسل المستورد {name} إليكم شهادة التحليل · {file} | released |
| {name} sent you the certificate of origin · {file} | أرسل المستورد {name} إليكم شهادة المنشأ · {file} | released |
| {name} sent you the commercial invoice · {file} | أرسل المستورد {name} إليكم الفاتورة التجارية · {file} | released |
| {name} sent you the corrected commercial invoice · {file} | أرسل المستورد {name} إليكم الفاتورة التجارية بعد تصحيحها · {file} | released |
| {name} sent you the freight invoice · {file} | أرسل المستورد {name} إليكم فاتورة الشحن · {file} | released |
| {name} sent you the GCC certificate of origin · {file} | أرسل المستورد {name} إليكم شهادة المنشأ الخليجية · {file} | released |
| {name} sent you the halal certificate · {file} | أرسل المستورد {name} إليكم شهادة الحلال · {file} | released |
| {name} sent you the health certificate · {file} | أرسل المستورد {name} إليكم الشهادة الصحية · {file} | released |
| {name} sent you the import permit ({name}) · {file} | أرسل المستورد {name} إليكم إذن استيراد (الهيئة العامة للزراعة) · {file} | released |
| {name} sent you the import permit (PAAF) · {file} | أرسل المستورد {name} إليكم إذن استيراد (الهيئة العامة للزراعة) · {file} | released |
| {name} sent you the insurance certificate or policy · {file} | أرسل المستورد {name} إليكم شهادة التأمين أو وثيقة التأمين · {file} | released |
| {name} sent you the packing list · {file} | أرسل المستورد {name} إليكم قائمة التعبئة · {file} | released |
| {name} sent you the phytosanitary certificate · {file} | أرسل المستورد {name} إليكم شهادة الصحة النباتية · {file} | released |
| {name} sent you the proforma invoice (no commercial value) · {file} | أرسل المستورد {name} إليكم فاتورة مبدئية (بدون قيمة تجارية) · {file} | released |
| {name} sent you the release request letter ({name}) · {file} | أرسل المستورد {name} إليكم كتاب طلب الإفراج ({name}) · {file} | released |
| {name} sent you the release request letter (Ministry of Health) · {file} | أرسل المستورد {name} إليكم كتاب طلب الإفراج (وزارة الصحة) · {file} | released |
| {name} sent you the road consignment note (CMR) · {file} | أرسل المستورد {name} إليكم سند النقل البري (CMR) · {file} | released |
| {name} sent you the temperature records · {file} | أرسل المستورد {name} إليكم سجلات درجات الحرارة · {file} | released |
| {name} sent you the type approval (CITRA) · {file} | أرسل المستورد {name} إليكم اعتماد النوع (هيئة الاتصالات) · {file} | released |
| Cancelled · {file} | أُلغي · {file} | update |
| Certificate of analysis submitted · {file} | قُدّمت شهادة التحليل · {file} | received |
| Commercial invoice submitted · {file} | قُدّمت الفاتورة التجارية · {file} | received |
| Delivery order submitted · {file} | قُدّم إذن التسليم · {file} | received |
| Forwarder: {name} sends the transport document · {file} | وكيل الشحن: يرسل {name} مستند النقل · {file} | notice only |
| New dates · {file} | مواعيد جديدة · {file} | update |
| Original bills of lading received · {file} | استُلمت أصول {bill} · {file} | update |
| Original certificates received · {file} | استُلمت أصول الشهادات · {file} | update |
| Proforma invoice submitted · {file} | قُدّمت الفاتورة المبدئية · {file} | received |
| Ready to declare · {file} | جاهز للبيان · {file} | ready |
| Reviewed by customs before arrival · {file} | راجعته {name} قبل الوصول · {file} | notice only |

## To the clearance (3)

| English | Arabic | E-mail |
|---|---|---|
| {name} asks you to arrange the customs clearance | يطلب المستورد {name} أن ترتّبوا التخليص الجمركي | notice only |
| {name} asks you to arrange the customs clearance · {file} | يطلب المستورد {name} أن ترتّبوا التخليص الجمركي · {file} | clearance_asked |
| Cancelled · {file} | أُلغي · {file} | update |

## To the customs (5)

| English | Arabic | E-mail |
|---|---|---|
| Declaration approved · {file} | اعتُمد البيان · {file} | update |
| Filed in the customs system · {file} | قُدّم في النظام الجمركي · {file} | notice only |
| New file sent in | ملف جديد مرسل | notice only |
| Release recorded · {file} | سُجّل الإفراج · {file} | notice only |
| Your question was answered | أُجيب عن سؤالكم | notice only |

## To the forwarder (23)

| English | Arabic | E-mail |
|---|---|---|
| {bill} endorsed · {file} | ظُهّر {bill} · {file} | notice only |
| {bill} surrender accepted · {file} | قُبل تسلّم {bill} · {file} | notice only |
| {bill} surrendered for delivery · {file} | سُلّم {bill} لاستلام البضاعة · {file} | notice only |
| {bill} surrendered to you for delivery · {file} | سُلّم إليكم {bill} لاستلام البضاعة · {file} | ebl |
| {bill} transferred · {file} | نُقل {bill} · {file} | notice only |
| {name} asks you to arrange the customs clearance | يطلب المستورد {name} أن ترتّبوا التخليص الجمركي | notice only |
| {name} asks you to arrange the customs clearance · {file} | يطلب المستورد {name} أن ترتّبوا التخليص الجمركي · {file} | clearance_asked |
| {name} needs {n} document | يطلب المستورد {name} مستنداً واحداً | notice only |
| {name} needs {n} document · {file} | يطلب المورد {name} مستنداً واحداً · {file} | documents_asked |
| {name} needs {n} documents | يطلب المستورد {name} مستندين | notice only |
| {name} needs {n} documents · {file} | يطلب المستورد {name} مستندين · {file} | documents_asked |
| {name} needs your freight invoice | يطلب المستورد {name} فاتورة الشحن | notice only |
| {name} needs your freight invoice · {file} | يطلب المستورد {name} فاتورة الشحن · {file} | documents_asked |
| {name} sent you {n} documents · {file} | أرسل المستورد {name} إليكم مستندين · {file} | released |
| {name} sent you the commercial invoice · {file} | أرسل المستورد {name} إليكم الفاتورة التجارية · {file} | released |
| {name} sent you the packing list · {file} | أرسل المستورد {name} إليكم قائمة التعبئة · {file} | released |
| {name} sent you the proforma invoice (no commercial value) · {file} | أرسل المستورد {name} إليكم فاتورة مبدئية (بدون قيمة تجارية) · {file} | released |
| Book the carriage | احجزوا الشحن | notice only |
| Book the carriage · {file} | احجزوا الشحن · {file} | update |
| Cancelled · {file} | أُلغي · {file} | update |
| Draft {bill} approved · {file} | اعتُمدت مسودة {bill} · {file} | bill_of_lading |
| Original bills of lading received · {file} | استُلمت أصول {bill} · {file} | update |
| Ready to issue the {bill} · {file} | {bill} جاهز للإصدار · {file} | bill_of_lading |

## To the importer (78)

| English | Arabic | E-mail |
|---|---|---|
| {bill} endorsed · {file} | ظُهّر {bill} · {file} | notice only |
| {bill} handed over · {file} | سُلّم {bill} · {file} | notice only |
| {bill} issued · {file} | إصدار {bill} · {file} | bill_of_lading |
| {bill} submitted · {file} | قُدّم {bill} · {file} | received |
| {bill} surrender accepted · {file} | قُبل تسلّم {bill} · {file} | notice only |
| {bill}: {name} issues it in {name} · {file} | {bill}: يصدره {name} في {name} · {file} | notice only |
| {bill}: {name} sends it · {file} | {bill}: يرسلها {name} · {file} | notice only |
| {name} accepted amendment {n} · {file} | قبلت {name} التعديل {n} · {file} | update |
| {name} accepted shipment {file} | قبل المخلّص {name} الشحنة {file} | appointment_answered |
| {name} accepted the documents as complying · {file} | قبل {name} المستندات مطابقةً · {file} | decision |
| {name} accepted the order | قبل المورد {name} الطلب | notice only |
| {name} accepted the order · {file} | قبل المورد {name} الطلب · {file} | update |
| {name} accepted your appointment | قبل المخلّص {name} تفويضكم | notice only |
| {name} accepted your appointment · {file} | قبل المخلّص {name} تفويضكم · {file} | appointment_answered |
| {name} agreed to handle the collection · {file} | قبل {name} التحصيل · {file} | update |
| {name} asks · {file} | {name} تسأل · {file} | notice only |
| {name} asks you to accept the draft for USD {n}{ref} · {file} | يطلب {name} قبولكم الكمبيالة بمبلغ USD {n}{ref} · {file} | presented |
| {name} asks you to pay USD {n}{ref} for {name}' documents · {file} | يطلب {name} سداد USD {n}{ref} مقابل مستندات {name} · {file} | presented |
| {name} asks you to pay USD {n}{ref} for {name}'s documents · {file} | يطلب {name} سداد USD {n}{ref} مقابل مستندات {name} · {file} | presented |
| {name} confirmed your payment arrived · {file} | أكّد المورد {name} وصول دفعتكم · {file} | update |
| {name} declined shipment {file} | اعتذر المخلّص {name} عن الشحنة {file} | appointment_answered |
| {name} declined the booking · {file} | اعتذر وكيل الشحن {name} عن الحجز · {file} | declined |
| {name} declined the order · {file} | اعتذر المورد {name} عن الطلب · {file} | declined |
| {name} filed the declaration in the customs system · {file} | قدّم {name} البيان في النظام الجمركي · {file} | update |
| {name} gave its release to {name} for Al Rawdah Foods, Kuwait · {file} | {name} أعطى إفراجه إلى {name} لصالح Al Rawdah Foods, Kuwait · {file} | update |
| {name} honours {name}' documents under the credit: settle USD {n}{ref} · {file} | يسدّد {name} قيمة مستندات {name} بموجب الاعتماد: سوّوا USD {n}{ref} · {file} | presented |
| {name} honours {name}'s documents under the credit: settle USD {n}{ref} · {file} | يسدّد {name} قيمة مستندات {name} بموجب الاعتماد: سوّوا USD {n}{ref} · {file} | presented |
| {name} keeps letter of credit {ref} · {file} | يُبقي المورد {name} الاعتماد {ref} · {file} | decision |
| {name} named {name} to clear the shipment | سمّى الطرف {name} {name} لتخليص الشحنة | notice only |
| {name} named {name} to clear the shipment · {file} | سمّى الطرف {name} {name} لتخليص الشحنة · {file} | update |
| {name} opened a file for you | فتح {name} ملفاً لكم | notice only |
| {name} opened a file for you · {file} | فتح {name} ملفاً لكم · {file} | new_file |
| {name} presented the documents to {name} · {file} | قدّم المورد {name} المستندات إلى {name} · {file} | update |
| {name} received the originals · {file} | تسلّم {name} الأصول · {file} | update |
| {name} refused the documents · {file} | رفض {name} المستندات · {file} | correction, presented |
| {name} sent the cancellation of the credit · {file} | أرسل {name} إلغاء الاعتماد · {file} | notice only |
| {name} sent the documents for collection to {name} · {file} | أرسل المورد {name} المستندات للتحصيل إلى {name} · {file} | update |
| {name} sent the originals · {file} | أرسل المورد {name} الأصول · {file} | bank_act, update |
| {name} sent the originals to {name} · {file} | أرسل المورد {name} الأصول إلى {name} · {file} | update |
| {name} took up the documents on your waiver · {file} | قبل {name} المستندات بناءً على تنازلكم · {file} | decision |
| {name}: documents released to you · {file} | {name}: أُفرج عن المستندات إليكم · {file} | update |
| {name}: documents returned to the seller · {file} | {name}: أُعيدت المستندات إلى البائع · {file} | update |
| {name}: draft accepted, documents released to you · {file} | {name}: قُبلت الكمبيالة وأُفرج عن المستندات إليكم · {file} | update |
| {name}: draft not paid at maturity · {file} | {name}: لم تُسدَّد الكمبيالة في موعد استحقاقها · {file} | decision, update |
| {name}: draft paid · {file} | {name}: سُدّدت الكمبيالة · {file} | update |
| {name}: not paid by you · {file} | {name}: لم تسدّدوا · {file} | update |
| {name}: paid, documents released to you · {file} | {name}: سُدّدت وأُفرج عن المستندات إليكم · {file} | update |
| {name}: proceeds remitted to the seller · {file} | {name}: حُوّلت الحصيلة إلى البائع · {file} | update |
| Air waybill submitted · {file} | قُدّمت وثيقة الشحن الجوي · {file} | notice only |
| Amendment {n} to letter of credit {ref} from {name} · {file} | التعديل {n} على الاعتماد {ref} من {name} · {file} | update |
| Arab certificate of origin (GAFTA) submitted · {file} | قُدّمت شهادة المنشأ العربية (منطقة التجارة الحرة العربية) · {file} | received |
| Beneficiary's certificate submitted · {file} | قُدّمت شهادة المستفيد · {file} | received |
| Bill of exchange submitted · {file} | قُدّمت الكمبيالة · {file} | received |
| Certificate of analysis submitted · {file} | قُدّمت شهادة التحليل · {file} | received |
| Certificate of origin submitted · {file} | قُدّمت شهادة المنشأ · {file} | notice only |
| Commercial invoice corrected · {file} | صُحّحت الفاتورة التجارية · {file} | update |
| Commercial invoice submitted · {file} | قُدّمت الفاتورة التجارية · {file} | received |
| Declaration approved · {file} | اعتُمد البيان · {file} | update |
| Delivery order submitted · {file} | قُدّم إذن التسليم · {file} | received |
| Forwarder: {name} sends the transport document · {file} | وكيل الشحن: يرسل {name} مستند النقل · {file} | notice only |
| Freight invoice submitted · {file} | قُدّمت فاتورة الشحن · {file} | received |
| GCC certificate of origin submitted · {file} | قُدّمت شهادة المنشأ الخليجية · {file} | notice only |
| Halal certificate submitted · {file} | قُدّمت شهادة الحلال · {file} | received |
| Health certificate submitted · {file} | قُدّمت الشهادة الصحية · {file} | received |
| Inspection certificate submitted · {file} | قُدّمت شهادة الفحص · {file} | received |
| Insurance certificate submitted · {file} | قُدّمت شهادة التأمين · {file} | notice only |
| Letter of credit {ref} issued by {name} · {file} | أصدر {name} الاعتماد {ref} · {file} | update |
| Letter of credit {ref} stands · {file} | الاعتماد {ref} قائم · {file} | decision |
| New dates · {file} | مواعيد جديدة · {file} | update |
| Packing list submitted · {file} | قُدّمت قائمة التعبئة · {file} | received |
| Phytosanitary certificate submitted · {file} | قُدّمت شهادة الصحة النباتية · {file} | received |
| Proforma invoice (no commercial value) submitted · {file} | قُدّمت فاتورة مبدئية (بدون قيمة تجارية) · {file} | received |
| Proforma invoice submitted · {file} | قُدّمت الفاتورة المبدئية · {file} | received |
| Reviewed by customs before arrival · {file} | راجعته {name} قبل الوصول · {file} | notice only |
| Road consignment note (CMR) submitted · {file} | قُدّم سند النقل البري (CMR) · {file} | received |
| Temperature records submitted · {file} | قُدّمت سجلات درجات الحرارة · {file} | received |
| The draft for USD {n}{ref} falls due on {date} · {file} | تستحق الكمبيالة بمبلغ USD {n}{ref} في {date} · {file} | reminder |
| You hold the {bill} · {file} | لديكم {bill} · {file} | bank, ebl |

## To the importer's bank (23)

| English | Arabic | E-mail |
|---|---|---|
| {name} accepted amendment {n} · {file} | قبلت {name} التعديل {n} · {file} | update |
| {name} asks for an amendment to the letter of credit · {file} | يطلب المستورد {name} تعديل الاعتماد المستندي · {file} | correction |
| {name} asks you for the letter of credit, against proforma invoice {ref} · {file} | يطلب منكم المستورد {name} الاعتماد المستندي، مقابل الفاتورة المبدئية {ref} · {file} | bank |
| {name} asks you to cancel letter of credit {ref} · {file} | يطلب المستورد {name} إلغاء الاعتماد {ref} · {file} | update |
| {name} doesn't waive the discrepancies · {file} | لا يتنازل المستورد {name} عن أوجه عدم المطابقة · {file} | bank_act, decision |
| {name} keeps letter of credit {ref} · {file} | يُبقي المورد {name} الاعتماد {ref} · {file} | decision |
| {name} marked the accepted draft paid · {file} | علّم المستورد {name} الكمبيالة المقبولة مسدّدة · {file} | bank_act |
| {name} marked the draft accepted · {file} | علّم المستورد {name} الكمبيالة مقبولة · {file} | bank_act |
| {name} marked your request {ref} as paid · {file} | علّم المستورد {name} طلبكم {ref} مسدّداً · {file} | bank_act |
| {name} marked your request {ref} as settled · {file} | علّم المستورد {name} طلبكم {ref} مسوّى · {file} | bank_act |
| {name} names you as its bank for the collection · {file} | يسمّيكم المستورد {name} بنكاً للتحصيل · {file} | collection_asked |
| {name} refuses the documents · {file} | يرفض المستورد {name} المستندات · {file} | bank_act |
| {name} sent the originals · {file} | أرسل المورد {name} الأصول · {file} | bank_act, update |
| {name} waives the discrepancies · {file} | يتنازل المستورد {name} عن أوجه عدم المطابقة · {file} | bank_act, decision |
| {name} won't pay the accepted draft when it falls due · {file} | لن يسدّد المستورد {name} الكمبيالة المقبولة عند استحقاقها · {file} | bank_act |
| {name}: have the accepted draft protested and return it · {file} | {name}: الاحتجاج على الكمبيالة المقبولة وإعادتها · {file} | bank_act |
| {name}: present the documents again for USD {ref} · {file} | {name}: تقديم المستندات مجدداً بمبلغ {ref} دولار أمريكي · {file} | bank_act |
| {name}: release the goods consigned to it to Al Rawdah Foods, Kuwait · {file} | {name}: الإفراج عن البضاعة المرسلة إليه إلى Al Rawdah Foods, Kuwait · {file} | bank_act |
| Cancelled · {file} | أُلغي · {file} | update |
| Documents presented under the letter of credit · {file} | مستندات مقدّمة بموجب الاعتماد المستندي · {file} | bank_act |
| Documents sent for collection · {file} | مستندات مرسلة للتحصيل · {file} | bank_act |
| The accepted draft fell due on {date} · {file} | استحقت الكمبيالة المقبولة في {date} · {file} | bank_act |
| You hold the {bill} · {file} | لديكم {bill} · {file} | bank, ebl |

## To the line (5)

| English | Arabic | E-mail |
|---|---|---|
| {name} asks you to issue the {bill} in {name} | يطلب {name} إصدار {bill} في {name} | notice only |
| {name} asks you to issue the {bill} in {name} · {file} | يطلب {name} إصدار {bill} في {name} · {file} | bill_of_lading |
| {name} asks you to send the {bill} · {file} | يطلب {name} إرسال {bill} · {file} | documents_asked |
| Cancelled · {file} | أُلغي · {file} | update |
| Draft {bill} approved · {file} | اعتُمدت مسودة {bill} · {file} | bill_of_lading |

## To the supplier (48)

| English | Arabic | E-mail |
|---|---|---|
| {bill} endorsed · {file} | ظُهّر {bill} · {file} | notice only |
| {bill} issued · {file} | إصدار {bill} · {file} | bill_of_lading |
| {bill} surrender accepted · {file} | قُبل تسلّم {bill} · {file} | notice only |
| {bill} surrendered for delivery · {file} | سُلّم {bill} لاستلام البضاعة · {file} | notice only |
| {name} agreed to handle the collection · {file} | قبل {name} التحصيل · {file} | update |
| {name} asks to cancel letter of credit {ref} · {file} | {name} يطلب إلغاء الاعتماد {ref} · {file} | update |
| {name} corrected the shipment's details · {file} | صحّح المستورد {name} تفاصيل الشحنة · {file} | update |
| {name} doesn't waive the discrepancies · {file} | لا يتنازل المستورد {name} عن أوجه عدم المطابقة · {file} | bank_act, decision |
| {name} has your proforma · {file} | وصلت فاتورتكم المبدئية إلى {name} · {file} | documents_asked |
| {name} needs {n} document, called for by letter of credit {ref} | يطلب المستورد {name} مستنداً واحداً، يطلبها الاعتماد {ref} | notice only |
| {name} needs {n} document, called for by letter of credit {ref} · {file} | يطلب المستورد {name} مستنداً واحداً، يطلبها الاعتماد {ref} · {file} | documents_asked |
| {name} needs {n} documents, {n} of them called for by letter of credit {ref} | يطلب المستورد {name} {n} مستندات، يطلب الاعتماد {ref} {n} منها | notice only |
| {name} needs {n} documents, {n} of them called for by letter of credit {ref} · {file} | يطلب المستورد {name} {n} مستندات، يطلب الاعتماد {ref} {n} منها · {file} | documents_asked |
| {name} needs {n} documents, called for by letter of credit {ref} | يطلب المستورد {name} مستندين، يطلبها الاعتماد {ref} | notice only |
| {name} needs {n} documents, called for by letter of credit {ref} · {file} | يطلب المستورد {name} مستندين، يطلبها الاعتماد {ref} · {file} | documents_asked |
| {name} paid against your proforma invoice | دفع المستورد {name} بموجب الفاتورة المبدئية | notice only |
| {name} paid against your proforma invoice · {file} | دفع المستورد {name} بموجب الفاتورة المبدئية · {file} | paid |
| {name} received the originals · {file} | تسلّم {name} الأصول · {file} | update |
| {name} refused the documents · {file} | رفض {name} المستندات · {file} | correction, presented |
| {name} sends you an order | يرسل إليكم المستورد {name} طلباً | notice only |
| {name} sends you an order · {file} | يرسل إليكم المستورد {name} طلباً · {file} | order |
| {name} sent you the import permit ({name}) · {file} | أرسل المستورد {name} إليكم إذن استيراد (الهيئة العامة للزراعة) · {file} | released |
| {name} sent you the import permit (PAAF) · {file} | أرسل المستورد {name} إليكم إذن استيراد (الهيئة العامة للزراعة) · {file} | released |
| {name} waives the discrepancies · {file} | يتنازل المستورد {name} عن أوجه عدم المطابقة · {file} | bank_act, decision |
| {name}: complying presentation, honoured · {file} | {name}: تقديم مطابق، تم الوفاء به · {file} | update |
| {name}: documents released to the importer · {file} | {name}: أُفرج عن المستندات للمستورد · {file} | update |
| {name}: documents returned to you · {file} | {name}: أُعيدت المستندات إليكم · {file} | update |
| {name}: draft accepted, documents released to the importer · {file} | {name}: قُبلت الكمبيالة وأُفرج عن المستندات للمستورد · {file} | update |
| {name}: draft not paid at maturity · {file} | {name}: لم تُسدَّد الكمبيالة في موعد استحقاقها · {file} | decision, update |
| {name}: draft paid · {file} | {name}: سُدّدت الكمبيالة · {file} | update |
| {name}: honoured on the applicant's waiver · {file} | {name}: سُدّدت بناءً على تنازل طالب الاعتماد · {file} | update |
| {name}: not paid by the importer · {file} | {name}: لم يسدّد المستورد · {file} | decision |
| {name}: paid, documents released to the importer · {file} | {name}: سُدّدت وأُفرج عن المستندات للمستورد · {file} | update |
| {name}: presented to the importer for acceptance · {file} | {name}: قُدّمت إلى المستورد للقبول · {file} | update |
| {name}: presented to the importer for payment · {file} | {name}: قُدّمت إلى المستورد للسداد · {file} | update |
| {name}: proceeds remitted to you · {file} | {name}: حُوّلت الحصيلة إليكم · {file} | update |
| {name}'s bank: {name} · {file} | بنك المستورد ({name}): {name} · {file} | update |
| Also asked under the letter of credit: Certificate of origin · {file} | مطلوب أيضاً بموجب الاعتماد: شهادة المنشأ · {file} | documents_asked |
| Amendment {n} to letter of credit {ref} | التعديل {n} على الاعتماد {ref} | notice only |
| Amendment {n} to letter of credit {ref} · {file} | التعديل {n} على الاعتماد {ref} · {file} | amendment |
| Cancelled · {file} | أُلغي · {file} | update |
| Check the draft {bill} · {file} | راجعوا مسودة {bill} · {file} | bill_of_lading |
| Invoice needs correction · {file} | الفاتورة بحاجة إلى تصحيح · {file} | correction |
| Letter of credit {ref} stands · {file} | الاعتماد {ref} قائم · {file} | decision |
| New dates · {file} | مواعيد جديدة · {file} | update |
| Send the originals to {name} by courier · {file} | أرسلوا الأصول إلى المستورد {name} بالبريد السريع · {file} | update |
| Your documents are presented to {name} · {file} | قُدّمت مستنداتكم إلى {name} · {file} | update |
| Your documents are sent for collection to {name} · {file} | أُرسلت مستنداتكم للتحصيل إلى {name} · {file} | update |
