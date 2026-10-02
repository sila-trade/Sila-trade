"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, CircleX, Copy, FileCheck2, FileDown, RotateCcw, ShieldAlert, TriangleAlert } from "lucide-react";
import { btn, Card, CardHeader, cx, Empty, field, label, useConfirm } from "@/components/ui";
import { OrgLine, RouteLine, StageBadge, useNow, useTx } from "@/components/sila/bits";
import { HashGlyph } from "@/components/sila/paper";
import { filingDocs, reportIdOf, sheetRows } from "@/components/sila/filing";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate, fmtFils, fmtNum, kwDay } from "@/lib/format";
import { dutyEstimate, lineName } from "@/lib/sila/tariff";
import { COUNTRY, DECL_STATE, DOC } from "@/lib/sila/catalog";
import { docOf, hash, hasArrived, isOpen, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { approveDeclaration, prepareDeclaration, recordAudited, recordFiled, recordReleased, restoreFile } from "@/lib/sila/store";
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
  const [confirming, ask] = useConfirm();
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
  const licensed = me.licensed;
  const lines = inv?.lines ?? [];
  const src = (doc?: Doc) => doc ? <span className="whitespace-nowrap text-[12px] text-faint">{L(DOC[doc.type].short)}{doc.version > 1 ? ` v${doc.version}` : ""}</span> : null;
  const history = (hs: string) => st.shipments.filter((o) => o.id !== s.id && o.importer === s.importer && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.lines?.some((l) => l.hs === hs))).length;
  const n = (x: number) => fmtNum(x, lang);
  const header = sheetRows(st, s, me.org, { L, tx, lang });
  const attached = filingDocs(st, s);
  const steps = [
    { label: tx("Prepared", "أُعدّ"), by: d.preparedBy, at: d.preparedAt, done: !!d.preparedBy },
    { label: tx("Approved", "اعتُمد"), by: d.approvedBy, at: d.approvedAt, done: !!d.approvedBy },
    { label: tx("Filed in MicroClear", "قُدّم في مايكروكلير"), at: d.filedAt, done: !!d.tempNo, extra: d.tempNo },
    { label: tx("Audited", "دُقّق"), at: d.auditedAt, done: !!d.finalNo, extra: d.finalNo },
    { label: tx("Released", "أُفرج عنه"), at: d.releasedAt, done: d.state === "released" },
  ];
  const OUTCOMES = [
    { en: "Papers only: cleared after the document check", ar: "المستندات فقط: أُجيز بعد فحص المستندات" },
    { en: "Inspection: customs examines the goods", ar: "المعاينة: تعاين الجمارك البضاعة" },
    { en: "Returned by customs for correction", ar: "أعادته الجمارك للتصحيح" },
  ];
  const fails = s.checks.filter((c) => c.state === "fail");
  // the numbers MicroClear gives back, filled in so each step takes one press; the broker can overwrite them
  const digits = (salt: string) => String(parseInt(hash(salt + s.id).slice(0, 7), 16) % 10_000_000).padStart(7, "0");
  const tempNo = temp ?? `TD-26-${digits("temp")}`;
  // the duty for the payment request is MicroClear's figure, typed by the broker; Sila's estimate is shown beside it
  const est = dutyEstimate(lines, s);
  const dutyKwd = duty ?? "";
  const inspectOn = inspect ?? kwDay(Math.max(now, new Date(s.eta).getTime()) + 86_400_000);
  const finalNo = final ?? `${POST_CODE[s.post] ?? "KWT"}-26-${digits("final")}`;
  const restorable = s.createdAt <= st.seededAt;
  const reportId = reportIdOf(s);
  const pkg = `/broker/package/?id=${s.id}`;

  return (
    <>
      {confirming}
      <div className="rise mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="title text-[22px] text-fg sm:text-[26px]">{tx("Declaration sheet", "ورقة البيان")}</h1><StageBadge s={s} /></div>
            <div className="mt-1.5 text-[14px]">{L(s.goods)} · <OrgLine org={imp} /></div>
            <div className="mt-1"><RouteLine s={s} /></div>
          </div>
          <Link href={`/broker/file/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back to the file", "العودة إلى الملف")}</Link>
        </div>
      </div>

      <Card className="mb-6 sm:overflow-x-auto">
        {/* a list down the page on a phone, a row across from sm */}
        <ol className="flex flex-col divide-y divide-line sm:min-w-[640px] sm:flex-row sm:items-stretch sm:divide-x sm:divide-y-0 sm:rtl:divide-x-reverse">
          {steps.map((x, i) => (
            <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-2.5 sm:block sm:flex-1 sm:py-3">
              <div className={cx("flex items-center gap-1.5 text-[13px] font-semibold", x.done ? "text-fg" : "text-faint")}>
                {x.done ? <Check className="size-4 text-ok" /> : <span className="size-4 rounded-full border border-line-strong" />}{x.label}
              </div>
              <div className="mt-1 truncate text-[12px] text-muted">{x.by ? L(st.people[x.by]?.name ?? { en: "", ar: "" }) : x.extra ? <span className="ltr font-mono">{x.extra}</span> : "—"}</div>
              {x.at && <div className="text-[12px] text-faint">{fmtDate(x.at, lang, true)}</div>}
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:grid-rows-[auto_1fr]">
        {/* the next step comes first on a phone, so each action and the stage it moves to are on screen together */}
        <div className="xl:col-start-2 xl:row-start-1">
          <Card>
            <CardHeader title={tx("Next step", "الخطوة التالية")} sub={L(DECL_STATE[d.state].label)} />
            <div className="space-y-3 px-5 py-4 text-[12.5px]">
              {d.state === "not_ready" && (k === "ready"
                ? <><p className="text-muted">{tx("Every document is in and checked.", "اكتملت المستندات وفُحصت كلها.")}</p>
                  <button onClick={() => prepareDeclaration(me.actor, s.id)} className={cx(btn.primary, "w-full")}><FileCheck2 className="size-4" />{tx("Prepare the declaration", "أعدّ البيان")}</button></>
                : <p className="text-muted">{tx("Waiting for the checklist.", "بانتظار القائمة.")}</p>)}
              {d.state === "draft" && (licensed
                ? <><p className="text-muted">{tx(`Prepared by ${L(st.people[d.preparedBy ?? ""]?.name ?? { en: "", ar: "" })}. Check the sheet, then approve with your signature.`, `أعدّها ${L(st.people[d.preparedBy ?? ""]?.name ?? { en: "", ar: "" })}. راجع الورقة ثم اعتمدها بتوقيعك.`)}</p>
                  <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}>{tx("Approve and sign", "اعتمد ووقّع")}</button></>
                : <p className="rounded-xl bg-info-soft px-3 py-2 text-info">{tx("Waiting for a licensed broker to approve.", "بانتظار اعتماد مخلّص مرخّص.")}</p>)}
              {d.state === "approved" && <>
                <p className="text-muted">{tx("Key the values into MicroClear, attach the filing package, submit, then record the temporary declaration number here.", "أدخل القيم في مايكروكلير وأرفق ملف التقديم وقدّم، ثم سجّل رقم البيان المؤقت هنا.")}</p>
                <div><label className={label}>{tx("Temporary declaration number", "رقم البيان المؤقت")}</label><input value={tempNo} onChange={(e) => setTemp(e.target.value)} aria-label={tx("Temporary declaration number", "رقم البيان المؤقت")} className={cx(field, "ltr font-mono")} /></div>
                <div><label className={label}>{tx("Duty to pay, as MicroClear calculated it (KWD)", "الرسوم المستحقة كما حسبها مايكروكلير (د.ك)")}</label><input inputMode="decimal" value={dutyKwd} onChange={(e) => setDuty(e.target.value)} aria-label={tx("Duty to pay", "الرسوم المستحقة")} className={cx(field, "ltr tabular-nums")} />
                  <p className="mt-1 text-faint">{tx(`Sila's estimate: ${fmtFils(est.kwd, "en")}`, `تقدير صلة: ${fmtFils(est.kwd, "ar")}`)}</p></div>
                <p className="text-faint">{dutyKwd.trim() && Number(dutyKwd) === 0 ? tx(`No duty: ${L(imp.short)} has nothing to pay.`, `لا رسوم: لا شيء على ${L(imp.short)} دفعه.`) : tx(`${L(imp.short)} is asked to approve and pay it on the customs eServices.`, `يُطلب من ${L(imp.short)} اعتمادها ودفعها في الخدمات الإلكترونية للجمارك.`)}</p>
                <button disabled={!tempNo.trim() || !(Number(dutyKwd) >= 0) || !dutyKwd.trim()} onClick={() => recordFiled(me.actor, s.id, tempNo.trim(), Number(dutyKwd))} className={cx(btn.primary, "w-full")}>{tx("Record the declaration", "سجّل البيان")}</button>
              </>}
              {d.state === "filed" && <>
                <p className="text-muted">{tx("When MicroClear shows the audit result, record it here so the importer and customs see it.", "عند ظهور نتيجة التدقيق في مايكروكلير سجّلها هنا ليراها المستورد والجمارك.")}</p>
                <div><label className={label}>{tx("Declaration number", "رقم البيان")}</label><input value={finalNo} onChange={(e) => setFinal(e.target.value)} aria-label={tx("Declaration number", "رقم البيان")} className={cx(field, "ltr font-mono")} /></div>
                {d.duty && <p className={d.duty.paidAt ? "text-ok" : "text-warn"}>{d.duty.paidAt ? tx(`Duty paid · ${fmtFils(d.duty.amount, "en")}`, `دُفعت الرسوم · ${fmtFils(d.duty.amount, "ar")}`) : tx(`Duty not paid yet · ${fmtFils(d.duty.amount, "en")}`, `لم تُدفع الرسوم بعد · ${fmtFils(d.duty.amount, "ar")}`)}</p>}
                <div><label className={label}>{tx("Customs check", "الفحص الجمركي")}</label><select value={outcome} onChange={(e) => setOutcome(Number(e.target.value))} aria-label={tx("Customs check", "الفحص الجمركي")} className={field}>{OUTCOMES.map((o, i) => <option key={i} value={i}>{L(o)}</option>)}</select></div>
                {outcome === 1 && <div><label className={label}>{tx("Inspection on", "موعد المعاينة")}</label><input type="date" aria-label={tx("Inspection on", "موعد المعاينة")} value={inspectOn} onChange={(e) => setInspect(e.target.value)} className={field} /></div>}
                <button disabled={!finalNo.trim()} onClick={() => recordAudited(me.actor, s.id, finalNo.trim(), OUTCOMES[outcome], outcome === 1 ? new Date(`${inspectOn}T09:00:00+03:00`).toISOString() : undefined)} className={cx(btn.primary, "w-full")}>{tx("Record the result", "سجّل النتيجة")}</button>
              </>}
              {d.state === "audited" && <><p className="text-muted">{L(d.outcome ?? { en: "", ar: "" })}{d.inspection ? tx(` · inspection on ${fmtDate(d.inspection, "en")}`, ` · المعاينة في ${fmtDate(d.inspection, "ar")}`) : ""}</p>
                {!hasArrived(s, now) && <p className="rounded-xl bg-info-soft px-3 py-2 text-info">{tx(`The goods arrive on ${fmtDate(s.eta, "en")}. Customs releases them after that; record the release then.`, `تصل البضاعة في ${fmtDate(s.eta, "ar")}، وتفرج عنها الجمارك بعد ذلك، فسجّل الإفراج حينها.`)}</p>}
                <button disabled={!hasArrived(s, now)} onClick={() => recordReleased(me.actor, s.id)} className={cx(btn.ok, "w-full")}>{tx("Record the release", "سجّل الإفراج")}</button></>}
              {d.state === "released" && <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{tx("Released", "أُفرج عنه")} · {fmtDate(d.releasedAt ?? "", lang)}</p>}
            </div>
            {restorable && (
              <div className="border-t border-line px-5 py-3">
                <button onClick={() => ask({ title: tx("Start this file again?", "البدء بهذا الملف من جديد؟"), body: tx("The file, its documents, requests and history go back to where they started.", "يعود الملف ومستنداته وطلباته وسجله إلى حيث بدأت."), confirm: tx("Start again", "ابدأ من جديد"), danger: true, run: () => { restoreFile(s.id); setTemp(null); setFinal(null); setOutcome(0); } })}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted hover:text-fg"><RotateCcw className="size-3.5" />{tx("Start this file again", "ابدأ هذا الملف من جديد")}</button>
              </div>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {k !== "ready" && d.state === "not_ready" && (() => {
            const open = s.checklist.filter(isOpen), reading = s.checklist.filter((i) => i.state === "in_review");
            const blocked = open.length > 0 || fails.length > 0;
            return (
            <Card className={blocked ? "border-warn/30" : undefined}>
              <CardHeader title={blocked ? tx("Not ready yet", "غير جاهز بعد") : tx("Almost ready", "أوشك على الجاهزية")}
                sub={blocked ? tx("Preparing starts once every checklist item is checked and no check fails.", "يبدأ الإعداد عند التحقق من كل البنود دون فشل أي تحقق.") : tx("Every document is in. Sila is still checking what was read; preparing starts once it has.", "كل المستندات مقدّمة، وما زالت صلة تتحقق مما قُرئ، ويبدأ الإعداد بعد ذلك.")}
                action={blocked ? <TriangleAlert className="size-5 text-warn" /> : undefined} />
              <ul className="divide-y divide-line text-[12.5px]">
                {open.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(i.label)}</span><span className="text-muted"><OrgLine org={st.orgs[i.owner]} /></span></li>)}
                {reading.map((i) => <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(i.label)}</span><span className="text-muted">{tx("Being checked", "قيد التحقق")}</span></li>)}
                {fails.map((c) => <li key={c.key} className="px-5 py-2.5 text-bad">{L(c.detail)}</li>)}
              </ul>
            </Card>
            );
          })()}

          <Card>
            <CardHeader title={tx("Filing in MicroClear", "التقديم في مايكروكلير")} />
            <ol className="divide-y divide-line text-[13px]">
              <li className="flex gap-3 px-5 py-3">
                <span className="w-4 shrink-0 tabular-nums text-faint">1</span>
                <div><div className="font-semibold text-fg">{tx("The values", "القيم")}</div><p className="mt-0.5 text-muted">{tx("Below, in MicroClear's entry order. Copy each one into the declaration.", "أدناه، بترتيب الإدخال في مايكروكلير. انسخ كل قيمة إلى البيان.")}</p></div>
              </li>
              <li className="flex gap-3 px-5 py-3">
                <span className="w-4 shrink-0 tabular-nums text-faint">2</span>
                <div className="min-w-0">
                  <div className="font-semibold text-fg">{tx("The filing package", "ملف التقديم")}</div>
                  <p className="mt-0.5 text-muted">{tx(`One PDF to attach: the check report, the values and the ${attached.length} signed documents.`, `ملف PDF واحد للإرفاق: تقرير الفحص والقيم و${attached.length} مستندات موقّعة.`)}</p>
                  <Link href={pkg} className={cx(btn.secondary, "mt-2.5")}><FileDown className="size-4" />{tx("Open the filing package", "افتح ملف التقديم")}</Link>
                </div>
              </li>
              <li className="flex gap-3 px-5 py-3">
                <span className="w-4 shrink-0 tabular-nums text-faint">3</span>
                <div><div className="font-semibold text-fg">{tx("The temporary number", "الرقم المؤقت")}</div><p className="mt-0.5 text-muted">{tx("Once MicroClear accepts the declaration, record its number here.", "بعد قبول مايكروكلير للبيان، سجّل رقمه هنا.")}</p></div>
              </li>
            </ol>
          </Card>

          <Card>
            <CardHeader title={tx("Header", "رأس البيان")} sub={tx("In MicroClear's field order, each value from the checked document named beside it.", "بترتيب حقول مايكروكلير، وكل قيمة من المستند المفحوص المذكور بجانبها.")} />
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
            <CardHeader title={tx("Check report", "تقرير الفحص")} sub={<><span className="ltr font-mono text-fg">{reportId}</span> · {tx("Page 1 of the filing package. Officers scan the QR to see the documents behind it.", "الصفحة الأولى من ملف التقديم. يمسح الموظفون الرمز لرؤية المستندات خلفه.")}</>} />
            <div className="flex items-start gap-4 px-5 py-4">
              <HashGlyph value={reportId} className="size-24 shrink-0" />
              <ul className="space-y-1.5 text-[12px]">
                {s.checks.map((c) => <li key={c.key} className="flex items-center gap-1.5">{c.state === "pass" ? <CircleCheck className="size-3.5 text-ok" /> : c.state === "fail" ? <CircleX className="size-3.5 text-bad" /> : <ShieldAlert className="size-3.5 text-warn" />}<span className={c.state === "fail" ? "text-bad" : "text-fg"}>{L(c.label)}</span></li>)}
              </ul>
            </div>
            <div className="border-t border-line px-5 py-3"><Link href={pkg} className={btn.secondary}><FileDown className="size-4" />{tx("Open the filing package", "افتح ملف التقديم")}</Link></div>
          </Card>

          <Card className="p-5 text-[12.5px] leading-relaxed text-muted">
            <h2 className="text-[15px] font-semibold text-fg">{tx("Duty", "الرسوم")}</h2>
            <p className="mt-1">{tx("Duty is calculated in MicroClear and paid by the importer on the customs eServices.", "تُحتسب الرسوم في مايكروكلير ويدفعها المستورد عبر الخدمات الإلكترونية للجمارك.")}</p>
          </Card>
        </div>
      </div>
      <Card className="mt-6">
        <CardHeader title={tx("Items", "البنود")} count={lines.length} sub={tx("HS codes from the exporter's invoice, checked against Kuwait's tariff.", "الرموز من فاتورة المصدّر، مُتحقق منها مقابل التعرفة الكويتية.")} />
        {lines.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the invoice.", "بانتظار الفاتورة.")}</p> : (
          <div className="overflow-x-auto">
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
                      <td className="px-4 py-3"><div className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></div>{used > 0 && <div className="text-[11px] text-ok">{tx(`used on ${used} earlier file${used > 1 ? "s" : ""}`, `استُخدم في ${used} ملفات سابقة`)}</div>}</td>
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
