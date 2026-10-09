import type { CommandName } from "@core/actions";
import type { State } from "@core/types";
import type { Q } from "../db/q";
import { createAuthToken } from "../auth/tokens";
import { queueJob, queueTransfer } from "../dcsa/queue";
import { bump, INVITES_DAILY } from "../mail/burst";
import { queueMail } from "../mail/outbox";
import { HttpError, type Caller } from "./execute";

// What the server does beside the rules when a command lands, in the same transaction: invitations become one-time
// links by e-mail, a client's invitation to register carries a token instead of the company's id, and an eBL sent to
// another platform is queued for the transfer worker.

export type HookCtx = { q: Q; st: State; caller: Caller; args: unknown[]; result: unknown; publicUrl: string };
type Hook = (c: HookCtx) => Promise<void>;

/**
 * A company invited to register (a broker's client, an importer's broker): its e-mail's link carries a one-time token
 * instead of the company's id. Set before the e-mail is written, so the e-mail is recorded once, as it goes out (the
 * ledger keeps a hash of it, never the token).
 */
async function companyInvite({ q, st, result }: HookCtx) {
  const org = result as string | undefined;
  if (!org) return;
  for (const mail of st.mails.filter((m) => m.to === org && m.href === `/register/?invite=${org}`)) {
    const token = await createAuthToken(q, "client-invite", { email: mail.email, data: { org } });
    mail.href = `/register/?invite=${encodeURIComponent(token)}`;
  }
}
/**
 * A company's e-mail corrected before it registered: the invitation it was sent stops working, and the one going to
 * the new address gets a new link.
 */
async function newInvite(c: HookCtx) {
  if (!c.result) return;
  await c.q.query("update auth_tokens set used_at = now() where purpose = 'client-invite' and used_at is null and data->>'org' = $1", [c.args[0]]);
  await companyInvite(c);
}
/**
 * An importer invited a brokerage: when the brokerage was invited by another importer before (one record per
 * brokerage), the links an importer copied to pass on stop working; the brokerage registers from Sila's e-mail.
 */
async function brokerInvite(c: HookCtx) {
  if (c.result) await c.q.query("update auth_tokens set used_at = now() where purpose = 'client-invite' and used_at is null and data->>'org' = $1 and data->>'via' = 'link'", [c.result]);
  await companyInvite(c);
}
/** ...and nothing still waiting to go out leaves for the old address. */
async function emailChanged({ q, args }: HookCtx) {
  await q.query("update outbox set status = 'expired' where status = 'pending' and kind = 'mail' and ref in (select id from mails where to_org = $1 and lower(data->>'email') <> lower($2))", [args[0], String(args[1]).trim()]);
}
async function invitePerson({ q, st, caller, result, publicUrl }: HookCtx) {
  const id = result as string | undefined;
  const p = id ? st.people[id] : undefined;
  if (!p?.email) return;
  // a company's invitations, a day: fewer before Sila has verified it (Sila's own staff add the first person at
  // customs and the agencies, and aren't counted)
  if (caller.kind === "seat" && caller.ws !== "admin") {
    const org = st.orgs[p.org];
    const max = org?.verified === "verified" || org?.kind === "customs" || org?.kind === "agency" ? INVITES_DAILY.verified : INVITES_DAILY.unverified;
    if ((await bump(q, `invite:${p.org}`, 86_400)) > max) throw new HttpError(429, "too_many_invitations", "the company's invitations for today are used up; try again tomorrow");
  }
  const token = await createAuthToken(q, "invite", { email: p.email, person: p.id });
  const by = st.people[caller.actor.person]?.name ?? st.orgs[caller.actor.org]?.short ?? { en: "Sila", ar: "صلة" };
  await queueMail(q as never, p.email, "invite", { url: `${publicUrl}/accept/?token=${encodeURIComponent(token)}`, org: st.orgs[p.org]?.short ?? { en: "", ar: "" }, by });
}

async function transfer({ q, st, args }: HookCtx) {
  const doc = st.docs[args[1] as string];
  if (doc?.ebl?.state === "transferring") await queueTransfer(q, doc.id);
}

export const HOOKS: Partial<Record<CommandName, Hook>> = {
  // an eBL on its way to another platform (or surrendered to its carrier there): the worker sends it and records the
  // answer; a surrender asked of a carrier connected to Sila goes to that carrier
  sendEblAway: transfer,
  surrenderElsewhere: transfer,
  askSurrender: async ({ q, st, args }) => {
    const doc = st.docs[args[1] as string];
    if (doc?.ebl?.state === "surrendering") await queueJob(q, "surrender", doc.id);
  },
  addMember: invitePerson,
  addPersonAt: invitePerson,
  changeEmail: emailChanged,
};

/** What the server adds to a command's result before it is written: one-time links in the e-mails it sends. */
export const PREPARE: Partial<Record<CommandName, Hook>> = {
  inviteClient: companyInvite,
  inviteBroker: brokerInvite,
  changeEmail: newInvite,
};
