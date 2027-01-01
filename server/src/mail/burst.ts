import { createHash } from "node:crypto";
import type { Q } from "../db/q";
import { AT_ONCE, type MailKind } from "@core/mail";
import { OPERATOR } from "@core/gov";
import { wakeFor } from "../ops/idle";
import { windowStart } from "../auth/ratelimit";

// E-mail without bursts. Sila e-mails what someone needs to know, and not in floods: the same e-mail to the same
// address goes once in half an hour, an address gets at most RECIPIENT_HOURLY of Sila's workflow e-mails an hour, and
// a company (or a request link) has Sila send at most SENDER_HOURLY for it an hour. Past an hour's limit the e-mail
// waits for the next hour and goes in one e-mail with the others held for the same person, never dropped. An
// e-mail carrying a party's link to a file is that party's only way to it: a busy agent or forwarder, asked on many
// files in an hour, gets each (the sender's and the same e-mail's limits still hold).

export const SAME_MINUTES = 30, RECIPIENT_HOURLY = 30, SENDER_HOURLY = 300;
/** invitations to join a company, a day: fewer while Sila hasn't verified it */
export const INVITES_DAILY = { unverified: 20, verified: 100 };

/** Count `n` more against a fixed-window key, in the command's transaction; the count so far. */
export async function bump(q: Q, key: string, windowSeconds: number, n = 1): Promise<number> {
  const window = windowStart(windowSeconds);
  const { rows } = await q.query<{ count: number }>(
    "insert into rate_limits (key, \"window\", count) values ($1, $2, $3) on conflict (key, \"window\") do update set count = rate_limits.count + $3 returning count",
    [key, window, n]);
  return rows[0].count;
}

/**
 * E-mails about one file to one address go out as one: each waits until `quiet` minutes have passed since the last of
 * them, and at most `max` minutes after the first (a supplier sending six documents, a bank asking twice, makes one
 * e-mail). Set from the configuration when the server starts; 0 sends each at once.
 */
let batching = { quiet: 0, max: 15 };
export const batchMail = (b: { quiet: number; max: number }) => { batching = b; };
/**
 * The window an e-mail waits in: its address and file, and the company and person it is for. One address several
 * companies use (a test mailbox, a person at two) gets each company's e-mails apart, under its own name and link.
 */
/** The window of the e-mails held past an hour's limit for one person: sent together at the next hour, whatever files. */
export const heldBatchOf = (to: string, org = "", person = "") => `held:${createHash("sha256").update(`${to}\n${org}\n${person}`).digest("hex").slice(0, 26)}`;
export const batchOf = (to: string, shipment: string, org = "", person = "") => createHash("sha256").update(`${to}\n${shipment}\n${org}\n${person}`).digest("hex").slice(0, 32);

/**
 * Queue a command's workflow e-mails (rows of `mails`), holding those past the limits. `sender`: whose command it was
 * (`org:<id>` or `link:<request>`), or null for Sila's own rounds. Returns how many will go out.
 */
