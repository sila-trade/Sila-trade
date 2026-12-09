import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { stage } from "@core/engine";
import { stageName } from "@core/catalog";
import { canClose, goodsHere } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file whose goods weren't cleared (audit SCN-003; the owner, 9 December 2026): Sila isn't customs' system and records
// nothing of what becomes of the goods, but the file must end. Before the declaration, the importer closes it whether
// the goods arrived or not ("he can just close the file directly"). After it, the file's broker or its importer closes
// it while customs hasn't released the goods; filed and closed, it reads "Closed, not cleared by customs".

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const as = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

describe("closing a file whose goods weren't cleared", () => {
  it("before the declaration: the importer closes it, the goods arrived", () => {
    const s = file("SF-26-0398");
    expect(goodsHere(st, s)).toBe(true);
    expect(s.declaration.state).toBe("draft");
    expect(canClose(st, s, as(s.importer))).toBe(true);
    COMMANDS.cancelShipment(st, as(s.importer), s.id, "Goods banned on arrival");
    expect(file(s.id).cancelled?.reason.en).toBe("Goods banned on arrival");
    expect(stageName(file(s.id), stage(file(s.id))).en).toBe("Cancelled");
  });

  it("after the filing: the file's broker closes it, and it reads as not cleared by customs", () => {
    const s = file("SF-26-0353");
    expect(s.declaration.state).toBe("filed");
    expect(canClose(st, s, as(s.broker!))).toBe(true);
    COMMANDS.cancelShipment(st, as(s.broker!), s.id, "Customs refused the goods");
    const f = file(s.id);
    expect(f.cancelled).toBeTruthy();
    expect(f.events.at(-1)!.action.en).toBe("File closed, not cleared by customs: Customs refused the goods");
    expect(f.events.at(-1)!.action.ar).toContain("ولم تُفرج الجمارك عن البضاعة");
    expect(stageName(f, stage(f))).toEqual({ en: "Closed, not cleared by customs", ar: "أُغلق، ولم تُفرج عنه الجمارك" });
  });

  it("after the filing: the importer closes it too; no one else does, and never once released", () => {
    const s = file("SF-26-0377");
    expect(canClose(st, s, as(s.exporter))).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, as(s.exporter), s.id, "Not ours")).toThrow();
    COMMANDS.recordRelease(st, as(s.importer), s.id, { ref: "REL-26-1" });
    expect(canClose(st, file(s.id), as(s.importer))).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, as(s.importer), s.id, "Too late")).toThrow(expect.objectContaining({ code: "released" }));
    const t = file("SF-26-0361");
    COMMANDS.cancelShipment(st, as(t.importer), t.id, "Abandoned to customs");
    expect(stageName(file(t.id), stage(file(t.id))).en).toBe("Closed, not cleared by customs");
  });
});
