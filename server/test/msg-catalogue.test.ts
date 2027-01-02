import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, noticesFor } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { argsOf, formatMessage, MessageSyntaxError, parseMessage } from "@core/msg-format";
import { COUNTED, MESSAGES, type MsgEntry, type MsgKind } from "@core/msg-catalogue";
import { countOf, edged, msg, render, renderBi } from "@core/msg";
import { DOC } from "@core/catalog";
import { arFem } from "../../web/src/lib/i18n";
import type { State } from "@core/types";

// The message catalogue's contract (docs/build/WORDING-ARCHITECTURE.md): every sentence Sila says is an entry in
// web/src/lib/sila/msg-catalogue.ts, and every entry holds to the rules below, so a sentence can't reach a screen with
// a value missing in one language, a count without the form Arabic needs for it, or a document named by hand.

const entries = Object.entries(MESSAGES as Record<string, MsgEntry>);
/** the keys a choice over each kind may have */
const CHOICES: Partial<Record<MsgKind, RegExp>> = { org: /^(you|other)$/, doc: /^(f|m|other)$/, docType: /^(f|m|other)$/, list: /^(f|m|other)$/, date: /^(none|other)$/, code: /^(none|other)$/ };
/** Latin words an Arabic sentence keeps as the trade writes them */
// (and the codes the trade writes in Latin in Arabic too: an Incoterm, a SWIFT message type, the registers and standards
// named by their own initials: LEI, VIES, SHA-256, UN Comtrade)
// (the codes a credit's fields carry as written, field 40E's "EUCP LATEST VERSION"; a QR code, ISO/IEC 17025, the
// screening lists and registers by their initials, D-U-N-S, SDN, WAHIS, CMIC; the exchange-rate site Frankfurter, Gmail, and MicroClear, the customs system by its name; the registers of places and carriers by their initials, UN/LOCODE, SMDG, SCAC, NVOCC, IATA; the Incoterms' groups (C and D terms), the Institute Cargo Clauses (A) and (C), the
// Gulf conformity mark G)
const LATIN_IN_AR = /\b(eBL|UCP|URC|ISBP|eUCP|SWIFT|BIC|PDF|KUCAS|CITRA|MOH|PAFN|PAI|KGAC|HS|DCSA|ID|LEI|VIES|CB|SHA|UN|Comtrade|Incoterms|EXW|FCA|FAS|FOB|CFR|CIF|CPT|CIP|DAP|DPU|DDP|MT\d{3}|QR|ISO|IEC|OpenSanctions|D-U-N-S|EUCP|LATEST|VERSION|SDN|WAHIS|CMIC|Frankfurter|Gmail|MicroClear|hscode-kw\.com|LOCODE|SMDG|SCAC|NVOCC|IATA|[A-DG]|\d{2}[A-Z])\b/g;
/** the documents' names, which a message takes as a value (doc, docType) rather than typing */
// ("other document" is the library's name for a document of no kind of its own, and plain English: "its other documents")
const NAMES = [...new Set(Object.values(DOC).map((d) => d.name.en.toLowerCase()))].filter((n) => n.split(" ").length > 1 && n !== "other document");
/** a message's own words, its values left out (every case of a count or a choice included) */
const literal = (pattern: string) => {
  const walk = (nodes: ReturnType<typeof parseMessage>): string => nodes.map((n) => (n.t === "text" ? n.v : n.t === "plural" || n.t === "select" ? Object.values(n.cases).map(walk).join(" ") : " ")).join("");
  return walk(parseMessage(pattern));
};

