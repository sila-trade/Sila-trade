import { describe, expect, it } from "vitest";
import { kwDay } from "../../web/src/lib/format";
import { datesToSend, movedArrival } from "@core/arrival";

// The dates card sends what the click would (audit CR7-001): a supplier that sees only the sailing moves it past the old
// arrival, and the arrival goes back by the same days; one who changes both sends both as given.

const s = { etd: "2026-12-09T06:00:00.000Z", eta: "2026-12-25T06:00:00.000Z" };

describe("a change of the file's dates", () => {
  it("a later sailing past the old arrival moves the arrival by the same days", () => {
    const x = datesToSend(s, "2026-12-30", "2026-12-25");
    expect([kwDay(x.etd!), kwDay(x.eta!)]).toEqual(["2026-12-30", "2027-01-15"]);
    expect(x.ok).toBe(true);
  });
  it("both changed: each as given, at the hour the file had", () => {
    const x = datesToSend(s, "2026-12-12", "2027-01-02");
    expect([x.etd, x.eta]).toEqual(["2026-12-12T06:00:00.000Z", "2027-01-02T06:00:00.000Z"]);
  });
  it("a party that sees the arrival field sends the day it shows, and the field moves with the sailing (run C15, N182)", () => {
    // (the supplier moved the sailing a day with its arrival field still reading 15 Sept, and Sila recorded 16 Sept)
    expect(kwDay(datesToSend(s, "2026-12-10", "2026-12-25", true).eta!)).toBe("2026-12-25");
    expect(movedArrival(s, "2026-12-10")).toBe("2026-12-26");
    expect(movedArrival(s, "2026-12-30")).toBe("2027-01-15");
    // (a sailing moved past the arrival the field shows, unchanged: not sendable until the arrival is set)
    expect(datesToSend(s, "2026-12-30", "2026-12-25", true).ok).toBe(false);
  });
});
