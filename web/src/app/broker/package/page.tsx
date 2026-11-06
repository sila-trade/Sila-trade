"use client";
import Link from "next/link";
import { HOME } from "@/lib/sila/home";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CircleCheck, CircleX, FileDown, ShieldAlert } from "lucide-react";
import { unitIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { useTx } from "@/components/sila/bits";
import { filingChecks, filingLeftOut, filingDocs, reportIdOf, SHEET_GROUPS, sheetDuty, sheetRows, tariffQty } from "@/lib/sila/filing";
import { useTariff } from "@/components/sila/tariff-codes";
import { Original } from "@/components/live/original";
import { Paper } from "@/components/sila/paper";
import { btn, Card, cx, Empty } from "@/components/ui";
import { HasOwnBack } from "@/components/shell";
import { fmtDate, fmtNum, short } from "@/lib/format";
import { COUNTRY, docOn, MODE, packagesIn, POSTS } from "@/lib/sila/catalog";
import { docOf } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";
import { download } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { verifyHost } from "@/components/verify-host";

/** One printed page of the package: a white A4 sheet on screen, a page of its own on paper. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx("pkg-page mx-auto w-full max-w-[794px] bg-white px-6 py-7 text-fg shadow-[0_20px_60px_-30px_rgb(6_18_42/0.4)] sm:px-10 sm:py-9", className)}>{children}</section>;
}

/**
 * The filing package: what the broker attaches to the declaration in MicroClear, as one PDF. Page 1 is the check
 * report, page 2 the declaration values in entry order, then every signed document on the
 * file. Sila isn't connected to MicroClear; this is what the broker takes there.
 */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  // the whole tariff, for each line's rate and unit
  useTariff();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return waiting ? null : <Card><Empty icon="drafts" title={tx("File not found", "الملف غير موجود")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  const d = s.declaration;
  const imp = st.orgs[s.importer];
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL");
  const rows = sheetRows(st, s, me.org, { L, tx, lang });
  const docs = filingDocs(st, s);
  const reportId = reportIdOf(s);
  const n = (x: number) => fmtNum(x, lang);
  const who = (p?: string) => (p ? L(st.people[p]?.name ?? { en: "—", ar: "—" }) : "—");
  const lines = inv?.lines ?? [];
  const est = sheetDuty(st, s);
  const STATE = {
    pass: { icon: CircleCheck, cls: "text-ok", label: tx("Matches", "مطابق") },
    fail: { icon: CircleX, cls: "text-bad", label: tx("Mismatch", "غير مطابق") },
    warn: { icon: ShieldAlert, cls: "text-warn", label: tx("To review", "للمراجعة") },
    pending: { icon: ShieldAlert, cls: "text-faint", label: tx("Waiting", "قيد الانتظار") },
  } as const;
  const facts: [string, React.ReactNode][] = [
    [tx("Shipment file", "ملف الشحنة"), <span key="f" className="ltr font-mono">{s.id}</span>],
    [tx("Importer", "المستورد"), <>{L(imp.name)}{imp.ids.cr && <span className="text-muted"> · <span className="ltr font-mono">{/^CR\b/i.test(imp.ids.cr) ? imp.ids.cr : `CR ${imp.ids.cr}`}</span></span>}</>],
    [tx("Customs broker", "المخلّص الجمركي"), <>{L(me.org.name)}{me.org.ids.brokerLicence && <span className="text-muted"> · <span className="ltr font-mono">{me.org.ids.brokerLicence}</span></span>}</>],
    [tx("Customs post", "المركز الجمركي"), <>{L(POSTS[s.post].name)} · {L(MODE[s.mode])}</>],
    [tx("Goods", "البضاعة"), <>{L(s.goods)} · {L(COUNTRY[s.origin.country] ?? { en: s.origin.country, ar: s.origin.country })}</>],
    // (prepared and approved by the same licensed broker is one act: its approval, the owner's decision of 2 November)
    ...(d.approvedBy && d.preparedBy === d.approvedBy ? [] : [[tx("Prepared", "أُعدّ"), <>{who(d.preparedBy)}{d.preparedAt && <span className="text-muted"> · {fmtDate(d.preparedAt, lang, true)}</span>}</>] as [string, React.ReactNode]]),
    [tx("Approved by the licensed broker", "اعتمده المخلّص المرخّص"), d.approvedBy ? <>{who(d.approvedBy)}<span className="text-muted"> · {fmtDate(d.approvedAt ?? "", lang, true)}</span></> : <span className="text-warn">{tx("Not yet approved", "لم يُعتمد بعد")}</span>],
  ];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
          <h1 className="title text-[22px] text-fg sm:text-[26px]">{tx("Filing package", "ملف التقديم")}</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">{tx(`The check report, the declaration values and the ${docs.length === 1 ? "signed document" : `${docs.length} signed documents`}, as one PDF to attach to the declaration in the customs system.`, `تقرير الفحص وقيم البيان ${docs.length === 1 ? "والمستند الموقّع" : `والمستندات الموقّعة (${docs.length})`}، في ملف PDF واحد يُرفق بالبيان في النظام الجمركي.`)}</p>
          {failed && <p role="alert" className="mt-1 text-[13px] text-bad">{tx("The PDF couldn't be prepared. Try again in a moment.", "تعذّر تجهيز ملف PDF. حاولوا مجدداً بعد قليل.")}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <HasOwnBack /><Link href={`/broker/declaration/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back to the sheet", "العودة إلى الورقة")}</Link>
          {/* the product: Sila's own PDF of the package, made on the server from the documents' files and kept with its
              fingerprint; the demo prints the page */}
          <button disabled={saving} onClick={() => {
            if (!LIVE) { window.print(); return; }
            setSaving(true); setFailed(false);
            void download(`/api/files/${encodeURIComponent(s.id)}/package`, `${reportId}.pdf`).catch(() => setFailed(true)).finally(() => setSaving(false));
          }} className={btn.primary}><FileDown className="size-4" />{saving ? tx("Preparing…", "جارٍ التجهيز…") : tx("Save as PDF", "احفظوا بصيغة PDF")}</button>
        </div>
      </div>

      <div className="space-y-6 print:space-y-0">
        {/* 1. the check report */}
        <Page>
          <div className="flex items-start justify-between gap-6 border-b border-line pb-4">
            <div className="min-w-0">
              <Logo lang={lang} size="sm" />
              <h2 className="mt-3 text-[21px] font-semibold">{tx("Check report", "تقرير الفحص")}</h2>
              <div className="ltr mt-1 font-mono text-[13px] text-muted">{reportId}</div>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-[12px] sm:grid-cols-2">
            {facts.map(([k, v], i) => <div key={i}><dt className="text-[11.5px] text-muted">{k}</dt><dd className="mt-0.5">{v}</dd></div>)}
          </dl>

          <h3 className="mt-5 text-[14px] font-semibold">{tx("Cross-checks", "المطابقات")}</h3>
          <ul className="mt-1.5 divide-y divide-line border-y border-line text-[12px]">
            {filingChecks(st, s).map((c) => {
              const x = STATE[c.state];
              return (
                <li key={c.key} className="flex items-start gap-2.5 py-1.5">
                  <x.icon className={cx("mt-0.5 size-4 shrink-0", x.cls)} />
                  <div className="min-w-0 flex-1"><div className="font-medium">{L(c.label)}</div>{c.state !== "pass" && <div className="text-muted">{L(c.detail)}</div>}</div>
                  <span className={cx("shrink-0 text-[11.5px] font-medium", x.cls)}>{x.label}</span>
                </li>
              );
            })}
          </ul>
          {/* what the report leaves out: a check not passed on a document this package doesn't carry */}
          {filingLeftOut(st, s).length > 0 && <>
            <div className="mt-2 text-[11.5px] font-medium text-muted">{tx("Not in this package: checks on documents it doesn't carry", "ليست في هذا الملف: مطابقات على مستندات لا يحملها")}</div>
            <ul className="mt-1 divide-y divide-line border-y border-line text-[12px]">
              {filingLeftOut(st, s).map((c, i) => (
                <li key={i} className="flex items-start gap-2.5 py-1.5">
                  <div className="min-w-0 flex-1"><div>{L(c.label)}</div><div className="text-muted">{L(c.docs)}</div></div>
                  <span className={cx("shrink-0 text-[11.5px] font-medium", STATE[c.state].cls)}>{STATE[c.state].label}</span>
                </li>
              ))}
            </ul>
          </>}

          <h3 className="mt-5 text-[14px] font-semibold">{tx("Attached documents", "المستندات المرفقة")}</h3>
          <div className="mt-1.5 overflow-x-auto">
            <table className="w-full min-w-[520px] text-[11.5px]">
              <thead className="border-b border-line text-start text-muted"><tr>
                <th className="py-1.5 pe-3 text-start font-medium">#</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Document", "المستند")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Number", "الرقم")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Issued by", "أصدره")}</th>
                <th className="py-1.5 text-start font-medium">{tx("Verification", "التحقق")}</th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {docs.map((doc, i) => (
                  <tr key={doc.id}>
                    <td className="py-1 pe-3 tabular-nums text-muted">{i + 1}</td>
                    <td className="py-1 pe-3">{L(docOn(s, doc.type))}{doc.version > 1 ? ` v${doc.version}` : ""}</td>
                    <td className="ltr py-1 pe-3 text-start font-mono">{doc.number}</td>
                    <td className="py-1 pe-3">{doc.issuingBody?.en ? L(doc.issuingBody) : L(st.orgs[doc.issuer]?.short ?? { en: "—", ar: "—" })}</td>
                    <td className="ltr py-1 text-start font-mono text-muted">{short(doc.fingerprint)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 border-t border-line pt-2.5 text-[10.5px] leading-relaxed text-muted">
            {tx(`Each document is signed by the company that sent it and can be verified at ${verifyHost()} by its number or verification code. The cross-checks compare the documents with each other. They do not certify compliance.`,
              `كل مستند موقّع من الشركة التي أرسلته، ويمكن التحقق منه على ${verifyHost()} برقمه أو رمز التحقق. وتقارن المطابقات المستندات ببعضها، ولا تشهد بالمطابقة للقواعد.`)}
          </p>
        </Page>

        {/* 2. the declaration values */}
        <Page>
          <h2 className="text-[18px] font-semibold">{tx("Declaration values", "قيم البيان")}</h2>
          <p className="mt-1 text-[12px] text-muted">{tx("Grouped as on the customs declaration, each from the checked document named beside it.", "مجمّعة كما في البيان الجمركي، وكل قيمة من المستند المفحوص المذكور بجانبها.")}</p>
          <dl className="mt-4 border-y border-line text-[12.5px]">
            {rows.map((r, i) => (<div key={i}>
              {r.group !== rows[i - 1]?.group && <div className="border-t border-line pb-0.5 pt-2.5 text-[12px] font-semibold first:border-t-0">{L(SHEET_GROUPS[r.group])}</div>}
              <div className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_auto] items-baseline gap-x-3 border-t border-line/60 py-1.5">
                <dt className="text-muted">{r.k}</dt>
                <dd className={cx("min-w-0 break-words font-medium", r.id && r.v !== "—" && "ltr text-start font-mono text-[12px]")}>{r.v}</dd>
                <span className="whitespace-nowrap text-[11px] text-faint">{r.from ? L(docOn(s, r.from.type, "short")) : ""}</span>
              </div>
            </div>))}
          </dl>
          <h3 className="mt-6 text-[14px] font-semibold">{tx("Items", "البنود")}</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[720px] text-[11.5px]">
              <thead className="border-b border-line text-muted"><tr>
                {["#", tx("Description", "الوصف"), tx("HS code", "الرمز"), tx("Origin", "المنشأ"), tx("Packages", "الطرود"), tx("Quantity", "الكمية"), tx("Net kg", "الصافي كغ"), tx("Gross kg", "القائم كغ"), `${tx("Value", "القيمة")} (${inv?.currency ?? ""})`, tx("Rate", "النسبة"), tx(`Duty, est. (${HOME.currency.code})`, `الرسوم التقديرية (${HOME.currency.ar})`)].map((h, i) => <th key={i} className={cx("py-1.5 pe-2 font-medium", i >= 4 ? "text-end" : "text-start")}>{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="py-1.5 pe-2 text-muted">{i + 1}</td>
                    <td className="py-1.5 pe-2">{L(l.desc)}</td>
                    <td className="ltr py-1.5 pe-2 text-start font-mono">{l.hs}</td>
                    <td className="py-1.5 pe-2">{l.origin}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{packagesIn(n(pl?.lines?.[i]?.packages || l.packages), pl?.lines?.[i]?.kind, L, lang)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)}{(() => { const tq = tariffQty(l, pl?.lines?.[i]); return tq && tq.unit.en !== "kg" && tq.qty !== l.qty && <div className="text-muted">= {n(tq.qty)} {L(tq.unit)}</div>; })()}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(pl?.lines?.[i]?.netKg ?? l.netKg)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(pl?.lines?.[i]?.grossKg ?? l.grossKg)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(l.value)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{est.each[i]?.gcc ? tx("0% GCC", "0% خليجي") : `${est.each[i]?.rate ?? 0}%`}</td>
                    <td className="py-1.5 text-end tabular-nums">{fmtNum(est.each[i]?.kwd ?? 0, lang)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line-strong font-semibold"><tr>
                <td className="py-1.5" colSpan={4}>{tx("Total", "الإجمالي")}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(pl?.packages ?? lines.reduce((a, l, i) => a + (pl?.lines?.[i]?.packages || l.packages || 0), 0))}</td>
                <td />
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(pl?.netKg ?? lines.reduce((a, l) => a + l.netKg, 0))}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(pl?.grossKg ?? lines.reduce((a, l) => a + l.grossKg, 0))}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(inv?.total ?? 0)}</td>
                <td />
                <td className="py-1.5 text-end tabular-nums">{fmtNum(est.kwd, lang)}</td>
              </tr></tfoot>
            </table>
          </div>
        </Page>

        {/* 3. every signed document on the file, as its sender uploaded it: the pages the PDF carries (a document
            without a file, an electronic record, shows as Sila holds it) */}
        {docs.map((doc, i) => (
          <section key={doc.id} className="pkg-page mx-auto w-full max-w-[794px]">
            <div className="mb-2 flex justify-between gap-3 text-[11.5px] text-muted print:mb-3">
              <span>{tx(`Attachment ${i + 1} of ${docs.length}`, `المرفق ${i + 1} من ${docs.length}`)} · {L(docOn(s, doc.type))}</span>
              <span className="ltr font-mono">{doc.number}</span>
            </div>
            {LIVE && doc.file?.sha256 ? <Original sha256={doc.file.sha256} fallback={<Paper doc={doc} st={st} />} /> : <Paper doc={doc} st={st} />}
          </section>
        ))}
      </div>
    </>
  );
}

export default function PackagePage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
