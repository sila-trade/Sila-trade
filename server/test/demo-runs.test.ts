import { describe, expect, it } from "vitest";
import { ACTS } from "@core/workflow/acts";

// Fixes from the by-hand runs on Test with the demo account (the owner, 10 December), each held here.

describe("sending the documents on is the declaration's, not the broker's appointment (run 1, R1-12)", () => {
  it("documents.sendOn sits in the declaration step", () => {
    // (in the "papers" step, the delivery order coming in reopened the finished step "The customs broker": the importer and
    // its broker read it "17 Dec 2026 · By you" with the appointment's words, for sending the delivery order to customs)
    const act = ACTS.find((x) => x.id === "documents.sendOn");
    expect(act?.stage).toBe("declaration");
  });
});
