import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every act a lead offers is taken from the lead itself or from a page that carries its control. The lead's own kinds
// (plan.ts Action) each need their handler in the lead (next-step.tsx): a kind without one is a button that does nothing.
// Run C25: the seller's lead asked for paper originals by a link to a card with no control for it; the act is a kind of
// its own now (toPaper), signed from the lead as a surrender is.
describe("the lead's actions", () => {
  const web = path.join(__dirname, "../../web/src");
  const plan = fs.readFileSync(path.join(web, "lib/sila/plan.ts"), "utf8");
  const lead = fs.readFileSync(path.join(web, "components/sila/next-step.tsx"), "utf8");
  const union = plan.slice(plan.indexOf("export type Action ="), plan.indexOf(";\n", plan.indexOf("export type Action =")) + 1);
  const kinds = [...union.matchAll(/kind: "(\w+)"/g)].map((m) => m[1]);
  it("lists its kinds", () => expect(kinds).toContain("toPaper"));
  it("handles every kind the lead can offer", () => {
    const missing = kinds.filter((k) => !new RegExp(`kind === "${k}"`).test(lead));
    expect(missing).toEqual([]);
  });
});
