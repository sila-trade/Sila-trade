"use client";
import { viewFor } from "@/lib/sila/view";
import { LIVE } from "@/lib/mode";
import { Loading, useLinkState } from "@/components/live";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { chooseSeat, currentMe } from "@/lib/live/session";
import { useSession } from "@/lib/auth";
import { ArrowLeft, FilePen, Send } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { tidy } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { SignDrawer } from "@/components/sign-drawer";
import { BlFields, BlPaper, useKinds } from "@/components/sila/bill";
import { RulebookNote, useRulebookField } from "@/components/sila/rulebook";
import { rulebookAccepted } from "@/lib/sila/parties";
import { AgentPicker, onDay, partyOk } from "@/components/sila/sailing";
import type { NewParty } from "@/lib/sila/actions";
import { useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate, kwDay } from "@/lib/format";
import { billOn, docOn, paymentOf } from "@/lib/sila/catalog";
import { blComplete, suggestKind } from "@/lib/sila/engine";
import { eblOn } from "@/lib/sila/env";
import { eblReady, endBlAmendment, issueBl, onBoardYet, saveBl, sendBlForCheck, startBl, useSila } from "@/lib/sila/store";
import { blEdits } from "@/lib/sila/actions";
import type { BlForm, BlKind, Me, Shipment, State } from "@/lib/sila/types";
import { isHome } from "@/lib/sila/home";

/**
 * The eBL's page for its issuer (research/13): the shipping line, or the forwarder for its house bill. It starts from
 * Sila's form, pre-filled from the file; the shipper checks the draft; the issuer signs it as an eBL. An amendment the
 * holder asks for comes back here. A paper bill or a sea waybill is uploaded from the request as the line or forwarder
 * issued it, so a visit for one goes back to the request. On the request link (`app/request/bl`) for an issuer not on
 * Sila; in its own account (`seat`, `app/trade/bl`) for one that has one, where it signs as its signed-in person.
 */
export function BlScreen({ token, seat }: { token: string; seat?: Me }) {
  const all = useSila();
  const router = useRouter();
  const session = useSession();
  const link = useLinkState(seat ? "" : token);
  const { lang } = useT();
  const tx = useTx();
  const req0 = all.requests.find((r) => r.token === token);
  // what the party the link is for may see (docs/adr/0014)
  const st = useMemo(() => (req0 ? viewFor(all, req0.to) : all), [all, req0]);
  const req = st.requests.find((r) => r.token === token);
  const s = req ? st.shipments.find((x) => x.id === req.shipment) : undefined;
  const org = req ? st.orgs[req.to] : undefined;
  const item = s?.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  // an issuer with an account works in it: its link opens the bill there, at its seat at the company
  const mine = LIVE && !seat && !!org?.member && session ? currentMe()?.seats.find((x) => x.org === org!.id) : undefined;
  useEffect(() => {
    if (!mine || !s) return;
    void (async () => {
      if (currentMe()?.seat !== mine.person) await chooseSeat(mine.person);
      router.replace(`/trade/bl/?id=${encodeURIComponent(s.id)}`);
    })();
  }, [mine, s, router]);
  // who acts: the signed-in person in the account; on a link, the company (its signer is named when signing)
  const person = seat ? seat.person : org ? Object.values(st.people).find((p) => p.org === org.id && !p.left) : undefined;
  const back = seat && s ? { href: `/trade/shipment/?id=${encodeURIComponent(s.id)}`, label: tx("Back to the shipment", "العودة إلى الشحنة") } : { href: `/request/?t=${token}`, label: tx("Back to the request", "العودة إلى الطلب") };
  const frame = (body: React.ReactNode) => seat ? <div className="min-w-0">{body}</div> : (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1180px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-6 sm:px-8">{body}</div>
    </main>
  );
  if (LIVE && !link.ready && !link.failed) return <Loading />;
  if (mine) return <Loading />;
  // a link that ended says why, as a party's own screen does
  if (link.failed === "file_cancelled") return frame(<Card><Empty icon="inbox" title={tx("This shipment was cancelled", "أُلغيت هذه الشحنة")} sub={tx("Nothing more is needed from you for it.", "لا شيء مطلوب منكم بعد الآن لهذه الشحنة.")} /></Card>);
  if (link.failed === "link_done") return frame(<Card><Empty icon="inbox" title={tx("Nothing more is needed from you", "لا شيء مطلوب منكم بعد الآن")} sub={tx("This shipment is declared, and this link has closed.", "قُدّم البيان لهذه الشحنة، وأُغلق هذا الرابط.")} /></Card>);
  if (link.failed === "link_closed") return frame(<Card><Empty icon="inbox" title={tx("This link no longer works", "لم يعد هذا الرابط يعمل")} sub={tx("You are no longer on this shipment, or its exchange space has closed.", "لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل.")} /></Card>);

  if (!req || !s || !org || !person || !item || item.owner !== org.id && s.bl?.issuer !== org.id) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired, or the bill of lading isn't yours to issue.", "ربما انتهت صلاحيته، أو أن سند الشحن هذا لا يصدر عنكم.")} /></Card>);
  return frame(<>
    <Link href={back.href} className="-mt-2 mb-2 inline-flex items-center gap-1.5 py-2 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{back.label}</Link>
    {s.bl && (s.bl.doc || s.billKind === "ebl") ? <Editor key={`${s.bl.state}-${s.bl.version}`} s={s} st={st} org={org.id} person={person} />
      : s.billKind === "ebl" ? <Start s={s} st={st} org={org.id} person={person.id} /> : <ToRequest href={back.href} />}
  </>);
}