describe("the message catalogue", () => {
  it.each(entries)("%s parses in both languages, with the same values, each declared", (id, e) => {
    const en = argsOf(parseMessage(e.en)), ar = argsOf(parseMessage(e.ar));
    // (every value both languages say; a choice's key only where the language's grammar needs it: English says
    // "arrived" or "arrives", Arabic's "الوصول" doesn't change)
    const said = Object.keys(e.p ?? {}).filter((k) => e.p![k] !== "key").sort();
    const keys = Object.keys(e.p ?? {}).filter((k) => e.p![k] === "key");
    expect([...en.keys()].filter((k) => !keys.includes(k)).sort(), `${id}: English values`).toEqual(said);
    expect([...ar.keys()].filter((k) => !keys.includes(k)).sort(), `${id}: Arabic values`).toEqual(said);
    for (const k of keys) expect(en.has(k) || ar.has(k), `${id}: {${k}} is declared and neither language chooses by it`).toBe(true);
    for (const k of [...en.keys(), ...ar.keys()]) expect(e.p ?? {}, `${id}: {${k}} isn't declared`).toHaveProperty(k);
    for (const [name, kind] of Object.entries(e.p ?? {})) for (const [lang, used] of [["en", en.get(name)], ["ar", ar.get(name)]] as const) {
      if (!used) continue;
      if (used.as.has("count")) expect(["n", "list"], `${id}: {${name}} is counted in ${lang} and is a ${kind}`).toContain(kind);
      const choices = CHOICES[kind];
      if (used.as.has("choice") && choices) for (const k of used.keys) expect(k, `${id}: {${name}, select} in ${lang} chooses "${k}"`).toMatch(choices);
    }
  });

  it.each(entries)("%s has every form a count needs", (id, e) => {
    const forms = (pattern: string) => {
      const out: { name: string; keys: string[] }[] = [];
      const walk = (nodes: ReturnType<typeof parseMessage>) => {
        for (const n of nodes) if (n.t === "plural" || n.t === "select") {
          if (n.t === "plural") out.push({ name: n.name, keys: Object.keys(n.cases) });
          for (const c of Object.values(n.cases)) walk(c);
        }
      };
      walk(parseMessage(pattern));
      return out;
    };
    // (Arabic: one, two, three to ten, eleven to ninety-nine, a hundred and on, and none: CLDR's six forms)
    for (const f of forms(e.ar)) for (const k of ["one", "two", "few", "many", "other"]) expect(f.keys, `${id}: Arabic count {${f.name}} has no "${k}"`).toContain(k);
    for (const f of forms(e.ar)) expect(f.keys.includes("zero") || f.keys.includes("=0"), `${id}: Arabic count {${f.name}} says nothing of none`).toBe(true);
    for (const f of forms(e.en)) expect(f.keys.includes("one") || f.keys.includes("=1"), `${id}: English count {${f.name}} has no "one"`).toBe(true);
  });

  // A count said beside the thing it counts goes through the plural rule in both languages, and never stands in brackets
  // inside an Arabic sentence as a way round it (audit run 2 t1-29, t8-13: "None of the 1 people", "ملفات الشحنة التالية
  // (5) مجانية"). A count at the end of a label ("Show all (5)") and a number that isn't a count (line 3, 2 of 5) stay.
  it.each(entries)("%s says every count by the plural rule", (id, e) => {
    for (const [p, kind] of Object.entries(e.p ?? {})) {
      if (kind !== "n") continue;
      const beside = new RegExp(`\\{${p}\\} (?:[a-z-]+ )?(?!(?:is|its|this|has|was|as)\\b)(?:[a-z]+s|people)\\b`).exec(e.en);
      expect(beside?.[0], `${id}: "${beside?.[0]}" counts without the plural rule`).toBeUndefined();
      const bracketed = new RegExp(`\\((?:#|\\{${p}\\})\\)\\s*[\\u0621-\\u064A]`).exec(e.ar);
      expect(bracketed?.[0], `${id}: a count in brackets inside the Arabic sentence`).toBeUndefined();
    }
  });

  // A company is feminine in Arabic (شركة), wherever a sentence points back to one it names: invited, registering, appointed,
  // answering (audit run 2 t1-17: "دُعي اليوم: بانتظار تسجيله" beside "يصلها رابط لتسجيلها"). A sentence that names it by a
  // masculine noun of its own ("مكتب التخليص", "البنك") agrees with that noun.
  it.each(entries)("%s points back to a company in the feminine", (id, e) => {
    if (!/\b(?:it registers|to register|its answer|it answers|invited|its appointment|reach it|send it the link)\b/.test(e.en)) return;
    if (/\b(?:them|person|people)\b/.test(e.en) || /(?:مكتب التخليص|مخلّص|بنك|المصرف|المورد|الشخص)/.test(e.ar)) return;
    const masc = /(?:تسجيله|ردّه|مدعو|دُعي|دعته|لتصله|يصله|إليه|تفويضه|يمكنه|مسجّل|سمّاه)(?![\u0621-\u0652])/.exec(e.ar);
    expect(masc?.[0], `${id}: "${masc?.[0]}" points back to the company in the masculine`).toBeUndefined();
  });

  it.each(entries)("%s is written cleanly", (id, e) => {
    for (const [lang, text] of [["en", e.en], ["ar", e.ar]] as const) {
      expect(text, `${id} (${lang}): spaces at an end`).toBe(text.trim());
      expect(text, `${id} (${lang}): two spaces`).not.toMatch(/ {2}/);
      expect(text, `${id} (${lang}): a space before a stop or a comma`).not.toMatch(/ [.,،;؛:](?![.\d])/);
      expect(text, `${id} (${lang}): two stops`).not.toMatch(/(?<!\.)\.\.(?!\.)/);
    }
    expect(literal(e.ar).replace(LATIN_IN_AR, ""), `${id}: Latin letters in the Arabic outside its values`).not.toMatch(/[A-Za-z]/);
    expect(literal(e.en), `${id}: Arabic letters in the English`).not.toMatch(/[؀-ۿ]/);
    // (as words of their own: "customs releases them" is a verb, a "re-export declaration" another document)
    for (const n of NAMES) expect(literal(e.en).toLowerCase(), `${id}: names "${n}" itself: take it as a value (doc, docType), as the file names it`).not.toMatch(new RegExp(`(?<![\\w-])${n.replace(/[()/]/g, "\\$&")}(?![\\w-])`));
  });
});

// (docs/build/ARABIC-TERMS.md, Agreement: a company's name doesn't tell its gender, "شركة نور" or "المرقاب", so no verb
// agrees with it: before it, a verb is masculine and its subject the part the company plays ("طلب المستورد {importer}",
// or `role: true`); after it, no verb at all. Customs and the agencies are feminine by name (الجمارك، الهيئة، الوزارة),
// and "تسلّم" reads as "received" or as "taking": manual run 1 of 22 November, D898)
const COMPANY_VALUE = /^(org|name\d*|bank\d*|agent\w*|imp|importer|exporter|seller|buyer|broker|who|line|owner|to|from|by|actor|them|namer|arranger|supplier|carrier|forwarder|issuer|holder|sender|asker|drawee|party|was|first|other|same|said)$/;
const FEMININE_BY_NAME = new Set(["history.askDocuments.1", "notice.askDocuments.1", "history.askQuestion.1", "notice.askQuestion.1", "lead.planOf.77", "lead.planOf.78", "lead.planOf.83", "lead.planOf.86",
  "notice.replyQuestion.1", "conformity.testsOwed.1", "conformity.testsOwed.3", "conformity.testsOwed.6",
  // ({from} is what changed in the company's papers, not a company)
  "act.toldOfKybChange.1",
  // (an agency's desk, feminine by name: الهيئة، الوزارة)
  "history.markAgencyChecked.1", "title.markAgencyChecked.1", "act.recordOutcome.1", "agencyRules.agencyWhen.1", "signals.signalsOf.1"]);
const NOT_A_VERB = new Set(["تسلّم", "صلاحيته"]);
const WORDS_AR = new Set(entries.flatMap(([, e]) => literal(e.ar).split(/[\s،.:؛()«»]+/).filter(Boolean)));
const verbOf = (word: string): "f" | "m" | "" => {
  const w = word.replace(/^[وف]/, ""), bare = (x: string) => x.replace(/(كم|ه|ها|هم)$/, "");
  if (NOT_A_VERB.has(w)) return "";
  if (bare(w).length >= 3 && /[^ا]ت$/.test(bare(w))) return "f";
  if (/^ت/.test(w) && (WORDS_AR.has("ي" + w.slice(1)) || WORDS_AR.has("ي" + bare(w.slice(1))))) return "f";
  if (/^ي/.test(w) && (WORDS_AR.has("ت" + w.slice(1)) || WORDS_AR.has("ت" + bare(w.slice(1))))) return "m";
  return "";
};

describe("Arabic agreement with a company", () => {
  it.each(entries.filter(([id]) => !FEMININE_BY_NAME.has(id)))("%s: no verb agrees with a company's name", (id, e) => {
    const AR = "[\\u0600-\\u06FF\\u064B-\\u0652]+", PREP = "(?: (?:منكم|إليكم|لكم|عليكم|منه|إليه|له|عنكم))?";
    for (const n of Object.keys(e.p ?? {}).filter((x) => e.p![x] === "org" || COMPANY_VALUE.test(x))) {
      for (const m of e.ar.matchAll(new RegExp(`(${AR})${PREP} \\{${n}\\}`, "g")))
        expect(verbOf(m[1]), `${id}: "${m[0]}": a feminine verb before a company's name; say the part it plays ("المستورد {${n}}", or role: true) after a masculine one`).not.toBe("f");
      for (const m of e.ar.matchAll(new RegExp(`\\{${n}\\} (${AR})`, "g")))
        expect(/^bank\d*$/.test(n) && verbOf(m[1]) === "m" ? "" : verbOf(m[1]), `${id}: "${m[0]}": a verb after a company's name agrees with a gender the name doesn't tell; put the verb first`).toBe("");
    }
  });
});

