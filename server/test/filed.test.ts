import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { awaitingRelease, stage } from "@core/engine";
import { planFor } from "@core/plan";
import { canRecordRelease } from "@core/policy";
import { viewFor } from "@core/view";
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

  it("refuses a number already recorded on another live file, however typed: the customs system gives each its own (audit DAT-05)", () => {
    const mine = st.shipments.find((x) => x.id !== OPEN && x.importer === "gulf")!;
    const theirs = st.shipments.find((x) => x.importer !== "gulf" && x.broker !== "mirqab")!;
    mine.declaration = { ...mine.declaration, state: "filed", tempNo: "IM-2026-118204" };
    COMMANDS.approveDeclaration(st, broker, OPEN);
    // the same importer's file is named
    expect(() => COMMANDS.recordFiled(st, broker, OPEN, "im/2026/118204")).toThrow(`Declaration IM/2026/118204 is already recorded on file ${mine.id}: check the number the customs system gave`);
    // another importer's, with another broker, is not
    mine.declaration = { ...mine.declaration, tempNo: undefined };
    theirs.declaration = { ...theirs.declaration, state: "filed", tempNo: "IM-2026-118204" };
    expect(() => COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204")).toThrow("Declaration IM-2026-118204 is already recorded on another file: check the number the customs system gave");
    // a cancelled file's number doesn't count
    theirs.cancelled = { at: AT, by: "p-hamad", reason: { en: "Order cancelled", ar: "أُلغي الطلب" } };
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(file().declaration.tempNo).toBe("IM-2026-118204");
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
    expect(file().events.at(-1)?.action.en).toBe("Marked released by customs · REL-2026-1, not checked against MicroClear");
  });
});

// Once its broker filed the declaration in the customs system and recorded the number it gave, the file waits for
// customs' release: the importer marks it with one button, its goods and its file to close, and the file stays on both
// desks until then (the owner, 6 November); never before the filing, as Sila records the release customs gives (the
// owner, 5 December; audit PRC-01).
describe("marking the goods released", () => {
  // (this file's importer)
  const owner = { org: "dhow", person: "p-saud" };
  const approved = () => COMMANDS.approveDeclaration(st, broker, OPEN);
  const filed = () => { approved(); COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204"); };

  it("is open to the importer alone, once the declaration is approved: no filing number demanded (the owner, OD-08)", () => {
    expect(canRecordRelease(st, owner, file())).toBe(false);
    expect(() => COMMANDS.recordRelease(st, owner, OPEN)).toThrow(expect.objectContaining({ code: "not_now" }));
    approved();
    // (approved, its filing not recorded on Sila: the importer may mark customs' release all the same, the owner on OD-08;
    // its step still waits for the filing first)
    expect(awaitingRelease(file())).toBe(false);
    expect(canRecordRelease(st, owner, file())).toBe(true);
    expect(canRecordRelease(st, { org: "ningbo", person: "p-chen" }, file())).toBe(false);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(() => COMMANDS.recordRelease(st, broker, OPEN)).toThrow(expect.objectContaining({ code: "not_now" }));
    expect(awaitingRelease(file())).toBe(true);
    expect(canRecordRelease(st, owner, file())).toBe(true);
    expect(canRecordRelease(st, broker, file())).toBe(false);
  });

  it("the importer marks it once; the broker is told, and the file closes on it", () => {
    filed();
    COMMANDS.recordRelease(st, owner, OPEN);
    const d = file().declaration;
    expect(d.release).toMatchObject({ org: "dhow", by: "p-saud" });
    expect(d.state).toBe("filed");
    expect(awaitingRelease(file())).toBe(false);
    expect(file().events.at(-1)?.action.en).toBe("Marked released by customs, not checked against MicroClear");
    expect(st.notices.some((n) => n.org === "mirqab" && /marked the goods released by customs · /.test(n.title.en) && n.title.en.endsWith(OPEN))).toBe(true);
    expect(canRecordRelease(st, owner, file())).toBe(false);
    expect(() => COMMANDS.recordRelease(st, owner, OPEN)).toThrow(expect.objectContaining({ code: "not_now" }));
  });

  it("the importer waits for the filing, then marks it; the broker's step is to file it and record its number", () => {
    const step = (org: string) => {
      const v = viewFor(st, org), s = v.shipments.find((x) => x.id === OPEN)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
      return planFor(s, { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
    };
    approved();
    // (the importer waits: here on its supplier's original certificate, then on the broker's filing; never the mark yet)
    expect(step("dhow").tone).toBe("wait");
    expect(step("dhow").primary?.kind).not.toBe("released");
    COMMANDS.sendOriginals(st, { org: "mumbai", person: "p-priya" }, OPEN, "DHL", "1234567890");
    // (the original certificate on its way by courier: the importer records it received first, OD-83)
    expect(step("dhow")).toMatchObject({ tone: "do", primary: { kind: "billsIn" } });
    COMMANDS.receiveBills(st, { org: "dhow", person: Object.values(st.people).find((p) => p.org === "dhow" && !p.left)!.id }, OPEN);
    expect(step("dhow")).toMatchObject({ tone: "wait", title: "Waiting for Al-Mirqab Brokerage to file the declaration", body: "Next for you: mark the goods released" });
    expect(step("mirqab")).toMatchObject({ tone: "do", title: "File the declaration in the customs system" });
    expect(step("mirqab").body).toMatch(/then record the number it gives\. .+ marks the goods released once customs releases them\.$/);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(step("dhow")).toMatchObject({ tone: "do", title: "Mark the goods released once customs releases them", primary: { kind: "released", label: "Mark as released" } });
    expect(step("mirqab")).toMatchObject({ tone: "done", title: "Filed in the customs system" });
    expect(step("mirqab").primary?.kind).not.toBe("released");
    COMMANDS.recordRelease(st, owner, OPEN);
    // (marked by the importer, not customs: a release recorded, its line names who; declared.ts releaseHead)
    expect(step("mirqab")).toMatchObject({ tone: "done", title: "Release recorded" });
    expect(step("dhow")).toMatchObject({ tone: "done", title: "Release recorded" });
  });

  it("is recorded straight after the approval, with no filing number recorded (the owner, OD-08; PRC-01 undone)", () => {
    approved();
    COMMANDS.recordRelease(st, owner, OPEN);
    expect(file().declaration.state).toBe("approved");
    expect(file().declaration.release).toMatchObject({ org: "dhow", by: "p-saud" });
  });
});