export async function queueWorkflowMails(q: Q, ids: string[], sender: string | null): Promise<number> {
  if (!ids.length) return 0;
  const { rows } = await q.query<{ id: string; email: string | null; subject: string | null; body: string | null; shipment: string | null; kind: MailKind | null; org: string | null; person: string | null; grp: string | null; link: boolean }>(
    "select id, data->>'email' as email, data->'subject'->>'en' as subject, data->'body'->>'en' as body, data->>'shipment' as shipment, data->>'kind' as kind, data->>'to' as org, data->>'person' as person, data->>'group' as grp, (data ? 'token' or data ? 'tokenSealed') as link from mails where id = any($1)", [ids]);
  const byId = new Map(rows.map((r) => [r.id, r]));
  let out = 0;
  for (const id of ids) {
    const m = byId.get(id);
    const to = m?.email?.trim().toLowerCase();
    // about a file, and not one to send at once: it waits with the file's other e-mails to this address
    // (a round's reminders to one person go as one e-mail listing their files, whatever the files: a supplier with 188
    // files open got 188, audit t8-10; by link as well, each file's line carrying its own link, the party's only way to
    // that file: a supplier by link got 248 at once, audit run 2 t8-04)
    const round = to && m?.kind === "reminder" && batching.quiet > 0 ? `remind:${heldBatchOf(to, m.org ?? "", m.person ?? "").slice(5)}` : undefined;
    // (one event over many files, a ban published or lifted: one e-mail to each person, whatever the files and however
    // many pages of them the server takes it in; audit run 2 t8-05)
    const event = !round && to && m?.grp && batching.quiet > 0 ? `event:${createHash("sha256").update(`${to}\n${m.org ?? ""}\n${m.person ?? ""}\n${m.grp}`).digest("hex").slice(0, 26)}` : undefined;
    const batch = round ?? event ?? (to && m?.shipment && batching.quiet > 0 && !(m.kind && AT_ONCE.has(m.kind)) ? batchOf(to, m.shipment, m.org ?? "", m.person ?? "") : undefined);
    const joins = batch ? ((await q.query<{ n: number }>("select count(*)::int as n from outbox where kind = 'mail' and status = 'pending' and payload->>'batch' = $1", [batch])).rows[0].n > 0) : false;
    let held: "sender" | "same" | "recipient" | undefined;
    if (to) {
      // ("the same" is the same subject and body: an e-mail joining a batch still waiting is never held for it, it goes
      // with the batch, a correction among them; audit UI-03)
      const same = createHash("sha256").update(`${to}\n${m?.subject ?? ""}\n${m?.body ?? ""}`).digest("hex").slice(0, 32);
      // (Sila's own acts, a ban or a lift its staff record, tell everyone it concerns at once: never under a company's cap)
      if (sender && sender !== `org:${OPERATOR}` && (await bump(q, `mailout:${sender}`, 3600)) > SENDER_HOURLY) held = "sender";
      else if (!joins && (await bump(q, `mailsame:${same}`, SAME_MINUTES * 60)) > 1) held = "same";
      // an e-mail joining one already waiting adds no e-mail to the address's hour (by link too: those held go together
      // at the next hour, each file's line with its own link; audit run 2 t8-04)
      else if (!joins && (await bump(q, `mailto:${to}`, 3600)) > RECIPIENT_HOURLY) held = "recipient";
    }
    // the same e-mail again within the half hour is the one already sent: held, never sent twice
    if (held === "same") { await q.query("insert into outbox (kind, ref, payload, status) values ('mail', $1, $2, 'held')", [id, { mail: id, held }]); continue; }
    // past an hour's limit an e-mail is never dropped (audit t8-10: a ban's 6,126 held and never sent): it waits for the
    // next hour, with every other held for the same person, and goes as one e-mail listing them
    if (held) {
      const later = heldBatchOf(to!, m?.org ?? "", m?.person ?? "");
      await q.query("insert into outbox (kind, ref, payload, next_at) values ('mail', $1, $2, date_trunc('hour', now()) + interval '1 hour')", [id, { mail: id, held, batch: later }]);
      wakeFor(3_660_000 - (Date.now() % 3_600_000));
      continue;
    }
    if (!batch) { await q.query("insert into outbox (kind, ref, payload) values ('mail', $1, $2)", [id, { mail: id }]); out++; continue; }
    await q.query("insert into outbox (kind, ref, payload) values ('mail', $1, $2)", [id, { mail: id, batch }]);
    // the window moves on with each e-mail, never past its limit from the first
    await q.query(`update outbox set next_at = least(now() + make_interval(secs => $2), (select min(created_at) from outbox where kind = 'mail' and status = 'pending' and payload->>'batch' = $1) + make_interval(secs => $3))
      where kind = 'mail' and status = 'pending' and payload->>'batch' = $1`, [batch, batching.quiet * 60, batching.max * 60]);
    // a server that rests when idle stays up until the window's e-mail is out
    wakeFor((batching.quiet + 1) * 60_000);
    if (!joins) out++;
  }
  return out;
}
