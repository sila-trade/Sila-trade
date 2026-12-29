import { dateFormat, fmtDate, fmtFils, fmtHomeAt, fmtMoney, fmtWhen, numberFormat, relDays } from "../format";
import { type Bi, type Lang, arFem, listIn, lowerFirst, owns, tidy } from "../i18n";
import { COUNTRY, customsAt, docNamed, docOn, type OnFile, POSTS } from "./catalog";
import { HOME } from "./home";
import { bodyName, bodyShort, type BodyId } from "./law";
import { type Carried, modeTerms, ROLE_WORDS_AR, type TermKey } from "./mode-words";
import { partAr } from "./parties";
import { tariffNamed } from "./tariff";
import { formatMessage, type MsgArg } from "./msg-format";
import { type CountNoun, MESSAGES, type MsgEntry, type MsgId, type MsgKind } from "./msg-catalogue";
import type { ChecklistItem, DocType, State } from "./types";

/**
 * A catalogue message with its values, and how each kind of value reads (docs/build/WORDING-ARCHITECTURE.md). Code
 * says what happened as a message (`msg("dates.moved", { … })`), never as words: the words come from the catalogue
 * (msg-catalogue.ts) in the reader's language, and a document, a company, a date or a count reads the same way in every
 * sentence, from the one function here that says it. A defect in how one of them reads is fixed here, once.
 */

