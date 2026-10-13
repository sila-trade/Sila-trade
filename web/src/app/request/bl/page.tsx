"use client";
import { viewFor } from "@/lib/sila/view";
import { LIVE } from "@/lib/mode";
import { Loading, useLinkState } from "@/components/live";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, FilePen, FileUp, LoaderCircle, ScanText, Send, Sparkles } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { tidy } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { SignDrawer } from "@/components/sign-drawer";
import { BlFields, BlPaper, OriginalsHow, useKinds } from "@/components/sila/bill";
import { AgentPicker, partyOk } from "@/components/sila/sailing";
import type { NewParty } from "@/lib/sila/actions";
import { useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Empty } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { PAYMENTS } from "@/lib/sila/catalog";
import { blComplete, suggestKind } from "@/lib/sila/engine";
import { eblReady, issueBl, onBoardYet, saveBl, sendBlForCheck, startBl, useSila } from "@/lib/sila/store";
import { blEdits } from "@/lib/sila/actions";
import type { BlForm, BlKind, Originals, Shipment, State } from "@/lib/sila/types";
import { isHome } from "@/lib/sila/home";

/**
 * The issuer's page for the bill of lading (research/13): the forwarder for a house bill, or the shipping line. It
 * starts from Sila's form, pre-filled from the file, or from the issuer's own PDF; the shipper checks the draft; the
 * issuer signs it as an eBL, a sea waybill or paper. An amendment the holder asks for comes back here.
 */
function Inner() {
  const token = useSearchParams().get("t") ?? "";
  const all = useSila();
  const link = useLinkState(token);
  const { lang } = useT();
  const tx = useTx();
  const req0 = all.requests.find((r) => r.token === token);
  // what the party the link is for may see (docs/adr/0014)
  const st = useMemo(() => (req0 ? viewFor(all, req0.to) : all), [all, req0]);
  const req = st.requests.find((r) => r.token === token);
  const s = req ? st.shipments.find((x) => x.id === req.shipment) : undefined;
  const org = req ? st.orgs[req.to] : undefined;
  const item = s?.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const frame = (body: React.ReactNode) => (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1180px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <LangToggle className="ms-auto rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-6 sm:px-8">{body}</div>
    </main>
  );
  if (LIVE && !link.ready && !link.failed) return <Loading />;

  if (!req || !s || !org || !item || item.owner !== org.id && s.bl?.issuer !== org.id) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired, or the bill of lading isn't yours to issue.", "ربما انتهت صلاحيته، أو أن هذه البوليصة لا تصدر عنكم.")} /></Card>);
  return frame(<>
    <Link href={`/request/?t=${token}`} className="-mt-2 mb-2 inline-flex items-center gap-1.5 py-2 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back to the request", "العودة إلى الطلب")}</Link>
    {s.bl ? <Editor key={`${s.bl.state}-${s.bl.version}`} s={s} st={st} org={org.id} /> : <Start s={s} st={st} org={org.id} />}
  </>);
}

