import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";
import type { Getter } from "../lib/get";
import { lookUpLei } from "../registries/gleif";

// Company registers for Sila's reviewers: looking a company up in the Global LEI register to make its registry check.

export function registryRoutes(app: FastifyInstance, pool: Pool, config: Config, get?: Getter) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });

  route("GET", "/api/registries/lei", async (req) => {
    const w = await who(pool, config, req, { link: false });
    if (w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, "forbidden");
    const q = String((req.query as { q?: string }).q ?? "").slice(0, 200);
    try { return { records: await lookUpLei(q, get, config.GLEIF_BASE) }; }
    catch (e) { throw new HttpError(502, "registry_unreachable", (e as Error).message); }
  });
}