/** Each kind of value a message takes, as code gives it. */
export type RefOf = {
  /** a document on the file, by its id: named as the file names it (an agency's approval by its own row); `numbered`:
   * with its number after its name, where it has one */
  doc: { doc: string; short?: true; numbered?: true };
  /** a kind of document on the file: named as the file names it; `number`: with its number after its name, where it
   * has one ("Health certificate HC-2291"); `a`: one of its kind, the Arabic without its article ("a certificate of
   * origin", "شهادة منشأ": the English says its own "a"); `of`: whose it is, "its proforma invoice", "فاتورته المبدئية" */
  docType: { docType: DocType; short?: true; title?: true; number?: string; a?: true; of?: Owner;
    /** the file's own name for the row it is, where the row numbers it ("Commercial invoice 2": a second invoice on one
     * truck), so a sentence about that row names the same document its row and its button do */
    label?: Bi };
  /** a row of the file's checklist, by its key: its own label, read as a document's name (lower case inside an English
   * sentence, its capital where it opens one, its Arabic gender) */
  row: { row: string };
  /** a document's name as a line written then gave it (a row's label, where the row may later go: a history line, an
   * audit entry, a notice kept): read as a document's name, as `row` reads it (lower case inside an English sentence,
   * its capital where it opens one, its Arabic gender as the key) */
  name: { name: Bi };
  /** a company: its name; "you" to the company reading (`{x, select, you {…} other {…}}`). `owns`: as the one whose
   * thing it is ("Sinotrans'", "Gulf Line's"); `role`: an Arabic sentence's subject, the part it plays on the file
   * before its name ("المورد …"; English is its name alone); `or`: the part it plays, said where it isn't named yet ("the
   * supplier", a message of the catalogue's parts); `named`: a company not on Sila, by the name the file gives it (a
   * release to a party the seller named); `full`: its full name, as a document writes it ("To the order of …") */
  org: { org: string; owns?: true; role?: true; or?: Msg; named?: string | Bi; full?: true };
  /** `or`: the part the person plays, from the catalogue, where none is named yet ("the broker"); `owns`: as the one whose
   * thing it is ("Khalid's") */
  person: { person: string; or?: Msg; org?: string; owns?: true };
  /** an amount: with `currency`, as documents write it ("USD 12,400.50"); without, in the home currency, in fils
   * (`fils`) or to `digits` decimals ("KWD 1,234") */
  // (digits 0: rounded to the dinar, a figure at stake, and said as rounded, "≈ KWD 765"; else to the fils: audit 228 KUX-04)
  money: { money: number; currency?: string; digits?: 0; fils?: true };
  /** a day (`year: false`: without its year, for a date this season; `month`: the month alone, "September 2026", of a
   * day or a month "2026-09"); none yet (`date` unset) chooses `none` */
  date: { date: string | undefined; year?: false; time?: true; month?: true };
  /** a day said against today, as the reader's clock has it: "today", "3 Dec" (`time`: with the time where it is today),
   * or by `days`: "tomorrow", "in 3 days", "2 days ago" */
  when: { when: string | undefined; now: number; days?: true; time?: true };
  n: { n: number };
  /** a number or a reference, as written */
  code: { code: string };
  /** a country, by its ISO code: named as Sila names it in each language */
  country: { country: string };
  /** a post of entry, by its code: named as Sila names it ("Shuwaikh Port") */
  post: { post: string };
  /** a public body whose rules the file follows, by its id (law.ts BODY): by its short name ("PAFN"), or in full;
   * `owns`: as the one whose thing it is ("PAFN's") */
  body: { body: BodyId; full?: true; owns?: true };
  /** a word of the carriage's own, by the file's mode ("the line", "the airline"; mode-words.ts termOf) */
  term: { term: TermKey; of: Carried };
  /** a choice's key */
  key: { key: string };
  /** words given in both languages (what a person typed, a row's own label). `noun`: a document's or a thing's
   * name, a common noun (lower case inside an English sentence, its capital where it opens one); `owns`: as the one
   * whose thing it is ("the agency's"); `clause`: words that end a sentence of their own, placed inside another
   * without their full stop ("Not needed: the goods are under the threshold") */
  text: { text: Bi; noun?: true; owns?: true; clause?: true };
  /** a line of goods, named in a sentence by the tariff's own words for its line, in both languages: never the line as
   * typed, with its batch, its dates, its grade and its packing (runs C16 and C17; docs/build/GENERATORS.md G3). The
   * line's own words only where the tariff hasn't its line. `n`: a document's item by its place on it ("item 2, frozen
  * fowl cuts"), where two of its items may share a tariff line. */
  goods: { goods: { hs?: string; desc: Bi }; n?: number };
  /** another message, said in its place; `inside`: a part of a line said inside it, never with a capital of its own
   * ("Luminaires and lighting fittings · arrived 28 Sept"); `opens`: it opens the sentence, with its capital, though the
   * line around it is said as a part (a lead's body: "The original bills of lading come to you …"); `clause`: a sentence
   * of its own placed inside another, without its full stop ("… gave the shipment to another broker · SF-26-0417");
   * `noun`: read as a name is, lower case inside an English sentence, its capital where it opens one ("Gulf Bank:
   * documents released to you") */
  msg: { msg: Msg; inside?: true; opens?: true; clause?: true; noun?: true };
  /** a list of values, joined as each language joins: "A, B and C" ("or": "A, B or C"; "bare": "A, B, C"; "semi":
   * "A; B", each a clause of its own; "stop": "A. B", each a sentence of its own; "dot": "A · B", the parts of a line;
   * "side": findings said side by side, "China on the file, Vietnam on the certificate", Arabic joining them with و) */
  list: { list: Ref[]; join?: "and" | "or" | "bare" | "semi" | "stop" | "serial" | "dot" | "slash" | "each" | "side"; noun?: true };
};
export type Ref = RefOf[MsgKind];

type Entries = typeof MESSAGES;
type ParamsOf<I extends MsgId> = Entries[I] extends { p: infer K extends Record<string, MsgKind> } ? { [k in keyof K]: RefOf[K[k]] } : undefined;

/** A message as it is kept: its id and its values. */
export type Msg<I extends MsgId = MsgId> = { id: I; p?: Record<string, Ref> };

/** A message by its id, with the values its entry names (the compiler holds each to its kind). */
// (the message's id is taken from its first argument only, never from where the message is going: inferred from that,
// it would be every id in the catalogue at once, too many for the compiler to check)
export function msg<I extends MsgId>(id: I, ...p: ParamsOf<I> extends undefined ? [] : [ParamsOf<I>]): Msg<NoInfer<I>> {
  return p[0] ? { id, p: p[0] as Record<string, Ref> } : { id };
}
export const isMessage = (x: unknown): x is Msg => !!x && typeof x === "object" && typeof (x as Msg).id === "string" && (x as Msg).id in MESSAGES;

