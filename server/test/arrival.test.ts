import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { planFor } from "@core/plan";
import { canClose, canRecordRelease } from "@core/policy";
import { viewFor } from "@core/view";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";


// What waits for the goods to arrive (the owner, 6 November): customs releases goods that are here, so the importer
// marks the release once they have arrived, confirming the day and, where it has it, the customs reference; and once
// they have arrived, the deal can't be called off on Sila: they are cleared, sent back or given up to customs under its
// rules, and the file stays open for that.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const step = (id: string, org: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org && !x.left)!;
  return planFor(s, { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, now,
    { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ now: () => now }); st = seed(AT); });

describe("marking the goods released", () => {
  const OPEN = "SF-26-0398", owner = { org: "dhow", person: "p-saud" }, broker = { org: "mirqab", person: "p-khalid" };
  const ahead = () => { file(OPEN).eta = new Date(now + 7 * DAY).toISOString(); };

  it("waits for the goods to arrive: the importer's step says when they arrive, and the mark is refused until then", () => {
    ahead();
    COMMANDS.approveDeclaration(st, broker, OPEN);
    expect(canRecordRelease(st, owner, file(OPEN))).toBe(false);
    // (approved, not filed: no filing number is demanded to mark the release, the owner on OD-08; the goods must be here)
    expect(() => COMMANDS.recordRelease(st, owner, OPEN)).toThrow(expect.objectContaining({ code: "not_arrived" }));
    // (the original health certificate the agency releases against, still to come from the supplier: it leads, the
    // supplier the one to write to; once it is on its way, the goods' arrival)
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "wait", title: "Waiting for Mumbai Spice Exports to send the original health certificate", primary: { kind: "message", org: "mumbai" } });
    COMMANDS.sendOriginals(st, { org: "mumbai", person: "p-priya" }, OPEN, "DHL", "1234567890");
    // (on its way by courier: the importer records it received first, OD-83)
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "do", primary: { kind: "billsIn" } });
    COMMANDS.receiveBills(st, owner, OPEN);
    // (the goods not here yet and the declaration not filed: both said, the filing its broker's)
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "wait", title: "Waiting for the goods to arrive" });
    expect(String(step(OPEN, "dhow").body)).toMatch(/^.+ approved the declaration on .+ and files it in the customs system\. The goods arrive on /);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    expect(() => COMMANDS.recordRelease(st, owner, OPEN)).toThrow(expect.objectContaining({ code: "not_arrived" }));
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "wait", title: "Waiting for the goods to arrive" });
    expect(String(step(OPEN, "dhow").body)).toMatch(/The goods arrive on .+\. Once they have and customs releases them, mark it\.$/);
    expect(String(step(OPEN, "dhow").body)).toMatch(/^.+ filed it in the customs system on .+, temporary declaration IM-2026-118204\. The goods arrive on /);
    // the day they arrive, the mark is the importer's step
    now += 7 * DAY;
    expect(canRecordRelease(st, owner, file(OPEN))).toBe(true);
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "do", primary: { kind: "released" } });
  });

  it("is marked with the day customs released them and its reference, where the importer has it", () => {
    COMMANDS.approveDeclaration(st, broker, OPEN);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    const today = new Date(now).toISOString().slice(0, 10), tomorrow = new Date(now + DAY).toISOString().slice(0, 10);
    expect(() => COMMANDS.recordRelease(st, owner, OPEN, { on: tomorrow })).toThrow(expect.objectContaining({ code: "future" }));
    expect(() => COMMANDS.recordRelease(st, owner, OPEN, { on: "2026-09-01" })).toThrow(expect.objectContaining({ code: "before_filing" }));
    expect(() => COMMANDS.recordRelease(st, owner, OPEN, { ref: "a b" })).toThrow(expect.objectContaining({ code: "bad_ref" }));
    COMMANDS.recordRelease(st, owner, OPEN, { on: today, ref: " rel-2026-5531 " });
    expect(file(OPEN).declaration.release).toMatchObject({ on: today, ref: "REL-2026-5531", org: "dhow", by: "p-saud" });
    expect(file(OPEN).events.at(-1)?.action.en).toBe("Marked released by customs, reference REL-2026-5531, not checked against MicroClear");
    // its finished line names the reference, for the importer and its broker alike (a release recorded: the importer
    // marked it, not customs; declared.ts releaseHead)
    expect(step(OPEN, "dhow")).toMatchObject({ tone: "done", title: "Release recorded" });
    expect(String(step(OPEN, "dhow").body)).toMatch(/^You marked it released on .+, customs reference REL-2026-5531, not checked against MicroClear\.$/);
    expect(String(step(OPEN, "mirqab").body)).toMatch(/ marked it released on .+, customs reference REL-2026-5531, not checked against MicroClear\.$/);
  });

  it("without a release reference it reads as before", () => {
    COMMANDS.approveDeclaration(st, broker, OPEN);
    COMMANDS.recordFiled(st, broker, OPEN, "IM-2026-118204");
    COMMANDS.recordRelease(st, owner, OPEN);
    expect(file(OPEN).declaration.release?.ref).toBeUndefined();
    expect(file(OPEN).events.at(-1)?.action.en).toBe("Marked released by customs, not checked against MicroClear");
    expect(String(step(OPEN, "dhow").body)).toMatch(/^You marked it released on [^,]+, not checked against MicroClear\.$/);
  });
});

describe("closing a file once the goods have arrived", () => {
  const imp = { org: "gulf", person: "p-fatima" };

  it("is the seller's while the goods are on their way, and the importer's once they are here (audit SCN-003)", () => {
    const id = "SF-26-0418"; // others have worked on it, its bill of lading is in: it arrives on 5 October
    const seller = { org: "jebel", person: "p-rashid" };
    // (on their way, the importer can't call it off: the seller ends it as it takes the goods elsewhere; OD-17)
    expect(canClose(st, file(id), imp)).toBe(false);
    expect(canClose(st, file(id), seller)).toBe(true);
    now = Date.parse("2026-10-06T09:00:00.000Z");
    // (here: the importer closes it, what becomes of the goods at the port is customs' and the broker's; the owner,
    // 9 December)
    expect(canClose(st, file(id), imp)).toBe(true);
    expect(canClose(st, file(id), seller)).toBe(false);
    COMMANDS.cancelShipment(st, imp, id, "Order cancelled by the supplier");
    expect(file(id).cancelled).toBeTruthy();
  });

  it("before arrival the seller ends it with its reason", () => {
    const id = "SF-26-0418";
    expect(() => COMMANDS.cancelShipment(st, imp, id, "Order cancelled by the supplier")).toThrow(expect.objectContaining({ code: "shipped" }));
    COMMANDS.cancelShipment(st, { org: "jebel", person: "p-rashid" }, id, "Sold to another buyer");
    expect(file(id).cancelled).toBeTruthy();
  });

  it("a file nobody else touched is still deleted after its arrival date: nothing on it reached anyone", () => {
    const id = "SF-26-0412"; // untouched; arrives on 20 October
    now = Date.parse("2026-10-21T09:00:00.000Z");
    expect(canClose(st, file(id), imp)).toBe(true);
  });
});
