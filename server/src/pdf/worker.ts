import { parentPort, workerData } from "node:worker_threads";
import { setEnv } from "@core/env";
import { setRates } from "@core/tariff";
import type { BankSet, State } from "@core/types";
import { installServerEnv, loadTariffFile } from "../core/env";
import { bankSetPdf } from "./bank-set";
import { filingPdf } from "./filing";
import { sealFrom } from "./seal";

// The server's thread for the PDFs it joins (audit SC-08): a filing package or a bank set, made here, off the thread
// every request is answered on. It reads the rules as the server does (its settings, the tariff, the rates in use, set
// again from the server's), asks the server for each document's file as it comes to it, and hands each finished part
// back to be stored before it makes the next (pdf/build.ts).

export type Job = { id: number; kind: "filing"; st: State; file: string; publicUrl: string } | { id: number; kind: "set"; st: State; set: BankSet; publicUrl: string };
export type Setup = { env: Record<string, unknown>; tariff: string; rates: { kwd: Record<string, number>; asOf?: { date: string; source: string } }; seal: { SEAL_KEY?: string; SEAL_CERT?: string; SEAL_PASSPHRASE?: string; SEAL_NAME: string } };

const port = parentPort!;
const setup = workerData as Setup;
installServerEnv();
setEnv(setup.env);
loadTariffFile(setup.tariff);
setRates(setup.rates.kwd, setup.rates.asOf);
const seal = sealFrom(setup.seal);

let asked = 0;
const answers = new Map<number, (v: unknown) => void>();
/** A question to the server, and its answer. */
const ask = <T>(q: Record<string, unknown>, transfer: ArrayBuffer[] = []) => new Promise<T>((ok) => { const id = ++asked; answers.set(id, ok as (v: unknown) => void); port.postMessage({ ask: id, ...q }, transfer); });
const bytes = async (sha256: string) => { const r = await ask<{ bytes: Uint8Array; mime: string } | null>({ blob: sha256 }); return r ? { bytes: Buffer.from(r.bytes.buffer, r.bytes.byteOffset, r.bytes.byteLength), mime: r.mime } : null; };
/** A finished part, its bytes handed over (transferred, not copied): stored before the next part is made. */
const keep = async (b: Uint8Array, pages: number, part: number, parts: number) => {
  const own = b.byteOffset === 0 && b.byteLength === b.buffer.byteLength ? b : b.slice();
  await ask({ keep: own, pages, part, parts }, [own.buffer as ArrayBuffer]);
};

port.on("message", (m: { answer?: number; value?: unknown } & Partial<Job>) => {
  if (m.answer !== undefined) { answers.get(m.answer)?.(m.value); answers.delete(m.answer); return; }
  void (async (job: Job) => {
    try {
      const made = job.kind === "filing"
        ? await (async () => { const s = job.st.shipments.find((x) => x.id === job.file)!; return filingPdf(job.st, s, job.st.orgs[s.broker!], bytes, job.publicUrl, seal, undefined, keep); })()
        : await bankSetPdf(job.st, job.set, bytes, job.publicUrl, seal, undefined, keep);
      port.postMessage({ done: job.id, pages: made.pages });
    } catch (e) {
      port.postMessage({ failed: job.id, error: (e as Error).message });
    }
  })(m as Job);
});
