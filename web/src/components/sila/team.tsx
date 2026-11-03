"use client";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { ACCESS, isAdmin, teamOf, titleOf } from "@/lib/sila/roles";
import { addMember, removeMember, setAccess } from "@/lib/sila/store";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, useConfirm } from "../ui";
import { useTx, WithRefs } from "./bits";

/**
 * The people a team card lists: the person's team, and for a head at a customs post also the officers at no post (those
 * who joined from a colleague's link, who may work at headquarters; Sila doesn't place them).
 */
export function teamShown(me: Me) {
  const unplaced = me.ws === "customs" && me.admin && me.person.post ? Object.values(me.st.people).filter((x) => x.org === me.org.id && !x.left && !x.post && !isAdmin(x)) : [];
  return [...teamOf(me.st, me.person), ...unplaced];
}

/**
 * The people who work together in Sila: a company's team, or for customs the officers of one post. Everyone works all
 * of the company's files; an admin (the head, at a customs post) adds and removes people, and at a brokerage a
 * licensed broker approves declarations.
 */
export function TeamCard({ me }: { me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const access = ACCESS[me.ws];
  const customs = me.ws === "customs", broker = me.ws === "broker";
  // (a head at a post also sees, and may remove, the officers at no post: those who joined from a colleague's link, who
  // may work at headquarters; Sila doesn't place them)
  const unplaced = teamShown(me).filter((x) => !x.post);
  const people = teamShown(me).sort((a, b) => Number(!!b.admin) - Number(!!a.admin) || Number(!!b.licence) - Number(!!a.licence));
  const post = customs && me.person.post ? POSTS[me.person.post] : undefined;

  const blank = { name: "", email: "", title: "", admin: false, licensed: false, licence: "" };
  const [f, setF] = useState(blank);
  const [adding, setAdding] = useState(false);
  const [confirming, ask] = useConfirm();
  const [sent, setSent] = useState("");
  const [licence, setLicence] = useState<{ id: string; value: string } | null>(null);
  const ok = !!f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && (!f.licensed || !!f.licence.trim());
  const add = () => {
    addMember(me.actor, { name: f.name, email: f.email, title: f.title, admin: f.admin, licence: f.licensed ? f.licence : undefined });
    setSent(f.email.trim());
    setF(blank);
    setAdding(false);
  };

  const sub = customs
    ? me.admin ? tx(`The officers at ${post ? L(post.name) : "your post"}${unplaced.length ? ", and those at no post" : ""}. Give or remove their access here. Heads of post are appointed by the customs administration.`, `موظفو ${post ? L(post.name) : "مركزكم"}${unplaced.length ? "، ومن ليسوا في مركز" : ""}. امنحوا صلاحياتهم أو ألغوها من هنا، وتعيّن إدارة الجمارك رؤساء المراكز.`)
      : tx("The officers at your post. The head of the post gives and removes access.", "موظفو مركزكم. يمنح رئيس المركز الصلاحيات ويلغيها.")
    : me.admin ? tx("Everyone works all of the company's files. Each person gets an e-mail to set their sign-in.", "يعمل الجميع على كل ملفات الشركة، ويصل كل شخص بريد لإعداد دخوله.")
      : tx("Everyone works all of the company's files. An admin adds and removes people.", "يعمل الجميع على كل ملفات الشركة، ويضيف المسؤول الأشخاص ويزيلهم.");

  const check = (id: string, checked: boolean, on: (v: boolean) => void, name: string, hint: string) => (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-[12.5px]">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => on(e.target.checked)} className="mt-0.5 size-4 accent-sea-500" />
      <span><span className="block text-[13px] font-semibold">{name}</span><span className="text-muted">{hint}</span></span>
    </label>
  );

  return (
    <Card>
      {confirming}
      <CardHeader title={customs ? tx("Officers", "الموظفون") : tx("Team", "الفريق")} count={people.length} sub={sub}
        action={me.admin && !adding ? <button onClick={() => { setAdding(true); setSent(""); }} className={cx(btn.secondary, "shrink-0 whitespace-nowrap px-3 py-1.5")}><UserPlus className="size-4" />{customs ? tx("Add an officer", "أضيفوا موظفاً") : tx("Add a person", "أضيفوا شخصاً")}</button> : undefined} />

      {adding && (
        <div className="space-y-3 border-b border-line bg-ice-50/60 px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className={label} htmlFor="tm-name">{tx("Full name", "الاسم الكامل")}</label><input id="tm-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="tm-email">{customs ? tx("Government e-mail", "البريد الحكومي") : tx("Work e-mail", "بريد العمل")}</label><input id="tm-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
            <div><label className={label} htmlFor="tm-title">{tx("Job title, if you like", "المسمى الوظيفي (اختياري)")}</label><input id="tm-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={field} /></div>
          </div>
          {!customs && (
            <div className="grid gap-3 sm:grid-cols-2">
              {check("tm-admin", f.admin, (v) => setF({ ...f, admin: v }), L(access.admin.name), L(access.admin.can))}
              {broker && access.licensed && check("tm-licensed", f.licensed, (v) => setF({ ...f, licensed: v }), L(access.licensed.name), L(access.licensed.can))}
            </div>
          )}
          {f.licensed && <div className="max-w-xs"><label className={label} htmlFor="tm-licence">{tx("Their customs broker licence number", "رقم رخصة التخليص الجمركي الخاصة به")}</label><input id="tm-licence" value={f.licence} onChange={(e) => setF({ ...f, licence: e.target.value })} className={cx(field, "ltr")} /></div>}
          <div className="flex flex-wrap gap-2">
            <button disabled={!ok} onClick={add} className={btn.primary}>{tx("Send the invitation", "أرسلوا الدعوة")}</button>
            <button onClick={() => { setAdding(false); setF(blank); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
      {sent && <div className="border-b border-line px-5 py-2.5 text-[12.5px] text-ok"><WithRefs text={tx(`Invitation sent to ${sent}.`, `أُرسلت الدعوة إلى ${sent}.`)} /></div>}

      <ul className="divide-y divide-line">
        {people.map((p) => {
          const you = p.id === me.person.id;
          const edit = me.admin && !you && !customs;
          const remove = me.admin && !you && (!customs || !isAdmin(p));
          return (
            <li key={p.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[12px] font-semibold text-white">{L(p.name).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <span className="min-w-0 flex-1 basis-48">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-[13.5px] font-semibold">{L(p.name)}{you && <span className="font-normal text-faint"> · {tx("you", "أنتم")}</span>}</span>
                    {p.invited && <Badge tone="neutral">{tx("Invited", "مدعو")}</Badge>}
                    {p.checking && <Badge tone="warn">{tx("Licence being checked", "الرخصة قيد التحقق")}</Badge>}
                  </span>
                  <span className="block truncate text-[12px] text-muted">{L(titleOf(me.ws, p))}</span>
                  <span className="ltr block truncate text-start text-[12px] text-faint">{p.email}{p.licence ? ` · ${p.licence}` : ""}</span>
                </span>
                {(edit || remove) && (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {edit && <label className="flex items-center gap-1.5 text-[12.5px]"><input type="checkbox" checked={!!p.admin} onChange={(e) => setAccess(me.actor, p.id, { admin: e.target.checked })} aria-label={tx(`${L(p.name)} is an admin`, `${L(p.name)} مسؤول`)} className="size-4 accent-sea-500" />{L(access.admin.name)}</label>}
                    {edit && broker && <label className="flex items-center gap-1.5 text-[12.5px]"><input type="checkbox" checked={!!p.licence || licence?.id === p.id} onChange={(e) => e.target.checked ? setLicence({ id: p.id, value: "" }) : (setLicence(null), setAccess(me.actor, p.id, { licence: null }))} aria-label={tx(`${L(p.name)} is a licensed broker`, `${L(p.name)} مخلّص مرخّص`)} className="size-4 accent-sea-500" />{tx("Licensed", "مرخّص")}</label>}
                    {remove && <button onClick={() => ask({ title: tx(`Remove ${L(p.name)}?`, `إزالة ${L(p.name)}؟`), body: tx("Their access ends now. Their name stays on what they did.", "تنتهي صلاحيته الآن، ويبقى اسمه على ما قام به."), confirm: tx("Remove", "إزالة"), danger: true, run: () => removeMember(me.actor, p.id) })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{tx("Remove", "إزالة")}</button>}
                  </span>
                )}
              </div>
              {licence?.id === p.id && !p.licence && (
                <div className="mt-3 flex flex-wrap items-end gap-2 ps-11">
                  <div><label className={label} htmlFor="tm-promote">{tx("Their customs broker licence number", "رقم رخصة التخليص الجمركي الخاصة به")}</label><input id="tm-promote" value={licence.value} onChange={(e) => setLicence({ ...licence, value: e.target.value })} className={cx(field, "ltr w-48")} /></div>
                  <button disabled={!licence.value.trim()} onClick={() => { setAccess(me.actor, p.id, { licence: licence.value }); setLicence(null); }} className={btn.primary}>{tx("Send for checking", "أرسلوها للتحقق")}</button>
                  <button onClick={() => setLicence(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-4">
        <div className="mb-2 text-[13px] font-semibold">{tx("What people can do", "ما يمكن لكل شخص فعله")}</div>
        <dl className="space-y-2">
          {[access.member, access.admin, ...(access.licensed ? [access.licensed] : [])].map((r) => <div key={r.name.en} className="text-[12.5px]"><dt className="inline font-medium">{L(r.name)}: </dt><dd className="inline text-muted">{L(r.can)}</dd></div>)}
        </dl>
      </div>
    </Card>
  );
}
