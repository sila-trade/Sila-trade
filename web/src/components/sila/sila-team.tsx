"use client";
import { useState } from "react";
import { Check, Minus, UserPlus } from "lucide-react";
import { initialsOf } from "@/lib/i18n";
import type { Me } from "@/lib/sila/me";
import { PERMS, type Perm, TEXT_MAX } from "@/lib/sila/types";
import { permsOf } from "@/lib/sila/roles";
import { addMember, handOwnership, removeMember, setPerms } from "@/lib/sila/store";
import { canHandOwnership, changesSilaSeat, staffCan } from "@/lib/sila/policy";
import { heldWords, invitationSentWords, ownerWords, permWords, removeWho } from "@/lib/sila/org-words";
import { A_TEAM_UI } from "@/lib/sila/account-ui";
import { SILA_TEAM_UI } from "@/lib/sila/admin-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, useConfirm, Btn } from "../ui";
import { useSay, WithRefs } from "./bits";

/**
 * Sila's own team (the owner, 5 December): each seat with the permissions it holds, the owner marked. Someone holding
 * "Manage admins" adds seats, ticks their permissions (only those they hold themselves) and removes them; the owner
 * hands the ownership over. The rules are the core's (policy.ts changesSilaSeat, canHandOwnership).
 */
/** `titled={false}` where the page's own title names the team (FF-104). */
export function SilaTeamCard({ me, titled = true }: { me: Me; titled?: boolean }) {
  const { L } = useT();
  const say = useSay();
  const manages = staffCan(me.st, me.actor, "admins");
  const people = Object.values(me.st.people).filter((p) => p.org === me.org.id && !p.left)
    .sort((a, b) => Number(!!b.owner) - Number(!!a.owner) || permsOf(b, "operator").length - permsOf(a, "operator").length || L(a.name).localeCompare(L(b.name)));

  const blank = { name: "", nameAr: "", email: "", title: "", perms: [] as Perm[] };
  const [f, setF] = useState(blank);
  const [adding, setAdding] = useState(false);
  const [sent, setSent] = useState("");
  const [confirming, ask] = useConfirm();
  // (said sent only once Sila took it: a refusal keeps the form, as an address already on the team; audit CR10-004)
  const add = async () => {
    if (!(await addMember(me.actor, { name: f.name, nameAr: f.nameAr, email: f.email, title: f.title, perms: f.perms }))) return;
    setSent(f.email.trim());
    setF(blank);
    setAdding(false);
  };
  const toggled = (has: Perm[], x: Perm, on: boolean) => PERMS.filter((y) => (y === x ? on : has.includes(y)));

  // (a permission the staff member doesn't hold can't be given by them: it shows as held or not, and the grid says why once)
  const boxes = (id: string, has: Perm[], on: (next: Perm[]) => void) => (
    <div>
      <div className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {PERMS.map((x) => staffCan(me.st, me.actor, x) ? (
          <label key={x} htmlFor={`${id}-${x}`} className="flex cursor-pointer items-center gap-2 text-[12.5px]">
            <input id={`${id}-${x}`} type="checkbox" checked={has.includes(x)} onChange={(e) => on(toggled(has, x, e.target.checked))} className="size-4 accent-sea-500" />
            {say(permWords(x).name)}
          </label>
        ) : (
          <div key={x} className="flex items-center gap-2 text-[12.5px] text-faint">
            {has.includes(x) ? <Check className="size-4" aria-label={say(SILA_TEAM_UI.held)} /> : <Minus className="size-4" aria-label={say(SILA_TEAM_UI.notHeld)} />}
            {say(permWords(x).name)}
          </div>
        ))}
      </div>
      {PERMS.some((x) => !staffCan(me.st, me.actor, x)) && <p className="mt-1.5 text-[12px] text-muted">{say(SILA_TEAM_UI.onlyYourOwn)}</p>}
    </div>
  );

  return (
    <Card>
      {confirming}
      <CardHeader title={titled ? say(SILA_TEAM_UI.title) : undefined} count={people.length} sub={say(manages ? SILA_TEAM_UI.sub : SILA_TEAM_UI.subReader)}
        action={manages && !adding ? <button onClick={() => { setAdding(true); setSent(""); }} className={cx(btn.secondary, "shrink-0 whitespace-nowrap px-3 py-1.5")}><UserPlus className="size-4" />{say(SILA_TEAM_UI.addASeat)}</button> : undefined} />

      {adding && (
        <div className="space-y-3 border-b border-line bg-ice-50/60 px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className={label} htmlFor="st-name">{say(A_TEAM_UI.fullName)}</label><input maxLength={TEXT_MAX.name} id="st-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="st-name-ar">{say(A_TEAM_UI.fullNameInArabicIfYouLike)}</label><input maxLength={TEXT_MAX.name} id="st-name-ar" dir="rtl" lang="ar" value={f.nameAr} onChange={(e) => setF({ ...f, nameAr: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="st-email">{say(A_TEAM_UI.workEMail)}</label><input maxLength={TEXT_MAX.email} id="st-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
            <div><label className={label} htmlFor="st-title">{say(A_TEAM_UI.jobTitleIfYouLike)}</label><input maxLength={TEXT_MAX.title} id="st-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={field} /></div>
          </div>
          <div>
            <div className={label}>{say(SILA_TEAM_UI.permissions)}</div>
            {boxes("st-new", f.perms, (perms) => setF({ ...f, perms }))}
            <div className="mt-1.5 text-[12px] text-muted">{say(SILA_TEAM_UI.onlyYours)}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn wait={needOf([[!f.name.trim(), A_TEAM_UI.fullName], [!/\S+@\S+\.\S+/.test(f.email), A_TEAM_UI.workEMail]])} onClick={add} className={btn.primary}>{say(A_TEAM_UI.sendTheInvitation)}</Btn>
            <button onClick={() => { setAdding(false); setF(blank); }} className={btn.ghost}>{say(UI.cancel)}</button>
          </div>
        </div>
      )}
      {sent && <div className="border-b border-line px-5 py-2.5 text-[12.5px] text-ok"><WithRefs text={say(invitationSentWords(sent))} /></div>}

      <ul className="divide-y divide-line">
        {people.map((p) => {
          const you = p.id === me.person.id, edit = changesSilaSeat(me.st, me.actor, p.id), hand = canHandOwnership(me.st, me.actor, p.id);
          const held = heldWords(me.st, p.id);
          return (
            <li key={p.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[12px] font-semibold text-white">{initialsOf(L(p.name))}</span>
                <span className="min-w-0 flex-1 basis-48">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-[13.5px] font-semibold">{L(p.name)}{you && <span className="font-normal text-faint"> · {say(A_TEAM_UI.you)}</span>}</span>
                    {/* (a role, not a status: plain text after the name, audit CR3-019) */}
                    {p.owner && <span className="text-[12.5px] text-muted">{say(ownerWords())}</span>}
                    {p.invited && <Badge tone="neutral">{say(A_TEAM_UI.invited)}</Badge>}
                  </span>
                  <span className="ltr block truncate text-start text-[12px] text-faint">{p.email}</span>
                  {!edit && <span className="block text-[12px] text-muted">{held.length ? held.map(say).join(" · ") : say(SILA_TEAM_UI.noPermissions)}</span>}
                </span>
                {(edit || hand) && (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {hand && <button onClick={() => ask({ title: say(SILA_TEAM_UI.makeOwnerTitle), body: say(SILA_TEAM_UI.makeOwnerBody), confirm: say(SILA_TEAM_UI.makeOwner), run: () => handOwnership(me.actor, p.id) })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{say(SILA_TEAM_UI.makeOwner)}</button>}
                    {edit && <button onClick={() => ask({ title: say(removeWho(me.st, p.id)), body: say(A_TEAM_UI.theirAccessEndsNowTheir), confirm: say(A_TEAM_UI.remove), danger: true, run: () => removeMember(me.actor, p.id) })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{say(A_TEAM_UI.remove)}</button>}
                  </span>
                )}
              </div>
              {edit && <div className="mt-3 ps-11">{boxes(`st-${p.id}`, permsOf(p, "operator"), (perms) => setPerms(me.actor, p.id, perms))}</div>}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-4">
        <div className="mb-2 text-[13px] font-semibold">{say(SILA_TEAM_UI.whatEachAllows)}</div>
        <dl className="space-y-2">
          {PERMS.map((x) => <div key={x} className="text-[12.5px]"><dt className="inline font-medium">{say(permWords(x).name)}: </dt><dd className="inline text-muted">{say(permWords(x).can)}</dd></div>)}
        </dl>
      </div>
    </Card>
  );
}
