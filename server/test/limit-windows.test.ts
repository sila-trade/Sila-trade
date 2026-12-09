import { describe, expect, it } from "vitest";
import { windowStart } from "../src/auth/ratelimit";

// A limit counted "a day" is a day in Kuwait, the one a company is told to try again in (audit CR11-011): 23:30 on
// 6 December and 01:30 on 7 December in Kuwait fell in one window, reset at 03:00 Kuwait time.

const kw = (iso: string) => Date.parse(`${iso}+03:00`);

describe("rate-limit windows", () => {
  it("a day's window starts at midnight in Kuwait", () => {
    const day = 86_400;
    expect([kw("2026-12-06T23:30:00"), kw("2026-12-07T01:30:00"), kw("2026-12-07T05:30:00"), kw("2026-12-07T23:59:00")].map((t) => windowStart(day, t)))
      .toEqual(["2026-12-05T21:00:00.000Z", "2026-12-06T21:00:00.000Z", "2026-12-06T21:00:00.000Z", "2026-12-06T21:00:00.000Z"]);
  });
  it("an hour's window is the clock's hour, as before", () => {
    expect(windowStart(3600, kw("2026-12-07T01:30:00"))).toBe("2026-12-06T22:00:00.000Z");
  });
});
