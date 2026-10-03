"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CheckCheck, Eye, FileText } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { AGENCY, agencyItems, agencyLines, BOOKING, PLACES, sidesFor } from "@/lib/sila/agency";
import { POSTS } from "@/lib/sila/catalog";
import { isOpen, stage } from "@/lib/sila/engine";
import { KYB_STATUS, kybStatus, kybTone } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import { bookAgency, markAgencyChecked } from "@/lib/sila/store";
import { agencyName, lineOf } from "@/lib/sila/tariff";
import type { Bi } from "@/lib/i18n";
import type { ChecklistItem, Org, Shipment, State } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label } from "../ui";
import { ItemBadge, OrgLine, rel, useTx } from "./bits";

/** Before the declaration: what an agency can still act on ahead of arrival. */
export const isOpenForAgency = (s: Shipment) => ["collecting", "problems", "ready"].includes(stage(s));

/** Where the agency checks the goods: the arrival post's inspection yard, or the importer's warehouse. */
export const placesFor = (s: Shipment): Bi[] => [
  { en: `Inspection yard, ${POSTS[s.post].name.en}`, ar: `ساحة المعاينة، ${POSTS[s.post].name.ar}` },
  PLACES[1],
];

/** How many of the certificates the agency looks at are in. */
export function certCount(s: Shipment, o: Org) {
  const { certificates } = agencyItems(s, o);
  return { done: certificates.filter((i) => !isOpen(i)).length, total: certificates.length };
}

/** A file as a row in the agency's lists: what it is, from whom, its certificates, the booking, and when it lands. */
export function AgencyRow({ s, st }: { s: Shipment; st: State }) {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const side = s.agencies?.[me.org.id];
  const certs = certCount(s, me.org);
  const exp = st.orgs[s.exporter];
  const status = kybStatus(exp);
  const open = isOpenForAgency(s);
  return (
    <Link href={`/agency/file/?id=${s.id}`} className="@container block hover:bg-surface-2">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-5 py-3.5 @2xl:grid-cols-[minmax(0,1fr)_10rem_9rem_6.5rem]">
        <div className="col-span-2 min-w-0 @2xl:col-span-1">
          <div className="flex min-w-0 items-center gap-2"><span className="ltr shrink-0 font-mono text-[12px] text-faint">{s.id}</span><span className="truncate text-[13.5px] font-semibold">{L(s.goods)}</span></div>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-[12px] text-muted"><Flag cc={exp?.country ?? s.origin.country} /><span className="truncate">{L(exp?.short ?? { en: "", ar: "" })}</span><span className="text-faint">·</span><span className="truncate">{L(POSTS[s.post].name)}</span></div>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px] text-muted"><OrgLine org={st.orgs[s.importer]} /></div>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 text-[12px]">
          <span className={cx("font-medium", certs.done === certs.total ? "text-ok" : "text-fg")}>{tx(`Certificates ${certs.done} of ${certs.total}`, `الشهادات ${certs.done} من ${certs.total}`)}</span>
          <Badge tone={kybTone(status)}>{tx("Exporter", "المصدّر")}: {L(KYB_STATUS[status])}</Badge>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-0.5 text-[12px]">
          {side?.booked ? <span className="font-medium">{L(BOOKING[side.booked.kind])} · {fmtDate(side.booked.on, lang)}</span> : open && <span className="text-faint">{tx("Not booked", "لم يُحجز")}</span>}
          {side?.checked ? <span className="text-ok">{tx("Certificates checked", "رُوجعت الشهادات")}</span> : open && <span className="text-faint">{tx("Not checked", "لم تُراجع")}</span>}
        </div>
        <div className="col-span-2 text-[12.5px] @2xl:col-span-1 @2xl:text-end"><span className="font-medium">{fmtDate(s.eta, lang)}</span> <span className="text-[12px] text-muted @2xl:block">{rel(s.eta, lang)}</span></div>
      </div>
    </Link>
  );
}

