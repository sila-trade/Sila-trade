import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Org, Person } from "@core/types";
import { open, randomToken, seal, sha256hex } from "../auth/crypto";
import { hashPassword, needsRehash, passwordProblem, verifyPassword } from "../auth/passwords";
import { hit, LIMITS } from "../auth/ratelimit";
import { COOKIE, createSession, csrfFor, endAllSessions, endSession, idleFor, readSession, type Session } from "../auth/sessions";
import { createAuthToken, peekAuthToken, useAuthToken } from "../auth/tokens";
import { matchStep, newTotpSecret, otpauthUri } from "../auth/totp";
import type { Config } from "../config";
import { execute, HttpError, parseArgs, type Caller } from "../core/execute";
import { tx } from "../db/q";
import { sendError, wsOfKind } from "../http/caller";
import { queueMail } from "../mail/outbox";

// Accounts (docs/adr/0004). Every answer about an e-mail address that might not exist is the same whether it exists or
// not; sign-in failures are counted per address and per network address; sessions live in the database.

type User = { id: string; email: string; name: string; password_hash: string | null; email_verified_at: string | null; totp_secret: string | null; totp_enabled_at: string | null;
  totp_last_step: number | null; recovery_codes: string[] | null; failed_logins: number; locked_until: string | null; disabled_at: string | null; lang: string };

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(1).max(200);
const lang = z.enum(["en", "ar"]).optional();

