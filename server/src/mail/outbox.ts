import type { Pool, PoolClient } from "pg";
import nodemailer from "nodemailer";
import type { Mail, Org, Person, Shipment } from "@core/types";
import { reservedEmail } from "@core/banks";
import { langOfCountry } from "@core/countries";
import { POSTS } from "@core/catalog";
import { mailKind } from "@core/mail";
import type { Config } from "../config";
import { fmtDate } from "../../../web/src/lib/format";
import { gmailLink, gmailSender } from "./gmail";
import { TEMPLATES, workflowMail, type Rendered, type Template } from "./templates";

// The outbox: every e-mail is a row written in the same transaction as the change that caused it, then sent here
// with retries. `log` writes the e-mail to the outbox row and the log only (no provider yet); `smtp` sends it through
// an SMTP account; `brevo` through Brevo's HTTPS API and `gmail` through a Gmail account's, for hosts that block
// outbound SMTP.

export type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void; error: (o: object, m?: string) => void };

/** Queue an account e-mail (confirmation, reset, invitation, notices about the account). */
export async function queueMail(q: { query: PoolClient["query"] } | Pool, to: string, template: Template, data: Record<string, unknown>, lang: "en" | "ar" = "en") {
  await q.query("insert into outbox (kind, ref, payload) values ('account', $1, $2)", [to, { to, template, data, lang }]);
}

type Row = { id: number; kind: string; ref: string | null; payload: Record<string, unknown>; attempts: number };

type Out = { to: string; subject: string; text: string; html: string };
type Send = (m: Out) => Promise<void>;

/** "Sila <team@example.org>" as a name and an address. */
export function addressOf(x: string): { name?: string; email: string } {
  const m = x.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return m ? { ...(m[1].trim() ? { name: m[1].trim() } : {}), email: m[2].trim() } : { email: x.trim() };
}

