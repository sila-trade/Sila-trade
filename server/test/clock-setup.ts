// The core tests' clock: one fixed instant, never the machine's day. A rule's result that reads "today" (a note's day,
// a deadline, a year) is then the same on every run, whatever day it falls on: run 53044728999 failed only because it
// ran after midnight on 31 December in Kuwait. The clock still moves while a test runs (a wait, a duration); each test
// starts again at the same instant, and a test that sets its own clock keeps it. A database file keeps the machine's
// clock, which Postgres reads too (the lanes' one rule, scripts/lanes.mjs).
import { readFileSync } from "node:fs";
import { beforeEach, expect, vi } from "vitest";
import { usesDatabase } from "../scripts/lanes.mjs";

/** a Tuesday, a Kuwaiti working day with no holiday near it */
export const CORE_NOW = Date.parse("2026-12-29T09:00:00.000Z");

const file = expect.getState().testPath;
if (!file) throw new Error("clock-setup: the test file is not known, so its lane is not either");
if (!usesDatabase(readFileSync(file, "utf8"))) {
  const pin = () => { vi.useFakeTimers({ toFake: ["Date"], now: CORE_NOW, shouldAdvanceTime: true }); };
  pin();
  beforeEach(pin);
}
