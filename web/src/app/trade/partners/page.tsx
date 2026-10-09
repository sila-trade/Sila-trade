"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Handshake, Send, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useTx } from "@/components/sila/bits";
import { EmailLine } from "@/components/sila/change-email";
import { SupplierLine } from "@/components/sila/kyb";
import { InvitationLink, InvitationShare } from "@/components/sila/share-link";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, field, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { partiesOf, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { appointBroker, endMandate, inviteBroker, setMandateSharing } from "@/lib/sila/store";
import { hasDraft } from "@/lib/drafts";
import { arOpenFiles } from "@/lib/i18n";

/** Partners: the broker appointment (client mandate) and the companies you trade with. */
export default function Partners() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [pick, setPick] = useState("");
  const [share, setShare] = useState(true);
  const [sign, setSign] = useState(false);
  // a broker not on Sila yet: invited by e-mail to register
  const [invite, setInvite] = useState<{ name: string; email: string } | null>(null);
  // the brokerage just invited: its link, to send as well as Sila's e-mail
  const [sent, setSent] = useState("");
  // a new shipment started and left here (to invite or appoint the broker): back to it, where it was
  const [draft] = useState(() => !!me && hasDraft(me.org.id));
  if (!me) return null;
  const st = me.st;
  const importer = me.org.profile === "importer";
  const mandates = st.mandates.filter((m) => m.importer === me.org.id);
  // brokerages on Sila, verified or with their papers being checked (their documents show them as pending meanwhile)
  const brokers = Object.values(st.orgs).filter((o) => o.kind === "broker" && o.member && !o.suspended && !o.removed && !mandates.some((m) => m.broker === o.id && m.state === "active"));
  const files = st.shipments.filter((s) => partiesOf(s).includes(me.org.id));
  const others = [...new Set(files.flatMap((s) => partiesOf(s).filter((x) => x !== me.org.id && x !== s.broker)))].map((id) => st.orgs[id]).filter((o) => o && !o.removed);

  return (
    <>
      <PageHeader title={tx("Partners and broker", "الشركاء والمخلّص")}
        sub={importer ? tx("Signing the appointment gives your broker your letter of representation and end-user letter, and sends your company papers to them.", "يمنح توقيعُ التفويض مخلّصك خطاب التمثيل وإقرار المستخدم النهائي، ويرسل إليه أوراق شركتك.")
          : tx("The Kuwaiti companies you send documents to.", "الشركات الكويتية التي ترسل إليها المستندات.")} />
      {importer && draft && (
        <Link href="/trade/new/" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-sea-300 bg-white px-4 py-3 text-[13.5px] font-medium text-fg hover:border-sea-400">
          {tx("Carry on with the new shipment you started", "تابع الشحنة الجديدة التي بدأتها")}<ArrowRight className="size-4 shrink-0 text-sea-600 rtl:-scale-x-100" />
        </Link>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {importer && (
            <Card>
              <CardHeader title={tx("Customs broker", "المخلّص الجمركي")} sub={tx("Only licensed Kuwaiti brokers file declarations; Sila verifies each brokerage's licence.", "يقدّم البيانات المخلّصون المرخّصون فقط؛ وتتحقق صلة من رخصة كل مكتب تخليص.")} />
              {mandates.length === 0 ? <Empty icon="contacts" title={tx("No broker appointed", "لا مخلّص مفوّض")} /> : (
                <ul className="divide-y divide-line">
                  {mandates.map((m) => {
                    const b = st.orgs[m.broker];
                    return (
                      <li key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <div className="min-w-0 flex-1 basis-56">
                          <OrgLine org={b} className="text-[14px] font-semibold" />
                          {b.member && <div className="mt-0.5 text-[12px] text-muted">{tx("Licence", "رخصة")} <span className="ltr">{b.ids.brokerLicence}</span> · {fmtDate(m.from, lang)} <span className="inline-block rtl:-scale-x-100">→</span> {fmtDate(m.until, lang)}</div>}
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
                        {m.state === "pending" && (b.member
                          ? <button onClick={() => { setPick(m.broker); setSign(true); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{tx("Sign the appointment", "وقّع التفويض")}</button>
                          : <div className="flex flex-col items-start gap-1.5"><span className="text-[12px] text-muted">{tx(`Invited ${fmtDate(m.from, "en")}: waiting for them to register`, `دُعي في ${fmtDate(m.from, "ar")}: بانتظار تسجيله`)}</span>{b.id !== sent && <InvitationShare st={me.st} from={me.org.id} org={b.id} />}</div>)}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="border-t border-line px-5 py-4">
                {sent ? (
                  <div className="space-y-2.5">
                    <p className="text-[13px] text-muted">{tx(`Sila e-mailed ${L(me.st.orgs[sent]?.short ?? { en: "", ar: "" })} the invitation. To reach them faster, send them the link yourself:`, `أرسلت صلة الدعوة إلى ${L(me.st.orgs[sent]?.short ?? { en: "", ar: "" })} بالبريد. لتصلهم أسرع، أرسل لهم الرابط بنفسك:`)}</p>
                    <div className="flex flex-wrap items-center gap-2"><InvitationLink st={me.st} from={me.org.id} org={sent} /><button onClick={() => setSent("")} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{tx("Done", "تم")}</button></div>
                  </div>
                ) : invite ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-[200px] flex-1"><label htmlFor="ib-name" className="mb-1.5 block text-[12.5px] font-medium">{tx("Brokerage", "مكتب التخليص")}</label><input id="ib-name" autoComplete="off" value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} className={field} /></div>
                    <div className="min-w-[200px] flex-1"><label htmlFor="ib-email" className="mb-1.5 block text-[12.5px] font-medium">{tx("E-mail", "البريد الإلكتروني")}</label><input id="ib-email" autoComplete="off" type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} className={cx(field, "ltr")} /></div>
                    <button disabled={!invite.name.trim() || !invite.email.includes("@")} onClick={async () => { const org = await inviteBroker(me.actor, invite.name, invite.email); setInvite(null); if (org) setSent(org); }} className={btn.primary}><Send className="size-4" />{tx("Send the invitation", "أرسل الدعوة")}</button>
                    <button onClick={() => setInvite(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
                  </div>
                ) : (
                  <button onClick={() => setInvite({ name: "", email: "" })} className="text-[13px] font-medium text-accent-text hover:underline">{tx("Your broker isn't on Sila? Invite them", "مخلّصك غير مسجّل في صلة؟ ادعُه")}</button>
                )}
              </div>
              {brokers.length > 0 && (
                <div className="flex flex-wrap items-end gap-3 border-t border-line px-5 py-4">
                  <div className="min-w-[220px] flex-1">
                    <div className="mb-2 text-[13px] font-semibold">{tx("Appoint a broker", "تفويض مخلّص")}</div>
                    <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label={tx("Licensed brokerage", "مكتب التخليص المرخّص")} className={field}><option value="">{tx("Choose a licensed brokerage", "اختر مكتب تخليص مرخّصاً")}</option>{brokers.map((o) => <option key={o.id} value={o.id}>{L(o.short)} · {o.ids.brokerLicence}{o.verified === "verified" ? "" : tx(" (papers being checked)", " (أوراقه قيد التحقق)")}</option>)}</select>
                  </div>
                  <label className="flex items-center gap-2 pb-2.5 text-[12px] text-muted"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{tx("Send files to customs", "إرسال الملفات إلى الجمارك")}</label>
                  <button disabled={!pick} onClick={() => setSign(true)} className={btn.primary}><Handshake className="size-4" />{tx("Sign appointment", "توقيع التفويض")}</button>
                </div>
              )}
            </Card>
          )}
          <Card>
            <CardHeader title={tx("Trading partners", "الشركاء التجاريون")} count={others.length} sub={tx("From your shipment files. There is no public directory; you reach a company through a file.", "من ملفات شحناتك. لا يوجد دليل عام؛ تصل إلى الشركة عبر ملف.")} />
            <ul className="divide-y divide-line">
              {others.map((o) => (
                <li key={o.id} className="flex items-center gap-4 px-5 py-3.5">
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
            </ul>
          </Card>
        </div>
        <Card className="h-fit p-5">
          <h2 className="text-[15px] font-semibold">{tx("How it works", "كيف يعمل")}</h2>
          <ol className="mt-3 space-y-3 text-[12.5px] leading-relaxed text-muted">
            <li><b className="text-fg">1.</b> {tx("You sign the appointment once (it carries the end-user letter).", "توقّع التفويض مرة (ويتضمن إقرار المستخدم النهائي).")}</li>
            <li><b className="text-fg">2.</b> {tx("Your broker sees your company papers on every file.", "يرى مخلّصك أوراق شركتك في كل ملف.")}</li>
            <li><b className="text-fg">3.</b> {tx("Files for ports on the pre-arrival lane are sent to customs before arrival.", "تُرسل ملفات المنافذ في مسار ما قبل الوصول إلى الجمارك قبل الوصول.")}</li>
            <li><b className="text-fg">4.</b> {tx("The broker still files the declaration in MicroClear.", "يبقى المخلّص من يقدّم البيان في مايكروكلير.")}</li>
          </ol>
        </Card>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} act={{ name: "appointBroker", subject: pick }} title={tx("Broker appointment", "تفويض المخلّص الجمركي")}
        fields={[{ label: tx("Broker", "المخلّص"), value: pick ? L(st.orgs[pick].name) : "" }, { label: tx("Licence", "الرخصة"), value: pick ? st.orgs[pick].ids.brokerLicence ?? "" : "" }, { label: tx("Period", "المدة"), value: tx("12 months", "12 شهراً") }, { label: tx("Send files to customs", "إرسال الملفات إلى الجمارك"), value: share ? tx("Yes", "نعم") : tx("No", "لا") }]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={() => { appointBroker(me.actor, pick, share); setPick(""); }} />
    </>
  );
}
