import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { carries, lookupKey } from "@core/lookup";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Corrections (the owner, 24 December 2026; audit round 3, property 11): a record another body's decision stands on,
// recorded wrong, is put right by whoever recorded it, with its reason kept in the history.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const f = (id: string) => st.shipments.find((s) => s.id === id)!;
const licensed = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left && !!p.licence)!.id });
const person = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const refusal = (fn: () => unknown) => { try { fn(); return undefined; } catch (e) { return (e as { code?: string }).code ?? (e as Error).message; } };
const said = (id: string) => f(id).events.at(-1)!.action.en;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("the filing number", () => {
  it("the brokerage corrects a number it mistyped, with its reason in the history", () => {
    expect(f("SF-26-0377").declaration.state).toBe("filed");
    const was = f("SF-26-0377").declaration.tempNo!;
    expect(refusal(() => COMMANDS.correctFiling(st, licensed("mirqab"), "SF-26-0377", "TD-26-0884781", ""))).toBe("no_reason");
    COMMANDS.correctFiling(st, licensed("mirqab"), "SF-26-0377", "TD-26-0884781", "One digit mistyped");
    expect(f("SF-26-0377").declaration.tempNo).toBe("TD-26-0884781");
    expect(said("SF-26-0377")).toContain(was);
    expect(said("SF-26-0377")).toContain("One digit mistyped");
    expect(f("SF-26-0377").corrections?.at(-1)).toMatchObject({ what: "filing", from: was, to: "TD-26-0884781" });
  });
  it("a number keyed onto the wrong file is corrected there, and the file it belongs to records it", () => {
    const x = f("SF-26-0361"), real = x.declaration.tempNo!;
    x.declaration = { ...x.declaration, state: "approved" };
    delete x.declaration.tempNo; delete x.declaration.filedAt;
    COMMANDS.approveDeclaration(st, licensed("mirqab"), "SF-26-0398");
    COMMANDS.recordFiled(st, licensed("mirqab"), "SF-26-0398", real);
    expect(refusal(() => COMMANDS.recordFiled(st, licensed("mirqab"), "SF-26-0361", real))).toBe("number_used");
    COMMANDS.correctFiling(st, licensed("mirqab"), "SF-26-0398", "TD-26-0900001", "Keyed onto the wrong file");
    expect(refusal(() => COMMANDS.recordFiled(st, licensed("mirqab"), "SF-26-0361", real))).toBeUndefined();
    expect(carries(st, f("SF-26-0361"), lookupKey(real))).toBe(true);
    expect(carries(st, f("SF-26-0398"), lookupKey(real))).toBe(false);
  });
  it("never by another company, nor to a number another live file carries", () => {
    expect(refusal(() => COMMANDS.correctFiling(st, person("gulf"), "SF-26-0377", "TD-26-0884781", "x"))).toBe("not_yours");
    const other = st.shipments.find((s) => s.id !== "SF-26-0377" && !s.cancelled && !!s.declaration.tempNo)!.declaration.tempNo!;
    expect(refusal(() => COMMANDS.correctFiling(st, licensed("mirqab"), "SF-26-0377", other, "x"))).toBe("number_used");
  });
});

describe("customs' release", () => {
  it("the company that recorded it corrects its reference, or takes it off, recorded by mistake", () => {
    COMMANDS.recordRelease(st, person("gulf"), "SF-26-0377", { ref: "REL-26-1243" });
    COMMANDS.correctRelease(st, person("gulf"), "SF-26-0377", { ref: "REL-26-1234" }, "Reference mistyped");
    expect(f("SF-26-0377").declaration.release?.ref).toBe("REL-26-1234");
    expect(refusal(() => COMMANDS.correctRelease(st, licensed("mirqab"), "SF-26-0377", { off: true }, "x"))).toBe("not_yours");
    COMMANDS.correctRelease(st, person("gulf"), "SF-26-0377", { off: true }, "Marked on the wrong file");
    expect(f("SF-26-0377").declaration.release).toBeUndefined();
    expect(said("SF-26-0377")).toContain("Marked on the wrong file");
  });
});

describe("a cancellation", () => {
  it("the company that cancelled a file by mistake restores it, its open requests with it", () => {
    const s = st.shipments.find((x) => !x.cancelled && !x.declaration.tempNo && st.requests.some((r) => r.shipment === x.id && r.state === "open"))!;
    const open = st.requests.filter((r) => r.shipment === s.id && r.state === "open").map((r) => r.id);
    COMMANDS.cancelShipment(st, person(s.importer), s.id, "Cancelled by mistake");
    expect(f(s.id).cancelled).toBeDefined();
    expect(refusal(() => COMMANDS.restoreCancelled(st, person(s.exporter), s.id, "x"))).toBe("not_yours");
    COMMANDS.restoreCancelled(st, person(s.importer), s.id, "The wrong file was cancelled");
    expect(f(s.id).cancelled).toBeUndefined();
    expect(st.requests.filter((r) => open.includes(r.id)).every((r) => r.state === "open")).toBe(true);
  });
});

describe("the originals, the advance and the port", () => {
  it("the company that sent the originals corrects the tracking number", () => {
    // (a seeded file whose seller sent its originals by courier)
    const s = st.shipments.find((x) => !x.cancelled && !!x.exporter)!;
    s.originalsSent = { by: person(s.exporter).person, at: AT, courier: "DHL", ref: "DHL-1234567809" };
    const by = st.people[s.originalsSent!.by].org;
    COMMANDS.correctCourier(st, person(by), s.id, "DHL", "DHL-1234567890", "Tracking number mistyped");
    expect(f(s.id).originalsSent?.ref).toBe("DHL-1234567890");
    expect(refusal(() => COMMANDS.correctCourier(st, person(s.importer), s.id, "DHL", "DHL-0000000001", "x"))).toBe("not_yours");
  });
  it("the seller takes back a confirmation of the advance given in error, before the goods ship", () => {
    // (a seeded file paid in advance, not yet shipped, its seller's confirmation given)
    const s = st.shipments.find((x) => !x.cancelled && x.payment === "advance" && !x.checklist.some((i) => ["BL", "AWB", "CMR"].includes(i.type) && !!i.doc))!;
    expect(s, "a seeded file paid in advance and not shipped").toBeDefined();
    s.advanceReceived = { on: AT, at: AT, by: person(s.exporter).person };
    expect(refusal(() => COMMANDS.withdrawAdvance(st, person(s.importer), s.id, "x"))).toBe("not_now");
    COMMANDS.withdrawAdvance(st, person(s.exporter), s.id, "The transfer was another buyer's");
    expect(f(s.id).advanceReceived).toBeUndefined();
  });
  it("the carrier discharging at another port after loading: the importer records it before the declaration", () => {
    const s = st.shipments.find((x) => !x.cancelled && x.mode === "sea" && x.post === "shuwaikh" && !["filed", "audited", "released"].includes(x.declaration.state)
      && x.checklist.some((i) => i.type === "BL" && !!i.doc))!;
    expect(s, "a seeded sea file shipped and not declared").toBeDefined();
    COMMANDS.changeDischarge(st, person(s.importer), s.id, "shuaiba", "The line omits Shuwaikh and discharges at Shuaiba");
    expect(f(s.id).post).toBe("shuaiba");
    expect(refusal(() => COMMANDS.changeDischarge(st, person(s.importer), s.id, "airport", "x"))).toBe("post_mode");
  });
});
