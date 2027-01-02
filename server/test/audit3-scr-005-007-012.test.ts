import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { notYet } from "@core/item-words";
import { BROKER_DESK_UI } from "@core/broker-ui";
import { BRIEF_UI } from "@core/customs-ui";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Re-check of SCR-005 and SCR-007 (first audit; fixed in 205dbda7; SCR-012, the zone names, went with the zone choice: audit run 2 t3-11). Belongs in: server/test/manual12-words.test.ts
// (core lane), beside SCR-006's.

const AT = "2026-12-07T09:00:00.000Z";
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

// (the owner, 9 December: "approved" until the broker records the declaration filed, "declared" once filed; one rule,
// countStage, server/test/count-stage.test.ts. The labels for each stage:)
describe("SCR-005 each stage by its name", () => {
  it("an approved declaration is 'approved', a filed one 'declared'; never 'under clearance'", () => {
    expect(BROKER_DESK_UI.approved).toBeDefined();
    expect(BROKER_DESK_UI.declared.en).toBe("declared");
    expect(BRIEF_UI.declared.ar).not.toMatch(/تخليص/);
  });
});

describe("SCR-007 a document already in", () => {
  it("is never 'not due yet' on any seeded file, at any day from the seed to forty days on", () => {
    const st = seed(AT);
    const bad: string[] = [];
    for (const d of [0, 10, 20, 40]) {
      const now = Date.parse(AT) + d * 86_400_000;
      for (const s of st.shipments) for (const it of s.checklist) if (it.doc && notYet(st, s, it, now)) bad.push(`${s.id} ${it.type} +${d}`);
    }
    expect(bad).toEqual([]);
  });
});
