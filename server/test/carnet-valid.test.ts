import { beforeAll, describe, expect, it } from "vitest";
import { runChecks } from "@core/engine";
import { boot, fresh } from "./audit-r3-3/kit";

// A TIR carnet that runs out before the goods are due is said, as a warning, and never held: its term is its holder's and
// its association's (audit 228 KCF-05). Over every seeded file with a due day, the carnet's last day before, on and after it.

beforeAll(() => { boot(); });

const DAY = 86_400_000;
const day = (t: number) => new Date(t).toISOString().slice(0, 10);

describe("a TIR carnet's term", () => {
  it("is warned of exactly when it ends before the goods are due", () => {
    let seen = 0;
    for (const shift of [-3, 0, 3]) {
      const st = fresh();
      for (const s of st.shipments) {
        const row = s.checklist.find((i) => i.doc);
        if (!s.eta || !row) continue;
        const id = `zz-tir-${s.id}`, until = day(Date.parse(s.eta.slice(0, 10)) + shift * DAY);
        st.docs[id] = { ...structuredClone(st.docs[row.doc!]), id, type: "TIR", number: "XK 12345678", validUntil: until };
        s.checklist.push({ ...structuredClone(row), key: id, type: "TIR", doc: id });
        const c = runChecks(st, s).filter((x) => x.key === "carnet-valid");
        expect(c.length, `${s.id} ${shift}`).toBe(shift < 0 ? 1 : 0);
        if (c.length) expect(c[0].state).toBe("warn");
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
