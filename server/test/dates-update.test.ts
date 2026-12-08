import { describe, expect, it } from "vitest";
import { kwDay } from "../../web/src/lib/format";
import { datesToSend } from "@core/arrival";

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
});