// The same rule further on (audit A to Z, C7: t2-17, t4-12, t1-15): nothing after a company's name agrees with it, not a
// verb behind a particle ("ما دام {importer} قد يسدّد") nor a second verb or a pronoun in the clause it is the subject of
// ("يدفع {org} رسم هذا الملف من حسابه", "يدعوكم {actor} إلى صلة لتفويضه"). The name read as "شركة …" is feminine, read as
// "المرقاب" masculine, so the clause says the part the company plays before its name ("العميل {org}", or `role: true`
// where the code gives it) and agrees with that, or is worded so nothing points back to it. A bank is masculine by name.
const PARTICLE = new Set(["قد", "لم", "لن", "لا", "أن", "سوف", "كي", "لكي", "إن", "إذا", "لو", "حين", "عندما", "متى"]);
/** words after a name that read as a verb elsewhere but are a noun or a preposition there: "{seller} قبل السداد", "طلب {org} فتح {doc}" */
const NOT_A_VERB_AFTER = new Set(["قبل", "بعد", "طلب", "فتح"]);
/** a word ending as a pronoun does that is none: "أوجه عدم المطابقة" */
const NOT_A_PRONOUN = new Set(["أوجه"]);
/** a preposition with its pronoun, which may point to anything the sentence names */
const PREPOSITION = new Set(["له", "منه", "إليه", "عليه", "لديه", "عنه", "به", "أنه", "لصالحه"]);
/** the part a company plays, said before its name: its verb and pronouns agree with this word */
const ROLE_NOUN = /^(?:[وفبكل]|لل)?(?:ال)?(?:مستورد|مورد|مخلّص|بنك|ناقل|عميل|طرف|وكيل|مصدّر|بائع|مشتري|شاحن|خط|مكتب|مرسل|مسحوب|حامل|مصرف)$/;
/** a third person's verb, as the catalogue's own words tell one: يفعل (with تفعل beside it), or فعل (with فعلت) */
const isVerb = (word: string) => {
  const w = word.replace(/^[وف]/, ""), bare = w.replace(/(كم|ه|ها|هم)$/, "");
  if (NOT_A_VERB.has(w)) return false;
  if (/^يُ?[\u0600-\u06FF]{2,}/.test(w) || verbOf(word)) return true;
  // (دعا beside دعت: a verb whose last letter is a long a drops it before the feminine's ت)
  return [bare, bare.replace(/ا$/, "")].some((x) => ["", "ه", "ها", "كم", "هم"].some((end) => WORDS_AR.has(`${x}ت${end}`)));
};
/** the messages whose company the code names with its part (`role: true`), as their calls give it (and every step of a
 * plan, said by act-words.ts actSaid with its company's part) */
