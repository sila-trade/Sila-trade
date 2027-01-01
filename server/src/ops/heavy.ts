import { createHash } from "node:crypto";
import type { Pool } from "pg";
import { declarationOf, packageDue } from "@core/engine";
import { reportIdOf } from "@core/filing";
import { OPERATOR } from "@core/gov";
import type { DocType, State } from "@core/types";
import type { Config } from "../config";
import { blobBytes, storeBlob } from "../core/blobs";
import { execute, HttpError, systemCaller } from "../core/execute";
import { projection, type Viewer } from "../core/projection";
import type { Bus, Change } from "../http/bus";
import { Gate } from "../http/kept";
import { changeOf } from "../http/refresh";
import { pdfBuilder } from "../pdf/build";
import { recordPdf } from "../pdf/record";
import { sealFrom } from "../pdf/seal";
import { forForm, type ReaderCtx } from "../reader/reader";
import { readDeclarationNo } from "../reader/rules";
import { checkSources, type RegulationCtx } from "../regulation/watch";
import { refreshLists, screenDue, type ScreeningCtx } from "../screening/screening";
import { queueJob, type Job, type Log } from "./jobs";

// The worker's heavy work, as the web queues it (ops/jobs.ts; audit t2-01, t4-01): the PDFs Sila joins (a bank set, a
// filing package) on their own capped thread (pdf/build.ts), a file's record, a file read for the sender's form or a
// filed declaration's number (OCR for a scan: reader/engine.ts), sanctions screening and the regulation watcher read
// now. Each was made inside the request before; what each makes is what the request answered then.

const ADMIN: Viewer = { kind: "seat", ws: "admin", org: OPERATOR, person: "system" };
/** the most a PDF Sila joins may come to from its documents' files (more is refused: download them one by one) */
const JOIN_BYTES = 150 * 1024 * 1024;
/** a record kept for its download: blobs made by "record" go an hour on (core/blobs.ts sweepBlobs) */
export const RECORD_BY = "record";

export type HeavyCtx = {
  pool: Pool;
  config: Pick<Config, "PUBLIC_URL" | "TARIFF_FILE" | "SEAL_KEY" | "SEAL_CERT" | "SEAL_PASSPHRASE" | "SEAL_NAME">;
  publish: (c: Change) => void;
  reader: ReaderCtx | null;
  screening: ScreeningCtx | null;
  regulation: RegulationCtx | null;
  log: Log;
};

