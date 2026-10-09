import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Org, Person } from "@core/types";
import { confirmEmail, createAccount, giveSignIn, keycloakOn, moveEmail, setPassword } from "../auth/accounts";
import { open, sha256hex } from "../auth/crypto";
import { kcCredentialList } from "../auth/kc-admin";
import { endAtIdp, idpOf } from "../auth/oidc";
import { passwordProblem } from "../auth/passwords";
import { hit, LIMITS } from "../auth/ratelimit";
import { sandboxOn, silaAdminSeat } from "../auth/sandbox";
import { COOKIE, csrfFor, endSession, idleFor, readSession, type Session } from "../auth/sessions";
import { createAuthToken, peekAuthToken, useAuthToken } from "../auth/tokens";
import type { Config } from "../config";
import type { Bus } from "../http/bus";
import { execute, HttpError, parseArgs, type Caller } from "../core/execute";
import { tx } from "../db/q";
import { sendError, wsOfKind } from "../http/caller";
import { queueMail } from "../mail/outbox";

// Accounts (docs/adr/0015). People sign in at Keycloak (routes/oidc.ts); what stays here is Sila's side: registering a
// company, confirming an address, a new password, invitations, sign-up from a request link, the session's seat, signing
// out. Every answer about an e-mail address that might not exist is the same whether it exists or not.

type User = { id: string; email: string; username: string | null; name: string; kc_id: string | null; email_verified_at: string | null; mfa_on: boolean; disabled_at: string | null; lang: string };

const email = z.string().trim().toLowerCase().email().max(254);
/** the kinds of company that work from request links, and so may ask for an account from one */
const CLAIMABLE = new Set(["trading", "carrier", "bank"]);
/** where the contact writes Arabic: Sila's e-mail to them leads with it */
const ARABIC = new Set(["KW", "SA", "AE", "QA", "BH", "OM", "EG", "JO", "LB", "IQ", "SY", "YE", "MA", "TN", "DZ", "LY", "SD"]);
const password = z.string().min(1).max(200);
const lang = z.enum(["en", "ar"]).optional();

