import { beforeAll, describe, expect, it } from "vitest";
import { landFilingLapse, onOrAfterFiling } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { overviewWords } from "@core/file-words";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The broker records MicroClear's number on Sila when it can, often a day or more after customs registered the
// declaration, and gives that registration day as it does (recordFiled's `on`, audit R3-2-006). Everything Sila counts
// from the filing counts from that day, never from the day it was recorded: a release customs gave on the registration
// day is on or after the filing, and a land declaration lapses 30 days after its registration (Customs Instruction
// 24/2026, item 2). Run 3, SIM-S1-202: SIM03 registered on 7 Jan, recorded on 8 Jan, shown and counted from 8 Jan.
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the filing counts from the day customs registered it, not the day it was recorded (SIM-S1-202)", () => {
  resetEnv(); setEnv({ fabricate: false });
  const st = seed("2026-10-01T09:00:00.000Z");
  const base = st.shipments.find((s) => s.mode === "land" && !s.cancelled) ?? st.shipments[0];
  // registered in the customs system on 1 October, recorded on Sila two days later
  const late = { ...base, mode: "land" as const, eta: "2099-01-01T08:00:00.000Z",
    declaration: { ...base.declaration, state: "filed" as const, tempNo: "TD-26-0000001", filedAt: "2026-10-03T08:00:00.000Z", registeredOn: "2026-10-01" } };

  it("a release on the registration day is on or after the filing", () => {
    expect(onOrAfterFiling(late, "2026-10-01T10:00:00.000Z")).toBe(true);
    expect(onOrAfterFiling(late, "2026-09-30T10:00:00.000Z")).toBe(false);
  });
  it("a land declaration lapses 30 days after its registration", () => {
    expect(landFilingLapse(late, "2026-10-05T09:00:00.000Z")?.slice(0, 10)).toBe("2026-10-31");
  });
  it("the file's declaration line says the registration day", () => {
    const w = overviewWords(st, late).declaration!;
    expect(w.en).toMatch(/^Filed 1 Oct 2026/);
    expect(w.en).not.toMatch(/3 Oct 2026/);
  });
  it("recorded without a day, the day it was recorded", () => {
    const { registeredOn: _, ...d } = late.declaration;
    expect(onOrAfterFiling({ ...late, declaration: d }, "2026-10-02T10:00:00.000Z")).toBe(false);
    expect(landFilingLapse({ ...late, declaration: d }, "2026-10-05T09:00:00.000Z")?.slice(0, 10)).toBe("2026-11-02");
  });
});
