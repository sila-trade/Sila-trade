import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { HttpError } from "../src/core/execute";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { drainJobs, inWorker, queueJob } from "../src/ops/jobs";
import { firstToGo } from "../src/reader/engine";
import { regulationFrom } from "../src/regulation/watch";
import { freshDb } from "./db";
import { worker } from "./worker";

// Audit t2-01, t4-01 (scale plan 6): the heavy work a request asks for runs in the worker, never in the web process.
// The web queues it in the outbox and answers 202 while it waits; the browser asks again with the same request id and
// gets what the worker made. A job refused ends at once with its refusal; one that keeps failing is set aside, and asked
// for again later, queued anew. And the OCR's children are the first the kernel ends when memory runs out.

let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const quiet = { info: () => {}, warn: () => {} };
const config = { ...loadConfig(), LOG_LEVEL: "silent" as const, REGULATION_WATCH: "on" as const, PDF_WAIT_MS: 300 };
let reads = 0;
const regulation = regulationFrom(config, async (url) => { reads++; return { status: 200, body: Buffer.from("<html><body>circulars</body></html>"), type: "text/html", url }; })!;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // (the web role alone: no worker beside it until the test starts one)
  app = await buildApp(config, pool, undefined, null, null, null, regulation);
});
afterAll(async () => { await app.close(); await close(); });

async function seat(email: string, person: string) {
  const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ($1, $1, now()) returning id", [email])).rows[0].id;
  await pool.query("update people set user_id = $1 where id = $2", [user, person]);
  const s = await createSession(pool, user, { mfaDone: true, person });
  const cookie = `sila_session=${s.token}`;
  const csrf = (await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json().csrf as string;
  return (method: "GET" | "POST", url: string, request: string) =>
    app.inject({ method, url, ...(method === "POST" ? { payload: {} } : {}), headers: { cookie, "x-sila-csrf": csrf, "x-sila-request": request } });
}
const until = async <T>(f: () => Promise<T>, ok: (x: T) => boolean) => { let x = await f(); for (let i = 0; i < 200 && !ok(x); i++) { await new Promise((r) => setTimeout(r, 100)); x = await f(); } return x; };

describe("heavy work in the worker (audit t2-01)", () => {
  it("the web queues the work and answers 202; the worker does it; the same request asked again gets what it made", async () => {
    const mariam = await seat("mariam@jobs.example", "p-mariam"), khalid = await seat("khalid@jobs.example", "p-khalid");
    // no worker: nothing heavy runs in the request
    const reg = await mariam("POST", "/api/regulation/check", "req-regulation-1");
    expect(reg.statusCode).toBe(202);
    expect(reg.json()).toEqual({ working: true });
    const rec = await khalid("GET", "/api/files/SF-26-0412/record", "req-record-1");
    expect(rec.statusCode).toBe(202);
    expect(reads, "no source read by the web").toBe(0);
    expect((await pool.query("select count(*)::int as n from outbox where kind = 'job' and status = 'pending'")).rows[0].n).toBe(2);
    // the same request again waits on the same job, never a second
    expect((await mariam("POST", "/api/regulation/check", "req-regulation-1")).statusCode).toBe(202);
    expect((await pool.query("select count(*)::int as n from outbox where kind = 'job'")).rows[0].n).toBe(2);

    const jobs = worker(pool, { config, regulation });
    try {
      const done = await until(() => mariam("POST", "/api/regulation/check", "req-regulation-1"), (r) => r.statusCode !== 202);
      expect(done.statusCode).toBe(200);
      expect(done.json()).toMatchObject({ on: true, sources: expect.any(Array) });
      expect(reads, "the sources read by the worker").toBeGreaterThan(0);
      const pdf = await until(() => khalid("GET", "/api/files/SF-26-0412/record", "req-record-1"), (r) => r.statusCode !== 202);
      expect(pdf.statusCode).toBe(200);
      expect(pdf.headers["content-type"]).toBe("application/pdf");
      expect(pdf.rawPayload.subarray(0, 5).toString()).toBe("%PDF-");
      // (kept only for its download: the sweep takes it an hour on)
      expect((await pool.query("select created_by from blobs where sha256 = $1", [pdf.headers["x-sila-sha256"]])).rows[0]).toEqual({ created_by: "record" });
      // a new click is a new request: read anew
      const before = reads;
      const again = await until(() => mariam("POST", "/api/regulation/check", "req-regulation-2"), (r) => r.statusCode !== 202);
      expect(again.statusCode).toBe(200);
      expect(reads).toBeGreaterThan(before);
    } finally { await jobs.stop(); }
  }, 60_000);

  it("a refusal ends the job at once and is answered; a fault is tried again, set aside, and asked for anew a minute on", async () => {
    let runs = 0;
    const run = async (job: { job: string }) => { runs++; if (job.job === "set") throw new HttpError(413, "too_large", "too large"); throw new Error("the thread stopped"); };
    await queueJob(pool, "unit:refused", { job: "set" });
    // (two at once: one job)
    await Promise.all([queueJob(pool, "unit:fault", { job: "package" }), queueJob(pool, "unit:fault", { job: "package" })]);
    expect((await pool.query("select count(*)::int as n from outbox where ref = 'unit:fault'")).rows[0].n).toBe(1);
    await drainJobs(pool, run, quiet);
    await expect(inWorker(pool, "unit:refused", { job: "set" }, () => {}, 0)).rejects.toMatchObject({ status: 413, code: "too_large" });
    // the fault: tried again after its wait, then set aside after three tries
    for (let i = 0; i < 3; i++) { await pool.query("update outbox set next_at = now() where ref = 'unit:fault'"); await drainJobs(pool, run, quiet); }
    expect(runs).toBe(4);
    await expect(inWorker(pool, "unit:fault", { job: "package" }, () => {}, 0)).rejects.toMatchObject({ status: 500, code: "not_made" });
    // a minute on, the same key asks anew
    await pool.query("update outbox set sent_at = now() - interval '2 minutes' where ref = 'unit:fault'");
    let woken = 0;
    expect(await inWorker(pool, "unit:fault", { job: "package" }, () => { woken++; }, 0)).toEqual({ done: false });
    expect(woken).toBe(1);
    expect((await pool.query("select count(*)::int as n from outbox where ref = 'unit:fault' and status = 'pending'")).rows[0].n).toBe(1);
  });
});

describe("the OCR's children (audit t2-01 cause 2)", () => {
  it("are the first the kernel ends when memory runs out, never the server", async () => {
    if (process.platform !== "linux") return;
    const child = execFile("sleep", ["5"]);
    try {
      await firstToGo(child.pid);
      expect((await fs.readFile(`/proc/${child.pid}/oom_score_adj`, "utf8")).trim()).toBe("1000");
      expect((await fs.readFile("/proc/self/oom_score_adj", "utf8")).trim()).not.toBe("1000");
    } finally { child.kill("SIGKILL"); }
  });
});
