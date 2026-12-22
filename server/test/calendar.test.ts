import { describe, expect, it } from "vitest";
import { addBankingDays, bankOpenFrom, lastDayOf } from "@core/bank";
import { workingDaysAfter } from "@core/ending";
import { closedOn, kwDay, validYearsFrom } from "../../web/src/lib/format";

// Kuwait's banking and working days (OD-47; audit PST-001, DEF-008, CR1-001, INT-002, DEF-006, CR6-001): the weekend
// and the official holidays the Central Bank of Kuwait closes on, one rule for a bank's examining days, a credit's
// extended last day and the Ministry's working days; a test report's years counted as calendar years.

describe("Kuwait's calendar", () => {
  it("the official holidays close the banks as the weekend does", () => {
    expect(closedOn("2026-02-25T09:00:00Z")).toBe(true);
    expect(closedOn("2026-03-23T09:00:00Z")).toBe(true);
    expect(closedOn("2026-12-04T09:00:00Z")).toBe(true); // a Friday
    expect(closedOn("2026-12-06T09:00:00Z")).toBe(false);
    // the banks' own announced closure the government hasn't announced (NBK's 2027 list: Sunday 28 February in lieu of
    // Liberation Day): a closed banking day, an open working day for offices (final audit FA-07)
    expect(closedOn("2027-02-28T09:00:00Z")).toBe(true);
    expect(closedOn("2027-02-28T09:00:00Z", true)).toBe(false);
    expect(addBankingDays("2027-02-24T09:00:00Z", 1).slice(0, 10)).toBe("2027-03-01");
    expect(workingDaysAfter("2027-02-24", 1).slice(0, 10)).toBe("2027-02-28");
  });

  it("five banking days skip Eid, and a last day on a holiday moves to the next banking day (UCP 600 Arts. 14(b), 29(a))", () => {
    // Monday 25 May 2026: Arafat and Eid al-Adha close the banks to Sunday 31 May; the next banking day is 1 June
    expect(kwDay(addBankingDays("2026-05-25T09:00:00Z", 1))).toBe("2026-06-01");
    // National Day and Liberation Day, then the weekend: 1 March
    expect(kwDay(bankOpenFrom("2026-02-25T09:00:00Z"))).toBe("2026-03-01");
    expect(kwDay(workingDaysAfter("2026-03-18T09:00:00Z", 1))).toBe("2026-03-24");
  });

  it("a credit available here runs to the extended day; one available abroad keeps its own", () => {
    expect(kwDay(lastDayOf({}, "2026-12-04T09:00:00Z"))).toBe("2026-12-06");
    // (with any bank, or with the issuing bank itself: presented here; audit FL-06)
    expect(kwDay(lastDayOf({ availableWith: "Any bank" }, "2026-12-04T09:00:00Z"))).toBe("2026-12-06");
    expect(kwDay(lastDayOf({ availableWith: "Gulf Bank K.S.C.P.", bank: { en: "Gulf Bank", ar: "بنك الخليج" } }, "2026-12-04T09:00:00Z"))).toBe("2026-12-06");
    expect(kwDay(lastDayOf({ availableWith: "Bank of China, Shenzhen Branch", bank: { en: "Gulf Bank", ar: "بنك الخليج" } }, "2026-12-04T09:00:00Z"))).toBe("2026-12-04");
  });

  it("a test report valid two years from testing runs to the same day two years on, a leap day or not", () => {
    expect(validYearsFrom("2024-01-10", 2, "2026-01-10")).toBe(true);
    expect(validYearsFrom("2024-01-10", 2, "2026-01-11")).toBe(false);
    expect(validYearsFrom("2024-02-29", 2, "2026-02-28")).toBe(true);
    expect(validYearsFrom("2024-02-29", 2, "2026-03-01")).toBe(false);
    // (730 days from 10 January 2024 was 9 January 2026: the day it now still holds)
    expect(validYearsFrom("2024-01-10", 2, "2026-01-09")).toBe(true);
  });
});
