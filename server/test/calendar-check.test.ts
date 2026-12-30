import { describe, expect, it } from "vitest";
import { HOLIDAY_SOURCES, HOLIDAYS } from "@core/home";
import { calendarCheck, UNCONFIRMED_DAYS } from "../src/ops/status";

// Kuwait's bank holidays as reference data (audit 228 KTF-03, the owner): each day carries who announced it and when that
// was read, and the monitor is red from 60 days before a holiday the banks expect but nobody has announced, so a
// credit's dates are never counted on a guess. Held over every day of the calendar's span.

const DAY = 86_400_000;

describe("the bank holidays", () => {
  it("each carries its source, and each source who announced it and the day it was read", () => {
    for (const h of HOLIDAYS) {
      const src = HOLIDAY_SOURCES[h.source];
      expect(src, h.day).toBeDefined();
      expect(src.by.length, h.day).toBeGreaterThan(10);
      expect(src.at, h.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("is red exactly while an unconfirmed holiday falls within 60 days", () => {
    const days = HOLIDAYS.map((h) => h.day).sort();
    const from = Date.parse(`${days[0]}T09:00:00Z`) - 90 * DAY, to = Date.parse(`${days[days.length - 1]}T09:00:00Z`) + 10 * DAY;
    for (let now = from; now <= to; now += DAY) {
      const today = new Date(now).toISOString().slice(0, 10), until = new Date(now + UNCONFIRMED_DAYS * DAY).toISOString().slice(0, 10);
      const due = HOLIDAYS.some((h) => h.tentative && h.day >= today && h.day <= until);
      expect(calendarCheck(now).ok, today).toBe(!due);
    }
  });
});