/** Starting the bill: Sila's form, pre-filled, or the issuer's own PDF read into the same form. */
function Start({ s, st, org }: { s: Shipment; st: State; org: string }) {
  const { L } = useT();
  const tx = useTx();
  const [reading, setReading] = useState(false);
  const person = Object.values(st.people).find((p) => p.org === org && !p.left)!;
  // the live product starts from the form alone: one way in is no choice, so the form opens straight away
  const started = useRef(false);
  useEffect(() => {
    if (!LIVE || started.current) return;
    started.current = true;
    startBl({ org, person: person.id }, s.id, "form");
  }, [org, person.id, s.id]);
  useEffect(() => {
    if (!reading) return;
    const t = setTimeout(() => startBl({ org, person: person.id }, s.id, "pdf"), 1100);
    return () => clearTimeout(t);
  }, [reading, org, person.id, s.id]);
  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="title text-[24px] sm:text-[28px]">{tx(`Issue the bill of lading for ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`, `أصدر بوليصة الشحن لـ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}`)}</h1>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">{tx("Pre-filled from the shipment file. Add the vessel, containers and seals, send it to the shipper to check, then issue it.", "مُعبأة مسبقاً من ملف الشحنة. أضيفوا السفينة والحاويات والأختام، وأرسلوها إلى الشاحن للمراجعة، ثم أصدروها.")}</p>
      {reading ? (
        <Card className="mt-6 flex flex-col items-center gap-3 py-10 text-center">
          <span className="relative grid size-16 place-items-center"><span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30" /><ScanText className="relative size-8 text-sea-600" strokeWidth={1.4} /></span>
          <div className="text-[13.5px] font-semibold">{tx("Reading your bill of lading…", "جارٍ قراءة بوليصتكم…")}</div>
          <LoaderCircle className="size-4 animate-spin text-faint" />
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <button onClick={() => startBl({ org, person: person.id }, s.id, "form")} className="flex flex-col items-start gap-2 rounded-xl border border-sea-300 bg-white p-5 text-start shadow-[0_8px_24px_-18px_rgb(6_18_42/0.35)] hover:border-sea-400">
            <FilePen className="size-6 text-sea-600" strokeWidth={1.6} />
            <span className="text-[15px] font-semibold">{tx("Fill in the form", "املأوا النموذج")}</span>
            <span className="text-[13px] text-muted">{tx("Pre-filled from the file. Most of it is already there.", "معبّأ من الملف، ومعظمه جاهز.")}</span>
          </button>
          {!LIVE && <div className="flex flex-col items-start gap-2 rounded-xl border border-line bg-surface-solid/70 p-5">
            <FileUp className="size-6 text-sea-600" strokeWidth={1.6} />
            <span className="text-[15px] font-semibold">{tx("Start from your own PDF", "ابدأوا من ملف PDF لديكم")}</span>
            <span className="text-[13px] text-muted">{tx("The bill your system prints. Sila reads it into the same form for you to check.", "البوليصة التي يطبعها نظامكم، تقرؤها صلة في النموذج نفسه لتراجعوه.")}</span>
            <div className="mt-1 flex flex-wrap gap-2">
              <label className={cx(btn.secondary, "cursor-pointer px-3 py-1.5")}><FileUp className="size-4" />{tx("Choose the file", "اختاروا الملف")}<input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) setReading(true); }} /></label>
              <button onClick={() => setReading(true)} className={cx(btn.ghost, "px-3 py-1.5")}><Sparkles className="size-4" />{tx("Use an example", "استخدموا مثالاً")}</button>
            </div>
          </div>}
        </div>
      )}
    </div>
  );
}

