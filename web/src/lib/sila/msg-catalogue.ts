/**
 * Sila's message catalogue: every sentence written once per language, by id, with the kind of each value it takes
 * (docs/build/WORDING-ARCHITECTURE.md). Code passes an id and values (msg.ts `msg`), never words; the formatter
 * (msg-format.ts) fills them in the reader's language, and each kind of value reads one way everywhere (msg.ts).
 *
 * The syntax is ICU MessageFormat's: `{x}` a value, `{n, plural, …}` a count (Arabic: zero or =0, one, two, few, many,
 * other; `#` the number), `{x, select, …}` a choice.
 * The Arabic is the glossary's (docs/build/ARABIC-TERMS.md). server/test/msg-catalogue.test.ts holds every entry to
 * the subset, to the same values in both languages, and to every form a count needs.
 *
 * Kinds: doc (a document on the file; chooses `f` where its Arabic name is feminine), docType (the same), org (a
 * company; chooses `you` for the reader's own), person, date (`year: false` for a day this season; chooses `none`
 * where there is none), n (a count), code (a number or reference, as written), key (a choice's key), text (words a
 * person typed), msg (another message), list (of any of these).
 */
export type MsgKind = "doc" | "docType" | "org" | "person" | "date" | "n" | "code" | "key" | "text" | "msg" | "list";
export type MsgEntry = { en: string; ar: string; p?: Record<string, MsgKind>; note?: string };

