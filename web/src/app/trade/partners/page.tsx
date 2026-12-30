"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Handshake, Send, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useSay } from "@/components/sila/bits";
import { EmailLine } from "@/components/sila/change-email";
import { SupplierLine } from "@/components/sila/kyb";
import { InvitationLink, InvitationShare } from "@/components/sila/share-link";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, field, Modal, PageHeader, tap, Btn } from "@/components/ui";
import { DOC } from "@/lib/sila/catalog";
import { useMe, type Me } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import type { Org } from "@/lib/sila/types";
import type { Bi } from "@/lib/i18n";
import { appointBroker, appointBrokerByEmail, endMandate, setMandateSharing } from "@/lib/sila/store";
import { useCompanyAt } from "@/components/sila/company-at";
import { hasDraft } from "@/lib/drafts";
import { invitationEmailedWords, onSilaSignWords } from "@/lib/sila/org-words";
import { partnersPage, type PartnersPage } from "@/lib/sila/partners-page";
import { T_APPOINT_UI, T_PARTNERS_UI } from "@/lib/sila/trade-ui";
import { customsConsentDefault } from "@/lib/sila/policy";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

/** Partners: the broker appointment (client mandate) and the companies you trade with. */
export default function Partners() {
  const me = useMe();
  const { L } = useT();
  const say = useSay();
  const [pick, setPick] = useState("");
  // whether files through the broker go to customs before arrival: the importer's choice, asked as it signs (policy.ts
  // customsConsentDefault; audit t2-06: it was signed "Yes" without being asked)
  const [share, setShare] = useState(customsConsentDefault());
  const [sign, setSign] = useState(false);
  // the appointment being ended: confirmed and signed, with the open files it leaves (audit SCR-013)
  const [ending, setEnding] = useState<{ id: string; broker: string; title: Bi; what: Bi } | null>(null);
  // a broker added by its e-mail: appointed by it, signed (one not on Sila yet is invited, its appointment waiting)
  const [invite, setInvite] = useState<string | null>(null);
  const [byEmail, setByEmail] = useState("");
  // (the brokerage on Sila at that address, asked of the server: what is signed names it, never the address; run C2, N28)
  const found = useCompanyAt(me?.st, byEmail, "broker");
  // the brokerage just invited: its link, to send as well as Sila's e-mail
  const [sent, setSent] = useState("");
  // a new shipment started and left here (to invite or appoint the broker): back to it, where it was
  const [draft] = useState(() => !!me && hasDraft(me.org.id));
  if (!me) return null;
  const st = me.st;
  // the page as its model has it (partners-page.ts partnersPage): its brokers' appointments and its trading partners
  const page = partnersPage(me), importer = !!page.brokers, mandates = page.brokers ?? [];

  return (
    <>
      <PageHeader title={L(page.title)} sub={say(page.sub)} />
      {importer && draft && (
        <Link href="/trade/new/" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-sea-300 bg-white px-4 py-3 text-[13.5px] font-medium text-fg hover:border-sea-400">
          {say(T_PARTNERS_UI.carryOnWithTheNew)}<ArrowRight className="size-4 shrink-0 text-sea-600 rtl:-scale-x-100" />
        </Link>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div className="space-y-6">
          {importer && (
            <Card>
              <CardHeader title={say(T_PARTNERS_UI.customsBroker)} sub={say(T_PARTNERS_UI.onlyLicensedKuwaitiBrokersFile)} />
              {mandates.length === 0 ? <Empty icon="contacts" title={say(T_PARTNERS_UI.noBrokerAppointed)} /> : (
                <ul className="divide-y divide-line">
                  {mandates.map((r) => {
                    const m = { id: r.data.mandate, broker: r.data.broker, state: r.data.state }, b = st.orgs[m.broker];
                    return (
                      <li key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <div className="min-w-0 flex-1 basis-56">
                          <OrgLine org={b} className="text-[14px] font-semibold" />
                          {r.licence && <div className="mt-0.5 text-[12px] text-muted">{say(r.licence)}</div>}
                          {!r.data.member && m.state === "pending" && <EmailLine org={b} me={me} className="mt-0.5" />}
                          {r.open && <div className="mt-0.5 text-[12px] text-faint">{say(r.open)}</div>}
                        </div>
                        {r.badge && <Badge tone={r.badge.tone}>{say(r.badge.label)}</Badge>}
                        {m.state === "requested" && r.data.withdraw && <button onClick={() => endMandate(me.actor, m.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12px]")}>{say(T_PARTNERS_UI.withdraw)}</button>}
                        {r.data.sharing && (
                          <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted">
                            <input type="checkbox" checked={r.data.share} onChange={(e) => setMandateSharing(me.actor, m.id, e.target.checked)} className="size-4 accent-[#0e2a4f]" />
                            <ShieldCheck className="size-3.5" />{say(T_PARTNERS_UI.sendFilesToCustoms)}
                          </label>
                        )}
                        {m.state === "active" && r.ending && <button onClick={() => setEnding({ id: m.id, broker: m.broker, title: r.ending!.title, what: r.ending!.what })} className={cx(btn.ghost, "px-3 py-1.5 text-[12px] text-bad")}>{say(T_PARTNERS_UI.end)}</button>}
                        {r.data.again && <button onClick={() => { setPick(m.broker); setSign(true); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{say(T_PARTNERS_UI.appointAgain)}</button>}
                        {m.state === "pending" && (r.data.member
                          ? <button onClick={() => { setPick(m.broker); setSign(true); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{say(T_PARTNERS_UI.signTheAppointment)}</button>
                          : <div className="flex flex-col items-start gap-1.5"><span className="text-[12px] text-muted">{r.invited && say(r.invited)}</span>{b.id !== sent && <InvitationShare st={me.st} from={me.org.id} org={b.id} />}</div>)}
                        {/* nothing signed yet: withdrawn, not ended */}
                        {m.state === "pending" && <button onClick={() => endMandate(me.actor, m.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12px]")}>{say(T_PARTNERS_UI.withdraw)}</button>}
                        {m.state === "requested" && !r.data.member && <div className="flex flex-col items-start gap-1.5"><span className="text-[12px] text-muted">{r.invited && say(r.invited)}</span>{b.id !== sent && <InvitationShare st={me.st} from={me.org.id} org={b.id} />}</div>}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="border-t border-line px-5 py-4">
                {sent && st.orgs[sent]?.member ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="min-w-0 flex-1 text-[13px] text-muted">{say(onSilaSignWords(st, sent))}</p>
                    <button onClick={() => { setPick(sent); setSent(""); setSign(true); }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}><Handshake className="size-4" />{say(T_PARTNERS_UI.signTheAppointment)}</button>
                  </div>
                ) : sent ? (
                  <div className="space-y-2.5">
                    <p className="text-[13px] text-muted">{say(invitationEmailedWords(me.st, sent))}</p>
                    <div className="flex flex-wrap items-center gap-2"><InvitationLink st={me.st} from={me.org.id} org={sent} /><button onClick={() => setSent("")} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(T_PARTNERS_UI.done)}</button></div>
                  </div>
                ) : invite !== null ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-[240px] flex-1"><label htmlFor="ib-email" className="mb-1.5 block text-[12.5px] font-medium">{say(T_PARTNERS_UI.theBrokerageSEMail)}</label><input maxLength={TEXT_MAX.email} id="ib-email" autoComplete="off" type="email" value={invite} onChange={(e) => setInvite(e.target.value)} className={cx(field, "ltr")} /></div>
                    <Btn wait={needOf([[!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite.trim()), T_PARTNERS_UI.theBrokerageSEMail]])} ask onClick={() => { setByEmail(invite.trim().toLowerCase()); setSign(true); }} className={btn.primary}><Send className="size-4" />{say(T_PARTNERS_UI.addTheBroker)}</Btn>
                    <button onClick={() => setInvite(null)} className={btn.ghost}>{say(UI.cancel)}</button>
                    <p className="basis-full text-[12px] text-muted">{say(T_PARTNERS_UI.youSignTheBrokerS)}</p>
                  </div>
                ) : (
                  <button onClick={() => setInvite("")} className={cx(tap, "text-[13px] font-medium text-accent-text hover:underline")}>{mandates.length ? say(T_PARTNERS_UI.addAnotherBrokerByIts) : say(T_PARTNERS_UI.addYourBrokerByIts)}</button>
                )}
              </div>
            </Card>
          )}
          <TradingPartners me={me} rows={page.partners} />
        </div>
      </div>
      {(() => {
        // by e-mail: the brokerage on Sila at that address, if there is one (else it is named by its address until it registers)
        const to = byEmail ? found && { name: found.name, licence: found.licence } : st.orgs[pick] && { name: st.orgs[pick].name, licence: st.orgs[pick].ids.brokerLicence };
        return (
          <SignDrawer open={sign} onClose={() => { setSign(false); setByEmail(""); }} act={byEmail ? { name: "appointBrokerByEmail", args: [byEmail, share] } : { name: "appointBroker", args: [pick, share] }} title={say(DOC.MANDATE.name)}
            fields={[{ label: say(T_PARTNERS_UI.broker), value: to ? L(to.name) : byEmail }, { label: say(T_PARTNERS_UI.licence), value: to?.licence ?? (byEmail ? say(T_PARTNERS_UI.checkedBySilaAsIt) : "") }, { label: say(T_PARTNERS_UI.sendFilesToCustoms), value: share ? say(T_PARTNERS_UI.yes) : say(T_PARTNERS_UI.no) }]}
            choice={<label className="flex items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{say(T_APPOINT_UI.sendMyFilesToCustoms)}</label>}
            confirmLabel={say(T_PARTNERS_UI.signAppointment)} onSigned={async (a) => {
              // (cleared only once Sila took it: a refusal keeps the address or the pick; audit DEF-007)
              if (byEmail) { const r = await appointBrokerByEmail(me.actor, a[0], a[1]); if (!r) return; setInvite(null); setByEmail(""); if (!found) setSent(r.broker); }
              else if (await appointBroker(me.actor, a[0], a[1])) setPick("");
            }} />
        );
      })()}
      {/* ending an appointment is confirmed, not signed (the owner): the server takes it unsigned, as from the broker's side
          (audit UI-01) */}
      <Modal open={!!ending} onClose={() => setEnding(null)} title={ending ? say(ending.title) : ""}
        footer={<>
          <button onClick={() => setEnding(null)} className={btn.ghost}>{say(UI.cancel)}</button>
          <button onClick={async () => { if (ending && !(await endMandate(me.actor, ending.id))) return; setEnding(null); }} className={btn.danger}>{say(T_PARTNERS_UI.endTheAppointment)}</button>
        </>}>
        {ending && <div className="space-y-1 text-[13px]"><p className="font-medium">{say(T_PARTNERS_UI.whatHappens)}</p><p className="text-muted">{say(ending.what)}</p></div>}
      </Modal>
    </>
  );
}

/** The companies the viewer's files share with it, in pages, found by name, e-mail or country. */
function TradingPartners({ me, rows }: { me: Me; rows: PartnersPage["partners"] }) {
  const { L } = useT();
  const say = useSay();
  const [q, setQ] = useState("");
  const others = rows.map((r) => ({ ...r, o: me.st.orgs[r.data.org] as Org }));
  const listed = others.filter(({ o, country }) => found(q, o.name.en, o.name.ar, o.short.en, o.short.ar, o.email, country.en, country.ar));
  const { shown, top, pager } = usePages(listed, `${others.length}|${q}`);
  return (
    <Card>
      <CardHeader title={say(T_PARTNERS_UI.tradingPartners)} count={others.length} sub={say(T_PARTNERS_UI.fromYourShipmentFilesThere)} />
      {others.length > 0 && <div className="border-b border-line px-5 py-3"><SearchBox value={q} onChange={setQ} placeholder={say(T_PARTNERS_UI.searchByCompanyEMail)} /></div>}
      {others.length > 0 && listed.length === 0 && <Empty icon="contacts" title={say(T_PARTNERS_UI.nothingFound)} />}
      <div ref={top}><ul className="divide-y divide-line">
        {shown.map(({ o, kind, country, files }) => (
          <li key={o.id} data-row className="flex items-center gap-4 px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <OrgLine org={o} className="text-[13.5px] font-semibold" />
              <div className="mt-0.5 text-[12px] text-muted">{[kind ? say(kind) : "", L(country)].filter(Boolean).join(" · ")}</div>
              <SupplierLine o={o} />
              <EmailLine org={o} me={me} className="mt-0.5" />
            </div>
            <span className="text-[12px] text-muted">{say(files)}</span>
            {!o.member && <Badge tone="warn">{say(T_PARTNERS_UI.notOnSilaYet)}</Badge>}
          </li>
        ))}
      </ul></div>
      {pager}
    </Card>
  );
}
