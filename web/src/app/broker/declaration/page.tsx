"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, CircleX, Copy, FileCheck2, Printer, RotateCcw, ShieldAlert, TriangleAlert } from "lucide-react";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { OrgLine, RouteLine, StageBadge, useTx } from "@/components/sila/bits";
import { HashGlyph } from "@/components/sila/paper";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate, fmtNum } from "@/lib/format";
import { COUNTRY, DECL_STATE, DOC, MODE, POSTS } from "@/lib/sila/catalog";
import { docOf, hash, isOpen, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { approveDeclaration, prepareDeclaration, recordAudited, recordFiled, recordReleased, restoreFile } from "@/lib/sila/store";
import type { Doc } from "@/lib/sila/types";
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

/** The declaration sheet: the data for MicroClear, built from the checked documents, with the maker/checker steps. */
/** each post's prefix on the final declaration number */
const POST_CODE: Record<string, string> = { shuwaikh: "SHU", shuaiba: "SHB", airport: "KWI", nuwaiseeb: "NUW" };

function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const [temp, setTemp] = useState<string | null>(null);
  const [final, setFinal] = useState<string | null>(null);
  const [outcome, setOutcome] = useState(0);
  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return <Card><Empty icon="drafts" title={tx("File not found", "الملف غير موجود")} /></Card>;
  const d = s.declaration;
  const k = stage(s);
  const imp = st.orgs[s.importer];
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL"), coo = docOf(st, s, "COO"), il = docOf(st, s, "IL");
  const tr = (["BL", "AWB", "CMR"] as const).map((t) => docOf(st, s, t)).find(Boolean);
  const dO = docOf(st, s, "DO"), pre = docOf(st, s, "PRE");
  const licensed = me.role === "licensed";
  const lines = inv?.lines ?? [];
  const src = (doc?: Doc) => doc ? <span className="whitespace-nowrap text-[12px] text-faint">{L(DOC[doc.type].short)}{doc.version > 1 ? ` v${doc.version}` : ""}</span> : null;
  const history = (hs: string) => st.shipments.filter((o) => o.id !== s.id && o.importer === s.importer && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.lines?.some((l) => l.hs === hs))).length;
  const n = (x: number) => fmtNum(x, lang);
  // id: true marks real identifiers (set in mono); everything else is plain text.
  const header: { k: string; v: string; from?: React.ReactNode; id?: boolean }[] = [
    { k: tx("Declaration type", "نوع البيان"), v: tx("Import for home use", "استيراد للاستهلاك المحلي") },
    { k: tx("Customs post", "المركز الجمركي"), v: L(POSTS[s.post].name) },
    { k: tx("Importer", "المستورد"), v: L(imp.name) },
    { k: tx("Commercial registration", "السجل التجاري"), v: imp.ids.cr ?? "—", id: true },
    { k: tx("Import licence", "رخصة الاستيراد"), v: il?.number ?? imp.ids.importLicence ?? "—", from: src(il), id: true },
    { k: tx("Customs broker", "المخلّص الجمركي"), v: L(me.org.name) },
    { k: tx("Broker licence", "رخصة المخلّص"), v: me.org.ids.brokerLicence ?? "—", id: true },
    { k: `${tx("Transport document", "مستند النقل")} (${L(MODE[s.mode])})`, v: tr?.number ?? "—", from: src(tr), id: true },
    s.mode === "land"
      ? { k: tx("Pre-clearance reference", "مرجع التخليص المسبق"), v: pre?.number ?? "—", from: src(pre), id: true }
      : { k: tx("Delivery order", "إذن التسليم"), v: dO?.number ?? "—", from: src(dO), id: true },
    ...(s.mode === "air" ? [] : [{ k: s.mode === "land" ? tx("Truck plate", "لوحة الشاحنة") : tx("Containers", "الحاويات"), v: (s.mode === "land" ? tr?.plate : tr?.container) ?? "—", from: src(tr), id: true }]),
    { k: tx("Country of origin", "بلد المنشأ"), v: L(COUNTRY[s.origin.country] ?? { en: s.origin.country, ar: s.origin.country }), from: src(coo) },
    { k: tx("Invoice number", "رقم الفاتورة"), v: inv?.number ?? "—", from: src(inv), id: true },
    { k: tx("Invoice date", "تاريخ الفاتورة"), v: inv ? fmtDate(inv.date, lang) : "—", from: src(inv) },
    { k: tx("Terms · currency", "الشروط · العملة"), v: inv ? `${inv.incoterm} · ${inv.currency}` : "—", from: src(inv) },
    { k: tx("Packages · gross · net", "الطرود · القائم · الصافي"), v: pl ? `${n(pl.packages ?? 0)} · ${n(pl.grossKg ?? 0)} kg · ${n(pl.netKg ?? 0)} kg` : "—", from: src(pl) },
  ];
  const steps = [
    { label: tx("Prepared", "أُعدّ"), by: d.preparedBy, at: d.preparedAt, done: !!d.preparedBy },
    { label: tx("Approved", "اعتُمد"), by: d.approvedBy, at: d.approvedAt, done: !!d.approvedBy },
    { label: tx("Filed in MicroClear", "قُدّم في مايكروكلير"), at: d.filedAt, done: !!d.tempNo, extra: d.tempNo },
    { label: tx("Audited", "دُقّق"), at: d.auditedAt, done: !!d.finalNo, extra: d.finalNo },
    { label: tx("Released", "أُفرج عنه"), at: d.releasedAt, done: d.state === "released" },
  ];
  const OUTCOMES = [
    { en: "Audited, released after document check", ar: "دُقّق وأُفرج عنه بعد فحص المستندات" },
    { en: "Audited, referred to physical inspection", ar: "دُقّق وأُحيل إلى المعاينة" },
    { en: "Returned by the auditor for correction", ar: "أعاده المدقق للتصحيح" },
  ];
  const fails = s.checks.filter((c) => c.state === "fail");
  // the numbers MicroClear gives back, filled in so each step takes one press; the broker can overwrite them
  const digits = (salt: string) => String(parseInt(hash(salt + s.id).slice(0, 7), 16) % 10_000_000).padStart(7, "0");
  const tempNo = temp ?? `TD-26-${digits("temp")}`;
  const finalNo = final ?? `${POST_CODE[s.post] ?? "KWT"}-26-${digits("final")}`;
  const restorable = s.createdAt <= st.seededAt;
  const reportId = `SCR-${s.id.slice(3)}-${hash(s.id + (s.events[s.events.length - 1]?.hash ?? "")).slice(0, 6).toUpperCase()}`;

  return (
    <>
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

      <Card className="mb-6 overflow-x-auto">
        <ol className="flex min-w-[640px] items-stretch divide-x divide-line rtl:divide-x-reverse">
          {steps.map((x, i) => (
            <li key={i} className="flex-1 px-4 py-3">
              <div className={cx("flex items-center gap-1.5 text-[13px] font-semibold", x.done ? "text-fg" : "text-faint")}>
                {x.done ? <Check className="size-4 text-ok" /> : <span className="size-4 rounded-full border border-line-strong" />}{x.label}
              </div>
              <div className="mt-1 truncate text-[12px] text-muted">{x.by ? L(st.people[x.by]?.name ?? { en: "", ar: "" }) : x.extra ? <span className="ltr font-mono">{x.extra}</span> : "—"}</div>
              {x.at && <div className="text-[12px] text-faint">{fmtDate(x.at, lang, true)}</div>}
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px] xl:grid-rows-[auto_1fr]">
        {/* the next step comes first on a phone, so each action and the stage it moves to are on screen together */}
        <div className="xl:col-start-2 xl:row-start-1">
          <Card>
            <CardHeader title={tx("Next step", "الخطوة التالية")} sub={L(DECL_STATE[d.state].label)} />
            <div className="space-y-3 px-5 py-4 text-[12.5px]">
              {d.state === "not_ready" && (k === "ready"
                ? <><p className="text-muted">{tx("Every document is in and checked. A clerk prepares the sheet; the licensed broker approves it.", "كل المستندات مقدّمة ومتحقق منها. يعدّ المعقّب الورقة ويعتمدها المخلّص المرخّص.")}</p>
                  <button onClick={() => prepareDeclaration(me.actor, s.id)} className={cx(btn.primary, "w-full")}><FileCheck2 className="size-4" />{tx("Prepare the declaration", "أعدّ البيان")}</button></>
                : <p className="text-muted">{tx("Waiting for the checklist.", "بانتظار القائمة.")}</p>)}
              {d.state === "draft" && (licensed
                ? <><p className="text-muted">{tx(`Prepared by ${L(st.people[d.preparedBy ?? ""]?.name ?? { en: "", ar: "" })}. Check the sheet, then approve with your signature.`, `أعدّها ${L(st.people[d.preparedBy ?? ""]?.name ?? { en: "", ar: "" })}. راجع الورقة ثم اعتمدها بتوقيعك.`)}</p>
                  <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}>{tx("Approve and sign", "اعتمد ووقّع")}</button></>
                : <p className="rounded-xl bg-info-soft px-3 py-2 text-info">{tx("Waiting for the licensed broker to approve. Only the licensed broker can approve a declaration.", "بانتظار اعتماد المخلّص المرخّص. لا يعتمد البيان إلا المخلّص المرخّص.")}</p>)}
              {d.state === "approved" && <>
                <p className="text-muted">{tx("Key the sheet into MicroClear, attach the check report, submit, then record the temporary declaration number here.", "أدخل الورقة في مايكروكلير وأرفق تقرير الفحص وقدّم، ثم سجّل رقم البيان المؤقت هنا.")}</p>
                <div><label className={label}>{tx("Temporary declaration number", "رقم البيان المؤقت")}</label><input value={tempNo} onChange={(e) => setTemp(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
                <button disabled={!tempNo.trim()} onClick={() => recordFiled(me.actor, s.id, tempNo.trim())} className={cx(btn.primary, "w-full")}>{tx("Record the declaration", "سجّل البيان")}</button>
              </>}
              {d.state === "filed" && <>
                <p className="text-muted">{tx("When MicroClear shows the audit result, record it here so the importer and customs see it.", "عند ظهور نتيجة التدقيق في مايكروكلير سجّلها هنا ليراها المستورد والجمارك.")}</p>
                <div><label className={label}>{tx("Declaration number", "رقم البيان")}</label><input value={finalNo} onChange={(e) => setFinal(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
                <div><label className={label}>{tx("Outcome", "النتيجة")}</label><select value={outcome} onChange={(e) => setOutcome(Number(e.target.value))} className={field}>{OUTCOMES.map((o, i) => <option key={i} value={i}>{L(o)}</option>)}</select></div>
                <button disabled={!finalNo.trim()} onClick={() => recordAudited(me.actor, s.id, finalNo.trim(), OUTCOMES[outcome])} className={cx(btn.primary, "w-full")}>{tx("Record the outcome", "سجّل النتيجة")}</button>
              </>}
              {d.state === "audited" && <><p className="text-muted">{L(d.outcome ?? { en: "", ar: "" })}</p><button onClick={() => recordReleased(me.actor, s.id)} className={cx(btn.ok, "w-full")}>{tx("Record the release", "سجّل الإفراج")}</button></>}
              {d.state === "released" && <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{tx("Released", "أُفرج عنه")} · {fmtDate(d.releasedAt ?? "", lang)}</p>}
            </div>
            {restorable && (
              <div className="border-t border-line px-5 py-3">
                <button onClick={() => { if (confirm(tx("Put this file back to its starting point?", "إعادة هذا الملف إلى نقطة البداية؟"))) { restoreFile(s.id); setTemp(null); setFinal(null); setOutcome(0); } }}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted hover:text-fg"><RotateCcw className="size-3.5" />{tx("Start this file again", "ابدأ هذا الملف من جديد")}</button>
              </div>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {k !== "ready" && d.state === "not_ready" && (
            <Card className="border-warn/30">
              <CardHeader title={tx("Not ready yet", "غير جاهز بعد")} sub={tx("Preparing starts once every checklist item is checked and no check fails.", "يبدأ الإعداد عند التحقق من كل البنود دون فشل أي تحقق.")} action={<TriangleAlert className="size-5 text-warn" />} />
              <ul className="divide-y divide-line text-[12.5px]">
                {s.checklist.filter(isOpen).map((i) => <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(i.label)}</span><span className="text-muted"><OrgLine org={st.orgs[i.owner]} /></span></li>)}
                {fails.map((c) => <li key={c.key} className="px-5 py-2.5 text-bad">{L(c.detail)}</li>)}
              </ul>
            </Card>
          )}

          <Card>
            <CardHeader title={tx("Header", "رأس البيان")} sub={tx("In the order you key it into MicroClear. Each value comes from a checked document, named beside it: copy and paste, no retyping.", "بترتيب الإدخال في مايكروكلير. كل قيمة من مستند متحقق منه مذكور بجانبها: انسخ والصق دون إعادة كتابة.")} />
            <dl className="divide-y divide-line text-[13px]">
              {header.map((h, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)_auto]">
                  <dt className="col-span-2 text-[12px] text-muted sm:col-span-1 sm:text-[13px]">{h.k}</dt>
                  <dd className={cx("min-w-0 break-words font-medium", h.id && h.v !== "—" && "ltr text-start font-mono text-[12.5px]")}>{h.v}</dd>
                  <div className="flex items-center gap-1.5">{h.from}<CopyBtn value={h.v} /></div>
                </div>
              ))}
            </dl>
          </Card>

        </div>

        <div className="space-y-6 xl:col-start-2 xl:row-start-2">
          <Card>
            <CardHeader title={tx("Check report", "تقرير الفحص")} sub={<><span className="ltr font-mono text-fg">{reportId}</span> · {tx("Attach this one page to the declaration in MicroClear. Officers scan the QR to see the documents behind it.", "أرفق هذه الصفحة بالبيان في مايكروكلير. يمسح الموظفون الرمز لرؤية المستندات خلفه.")}</>} />
            <div className="flex items-start gap-4 px-5 py-4">
              <HashGlyph value={reportId} className="size-24 shrink-0" />
              <ul className="space-y-1.5 text-[12px]">
                {s.checks.map((c) => <li key={c.key} className="flex items-center gap-1.5">{c.state === "pass" ? <CircleCheck className="size-3.5 text-ok" /> : c.state === "fail" ? <CircleX className="size-3.5 text-bad" /> : <ShieldAlert className="size-3.5 text-warn" />}<span className={c.state === "fail" ? "text-bad" : "text-fg"}>{L(c.label)}</span></li>)}
              </ul>
            </div>
            <div className="border-t border-line px-5 py-3"><button onClick={() => window.print()} className={btn.secondary}><Printer className="size-4" />{tx("Print the check report", "اطبع تقرير الفحص")}</button></div>
          </Card>

          <Card className="p-5 text-[12.5px] leading-relaxed text-muted">
            <h2 className="text-[15px] font-semibold text-fg">{tx("Duty", "الرسوم")}</h2>
            <p className="mt-1">{tx("Duty is calculated in MicroClear. You raise the payment request there; the importer approves and pays it on Kuwait Customs eServices. Sila doesn't hold money or calculate duty.", "تُحسب الرسوم في مايكروكلير. ترفع طلب الدفع هناك ويعتمده المستورد ويدفعه في الخدمات الإلكترونية للجمارك. لا تحتفظ صلة بالأموال ولا تحسب الرسوم.")}</p>
          </Card>
        </div>
      </div>
      <Card className="mt-6">
        <CardHeader title={tx("Items", "البنود")} count={lines.length} sub={tx("HS codes are the exporter's, checked against the 12-digit GCC tariff; the note shows where this client used the code before.", "رموز النظام المنسق من المصدّر ومتحقق منها؛ تبيّن الملاحظة استخدام العميل للرمز سابقاً.")} />
        {lines.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the invoice.", "بانتظار الفاتورة.")}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-[12.5px]">
              <thead className="border-b border-line text-faint"><tr>
                {["#", tx("Description", "الوصف"), tx("HS code", "الرمز"), tx("Origin", "المنشأ"), tx("Quantity", "الكمية"), tx("Net kg", "الصافي كغ"), tx("Gross kg", "القائم كغ"), `${tx("Value", "القيمة")} (${inv?.currency})`].map((h, i) => <th key={i} className={cx("subhead px-4 py-3 font-medium", i >= 4 ? "text-end" : "text-start")}>{h}</th>)}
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
                      <td className="px-4 py-3 text-end tabular-nums">{n(l.qty)} {l.unit}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{n(plLine?.netKg ?? l.netKg)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{n(plLine?.grossKg ?? l.grossKg)}</td>
                      <td className="px-4 py-3 text-end tabular-nums"><div className="flex items-center justify-end gap-1">{n(l.value)}<CopyBtn value={String(l.value)} /></div></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-line-strong font-semibold"><tr>
                <td className="px-4 py-3" colSpan={5}>{tx("Total", "الإجمالي")}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(pl?.netKg ?? lines.reduce((a, l) => a + l.netKg, 0))}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(pl?.grossKg ?? lines.reduce((a, l) => a + l.grossKg, 0))}</td>
                <td className="px-4 py-3 text-end tabular-nums">{n(inv?.total ?? 0)}</td>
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
