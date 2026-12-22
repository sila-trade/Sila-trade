import { afterEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { roundDay } from "../src/ops/round";

// The daily round is keyed by the rules' day: on a test platform whose clock was moved on (POST /api/test/clock), the
// round run then is that day's, not a replay of the real day's (audit t8-15: "reminded 0" after the clock moved; final
// audit FB-08). Where nothing moved it, the rules' clock is the real one.
afterEach(() => { resetEnv(); setEnv({ fabricate: false }); });
describe("the round's day", () => {
  it("is Kuwait's day by the rules' clock", () => {
    setEnv({ now: () => Date.parse("2027-01-14T21:30:00Z") });
    // (00:30 on 15 January in Kuwait, UTC+3)
    expect(roundDay()).toBe("2027-01-15");
    setEnv({ now: () => Date.now() + 40 * 86_400_000 });
    expect(roundDay()).not.toBe(new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10));
  });
});