/** What a message's values are read against: the state (companies, people, documents), the file, and who reads it. */
export type MsgCtx = {
  st?: Pick<State, "orgs"> & Partial<Pick<State, "docs" | "people">>;
  s?: OnFile;
  /** the company reading: its own name reads "you" where the message says so */
  viewer?: string;
};

/** a message's words in one language, its values put in, as the catalogue writes them */
function formatted(m: Msg, lang: Lang, ctx: MsgCtx, start: boolean, keep = false): string {
  // (read as any entry: the catalogue's entries as one union is more than the compiler checks)
  const entry: MsgEntry | undefined = (MESSAGES as Record<string, MsgEntry>)[m.id];
  if (!entry) throw new Error(`no message ${m.id}`);
  const kinds = ("p" in entry ? entry.p : {}) as Record<string, MsgKind>;
  const args: Record<string, MsgArg> = {};
  for (const [name, kind] of Object.entries(kinds)) {
    const r = m.p?.[name];
    if (r === undefined) throw new Error(`${m.id} needs {${name}}`);
    args[name] = keep ? kept(argOf(kind, r, lang, ctx)) : argOf(kind, r, lang, ctx);
  }
  return formatMessage(entry[lang], lang, args, start);
}
/** A value marked where it starts and ends, so that tidying a message's spaces leaves the value's own text alone. */
function kept(a: MsgArg): MsgArg {
  const text = (start: boolean) => { const v = typeof a === "object" ? (typeof a.text === "function" ? a.text(start) : a.text) : String(a); return v ? `\uE000${v}\uE001` : ""; };
  const mark = (v: string) => (v ? `\uE000${v}\uE001` : "");
  if (typeof a === "object") return typeof a.text === "string" ? { ...a, text: mark(a.text) } : { ...a, text };
  return typeof a === "number" ? { text: mark(String(a)), n: a, key: String(a) } : { text, key: a };
}
/** A message in one language. `start`: it opens a sentence (an English one starts with its capital). */
export function render(m: Msg, lang: Lang, ctx: MsgCtx = {}, start = true): string {
  // (a value with nothing to say, a document not numbered yet, leaves no gap: "Inspection report runs out", never
  // "Inspection report  runs out"; the inside of a value is said as it is, a tariff line's ". . ." and " :" as printed)
  const inside: string[] = [];
  const masked = formatted(m, lang, ctx, start, true).replace(/\uE000([^\uE000\uE001]*)\uE001/g, (_, v: string) =>
    v.length <= 2 ? v : `${v[0]}\uE002${inside.push(v.slice(1, -1)) - 1}\uE003${v[v.length - 1]}`);
  const out = masked.replace(/ {2,}/g, " ").replace(/ ([,;:.،؛])(?![\d.])/g, "$1").trim().replace(/\uE002(\d+)\uE003/g, (_, i: string) => inside[Number(i)]);
  // (a value that ends on a stop before the message's own reads one stop, in either language: "before the goods ship.")
  return lang === "en" ? (start ? capital(tidy(out)) : tidy(out)) : once(tidy(out));
}
/**
 * An Arabic sentence says a party's role once: a template that writes "قبل المورد {sup}" and a name given with its role
 * read "قبل المورد المورد …" in a supplier's e-mail (audit FC-11). Every role word an org value can carry (partAr), said
 * twice in a row, reads once.
 */
const ROLE_TWICE = new RegExp(`(^|[\\s(«"])(${["المستورد", "المورد", "المخلّص", "وكيل الشحن", "البنك", "الناقل", "الطرف", ...ROLE_WORDS_AR]
  .sort((x, y) => y.length - x.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}) \\2(?=[\\s،؛.:)»"]|$)`, "g");
