import type { CommandName } from "@core/actions";
import type { State } from "@core/types";
import type { Q } from "../db/q";
import { createAuthToken } from "../auth/tokens";
import { queueJob, queueTransfer } from "../dcsa/queue";
import { queueMail } from "../mail/outbox";
import type { Caller } from "./execute";

// What the server does beside the rules when a command lands, in the same transaction: invitations become one-time
// links by e-mail, a client's invitation to register carries a token instead of the company's id, and an eBL sent to
// another platform is queued for the transfer worker.

export type HookCtx = { q: Q; st: State; caller: Caller; args: unknown[]; result: unknown; publicUrl: string };
type Hook = (c: HookCtx) => Promise<void>;

/** A company invited to register (a broker's client, an importer's broker): its e-mail's link carries a one-time token. */
async function companyInvite({ q, st, result }: HookCtx) {
  const org = result as string | undefined;
  if (!org) return;
  const mail = st.mails.find((m) => m.to === org && m.href?.startsWith("/register/?invite="));
  if (!mail) return;
  const token = await createAuthToken(q, "client-invite", { email: mail.email, data: { org } });
  await q.query("update mails set data = jsonb_set(data, '{href}', to_jsonb($2::text)), version = version + 1 where id = $1", [mail.id, `/register/?invite=${encodeURIComponent(token)}`]);
}
/**
 * A company's e-mail corrected before it registered: the invitation it was sent stops working (the new e-mail carries
 * a new one), and nothing still waiting to go out leaves for the old address.
 */
async function emailChanged(c: HookCtx) {
  const org = c.args[0] as string, email = String(c.args[1]).trim();
  await c.q.query("update auth_tokens set used_at = now() where purpose = 'client-invite' and used_at is null and data->>'org' = $1", [org]);
  await c.q.query("update outbox set status = 'expired' where status = 'pending' and kind = 'mail' and ref in (select id from mails where to_org = $1 and lower(data->>'email') <> lower($2))", [org, email]);
  await companyInvite(c);
}
async function invitePerson({ q, st, caller, result, publicUrl }: HookCtx) {
  const id = result as string | undefined;
  const p = id ? st.people[id] : undefined;
  if (!p?.email) return;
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
  inviteClient: companyInvite,
  inviteBroker: companyInvite,
  changeEmail: emailChanged,
};
