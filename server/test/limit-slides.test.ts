import { describe, expect, it } from "vitest";
import { freeAt, slidCount } from "../src/auth/ratelimit";

// A sliding limit's time to try again (audit 228 KDR-10), held over every count it can stand at: at the minute said,
// one more is within the limit, and a minute before it was not. Counted as the server counts, the window the time falls
// in taking this window's count as the one before.

/** The count at `t`, nothing more counted after `at`'s window held `own` and the window before `before`. */
const countAt = (own: number, before: number, t: number, start: number, w: number) =>
  t < start + w ? slidCount(own, before, t, start, w) : t < start + 2 * w ? slidCount(0, own, t, start + w, w) : 0;

describe("a sliding limit's time to try again", () => {
  it("is the first minute one more is taken, for every count, limit and moment", () => {
    for (const w of [900_000, 3_600_000]) for (const max of [1, 2, 3, 5, 10, 60]) for (let own = 0; own <= max + 3; own++)
      for (let before = 0; before <= max + 3; before++) for (let k = 0; k < 15; k++) {
        const start = 0, at = Math.floor((k * w) / 15);
        // (only a refusal is told a time: one more is past the limit at `at`)
        if (countAt(own, before, at, start, w) + 1 <= max) continue;
        const t = freeAt(max, own, before, at, start, w, true);
        expect(t % 60_000).toBe(0);
        expect(countAt(own, before, t, start, w) + 1).toBeLessThanOrEqual(max);
        if (t - 60_000 > at) expect(countAt(own, before, t - 60_000, start, w) + 1).toBeGreaterThan(max);
      }
  });
});
