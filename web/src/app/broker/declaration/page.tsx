"use client";
import Link from "next/link";
import { WcoDownload } from "@/components/sila/wco";
import { dutySettled } from "@/lib/sila/policy";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, CircleX, Copy, FileCheck2, FileDown, PenLine, ShieldAlert, TriangleAlert } from "lucide-react";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { OrgLine, RouteLine, useNow, useTx } from "@/components/sila/bits";
import { HashGlyph } from "@/components/sila/paper";
import { filingDocs, reportIdOf, sheetRows } from "@/components/sila/filing";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate, fmtFils, fmtNum, kwDay } from "@/lib/format";
import { dutyEstimate, lineName } from "@/lib/sila/tariff";
import { COUNTRY, DOC } from "@/lib/sila/catalog";
import { docOf, hash, hasArrived, isOpen, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { isLicensed, teamOf } from "@/lib/sila/roles";
import { approveDeclaration, prepareDeclaration, recordAudited, recordFiled, recordReleased } from "@/lib/sila/store";
import type { Doc } from "@/lib/sila/types";
import { unitIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";

function CopyBtn({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(value).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className="shrink-0 rounded-md p-1 text-faint hover:bg-surface-2 hover:text-fg" aria-label="copy">
      {done ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
    </button>
  );
}

/** each post's prefix on the final declaration number */
const POST_CODE: Record<string, string> = { shuwaikh: "SHU", shuaiba: "SHB", airport: "KWI", nuwaiseeb: "NUW" };

/**
 * The declaration sheet: the data for MicroClear, built from the checked documents, with the maker/checker steps. Sila
 * isn't connected to MicroClear: the broker keys the values there, attaches the filing package, and records the number.
 */

function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const [temp, setTemp] = useState<string | null>(null);
  const [final, setFinal] = useState<string | null>(null);
  const [outcome, setOutcome] = useState(0);
  const [duty, setDuty] = useState<string | null>(null);
  const [inspect, setInspect] = useState<string | null>(null);
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return <Card><Empty icon="drafts" title={tx("File not found", "الملف غير موجود")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  const d = s.declaration;
  const k = stage(s);
  const imp = st.orgs[s.importer];
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL");
  const lines = inv?.lines ?? [];
  const src = (doc?: Doc) => doc ? <span className="whitespace-nowrap text-[12px] text-faint">{L(DOC[doc.type].short)}{doc.version > 1 ? ` v${doc.version}` : ""}</span> : null;
  const history = (hs: string) => st.shipments.filter((o) => o.id !== s.id && o.importer === s.importer && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.lines?.some((l) => l.hs === hs))).length;
  const n = (x: number) => fmtNum(x, lang);
  const header = sheetRows(st, s, me.org, { L, tx, lang });
  const attached = filingDocs(st, s);
  const OUTCOMES = [
    { en: "Papers only: cleared after the document check", ar: "المستندات فقط: أُجيز بعد فحص المستندات" },
    { en: "Inspection: customs examines the goods", ar: "المعاينة: تعاين الجمارك البضاعة" },
    { en: "Returned by customs for correction", ar: "أعادته الجمارك للتصحيح" },
  ];
  const fails = s.checks.filter((c) => c.state === "fail");
  // the numbers MicroClear gives back, filled in so each step takes one press; the broker can overwrite them
  const digits = (salt: string) => String(parseInt(hash(salt + s.id).slice(-7), 16) % 10_000_000).padStart(7, "0");
  const tempNo = temp ?? `TD-26-${digits("temp")}`;
  // the duty for the payment request is MicroClear's figure, typed by the broker; Sila's estimate is shown beside it
  const est = dutyEstimate(lines, s);
  const dutyKwd = duty ?? "";
  const inspectOn = inspect ?? kwDay(Math.max(now, new Date(s.eta).getTime()) + 86_400_000);
  const finalNo = final ?? `${POST_CODE[s.post] ?? "KWT"}-26-${digits("final")}`;
  const reportId = reportIdOf(s);
  const pkg = `/broker/package/?id=${s.id}`;
  const who = (p?: string) => L(st.people[p ?? ""]?.name ?? { en: "", ar: "" });
  const when = (iso?: string) => (iso ? fmtDate(iso, lang, true) : "");
  const importer = L(imp.short);
  const arrived = hasArrived(s, now);
  const settled = dutySettled(s);
  const approver = me.licensed ? undefined : teamOf(st, me.person).find(isLicensed);
  const dutyLine = d.duty && (d.duty.amount <= 0 ? tx("No duty to pay", "لا رسوم مستحقة") : d.duty.paidAt ? tx(`Duty ${fmtFils(d.duty.amount, "en")}, paid`, `الرسوم ${fmtFils(d.duty.amount, "ar")}، مدفوعة`) : tx(`Duty ${fmtFils(d.duty.amount, "en")}, not paid yet`, `الرسوم ${fmtFils(d.duty.amount, "ar")}، لم تُدفع بعد`));

  // where the declaration stands, in one line: who acts next
  const status = d.state === "not_ready" ? (k === "ready" ? tx("Ready to prepare", "جاهز للإعداد") : tx("Waiting for documents", "بانتظار المستندات"))
    : d.state === "draft" ? (me.licensed ? tx("Waiting for your approval", "بانتظار اعتمادك") : tx(`Waiting for ${L(approver?.name ?? { en: "a licensed broker", ar: "مخلّص مرخّص" })} to approve`, `بانتظار اعتماد ${L(approver?.name ?? { en: "a licensed broker", ar: "مخلّص مرخّص" })}`))
    : d.state === "approved" ? tx("Approved. Ready to file in MicroClear", "معتمد وجاهز للتقديم في مايكروكلير")
    : d.state === "filed" ? (d.duty && !settled ? tx(`Waiting for MicroClear's result; ${importer} pays the duty`, `بانتظار نتيجة مايكروكلير؛ وتدفع ${importer} الرسوم`) : tx("Waiting for MicroClear's result", "بانتظار نتيجة مايكروكلير"))
    : d.state === "audited" ? (!arrived ? tx(`Waiting for the goods to arrive on ${fmtDate(s.eta, "en")}`, `بانتظار وصول البضاعة في ${fmtDate(s.eta, "ar")}`) : !settled ? tx(`Waiting for ${importer} to pay the duty`, `بانتظار دفع ${importer} للرسوم`) : tx("Ready to record the release", "جاهز لتسجيل الإفراج"))
    : tx(`Released on ${fmtDate(d.releasedAt ?? "", "en")}`, `أُفرج عنها في ${fmtDate(d.releasedAt ?? "", "ar")}`);

  // the five steps: what each one is, who did it, and the action for the one in hand
  const order = ["not_ready", "draft", "approved", "filed", "audited", "released"] as const;
  const at = order.indexOf(d.state);
  const steps: { now: string; done: string; hint: string; meta?: React.ReactNode; body?: React.ReactNode }[] = [
    {
      now: tx("Prepare", "الإعداد"), done: tx("Prepared", "أُعدّ"),
      hint: tx("Sila fills it in from the checked documents. Anyone on your team can prepare it.", "تملؤه صلة من المستندات المفحوصة، ويمكن لأي عضو في فريقك إعداده."),
      meta: d.preparedBy && <>{who(d.preparedBy)} · {when(d.preparedAt)}</>,
      body: k === "ready"
        ? <><p className="text-muted">{tx("Every document is in and checked.", "اكتملت المستندات وفُحصت كلها.")}</p>
          <button onClick={() => prepareDeclaration(me.actor, s.id)} className={cx(btn.primary, "w-full")}><FileCheck2 className="size-4" />{tx("Prepare the declaration", "أعدّ البيان")}</button></>
        : <p className="text-muted">{tx("It can be prepared once every document is in and checked. What's missing is listed below.", "يمكن إعداده بعد اكتمال المستندات وفحصها كلها. وما ينقص مذكور أدناه.")}</p>,
    },
    {
      now: tx("Approve", "الاعتماد"), done: tx("Approved", "اعتُمد"),
      hint: tx("A licensed broker checks it and signs.", "يراجعه مخلّص مرخّص ويوقّع."),
      meta: d.approvedBy && <>{who(d.approvedBy)} · {when(d.approvedAt)}</>,
      body: me.licensed
        ? <><p className="text-muted">{tx(`Prepared by ${who(d.preparedBy)}. Check the values and the documents below, then approve with your signature.`, `أعدّه ${who(d.preparedBy)}. راجع القيم والمستندات أدناه، ثم اعتمده بتوقيعك.`)}</p>
          <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}><PenLine className="size-4" />{tx("Approve and sign", "اعتمد ووقّع")}</button></>
        : <p className="text-muted">{tx(`Prepared by ${who(d.preparedBy)}. Only a licensed broker can approve it${approver ? `: ${L(approver.name)} has been told` : ""}.`, `أعدّه ${who(d.preparedBy)}. لا يعتمده إلا مخلّص مرخّص${approver ? `، وقد أُبلغ ${L(approver.name)}` : ""}.`)}</p>,
    },
    {
      now: tx("File in MicroClear", "التقديم في مايكروكلير"), done: tx("Filed in MicroClear", "قُدّم في مايكروكلير"),
      hint: tx("Key the values into MicroClear, attach the filing package, then record the number and the duty it gives.", "أدخل القيم في مايكروكلير وأرفق ملف التقديم، ثم سجّل الرقم والرسوم التي يعطيها."),
      meta: d.tempNo && <><span className="ltr font-mono">{d.tempNo}</span>{dutyLine ? <> · {dutyLine}</> : null}</>,
      body: <>
        <p className="text-muted">{tx("In MicroClear, key the values below in the same order and attach the filing package.", "في مايكروكلير، أدخل القيم أدناه بالترتيب نفسه وأرفق ملف التقديم.")}</p>
        <Link href={pkg} className={cx(btn.secondary, "w-full")}><FileDown className="size-4" />{tx("Open the filing package", "افتح ملف التقديم")}</Link>
        <p className="pt-1 font-medium text-fg">{tx("Then record what MicroClear gives back", "ثم سجّل ما يعطيه مايكروكلير")}</p>
        <div><label className={label} htmlFor="d-temp">{tx("Temporary declaration number", "رقم البيان المؤقت")}</label><input id="d-temp" value={tempNo} onChange={(e) => setTemp(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
        <div><label className={label} htmlFor="d-duty">{tx("Duty MicroClear calculated (KWD)", "الرسوم التي حسبها مايكروكلير (د.ك)")}</label><input id="d-duty" inputMode="decimal" value={dutyKwd} onChange={(e) => setDuty(e.target.value)} aria-label={tx("Duty to pay", "الرسوم المستحقة")} className={cx(field, "ltr tabular-nums")} />
          <p className="mt-1 text-faint">{tx(`Sila's estimate: ${fmtFils(est.kwd, "en")}. ${importer} pays it on the customs eServices.`, `تقدير صلة: ${fmtFils(est.kwd, "ar")}. وتدفعها ${importer} في الخدمات الإلكترونية للجمارك.`)}</p></div>
        <button disabled={!tempNo.trim() || !(Number(dutyKwd) >= 0) || !dutyKwd.trim()} onClick={() => recordFiled(me.actor, s.id, tempNo.trim(), Number(dutyKwd))} className={cx(btn.primary, "w-full")}>{tx("Record the declaration", "سجّل البيان")}</button>
      </>,
    },
    {
      now: tx("Customs check", "الفحص الجمركي"), done: tx("Checked by customs", "فحصته الجمارك"),
      hint: tx("Record MicroClear's result: papers only, an inspection, or returned for correction.", "سجّل نتيجة مايكروكلير: المستندات فقط، أو المعاينة، أو الإعادة للتصحيح."),
      meta: d.finalNo && <><span className="ltr font-mono">{d.finalNo}</span> · {L(d.outcome ?? { en: "", ar: "" }).split(":")[0]}{d.inspection ? tx(` on ${fmtDate(d.inspection, "en")}`, ` في ${fmtDate(d.inspection, "ar")}`) : ""}</>,
      body: <>
        <p className="text-muted">{tx("When MicroClear shows the result, record it here so the importer and customs see it.", "عند ظهور النتيجة في مايكروكلير سجّلها هنا ليراها المستورد والجمارك.")}</p>
        <div><label className={label} htmlFor="d-final">{tx("Declaration number", "رقم البيان")}</label><input id="d-final" value={finalNo} onChange={(e) => setFinal(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
        <div><label className={label} htmlFor="d-out">{tx("Result", "النتيجة")}</label><select id="d-out" value={outcome} onChange={(e) => setOutcome(Number(e.target.value))} aria-label={tx("Customs check", "الفحص الجمركي")} className={field}>{OUTCOMES.map((o, i) => <option key={i} value={i}>{L(o)}</option>)}</select></div>
        {outcome === 1 && <div><label className={label} htmlFor="d-insp">{tx("Inspection on", "موعد المعاينة")}</label><input id="d-insp" type="date" value={inspectOn} onChange={(e) => setInspect(e.target.value)} className={field} /></div>}
        <button disabled={!finalNo.trim()} onClick={() => recordAudited(me.actor, s.id, finalNo.trim(), OUTCOMES[outcome], outcome === 1 ? new Date(`${inspectOn}T09:00:00+03:00`).toISOString() : undefined)} className={cx(btn.primary, "w-full")}>{tx("Record the result", "سجّل النتيجة")}</button>
      </>,
    },
    {
      now: tx("Release", "الإفراج"), done: tx("Released", "أُفرج عنها"),
      hint: tx("Once the goods are here and the duty is paid, record the release.", "بعد وصول البضاعة ودفع الرسوم، سجّل الإفراج."),
      meta: d.releasedAt && when(d.releasedAt),
      body: <>
        {!arrived ? <p className="rounded-xl bg-info-soft px-3 py-2 text-info">{tx(`The goods arrive on ${fmtDate(s.eta, "en")}. Customs releases them after that; record the release then.`, `تصل البضاعة في ${fmtDate(s.eta, "ar")}، وتفرج عنها الجمارك بعد ذلك، فسجّل الإفراج حينها.`)}</p>
          : !settled ? <p className="rounded-xl bg-warn-soft px-3 py-2 text-warn">{tx(`Customs releases the goods once ${importer} pays the duty (${fmtFils(d.duty!.amount, "en")}) on the customs eServices.`, `تفرج الجمارك عن البضاعة بعد أن تدفع ${importer} الرسوم (${fmtFils(d.duty!.amount, "ar")}) في الخدمات الإلكترونية للجمارك.`)}</p>
          : <p className="text-muted">{tx("When customs releases the goods in MicroClear, record it so everyone on the file sees it.", "عند إفراج الجمارك عن البضاعة في مايكروكلير، سجّله ليراه كل أطراف الملف.")}</p>}
        <button disabled={!arrived || !settled} onClick={() => recordReleased(me.actor, s.id)} className={cx(btn.ok, "w-full")}>{tx("Record the release", "سجّل الإفراج")}</button>
      </>,
    },
  ];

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
          <Link href={`/broker/file/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back to the file", "العودة إلى الملف")}</Link>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[auto_1fr]">
        {/* the steps come first on a phone: where the declaration stands and the one thing to do now */}
        <div className="xl:col-start-2 xl:row-start-1">
          <Card>
            <CardHeader title={tx("Steps", "الخطوات")} sub={status} />
            <ol className="divide-y divide-line text-[12.5px]">
              {steps.map((x, i) => {
                const done = i < at, current = i === at;
                return (
                  <li key={i} aria-current={current ? "step" : undefined} className={cx("px-5 py-3", current && "bg-ice-50")}>
                    <div className="flex items-start gap-3">
                      {done ? <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-ok-soft"><Check className="size-3.5 text-ok" /></span>
                        : current ? <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-sea-500"><span className="size-2 rounded-full bg-sea-500" /></span>
                        : <span className="mt-px size-5 shrink-0 rounded-full border border-line-strong" />}
                      <div className="min-w-0 flex-1">
                        <div className={cx("text-[13.5px] font-semibold", done || current ? "text-fg" : "text-muted")}>{done ? x.done : x.now}</div>
                        {done && x.meta && <div className="mt-0.5 text-muted">{x.meta}</div>}
                        {!done && !current && <div className="mt-0.5 text-faint">{x.hint}</div>}
                        {current && <div className="mt-2 space-y-3">{x.body}</div>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {k !== "ready" && d.state === "not_ready" && (() => {
            const open = s.checklist.filter(isOpen), reading = s.checklist.filter((i) => i.state === "in_review");
            const blocked = open.length > 0 || fails.length > 0;
            return (
            <Card className={blocked ? "border-warn/30" : undefined}>
              <CardHeader title={blocked ? tx("Not ready yet", "غير جاهز بعد") : tx("Almost ready", "أوشك على الجاهزية")}
                sub={blocked ? tx("Preparing starts once every checklist item is checked and no check fails.", "يبدأ الإعداد عند التحقق من كل البنود دون فشل أي تحقق.") : tx("Every document is in. A field read with low confidence waits for its sender to confirm; preparing starts once they have.", "كل المستندات مقدّمة، وما زالت صلة تتحقق مما قُرئ، ويبدأ الإعداد بعد ذلك.")}
                action={blocked ? <TriangleAlert className="size-5 text-warn" /> : undefined} />
              <ul className="divide-y divide-line text-[12.5px]">
                {open.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(i.label)}</span><span className="text-muted"><OrgLine org={st.orgs[i.owner]} /></span></li>)}
                {reading.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(i.label)}</span><span className="text-muted">{tx("To confirm", "للتأكيد")} · <OrgLine org={st.orgs[i.doc ? st.docs[i.doc]?.submittedBy ?? "" : ""]} /></span></li>)}
                {fails.map((c) => <li key={c.key} className="px-5 py-2.5 text-bad">{L(c.detail)}</li>)}
              </ul>
            </Card>
            );
          })()}

          <Card>
            <CardHeader title={tx("Values for MicroClear", "القيم لمايكروكلير")} sub={tx("In MicroClear's field order. Each comes from the checked document named beside it.", "بترتيب حقول مايكروكلير، وكل قيمة من المستند المفحوص المذكور بجانبها.")} />
            <dl className="divide-y divide-line text-[13px]">
              {header.map((h, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)_auto]">
                  <dt className="col-span-2 text-[12px] text-muted sm:col-span-1 sm:text-[13px]">{h.k}</dt>
                  <dd className={cx("min-w-0 break-words font-medium", h.id && h.v !== "—" && "ltr text-start font-mono text-[12.5px]")}>{h.v}</dd>
                  <div className="flex items-center gap-1.5">{src(h.from)}<CopyBtn value={h.v} /></div>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div className="space-y-6 xl:col-start-2 xl:row-start-2">
          <Card>
            <CardHeader title={tx("Filing package", "ملف التقديم")} sub={tx(`One PDF to attach in MicroClear: the check report, the values and the ${attached.length} signed documents. Officers scan the QR to see the documents.`, `ملف PDF واحد يُرفق في مايكروكلير: تقرير الفحص والقيم و${attached.length} مستندات موقّعة. يمسح الموظفون الرمز لرؤية المستندات.`)} />
            <div className="flex items-start gap-4 px-5 py-4">
              <div className="shrink-0 text-center"><HashGlyph value={reportId} className="size-24" /><div className="ltr mt-1 font-mono text-[11px] text-muted">{reportId}</div></div>
              <ul className="space-y-1.5 text-[12px]">
                {s.checks.map((c) => <li key={c.key} className="flex items-center gap-1.5">{c.state === "pass" ? <CircleCheck className="size-3.5 shrink-0 text-ok" /> : c.state === "fail" ? <CircleX className="size-3.5 shrink-0 text-bad" /> : <ShieldAlert className="size-3.5 shrink-0 text-warn" />}<span className={c.state === "fail" ? "text-bad" : "text-fg"}>{L(c.label)}</span></li>)}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3"><Link href={pkg} className={btn.secondary}><FileDown className="size-4" />{tx("Open the filing package", "افتح ملف التقديم")}</Link><WcoDownload s={s} st={st} /></div>
          </Card>
        </div>
      </div>
      <Card className="mt-6">
        <CardHeader title={tx("Items", "البنود")} count={lines.length} sub={tx("HS codes from the exporter's invoice, checked against Kuwait's tariff.", "الرموز من فاتورة المصدّر، مُتحقق منها مقابل التعرفة الكويتية.")} />
        {lines.length > 0 && (
          // on a phone, each line as a short block with the values to copy; the full table from md
          <ul className="divide-y divide-line text-[12.5px] md:hidden">
            {lines.map((l, i) => {
              const plLine = pl?.lines?.[i];
              const e = est.each[i];
              return (
                <li key={i} className="space-y-1.5 px-5 py-3">
                  <div className="flex items-start justify-between gap-2"><span className="font-medium"><span className="text-faint">{i + 1}. </span>{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("HS code", "الرمز")} · {L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}</span><span className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Quantity · net · gross", "الكمية · الصافي · القائم")}</span><span className="tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)} · {n(plLine?.netKg ?? l.netKg)} · {n(plLine?.grossKg ?? l.grossKg)} kg</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Value", "القيمة")} ({inv?.currency})</span><span className="flex items-center gap-1 tabular-nums">{n(l.value)}<CopyBtn value={String(l.value)} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{tx("Rate · duty, est.", "النسبة · الرسوم التقديرية")}</span><span className={cx("tabular-nums", !e.free && (!e.tariff || e.specific) && "text-warn")}>{e.gcc ? tx("0% GCC", "0% خليجي") : `${e.rate}%${!e.tariff || e.specific ? "?" : ""}`} · {fmtFils(e.kwd, lang)}</span></div>
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-2 px-5 py-3 font-semibold"><span>{tx("Total", "الإجمالي")}</span><span className="tabular-nums">{inv?.currency} {n(inv?.total ?? 0)} · {fmtFils(est.kwd, lang)}</span></li>
          </ul>
        )}
        {lines.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the invoice.", "بانتظار الفاتورة.")}</p> : (
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1080px] text-[12.5px]">
              <thead className="border-b border-line text-faint"><tr>
                {["#", tx("Description", "الوصف"), tx("HS code", "الرمز"), tx("Origin", "المنشأ"), tx("Quantity", "الكمية"), tx("Net kg", "الصافي كغ"), tx("Gross kg", "القائم كغ"), `${tx("Value", "القيمة")} (${inv?.currency})`, tx("Rate", "النسبة"), tx("Duty, est. (KWD)", "الرسوم التقديرية (د.ك)")].map((h, i) => <th key={i} className={cx("subhead px-4 py-3 font-medium", i >= 4 ? "text-end" : "text-start")}>{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {lines.map((l, i) => {
                  const used = history(l.hs);
                  const plLine = pl?.lines?.[i];
                  return (
                    <tr key={i}>
                      <td className="px-4 py-3 text-faint">{i + 1}</td>
                      <td className="min-w-[220px] px-4 py-3"><div className="flex items-center gap-1.5"><span className="min-w-0">{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div></td>
                      <td className="px-4 py-3"><div className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></div>{used > 0 && <div className="text-[12px] text-ok">{tx(`used on ${used} earlier file${used > 1 ? "s" : ""}`, `استُخدم في ${used} ملفات سابقة`)}</div>}</td>
                      <td className="px-4 py-3">{L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{n(plLine?.netKg ?? l.netKg)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{n(plLine?.grossKg ?? l.grossKg)}</td>
                      <td className="px-4 py-3 text-end tabular-nums"><div className="flex items-center justify-end gap-1">{n(l.value)}<CopyBtn value={String(l.value)} /></div></td>
                      <td className={cx("px-4 py-3 text-end tabular-nums", !est.each[i].free && (!est.each[i].tariff || est.each[i].specific) && "text-warn")} title={est.each[i].tariff ? L(lineName(est.each[i].tariff!)) : undefined}>{est.each[i].gcc ? tx("0% GCC", "0% خليجي") : `${est.each[i].rate}%${!est.each[i].tariff || est.each[i].specific ? "?" : ""}`}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{fmtNum(est.each[i].kwd, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-line-strong font-semibold"><tr>
                <td className="px-4 py-3" colSpan={5}>{tx("Total", "الإجمالي")}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(pl?.netKg ?? lines.reduce((a, l) => a + l.netKg, 0))}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(pl?.grossKg ?? lines.reduce((a, l) => a + l.grossKg, 0))}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(inv?.total ?? 0)}</td>
                <td />
                <td className="px-4 py-3 text-end tabular-nums">{fmtNum(est.kwd, lang)}</td>
              </tr></tfoot>
            </table>
          </div>
        )}
      </Card>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="broker" title={tx(`Approve the declaration for ${s.id}`, `اعتماد البيان للملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Importer", "المستورد"), value: L(imp.name) }, { label: tx("Lines", "البنود"), value: String(lines.length) }, { label: tx("HS codes", "الرموز"), value: lines.map((l) => l.hs).join(", "), mono: true }, { label: tx("Invoice total", "إجمالي الفاتورة"), value: `${inv?.currency ?? ""} ${n(inv?.total ?? 0)}` }]}
        confirmLabel={tx("Approve declaration", "اعتمد البيان")} onSigned={() => approveDeclaration(me.actor, s.id)} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
