import { describe, expect, it } from "vitest";
import { benchmarksCheck, countryRiskCheck, diligenceCheck, keptUp, retentionCheck } from "../src/ops/status";

// Every background job's check on the platform's health page, for a job that hasn't run yet: a minute after the server
// starts it is starting, never behind (SIM-S3-006; FD-101, the due diligence check was the one left out), and once the
// server has been up past each job's own window it is behind. One table holds every job check that reads "never run".
const MINUTE = 60, WEEK = 7 * 86_400, now = Date.parse("2026-12-23T05:00:00Z");
const NEVER = {
  keptUp: (up: number) => keptUp(null, 60, up),
  countryRisk: (up: number) => countryRiskCheck({ asOf: "2026-12-01", source: { en: "FATF", ar: "FATF" } }, undefined, true, now, up).ok,
  benchmarks: (up: number) => benchmarksCheck({ priced: 0, none: 0, failing: 0, failing_since: null, oldest: null, tried: null, waiting: 5 }, now, up).ok,
  retention: (up: number) => retentionCheck(undefined, now, up).ok,
  diligence: (up: number) => diligenceCheck({ parties: 23, checked: 0, late: 0, last: null, failing: null }, now, up).ok,
};

describe("a job not run yet (FD-101, SIM-S3-006)", () => {
  for (const [job, ok] of Object.entries(NEVER)) {
    it(`${job}: starting a minute after a start, behind once the server has been up a week`, () => {
      expect(ok(MINUTE)).toBe(true);
      expect(ok(WEEK)).toBe(false);
    });
  }
});
