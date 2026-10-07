// The Sila one-pager, in English and Arabic: A4, the film's SILA-on-sea scene as its head (rendered by
// brand/blender/sila_assets.py, target "onepager"), the product's own screens, lucide line icons.
// Made to print and to open in any PDF reader (iOS's included): static fonts (fonts/, cut from the variable Inter, so
// they embed as real fonts, not Type3 glyph drawings), no shadows or see-through gradients (the hero's fade is baked
// into img/onepager-*-print.jpg), so nothing depends on how a reader draws transparency.
//   node brand/onepager/build.cjs [general|customs] [en|ar]
//     → docs/onepager/Sila-one-pager-{en,ar}.pdf (everyone) and Sila-customs-one-pager-{en,ar}.pdf (customs posts and the
//       regulatory agencies), with a PNG preview of each
// The plates: blender -b --factory-startup --python brand/blender/sila_assets.py -- brand/onepager/img onepager 2480 48 right 1181
//             (and "left" for the Arabic page, where the word sits on the left and the headline reads from the right)
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const HERE = __dirname, ROOT = path.resolve(HERE, "../.."), OUT = path.join(ROOT, "docs/onepager");
const NM = path.join(ROOT, "web/node_modules");

// lucide line icons, as the app draws them
function icon(name) {
  const src = fs.readFileSync(path.join(NM, `lucide-react/dist/esm/icons/${name}.mjs`), "utf8");
  const body = src.slice(src.indexOf("const __iconData = ") + 19, src.indexOf(";\n__iconData.node"));
  const data = Function(`return (${body})`)();
  const el = data.node.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${el}</svg>`;
}

const url = (f) => "file://" + f;
const font = (f) => url(path.join(NM, f));

const TEXT = {
  en: {
    dir: "ltr",
    plate: "onepager-right-print.jpg",
    title: "Every shipment’s documents, checks and customs review, in one file",
    lead: "Sila is a trade and customs platform. Each party sends its documents to the shipment’s file, Sila checks them against the tariff and against each other, and customs and the agencies review what they use long before the goods arrive.",
    doesH: "What Sila does",
    does: [
      ["folder-open", "One file per shipment", "The supplier, forwarder, bank and shipping agent each send their documents through their own link. Nothing travels by e-mail or chat."],
      ["list-checks", "The checklist the goods call for", "Built from the customs tariff, the origin, the transport and the terms: what is needed, who owes it, and by when."],
      ["shield-check", "Checks before filing", "Values, weights, origin, dates and certificates are compared across the documents. A mismatch goes back to its sender."],
      ["file-spreadsheet", "The declaration, ready to file", "The broker gets the declaration values and a filing package with the check report, to enter in MicroClear."],
      ["landmark", "Review long before arrival", "With the importer’s consent, customs and the agencies see the documents while the goods are on their way, and settle questions and plan checks early."],
      ["ship", "Title and trade finance", "Electronic bills of lading over DCSA, letters of credit and collections, with the document set built from the file."],
    ],
    screens: [
      ["request-en.jpg", "A party’s link: what is asked of it, uploaded and checked in one place."],
      ["checks-en.jpg", "A file’s checks: a failed check names the rule and who is correcting it."],
      ["customs-en.jpg", "Customs’ pre-arrival desk: files shared long before arrival, and the duty at stake."],
    ],
    stepsH: "How a shipment moves",
    steps: [
      ["Open", "The importer picks the goods from the tariff, the route and the terms."],
      ["Collect", "Each party sends its documents through its own link."],
      ["Check", "Sila checks each document as it arrives; the sender corrects."],
      ["Declare", "The broker files in MicroClear from Sila’s sheet."],
      ["Review", "Customs and the agencies review long before the goods arrive."],
      ["Release", "Delivery order, duty and release, with customs’ reference."],
    ],
    whoH: "Who works in Sila",
    who: [
      ["Importers", "Every shipment in one place, with the next step for each party."],
      ["Exporters", "Invoices, packing lists and certificates sent through a link. No account needed."],
      ["Forwarders", "The bill of lading or eBL drafted and issued from the file’s documents."],
      ["Brokers", "The declaration values and the filing package for every client."],
      ["Customs and agencies", "Early notice of each shared file, with no integration; QR verification and a monthly integrity brief."],
      ["Banks", "Letters of credit and collections, with the presented set built from the file."],
    ],
    proof: "Every act in Sila is signed and kept in a tamper-evident record. Any document Sila holds can be verified by its fingerprint.",
    langs: "In English and Arabic",
  },
  ar: {
    dir: "rtl",
    plate: "onepager-left-print.jpg",
    title: "مستندات كل شحنة وفحوصاتها ومراجعتها الجمركية، في ملف واحد",
    lead: "صلة منصة للتجارة والجمارك. يرسل كل طرف مستنداته إلى ملف الشحنة، فتفحصها صلة وفق التعرفة الجمركية وتطابقها بعضها ببعض، وتراجع الجمارك والجهات الرقابية ما تستخدمه منها قبل وصول البضاعة بوقت طويل.",
    doesH: "ما تقوم به صلة",
    does: [
      ["folder-open", "ملف واحد لكل شحنة", "يرسل كلٌّ من المورّد ووكيل الشحن والبنك والوكيل الملاحي مستنداته عبر رابطه الخاص. لا يُرسَل شيء بالبريد الإلكتروني أو المحادثات."],
      ["list-checks", "قائمة ما تتطلبه البضاعة", "تُبنى من التعرفة الجمركية والمنشأ ووسيلة النقل وشروط التسليم: ما المطلوب، ومن عليه تقديمه، وفي أي موعد."],
      ["shield-check", "فحوصات قبل تقديم البيان", "تُقارَن القيم والأوزان والمنشأ والتواريخ والشهادات بين المستندات، وأي اختلاف يُعاد إلى مُرسِله."],
      ["file-spreadsheet", "البيان الجمركي جاهز للتقديم", "يحصل المخلّص على قيم البيان وحزمة تقديم تتضمن تقرير الفحص، ليُدخلها في نظام MicroClear."],
      ["landmark", "المراجعة قبل الوصول بوقت طويل", "بموافقة المستورد، تطّلع الجمارك والجهات الرقابية على المستندات والبضاعة في طريقها، فتحسم الاستفسارات وتخطط للفحص مبكراً."],
      ["ship", "سندات الملكية وتمويل التجارة", "بوالص الشحن الإلكترونية وفق معيار DCSA، والاعتمادات المستندية والتحصيل المستندي، مع مجموعة المستندات المُعدّة من الملف."],
    ],
    screens: [
      ["request-ar.jpg", "رابط الطرف: ما طُلب منه، يُرفَع ويُفحَص في مكان واحد."],
      ["checks-ar.jpg", "فحوصات الملف: الفحص غير المستوفى يذكر القاعدة ومن يتولّى تصحيحه."],
      ["customs-ar.jpg", "مكتب ما قبل الوصول في الجمارك: الملفات المشاركة قبل الوصول بوقت طويل، والرسوم المعرّضة للخطر."],
    ],
    stepsH: "كيف تسير الشحنة",
    steps: [
      ["فتح الملف", "يختار المستورد البضاعة من التعرفة، ويحدد المسار والشروط."],
      ["جمع المستندات", "يرسل كل طرف مستنداته عبر رابطه الخاص."],
      ["الفحص", "تفحص صلة كل مستند فور وصوله، ويصحّحه مُرسِله."],
      ["تقديم البيان", "يقدّم المخلّص البيان في MicroClear من ورقة البيان في صلة."],
      ["المراجعة", "تراجع الجمارك والجهات الرقابية الملف قبل وصول البضاعة بوقت طويل."],
      ["الإفراج", "إذن التسليم والرسوم والإفراج، برقم مرجع الجمارك."],
    ],
    whoH: "من يعمل في صلة",
    who: [
      ["المستوردون", "كل شحنة في مكان واحد، مع الخطوة التالية لكل طرف."],
      ["المصدّرون", "الفواتير وقوائم التعبئة والشهادات تُرسَل عبر رابط، دون الحاجة إلى حساب."],
      ["وكلاء الشحن", "بوليصة الشحن الورقية أو الإلكترونية تُصاغ وتُصدَر من مستندات الملف."],
      ["المخلّصون الجمركيون", "قيم البيان وحزمة التقديم لكل عميل."],
      ["الجمارك والجهات الرقابية", "إشعار مبكر بكل ملف مشارَك دون أي ربط تقني، والتحقق برمز QR، وتقرير رقابي شهري."],
      ["البنوك", "الاعتمادات المستندية والتحصيل المستندي، مع مجموعة المستندات المقدَّمة المُعدّة من الملف."],
    ],
    proof: "كل إجراء في صلة موقَّع ومحفوظ في سجل يكشف أي عبث. ويمكن التحقق من أي مستند لدى صلة ببصمته الرقمية.",
    langs: "بالعربية والإنجليزية",
  },
};

// the page for customs posts and the regulatory agencies, in the same design
const CUSTOMS = {
  en: {
    dir: "ltr",
    plate: "onepager-right-print.jpg",
    title: "Each shipment’s documents, already checked, long before the goods arrive",
    lead: "Sila gives customs posts and the regulatory agencies the documents of each shipment, checked, as soon as the importer shares them, while the goods are still on their way. Nothing to integrate, and every decision stays in your own system.",
    doesH: "What Sila gives customs and the agencies",
    does: [
      ["bell-ring", "Early notice", "Each file the importer shares reaches its post, and every agency whose goods it carries, long before the goods arrive."],
      ["shield-check", "Documents already checked", "Values, weights, origin, dates and certificates compared across the documents and against the tariff, before filing."],
      ["list-ordered", "What to look at first", "Ordered by arrival and what is at stake: duty on low values, origin the certificate does not back, missing approvals."],
      ["messages-square", "Questions settled early", "Ask the importer and its broker on the file; the answer comes back to the same record before the goods land."],
      ["scan-qr-code", "Verify any document", "Scan the QR code on any document Sila holds: who signed it, when, and that it is unchanged."],
      ["landmark", "Your decisions stay yours", "Release, inspection and sampling are decided in your own system; Sila records your reference."],
    ],
    screens: [
      ["cust-review-en.jpg", "Customs’ pre-arrival review: the notice given, the signals, the duty at stake."],
      ["cust-agency-en.jpg", "An agency’s desk: what arrives next, what to plan, and what is planned."],
      ["cust-brief-en.jpg", "The integrity brief: files shared before arrival, duty at stake, problems caught before filing."],
    ],
    stepsH: "From shipment to release",
    steps: [
      ["Shared", "With the importer’s consent, the file reaches the post and the agencies."],
      ["Checked", "Sila has checked the documents; each failure is with its sender."],
      ["Reviewed", "The officer reviews and asks on the file; answers come back to it."],
      ["Planned", "Agencies plan samples and inspections before the goods land."],
      ["Declared", "The broker files the declaration as today, with Sila’s check report."],
      ["Released", "Release is decided in your system; Sila records it with your reference."],
    ],
    whoH: "Who uses it",
    who: [
      ["Customs posts", "A pre-arrival desk per post, look-up by any number, the check report with each declaration."],
      ["Food and Nutrition (PAFN)", "Health and halal certificates before arrival, samples planned ahead, precautionary measures."],
      ["Industry (PAI)", "Regulated products with their KUCAS conformity documents, checked before arrival."],
      ["Agriculture (PAAF)", "Plants, seeds and animals with phytosanitary and veterinary certificates before arrival."],
      ["Heads of post", "A monthly integrity brief: notice given, duty at stake, problems caught before filing."],
      ["Nothing to integrate", "Works in a browser beside your own systems; nothing to install or connect."],
    ],
    proof: "Every act in Sila is signed and kept in a tamper-evident record. Sila decides nothing that customs or an agency decides.",
    langs: "In English and Arabic",
  },
  ar: {
    dir: "rtl",
    plate: "onepager-left-print.jpg",
    title: "مستندات كل شحنة، مفحوصةً مسبقاً، قبل وصول البضاعة بوقت طويل",
    lead: "تتيح صلة للمنافذ الجمركية والجهات الرقابية مستندات كل شحنة مفحوصةً، فور مشاركة المستورد لها والبضاعة لا تزال في الطريق. لا حاجة إلى أي ربط تقني، ويبقى كل قرار في نظامكم.",
    doesH: "ما تقدّمه صلة للجمارك والجهات الرقابية",
    does: [
      ["bell-ring", "إشعار مبكر", "يصل كل ملف يشاركه المستورد إلى منفذه، وإلى كل جهة رقابية تخصّها بضاعته، قبل وصول البضاعة بوقت طويل."],
      ["shield-check", "مستندات مفحوصة مسبقاً", "تُقارَن القيم والأوزان والمنشأ والتواريخ والشهادات بين المستندات ووفق التعرفة، قبل تقديم البيان."],
      ["list-ordered", "ما يُنظر فيه أولاً", "مرتّبة حسب موعد الوصول وما هو معرّض للخطر: الرسوم على القيم المنخفضة، ومنشأ لا تثبته الشهادة، وموافقات ناقصة."],
      ["messages-square", "استفسارات تُحسم مبكراً", "اسألوا المستورد ومخلّصه على الملف، فيعود الجواب إلى السجل نفسه قبل وصول البضاعة."],
      ["scan-qr-code", "التحقق من أي مستند", "امسحوا رمز QR على أي مستند لدى صلة: من وقّعه، ومتى، وأنه لم يتغيّر."],
      ["landmark", "قراراتكم تبقى لكم", "الإفراج والتفتيش وأخذ العينات تُقرَّر في نظامكم، وتسجّل صلة رقم مرجعكم."],
    ],
    screens: [
      ["cust-review-ar.jpg", "مراجعة الجمارك قبل الوصول: مدة الإشعار المسبق، والمؤشرات، والرسوم المعرّضة للخطر."],
      ["cust-agency-ar.jpg", "مكتب الجهة الرقابية: ما يصل تالياً، وما يلزم التخطيط له، وما خُطِّط له."],
      ["cust-brief-ar.jpg", "التقرير الرقابي: الملفات المشاركة قبل الوصول، والرسوم المعرّضة للخطر، والمشكلات المكتشفة قبل تقديم البيان."],
    ],
    stepsH: "من الشحن إلى الإفراج",
    steps: [
      ["المشاركة", "بموافقة المستورد، يصل الملف إلى المنفذ والجهات الرقابية."],
      ["الفحص", "فحصت صلة المستندات، وكل خلل أُعيد إلى مُرسِله."],
      ["المراجعة", "يراجع الموظف الملف ويطرح استفساراته عليه، وتعود الإجابات إليه."],
      ["التخطيط", "تخطط الجهات الرقابية لأخذ العينات والتفتيش قبل وصول البضاعة."],
      ["تقديم البيان", "يقدّم المخلّص البيان كما هو معمول به اليوم، مع تقرير الفحص من صلة."],
      ["الإفراج", "يُقرَّر الإفراج في نظامكم، وتسجّله صلة برقم مرجعكم."],
    ],
    whoH: "من يستخدمها",
    who: [
      ["المنافذ الجمركية", "مكتب ما قبل الوصول لكل منفذ، والبحث بأي رقم، وتقرير الفحص مع كل بيان."],
      ["الهيئة العامة للغذاء والتغذية", "الشهادات الصحية وشهادات الحلال قبل الوصول، والتخطيط المسبق للعينات، والإجراءات الاحترازية."],
      ["الهيئة العامة للصناعة", "المنتجات الخاضعة للرقابة مع مستندات المطابقة KUCAS، مفحوصةً قبل الوصول."],
      ["الهيئة العامة لشؤون الزراعة والثروة السمكية", "النباتات والبذور والحيوانات مع شهادات الصحة النباتية والشهادات البيطرية قبل الوصول."],
      ["رؤساء المنافذ", "تقرير رقابي شهري: مدة الإشعار المسبق، والرسوم المعرّضة للخطر، والمشكلات المكتشفة قبل التقديم."],
      ["دون أي ربط تقني", "تعمل في المتصفح إلى جانب أنظمتكم، دون تثبيت أو ربط."],
    ],
    proof: "كل إجراء في صلة موقَّع ومحفوظ في سجل يكشف أي عبث. ولا تقرّر صلة شيئاً مما تقرّره الجمارك أو الجهات الرقابية.",
    langs: "بالعربية والإنجليزية",
  },
};

const VARIANTS = { general: { text: TEXT, name: "Sila-one-pager" }, customs: { text: CUSTOMS, name: "Sila-customs-one-pager" } };

function page(t, lang) {
  const ar = lang === "ar";
  const img = (f) => url(path.join(HERE, "img", f));
  return `<!doctype html><html lang="${lang}" dir="${t.dir}"><head><meta charset="utf-8"><title>Sila</title><style>
@font-face{font-family:Inter;src:url(${url(path.join(HERE, "fonts/inter-400.ttf"))}) format("truetype");font-weight:400}
@font-face{font-family:Inter;src:url(${url(path.join(HERE, "fonts/inter-500.ttf"))}) format("truetype");font-weight:500}
@font-face{font-family:Inter;src:url(${url(path.join(HERE, "fonts/inter-600.ttf"))}) format("truetype");font-weight:600}
@font-face{font-family:Plex;src:url(${font("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2")}) format("woff2");font-weight:400}
@font-face{font-family:Plex;src:url(${font("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-500-normal.woff2")}) format("woff2");font-weight:500}
@font-face{font-family:Plex;src:url(${font("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2")}) format("woff2");font-weight:600}
@font-face{font-family:Plex;src:url(${font("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2")}) format("woff2");font-weight:700}
@page{size:210mm 297mm;margin:0}
:root{--navy:#0e2a4f;--ink:#2a4165;--muted:#5b7090;--accent:#2f5fa7;--ice:#f4f7fc;--line:#dbe4f1}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--ice)}
body{width:210mm;height:297mm;overflow:hidden;font-family:${ar ? "Plex,Inter" : "Inter,Plex"},sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative}
.hero{position:relative;height:93mm;overflow:hidden}
.hero img.plate{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.head{position:absolute;top:10mm;${ar ? "right" : "left"}:14mm;width:${ar ? 112 : 108}mm;z-index:1}
.logo{display:flex;align-items:center;gap:2.6mm}
.logo img{height:9mm}
.logo b{font-family:Inter;font-weight:600;font-size:17pt;color:var(--navy);letter-spacing:-.01em}
.logo span{font-family:Plex;font-weight:600;font-size:15pt;color:var(--navy)}
h1{margin-top:5.5mm;font-weight:600;font-size:${ar ? 21 : 22}pt;line-height:${ar ? 1.35 : 1.14};color:var(--navy);letter-spacing:${ar ? 0 : "-.015em"}}
.lead{margin-top:4mm;font-size:${ar ? 10 : 9.6}pt;line-height:${ar ? 1.65 : 1.5};color:#304a70;max-width:${ar ? 106 : 100}mm}
main{padding:0 14mm;margin-top:-6mm;position:relative;z-index:1}
h2{font-weight:600;font-size:${ar ? 12.5 : 12}pt;color:var(--navy);letter-spacing:${ar ? 0 : "-.005em"};margin-bottom:2.6mm}
.does{display:grid;grid-template-columns:repeat(3,1fr);gap:3.2mm 6mm}
.cap{display:flex;gap:2.6mm;align-items:flex-start}
.cap svg{flex:none;width:6mm;height:6mm;color:var(--accent);margin-top:.3mm}
.cap b{display:block;font-weight:600;font-size:${ar ? 9.4 : 9}pt;color:var(--navy);line-height:1.3}
.cap p{margin-top:.8mm;font-size:${ar ? 8.2 : 7.8}pt;line-height:${ar ? 1.6 : 1.45};color:var(--ink)}
.shots{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin-top:5.5mm}
figure{margin:0}
figure .frame{border-radius:2.2mm;overflow:hidden;background:#fff;border:.3mm solid #c9d6e8}
figure img{display:block;width:100%;aspect-ratio:980/582;object-fit:cover}
figcaption{margin-top:2mm;font-size:${ar ? 7.8 : 7.4}pt;line-height:${ar ? 1.55 : 1.4};color:var(--muted)}
section{margin-top:5mm}
.steps{display:grid;grid-template-columns:repeat(6,1fr);gap:3.5mm}
.step i{display:flex;align-items:center;justify-content:center;width:5.4mm;height:5.4mm;border-radius:50%;background:var(--navy);color:#fff;font-style:normal;font-family:Inter;font-weight:600;font-size:7.6pt}
.step b{display:block;margin-top:1.8mm;font-weight:600;font-size:${ar ? 9 : 8.8}pt;color:var(--navy)}
.step p{margin-top:.7mm;font-size:${ar ? 7.8 : 7.5}pt;line-height:${ar ? 1.55 : 1.4}}
.who{display:grid;grid-template-columns:repeat(3,1fr);gap:2.8mm 6mm}
.who div{border-${ar ? "right" : "left"}:.5mm solid #b9cbe6;padding-${ar ? "right" : "left"}:2.6mm}
.who b{display:block;font-weight:600;font-size:${ar ? 9 : 8.8}pt;color:var(--navy)}
.who p{margin-top:.6mm;font-size:${ar ? 7.8 : 7.5}pt;line-height:${ar ? 1.55 : 1.4}}
footer{position:absolute;left:14mm;right:14mm;bottom:8mm;display:flex;align-items:center;justify-content:space-between;gap:8mm;padding-top:3mm;border-top:.25mm solid var(--line)}
footer p{font-size:${ar ? 7.8 : 7.4}pt;line-height:${ar ? 1.55 : 1.4};color:var(--muted);max-width:120mm}
footer .c{display:flex;align-items:center;gap:2mm;font-size:8pt;color:var(--navy);font-weight:600;white-space:nowrap}
footer .c img{height:5.5mm}
.ltr{direction:ltr;unicode-bidi:isolate}
</style></head><body>
<div class="hero"><img class="plate" src="${img(t.plate)}" alt="">
  <div class="head">
    <div class="logo"><img src="${img("mark.png")}" alt=""><b>Sila</b><span>صلة</span></div>
    <h1>${t.title}</h1>
    <p class="lead">${t.lead}</p>
  </div>
</div>
<main>
  <h2>${t.doesH}</h2>
  <div class="does">${t.does.map(([ic, h, p]) => `<div class="cap">${icon(ic)}<div><b>${h}</b><p>${p}</p></div></div>`).join("")}</div>
  <div class="shots">${t.screens.map(([f, c]) => `<figure><div class="frame"><img src="${img(f)}" alt=""></div><figcaption>${c}</figcaption></figure>`).join("")}</div>
  <section><h2>${t.stepsH}</h2>
    <div class="steps">${t.steps.map(([h, p], i) => `<div class="step"><i>${i + 1}</i><b>${h}</b><p>${p}</p></div>`).join("")}</div>
  </section>
  <section><h2>${t.whoH}</h2>
    <div class="who">${t.who.map(([h, p]) => `<div><b>${h}</b><p>${p}</p></div>`).join("")}</div>
  </section>
</main>
<footer><p>${t.proof} ${t.langs}.</p><div class="c"><img src="${img("mark.png")}" alt=""><span class="ltr">sila.team.kw@gmail.com</span></div></footer>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const args = process.argv.slice(2), langs = args.filter((a) => a === "en" || a === "ar"), only = args.filter((a) => VARIANTS[a]);
  for (const [variant, lang] of (only.length ? only : Object.keys(VARIANTS)).flatMap((v) => (langs.length ? langs : ["en", "ar"]).map((l) => [v, l]))) {
    const { text, name } = VARIANTS[variant];
    const html = path.join(HERE, `${name}-${lang}.html`);
    fs.writeFileSync(html, page(text[lang], lang));
    const p = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    await p.goto(url(html), { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => {
      const f = document.querySelector("footer").getBoundingClientRect().top, m = document.querySelector("main").getBoundingClientRect().bottom;
      return Math.round(m - f);
    });
    if (over > -4) console.log(`${name}-${lang}: the body runs into the footer by ${over}px`);
    await p.pdf({ path: path.join(OUT, `${name}-${lang}.pdf`), width: "210mm", height: "297mm", printBackground: true, preferCSSPageSize: true });
    await p.screenshot({ path: path.join(OUT, `${name}-${lang}.png`), fullPage: false });
    console.log("wrote", name, lang);
    await p.close();
  }
  await browser.close();
})();
