import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import { domainEntry, IDLE, idleCap, ipAllowed, ipEntry, logFor, securityOf, whoOf, type Security } from "../auth/company-security";
import { keycloakOn } from "../auth/accounts";
import { signOutKcUser } from "../auth/kc-admin";
import { idleFor } from "../auth/sessions";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";

// A company's security, for its admins (as CargoX's company security settings): its sign-in rules
// (auth/company-security.ts), signing everyone out, and its activity log, the sign-ins in it, to read and to download.
// A company's admin only, signed in (an API key changes none of it), at a trading company or a brokerage.

const MAX_LIST = 20;

export function companyRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const adminOf = async (req: FastifyRequest, write = false) => {
    const w = await who(pool, config, req, { write, link: false });
    if (w.kind !== "seat" || w.key) throw new HttpError(403, "signed_in_only");
    if (w.org.kind !== "trading" && w.org.kind !== "broker") throw new HttpError(403, "companies_only");
    if (!w.person.admin) throw new HttpError(403, "not_admin", "Only an admin of the company changes its security");
    return w;
  };

  route("GET", "/api/company/security", async (req) => {
    const w = await adminOf(req);
    return { ...(await securityOf(pool, w.org.id)), idleChoices: IDLE, yourAddress: req.ip };
  });

  route("POST", "/api/company/security", async (req) => {
    const w = await adminOf(req, true);
    const p = z.object({
      idleMinutes: z.number().int().nullable().refine((n) => n === null || (IDLE as readonly number[]).includes(n)),
      domains: z.array(z.string().max(260)).max(MAX_LIST),
      ipAllow: z.array(z.string().max(60)).max(MAX_LIST),
    }).strict().safeParse(req.body);
    if (!p.success) throw new HttpError(422, "invalid", p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    const domains = [...new Set(p.data.domains.map((d) => d.trim()).filter(Boolean))];
    const ips = [...new Set(p.data.ipAllow.map((d) => d.trim()).filter(Boolean))];
    const badDomain = domains.find((d) => !domainEntry(d)), badIp = ips.find((d) => !ipEntry(d));
    if (badDomain) throw new HttpError(422, "bad_domain", `${badDomain} isn't a domain, such as example.com.kw`);
    if (badIp) throw new HttpError(422, "bad_address", `${badIp} isn't an address or a range, such as 203.0.113.7 or 203.0.113.0/24`);
    const next: Security = { idleMinutes: p.data.idleMinutes, domains: domains.map((d) => domainEntry(d)!), ipAllow: ips.map((d) => ipEntry(d)!) };
    // the team as it is: an address outside the domains is the admin's to change first, so the rule holds for everyone
    if (next.domains.length) {
      const outside = (await pool.query<{ email: string }>(`select email from people where org = $1 and not "left" and email is not null and email <> ''`, [w.org.id])).rows
        .map((r) => r.email).filter((e) => !next.domains.includes(e.trim().toLowerCase().split("@").pop() ?? ""));
      if (outside.length) throw new HttpError(422, "team_outside_domains", `Some of your team's addresses are at other domains: ${outside.slice(0, 5).join(", ")}${outside.length > 5 ? "…" : ""}`);
    }
    const was = await securityOf(pool, w.org.id);
    await pool.query(`insert into org_security (org, idle_minutes, domains, ip_allow, updated_by, updated_at) values ($1, $2, $3, $4, $5, now())
      on conflict (org) do update set idle_minutes = $2, domains = $3, ip_allow = $4, updated_by = $5, updated_at = now()`, [w.org.id, next.idleMinutes, next.domains, next.ipAllow, w.person.id]);
    // sign-ins already open keep to a shorter idle time from now
    if (next.idleMinutes) await pool.query(`update sessions set idle_seconds = least(idle_seconds, $2) where person in (select id from people where org = $1)`, [w.org.id, idleCap(idleFor(false), next)]);
    const said: { en: string; ar: string }[] = [];
    if (was.idleMinutes !== next.idleMinutes) said.push(next.idleMinutes ? { en: `idle sign-out after ${next.idleMinutes} minutes`, ar: `الخروج بعد ${next.idleMinutes} دقيقة دون نشاط` } : { en: "idle sign-out as Sila sets it", ar: "الخروج دون نشاط كما تضبطه صلة" });
    if (was.domains.join() !== next.domains.join()) said.push(next.domains.length ? { en: `team addresses at ${next.domains.join(", ")}`, ar: `عناوين الفريق في ${next.domains.join("، ")}` } : { en: "team addresses at any domain", ar: "عناوين الفريق في أي نطاق" });
    if (was.ipAllow.join() !== next.ipAllow.join()) said.push(next.ipAllow.length ? { en: `work from ${next.ipAllow.join(", ")} (admins from anywhere)`, ar: `العمل من ${next.ipAllow.join("، ")} (المسؤولون من أي مكان)` } : { en: "work from any address", ar: "العمل من أي عنوان" });
    if (said.length) await logFor(pool, w.org, whoOf(w.person, w.org), { en: `Changed the sign-in rules: ${said.map((x) => x.en).join("; ")}`, ar: `غيّر قواعد الدخول: ${said.map((x) => x.ar).join("؛ ")}` });
    // an admin who sets a list their own address isn't on is told (they work on, as admins do)
    return { ...next, idleChoices: IDLE, yourAddress: req.ip, youAreOutside: !ipAllowed(next.ipAllow, req.ip) };
  });

  /** Everyone at the company signed out now, but the admin doing it; whoever works only here signs in again at Keycloak too. */
  route("POST", "/api/company/sign-out", async (req) => {
    const w = await adminOf(req, true);
    const ended = await pool.query<{ user_id: string }>(`delete from sessions where person in (select id from people where org = $1) and id <> $2 returning user_id`, [w.org.id, w.session.id]);
    const users = [...new Set(ended.rows.map((r) => r.user_id))];
    if (keycloakOn(config) && users.length) {
      const only = (await pool.query<{ kc_id: string }>(`select u.kc_id from users u where u.id = any($1) and u.kc_id is not null and u.id <> $2
          and not exists (select 1 from people p where p.user_id = u.id and not p."left" and p.org <> $3)`, [users, w.session.userId, w.org.id])).rows;
      for (const u of only) await signOutKcUser(config, u.kc_id).catch((e) => req.log.warn({ err: (e as Error).message }, "keycloak sign-out"));
    }
    const n = ended.rowCount ?? 0;
    await logFor(pool, w.org, whoOf(w.person, w.org), { en: `Signed everyone out (${n} sign-in${n === 1 ? "" : "s"} ended)`, ar: `أخرج الجميع (انتهى ${n} من جلسات الدخول)` });
    return { ended: n };
  });

  /** The company's activity log, newest first, 50 at a time; `before` the last one's time, `q` words in it. */
  route("GET", "/api/company/activity", async (req) => {
    const w = await adminOf(req);
    const q = z.object({ before: z.string().datetime().optional(), q: z.string().max(100).optional() }).safeParse(req.query);
    if (!q.success) throw new HttpError(422, "invalid");
    const like = q.data.q?.trim() ? `%${q.data.q.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const rows = (await pool.query<{ data: { at: string; who: unknown; what: unknown } }>(
      `select data from audit where org = $1 and ($2::timestamptz is null or at < $2) and ($3::text is null or (data->'who')::text ilike $3 or (data->'what')::text ilike $3)
        order by at desc limit 51`, [w.org.id, q.data.before ?? null, like])).rows.map((r) => r.data);
    return { rows: rows.slice(0, 50), more: rows.length > 50 };
  });

  /** The same, the last year of it, as a CSV file in the asker's language. */
  route("GET", "/api/company/activity.csv", async (req, reply) => {
    const w = await adminOf(req);
    const lang = (req.query as { lang?: string }).lang === "ar" ? "ar" : "en";
    const rows = (await pool.query<{ data: { at: string; who: Record<string, string>; what: Record<string, string> } }>(
      "select data from audit where org = $1 and at > now() - interval '1 year' order by at desc limit 50000", [w.org.id])).rows.map((r) => r.data);
    // a cell a spreadsheet would run as a formula starts with a quote instead
    const cell = (s: string) => { const t = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const head = lang === "ar" ? ["الوقت (UTC)", "من", "ماذا"] : ["When (UTC)", "Who", "What"];
    const csv = "﻿" + [head, ...rows.map((r) => [r.at, r.who?.[lang] ?? r.who?.en ?? "", r.what?.[lang] ?? r.what?.en ?? ""])].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
    const name = `sila-activity-${w.org.id}-${new Date().toISOString().slice(0, 10)}.csv`;
    await logFor(pool, w.org, whoOf(w.person, w.org), { en: "Downloaded the activity log", ar: "نزّل سجل النشاط" });
    return reply.header("content-type", "text/csv; charset=utf-8").header("content-disposition", `attachment; filename="${name}"`).header("cache-control", "private, no-store").send(csv);
  });
}
