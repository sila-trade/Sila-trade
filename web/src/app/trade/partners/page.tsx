"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Handshake, Send, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useTx } from "@/components/sila/bits";
import { partnersName } from "@/lib/sila/roles";
import { EmailLine } from "@/components/sila/change-email";
import { SupplierLine } from "@/components/sila/kyb";
import { InvitationLink, InvitationShare } from "@/components/sila/share-link";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, field, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { partiesOf, stage } from "@/lib/sila/engine";
import { useMe, type Me } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import type { Org, Shipment } from "@/lib/sila/types";
import { appointBroker, appointBrokerByEmail, endMandate, setMandateSharing } from "@/lib/sila/store";
import { brokerageAt } from "@/lib/sila/actions";
import { hasDraft } from "@/lib/drafts";
import { arOpenFiles } from "@/lib/i18n";

/** Partners: the broker appointment (client mandate) and the companies you trade with. */
export default function Partners() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [pick, setPick] = useState("");
  // an appointment sends the importer's files to customs before arrival by default; its row turns that off
  const share = true;
  const [sign, setSign] = useState(false);
  // a broker added by its e-mail: appointed by it, signed (one not on Sila yet is invited, its appointment waiting)
  const [invite, setInvite] = useState<string | null>(null);
  const [byEmail, setByEmail] = useState("");
  // the brokerage just invited: its link, to send as well as Sila's e-mail
  const [sent, setSent] = useState("");
  // a new shipment started and left here (to invite or appoint the broker): back to it, where it was
  const [draft] = useState(() => !!me && hasDraft(me.org.id));
  if (!me) return null;
  const st = me.st;
  const importer = me.org.profile === "importer";
  const mandates = st.mandates.filter((m) => m.importer === me.org.id);
  // a broker before (ended, or it declined), on Sila and not appointed or asked again since: appointed again from its row
  const again = (broker: string) => !!st.orgs[broker]?.member && !st.orgs[broker].suspended && !mandates.some((m) => m.broker === broker && m.state !== "ended");
  const files = st.shipments.filter((s) => partiesOf(s).includes(me.org.id));
  const others = [...new Set(files.flatMap((s) => partiesOf(s).filter((x) => x !== me.org.id && x !== s.broker)))].map((id) => st.orgs[id]).filter((o) => o && !o.removed);

  return (
    <>
      <PageHeader title={L(partnersName(me.org))}
        sub={importer ? tx("Appointing a broker sends your company papers to them. You sign their appointment for each shipment on that shipment.", "يرسل تفويضُ المخلّص أوراق شركتكم إليه، وتوقّعون تفويضه لكل شحنة في ملفها.")
          : tx("The Kuwaiti companies you send documents to.", "الشركات الكويتية التي ترسلون إليها المستندات.")} />
      {importer && draft && (
        <Link href="/trade/new/" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-sea-300 bg-white px-4 py-3 text-[13.5px] font-medium text-fg hover:border-sea-400">
          {tx("Carry on with the new shipment you started", "تابعوا الشحنة الجديدة التي بدأتموها")}<ArrowRight className="size-4 shrink-0 text-sea-600 rtl:-scale-x-100" />
        </Link>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div className="space-y-6">
          {importer && (
            <Card>
              <CardHeader title={tx("Customs broker", "المخلّص الجمركي")} sub={tx("Only licensed Kuwaiti brokers file declarations. Sila verifies each brokerage's licence.", "يقدّم البيانات المخلّصون المرخّصون فقط، وتتحقق صلة من رخصة كل مكتب تخليص.")} />
              {mandates.length === 0 ? <Empty icon="contacts" title={tx("No broker appointed", "لا مخلّص مفوّض")} /> : (
                <ul className="divide-y divide-line">
                  {mandates.map((m) => {
                    const b = st.orgs[m.broker];
                    return (
                      <li key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <div className="min-w-0 flex-1 basis-56">
                          <OrgLine org={b} className="text-[14px] font-semibold" />
                          {b.member && <div className="mt-0.5 text-[12px] text-muted">{tx("Licence", "رخصة")} <span className="ltr">{b.ids.brokerLicence}</span> · {tx(`since ${fmtDate(m.from, "en")}`, `منذ ${fmtDate(m.from, "ar")}`)}</div>}
                          {!b.member && m.state === "pending" && <EmailLine org={b} me={me} className="mt-0.5" />}
                          {m.state === "active" && <div className="mt-0.5 text-[12px] text-faint">{(() => { const n = files.filter((s) => s.broker === m.broker && stage(s) !== "declared" && stage(s) !== "cancelled").length; return tx(`${n} open file${n === 1 ? "" : "s"}`, `${arOpenFiles(n)}`); })()}</div>}
                        </div>
                        {b.member && <Badge tone={m.state === "active" ? "ok" : m.state === "ended" ? "neutral" : "warn"}>{m.state === "active" ? tx("Active", "فعّال") : m.state === "requested" ? tx("Waiting for their answer", "بانتظار ردّه") : m.state === "pending" ? tx("Pending", "قيد الانتظار") : m.declined ? tx("Declined", "اعتذر") : tx("Ended", "منتهٍ")}</Badge>}
                        {m.state === "requested" && <button onClick={() => endMandate(me.actor, m.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12px]")}>{tx("Withdraw", "اسحب")}</button>}
                        {m.state === "active" && (
                          <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted">
                            <input type="checkbox" checked={m.shareWithCustoms} onChange={(e) => setMandateSharing(me.actor, m.id, e.target.checked)} className="size-4 accent-[#0e2a4f]" />
                            <ShieldCheck className="size-3.5" />{tx("Send files to customs", "إرسال الملفات إلى الجمارك")}
                          </label>
                        )}
                        {m.state === "active" && <button onClick={() => endMandate(me.actor, m.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12px]")}>{tx("End", "إنهاء")}</button>}
                        {m.state === "ended" && again(m.broker) && [...mandates].reverse().find((x) => x.broker === m.broker)?.id === m.id && <button onClick={() => { setPick(m.broker); setSign(true); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{tx("Appoint again", "فوّضوه مجدداً")}</button>}
                        {m.state === "pending" && (b.member
                          ? <button onClick={() => { setPick(m.broker); setSign(true); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{tx("Sign the appointment", "وقّعوا التفويض")}</button>
                          : <div className="flex flex-col items-start gap-1.5"><span className="text-[12px] text-muted">{tx(`Invited ${fmtDate(m.from, "en")}. Waiting for them to register.`, `دُعي في ${fmtDate(m.from, "ar")}. بانتظار تسجيله.`)}</span>{b.id !== sent && <InvitationShare st={me.st} from={me.org.id} org={b.id} />}</div>)}
                        {/* nothing signed yet: withdrawn, not ended */}
                        {m.state === "pending" && <button onClick={() => endMandate(me.actor, m.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12px]")}>{tx("Withdraw", "اسحب")}</button>}
                        {m.state === "requested" && !b.member && <div className="flex flex-col items-start gap-1.5"><span className="text-[12px] text-muted">{tx(`Appointment signed ${fmtDate(m.from, "en")}. It waits for them to register and accept.`, `وُقّع التفويض في ${fmtDate(m.from, "ar")}. ينتظر تسجيلهم وقبولهم.`)}</span>{b.id !== sent && <InvitationShare st={me.st} from={me.org.id} org={b.id} />}</div>}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="border-t border-line px-5 py-4">
                {sent && st.orgs[sent]?.member ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="min-w-0 flex-1 text-[13px] text-muted">{tx(`${L(st.orgs[sent].short)} is on Sila: sign their appointment.`, `${L(st.orgs[sent].short)} مسجّل في صلة: وقّعوا تفويضه.`)}</p>
                    <button onClick={() => { setPick(sent); setSent(""); setSign(true); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{tx("Sign the appointment", "وقّعوا التفويض")}</button>
                  </div>
                ) : sent ? (
                  <div className="space-y-2.5">
                    <p className="text-[13px] text-muted">{tx(`Sila e-mailed ${L(me.st.orgs[sent]?.short ?? { en: "", ar: "" })} the invitation. Once they register, they can accept your signed appointment. You can also send them the link yourself:`, `أرسلت صلة الدعوة إلى ${L(me.st.orgs[sent]?.short ?? { en: "", ar: "" })} بالبريد. وبعد تسجيلهم يمكنهم قبول تفويضكم الموقّع. ويمكنكم أيضاً إرسال الرابط إليهم بأنفسكم:`)}</p>
                    <div className="flex flex-wrap items-center gap-2"><InvitationLink st={me.st} from={me.org.id} org={sent} /><button onClick={() => setSent("")} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{tx("Done", "تم")}</button></div>
                  </div>
                ) : invite !== null ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-[240px] flex-1"><label htmlFor="ib-email" className="mb-1.5 block text-[12.5px] font-medium">{tx("The brokerage's e-mail", "البريد الإلكتروني لمكتب التخليص")}</label><input id="ib-email" autoComplete="off" type="email" value={invite} onChange={(e) => setInvite(e.target.value)} className={cx(field, "ltr")} /></div>
                    <button disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite.trim())} onClick={() => { setByEmail(invite.trim().toLowerCase()); setSign(true); }} className={btn.primary}><Send className="size-4" />{tx("Add the broker", "أضيفوا المخلّص")}</button>
                    <button onClick={() => setInvite(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
                    <p className="basis-full text-[12px] text-muted">{tx("You sign their appointment now. If they are on Sila, it reaches them at once. If not, Sila invites them, and they can accept it once they register.", "توقّعون تفويضهم الآن. إن كانوا في صلة يصلهم فوراً، وإلا تدعوهم صلة ويمكنهم قبوله بعد تسجيلهم.")}</p>
                  </div>
                ) : (
                  <button onClick={() => setInvite("")} className="text-[13px] font-medium text-accent-text hover:underline">{mandates.length ? tx("Add another broker by their e-mail", "أضيفوا مخلّصاً آخر ببريده") : tx("Add your broker by their e-mail", "أضيفوا مخلّصكم ببريده")}</button>
                )}
              </div>
            </Card>
          )}
          <TradingPartners me={me} files={files} others={others} />
        </div>
      </div>
      {(() => {
        // by e-mail: the brokerage on Sila at that address, if there is one (else it is named by its address until it registers)
        const at = byEmail ? brokerageAt(st, byEmail) : undefined, to = byEmail ? (at?.member ? at : undefined) : st.orgs[pick];
        return (
          <SignDrawer open={sign} onClose={() => { setSign(false); setByEmail(""); }} act={byEmail ? { name: "appointBrokerByEmail", subject: byEmail } : { name: "appointBroker", subject: pick }} title={tx("Broker appointment", "تفويض المخلّص الجمركي")}
            fields={[{ label: tx("Broker", "المخلّص"), value: to ? L(to.name) : byEmail }, { label: tx("Licence", "الرخصة"), value: to?.ids.brokerLicence ?? (byEmail ? tx("Checked by Sila as they register", "تتحقق منها صلة عند تسجيلهم") : "") }, { label: tx("Send files to customs", "إرسال الملفات إلى الجمارك"), value: share ? tx("Yes", "نعم") : tx("No", "لا") }]}
            confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={async () => {
              if (byEmail) { const r = await appointBrokerByEmail(me.actor, byEmail, share); setInvite(null); setByEmail(""); if (r && !st.orgs[r.broker]?.member) setSent(r.broker); }
              else { appointBroker(me.actor, pick, share); setPick(""); }
            }} />
        );
      })()}
    </>
  );
}

/** The companies the viewer's files share with it, in pages, found by name, e-mail or country. */
function TradingPartners({ me, files, others }: { me: Me; files: Shipment[]; others: Org[] }) {
  const { L } = useT();
  const tx = useTx();
  const [q, setQ] = useState("");
  const listed = others.filter((o) => found(q, o.name.en, o.name.ar, o.short.en, o.short.ar, o.email, COUNTRY[o.country]?.en, COUNTRY[o.country]?.ar));
  const { shown, top, pager } = usePages(listed, `${others.length}|${q}`);
  return (
    <Card>
      <CardHeader title={tx("Trading partners", "الشركاء التجاريون")} count={others.length} sub={tx("From your shipment files. There is no public directory. You reach a company through a file.", "من ملفات شحناتكم. لا يوجد دليل عام، تصلون إلى الشركة عبر ملف.")} />
      {others.length > 0 && <div className="border-b border-line px-5 py-3"><SearchBox value={q} onChange={setQ} placeholder={tx("Search by company, e-mail or country", "ابحثوا بالشركة أو البريد الإلكتروني أو الدولة")} /></div>}
      {others.length > 0 && listed.length === 0 && <Empty icon="contacts" title={tx("Nothing found", "لم يُعثر على شيء")} />}
      <div ref={top}><ul className="divide-y divide-line">
        {shown.map((o) => (
          <li key={o.id} data-row className="flex items-center gap-4 px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <OrgLine org={o} className="text-[13.5px] font-semibold" />
              <div className="mt-0.5 text-[12px] text-muted">{[o.kind === "broker" ? tx("Customs broker", "مخلّص جمركي") : o.profile ? L(PROFILE[o.profile]) : o.kind === "carrier" ? (files.some((s) => s.agent === o.id) ? tx("Shipping agent", "وكيل ملاحي") : tx("Shipping line", "خط ملاحي")) : o.kind === "bank" ? tx("Bank", "بنك") : "", L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })].filter(Boolean).join(" · ")}</div>
              <SupplierLine o={o} />
              <EmailLine org={o} me={me} className="mt-0.5" />
            </div>
            <span className="text-[12px] text-muted">{(() => { const n = files.filter((s) => partiesOf(s).includes(o.id)).length; return tx(`${n} file${n === 1 ? "" : "s"}`, n === 1 ? "ملف واحد" : `${n} ملفات`); })()}</span>
            {!o.member && <Badge tone="warn">{tx("Not on Sila yet", "غير مسجّل في صلة بعد")}</Badge>}
          </li>
        ))}
      </ul></div>
      {pager}
    </Card>
  );
}