export function authRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  const dummy = hashPassword(randomToken());
  const cookie = { httpOnly: true, secure: config.secure, sameSite: "lax" as const, path: "/", maxAge: 12 * 3600 };
  const ipOf = (req: FastifyRequest) => req.ip;
  const userByEmail = async (e: string) => (await pool.query<User>("select * from users where lower(email) = lower($1)", [e])).rows[0];
  /** signing in: an e-mail address, or a staff account's username */
  const userByLogin = async (l: string) => (await pool.query<User>(l.includes("@") ? "select * from users where lower(email) = lower($1)" : "select * from users where lower(username) = lower($1)", [l])).rows[0];
  const userById = async (id: string) => (await pool.query<User>("select * from users where id = $1", [id])).rows[0];
  const seatsOf = async (userId: string) => (await pool.query<{ person: Person; org: Org }>(
    "select p.data as person, o.data as org from people p join orgs o on o.id = p.org where p.user_id = $1 and not p.\"left\" order by o.id", [userId])).rows;
  const strictSeat = (org: Org) => org.kind === "customs" || org.kind === "operator";
  const seatView = (s: { person: Person; org: Org }) => ({ person: s.person.id, name: s.person.name, org: s.org.id, orgName: s.org.short, ws: wsOfKind(s.org.kind), admin: !!s.person.admin, post: s.person.post ?? null, invited: !!s.person.invited });
  const body = <T extends z.ZodType>(schema: T, req: FastifyRequest): z.infer<T> => {
    const p = schema.safeParse(req.body);
    if (!p.success) throw new HttpError(422, "invalid", p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    return p.data;
  };
  const limited = async (l: Parameters<typeof hit>[1]) => { if (!(await hit(pool, l))) throw new HttpError(429, "too_many_attempts"); };
  const signIn = async (reply: FastifyReply, req: FastifyRequest, u: User, person?: string | null) => {
    const seats = await seatsOf(u.id);
    const seat = person ? seats.find((s) => s.person.id === person) : seats.length === 1 ? seats[0] : undefined;
    const s = await createSession(pool, u.id, { mfaDone: !u.totp_enabled_at, ip: ipOf(req), userAgent: req.headers["user-agent"], person: seat?.person.id ?? null, strict: seats.some((x) => strictSeat(x.org)) });
    reply.setCookie(COOKIE, s.token, cookie);
    await pool.query("update users set last_login_at = now(), failed_logins = 0, locked_until = null where id = $1", [u.id]);
    return { mfa: u.totp_enabled_at ? "required" : "done", seats: seats.map(seatView), seat: seat?.person.id ?? null };
  };
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  /** The session for a write: signed in (second factor optional when `partial`), with the CSRF header. */
  const sessionFor = async (req: FastifyRequest, opts: { partial?: boolean; csrf?: boolean } = {}): Promise<Session> => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    if (!opts.partial && !s.mfaAt) throw new HttpError(401, "second_factor_needed");
    if (opts.csrf !== false && req.method !== "GET" && req.headers["x-sila-csrf"] !== csrfFor(config.APP_SECRET, s.id)) throw new HttpError(403, "csrf");
    return s;
  };
  const system: Caller = { kind: "system", actor: { org: "sila", person: "system" } };

  // ---------------------------------------------------------------- registration

  route("POST", "/api/auth/register", async (req, reply) => {
    await limited(LIMITS.register(ipOf(req)));
    const b = body(z.object({
      kind: z.enum(["trading", "broker"]),
      company: z.object({ name: z.string().trim().min(2).max(200), cr: z.string().trim().min(1).max(60), city: z.string().trim().max(80), email, licence: z.string().trim().max(60) }),
      person: z.object({ name: z.string().trim().min(2).max(200), role: z.string().trim().max(120), email }),
      password, invite: z.string().max(100).optional(), lang,
    }), req);
    if (b.kind === "broker" && !b.company.licence) throw new HttpError(422, "licence_needed");
    const problem = passwordProblem(b.password, b.person.email);
    if (problem) throw new HttpError(422, "weak_password", problem);
    if (await userByEmail(b.person.email)) throw new HttpError(409, "email_taken");
    const invite = b.invite ? await peekAuthToken(pool, "client-invite", b.invite) : null;
    if (b.invite && !invite) throw new HttpError(410, "invitation_expired");
    const inviteOrg = invite?.data?.org as string | undefined;
    const hash = await hashPassword(b.password);
    const { rows } = await pool.query<{ id: string }>("insert into users (email, name, password_hash, lang) values ($1, $2, $3, $4) returning id", [b.person.email, b.person.name, hash, b.lang ?? "en"]);
    const userId = rows[0].id;
    try {
      const reg = { kind: b.kind, name: b.company.name, cr: b.company.cr, city: b.company.city, email: b.company.email, licence: b.company.licence, person: { name: b.person.name, role: b.person.role, email: b.person.email } };
      const parsed = parseArgs("registerCompany", [reg, inviteOrg], system);
      const out = await execute(pool, system, parsed.name, parsed.args, `register:${userId}`, { publicUrl: config.PUBLIC_URL });
      const made = out.result as { org: string; person: string };
      await pool.query("update people set user_id = $1 where id = $2", [userId, made.person]);
      if (b.invite) await useAuthToken(pool, "client-invite", b.invite);
      const token = await createAuthToken(pool, "verify", { userId, email: b.person.email });
      await queueMail(pool, b.person.email, "verify", { url: `${config.PUBLIC_URL}/verify-email/?token=${encodeURIComponent(token)}`, name: b.person.name }, b.lang ?? "en");
      reply.code(201);
      return { verify: true };
    } catch (e) {
      await pool.query("delete from users where id = $1", [userId]);
      throw e;
    }
  });

  route("POST", "/api/auth/verify", async (req, reply) => {
    const b = body(z.object({ token: z.string().max(100) }), req);
    const t = await useAuthToken(pool, "verify", b.token);
    if (!t?.user_id) throw new HttpError(410, "link_expired");
    await pool.query("update users set email_verified_at = coalesce(email_verified_at, now()) where id = $1", [t.user_id]);
    const u = await userById(t.user_id);
    return signIn(reply, req, u);
  });

  route("POST", "/api/auth/verify/resend", async (req) => {
    const b = body(z.object({ email }), req);
    await limited(LIMITS.mail(b.email));
    const u = await userByEmail(b.email);
    if (u && !u.email_verified_at) {
      const token = await createAuthToken(pool, "verify", { userId: u.id, email: u.email });
      await queueMail(pool, u.email, "verify", { url: `${config.PUBLIC_URL}/verify-email/?token=${encodeURIComponent(token)}`, name: u.name }, u.lang as "en" | "ar");
    }
    return { ok: true };
  });

  // ---------------------------------------------------------------- signing in and out

  route("POST", "/api/auth/login", async (req, reply) => {
    const b = body(z.object({ email: z.string().trim().toLowerCase().min(1).max(254), password }), req);
    await limited(LIMITS.loginIp(ipOf(req)));
    await limited(LIMITS.loginEmail(b.email));
    const u = await userByLogin(b.email);
    const ok = await verifyPassword(u?.password_hash ?? (await dummy), b.password);
    if (!u || !u.password_hash || !ok) {
      if (u) await pool.query("update users set failed_logins = failed_logins + 1, locked_until = case when failed_logins + 1 >= 10 then now() + interval '15 minutes' else locked_until end where id = $1", [u.id]);
      throw new HttpError(401, "wrong_email_or_password");
    }
    if (u.locked_until && Date.parse(u.locked_until) > Date.now()) throw new HttpError(423, "locked", "Too many wrong passwords: try again in 15 minutes, or reset it.");
    if (u.disabled_at) throw new HttpError(403, "disabled");
    if (!u.email_verified_at) throw new HttpError(403, "email_not_verified");
    if (needsRehash(u.password_hash)) await pool.query("update users set password_hash = $2 where id = $1", [u.id, await hashPassword(b.password)]);
    return signIn(reply, req, u);
  });

  route("POST", "/api/auth/mfa", async (req) => {
    const s = await sessionFor(req, { partial: true, csrf: false });
    const b = body(z.object({ code: z.string().trim().max(20) }), req);
    await limited(LIMITS.mfa(s.id));
    const u = await userById(s.userId);
    if (!u.totp_enabled_at || !u.totp_secret) throw new HttpError(400, "no_second_factor");
    const code = b.code.replace(/\s/g, "");
    const step = matchStep(open(config.APP_SECRET, "totp", u.totp_secret), code);
    if (step !== null && (u.totp_last_step === null || step > u.totp_last_step)) {
      await pool.query("update users set totp_last_step = $2 where id = $1", [u.id, step]);
    } else {
      const h = sha256hex(code.toUpperCase());
      if (!u.recovery_codes?.includes(h)) throw new HttpError(401, "wrong_code");
      await pool.query("update users set recovery_codes = array_remove(recovery_codes, $2) where id = $1", [u.id, h]);
    }
    await pool.query("update sessions set mfa_at = now() where id = $1", [s.id]);
    return { ok: true };
  });

  route("POST", "/api/auth/logout", async (req, reply) => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (s) await endSession(pool, s.id);
    reply.clearCookie(COOKIE, { path: "/" });
    return { ok: true };
  });

  route("GET", "/api/auth/me", async (req) => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    const u = await userById(s.userId);
    const seats = await seatsOf(u.id);
    return {
      user: { id: u.id, email: u.email, name: u.name, lang: u.lang },
      mfa: { enabled: !!u.totp_enabled_at, done: !!s.mfaAt, required: config.NODE_ENV === "production" && seats.some((x) => strictSeat(x.org)) && !u.totp_enabled_at },
      seats: s.mfaAt ? seats.map(seatView) : [], seat: s.mfaAt ? s.person : null, csrf: csrfFor(config.APP_SECRET, s.id), expiresAt: s.expiresAt,
    };
  });

  route("POST", "/api/auth/seat", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ person: z.string().max(120) }), req);
    const seat = (await seatsOf(s.userId)).find((x) => x.person.id === b.person);
    if (!seat) throw new HttpError(403, "not_your_seat");
    await pool.query("update sessions set person = $2, idle_seconds = least(idle_seconds, $3) where id = $1", [s.id, seat.person.id, idleFor(strictSeat(seat.org))]);
    return { ok: true, seat: seatView(seat) };
  });

  // ---------------------------------------------------------------- passwords

  route("POST", "/api/auth/password/forgot", async (req) => {
    const b = body(z.object({ email }), req);
    await limited(LIMITS.mail(b.email));
    const u = await userByEmail(b.email);
    if (u && !u.disabled_at) {
      const token = await createAuthToken(pool, "reset", { userId: u.id, email: u.email });
      await queueMail(pool, u.email, "reset", { url: `${config.PUBLIC_URL}/reset-password/?token=${encodeURIComponent(token)}` }, u.lang as "en" | "ar");
    }
    return { ok: true };
  });

  route("POST", "/api/auth/password/reset", async (req) => {
    const b = body(z.object({ token: z.string().max(100), password }), req);
    const peek = await peekAuthToken(pool, "reset", b.token);
    if (!peek?.user_id) throw new HttpError(410, "link_expired");
    const u = await userById(peek.user_id);
    const problem = passwordProblem(b.password, u.email);
    if (problem) throw new HttpError(422, "weak_password", problem);
    if (!(await useAuthToken(pool, "reset", b.token))) throw new HttpError(410, "link_expired");
    await pool.query("update users set password_hash = $2, failed_logins = 0, locked_until = null, email_verified_at = coalesce(email_verified_at, now()) where id = $1", [u.id, await hashPassword(b.password)]);
    await endAllSessions(pool, u.id);
    await queueMail(pool, u.email, "passwordChanged", {}, u.lang as "en" | "ar");
    return { ok: true };
  });

  route("POST", "/api/auth/password/change", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ current: password, next: password }), req);
    const u = await userById(s.userId);
    if (!u.password_hash || !(await verifyPassword(u.password_hash, b.current))) throw new HttpError(401, "wrong_password");
    const problem = passwordProblem(b.next, u.email);
    if (problem) throw new HttpError(422, "weak_password", problem);
    await pool.query("update users set password_hash = $2 where id = $1", [u.id, await hashPassword(b.next)]);
    await endAllSessions(pool, u.id, s.id);
    await queueMail(pool, u.email, "passwordChanged", {}, u.lang as "en" | "ar");
    return { ok: true };
  });

  // ---------------------------------------------------------------- the second factor

  route("POST", "/api/auth/mfa/setup", async (req) => {
    const s = await sessionFor(req);
    const u = await userById(s.userId);
    if (u.totp_enabled_at) throw new HttpError(409, "already_on");
    const secret = newTotpSecret();
    await pool.query("update users set totp_secret = $2 where id = $1", [u.id, seal(config.APP_SECRET, "totp", secret)]);
    return { secret, uri: otpauthUri(secret, u.email) };
  });

  route("POST", "/api/auth/mfa/enable", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ code: z.string().trim().max(10) }), req);
    const u = await userById(s.userId);
    if (u.totp_enabled_at || !u.totp_secret) throw new HttpError(409, "set_up_first");
    const step = matchStep(open(config.APP_SECRET, "totp", u.totp_secret), b.code);
    if (step === null) throw new HttpError(401, "wrong_code");
    const codes = Array.from({ length: 10 }, () => randomToken(8).replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase());
    await pool.query("update users set totp_enabled_at = now(), totp_last_step = $2, recovery_codes = $3 where id = $1", [u.id, step, codes.map((c) => sha256hex(c))]);
    await endAllSessions(pool, u.id, s.id);
    await queueMail(pool, u.email, "mfaChanged", { on: true }, u.lang as "en" | "ar");
    return { recovery: codes };
  });

  route("POST", "/api/auth/mfa/disable", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ password }), req);
    const u = await userById(s.userId);
    if (!u.password_hash || !(await verifyPassword(u.password_hash, b.password))) throw new HttpError(401, "wrong_password");
    if (config.NODE_ENV === "production" && (await seatsOf(u.id)).some((x) => strictSeat(x.org))) throw new HttpError(403, "required_for_your_work");
    await pool.query("update users set totp_enabled_at = null, totp_secret = null, totp_last_step = null, recovery_codes = null where id = $1", [u.id]);
    await queueMail(pool, u.email, "mfaChanged", { on: false }, u.lang as "en" | "ar");
    return { ok: true };
  });

  // ---------------------------------------------------------------- invitations

  route("GET", "/api/auth/invite", async (req) => {
    const token = String((req.query as { token?: string }).token ?? "");
    const t = await peekAuthToken(pool, "invite", token) ?? await peekAuthToken(pool, "client-invite", token);
    if (!t) throw new HttpError(410, "invitation_expired");
    if (t.purpose === "client-invite") {
      const o = await pool.query<{ data: Org }>("select data from orgs where id = $1", [t.data?.org]);
      return { kind: "client", email: t.email, org: o.rows[0]?.data.short ?? null, orgName: o.rows[0]?.data.name ?? null };
    }
    const p = await pool.query<{ data: Person }>("select data from people where id = $1", [t.person]);
    const o = p.rows[0] ? await pool.query<{ data: Org }>("select data from orgs where id = $1", [p.rows[0].data.org]) : null;
    return { kind: "colleague", email: t.email, name: p.rows[0]?.data.name ?? null, org: o?.rows[0]?.data.short ?? null, existing: !!(t.email && (await userByEmail(t.email))) };
  });

  route("POST", "/api/auth/invite/accept", async (req, reply) => {
    const b = body(z.object({ token: z.string().max(100), password: password.optional() }), req);
    const t = await peekAuthToken(pool, "invite", b.token);
    if (!t?.person || !t.email) throw new HttpError(410, "invitation_expired");
    const p = await pool.query<{ data: Person; user_id: string | null }>("select data, user_id from people where id = $1", [t.person]);
    const person = p.rows[0]?.data;
    if (!person || person.left) throw new HttpError(410, "invitation_expired");
    let u = await userByEmail(t.email);
    if (!u) {
      if (!b.password) throw new HttpError(422, "password_needed");
      const problem = passwordProblem(b.password, t.email);
      if (problem) throw new HttpError(422, "weak_password", problem);
      const r = await pool.query<{ id: string }>("insert into users (email, name, password_hash, email_verified_at) values ($1, $2, $3, now()) returning id", [t.email, person.name.en, await hashPassword(b.password)]);
      u = await userById(r.rows[0].id);
    } else if (!u.email_verified_at) {
      await pool.query("update users set email_verified_at = now() where id = $1", [u.id]);
    }
    await tx(pool, async (q) => {
      if (!(await useAuthToken(q, "invite", b.token))) throw new HttpError(410, "invitation_expired");
      await q.query("update people set user_id = $1 where id = $2", [u!.id, person.id]);
    });
    return signIn(reply, req, (await userById(u.id))!, person.id);
  });

  /** A supplier, forwarder, carrier or bank finishing sign-up from its request link: the link proves the mailbox. */
  route("POST", "/api/auth/claim", async (req, reply) => {
    const b = body(z.object({ link: z.string().max(100), name: z.string().trim().min(2).max(200), password }), req);
    await limited(LIMITS.register(ipOf(req)));
    const r = await pool.query<{ id: string; data: { to: string; shipment: string } }>("select id, data from requests where token_hash = $1", [sha256hex(b.link)]);
    const request = r.rows[0];
    if (!request) throw new HttpError(404, "link_not_found");
    const people = await pool.query<{ data: Person; user_id: string | null }>("select data, user_id from people where org = $1 and not \"left\" order by (data->>'admin')::boolean is not true, id", [request.data.to]);
    const contact = people.rows[0];
    if (!contact?.data.email) throw new HttpError(409, "no_contact");
    if (contact.user_id) throw new HttpError(409, "already_claimed");
    const problem = passwordProblem(b.password, contact.data.email);
    if (problem) throw new HttpError(422, "weak_password", problem);
    let u = await userByEmail(contact.data.email);
    if (!u) {
      const x = await pool.query<{ id: string }>("insert into users (email, name, password_hash, email_verified_at) values ($1, $2, $3, now()) returning id", [contact.data.email, b.name, await hashPassword(b.password)]);
      u = await userById(x.rows[0].id);
    }
    await pool.query("update people set user_id = $1 where id = $2", [u.id, contact.data.id]);
    const caller: Caller = { kind: "link", requestId: request.id, shipment: request.data.shipment, actor: { org: request.data.to, person: contact.data.id } };
    const parsed = parseArgs("claimAccount", [request.data.to, b.name], caller);
    await execute(pool, caller, parsed.name, parsed.args, `claim:${request.id}`, { publicUrl: config.PUBLIC_URL });
    return signIn(reply, req, u, contact.data.id);
  });
}