/** One checklist item in the agency's view: what it is, who owes it, where it stands, and the document. */
function ItemLine({ it, s, me, onView }: { it: ChecklistItem; s: Shipment; me: Me; onView: (id: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <div className="text-[13.5px] font-medium">{L(it.label)}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
          <OrgLine org={me.st.orgs[it.owner]} />
          {doc ? <span>· <span className="ltr font-mono">{doc.number}</span>{doc.issuingBody ? ` · ${L(doc.issuingBody)}` : ""}</span> : <span>· {tx("due", "الموعد")} {fmtDate(it.dueAt, lang)}</span>}
          {it.progress && isOpen(it) && <span className="text-sea-600">· {tx(`applied ${fmtDate(it.progress.appliedAt, "en")}`, `قُدّم ${fmtDate(it.progress.appliedAt, "ar")}`)}{it.progress.ref ? ` · ${it.progress.ref}` : ""}</span>}
        </div>
      </div>
      <ItemBadge it={it} />
      {doc && <button onClick={() => onView(doc.id)} className={cx(btn.ghost, "px-2.5 py-1.5 text-[12.5px]")}><Eye className="size-4" />{tx("View", "عرض")}</button>}
    </li>
  );
}

/** What the agency approves on this file, and the certificates it looks at before arrival. */
export function AgencyItems({ s, me, onView }: { s: Shipment; me: Me; onView: (id: string) => void }) {
  const tx = useTx();
  const { approvals, certificates } = agencyItems(s, me.org);
  return (
    <Card>
      <CardHeader title={tx("Certificates", "الشهادات")} count={certificates.length} />
      {certificates.length ? <ul className="divide-y divide-line">{certificates.map((it) => <ItemLine key={it.key} it={it} s={s} me={me} onView={onView} />)}</ul>
        : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("No certificates on the checklist yet.", "لا شهادات في القائمة بعد.")}</p>}
      {approvals.length > 0 && <>
        <div className="border-t border-line px-5 pb-1 pt-3.5 text-[13px] font-semibold">{tx("Your release", "إفراجكم")}</div>
        <ul className="divide-y divide-line">{approvals.map((it) => <ItemLine key={it.key} it={it} s={s} me={me} onView={onView} />)}</ul>
      </>}
    </Card>
  );
}

/** Before arrival: the certificates checked (signed), and the sampling or inspection booked, which the importer and broker see. */
export function AgencyReview({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const side = s.agencies?.[me.org.id];
  const kind = AGENCY[me.org.id]?.kind ?? "inspection";
  const places = placesFor(s);
  const [sign, setSign] = useState(false);
  const [editing, setEditing] = useState(false);
  const [day, setDay] = useState(() => (side?.booked?.on ?? s.eta).slice(0, 10));
  const [place, setPlace] = useState(() => Math.max(0, places.findIndex((p) => p.en === side?.booked?.place.en)));
  const before = isOpenForAgency(s);
  const certs = certCount(s, me.org);
  const book = () => { bookAgency(me.actor, s.id, new Date(`${day}T09:00:00+03:00`).toISOString(), places[place]); setEditing(false); };
  return (
    <Card>
      <CardHeader title={tx("Before arrival", "قبل الوصول")} action={<Badge tone={side?.checked ? "ok" : "neutral"}>{side?.checked ? tx("Checked", "رُوجع") : before ? tx("Not checked yet", "لم يُراجع بعد") : tx("Arrived", "وصل")}</Badge>} />
      <div className="space-y-4 px-5 py-4 text-[12.5px]">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold"><CalendarCheck className="size-4 text-sea-600" />{L(BOOKING[kind])}</div>
          {side?.booked && !editing ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
              <span><span className="font-medium">{fmtDate(side.booked.on, lang)}</span> · {L(side.booked.place)}<span className="block text-[12px] text-muted">{L(me.st.people[side.booked.by]?.name ?? { en: "", ar: "" })} · {tx("the importer and broker see it", "يراه المستورد والمخلّص")}</span></span>
              {before && <button onClick={() => setEditing(true)} className={cx(btn.ghost, "px-2.5 py-1.5 text-[12.5px]")}>{tx("Change", "تغيير")}</button>}
            </div>
          ) : before ? (
            <div className="flex flex-wrap items-end gap-2">
              <div><label htmlFor="ag-day" className={label}>{tx("Day", "اليوم")}</label><input id="ag-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} className={cx(field, "w-auto py-2")} /></div>
              <div className="min-w-0 flex-1"><label htmlFor="ag-place" className={label}>{tx("Where", "المكان")}</label>
                <select id="ag-place" value={place} onChange={(e) => setPlace(Number(e.target.value))} className={cx(field, "py-2")}>{places.map((p, i) => <option key={i} value={i}>{L(p)}</option>)}</select></div>
              <button disabled={!day} onClick={book} className={btn.primary}>{side?.booked ? tx("Move", "نقل الموعد") : tx("Book", "احجز")}</button>
              {side?.booked && <button onClick={() => setEditing(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>}
            </div>
          ) : <p className="text-muted">{tx("Not booked.", "لم يُحجز.")}</p>}
        </div>
        <div className="border-t border-line pt-4">
          {side?.checked ? (
            <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{tx("Certificates checked", "رُوجعت الشهادات")} · {L(me.st.people[side.checked.by]?.name ?? { en: "", ar: "" })} · {fmtDate(side.checked.at, lang, true)}</p>
          ) : before ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <button disabled={certs.done < certs.total} onClick={() => setSign(true)} className={cx(btn.secondary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark certificates checked", "علّم الشهادات كمراجَعة")}</button>
              {certs.done < certs.total && <span className="text-muted">{tx(`Waiting for ${certs.total - certs.done} of ${certs.total} certificates`, `بانتظار ${certs.total - certs.done} من ${certs.total} شهادات`)}</span>}
            </div>
          ) : <p className="text-muted">{tx("Declared in MicroClear.", "قُدّم البيان في مايكروكلير.")}</p>}
        </div>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" title={tx(`Certificates checked on ${s.id}`, `مراجعة الشهادات للملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Goods", "البضائع"), value: L(s.goods) }, { label: tx("Agency", "الجهة"), value: L(me.org.name) }, { label: tx("Meaning", "المعنى"), value: tx("Certificates checked before arrival. Not a release.", "رُوجعت الشهادات قبل الوصول. ليس إفراجاً.") }]}
        confirmLabel={tx("Sign", "توقيع")} onSigned={() => markAgencyChecked(me.actor, s.id)} />
    </Card>
  );
}