function transport(c: Config, q: Pool | PoolClient): Send | null {
  if (c.MAIL_TRANSPORT === "gmail") return gmailSender(q, c, addressOf(c.MAIL_FROM).name ?? "Sila");
  if (c.MAIL_TRANSPORT === "smtp" && c.SMTP_URL) {
    const smtp = nodemailer.createTransport(c.SMTP_URL);
    return async (m) => { await smtp.sendMail({ from: c.MAIL_FROM, ...(c.MAIL_REPLY_TO ? { replyTo: c.MAIL_REPLY_TO } : {}), ...m }); };
  }
  if (c.MAIL_TRANSPORT === "brevo" && c.BREVO_API_KEY) {
    const sender = addressOf(c.MAIL_FROM), replyTo = c.MAIL_REPLY_TO ? addressOf(c.MAIL_REPLY_TO) : undefined;
    return async (m) => {
      const r = await fetch(`${c.BREVO_BASE.replace(/\/$/, "")}/v3/smtp/email`, {
        method: "POST", signal: AbortSignal.timeout(30_000),
        headers: { "api-key": c.BREVO_API_KEY!, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender, to: [{ email: m.to }], subject: m.subject, textContent: m.text, htmlContent: m.html, ...(replyTo ? { replyTo } : {}) }),
      });
      // a refusal (a bad key, a sender Brevo doesn't know) is kept on the row and tried again later, like any failure
      if (!r.ok) throw new Error(`Brevo answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
    };
  }
  return null;
}

async function renderRow(pool: Pool | PoolClient, c: Config, r: Row): Promise<{ to: string; mail: Rendered } | null> {
  if (r.kind === "account") {
    const p = r.payload as { to: string; template: Template; data: Record<string, unknown>; lang: "en" | "ar" };
    return { to: p.to, mail: (TEMPLATES[p.template] as (d: unknown, l: "en" | "ar") => Rendered)(p.data, p.lang) };
  }
  if (r.kind === "mail") {
    const { rows } = await pool.query<{ data: Mail }>("select data from mails where id = $1", [r.ref]);
    const m = rows[0]?.data;
    if (!m || !m.email) return null;
    const org = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [m.to])).rows[0]?.data;
    // the person it is for, and the language they use Sila in; a party without an account by its company
    const person = m.person ? (await pool.query<{ data: Person; lang: string | null }>("select p.data, u.lang from people p left join users u on u.id = p.user_id where p.id = $1", [m.person])).rows[0] : undefined;
    const ship = m.shipment ? (await pool.query<{ data: Shipment }>("select data from shipments where id = $1", [m.shipment])).rows[0]?.data : undefined;
    const lang: "en" | "ar" = person?.lang === "ar" || person?.lang === "en" ? person.lang : langOfCountry(org?.country);
    const url = m.token ? `${c.PUBLIC_URL}/request/?t=${encodeURIComponent(m.token)}` : `${c.PUBLIC_URL}${m.href ?? "/"}`;
    const to = person && !person.data.unnamed ? person.data.name : org?.short ?? { en: "there", ar: "" };
    const file = ship ? { id: ship.id, goods: ship.goods, arrives: POSTS[ship.post]?.name,
      // the arrival day as the app shows it, in each language (Arabic months, Western digits)
      at: ship.eta ? { en: fmtDate(ship.eta, "en"), ar: fmtDate(ship.eta, "ar") } : undefined } : undefined;
    return { to: m.email, mail: workflowMail({ kind: mailKind(m), subject: m.subject, body: m.body, lines: m.lines, url, to, link: !!m.token, file }, lang) };
  }
  return null;
}

/** Domains reserved for examples and tests (RFC 2606, RFC 6761): no mailbox there can receive mail. */
export const reserved = reservedEmail;

/**
 * How long an e-mail may wait to go out. One that couldn't leave in time (no account connected, the provider down) is
 * never sent later: news that late misleads, about a request since changed or a step since done, and nobody asked for
 * it then. It is kept as expired, for the sandbox's mail view; the sender asks again from the file (Remind).
 */
export const FRESH_FOR = "2 hours";

/** Send what is due. Returns how many went out. */
export async function drainOutbox(pool: Pool, c: Config, log: Log, max = 20): Promise<number> {
  await pool.query(`update outbox set status = 'expired', payload = case when kind = 'account' and not $1 then payload - 'data' else payload end where status = 'pending' and kind in ('account', 'mail') and created_at < now() - interval '${FRESH_FOR}'`, [c.SANDBOX === "on" || c.TEST_ROUTES]);
  // Gmail without an account connected yet: the e-mail waits, untouched, rather than spending its tries
  if (c.MAIL_TRANSPORT === "gmail" && !(await gmailLink(pool))) return 0;
  const client = await pool.connect();
  let sent = 0;
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<Row>("select id, kind, ref, payload, attempts from outbox where status = 'pending' and kind in ('account', 'mail') and next_at <= now() order by id limit $1 for update skip locked", [max]);
    const send = transport(c, pool);
    // once an e-mail is out, its links (one-time tokens) aren't kept with it, but where something reads them back: the
    // sandbox's mail view, and the test routes
    const keepLinks = c.SANDBOX === "on" || c.TEST_ROUTES;
    const kept = (text: string) => (keepLinks ? text : text.replace(/https?:\/\/\S+/g, "[link]"));
    const done = async (r: Row, status: "sent" | "skipped", rendered: Record<string, unknown> | null) => {
      const drop = !keepLinks && r.kind === "account" ? " - 'data'" : "";
      await client.query(`update outbox set status = $2, sent_at = now()${status === "sent" ? ", attempts = attempts + 1" : ""}, payload = (payload${drop}) || $3 where id = $1`, [r.id, status, rendered ?? {}]);
      // a client's invitation to register carries its token in the e-mail's link: not kept once it is out
      if (!keepLinks && r.kind === "mail" && r.ref) await client.query("update mails set data = jsonb_set(data, '{href}', '\"/register/\"') where id = $1 and data->>'href' like '/register/?invite=%'", [r.ref]);
    };
    for (const r of rows) {
      try {
        const out = await renderRow(client, c, r);
        if (!out) { await done(r, "skipped", null); continue; }
        const rendered = { rendered: { to: out.to, subject: out.mail.subject, text: kept(out.mail.text) } };
        // an address no mailbox can have (example.com, .example, .test): kept, for the sandbox's mail view, never sent
        if (send && reserved(out.to)) { await done(r, "skipped", rendered); continue; }
        // one recipient, exactly the address on record: never a list a mail library could read as several
        if (!/^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(out.to.trim())) { await done(r, "skipped", rendered); continue; }
        if (send) await send({ to: out.to, subject: out.mail.subject, text: out.mail.text, html: out.mail.html });
        else log.info({ to: out.to, subject: out.mail.subject }, "e-mail (log transport: not sent)");
        await done(r, "sent", rendered);
        sent++;
      } catch (e) {
        const attempts = r.attempts + 1;
        await client.query("update outbox set attempts = $2, last_error = $3, status = $4, next_at = now() + ($5 || ' seconds')::interval where id = $1",
          [r.id, attempts, String((e as Error).message).slice(0, 500), attempts >= 8 ? "failed" : "pending", String(Math.min(3600, 2 ** attempts * 15))]);
        log.warn({ outbox: r.id, err: (e as Error).message }, "e-mail failed");
      }
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  return sent;
}

/**
 * What isn't kept: one-time links used or expired more than a day ago, and e-mails older than the twelve months the
 * privacy notice keeps them (isms/privacy.md).
 */
export async function sweepMail(pool: Pool) {
  await pool.query("delete from auth_tokens where (used_at is not null and used_at < now() - interval '1 day') or expires_at < now() - interval '1 day'");
  await pool.query("delete from outbox where kind in ('account', 'mail') and coalesce(sent_at, created_at) < now() - interval '12 months'");
}