// (and the role word before a name that opens on the same noun without its article: "اطلبوا من البنك بنك القبلة" reads
// "اطلبوا من بنك القبلة", the walks of 22 December)
const ROLE_THEN_NAME = new RegExp(`(^|[\\s(«"])ال(${["المستورد", "المورد", "المخلّص", "البنك", "الناقل", ...ROLE_WORDS_AR].filter((w) => /^ال\S+$/.test(w))
  .map((w) => w.slice(2)).sort((x, y) => y.length - x.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}) (?=\\2[\\s،؛.:)»"])`, "g");
const once = (x: string) => x.replace(ROLE_TWICE, "$1$2").replace(ROLE_THEN_NAME, "$1");
/**
 * A message in the language a word module's `tx` picks, as a part of the sentence it builds: its words as the
 * catalogue writes them, nothing trimmed or put in capitals (the module joins and tidies its own sentence). The bridge
 * for modules that build each language apart (plan.ts, `{ L, lang, tx }`) while their sentences move into the catalogue.
 */
export const inLang = (tx: (en: string, ar: string) => string, m: Msg, ctx: MsgCtx = {}): string => gapless(formatted(m, tx("en", "ar") as Lang, ctx, false));
/** No gap where a value had nothing to say, as `render` leaves none: "at the bank , then" read on the importer's step,
 * the request naming no day (release run 474). Ends are left as the module wrote them. */
const gapless = (x: string) => x.replace(/(\S) {2,}(?=\S)/g, "$1 ").replace(/(\S) ([,;،؛])(?=\s|$)/g, "$1$2");
/** A message in both languages. */
export const renderBi = (m: Msg, ctx: MsgCtx = {}): Bi => ({ en: render(m, "en", ctx), ar: render(m, "ar", ctx) });
/** A message with the space (or stop) that joins it to the words around it, kept by the code that joins them: the
 * catalogue's messages hold none at their ends ("Paid" + edged(… "by 5 Oct", " ") reads "Paid by 5 Oct"). */
export const edged = (m: Bi, before: string | Bi = "", after: string | Bi = ""): Bi => {
  const side = (v: string | Bi, l: Lang) => (typeof v === "string" ? v : v[l]);
  return { en: `${side(before, "en")}${m.en}${side(after, "en")}`, ar: `${side(before, "ar")}${m.ar}${side(after, "ar")}` };
};
/** A message that is part of a sentence, not its start ("the corrected original" inside "Send Qibla Bank …"): no
 * sentence capital. */
export const fragment = (m: Msg, ctx: MsgCtx = {}): Bi => ({ en: render(m, "en", ctx, false), ar: render(m, "ar", ctx, false) });
/** Parts said one after another with a middle dot between them ("SF-26-0417 · Lamps · Shuwaikh Port"), each as it
 * is: the one way a line joins its parts, never a join written per language. */
export const dotted = (parts: Bi[]): Bi => listed(parts, "dot");
/** Two parts one after the other, a space between ("Asked by the Public Authority for Food and Nutrition: the label …"). */
export const together = (a: Bi, b: Bi): Bi => fragment(msg("part.together", { a: { text: a }, b: { text: b } }));
/** Parts as one list, joined as each language joins them ("A, B and C", "A و B و C"; `or`, `bare` and the rest as a
 * list value takes): the one list join a module needs, never one written per language. */
export const listed = (parts: Bi[], join: RefOf["list"]["join"] = "and"): Bi => fragment(msg("check.validity.pass", { certs: { list: parts.map((x) => ({ text: x })), join } }));
/** The same for parts that read alike in each language (numbers, references, names as written), in one language. */
export const dottedIn = (parts: (string | undefined)[], lang: Lang): string => dotted(parts.filter((x): x is string => !!x).map((x) => ({ en: x, ar: x })))[lang];

/**
 * A count of a thing in both languages, from the catalogue's count message for its noun: "3 documents", "3 مستندات",
 * "11 مستنداً", "مستندان". `kase`: where Arabic's one and two take another case, after a preposition ("of": "بانتظار
 * مستندين") or as a verb's object ("obj": "تطلب مستنداً واحداً"). Every count Sila says comes from here or from a
 * catalogue message's own count (check-wording.mjs counts the ones built by hand, which may only fall).
 */
