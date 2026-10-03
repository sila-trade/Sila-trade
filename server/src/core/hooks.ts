import type { CommandName } from "@core/actions";
import type { State } from "@core/types";
import type { Q } from "../db/q";
import { createAuthToken } from "../auth/tokens";
import { queueMail } from "../mail/outbox";
import type { Caller } from "./execute";

// What the server does beside the rules when a command lands, in the same transaction: invitations become one-time
// links by e-mail, and a client's invitation to register carries a token instead of the company's id.

export type HookCtx = { q: Q; st: State; caller: Caller; result: unknown; publicUrl: string };
type Hook = (c: HookCtx) => Promise<void>;

async function invitePerson({ q, st, caller, result, publicUrl }: HookCtx) {
  const id = result as string | undefined;
  const p = id ? st.people[id] : undefined;
  if (!p?.email) return;
  const token = await createAuthToken(q, "invite", { email: p.email, person: p.id });
  const by = st.people[caller.actor.person]?.name ?? st.orgs[caller.actor.org]?.short ?? { en: "Sila", ar: "صلة" };
  await queueMail(q as never, p.email, "invite", { url: `${publicUrl}/accept/?token=${encodeURIComponent(token)}`, org: st.orgs[p.org]?.short ?? { en: "", ar: "" }, by });
}

export const HOOKS: Partial<Record<CommandName, Hook>> = {
  addMember: invitePerson,
  addPersonAt: invitePerson,
  inviteClient: async ({ q, st, result }) => {
    const org = result as string | undefined;
    if (!org) return;
    const mail = st.mails.find((m) => m.to === org && m.href?.startsWith("/register/?invite="));
    if (!mail) return;
    const token = await createAuthToken(q, "client-invite", { email: mail.email, data: { org } });
    await q.query("update mails set data = jsonb_set(data, '{href}', to_jsonb($2::text)), version = version + 1 where id = $1", [mail.id, `/register/?invite=${encodeURIComponent(token)}`]);
  },
};
