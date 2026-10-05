import type { Pool, PoolClient } from "pg";
import nodemailer from "nodemailer";
import type { Bi } from "../../../web/src/lib/i18n";
import type { Mail } from "@core/types";
import type { Config } from "../config";
import { TEMPLATES, type Rendered, type Template } from "./templates";

// The outbox: every e-mail is a row written in the same transaction as the change that caused it, then sent here
// with retries. `log` writes the e-mail to the outbox row and the log only (no provider yet); `smtp` sends it.

export type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void; error: (o: object, m?: string) => void };

/** Queue an account e-mail (confirmation, reset, invitation, notices about the account). */
export async function queueMail(q: { query: PoolClient["query"] } | Pool, to: string, template: Template, data: Record<string, unknown>, lang: "en" | "ar" = "en") {
  await q.query("insert into outbox (kind, ref, payload) values ('account', $1, $2)", [to, { to, template, data, lang }]);
}

type Row = { id: number; kind: string; ref: string | null; payload: Record<string, unknown>; attempts: number };

function transport(c: Config) {
  if (c.MAIL_TRANSPORT === "smtp" && c.SMTP_URL) return nodemailer.createTransport(c.SMTP_URL);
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
    const smtp = transport(c);
    for (const r of rows) {
      try {
        const out = await renderRow(client, c, r);
        if (!out) { await client.query("update outbox set status = 'skipped', sent_at = now() where id = $1", [r.id]); continue; }
        if (smtp) await smtp.sendMail({ from: c.MAIL_FROM, to: out.to, subject: out.mail.subject, text: out.mail.text, html: out.mail.html });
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
