import { describe, expect, it } from "vitest";
import { EVENTS } from "@core/workflow/events";

// The simulation (SIM-S1-002): Sila's reviewer sent a brokerage's papers back; the e-mail "Verification not approved"
// linked to /broker/team/, the team page, where neither the reviewer's reason nor the papers to replace are. A refused
// company corrects its papers: the notice opens its papers page, in whichever workspace it works.

describe("a company Sila refused to verify", () => {
  for (const ws of ["trade", "broker"] as const)
    for (const profile of ["importer", "exporter", undefined])
      it(`is linked to its papers (${ws}, ${profile ?? "no profile"})`, () => {
        const [n] = EVENTS["verification.decided"]({} as never, { org: "x", approve: false, profile, reason: { en: "a copy of the CR", ar: "نسخة من السجل التجاري" } });
        const href = typeof n.href === "function" ? n.href(ws) : n.href;
        expect(href).toBe(`/${ws}/papers/`);
      });
});
