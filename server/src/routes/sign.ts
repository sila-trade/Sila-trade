import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { beginSigning, finishSigning, type Proof } from "../auth/signing";
import type { Config } from "../config";
import type { Bus } from "../http/bus";
import { HttpError } from "../core/execute";
import { isSigned } from "../core/registry";
import { hit, LIMITS } from "../auth/ratelimit";
import { sendError, who } from "../http/caller";

// Signing over HTTP: begin (the statement the screen shows, fixed and hashed) and finish (a typed name on a link, with
// the e-mailed code on a bank's, or the re-authentication at Keycloak routes/oidc.ts took). A signature is then sent
// with its command (routes/api.ts).

const statement = z.object({
  title: z.string().trim().min(1).max(300),
  fields: z.array(z.object({ label: z.string().max(100), value: z.string().max(2000) }).strict()).max(30),
  // the act it is for: a signed command, and the file (or broker, paper, post) it acts on
  act: z.object({ name: z.string().refine(isSigned, "not a signed act"), subject: z.string().max(120).optional() }).strict(),
}).strict();
const proof = z.discriminatedUnion("method", [
  z.object({ method: z.literal("idp") }),
  z.object({ method: z.literal("name"), name: z.string().max(200) }),
  z.object({ method: z.literal("code"), name: z.string().max(200), code: z.string().max(12) }),
]);

export function signRoutes(app: FastifyInstance, pool: Pool, config: Config, bus?: Bus) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const parse = <T>(schema: z.ZodType<T>, req: FastifyRequest) => {
    const r = schema.safeParse(req.body);
    if (!r.success) throw new HttpError(422, "invalid", r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    return r.data;
  };
  route("POST", "/api/sign/begin", async (req) => {
    const w = await who(pool, config, req, { write: true });
    if (!(await hit(pool, LIMITS.signBegin(w.kind === "seat" ? `user:${w.session.userId}` : `link:${w.requestId}`)))) throw new HttpError(429, "too_many_attempts");
    const { act, ...st } = parse(statement, req);
    const begun = await beginSigning(pool, config, w, st, act, { ip: req.ip, userAgent: req.headers["user-agent"] });
    // a bank's code goes out now, not with the mailer's next round
    if (begun.methods.includes("code")) bus?.wakeMailer();
    return begun;
  });

  route("POST", "/api/sign/finish", async (req) => {
    const w = await who(pool, config, req, { write: true });
    const b = parse(z.object({ id: z.string().uuid(), proof }).strict(), req);
    return finishSigning(pool, config, w, b.id, b.proof as Proof);
  });

}
