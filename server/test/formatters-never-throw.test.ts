import { describe, expect, it } from "vitest";
import * as F from "../../web/src/lib/format";

// A date or number the display formatters can't read says it isn't known, never brings the page down (round 2, M8: FC-116, a
// shipping guarantee dated after today threw in the formatter and the bank's page went blank). Every formatter that
// takes a day, a moment or an amount, over every form a value comes in wrong. (The rules' own day arithmetic, kwDay and
// the like, refuses an unreadable day loudly: the commands check their dates before they reach it.)
const DAYS: unknown[] = ["", " ", "garbage", "2027-13-45", "2027-02-30", "0000-00-00", "9999-12-31", "2099-01-01T25:61:00Z", "1970-01-01", "+275760-09-13T00:00:00.000Z", undefined, null, NaN, Infinity, -1, 0, 8.64e15 + 1];
const NUMBERS: unknown[] = [NaN, Infinity, -Infinity, -0, 1e21, -1e21, 0.1 + 0.2, Number.MAX_SAFE_INTEGER, undefined, null, "12", ""];
const LANGS = ["en", "ar"] as const;
const call = (name: string, f: () => unknown) => { try { f(); return undefined; } catch (e) { return `${name}: ${(e as Error).message}`; } };

describe("the formatters never throw (M8)", () => {
  it("every day, moment and period formatter, over every wrong form", () => {
    const thrown: string[] = [];
    for (const v of DAYS) for (const lang of LANGS) {
      const x = v as string;
      thrown.push(...[
        call(`fmtDate(${String(v)})`, () => F.fmtDate(x, lang)), call(`fmtDate(${String(v)}, time)`, () => F.fmtDate(x, lang, true)),
        call(`fmtWhen(${String(v)})`, () => F.fmtWhen(x, lang)), call(`fmtTime(${String(v)})`, () => F.fmtTime(x, lang)),
        call(`relDays(${String(v)})`, () => F.relDays(x, lang, Date.now())),
      ].filter((m): m is string => !!m));
    }
    expect(thrown).toEqual([]);
  });
  it("every amount formatter, over every wrong number", () => {
    const thrown: string[] = [];
    for (const v of NUMBERS) for (const lang of LANGS) {
      const n = v as number;
      thrown.push(...[call(`fmtNum(${String(v)})`, () => F.fmtNum(n, lang)), call(`fmtAmount(${String(v)})`, () => F.fmtAmount(n, "KWD", lang)), call(`fmtPrice(${String(v)})`, () => F.fmtPrice(n, "USD", lang)),
        call(`fmtMoney(${String(v)})`, () => F.fmtMoney(n, undefined, lang)), call(`fmtFils(${String(v)})`, () => F.fmtFils(n, lang)), call(`fmtFilsNum(${String(v)})`, () => F.fmtFilsNum(n, lang)),
        call(`fmtHomeAt(${String(v)})`, () => F.fmtHomeAt(n, lang))].filter((m): m is string => !!m));
    }
    expect(thrown).toEqual([]);
  });
});
