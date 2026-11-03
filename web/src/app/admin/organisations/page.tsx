"use client";
import { agenciesAct, agenciesOn } from "@/lib/sila/env";
import { useState } from "react";
import { Search } from "lucide-react";
import { Badge, btn, Card, cx, Empty, field, label, Modal, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { OrgLine, useTx } from "@/components/sila/bits";
import { countriesBy, COUNTRY, MODE, POSTS, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { api, ApiError } from "@/lib/live/api";
import { problemText } from "@/components/live/auth";
import { addOrg, addPersonAt, editOrg, removeOrg, removePersonAt, suspendOrg } from "@/lib/sila/store";
import { canAddPersonAt, canRemoveOrg, canRemovePersonAt } from "@/lib/sila/policy";
import { MODES, type Mode, type Org, type OrgKind } from "@/lib/sila/types";
import { usePages } from "@/components/sila/pages";
import { useT } from "@/components/i18n-provider";
import { partiesOf } from "@/lib/sila/engine";
import { arFiles, arN, owns } from "@/lib/i18n";
import { HOME, isHome } from "@/lib/sila/home";
import { banksHere, kwBank } from "@/lib/sila/banks";
import { AGENCY_BODIES, authority, bodyName } from "@/lib/sila/law";

/** Every organisation on Sila: trading companies, brokerages, customs and the operator. */
export default function Organisations() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<OrgKind | "all">("all");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Org | null>(null);
  const [suspend, setSuspend] = useState<Org | null>(null);
  const [remove, setRemove] = useState<Org | null>(null);
  // the people Sila added at a body it runs on the platform, and the one whose removal is being confirmed
  const [crew, setCrew] = useState<Org | null>(null);
  const [leaving, setLeaving] = useState("");
  // deleting someone's account at their request (server: auth/account-deletion.ts): whose, why, and what stops it
  const [erasing, setErasing] = useState<{ id: string; why: string; problem?: string } | null>(null);
  const erase = async () => {
    if (!erasing?.why.trim()) return;
    try { await api("POST", "/api/admin/people/delete", { person: erasing.id, reason: erasing.why.trim() }); setErasing(null); }
    catch (e) { setErasing({ ...erasing, problem: e instanceof ApiError && e.reason ? L(e.reason) : problemText(e, tx) }); }
  };
  const [f, setF] = useState({ name: "", email: "", cr: "", importLicence: "", brokerLicence: "", customsCode: "", street: "", postCode: "", carrierCode: "", carrierProvider: "SMDG" as "SMDG" | "NMFTA", terms: "", modes: [] as Mode[] });
  const [why, setWhy] = useState("");
  // the directory files choose from, and the first person at a body Sila runs on the platform
  const [adding, setAdding] = useState(false);
  // a bank Sila's team onboarded once it got in touch
  const [addingBank, setAddingBank] = useState(false);
  const [n, setN] = useState({ en: "", ar: "", email: "", country: HOME.country, city: "", modes: [] as Mode[] });
  const [body, setBody] = useState<{ id: string; email: string } | null>(null);
  const [at, setAt] = useState<Org | null>(null);
  const [m, setM] = useState({ name: "", email: "", title: "", post: "" });
  // a company Sila removed is gone from the list (its record stays in the audit log)
  // (agencies are set aside in the MVP: none is listed or added: docs/build/MVP-PLAN.md §1)
  const orgs = me ? Object.values(me.st.orgs).filter((o) => !o.removed && (o.kind !== "agency" || agenciesOn())) : [];
  // (found by its name in either language, its e-mail or an identifier)
  const k = q.trim().toLowerCase();
  const all = orgs.filter((o) => (tab === "all" || o.kind === tab) && (!k || [o.name.en, o.name.ar, o.short.en, o.short.ar, o.email, ...Object.values(o.ids)].some((x) => typeof x === "string" && x.toLowerCase().includes(k))));
  // in pages that fit the screen
  const { shown: list, top, pager } = usePages(all, `${tab}|${q}`);
  if (!me) return null;
  const st = me.st;
  const kind = (k: OrgKind) => ({ trading: tx("Trading company", "شركة تجارية"), broker: tx("Customs broker", "مخلّص جمركي"), customs: tx("Customs", "الجمارك"), agency: tx("Government agency", "جهة حكومية"), operator: tx("Operator", "المشغّل"), carrier: tx("Carrier or shipping agent", "ناقل أو وكيل ملاحي"), bank: tx("Bank", "بنك") })[k];
  const emailOk = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());
  const people = (id: string) => Object.values(st.people).filter((p) => p.org === id && !p.left).length;
  // (Sila's own staff are made apart: admin:create)
  const staffed = (o: Org) => o.kind !== "operator" && canAddPersonAt(st, me.actor, o.id);
  const files = (id: string) => st.shipments.filter((s) => s.line === id || partiesOf(s).includes(id)).length;
  // (customs, the agencies and Sila aren't parties to a file: their count would read as none)
  const onFiles = (o: Org) => o.kind !== "customs" && o.kind !== "agency" && o.kind !== "operator";
  // the bodies the tariff names for releases that aren't on Sila yet
  const offBodies = !agenciesOn() ? [] : AGENCY_BODIES.filter((x) => !orgs.some((o) => o.kind === "agency" && authority(o) === x.id));
  return (
    <>
      <PageHeader title={tx("All organisations", "كل الجهات")}
        sub={tx("One account per organisation.", "حساب واحد لكل جهة.")}
        actions={<>
          {offBodies.length > 0 && <button onClick={() => setBody({ id: offBodies[0].id, email: "" })} className={btn.secondary}>{tx("Add a government agency", "أضيفوا جهة حكومية")}</button>}
          <button onClick={() => { setN({ en: banksHere()[0].id, ar: "", email: "", country: HOME.country, city: "", modes: [] }); setAddingBank(true); }} className={btn.secondary}>{tx("Add a bank", "أضيفوا بنكاً")}</button>
          <button onClick={() => { setN({ en: "", ar: "", email: "", country: HOME.country, city: "", modes: [] }); setAdding(true); }} className={btn.primary}>{tx("Add a carrier or agent", "أضيفوا ناقلاً أو وكيلاً")}</button>
        </>} />
      <div className="mb-4 space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Search by name, e-mail or identifier", "ابحثوا بالاسم أو البريد الإلكتروني أو المعرّف")}
            className="w-full rounded-xl border border-line bg-surface py-2.5 pe-3 ps-10 text-[13px] outline-none placeholder:text-faint focus:border-sea-400" />
        </div>
        <Tabs value={tab} onChange={setTab} items={[
        { value: "all", label: tx("All", "الكل"), count: orgs.length },
        { value: "trading", label: tx("Trading", "تجارية"), count: orgs.filter((o) => o.kind === "trading").length },
        { value: "broker", label: tx("Brokers", "مخلّصون"), count: orgs.filter((o) => o.kind === "broker").length },
        { value: "customs", label: tx("Customs", "الجمارك"), count: orgs.filter((o) => o.kind === "customs").length },
        ...(agenciesOn() ? [{ value: "agency" as const, label: tx("Agencies", "الجهات الرقابية"), count: orgs.filter((o) => o.kind === "agency").length }] : []),
        { value: "carrier", label: tx("Carriers and agents", "الناقلون والوكلاء"), count: orgs.filter((o) => o.kind === "carrier").length },
        { value: "bank", label: tx("Banks", "البنوك"), count: orgs.filter((o) => o.kind === "bank").length },
      ]} /></div>
      <Card className="overflow-hidden"><div ref={top}>
        {all.length === 0 ? <Empty icon="verify" title={tx("No organisations found", "لم يُعثر على جهات")} /> : <>
        {/* on a phone, each organisation in two lines; only what isn't in order carries a badge */}
        <ul className="divide-y divide-line text-[12.5px] md:hidden">
          {list.map((o) => (
            <li key={o.id} data-row className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <OrgLine org={o} className="min-w-0 font-medium" />
                <span className="flex shrink-0 flex-wrap justify-end gap-1">{o.suspended ? <Badge tone="bad">{tx("Suspended", "معلّق")}</Badge> : o.verified !== "verified" && <Badge tone={o.verified === "pending" ? "warn" : "neutral"}>{o.verified === "pending" ? tx("Pending", "قيد المراجعة") : tx("Not verified", "غير موثّقة")}</Badge>}</span>
              </div>
              <div className="mt-0.5 text-muted">{kind(o.kind)}{o.profile ? ` · ${L(PROFILE[o.profile])}` : ""}{onFiles(o) ? tx(` · ${files(o.id)} ${files(o.id) === 1 ? "file" : "files"}`, ` · ${arFiles(files(o.id))}`) : ""}{staffed(o) ? tx(` · ${people(o.id)} people`, ` · ${arN(people(o.id), ["شخص واحد", "شخصان", "أشخاص", "شخصاً"])}`) : ""}{!o.member ? tx(" · request link only", " · رابط طلب فقط") : ""}</div>
              {staffed(o) && <div className="mt-1 flex gap-4"><button onClick={() => { setM({ name: "", email: "", title: "", post: Object.keys(POSTS)[0] }); setAt(o); }} className="font-medium text-accent-text">{tx("Add a person", "أضيفوا شخصاً")}</button>
                {people(o.id) > 0 && <button onClick={() => { setLeaving(""); setCrew(o); }} className="font-medium text-fg hover:text-accent-text">{tx("People", "الأشخاص")}</button>}</div>}
              {o.suspended && <div className="text-muted">{o.suspended.reason}</div>}
              {o.kind !== "operator" && o.kind !== "customs" && <div className="mt-1 flex gap-4">
                <button onClick={() => { setF({ name: o.name.en, email: o.email, cr: o.ids.cr ?? "", importLicence: o.ids.importLicence ?? "", brokerLicence: o.ids.brokerLicence ?? "", customsCode: o.ids.customsCode ?? "", street: o.address?.street ?? "", postCode: o.address?.postCode ?? "", carrierCode: o.carrier?.code ?? "", carrierProvider: o.carrier?.provider ?? "SMDG", terms: o.carrier?.terms ?? "", modes: o.modes ?? [] }); setEdit(o); }} className="font-medium text-fg hover:text-accent-text">{tx("Edit", "تعديل")}</button>
                {o.suspended
                  ? <button onClick={() => suspendOrg(me.actor, o.id, null)} className="font-medium text-ok">{tx("Reinstate", "إعادة التفعيل")}</button>
                  : <button onClick={() => { setWhy(""); setSuspend(o); }} className="font-medium text-muted hover:text-bad">{tx("Suspend", "تعليق")}</button>}
                {canRemoveOrg(st, me.actor, o.id) && <button onClick={() => { setWhy(""); setRemove(o); }} className="font-medium text-muted hover:text-bad">{tx("Remove", "إزالة")}</button>}
              </div>}
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line"><tr><Th>{tx("Organisation", "الجهة")}</Th><Th>{tx("Type", "النوع")}</Th><Th>{tx("Country", "الدولة")}</Th><Th>{tx("Identifiers", "المعرّفات")}</Th><Th>{tx("Files", "الملفات")}</Th><Th>{tx("Status", "الحالة")}</Th><Th /></tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id} data-row className="hover:bg-surface-2">
                  <Td><OrgLine org={o} className="font-medium" /><div className="ltr text-start text-[12px] text-faint">{o.email}</div></Td>
                  <Td className="text-[12.5px] text-muted">{kind(o.kind)}{o.profile ? ` · ${L(PROFILE[o.profile])}` : ""}</Td>
                  <Td className="text-[12.5px]">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}</Td>
                  <Td className="ltr text-start font-mono text-[12px] text-muted">{[o.ids.cr, o.ids.importLicence, o.ids.customsCode, o.ids.brokerLicence, o.ids.chamber].filter(Boolean).join(" · ") || "—"}</Td>
                  <Td className="tabular-nums">{onFiles(o) ? files(o.id) : "—"}</Td>
                  <Td><div className="flex flex-wrap gap-1.5"><Badge tone={o.verified === "verified" ? "ok" : o.verified === "pending" ? "warn" : "neutral"}>{o.verified === "verified" ? tx("Verified", "موثّقة") : o.verified === "pending" ? tx("Pending", "قيد المراجعة") : tx("Not verified", "غير موثّقة")}</Badge>{!o.member && <Badge tone="neutral">{tx("Request link only", "رابط طلب فقط")}</Badge>}{o.suspended && <Badge tone="bad">{tx("Suspended", "معلّق")}</Badge>}</div>{o.suspended && <div className="mt-1 text-[12px] text-muted">{o.suspended.reason}</div>}</Td>
                  <Td className="whitespace-nowrap text-[12.5px]">{staffed(o) && <button onClick={() => { setM({ name: "", email: "", title: "", post: Object.keys(POSTS)[0] }); setAt(o); }} className="me-3 font-medium text-accent-text">{tx("Add a person", "أضيفوا شخصاً")}</button>}{staffed(o) && people(o.id) > 0 && <button onClick={() => { setLeaving(""); setCrew(o); }} className="me-3 font-medium text-fg hover:text-accent-text">{tx("People", "الأشخاص")}</button>}{o.kind !== "operator" && o.kind !== "customs" && <div className="inline-flex gap-3">
                    <button onClick={() => { setF({ name: o.name.en, email: o.email, cr: o.ids.cr ?? "", importLicence: o.ids.importLicence ?? "", brokerLicence: o.ids.brokerLicence ?? "", customsCode: o.ids.customsCode ?? "", street: o.address?.street ?? "", postCode: o.address?.postCode ?? "", carrierCode: o.carrier?.code ?? "", carrierProvider: o.carrier?.provider ?? "SMDG", terms: o.carrier?.terms ?? "", modes: o.modes ?? [] }); setEdit(o); }} className="font-medium text-fg hover:text-accent-text">{tx("Edit", "تعديل")}</button>
                    {o.suspended
                      ? <button onClick={() => suspendOrg(me.actor, o.id, null)} className="font-medium text-ok">{tx("Reinstate", "إعادة التفعيل")}</button>
                      : <button onClick={() => { setWhy(""); setSuspend(o); }} className="font-medium text-muted hover:text-bad">{tx("Suspend", "تعليق")}</button>}
                    {canRemoveOrg(st, me.actor, o.id) && <button onClick={() => { setWhy(""); setRemove(o); }} className="font-medium text-muted hover:text-bad">{tx("Remove", "إزالة")}</button>}
                  </div>}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>}
      </div>{pager}</Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={tx(`Edit ${edit ? L(edit.short) : ""}`, `تعديل ${edit ? L(edit.short) : ""}`)}
        footer={<><button onClick={() => setEdit(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!f.name.trim()} onClick={() => { if (edit) editOrg(me.actor, edit.id, f); setEdit(null); }} className={btn.primary}>{tx("Save", "حفظ")}</button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={label} htmlFor="o-name">{tx("Legal name", "الاسم القانوني")}</label><input id="o-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
          <div className="sm:col-span-2"><label className={label} htmlFor="o-email">{tx("Contact e-mail", "بريد التواصل")}</label><input id="o-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="o-cr">{tx("Commercial registration", "السجل التجاري")}</label><input id="o-cr" value={f.cr} onChange={(e) => setF({ ...f, cr: e.target.value })} className={cx(field, "ltr")} /></div>
          {edit?.kind === "broker"
            ? <div><label className={label} htmlFor="o-bl">{tx("Broker licence", "رخصة التخليص")}</label><input id="o-bl" value={f.brokerLicence} onChange={(e) => setF({ ...f, brokerLicence: e.target.value })} className={cx(field, "ltr")} /></div>
            : edit?.kind === "trading" && <div><label className={label} htmlFor="o-il">{tx("Import licence", "رخصة الاستيراد")}</label><input id="o-il" value={f.importLicence} onChange={(e) => setF({ ...f, importLicence: e.target.value })} className={cx(field, "ltr")} /></div>}
          {edit?.kind === "trading" && <div><label className={label} htmlFor="o-cc">{tx("Customs code", "الكود الجمركي")}</label><input id="o-cc" value={f.customsCode} onChange={(e) => setF({ ...f, customsCode: e.target.value })} className={cx(field, "ltr")} /></div>}
          <div><label className={label} htmlFor="o-street">{tx("Street address", "العنوان")}</label><input id="o-street" value={f.street} onChange={(e) => setF({ ...f, street: e.target.value })} className={field} /></div>
          <div><label className={label} htmlFor="o-post">{tx("Postcode", "الرمز البريدي")}</label><input id="o-post" value={f.postCode} onChange={(e) => setF({ ...f, postCode: e.target.value })} className={cx(field, "ltr")} /></div>
          {edit?.kind === "carrier" && <>
            <div><label className={label} htmlFor="o-code">{tx("Carrier code", "رمز الناقل")}</label><input id="o-code" maxLength={4} value={f.carrierCode} onChange={(e) => setF({ ...f, carrierCode: e.target.value.toUpperCase() })} className={cx(field, "ltr font-mono")} /></div>
            <div><label className={label} htmlFor="o-list">{tx("Code list", "قائمة الرموز")}</label>
              <select id="o-list" value={f.carrierProvider} onChange={(e) => setF({ ...f, carrierProvider: e.target.value as "SMDG" | "NMFTA" })} className={field}><option value="SMDG">{tx("SMDG (shipping lines)", "SMDG (الخطوط الملاحية)")}</option><option value="NMFTA">{tx("SCAC, NMFTA (NVOCCs)", "SCAC من NMFTA (الناقلون غير المشغّلين للسفن)")}</option></select></div>
            <div className="sm:col-span-2"><label className={label} htmlFor="o-terms">{tx("Standard terms printed on its bills", "الشروط المعتادة على سندات الشحن الصادرة عنها")}</label><textarea id="o-terms" rows={3} value={f.terms} onChange={(e) => setF({ ...f, terms: e.target.value })} className={field} /></div>
            <ModesField value={f.modes} onChange={(modes) => setF({ ...f, modes })} />
          </>}
        </div>
        <p className="mt-3 text-[12.5px] text-muted">{tx("For fixing a mistake or a renewed number. The change is recorded in the audit log.", "لتصحيح خطأ أو رقم مجدّد، ويُسجَّل التغيير في سجل التدقيق.")}</p>
      </Modal>
      <Modal open={adding} onClose={() => setAdding(false)} title={tx("Add a carrier or agent", "أضيفوا ناقلاً أو وكيلاً")}
        footer={<><button onClick={() => setAdding(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!n.en.trim() || !emailOk(n.email)} onClick={() => { addOrg(me.actor, { kind: "carrier", name: { en: n.en, ar: n.ar }, email: n.email.trim(), country: n.country, city: n.city || undefined, modes: n.modes }); setAdding(false); }} className={btn.primary}>{tx("Add", "إضافة")}</button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="n-en">{tx("Name in English", "الاسم بالإنجليزية")}</label><input id="n-en" value={n.en} onChange={(e) => setN({ ...n, en: e.target.value })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="n-ar">{tx("Name in Arabic", "الاسم بالعربية")}</label><input id="n-ar" dir="rtl" value={n.ar} onChange={(e) => setN({ ...n, ar: e.target.value })} className={field} /></div>
          <div className="sm:col-span-2"><label className={label} htmlFor="n-email">{tx("E-mail for delivery orders", "البريد الإلكتروني لأذونات التسليم")}</label><input id="n-email" type="email" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="n-country">{tx("Country", "الدولة")}</label>
            <select id="n-country" value={n.country} onChange={(e) => setN({ ...n, country: e.target.value })} className={field}>{countriesBy(L).map(([c, x]) => <option key={c} value={c}>{L(x)}</option>)}</select></div>
          <div><label className={label} htmlFor="n-city">{tx("City", "المدينة")}</label><input id="n-city" value={n.city} onChange={(e) => setN({ ...n, city: e.target.value })} className={field} /></div>
          <ModesField value={n.modes} onChange={(modes) => setN({ ...n, modes })} />
        </div>
      </Modal>
      <Modal open={addingBank} onClose={() => setAddingBank(false)} title={tx("Add a bank", "أضيفوا بنكاً")}
        footer={<><button onClick={() => setAddingBank(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!n.en.trim() || !emailOk(n.email)} onClick={() => { const k = isHome(n.country) ? kwBank(n.en) : undefined; addOrg(me.actor, { kind: "bank", name: k ? { ...k.name } : { en: n.en, ar: n.ar }, email: n.email.trim(), country: n.country, city: n.city || undefined }); setAddingBank(false); }} className={btn.primary}>{tx("Add", "إضافة")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{tx("Once its onboarding is done. Its account opens with the first person you add.", "بعد إتمام اعتماده. يُفتح حسابه مع أول شخص تضيفونه.")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="k-country">{tx("Country", "الدولة")}</label>
            <select id="k-country" value={n.country} onChange={(e) => setN({ ...n, country: e.target.value, en: isHome(e.target.value) ? banksHere()[0].id : "", ar: "" })} className={field}>{countriesBy(L).map(([c, x]) => <option key={c} value={c}>{L(x)}</option>)}</select></div>
          {isHome(n.country)
            ? <div><label className={label} htmlFor="k-bank">{tx("Bank", "البنك")}</label>
              <select id="k-bank" value={n.en} onChange={(e) => setN({ ...n, en: e.target.value })} className={field}>{banksHere().map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}</select></div>
            : <>
              <div><label className={label} htmlFor="k-en">{tx("Name in English", "الاسم بالإنجليزية")}</label><input id="k-en" value={n.en} onChange={(e) => setN({ ...n, en: e.target.value })} className={cx(field, "ltr")} /></div>
              <div><label className={label} htmlFor="k-ar">{tx("Name in Arabic", "الاسم بالعربية")}</label><input id="k-ar" dir="rtl" value={n.ar} onChange={(e) => setN({ ...n, ar: e.target.value })} className={field} /></div>
            </>}
          <div className="sm:col-span-2"><label className={label} htmlFor="k-email">{tx("Trade finance e-mail", "بريد تمويل التجارة")}</label><input id="k-email" type="email" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} className={cx(field, "ltr")} /></div>
        </div>
      </Modal>
      <Modal open={!!body} onClose={() => setBody(null)} title={tx("Add a government agency", "أضيفوا جهة حكومية")}
        footer={<><button onClick={() => setBody(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!body || !emailOk(body.email)} onClick={() => { if (body) addOrg(me.actor, { kind: "agency", body: body.id, email: body.email.trim() }); setBody(null); }} className={btn.primary}>{tx("Add", "إضافة")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{agenciesAct() ? tx("It sees the files whose goods the tariff names it for, and records its decisions with its own reference. Add its head next.", "ترى الملفات التي يحددها لها التعريف الجمركي، وتسجّل قراراتها بمرجعها. أضيفوا رئيسها بعد ذلك.")
          : tx("It sees the files whose goods the tariff names it for, and the decisions the brokers record from its notices. Add its head next.", "ترى الملفات التي يحددها لها التعريف الجمركي، والقرارات التي يسجّلها المخلّصون من إشعاراتها. أضيفوا رئيسها بعد ذلك.")}</p>
        {body && <div className="grid gap-3">
          <div><label className={label} htmlFor="b-body">{tx("Agency", "الجهة")}</label>
            <select id="b-body" value={body.id} onChange={(e) => setBody({ ...body, id: e.target.value })} className={field}>{offBodies.map((x) => <option key={x.id} value={x.id}>{L(bodyName(x.id))}</option>)}</select></div>
          <div><label className={label} htmlFor="b-email">{tx("Its contact e-mail", "بريد التواصل لديها")}</label><input id="b-email" type="email" value={body.email} onChange={(e) => setBody({ ...body, email: e.target.value })} className={cx(field, "ltr")} /></div>
        </div>}
      </Modal>
      <Modal open={!!at} onClose={() => setAt(null)} title={tx(`Add a person at ${at ? L(at.short) : ""}`, `أضيفوا شخصاً في ${at ? L(at.short) : ""}`)}
        footer={<><button onClick={() => setAt(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!m.name.trim() || !emailOk(m.email)} onClick={() => { if (at) addPersonAt(me.actor, at.id, { name: m.name, email: m.email.trim(), title: m.title || undefined, post: at.kind === "customs" && m.post ? m.post : undefined }); setAt(null); }} className={btn.primary}>{tx("Add and invite", "أضيفوا وادعوا")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{tx("They get an invitation by e-mail to set their password, and add their own colleagues from then on.", "تصلهم دعوة بالبريد الإلكتروني لتعيين كلمة المرور، ويضيفون زملاءهم بأنفسهم بعد ذلك.")}{(at?.kind === "bank" || at?.kind === "carrier") && (!at.member || at.verified !== "verified") ? tx(` This opens ${owns(at.short.en)} account on Sila.`, ` ويُفتح بذلك حساب ${at.short.ar} في صلة.`) : ""}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="m-name">{tx("Full name", "الاسم الكامل")}</label><input id="m-name" value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} className={field} /></div>
          <div><label className={label} htmlFor="m-email">{tx("Work e-mail", "بريد العمل")}</label><input id="m-email" type="email" value={m.email} onChange={(e) => setM({ ...m, email: e.target.value })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="m-title">{tx("Title", "المسمى")}</label><input id="m-title" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} className={field} /></div>
          {at?.kind === "customs" && <div><label className={label} htmlFor="m-post">{tx("Customs post", "المركز الجمركي")}</label>
            <select id="m-post" value={m.post} onChange={(e) => setM({ ...m, post: e.target.value })} className={field}>
              {Object.entries(POSTS).map(([k, x]) => <option key={k} value={k}>{L(x.name)}</option>)}<option value="">{tx("Pre-arrival desk, all posts", "مكتب ما قبل الوصول، كل المراكز")}</option>
            </select></div>}
        </div>
      </Modal>
      <Modal open={!!suspend} onClose={() => setSuspend(null)} title={tx(`Suspend ${suspend ? L(suspend.short) : ""}?`, `تعليق ${suspend ? L(suspend.short) : ""}؟`)}
        footer={<><button onClick={() => setSuspend(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!why.trim()} onClick={() => { if (suspend) suspendOrg(me.actor, suspend.id, why); setSuspend(null); }} className={btn.danger}>{tx("Suspend", "تعليق")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{tx("Its people can't act in Sila until you reinstate it. The company sees the reason.", "لا يستطيع موظفوها العمل في صلة حتى تعيدوا تفعيلها، وترى الشركة السبب.")}</p>
        <label className={label} htmlFor="o-why">{tx("Reason", "السبب")}</label>
        <input id="o-why" value={why} onChange={(e) => setWhy(e.target.value)} className={field} placeholder={tx("e.g. Commercial registration expired", "مثال: انتهى السجل التجاري")} />
      </Modal>
      <Modal open={!!crew} onClose={() => setCrew(null)} title={tx(`People at ${crew ? L(crew.short) : ""}`, `الأشخاص في ${crew ? L(crew.short) : ""}`)}
        footer={<button onClick={() => setCrew(null)} className={btn.secondary}>{tx("Close", "إغلاق")}</button>}>
        <ul className="divide-y divide-line text-[13px]">
          {crew && Object.values(st.people).filter((p) => p.org === crew.id && !p.left).map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0"><div className="font-medium">{L(p.name)}</div><div className="text-muted">{L(p.role)}{p.post && POSTS[p.post] ? ` · ${L(POSTS[p.post].name)}` : ""}</div><div className="ltr text-start text-[12px] text-faint">{p.email}</div></div>
              {canRemovePersonAt(st, me.actor, crew.id, p.id) && (leaving === p.id
                ? <span className="flex shrink-0 gap-3"><button onClick={() => setLeaving("")} className="font-medium text-muted">{tx("Keep", "إبقاء")}</button><button onClick={() => { removePersonAt(me.actor, crew.id, p.id); setLeaving(""); }} className="font-medium text-bad">{tx("Remove access", "إلغاء الصلاحية")}</button></span>
                : <button onClick={() => setLeaving(p.id)} className="shrink-0 font-medium text-muted hover:text-bad">{tx("Remove", "إزالة")}</button>)}
              {erasing?.id !== p.id && <button onClick={() => setErasing({ id: p.id, why: "" })} className="shrink-0 font-medium text-muted hover:text-bad">{tx("Delete account", "حذف الحساب")}</button>}
            </li>
          ))}
          {crew && erasing && st.people[erasing.id]?.org === crew.id && (
            <li className="space-y-2 py-3">
              <label className={label} htmlFor="p-erase">{tx(`Why ${L(st.people[erasing.id].name)}'s account is deleted`, `سبب حذف حساب ${L(st.people[erasing.id].name)}`)}</label>
              <input id="p-erase" value={erasing.why} onChange={(e) => setErasing({ ...erasing, why: e.target.value, problem: undefined })} className={field} placeholder={tx("e.g. Asked by e-mail on 27 October", "مثال: طلب ذلك بالبريد في 27 أكتوبر")} />
              {erasing.problem && <p role="alert" className="text-[12.5px] text-bad">{erasing.problem}</p>}
              <p className="text-[12px] text-muted">{tx("Every seat the account holds ends, and its sign-in and e-mail address are deleted. The name stays on the files' records.", "تنتهي كل صلاحيات الحساب ويُحذف دخوله وبريده الإلكتروني، ويبقى الاسم على سجلات الملفات.")}</p>
              <span className="flex gap-3"><button onClick={() => setErasing(null)} className="font-medium text-muted">{tx("Keep", "إبقاء")}</button><button disabled={!erasing.why.trim()} onClick={() => void erase()} className="font-medium text-bad disabled:opacity-50">{tx("Delete the account", "احذفوا الحساب")}</button></span>
            </li>
          )}
        </ul>
      </Modal>
      <Modal open={!!remove} onClose={() => setRemove(null)} title={tx(`Remove ${remove ? L(remove.short) : ""} from Sila?`, `إزالة ${remove ? L(remove.short) : ""} من صلة؟`)}
        footer={<><button onClick={() => setRemove(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!why.trim()} onClick={() => { if (remove) removeOrg(me.actor, remove.id, why); setRemove(null); }} className={btn.danger}>{tx("Remove", "إزالة")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{tx("It goes from every list. Its people's access and its links end, and its own files are cancelled. Everyone on them is told. Its e-mail can register again.", "تختفي من كل القوائم، وتنتهي صلاحيات موظفيها وروابطها، وتُلغى ملفاتها ويُبلَّغ كل من عليها. ويمكن لبريدها التسجيل من جديد.")}</p>
        <label className={label} htmlFor="o-rm">{tx("Reason", "السبب")}</label>
        <input id="o-rm" value={why} onChange={(e) => setWhy(e.target.value)} className={field} placeholder={tx("e.g. Registered by mistake", "مثال: سُجّلت بالخطأ")} />
      </Modal>
    </>
  );
}

/** The modes of transport a carrier or agent serves: files of other modes don't offer it. None ticked: any. */
function ModesField({ value, onChange }: { value: Mode[]; onChange: (v: Mode[]) => void }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <fieldset className="sm:col-span-2">
      <legend className={label}>{tx("Modes of transport it serves", "وسائط النقل التي يخدمها")}</legend>
      <div className="flex flex-wrap gap-4">
        {MODES.map((m) => (
          <label key={m} className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={value.includes(m)} onChange={(e) => onChange(e.target.checked ? [...value, m] : value.filter((x) => x !== m))} />
            {L(MODE[m])}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