/** Starting the eBL: Sila's form, pre-filled from the file (in the live product it opens straight away). */
function Start({ s, st, org, person }: { s: Shipment; st: State; org: string; person: string }) {
  const { L } = useT();
  const tx = useTx();
  const started = useRef(false);
  useEffect(() => {
    if (!LIVE || started.current) return;
    started.current = true;
    startBl({ org, person }, s.id, "form");
  }, [org, person, s.id]);
  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="title text-[24px] sm:text-[28px]">{tx(`Issue the ${billOn(s).en} for ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`, `أصدروا ${billOn(s).ar} لـ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`)}</h1>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">{tx("Pre-filled from the shipment file. Add the vessel, containers and seals, send it to the shipper to check, then issue it.", "مُعبأة مسبقاً من ملف الشحنة. أضيفوا السفينة والحاويات والأختام، وأرسلوها إلى الشاحن للمراجعة، ثم أصدروها.")}</p>
      {!LIVE && <button onClick={() => startBl({ org, person }, s.id, "form")} className={cx(btn.primary, "mt-6")}><FilePen className="size-4" />{tx("Fill in the form", "املؤوا النموذج")}</button>}
    </div>
  );
}

/** Not an eBL, or nothing to amend: back to the request, where the bill is uploaded. */
function ToRequest({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => { router.replace(href); }, [router, href]);
  return <Loading />;
}

