import { describe, expect, it } from "vitest";
import { companyNow, forCompany, Turns } from "../src/ops/turns";

// Work one engine does a piece at a time, shared between companies (ops/turns.ts; audit run 2 t8-03): a company's piece
// waits only behind its own company's, and behind at most one piece of each other company. Held over every order in
// which three companies' pieces come and the running piece ends, not one example.

/** every sequence of `n` picks from `of` */
const sequences = <T>(of: T[], n: number): T[][] => (n ? sequences(of, n - 1).flatMap((s) => of.map((x) => [...s, x])) : [[]]);
const settle = () => new Promise((ok) => setImmediate(ok));

describe("pieces of work in turns between companies", () => {
  it("a company's piece waits behind at most one piece of each other company, and its own go in the order they came", async () => {
    const bad: string[] = [];
    // (a company's piece comes, or the running piece ends)
    for (const events of sequences(["a", "b", "c", "end"], 7)) {
      const turns = new Turns(), ends: (() => void)[] = [], started: { c: string; n: number }[] = [], came: Record<string, number> = {};
      const waitingSince = new Map<string, number>();
      for (const e of events) {
        if (e === "end") { ends.shift()?.(); await settle(); continue; }
        const n = (came[e] = (came[e] ?? 0) + 1), id = `${e}${n}`;
        waitingSince.set(id, started.length);
        void turns.run(e, () => { started.push({ c: e, n }); return new Promise<void>((ok) => ends.push(ok)); });
        await settle();
      }
      // every piece still waiting goes, as the running ones end
      while (ends.length) { ends.shift()!(); await settle(); }
      const seq = `${events.join(" ")}: ${started.map((x) => `${x.c}${x.n}`).join(" ")}`;
      if (started.length !== Object.values(came).reduce((a, n) => a + n, 0)) bad.push(`${seq} (not all went)`);
      for (const [i, x] of started.entries()) {
        // (its own, in the order they came)
        if (started.filter((y, j) => j < i && y.c === x.c).length !== x.n - 1) bad.push(`${seq} (${x.c}${x.n} out of its order)`);
        // (from when it was next of its company's, no other company went twice before it)
        const own = started.findLastIndex((y, j) => j < i && y.c === x.c), from = Math.max(waitingSince.get(`${x.c}${x.n}`)!, own + 1);
        const meanwhile = started.slice(from, i).map((y) => y.c);
        if (new Set(meanwhile).size !== meanwhile.length) bad.push(`${seq} (${x.c}${x.n} waited behind another company twice)`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("the company whose work runs is known to the engine it asks, and no other's", async () => {
    const seen: string[] = [];
    await Promise.all(["a", "b", "c"].map((c) => forCompany(c, async () => { await settle(); seen.push(`${c}:${companyNow()}`); })));
    expect(seen.every((x) => x.split(":")[0] === x.split(":")[1])).toBe(true);
    expect(companyNow()).toBe("");
  });
});
