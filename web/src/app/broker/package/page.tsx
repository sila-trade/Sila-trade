"use client";
import { valuesSaid } from "@/lib/sila/value";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CircleCheck, CircleX, FileDown, ShieldAlert } from "lucide-react";
import { unitIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { useSay, useTx } from "@/components/sila/bits";
import { packagesIn, packedLines, SHEET_GROUPS, sheetDuty, sheetGroups, sheetRows, sheetSource, tariffQty, tariffUnitWord } from "@/lib/sila/filing";
import { packagePage } from "@/lib/sila/package-page";
import { useTariff } from "@/components/sila/tariff-codes";
import { Original } from "@/components/live/original";
import { Paper } from "@/components/sila/paper";
import { btn, cx, PageEmpty, Scroll } from "@/components/ui";
import { HasOwnBack } from "@/components/shell";
import { fmtFilsNum, fmtNum, short } from "@/lib/format";
import { DOC, docOn } from "@/lib/sila/catalog";
import { issuedByOf } from "@/lib/sila/doc-words";
import { docOf, goodsLines, shippedInvoice } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";
import { download } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { antiDumpingEstWords, attachmentOfWords, cifEstWords, dutyEstWords, packageIntroWords, packageVerifyWords, partOfWords } from "@/lib/sila/broker-words";
import { declarationOf } from "@/lib/sila/declared";
import { boxesSaid } from "@/lib/sila/declaration-form";
import { BROKER_PACKAGE_UI } from "@/lib/sila/broker-ui";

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
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  if (!s) return waiting ? null : <PageEmpty icon="drafts" title={say(BROKER_PACKAGE_UI.fileNotFound)} action={<Link href="/broker/" className={btn.secondary}>{say(BROKER_PACKAGE_UI.backToTheDesk)}</Link>} />;
  const inv = docOf(st, s, "INV");
  const rows = sheetRows(st, s, me.org, { L, tx, lang });
  // the report as its model has it (package-page.ts packagePage): its facts, cross-checks and what it leaves out
  const page = packagePage(st, s, me.org), docs = page.data.docs, reportId = page.data.reportId;
  const n = (x: number) => fmtNum(x, lang);
  // the goods the declaration states, as the sheet reads them: the file's lines (of an invoice shipped in parts, the part
  // this file carries), and the rate as the sheet gives it (audit CR7-003)
  const carried = shippedInvoice(st, s) ?? inv;
  const lines = inv?.lines?.length ? goodsLines(st, s) : [];
  // (the value in its one currency, or each item's beside it and the total by currency: audit DT-01)
  const vs = valuesSaid(st, s, lines);
  const packed = packedLines(st, s, lines);
  const est = sheetDuty(st, s), dumped = est.each.some((x) => x.antiDumping);
  const STATE = {
    pass: { icon: CircleCheck, cls: "text-ok" }, fail: { icon: CircleX, cls: "text-bad" },
    warn: { icon: ShieldAlert, cls: "text-warn" }, pending: { icon: ShieldAlert, cls: "text-faint" },
  } as const;
  const facts: [string, React.ReactNode][] = page.facts.map((f, i) => [L(f.label), i === page.facts.length - 1 && !page.data.approved ? <span className="text-warn">{L(f.value)}</span> : L(f.value)]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-1 text-[13px] text-muted">{say(BROKER_PACKAGE_UI.shipmentFile)} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
          <h1 className="title text-[22px] text-fg sm:text-[26px]">{say(BROKER_PACKAGE_UI.filingPackage)}</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">{say(packageIntroWords(docs.length))}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <HasOwnBack /><Link href={`/broker/declaration/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{say(BROKER_PACKAGE_UI.backToTheSheet)}</Link>
          {/* the product: Sila's own PDF of the package, made on the server from the documents' files and kept with its
              fingerprint; the demo prints the page */}
          <button disabled={saving} onClick={() => {
            if (!LIVE) { window.print(); return; }
            setSaving(true);
            void download(`/api/files/${encodeURIComponent(s.id)}/package`, `${reportId}.pdf`, BROKER_PACKAGE_UI.thePdfCouldnTBe).finally(() => setSaving(false));
          }} className={btn.primary}><FileDown className="size-4" />{saving ? say(BROKER_PACKAGE_UI.preparing) : say(BROKER_PACKAGE_UI.saveAsPdf)}</button>
          {/* made in numbered parts, its documents' files too large for one PDF: each part to save (audit SC-08) */}
          {LIVE && declarationOf(s).package?.report === reportId && (declarationOf(s).package?.parts ?? []).slice(1).map((_p, i) => (
            <button key={i} disabled={saving} onClick={() => { setSaving(true);
              void download(`/api/files/${encodeURIComponent(s.id)}/package?part=${i + 2}`, `${reportId}-part-${i + 2}.pdf`, BROKER_PACKAGE_UI.thePdfCouldnTBe).finally(() => setSaving(false)); }}
              className={btn.secondary}><FileDown className="size-4" />{say(partOfWords(i + 2, declarationOf(s).package!.parts!.length))}</button>))}
        </div>
      </div>

      <div className="space-y-6 print:space-y-0">
        {/* 1. the check report */}
        <Page>
          <div className="flex items-start justify-between gap-6 border-b border-line pb-4">
            <div className="min-w-0">
              <Logo lang={lang} size="sm" />
              <h2 className="mt-3 text-[21px] font-semibold">{say(DOC.CHECKREP.short)}</h2>
              <div className="ltr mt-1 font-mono text-[13px] text-muted">{reportId}</div>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-[12px] sm:grid-cols-2">
            {facts.map(([k, v], i) => <div key={i}><dt className="text-[11.5px] text-muted">{k}</dt><dd className="mt-0.5">{v}</dd></div>)}
          </dl>

          <h3 data-show="pkg-checks" className="mt-5 scroll-mt-6 text-[14px] font-semibold">{say(BROKER_PACKAGE_UI.crossChecks)}</h3>
          <ul className="mt-1.5 divide-y divide-line border-y border-line text-[12px]">
            {page.checks.map((c) => {
              const x = STATE[c.data.state];
              return (
                <li key={c.data.key} className="flex items-start gap-2.5 py-1.5">
                  <x.icon className={cx("mt-0.5 size-4 shrink-0", x.cls)} />
                  <div className="min-w-0 flex-1"><div className="font-medium">{L(c.label)}</div>{c.detail && <div className="text-muted">{L(c.detail)}</div>}</div>
                  <span className={cx("shrink-0 text-[11.5px] font-medium", x.cls)}>{L(c.state)}</span>
                </li>
              );
            })}
          </ul>
          {/* what the report leaves out: a check not passed on a document this package doesn't carry */}
          {page.leftOut.length > 0 && <>
            <div className="mt-2 text-[11.5px] font-medium text-muted">{say(BROKER_PACKAGE_UI.notInThisPackageChecks)}</div>
            <ul className="mt-1 divide-y divide-line border-y border-line text-[12px]">
              {page.leftOut.map((c, i) => (
                <li key={i} className="flex items-start gap-2.5 py-1.5">
                  <div className="min-w-0 flex-1"><div>{L(c.label)}</div><div className="text-muted">{L(c.docs)}</div></div>
                  <span className={cx("shrink-0 text-[11.5px] font-medium", STATE[c.data.state].cls)}>{L(c.state)}</span>
                </li>
              ))}
            </ul>
          </>}

          <h3 className="mt-5 text-[14px] font-semibold">{say(BROKER_PACKAGE_UI.attachedDocuments)}</h3>
          <Scroll label={say(BROKER_PACKAGE_UI.attachedDocuments)} className="mt-1.5 overflow-x-auto">
            <table className="w-full min-w-[520px] text-[11.5px]">
              <thead className="border-b border-line text-start text-muted"><tr>
                <th className="py-1.5 pe-3 text-start font-medium">#</th>
                <th className="py-1.5 pe-3 text-start font-medium">{say(BROKER_PACKAGE_UI.document)}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{say(BROKER_PACKAGE_UI.number)}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{say(BROKER_PACKAGE_UI.issuedBy)}</th>
                <th className="py-1.5 text-start font-medium">{say(BROKER_PACKAGE_UI.verification)}</th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {docs.map((doc, i) => (
                  <tr key={doc.id}>
                    <td className="py-1 pe-3 tabular-nums text-muted">{i + 1}</td>
                    <td className="py-1 pe-3">{L(docOn(s, doc.type))}</td>
                    <td className="ltr py-1 pe-3 text-start font-mono">{doc.number}</td>
                    <td className="py-1 pe-3">{L(issuedByOf(st, doc))}</td>
                    <td className="ltr py-1 text-start font-mono text-muted">{short(doc.fingerprint)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Scroll>
          <p className="mt-4 border-t border-line pt-2.5 text-[10.5px] leading-relaxed text-muted">
            {say(packageVerifyWords())}
          </p>
        </Page>

        {/* 2. the declaration values */}
        <Page>
          <h2 className="text-[18px] font-semibold">{say(BROKER_PACKAGE_UI.declarationValues)}</h2>
          <p className="mt-1 text-[12px] text-muted">{say(BROKER_PACKAGE_UI.groupedAsOnTheCustoms)}</p>
          {/* one list per group under its heading, each row a term and its value alone (audit FC-17) */}
          <div className="mt-4 border-y border-line text-[12.5px]">
            {sheetGroups(rows).map((g, gi) => (
              <section key={`${g.group}-${gi}`} className="border-t border-line first:border-t-0">
                <h3 className="pb-0.5 pt-2.5 text-[12px] font-semibold">{L(SHEET_GROUPS[g.group])}</h3>
                <dl>
                  {g.rows.map((r, i) => (
                    // (label over value on a phone, as on the declaration sheet; beside it from sm: audit r2 FF-114, the
                    // values broke inside words at 390 px)
                    <div key={i} className="grid grid-cols-1 items-baseline gap-x-3 gap-y-0.5 border-t border-line/60 py-1.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
                      <dt className="text-muted">{r.k}{r.box && <span className="block text-[11px] text-faint">{boxesSaid(r.box, lang, r.k)}</span>}</dt>
                      <dd className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
                        <span className={cx("min-w-0 break-words font-medium", r.id && r.v !== "—" && "ltr text-start font-mono text-[12px]")}>{r.v}</span>
                        <span className="whitespace-nowrap text-[11px] text-faint">{sheetSource(s, r, L) ?? ""}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          <h3 className="mt-6 text-[14px] font-semibold">{say(BROKER_PACKAGE_UI.items)}</h3>
          <Scroll label={say(BROKER_PACKAGE_UI.items)} className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[800px] text-[11.5px]">
              <thead className="border-b border-line text-muted"><tr>
                {["#", say(BROKER_PACKAGE_UI.description), say(BROKER_PACKAGE_UI.hsCode), say(BROKER_PACKAGE_UI.origin), say(BROKER_PACKAGE_UI.packages), say(BROKER_PACKAGE_UI.quantity), say(BROKER_PACKAGE_UI.netKg), say(BROKER_PACKAGE_UI.grossKg), `${say(BROKER_PACKAGE_UI.value)}${vs.one ? ` (${vs.one})` : ""}`, say(cifEstWords()), say(BROKER_PACKAGE_UI.rate), say(dutyEstWords()), ...(dumped ? [say(antiDumpingEstWords())] : [])].map((h, i) => <th key={i} className={cx("py-1.5 pe-2 font-medium", i >= 4 ? "text-end" : "text-start")}>{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="py-1.5 pe-2 text-muted">{i + 1}</td>
                    <td className="py-1.5 pe-2">{L(l.desc)}</td>
                    <td className="ltr py-1.5 pe-2 text-start font-mono">{l.hs}</td>
                    <td className="py-1.5 pe-2">{l.origin}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{packagesIn(packed.lines[i].packages, packed.lines[i].kind, lang, s.bulk)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)}{(() => { const tq = tariffQty(l, packed.lines[i]); return tq && tq.unit.en !== "kg" && tq.qty !== l.qty && <div className="text-muted">= {n(tq.qty)} {L(tariffUnitWord(tq.qty, tq.unit))}</div>; })()}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(packed.lines[i].netKg)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{n(packed.lines[i].grossKg)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{vs.one ? n(l.value) : `${vs.currencyOf(l)} ${n(l.value)}`}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{fmtFilsNum(est.each[i]?.cifKwd ?? NaN, lang)}</td>
                    <td className="py-1.5 pe-2 text-end tabular-nums">{est.each[i]?.gcc && !est.each[i]?.claimFails ? say(BROKER_PACKAGE_UI.n0Gcc) : `${est.each[i]?.rate ?? 0}%${est.each[i]?.claimFails ? `, ${say(BROKER_PACKAGE_UI.claimNotMet)}` : ""}`}</td>
                    <td className="py-1.5 text-end tabular-nums">{fmtNum(est.each[i]?.dutyKwd ?? 0, lang)}</td>
                    {dumped && <td className="py-1.5 ps-2 text-end tabular-nums">{est.each[i]?.antiDumping ? <>{fmtNum(est.each[i].antiDumpingKwd, lang)}<div className="text-muted">{est.each[i].antiDumping!.rate}% · <span className="ltr font-mono">{est.each[i].bulletin ?? "—"}</span></div></> : "—"}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line-strong font-semibold"><tr>
                <td className="py-1.5" colSpan={4}>{say(BROKER_PACKAGE_UI.total)}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{packagesIn(packed.total.packages, undefined, lang, s.bulk)}</td>
                <td />
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(packed.total.netKg)}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{n(packed.total.grossKg)}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{vs.one ? (carried?.total !== undefined ? n(carried.total) : "") : vs.totals.map((x) => `${x.currency} ${n(x.amount)}`).join(" + ")}</td>
                <td className="py-1.5 pe-2 text-end tabular-nums">{fmtFilsNum(est.cifKwd, lang)}</td>
                <td />
                <td className="py-1.5 text-end tabular-nums">{fmtNum(est.dutyKwd, lang)}</td>
                {dumped && <td className="py-1.5 ps-2 text-end tabular-nums">{fmtNum(est.antiDumpingKwd, lang)}</td>}
              </tr></tfoot>
            </table>
          </Scroll>
        </Page>

        {/* 3. every signed document on the file, as its sender uploaded it: the pages the PDF carries (a document
            without a file, an electronic record, shows as Sila holds it) */}
        {docs.map((doc, i) => (
          <section key={doc.id} className="pkg-page mx-auto w-full max-w-[794px]">
            <div className="mb-2 flex justify-between gap-3 text-[11.5px] text-muted print:mb-3">
              <span>{say(attachmentOfWords(i + 1, docs.length))} · {L(docOn(s, doc.type))}</span>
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
