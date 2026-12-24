// Round-3 audit, agent 4: the second press, the colleague at once and the stale screen (audit-r3-4/again.ts), over the
// walks of the turns, share 2 of 8 (or AUDIT4_WALKS).
import { expect, it } from "vitest";
import { found, install, probes } from "./audit-r3-4/again";

install();
(globalThis as { journeys?: string }).journeys = process.env.AUDIT4_WALKS ?? "turns:2/8";
await import("./journeys.test");

it("again: the probes ran", () => expect(Object.keys(probes).length).toBeGreaterThan(0));
it("the bank's advice sent again as it was is no new advice", () => expect([...found.advice]).toEqual([]));
it("customs asking again for what it asked is no second request", () => expect([...found.asks]).toEqual([]));
it("a bank set made again with the same documents is no second set", () => expect([...found.setTwice]).toEqual([]));
it("a bank set is made of exactly the documents its maker picked, or refused", () => expect([...found.setExact]).toEqual([]));