/** The draft, its check by the shipper, and issuing it. */
function Editor({ s, st, org }: { s: Shipment; st: State; org: string }) {
  const { L } = useT();
  const tx = useTx();
  const kinds = useKinds(s.payment);
  const bl = s.bl!;
  const [f, setF] = useState<BlForm>(bl);
  // the eBL suggested but not open to this bill yet (its issuer or first holder not verified): a sea waybill, as goods
  // on open account usually travel; under a collection or a credit, on paper unless every bank named can hold an eBL
  const holder = bl.toOrder ? bl.shipper : bl.consignee;
  const eblOpen = eblReady(st, org) && eblReady(st, holder);
  const kindFor = suggestKind(s, (b) => eblReady(st, b));
  // the form the buyer and seller agreed, when the file records it, is the one issued; else the issuer chooses
  const suggested: BlKind = s.billKind ?? (kindFor === "ebl" && !eblOpen ? (s.payment === "cad" || s.payment === "lc" ? "paper" : "swb") : kindFor);
  const offered: BlKind[] = s.billKind ? [s.billKind] : ["ebl", "swb", "paper"];
  const [kind, setKind] = useState<BlKind>(bl.kind ?? suggested);
  const [terms, setTerms] = useState(!!st.orgs[org].eblTerms);
  const [sign, setSign] = useState(false);
  const [saved, setSaved] = useState(false);
  // issuing before the shipper approved the draft: the issuer's call, recorded on the file
  const [early, setEarly] = useState(false);
  // the agent at the port of discharge, who issues the delivery order: the line's, or a forwarder abroad's (a forwarder
  // in Kuwait issues its house bill's itself)
  const [agent, setAgent] = useState<string | NewParty | undefined>(undefined);
  // on paper: how the originals travel, as the shipper instructed (through the banks when they are paid through them)
  const [originals, setOriginals] = useState<Originals["how"]>(s.payment === "lc" || s.payment === "cad" ? "bank" : "courier");
  const asksAgent = LIVE && s.mode === "sea" && !(bl.house && isHome(st.orgs[org].country)) && !s.agent;
  const person = Object.values(st.people).find((p) => p.org === org && !p.left)!;
  const actor = { org, person: person.id };
  const set = (p: Partial<BlForm>) => { setF((x) => ({ ...x, ...p })); setSaved(false); };
  const shipper = L(st.orgs[bl.shipper]?.short ?? { en: "", ar: "" });
  const amending = !!bl.doc && bl.state === "draft";
  const editable = bl.state === "draft" || bl.state === "changes";
  const ok = blComplete(f);
  const eblBlocked = !eblReady(st, org) ? tx("Sila is still verifying your company", "ما زالت صلة تتحقق من شركتكم") : !eblReady(st, holder) ? tx(`${L(st.orgs[holder]?.short ?? { en: "", ar: "" })} isn't verified on Sila yet`, `${L(st.orgs[holder]?.short ?? { en: "", ar: "" })} غير موثّقة في صلة بعد`) : "";
  const pay = PAYMENTS.find((p) => p.k === s.payment);
  const lastNote = bl.notes[bl.notes.length - 1];
  const issuedDoc = bl.doc ? st.docs[bl.doc] : undefined;

  const status = tidy(bl.state === "checking" ? tx(`With ${shipper} to check. You'll get an e-mail when they answer.`, `لدى ${shipper} للمراجعة، ويصلكم بريد عند ردّهم.`)
    : bl.state === "changes" ? tx(`${shipper} asked for a change${lastNote ? `: "${lastNote.text}"` : ""}. Edit and send it again.`, `طلب ${shipper} تعديلاً${lastNote ? `: «${lastNote.text}»` : ""}. عدّلوها وأرسلوها مجدداً.`)
    : bl.state === "approved" ? tx(`${shipper} approved the draft. Choose how to issue it.`, `اعتمد ${shipper} المسودة. اختاروا طريقة الإصدار.`)
    : bl.state === "issued" ? tx(`Issued ${{ ebl: "as an eBL to order", swb: "as a sea waybill", paper: "on paper" }[bl.kind ?? "ebl"]} on ${fmtDate(issuedDoc?.at ?? "", "en")}.${issuedDoc?.ebl ? ` Held by ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })}.` : ""}`, `صدرت ${kinds[bl.kind ?? "ebl"].name} في ${fmtDate(issuedDoc?.at ?? "", "ar")}.${issuedDoc?.ebl ? ` لدى ${L(st.orgs[issuedDoc.ebl.holder]?.short ?? { en: "", ar: "" })}.` : ""}`)
    : amending ? tx(`Amendment asked${bl.amend ? `: "${bl.amend.text}"` : ""}. Make it, then reissue as version ${bl.version + 1}.`, `طُلب تعديل${bl.amend ? `: «${bl.amend.text}»` : ""}. أجروه ثم أعيدوا إصدارها (الإصدار ${bl.version + 1}).`)
    : tx(`Draft${bl.source === "pdf" ? ", read from your PDF" : ""}. Check it, add the vessel, containers and seals, then send it to ${shipper} to check.`, `مسودة${bl.source === "pdf" ? " مقروءة من ملفكم" : ""}. راجعوها وأضيفوا السفينة والحاويات والأختام ثم أرسلوها إلى ${shipper} للمراجعة.`));

  return (
    <>
      <h1 className="title text-[22px] sm:text-[26px]">{amending ? tx("Amend the bill of lading", "عدّلوا بوليصة الشحن") : tx("Bill of lading", "بوليصة الشحن")} <span className="ltr font-mono text-[15px] font-normal text-muted">{bl.number}</span></h1>
      <p className="mt-1 text-[13.5px] text-muted"><span className="ltr font-mono">{s.id}</span> · {L(s.goods)}</p>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
        <div className="min-w-0 space-y-5">
          <Card className={cx("px-5 py-4 text-[13.5px]", bl.state === "changes" ? "border-warn/40" : bl.state === "approved" ? "border-ok/40" : "")}>{status}</Card>
          {bl.state === "checking" && !early && <button onClick={() => setEarly(true)} className={btn.secondary}>{tx(`Issue without waiting for ${shipper}`, `أصدروها دون انتظار ${shipper}`)}</button>}
          {(bl.state === "approved" || (bl.state === "checking" && early)) && (
            <Card>
              <CardHeader title={tx("Issue it", "أصدروها")} sub={s.billKind ? tx("The form the buyer and seller agreed, as the file records it.", "النوع الذي اتفق عليه المشتري والبائع كما يسجّله الملف.") : pay ? tx(`Suggested for goods ${{ advance: "paid in advance", open: "paid on open account", cad: "paid cash against documents", lc: "paid by letter of credit" }[pay.k]}: ${kinds[suggested].name}.`, `المقترح لبضاعة ${{ advance: "مدفوعة مقدماً", open: "تُدفع بحساب مفتوح", cad: "تُدفع مقابل المستندات", lc: "تُدفع باعتماد مستندي" }[pay.k]}: ${kinds[suggested].name}.`) : undefined} />
              <div className="space-y-2 px-5 py-4">
                {offered.map((k) => {
                  const off = k === "ebl" && !!eblBlocked;
                  return (
                    <label key={k} className={cx("flex items-start gap-3 rounded-xl border px-4 py-3 text-[13px]", off ? "cursor-not-allowed opacity-60" : "cursor-pointer", kind === k ? "border-sea-400 bg-white ring-2 ring-sea-400/15" : "border-line bg-surface-solid/60")}>
                      <input type="radio" name="bl-kind" disabled={off} checked={kind === k} onChange={() => setKind(k)} className="mt-0.5 accent-sea-500" />
                      <span><span className="block font-semibold">{kinds[k].name}{k === suggested && !s.billKind ? <span className="font-normal text-muted"> · {tx("suggested", "مقترحة")}</span> : null}</span><span className="text-muted">{off ? `${eblBlocked}.${s.billKind ? "" : ` ${tx("Issue a sea waybill or paper meanwhile.", "أصدروا بوليصة غير قابلة للتداول أو ورقية في الأثناء.")}`}` : kinds[k].hint}</span></span>
                    </label>
                  );
                })}
                {kind === "paper" && !amending && <div className="pt-2"><OriginalsHow id="bl-how" value={originals} onChange={setOriginals} /></div>}
                {asksAgent && <div className="pt-2"><AgentPicker id="bl-agent" value={agent} onChange={setAgent} st={st} title={tx("Your agent at the port of discharge (issues the delivery order)", "وكيلكم في ميناء التفريغ (يصدر إذن التسليم)")} /></div>}
                {kind === "ebl" && !st.orgs[org].eblTerms && <label className="flex items-start gap-2.5 pt-1 text-[12.5px] text-muted"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 size-4 accent-sea-500" />{tx("We accept Sila's eBL terms, for this and future bills of lading.", "نقبل شروط صلة للبوليصة الإلكترونية لهذه البوليصة وما يليها.")}</label>}
                <button disabled={(kind === "ebl" && (!terms || !!eblBlocked)) || !partyOk(agent) || !onBoardYet(bl)} onClick={() => setSign(true)} className={cx(btn.primary, "mt-2 w-full")}>{tx("Sign and issue", "وقّعوا وأصدروا")}</button>
                {!onBoardYet(bl) && <p className="text-[12.5px] text-muted">{tx(`The goods go on board on ${fmtDate(bl.onBoard, "en")}: the bill is issued once they are.`, `تُشحن البضاعة في ${fmtDate(bl.onBoard, "ar")}: تصدر البوليصة بعد شحنها.`)}</p>}
              </div>
            </Card>
          )}
          {/* once issued, the bill is the record: the form behind it goes away */}
          {!(bl.state === "issued" && !amending) && <Card className="p-5">
            <BlFields f={f} set={set} s={s} st={st} readOnly={!editable} />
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
          <BlPaper f={f} st={st} kind={bl.state === "approved" || early ? kind : bl.kind ?? kind} />
        </div>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" act={{ name: "issueBl", subject: s.id }}
        signer={{ name: person.name, role: person.role, org: st.orgs[org].name, unnamed: person.unnamed }}
        title={amending ? tx(`Reissue ${bl.number} as version ${bl.version + 1}`, `إعادة إصدار ${bl.number} (الإصدار ${bl.version + 1})`) : tx(`Issue ${bl.number}: ${kinds[kind].name}`, `إصدار ${bl.number}: ${kinds[kind].name}`)}
        fields={[{ label: tx("Number", "الرقم"), value: bl.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Issued as", "نوع الإصدار"), value: kinds[amending ? bl.kind ?? kind : kind].name }, ...(!amending && bl.state !== "approved" ? [{ label: tx("Draft", "المسودة"), value: tx(`Not approved by ${shipper}`, `لم يعتمدها ${shipper}`) }] : []), { label: tx("To", "إلى"), value: L(st.orgs[holder]?.name ?? { en: "", ar: "" }) }, { label: tx("Vessel", "السفينة"), value: `${f.vessel} · ${f.voyage}` }]}
        confirmLabel={amending ? tx("Reissue", "أعيدوا الإصدار") : tx("Issue", "أصدروا")}
        onSigned={() => issueBl(actor, s.id, amending ? bl.kind ?? kind : kind, terms, asksAgent ? agent : undefined, !amending && kind === "paper" ? originals : undefined)} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>;
}
