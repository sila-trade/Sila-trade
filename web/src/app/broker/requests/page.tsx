"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { termsIn } from "@/lib/i18n";
import { MODE_ICON, OrgLine, useNow, useSay, useTx } from "@/components/sila/bits";
import {    brokerAnsweredWords, brokerDeclineTitle } from "@/lib/sila/requests-words";
import type { State } from "@/lib/sila/types";
import { briefCard, requestsCard } from "@/lib/sila/requests-card";
import { btn, Card, CardHeader, cx, Empty, field, label, Modal, PageHeader } from "@/components/ui";
import { dotted, useTariff } from "@/components/sila/tariff-codes";
import type { Asked } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { acceptAppointment, acceptShipment, declineAppointment, declineShipment } from "@/lib/sila/store";

/**
 * What waits for the brokerage's answer: the shipments its clients asked it to take on, and the appointments importers
 * signed, each with the shipments it was signed for. Accepted, the shipment (or the client and its shipments) is on the
 * desk; declined, the client chooses another broker. Either way the client is told. Below them, the importers that
 * invited the brokerage and sign its appointment next: there is nothing to answer until they have.
 */
export default function Requests() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx(), say = useSay();
  // declining an appointment (its importer) or one shipment (its file)
  const [declining, setDeclining] = useState<{ importer: string; file?: string } | null>(null);
  const [reason, setReason] = useState("");
  const [answered, setAnswered] = useState<{ importer: string; file?: string; yes: boolean } | null>(null);
  // a shipment's brief, opened before answering it (under an appointment, the answer is the appointment's)
  const [brief, setBrief] = useState<{ x: Asked; appointment?: boolean } | null>(null);
  const [q, setQ] = useState("");
  // what waits for the brokerage's answer, as it reads it (requests-card.ts)
  const card = me ? requestsCard(me.st, me.org.id) : undefined, shipments = card?.shipments ?? [];
  // (a shipment found by its file number, its goods, or its client's or supplier's name)
  const called = (id: string) => [me?.st.orgs[id]?.name.en, me?.st.orgs[id]?.name.ar];
  const asked = shipments.filter(({ data: { x } }) => found(q, x.id, x.goods.en, x.goods.ar, ...called(x.importer), ...called(x.exporter)));
  const { shown, top, pager } = usePages(asked, `${shipments.length}|${q}`);
  if (!me) return null;
  const st = me.st;
  const list = card!.appointments, invites = card!.invites;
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
              ? <>{say(brokerAnsweredWords(st, answered))}<Link href={`/broker/file/?id=${answered.file}`} className="font-medium text-accent-text hover:underline">{tx("Open the file", "افتحوا الملف")}</Link></>
              : say(brokerAnsweredWords(st, answered))
            : answered.yes
            ? <>{say(brokerAnsweredWords(st, answered))}<Link href={`/broker/clients/?id=${answered.importer}`} className="font-medium text-accent-text hover:underline">{tx("Open the client", "افتحوا العميل")}</Link></>
            : say(brokerAnsweredWords(st, answered))}
        </p>
      )}
      {shipments.length > 0 && (
        <Card className="mb-4">
          <CardHeader title={tx("Shipments from your clients", "شحنات من عملائكم")} count={shipments.length} />
          <div className="border-b border-line px-5 py-3"><SearchBox value={q} onChange={setQ} placeholder={tx("Search by file, goods or company", "ابحثوا بالملف أو البضاعة أو الشركة")} /></div>
          {asked.length === 0 && <Empty icon="inbox" title={tx("Nothing found", "لم يُعثر على شيء")} />}
          <div ref={top}><ul className="divide-y divide-line">
            {shown.map(({ data: { x }, line }) => {
              const Icon = MODE_ICON[x.mode];
              return (
                <li key={x.id} data-row className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <Icon className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                  <span className="min-w-0 flex-1 basis-60 text-[13px]">
                    <button onClick={() => setBrief({ x })} className="block text-start font-medium text-accent-text hover:underline"><span className="ltr">{x.id}</span> · {L(x.goods)}</button>
                    <span className="block text-[12.5px] text-muted">
                      {say(line)}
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
          {list.map(({ data: { m }, sub, files, none, consent }) => (
            <Card key={m.id}>
              <CardHeader title={<OrgLine org={st.orgs[m.importer]} />}
                sub={say(sub)} />
              {none ? <p className="px-5 py-3.5 text-[13px] text-muted">{say(none)}</p> : (
                <ul className="divide-y divide-line">
                  {files.map(({ data: { x }, line }) => {
                    const Icon = MODE_ICON[x.mode];
                    return (
                      <li key={x.id} className="flex items-start gap-3 px-5 py-3">
                        <Icon className="mt-0.5 size-4 shrink-0 text-faint rtl:-scale-x-100" />
                        <span className="min-w-0 text-[13px]">
                          <button onClick={() => setBrief({ x, appointment: true })} className="block text-start font-medium text-accent-text hover:underline"><span className="ltr">{x.id}</span> · {L(x.goods)}</button>
                          <span className="block text-[12.5px] text-muted">
                            {say(line)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
                <span className="me-auto text-[12.5px] text-muted">{say(consent)}</span>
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
            {invites.map(({ data: { m }, line }) => (
              <li key={m.id} className="px-5 py-3 text-[13px]">
                <OrgLine org={st.orgs[m.importer]} className="font-medium text-fg" />
                <span className="mt-0.5 block text-[12.5px] text-muted">{say(line)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Brief x={brief?.x ?? null} st={st} appointment={brief?.appointment} onClose={() => setBrief(null)}
        onDecline={(x) => { setBrief(null); setDeclining(brief?.appointment ? { importer: x.importer } : { importer: x.importer, file: x.id }); }}
        onAccept={(x) => { setBrief(null); void (brief?.appointment ? accept(x.importer) : take(x.importer, x.id)); }} />
      <Modal open={!!declining} onClose={() => { setDeclining(null); setReason(""); }} title={declining ? say(brokerDeclineTitle(st, declining)) : ""}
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
function Brief({ x, st, appointment, onClose, onAccept, onDecline }: { x: Asked | null; st: State; appointment?: boolean; onClose: () => void; onAccept: (x: Asked) => void; onDecline: (x: Asked) => void }) {
  const { lang } = useT();
  const now = useNow();
  const tx = useTx(), say = useSay();
  useTariff();
  if (!x) return null;
  // the shipment in brief, as the brokerage reads it (requests-card.ts)
  const c = briefCard(st, x, now);
  return (
    <Modal open onClose={onClose} title={say(c.title)}
      footer={<><button onClick={() => onDecline(x)} className={btn.secondary}><X className="size-4" />{appointment ? tx("Decline the appointment", "اعتذروا عن التفويض") : tx("Decline", "اعتذروا")}</button><button onClick={() => onAccept(x)} className={btn.primary}><Check className="size-4" />{appointment ? tx("Accept the appointment", "اقبلوا التفويض") : tx("Accept", "اقبلوا")}</button></>}>
      <dl className="divide-y divide-line text-[13px]">
        {c.rows.map((r) => <div key={r.label.en} className="grid gap-x-4 py-2 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{say(r.label)}</dt><dd className="text-fg">{r.value ? say(r.value) : termsIn(r.data?.terms ?? "", lang)}</dd></div>)}
      </dl>
      {c.goods.length > 0 && (
        <div className="mt-4">
          <h3 className="text-[13px] font-semibold text-fg">{tx("Goods", "البضاعة")}</h3>
          <ul className="mt-1 space-y-1 text-[13px]">{c.goods.map((g, i) => <li key={`${g.data.hs}-${i}`}><span className="ltr font-mono text-[12.5px] text-muted">{dotted(g.data.hs)}</span> {say(g.name)}</li>)}</ul>
        </div>
      )}
      {c.docs.length > 0 && (
        <div className="mt-4">
          <h3 className="text-[13px] font-semibold text-fg">{tx("Documents, and who sends them", "المستندات ومن يرسلها")}</h3>
          <ul className="mt-1 space-y-1 text-[13px]">{c.docs.map((d) => <li key={d.data.owner}><span className="font-medium text-fg">{say(d.who)}</span><span className="text-muted">: {say(d.items)}</span></li>)}</ul>
          <p className="mt-2 text-[12.5px] text-muted">{tx("You get them once you accept.", "تصلكم بعد قبولكم.")}</p>
        </div>
      )}
    </Modal>
  );
}