export const countOf = (noun: CountNoun, n: number, kase?: "of" | "obj"): Bi => renderBi(counted(noun, n, kase).msg);
/** a count as a message's value (`{count}`, kind msg) */
export const counted = (noun: CountNoun, n: number, kase?: "of" | "obj"): { msg: Msg } => ({ msg: { id: `n.${noun}${kase ? `.${kase}` : ""}` as MsgId, p: { n: { n } } } });

/** words, as kept text or as a message drawn for the reader */
export type Words = Bi | Msg;
export const wordsOf = (w: Words, ctx: MsgCtx = {}): Bi => (isMessage(w) ? renderBi(w, ctx) : w);

// an English sentence opens with its capital, but a word with a capital inside it keeps its own ("eBL")
export const capital = (s: string) => s.replace(/^(\s*)([a-z])(?=[a-z]*(?:[^A-Za-z]|$))/, (_, sp: string, c: string) => `${sp}${c.toUpperCase()}`);

const docName = (name: Bi, lang: Lang, number?: string, form: { a?: true; of?: Owner } = {}): { text: (start: boolean) => string; key: string; noun: true } => ({
  // (a document's name is a common noun: lower case inside an English sentence, its capital where it opens one)
  text: (start) => `${form.of ? owned(name, lang, form.of) : lang === "en" && !start ? lowerFirst(name.en) : lang === "ar" && form.a ? arIndefinite(name.ar) : name[lang]}${number?.trim() ? ` ${number.trim()}` : ""}`,
  key: arFem(name.ar) ? "f" : "m",
  noun: true,
});
/** Whose a document is, by the pronoun that says it: "it" a company or a bank (its, ـه), "her" customs or an agency,
 * feminine by name (its, ـها), "you" the reader (your, ـكم), "them" (their, ـهم). */
