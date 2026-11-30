import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Org, Person } from "@core/types";
import { safeEqual, sha256hex } from "../auth/crypto";
import { invitationsFor } from "../auth/invitations";
import { hit, LIMITS } from "../auth/ratelimit";
import { COOKIE, createSession, endSession, readSession } from "../auth/sessions";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { seatOpens, sendError, wsOfKind } from "../http/caller";

// The sandbox's own sign-in (config.ts TEST_SIGN_IN_CODE, the owner, 30 November): on a test platform whose Keycloak is
// asleep or off, a tester signs in by an account's e-mail and the code only the sandbox's settings hold. The session it
// opens has no Keycloak session behind it, and signs as it signed in (auth/signing.ts, "sandbox"). The setting is refused
// outside a sandbox and on Production's address or database (config.ts), so on Production this route doesn't exist.

const strictKinds = (o: Org) => o.kind === "customs" || o.kind === "operator";

export function testSignInRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  // (whether the sign-in page offers it: asked before the page sends anyone to Keycloak)
  app.get("/api/auth/test-sign-in", async (_req, reply) => {
    reply.header("cache-control", "no-store");
    return { on: !!config.TEST_SIGN_IN_CODE };
  });
  const code = config.TEST_SIGN_IN_CODE;
  if (!code) return;

  app.post("/api/auth/test-sign-in", async (req, reply) => {
    try {
      const b = z.object({ email: z.string().trim().email().max(254), code: z.string().max(256) }).strict().safeParse(req.body ?? {});
      if (!b.success) throw new HttpError(422, "invalid_request");
      if (!(await hit(pool, LIMITS.testSignIn(req.ip)))) throw new HttpError(429, "too_many_attempts");
      // (compared as digests: the same length whatever was typed, and in constant time)
      if (!safeEqual(sha256hex(b.data.code), sha256hex(code))) {
        req.log.warn({ ip: req.ip }, "sandbox sign-in: wrong code");
        throw new HttpError(401, "wrong_code");
      }
      const user = (await pool.query<{ id: string; email: string; disabled_at: string | null; email_verified_at: string | null }>(
        "select id, email, disabled_at, email_verified_at from users where lower(email) = lower($1)", [b.data.email])).rows[0];
      if (!user || user.disabled_at) throw new HttpError(401, "no_account");
      if (!user.email_verified_at) throw new HttpError(401, "email_not_verified");
      const seats = (await pool.query<{ person: Person; org: Org }>("select p.data as person, o.data as org from people p join orgs o on o.id = p.org where p.user_id = $1 and not p.\"left\"", [user.id]))
        .rows.filter((x) => seatOpens(x.org));
      const strict = seats.some((x) => strictKinds(x.org));
      const old = await readSession(pool, req.cookies[COOKIE]);
      if (old) await endSession(pool, old.id);
      const seat = seats.length === 1 ? seats[0].person.id : null;
      const s = await createSession(pool, user.id, { mfaDone: true, ip: req.ip, userAgent: req.headers["user-agent"], person: seat, strict });
      await pool.query("update users set last_login_at = now() where id = $1", [user.id]);
      req.log.warn({ user: user.id, ip: req.ip }, "sandbox sign-in without Keycloak");
      reply.setCookie(COOKIE, s.token, { httpOnly: true, secure: config.secure, sameSite: "lax", path: "/", maxAge: 12 * 3600 });
      reply.header("cache-control", "no-store");
      // one company: straight into its workspace; more, or an invitation waiting: the chooser (as routes/oidc.ts)
      const waiting = (await invitationsFor(pool, user.email)).some((x) => seatOpens(x.org));
      const home = seats.length === 1 && !waiting ? `/${wsOfKind(seats[0].org.kind) === "admin" ? "admin" : wsOfKind(seats[0].org.kind)}/` : "/workspaces/";
      return { home };
    } catch (e) {
      return sendError(reply, e);
    }
  });
}
