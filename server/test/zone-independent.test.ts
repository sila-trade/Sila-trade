import { afterAll, describe, expect, it, vi } from "vitest";

// Every day Sila counts is Kuwait's, whatever zone the machine runs in (round 2, M8: a UTC moment read as Kuwait's day;
// the clocks of FB-102 and FB-117). Each day helper over moments every half hour around Kuwait's midnight, a weekend and
// a holiday, with the machine's clock set to Kuwait, 11 hours ahead of it and 14 hours behind it: the same answers.
const ZONES = ["Asia/Kuwait", "Pacific/Kiritimati", "Pacific/Pago_Pago", "UTC"];
const from = Date.parse("2026-12-30T00:00:00Z");
const MOMENTS = Array.from({ length: 6 * 48 }, (_, i) => new Date(from + i * 30 * 60_000).toISOString());
const DAYS = ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"];
/** Each zone with the modules loaded afresh in it: a day worked out in one zone and kept (format.ts keeps each moment's
 * day) would otherwise answer for the next. */
async function answers() {
  vi.resetModules();
  const F = await import("../../web/src/lib/format");
  const { arrivalAhead, arrivalCome, arrivesWithin, daysToArrival, departureAhead, departureCome, departurePassed, datesInOrder, movedArrival } = await import("@core/arrival");
  const { workingDaysAfter } = await import("@core/ending");
  const { addBankingDays } = await import("@core/bank");
  const out: unknown[] = [];
  for (const t of MOMENTS) {
    out.push([t, F.kwDay(t), F.kwDays(t, "2027-01-01T08:00:00Z"), F.homeClock(t), F.closedOn(t), F.closedOn(t, true), F.dayStart(t), F.homeOffset(t),
      F.fmtDate(t, "en"), F.fmtDate(t, "ar", true), F.fmtTime(t, "en"), F.relDays(t, "en", Date.parse("2027-01-01T10:00:00Z")),
      arrivalCome(t, "2027-01-01T21:30:00Z"), arrivalAhead(t, "2027-01-01T21:30:00Z"), arrivesWithin(t, 1, "2027-01-01T21:30:00Z"), daysToArrival(t, "2027-01-01T21:30:00Z"),
      departureCome(t, "2027-01-01T20:30:00Z"), departureAhead(t, "2027-01-01T20:30:00Z"), departurePassed(t, "2027-01-01T20:30:00Z"), datesInOrder(t, "2027-01-02T00:30:00Z"),
      workingDaysAfter(t, 1), workingDaysAfter(t, 5), addBankingDays(t, 1), addBankingDays(t, 5)]);
  }
  for (const d of DAYS) out.push([d, F.homeAt(d), F.homeAt(d, "23:59"), F.kwStart(d), movedArrival({ etd: `${d}T10:00:00Z`, eta: "2027-01-10T10:00:00Z" }, "2027-01-05")]);
  return JSON.stringify(out);
}

describe("every day Sila counts is Kuwait's, in any zone the machine runs in (M8)", () => {
  const was = process.env.TZ;
  afterAll(() => { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; });
  it("the same answers from every zone", async () => {
    process.env.TZ = ZONES[0];
    const kuwait = await answers();
    for (const z of ZONES.slice(1)) {
      process.env.TZ = z;
      expect(new Date("2027-01-01T00:00:00Z").getTimezoneOffset(), z).not.toBe(-180);
      expect([z, (await answers()) === kuwait ? "same" : "differs"]).toEqual([z, "same"]);
    }
  });
});
