// Round-3 audit, agent 1 (Flow), property 6: the act table itself, before any walk. Each act of the case plan
// (workflow/acts.ts ACTS) must finish by an event the file records (trace.ts recorded), and must have the rule that says
// who may take it (workflow/act-rules.ts ACT_RULES). An act whose events Sila never records never finishes; an act
// with no rule opens a lead nobody can follow.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ACTS } from "@core/workflow/acts";
import { ACT_RULES } from "@core/workflow/act-rules";
import { recorded } from "@core/workflow/trace";
import { DOC } from "@core/catalog";

const TYPES = Object.keys(DOC);
const events = (a: (typeof ACTS)[number]) => [
  ...a.done.split("|").map((e) => ["done", e] as const),
  ...(a.due ?? []).flatMap((e) => e.split("|").map((x) => ["due", x] as const)),
  ...(a.entry ?? []).flatMap((e) => e.split("|").map((x) => ["entry", x] as const)),
  ...(a.exit ?? []).flatMap((e) => e.split("|").map((x) => ["exit", x] as const)),
];

// (an event is one observe can bring where trace.ts writes it: a literal it adds, or a family it builds, a document's
// arrival `in:<type>`, a request `asked:...`, a further supplier's deal `deal:...@<org>`, a bank's act `bank:<kind>`)
const trace = fs.readFileSync(new URL("../../../web/src/lib/sila/workflow/trace.ts", import.meta.url), "utf8");
const emitted = (e: string) => trace.includes(`"${e}"`) || /^(in|asked|deal|bank):/.test(e) && recorded(e, TYPES) || ["loaded", "arrived", "maturing", "matured"].includes(e);

describe("I6.1 every act finishes by an event Sila records", () => {
  it("each act's done, due, entry and exit events are ones observe brings", () => {
    const bad = ACTS.flatMap((a) => events(a).filter(([, e]) => !emitted(e)).map(([k, e]) => `${a.id} ${k} ${e}`));
    expect(bad).toEqual([]);
  });
});

describe("I6.2 every act has the rule that says who may take it", () => {
  it("each act of ACTS has its ACT_RULES entry", () => {
    expect(ACTS.map((a) => a.id).filter((id) => !(id in ACT_RULES))).toEqual([]);
  });
  it("each ACT_RULES entry is an act of the table", () => {
    expect(Object.keys(ACT_RULES).filter((id) => !ACTS.some((a) => a.id === id))).toEqual([]);
  });
});
