import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Org, Person } from "@core/types";
import { invitationsFor } from "../auth/invitations";
import { keycloakCredential, keycloakPasswordMatches } from "../auth/keycloak-db";
import { hit, spent, LIMITS } from "../auth/ratelimit";
import { sessionCookie, createSession, endSession, readSession } from "../auth/sessions";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { seatOpens, sendError, wsOfKind } from "../http/caller";

// The sandbox's own sign-in (config.ts TEST_SIGN_IN, the owner, 30 November): on a test platform whose Keycloak is asleep
// or off, everyone signs in with the e-mail and the password they already have, checked against the password Keycloak
// keeps for them in its own tables (auth/keycloak-db.ts): nobody changes anything. The session it opens has no Keycloak
// session behind it, and signs as it signed in (auth/signing.ts, "sandbox"). The setting is refused outside a sandbox
// and on Production's address or database (config.ts), so on Production this route doesn't exist.

const strictKinds = (o: Org) => o.kind === "customs" || o.kind === "operator";

export function testSignInRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  // (whether the sign-in page offers it: asked before the page sends anyone to Keycloak)
  app.get("/api/auth/test-sign-in", async (_req, reply) => {
    reply.header("cache-control", "no-store");
    return { on: config.TEST_SIGN_IN === "on" };
  });
  if (config.TEST_SIGN_IN !== "on") return;

  app.post("/api/auth/test-sign-in", async (req, reply) => {
    try {
      // (the e-mail, or the username a test account has instead: the demo account, scripts/demo-account.ts)
      const b = z.object({ email: z.string().trim().min(1).max(254), password: z.string().min(1).max(200) }).strict().safeParse(req.body ?? {});
      if (!b.success) throw new HttpError(422, "invalid_request");
      // (tries per address, and wrong passwords per account: Keycloak's own brute-force protection isn't in the way here)
      const account = LIMITS.testSignInAccount(b.data.email.toLowerCase());
      if (!(await hit(pool, LIMITS.testSignIn(req.ip))) || (await spent(pool, account))) throw new HttpError(429, "too_many_attempts");
      const user = (await pool.query<{ id: string; email: string; kc_id: string | null; disabled_at: string | null; email_verified_at: string | null }>(
        "select id, email, kc_id, disabled_at, email_verified_at from users where lower(email) = lower($1) or username = lower($1)", [b.data.email])).rows[0];
      const cred = user?.kc_id ? await keycloakCredential(pool, config.TEST_SIGN_IN_SCHEMA, user.kc_id) : null;
      // (a wrong password and an address with no account read the same, as Keycloak's own form says them)
      if (!user || !cred || !(await keycloakPasswordMatches(cred, b.data.password))) {
        req.log.warn({ ip: req.ip }, "sandbox sign-in: wrong e-mail or password");
        await hit(pool, account);
        throw new HttpError(401, "wrong_password");
      }
      if (user.disabled_at) throw new HttpError(401, "no_account");
      if (!user.email_verified_at) throw new HttpError(401, "email_not_verified");
      const seats = (await pool.query<{ person: Person; org: Org }>("select p.data as person, o.data as org from people p join orgs o on o.id = p.org where p.user_id = $1 and not p.\"left\"", [user.id]))
        .rows.filter((x) => seatOpens(x.org));
      const strict = seats.some((x) => strictKinds(x.org));
      const old = await readSession(pool, req.cookies[sessionCookie()]);
      if (old) await endSession(pool, old.id);
      const seat = seats.length === 1 ? seats[0].person.id : null;
      const s = await createSession(pool, user.id, { mfaDone: true, ip: req.ip, userAgent: req.headers["user-agent"], person: seat, strict });
      await pool.query("update users set last_login_at = now() where id = $1", [user.id]);
      req.log.warn({ user: user.id, ip: req.ip }, "sandbox sign-in without Keycloak");
      reply.setCookie(sessionCookie(), s.token, { httpOnly: true, secure: config.secure, sameSite: "lax", path: "/", maxAge: 12 * 3600 });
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
