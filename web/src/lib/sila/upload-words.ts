import { countOf } from "./msg";
import { type Bi, lowerFirst, owns } from "../i18n";

// What the upload of a document says (add-document.tsx, submit.tsx): a new version and what it replaces, the file
// chosen, and a document added for a party that won't send it in Sila, as functions of the document (the owner,
// 5 November: every sentence a screen shows from data is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A new version of a document on the file. */
export const newVersionWords = (doc: Bi): Bi => b(`New version · ${doc.en}`, `إصدار جديد · ${doc.ar}`);
/** What the new version replaces: whoever had the old one gets it. */
export const replacesWords = (number: string, version: number): Bi => b(`Replaces ${number} (version ${version}). Whoever had it gets the new one.`, `يحلّ محل ${number} (الإصدار ${version}). يصل الجديد إلى من كان لديه السابق.`);
/** The example file the demo offers in place of an upload. */
export const exampleFileWords = (doc: Bi): Bi => b(`Example ${lowerFirst(doc.en)}`, `${doc.ar} (مثال)`);
/** Several pictures chosen as one document's pages. */
export const pagesWords = (n: number): Bi => b(`${n} pages`, `${n} صفحات`);
/** The document, for the file it goes on (the signing window's title). */
export const docForFileWords = (doc: Bi, id: string): Bi => b(`${doc.en} for ${id}`, `${doc.ar} للملف ${id}`);
/** Another party's document, added as received outside Sila: recorded as added for it, not signed by it. */
export const addedForWords = (owner?: Bi): Bi => b(`${owns(owner?.en ?? "Its sender")} document, as you received it outside Sila. It is recorded as added by you for them, not signed by them.`,
  `مستند ${owner?.ar ?? "مرسله"} كما استلمتموه خارج صلة. يُسجَّل أنكم أضفتموه عنهم، دون توقيعهم.`);
/** What the reader filled from a document, and how many fields it isn't sure of. */
export const autofillWords = (filled: number, unsure: number): Bi => {
  const m = unsure ? b(` ${unsure} ${unsure === 1 ? "is" : "are"} marked where Sila isn't sure.`, ` ${unsure} منها مؤشَّرة حيث لا تتأكد صلة.`) : b("", "");
  return filled ? b(`Sila filled ${countOf("field", filled).en} from the document. Check each one against it and edit any that differ.${m.en}`, `ملأت صلة ${filled} من الحقول من المستند. راجعوا كل حقل مقابله وعدّلوا ما يختلف.${m.ar}`)
    : b(`What Sila read matches the form. Check each field against the document and edit any that differ.${m.en}`, `ما قرأته صلة يطابق النموذج. راجعوا كل حقل مقابل المستند وعدّلوا ما يختلف.${m.ar}`);
};
/** A new version of one of the company's papers. */
export const newPaperWords = (name: string): Bi => b(`New ${name.toLowerCase()}`, `${name} الجديدة`);
