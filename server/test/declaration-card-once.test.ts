import { describe, expect, it } from "vitest";
import { declarationCard } from "@core/own-cards";
import { declarationOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// Run C7 (14 December): the importer's declaration card read "Filed in the customs system · Filed by the licensed broker
// in the customs system". Who files it is said until it is filed; then the state says it, once.
describe("the declaration card says who files it until it is filed", () => {
  it("before filing it says the licensed broker files it; filed, only its state", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => !declarationOf(x).filedAt)!;
    expect(declarationCard(st, s).by?.en).toBe("Filed by the licensed broker in the customs system");
    s.declaration = { ...(s.declaration ?? {}), filedAt: "2026-10-02T09:00:00.000Z" } as never;
    expect(declarationOf(s).filedAt).toBeTruthy();
    expect(declarationCard(st, s).by).toBeUndefined();
  });
});
