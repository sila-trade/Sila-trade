import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { staffWith } from "../http/staff";
import type { Pool } from "pg";
import { z } from "zod";
import { DOC_TYPES, type DocType } from "@core/types";
import { LIMITS, take } from "../auth/ratelimit";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Bus } from "../http/bus";
import { sendError, who } from "../http/caller";
import { inWorker, notYet, requestOf } from "../ops/jobs";
import { formMode, setMode, stats, type ReaderCtx } from "../reader/reader";

// The reader over HTTP: the sender's form asks for what a file says (only for a type Sila reads onto the form, and
// only for a file this sender uploaded); Sila sees how the reader performs per type and turns reading onto the form on
// for a type that cleared the bar. The reading itself (a PDF's text, a scan's OCR) is the worker's (ops/jobs.ts; audit
// t2-01: the OCR in the web process took the server down with it): the request waits a while, else answers 202 and the
// form asks again with the same request id.

export function readerRoutes(app: FastifyInstance, pool: Pool, config: Config, reader: ReaderCtx | null, bus: Bus) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const admin = async (req: FastifyRequest, write = false) => {
    return staffWith(await who(pool, config, req, { write, link: false }), ["ops"]);
  };

  route("POST", "/api/reader/read", async (req, reply) => {
    const w = await who(pool, config, req, { write: true });
    const b = z.object({ sha256: z.string().regex(/^[0-9a-f]{64}$/), type: z.enum(DOC_TYPES) }).strict().safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid", "sha256 and type");
    const uploader = w.kind === "seat" ? `user:${w.session.userId}` : `link:${w.requestId}`;
    if (!(await pool.query("select 1 from blob_uploads where sha256 = $1 and by = $2 union all select 1 from blobs where sha256 = $1 and created_by = $2 limit 1", [b.data.sha256, uploader])).rowCount) throw new HttpError(404, "not_found");
    // (a type not read onto the form, or no reader, is said at once: nothing to read)
    const mode = await formMode(pool, reader, b.data.type as DocType);
    if (mode !== "prefill") return { mode };
    const key = `read:${uploader}:${requestOf(req)}`;
    if (!(await pool.query("select 1 from outbox where kind = 'job' and ref = $1", [key])).rowCount) await take(pool, LIMITS.read(uploader));
    // (in the queue of the company it is read for: ops/jobs.ts, audit run 2 t8-03)
    const r = await inWorker(pool, key, { job: "read", sha256: b.data.sha256, type: b.data.type as DocType, by: uploader, org: w.viewer.org }, () => bus.wakeMailer(), config.PDF_WAIT_MS);
    return r.done ? r.result : notYet(reply, { reading: true });
  });

  // the broker's printout of a filed declaration: the number on it, for the broker to check before recording the filing
  route("POST", "/api/reader/declaration", async (req, reply) => {
    const w = await who(pool, config, req, { write: true, link: false });
    if (w.kind !== "seat" || w.viewer.kind !== "seat" || w.viewer.ws !== "broker") throw new HttpError(403, "brokers_only");
    const b = z.object({ sha256: z.string().regex(/^[0-9a-f]{64}$/) }).strict().safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid", "sha256");
    const uploader = `user:${w.session.userId}`;
    if (!(await pool.query("select 1 from blob_uploads where sha256 = $1 and by = $2 union all select 1 from blobs where sha256 = $1 and created_by = $2 limit 1", [b.data.sha256, uploader])).rowCount) throw new HttpError(404, "not_found");
    const key = `declaration:${uploader}:${requestOf(req)}`;
    if (!(await pool.query("select 1 from outbox where kind = 'job' and ref = $1", [key])).rowCount) await take(pool, LIMITS.read(uploader));
    const r = await inWorker(pool, key, { job: "declaration", sha256: b.data.sha256, by: uploader, org: w.viewer.org }, () => bus.wakeMailer(), config.PDF_WAIT_MS);
    return r.done ? r.result : notYet(reply, { reading: true });
  });

  route("GET", "/api/reader/stats", async (req) => { await admin(req); return stats(pool, reader); });

  route("POST", "/api/reader/mode", async (req) => {
    const w = await admin(req, true);
    const b = z.object({ type: z.enum(DOC_TYPES), mode: z.enum(["shadow", "prefill"]) }).strict().safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid", "type and mode");
    await setMode(pool, reader, b.data.type as DocType, b.data.mode, w.kind === "seat" ? w.person.id : "");
    return stats(pool, reader);
  });
}
