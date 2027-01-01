import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { closedOn } from "../../web/src/lib/format";
import { OPERATOR } from "@core/gov";
import { calendarDays, HOLIDAY_SOURCES, HOLIDAYS, releaseHolidays, setHolidays, type Holiday } from "@core/home";
import { seed } from "@core/seed";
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
      for (const lang of ["en", "ar"] as const) expect(src.by[lang].length, `${h.day} ${lang}`).toBeGreaterThan(10);
      expect(src.at, h.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("each source links the decision, law or list it is read from, but those whose own link is still to find", () => {
    // (audit run 2, t6-13: a day cites what announced it; the two below are named in docs/build/AZ2-PART7-GAPS.md)
    const own = (u?: string) => { try { return !!u && !["", "/"].includes(new URL(u).pathname); } catch { return false; } };
    expect(Object.entries(HOLIDAY_SOURCES).filter(([, x]) => !own((x as { url?: string }).url)).map(([k]) => k).sort()).toEqual(["cbk2026", "nbk2027"]);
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

// Sila's calendar, kept by Sila's admin between releases (audit 228 KTF-03): a release publishes its days without undoing
// what the admin set, moved or took off, and the rules count by the calendar the admin keeps. Held over every day of the
// release.
describe("Sila's calendar", () => {
  const sila = { org: OPERATOR, person: "p-omar" };
  it("takes every day of the release, and keeps each day as Sila's admin set, moved or took it off", () => {
    try {
      const days = releaseHolidays();
      const st = seed("2026-01-01T09:00:00.000Z");
      expect(COMMANDS.publishHolidays(st, sila)).toMatchObject({ added: days.map((h) => h.day).sort(), changed: [] });
      expect(st.holidays).toEqual(days);
      // a day stored with its keys in another order, as the database keeps them, is the same day: nothing to publish
      const shuffled = (o: object): object => Object.fromEntries(Object.entries(o).reverse().map(([k, v]) => [k, v && typeof v === "object" ? shuffled(v) : v]));
      st.holidays = st.holidays!.map((h) => shuffled(h) as Holiday);
      expect(COMMANDS.publishHolidays(st, sila)).toMatchObject({ added: [], changed: [] });
      // a day nobody edited takes the release's words again where they differ
      st.holidays = st.holidays.map((h) => ({ ...h, name: { en: `${h.name.en}?`, ar: h.name.ar } }));
      expect(COMMANDS.publishHolidays(st, sila)).toMatchObject({ added: [], changed: days.map((h) => h.day) });
      expect(st.holidays).toEqual(days);
      for (const [i, h] of days.entries()) {
        // each day in turn: taken off, moved a day on, or renamed
        if (i % 3 === 0) COMMANDS.removeHoliday(st, sila, h.day);
        else if (i % 3 === 1 && !days.some((x) => x.day === next(h.day))) COMMANDS.setHoliday(st, sila, { day: next(h.day), name: h.name, by: h.by, at: h.at, was: h.day });
        else COMMANDS.setHoliday(st, sila, { day: h.day, name: { en: `${h.name.en}.`, ar: `${h.name.ar}.` }, by: h.by, at: h.at, banks: !!h.banks });
      }
      const kept = JSON.stringify(st.holidays);
      expect(COMMANDS.publishHolidays(st, sila)).toMatchObject({ added: [], changed: [] });
      expect(JSON.stringify(st.holidays)).toBe(kept);
      // the rules count by the calendar as kept: a day taken off is open, a day moved to is closed
      for (const h of st.holidays!) expect(calendarDays().some((x) => x.day === h.day && !x.off), h.day).toBe(!h.off);
      for (const h of st.holidays!) if (h.off && ![5, 6].includes(new Date(`${h.day}T12:00:00Z`).getUTCDay())) expect(closedOn(`${h.day}T09:00:00Z`), h.day).toBe(false);
    } finally { setHolidays(); }
  });
});
const next = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
