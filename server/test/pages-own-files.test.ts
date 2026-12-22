import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A page of platform-wide work (ops/pages.ts: the start's recheck, a tariff version, a ban, its lift or withdrawal, a
// change of the document rules) reaches its own files only. The server loads beside a page the files that share a
// paper's number with it, to read; a page that changed one of those failed ("shipments:SF-26-13307 was loaded to read
// only, and the command changed it"), six times, and the job stopped there: the ban never reached the files after it
// (final audit FB-12, a ban at 500 files). Those files are reached by their own page.

const AT = "2026-10-01T09:00:00.000Z";
const SYS = { org: "sila", person: "p-mariam" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a page of work reaches its own files only (FB-12)", () => {
  const live = () => st.shipments.filter((s) => !s.cancelled && s.checks?.length);
  it("the recheck and the tariff change only the page's files", () => {
    const [mine, other] = live();
    expect(other).toBeDefined();
    // (a file outside the page whose checks the rules would write again)
    other.checks = [];
    COMMANDS.recheckFiles(st, SYS, [mine.id]);
    expect(other.checks).toEqual([]);
    COMMANDS.retariffFiles(st, SYS, [mine.id]);
    expect(other.checks).toEqual([]);
    // (and with no page, as the core runs it, every file)
    COMMANDS.recheckFiles(st, SYS);
    expect(other.checks.length).toBeGreaterThan(0);
  });
  it("a ban's reach tells only the page's files", () => {
    const s = st.shipments.find((x) => !x.cancelled && x.lines?.length)!;
    const hs = s.lines![0].hs.slice(0, 4), country = s.origin.country;
    const others = st.shipments.filter((x) => x.id !== s.id);
    const ids = COMMANDS.publishBan(st, SYS, { body: "pafn", ref: "FB-12-TEST", issued: "2026-09-30", product: { en: "test", ar: "اختبار" }, hazard: { en: "test", ar: "اختبار" }, hs: [hs], countries: [country] }) as string[];
    const before = JSON.stringify(others.map((x) => x.events.length));
    const n = st.notices.length;
    COMMANDS.measureReaches(st, SYS, ["no-such-file"], ids);
    expect(JSON.stringify(others.map((x) => x.events.length))).toBe(before);
    expect(st.notices.length).toBe(n);
  });
});
