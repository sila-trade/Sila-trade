import { describe, expect, it } from "vitest";
import { dayFromTyped, fromHijri, typedHijri } from "@core/day-typed";
import { ENTERED_LIMITS } from "@core/types";

// A paper dated in the Hijri calendar (Saudi and Gulf certificates and registrations) was taken as a Gregorian day 578
// years back, and every validity check passed it (audit 228 KDR-09). A Hijri year typed or read is now its Umm al-Qura
// day, held here over every day the Hijri years Sila reads cover, whichever way it is typed.

const hijriOf = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
const parts = (t: number) => Object.fromEntries(hijriOf.formatToParts(new Date(t)).filter((p) => p.type !== "literal").map((p) => [p.type, Number.parseInt(p.value, 10)]));

describe("a Hijri day is the Gregorian day Umm al-Qura gives it", () => {
  it("every day of the Hijri years read, typed day first or year first, in Latin or Arabic digits", () => {
    const from = Date.UTC(1990, 0, 1), to = Date.UTC(2076, 0, 1);
    let held = 0;
    for (let t = from; t < to; t += 86_400_000) {
      const h = parts(t), day = new Date(t).toISOString().slice(0, 10);
      if (h.year < ENTERED_LIMITS.hijriYearMin || h.year > ENTERED_LIMITS.hijriYearMax) continue;
      expect(fromHijri(h.year, h.month, h.day), `${h.day}/${h.month}/${h.year}`).toBe(day);
      // (a month of 29 days has no 30th)
      const last = parts(t - 86_400_000);
      if (h.day === 1 && last.day === 29) expect(fromHijri(last.year, last.month, 30), `30/${last.month}/${last.year}`).toBeNull();
      if (t % (7 * 86_400_000) === 0) {
        const dmy = `${String(h.day).padStart(2, "0")}/${String(h.month).padStart(2, "0")}/${h.year}`;
        expect(dayFromTyped(dmy)).toBe(day);
        expect(dayFromTyped(`${h.year}-${h.month}-${h.day}`)).toBe(day);
        expect(dayFromTyped(dmy.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]))).toBe(day);
        expect(typedHijri(dmy)).toBe(true);
      }
      held++;
    }
    expect(held).toBeGreaterThan(25_000);
  });
  it("no Hijri day that isn't one, and no Gregorian day taken for Hijri", () => {
    for (let y = ENTERED_LIMITS.hijriYearMin; y <= ENTERED_LIMITS.hijriYearMax; y += 7) {
      expect(fromHijri(y, 13, 1)).toBeNull();
      expect(fromHijri(y, 1, 31)).toBeNull();
    }
    for (let y = ENTERED_LIMITS.dayYearMin; y <= ENTERED_LIMITS.dayYearMax; y += 3) {
      expect(dayFromTyped(`04/12/${y}`)).toBe(`${y}-12-04`);
      expect(typedHijri(`04/12/${y}`)).toBe(false);
    }
    expect(dayFromTyped(`04/12/${ENTERED_LIMITS.dayYearMin - 1}`)).toBeNull();
  });
});
