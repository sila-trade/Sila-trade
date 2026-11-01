"use client";
import { afterFilingOn, agenciesOn } from "@/lib/sila/env";
import Link from "next/link";
import { HOME } from "@/lib/sila/home";
import { WcoDownload } from "@/components/sila/wco";
import { approveBlockers, flags, prepareBlockers, refusals } from "@/lib/sila/procedure";
import { GoAhead } from "@/components/sila/go-ahead";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, CircleX, Copy, FileCheck2, FileDown, FileUp, PenLine, ShieldAlert, TriangleAlert } from "lucide-react";
import { btn, Card, CardHeader, cx, Empty, field, More } from "@/components/ui";
import { HasOwnBack } from "@/components/shell";
import { OrgLine, RouteLine, useTx } from "@/components/sila/bits";
import { StepList } from "@/components/sila/steps";
import { AfterFiling } from "@/components/sila/after-filing";
import { EndingCard } from "@/components/sila/ending";
import { dutySaid, filingDocs, gccClaimUnmet, govChecks, reportIdOf, SHEET_GROUPS, sheetDuty, sheetRows, tariffQty } from "@/lib/sila/filing";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate, fmtFils, fmtFilsNum, fmtNum } from "@/lib/format";
import { lineName, lineOf } from "@/lib/sila/tariff";
import { SaveFile } from "@/components/live/file";
import { AGENT_NAME, COUNTRY, docOn, packagesIn } from "@/lib/sila/catalog";
import { docOf, goodsLines, isOpen, shippedInvoice } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { isLicensed, teamOf } from "@/lib/sila/roles";
import { canRecordRelease } from "@/lib/sila/policy";
import { approveDeclaration, prepareDeclaration, recordFiled, recordRelease } from "@/lib/sila/store";
import type { Doc, Shipment } from "@/lib/sila/types";
import { arN, lowerFirst, plainText, unitIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { uploadChosen, useFileById } from "@/lib/live/state";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { TermHelp } from "@/components/sila/explain";
import { useTariff } from "@/components/sila/tariff-codes";

/** A document's file saved under what it is: "SF-26-01016 Commercial invoice INV-0412.pdf". */
const savedName = (s: Shipment, d: Doc) => {
  const ext = /\.[a-z0-9]{2,5}$/i.exec(d.file?.name ?? "")?.[0] ?? (d.file?.mime === "application/pdf" ? ".pdf" : "");
  return `${s.id} ${docOn(s, d.type).en} ${d.number}`.replace(/[\\/:*?"<>|]+/g, "-").trim() + ext;
};

/** A reference with an Arabic date after it ("IHK-K-26-0418821 · 23 أكتوبر 2026"): only the reference reads left to right. */
const mixed = (v: string) => /[\u0600-\u06FF]/.test(v) && v.includes(" · ");

function CopyBtn({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(plainText(value)).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className="shrink-0 rounded-md p-1 text-faint hover:bg-surface-2 hover:text-fg" aria-label="copy">
      {done ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
    </button>
  );
}

/**
 * The declaration sheet: the data for MicroClear, built from the checked documents, with the maker/checker steps. Sila
 * isn't connected to MicroClear: the licensed broker's approval is Sila's last step, and the broker keys the values
 * there and attaches the filing package. What MicroClear gives back stays in MicroClear.
 */

function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  // the whole tariff, for each line's rate and unit
  useTariff();
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const [filedNo, setFiledNo] = useState("");
  // MicroClear's printout, when the broker takes the number from it: read here, kept on the file as the declaration
  const [printout, setPrintout] = useState<{ name: string; size: number; sha256: string; mime: string } | null>(null);
  const [readNote, setReadNote] = useState<"reading" | "read" | "none" | "failed" | null>(null);
  const fromPrintout = async (fs: File[]) => {
    if (!fs.length) return;
    setReadNote("reading");
    try {
      const { up } = await uploadChosen(fs);
      setPrintout(up);
      const r = await api<{ number?: string }>("POST", "/api/reader/declaration", { sha256: up.sha256 });
      if (r.number) { setFiledNo(r.number); setReadNote("read"); } else setReadNote("none");
    } catch { setReadNote("failed"); }
  };

  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return waiting ? null : <Card><Empty icon="drafts" title={tx("File not found", "الملف غير موجود")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  const d = s.declaration;
  const imp = st.orgs[s.importer];
  // the goods the declaration states: the file's lines (of an invoice shipped in parts, the part this file carries)
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL"), shipped = shippedInvoice(st, s) ?? inv;
  const lines = inv?.lines?.length ? goodsLines(st, s) : [];
  const src = (doc?: Doc) => doc ? <span className="whitespace-nowrap text-[12px] text-faint">{L(docOn(s, doc.type, "short"))}{doc.version > 1 ? ` v${doc.version}` : ""}</span> : null;
  const history = (hs: string) => st.shipments.filter((o) => o.id !== s.id && o.importer === s.importer && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.lines?.some((l) => l.hs === hs))).length;
  const n = (x: number) => fmtNum(x, lang);
  const header = sheetRows(st, s, me.org, { L, tx, lang }), duty = dutySaid(st, s, { L, tx, lang });
  const attached = filingDocs(st, s);
  const est = sheetDuty(st, s);
  // (a GCC line whose duty-free claim the certificate doesn't bear out says so beside its 0%, as the duty above does)
  const unmet = gccClaimUnmet(st, s);
  const gccRate = tx(unmet ? "0% GCC: claim not met" : "0% GCC", unmet ? "0% خليجي: لم يثبت الإعفاء" : "0% خليجي");
  const reportId = reportIdOf(s);
  const pkg = `/broker/package/?id=${s.id}`;
  const hasCoo = s.checklist.some((i) => i.type === "COO");
  const who = (p?: string) => L(st.people[p ?? ""]?.name ?? { en: "", ar: "" });
  const when = (iso?: string) => (iso ? fmtDate(iso, lang, true) : "");
  // what the procedure still has open before preparing (procedure.ts): the broker may go ahead past it, and the file
  // records what was open
  const toPrepare = d.state === "not_ready" ? prepareBlockers(st, s, me.actor) : [];
  const approver = me.licensed ? undefined : teamOf(st, me.person).find(isLicensed);
  // what holds the approval: the client's appointment for this shipment, a required document not in, a plain error a
  // check found, a document back for correction, the arrival date the transport document brings
  const toApprove = d.state === "draft" ? approveBlockers(st, s, me.actor) : [];
  // (a licensed broker's signing prepares and approves in one go: what would hold the approval holds the signing, the
  // delivery order by sea and air)
  const ahead = d.state === "not_ready" && me.licensed && !refusals(toPrepare).length ? refusals(approveBlockers(st, { ...s, declaration: { ...d, state: "draft" } }, me.actor)) : [];
  const held = [...refusals(toApprove), ...ahead].filter((x) => x.code !== "not_licensed");
  // a difference a check only flags: the licensed broker sees it before signing, and may approve past it
  const flagged = toApprove.filter((x) => x.code === "flagged" || x.code === "to_confirm" || ((x.code === "missing" || x.code === "not_released") && !held.includes(x)));
  // by sea and air MicroClear files it against the delivery order, which the shipping agent issues after arrival
  const noOrder = (d.state === "draft" || d.state === "not_ready") && s.mode !== "land" && s.checklist.some((i) => i.type === "DO" && isOpen(i));

  // where the declaration stands, in one line: who acts next
  const status = d.state === "not_ready" || d.state === "draft"
    ? (me.licensed ? (held.some((x) => x.code === "no_delivery_order") ? tx("Approve and sign once the delivery order is in", "اعتمدوه ووقّعوه بعد ورود إذن التسليم")
      : held.length ? tx("Not ready to sign yet", "لا يوقَّع بعد")
      : !toPrepare.length ? tx("Ready for you to approve and sign", "جاهز لاعتمادكم وتوقيعكم") : tx(`Ready to sign once ${toPrepare.length} more ${toPrepare.length === 1 ? "is" : "are"} in`, `جاهز للتوقيع بعد اكتمال ${toPrepare.length}`))
      : tx(`Waiting for ${L(approver?.name ?? { en: "a licensed broker", ar: "مخلّص مرخّص" })} to approve and sign`, `بانتظار اعتماد ${L(approver?.name ?? { en: "a licensed broker", ar: "مخلّص مرخّص" })} وتوقيعه`))
    : d.state === "approved" ? tx("Approved. File it in the customs system, then record its number here", "معتمد. قدّموه في النظام الجمركي ثم سجّلوا رقمه هنا")
    // filed: the last step says so, with the customs system's number
    : undefined;

  // the steps: approve and sign (Sila fills the sheet in: nothing to prepare; the owner, 2 November), filing in MicroClear
  // from this sheet, recorded here with MicroClear's number, and the release
  const order = ["draft", "approved"] as const;
  const noOk = /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(filedNo.trim());
  // a file recorded further along before Sila stopped at the approval: every step done
  // (filed: the release is the step in hand until the importer or the broker marks it)
  const stateAt = d.state === "not_ready" ? "draft" : d.state;
  const at = d.release ? order.length + 1 : order.indexOf(stateAt as (typeof order)[number]) < 0 ? order.length : order.indexOf(stateAt as (typeof order)[number]);
  const steps: { now: string; done: string; hint: string; meta?: React.ReactNode; body?: React.ReactNode }[] = [
    {
      now: tx("Approve and sign", "الاعتماد والتوقيع"), done: tx("Approved and signed", "اعتُمد ووُقّع"),
      hint: tx("Sila fills it in from the checked documents; a licensed broker checks it and signs.", "تملؤه صلة من المستندات المفحوصة، ويراجعه مخلّص مرخّص ويوقّع."),
      meta: d.approvedBy && <>{who(d.approvedBy)} · {when(d.approvedAt)}</>,
      body: me.licensed
        ? <>{refusals(toPrepare).length ? <p className="text-muted">{L(refusals(toPrepare)[0].reason)}</p>
            : <p className="text-muted">{!toPrepare.length ? tx("Every document is in and checked. Review what you sign: the values and the documents as filed.", "اكتملت المستندات وفُحصت كلها. راجعوا ما توقّعونه: القيم والمستندات كما تُقدَّم.") : tx("What's still open is listed on this sheet: sign once it's in.", "ما لم يكتمل مذكور في هذه الورقة: وقّعوا بعد اكتماله.")}</p>}
          {/* the arrival comes with the transport document, from whoever books the carriage: until then, not approvable */}
          {held.length > 0 && <ul className="space-y-1.5 rounded-xl bg-warn-soft px-3 py-2.5 text-[12.5px] text-fg">{held.map((x, i) => <li key={i}>{L(x.reason)}</li>)}</ul>}
          {flagged.map((x, i) => <p key={i} className="text-[12.5px] text-warn">{L(x.reason)}</p>)}
          {!held.length && noOrder && <p className="text-muted">{tx(`The customs system files it against the delivery order, which ${AGENT_NAME[s.mode === "air" ? "air" : "sea"].en} issues when the goods arrive: approve it once the order is in.`, `يُقدَّم في النظام الجمركي مقابل إذن التسليم الذي يصدره ${AGENT_NAME[s.mode === "air" ? "air" : "sea"].ar} عند وصول البضاعة: اعتمدوه بعد وروده.`)}</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href={pkg} className={cx(btn.secondary, "w-full")}><FileDown className="size-4" />{tx("Review the filing package", "راجعوا ملف التقديم")}</Link>
            {/* (from the sheet as Sila filled it in: past what only flags, once confirmed; signing prepares and approves) */}
            {d.state === "not_ready"
              ? <GoAhead disabled={held.length > 0} open={flags(toPrepare)} listed anyway={tx("Sign it anyway", "وقّعوه على أي حال")} onGo={() => setSign(true)} className={cx(btn.primary, "w-full")}><PenLine className="size-4" />{tx("Approve and sign", "اعتمدوا ووقّعوا")}</GoAhead>
              : <button disabled={held.length > 0} onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}><PenLine className="size-4" />{tx("Approve and sign", "اعتمدوا ووقّعوا")}</button>}
          </div></>
        // (without the licence: it passes the sheet to the brokerage's licensed brokers, who are told)
        : d.state === "draft"
          ? <p className="text-muted">{tx(`Only a licensed broker approves and signs it${approver ? `: ${L(approver.name)} has been told` : ""}.`, `لا يعتمده ويوقّعه إلا مخلّص مرخّص${approver ? `، وقد أُبلغ ${L(approver.name)}` : ""}.`)}</p>
          : <><p className="text-muted">{tx("Only a licensed broker approves and signs it.", "لا يعتمده ويوقّعه إلا مخلّص مرخّص.")}</p>
            <GoAhead open={flags(toPrepare)} listed anyway={tx("Send it anyway", "أرسلوه على أي حال")} onGo={() => prepareDeclaration(me.actor, s.id)} className={cx(btn.primary, "w-full")}><FileCheck2 className="size-4" />{tx("Send to a licensed broker to sign", "أرسلوه إلى مخلّص مرخّص للتوقيع")}</GoAhead></>,
    },
    {
      now: tx("File in the customs system", "التقديم في النظام الجمركي"), done: tx("Filed in the customs system", "قُدّم في النظام الجمركي"),
      hint: tx("Key the values below into the customs system, attach the filing package or each document on its own, then record the temporary declaration number the customs system gives.", "أدخلوا القيم أدناه في النظام الجمركي وأرفقوا ملف التقديم أو كل مستند على حدة، ثم سجّلوا رقم البيان المؤقت الذي يعطيه النظام الجمركي."),
      meta: d.tempNo && <><span className="ltr font-mono">{d.tempNo}</span>{d.filedAt && <> · {when(d.filedAt)}</>}</>,
      body: <>
        <p className="text-muted">{tx("In the customs system, key the values below and attach the filing package.", "في النظام الجمركي، أدخلوا القيم أدناه وأرفقوا ملف التقديم.")}{duty ? ` ${tx("Sila's duty estimate", "تقدير صلة للرسوم")}: ${lowerFirst(duty)}.` : ""}</p>
        {/* the Ministry of Foreign Affairs' attestation is requested in the customs system itself, before the declaration is
            created (Customs Instruction 24/2024, in force from 2 June 2024 under 28/2024): the broker holds the documents */}
        <p className="text-muted">{hasCoo
          ? tx("Before you create the declaration, send the invoice and the certificate of origin for the Ministry of Foreign Affairs' electronic attestation through the customs system, and attach the attested request to the declaration (Customs Instruction 24/2024).", "قبل إنشاء البيان، أرسلوا الفاتورة وشهادة المنشأ للتصديق الإلكتروني لدى وزارة الخارجية من خلال النظام الجمركي، وأرفقوا طلب التصديق المعتمد بالبيان (التعليمات الجمركية 24/2024).")
          : tx("Before you create the declaration, send the invoice for the Ministry of Foreign Affairs' electronic attestation through the customs system, and attach the attested request to the declaration (Customs Instruction 24/2024).", "قبل إنشاء البيان، أرسلوا الفاتورة للتصديق الإلكتروني لدى وزارة الخارجية من خلال النظام الجمركي، وأرفقوا طلب التصديق المعتمد بالبيان (التعليمات الجمركية 24/2024).")}</p>
        <Link href={pkg} className={cx(btn.secondary, "w-full")}><FileDown className="size-4" />{tx("Open the filing package", "افتحوا ملف التقديم")}</Link>
        <form onSubmit={(e) => { e.preventDefault(); if (noOk) recordFiled(me.actor, s.id, filedNo.trim(), ...(printout ? [printout] : [])); }} className="mt-3 space-y-2 border-t border-line pt-3">
          <label htmlFor="filed-no" className="block text-[12.5px] font-medium text-fg">{tx("Temporary declaration number in the customs system", "رقم البيان المؤقت في النظام الجمركي")}</label>
          <input id="filed-no" value={filedNo} onChange={(e) => setFiledNo(e.target.value)} autoComplete="off" spellCheck={false} className={cx(field, "ltr font-mono")} />
          {LIVE && <>
            <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-accent-text">
              <FileUp className="size-4" />{printout ? tx(`Printout: ${printout.name}`, `المطبوع: ${printout.name}`) : tx("Or take it from the customs system's printout", "أو خذوه من مطبوع النظام الجمركي")}
              <input type="file" accept=".pdf,image/*" multiple className="hidden" onChange={(e) => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; void fromPrintout(fs); }} />
            </label>
            {readNote && <p className={cx("text-[12px]", readNote === "read" ? "text-muted" : readNote === "reading" ? "text-faint" : "text-warn")}>{
              readNote === "reading" ? tx("Reading the printout…", "جارٍ قراءة المطبوع…")
              : readNote === "read" ? tx("Read from the printout: check it against the customs system before you record it.", "قُرئ من المطبوع: طابقوه مع النظام الجمركي قبل التسجيل.")
              : readNote === "none" ? tx("Sila couldn't find the number on it: type it from the customs system.", "لم تجد صلة الرقم عليه: اكتبوه من النظام الجمركي.")
              : tx("The printout couldn't be uploaded. Type the number instead.", "تعذّر رفع المطبوع. اكتبوا الرقم بدلاً من ذلك.")}</p>}
          </>}
          <button disabled={!noOk} className={cx(btn.primary, "w-full")}><Check className="size-4" />{tx("Record as filed", "سجّلوا التقديم")}</button>
        </form>
      </>,
    },
    {
      // the file stays open until the goods are marked released: by the broker from MicroClear, or by the importer (the
      // owner, 1 November)
      now: tx("Released by customs", "إفراج الجمارك"), done: tx("Released by customs", "أفرجت الجمارك عن البضاعة"),
      hint: tx("Once customs releases the goods, mark it here. The importer can mark it too.", "حين تفرج الجمارك عن البضاعة سجّلوا ذلك هنا، ويمكن للمستورد تسجيله أيضاً."),
      meta: d.release && <>{L(st.orgs[d.release.org]?.short ?? { en: "", ar: "" })} · {when(d.release.on)}</>,
      body: canRecordRelease(st, me.actor, s) ? <button onClick={() => recordRelease(me.actor, s.id)} className={cx(btn.primary, "w-full")}><Check className="size-4" />{tx("Mark as released", "سجّلوا الإفراج")}</button> : undefined,
    },
  ];

  const checks = govChecks(s), toNote = checks.filter((c) => c.state !== "pass"), passing = checks.filter((c) => c.state === "pass");
  const check = (c: (typeof checks)[number]) => <li key={c.key} className="flex items-center gap-1.5">{c.state === "pass" ? <CircleCheck className="size-3.5 shrink-0 text-ok" /> : c.state === "fail" ? <CircleX className="size-3.5 shrink-0 text-bad" /> : <ShieldAlert className="size-3.5 shrink-0 text-warn" />}<span className={c.state === "fail" ? "text-bad" : "text-fg"}>{L(c.label)}</span></li>;
  return (
    <>
      <div className="rise mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
            <h1 className="title text-[22px] text-fg sm:text-[26px]">{tx("Declaration sheet", "ورقة البيان")}</h1>
            <div className="mt-1.5 text-[14px]">{L(s.goods)} · <OrgLine org={imp} /></div>
            <div className="mt-1"><RouteLine s={s} /></div>
          </div>
          <HasOwnBack /><Link href={`/broker/file/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back to the file", "العودة إلى الملف")}</Link>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[auto_1fr]">
        {/* the steps come first on a phone: where the declaration stands and the one thing to do now */}
        <div className="xl:col-start-2 xl:row-start-1">
          <StepList title={tx("Steps", "الخطوات")} status={status}
            steps={steps.map((x, i) => ({ name: x.now, done: x.done, hint: x.hint, meta: x.meta, body: x.body, state: i < at ? "done" : i === at ? "current" : "later" }))} />
          {/* what customs decided after the filing, as MicroClear shows it: recorded by choice */}
          {d.state === "filed" && afterFilingOn() && <Card className="mt-6"><CardHeader title={tx("After the filing", "بعد التقديم")} /><div className="px-5 py-4"><AfterFiling s={s} me={me} /></div></Card>}
          <EndingCard s={s} me={me} className="mt-6" />
        </div>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {toPrepare.length > 0 && (
            <Card className="border-warn/30">
              <CardHeader title={tx("Still open", "لم يكتمل بعد")} count={toPrepare.length}
                sub={`${refusals(toPrepare).length ? tx("Signing waits for these.", "ينتظر التوقيع ما يلي.")
                  : me.licensed ? tx("You can approve and sign it now, or once these are in.", "يمكنكم اعتماد البيان وتوقيعه الآن أو بعد ورود ما يلي.")
                  : tx("You can send it to a licensed broker now, or once these are in.", "يمكنكم إرساله إلى مخلّص مرخّص الآن أو بعد ورود ما يلي.")}${agenciesOn() ? ` ${tx("An agency's release comes after the declaration.", "ويأتي إفراج الجهات بعد البيان.")}` : ""}`}
                action={<TriangleAlert className="size-5 text-warn" />} />
              <ul className="divide-y divide-line text-[12.5px]">
                {toPrepare.map((x, i) => <li key={i} className={cx("px-5 py-2.5", x.code === "check_fails" && "text-bad")}>{L(x.reason)}</li>)}
              </ul>
            </Card>
          )}

          <Card>
            <CardHeader title={tx("Values for the customs system", "القيم للنظام الجمركي")} sub={tx("Grouped as on the customs declaration, each from the checked document named beside it. The filing package carries the same.", "مجمّعة كما في البيان الجمركي، وكل قيمة من المستند المفحوص المذكور بجانبها. ويحمل ملف التقديم القيم نفسها.")} />
            <dl className="divide-y divide-line text-[13px]">
              {header.map((h, i) => (<div key={i}>
                {h.group !== header[i - 1]?.group && <div className="bg-surface-2/60 px-5 py-1.5 text-[12px] font-semibold text-muted">{L(SHEET_GROUPS[h.group])}</div>}
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)_auto]">
                  <dt className="col-span-2 text-[12px] text-muted sm:col-span-1 sm:text-[13px]">{h.k}</dt>
                  <dd className={cx("min-w-0 break-words font-medium", h.id && h.v !== "—" && !mixed(h.v) && "ltr text-start font-mono text-[12.5px]")}>{h.id && mixed(h.v) ? <><span className="ltr font-mono text-[12.5px]">{h.v.slice(0, h.v.indexOf(" · "))}</span>{h.v.slice(h.v.indexOf(" · "))}</> : h.v}</dd>
                  <div className="flex items-center gap-1.5">{src(h.from)}<CopyBtn value={h.v} /></div>
                </div>
              </div>))}
            </dl>
          </Card>
        </div>

        <div className="space-y-6 xl:col-start-2 xl:row-start-2">
          <Card>
            <CardHeader title={<span className="inline-flex items-center gap-1">{tx("Filing package", "ملف التقديم")}<TermHelp term="filingPackage" /></span>} sub={tx(`One PDF to attach in the customs system: the check report, the values and the ${attached.length} signed documents.`, `ملف PDF واحد يُرفق في النظام الجمركي: تقرير الفحص والقيم والمستندات الموقّعة (${attached.length}).`)} />
            <div className="flex items-start gap-4 px-5 py-4">
              <div className="ltr shrink-0 font-mono text-[11px] text-muted">{reportId}</div>
              {/* what needs attention is listed; the checks that passed open on demand */}
              <div className="min-w-0 space-y-1.5 text-[12px]">
                {toNote.length > 0 && <ul className="space-y-1.5">{toNote.map(check)}</ul>}
                {passing.length > 0 && <More show={toNote.length ? tx(`${passing.length} passed`, `${passing.length} اجتازت`) : tx(`All ${passing.length} passed`, `اجتازت كلها (${passing.length})`)} hide={tx("Hide", "إخفاء")}><ul className="space-y-1.5">{passing.map(check)}</ul></More>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3"><Link href={pkg} className={btn.secondary}><FileDown className="size-4" />{tx("Open the filing package", "افتحوا ملف التقديم")}</Link><WcoDownload s={s} st={st} /></div>
            {/* MicroClear takes each document in its own place: the originals one by one, named for what they are */}
            <details id="one-by-one" className="border-t border-line">
              <summary className="cursor-pointer px-5 py-3 text-[13px] font-medium text-accent-text">{tx(`Or attach each document on its own (${attached.length})`, `أو أرفقوا كل مستند على حدة (${attached.length})`)}</summary>
              <ul className="divide-y divide-line border-t border-line text-[12.5px]">
                {attached.map((x) => (
                  <li key={x.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <div className="min-w-0"><div className="font-medium">{L(docOn(s, x.type))}</div><div className="text-muted"><span className="ltr font-mono">{x.number}</span>{x.date && <> · {fmtDate(x.date, lang)}</>}</div></div>
                    {LIVE && x.file?.sha256 && <SaveFile sha256={x.file.sha256} name={savedName(s, x)} label={tx(`Save ${docOn(s, x.type).en}`, `احفظوا ${docOn(s, x.type).ar}`)} />}
                  </li>
                ))}
              </ul>
            </details>
          </Card>
        </div>
      </div>
      <Card className="mt-6">
        <CardHeader title={tx("Items", "البنود")} count={lines.length} sub={tx("HS codes from the goods on the file, checked against Kuwait's tariff.", "رموز النظام المنسّق من بضاعة الملف، مطابَقة مع التعرفة الكويتية.")} />
        {lines.length > 0 && (
          // on a phone, each line as a short block with the values to copy; the full table from md
          <ul className="divide-y divide-line text-[12.5px] md:hidden">
            {lines.map((l, i) => {
              const plLine = pl?.lines?.[i];
              const e = est.each[i];
              const tq = tariffQty(l, plLine);
              const kw = lineOf(l.hs);
              return (
                <li key={i} className="space-y-1.5 px-5 py-3">
                  <div className="flex items-start justify-between gap-2"><span className="font-medium"><span className="text-faint">{i + 1}. </span>{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div>
                  {kw && <div className="text-[12px] text-muted">{tx("Tariff", "التعرفة")}: {L(lineName(kw))}</div>}
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("HS code", "الرمز")} · {L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}</span><span className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Packages · tariff quantity", "الطرود · الكمية بوحدة التعرفة")}</span><span className="flex items-center gap-1 tabular-nums">{packagesIn(n(plLine?.packages || l.packages), plLine?.kind, L, lang)} · {tq ? `${n(tq.qty)} ${L(tq.unit)}` : "—"}{tq && <CopyBtn value={String(tq.qty)} />}</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Quantity · net · gross", "الكمية · الصافي · القائم")}</span><span className="tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)} · {n(plLine?.netKg ?? l.netKg)} · {n(plLine?.grossKg ?? l.grossKg)} kg</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Value", "القيمة")} ({inv?.currency})</span><span className="flex items-center gap-1 tabular-nums">{n(l.value)}<CopyBtn value={String(l.value)} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Rate · duty, est.", "النسبة · الرسوم التقديرية")}</span><span className={cx("tabular-nums", ((!e.free && (!e.tariff || e.specific)) || (e.gcc && unmet)) && "text-warn")}>{e.gcc ? gccRate : `${e.rate}%${!e.tariff || e.specific ? "?" : ""}`} · {fmtFils(e.kwd, lang)}</span></div>
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-2 px-5 py-3 font-semibold"><span>{tx("Total", "الإجمالي")}</span><span className="tabular-nums">{inv?.currency} {n(shipped?.total ?? 0)} · {fmtFils(est.kwd, lang)}</span></li>
          </ul>
        )}
        {lines.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the invoice.", "بانتظار الفاتورة.")}</p> : (
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1000px] text-[12.5px]">
              <thead className="border-b border-line text-faint"><tr>
                {["#", tx("Description", "الوصف"), tx("HS code", "الرمز"), tx("Origin", "المنشأ"), tx("Packages", "الطرود"), tx("Quantity", "الكمية"), tx("Tariff quantity", "الكمية بوحدة التعرفة"), tx("Net kg", "الصافي كغ"), tx("Gross kg", "القائم كغ"), `${tx("Value", "القيمة")} (${inv?.currency})`, tx("Rate", "النسبة"), tx(`Duty, est. (${HOME.currency.code})`, `الرسوم التقديرية (${HOME.currency.ar})`)].map((h, i) => <th key={i} className={cx("subhead px-3 py-3 font-medium", i >= 4 ? "text-end" : "text-start")}>{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {lines.map((l, i) => {
                  const used = history(l.hs);
                  const plLine = pl?.lines?.[i];
                  const tq = tariffQty(l, plLine);
                  const kw = lineOf(l.hs);
                  return (
                    <tr key={i}>
                      <td className="px-3 py-3 text-faint">{i + 1}</td>
                      <td className="min-w-[200px] px-3 py-3"><div className="flex items-center gap-1.5"><span className="min-w-0">{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div>{kw && <div className="mt-0.5 text-[12px] text-muted">{tx("Tariff", "التعرفة")}: {L(lineName(kw))}</div>}</td>
                      <td className="px-3 py-3"><div className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></div>{used > 0 && <div className="text-[12px] text-ok">{tx(`used on ${used} earlier file${used > 1 ? "s" : ""}`, `استُخدم في ${arN(used, ["ملف سابق واحد", "ملفين سابقين", "ملفات سابقة", "ملفاً سابقاً"])}`)}</div>}</td>
                      <td className="px-3 py-3">{L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{packagesIn(n(plLine?.packages || l.packages), plLine?.kind, L, lang)}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{tq ? <div className="flex items-center justify-end gap-1">{n(tq.qty)} {L(tq.unit)}<CopyBtn value={String(tq.qty)} /></div> : "—"}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{n(plLine?.netKg ?? l.netKg)}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{n(plLine?.grossKg ?? l.grossKg)}</td>
                      <td className="px-3 py-3 text-end tabular-nums"><div className="flex items-center justify-end gap-1">{n(l.value)}<CopyBtn value={String(l.value)} /></div></td>
                      <td className={cx("px-3 py-3 text-end tabular-nums", ((!est.each[i].free && (!est.each[i].tariff || est.each[i].specific || est.each[i].postponed)) || (est.each[i].gcc && unmet)) && "text-warn")}>{est.each[i].gcc ? gccRate : `${est.each[i].rate}%${!est.each[i].tariff || est.each[i].specific || est.each[i].postponed ? "?" : ""}${est.each[i].antiDumping ? ` + ${est.each[i].antiDumping!.rate}%` : ""}`}</td>
                      <td className="px-3 py-3 text-end tabular-nums">{fmtFilsNum(est.each[i].kwd, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-line-strong font-semibold"><tr>
                <td className="px-3 py-3" colSpan={4}>{tx("Total", "الإجمالي")}</td>
                <td className="px-3 py-3 text-end tabular-nums">{n(pl?.packages ?? lines.reduce((a, l, i) => a + (pl?.lines?.[i]?.packages || l.packages || 0), 0))}</td>
                <td colSpan={2} />
                <td className="px-3 py-3 text-end tabular-nums">{n(pl?.netKg ?? lines.reduce((a, l) => a + l.netKg, 0))}</td>
                <td className="px-3 py-3 text-end tabular-nums">{n(pl?.grossKg ?? lines.reduce((a, l) => a + l.grossKg, 0))}</td>
                <td className="px-3 py-3 text-end tabular-nums">{n(shipped?.total ?? 0)}</td>
                <td />
                <td className="px-3 py-3 text-end tabular-nums">{fmtFilsNum(est.kwd, lang)}</td>
              </tr></tfoot>
            </table>
          </div>
        )}
      </Card>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="broker" act={{ name: "approveDeclaration", subject: s.id }} title={tx(`Approve the declaration for ${s.id}`, `اعتماد البيان للملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Importer", "المستورد"), value: L(imp.name) }, { label: tx("Lines", "البنود"), value: String(lines.length) }, { label: tx("HS codes", "الرموز"), value: lines.map((l) => l.hs).join(", "), mono: true }, { label: tx("Invoice total", "إجمالي الفاتورة"), value: `${inv?.currency ?? ""} ${n(shipped?.total ?? 0)}` }]}
        confirmLabel={tx("Approve declaration", "اعتمدوا البيان")} onSigned={() => void (async () => { if (d.state === "not_ready") await prepareDeclaration(me.actor, s.id); await approveDeclaration(me.actor, s.id); })()} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