export const MESSAGES = {
  // ---------------------------------------------------------------- a file's dates, moved by a party
  "dates.new.title": {
    en: "New dates · {file}", ar: "مواعيد جديدة · {file}", p: { file: "code" },
  },
  "dates.new.body": {
    en: "{by, select, you {By you} other {By {by}}}: {changes}", ar: "{by, select, you {منكم} other {من {by}}}: {changes}",
    p: { by: "org", changes: "list" },
    note: "Who moved the dates, then each date moved (dates.moved), listed without \"and\".",
  },
  "dates.history": {
    en: "{first, select, yes {Dates set} other {Dates changed}}: {changes}", ar: "{first, select, yes {حُدّدت المواعيد} other {تغيّرت المواعيد}}: {changes}",
    p: { first: "key", changes: "list" },
  },
  "dates.moved": {
    en: "{which, select, ship {{tense, select, past {shipped} other {ships}}} other {{tense, select, past {arrived} other {arrives}}}} {to}{from, select, none {} other {, not {from}}}",
    ar: "{which, select, ship {الشحن} other {الوصول}} {to}{from, select, none {} other { بدل {from}}}",
    p: { which: "key", tense: "key", to: "date", from: "date" },
    note: "A day that has come reads in the past (run K, 10 November); a moved date says what it was (manual run 4, M56). `from` keys `none` when the date is set for the first time.",
  },
  "dates.audit": {
    en: "Changed the dates on {file}", ar: "غيّر المواعيد في {file}", p: { file: "code" },
  },

  // ---------------------------------------------------------------- a file's checks
  "check.issuers.pass": {
    en: "Each signed in Sila by its sender and unchanged since", ar: "كل منها موقّع في صلة من مرسله ولم يتغير",
    note: "No count: the check is the file's, and each viewer's list names only the documents released to it (M54).",
  },
  "check.issuers.pending": {
    en: "Verification still pending for {senders}", ar: "لم يكتمل بعد توثيق {senders}", p: { senders: "list" },
    note: "Each sender Sila hasn't verified yet (check.issuers.sender), listed without \"and\".",
  },
  "check.issuers.sender": {
    en: "{org} ({n, plural, one {# document} other {# documents}})",
    ar: "{org} ({n, plural, =0 {لا مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}})",
    p: { org: "org", n: "n" },
  },
  "check.issuers.outside": {
    en: "{docs} received outside Sila and added by {who}, not signed by {docs, plural, one {its issuer} other {their issuers}}",
    ar: "{docs} {docs, select, m {استُلم خارج صلة وأضافه} other {استُلمت خارج صلة وأضافها}} {who}، دون توقيع جهة الإصدار",
    p: { docs: "list", who: "list" },
    note: "Documents a party added for one that didn't send them in Sila; `who`: each adder for whom (check.issuers.addedBy), as clauses.",
  },
  "check.issuers.addedBy": {
    en: "{by} for {of}", ar: "{by} عن {of}", p: { by: "org", of: "org" },
  },
  "check.validity.pass": {
    en: "{certs}", ar: "{certs}", p: { certs: "list" },
    note: "Each certificate by its name and number (check.validity.one), each a clause: never a count, as the check is the file's and a viewer's list names only the certificates released to it (M54).",
  },
  "check.validity.out": {
    en: "{doc} {ran, select, yes {ran out} other {runs out}} on {until}{ran, select, yes {} other {, before the goods arrive}}",
    ar: "{doc} {ran, select, yes {{doc, select, f {انتهت} other {انتهى}}} other {{doc, select, f {تنتهي} other {ينتهي}}}} في {until}{ran, select, yes {} other {، قبل وصول البضاعة}}",
    p: { doc: "doc", ran: "key", until: "date" },
    note: "A certificate, by its name and number, that runs out before the goods arrive: `ran` yes when its day has passed.",
  },
  "check.validity.one": {
    en: "{doc} valid to {until}", ar: "{doc} {doc, select, f {سارية} other {ساري}} حتى {until}", p: { doc: "doc", until: "date" },
    note: "Named as the file names the document (an agency's approval by its own row, M55); the Arabic agrees with the name (a document's value chooses f when its name is feminine).",
  },
  "check.doc": {
    en: "{doc}", ar: "{doc}", p: { doc: "doc" },
    note: "A document by its name and number, where nothing more is to be said of it.",
  },
  "check.models.missing": {
    en: "{doc} doesn't cover {models, plural, one {model} other {models}} {models}",
    ar: "{doc} {doc, select, f {لا تشمل} other {لا يشمل}} {models, plural, =0 {} one {الطراز} two {الطرازين} few {الطرازات} many {الطرازات} other {الطرازات}} {models}",
    p: { doc: "doc", models: "list" },
    note: "The type-examination certificate against the goods' models: those it doesn't name, listed without \"and\".",
  },
  // ---------------------------------------------------------------- sentences that agree with a count
  "account.shipmentsUse": {
    en: "{n, plural, one {Your shipment uses them from here.} other {Your # shipments use them from here.}}",
    ar: "{n, plural, zero {تستخدمها شحناتكم من هنا.} one {تستخدمها شحنتكم من هنا.} two {تستخدمها شحنتاكم من هنا.} few {تستخدمها شحناتكم (#) من هنا.} many {تستخدمها شحناتكم (#) من هنا.} other {تستخدمها شحناتكم (#) من هنا.}}",
    p: { n: "n" },
  },
  "admin.verifyQueue": {
    en: "{n, plural, one {# company waits} other {# companies wait}} for verification",
    ar: "{n, plural, zero {لا شركات تنتظر} one {شركة واحدة تنتظر} two {شركتان تنتظران} few {# شركات تنتظر} many {# شركة تنتظر} other {# شركة تنتظر}} التوثيق",
    p: { n: "n" },
  },
  "admin.screeningToDecide": {
    en: "{n, plural, one {# screening result} other {# screening results}} to decide: a possible sanctions match or a due diligence finding",
    ar: "{n, plural, zero {لا نتائج فحص} one {نتيجة فحص واحدة} two {نتيجتا فحص} few {# نتائج فحص} many {# نتيجة فحص} other {# نتيجة فحص}} للبت: تطابق محتمل مع قوائم العقوبات أو نتيجة من العناية الواجبة",
    p: { n: "n" },
  },
  "admin.sourceChanges": {
    en: "{n, plural, one {# change} other {# changes}} at a government source the document rules rest on",
    ar: "{n, plural, zero {لا تغييرات} one {تغيير واحد} two {تغييران} few {# تغييرات} many {# تغييراً} other {# تغيير}} في مصدر حكومي تستند إليه قواعد المستندات",
    p: { n: "n" },
  },
  "admin.jobsBehind": {
    en: "{n, plural, one {# of Sila's own jobs is behind} other {# of Sila's own jobs are behind}}",
    ar: "{n, plural, zero {لا مهام متأخرة من مهام صلة} one {مهمة واحدة من مهام صلة متأخرة} two {مهمتان من مهام صلة متأخرتان} few {# مهام من مهام صلة متأخرة} many {# مهمة من مهام صلة متأخرة} other {# مهمة من مهام صلة متأخرة}}",
    p: { n: "n" },
  },
  "review.highFindings": {
    en: "{n, plural, one {# finding weighs high} other {# findings weigh high}}. Say why you verify it. It stays on the record with your name.",
    ar: "{n, plural, zero {لا نتائج وزنها عالٍ} one {نتيجة واحدة وزنها عالٍ} two {نتيجتان وزنهما عالٍ} few {# نتائج وزنها عالٍ} many {# نتيجة وزنها عالٍ} other {# نتيجة وزنها عالٍ}}. اذكروا سبب التوثيق، ويبقى في السجل باسمكم.",
    p: { n: "n" },
  },
  "label.youOwe": {
    en: "{n, plural, one {document you owe} other {documents you owe}}",
    ar: "{n, plural, zero {مستندات عليكم} one {مستند عليكم} two {مستندات عليكم} few {مستندات عليكم} many {مستندات عليكم} other {مستندات عليكم}}",
    p: { n: "n" }, note: "A label beside its number: no dual in the Arabic, as the number stands before it.",
  },
  "label.newMessages": {
    en: "{n, plural, one {new message} other {new messages}}",
    ar: "{n, plural, zero {رسائل جديدة} one {رسالة جديدة} two {رسائل جديدة} few {رسائل جديدة} many {رسائل جديدة} other {رسائل جديدة}}",
    p: { n: "n" }, note: "A label beside its number: no dual in the Arabic, as the number stands before it.",
  },
  "guide.allIn": {
    en: "{n, plural, one {# document, all in} other {# documents, all in}}",
    ar: "{n, plural, zero {لا مستندات} one {مستند واحد، مقدّم} two {مستندان، كلاهما مقدّم} few {# مستندات، كلها مقدّمة} many {# مستنداً، كلها مقدّمة} other {# مستند، كلها مقدّمة}}",
    p: { n: "n" },
  },
  "customs.docsChecked": {
    en: "{done} of {total, plural, one {# document} other {# documents}} checked · {fixing} being corrected",
    ar: "المستندات المفحوصة: {done} من {total} · قيد التصحيح: {fixing}",
    p: { done: "n", total: "n", fixing: "n" },
  },
  "customs.docsIn": {
    en: "{done} of {total, plural, one {# document} other {# documents}} in and checked",
    ar: "المستندات المقدّمة والمفحوصة: {done} من {total}",
    p: { done: "n", total: "n" },
  },
  "customs.checksNote": {
    en: "{n, plural, one {One check notes} other {# checks note}}",
    ar: "{n, plural, zero {لا فحوص تلاحظ} one {فحص واحد يلاحظ} two {فحصان يلاحظان} few {# فحوص تلاحظ} many {# فحصاً تلاحظ} other {# فحص تلاحظ}}",
    p: { n: "n" },
  },
  "file.customsSeesBefore": {
    en: "Customs at {post} asks to see the file at least {n, plural, one {# day} other {# days}} before the goods arrive.",
    ar: "تطلب جمارك {post} الاطّلاع على الملف قبل وصول البضاعة {n, plural, zero {بـ# أيام} one {بيوم واحد} two {بيومين} few {بـ# أيام} many {بـ# يوماً} other {بـ# يوم}} على الأقل.",
    p: { post: "text", n: "n" },
  },
  "brief.line": {
    en: "{files, plural, one {# file} other {# files}} sent in · {caught, plural, one {# problem} other {# problems}} caught{stake} · {post} · made {at}",
    ar: "{files, plural, zero {لا ملفات مرسلة} one {ملف مرسل واحد} two {ملفان مرسلان} few {# ملفات مرسلة} many {# ملفاً مرسلاً} other {# ملف مرسل}} · {caught, plural, zero {لا مشكلات اكتُشفت} one {مشكلة واحدة اكتُشفت} two {مشكلتان اكتُشفتا} few {# مشكلات اكتُشفت} many {# مشكلة اكتُشفت} other {# مشكلة اكتُشفت}}{stake} · {post} · أُعدّ {at}",
    p: { files: "n", caught: "n", stake: "text", post: "text", at: "date" },
  },
  "filing.gccNone": {
    en: "None, as the goods are of GCC origin{n, plural, =0 {} one { under certificate {nums}} other { under certificates {nums}}}",
    ar: "لا رسوم، فالبضاعة من منشأ خليجي{n, plural, =0 {} zero {} one { بموجب الشهادة {nums}} two { بموجب الشهادتين {nums}} few { بموجب الشهادات {nums}} many { بموجب الشهادات {nums}} other { بموجب الشهادات {nums}}}",
    p: { n: "n", nums: "list" }, note: "Two suppliers' certificates read together carry both numbers: \"under certificates A and B\" (audit of 15 November).",
  },

  "word.batch": {
    en: "{n, plural, one {batch} other {batches}}",
    ar: "{n, plural, zero {التشغيلات} one {التشغيلة} two {التشغيلتين} few {التشغيلات} many {التشغيلات} other {التشغيلات}}",
    p: { n: "n" }, note: "A batch, or batches, named before their numbers (\"batches B-12, B-14\"); the Arabic as a verb's object.",
  },
  "word.container": {
    en: "{n, plural, one {container} other {containers}}",
    ar: "{n, plural, zero {الحاويات} one {الحاوية} two {الحاويتان} few {الحاويات} many {الحاويات} other {الحاويات}}",
    p: { n: "n" }, note: "A container, or containers, named before their numbers.",
  },
  "word.correctedOriginal": {
    en: "{n, plural, one {the corrected original} other {the corrected originals}}",
    ar: "{n, plural, zero {الأصول المصحّحة} one {الأصل المصحّح} two {الأصلين المصحّحين} few {الأصول المصحّحة} many {الأصول المصحّحة} other {الأصول المصحّحة}}",
    p: { n: "n" },
  },
  "brief.month": {
    en: "{where}: {files, plural, one {# file} other {# files}} sent in during the month, {caught, plural, one {# problem} other {# problems}} caught.",
    ar: "{where}: {files, plural, zero {لم يُرسل أي ملف} one {ملف واحد أُرسل} two {ملفان أُرسلا} few {# ملفات أُرسلت} many {# ملفاً أُرسل} other {# ملف أُرسل}} خلال الشهر، و{caught, plural, zero {لم تُكتشف أي مشكلة} one {مشكلة واحدة اكتُشفت} two {مشكلتان اكتُشفتا} few {# مشكلات اكتُشفت} many {# مشكلة اكتُشفت} other {# مشكلة اكتُشفت}}.",
    p: { where: "text", files: "n", caught: "n" },
  },
  "reg.linesChanged": {
    en: "{n, plural, one {# line changed.} other {# lines changed.}}",
    ar: "{n, plural, zero {لم يتغيّر أي سطر.} one {تغيّر سطر واحد.} two {تغيّر سطران.} few {تغيّرت # أسطر.} many {تغيّر # سطراً.} other {تغيّر # سطر.}}",
    p: { n: "n" },
  },
  "check.tariffLines": {
    en: "{n, plural, one {1 line, found in Kuwait's tariff} other {# lines, all found in Kuwait's tariff}}",
    ar: "{n, plural, zero {لا بنود} one {بند واحد، موجود في التعرفة الكويتية} two {بندان، كلاهما في التعرفة الكويتية} few {# بنود، جميعها في التعرفة الكويتية} many {# بنداً، جميعها في التعرفة الكويتية} other {# بند، جميعها في التعرفة الكويتية}}",
    p: { n: "n" },
  },
  "check.tariffDigits": {
    en: "{n, plural, one {1 line, 12 digits} other {# lines, all 12 digits}}",
    ar: "{n, plural, zero {لا بنود} one {بند واحد، 12 رقماً} two {بندان، كلاهما 12 رقماً} few {# بنود، جميعها 12 رقماً} many {# بنداً، جميعها 12 رقماً} other {# بند، جميعها 12 رقماً}}",
    p: { n: "n" },
  },
  "request.docsToSend": {
    en: "{n, plural, one {# document} other {# documents}} to send{when, select, ship {, before the goods ship.} arrive {, before the goods arrive.} other {: {first} before the goods ship, and {later} before they arrive.}}",
    ar: "{n, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}} للإرسال{when, select, ship { قبل شحن البضاعة.} arrive { قبل وصول البضاعة.} other {: {first, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}} قبل شحن البضاعة، و{later, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}} قبل وصولها.}}",
    p: { n: "n", when: "key", first: "n", later: "n" },
    note: "What a party is asked to send, and when; `first` and `later` count the documents due before shipping and before arrival.",
  },

  "review.stillCompleting": {
    en: "{n, plural, one {# still completing its application} other {# still completing their applications}}",
    ar: "{n, plural, zero {لا شركات تستكمل طلباتها} one {شركة واحدة تستكمل طلبها} two {شركتان تستكملان طلبيهما} few {# شركات تستكمل طلباتها} many {# شركة تستكمل طلباتها} other {# شركة تستكمل طلباتها}}",
    p: { n: "n" },
  },

  "order.goes": {
    en: "Your supplier{who} is sent the order now. Once it accepts, it is asked for {how, select, credit {the {docs, plural, one {# document} other {# documents}} it ships and presents under {lc} {credit}} lc {its {proforma}, and for its {others, plural, one {other document} other {# other documents}} once the {lc} is in} advance {its {proforma}, and for its shipping documents once your payment reaches it} cad {its {proforma}, and for its {others, plural, one {other document} other {# other documents}} and its collection instruction once that is in} other {its {proforma}, and for its {others, plural, one {other document} other {# other documents}} once that is in}}.",
    ar: "يُرسل الطلب إلى مورّدكم{who} الآن، وبعد قبوله تُطلب منه {how, select, credit {المستندات التي يشحن بها ويقدّمها بموجب {lc} {credit} ({docs, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}})} lc {{proforma}، ومستنداته الأخرى ({others, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}}) بعد ورود {lc}} advance {{proforma}، ومستندات الشحن بعد وصول دفعتكم إليه} cad {{proforma}، ومستنداته الأخرى ({others, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}}) وتعليمات التحصيل بعد ورودها} other {{proforma}، ومستنداته الأخرى ({others, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}}) بعد ورودها}}.",
    p: { who: "text", how: "key", docs: "n", others: "n", credit: "text", proforma: "docType", lc: "docType" },
    note: "What the supplier is asked for once it accepts the order, by how it is paid; `who` names it, with its e-mail, where the importer typed them.",
  },

  // ---------------------------------------------------------------- counts
  // A count of a thing, every count Sila says: one message per counted noun (count-words.ts countOf), so no sentence
  // counts in a language by hand. Arabic: one and two have their own words, three to ten the plural, eleven to
  // ninety-nine the singular with tanween, a hundred and on the singular. One and two take the sentence's case: the
  // plain message as a subject or a label ("مستند واحد", "مستندان"), `.of` after a preposition ("بانتظار مستند واحد",
  // "مستندين"), `.obj` as a verb's object ("تطلب مستنداً واحداً", "مستندين").
  "n.document": { en: "{n, plural, one {# document} other {# documents}}", ar: "{n, plural, zero {# مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}}", p: { n: "n" } },
  "n.document.of": { en: "{n, plural, one {# document} other {# documents}}", ar: "{n, plural, zero {# مستندات} one {مستند واحد} two {مستندين} few {# مستندات} many {# مستنداً} other {# مستند}}", p: { n: "n" } },
  "n.document.obj": { en: "{n, plural, one {# document} other {# documents}}", ar: "{n, plural, zero {# مستندات} one {مستنداً واحداً} two {مستندين} few {# مستندات} many {# مستنداً} other {# مستند}}", p: { n: "n" } },
  "n.file": { en: "{n, plural, one {# file} other {# files}}", ar: "{n, plural, zero {# ملفات} one {ملف واحد} two {ملفان} few {# ملفات} many {# ملفاً} other {# ملف}}", p: { n: "n" } },
  "n.file.of": { en: "{n, plural, one {# file} other {# files}}", ar: "{n, plural, zero {# ملفات} one {ملف واحد} two {ملفين} few {# ملفات} many {# ملفاً} other {# ملف}}", p: { n: "n" } },
  "n.file.obj": { en: "{n, plural, one {# file} other {# files}}", ar: "{n, plural, zero {# ملفات} one {ملفاً واحداً} two {ملفين} few {# ملفات} many {# ملفاً} other {# ملف}}", p: { n: "n" } },
  "n.openFile": { en: "{n, plural, one {# open file} other {# open files}}", ar: "{n, plural, zero {# ملفات مفتوحة} one {ملف مفتوح واحد} two {ملفان مفتوحان} few {# ملفات مفتوحة} many {# ملفاً مفتوحاً} other {# ملف مفتوح}}", p: { n: "n" } },
  "n.openFile.of": { en: "{n, plural, one {# open file} other {# open files}}", ar: "{n, plural, zero {# ملفات مفتوحة} one {ملف مفتوح واحد} two {ملفين مفتوحين} few {# ملفات مفتوحة} many {# ملفاً مفتوحاً} other {# ملف مفتوح}}", p: { n: "n" } },
  "n.openFile.obj": { en: "{n, plural, one {# open file} other {# open files}}", ar: "{n, plural, zero {# ملفات مفتوحة} one {ملفاً مفتوحاً واحداً} two {ملفين مفتوحين} few {# ملفات مفتوحة} many {# ملفاً مفتوحاً} other {# ملف مفتوح}}", p: { n: "n" } },
  "n.pastFile": { en: "{n, plural, one {# past file} other {# past files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملف سابق واحد} two {ملفان سابقان} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
  "n.pastFile.of": { en: "{n, plural, one {# past file} other {# past files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملف سابق واحد} two {ملفين سابقين} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
  "n.pastFile.obj": { en: "{n, plural, one {# past file} other {# past files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملفاً سابقاً واحداً} two {ملفين سابقين} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
  "n.shipment": { en: "{n, plural, one {# shipment} other {# shipments}}", ar: "{n, plural, zero {# شحنات} one {شحنة واحدة} two {شحنتان} few {# شحنات} many {# شحنة} other {# شحنة}}", p: { n: "n" } },
  "n.shipment.of": { en: "{n, plural, one {# shipment} other {# shipments}}", ar: "{n, plural, zero {# شحنات} one {شحنة واحدة} two {شحنتين} few {# شحنات} many {# شحنة} other {# شحنة}}", p: { n: "n" } },
  "n.shipment.obj": { en: "{n, plural, one {# shipment} other {# shipments}}", ar: "{n, plural, zero {# شحنات} one {شحنة واحدة} two {شحنتين} few {# شحنات} many {# شحنة} other {# شحنة}}", p: { n: "n" } },
  "n.day": { en: "{n, plural, one {# day} other {# days}}", ar: "{n, plural, zero {# أيام} one {يوم واحد} two {يومان} few {# أيام} many {# يوماً} other {# يوم}}", p: { n: "n" } },
  "n.day.of": { en: "{n, plural, one {# day} other {# days}}", ar: "{n, plural, zero {# أيام} one {يوم واحد} two {يومين} few {# أيام} many {# يوماً} other {# يوم}}", p: { n: "n" } },
  "n.day.obj": { en: "{n, plural, one {# day} other {# days}}", ar: "{n, plural, zero {# أيام} one {يوماً واحداً} two {يومين} few {# أيام} many {# يوماً} other {# يوم}}", p: { n: "n" } },
  "n.year": { en: "{n, plural, one {# year} other {# years}}", ar: "{n, plural, zero {# سنوات} one {سنة واحدة} two {سنتان} few {# سنوات} many {# سنة} other {# سنة}}", p: { n: "n" } },
  "n.year.of": { en: "{n, plural, one {# year} other {# years}}", ar: "{n, plural, zero {# سنوات} one {سنة واحدة} two {سنتين} few {# سنوات} many {# سنة} other {# سنة}}", p: { n: "n" } },
  "n.year.obj": { en: "{n, plural, one {# year} other {# years}}", ar: "{n, plural, zero {# سنوات} one {سنة واحدة} two {سنتين} few {# سنوات} many {# سنة} other {# سنة}}", p: { n: "n" } },
  "n.tariffLine": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# بنود} one {بند واحد} two {بندان} few {# بنود} many {# بنداً} other {# بند}}", p: { n: "n" } },
  "n.tariffLine.of": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# بنود} one {بند واحد} two {بندين} few {# بنود} many {# بنداً} other {# بند}}", p: { n: "n" } },
  "n.tariffLine.obj": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# بنود} one {بنداً واحداً} two {بندين} few {# بنود} many {# بنداً} other {# بند}}", p: { n: "n" } },
  "n.tariffCode": { en: "{n, plural, one {# tariff code} other {# tariff codes}}", ar: "{n, plural, zero {# بنود جمركية} one {بند جمركي واحد} two {بندان جمركيان} few {# بنود جمركية} many {# بنداً جمركياً} other {# بند جمركي}}", p: { n: "n" } },
  "n.tariffCode.of": { en: "{n, plural, one {# tariff code} other {# tariff codes}}", ar: "{n, plural, zero {# بنود جمركية} one {بند جمركي واحد} two {بندين جمركيين} few {# بنود جمركية} many {# بنداً جمركياً} other {# بند جمركي}}", p: { n: "n" } },
  "n.tariffCode.obj": { en: "{n, plural, one {# tariff code} other {# tariff codes}}", ar: "{n, plural, zero {# بنود جمركية} one {بنداً جمركياً واحداً} two {بندين جمركيين} few {# بنود جمركية} many {# بنداً جمركياً} other {# بند جمركي}}", p: { n: "n" } },
  "n.row": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# أسطر} one {سطر واحد} two {سطران} few {# أسطر} many {# سطراً} other {# سطر}}", p: { n: "n" } },
  "n.row.of": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# أسطر} one {سطر واحد} two {سطرين} few {# أسطر} many {# سطراً} other {# سطر}}", p: { n: "n" } },
  "n.row.obj": { en: "{n, plural, one {# line} other {# lines}}", ar: "{n, plural, zero {# أسطر} one {سطراً واحداً} two {سطرين} few {# أسطر} many {# سطراً} other {# سطر}}", p: { n: "n" } },
  "n.company": { en: "{n, plural, one {# company} other {# companies}}", ar: "{n, plural, zero {# شركات} one {شركة واحدة} two {شركتان} few {# شركات} many {# شركة} other {# شركة}}", p: { n: "n" } },
  "n.company.of": { en: "{n, plural, one {# company} other {# companies}}", ar: "{n, plural, zero {# شركات} one {شركة واحدة} two {شركتين} few {# شركات} many {# شركة} other {# شركة}}", p: { n: "n" } },
  "n.company.obj": { en: "{n, plural, one {# company} other {# companies}}", ar: "{n, plural, zero {# شركات} one {شركة واحدة} two {شركتين} few {# شركات} many {# شركة} other {# شركة}}", p: { n: "n" } },
  "n.problem": { en: "{n, plural, one {# problem} other {# problems}}", ar: "{n, plural, zero {# مشكلات} one {مشكلة واحدة} two {مشكلتان} few {# مشكلات} many {# مشكلة} other {# مشكلة}}", p: { n: "n" } },
  "n.problem.of": { en: "{n, plural, one {# problem} other {# problems}}", ar: "{n, plural, zero {# مشكلات} one {مشكلة واحدة} two {مشكلتين} few {# مشكلات} many {# مشكلة} other {# مشكلة}}", p: { n: "n" } },
  "n.problem.obj": { en: "{n, plural, one {# problem} other {# problems}}", ar: "{n, plural, zero {# مشكلات} one {مشكلة واحدة} two {مشكلتين} few {# مشكلات} many {# مشكلة} other {# مشكلة}}", p: { n: "n" } },
  "n.step": { en: "{n, plural, one {# step} other {# steps}}", ar: "{n, plural, zero {# خطوات} one {خطوة واحدة} two {خطوتان} few {# خطوات} many {# خطوة} other {# خطوة}}", p: { n: "n" } },
  "n.step.of": { en: "{n, plural, one {# step} other {# steps}}", ar: "{n, plural, zero {# خطوات} one {خطوة واحدة} two {خطوتين} few {# خطوات} many {# خطوة} other {# خطوة}}", p: { n: "n" } },
  "n.step.obj": { en: "{n, plural, one {# step} other {# steps}}", ar: "{n, plural, zero {# خطوات} one {خطوة واحدة} two {خطوتين} few {# خطوات} many {# خطوة} other {# خطوة}}", p: { n: "n" } },
  "n.item": { en: "{n, plural, one {# item} other {# items}}", ar: "{n, plural, zero {# أصناف} one {صنف واحد} two {صنفان} few {# أصناف} many {# صنفاً} other {# صنف}}", p: { n: "n" } },
  "n.item.of": { en: "{n, plural, one {# item} other {# items}}", ar: "{n, plural, zero {# أصناف} one {صنف واحد} two {صنفين} few {# أصناف} many {# صنفاً} other {# صنف}}", p: { n: "n" } },
  "n.item.obj": { en: "{n, plural, one {# item} other {# items}}", ar: "{n, plural, zero {# أصناف} one {صنفاً واحداً} two {صنفين} few {# أصناف} many {# صنفاً} other {# صنف}}", p: { n: "n" } },
  "n.time": { en: "{n, plural, one {# time} other {# times}}", ar: "{n, plural, zero {# مرات} one {مرة واحدة} two {مرتان} few {# مرات} many {# مرة} other {# مرة}}", p: { n: "n" } },
  "n.time.of": { en: "{n, plural, one {# time} other {# times}}", ar: "{n, plural, zero {# مرات} one {مرة واحدة} two {مرتين} few {# مرات} many {# مرة} other {# مرة}}", p: { n: "n" } },
  "n.time.obj": { en: "{n, plural, one {# time} other {# times}}", ar: "{n, plural, zero {# مرات} one {مرة واحدة} two {مرتين} few {# مرات} many {# مرة} other {# مرة}}", p: { n: "n" } },
  "n.check": { en: "{n, plural, one {# check} other {# checks}}", ar: "{n, plural, zero {# فحوص} one {فحص واحد} two {فحصان} few {# فحوص} many {# فحصاً} other {# فحص}}", p: { n: "n" } },
  "n.check.of": { en: "{n, plural, one {# check} other {# checks}}", ar: "{n, plural, zero {# فحوص} one {فحص واحد} two {فحصين} few {# فحوص} many {# فحصاً} other {# فحص}}", p: { n: "n" } },
  "n.check.obj": { en: "{n, plural, one {# check} other {# checks}}", ar: "{n, plural, zero {# فحوص} one {فحصاً واحداً} two {فحصين} few {# فحوص} many {# فحصاً} other {# فحص}}", p: { n: "n" } },
  "n.change": { en: "{n, plural, one {# change} other {# changes}}", ar: "{n, plural, zero {# تغييرات} one {تغيير واحد} two {تغييران} few {# تغييرات} many {# تغييراً} other {# تغيير}}", p: { n: "n" } },
  "n.change.of": { en: "{n, plural, one {# change} other {# changes}}", ar: "{n, plural, zero {# تغييرات} one {تغيير واحد} two {تغييرين} few {# تغييرات} many {# تغييراً} other {# تغيير}}", p: { n: "n" } },
  "n.change.obj": { en: "{n, plural, one {# change} other {# changes}}", ar: "{n, plural, zero {# تغييرات} one {تغييراً واحداً} two {تغييرين} few {# تغييرات} many {# تغييراً} other {# تغيير}}", p: { n: "n" } },
  "n.job": { en: "{n, plural, one {# job} other {# jobs}}", ar: "{n, plural, zero {# مهام} one {مهمة واحدة} two {مهمتان} few {# مهام} many {# مهمة} other {# مهمة}}", p: { n: "n" } },
  "n.job.of": { en: "{n, plural, one {# job} other {# jobs}}", ar: "{n, plural, zero {# مهام} one {مهمة واحدة} two {مهمتين} few {# مهام} many {# مهمة} other {# مهمة}}", p: { n: "n" } },
  "n.job.obj": { en: "{n, plural, one {# job} other {# jobs}}", ar: "{n, plural, zero {# مهام} one {مهمة واحدة} two {مهمتين} few {# مهام} many {# مهمة} other {# مهمة}}", p: { n: "n" } },
  "n.field": { en: "{n, plural, one {# field} other {# fields}}", ar: "{n, plural, zero {# حقول} one {حقل واحد} two {حقلان} few {# حقول} many {# حقلاً} other {# حقل}}", p: { n: "n" } },
  "n.field.of": { en: "{n, plural, one {# field} other {# fields}}", ar: "{n, plural, zero {# حقول} one {حقل واحد} two {حقلين} few {# حقول} many {# حقلاً} other {# حقل}}", p: { n: "n" } },
  "n.field.obj": { en: "{n, plural, one {# field} other {# fields}}", ar: "{n, plural, zero {# حقول} one {حقلاً واحداً} two {حقلين} few {# حقول} many {# حقلاً} other {# حقل}}", p: { n: "n" } },
  "n.paper": { en: "{n, plural, one {# paper} other {# papers}}", ar: "{n, plural, zero {# أوراق} one {ورقة واحدة} two {ورقتان} few {# أوراق} many {# ورقة} other {# ورقة}}", p: { n: "n" } },
  "n.paper.of": { en: "{n, plural, one {# paper} other {# papers}}", ar: "{n, plural, zero {# أوراق} one {ورقة واحدة} two {ورقتين} few {# أوراق} many {# ورقة} other {# ورقة}}", p: { n: "n" } },
  "n.paper.obj": { en: "{n, plural, one {# paper} other {# papers}}", ar: "{n, plural, zero {# أوراق} one {ورقة واحدة} two {ورقتين} few {# أوراق} many {# ورقة} other {# ورقة}}", p: { n: "n" } },
  "n.source": { en: "{n, plural, one {# source} other {# sources}}", ar: "{n, plural, zero {# مصادر} one {مصدر واحد} two {مصدران} few {# مصادر} many {# مصدراً} other {# مصدر}}", p: { n: "n" } },
  "n.source.of": { en: "{n, plural, one {# source} other {# sources}}", ar: "{n, plural, zero {# مصادر} one {مصدر واحد} two {مصدرين} few {# مصادر} many {# مصدراً} other {# مصدر}}", p: { n: "n" } },
  "n.source.obj": { en: "{n, plural, one {# source} other {# sources}}", ar: "{n, plural, zero {# مصادر} one {مصدراً واحداً} two {مصدرين} few {# مصادر} many {# مصدراً} other {# مصدر}}", p: { n: "n" } },
  "n.view": { en: "{n, plural, one {# view} other {# views}}", ar: "{n, plural, zero {# اطلاعات} one {اطلاع واحد} two {اطلاعان} few {# اطلاعات} many {# اطلاعاً} other {# اطلاع}}", p: { n: "n" } },
  "n.view.of": { en: "{n, plural, one {# view} other {# views}}", ar: "{n, plural, zero {# اطلاعات} one {اطلاع واحد} two {اطلاعين} few {# اطلاعات} many {# اطلاعاً} other {# اطلاع}}", p: { n: "n" } },
  "n.view.obj": { en: "{n, plural, one {# view} other {# views}}", ar: "{n, plural, zero {# اطلاعات} one {اطلاعاً واحداً} two {اطلاعين} few {# اطلاعات} many {# اطلاعاً} other {# اطلاع}}", p: { n: "n" } },
  "n.review": { en: "{n, plural, one {# review} other {# reviews}}", ar: "{n, plural, zero {# مراجعات} one {مراجعة واحدة} two {مراجعتان} few {# مراجعات} many {# مراجعة} other {# مراجعة}}", p: { n: "n" } },
  "n.review.of": { en: "{n, plural, one {# review} other {# reviews}}", ar: "{n, plural, zero {# مراجعات} one {مراجعة واحدة} two {مراجعتين} few {# مراجعات} many {# مراجعة} other {# مراجعة}}", p: { n: "n" } },
  "n.review.obj": { en: "{n, plural, one {# review} other {# reviews}}", ar: "{n, plural, zero {# مراجعات} one {مراجعة واحدة} two {مراجعتين} few {# مراجعات} many {# مراجعة} other {# مراجعة}}", p: { n: "n" } },
  "n.question": { en: "{n, plural, one {# question} other {# questions}}", ar: "{n, plural, zero {# أسئلة} one {سؤال واحد} two {سؤالان} few {# أسئلة} many {# سؤالاً} other {# سؤال}}", p: { n: "n" } },
  "n.question.of": { en: "{n, plural, one {# question} other {# questions}}", ar: "{n, plural, zero {# أسئلة} one {سؤال واحد} two {سؤالين} few {# أسئلة} many {# سؤالاً} other {# سؤال}}", p: { n: "n" } },
  "n.question.obj": { en: "{n, plural, one {# question} other {# questions}}", ar: "{n, plural, zero {# أسئلة} one {سؤالاً واحداً} two {سؤالين} few {# أسئلة} many {# سؤالاً} other {# سؤال}}", p: { n: "n" } },
  "n.match": { en: "{n, plural, one {# match} other {# matches}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتان} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.match.of": { en: "{n, plural, one {# match} other {# matches}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتين} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.match.obj": { en: "{n, plural, one {# match} other {# matches}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتين} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.finding": { en: "{n, plural, one {# finding} other {# findings}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتان} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.finding.of": { en: "{n, plural, one {# finding} other {# findings}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتين} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.finding.obj": { en: "{n, plural, one {# finding} other {# findings}}", ar: "{n, plural, zero {# نتائج} one {نتيجة واحدة} two {نتيجتين} few {# نتائج} many {# نتيجة} other {# نتيجة}}", p: { n: "n" } },
  "n.screeningResult": { en: "{n, plural, one {# screening result} other {# screening results}}", ar: "{n, plural, zero {# نتائج فحص} one {نتيجة فحص واحدة} two {نتيجتا فحص} few {# نتائج فحص} many {# نتيجة فحص} other {# نتيجة فحص}}", p: { n: "n" } },
  "n.screeningResult.of": { en: "{n, plural, one {# screening result} other {# screening results}}", ar: "{n, plural, zero {# نتائج فحص} one {نتيجة فحص واحدة} two {نتيجتي فحص} few {# نتائج فحص} many {# نتيجة فحص} other {# نتيجة فحص}}", p: { n: "n" } },
  "n.screeningResult.obj": { en: "{n, plural, one {# screening result} other {# screening results}}", ar: "{n, plural, zero {# نتائج فحص} one {نتيجة فحص واحدة} two {نتيجتي فحص} few {# نتائج فحص} many {# نتيجة فحص} other {# نتيجة فحص}}", p: { n: "n" } },
  "n.package": { en: "{n, plural, one {# package} other {# packages}}", ar: "{n, plural, zero {# طرود} one {طرد واحد} two {طردان} few {# طرود} many {# طرداً} other {# طرد}}", p: { n: "n" } },
  "n.package.of": { en: "{n, plural, one {# package} other {# packages}}", ar: "{n, plural, zero {# طرود} one {طرد واحد} two {طردين} few {# طرود} many {# طرداً} other {# طرد}}", p: { n: "n" } },
  "n.package.obj": { en: "{n, plural, one {# package} other {# packages}}", ar: "{n, plural, zero {# طرود} one {طرداً واحداً} two {طردين} few {# طرود} many {# طرداً} other {# طرد}}", p: { n: "n" } },
  "n.original": { en: "{n, plural, one {# original} other {# originals}}", ar: "{n, plural, zero {# أصول} one {أصل واحد} two {أصلان} few {# أصول} many {# أصلاً} other {# أصل}}", p: { n: "n" } },
  "n.original.of": { en: "{n, plural, one {# original} other {# originals}}", ar: "{n, plural, zero {# أصول} one {أصل واحد} two {أصلين} few {# أصول} many {# أصلاً} other {# أصل}}", p: { n: "n" } },
  "n.original.obj": { en: "{n, plural, one {# original} other {# originals}}", ar: "{n, plural, zero {# أصول} one {أصلاً واحداً} two {أصلين} few {# أصول} many {# أصلاً} other {# أصل}}", p: { n: "n" } },
  "n.certificate": { en: "{n, plural, one {# certificate} other {# certificates}}", ar: "{n, plural, zero {# شهادات} one {شهادة واحدة} two {شهادتان} few {# شهادات} many {# شهادة} other {# شهادة}}", p: { n: "n" } },
  "n.certificate.of": { en: "{n, plural, one {# certificate} other {# certificates}}", ar: "{n, plural, zero {# شهادات} one {شهادة واحدة} two {شهادتين} few {# شهادات} many {# شهادة} other {# شهادة}}", p: { n: "n" } },
  "n.certificate.obj": { en: "{n, plural, one {# certificate} other {# certificates}}", ar: "{n, plural, zero {# شهادات} one {شهادة واحدة} two {شهادتين} few {# شهادات} many {# شهادة} other {# شهادة}}", p: { n: "n" } },
  "n.message": { en: "{n, plural, one {# message} other {# messages}}", ar: "{n, plural, zero {# رسائل} one {رسالة واحدة} two {رسالتان} few {# رسائل} many {# رسالة} other {# رسالة}}", p: { n: "n" } },
  "n.message.of": { en: "{n, plural, one {# message} other {# messages}}", ar: "{n, plural, zero {# رسائل} one {رسالة واحدة} two {رسالتين} few {# رسائل} many {# رسالة} other {# رسالة}}", p: { n: "n" } },
  "n.message.obj": { en: "{n, plural, one {# message} other {# messages}}", ar: "{n, plural, zero {# رسائل} one {رسالة واحدة} two {رسالتين} few {# رسائل} many {# رسالة} other {# رسالة}}", p: { n: "n" } },
  "n.signedDocument": { en: "{n, plural, one {# signed document} other {# signed documents}}", ar: "{n, plural, zero {# مستندات موقّعة} one {مستند موقّع واحد} two {مستندان موقّعان} few {# مستندات موقّعة} many {# مستنداً موقّعاً} other {# مستند موقّع}}", p: { n: "n" } },
  "n.signedDocument.of": { en: "{n, plural, one {# signed document} other {# signed documents}}", ar: "{n, plural, zero {# مستندات موقّعة} one {مستند موقّع واحد} two {مستندين موقّعين} few {# مستندات موقّعة} many {# مستنداً موقّعاً} other {# مستند موقّع}}", p: { n: "n" } },
  "n.signedDocument.obj": { en: "{n, plural, one {# signed document} other {# signed documents}}", ar: "{n, plural, zero {# مستندات موقّعة} one {مستنداً موقّعاً واحداً} two {مستندين موقّعين} few {# مستندات موقّعة} many {# مستنداً موقّعاً} other {# مستند موقّع}}", p: { n: "n" } },
  "n.person": { en: "{n, plural, one {# person} other {# people}}", ar: "{n, plural, zero {# أشخاص} one {شخص واحد} two {شخصان} few {# أشخاص} many {# شخصاً} other {# شخص}}", p: { n: "n" } },
  "n.person.of": { en: "{n, plural, one {# person} other {# people}}", ar: "{n, plural, zero {# أشخاص} one {شخص واحد} two {شخصين} few {# أشخاص} many {# شخصاً} other {# شخص}}", p: { n: "n" } },
  "n.person.obj": { en: "{n, plural, one {# person} other {# people}}", ar: "{n, plural, zero {# أشخاص} one {شخصاً واحداً} two {شخصين} few {# أشخاص} many {# شخصاً} other {# شخص}}", p: { n: "n" } },
  "n.docProblem": { en: "{n, plural, one {# document problem} other {# document problems}}", ar: "{n, plural, zero {# مشكلات في المستندات} one {مشكلة واحدة في المستندات} two {مشكلتان في المستندات} few {# مشكلات في المستندات} many {# مشكلة في المستندات} other {# مشكلة في المستندات}}", p: { n: "n" } },
  "n.docProblem.of": { en: "{n, plural, one {# document problem} other {# document problems}}", ar: "{n, plural, zero {# مشكلات في المستندات} one {مشكلة واحدة في المستندات} two {مشكلتين في المستندات} few {# مشكلات في المستندات} many {# مشكلة في المستندات} other {# مشكلة في المستندات}}", p: { n: "n" } },
  "n.docProblem.obj": { en: "{n, plural, one {# document problem} other {# document problems}}", ar: "{n, plural, zero {# مشكلات في المستندات} one {مشكلة واحدة في المستندات} two {مشكلتين في المستندات} few {# مشكلات في المستندات} many {# مشكلة في المستندات} other {# مشكلة في المستندات}}", p: { n: "n" } },
  "n.character": { en: "{n, plural, one {# character} other {# characters}}", ar: "{n, plural, zero {# أحرف} one {حرف واحد} two {حرفان} few {# أحرف} many {# حرفاً} other {# حرف}}", p: { n: "n" } },
  "n.character.of": { en: "{n, plural, one {# character} other {# characters}}", ar: "{n, plural, zero {# أحرف} one {حرف واحد} two {حرفين} few {# أحرف} many {# حرفاً} other {# حرف}}", p: { n: "n" } },
  "n.character.obj": { en: "{n, plural, one {# character} other {# characters}}", ar: "{n, plural, zero {# أحرف} one {حرفاً واحداً} two {حرفين} few {# أحرف} many {# حرفاً} other {# حرف}}", p: { n: "n" } },
  "n.digit": { en: "{n, plural, one {# digit} other {# digits}}", ar: "{n, plural, zero {# أرقام} one {رقم واحد} two {رقمان} few {# أرقام} many {# رقماً} other {# رقم}}", p: { n: "n" } },
  "n.digit.of": { en: "{n, plural, one {# digit} other {# digits}}", ar: "{n, plural, zero {# أرقام} one {رقم واحد} two {رقمين} few {# أرقام} many {# رقماً} other {# رقم}}", p: { n: "n" } },
  "n.digit.obj": { en: "{n, plural, one {# digit} other {# digits}}", ar: "{n, plural, zero {# أرقام} one {رقماً واحداً} two {رقمين} few {# أرقام} many {# رقماً} other {# رقم}}", p: { n: "n" } },
  "n.moreFile": { en: "{n, plural, one {# more file} other {# more files}}", ar: "{n, plural, zero {# ملفات أخرى} one {ملف آخر} two {ملفان آخران} few {# ملفات أخرى} many {# ملفاً آخر} other {# ملف آخر}}", p: { n: "n" } },
  "n.moreFile.of": { en: "{n, plural, one {# more file} other {# more files}}", ar: "{n, plural, zero {# ملفات أخرى} one {ملف آخر} two {ملفين آخرين} few {# ملفات أخرى} many {# ملفاً آخر} other {# ملف آخر}}", p: { n: "n" } },
  "n.moreFile.obj": { en: "{n, plural, one {# more file} other {# more files}}", ar: "{n, plural, zero {# ملفات أخرى} one {ملفاً آخر} two {ملفين آخرين} few {# ملفات أخرى} many {# ملفاً آخر} other {# ملف آخر}}", p: { n: "n" } },
  "n.moreCheck": { en: "{n, plural, one {# more check} other {# more checks}}", ar: "{n, plural, zero {# فحوص أخرى} one {فحص آخر} two {فحصان آخران} few {# فحوص أخرى} many {# فحصاً آخر} other {# فحص آخر}}", p: { n: "n" } },
  "n.moreCheck.of": { en: "{n, plural, one {# more check} other {# more checks}}", ar: "{n, plural, zero {# فحوص أخرى} one {فحص آخر} two {فحصين آخرين} few {# فحوص أخرى} many {# فحصاً آخر} other {# فحص آخر}}", p: { n: "n" } },
  "n.moreCheck.obj": { en: "{n, plural, one {# more check} other {# more checks}}", ar: "{n, plural, zero {# فحوص أخرى} one {فحصاً آخر} two {فحصين آخرين} few {# فحوص أخرى} many {# فحصاً آخر} other {# فحص آخر}}", p: { n: "n" } },
  "n.govSource": { en: "{n, plural, one {# government source} other {# government sources}}", ar: "{n, plural, zero {# مصادر حكومية} one {مصدر حكومي واحد} two {مصدران حكوميان} few {# مصادر حكومية} many {# مصدراً حكومياً} other {# مصدر حكومي}}", p: { n: "n" } },
  "n.govSource.of": { en: "{n, plural, one {# government source} other {# government sources}}", ar: "{n, plural, zero {# مصادر حكومية} one {مصدر حكومي واحد} two {مصدرين حكوميين} few {# مصادر حكومية} many {# مصدراً حكومياً} other {# مصدر حكومي}}", p: { n: "n" } },
  "n.govSource.obj": { en: "{n, plural, one {# government source} other {# government sources}}", ar: "{n, plural, zero {# مصادر حكومية} one {مصدراً حكومياً واحداً} two {مصدرين حكوميين} few {# مصادر حكومية} many {# مصدراً حكومياً} other {# مصدر حكومي}}", p: { n: "n" } },
  "n.moreDocument": { en: "{n, plural, one {# more document} other {# more documents}}", ar: "{n, plural, zero {# مستندات أخرى} one {مستند آخر} two {مستندان آخران} few {# مستندات أخرى} many {# مستنداً آخر} other {# مستند آخر}}", p: { n: "n" } },
  "n.moreDocument.of": { en: "{n, plural, one {# more document} other {# more documents}}", ar: "{n, plural, zero {# مستندات أخرى} one {مستند آخر} two {مستندين آخرين} few {# مستندات أخرى} many {# مستنداً آخر} other {# مستند آخر}}", p: { n: "n" } },
  "n.moreDocument.obj": { en: "{n, plural, one {# more document} other {# more documents}}", ar: "{n, plural, zero {# مستندات أخرى} one {مستنداً آخر} two {مستندين آخرين} few {# مستندات أخرى} many {# مستنداً آخر} other {# مستند آخر}}", p: { n: "n" } },
  "n.lateDocument": { en: "{n, plural, one {# overdue document} other {# overdue documents}}", ar: "{n, plural, zero {# مستندات متأخرة} one {مستند متأخر} two {مستندان متأخران} few {# مستندات متأخرة} many {# مستنداً متأخراً} other {# مستند متأخر}}", p: { n: "n" } },
  "n.lateDocument.of": { en: "{n, plural, one {# overdue document} other {# overdue documents}}", ar: "{n, plural, zero {# مستندات متأخرة} one {مستند متأخر} two {مستندين متأخرين} few {# مستندات متأخرة} many {# مستنداً متأخراً} other {# مستند متأخر}}", p: { n: "n" } },
  "n.lateDocument.obj": { en: "{n, plural, one {# overdue document} other {# overdue documents}}", ar: "{n, plural, zero {# مستندات متأخرة} one {مستنداً متأخراً} two {مستندين متأخرين} few {# مستندات متأخرة} many {# مستنداً متأخراً} other {# مستند متأخر}}", p: { n: "n" } },
  "n.correctedDocument": { en: "{n, plural, one {# corrected document} other {# corrected documents}}", ar: "{n, plural, zero {# مستندات مصحّحة} one {مستند مصحّح} two {مستندان مصحّحان} few {# مستندات مصحّحة} many {# مستنداً مصحّحاً} other {# مستند مصحّح}}", p: { n: "n" } },
  "n.correctedDocument.of": { en: "{n, plural, one {# corrected document} other {# corrected documents}}", ar: "{n, plural, zero {# مستندات مصحّحة} one {مستند مصحّح} two {مستندين مصحّحين} few {# مستندات مصحّحة} many {# مستنداً مصحّحاً} other {# مستند مصحّح}}", p: { n: "n" } },
  "n.correctedDocument.obj": { en: "{n, plural, one {# corrected document} other {# corrected documents}}", ar: "{n, plural, zero {# مستندات مصحّحة} one {مستنداً مصحّحاً} two {مستندين مصحّحين} few {# مستندات مصحّحة} many {# مستنداً مصحّحاً} other {# مستند مصحّح}}", p: { n: "n" } },
  "n.earlierFile": { en: "{n, plural, one {# earlier file} other {# earlier files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملف سابق واحد} two {ملفان سابقان} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
  "n.earlierFile.of": { en: "{n, plural, one {# earlier file} other {# earlier files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملف سابق واحد} two {ملفين سابقين} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
  "n.earlierFile.obj": { en: "{n, plural, one {# earlier file} other {# earlier files}}", ar: "{n, plural, zero {# ملفات سابقة} one {ملفاً سابقاً واحداً} two {ملفين سابقين} few {# ملفات سابقة} many {# ملفاً سابقاً} other {# ملف سابق}}", p: { n: "n" } },
} as const satisfies Record<string, MsgEntry>;

export type MsgId = keyof typeof MESSAGES;
/** the nouns a count message counts (`n.<noun>`, `n.<noun>.of`) */
export const COUNTED = ["document", "file", "openFile", "pastFile", "shipment", "day", "year", "tariffLine", "tariffCode", "row", "company", "problem", "step", "item", "time", "check", "change", "job", "field", "paper", "source", "view", "review", "question", "match", "finding", "screeningResult", "package", "original", "certificate", "message", "signedDocument", "person", "docProblem", "character", "digit", "moreFile", "moreCheck", "govSource", "moreDocument", "lateDocument", "correctedDocument", "earlierFile"] as const;
export type CountNoun = (typeof COUNTED)[number];
