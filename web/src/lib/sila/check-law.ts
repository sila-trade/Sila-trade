import type { Bi } from "../i18n";
import { type Cite, cite } from "./law";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * The rule each of Sila's document checks applies, in one line, and the law it rests on (docs/build/MVP-PLAN.md Step 3):
 * shown with the check, so whoever reads it sees where it comes from. A check that applies a decision of practice rather
 * than a text (the transfer against the proforma, decided 20 October: PRACTICE-REVIEW.md) says so in `practice`. A
 * check whose law varies with the goods (a body's ban, a certificate's own regime) cites the general rule here and each
 * text in its own detail.
 */
export const CHECK_LAW: Record<string, { rule: Bi; cite: Cite[]; practice?: Bi }> = {
  weights: { rule: b("Packages equal, and gross weights under 1 kg apart, on the invoice, the packing list where the file has one, and the transport document.", "عدد الطرود متطابق، والفرق في الوزن القائم أقل من كيلوغرام واحد، في الفاتورة وقائمة التعبئة إن كانت في الملف ومستند النقل."),
    cite: [...cite("gcc-ccl", "30", "48"), ...cite("kgac-instr-43-2024")] },
  hs: { rule: b("A 12-digit line of Kuwait's tariff on every invoice line, for goods that are not prohibited.", "بند من 12 رقماً في التعرفة الكويتية لكل بند في الفاتورة، لبضائع غير ممنوعة."),
    cite: [...cite("kgac-instr-57-2024"), ...cite("kw-tariff")] },
  math: { rule: b("Quantity × unit price on every line, and the lines add up to the total.", "الكمية × سعر الوحدة في كل بند، ومجموع البنود يساوي الإجمالي."),
    cite: cite("gcc-ccl", "27") },
  "vehicle-age": { rule: b("Each vehicle no more than ten years past its year of manufacture, counted to the year it arrives, unless the Ministry of Commerce and Industry exempts it.", "ألا يمضي على سنة صنع المركبة أكثر من عشر سنوات حتى سنة وصولها، ما لم تستثنها وزارة التجارة والصناعة."),
    cite: cite("moci-59-2010") },
  "model-year": { rule: b("A car the tariff splits by model year is declared on the line for its year: the clearance year or the year after it, or the year before the clearance year or earlier.", "تُصرّح السيارة التي تفرّقها التعرفة بسنة الموديل على البند المطابق لسنتها: سنة التخليص أو السنة التي تليها، أو السنة التي تسبق سنة التخليص أو ما قبلها."),
    cite: [...cite("kgac-instr-57-2024"), ...cite("kw-tariff")] },
  measures: { rule: b("No ban the deciding body put on the goods, in its own system or its circular, covers them from where they come.", "لا يشمل البضاعة من منشئها حظر أصدرته الجهة المختصة في نظامها أو تعميمها."),
    cite: cite("gcc-ccl", "24") },
  conditions: { rule: b("The bars the law sets on these goods that turn on what the file doesn't show; the body that applies each one decides.", "أوجه الحظر التي يفرضها القانون على هذه البضاعة ويتوقف تطبيقها على ما لا يظهر في الملف؛ وتقرر كل جهة فيما يخصها."),
    cite: cite("gcc-ccl", "24") },
  consignee: { rule: b("The consignee holds a Kuwaiti import licence valid on arrival.", "المرسل إليه يحمل رخصة استيراد كويتية سارية عند الوصول."),
    cite: cite("kw-law-43-1964", "1") },
  licence: { rule: b("The importer's import licence is in force on the day the goods arrive.", "رخصة استيراد المستورد سارية يوم وصول البضاعة."),
    cite: cite("kw-law-43-1964", "1") },
  duplicate: { rule: b("Each consignment's own invoice, transport document and the other documents it carries, on no other file.", "لكل شحنة فاتورتها ومستند نقلها وسائر مستنداتها، ولا تُستخدم في ملف آخر."),
    cite: cite("gcc-ccl", "27") },
  issuer: { rule: b("Each document sent in Sila by its sender and unchanged since; the importer and its broker verified.", "كل مستند أرسله مرسله في صلة ولم يتغير منذ ذلك، والمستورد ومخلّصه موثّقان."),
    cite: [...cite("kw-law-20-2014"), ...cite("gcc-ccl", "27")] },
  export: { rule: b("The invoice against the export declaration: the same goods and quantities, and values in one currency on the same Incoterms basis.", "الفاتورة مقابل بيان التصدير: البضاعة والكميات نفسها، والقيم بعملة واحدة وعلى أساس إنكوترمز نفسه."),
    cite: cite("gcc-ccl", "27", "58") },
  repair: { rule: b("Goods returned after repair abroad pay duty only on the value the repair added, as the repairer's invoice states it; the importer's exemption records the same figure.", "لا تُحتسب الرسوم على البضائع المعادة بعد الإصلاح في الخارج إلا على ما أضافه الإصلاح من قيمة، كما تذكره فاتورة المُصلِح؛ ويسجّل إعفاء المستورد المبلغ نفسه."),
    cite: cite("gcc-ccl", "105.3") },
  declared: { rule: b("The invoice, and the packing list and certificate of origin where the file has them, list the goods the file declares.", "تذكر الفاتورة، وقائمة التعبئة وشهادة المنشأ إن كانتا في الملف، البضاعة التي يصرّح بها الملف."),
    cite: cite("gcc-ccl", "27", "48") },
  terms: { rule: b("The invoice states the Incoterms rule the file is opened on.", "تذكر الفاتورة قاعدة إنكوترمز التي فُتح عليها الملف."),
    cite: [...cite("gcc-ccl", "27"), ...cite("icc-incoterms-2020")] },
  // (the manifest names the port the goods are discharged at, and goods are brought to the customs office there: by sea
  // and by land, the first customs office they reach; manual run 8, M122)
  place: { rule: b("The transport document brings the goods in at the file's port of entry, whose customs office sees the file.", "يُدخل مستند النقل البضاعة من منفذ الدخول المذكور في الملف، الذي يطّلع مكتبه الجمركي على الملف."),
    cite: cite("gcc-ccl", "30", "36") },
  // (audit DCT-07: the unified guide isn't in the law table yet; its rule is said as practice)
  "packing-codes": { rule: b("A packing list of several items states each item's HS code.", "تذكر قائمة التعبئة لعدة أصناف رمز النظام المنسق لكل صنف."),
    cite: [], practice: b("The GCC's unified guide to customs procedures at the first points of entry asks a packing list of several items to state each item's code.", "يطلب الدليل الموحد للإجراءات الجمركية في منافذ الدخول الأولى لدول المجلس أن تذكر قائمة التعبئة لعدة أصناف رمز كل صنف.") },
  // (a delivery order releases the goods the transport document it names carries: audit DCT-05)
  // (data in the documents of one shipment that must not conflict: run C15, N191)
  "packing-boxes": { rule: b("The packing list names the containers the transport document names.", "تذكر قائمة التعبئة الحاويات التي يذكرها مستند النقل."),
    cite: cite("icc-ucp600", "14"), practice: b("Under a credit, data in one document must not conflict with data in another; a bank refuses a packing list naming another container than the bill of lading.", "بموجب الاعتماد، لا تتعارض بيانات مستند مع بيانات مستند آخر؛ ويرفض البنك قائمة تعبئة تذكر حاوية غير التي في سند الشحن.") },
  "delivery-order": { rule: b("The delivery order names the file's transport document, is made out to the importer or a party acting for it, and releases the file's containers.", "يذكر إذن التسليم مستند النقل في الملف، ويصدر للمستورد أو لطرف يعمل عنه، ويُفرج عن حاويات الملف."),
    cite: cite("gcc-ccl", "48"), practice: b("A delivery order releases the goods under the bill of lading or air waybill it names, to the party it names.", "يُفرج إذن التسليم عن البضاعة بموجب سند الشحن أو وثيقة الشحن الجوي التي يذكرها، للطرف الذي يذكره.") },
  "permit-issuer": { rule: b("An approval, permit or release only one body issues names that body as its issuer, or came from it on Sila.", "الموافقة أو الإذن أو الإفراج الذي لا تصدره إلا جهة واحدة يذكر تلك الجهة جهةً لإصداره، أو وصل منها في صلة."),
    cite: [], practice: b("Each is the body's own document: CITRA's type approval, EPA's import approval, PAAF's import permit, PAFN's food release, the Ministry of Health's clearance.", "كل منها مستند الجهة نفسها: اعتماد النوع من هيئة الاتصالات، وموافقة الاستيراد من الهيئة العامة للبيئة، وإذن الاستيراد من الهيئة العامة للزراعة، وإفراج الغذاء من الهيئة العامة للغذاء والتغذية، وتخليص وزارة الصحة.") },
  landed: { rule: b("The packages and gross weight the delivery order releases equal those the transport document states; a short or excess landing is the carrier's to justify, and the declaration states what landed.", "عدد الطرود والوزن القائم اللذان يُفرج عنهما إذن التسليم يطابقان ما يذكره مستند النقل؛ ويبرّر الناقل النقص أو الزيادة في التفريغ، ويُصرَّح في البيان بما وصل فعلاً."),
    cite: cite("gcc-ccl", "33", "34") },
  references: { rule: b("Container and transport document numbers in their standard form.", "أرقام الحاويات ومستندات النقل بصيغتها القياسية."),
    cite: cite("gcc-ccl", "30") },
  origin: { rule: b("The invoice states the goods' origin, certified by the exporter, or a certificate of origin stands for it; a duty-free origin claim rests on a certificate of origin in the agreement's form, from the body the agreement names.", "تذكر الفاتورة منشأ البضاعة مصدّقاً من المصدِّر، أو تقوم مقامها شهادة منشأ؛ ويستند طلب الإعفاء بحكم المنشأ إلى شهادة منشأ بنموذج الاتفاقية صادرة من الجهة التي تحددها الاتفاقية."),
    cite: [...cite("kgac-instr-43-2024"), ...cite("gcc-ccl", "25"), ...cite("gcc-uea-1981", "3"), ...cite("gafta-roo")] },
  credit: { rule: b("Sila compares the documents with the credit's currency, amount and tolerance, number, applicant, insurance and latest shipment date; the bank examines the rest.", "تقارن صلة المستندات بعملة الاعتماد ومبلغه ونسبة التفاوت ورقمه وطالبه والتأمين وآخر موعد للشحن، ويفحص البنك ما عدا ذلك."),
    cite: cite("icc-ucp600", "14") },
  transfer: { rule: b("The importer's transfer is in the proforma's currency, to the account it names.", "تحويل المستورد بعملة الفاتورة المبدئية، إلى الحساب المذكور فيها."),
    cite: [], practice: b("A seller ships on funds received; a changed beneficiary account is the mark of payment fraud.", "يشحن البائع عند وصول الأموال؛ وتغيّر حساب المستفيد علامة احتيال في الدفع.") },
  proforma: { rule: b("The invoice bills each line at the unit price, in the currency, of the seller's proforma for it, unless the importer confirms the change was agreed.", "تحتسب الفاتورة كل بند بسعر الوحدة وبعملة الفاتورة المبدئية للبائع، ما لم يؤكد المستورد أن التغيير متفق عليه."),
    cite: [], practice: b("The commercial invoice bills the goods at the prices of the proforma the buyer accepted; a change of price is agreed between them first.", "تصدر الفاتورة التجارية بأسعار الفاتورة المبدئية التي قبلها المشتري، ويُتفق على أي تغيير في السعر بينهما أولاً.") },
  added: { rule: b("A packing list or certificate of origin added beyond the checklist agrees with the file's own documents: the goods, their codes, packages and weights, and each line's origin.", "قائمة التعبئة أو شهادة المنشأ المضافة خارج القائمة تتفق مع مستندات الملف: البضاعة ورموزها والطرود والأوزان ومنشأ كل بند."),
    cite: [...cite("gcc-ccl", "30", "48"), ...cite("kgac-instr-43-2024")] },
  validity: { rule: b("Each certificate is in force on the day the goods arrive.", "كل شهادة سارية يوم وصول البضاعة."),
    cite: cite("gcc-ccl", "48") },
  "certificate-goods": { rule: b("The health certificate is for the goods on the invoice, issued after they were produced and before they were shipped.", "الشهادة الصحية صادرة للبضاعة الواردة في الفاتورة، بعد إنتاجها وقبل شحنها."),
    cite: cite("pafn-res-6-2023", "19", "54") },
  "insurance-clauses": { rule: b("Under CIF the seller insures on at least Institute Cargo Clauses (C), under CIP on clauses (A).", "وفق CIF يؤمّن البائع على شروط معهد البضائع (C) على الأقل، ووفق CIP على الشروط (A)."),
    cite: cite("icc-incoterms-2020") },
  "halal-dates": { rule: b("The halal certificate is issued by the day the goods ship, and a halal slaughter certificate after the meat was produced.", "تصدر شهادة الحلال بحلول يوم شحن البضاعة، وشهادة الذبح الحلال بعد إنتاج اللحوم."),
    cite: cite("pafn-res-6-2023", "23", "26", "54") },
  "certificate-cover": { rule: b("The health certificate gives the number of packages and the weight of the goods it covers, matching the other documents.", "تذكر الشهادة الصحية عدد طرود البضاعة التي تشملها ووزنها، مطابقةً للمستندات الأخرى."),
    cite: cite("pafn-res-6-2023", "19", "54") },
  "shelf-life": { rule: b("Each food item's expiry date on the packing list falls after it arrives.", "يقع تاريخ انتهاء صلاحية كل صنف غذائي في قائمة التعبئة بعد وصوله."),
    cite: cite("pafn-res-6-2023", "15", "17") },
  "invoice-maker": { rule: b("The invoice names the maker, the local agent, distributor or licensed branch, each batch and its dates.", "تذكر الفاتورة الشركة المصنّعة والوكيل أو الموزع المحلي أو الفرع المرخص، وكل تشغيلة وتواريخها."),
    cite: cite("moh-340-2025", "3") },
  "analysis-batches": { rule: b("A certificate of analysis for each batch on the packing list, and none for a batch not shipped.", "شهادة تحليل لكل تشغيلة في قائمة التعبئة، ولا شهادة لتشغيلة لم تُشحن."),
    cite: [...cite("moh-211-2022", "3"), ...cite("moh-340-2025", "3")] },
  "inspection-report": { rule: b("For regulated products, an inspection report on the consignment from a body PAI approves, before it ships.", "للمنتجات الخاضعة للرقابة، تقرير فحص للإرسالية من جهة تعتمدها الهيئة العامة للصناعة، قبل شحنها."),
    cite: cite("kucas-guidelines", "1", "3") },
  gmark: { rule: b("For low-voltage appliances on the Gulf list, a GSO notified body's type-examination certificate for the models, in force on arrival.", "للأجهزة ذات الجهد المنخفض في القائمة الخليجية، شهادة فحص النوع من جهة مُخطَرة لدى هيئة التقييس الخليجية للطرازات، سارية عند الوصول."),
    cite: cite("gso-lvd") },
  "type-approval": { rule: b("Telecommunications equipment carries CITRA's type approval for its models.", "تحمل أجهزة الاتصالات اعتماد النوع من هيئة الاتصالات وتقنية المعلومات لطرازاتها."),
    cite: cite("citra-153-2021", "4", "11", "15") },
  entry: { rule: b("Live animals enter only at a post with a veterinary quarantine.", "لا تدخل الحيوانات الحية إلا من منفذ فيه محجر بيطري."),
    cite: cite("gcc-vet-quarantine", "4") },
};
