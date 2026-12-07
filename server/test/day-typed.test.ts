import { describe, expect, it } from "vitest";
import { dayFromTyped, dayWritten } from "@core/day-typed";

// Date fields write the day as Sila does (OD-66): "4 Dec 2026" in either language, never the browser's 12/04/2026; a
// day is typed in any of the forms people write it, Kuwait's day-first order among them, Arabic digits and month names
// too, and read into the ISO day Sila keeps.

describe("a day as people type it", () => {
  it("reads the forms people write", () => {
    for (const t of ["4 Dec 2026", "4 December 2026", "04/12/2026", "4/12/26", "4.12.2026", "4-12-2026", "2026-12-04", "Dec 4, 2026", "4 dec. 2026", "٤ ديسمبر ٢٠٢٦", "4 ديسمبر 2026", "٤/١٢/٢٠٢٦"])
      expect(dayFromTyped(t), t).toBe("2026-12-04");
    expect(dayFromTyped("4 Sept 2026")).toBe("2026-09-04");
  });
  it("day first, as Kuwait writes it: 3/4 is the 3rd of April", () => {
    expect(dayFromTyped("3/4/2026")).toBe("2026-04-03");
  });
  it("refuses what isn't a day", () => {
    for (const t of ["", "  ", "31/2/2026", "32 Dec 2026", "4 Foo 2026", "12/31/2026", "2026-13-01", "tomorrow"]) expect(dayFromTyped(t), t).toBeNull();
  });
  it("writes the day as Sila does, and reads back what it wrote", () => {
    expect(dayWritten("2026-12-04", "en")).toBe("4 Dec 2026");
    expect(dayWritten("2026-12-04", "ar")).toBe("4 ديسمبر 2026");
    expect(dayWritten("", "en")).toBe("");
    for (let m = 1; m <= 12; m++) for (const lang of ["en", "ar"] as const) {
      const d = `2026-${String(m).padStart(2, "0")}-15`;
      expect(dayFromTyped(dayWritten(d, lang)), `${d} ${lang}`).toBe(d);
    }
  });
});
