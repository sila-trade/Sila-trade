import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { HttpError } from "../src/core/execute";
import { drainJobs } from "../src/ops/jobs";
import { scanOnce, type ReaderCtx } from "../src/reader/reader";
import type { PdfText } from "../src/reader/text";
import { freshDb } from "./db";

// The OCR shared fairly (audit 228 KRD-17; between companies, audit run 2 t8-03): the worker takes what someone asked
// for before what is made ahead, the first waiting job of every company before anyone's next one, never a company's job
// while another of its jobs in the same lane runs, and a document read never waits for a PDF being made; a file is
// scanned once whatever it is read as and whoever asks, and a sender's scanned pages stop at the day's limit. Held over
// every order of asks below, not one example.

let pool: Pool, close: () => Promise<void>;
const quiet = { info: () => {}, warn: () => {} };
beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close(); });

/** every sequence of `n` picks from `of` */
const sequences = <T>(of: T[], n: number): T[][] => (n ? sequences(of, n - 1).flatMap((s) => of.map((x) => [...s, x])) : [[]]);

describe("the worker's queue between companies", () => {
  // (a job asked for now by a company's person, or made ahead for the company, with no one waiting on it)
  type J = { org: string; by?: string };
  const JOBS: Record<string, J> = { a: { org: "a", by: "user:a1" }, A: { org: "a" }, b: { org: "b", by: "user:b1" }, c: { org: "c", by: "user:c1" } };
  it("takes what someone asked for before what is made ahead, and each company's waiting jobs by turn, the first of all before anyone's second", async () => {
    const bad: string[] = [];
    for (const order of sequences(Object.keys(JOBS), 4)) {
      await pool.query("delete from outbox where kind = 'job'");
      for (const [i, k] of order.entries()) await pool.query("insert into outbox (kind, ref, payload) values ('job', $1, $2)", [`t${i}`, { job: k === "A" ? "package" : "read", ...JOBS[k] }]);
      const taken: J[] = [];
      await drainJobs(pool, async (job) => { taken.push({ org: String(job.org), ...(job.by ? { by: String(job.by) } : {}) }); }, quiet, order.length);
      // (the turn each job taken had among its company's, asked and made ahead apart)
      const turns: number[] = [], seen: Record<string, number> = {};
      for (const j of taken) { const k = `${j.org}|${!j.by}`; seen[k] = (seen[k] ?? 0) + 1; turns.push(seen[k]); }
      const asked = taken.findLastIndex((j) => !!j.by), ahead = taken.findIndex((j) => !j.by), split = ahead < 0 ? taken.length : ahead;
      const parts = [turns.slice(0, split), turns.slice(split)];
      if (taken.length !== order.length || (ahead >= 0 && asked > ahead) || parts.some((t) => t.some((x, i) => i && x < t[i - 1]))) bad.push(`${order.join("")}: ${taken.map((j) => (j.by ? j.org : j.org.toUpperCase())).join("")}`);
    }
    expect(bad).toEqual([]);
  });

  it("never takes a job of a company while one of its jobs in the same lane runs, and reads a company's document while its PDF is made", async () => {
    const bad: string[] = [];
    // (a company's job running in one lane, with jobs of it and of another company waiting in both)
    for (const running of [["a", "package"], ["a", "read"]] as const) {
      await pool.query("delete from outbox where kind = 'job'");
      await pool.query("insert into outbox (kind, ref, payload, status, attempts, next_at) values ('job', 'run', $1, 'working', 1, now() + interval '1 minute')", [{ job: running[1], org: running[0], by: "user:a1" }]);
      for (const [i, [org, job]] of [["a", "read"], ["a", "set"], ["b", "set"], ["b", "read"]].entries())
        await pool.query("insert into outbox (kind, ref, payload) values ('job', $1, $2)", [`w${i}`, { job, org, by: `user:${org}1` }]);
      for (const lane of ["read", "make"] as const) {
        const taken: string[] = [];
        await drainJobs(pool, async (job) => { taken.push(`${String(job.org)}:${String(job.job)}`); }, quiet, 1, () => false, lane);
        const same = (running[1] === "read") === (lane === "read");
        // (in the running job's lane, the other company's; in the other lane, the running company's own comes first)
        const want = same ? `b:${lane === "read" ? "read" : "set"}` : `a:${lane === "read" ? "read" : "set"}`;
        if (taken.join() !== want) bad.push(`${running.join(" ")} running, lane ${lane}: took ${taken.join() || "nothing"}, not ${want}`);
      }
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
