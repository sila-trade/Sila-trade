import { beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { guideSteps } from "@core/file-page";
import { seed } from "@core/seed";
import { helpRole, stepHelp } from "@core/step-help";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The help inside a file (OD-69 with OD-24): each step, as the party reading it takes part in it, beside what happens in
// it; a party a step asks nothing of reads only what happens.

const AT = "2026-10-01T09:00:00.000Z";
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); });

describe("each party's part in each step", () => {
  it("every party on a file reads a part of its own in some step, both languages, never an em dash", () => {
    const st = seed(AT);
    let read = 0;
    for (const s of st.shipments) for (const org of [s.importer, s.exporter, s.broker, s.forwarder].filter((x): x is string => !!x)) {
      for (const step of guideSteps(st, s, org, Date.parse(AT))) {
        const h = stepHelp(st, s, step.key, org);
        if (!h) continue;
        read++;
        expect(h.en.trim() && h.ar.trim(), `${s.id} ${step.key} ${org}`).toBeTruthy();
        expect(`${h.en}${h.ar}`).not.toMatch(/—/);
      }
    }
    expect(read).toBeGreaterThan(50);
  });

  it("the parties by their role on the file; customs and an agency read only what happens", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.payment === "lc" && x.broker && x.exporter)!;
    expect(helpRole(st, s, s.importer)).toBe("importer");
    expect(helpRole(st, s, s.exporter)).toBe("seller");
    expect(helpRole(st, s, s.broker!)).toBe("broker");
    expect(helpRole(st, s, "kgac")).toBeUndefined();
    expect(stepHelp(st, s, "declaration", "kgac")).toBeUndefined();
    expect(stepHelp(st, s, "declaration", s.broker!)?.en).toMatch(/licensed broker/);
  });

  it("under a credit the bank examines the documents (UCP 600); under a collection it only presents them (URC 522)", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.payment === "lc")!;
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!.id;
    expect(stepHelp(st, s, "payment", bank)?.en).toMatch(/refused with each discrepancy \(UCP 600, article 16\)/);
    expect(stepHelp(st, s, "payment", s.exporter)?.en).toMatch(/last day the credit allows/);
    const c = { ...s, payment: "cad" as const };
    expect(stepHelp(st, c, "payment", bank)?.en).toMatch(/doesn't examine them \(URC 522\)/);
    expect(stepHelp(st, c, "payment", c.exporter)?.en).toMatch(/URC 522/);
    expect(stepHelp(st, c, "payment", c.importer)?.en).toMatch(/accept the bill of exchange/);
  });

  it("by road there is no delivery order: the declaration is filed before the truck reaches the post", () => {
    const st = seed(AT);
    const s = { ...st.shipments.find((x) => x.broker)!, mode: "land" as const };
    expect(stepHelp(st, s, "arrival", s.broker!)?.en).toMatch(/pre-clearance/);
    expect(stepHelp(st, s, "arrival", s.importer)).toBeUndefined();
  });
});
