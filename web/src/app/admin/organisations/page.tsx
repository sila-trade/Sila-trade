"use client";
import { useState } from "react";
import { Badge, btn, Card, cx, field, label, Modal, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { OrgLine, useTx } from "@/components/sila/bits";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { editOrg, suspendOrg } from "@/lib/sila/store";
import type { Org, OrgKind } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { partiesOf } from "@/lib/sila/engine";

/** Every organisation on Sila: trading companies, brokerages, customs and the operator. */
export default function Organisations() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<OrgKind | "all">("all");
  const [edit, setEdit] = useState<Org | null>(null);
  const [suspend, setSuspend] = useState<Org | null>(null);
  const [f, setF] = useState({ name: "", email: "", cr: "", importLicence: "", brokerLicence: "" });
  const [why, setWhy] = useState("");
  if (!me) return null;
  const st = me.st;
  const orgs = Object.values(st.orgs);
  const list = orgs.filter((o) => tab === "all" || o.kind === tab);
  const kind = (k: OrgKind) => ({ trading: tx("Trading company", "شركة تجارية"), broker: tx("Customs broker", "مخلّص جمركي"), customs: tx("Customs", "الجمارك"), agency: tx("Government agency", "جهة حكومية"), operator: tx("Operator", "المشغّل"), carrier: tx("Carrier or shipping agent", "ناقل أو وكيل ملاحي"), bank: tx("Bank", "بنك") })[k];
  const files = (id: string) => st.shipments.filter((s) => s.line === id || partiesOf(s).includes(id)).length;
  return (
    <>
      <PageHeader title={tx("All organisations", "كل الجهات")}
        sub={tx("One account per organisation.", "حساب واحد لكل جهة.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[
        { value: "all", label: tx("All", "الكل"), count: orgs.length },
        { value: "trading", label: tx("Trading", "تجارية"), count: orgs.filter((o) => o.kind === "trading").length },
        { value: "broker", label: tx("Brokers", "مخلّصون"), count: orgs.filter((o) => o.kind === "broker").length },
        { value: "customs", label: tx("Customs", "الجمارك"), count: orgs.filter((o) => o.kind === "customs").length },
        { value: "agency", label: tx("Agencies", "الجهات الرقابية"), count: orgs.filter((o) => o.kind === "agency").length },
      ]} /></div>
      <Card className="overflow-hidden">
        {/* on a phone, each organisation in two lines; only what isn't in order carries a badge */}
        <ul className="divide-y divide-line text-[12.5px] md:hidden">
          {list.map((o) => (
            <li key={o.id} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <OrgLine org={o} className="min-w-0 font-medium" />
                <span className="flex shrink-0 flex-wrap justify-end gap-1">{o.suspended ? <Badge tone="bad">{tx("Suspended", "معلّق")}</Badge> : o.verified !== "verified" && <Badge tone={o.verified === "pending" ? "warn" : "neutral"}>{o.verified === "pending" ? tx("Pending", "قيد المراجعة") : tx("Not verified", "غير موثّقة")}</Badge>}</span>
              </div>
              <div className="mt-0.5 text-muted">{kind(o.kind)}{o.profile ? ` · ${L(PROFILE[o.profile])}` : ""} · {tx(`${files(o.id)} files`, `${files(o.id)} ملفات`)}{!o.member ? tx(" · request link only", " · رابط طلب فقط") : ""}</div>
              {o.suspended && <div className="text-muted">{o.suspended.reason}</div>}
              {o.kind !== "operator" && o.kind !== "customs" && <div className="mt-1 flex gap-4">
                <button onClick={() => { setF({ name: o.name.en, email: o.email, cr: o.ids.cr ?? "", importLicence: o.ids.importLicence ?? "", brokerLicence: o.ids.brokerLicence ?? "" }); setEdit(o); }} className="font-medium text-fg hover:text-accent-text">{tx("Edit", "تعديل")}</button>
                {o.suspended
                  ? <button onClick={() => suspendOrg(me.actor, o.id, null)} className="font-medium text-ok">{tx("Reinstate", "إعادة التفعيل")}</button>
                  : <button onClick={() => { setWhy(""); setSuspend(o); }} className="font-medium text-muted hover:text-bad">{tx("Suspend", "تعليق")}</button>}
              </div>}
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line"><tr><Th>{tx("Organisation", "الجهة")}</Th><Th>{tx("Type", "النوع")}</Th><Th>{tx("Country", "الدولة")}</Th><Th>{tx("Identifiers", "المعرّفات")}</Th><Th>{tx("Files", "الملفات")}</Th><Th>{tx("Status", "الحالة")}</Th><Th /></tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-surface-2">
                  <Td><OrgLine org={o} className="font-medium" /><div className="ltr text-start text-[12px] text-faint">{o.email}</div></Td>
                  <Td className="text-[12.5px] text-muted">{kind(o.kind)}{o.profile ? ` · ${L(PROFILE[o.profile])}` : ""}</Td>
                  <Td className="text-[12.5px]">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}</Td>
                  <Td className="ltr text-start font-mono text-[12px] text-muted">{[o.ids.cr, o.ids.importLicence, o.ids.brokerLicence, o.ids.chamber].filter(Boolean).join(" · ") || "—"}</Td>
                  <Td className="tabular-nums">{files(o.id)}</Td>
                  <Td><div className="flex flex-wrap gap-1.5"><Badge tone={o.verified === "verified" ? "ok" : o.verified === "pending" ? "warn" : "neutral"}>{o.verified === "verified" ? tx("Verified", "موثّقة") : o.verified === "pending" ? tx("Pending", "قيد المراجعة") : tx("Not verified", "غير موثّقة")}</Badge>{!o.member && <Badge tone="neutral">{tx("Request link only", "رابط طلب فقط")}</Badge>}{o.suspended && <Badge tone="bad">{tx("Suspended", "معلّق")}</Badge>}</div>{o.suspended && <div className="mt-1 text-[12px] text-muted">{o.suspended.reason}</div>}</Td>
                  <Td className="whitespace-nowrap text-[12.5px]">{o.kind !== "operator" && o.kind !== "customs" && <div className="flex gap-3">
                    <button onClick={() => { setF({ name: o.name.en, email: o.email, cr: o.ids.cr ?? "", importLicence: o.ids.importLicence ?? "", brokerLicence: o.ids.brokerLicence ?? "" }); setEdit(o); }} className="font-medium text-fg hover:text-accent-text">{tx("Edit", "تعديل")}</button>
                    {o.suspended
                      ? <button onClick={() => suspendOrg(me.actor, o.id, null)} className="font-medium text-ok">{tx("Reinstate", "إعادة التفعيل")}</button>
                      : <button onClick={() => { setWhy(""); setSuspend(o); }} className="font-medium text-muted hover:text-bad">{tx("Suspend", "تعليق")}</button>}
                  </div>}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={tx(`Edit ${edit ? L(edit.short) : ""}`, `تعديل ${edit ? L(edit.short) : ""}`)}
        footer={<><button onClick={() => setEdit(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!f.name.trim()} onClick={() => { if (edit) editOrg(me.actor, edit.id, f); setEdit(null); }} className={btn.primary}>{tx("Save", "حفظ")}</button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={label} htmlFor="o-name">{tx("Legal name", "الاسم القانوني")}</label><input id="o-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></div>
          <div className="sm:col-span-2"><label className={label} htmlFor="o-email">{tx("Contact e-mail", "بريد التواصل")}</label><input id="o-email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="o-cr">{tx("Commercial registration", "السجل التجاري")}</label><input id="o-cr" value={f.cr} onChange={(e) => setF({ ...f, cr: e.target.value })} className={cx(field, "ltr")} /></div>
          {edit?.kind === "broker"
            ? <div><label className={label} htmlFor="o-bl">{tx("Broker licence", "رخصة التخليص")}</label><input id="o-bl" value={f.brokerLicence} onChange={(e) => setF({ ...f, brokerLicence: e.target.value })} className={cx(field, "ltr")} /></div>
            : <div><label className={label} htmlFor="o-il">{tx("Import licence", "رخصة الاستيراد")}</label><input id="o-il" value={f.importLicence} onChange={(e) => setF({ ...f, importLicence: e.target.value })} className={cx(field, "ltr")} /></div>}
        </div>
        <p className="mt-3 text-[12.5px] text-muted">{tx("For fixing a mistake or a renewed number. The change is recorded in the audit log.", "لتصحيح خطأ أو رقم مجدّد، ويُسجَّل التغيير في سجل التدقيق.")}</p>
      </Modal>
      <Modal open={!!suspend} onClose={() => setSuspend(null)} title={tx(`Suspend ${suspend ? L(suspend.short) : ""}?`, `تعليق ${suspend ? L(suspend.short) : ""}؟`)}
        footer={<><button onClick={() => setSuspend(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!why.trim()} onClick={() => { if (suspend) suspendOrg(me.actor, suspend.id, why); setSuspend(null); }} className={btn.danger}>{tx("Suspend", "تعليق")}</button></>}>
        <p className="mb-3 text-[13px] text-muted">{tx("Its people can't act in Sila until you reinstate it. The company sees the reason.", "لا يستطيع موظفوها العمل في صلة حتى تعيد تفعيلها، وترى الشركة السبب.")}</p>
        <label className={label} htmlFor="o-why">{tx("Reason", "السبب")}</label>
        <input id="o-why" value={why} onChange={(e) => setWhy(e.target.value)} className={field} placeholder={tx("e.g. Commercial registration expired", "مثال: انتهى السجل التجاري")} />
      </Modal>
    </>
  );
}
