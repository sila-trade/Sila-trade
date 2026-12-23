import { describe, expect, it } from "vitest";
import { HOLIDAYS } from "@core/home";

// The banks' 2027 religious closures are held from their own list (NBK, 15 December 2026), tentative until the Central
// Bank announces each (round 2 FA-108: only the days to 28 February were held, so a credit presented on 7 March 2027
// counted its fifth banking day inside Eid al-Fitr). Every month of 2027 that the banks' list closes holds its days, each
// a banking closure, and a tentative day is always one for the banks.
describe("the 2027 bank holidays (FA-108)", () => {
  const days = new Set(HOLIDAYS.filter((h) => h.day.startsWith("2027-")).map((h) => h.day));
  it("each day of the banks' 2027 list is held", () => {
    for (const d of ["2027-01-03", "2027-02-25", "2027-02-26", "2027-02-28", "2027-03-08", "2027-03-09", "2027-03-10", "2027-03-11", "2027-05-15", "2027-05-16", "2027-05-17", "2027-05-18", "2027-05-19", "2027-06-06", "2027-08-14", "2027-08-15", "2027-12-25", "2027-12-26"])
      expect(days.has(d), d).toBe(true);
  });
  it("a tentative day is a banking closure, and none is held twice", () => {
    expect(HOLIDAYS.filter((h) => h.tentative && !h.banks)).toEqual([]);
    expect(HOLIDAYS.length).toBe(new Set(HOLIDAYS.map((h) => h.day)).size);
  });
});
