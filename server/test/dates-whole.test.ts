import { describe, expect, it } from "vitest";
import { msg, render } from "@core/msg";
import { keepDates } from "../../web/src/lib/i18n";

// A day, a month or a time is kept on one line wherever a sentence puts it (audit 228 KUX-10: "25 نوفمبر 2026" broke
// across two lines in the parties card): every form of the value, every day of a year, in both languages, as a screen or
// an e-mail shows it (keepDates), has no space a line may break at.
const DAYS = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2028, 0, 1 + i, 9, 30)).toISOString());

describe("a day in a sentence never breaks across lines", () => {
  it("every day, month and time, in English and Arabic", () => {
    const off: string[] = [];
    for (const lang of ["en", "ar"] as const) for (const d of DAYS) for (const form of [{}, { time: true }, { month: true }, { year: false }]) {
      const said = keepDates(render(msg("account.setUpOnWords.1", { at: { date: d, ...form } } as never), lang));
      // (the words after the sentence's own: a space between a figure and a word, or before the year)
      if (/\d[ ]\S|\S[ ]\d{4}/.test(said.replace(/^\D*?(?=\d)/, ""))) off.push(`${lang} ${d} ${JSON.stringify(form)}: ${said}`);
    }
    expect(off.slice(0, 10)).toEqual([]);
  });
});
