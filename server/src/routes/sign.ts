import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { beginSigning, finishSigning, type Proof } from "../auth/signing";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";

// Signing over HTTP: begin (the statement the screen shows, fixed and hashed) and finish (a typed name on a link, or
// the re-authentication at Keycloak routes/oidc.ts took). A signature is then sent with its command (routes/api.ts).

const statement = z.object({
  title: z.string().trim().min(1).max(300),
  fields: z.array(z.object({ label: z.string().max(100), value: z.string().max(2000) }).strict()).max(30),
}).strict();
const proof = z.discriminatedUnion("method", [
  z.object({ method: z.literal("idp") }),
  z.object({ method: z.literal("name"), name: z.string().max(200) }),
]);

export function signRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const parse = <T>(schema: z.ZodType<T>, req: FastifyRequest) => {
    const r = schema.safeParse(req.body);
    if (!r.success) throw new HttpError(422, "invalid", r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    return r.data;
  };
  route("POST", "/api/sign/begin", async (req) => {
    const w = await who(pool, config, req, { write: true });
    return beginSigning(pool, config, w, parse(statement, req), { ip: req.ip, userAgent: req.headers["user-agent"] });
  });

  route("POST", "/api/sign/finish", async (req) => {
    const w = await who(pool, config, req, { write: true });
    const b = parse(z.object({ id: z.string().uuid(), proof }).strict(), req);
    return finishSigning(pool, config, w, b.id, b.proof as Proof);
  });

}