const ROLE_GIVEN = (() => {
  const out = new Set<string>(entries.filter(([id, e]) => id.startsWith("plan.") && e.p?.org === "org").map(([id]) => `${id} org`));
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? files(path.join(dir, d.name)) : /\.tsx?$/.test(d.name) ? [path.join(dir, d.name)] : []);
  for (const f of [...files(path.resolve(import.meta.dirname, "../../web/src")), ...files(path.resolve(import.meta.dirname, "../src"))]) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/msg\("([\w.]+)",\s*\{/g)) for (const r of src.slice(m.index, m.index + 800).matchAll(/(\w+):\s*\{\s*org:[^{}]*\brole:\s*true/g)) out.add(`${m[1]} ${r[1]}`);
  }
  return out;
})();
/** a pronoun after the name that points elsewhere: a document, the goods, what someone asked */
const NOT_THE_COMPANY: Record<string, string> = {
  "decl.toConfirm": "ما قرأته: what Sila read", "customs.packWords.5": "the declaration and its number", "notice.declineRequest.2": "غيره: another company than the one who declined",
  "notice.receiveBills.4": "one of the originals", "sheetWords.sheetWords.11": "this shipment", "plan.order.accept": "the order", "plan.financing.answer": "the request",
  "checklist.row.issuesOnSurrender": "the bill's charges", "act.bankAct.6": "the bill's holder", "history.surrenderAnswered.paper": "the eBL the originals follow",
  "link.telex.sent": "the originals the goods are released without", "bank.anotherBankWords.1": "a bank, masculine by name",
  "notice.endBlAmendment.4": "the bill stays as issued", "history.confirmPayment.reached": "the supplier's account, its part said before it", "link.draft.next": "the draft", "sheetWords.sheetWords.8": "the advice the payment is traced by", "plan.set.again.body": "the discrepancies",
};
describe("Arabic agreement after a company's name", () => {
  it.each(entries.filter(([id]) => !FEMININE_BY_NAME.has(id)))("%s: nothing after a company's name agrees with it", (id, e) => {
    // (an Arabic word, its marks with it: they are in the same block)
    const AR = "[\\u0600-\\u06FF]+";
    for (const n of Object.keys(e.p ?? {}).filter((x) => (e.p![x] === "org" || COMPANY_VALUE.test(x)) && !/^(bank\d*|bk)$/.test(x))) {
      if (ROLE_GIVEN.has(`${id} ${n}`)) continue;
      for (const m of e.ar.matchAll(new RegExp(`(\\S*) \\{${n}\\}([^.:؛{}]*)`, "g"))) {
        // (the word before it, at the start of a choice's case too: "{form, select, done {أكّد {org} …")
        const before = m[1].replace(/^.*\{/, "");
        if (ROLE_NOUN.test(before) || NOT_THE_COMPANY[id]) continue;
        // (the clause the name is in, and the clauses after it, each after its comma; "مرسلاً إليه", the consignee, is a
        // term of its own)
        const [clause, ...after] = m[2].replace(/(?:ال)?مرسل(?:ا\u064B?)? إليه/g, "").split("،"), words = clause.match(new RegExp(AR, "g")) ?? [];
        // a verb right after it, or behind a particle
        const first = words.findIndex((w) => !PARTICLE.has(w));
        if (first >= 0 && clause.startsWith(` ${words[0]}`) && !NOT_A_VERB_AFTER.has(words[first]) && isVerb(words[first]))
          expect.fail(`${id}: "{${n}}${clause}": a verb after a company's name agrees with a gender the name doesn't tell; say the part it plays before it, or put the verb first`);
        // the clause it is the subject of: a second verb, or a pronoun pointing back to it; and a clause after it going
        // on with its verb ("، ويشحن")
        // its own thing, said with a pronoun after its name, as the reader's is with theirs ("تعليماته", "تعليماتكم")
        const owned = words.filter((w) => /[^ة]ه$/.test(w) && WORDS_AR.has(`${w.slice(0, -1)}كم`) && !PREPOSITION.has(w) && !isVerb(w));
        expect(owned, `${id}: "${m[0]}": a company's own thing said with a pronoun for a gender its name doesn't tell; say the part it plays before it, or name its thing without one`).toEqual([]);
        if (!isVerb(before)) continue;
        const back = [...words.filter((w) => !NOT_A_PRONOUN.has(w) && (/^[وف]يُ?[\u0600-\u06FF]{2,}/.test(w) || /[^ة](ه|ها)$/.test(w) || ["له", "منه", "إليه", "عليه", "لديه", "عنه", "به"].includes(w))),
          ...after.map((c) => c.trim().match(new RegExp(`^(?:أو )?[وف]?ي${AR}`))?.[0]).filter((w): w is string => !!w && !/^(?:أو )?[وف]?(?:يمكن|ي\u064F)/.test(w))];
        expect(back, `${id}: "${m[0]}": a word pointing back to a company's name, which doesn't tell its gender; say the part it plays before it ("العميل {${n}}", or role: true), or word it so nothing points back`).toEqual([]);
      }
    }
  });
});

// A pronoun that points back to a document a message is given agrees with that document: "سند الشحن" is masculine,
// "بوليصة الشحن الجوي" and "شهادة المنشأ" feminine, so a message that may name either chooses by the value's own gender
// ({doc, select, f {…ها} other {…ه}}); one always given the same document is listed with it here and agrees with its
// name (run C20: "قدّموا {doc} حين يصدرها الناقل" over a bill of lading, and the declaration sheet's "تقدّمونها" for it).
const ONE_DOCUMENT: Record<string, Record<string, string>> = {
  "lead.planOf.536": { order: "DO" }, "lead.planOf.559": { order: "DO" }, "lead.planOf.560": { order: "DO" }, "broker.doFirst": { do: "DO" },
  "bank.collectionStepsWords.12": { requestName: "BANKADV" }, "bank.sendAdviceWords.5": { what: "BANKADV" }, "plan.collection.present.body": { request: "BANKADV" },
  "goods.dealMeansWords.11": { doc: "LC" }, "plan.cancel.answer": { doc: "LC" },
  "actions.n1": { d: "SWB" }, "checkLaw.n6": { d: "PL" }, "checkLaw.n8": { d: "BL", d2: "DO", d3: "AWB" }, "checkLaw.n9": { d: "DO" },
  "checkLaw.n10": { d: "INV" }, "checkLaw.n14": { d: "HEALTH" }, "process.n11": { d: "DO" }, "process.n13": { d: "PL" }, "stepHelp.n2": { d: "DO" },
  "process.proforma.lc": { permit: "PAAF" }, "process.advance.detail": { permit: "PAAF" }, "process.proforma.advance": { permit: "PAAF" }, "process.documents.detail": { pl: "PL" }, "checkLaw.origin": { coo: "COO" }, "refuse.telexBanks": { bl: "BL" },
};
// (the pronoun points elsewhere: the originals, an item, the goods, the part of the goods a shipment carries)
const NOT_THE_DOCUMENT = new Set(["notice.receiveBills.2", "plan.originals.receive.body", "lead.originals.why.agent", "lead.planOf.756", "customs.exportDecl.notOnFile", "agencyRules.plDated", "pl.owed"]);
describe("Arabic agreement with a document", () => {
  it.each(entries.filter(([id]) => !NOT_THE_DOCUMENT.has(id)))("%s: a pronoun after a document agrees with it", (id, e) => {
    for (const n of Object.keys(e.p ?? {}).filter((x) => e.p![x] === "docType" || e.p![x] === "doc")) {
      for (const m of e.ar.matchAll(new RegExp(`\\{${n}\\}([^.،:؛{]*)`, "g"))) {
        const said = [...m[1].matchAll(/(?<![\u0600-\u06FF])(?:[يتنأ]|و?ق)[\u0600-\u06FF]{2,}?(ها|ه)(?![\u0600-\u06FF])/g)].map((x) => x[1]);
        if (!said.length) continue;
        const fixed = ONE_DOCUMENT[id]?.[n];
        expect(fixed, `${id}: "{${n}}${m[1]}": a pronoun for a document the message may be given either gender of; choose by it ({${n}, select, f {…ها} other {…ه}})`).toBeTruthy();
        const fem = arFem(DOC[fixed as keyof typeof DOC].name.ar);
        for (const x of said) expect(x === "ها", `${id}: "{${n}}${m[1]}": the pronoun for ${fixed} (${DOC[fixed as keyof typeof DOC].name.ar})`).toBe(fem);
      }
    }
  });
});

describe("the formatter", () => {
  const COUNT = "{n, plural, =0 {لا مستندات} one {مستند واحد} two {مستندان} few {# مستندات} many {# مستنداً} other {# مستند}}";
  it("says an Arabic count in the form its number takes (CLDR)", () => {
    const say = (n: number) => formatMessage(COUNT, "ar", { n });
    expect([0, 1, 2, 3, 10, 11, 99, 100, 101, 102, 103, 111].map(say)).toEqual([
      "لا مستندات", "مستند واحد", "مستندان", "3 مستندات", "10 مستندات", "11 مستنداً", "99 مستنداً", "100 مستند", "101 مستند", "102 مستند", "103 مستندات", "111 مستنداً",
    ]);
  });
  it("says an English count, an exact form first", () => {
    const p = "{n, plural, =0 {nothing} one {# document} other {# documents}}";
    expect([0, 1, 2, 21].map((n) => formatMessage(p, "en", { n }))).toEqual(["nothing", "1 document", "2 documents", "21 documents"]);
  });
  it("chooses by a value's key, and falls to other", () => {
    const p = "{by, select, you {By you} other {By {by}}}";
    expect(formatMessage(p, "en", { by: { text: "Formosa", key: "you" } })).toBe("By you");
    expect(formatMessage(p, "en", { by: { text: "Formosa", key: "other" } })).toBe("By Formosa");
    expect(formatMessage(p, "en", { by: { text: "Formosa", key: "someone" } })).toBe("By Formosa");
  });
  it("quotes as ICU does: a lone apostrophe is a letter", () => {
    expect(formatMessage("The eBL isn't {x}", "en", { x: "held" })).toBe("The eBL isn't held");
    expect(formatMessage("'{x}' is a brace, '' an apostrophe", "en", {})).toBe("{x} is a brace, ' an apostrophe");
    expect(formatMessage("{n, plural, one {'#' #} other {#}}", "en", { n: 1 })).toBe("# 1");
  });
  it("refuses what isn't in the subset, or a value not given", () => {
    expect(() => parseMessage("{n, number}")).toThrow(MessageSyntaxError);
    expect(() => parseMessage("{x, select, a {A}}")).toThrow(/no "other"/);
    expect(() => parseMessage("{x")).toThrow(MessageSyntaxError);
    expect(() => parseMessage("x}")).toThrow(/unmatched/);
    expect(() => formatMessage("{x}", "en", {})).toThrow(/needs \{x\}/);
  });
  it("tells a value where it stands: a sentence's head, or inside one", () => {
    const at = { text: (start: boolean) => (start ? "Head" : "inside") };
    expect(formatMessage("{x}", "en", { x: at })).toBe("Head");
    expect(formatMessage("Sent: {x}", "en", { x: at })).toBe("Sent: inside");
    expect(formatMessage("Done. {x}", "en", { x: at })).toBe("Done. Head");
    expect(formatMessage("SF-1 · {x}", "en", { x: at })).toBe("SF-1 · Head");
    expect(formatMessage("{x}", "en", { x: at }, false)).toBe("inside");
  });
  it("says nothing of a code not given: an empty code chooses none", () => {
    const m = "Sent{ref, select, none {} other {, reference {ref}}}.";
    expect(formatMessage(m, "en", { ref: "R-1" })).toBe("Sent, reference R-1.");
    expect(formatMessage(m, "en", { ref: { text: "", key: "none" } })).toBe("Sent.");
  });
});

describe("each kind of value reads one way", () => {
  const st = {
    orgs: { formosa: { short: { en: "Formosa Pacific Container Line", ar: "Formosa Pacific Container Line" } }, gulf: { short: { en: "Gulf Trading", ar: "الخليج للتجارة" } },
      ships: { short: { en: "Bahar Ships", ar: "سفن البحر" } } },
    people: {},
    docs: {
      coo: { id: "coo", type: "COO", number: "X-1" }, ce: { id: "ce", type: "AGENCY", number: "X-1" }, plain: { id: "plain", type: "COO" },
    },
  } as unknown as Pick<State, "orgs" | "people" | "docs">;
  const s = { checklist: [{ type: "AGENCY", doc: "ce", label: { en: "CITRA type approval", ar: "اعتماد طراز من هيئة الاتصالات" } }] } as never;

  it("a company is \"you\" to itself", () => {
    const m = msg("dates.new.body", { by: { org: "formosa" }, changes: { list: [{ msg: msg("dates.moved", { which: { key: "arrive" }, tense: { key: "past" }, to: { date: "2026-11-10T00:00:00Z", year: false }, from: { date: "2026-11-28T00:00:00Z", year: false } }) }], join: "bare" } });
    expect(renderBi(m, { st, viewer: "gulf" })).toEqual({ en: "By Formosa Pacific Container Line: arrived 10 Nov, not 28 Nov", ar: "من Formosa Pacific Container Line: الوصول 10 نوفمبر بدل 28 نوفمبر" });
    expect(render(m, "en", { st, viewer: "formosa" })).toBe("By you: arrived 10 Nov, not 28 Nov");
    expect(render(m, "ar", { st, viewer: "formosa" })).toBe("منكم: الوصول 10 نوفمبر بدل 28 نوفمبر");
  });
  it("a value with nothing to say leaves no gap: a document not numbered yet", () => {
    const m = msg("check.validity.out", { doc: { doc: "plain", numbered: true }, ran: { key: "no" }, until: { date: "2026-11-19T00:00:00Z" } });
    expect(renderBi(m, { st, s })).toEqual({ en: "Certificate of origin runs out on 19 Nov 2026, before the goods arrive", ar: "شهادة المنشأ تنتهي في 19 نوفمبر 2026، قبل وصول البضاعة" });
  });
  it("a date set for the first time says no earlier one", () => {
    const m = msg("dates.moved", { which: { key: "ship" }, tense: { key: "future" }, to: { date: "2026-12-01T00:00:00Z", year: false }, from: { date: undefined } });
    expect(renderBi(m, { st })).toEqual({ en: "Ships 1 Dec", ar: "الشحن 1 ديسمبر" });
  });
  it("a document by the name the file gives it, in lower case inside an English sentence, its Arabic agreeing", () => {
    const one = (doc: string) => msg("check.validity.one", { doc: { doc, numbered: true }, until: { date: "2027-12-31T00:00:00Z" } });
    const m = msg("check.validity.pass", { certs: { list: [{ msg: one("coo") }, { msg: one("ce") }], join: "bare" } });
    const out = renderBi(m, { st, s });
    expect(out.en).toMatch(/^Certificate of origin X-1 valid to 31 Dec 2027, CITRA type approval X-1 valid to 31 Dec 2027$/);
    expect(out.ar).toMatch(/^شهادة المنشأ X-1 سارية حتى 31 ديسمبر 2027، اعتماد طراز من هيئة الاتصالات X-1 ساري حتى 31 ديسمبر 2027$/);
  });
  it("a company as the one whose thing it is, and as an Arabic sentence's subject: the part it plays on the file, then its name", () => {
    const paid = (imp: string) => renderBi(msg("history.confirmPayment.reached", { seller: { org: "formosa" }, imp: { org: imp, owns: true }, day: { date: "2026-11-10T00:00:00Z" } }), { st });
    expect(paid("gulf").en).toBe("Formosa Pacific Container Line confirmed Gulf Trading's payment reached its account on 10 Nov 2026");
    expect(paid("ships").en).toBe("Formosa Pacific Container Line confirmed Bahar Ships' payment reached its account on 10 Nov 2026");
    expect(paid("ships").ar).toBe("أكّد المورد Formosa Pacific Container Line وصول دفعة سفن البحر إلى حسابه في 10 نوفمبر 2026");
    const back = renderBi(msg("history.takeBack.1", { from: { org: "gulf", role: true }, to: { org: "ships" } }), { st, s: { mode: "sea", importer: "gulf" } as never });
    expect(back).toEqual({ en: "Gulf Trading took its documents back from Bahar Ships", ar: "استعاد المستورد الخليج للتجارة مستنداته من سفن البحر" });
  });
  it("a row's own label reads as a document's name: lower case inside an English sentence, its capital where it opens one, its Arabic agreeing", () => {
    const sent = renderBi(msg("history.sendDoc.1", { from: { org: "gulf" }, what: { name: { en: "Packing list", ar: "قائمة التعبئة" } }, no: { code: " PL-7" }, names: { list: [{ org: "ships" }] } }), { st });
    expect(sent.en).toBe("Gulf Trading sent the packing list PL-7 to Bahar Ships");
    const corrected = (what: { en: string; ar: string }) => renderBi(msg("notice.submitDocument.fixed", { what: { name: what }, file: { code: "SF-1" } }));
    expect(corrected({ en: "eBL", ar: "سند الشحن الإلكتروني" })).toEqual({ en: "eBL corrected · SF-1", ar: "صُحّح سند الشحن الإلكتروني · SF-1" });
    expect(corrected({ en: "Air waybill", ar: "وثيقة الشحن الجوي" })).toEqual({ en: "Air waybill corrected · SF-1", ar: "صُحّحت وثيقة الشحن الجوي · SF-1" });
  });
  it("a value that ends on a stop, before the message's own: one stop in either language", () => {
    const note = renderBi(msg("notice.applyRules.2", { note: { text: { en: "Before the goods ship.", ar: "قبل شحن البضاعة." } } }));
    expect(note).toEqual({ en: "Before the goods ship.", ar: "قبل شحن البضاعة." });
  });
  it("keeps the space that joins a message to the words around it outside the catalogue", () => {
    expect(edged({ en: "by 5 Oct", ar: "بحلول 5 أكتوبر" }, " ", ".")).toEqual({ en: " by 5 Oct.", ar: " بحلول 5 أكتوبر." });
    expect(edged({ en: "x", ar: "س" }, { en: ", ", ar: "، " })).toEqual({ en: ", x", ar: "، س" });
  });
  it("tidies the message's own spaces, never a value's: a tariff line's \". . .\" and \" :\" stay as printed", () => {
    const line = { en: "Fruit of the genus Pimenta (sweet pepper) : crushed . . . etc", ar: "ثمار من جنس بيمنتا (فلفل حلو) : مجروشة . . .الخ" };
    expect(renderBi(msg("notice.applyRules.2", { note: { text: line } }))).toEqual({ en: `${line.en}.`, ar: `${line.ar}.` });
  });
  it("Arabic's \"for\" joins the name it comes before: لل before الـ, ل before a letter, لـ before Latin", () => {
    const opened = (importer: string) => renderBi(msg("audit.createShipment.openedFor", { id: { code: "SF-1" }, importer: { org: importer } }), { st }).ar;
    expect(opened("gulf")).toBe("فتح الملف SF-1 للخليج للتجارة");
    expect(opened("ships")).toBe("فتح الملف SF-1 لسفن البحر");
    expect(opened("formosa")).toBe("فتح الملف SF-1 لـFormosa Pacific Container Line");
  });
});

describe("a notice said as messages", () => {
  const AT = "2026-11-10T09:00:00.000Z";
  let st: State;
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

  it("keeps its message and values, and reads from them for its reader: a word the catalogue corrects reads corrected on notices already sent", () => {
    const imp = { org: "gulf", person: "p-fatima" };
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["732393000000"], share: true, broker: "mirqab", payment: "advance", billKind: "swb" } as never) as string;
    COMMANDS.updateDates(st, imp, id, undefined, "2026-11-28T06:00:00.000Z");
    const n = st.notices.find((x) => x.title.en === `New dates · ${id}`)!;
    expect(n.say?.title?.id).toBe("dates.new.title");
    expect(n.say?.body).toMatchObject({ id: "dates.new.body", p: { by: { org: "gulf" } } });
    // (as if the words it was first said in were wrong: the reader gets the catalogue's)
    n.body = { en: "stale", ar: "قديم" };
    const read = noticesFor(st, n.ws, n.org).find((x) => x.id === n.id)!;
    expect(read.body.en).toMatch(/^By .+: arrives 28 Nov$/);
    expect(read.body.ar).toMatch(/^من .+: الوصول 28 نوفمبر$/);
  });
  it("says a count as Arabic counts it: 11 documents, 100 documents", () => {
    const st0 = { orgs: { o: { short: { en: "Ningbo Kaida", ar: "Ningbo Kaida" } } }, docs: {} } as unknown as Pick<State, "orgs" | "docs">;
    const say = (n: number) => render(msg("check.issuers.sender", { org: { org: "o" }, n: { n } }), "ar", { st: st0 });
    expect([1, 2, 3, 11, 100].map(say)).toEqual(["Ningbo Kaida (مستند واحد)", "Ningbo Kaida (مستندان)", "Ningbo Kaida (3 مستندات)", "Ningbo Kaida (11 مستنداً)", "Ningbo Kaida (100 مستند)"]);
  });
});

