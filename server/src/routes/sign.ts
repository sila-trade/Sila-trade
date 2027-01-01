import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { beginSigning, finishSigning, resendSigningCode, SIGNING_WINDOW, SITTING, subjectOf, type Proof } from "../auth/signing";
import type { Config } from "../config";
import type { Bus } from "../http/bus";
import { HttpError, parseArgs, statementFor } from "../core/execute";
import { isSigned } from "../core/registry";
import { LIMITS, take } from "../auth/ratelimit";
import { sendError, who } from "../http/caller";

// Signing over HTTP: begin (the statement the screen shows, fixed and hashed) and finish (a typed name on a link, with
// the e-mailed code on a bank's, or the re-authentication at Keycloak routes/oidc.ts took). A signature is then sent
// with its command (routes/api.ts). The code typed on a link leaves a cookie in that browser (SITTING): its next
// statements on that link sign on it for a while (auth/signing.ts).

const statement = z.object({
  // the act it is for: a signed command and the arguments it will run with. Its statement is the server's to build from
  // them, never the screen's (audit 228 KSEC-02: what is signed is what the act does); `lang`, the one it is read in
  act: z.object({ name: z.string().refine(isSigned, "not a signed act"), args: z.array(z.unknown()).max(30) }).strict(),
  lang: z.enum(["en", "ar"]),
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
  // a binding act is signed by its person, in Sila: never through an API key
  const notByKey = (w: Awaited<ReturnType<typeof who>>) => { if (w.kind === "seat" && w.key) throw new HttpError(403, "sign_in_sila", "An act that needs your signature is signed in Sila, not through an API key"); };
  route("POST", "/api/sign/begin", async (req) => {
    const w = await who(pool, config, req, { write: true });
    notByKey(w);
    await take(pool, LIMITS.signBegin(w.kind === "seat" ? `user:${w.session.userId}` : `link:${w.requestId}`));
    const { act: asked, lang } = parse(statement, req);
    // (the arguments validated as the command validates them, so the data signed is the data that runs)
    const { name, args } = parseArgs(asked.name, asked.args, w.caller);
    const act = { name, subject: subjectOf(args), args };
    // the statement, built from the act and the records it reads, kept and hashed in the language it is read in
    const said = await statementFor(pool, w.caller, name, args);
    const st = { title: said.title[lang], fields: said.fields.map((f) => ({ label: f.label[lang], value: f.value[lang] })) };
    const begun = await beginSigning(pool, config, w, st, act, { ip: req.ip, userAgent: req.headers["user-agent"], sitting: w.kind === "link" ? req.cookies[SITTING] : undefined });
    // a bank's code goes out now, not with the mailer's next round
    if (begun.methods.includes("code")) bus?.wakeMailer();
    return { ...begun, statement: said };
  });

  // the code sent again, for a signing on a link still waiting for it (audit run 2 t2-01)
  route("POST", "/api/sign/resend", async (req) => {
    const w = await who(pool, config, req, { write: true });
    notByKey(w);
    const b = parse(z.object({ id: z.string().uuid() }).strict(), req);
    const sent = await resendSigningCode(pool, config, w, b.id);
    bus?.wakeMailer();
    return sent;
  });

  route("POST", "/api/sign/finish", async (req, reply) => {
    const w = await who(pool, config, req, { write: true });
    notByKey(w);
    const b = parse(z.object({ id: z.string().uuid(), proof }).strict(), req);
    const { sitting, ...done } = { sitting: undefined, ...(await finishSigning(pool, config, w, b.id, b.proof as Proof)) };
    if (sitting) reply.setCookie(SITTING, sitting, { httpOnly: true, secure: config.secure, sameSite: "strict", path: "/api/sign/", maxAge: SIGNING_WINDOW * 60 });
    return done;
  });

}
