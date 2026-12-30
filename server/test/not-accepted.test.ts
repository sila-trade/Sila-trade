import { beforeAll, describe, expect, it } from "vitest";
import { docOf, runChecks } from "@core/engine";
import { NOT_ACCEPTED } from "@core/home";
import { boot, fresh } from "./audit-r3-3/kit";

// A document customs here doesn't accept (home.ts NOT_ACCEPTED: the ATA carnet, audit 228 KCF-04) is said on the file with
// what takes its place, as a warning, and never refused: over every listed type and every seeded file, with it and
// without it.

beforeAll(() => { boot(); });

describe("a document customs doesn't accept", () => {
  it("names its source, and is warned of exactly where the file holds it", () => {
    for (const n of NOT_ACCEPTED) { expect(n.source.by.length).toBeGreaterThan(10); expect(n.source.at).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    let warned = 0;
    for (const { type } of NOT_ACCEPTED) {
      const st = fresh();
      for (const s of st.shipments) {
        const said = () => runChecks(st, s).filter((c) => c.key === "doc-accepted");
        expect(said().length, s.id).toBe(docOf(st, s, type) ? 1 : 0);
        const row = s.checklist.find((i) => i.doc);
        if (!row) continue;
        const id = `zz-${type}-${s.id}`;
        st.docs[id] = { ...structuredClone(st.docs[row.doc!]), id, type, number: "KW-0001" };
        s.checklist.push({ ...structuredClone(row), key: id, type, doc: id });
        const c = said();
        expect(c.length, s.id).toBe(1);
        expect(c[0].state).toBe("warn");
        warned++;
      }
    }
    expect(warned).toBeGreaterThan(0);
  });
});