export type Owner = "it" | "her" | "you" | "them";
const OWNER: Record<Owner, Bi> = { it: { en: "its", ar: "ه" }, her: { en: "its", ar: "ها" }, you: { en: "your", ar: "كم" }, them: { en: "their", ar: "هم" } };
// (Arabic: one of a kind drops the article from each word, "شهادة المنشأ" → "شهادة منشأ", "الشهادة الصحية" → "شهادة
// صحية"; a body named in brackets keeps its own, "موافقة استيراد (الهيئة العامة للبيئة)")
const arIndefinite = (ar: string) => ar.replace(/^[^(]*/, (head) => head.replace(/(^|\s)ال(?=[\u0621-\u064a]{2})/g, "$1"));
// (Arabic: the pronoun joins the noun that owns the name. A noun and its adjective, "الفاتورة المبدئية": the noun takes
// it and the adjective keeps its article, "فاتورته المبدئية"; two nouns, "رخصة الاستيراد": the second, "رخصة استيراده".
// A closing ة is written ت before it, a closing أ after a still letter ئ, "شهادة منشئه")
const owned = (name: Bi, lang: Lang, of: Owner) => {
  if (lang === "en") return `${OWNER[of].en} ${lowerFirst(name.en)}`;
  const ws = name.ar.split(" "), i = ws[0].startsWith("ال") || ws.length === 1 ? 0 : 1;
  ws[i] = `${ws[i].replace(/^ال/, "").replace(/ة$/, "ت").replace(/أ$/, "ئ")}${OWNER[of].ar}`;
  return ws.join(" ");
};
const dayOf = (iso: string, lang: Lang) => dateFormat(HOME.locale[lang], { day: "numeric", month: "short", timeZone: HOME.timeZone }).format(new Date(iso));

/** How each kind of value reads: the one place it is decided. */
function argOf(kind: MsgKind, r: Ref, lang: Lang, ctx: MsgCtx): MsgArg {
  switch (kind) {
    case "doc": {
      const x = r as RefOf["doc"], d = ctx.st?.docs?.[x.doc];
      if (!d) throw new Error(`no document ${x.doc}`);
      return docName(docNamed(ctx.s, d, x.short ? "short" : "name"), lang, x.numbered ? d.number : undefined);
    }
    case "docType": {
      const x = r as RefOf["docType"];
      const n = x.label ?? docOn(ctx.s, x.docType, x.short ? "short" : "name");
      // (`title`: quoted as a title, as written: "This file is titled "Packing list""; never put in lower case)
      return x.title ? { text: () => n[lang], key: arFem(n.ar) ? "f" : "m", noun: true } : docName(n, lang, x.number, { a: x.a, of: x.of });
    }
    case "name": return docName((r as RefOf["name"]).name, lang);
    case "row": {
      const x = r as RefOf["row"], it = (ctx.s as { checklist?: ChecklistItem[] } | undefined)?.checklist?.find((i) => i.key === x.row);
      if (!it) throw new Error(`no row ${x.row}`);
      return docName(it.label, lang);
    }
    case "org": {
      // (customs by the post the file's goods enter at, "Customs at Shuwaikh Port", where the file says)
      const x = r as RefOf["org"], o = ctx.st?.orgs[x.org];
      // (not named yet: the part it plays, as the catalogue says it, a sentence's capital where it opens one)
      const named = (typeof x.named === "string" ? x.named : x.named?.[lang])?.trim();
      if (!o && named) return { text: lang === "en" && x.owns ? owns(named) : named, key: "other" };
      if (!o && x.or) { const or = x.or; return { text: (start) => { const t = render(or, lang, ctx, start); return lang === "en" && x.owns ? owns(t) : t; }, key: "other" }; }
      const name = (x.full ? o?.name[lang] : undefined) ?? (o?.kind === "customs" && ctx.s && "post" in ctx.s && ctx.s.post ? customsAt(ctx.s.post as string)[lang] : undefined) ?? o?.short[lang] ?? "—";
      const text = lang === "en" ? (x.owns ? owns(name) : name) : x.role ? `${partAr(ctx.s ?? undefined, x.org, o?.kind)} ${name}` : name;
      return { text, key: ctx.viewer === x.org ? "you" : "other" };
    }
    case "person": {
      // (`org`: the person's company, named where the person isn't known to the reader)
      const x = r as RefOf["person"], name = ctx.st?.people?.[x.person]?.name[lang] ?? (x.org ? ctx.st?.orgs[x.org]?.short[lang] : undefined);
      if (!name && x.or) { const or = x.or; return { text: (start) => { const t = render(or, lang, ctx, start); return lang === "en" && x.owns ? owns(t) : t; } }; }
      return lang === "en" && x.owns && name ? owns(name) : name ?? "—";
    }
    case "term": {
      const x = r as RefOf["term"];
      return (modeTerms(x.of)[x.term] as Bi)[lang];
    }
    case "post": {
      const x = r as RefOf["post"];
      return POSTS[x.post]?.name[lang] ?? x.post;
    }
    case "body": {
      const x = r as RefOf["body"], n = (x.full ? bodyName(x.body) : bodyShort(x.body))[lang];
      return lang === "en" && x.owns ? owns(n) : n;
    }
    case "country": {
      const x = r as RefOf["country"];
      return (COUNTRY[x.country] ?? { en: x.country, ar: x.country })[lang];
    }
    case "money": {
      const x = r as RefOf["money"];
      return "currency" in x ? fmtMoney(x.money, x.currency, lang) : x.fils ? fmtFils(x.money, lang) : fmtHomeAt(x.money, lang, x.digits);
    }
    case "when": {
      const x = r as RefOf["when"];
      return { text: x.days || !x.when ? relDays(x.when, lang, x.now) : fmtWhen(x.when, lang, x.now, !!x.time), key: x.when ? "other" : "none" };
    }
    case "date": {
      const x = r as RefOf["date"];
      const month = (d: string) => dateFormat(HOME.locale[lang], { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d.slice(0, 7)}-15T00:00:00Z`));
      return { text: x.date ? (x.month ? month(x.date) : x.year === false ? dayOf(x.date, lang) : fmtDate(x.date, lang, !!x.time)) : fmtDate(undefined, lang), key: x.date ? "other" : "none" };
    }
    // (a count as the reader's numbers write it: "1,200")
    case "n": return { text: numberFormat(HOME.locale[lang]).format((r as RefOf["n"]).n), n: (r as RefOf["n"]).n };
    // (an empty code chooses "none": "{ref, select, none {} other {, reference {ref}}}" says nothing of a reference not given)
    case "code": { const c = (r as RefOf["code"]).code; return c ? c : { text: "", key: "none" }; }
    case "key": return { text: (r as RefOf["key"]).key, key: (r as RefOf["key"]).key };
    case "text": {
      const x = r as RefOf["text"];
      // (`clause`: words that end a sentence of their own, placed inside another: without their full stop)
      const t = x.clause ? { en: x.text.en.trim().replace(/[.\s]+$/, ""), ar: x.text.ar.trim().replace(/[.\s]+$/, "") } : x.text;
      // (words read as a noun keep their case inside a sentence as a name does, but take no capital after a colon: they
      // may be a clause, "Invoice NB-INV-2: lines total …", where a document's name opens a list, "Also needed: Packing list")
      return x.noun ? { text: docName(t, lang).text, key: docName(t, lang).key } : lang === "en" && x.owns ? owns(t.en) : t[lang];
    }
    case "goods": {
      const x = r as RefOf["goods"], name = tariffNamed(x.goods);
      const n = x.n;
      return n ? { text: (start: boolean) => render(msg("goods.item", { n: { n }, name: { text: name } }), lang, ctx, start) } : name[lang];
    }
    case "msg": {
      const x = r as RefOf["msg"];
      return { text: (start) => {
        const t = x.noun ? (lang === "en" && !start ? lowerFirst(render(x.msg, lang, ctx, true)) : render(x.msg, lang, ctx, start)) : render(x.msg, lang, ctx, x.inside ? false : x.opens || start);
        return x.clause ? t.trim().replace(/[.\s]+$/, "") : t;
      } };
    }
    case "list": {
      const x = r as RefOf["list"];
      const args = x.list.map((item) => argOf(kindOf(item), item, lang, ctx));
      const items = (start: boolean) => args.map((a, i) => textOf(a, start && i === 0));
      // (documents agree as Arabic agrees with things: one by its own gender, several as a feminine singular)
      const things = x.list.every((item) => "doc" in item || "docType" in item || "row" in item || "name" in item);
      return {
        text: (start) => (x.join === "dot" ? items(start).join(" · ") : x.join === "slash" ? items(start).join(" / ") : x.join === "stop" ? items(start).join(". ") : x.join === "semi" ? items(start).join(lang === "ar" ? "؛ " : "; ") : listIn(items(start), lang, x.join === "or" ? { or: true } : x.join === "bare" ? { and: false } : x.join === "serial" ? { serial: true } : (x.join === "each" || x.join === "side") && lang === "ar" ? { serial: true } : x.join === "side" ? { and: false } : {})),
        n: x.list.length,
        key: !things ? "other" : args.length === 1 && typeof args[0] === "object" ? args[0].key ?? "other" : "f",
        // (`noun`: a list that is its line's own value, after a label and its colon, opens with its capital as one
        // document does: "Shuwaikh Port: Broker appointment, commercial invoice"; inside a sentence it stays in lower case,
        // "Sent 2 documents to Al-Mirqab Brokerage: broker appointment, commercial invoice", D671)
        ...(x.noun ? { noun: true as const } : {}),
      };
    }
  }
}
/** an item of a list: its kind from its shape */
const kindOf = (r: Ref): MsgKind => ("goods" in r ? "goods" : "doc" in r ? "doc" : "docType" in r ? "docType" : "row" in r ? "row" : "name" in r ? "name" : "org" in r ? "org" : "person" in r ? "person" : "money" in r ? "money" : "date" in r ? "date" : "when" in r ? "when" : "n" in r ? "n"
  : "country" in r ? "country" : "post" in r ? "post" : "body" in r ? "body" : "term" in r ? "term" : "code" in r ? "code" : "key" in r ? "key" : "text" in r ? "text" : "msg" in r ? "msg" : "list");
const textOf = (a: MsgArg, start: boolean) => (typeof a === "object" ? (typeof a.text === "function" ? a.text(start) : a.text) : String(a));
