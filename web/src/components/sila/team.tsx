"use client";
import type { Bi } from "@/lib/i18n";
import type { Me } from "@/lib/sila/me";
import { useT } from "../i18n-provider";
import { Card, CardHeader } from "../ui";
import { useTx } from "./bits";

/** The people of an organisation and what each role may do (small, free role sets; 07 §3). */
export function TeamCard({ me, roles }: { me: Me; roles: { key: string; name: Bi; can: Bi }[] }) {
  const { L } = useT();
  const tx = useTx();
  const people = Object.values(me.st.people).filter((p) => p.org === me.org.id);
  return (
    <Card>
      <CardHeader eyebrow={tx("Team", "الفريق")} title={tx(`${people.length} people`, `${people.length} أشخاص`)} sub={tx("You can only grant roles you hold; adding someone needs a declaration of authorisation.", "لا تمنح إلا الأدوار التي تملكها؛ تتطلب الإضافة إقرار تفويض.")} />
      <ul className="divide-y divide-line">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-5 py-3.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#3c6fb0,#0e2a4f)] text-[11.5px] font-semibold text-white">{L(p.name).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-semibold">{L(p.name)}{p.id === me.person.id && <span className="font-normal text-faint"> · {tx("you", "أنت")}</span>}</span><span className="ltr block truncate text-start text-[11.5px] text-muted">{p.email}</span></span>
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium text-muted">{L(roles.find((r) => r.key === p.roleKey)?.name ?? p.role)}</span>
          </li>
        ))}
      </ul>
      <div className="border-t border-line px-5 py-4">
        <div className="eyebrow mb-2 text-faint">{tx("Roles", "الأدوار")}</div>
        <dl className="grid gap-2 sm:grid-cols-2">
          {roles.map((r) => <div key={r.key} className="rounded-xl bg-surface-2 px-3 py-2.5"><dt className="text-[12.5px] font-semibold">{L(r.name)}</dt><dd className="mt-0.5 text-[12px] text-muted">{L(r.can)}</dd></div>)}
        </dl>
      </div>
    </Card>
  );
}