/** The goods lines that need the agency, as Kuwait's tariff names them. */
export function AgencyGoods({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const lines = agencyLines(me.st, s, me.org);
  return (
    <Card>
      <CardHeader title={tx("Goods for your release", "البضائع الخاضعة لإفراجكم")} count={lines.length} />
      {lines.length ? (
        <ul className="divide-y divide-line">
          {lines.map((l, i) => {
            const kw = lineOf(l.hs);
            return (
              <li key={i} className="px-5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><span className="text-[13.5px] font-medium">{L(l.desc)}</span><span className="ltr font-mono text-[12px] text-muted">{l.hs}</span></div>
                <div className="mt-0.5 text-[12px] text-muted"><Flag cc={l.origin ?? s.origin.country} /> {l.qty.toLocaleString("en")} {l.unit} · {l.grossKg.toLocaleString("en")} kg{kw ? ` · ${kw.agencies.map((a) => L(agencyName(a))).join(tx(", ", "، "))}` : ""}</div>
              </li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the supplier's invoice.", "بانتظار فاتورة المورد.")}</p>}
    </Card>
  );
}

/** The agency's views of the file, which the trader sees too. */
export function AgencyViews({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const views = s.agencies?.[me.org.id]?.views ?? [];
  return (
    <Card>
      <CardHeader title={tx("Access log", "سجل الاطلاع")} count={views.length} sub={tx("Visible to the trader", "يراه التاجر")} action={<FileText className="size-4 text-faint" />} />
      <ul className="divide-y divide-line text-[12.5px]">
        {[...views].reverse().slice(0, 12).map((v, i) => <li key={i} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(me.st.people[v.by]?.name ?? { en: "", ar: "" })}</span><span className="text-faint">{fmtDate(v.at, lang, true)}</span></li>)}
      </ul>
    </Card>
  );
}

/** On an approval, for the importer and the broker: what the agency did ahead of arrival. */
export function AgencyNote({ s, st, it, className }: { s: Shipment; st: State; it: ChecklistItem; className?: string }) {
  const tx = useTx();
  const sides = sidesFor(st, s, it);
  if (!sides.length) return null;
  return (
    <>
      {sides.map(({ o, side }) => (
        <div key={o.id} className={cx("mt-1 text-[12px] font-medium text-sea-600", className)}>
          {[side.checked && tx(`${o.short.en} checked the certificates`, `راجعت ${o.short.ar} الشهادات`),
            side.booked && tx(`${BOOKING[side.booked.kind].en} booked for ${fmtDate(side.booked.on, "en")}, ${side.booked.place.en}`, `${BOOKING[side.booked.kind].ar} محجوز في ${fmtDate(side.booked.on, "ar")}، ${side.booked.place.ar}`)]
            .filter(Boolean).join(" · ")}
        </div>
      ))}
    </>
  );
}