/** The worker's runner: each job's work by its name, and `close` for the PDF thread when the worker stops. */
export function heavyWork(ctx: HeavyCtx) {
  const { pool, config, publish } = ctx;
  const pdfs = pdfBuilder(pool, config);
  const seal = sealFrom(config);
  const joinable = async (docs: string[]) => {
    const n = Number((await pool.query<{ n: string }>("select coalesce(sum(b.size), 0) as n from docs d join blobs b on b.sha256 = d.blob where d.id = any($1)", [docs])).rows[0].n);
    if (n > JOIN_BYTES) throw new HttpError(413, "too_large", "These documents are too large to join into one PDF. Download them one by one.");
  };
  /** A PDF Sila makes, kept as it is made: one part, or each numbered part stored as it is finished, never two held at
   * once (audit SC-08); `made` gives what records it. */
  const keeper = () => {
    const kept: { sha256: string; size: number; pages: number }[] = [];
    const keep = async (bytes: Uint8Array, pages: number) => {
      const buf = Buffer.from(bytes);
      const h = createHash("sha256").update(buf).digest("hex");
      await storeBlob(pool, h, buf, "application/pdf", OPERATOR);
      kept.push({ sha256: h, size: buf.length, pages });
    };
    const made = (pages: number) => ({ ...kept[0], pages, ...(kept.length > 1 ? { parts: kept } : {}) });
    return { keep, made };
  };
  const recorded = async (name: "recordSetPdf" | "recordPackagePdf", args: unknown[], key: string) => {
    const out = await execute(pool, systemCaller("system"), name, args, key, { publicUrl: config.PUBLIC_URL });
    if (out.changed && !out.quiet) publish(changeOf(out));
  };
  const say = { info: (o: object, m?: string) => ctx.log.info(o, m), warn: (o: object, m?: string) => ctx.log.warn(o, m) };

  const run = async (job: Job): Promise<unknown> => {
    switch (job.job) {
      // a bank set as one PDF, the same for everyone who sees the set: kept once (a first request at the same moment
      // may have kept its own: the set keeps one, and that one is served)
      case "set": {
        const shipment = String(job.shipment), id = String(job.set);
        const setOf = async () => (await projection(pool, ADMIN, { only: [shipment] })).bankSets?.find((x) => x.id === id);
        const all = await projection(pool, ADMIN, { only: [shipment] });
        const set = all.bankSets?.find((x) => x.id === id);
        if (!set) throw new HttpError(404, "not_found");
        if (set.pdf) return set.pdf;
        await joinable(set.docs);
        const k = keeper();
        const kept = k.made(await pdfs.set(all, set, config.PUBLIC_URL, k.keep));
        await recorded("recordSetPdf", [shipment, id, kept], `set-pdf:${id}`);
        return (await setOf())!.pdf!;
      }
      // the file's filing package for its check report, from the documents as the broker holds them
      case "package": {
        const file = String(job.file);
        const held: State = await projection(pool, { kind: "seat", ws: "broker", org: String(job.broker), person: String(job.person ?? "system") }, { only: [file] });
        const s = held.shipments.find((x) => x.id === file);
        if (!s) throw new HttpError(404, "not_found");
        const report = reportIdOf(s), was = declarationOf(s).package;
        if (was?.report === report) return was;
        await joinable(s.docs);
        const k = keeper();
        const kept = k.made(await pdfs.filing(held, s.id, config.PUBLIC_URL, k.keep));
        await recorded("recordPackagePdf", [file, report, kept], `package-pdf:${file}:${report}`);
        return { report, ...kept, at: "" };
      }
      // a file's record, made from what its viewer sees: kept only for its download (an hour), never as the file's
      case "record": {
        const viewer = job.viewer as Viewer, file = String(job.file);
        if (viewer.kind !== "seat") throw new HttpError(404, "not_found");
        const st = await projection(pool, viewer, { only: [file] });
        const s = st.shipments.find((x) => x.id === file);
        if (!s) throw new HttpError(404, "not_found");
        const { bytes } = await recordPdf(st, s, viewer.org, new Date(), seal, job.lang === "ar" ? "ar" : "en");
        const buf = Buffer.from(bytes), sha256 = createHash("sha256").update(buf).digest("hex");
        await storeBlob(pool, sha256, buf, "application/pdf", RECORD_BY);
        return { sha256, size: buf.length };
      }
      // a file read for the sender's form (reader/reader.ts forForm: the reading kept by its fingerprint)
      case "read": return forForm(pool, ctx.reader, String(job.sha256), job.type as DocType, typeof job.by === "string" ? job.by : undefined);
      // the number on a filed declaration's printout
      case "declaration": {
        const bytes = (await blobBytes(pool, String(job.sha256))) ?? Buffer.alloc(0);
        return readDeclarationNo(bytes, ctx.reader?.ocr, ctx.reader?.fetcher);
      }
      // sanctions screening now: the lists fetched again, then whoever is due
      case "screening": {
        if (!ctx.screening) throw new HttpError(409, "screening_off");
        const lists = await refreshLists(pool, ctx.screening, say, true, publish);
        const ran = await screenDue(pool, say, publish);
        return { ...lists, ...ran };
      }
      // the regulation watcher's sources, all read now
      case "regulation": {
        if (!ctx.regulation) throw new HttpError(409, "regulation_watch_off");
        return checkSources(pool, ctx.regulation, say, true, publish);
      }
      default: throw new HttpError(422, "unknown_job");
    }
  };
  return { run, close: () => pdfs.close() };
}

/**
 * When the broker has prepared a declaration, its filing package is made ahead for the check report, so the download
 * that follows is served at once (audit SC-08), by the worker that hears the change: the change's files alone, one
 * change at a time (`files` adds to every current file, so each change read the whole platform and each package made
 * another change, until the server ran out of memory; audit t8, 21 December).
 */
export function packagesAheadOn(pool: Pool, bus: Bus, wake: () => void, log: Log) {
  const ahead = new Gate(1), waiting = new Set<string>();
  bus.onChange((e) => {
    if (e.quiet || !e.shipments.length || (e.tables && !e.tables.some((t) => t === "shipments" || t === "docs" || t === "reviews"))) return;
    const ids = e.shipments.filter((id) => !waiting.has(id));
    if (!ids.length) return;
    for (const id of ids) waiting.add(id);
    void ahead.run(async () => {
      for (const id of ids) waiting.delete(id);
      if (await packagesAhead(pool, ids)) wake();
    }).catch((err: Error) => log.warn({ err: err.message }, "the filing package could not be made ahead"));
  });
}

/** Each filing package due on these files, not yet made for its check report, queued as the worker's job; how many. */
export async function packagesAhead(pool: Pool, ids: string[]): Promise<number> {
  let n = 0;
  const all = await projection(pool, ADMIN, { only: ids });
  for (const s of all.shipments) {
    if (!s.broker || !packageDue(s)) continue;
    const report = reportIdOf(s);
    if (declarationOf(s).package?.report === report) continue;
    // (in its brokerage's queue, made ahead: after what anyone asked for now; ops/jobs.ts)
    await queueJob(pool, `package:${s.id}:${report}`, { job: "package", file: s.id, broker: s.broker, person: "system", org: s.broker });
    n++;
  }
  return n;
}
