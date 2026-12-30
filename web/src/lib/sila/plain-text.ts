/**
 * Text as Sila keeps it: what a field was typed with, or a scan or a PDF's own text was read as, less the invisible
 * control characters a copy or a scan can carry (a NUL, half of an emoji cut in two, a byte-order mark, a zero-width
 * space), which the database refuses and nobody reads. Every letter, digit, mark and direction mark stays as it was
 * (audit 228 KDR-01). An uploaded file is kept byte for byte: only text is this.
 */
// (the C0 and C1 controls but tab, line feed and carriage return; the byte-order mark and the zero-width space; a high
// surrogate with no low one after it, and a low one with no high one before it)
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFEFF\u200B]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
export const plainText = (s: string): string => s.replace(INVISIBLE, "");
/** Every string in a value as JSON carries it (a command's arguments), made plain; the rest as it was. */
export const plainStrings = (v: unknown): unknown =>
  typeof v === "string" ? plainText(v)
    : Array.isArray(v) ? v.map(plainStrings)
    : v !== null && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plainStrings(x)]))
    : v;
