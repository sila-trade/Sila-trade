import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { HttpError } from "../src/core/execute";
import { drainJobs } from "../src/ops/jobs";
import { scanOnce, type ReaderCtx } from "../src/reader/reader";
import type { PdfText } from "../src/reader/text";
import { freshDb } from "./db";

// The OCR shared fairly (audit 228 KRD-17): the worker takes the first waiting job of every sender before anyone's
// next one, a file is scanned once whatever it is read as and whoever asks, and a sender's scanned pages stop at the
// day's limit. Held over every order of asks below, not one example.

let pool: Pool, close: () => Promise<void>;
const quiet = { info: () => {}, warn: () => {} };
beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close(); });

/** every sequence of `n` picks from `of` */
const sequences = <T>(of: T[], n: number): T[][] => (n ? sequences(of, n - 1).flatMap((s) => of.map((x) => [...s, x])) : [[]]);

describe("the worker's queue between senders", () => {
  it("takes each sender's waiting jobs by turn, the first of all before anyone's second", async () => {
    const bad: string[] = [];
    for (const order of sequences(["a", "b", "c", null], 4)) {
      await pool.query("delete from outbox where kind = 'job'");
      for (const [i, by] of order.entries()) await pool.query("insert into outbox (kind, ref, payload) values ('job', $1, $2)", [`t${i}`, { job: "read", ...(by ? { by } : {}) }]);
      const taken: string[] = [];
      await drainJobs(pool, async (job) => { taken.push(String(job.by ?? "-")); }, quiet, order.length);
      // (the turn each job taken had among its sender's; a job no one sent is its own sender's first)
      const turns: number[] = [], seen: Record<string, number> = {};
      for (const s of taken) { seen[s] = (seen[s] ?? 0) + 1; turns.push(s === "-" ? 1 : seen[s]); }
      if (taken.length !== order.length || turns.some((t, i) => i && t < turns[i - 1])) bad.push(`${order.map((x) => x ?? "-").join("")}: ${taken.join("")}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("a file's OCR", () => {
  const reader: ReaderCtx = { engine: "rules", id: "rules@queue", bar: 0.98, min: 50, checkBelow: 0.9, pagesPerDay: 5 };
  const text = (sha: string): PdfText => ({ pages: 1, lines: [], text: sha });
  it("is scanned once per file, and a sender's pages stop at the day's limit", async () => {
    const bad: string[] = [];
    // (asks of two senders for three files of 2, 3 and 4 pages, in every order)
    const PAGES: Record<string, number> = { f2: 2, f3: 3, f4: 4 };
    for (const asks of sequences(["a:f2", "a:f3", "a:f4", "b:f3", "b:f4"], 3)) {
      await pool.query("delete from scans");
      const ran = new Set<string>(), used: Record<string, number> = {};
      for (const ask of asks) {
        const [by, sha] = ask.split(":");
        const kept = ran.has(sha), over = !kept && (used[by] ?? 0) + PAGES[sha] > reader.pagesPerDay!;
        let refused = false, runs = 0;
        try {
          const t = await scanOnce(pool, reader, sha, by)(PAGES[sha], async () => { runs++; return text(sha); });
          if (t?.text !== sha) bad.push(`${asks}: ${ask} read another file`);
        } catch (e) { refused = e instanceof HttpError && e.status === 429; if (!refused) throw e; }
        if (refused !== over) bad.push(`${asks}: ${ask} ${refused ? "refused" : "read"}`);
        if (runs !== (kept || over ? 0 : 1)) bad.push(`${asks}: ${ask} scanned ${runs} times`);
        if (!kept && !over) { ran.add(sha); used[by] = (used[by] ?? 0) + PAGES[sha]; }
      }
    }
    expect(bad).toEqual([]);
  });
});
