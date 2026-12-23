import { msg, renderBi, fragment } from "./msg";
import type { Bi } from "../i18n";
import type { DocType } from "./types";

// What the upload of a document says (add-document.tsx, submit.tsx): a new version and what it replaces, the file
// chosen, and a document added for a party that won't send it in Sila, as functions of the document (the owner,
// 5 November: every sentence a screen shows from data is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A new version of a document on the file. */
export const newVersionWords = (doc: Bi): Bi => renderBi(msg("upload.newVersionWords.1", { doc: { name: doc } }));
/** What the new version replaces: whoever had the old one gets it. */
export const replacesWords = (number: string, version: number): Bi => renderBi(msg("upload.replacesWords.1", { number: { code: `${number}` }, version: { n: version } }));
/** The example file the demo offers in place of an upload. */
export const exampleFileWords = (doc: Bi): Bi => renderBi(msg("upload.exampleFileWords.1", { doc: { text: doc, noun: true } }));
/** Several pictures chosen as one document's pages. */
export const pagesWords = (n: number): Bi => fragment(msg("upload.pagesWords.1", { n: { n: n } }));
/** The document, for the file it goes on (the signing window's title). */
export const docForFileWords = (doc: Bi, id: string): Bi => renderBi(msg("upload.docForFileWords.1", { doc: { name: doc }, id: { code: `${id}` } }));
/** Another party's document, added as received outside Sila: recorded as added for it, not signed by it. */
export const addedForWords = (owner?: Bi): Bi => renderBi(msg("upload.addedFor", { named: { key: owner ? "yes" : "no" }, owner: { text: owner ?? b("", ""), owns: true } }));
/** What the reader filled from a document, and how many fields it isn't sure of. */
export const autofillWords = (filled: number, unsure: number): Bi => {
  const m = msg("upload.autofillWords.2", { unsure: { key: unsure === 1 ? "yes" : "no" }, unsure2: { n: unsure } });
  return filled ? renderBi(msg("upload.filled", { n: { n: filled }, has: { key: unsure ? "yes" : "no" }, m: { msg: m } }))
    : renderBi(msg("upload.autofillWords.1", { has: { key: unsure ? "yes" : "no" }, m: { msg: m } }));
};
/** A new version of one of the company's papers. */
/** (the adjective agrees with the paper in Arabic: "السجل التجاري الجديد", "رخصة الاستيراد الجديدة"; r2 FF-115) */
export const newPaperWords = (type: DocType): Bi => renderBi(msg("upload.newPaper", { doc: { docType: type } }));
