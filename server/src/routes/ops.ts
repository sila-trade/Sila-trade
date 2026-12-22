import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { permsOf } from "@core/roles";
import type { Person } from "@core/types";
import { staffWith } from "../http/staff";
import { OPERATOR } from "@core/gov";
import { reservedEmail } from "@core/banks";
import type { Pool } from "pg";
import { NETWORKS, type Config } from "../config";
import { chainFrom, recordsFrom } from "../chain/chain";
import { clients } from "../ledger/anchor";
import { HttpError } from "../core/execute";
import { safeEqual } from "../auth/crypto";
import { sendError, who } from "../http/caller";
import { opsStatus, type Jobs } from "../ops/status";
import { connectGmail, consentUrl, gmailLink, pendingConsent, spendConsent, stateOk } from "../mail/gmail";

// Is the background work keeping up? An uptime monitor asks `/api/health/jobs` (503 and how many checks are stuck; their
// names only to the stack's monitor, which sends MONITOR_TOKEN: which source fails is Sila's own business);
// Sila's admin sees each check in detail at `/api/ops`, and how Sila's e-mail goes out at `/api/admin/mail`, where it
// connects the Gmail account Sila sends from (once, on Google's consent page).

export function opsRoutes(app: FastifyInstance, pool: Pool, config: Config, jobs: Jobs) {
  const route = (method: "GET", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });

  // the public probe answers from one look every 30 seconds, however often it is asked (and never wakes the database
  // more often than that); Sila's own view below looks each time
  let probed: { at: number; p: ReturnType<typeof opsStatus> } | null = null;
  const probe = () => {
    if (!probed || Date.now() - probed.at > 30_000) {
      const p = opsStatus(pool, config, jobs);
      probed = { at: Date.now(), p };
      p.catch(() => { if (probed?.p === p) probed = null; });
    }
    return probed.p;
  };
  const monitor = (req: FastifyRequest) => {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization ?? "");
    return !!config.MONITOR_TOKEN && !!m && safeEqual(m[1], config.MONITOR_TOKEN);
  };
  route("GET", "/api/health/jobs", async (req, reply) => {
    const s = await probe();
    reply.header("cache-control", "no-store");
    if (!s.ok) reply.code(503);
    const stuck = s.checks.filter((c) => !c.ok).map((c) => c.name);
    return monitor(req) ? { ok: s.ok, stuck: stuck.length, names: stuck } : { ok: s.ok, stuck: stuck.length };
  });

  const admin = async (req: FastifyRequest, perm: "ops" | "mail") => {
    const w = staffWith(await who(pool, config, req, { link: false }), [perm]);
    return w.viewer as Extract<typeof w.viewer, { kind: "seat" }>;
  };

  route("GET", "/api/ops", async (req) => {
    await admin(req, "ops");
    return opsStatus(pool, config, jobs);
  });

  // Sila's own figures across every file, for its staff (the owner, 11 December: "for now to sila admins windows as
  // analytics, later it will be data for ministries"): the duty customs asked for, by the month the declaration was
  // filed; the files of each supplier; and how long the goods took from filing, and from arrival, to their release.
  // Counts and sums only, the last twelve months
  route("GET", "/api/admin/analytics", async (req) => {
    await admin(req, "ops");
    // (a month's sum is of the files with customs' payment request in, said beside how many those are: audit 4 PS-09)
    const duty = (await pool.query<{ month: string; files: string; priced: string; amount: string | null }>(
      `select to_char((data->'declaration'->>'filedAt')::timestamptz at time zone 'Asia/Kuwait', 'YYYY-MM') as month, count(*) as files,
        count(*) filter (where data->'declaration'->'duty'->>'amount' is not null) as priced,
        sum((data->'declaration'->'duty'->>'amount')::numeric) as amount
       from shipments where not cancelled and data->'declaration'->>'filedAt' is not null
         and (data->'declaration'->>'filedAt')::timestamptz > now() - interval '12 months'
       group by 1 order by 1 desc`)).rows;
    const suppliers = (await pool.query<{ org: string; files: string; released: string }>(
      `select exporter as org, count(*) as files, count(*) filter (where decl_state = 'released' or data->'declaration'->'release' is not null) as released
       from shipments where not cancelled and created_at > now() - interval '12 months' group by exporter order by count(*) desc, exporter limit 25`)).rows;
    const clearance = (await pool.query<{ month: string; files: string; filed: string | null; arrival: string | null }>(
      `select to_char((data->'declaration'->'release'->>'on')::date, 'YYYY-MM') as month, count(*) as files,
        avg((data->'declaration'->'release'->>'on')::date - ((data->'declaration'->>'filedAt')::timestamptz at time zone 'Asia/Kuwait')::date) as filed,
        avg((data->'declaration'->'release'->>'on')::date - ((data->>'eta')::timestamptz at time zone 'Asia/Kuwait')::date) filter (where data->>'eta' is not null) as arrival
       -- (the arrival as Kuwait's day, as the filing: stored as Kuwait's midnight, the day before in UTC; SIM-S3-017)
       from shipments where not cancelled and data->'declaration'->'release'->>'on' is not null
         and (data->'declaration'->'release'->>'on')::date > (now() - interval '12 months')::date
       group by 1 order by 1 desc`)).rows;
    const n = (x: string | null) => (x === null ? null : Number(x));
    return {
      // (no duty recorded in a month: none of its files has customs' payment request yet, which isn't a duty of nothing)
      duty: duty.map((r) => ({ month: r.month, files: Number(r.files), priced: Number(r.priced), amount: n(r.amount) })),
      suppliers: suppliers.map((r) => ({ org: r.org, files: Number(r.files), released: Number(r.released) })),
      clearance: clearance.map((r) => ({ month: r.month, files: Number(r.files), filed: n(r.filed), arrival: n(r.arrival) })),
    };
  });

  // how Sila's e-mail goes out: the transport, the account it sends from, where replies go, what is waiting or failing
  route("GET", "/api/admin/mail", async (req) => {
    await admin(req, "mail");
    const counts = (await pool.query<{ status: string; n: string }>("select status, count(*) as n from outbox where kind in ('account', 'mail') group by status")).rows;
    const last = (await pool.query<{ last_error: string | null }>("select last_error from outbox where last_error is not null order by id desc limit 1")).rows[0]?.last_error ?? null;
    return { transport: config.MAIL_TRANSPORT, gmail: config.MAIL_TRANSPORT === "gmail" ? { ready: !!(config.GMAIL_CLIENT_ID && config.GMAIL_CLIENT_SECRET), account: await gmailLink(pool) } : undefined,
      replyTo: config.MAIL_REPLY_TO ?? null, counts: Object.fromEntries(counts.map((x) => [x.status, Number(x.n)])), lastError: last };
  });

  // (an account e-mail's links carry who opens them in: a password reset, an invitation, a change of address. Sila's staff
  // read the sandbox's mail without them, and never take an account through it; audit SEC-A003)
  const withheld = (text: string) => text.replace(/https?:\/\/\S+/g, "[link withheld]");

  // the last fifty e-mails, or those to an address: when, to whom, what, and whether it went (and why not). The text
  // only in a sandbox, which keeps the links in it (outbox.ts): elsewhere they are gone once it is out
  route("GET", "/api/admin/mail/recent", async (req) => {
    await admin(req, "mail");
    const to = String((req.query as { to?: string }).to ?? "").trim().toLowerCase().slice(0, 200);
    const { rows } = await pool.query<{ id: number; kind: string; status: string; at: Date; sent: Date | null; error: string | null; to: string | null; subject: string | null; text: string | null; held: string | null; seen: boolean | null; into: string | null; together: number | null }>(
      `select o.id, o.kind, o.status, o.created_at as at, o.sent_at as sent, o.last_error as error,
          coalesce(o.payload->'rendered'->>'to', o.payload->>'to', m.data->>'email') as "to",
          coalesce(o.payload->'rendered'->>'subject', m.data->'subject'->>'en', o.payload->>'template') as subject,
          o.payload->'rendered'->>'text' as text, o.payload->>'held' as held, (o.payload->>'seen')::boolean as seen, o.payload->>'into' as "into", (o.payload->>'together')::int as together
        from outbox o left join mails m on o.kind = 'mail' and m.id = o.ref
        where o.kind in ('account', 'mail') and ($1 = '' or lower(coalesce(o.payload->'rendered'->>'to', o.payload->>'to', m.data->>'email', '')) like '%' || $1 || '%')
        order by o.id desc limit 50`, [to.replace(/[\\%_]/g, (c) => `\\${c}`)]);
    const sandbox = config.SANDBOX === "on";
    return rows.map((r) => ({ id: r.id, status: r.status, at: r.at, sent: r.sent, to: r.to, subject: r.subject, error: r.error,
      ...(r.held ? { held: r.held } : {}), ...(r.seen ? { seen: true } : {}), ...(r.into ? { into: Number(r.into) } : {}), ...(r.together ? { together: r.together } : {}),
      ...(r.status === "skipped" && r.to && reservedEmail(r.to) ? { example: true } : {}), ...(sandbox && r.text ? { text: r.kind === "account" ? withheld(r.text) : r.text } : {}) }));
  });

  // the public chain (docs/adr/0022): the network planned or connected, what is recorded and what is on chain, the
  // relayer's balance when connected; and the companies and keys there
  route("GET", "/api/admin/chain", async (req) => {
    await admin(req, "ops");
    const ch = chainFrom(config), recording = !!recordsFrom(config);
    const net = config.CHAIN_NETWORK ? { id: config.CHAIN_NETWORK, ...NETWORKS[config.CHAIN_NETWORK] } : null;
    const acts = (await pool.query<{ kind: string; state: string; n: number }>("select kind, state, count(*)::int as n from chain_acts group by kind, state")).rows;
    const n = (q: string) => pool.query<{ n: number }>(q).then((r) => r.rows[0].n);
    let relayer: { address: string; balance: string } | null = null;
    if (ch) {
      const bal = await clients(ch.a).pub.getBalance({ address: ch.a.signer.address }).catch(() => null);
      relayer = { address: ch.a.signer.address, balance: bal === null ? "" : (Number(bal) / 1e18).toFixed(4) };
    }
    return {
      recording, connected: !!ch, network: net, chainId: config.ANCHOR_CHAIN_ID ?? null, explorer: config.ANCHOR_EXPLORER_URL ?? null,
      contracts: ch ? { anchor: config.ANCHOR_CONTRACT ?? null, documents: ch.documents, titles: ch.titles ?? null } : null, relayer,
      acts: Object.fromEntries(["delivery", "title"].map((k) => [k, Object.fromEntries(acts.filter((a) => a.kind === k).map((a) => [a.state, a.n]))])),
      tokens: await n("select count(*)::int as n from chain_tokens"),
      companies: await n("select count(*)::int as n from chain_companies where state = 'registered'"),
      keys: { approved: await n("select count(*)::int as n from chain_keys where state = 'approved'"), disabled: await n("select count(*)::int as n from chain_keys where state = 'disabled'") },
    };
  });

  // connecting the Gmail account: to Google's consent page and back. Signed out, the link signs in first and comes back
  // here; the return from Google is the admin's by the state it signed when it left (a browser that drops the session
  // cookie on the way back, or another browser altogether, still connects it, within the state's fifteen minutes and
  // once)
  route("GET", "/api/admin/gmail/start", async (req, reply) => {
    let v;
    try { v = await admin(req, "mail"); } catch (e) {
      if (e instanceof HttpError && e.status === 401) return reply.redirect(`/api/auth/oidc/start?return=${encodeURIComponent("/api/admin/gmail/start")}`);
      throw e;
    }
    if (!config.GMAIL_CLIENT_ID || !config.GMAIL_CLIENT_SECRET) throw new HttpError(409, "gmail_not_configured", "Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET first");
    return reply.redirect(consentUrl(config, await pendingConsent(pool, config, v.person)));
  });
  route("GET", "/api/admin/gmail/callback", async (req, reply) => {
    const q = req.query as { code?: string; state?: string; error?: string };
    const person = q.state?.split(".")[0] ?? "";
    // the state names the admin who asked; it still has to be someone at Sila holding the e-mail's permission
    const asker = person ? (await pool.query<{ data: Person }>("select data from people where id = $1 and org = $2 and not \"left\"", [person, OPERATOR])).rows[0]?.data : undefined;
    const isAdmin = permsOf(asker, "operator").includes("mail");
    // the state works once, for the round trip the admin started last (spent even when Google answers with an error)
    const spent = !!q.state && stateOk(config, q.state, person) && (await spendConsent(pool, q.state, person));
    if (q.error || !q.code || !isAdmin || !spent) return reply.redirect("/admin/health/?mail=refused");
    try { await connectGmail(pool, config, q.code); } catch (e) { req.log.warn({ err: (e as Error).message }, "gmail connection failed"); return reply.redirect("/admin/health/?mail=failed"); }
    return reply.redirect("/admin/health/?mail=connected");
  });
}
