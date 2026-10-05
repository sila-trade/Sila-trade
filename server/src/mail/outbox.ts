import type { Pool, PoolClient } from "pg";
import nodemailer from "nodemailer";
import type { Bi } from "../../../web/src/lib/i18n";
import type { Mail } from "@core/types";
import type { Config } from "../config";
import { gmailSender } from "./gmail";
import { TEMPLATES, type Rendered, type Template } from "./templates";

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
    const org = await pool.query<{ data: { short: Bi } }>("select data from orgs where id = $1", [m.to]);
    const url = m.token ? `${c.PUBLIC_URL}/request/?t=${encodeURIComponent(m.token)}` : `${c.PUBLIC_URL}${m.href ?? "/"}`;
    return { to: m.email, mail: TEMPLATES.file({ subject: m.subject, url, org: org.rows[0]?.data.short ?? { en: "you", ar: "لكم" }, lines: m.lines }, "en") };
  }
  return null;
}

/** Send what is due. Returns how many went out. */
export async function drainOutbox(pool: Pool, c: Config, log: Log, max = 20): Promise<number> {
  const client = await pool.connect();
  let sent = 0;
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<Row>("select id, kind, ref, payload, attempts from outbox where status = 'pending' and kind in ('account', 'mail') and next_at <= now() order by id limit $1 for update skip locked", [max]);
    const send = transport(c, pool);
    for (const r of rows) {
      try {
        const out = await renderRow(client, c, r);
        if (!out) { await client.query("update outbox set status = 'skipped', sent_at = now() where id = $1", [r.id]); continue; }
        if (send) await send({ to: out.to, subject: out.mail.subject, text: out.mail.text, html: out.mail.html });
        else log.info({ to: out.to, subject: out.mail.subject }, "e-mail (log transport: not sent)");
        await client.query("update outbox set status = 'sent', sent_at = now(), attempts = attempts + 1, payload = payload || $2 where id = $1", [r.id, { rendered: { to: out.to, subject: out.mail.subject, text: out.mail.text } }]);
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
