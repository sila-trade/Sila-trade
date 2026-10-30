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
import { hit } from "../auth/ratelimit";
import { readBlob } from "../core/blobs";
import { projection, type Viewer } from "../core/projection";
import { Zip } from "../lib/zip";
import { DOC } from "@core/catalog";
import type { Doc, DocType, Shipment } from "@core/types";

// A company's security, for its admins (as CargoX's company security settings): its sign-in rules
// (auth/company-security.ts), signing everyone out, and its activity log, the sign-ins in it, to read and to download.
// A company's admin only, signed in (an API key changes none of it), at a trading company or a brokerage.

const MAX_LIST = 20;
/** what one export holds at most: the files (newest first) and their documents' bytes */
const EXPORT = { files: 2000, bytes: 2 * 1024 ** 3 };
// a cell a spreadsheet would run as a formula starts with a quote instead
const cell = (s: unknown) => { const v = s == null ? "" : String(s); const t = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const csvOf = (rows: unknown[][]) => "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
const extOf = (mime: string) => (mime === "application/pdf" ? "pdf" : mime === "image/png" ? "png" : mime === "image/jpeg" ? "jpg" : "bin");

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

  /**
   * Everyone at the company signed out now, but the admin doing it; whoever works only here signs in again at Keycloak
   * too. A sign-in is the person's, not the seat's: one working at another company too is signed out of it as well, or
   * they would switch back into this one without signing in.
   */
  route("POST", "/api/company/sign-out", async (req) => {
    const w = await adminOf(req, true);
    const ended = await pool.query<{ user_id: string }>(`delete from sessions where id <> $2 and (person in (select id from people where org = $1)
        or user_id in (select user_id from people where org = $1 and not "left" and user_id is not null)) returning user_id`, [w.org.id, w.session.id]);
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
    const head = lang === "ar" ? ["الوقت (UTC)", "من", "ماذا"] : ["When (UTC)", "Who", "What"];
    const csv = csvOf([head, ...rows.map((r) => [r.at, r.who?.[lang] ?? r.who?.en ?? "", r.what?.[lang] ?? r.what?.en ?? ""])]);
    const name = `sila-activity-${w.org.id}-${new Date().toISOString().slice(0, 10)}.csv`;
    await logFor(pool, w.org, whoOf(w.person, w.org), { en: "Downloaded the activity log", ar: "نزّل سجل النشاط" });
    return reply.header("content-type", "text/csv; charset=utf-8").header("content-disposition", `attachment; filename="${name}"`).header("cache-control", "private, no-store").send(csv);
  });

  /**
   * Everything the company holds on Sila, as folders in one ZIP: the company (its details, team and activity log), its
   * papers, and each file it is on with the documents it sees there, every version. Read as the company reads Sila
   * (nothing another party keeps to itself), the newest 2,000 files, up to 2 GB; one export a company an hour.
   */
  route("GET", "/api/company/export", async (req, reply) => {
    const w = await adminOf(req);
    if (!(await hit(pool, { key: `export:${w.org.id}`, max: 1, windowSeconds: 3600 }))) throw new HttpError(429, "too_many_attempts", "One export an hour: try again later");
    const v: Viewer = { kind: "seat", ws: w.caller.ws, org: w.org.id, person: w.person.id };
    const st = await projection(pool, v, { history: true });
    const files = [...st.shipments].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, EXPORT.files);
    const top = `${w.org.short.en.replace(/[\\/]/g, "-")} (${w.org.id})`;
    const day = new Date().toISOString().slice(0, 10);
    await logFor(pool, w.org, whoOf(w.person, w.org), { en: "Downloaded everything the company holds on Sila", ar: "نزّل كل ما تحفظه الشركة على صلة" });
    reply.raw.writeHead(200, { "content-type": "application/zip", "content-disposition": `attachment; filename="Sila-${w.org.id}-${day}.zip"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" });
    const write = (b: Buffer) => new Promise<void>((ok, bad) => reply.raw.write(b, (e) => (e ? bad(e) : ok())));
    const zip = new Zip(write);
    // a number such as INV/2026/014 names one file, not folders
    const name = (d: Doc) => `${DOC[d.type as DocType]?.name.en ?? d.type}${d.number ? ` ${d.number.replace(/[\\/]/g, "-")}` : ""}`;
    let bytes = 0;
    const put = async (path: string, d: Doc) => {
      const sha = d.file?.sha256;
      if (!sha || bytes > EXPORT.bytes) return;
      const f = await readBlob(pool, sha);
      if (!f) return;
      bytes += f.bytes.length;
      await zip.add(`${path} v${d.version ?? 1}.${extOf(f.mime)}`, f.bytes, new Date(d.at));
    };
    try {
      await zip.add(`${top}/Company.json`, Buffer.from(JSON.stringify({ exported: new Date().toISOString(), by: w.person.name.en, company: st.orgs[w.org.id] }, null, 2)));
      const team = Object.values(st.people).filter((p) => p.org === w.org.id);
      await zip.add(`${top}/Team.csv`, Buffer.from(csvOf([["Name", "E-mail", "Title", "Admin", "Customs broker licence", "Invited", "Left"],
        ...team.map((p) => [p.name.en, p.email, p.role?.en, p.admin ? "yes" : "", p.licence ?? "", p.invited ?? "", p.left ? "yes" : ""])])));
      const log = (await pool.query<{ data: { at: string; who: { en: string }; what: { en: string } } }>("select data from audit where org = $1 order by at desc limit 50000", [w.org.id])).rows.map((r) => r.data);
      await zip.add(`${top}/Activity log.csv`, Buffer.from(csvOf([["When (UTC)", "Who", "What"], ...log.map((r) => [r.at, r.who?.en, r.what?.en])])));
      for (const d of Object.values(st.docs).filter((x) => x.source === "papers" && x.submittedBy === w.org.id)) await put(`${top}/Papers/${name(d)}`, d);
      const party = (id?: string) => (id ? st.orgs[id]?.short.en ?? id : undefined);
      for (const s of files) {
        const dir = `${top}/Files/${s.id}`;
        const docs = s.docs.map((id) => st.docs[id]).filter((d): d is Doc => !!d && d.source !== "papers");
        await zip.add(`${dir}/File.json`, Buffer.from(JSON.stringify(fileSummary(s, st.docs, party, name), null, 2)));
        for (const d of docs) await put(`${dir}/Documents/${name(d)}`, d);
      }
      await zip.end();
    } catch (e) { req.log.error({ err: (e as Error).message }, "company export"); }
    reply.raw.end();
    return reply;
  });
}

/** A file as its export's File.json says it: who is on it, where it stands, and what its checklist holds. */
function fileSummary(s: Shipment, docs: Record<string, Doc>, party: (id?: string) => string | undefined, name: (d: Doc) => string) {
  return {
    file: s.id, opened: s.createdAt, mode: s.mode, post: s.post, eta: s.eta, cancelled: !!s.cancelled,
    importer: party(s.importer), exporter: party(s.exporter), broker: party(s.broker), forwarder: party(s.forwarder), line: party(s.line),
    declaration: s.declaration.state,
    checklist: s.checklist.map((i) => ({ document: DOC[i.type as DocType]?.name.en ?? i.type, doc: i.doc && docs[i.doc] ? name(docs[i.doc]) : null })),
  };
}
