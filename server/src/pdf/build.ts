import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import type { Pool } from "pg";
import { envFlags } from "@core/env";
import { ratesNow } from "@core/tariff";
import type { BankSet, State } from "@core/types";
import type { Config } from "../config";
import { readBlob } from "../core/blobs";
import { tariffPath } from "../core/env";
import type { Job, Setup } from "./worker";

// The PDFs Sila joins (a filing package, a bank set), made on a thread of their own (pdf/worker.ts): the thread every
// request is answered on stays free while one is made (audit SC-08). One at a time (routes/api.ts building); its
// heap capped. The documents' files go to it one by one as it asks, and each finished part comes back to be stored
// before it makes the next.

/** The worker's heap: the PDFs' own bytes are outside it, and in parts of at most 50 MB of files (pdf/kit.ts). */
const HEAP_MB = 192;
export type Kept = (bytes: Uint8Array, pages: number, part: number, parts: number) => Promise<void>;

export function pdfBuilder(pool: Pool, config: Pick<Config, "TARIFF_FILE" | "SEAL_KEY" | "SEAL_CERT" | "SEAL_PASSPHRASE" | "SEAL_NAME">) {
  let worker: Worker | undefined, jobs = 0;
  const running = new Map<number, { keep: Kept; ok: (pages: number) => void; fail: (e: Error) => void }>();
  const start = () => {
    // the bundle's own file beside the server's (dist/pdf-worker.js); from the source, through tsx (dev, tests)
    const fromSource = import.meta.url.endsWith(".ts");
    const file = fromSource ? fileURLToPath(new URL("./worker.ts", import.meta.url)) : fileURLToPath(new URL("./pdf-worker.js", import.meta.url));
    const setup: Setup = { env: envFlags() as Record<string, unknown>, tariff: tariffPath(config.TARIFF_FILE), rates: ratesNow(),
      seal: { SEAL_KEY: config.SEAL_KEY, SEAL_CERT: config.SEAL_CERT, SEAL_PASSPHRASE: config.SEAL_PASSPHRASE, SEAL_NAME: config.SEAL_NAME } };
    const w = new Worker(file, { workerData: setup, resourceLimits: { maxOldGenerationSizeMb: HEAP_MB }, ...(fromSource ? { execArgv: ["--import", "tsx"] } : {}) });
    w.on("message", async (m: { ask?: number; blob?: string; keep?: Uint8Array; pages?: number; part?: number; parts?: number; done?: number; failed?: number; error?: string }) => {
      if (m.ask !== undefined && m.blob !== undefined) {
        const f = await readBlob(pool, m.blob).catch(() => null);
        if (!f) { w.postMessage({ answer: m.ask, value: null }); return; }
        // (its own memory, handed over: a small file may sit inside a buffer Node shares)
        const own = f.bytes.byteOffset === 0 && f.bytes.byteLength === f.bytes.buffer.byteLength ? new Uint8Array(f.bytes.buffer) : new Uint8Array(f.bytes);
        w.postMessage({ answer: m.ask, value: { bytes: own, mime: f.mime } }, [own.buffer as ArrayBuffer]);
        return;
      }
      if (m.ask !== undefined && m.keep) {
        const job = [...running.values()][0];
        await job?.keep(m.keep, m.pages!, m.part!, m.parts!).catch((e) => job.fail(e as Error));
        w.postMessage({ answer: m.ask, value: true });
        return;
      }
      if (m.done !== undefined) { running.get(m.done)?.ok(m.pages!); running.delete(m.done); }
      if (m.failed !== undefined) { running.get(m.failed)?.fail(new Error(m.error)); running.delete(m.failed); }
    });
    // (a worker that stopped, past its memory or on a fault: what it was making fails, and the next starts afresh)
    const gone = (e: Error) => { for (const [id, j] of running) { j.fail(e); running.delete(id); } if (worker === w) worker = undefined; };
    w.on("error", gone);
    w.on("exit", (code) => gone(new Error(`the PDF thread stopped (${code})`)));
    w.unref();
    return w;
  };
  const run = (job: Omit<Extract<Job, { kind: "filing" }>, "id"> | Omit<Extract<Job, { kind: "set" }>, "id">, keep: Kept) => new Promise<number>((ok, fail) => {
    worker ??= start();
    const id = ++jobs;
    running.set(id, { keep, ok, fail });
    worker.postMessage({ ...job, id });
  });
  return {
    /** The file's filing package, as the broker holds the file (`st`), each part handed to `keep`; its pages. */
    filing: (st: State, file: string, publicUrl: string, keep: Kept) => run({ kind: "filing", st, file, publicUrl }, keep),
    /** A bank set, each part handed to `keep`; its pages. */
    set: (st: State, set: BankSet, publicUrl: string, keep: Kept) => run({ kind: "set", st, set, publicUrl }, keep),
    /** The thread stopped (the server closing). */
    close: async () => { await worker?.terminate(); worker = undefined; },
  };
}