/** The draft, its check by the shipper, and issuing it. */
function Editor({ s, st, org, person }: { s: Shipment; st: State; org: string; person: Me["person"] }) {
  const { L } = useT();
  const tx = useTx();
  const kinds = useKinds(s.payment, s.collection);
  const bl = s.bl!;
  const [f, setF] = useState<BlForm>(bl);
  // the draft the server made from the whole file (this browser sees only the issuer's part of it, so the one started
  // here can lack the shipper's packing list) is the form, until the issuer edits it
  const edited = useRef(false);
  useEffect(() => { if (!edited.current) setF(bl); }, [bl]);
  // the eBL suggested but not open to this bill yet (its issuer or first holder not verified): a sea waybill, as goods
  // on open account usually travel; under a collection or a credit, on paper unless every bank named can hold an eBL
  const holder = bl.toOrder ? bl.shipper : bl.consignee;
  // (a bill made out to its consignee is a straight eBL: named so, and passed on by hand-over, never by endorsement)
  const kindOf = (k: BlKind) => k !== "ebl" || bl.toOrder ? kinds[k] : {
    name: tx("Straight eBL", "سند شحن إلكتروني اسمي"),
    hint: tx("Made out to the consignee it names: it passes on by hand-over in Sila, never by endorsement, and only that consignee takes delivery with it.", "باسم المرسل إليه المسمّى فيه: ينتقل بالتسليم في صلة لا بالتظهير، ولا يستلم البضاعة به إلا ذلك المرسل إليه.") };
  const eblOpen = eblOn() && eblReady(st, org) && eblReady(st, holder);
  const kindFor = suggestKind(s, (b) => eblReady(st, b));
  // the form the buyer and seller agreed, when the file records it, is the one issued; else the issuer chooses
  const suggested: BlKind = s.billKind ?? (kindFor === "ebl" && !eblOpen ? (s.payment === "cad" || s.payment === "lc" ? "paper" : "swb") : kindFor);
  const offered: BlKind[] = s.billKind ? [s.billKind] : (["ebl", "swb", "paper"] as BlKind[]).filter((k) => k !== "ebl" || eblOn());
  const [kind, setKind] = useState<BlKind>(bl.kind ?? suggested);
  // issuing signs Sila's eBL Rulebook for the issuer's company too, once a version (eBL Rulebook, 2.2)
  const needsRulebook = !rulebookAccepted(st.orgs[org]);
  const rulebookField = useRulebookField(st.orgs[org]);
  const [sign, setSign] = useState(false);
  const [saved, setSaved] = useState(false);
  // issuing before the shipper approved the draft: the issuer's call, recorded on the file
  const [early, setEarly] = useState(false);
  // declining an amendment the holder asked: its reason (eBL Rulebook, 11.3)
  const [decline, setDecline] = useState<string | null>(null);
  // the agent at the port of discharge, who issues the delivery order: the line's, or a forwarder abroad's (a forwarder
  // in Kuwait issues its house bill's itself)
  const [agent, setAgent] = useState<string | NewParty | undefined>(undefined);
  // the day on board as the issuer states it at issue: the draft's, unless the goods went on board another day
  const [boardDay, setBoardDay] = useState(bl.onBoard ? kwDay(bl.onBoard) : "");
  const boarded = boardDay ? onDay(bl.onBoard || s.etd, boardDay) : bl.onBoard;
  const asksAgent = LIVE && s.mode === "sea" && !(bl.house && isHome(st.orgs[org].country)) && !s.agent;
  const actor = { org, person: person.id };
  const set = (p: Partial<BlForm>) => { edited.current = true; setF((x) => ({ ...x, ...p })); setSaved(false); };
  const shipper = L(st.orgs[bl.shipper]?.short ?? { en: "", ar: "" });
  const amending = !!bl.doc && bl.state === "draft";
  // (who asked for the amendment: the eBL's holder now, by name)
  const asker = bl.doc ? st.orgs[st.docs[bl.doc]?.ebl?.holder ?? ""]?.short : undefined;
  const editable = bl.state === "draft" || bl.state === "changes";
  // the approved draft as it will be issued: with the day on board the issuer states at issue
  const shown = !editable && !amending && boarded !== bl.onBoard ? { ...f, onBoard: boarded ?? f.onBoard } : f;
  const ok = blComplete(f);
  const eblBlocked = !eblReady(st, org) ? tx("Sila is still verifying your company", "ما زالت صلة تتحقق من شركتكم") : !eblReady(st, holder) ? tx(`${L(st.orgs[holder]?.short ?? { en: "", ar: "" })} isn't verified on Sila yet`, `${L(st.orgs[holder]?.short ?? { en: "", ar: "" })} غير موثّقة في صلة بعد`) : "";
  const pay = paymentOf(s);
  const lastNote = bl.notes[bl.notes.length - 1];
  const issuedDoc = bl.doc ? st.docs[bl.doc] : undefined;

  const status = tidy(bl.state === "checking" ? tx(`With ${shipper} to check. You'll get an e-mail when they answer.`, `لدى ${shipper} للمراجعة، ويصلكم بريد عند ردّهم.`)
    : bl.state === "changes" ? tx(`${shipper} asked for a change${lastNote ? `: "${lastNote.text}"` : ""}. Edit and send it again.`, `طلب ${shipper} تعديلاً${lastNote ? `: «${lastNote.text}»` : ""}. عدّلوها وأرسلوها مجدداً.`)
    : bl.state === "approved" ? tx(`${shipper} approved the draft. Choose how to issue it.`, `اعتمد ${shipper} المسودة. اختاروا طريقة الإصدار.`)
    : bl.state === "issued" ? tx(`Issued ${{ ebl: bl.toOrder ? "as an eBL to order" : "as a straight eBL", swb: "as a sea waybill", paper: "on paper" }[bl.kind ?? "ebl"]} on ${fmtDate(issuedDoc?.at ?? "", "en")}.${issuedDoc?.ebl ? (issuedDoc.ebl.state === "surrendered" ? ` Surrendered to ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })} for delivery.` : ` Held by ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })}.`) : ""}`, `صدرت ${kindOf(bl.kind ?? "ebl").name} في ${fmtDate(issuedDoc?.at ?? "", "ar")}.${issuedDoc?.ebl ? (issuedDoc.ebl.state === "surrendered" ? ` وسُلّمت إلى ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })} لاستلام البضاعة.` : ` لدى ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })}.`) : ""}`)
    : amending ? tx(`${asker?.en ?? "The holder"} asked for this change${bl.amend ? `: "${bl.amend.text.replace(/[.\s]+$/, "")}."` : "."} Make it below and reissue the eBL as version ${bl.version + 1}, or decline it and say why.`, `طلب ${asker?.ar ?? "الحامل"} هذا التعديل${bl.amend ? `: «${bl.amend.text.replace(/[.\s]+$/, "")}».` : "."} أجروه أدناه وأعيدوا إصدار السند بالإصدار ${bl.version + 1}، أو اعتذروا عنه مع ذكر السبب.`)
    : tx(`Draft${bl.source === "pdf" ? ", read from your PDF" : ""}. Check it, add the vessel, containers and seals, then send it to ${shipper} to check.`, `مسودة${bl.source === "pdf" ? " مقروءة من ملفكم" : ""}. راجعوها وأضيفوا السفينة والحاويات والأختام ثم أرسلوها إلى ${shipper} للمراجعة.`));

  return (
    <>
      <h1 className="title text-[22px] sm:text-[26px]">{amending ? tx(`Amend the ${billOn(s).en}`, `عدّلوا ${billOn(s).ar}`) : L(docOn(s, "BL"))} <span className="ltr font-mono text-[15px] font-normal text-muted">{bl.number}</span></h1>
      <p className="mt-1 text-[13.5px] text-muted"><span className="ltr font-mono">{s.id}</span> · {L(s.goods)}</p>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
        <div className="min-w-0 space-y-5">
          <Card className={cx("px-5 py-4 text-[13.5px]", bl.state === "changes" ? "border-warn/40" : bl.state === "approved" ? "border-ok/40" : "")}>{status}</Card>
          {bl.state === "checking" && !early && <button onClick={() => setEarly(true)} className={btn.secondary}>{tx(`Issue without waiting for ${shipper}`, `أصدروها دون انتظار ${shipper}`)}</button>}
          {amending && bl.amend && (decline === null
            ? <button onClick={() => setDecline("")} className={btn.secondary}>{tx("Decline the amendment", "اعتذروا عن التعديل")}</button>
            : <Card className="space-y-2 px-5 py-4">
                <label htmlFor="bl-decline" className="block text-[13px] font-medium">{tx("Why you decline it", "سبب الاعتذار")}</label>
                <textarea id="bl-decline" rows={2} value={decline} onChange={(x) => setDecline(x.target.value)} className={field} />
                <p className="text-[12px] text-muted">{tx("The bill stands as issued. The holder reads your reason.", "يبقى السند كما صدر، ويقرأ الحامل سببكم.")}</p>
                <div className="flex gap-2"><button disabled={!decline.trim()} onClick={() => { endBlAmendment(actor, s.id, decline); setDecline(null); }} className={btn.primary}>{tx("Decline", "اعتذروا")}</button><button onClick={() => setDecline(null)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button></div>
              </Card>)}
          {(bl.state === "approved" || (bl.state === "checking" && early)) && (
            <Card>
              <CardHeader title={tx("Issue it", "أصدروها")} sub={s.billKind ? tx("The form the buyer and seller agreed, as the file records it.", "النوع الذي اتفق عليه المشتري والبائع كما يسجّله الملف.") : pay ? tx(`Suggested for goods ${{ advance: "paid in advance", open: "paid on open account", cad: "paid on a documentary collection", lc: "paid by letter of credit", ncv: "of no commercial value" }[pay.k]}: ${kindOf(suggested).name}.`, `المقترح لبضاعة ${{ advance: "مدفوعة مقدماً", open: "تُدفع بحساب مفتوح", cad: "تُدفع بتحصيل مستندي", lc: "تُدفع باعتماد مستندي", ncv: "بدون قيمة تجارية" }[pay.k]}: ${kindOf(suggested).name}.`) : undefined} />
              <div className="space-y-2 px-5 py-4">
                {offered.map((k) => {
                  const off = k === "ebl" && !!eblBlocked;
                  return (
                    <label key={k} className={cx("flex items-start gap-3 rounded-xl border px-4 py-3 text-[13px]", off ? "cursor-not-allowed opacity-60" : "cursor-pointer", kind === k ? "border-sea-400 bg-white ring-2 ring-sea-400/15" : "border-line bg-surface-solid/60")}>
                      <input type="radio" name="bl-kind" disabled={off} checked={kind === k} onChange={() => setKind(k)} className="mt-0.5 accent-sea-500" />
                      <span><span className="block font-semibold">{kindOf(k).name}{k === suggested && !s.billKind ? <span className="font-normal text-muted"> · {tx("suggested", "مقترحة")}</span> : null}</span><span className="text-muted">{off ? `${eblBlocked}.${s.billKind ? "" : ` ${tx("Issue a sea waybill or paper meanwhile.", "أصدروا مستند شحن بحرياً غير قابل للتداول، أو سند شحن ورقياً، في الأثناء.")}`}` : kindOf(k).hint}</span></span>
                    </label>
                  );
                })}
                {asksAgent && <div className="pt-2"><AgentPicker id="bl-agent" mode="sea" value={agent} onChange={setAgent} st={st} title={tx("Your agent at the port of discharge (issues the delivery order)", "وكيلكم في ميناء التفريغ (يصدر إذن التسليم)")} /></div>}
                {kind === "ebl" && <RulebookNote org={st.orgs[org]} className="pt-1 text-[12.5px] text-muted" />}
                {/* the day the goods actually went on board: the draft's day was planned (UCP 600 Art. 20(a)(ii)) */}
                {!amending && <div className="pt-2"><label className={label} htmlFor="bl-onboard-at">{tx("Shipped on board", "تاريخ الشحن على متن السفينة")}</label>
                  <input id="bl-onboard-at" type="date" value={boardDay} onChange={(e) => setBoardDay(e.target.value)} className={field} /></div>}
                <button disabled={(kind === "ebl" && !!eblBlocked) || !partyOk(agent) || !onBoardYet({ onBoard: boarded })} onClick={() => setSign(true)} className={cx(btn.primary, "mt-2 w-full")}>{tx("Sign and issue", "وقّعوا وأصدروا")}</button>
                {!onBoardYet({ onBoard: boarded }) && <p className="text-[12.5px] text-muted">{tx(`The goods go on board on ${fmtDate(boarded, "en")}. The bill is issued once they are.`, `تُشحن البضاعة في ${fmtDate(boarded, "ar")}. ويصدر سند الشحن بعد شحنها.`)}</p>}
              </div>
            </Card>
          )}
          {/* once issued, the bill is the record: the form behind it goes away */}
          {!(bl.state === "issued" && !amending) && <Card className="p-5">
            <BlFields f={shown} set={set} s={s} st={st} readOnly={!editable} titleFixed={amending} />
            {editable && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <button onClick={() => { saveBl(actor, s.id, blEdits(f)); setSaved(true); }} className={btn.secondary}>{saved ? tx("Saved", "حُفظت") : tx("Save", "احفظوا")}</button>
                {amending
                  ? <button disabled={!ok} onClick={() => { saveBl(actor, s.id, blEdits(f)); setSign(true); }} className={btn.primary}>{tx(`Reissue as version ${bl.version + 1}`, `أعيدوا إصدارها (الإصدار ${bl.version + 1})`)}</button>
                  : <button disabled={!ok} onClick={() => { saveBl(actor, s.id, blEdits(f)); sendBlForCheck(actor, s.id); }} className={btn.primary}><Send className="size-4" />{tx(`Send to ${shipper} to check`, `أرسلوها إلى ${shipper} للمراجعة`)}</button>}
                {!ok && <span className="text-[12.5px] text-muted">{tx("Number, booking, vessel, voyage, port of loading, on-board date, packages, containers and seals first.", "الرقم والحجز والسفينة والرحلة وميناء الشحن وتاريخ الشحن والطرود والحاويات والأختام أولاً.")}</span>}
              </div>
            )}
          </Card>}
        </div>
        <div className="xl:sticky xl:top-6 xl:self-start">
          <div className="mb-2 text-[13px] font-semibold">{bl.state === "issued" && !amending ? tx("As issued", "كما صدرت") : tx("As it will be issued", "كما ستصدر")}</div>
          <BlPaper f={shown} st={st} kind={bl.state === "approved" || early ? kind : bl.kind ?? kind} />
        </div>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" act={{ name: "issueBl", subject: s.id }}
        signer={{ name: person.name, role: person.role, org: st.orgs[org].name, unnamed: person.unnamed }}
        title={amending ? tx(`Reissue ${bl.number} as version ${bl.version + 1}`, `إعادة إصدار ${bl.number} (الإصدار ${bl.version + 1})`) : tx(`Issue ${bl.number}: ${kindOf(kind).name}`, `إصدار ${bl.number}: ${kindOf(kind).name}`)}
        fields={[{ label: tx("Number", "الرقم"), value: bl.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Issued as", "نوع الإصدار"), value: kindOf(amending ? bl.kind ?? kind : kind).name }, ...(!amending && bl.state !== "approved" ? [{ label: tx("Draft", "المسودة"), value: tx(`Not approved by ${shipper}`, `لم يعتمدها ${shipper}`) }] : []), { label: tx("To", "إلى"), value: L(st.orgs[bl.shipper]?.name ?? { en: "", ar: "" }) }, { label: tx("Vessel", "السفينة"), value: `${f.vessel} · ${f.voyage}` }, ...(!amending && boarded ? [{ label: tx("Shipped on board", "تاريخ الشحن على متن السفينة"), value: tx(fmtDate(boarded, "en"), fmtDate(boarded, "ar")) }] : []), ...(kind === "ebl" ? rulebookField : [])]}
        confirmLabel={amending ? tx("Reissue", "أعيدوا الإصدار") : tx("Issue", "أصدروا")}
        onSigned={() => issueBl(actor, s.id, amending ? bl.kind ?? kind : kind, needsRulebook, asksAgent ? agent : undefined, !amending && boarded !== bl.onBoard ? boarded : undefined)} />
    </>
  );
}

