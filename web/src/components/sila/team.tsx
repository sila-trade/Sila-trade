"use client";
import { typedDigits } from "@/lib/sila/paper-number";
import { useState } from "react";
import { initialsOf, type Bi } from "@/lib/i18n";
import { UserPlus } from "lucide-react";
import { POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { ACCESS, isAdmin, isLicensed, titleOf } from "@/lib/sila/roles";
import { addMember, inviteAgain, removeMember, setAccess } from "@/lib/sila/store";
import { canInviteAgain, givesJournal, givesOwnLicence } from "@/lib/sila/policy";
import type { LicenceGiven } from "@/lib/sila/actions";
import { DateField } from "../date-field";
import { changesAccess, isTeamAdmin } from "@/lib/sila/policy";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, useConfirm, Btn } from "../ui";
import { Explain } from "./explain";
import { useSay, WithRefs } from "./bits";
import { invitationSentWords, isAdminWords, isLicensedWords, officersAtWords, removeWho } from "@/lib/sila/org-words";

export { teamShown } from "@/lib/sila/roles";
import { teamShown } from "@/lib/sila/roles";
import { A_TEAM_UI } from "@/lib/sila/account-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * The people who work together in Sila: a company's team, or for customs the officers of one post. Everyone works all
 * of the company's files; an admin (the head, at a customs post) adds and removes people, and at a brokerage a
 * licensed broker approves declarations.
 */
