/**
 * Company legal forms: the one list every place that reads a company's name uses (the reader running a name on to its
 * form on the next line, the same company under two spellings, a company registered twice, screening's distinctive
 * words). Each is a word only ever part of a legal form, as its letters in lower case: "Co., Ltd." is co and ltd,
 * "W.L.L." wll, "S.A.S." sas, "A/S" as, "Sdn. Bhd." sdn and bhd; the Arabic abbreviations by their letters ("ذ.م.م").
 * Four lists kept apart each missed forms the others had: "Maison Lumière Cosmétiques SAS" read as "Maison Lumière"
 * (manual run 5, M65).
 */
export const LEGAL_FORMS: ReadonlySet<string> = new Set([
  // English-speaking, the Gulf and the free zones
  "co", "company", "companies", "corp", "corporation", "inc", "incorporated", "ltd", "limited", "llc", "llp", "lp", "plc",
  "wll", "spc", "kscc", "kscp", "ksc", "kpsc", "kcsc", "bsc", "bscc", "qsc", "qpsc", "qscc", "sae", "saog", "saoc", "pjsc", "psc", "jsc", "ojsc", "cjsc", "est", "establishment",
  "fze", "fzco", "fzc", "fz", "fzllc", "pvt", "private",
  // Russia and its neighbours
  "ooo", "oao", "zao", "pao", "ao",
  // Europe
  "sa", "sas", "sasu", "sarl", "eurl", "srl", "spa", "sl", "slu", "bv", "nv", "ag", "se", "gmbh", "mbh", "kg", "ohg", "as",
  "asa", "ab", "oy", "oyj", "aps", "ltda", "cia", "aie", "gesellschaft", "beschrankter", "haftung", "aktiengesellschaft",
  "sociedad", "sociedade", "anonima", "anonyme", "societe", "limitada",
  // Turkey, China, Japan, South-East Asia
  "anonim", "sirketi", "sti", "youxian", "gongsi", "gufen", "kabushiki", "kaisha", "kk", "pte", "pty", "sdn", "bhd", "berhad",
  "tbk", "pt",
  // Arabic: ذ.م.م (limited liability), ش.م.ك (Kuwaiti shareholding), ش.م.ك.ع, ش.م.ك.م, ش.ذ.م.م
  "ذ", "م", "ش", "ك", "ع", "ذم", "ذمم", "شمك", "شمكع", "شمكم",
]);

/** A word as the list keeps it: lower case, its stops, slashes and a closing comma dropped ("S.A.S." sas, "A/S" as). */
const asForm = (w: string) => w.toLowerCase().replace(/[./]/g, "").replace(/[,;:]+$/, "");
/** A word that is a legal form, or part of one. */
export const isLegalForm = (w: string) => LEGAL_FORMS.has(asForm(w));
/** A name that ends in its legal form ("Maison Lumière Cosmétiques SAS", "Gulf Bridge Co., Ltd."). */
export const endsInForm = (s: string) => { const w = s.trim().split(/\s+/); return w.length > 0 && isLegalForm(w[w.length - 1]); };
/** A name's words in lower case without its legal form or punctuation: "Gulf Horizon Trading Co. W.L.L." and "Gulf
 *  Horizon Trading" give the same words. */
export const nameWords = (s: string): string[] =>
  s.toLowerCase().replace(/(?<=\p{L})[./](?=\p{L}(?:[./]|\b))/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter((w) => w && !LEGAL_FORMS.has(w));

/** Cyrillic and Greek letters drawn as Latin ones, read as the Latin they look like: "Аl-Noor Тrading" (Cyrillic А and Т)
 * passed as another company than "Al-Noor Trading" (the audit, FD-105). */
export const LOOKALIKE: Record<string, string> = Object.fromEntries([..."аaвbсcеeһhіiјjкkмmнhоoрpѕsтtуyхxԁdԛqԝwАAВBСCЕEНHІIЈJКKМMНHОOРPЅSТTУYХXΑAΒBΕEΖZΗHΙIΚKΜMΝNΟOΡPΤTΥYΧXαaοoρpνvκkτtυuχx"].reduce<string[][]>((a, c, i, all) => (i % 2 ? a : [...a, [c, all[i + 1]]]), []));
/**
 * A name as every matcher reads it (round 2, M6: the reader, review, the parties named on a file and the approved bodies
 * each had their own, and an Arabic consignee or a look-alike letter passed as someone else): letters drawn like Latin
 * ones as Latin, accents and Arabic marks and tatweel dropped, the Arabic forms of one letter as one (alef with hamza or
 * madda as alef, taa marbuta as haa, alef maqsura as yaa), "&" as "and", then its words without the legal form.
 */
export const nameKeyWords = (s: string): string[] => nameWords(s.normalize("NFKC").replace(/[\u0370-\u03ff\u0400-\u052f]/g, (c) => LOOKALIKE[c] ?? c)
  .replace(/&/g, " and ").normalize("NFKD").replace(/[\p{M}\u0640]/gu, "").replace(/[\u0629\u0649]/g, (c) => (c === "\u0629" ? "\u0647" : "\u064a")));
/** The same, as one key: two names are one company's when their keys are equal. */
export const nameKey = (s: string): string => nameKeyWords(s).join("");
/** `words` names the company whose words are `of`: all of them, in order, from its first word (a bill's consignee with
 * its address after the name), never a part of a word nor a shorter name inside a longer one's. */
export const namesCompany = (words: string[], of: string[]) => of.length > 0 && of.length <= words.length && of.every((w, i) => words[i] === w);
