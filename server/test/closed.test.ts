import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { closedAt, stage } from "@core/engine";
import { resetEnv } from "@core/env";
import { canAddDocument, isLive, releaseTargets } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file is finished once the goods are released, collected and the empty container is back: it closes and goes to
// the archive, kept as it is. Nothing more is added to it, not even a message about it; the documents stay to read.

const AT = "2026-10-01T09:00:00.000Z";
const DONE = "SF-26-0361"; // released last week, collected, the container returned
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const file = (id = DONE) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("a finished file is closed and archived", () => {
  it("closes once the container is back, dated by that last step", () => {
    const s = file();
    expect(stage(s)).toBe("closed");
    expect(isLive(s)).toBe(false);
    expect(closedAt(s)).toBe(s.port!.returnedAt);
    // the step before: collected, the container still out, the file still released and open
    s.port = { ...s.port, returnedAt: undefined };
    expect(stage(s)).toBe("released");
    expect(isLive(s)).toBe(true);
  });

  it("takes nothing more: no document, no release, no message about it", () => {
    const s = file();
    expect(canAddDocument(s, imp)).toBe(false);
    expect(releaseTargets(st, imp, s)).toEqual([]);
    expect(() => COMMANDS.addDocument(st, imp, DONE, "OTHER", { name: "x.pdf", size: 10 }, { number: "X-1" })).toThrow(/closed and archived/);
    expect(() => COMMANDS.sendMessage(st, imp, broker.org, { en: "About this one", ar: "About this one" }, DONE)).toThrow(/closed and archived/);
    // a message in general, between the same companies, still goes
    COMMANDS.sendMessage(st, imp, broker.org, { en: "Next month's shipments", ar: "Next month's shipments" });
    expect(st.messages.at(-1)?.shipment).toBeUndefined();
  });
});
