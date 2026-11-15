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
} as const satisfies Record<string, MsgEntry>;

export type MsgId = keyof typeof MESSAGES;