/** `titled={false}` where the page's own title names the team (FF-104). */
export function TeamCard({ me, titled = true }: { me: Me; titled?: boolean }) {
  const { L } = useT();
  const say = useSay();
  const access = ACCESS[me.ws];
  const customs = me.ws === "customs", broker = me.ws === "broker";
  // (a head at a post also sees, and may remove, the officers at no post: those who joined from a colleague's link, who
  // may work at headquarters; Sila doesn't place them)
  const unplaced = teamShown(me).filter((x) => !x.post);
  const people = teamShown(me).sort((a, b) => Number(!!b.admin) - Number(!!a.admin) || Number(!!b.licence) - Number(!!a.licence));
  const post = customs && me.person.post ? POSTS[me.person.post] : undefined;

  const none: LicenceGiven = { no: "", name: "", expires: "", civilId: "" };
  const blank = { name: "", nameAr: "", email: "", title: "", admin: false, licensed: false, licence: none };
  const [f, setF] = useState(blank);
  const [adding, setAdding] = useState(false);
  const [confirming, ask] = useConfirm();
  const [sent, setSent] = useState("");
  const [licence, setLicence] = useState<{ id: string; value: LicenceGiven } | null>(null);
  // a broker's own licence as KGAC issues it: its number, the name it is in, the day it runs out, the Civil ID
  const missing = (g: LicenceGiven): [unknown, Bi][] => [[!g.no.trim(), A_TEAM_UI.theirCustomsBrokerLicenceNumber], [!g.name.trim(), A_TEAM_UI.nameOnTheLicence], [!g.expires, A_TEAM_UI.licenceValidUntil], [!g.civilId.trim(), A_TEAM_UI.civilIdNumber]];
  const licenceFields = (key: string, g: LicenceGiven, set: (g: LicenceGiven) => void) => (
    <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
      <div><label className={label} htmlFor={`${key}-no`}>{say(A_TEAM_UI.theirCustomsBrokerLicenceNumber)}</label><input maxLength={TEXT_MAX.label} id={`${key}-no`} value={g.no} onChange={(e) => set({ ...g, no: e.target.value })} className={cx(field, "ltr")} /></div>
      <div><label className={label} htmlFor={`${key}-name`}>{say(A_TEAM_UI.nameOnTheLicence)}</label><input maxLength={TEXT_MAX.name} id={`${key}-name`} value={g.name} onChange={(e) => set({ ...g, name: e.target.value })} className={field} /></div>
      <div><label className={label} htmlFor={`${key}-until`}>{say(A_TEAM_UI.licenceValidUntil)}</label><DateField id={`${key}-until`} value={g.expires} onChange={(v) => set({ ...g, expires: v })} className={field} /></div>
      <div><label className={label} htmlFor={`${key}-civil`}>{say(A_TEAM_UI.civilIdNumber)}</label><input maxLength={TEXT_MAX.label} inputMode="numeric" id={`${key}-civil`} value={g.civilId} onChange={(e) => set({ ...g, civilId: typedDigits(e.target.value) })} className={cx(field, "ltr")} /></div>
    </div>
  );
  // (said sent only once Sila took it: a refusal keeps the form, as an address already on the team; audit CR10-004)
  const add = async () => {
    if (!(await addMember(me.actor, { name: f.name, nameAr: f.nameAr, email: f.email, title: f.title, admin: f.admin, licence: f.licensed ? f.licence : undefined }))) return;
    setSent(f.email.trim());
    setF(blank);
    setAdding(false);
  };

  const sub = customs
    ? me.admin ? say(officersAtWords(post ? L(post.name) : undefined, unplaced.length > 0))
      : say(A_TEAM_UI.theOfficersAtYourPost)
    : me.admin ? say(A_TEAM_UI.everyoneWorksAllOfThe)
      : say(A_TEAM_UI.everyoneWorksAllOfThe2);

  const check = (id: string, checked: boolean, on: (v: boolean) => void, name: string, hint: string) => (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-[12.5px]">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => on(e.target.checked)} className="mt-0.5 size-4 accent-sea-500" />
      <span><span className="block text-[13px] font-semibold">{name}</span><span className="text-muted">{hint}</span></span>
    </label>
  );

  // (what each kind of seat may do, beside the title, or beside the line where the page's title names the team)
  const help = <Explain title={A_TEAM_UI.whatPeopleCanDo} className="ms-1"
    body={[access.member, access.admin, ...(access.licensed ? [access.licensed] : [])].map((r) => ({ en: `${r.name.en}: ${r.can.en}`, ar: `${r.name.ar}: ${r.can.ar}` }))} />;
  return (
    <Card>
      {confirming}
      <CardHeader title={titled ? <>{customs ? say(A_TEAM_UI.officers) : say(A_TEAM_UI.team)}{help}</> : undefined} count={people.length} sub={titled ? sub : <>{sub}{help}</>}
        action={isTeamAdmin(me.st, me.actor) && !adding ? <button onClick={() => { setAdding(true); setSent(""); }} className={cx(btn.secondary, "shrink-0 whitespace-nowrap px-3 py-1.5")}><UserPlus className="size-4" />{customs ? say(A_TEAM_UI.addAnOfficer) : say(A_TEAM_UI.addAPerson)}</button> : undefined} />

      {adding && (
        <div className="space-y-3 border-b border-line bg-ice-50/60 px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className={label} htmlFor="tm-name">{say(A_TEAM_UI.fullName)}</label><input maxLength={TEXT_MAX.name} id="tm-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="tm-name-ar">{say(A_TEAM_UI.fullNameInArabicIfYouLike)}</label><input maxLength={TEXT_MAX.name} id="tm-name-ar" dir="rtl" lang="ar" value={f.nameAr} onChange={(e) => setF({ ...f, nameAr: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="tm-email">{customs ? say(A_TEAM_UI.governmentEMail) : say(A_TEAM_UI.workEMail)}</label><input maxLength={TEXT_MAX.email} id="tm-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
            <div><label className={label} htmlFor="tm-title">{say(A_TEAM_UI.jobTitleIfYouLike)}</label><input maxLength={TEXT_MAX.title} id="tm-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={field} /></div>
          </div>
          {!customs && (
            <div className="grid gap-3 sm:grid-cols-2">
              {check("tm-admin", f.admin, (v) => setF({ ...f, admin: v }), L(access.admin.name), L(access.admin.can))}
              {broker && access.licensed && check("tm-licensed", f.licensed, (v) => setF({ ...f, licensed: v }), L(access.licensed.name), L(access.licensed.can))}
            </div>
          )}
          {f.licensed && licenceFields("tm-licence", f.licence, (g) => setF({ ...f, licence: g }))}
          <div className="flex flex-wrap gap-2">
            <Btn wait={needOf([[!f.name.trim(), A_TEAM_UI.fullName], [!/\S+@\S+\.\S+/.test(f.email), customs ? A_TEAM_UI.governmentEMail : A_TEAM_UI.workEMail], ...(f.licensed ? missing(f.licence) : [])])} onClick={add} className={btn.primary}>{say(A_TEAM_UI.sendTheInvitation)}</Btn>
            <button onClick={() => { setAdding(false); setF(blank); }} className={btn.ghost}>{say(UI.cancel)}</button>
          </div>
        </div>
      )}
      {sent && <div className="border-b border-line px-5 py-2.5 text-[12.5px] text-ok"><WithRefs text={say(invitationSentWords(sent))} /></div>}

      <ul className="divide-y divide-line">
        {people.map((p) => {
          const you = p.id === me.person.id;
          const edit = changesAccess(me.st, me.actor, p.id) && !customs;
          const remove = changesAccess(me.st, me.actor, p.id) && (!customs || !isAdmin(p));
          const ownLicence = you && !p.licence && licence?.id !== p.id && givesOwnLicence(me.st, me.actor, p.id);
          const journal = customs && givesJournal(me.st, me.actor, p.id);
          return (
            <li key={p.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[12px] font-semibold text-white">{initialsOf(L(p.name))}</span>
                <span className="min-w-0 flex-1 basis-48">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-[13.5px] font-semibold">{L(p.name)}{you && <span className="font-normal text-faint"> · {say(A_TEAM_UI.you)}</span>}</span>
                    {p.invited && <Badge tone="neutral">{say(A_TEAM_UI.invited)}</Badge>}
                    {p.checking && <Badge tone="warn">{say(A_TEAM_UI.licenceBeingChecked)}</Badge>}
                    {p.licence && !p.checking && !isLicensed(p) && <Badge tone="warn">{say(A_TEAM_UI.licenceExpired)}</Badge>}
                  </span>
                  <span className="block truncate text-[12px] text-muted">{L(titleOf(me.ws, p))}</span>
                  <span className="ltr block truncate text-start text-[12px] text-faint">{p.email}{p.licence ? ` · ${p.licence}` : ""}</span>
                  {/* (Sila's e-mails to them that never went: their address is the admin's to correct) */}
                  {p.mailFailed && !p.inviteMail && <span className="mt-1 block text-[12px] text-warn">{say(A_TEAM_UI.mailNotSent)}</span>}
                  {/* (an invitation e-mail that never went: said, with a new one to send; audit UI-06) */}
                  {p.inviteMail && <span className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-warn">{say(A_TEAM_UI.inviteNotSent)}
                    {canInviteAgain(me.st, me.actor, p.id) && <button onClick={() => void inviteAgain(me.actor, p.id)} className={cx(btn.ghost, "px-2 py-0.5 text-[12px]")}>{say(A_TEAM_UI.sendAgain)}</button>}</span>}
                </span>
                {(edit || remove || ownLicence || journal) && (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {edit && <label className="flex items-center gap-1.5 text-[12.5px]"><input type="checkbox" checked={!!p.admin} onChange={(e) => setAccess(me.actor, p.id, { admin: e.target.checked })} aria-label={say(isAdminWords(me.st, p.id))} className="size-4 accent-sea-500" />{L(access.admin.name)}</label>}
                    {/* (their own licence, given by themselves: Sila checks it, no admin grants it; audit 228 KON-03) */}
                    {ownLicence && <button onClick={() => setLicence({ id: p.id, value: none })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{say(A_TEAM_UI.giveYourLicence)}</button>}
                    {edit && broker && <label className="flex items-center gap-1.5 text-[12.5px]"><input type="checkbox" checked={!!p.licence || licence?.id === p.id} onChange={(e) => e.target.checked ? setLicence({ id: p.id, value: none }) : (setLicence(null), setAccess(me.actor, p.id, { licence: null }))} aria-label={say(isLicensedWords(me.st, p.id))} className="size-4 accent-sea-500" />{say(A_TEAM_UI.licensed)}</label>}
                    {journal && <label className="flex items-center gap-1.5 text-[12.5px]"><input type="checkbox" checked={!!p.journal} onChange={(e) => setAccess(me.actor, p.id, { journal: e.target.checked })} className="size-4 accent-sea-500" />{say(A_TEAM_UI.readsJournal)}</label>}
                    {remove && <button onClick={() => ask({ title: say(removeWho(me.st, p.id)), body: say(A_TEAM_UI.theirAccessEndsNowTheir), confirm: say(A_TEAM_UI.remove), danger: true, run: () => removeMember(me.actor, p.id) })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{say(A_TEAM_UI.remove)}</button>}
                  </span>
                )}
              </div>
              {licence?.id === p.id && !p.licence && (
                <div className="mt-3 space-y-3 ps-11">
                  {licenceFields("tm-promote", licence.value, (g) => setLicence({ ...licence, value: g }))}
                  <div className="flex flex-wrap gap-2">
                  <Btn wait={needOf(missing(licence.value))} ask onClick={async () => { if (await setAccess(me.actor, p.id, { licence: licence.value })) { setLicence(null); } }} className={btn.primary}>{say(A_TEAM_UI.sendForChecking)}</Btn>
                  <button onClick={() => setLicence(null)} className={btn.ghost}>{say(UI.cancel)}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