export function authRoutes(app: FastifyInstance, pool: Pool, config: Config, bus?: Bus) {
  const ipOf = (req: FastifyRequest) => req.ip;
  const userByEmail = async (e: string) => (await pool.query<User>("select * from users where lower(email) = lower($1)", [e])).rows[0];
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
  /** After an account step: where the person signs in (Keycloak, the address filled in). */
  const signInNext = (u: Pick<User, "email" | "username">, returnTo = "/workspaces/") => ({ signIn: `/api/auth/oidc/start?hint=${encodeURIComponent(u.username ?? u.email)}&return=${encodeURIComponent(returnTo)}` });
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  /** The session for a write, with the CSRF header. */
  const sessionFor = async (req: FastifyRequest): Promise<Session> => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    if (req.method !== "GET" && req.headers["x-sila-csrf"] !== csrfFor(config.APP_SECRET, s.id)) throw new HttpError(403, "csrf");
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
    // the licence the company works under: a brokerage's customs broker licence, an importer's import licence
    if (!b.company.licence) throw new HttpError(422, "licence_needed");
    const problem = passwordProblem(b.password, b.person.email);
    if (problem) throw new HttpError(422, "weak_password", problem);
    if (await userByEmail(b.person.email)) throw new HttpError(409, "email_taken");
    const invite = b.invite ? await peekAuthToken(pool, "client-invite", b.invite) : null;
    if (b.invite && !invite) throw new HttpError(410, "invitation_expired");
    const inviteOrg = invite?.data?.org as string | undefined;
    // an invitation is for a kind of company: a brokerage registers as one, a client company as a trading company
    const invited = inviteOrg ? (await pool.query<{ kind: string }>("select kind from orgs where id = $1", [inviteOrg])).rows[0] : undefined;
    if (invited && invited.kind !== b.kind) throw new HttpError(422, "invitation_kind");
    // the sign-in is made at Keycloak, with the password, and confirmed once the e-mail link is used
    const { id: userId, kcId } = await createAccount(pool as never, config, { email: b.person.email, name: b.person.name, password: b.password, emailVerified: false, lang: b.lang ?? "en" });
    try {
      const reg = { kind: b.kind, name: b.company.name, cr: b.company.cr, city: b.company.city, email: b.company.email, licence: b.company.licence, person: { name: b.person.name, role: b.person.role, email: b.person.email } };
      const parsed = parseArgs("registerCompany", [reg, inviteOrg], system);
      const out = await execute(pool, system, parsed.name, parsed.args, `register:${userId}`, { publicUrl: config.PUBLIC_URL });
      const made = out.result as { org: string; person: string };
      await pool.query("update people set user_id = $1 where id = $2", [userId, made.person]);
      // a new company: its screening and due diligence start now
      bus?.wakeChecks();
      if (b.invite) await useAuthToken(pool, "client-invite", b.invite);
      const token = await createAuthToken(pool, "verify", { userId, email: b.person.email });
      await queueMail(pool, b.person.email, "verify", { url: `${config.PUBLIC_URL}/verify-email/?token=${encodeURIComponent(token)}`, name: b.person.name }, b.lang ?? "en");
      reply.code(201);
      return { verify: true };
    } catch (e) {
      await pool.query("delete from users where id = $1", [userId]);
      await import("../auth/kc-admin").then((k) => k.deleteKcUser(config, kcId)).catch(() => undefined);
      throw e;
    }
  });

  route("POST", "/api/auth/verify", async (req, reply) => {
    const b = body(z.object({ token: z.string().max(100) }), req);
    const t = await useAuthToken(pool, "verify", b.token);
    if (!t?.user_id) throw new HttpError(410, "link_expired");
    await confirmEmail(pool as never, config, t.user_id);
    const u = await userById(t.user_id);
    return { ok: true, ...signInNext(u) };
  });

  route("POST", "/api/auth/verify/resend", async (req) => {
    const b = body(z.object({ email }), req);
    await limited(LIMITS.mailBy(`ip:${ipOf(req)}`));
    await limited(LIMITS.mail(b.email));
    const u = await userByEmail(b.email);
    if (u && !u.email_verified_at) {
      const token = await createAuthToken(pool, "verify", { userId: u.id, email: u.email });
      await queueMail(pool, u.email, "verify", { url: `${config.PUBLIC_URL}/verify-email/?token=${encodeURIComponent(token)}`, name: u.name }, u.lang as "en" | "ar");
    }
    return { ok: true };
  });

  // ---------------------------------------------------------------- signing in and out

  route("POST", "/api/auth/logout", async (req, reply) => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (s) {
      // signing out of Sila signs out of Keycloak too
      const r = (await pool.query<{ kc_refresh: string | null }>("select kc_refresh from sessions where id = $1", [s.id])).rows[0];
      if (r?.kc_refresh && keycloakOn(config)) await endAtIdp(await idpOf(config), open(config.APP_SECRET, "kc-refresh", r.kc_refresh)).catch(() => undefined);
      await endSession(pool, s.id);
    }
    reply.clearCookie(COOKIE, { path: "/" });
    return { ok: true };
  });

  route("GET", "/api/auth/me", async (req) => {
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    const u = await userById(s.userId);
    const seats = await seatsOf(u.id);
    // a sandbox (docs/adr/0017): Sila's admins can open any seat; the one in use may be someone else's
    const admin = sandboxOn(config) ? await silaAdminSeat(pool, u.id) : null;
    const acting = admin && s.sandboxBy && s.person ? (await pool.query<{ person: Person; org: Org }>(
      "select p.data as person, o.data as org from people p join orgs o on o.id = p.org where p.id = $1 and not p.\"left\"", [s.person])).rows[0] : undefined;
    return {
      user: { id: u.id, email: u.email, name: u.name, lang: u.lang },
      // the second factor is Keycloak's: set up there, asked there
      mfa: { enabled: u.mfa_on, done: true },
      // the day's e-mail of what is new for them (actions.ts sendDigests): on unless they turned it off
      mail: { daily: (seats.find((x) => x.person.id === s.person) ?? seats[0])?.person.daily !== false },
      seats: seats.map(seatView), seat: s.person, csrf: csrfFor(config.APP_SECRET, s.id), expiresAt: s.expiresAt,
      ...(admin ? { sandbox: { acting: acting ? seatView(acting) : null } } : {}),
    };
  });

  /**
   * Everything Sila holds about the signed-in person, as one file (the right of access and to portability: GDPR Art. 15
   * and 20, CITRA's data privacy regulation): the account, the seats at each company, the sessions, the signatures they
   * made, the documents they sent and the messages they wrote. What other parties put on files is theirs, and isn't here.
   */
  route("GET", "/api/auth/my-data", async (req, reply) => {
    const s = await sessionFor(req);
    const u = (await pool.query("select id, email, username, name, lang, email_verified_at, last_login_at, mfa_on, created_at from users where id = $1", [s.userId])).rows[0];
    const people = (await pool.query<{ id: string; org: string; data: Person; left: boolean }>("select id, org, data, \"left\" from people where user_id = $1", [s.userId])).rows;
    const ids = people.map((p) => p.id);
    const q = async (sql: string, args: unknown[]) => (await pool.query(sql, args)).rows;
    const out = {
      exportedAt: new Date().toISOString(),
      account: u,
      seats: people.map((p) => ({ person: p.id, company: p.org, name: p.data.name, role: p.data.role, email: p.data.email, admin: !!p.data.admin, left: p.left })),
      sessions: await q("select created_at, last_seen_at, expires_at, ip, user_agent from sessions where user_id = $1 order by created_at", [s.userId]),
      signatures: await q("select title, method, state, signed_at, ip, user_agent, digest from signatures where user_id = $1 order by created_at", [s.userId]),
      documentsSent: await q("select id, data->>'type' as type, data->>'number' as number, shipment, data->>'at' as at from docs where data->>'person' = any($1) order by created_at", [ids]),
      messagesWritten: await q("select id, data->'text' as text, from_org, to_org, shipment, at from messages where data->>'by' = any($1) order by at", [ids]),
    };
    reply.header("cache-control", "no-store").header("content-disposition", `attachment; filename="sila-my-data-${out.exportedAt.slice(0, 10)}.json"`);
    return out;
  });

  /** How the person signs in, as Keycloak holds it: the account page lists it, and opens Keycloak's steps to change it. */
  route("GET", "/api/auth/credentials", async (req) => {
    const s = await sessionFor(req);
    const u = await userById(s.userId);
    if (!u.kc_id || !keycloakOn(config)) return { password: false, codes: [], recovery: false, passkeys: [] };
    const list = await kcCredentialList(config, u.kc_id).catch((e) => { throw new HttpError(502, "sign_in_unavailable", String(e)); });
    const when = (d?: number) => (d ? new Date(d).toISOString() : null);
    return {
      password: list.some((c) => c.type === "password"),
      codes: list.filter((c) => c.type === "otp").map((c) => ({ id: c.id, name: c.userLabel ?? "", createdAt: when(c.createdDate) })),
      recovery: list.some((c) => c.type === "recovery-authn-codes"),
      passkeys: list.filter((c) => c.type === "webauthn-passwordless").map((c) => ({ id: c.id, name: c.userLabel ?? "", createdAt: when(c.createdDate) })),
    };
  });

  route("POST", "/api/auth/seat", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ person: z.string().max(120) }), req);
    const seat = (await seatsOf(s.userId)).find((x) => x.person.id === b.person);
    if (!seat) throw new HttpError(403, "not_your_seat");
    await pool.query("update sessions set person = $2, sandbox_by = null, idle_seconds = least(idle_seconds, $3) where id = $1", [s.id, seat.person.id, idleFor(strictSeat(seat.org))]);
    return { ok: true, seat: seatView(seat) };
  });

  // ---------------------------------------------------------------- the person's own e-mail

  /** A new address for the signed-in person, theirs alone to give: a link goes to it, and nothing changes until it's opened. */
  route("POST", "/api/auth/email", async (req) => {
    const s = await sessionFor(req);
    const b = body(z.object({ email }), req);
    await limited(LIMITS.mailBy(`user:${s.userId}`));
    await limited(LIMITS.mail(b.email));
    const u = await userById(s.userId);
    if (u.email.toLowerCase() === b.email) throw new HttpError(422, "same_email");
    if (await userByEmail(b.email)) throw new HttpError(409, "email_taken");
    const token = await createAuthToken(pool, "email", { userId: u.id, email: b.email });
    await queueMail(pool, b.email, "emailChange", { url: `${config.PUBLIC_URL}/verify-email/?change=${encodeURIComponent(token)}`, name: u.name }, u.lang as "en" | "ar");
    return { ok: true };
  });

  /** The link opened: the address is the person's, at Keycloak, on the account, and at every company they work for. */
  route("POST", "/api/auth/email/confirm", async (req) => {
    const b = body(z.object({ token: z.string().max(100) }), req);
    const t = await peekAuthToken(pool, "email", b.token);
    if (!t?.user_id || !t.email) throw new HttpError(410, "link_expired");
    const u = await userById(t.user_id);
    if (!u || u.disabled_at) throw new HttpError(410, "link_expired");
    const other = await userByEmail(t.email);
    if (other && other.id !== u.id) throw new HttpError(409, "email_taken");
    if (!(await useAuthToken(pool, "email", b.token))) throw new HttpError(410, "link_expired");
    await moveEmail(pool as never, config, u.id, t.email);
    for (const seat of await seatsOf(u.id)) {
      await execute(pool, { kind: "system", actor: { org: seat.org.id, person: seat.person.id } }, "setOwnEmail", [t.email], `own-email:${t.id}:${seat.person.id}`, { publicUrl: config.PUBLIC_URL });
    }
    // the old address hears of it, in case it wasn't them
    await queueMail(pool, u.email, "emailChanged", { to: t.email }, u.lang as "en" | "ar");
    return { ok: true, email: t.email };
  });

  // ---------------------------------------------------------------- passwords

  route("POST", "/api/auth/password/forgot", async (req) => {
    const b = body(z.object({ email }), req);
    await limited(LIMITS.mailBy(`ip:${ipOf(req)}`));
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
    // at Keycloak, which signs the person out everywhere; the link proves the address
    await setPassword(pool as never, config, u.id, b.password);
    await confirmEmail(pool as never, config, u.id);
    await queueMail(pool, u.email, "passwordChanged", {}, u.lang as "en" | "ar");
    return { ok: true, ...signInNext(u) };
  });

  // ---------------------------------------------------------------- invitations

  route("GET", "/api/auth/invite", async (req) => {
    const token = String((req.query as { token?: string }).token ?? "");
    const t = await peekAuthToken(pool, "invite", token) ?? await peekAuthToken(pool, "client-invite", token);
    if (!t) throw new HttpError(410, "invitation_expired");
    if (t.purpose === "client-invite") {
      const o = await pool.query<{ data: Org }>("select data from orgs where id = $1", [t.data?.org]);
      // a broker's client company, or an importer's broker: the kind of company it registers as, and who invited it
      const broker = o.rows[0]?.data.kind === "broker";
      const m = await pool.query<{ by: string }>(`select ${broker ? "importer" : "broker"} as by from mandates where ${broker ? "broker" : "importer"} = $1 and data->>'state' = 'pending' order by id limit 1`, [t.data?.org]);
      const by = m.rows[0] ? (await pool.query<{ data: Org }>("select data from orgs where id = $1", [m.rows[0].by])).rows[0]?.data.short ?? null : null;
      return { kind: broker ? "broker" : "client", email: t.email, org: o.rows[0]?.data.short ?? null, orgName: o.rows[0]?.data.name ?? null, by };
    }
    const p = await pool.query<{ data: Person }>("select data from people where id = $1", [t.person]);
    const o = p.rows[0] ? await pool.query<{ data: Org }>("select data from orgs where id = $1", [p.rows[0].data.org]) : null;
    return { kind: "colleague", email: t.email, name: p.rows[0]?.data.name ?? null, org: o?.rows[0]?.data.short ?? null, existing: !!(t.email && (await userByEmail(t.email))?.email_verified_at) };
  });

  route("POST", "/api/auth/invite/accept", async (req, reply) => {
    const b = body(z.object({ token: z.string().max(100), password: password.optional() }), req);
    const t = await peekAuthToken(pool, "invite", b.token);
    if (!t?.person || !t.email) throw new HttpError(410, "invitation_expired");
    const p = await pool.query<{ data: Person; user_id: string | null }>("select data, user_id from people where id = $1", [t.person]);
    const person = p.rows[0]?.data;
    if (!person || person.left) throw new HttpError(410, "invitation_expired");
    let u = await userByEmail(t.email);
    const fresh = () => {
      if (!b.password) throw new HttpError(422, "password_needed");
      const problem = passwordProblem(b.password, t.email!);
      if (problem) throw new HttpError(422, "weak_password", problem);
      return b.password;
    };
    if (!u) {
      // the invitation came to this address: it is confirmed
      const made = await createAccount(pool as never, config, { email: t.email, name: person.name.en, password: fresh(), emailVerified: true });
      u = await userById(made.id);
    } else if (!u.email_verified_at) {
      // an account made with this address but never confirmed: whoever made it chose its password, and this invitation
      // is the first proof of the mailbox. Its sign-in is replaced by one the invitee sets, then the address confirmed
      await giveSignIn(pool as never, config, u.id, { email: t.email, name: person.name.en, password: fresh(), emailVerified: true });
      // nothing it set up unconfirmed comes with it: its sessions, its links, the seats it registered
      await pool.query("delete from sessions where user_id = $1", [u.id]);
      await pool.query("update auth_tokens set used_at = now() where user_id = $1 and used_at is null", [u.id]);
      await pool.query("update people set user_id = null where user_id = $1", [u.id]);
      await confirmEmail(pool as never, config, u.id);
    }
    await tx(pool, async (q) => {
      if (!(await useAuthToken(q, "invite", b.token))) throw new HttpError(410, "invitation_expired");
      await q.query("update people set user_id = $1 where id = $2", [u!.id, person.id]);
    });
    const claim = t.data?.claim as string | undefined;
    if (claim) {
      // a party's account asked for from its request link: its company joins Sila, its verification starts
      await execute(pool, { kind: "system", actor: { org: person.org, person: person.id } }, "claimAccount", [person.org, String(t.data?.name ?? "")], `claim:${claim}`, { publicUrl: config.PUBLIC_URL });
      return { ok: true, ...signInNext(u, "/trade/") };
    }
    // in from the invitation: the team no longer shows them as invited
    await execute(pool, { kind: "system", actor: { org: person.org, person: person.id } }, "joined", [], `joined:${person.id}`, { publicUrl: config.PUBLIC_URL });
    return { ok: true, ...signInNext(u) };
  });

  /**
   * A supplier, forwarder, carrier or bank asking for an account from its request link. Holding the link proves nothing
   * about the mailbox: whoever asked for the documents holds it too, and links get passed on. So Sila e-mails the
   * company's contact on record a one-time link, and the account is made only from that (invite/accept, with the
   * claim it carries).
   */
  route("POST", "/api/auth/claim", async (req) => {
    const b = body(z.object({ link: z.string().max(100), name: z.string().trim().min(2).max(200) }), req);
    await limited(LIMITS.register(ipOf(req)));
    const r = await pool.query<{ id: string; data: { to: string; shipment: string } }>("select id, data from requests where token_hash = $1", [sha256hex(b.link)]);
    const request = r.rows[0];
    if (!request) throw new HttpError(404, "link_not_found");
    await limited(LIMITS.claim(request.id));
    const org = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [request.data.to])).rows[0]?.data;
    // only a company that works from links can ask: never customs, an agency, Sila or a brokerage (they register)
    if (!org || !CLAIMABLE.has(org.kind)) throw new HttpError(409, "not_claimable");
    if (org.member) throw new HttpError(409, "already_claimed");
    const people = await pool.query<{ data: Person; user_id: string | null }>("select data, user_id from people where org = $1 and not \"left\" order by (data->>'admin')::boolean is not true, id", [request.data.to]);
    const contact = people.rows[0];
    if (!contact?.data.email) throw new HttpError(409, "no_contact");
    if (contact.user_id) throw new HttpError(409, "already_claimed");
    const token = await createAuthToken(pool, "invite", { email: contact.data.email, person: contact.data.id, data: { claim: request.id, name: b.name } });
    await queueMail(pool, contact.data.email, "claim", { url: `${config.PUBLIC_URL}/accept/?token=${encodeURIComponent(token)}`, org: org.short }, ARABIC.has(org.country) ? "ar" : "en");
    bus?.wakeMailer();
    return { sent: true };
  });
}
