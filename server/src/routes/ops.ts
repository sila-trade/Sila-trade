import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { OPERATOR } from "@core/gov";
import type { Pool } from "pg";
import { NETWORKS, type Config } from "../config";
import { chainFrom, recordsFrom } from "../chain/chain";
import { clients } from "../ledger/anchor";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";
import { opsStatus, type Jobs } from "../ops/status";
import { connectGmail, consentUrl, gmailLink, pendingConsent, spendConsent, stateOk } from "../mail/gmail";

// Is the background work keeping up? An uptime monitor asks `/api/health/jobs` (503 and the names of what is stuck);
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
  route("GET", "/api/health/jobs", async (_req, reply) => {
    const s = await probe();
    reply.header("cache-control", "no-store");
    if (!s.ok) reply.code(503);
    return { ok: s.ok, stuck: s.checks.filter((c) => !c.ok).map((c) => c.name) };
  });

  const admin = async (req: FastifyRequest) => {
    const w = await who(pool, config, req, { link: false });
    if (w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, "forbidden");
    return w.viewer;
  };

  route("GET", "/api/ops", async (req) => {
    await admin(req);
    return opsStatus(pool, config, jobs);
  });

  // how Sila's e-mail goes out: the transport, the account it sends from, where replies go, what is waiting or failing
  route("GET", "/api/admin/mail", async (req) => {
    await admin(req);
    const counts = (await pool.query<{ status: string; n: string }>("select status, count(*) as n from outbox where kind in ('account', 'mail') group by status")).rows;
    const last = (await pool.query<{ last_error: string | null }>("select last_error from outbox where last_error is not null order by id desc limit 1")).rows[0]?.last_error ?? null;
    return { transport: config.MAIL_TRANSPORT, gmail: config.MAIL_TRANSPORT === "gmail" ? { ready: !!(config.GMAIL_CLIENT_ID && config.GMAIL_CLIENT_SECRET), account: await gmailLink(pool) } : undefined,
      replyTo: config.MAIL_REPLY_TO ?? null, counts: Object.fromEntries(counts.map((x) => [x.status, Number(x.n)])), lastError: last };
  });

  // the public chain (docs/adr/0022): the network planned or connected, what is recorded and what is on chain, the
  // relayer's balance when connected; and the companies and keys there
  route("GET", "/api/admin/chain", async (req) => {
    await admin(req);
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
    try { v = await admin(req); } catch (e) {
      if (e instanceof HttpError && e.status === 401) return reply.redirect(`/api/auth/oidc/start?return=${encodeURIComponent("/api/admin/gmail/start")}`);
      throw e;
    }
    if (!config.GMAIL_CLIENT_ID || !config.GMAIL_CLIENT_SECRET) throw new HttpError(409, "gmail_not_configured", "Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET first");
    return reply.redirect(consentUrl(config, await pendingConsent(pool, config, v.person)));
  });
  route("GET", "/api/admin/gmail/callback", async (req, reply) => {
    const q = req.query as { code?: string; state?: string; error?: string };
    const person = q.state?.split(".")[0] ?? "";
    // the state names the admin who asked; it still has to be one of Sila's admins
    const isAdmin = !!person && (await pool.query("select 1 from people where id = $1 and org = $2 and not \"left\" and (data->>'admin')::boolean", [person, OPERATOR])).rowCount;
    // the state works once, for the round trip the admin started last (spent even when Google answers with an error)
    const spent = !!q.state && stateOk(config, q.state, person) && (await spendConsent(pool, q.state, person));
    if (q.error || !q.code || !isAdmin || !spent) return reply.redirect("/admin/?mail=refused");
    try { await connectGmail(pool, config, q.code); } catch (e) { req.log.warn({ err: (e as Error).message }, "gmail connection failed"); return reply.redirect("/admin/?mail=failed"); }
    return reply.redirect("/admin/?mail=connected");
  });
}
