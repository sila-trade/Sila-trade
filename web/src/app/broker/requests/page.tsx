"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { MODE_ICON, OrgLine, useTx } from "@/components/sila/bits";
import { invitationsOf, requestsOf, shipmentsAskedOf } from "@/components/sila/appoint";
import { btn, Card, CardHeader, cx, Empty, field, label, Modal, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { acceptAppointment, acceptShipment, declineAppointment, declineShipment } from "@/lib/sila/store";
import { owns } from "@/lib/i18n";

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
  if (!me) return null;
  const st = me.st;
  const list = requestsOf(st, me.org.id);
  const shipments = shipmentsAskedOf(st, me.org.id);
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
              ? <>{tx(`You accepted shipment ${answered.file}. `, `قبلتم الشحنة ${answered.file}. `)}<Link href={`/broker/file/?id=${answered.file}`} className="font-medium text-accent-text hover:underline">{tx("Open the file", "افتح الملف")}</Link></>
              : tx(`You declined shipment ${answered.file}. ${name(answered.importer)} was told.`, `اعتذرتم عن الشحنة ${answered.file}، وأُبلغت ${name(answered.importer)} بذلك.`)
            : answered.yes
            ? <>{tx(`You accepted ${owns(name(answered.importer))} appointment. `, `قبلتم تفويض ${name(answered.importer)}. `)}<Link href={`/broker/clients/?id=${answered.importer}`} className="font-medium text-accent-text hover:underline">{tx("Open the client", "افتح العميل")}</Link></>
            : tx(`You declined ${owns(name(answered.importer))} appointment. They were told.`, `اعتذرتم عن تفويض ${name(answered.importer)}، وأُبلغوا بذلك.`)}
        </p>
      )}
      {shipments.length > 0 && (
        <Card className="mb-4">
          <CardHeader title={tx("Shipments from your clients", "شحنات من عملائكم")} count={shipments.length} />
          <ul className="divide-y divide-line">
            {shipments.map((x) => {
              const Icon = MODE_ICON[x.mode];
              return (
                <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <Icon className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                  <span className="min-w-0 flex-1 basis-60 text-[13px]">
                    <span className="block font-medium text-fg"><span className="ltr">{x.id}</span> · {L(x.goods)}</span>
                    <span className="block text-[12.5px] text-muted">
                      {name(x.importer)}{x.exporter ? ` · ${tx(`from ${name(x.exporter)}`, `من ${name(x.exporter)}`)}` : ""} · {POSTS[x.post] ? L(POSTS[x.post].name) : x.post}{x.eta ? ` · ${tx("arrives", "تصل")} ${fmtDate(x.eta, lang)}` : ""}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    <button onClick={() => setDeclining({ importer: x.importer, file: x.id })} className={cx(btn.secondary, "px-3 py-1.5")}><X className="size-4" />{tx("Decline", "اعتذر")}</button>
                    <button onClick={() => void take(x.importer, x.id)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{tx("Accept", "اقبل")}</button>
                  </span>
                </li>
              );
            })}
          </ul>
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
                          <span className="block font-medium text-fg"><span className="ltr">{x.id}</span> · {L(x.goods)}</span>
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
                <button onClick={() => setDeclining({ importer: m.importer })} className={cx(btn.secondary, "px-3 py-1.5")}><X className="size-4" />{tx("Decline", "اعتذر")}</button>
                <button onClick={() => void accept(m.importer)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{tx("Accept", "اقبل")}</button>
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
      <Modal open={!!declining} onClose={() => { setDeclining(null); setReason(""); }} title={declining?.file ? tx(`Decline shipment ${declining.file}`, `الاعتذار عن الشحنة ${declining.file}`) : declining ? tx(`Decline ${owns(name(declining.importer))} appointment`, `الاعتذار عن تفويض ${name(declining.importer)}`) : ""}
        footer={<><button onClick={() => { setDeclining(null); setReason(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button onClick={() => void decline()} className={btn.primary}>{tx("Decline", "اعتذر")}</button></>}>
        <p className="text-[13px] text-muted">{declining?.file ? tx("They are told, and choose another broker for it.", "يُبلَّغون بذلك، ويختارون مخلّصاً آخر لها.") : tx("They are told, and choose another broker for their shipments.", "يُبلَّغون بذلك، ويختارون مخلّصاً آخر لشحناتهم.")}</p>
        <label className={cx(label, "mt-4")} htmlFor="decline-why">{tx("Reason (optional)", "السبب (اختياري)")}</label>
        <textarea id="decline-why" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={field} />
      </Modal>
    </>
  );
}
