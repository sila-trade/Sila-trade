import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ACTS } from "@core/workflow/acts";

// What practice keeps from each party, held against every notice and e-mail Sila sends about a file
// (spec/messages.json, which every walk is checked against): the window spec's "never" (spec/windows.json,
// ROLLOUT-PLAN.md Phase 3). Written from the rules, not from what Sila sends: a new message to a part that may not read
// it fails here before any walk runs.

type Never = { family: string; match: string; parts: string[]; why: string };
const spec = JSON.parse(fs.readFileSync(new URL("./spec/windows.json", import.meta.url), "utf8")) as { never: Never[]; acts: { act: string; by: string[] }[] };
const rows = (JSON.parse(fs.readFileSync(new URL("./spec/messages.json", import.meta.url), "utf8")) as { rows: { en: string; to: string[] }[] }).rows;

describe("the window spec: what each party never reads", () => {
  for (const n of spec.never) it(`${n.family}: never to the ${n.parts.join(", the ")}`, () => {
    const re = new RegExp(n.match, "i");
    const wrong = rows.filter((r) => re.test(r.en)).flatMap((r) => r.to.filter((t) => n.parts.includes(t)).map((t) => `"${r.en}" goes to the ${t}`));
    expect(wrong, n.why).toEqual([]);
  });
  // (every act of the table has its part by practice, and the spec names no act the table doesn't have: the walks hold
  // each act open to the part named here, at every step)
  it("gives every act of the table the part practice gives it", () => {
    const ids = new Set(spec.acts.map((a) => a.act));
    expect(ACTS.map((a) => a.id).filter((id) => !ids.has(id))).toEqual([]);
    expect([...ids].filter((id) => !ACTS.some((a) => a.id === id))).toEqual([]);
  });
  it("names every act once", () => {
    const ids = spec.acts.map((a) => a.act);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
  });
});
