"use client";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { grantable, managesTeam, ROLES, roleOf, teamOf } from "@/lib/sila/roles";
import { addMember, changeRole, removeMember } from "@/lib/sila/store";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label } from "../ui";
import { useTx } from "./bits";

/**
 * The people who work together in Sila: a company's team, or for customs the officers of one post. Whoever runs the
 * team (a signatory, a licensed broker, the head of the post) adds people, changes their role and removes access;
 * everyone else sees who is on it and what each role does.
 */
export function TeamCard({ me }: { me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const roles = ROLES[me.ws];
  const manage = managesTeam(me.ws, me.role);
  const customs = me.ws === "customs";
  const people = teamOf(me.st, me.person).sort((a, b) => Number(managesTeam(me.ws, b.roleKey)) - Number(managesTeam(me.ws, a.roleKey)));
  const lead = roles.find((r) => r.manages)!;
  const post = customs && me.person.post ? POSTS[me.person.post] : undefined;

  const [adding, setAdding] = useState(false);
  const blank = { name: "", email: "", roleKey: grantable(me.ws).find((r) => !r.manages)?.key ?? "", licence: "" };
  const [f, setF] = useState(blank);
  const [sent, setSent] = useState("");
  const [promote, setPromote] = useState<{ id: string; licence: string } | null>(null);
  const ok = !!f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && !!f.roleKey && (f.roleKey !== "licensed" || !!f.licence.trim());
  const add = () => {
    addMember(me.actor, f);
    setSent(f.email.trim());
    setF(blank);
    setAdding(false);
  };
  const setRole = (id: string, key: string) => {
    const p = me.st.people[id];
    if (key === "licensed" && !p.licence) return setPromote({ id, licence: "" });
    changeRole(me.actor, id, key);
  };

  const sub = customs
    ? manage ? tx(`The officers at ${post ? L(post.name) : "your post"}. Give or remove their access here; heads of post are appointed by the customs administration.`, `موظفو ${post ? L(post.name) : "مركزك"}. امنح صلاحياتهم أو ألغها من هنا؛ ويعيّن قطاع الجمارك رؤساء المراكز.`)
      : tx("The officers at your post. The head of the post gives and removes access.", "موظفو مركزك. يمنح رئيس المركز الصلاحيات ويلغيها.")
    : manage ? tx("Add colleagues and choose their role. Each gets an e-mail to set their sign-in.", "أضف زملاءك واختر دور كل منهم. يصل كلاً منهم بريد لإعداد دخوله.")
      : tx(`A ${L(lead.name).toLowerCase()} adds people and changes roles.`, `يضيف ${L(lead.name)} الأشخاص ويغيّر الأدوار.`);

  return (
    <Card>
      <CardHeader title={customs ? tx("Officers", "الموظفون") : tx("Team", "الفريق")} count={people.length} sub={sub}
        action={manage && !adding ? <button onClick={() => { setAdding(true); setSent(""); }} className={cx(btn.secondary, "shrink-0 whitespace-nowrap px-3 py-1.5")}><UserPlus className="size-4" />{customs ? tx("Add an officer", "أضف موظفاً") : tx("Add a person", "أضف شخصاً")}</button> : undefined} />

      {adding && (
        <div className="space-y-3 border-b border-line bg-ice-50/60 px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={label} htmlFor="tm-name">{tx("Full name", "الاسم الكامل")}</label><input id="tm-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="tm-email">{customs ? tx("Government e-mail", "البريد الحكومي") : tx("Work e-mail", "بريد العمل")}</label><input id="tm-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
          </div>
          {!customs && (
            <fieldset>
              <legend className={label}>{tx("Role", "الدور")}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {grantable(me.ws).map((r) => (
                  <label key={r.key} className={cx("flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-[12.5px]", f.roleKey === r.key ? "border-sea-400 bg-white ring-2 ring-sea-400/15" : "border-line bg-white/60")}>
                    <input type="radio" name="tm-role" checked={f.roleKey === r.key} onChange={() => setF({ ...f, roleKey: r.key })} className="mt-0.5 accent-sea-500" />
                    <span><span className="block text-[13px] font-semibold">{L(r.name)}</span><span className="text-muted">{L(r.can)}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {f.roleKey === "licensed" && <div className="max-w-xs"><label className={label} htmlFor="tm-licence">{tx("Their customs broker licence number", "رقم رخصة التخليص الجمركي الخاصة به")}</label><input id="tm-licence" value={f.licence} onChange={(e) => setF({ ...f, licence: e.target.value })} className={cx(field, "ltr")} /></div>}
          {roleOf(me.ws, f.roleKey)?.manages && <p className="text-[12.5px] text-muted">{f.roleKey === "licensed" ? tx("Sila checks the licence with customs. Until then they work as a clerk.", "تتحقق صلة من الرخصة لدى الجمارك، ويعمل حتى ذلك معقّباً.") : tx("Sila checks them against the company's authorised signatories. Until then they work as staff.", "تتحقق صلة منه مقابل المفوضين المعتمدين للشركة، ويعمل حتى ذلك موظفاً.")}</p>}
          <div className="flex flex-wrap gap-2">
            <button disabled={!ok} onClick={add} className={btn.primary}>{tx("Send the invitation", "أرسل الدعوة")}</button>
            <button onClick={() => { setAdding(false); setF(blank); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
      {sent && <div className="border-b border-line px-5 py-2.5 text-[12.5px] text-ok">{tx(`Invitation sent to ${sent}.`, `أُرسلت الدعوة إلى ${sent}.`)}</div>}

      <ul className="divide-y divide-line">
        {people.map((p) => {
          const you = p.id === me.person.id;
          const canEdit = manage && !you && !customs;
          const canRemove = manage && !you && (!customs || !managesTeam(me.ws, p.roleKey));
          return (
            <li key={p.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[11.5px] font-semibold text-white">{L(p.name).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <span className="min-w-0 flex-1 basis-40">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-[13.5px] font-semibold">{L(p.name)}{you && <span className="font-normal text-faint"> · {tx("you", "أنت")}</span>}</span>
                    {p.invited && <Badge tone="neutral">{tx("Invited", "مدعو")}</Badge>}
                    {p.checking && <Badge tone="warn">{tx("Being checked", "قيد التحقق")}</Badge>}
                  </span>
                  <span className="ltr block truncate text-start text-[11.5px] text-muted">{p.email}{p.licence ? ` · ${p.licence}` : ""}</span>
                </span>
                <span className="flex items-center gap-2">
                  {canEdit
                    ? <select aria-label={tx(`Role of ${L(p.name)}`, `دور ${L(p.name)}`)} value={p.roleKey} onChange={(e) => setRole(p.id, e.target.value)} className={cx(field, "w-auto py-1.5 text-[12.5px]")}>
                        {roles.map((r) => <option key={r.key} value={r.key}>{L(r.name)}</option>)}
                      </select>
                    : <span className="text-[12.5px] text-muted">{L(roleOf(me.ws, p.roleKey)?.name ?? p.role)}</span>}
                  {canRemove && <button onClick={() => { if (confirm(tx(`Remove ${L(p.name)}'s access? Their name stays on what they did.`, `إلغاء صلاحية ${L(p.name)}؟ يبقى اسمه على ما قام به.`))) removeMember(me.actor, p.id); }} className={cx(btn.ghost, "px-2 py-1.5 text-[12.5px]")}>{tx("Remove", "إزالة")}</button>}
                </span>
              </div>
              {promote?.id === p.id && (
                <div className="mt-3 flex flex-wrap items-end gap-2 ps-11">
                  <div><label className={label} htmlFor="tm-promote">{tx("Their customs broker licence number", "رقم رخصة التخليص الجمركي الخاصة به")}</label><input id="tm-promote" value={promote.licence} onChange={(e) => setPromote({ ...promote, licence: e.target.value })} className={cx(field, "ltr w-48")} /></div>
                  <button disabled={!promote.licence.trim()} onClick={() => { changeRole(me.actor, p.id, "licensed", promote.licence); setPromote(null); }} className={btn.primary}>{tx("Make licensed broker", "اجعله مخلّصاً مرخّصاً")}</button>
                  <button onClick={() => setPromote(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-4">
        <div className="mb-2 text-[13px] font-semibold">{tx("What each role can do", "صلاحيات كل دور")}</div>
        <dl className="space-y-2">
          {roles.map((r) => <div key={r.key} className="text-[12.5px]"><dt className="inline font-medium">{L(r.name)}: </dt><dd className="inline text-muted">{L(r.can)}</dd></div>)}
        </dl>
      </div>
    </Card>
  );
}
