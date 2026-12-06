import { beforeAll, describe, expect, it } from "vitest";
import { lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Kuwait customs' own HS search over Sila's tariff (scripts/tariff/kgac-search.py; Sila's research of 5 December 2026,
// T11): the lines it shows that Sila lacked are added with its duty, and the lines it splits are kept and marked.

describe("Kuwait customs' own HS search", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

  it("adds the lines customs shows that Sila lacked, with its duty and the agencies of the line beside them", () => {
    expect(lineOf("870129000001")).toMatchObject({ rate: 5, desc: { en: "Semi-knocked-down (SKD) tractors", ar: "جرارات شبه مفككه (SKD)" } });
    expect(lineOf("210112110002")!.agencies).toEqual(lineOf("210112110000")!.agencies);
    expect(lineOf("210112110004")!.desc.en).toContain("8 g per 100 ml or more");
    expect(lineOf("840120100001")!.desc.en).toContain("centrifuges");
    // chapter 98's special regimes: embassies, personal effects, express consignments
    expect(lineOf("980200100001")).toMatchObject({ rate: 0, heading: { en: "Goods for embassies, consulates and international organisations" } });
    expect(lineOf("980300000002")!.rate).toBe(5);
  });

  it("keeps a line customs splits into others, marked, for the files that cite it", () => {
    expect(lineOf("870129000000")!.unlisted).toBe("2026-10");
    expect(lineOf("210112110000")!.unlisted).toBe("2026-10");
    expect(lineOf("870129000001")!.unlisted).toBeUndefined();
    // a line customs' page didn't reach is not marked: the capture stops where a page stops
    expect(lineOf("210112900000")!.unlisted).toBeUndefined();
  });
});
