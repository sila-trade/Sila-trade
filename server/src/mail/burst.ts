import { createHash } from "node:crypto";
import type { Q } from "../db/q";

// E-mail without bursts. Sila e-mails what someone needs to know, and not in floods: the same e-mail to the same
// address goes once in half an hour, an address gets at most RECIPIENT_HOURLY of Sila's workflow e-mails an hour, and
// a company (or a request link) has Sila send at most SENDER_HOURLY for it an hour. Past any of these the e-mail is
// held, not sent: the work goes on, and what it was about is in Sila (the notice, the file, the conversation).

export const SAME_MINUTES = 30, RECIPIENT_HOURLY = 30, SENDER_HOURLY = 300;
/** invitations to join a company, a day: fewer while Sila hasn't verified it */
export const INVITES_DAILY = { unverified: 20, verified: 100 };

/** Count `n` more against a fixed-window key, in the command's transaction; the count so far. */
export async function bump(q: Q, key: string, windowSeconds: number, n = 1): Promise<number> {
  const window = new Date(Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const { rows } = await q.query<{ count: number }>(
    "insert into rate_limits (key, \"window\", count) values ($1, $2, $3) on conflict (key, \"window\") do update set count = rate_limits.count + $3 returning count",
    [key, window, n]);
  return rows[0].count;
}

/**
 * Queue a command's workflow e-mails (rows of `mails`), holding those past the limits. `sender`: whose command it was
 * (`org:<id>` or `link:<request>`), or null for Sila's own rounds. Returns how many will go out.
 */
export async function queueWorkflowMails(q: Q, ids: string[], sender: string | null): Promise<number> {
  if (!ids.length) return 0;
  const { rows } = await q.query<{ id: string; email: string | null; subject: string | null }>(
    "select id, data->>'email' as email, data->'subject'->>'en' as subject from mails where id = any($1)", [ids]);
  const byId = new Map(rows.map((r) => [r.id, r]));
  let out = 0;
  for (const id of ids) {
    const m = byId.get(id);
    const to = m?.email?.trim().toLowerCase();
    let held: "sender" | "same" | "recipient" | undefined;
    if (to) {
      const same = createHash("sha256").update(`${to}\n${m?.subject ?? ""}`).digest("hex").slice(0, 32);
      if (sender && (await bump(q, `mailout:${sender}`, 3600)) > SENDER_HOURLY) held = "sender";
      else if ((await bump(q, `mailsame:${same}`, SAME_MINUTES * 60)) > 1) held = "same";
      else if ((await bump(q, `mailto:${to}`, 3600)) > RECIPIENT_HOURLY) held = "recipient";
    }
    if (held) await q.query("insert into outbox (kind, ref, payload, status) values ('mail', $1, $2, 'held')", [id, { mail: id, held }]);
    else { await q.query("insert into outbox (kind, ref, payload) values ('mail', $1, $2)", [id, { mail: id }]); out++; }
  }
  return out;
}
