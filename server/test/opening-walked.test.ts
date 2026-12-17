import fs from "node:fs";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { TYPED } from "../src/core/registry";

// Every way a file may be opened is walked (docs/build/ROLLOUT-PLAN.md 1.6; docs/build/CONSOLIDATION.md on the Russian
// branch, RC-B: a new way of running a file never reached the walks). Each field of the opening, as the server takes it,
// names where journeys.test.ts sets it; a field with no walk choice fails here, until the walks take it or it is listed
// as waiting, a list that may only fall. And who opens the file is walked: the importer, its broker for a client on
// Sila, its broker for a client off Sila.

const WALKS = fs.readFileSync(new URL("./journeys.test.ts", import.meta.url), "utf8");

/** Each opening field: a piece of journeys.test.ts that sets it (a dimension, a turn, the opening itself). */
const WALKED: Record<string, RegExp> = {
  mode: /mode: "sea"/, country: /country: "CN"/, from: /from: "AE"/, place: /\bplace\b/, locode: /locode: "/, post: /post: "shuwaikh"/,
  etd: /etd: iso\(/, eta: /eta: iso\(/, exporter: /exporter: "ningbo"/, forwarder: /o\.forwarder = "wafra"/, broker: /o\.broker = "mirqab"/, currency: /currency: "USD"/,
  incoterm: /incoterm: "/, termsCode: /termsCode/, lines: /lines: /, codes: /codes: /, value: /value: /, share: /share: setup\.share/,
  transportRef: /transportRef/, payment: /payment: "lc"/, collection: /collection: "dp"/, billKind: /billKind: "ebl"/, telex: /o\.telex = true/, bulk: /o\.bulk = true/,
  multimodal: /o\.multimodal = true/, credit: /o\.credit = id/, financing: /o\.financing = /, importer: /importer: "gulf"/, awaitingBroker: /o\.awaitingBroker = /,
  autoRelease: /autoRelease: true/, asked: /asked: st\.rules/, clearance: /o\.clearance = /,
};
/** Opening fields no walk sets yet: each is the matrix's to take (ROLLOUT-PLAN.md Phase 4). The list only falls. */
// (the goods' name and kind as given, where no tariff line names them; an invoice's number given at opening; a free zone
// the opening states, its supplier not registered in one; further suppliers named as the file opens)
const WAITING = ["category", "freeZone", "goods", "invoice", "others"];

describe("every way of opening a file is walked", () => {
  const shape = ((TYPED.createShipment.args as unknown as z.ZodTuple)._def.items[0] as z.ZodObject<z.ZodRawShape>).shape;
  it("each opening field has a walk choice, or waits on the list", () => {
    const fields = Object.keys(shape);
    expect(fields.filter((f) => !WALKED[f] && !WAITING.includes(f))).toEqual([]);
    expect(Object.keys(WALKED).filter((f) => !fields.includes(f))).toEqual([]);
    expect(Object.entries(WALKED).filter(([, re]) => !re.test(WALKS)).map(([f]) => f)).toEqual([]);
    // (a field the walks took leaves the list)
    expect(WAITING.filter((f) => !fields.includes(f) || WALKED[f])).toEqual([]);
  });
  it("the importer opens, and its broker opens for a client on Sila and for one off it", () => {
    for (const way of ['"opens"', '"alone"']) expect(WALKS).toContain(`setup.broker === ${way}`);
    expect(WALKS).toMatch(/broker: \[[^\]]*"opens", "alone"\]/);
  });
});
