// Round-3 audit, agent 4 (order and concurrency, property 7; the abuse case "a document changed after it was
// accepted"): an act on a row's document names the version it was read on, so a stale screen, or an integration sending
// on an API key (docs/adr/0027), never acts on a newer version its sender hasn't read. returnItem holds the guard
// (actions.ts: "need(!seen || it.doc === seen)", SIM-S2-005), but only where the version is sent.
import { describe, expect, it } from "vitest";
import { parseArgs, type Caller } from "../src/core/execute";

const broker: Caller = { kind: "seat", userId: "u", sessionId: "s", ws: "broker", actor: { org: "mirqab", person: "p-khalid" } };
const importer: Caller = { kind: "seat", userId: "u", sessionId: "s", ws: "trade", actor: { org: "gulf", person: "p-fatima" } };
const parses = (name: string, args: unknown[], c: Caller) => { try { parseArgs(name, args, c); return true; } catch { return false; } };

describe("an act on a row's document names the version it was read on", () => {
  it("returning a document for correction without the version read is refused", () => {
    expect(parses("returnItem", ["SF-26-0418", "INV", { en: "Wrong price", ar: "سعر خاطئ" }], broker)).toBe(false);
  });
  // (open: shareAsk shares the row's document as it is sent, with no version to read yet; R3-4-005, needs the screen)
  it.fails("sharing a document asked for without the version read is refused", () => {
    expect(parses("shareAsk", ["SF-26-0418", "ASK-1", ["mirqab"]], importer)).toBe(false);
  });
});

describe("the dates a party changes name the dates it read", () => {
  it("changing the dates without the dates read is refused", () => {
    expect(parses("updateDates", ["SF-26-0418", "2026-10-02T00:00:00.000Z", "2026-10-09T00:00:00.000Z"], importer)).toBe(false);
  });
});
