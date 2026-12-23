import { describe, expect, it } from "vitest";
import { fmtDate, fmtTime, fmtWhen, relDays } from "../../web/src/lib/format";

// A time a form doesn't hold yet is said as not known by every formatter of a time, never thrown on (audit FC-116: the
// importer's "Record a shipping guarantee" took "1 Jan 2027" in "Issued on", its field dropped the day after today,
// and the signing statement drawn beside the form formatted `${on}T12:00:00Z` with `on` empty: "Invalid time value",
// and the page failed). Held over every kind of value a field can leave (none, empty, a time with no day, text, a day
// that doesn't exist), in both languages, with and without the time; a readable time is written as before.

const NOW = Date.parse("2026-12-23T09:00:00Z");
const UNREADABLE = [undefined, "", "T12:00:00Z", "not a day", "NaN", "Invalid Date", "2026-13-45", "2026-02-30T12:00:00Zx"];
const FORMATTERS: Record<string, (v: string | undefined, lang: "en" | "ar") => string> = {
  "fmtDate": (v, l) => fmtDate(v, l), "fmtDate with its time": (v, l) => fmtDate(v, l, true),
  "fmtWhen": (v, l) => fmtWhen(v as string, l, NOW), "fmtWhen without its time": (v, l) => fmtWhen(v as string, l, NOW, false),
  "fmtTime": (v, l) => fmtTime(v as string, l), "relDays": (v, l) => relDays(v, l, NOW),
};

describe("every formatter of a time says one it can't read as not known (FC-116)", () => {
  for (const [name, f] of Object.entries(FORMATTERS)) it(name, () => {
    for (const lang of ["en", "ar"] as const) {
      for (const v of UNREADABLE) {
        expect(() => f(v, lang), `${name} ${JSON.stringify(v)} ${lang}`).not.toThrow();
        expect(f(v, lang), `${name} ${JSON.stringify(v)} ${lang}`).toBe(fmtDate(undefined, lang));
      }
      // (a readable time is never said as not known)
      for (const v of ["2026-12-23", "2026-12-23T12:00:00Z", "2026-12-20T21:30:00.000Z"]) expect(f(v, lang), `${name} ${v} ${lang}`).not.toBe(fmtDate(undefined, lang));
    }
  });
  it("a readable day is written as before", () => {
    expect([fmtDate("2026-12-23T12:00:00Z", "en"), fmtDate("2026-12-23", "en")]).toEqual(["23 Dec 2026", "23 Dec 2026"]);
  });
});
