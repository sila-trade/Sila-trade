import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { csrfFor, COOKIE, readSession } from "../auth/sessions";
import { addPasskey, beginSigning, finishSigning, passkeyOptions, type Proof } from "../auth/signing";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";

// Signing over HTTP: begin (the statement the screen shows, fixed and hashed), finish (the signer's proof), and the
// passkeys a person keeps on their account. A signature is then sent with its command (routes/api.ts).

const statement = z.object({
  title: z.string().trim().min(1).max(300),
  fields: z.array(z.object({ label: z.string().max(100), value: z.string().max(2000) }).strict()).max(30),
}).strict();
const proof = z.discriminatedUnion("method", [
  z.object({ method: z.literal("passkey"), response: z.object({ id: z.string().max(1500), rawId: z.string().max(1500), type: z.literal("public-key"), response: z.object({ clientDataJSON: z.string().max(5000), authenticatorData: z.string().max(5000), signature: z.string().max(2000), userHandle: z.string().max(500).optional() }).passthrough(), clientExtensionResults: z.record(z.string(), z.unknown()), authenticatorAttachment: z.string().max(40).optional() }).passthrough() }),
  z.object({ method: z.literal("totp"), code: z.string().trim().max(10) }),
  z.object({ method: z.literal("password"), password: z.string().max(200) }),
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
  /** the signed-in account (no seat needed), with the CSRF header on writes */
  const account = async (req: FastifyRequest) => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    if (!s.mfaAt) throw new HttpError(401, "second_factor_needed");
    if (req.method !== "GET" && req.headers["x-sila-csrf"] !== csrfFor(config.APP_SECRET, s.id)) throw new HttpError(403, "csrf");
    const u = (await pool.query<{ id: string; email: string; name: string }>("select id, email, name from users where id = $1", [s.userId])).rows[0];
    if (!u) throw new HttpError(401, "signed_out");
    return u;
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

  route("GET", "/api/auth/passkeys", async (req) => {
    const u = await account(req);
    const rows = (await pool.query("select id, name, created_at as \"createdAt\", last_used_at as \"lastUsedAt\" from passkeys where user_id = $1 order by created_at", [u.id])).rows;
    return { passkeys: rows };
  });

  route("POST", "/api/auth/passkeys/options", async (req) => passkeyOptions(pool, config, await account(req)));

  route("POST", "/api/auth/passkeys", async (req) => {
    const u = await account(req);
    const b = parse(z.object({ name: z.string().max(60), response: z.object({ id: z.string().max(1500), rawId: z.string().max(1500), type: z.literal("public-key"), response: z.object({ clientDataJSON: z.string().max(5000), attestationObject: z.string().max(20000) }).passthrough(), clientExtensionResults: z.record(z.string(), z.unknown()) }).passthrough() }).strict(), req);
    return addPasskey(pool, config, u.id, b.response as never, b.name);
  });

  route("POST", "/api/auth/passkeys/remove", async (req) => {
    const u = await account(req);
    const b = parse(z.object({ id: z.string().max(1500) }).strict(), req);
    const r = await pool.query("delete from passkeys where id = $1 and user_id = $2", [b.id, u.id]);
    if (!r.rowCount) throw new HttpError(404, "not_found");
    return { ok: true };
  });
}