describe("every count from the catalogue", () => {
  it("says each count in the form its number takes, in both cases", () => {
    const ar = (n: number, kase?: "of" | "obj") => countOf("document", n, kase).ar;
    expect([1, 2, 3, 10, 11, 99, 100, 101, 102, 111].map((n) => ar(n))).toEqual(["مستند واحد", "مستندان", "3 مستندات", "10 مستندات", "11 مستنداً", "99 مستنداً", "100 مستند", "101 مستند", "102 مستند", "111 مستنداً"]);
    expect([1, 2, 3].map((n) => ar(n, "obj"))).toEqual(["مستنداً واحداً", "مستندين", "3 مستندات"]);
    expect([1, 2, 3].map((n) => ar(n, "of"))).toEqual(["مستند واحد", "مستندين", "3 مستندات"]);
    expect([1, 2, 7].map((n) => countOf("day", n).en)).toEqual(["1 day", "2 days", "7 days"]);
    expect([2, 7, 30].map((n) => countOf("day", n).ar)).toEqual(["يومان", "7 أيام", "30 يوماً"]);
    expect(countOf("company", 12).en).toBe("12 companies");
  });
  it("has a message for every counted noun in each case", () => {
    for (const noun of COUNTED) for (const id of [`n.${noun}`, `n.${noun}.of`, `n.${noun}.obj`]) expect(MESSAGES, id).toHaveProperty([id]);
  });

  // One sentence, one entry (the owner, 18 November: "Why if it should be by now all part of a function"). The same
  // words with the same kinds of value were written under 243 keys, a sentence each time a screen needed it: their
  // Arabic drifted apart ("Send it" أرسلوه and أرسلوا المستند; "Ships" الشحن and تُشحن), a document's gender was fixed
  // by hand for each copy ("runs out" ينتهي for every document on the agency's in-force row), and one key's words served
  // two acts (an agency viewing a file "Opened" it, as its importer did creating it).
  it("says each sentence once: one entry for the same words with the same kinds of value", () => {
    /** the sentence, each value by its kind, not its name */
    const said = (e: MsgEntry) => e.en.replace(/\{(\w+)(?=[,}])/g, (_, n: string) => `{${e.p?.[n] ?? n}`);
    // (a count in Arabic's three cases is one noun, n.<noun>, .of and .obj; and the same English words that mean two
    // things, as their Arabic says: two values side by side, joined in Arabic by what they are to each other; "By" who
    // sent it and who has the step; a document "from" its seller and the importer's own; "Message" a party, and a
    // message to it; a tariff's lines and a table's)
    const TWO_MEANINGS = [
      // (words the core said as written: the same English with another Arabic, a form for its place (a verb or a noun, a
      // gender, a step or an act); each kept as written for the language read-through, docs/build/ROLLOUT-PLAN.md 5)
      // (a list named with "the" after the first: the US lists take "الأمريكية" in Arabic, the sanctions lists nothing)
      ["kyb.screenList", "kyb.usList"],
      ["lead.originalsIn", "bankWords.t38", "workflowActs.t12"],
      ["notice.supplierRejected.1", "kyb.t28"],
      ["lead.asksOf.18", "actsWords.t1"],
      ["lead.planOf.239", "mail.t33"],
      ["lead.planOf.491", "customsWords.t1"],
      ["rule.when.every", "regulationWords.t4"],
      ["actions.t12", "filing.t11"],
      ["actions.t34", "review.t5"],
      ["actions.t38", "actions.t40"],
      ["actions.t46", "roles.t11"],
      ["actions.t57", "screeningWords.t1"],
      ["agency.t15", "diligence.t35"],
      ["agency.t16", "diligence.t34"],
      ["agency.t17", "diligence.t33"],
      ["agency.t31", "desk.t44"],
      ["bankCard.t5", "bankWords.t111", "ownCards.t13"],
      ["bankWords.t115", "workflowActs.t41"],
      ["checklistWords.t6", "fileWords.t6"],
      ["customsCard.t21", "factsCard.t2"],
      ["customsCard.t22", "journey.t5"],
      ["fileWords.t13", "workflowActs.t35"],
      ["filing.t3", "journey.t6"],
      ["journey.t2", "partyWords.t14"],
      ["journey.t4", "partyWords.t15"],
      ["review.t6", "roles.t6"],
      // (", and 3 more" of a sanctions list's matches, and of any list: the Arabic names the matches, or "others")
      ["act.andMoreMatches", "countWords.andMoreWords.1"],
      ["lead.asksOf.2", "bank.adviceWords.2", "link.eblRegisterWords.1", "filePage.stepStatus.1"],
      // (a bank's request, "من" the bank in Arabic, and the buyer's credit, "لـ" the buyer)
      ["bank.adviceWords.2", "link.linkHeadWords.4"],
      ["notice.submitDocument.8", "filePage.guideBy.1"],
      ["lead.planOf.612", "lead.planOf.779"],
      ["lead.planOf.3", "talkWords.messageToWords.1"],
      ["n.tariffLine", "n.row"],
      // (a request's documents for the goods, and a company's)
      ["request.subject", "link.linkHeadWords.documentsFor"],
      // (on a file, "في"; on a platform, "على")
      ["notice.placeEbl.2", "act.onPlatform"],
      // (the tariff codes counted, and in Arabic "of the customs lines")
      ["n.tariffCode", "watch.tariffCodes"],
      // (a country inside a sentence, and a US list, "الأمريكية" after its name)
      ["word.landIn", "kyb.usList"],
      // (the digest's further updates, and a request's further files: each counted by its own noun in Arabic)
      ["act.sendDigests.4", "requests.andMore"],
      // (customs or an agency asking, and the importer passing it on: the Arabic verb agrees with each)
      ["notice.askDocuments.1", "notice.passOn.1"],
    ];
    const noun = (id: string) => id.replace(/\.(of|obj)$/, "");
    const by = new Map<string, string[]>();
    for (const [id, e] of entries) by.set(said(e), [...(by.get(said(e)) ?? []), id]);
    const twice = [...by.entries()].map(([s, ids]) => [s, [...new Set(ids.map((id) => (id.startsWith("n.") ? noun(id) : id)))]] as const)
      .filter(([, ids]) => ids.length > 1 && !TWO_MEANINGS.some((t) => ids.every((id) => t.includes(id))));
    expect(twice).toEqual([]);
  });

  // The same sentence where one copy is passed the company, the date or the document itself and another is passed it
  // already turned into words ("Present the documents to {bank}" with a bank by its name in the plan's line and in the
  // bank's card): one entry once every call passes the thing itself (WORDING-ARCHITECTURE W3). Each is listed until it
  // is folded, and leaves the list then; a new one fails.
  it("says a sentence passed a value in another form once too, but for the ones still listed to fold", () => {
    /** the sentence, each value blanked whatever its kind */
    const said = (e: MsgEntry) => e.en.replace(/\{(\w+)(?=[,}])/g, (_, n: string) => (e.p?.[n] ? "{" : `{${n}`));
    // (a join of values, "{a}: {b}", says nothing of its own; and the same words with two meanings: added by a company
    // for another, and a document for a file; sent by a party, and by a courier; a company cancelling a file, and the
    // day it was; a document sent, and a count sent; a field changed to a value, and a request to a buyer; a file, and
    // a day; the documents delivered to the parties)
    const TWO_MEANINGS = [
      // (words the core said as written: the same English with another Arabic, a form for its place (a verb or a noun, a
      // gender, a step or an act); each kept as written for the language read-through, docs/build/ROLLOUT-PLAN.md 5)
      ["lead.originalsIn", "bankWords.t38", "workflowActs.t12"],
      ["notice.supplierRejected.1", "kyb.t28"],
      ["lead.asksOf.18", "actsWords.t1"],
      ["lead.planOf.239", "mail.t33"],
      ["lead.planOf.491", "customsWords.t1"],
      ["rule.when.every", "regulationWords.t4"],
      ["actions.t12", "filing.t11"],
      ["actions.t34", "review.t5"],
      ["actions.t38", "actions.t40"],
      ["actions.t46", "roles.t11"],
      ["actions.t57", "screeningWords.t1"],
      ["agency.t15", "diligence.t35"],
      ["agency.t16", "diligence.t34"],
      ["agency.t17", "diligence.t33"],
      ["agency.t31", "desk.t44"],
      ["bankCard.t5", "bankWords.t111", "ownCards.t13"],
      ["bankWords.t115", "workflowActs.t41"],
      ["checklistWords.t6", "fileWords.t6"],
      ["customsCard.t21", "factsCard.t2"],
      ["customsCard.t22", "journey.t5"],
      ["fileWords.t13", "workflowActs.t35"],
      ["filing.t3", "journey.t6"],
      ["journey.t2", "partyWords.t14"],
      ["journey.t4", "partyWords.t15"],
      ["review.t6", "roles.t6"],
      // ("with" the bank holding the originals, لدى; "with" the booking or charter the dates come with, مع)
      ["bills.originalsWhere.2", "requests.withBooking"],
      ["check.issuers.addedBy", "upload.docForFileWords.1", "request.subject.credit"],
      ["row.fwdSent", "bank.setAtBankWords.5"],
      ["audit.closeFile.1", "fileWords.overviewWords.1"],
      ["wentAhead.sent", "bank.importerBankRow.1"],
      // (the digest's further updates, and a request's further files: each counted by its own noun in Arabic)
      ["act.sendDigests.4", "requests.andMore"],
      ["act.andMoreMatches", "countWords.andMoreWords.1"],
      ["audit.fromPaper.change", "bank.sendAdviceWords.8", "chain.delivered"],
      ["notice.placeEbl.2", "bank.presentToBankWords.1", "act.onPlatform"],
      // (an origin as a document states it, "China on the invoice", and a thing on a day)
      ["engine.origin.on", "guide.paymentStepWords.11"],
      // (a request's link opened on a day, and a file opened)
      ["fileWords.opened", "audit.createShipment.opened"],
      // (a request's documents for the goods, and a company's)
      ["request.subject", "link.linkHeadWords.documentsFor"],
      // (customs or an agency asking, and the importer passing it on: the Arabic verb agrees with each)
      ["notice.askDocuments.1", "notice.passOn.1"],
      // (the documents owed, customs or an agency that asked, and a Kuwaiti paper's issuer, each "the" in English and bare
      // in Arabic)
      ["plan.owed.docs", "notice.passOn.asker", "part.issuerBody"],
      // (a day something is due by, and the modes goods come by)
      ["lead.planOf.785", "regulation.byMode"],
      // (from a company, from a day on, and from the origins a circular names)
      ["bank.collectionStepsWords.9", "regulation.triggerText.2", "watch.fromCountries"],
      // (a company on Sila, and a party on another eBL platform by the name that platform gives)
      ["bank.presentationAnswerWords.5", "ebl.sendTo"],
      // (a company on Sila, and the first supplier as the opening form names it, which may not be on Sila yet)
      ["bank.callStatus.3", "goods.firstSupplier"],
      // (the goods released to the file's importer, and to a company named as typed, not on Sila)
      ["audit.releaseGoods.1", "audit.releaseGoods.other"],
      // (a day said as the reader's clock has it, a time today or "in 3 days", and a day as a date)
      ["lead.asksOf.4", "lead.planOf.853"],
      ["guide.guideItemLine.4", "broker.dueWords.1"],
      // (who sent a document, and whose a step is)
      ["notice.addDocument.1", "filePage.guideBy.1"],
    ];
    const TO_FOLD: string[][] = [
      // (folds once title.declineRequest.1 takes the company that declined as { org }, its Arabic part kept: it is still
      // moved as written, the part gone from the file by the time it is said)
      ["title.declineRequest.1", "plan.turnedDownBooking"],
    ];
    const bare = (en: string) => { let t = en; for (let i = 0; i < 4; i++) t = t.replace(/\{[^{}]*\}/g, ""); return !/[A-Za-z]/.test(t); };
    const by = new Map<string, string[]>();
    for (const [id, e] of entries) by.set(said(e), [...(by.get(said(e)) ?? []), id]);
    const groups = [...by.entries()].filter(([s, ids]) => ids.length > 1 && !ids.every((id) => id.startsWith("n.")) && !bare(s)).map(([, ids]) => ids);
    const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
    const known = [...TWO_MEANINGS, ...TO_FOLD];
    const NAMED = [["history.submitDocument.submitted", "history.submitDocument.submittedNamed"], ["lead.asksOf.2", "bank.adviceWords.2", "link.eblRegisterWords.1", "filePage.stepStatus.1"], ["notice.submitDocument.8", "filePage.guideBy.1"], ["lead.planOf.612", "lead.planOf.779"], ["lead.planOf.3", "talkWords.messageToWords.1"], ["n.tariffLine", "n.row"]];
    expect(groups.filter((g) => !known.some((k) => same(g, k)) && !NAMED.some((t) => g.every((id) => t.includes(id))))).toEqual([]);
    // (one folded leaves the list)
    expect(TO_FOLD.filter((k) => !groups.some((g) => same(g, k)))).toEqual([]);
  });
});

describe("a value's form in each place it stands", () => {
  // (the seller the documents went back to is named plainly, its possessive only where it gave the instruction: the
  // broker's approval reasons read "returned the documents to Ningbo Everbright Lighting's unpaid", record p4c)
  it("names the seller plainly where the documents went back to it", () => {
    const st = { orgs: { qibla: { short: { en: "Qibla Bank", ar: "بنك القبلة" } }, ningbo: { short: { en: "Ningbo Lighting", ar: "نينغبو" } }, gulf: { short: { en: "Gulf Horizon", ar: "الأفق" } } } } as never;
    const say = (ended: "returned" | "delivered") => renderBi(msg("decl.bank.ended", { ended: { key: ended }, how: { key: "unpaid" }, bank: { org: "qibla" },
      seller: { org: "ningbo" }, sellerOf: { org: "ningbo", owns: true }, imp: { org: "gulf" } }), { st }).en;
    expect(say("returned")).toBe("Qibla Bank returned the documents to Ningbo Lighting unpaid, so Gulf Horizon doesn't have them to declare the goods");
    expect(say("delivered")).toBe("Qibla Bank released the documents to another party on Ningbo Lighting's instruction, so Gulf Horizon doesn't have them to declare the goods");
  });
});
