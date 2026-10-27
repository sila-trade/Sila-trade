import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The last step on Sila: the broker files the approved declaration in MicroClear and records the number MicroClear
// gave it. Anyone at the file's brokerage may record it, once, and only after the licensed broker's approval; what
// customs decides on it stays in MicroClear.

const AT = "2026-10-01T09:00:00.000Z";
const OPEN = "SF-26-0398"; // prepared, waiting for the licensed broker's approval
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const file = () => st.shipments.find((s) => s.id === OPEN)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("recording the filing in MicroClear", () => {
  it("waits for the licensed broker's approval", () => {
    expect(() => COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204")).toThrow(/approves the declaration first/);
  });

  it("is the file's broker's to record, with a number as MicroClear shows it", () => {
    COMMANDS.approveDeclaration(st, broker, OPEN);
    expect(() => COMMANDS.recordFiled(st, imp, OPEN, "IM-2026-118204")).toThrow(/Only the file's broker/);
    expect(() => COMMANDS.recordFiled(st, broker, OPEN, "  ")).toThrow(/temporary declaration number/);
  });

  it("records the number once; the file reads filed, still declared", () => {
    COMMANDS.approveDeclaration(st, broker, OPEN);
    COMMANDS.recordFiled(st, broker, OPEN, " im-2026-118204 ");
    const d = file().declaration;
    expect(d.state).toBe("filed");
    expect(d.tempNo).toBe("IM-2026-118204");
    expect(d.filedAt).toBeDefined();
    expect(stage(file())).toBe("declared");
    expect(file().events.at(-1)?.action.en).toBe("Filed in the customs system · temporary declaration IM-2026-118204");
    expect(() => COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-999999")).toThrow(/already recorded/);
  });

  it("after the filing, the broker may record what MicroClear shows: the examination and the release", () => {
    // (what follows the filing: a later stage, off in the MVP)
    setEnv({ afterFiling: true });
    expect(() => COMMANDS.recordAfterFiling(st, broker, OPEN, "release", { ref: "REL-2026-1" })).toThrow(/once the declaration is filed/);
    COMMANDS.approveDeclaration(st, broker, OPEN);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(() => COMMANDS.recordAfterFiling(st, imp, OPEN, "release", { ref: "REL-2026-1" })).toThrow(/Customs or the file's broker/);
    expect(() => COMMANDS.recordAfterFiling(st, broker, OPEN, "examination", { result: "differs" })).toThrow(/what differed/);
    COMMANDS.recordAfterFiling(st, broker, OPEN, "examination", { result: "differs", note: "12 cartons more than declared" });
    COMMANDS.recordAfterFiling(st, broker, OPEN, "release", { ref: "rel-2026-1" });
    const d = file().declaration;
    expect(d.examination).toMatchObject({ result: "differs", note: "12 cartons more than declared", org: "mirqab" });
    expect(d.release).toMatchObject({ ref: "REL-2026-1", org: "mirqab" });
    // the decision stays customs': the file stays filed, and the history says who recorded what
    expect(d.state).toBe("filed");
    expect(file().events.at(-1)?.action.en).toBe("Released by customs · REL-2026-1");
  });
});
