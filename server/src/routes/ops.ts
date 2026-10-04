import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";
import { opsStatus, type Jobs } from "../ops/status";

// Is the background work keeping up? An uptime monitor asks `/api/health/jobs` (503 and the names of what is stuck);
// Sila's admin sees each check in detail at `/api/ops`.

export function opsRoutes(app: FastifyInstance, pool: Pool, config: Config, jobs: Jobs) {
  const route = (method: "GET", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });

  route("GET", "/api/health/jobs", async (_req, reply) => {
    const s = await opsStatus(pool, config, jobs);
    reply.header("cache-control", "no-store");
    if (!s.ok) reply.code(503);
    return { ok: s.ok, stuck: s.checks.filter((c) => !c.ok).map((c) => c.name) };
  });

  route("GET", "/api/ops", async (req) => {
    const w = await who(pool, config, req, { link: false });
    if (w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, "forbidden");
    return opsStatus(pool, config, jobs);
  });
}
