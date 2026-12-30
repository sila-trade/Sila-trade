// A paper's number as Sila compares it: the same paper, however its number was typed or copied (audit DAT-03). One rule,
// written once for the rules here and for the database (core/slice.ts loads the other files that carry a number with
// paperNumberSql, and must find what paperNumber finds):
//   1. compatibility forms to their plain ones (Unicode NFKC: full-width letters and digits, ligatures);
//   2. Arabic-Indic and Persian digits to 0-9 (what an Arabic keyboard types);
//   3. a-z to A-Z (only these: the database's upper() maps other letters by its locale);
//   4. a label before the number: "No." (or "No:", "No #", "No " before a digit), "Nr.", "Number", "رقم";
//   5. every space, dash, invisible (format) character and the marks . / : # _ taken out (what a copy from a PDF brings).

/** The characters taken out, by code point range: spaces, dashes, format characters, and . / : # _ */
const OUT: [number, number][] = [
  [0x09, 0x0d], [0x20, 0x20], [0x23, 0x23], [0x2d, 0x2f], [0x3a, 0x3a], [0x5f, 0x5f],
  [0x85, 0x85], [0xa0, 0xa0], [0xad, 0xad],
  [0x058a, 0x058a], [0x05be, 0x05be], [0x0600, 0x0605], [0x061c, 0x061c], [0x06dd, 0x06dd], [0x070f, 0x070f], [0x08e2, 0x08e2],
  [0x1400, 0x1400], [0x1680, 0x1680], [0x1806, 0x1806], [0x180e, 0x180e],
  [0x2000, 0x2015], [0x2028, 0x202f], [0x205f, 0x2064], [0x2066, 0x206f], [0x2212, 0x2212],
  [0x2e17, 0x2e17], [0x2e1a, 0x2e1a], [0x2e3a, 0x2e3b], [0x2e40, 0x2e40], [0x2e5d, 0x2e5d],
  [0x3000, 0x3000], [0x301c, 0x301c], [0x3030, 0x3030], [0x30a0, 0x30a0],
  [0xfe31, 0xfe32], [0xfe58, 0xfe58], [0xfe63, 0xfe63], [0xfeff, 0xfeff], [0xff0d, 0xff0d], [0xfff9, 0xfffb],
];
const u = (n: number) => `\\u${n.toString(16).padStart(4, "0")}`;
/** the bracket expression, in escapes both JavaScript and PostgreSQL's regular expressions read the same way */
const CLASS = `[${OUT.map(([a, z]) => (a === z ? u(a) : `${u(a)}-${u(z)}`)).join("")}]`;
const LABEL = `^${CLASS}*(?:(?:NO|NR)(?:[.:#]|\\u0020+(?=[0-9]))|NUMBER|\\u0631\\u0642\\u0645)${CLASS}*`;
const ARABIC = "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", WESTERN = "01234567890123456789";
const LOWER = "abcdefghijklmnopqrstuvwxyz", UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const label = new RegExp(LABEL), out = new RegExp(CLASS, "g");

/** The characters a number loses (for the test that the two sides agree on each). */
export const OUT_RANGES: readonly [number, number][] = OUT;

/** Arabic-Indic and Persian digits as 0-9, what an Arabic keyboard types (audit DAT-12): for a reference as it is kept
 * and checked, and an amount as it is read. */
export const latinDigits = (x: string) => x.replace(/[٠-٩۰-۹]/g, (d) => WESTERN[ARABIC.indexOf(d)]);

/** The digits of a code or a one-time code as typed, whatever digits the keyboard gave (audit CR7-004, DEF-005). */
export const typedDigits = (x: string) => latinDigits(x.normalize("NFKC")).replace(/\D/g, "");
/** A list of codes as typed: split on spaces, commas and semicolons, Latin or Arabic; each its digits. */
export const typedCodes = (x: string) => x.split(/[\s,،;؛]+/).map(typedDigits).filter(Boolean);

/** A string of letters and digits as Sila compares it, without a label taken off: its digits Latin, its letters capitals,
 * without the spaces, dashes, dots, slashes and invisible direction marks typing or a document puts in it (an account
 * number in Arabic digits read as another account; audit 228 KDR-07). */
export const plainChars = (x?: string | null) => latinDigits((x ?? "").normalize("NFKC")).replace(out, "").toUpperCase();

/** A paper's number as Sila compares it. */
export function paperNumber(x?: string | null): string {
  const s = (x ?? "").normalize("NFKC")
    .replace(/[٠-٩۰-۹]/g, (d) => WESTERN[ARABIC.indexOf(d)])
    .replace(/[a-z]/g, (c) => UPPER[LOWER.indexOf(c)]);
  return s.replace(label, "").replace(out, "");
}

/** The same in SQL, of a text expression (needs a UTF-8 database, PostgreSQL 13 or later for normalize). */
export function paperNumberSql(expr: string): string {
  const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
  const prepared = `translate(translate(normalize(coalesce(${expr}, ''), NFKC), ${lit(ARABIC)}, ${lit(WESTERN)}), ${lit(LOWER)}, ${lit(UPPER)})`;
  return `regexp_replace(regexp_replace(${prepared}, ${lit(LABEL)}, ''), ${lit(CLASS)}, '', 'g')`;
}
