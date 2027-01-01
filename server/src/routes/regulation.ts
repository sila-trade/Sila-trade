import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { staffWith } from "../http/staff";
import type { Pool } from "pg";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Bus } from "../http/bus";
import { sendError, who } from "../http/caller";
import { inWorker, notYet, requestOf } from "../ops/jobs";
import { regulationState, type RegulationCtx } from "../regulation/watch";

// The regulation watcher for Sila's admin (ADR 0016): the sources it reads and how each stood at its last check, and
// reading them all again now. What a change means for the rules is decided through the rules (`decideRegChange`).

export function regulationRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus, regulation: RegulationCtx | null) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const admin = async (req: FastifyRequest, write = false) => {
    return staffWith(await who(pool, config, req, { write, link: false }), ["approve", "rules"]);
  };
  const status = async () => ({ on: !!regulation, ...(await regulationState(pool, regulation?.sources, regulation?.everyHours ?? config.REGULATION_WATCH_EVERY_HOURS)) });

  route("GET", "/api/regulation", async (req) => { await admin(req); return status(); });

  // (the sources read by the worker, not in this request: audit t2-01; ops/jobs.ts)
  route("POST", "/api/regulation/check", async (req, reply) => {
    const w = await admin(req, true);
    if (!regulation) throw new HttpError(409, "regulation_watch_off");
    const r = await inWorker(pool, `regulation:${w.kind === "seat" ? w.person.id : ""}:${requestOf(req)}`, { job: "regulation", org: w.viewer.org, by: `staff:${w.kind === "seat" ? w.person.id : ""}` }, () => bus.wakeMailer(), config.PDF_WAIT_MS);
    if (!r.done) return notYet(reply, { working: true });
    return { ...(r.result as object), ...(await status()) };
  });
}
