"use client";
import { agenciesOn } from "@/lib/sila/env";
import Link from "next/link";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { MODE_ICON, OrgLine, useTx } from "@/components/sila/bits";
import { invitationsOf, requestsOf, shipmentsAskedOf } from "@/components/sila/appoint";
import { btn, Card, CardHeader, cx, Empty, field, label, Modal, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { COUNTRY, MODE, POSTS } from "@/lib/sila/catalog";
import { approvalsOf, lineOf, lineName } from "@/lib/sila/tariff";
import { dotted, useTariff } from "@/components/sila/tariff-codes";
import type { Asked } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { acceptAppointment, acceptShipment, declineAppointment, declineShipment } from "@/lib/sila/store";
import { owns, termsIn } from "@/lib/i18n";

/**
 * What waits for the brokerage's answer: the shipments its clients asked it to take on, and the appointments importers
 * signed, each with the shipments it was signed for. Accepted, the shipment (or the client and its shipments) is on the
 * desk; declined, the client chooses another broker. Either way the client is told. Below them, the importers that
 * invited the brokerage and sign its appointment next: there is nothing to answer until they have.
 */
export default function Requests() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  // declining an appointment (its importer) or one shipment (its file)
  const [declining, setDeclining] = useState<{ importer: string; file?: string } | null>(null);
  const [reason, setReason] = useState("");
  const [answered, setAnswered] = useState<{ importer: string; file?: string; yes: boolean } | null>(null);
  // a shipment's brief, opened before answering it (under an appointment, the answer is the appointment's)
  const [brief, setBrief] = useState<{ x: Asked; appointment?: boolean } | null>(null);
  const [q, setQ] = useState("");
  const shipments = me ? shipmentsAskedOf(me.st, me.org.id) : [];
  // (a shipment found by its file number, its goods, or its client's or supplier's name)
  const called = (id: string) => [me?.st.orgs[id]?.name.en, me?.st.orgs[id]?.name.ar];
  const asked = shipments.filter((x) => found(q, x.id, x.goods.en, x.goods.ar, ...called(x.importer), ...called(x.exporter)));
  const { shown, top, pager } = usePages(asked, `${shipments.length}|${q}`);
  if (!me) return null;
  const st = me.st;
  const list = requestsOf(st, me.org.id);
  const invites = invitationsOf(st, me.org.id);
  const name = (id: string) => L(st.orgs[id]?.short ?? { en: id, ar: id });
  const accept = async (importer: string) => { await acceptAppointment(me.actor, importer); setAnswered({ importer, yes: true }); };
  const take = async (importer: string, file: string) => { await acceptShipment(me.actor, file); setAnswered({ importer, file, yes: true }); };
  const decline = async () => {
    if (!declining) return;
    if (declining.file) await declineShipment(me.actor, declining.file, reason.trim() || undefined);
    else await declineAppointment(me.actor, declining.importer, reason.trim() || undefined);
    setAnswered({ ...declining, yes: false }); setDeclining(null); setReason("");
  };
  return (
    <>
      <PageHeader title={tx("Requests", "الطلبات")} />
      {answered && (
        <p role="status" className="mb-4 text-[13px] text-muted">
          {answered.file
            ? answered.yes
              ? <>{tx(`You accepted shipment ${answered.file}. `, `قبلتم الشحنة ${answered.file}. `)}<Link href={`/broker/file/?id=${answered.file}`} className="font-medium text-accent-text hover:underline">{tx("Open the file", "افتحوا الملف")}</Link></>
              : tx(`You declined shipment ${answered.file}. ${name(answered.importer)} was told.`, `اعتذرتم عن الشحنة ${answered.file}، وأُبلغت ${name(answered.importer)} بذلك.`)
            : answered.yes
            ? <>{tx(`You accepted ${owns(name(answered.importer))} appointment. `, `قبلتم تفويض ${name(answered.importer)}. `)}<Link href={`/broker/clients/?id=${answered.importer}`} className="font-medium text-accent-text hover:underline">{tx("Open the client", "افتحوا العميل")}</Link></>
            : tx(`You declined ${owns(name(answered.importer))} appointment. They were told.`, `اعتذرتم عن تفويض ${name(answered.importer)}، وأُبلغوا بذلك.`)}
        </p>
      )}
      {shipments.length > 0 && (
        <Card className="mb-4">
          <CardHeader title={tx("Shipments from your clients", "شحنات من عملائكم")} count={shipments.length} />
          <div className="border-b border-line px-5 py-3"><SearchBox value={q} onChange={setQ} placeholder={tx("Search by file, goods or company", "ابحثوا بالملف أو البضاعة أو الشركة")} /></div>
          {asked.length === 0 && <Empty icon="inbox" title={tx("Nothing found", "لم يُعثر على شيء")} />}
          <div ref={top}><ul className="divide-y divide-line">
            {shown.map((x) => {
              const Icon = MODE_ICON[x.mode];
              return (
                <li key={x.id} data-row className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <Icon className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                  <span className="min-w-0 flex-1 basis-60 text-[13px]">
                    <button onClick={() => setBrief({ x })} className="block text-start font-medium text-accent-text hover:underline"><span className="ltr">{x.id}</span> · {L(x.goods)}</button>
                    <span className="block text-[12.5px] text-muted">
                      {name(x.importer)}{x.exporter ? ` · ${tx(`from ${name(x.exporter)}`, `من ${name(x.exporter)}`)}` : ""} · {POSTS[x.post] ? L(POSTS[x.post].name) : x.post}{x.eta ? ` · ${tx("arrives", "تصل")} ${fmtDate(x.eta, lang)}` : ""}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    <button onClick={() => setDeclining({ importer: x.importer, file: x.id })} className={cx(btn.secondary, "px-3 py-1.5")}><X className="size-4" />{tx("Decline", "اعتذروا")}</button>
                    <button onClick={() => void take(x.importer, x.id)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{tx("Accept", "اقبلوا")}</button>
                  </span>
                </li>
              );
            })}
          </ul></div>
          {pager}
        </Card>
      )}
      {list.length === 0 && (invites.length > 0 || shipments.length > 0) ? null : list.length === 0 ? <Card><Empty icon="inbox" title={tx("No requests", "لا طلبات")} sub={tx("A client's shipment or an importer's appointment shows here for your answer.", "تظهر هنا شحنة العميل أو تفويض المستورد لتجيبوا عنه.")} /></Card> : (
        <div className="space-y-4">
          {list.map(({ m, files }) => (
            <Card key={m.id}>
              <CardHeader title={<OrgLine org={st.orgs[m.importer]} />}
                sub={tx(`Asks you to be its customs broker · signed ${fmtDate(m.from, "en")}`, `تطلب أن تكونوا مخلّصها الجمركي · وُقّع ${fmtDate(m.from, "ar")}`)} />
              {files.length === 0 ? <p className="px-5 py-3.5 text-[13px] text-muted">{tx("No shipment yet. Their shipments reach you once you accept.", "لا شحنة بعد، وتصلكم شحناتهم عند قبولكم.")}</p> : (
                <ul className="divide-y divide-line">
                  {files.map((x) => {
                    const Icon = MODE_ICON[x.mode];
                    return (
                      <li key={x.id} className="flex items-start gap-3 px-5 py-3">
                        <Icon className="mt-0.5 size-4 shrink-0 text-faint rtl:-scale-x-100" />
                        <span className="min-w-0 text-[13px]">
                          <button onClick={() => setBrief({ x, appointment: true })} className="block text-start font-medium text-accent-text hover:underline"><span className="ltr">{x.id}</span> · {L(x.goods)}</button>
                          <span className="block text-[12.5px] text-muted">
                            {tx(`from ${name(x.exporter)}`, `من ${name(x.exporter)}`)} · {POSTS[x.post] ? L(POSTS[x.post].name) : x.post}{x.eta ? ` · ${tx("arrives", "تصل")} ${fmtDate(x.eta, lang)}` : ""}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
                <span className="me-auto text-[12.5px] text-muted">{m.shareWithCustoms ? tx("They consent to sending their files to customs before arrival.", "يوافقون على إرسال ملفاتهم إلى الجمارك قبل الوصول.") : tx("Their files aren't sent to customs before arrival.", "لا تُرسل ملفاتهم إلى الجمارك قبل الوصول.")}</span>
                <button onClick={() => setDeclining({ importer: m.importer })} className={cx(btn.secondary, "px-3 py-1.5")}><X className="size-4" />{tx("Decline", "اعتذروا")}</button>
                <button onClick={() => void accept(m.importer)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{tx("Accept", "اقبلوا")}</button>
              </div>
            </Card>
          ))}
        </div>
      )}
      {invites.length > 0 && (
        <Card className={list.length || shipments.length ? "mt-6" : undefined}>
          <CardHeader title={tx("Waiting for the client's signature", "بانتظار توقيع العميل")} count={invites.length} />
          <ul className="divide-y divide-line">
            {invites.map((m) => (
              <li key={m.id} className="px-5 py-3 text-[13px]">
                <OrgLine org={st.orgs[m.importer]} className="font-medium text-fg" />
                <span className="mt-0.5 block text-[12.5px] text-muted">{tx("They invited you as their customs broker and sign your appointment next. You accept or decline it here once they have.", "دعوكم مخلّصاً جمركياً لهم، ويوقّعون تفويضكم تالياً، وتقبلونه أو تعتذرون عنه هنا بعد توقيعهم.")}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Brief x={brief?.x ?? null} appointment={brief?.appointment} onClose={() => setBrief(null)} name={name}
        onDecline={(x) => { setBrief(null); setDeclining(brief?.appointment ? { importer: x.importer } : { importer: x.importer, file: x.id }); }}
        onAccept={(x) => { setBrief(null); void (brief?.appointment ? accept(x.importer) : take(x.importer, x.id)); }} />
      <Modal open={!!declining} onClose={() => { setDeclining(null); setReason(""); }} title={declining?.file ? tx(`Decline shipment ${declining.file}`, `الاعتذار عن الشحنة ${declining.file}`) : declining ? tx(`Decline ${owns(name(declining.importer))} appointment`, `الاعتذار عن تفويض ${name(declining.importer)}`) : ""}
        footer={<><button onClick={() => { setDeclining(null); setReason(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button onClick={() => void decline()} className={btn.primary}>{tx("Decline", "اعتذروا")}</button></>}>
        <p className="text-[13px] text-muted">{declining?.file ? tx("They are told, and choose another broker for it.", "يُبلَّغون بذلك، ويختارون مخلّصاً آخر لها.") : tx("They are told, and choose another broker for their shipments.", "يُبلَّغون بذلك، ويختارون مخلّصاً آخر لشحناتهم.")}</p>
        <label className={cx(label, "mt-4")} htmlFor="decline-why">{tx("Reason (optional)", "السبب (اختياري)")}</label>
        <textarea id="decline-why" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={field} />
      </Modal>
    </>
  );
}

/**
 * A shipment a client asked the brokerage to take on, in brief, to answer it from: who and from where, the route and
 * dates, the delivery terms, the goods by their tariff lines and the approvals they need, the documents and who sends
 * each, and whether customs sees the file before arrival. The documents themselves come once the broker accepts. A
 * shipment that came with a new appointment is answered with the appointment.
 */
function Brief({ x, appointment, onClose, name, onAccept, onDecline }: { x: Asked | null; appointment?: boolean; onClose: () => void; name: (id: string) => string; onAccept: (x: Asked) => void; onDecline: (x: Asked) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  useTariff();
  if (!x) return null;
  const codes = [...new Set((x.lines ?? []).map((l) => l.hs))];
  const approvals = codes.length ? approvalsOf(codes) : undefined;
  const from = x.origin ? [x.origin.place ? L(x.origin.place) : "", COUNTRY[x.origin.from ?? x.origin.country] ? L(COUNTRY[x.origin.from ?? x.origin.country]) : ""].filter(Boolean).join(", ") : "";
  const made = x.origin && x.origin.from && x.origin.from !== x.origin.country && COUNTRY[x.origin.country] ? L(COUNTRY[x.origin.country]) : "";
  const rows: [string, React.ReactNode][] = ([
    [tx("Client", "العميل"), name(x.importer)],
    [tx("Supplier", "المورد"), `${name(x.exporter)}${made ? tx(` · goods made in ${made}`, ` · بضاعة منشؤها ${made}`) : ""}`],
    [tx("Route", "المسار"), `${L(MODE[x.mode])}${from ? tx(` from ${from}`, ` من ${from}`) : ""} ${tx("to", "إلى")} ${POSTS[x.post] ? L(POSTS[x.post].name) : x.post}`],
    [tx("Dates", "المواعيد"), [x.etd ? tx(`Leaves ${fmtDate(x.etd, "en")}`, `تغادر ${fmtDate(x.etd, "ar")}`) : "", x.eta ? tx(`arrives ${fmtDate(x.eta, "en")}`, `تصل ${fmtDate(x.eta, "ar")}`) : ""].filter(Boolean).join(" · ") || tx("With the booking", "مع الحجز")],
    [tx("Terms", "الشروط"), x.incoterm ? termsIn(x.incoterm, lang) : ""],
    [tx("Approvals", "الموافقات"), approvals && agenciesOn() ? (approvals.length ? approvals.map(L).join(" · ") : tx("None needed", "لا تحتاج إلى موافقات")) : ""],
    [tx("Customs before arrival", "الجمارك قبل الوصول"), x.customs === undefined ? "" : x.customs ? (agenciesOn() ? tx(`${name(x.importer)} consents: the file goes to customs and the agencies before the goods arrive, once you accept`, `يوافق المستورد ${name(x.importer)}: يُرسل الملف إلى الجمارك والجهات قبل وصول البضاعة، بعد قبولكم`)
      : tx(`${name(x.importer)} consents: the file goes to customs before the goods arrive, once you accept`, `يوافق المستورد ${name(x.importer)}: يُرسل الملف إلى الجمارك قبل وصول البضاعة، بعد قبولكم`)) : tx("Not before arrival", "ليس قبل الوصول")],
  ] as [string, React.ReactNode][]).filter(([, v]) => !!v);
  return (
    <Modal open onClose={onClose} title={tx(`Shipment ${x.id}`, `الشحنة ${x.id}`)}
      footer={<><button onClick={() => onDecline(x)} className={btn.secondary}><X className="size-4" />{appointment ? tx("Decline the appointment", "اعتذروا عن التفويض") : tx("Decline", "اعتذروا")}</button><button onClick={() => onAccept(x)} className={btn.primary}><Check className="size-4" />{appointment ? tx("Accept the appointment", "اقبلوا التفويض") : tx("Accept", "اقبلوا")}</button></>}>
      <dl className="divide-y divide-line text-[13px]">
        {rows.map(([k, v]) => <div key={k} className="grid gap-x-4 py-2 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{k}</dt><dd className="text-fg">{v}</dd></div>)}
      </dl>
      {(x.lines ?? []).length > 0 && (
        <div className="mt-4">
          <h3 className="text-[13px] font-semibold text-fg">{tx("Goods", "البضاعة")}</h3>
          <ul className="mt-1 space-y-1 text-[13px]">{(x.lines ?? []).map((l, i) => { const kw = lineOf(l.hs); return <li key={`${l.hs}-${i}`}><span className="ltr font-mono text-[12.5px] text-muted">{dotted(l.hs)}</span> {kw ? L(lineName(kw)) : L(l.desc)}</li>; })}</ul>
        </div>
      )}
      {(x.docs ?? []).length > 0 && (
        <div className="mt-4">
          <h3 className="text-[13px] font-semibold text-fg">{tx("Documents, and who sends them", "المستندات ومن يرسلها")}</h3>
          <ul className="mt-1 space-y-1 text-[13px]">{(x.docs ?? []).map((d) => <li key={d.owner}><span className="font-medium text-fg">{name(d.owner)}</span><span className="text-muted">: {d.items.map(L).join(tx(", ", "، "))}</span></li>)}</ul>
          <p className="mt-2 text-[12.5px] text-muted">{tx("You get them once you accept.", "تصلكم بعد قبولكم.")}</p>
        </div>
      )}
    </Modal>
  );
}
