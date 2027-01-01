"use client";
import { GoodsName } from "@/components/sila/goods-name";
import { valuesSaid } from "@/lib/sila/value";
import { afterFilingOn, clock } from "@/lib/sila/env";
import { DateField } from "@/components/date-field";
import { declaredAt } from "@/lib/sila/stage";
import Link from "next/link";
import { WcoDownload } from "@/components/sila/wco";
import {  flags } from "@/lib/sila/procedure";
import { GoAhead } from "@/components/sila/go-ahead";
import { Suspense, useState, type ReactNode } from "react";
import { usePages } from "@/components/sila/pages";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, CircleX, Copy, FileCheck2, FileDown, FileUp, PenLine, ShieldAlert, TriangleAlert } from "lucide-react";
import { Btn, btn, Card, CardHeader, cx, field, More, reach, tap, PageEmpty, Scroll } from "@/components/ui";
import { HasOwnBack } from "@/components/shell";
import { OrgLine, RouteLine, useSay, useTx } from "@/components/sila/bits";
import { UI, needOf } from "@/lib/sila/ui-words";
import { antiDumpingEstWords, bulletinWords, cifEstWords, dutyEstWords, printoutWords, usedBeforeWords } from "@/lib/sila/broker-words";
import { boxesSaid, boxNumbers, ITEM_BOXES, type FormBox } from "@/lib/sila/declaration-form";
import { declarationCard } from "@/lib/sila/declaration-card";
import { MetaLine, StepList } from "@/components/sila/steps";
import { declarationSheetPage, declarationSteps } from "@/lib/sila/declaration-page";
import { AfterFiling } from "@/components/sila/after-filing";
import { EndingCard } from "@/components/sila/ending";
import { attachOnItsOwn, govChecks, packagesIn, packedLines, producerOf, producerOwed, reportIdOf, SHEET_GROUPS, sheetDuty, sheetGroups, sheetCopy, sheetLineOrder, sheetRows, sheetSource, tariffQty, tariffUnitWord, type SheetRow } from "@/lib/sila/filing";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate, fmtFils, fmtFilsNum, fmtNum, kwDayOf } from "@/lib/format";
import { lineName, lineOf } from "@/lib/sila/tariff";
import { SaveFile } from "@/components/live/file";
import {  COUNTRY, docNamed, docOn } from "@/lib/sila/catalog";
import { declStage, docOf, goodsLines, shippedInvoice } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { shipmentsAskedOf } from "@/components/sila/appoint";
import { AskedOfYou } from "@/components/sila/asked-of-you";
import { canRecordRelease } from "@/lib/sila/policy";
import { approveDeclaration, prepareDeclaration, recordFiled } from "@/lib/sila/store";
import { MarkReleasedButton } from "@/components/sila/released-mark";
import type { Doc, Shipment } from "@/lib/sila/types";
import { kgIn, plainText, unitIn, type Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { uploadChosen, uploadTrouble, useFileById } from "@/lib/live/state";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { TermHelp } from "@/components/sila/explain";
import { useTariff } from "@/components/sila/tariff-codes";
import { DECLARATION_UI } from "@/lib/sila/broker-ui";
import { rowDoc, rowDocId } from "@/lib/sila/rows";
import { latinDigits } from "@/lib/sila/paper-number";
import { TEXT_MAX } from "@/lib/sila/types";

/** A document's file saved under what it is: "SF-26-01016 Commercial invoice INV-0412.pdf". */
const savedName = (s: Shipment, d: Doc) => {
  const ext = /\.[a-z0-9]{2,5}$/i.exec(d.file?.name ?? "")?.[0] ?? (d.file?.mime === "application/pdf" ? ".pdf" : "");
  return `${s.id} ${docOn(s, d.type).en} ${d.number}`.replace(/[\\/:*?"<>|]+/g, "-").trim() + ext;
};

/** A reference with an Arabic date after it ("IHK-K-26-0418821 · 23 أكتوبر 2026"): only the reference reads left to right. */
const mixed = (v: string) => /[\u0600-\u06FF]/.test(v) && v.includes(" · ");

/** The sheet's lines a page at a time, in the order the rules list them (filing.ts sheetLineOrder): each row carries `data-row`. */
function PagedLines<T>({ order, resetOn, children }: { order: T[]; resetOn: unknown; children: (shown: T[]) => ReactNode }) {
  const { shown, top, pager } = usePages(order, resetOn);
  return <><div ref={top}>{children(shown)}</div>{pager}</>;
}

function CopyBtn({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  const say = useSay();
  return (
    <button onClick={() => { navigator.clipboard?.writeText(plainText(value)).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className={cx(reach, "shrink-0 rounded-md p-1 text-faint hover:bg-surface-2 hover:text-fg")} aria-label={say(UI.copy)}>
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
  const tx = useTx(), say = useSay();
  const [sign, setSign] = useState(false);
  const [filedNo, setFiledNo] = useState("");
  const [filedOn, setFiledOn] = useState(() => kwDayOf(new Date(clock()).toISOString()));
  // MicroClear's printout, when the broker takes the number from it: read here, kept on the file as the declaration
  const [printout, setPrintout] = useState<{ name: string; size: number; sha256: string; mime: string } | null>(null);
  const [readNote, setReadNote] = useState<"reading" | "read" | "none" | "failed" | null>(null);
  const [trouble, setTrouble] = useState<Bi | null>(null);
  const fromPrintout = async (fs: File[]) => {
    if (!fs.length) return;
    setReadNote("reading"); setTrouble(null);
    // (why an upload failed, as every upload says it: state.ts uploadTrouble; a printout that uploaded and wasn't read
    // is the reader's to say)
    let up: Awaited<ReturnType<typeof uploadChosen>>["up"];
    try { up = (await uploadChosen(fs)).up; } catch (e) { setReadNote(null); setTrouble(uploadTrouble(fs, e)); return; }
    try {
      setPrintout(up);
      const r = await api<{ number?: string }>("POST", "/api/reader/declaration", { sha256: up.sha256 });
      if (r.number) { setFiledNo(r.number); setReadNote("read"); } else setReadNote("none");
    } catch { setReadNote("failed"); }
  };

  if (!me) return null;
  const st = me.st;
  const s = st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  // (one a client asked it to take on is in its requests until it answers, as on the file)
  if (!s && shipmentsAskedOf(st, me.org.id).some((x) => x.id === id)) return <AskedOfYou id={id} />;
  if (!s) return waiting ? null : <PageEmpty icon="drafts" title={say(DECLARATION_UI.fileNotFound)} action={<Link href="/broker/" className={btn.secondary}>{say(DECLARATION_UI.backToTheDesk)}</Link>} />;
  const imp = st.orgs[s.importer];
  // the goods the declaration states: the file's lines (of an invoice shipped in parts, the part this file carries)
  const inv = docOf(st, s, "INV"), shipped = shippedInvoice(st, s) ?? inv;
  const lines = inv?.lines?.length ? goodsLines(st, s) : [];
  const packed = packedLines(st, s, lines);
  // (each item's producer, which the broker keys in the customs system: audit LKW-017)
  const producer = producerOf(st, s);
  const src = (r: SheetRow) => { const n = sheetSource(s, r, L); return n ? <span className="whitespace-nowrap text-[12px] text-faint">{n}</span> : null; };
  const history = (hs: string) => st.shipments.filter((o) => o.id !== s.id && o.importer === s.importer && o.checklist.some((i) => i.type === "INV" && rowDocId(i) && rowDoc(st, i)?.lines?.some((l) => l.hs === hs))).length;
  const n = (x: number) => fmtNum(x, lang);
  // (the value in its one currency, named in the heading; with invoices in several, each item's beside it and the total by
  // currency: audit DT-01)
  const vs = valuesSaid(st, s, lines), val = (l: { value: number; currency?: string }) => (vs.one ? n(l.value) : `${vs.currencyOf(l)} ${n(l.value)}`);
  const totalSaid = vs.one ? `${vs.one} ${n(shipped?.total ?? 0)}` : vs.totals.map((x) => `${x.currency} ${n(x.amount)}`).join(" + ");
  const header = sheetRows(st, s, me.org, { L, tx, lang });
  const est = sheetDuty(st, s), dumped = est.each.some((x) => x.antiDumping);
  // (the lines a page at a time, those the broker has to look at first: filing.ts sheetLineOrder, audit run 2 t8-09)
  const order = sheetLineOrder(s, lines, { est, packed, producer });
  // (a line whose duty-free origin claim its group's certificate doesn't bear out: the tariff's rate the estimate takes,
  // and that the claim isn't met, as the line's own estimate says; audit ASG-05, audit 4 RL-03)
  const gccRate = say(DECLARATION_UI.gccFree), notMet = say(DECLARATION_UI.claimNotMet);
  const claimed = (e: { claimFails: boolean }) => e.claimFails;
  const reportId = reportIdOf(s);
  const pkg = `/broker/package/?id=${s.id}`;
  // where the declaration stands, what holds the signing and what only flags, as this person reads it
  // (declaration-card.ts): the same for every brokerage
  // (the sheet's lines as its model has them, said once: declaration-page.ts declarationSheetPage, what the walks read)
  const sheet = declarationSheetPage(st, s, me.actor), line = (id: string) => sheet.find((x) => x.id === id)?.line;
  const c = (sheet.find((x) => x.id === "the declaration's steps")?.card as ReturnType<typeof declarationCard> | undefined) ?? declarationCard(st, s, me.actor), { toPrepare, held } = c.data;
  const status = say(line("the declaration's steps")) || undefined;

  // the steps, as the rules core lays them out (declaration-page.ts): approve and sign (Sila fills the sheet in: nothing
  // to prepare; the owner, 2 November), filing in MicroClear from this sheet, recorded here with MicroClear's number, and
  // the release; what each says is the model's, the page adds the buttons and the form
  // (MicroClear's number as typed, Arabic digits read as recordFiled reads them, audit CR7-004)
  const noOk = /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(latinDigits(filedNo.trim()));
  // the day customs registered it, from the approval (the declaration not yet filed) to today (actions.ts recordFiled; audit R3-2-006)
  const today = kwDayOf(new Date(clock()).toISOString()), approvedAt = declaredAt(s), approvedDay = approvedAt ? kwDayOf(approvedAt) : "";
  const dayOk = !!filedOn && filedOn <= today && (!approvedDay || filedOn >= approvedDay);
  const model = declarationSteps(st, s, me.actor), text = (k: string) => model.find((x) => x.key === k)?.text ?? [];
  const bodies: Record<string, React.ReactNode> = {
    sign: c.licensed
      ? <>{c.sign && <p className="text-muted">{say(c.sign.lead)}</p>}
        {/* the arrival comes with the transport document, from whoever books the carriage: until then, not approvable */}
        {c.sign && c.sign.held.length > 0 && <ul className="space-y-1.5 rounded-xl bg-warn-soft px-3 py-2.5 text-[12.5px] text-fg">{c.sign.held.map((x, i) => <li key={i}>{say(x)}</li>)}</ul>}
        {c.sign?.flagged.map((x, i) => <p key={i} className="text-[12.5px] text-warn">{say(x)}</p>)}
        {c.sign?.orderFirst && <p className="text-muted">{say(c.sign.orderFirst)}</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Link href={pkg} className={cx(btn.secondary, "w-full")}><FileDown className="size-4" />{say(DECLARATION_UI.reviewTheFilingPackage)}</Link>
          {/* (from the sheet as Sila filled it in: past what only flags, once confirmed; signing prepares and approves) */}
          {declStage(s) === "not_ready"
            ? <GoAhead wait={held.length > 0 && DECLARATION_UI.waitsForTheAbove} open={flags(toPrepare)} listed anyway={say(DECLARATION_UI.signItAnyway)} onGo={() => setSign(true)} className={cx(btn.primary, "w-full")}><PenLine className="size-4" />{say(DECLARATION_UI.approveAndSign)}</GoAhead>
            : <Btn wait={held.length > 0 && DECLARATION_UI.waitsForTheAbove} onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}><PenLine className="size-4" />{say(DECLARATION_UI.approveAndSign)}</Btn>}
        </div></>
      // (without the licence: it passes the sheet to the brokerage's licensed brokers, who are told)
      : declStage(s) === "draft"
        ? <p className="text-muted">{say(c.unlicensed)}</p>
        : <><p className="text-muted">{say(c.unlicensed)}</p>
          <GoAhead open={flags(toPrepare)} listed anyway={say(DECLARATION_UI.sendItAnyway)} onGo={() => prepareDeclaration(me.actor, s.id)} className={cx(btn.primary, "w-full")}><FileCheck2 className="size-4" />{say(DECLARATION_UI.sendToALicensedBroker)}</GoAhead></>,
    file: <>
      {text("file").map((x, i) => <p key={i} className="text-muted">{say(x)}</p>)}
      <Link href={pkg} className={cx(btn.secondary, "w-full")}><FileDown className="size-4" />{say(DECLARATION_UI.openTheFilingPackage)}</Link>
      <form onSubmit={(e) => { e.preventDefault(); if (noOk && dayOk) recordFiled(me.actor, s.id, filedNo.trim(), printout ?? null, { on: filedOn }); }} className="mt-3 space-y-2 border-t border-line pt-3">
        <label htmlFor="filed-no" className="block text-[12.5px] font-medium text-fg">{say(DECLARATION_UI.temporaryDeclarationNumberInThe)}</label>
        <input maxLength={TEXT_MAX.paperNo} id="filed-no" value={filedNo} onChange={(e) => setFiledNo(e.target.value)} autoComplete="off" spellCheck={false} className={cx(field, "ltr font-mono")} />
        <label htmlFor="filed-on" className="block text-[12.5px] font-medium text-fg">{say(DECLARATION_UI.registeredOn)}</label>
        <DateField id="filed-on" value={filedOn} min={approvedDay || undefined} max={today} onChange={(v) => setFiledOn(v)} className={field} />
        {LIVE && <>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-accent-text">
            <FileUp className="size-4" />{printout ? say(printoutWords(printout.name)) : say(DECLARATION_UI.orTakeItFromThe)}
            <input type="file" accept=".pdf,image/*" multiple className="hidden" onChange={(e) => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; void fromPrintout(fs); }} />
          </label>
          {trouble && <p role="alert" className="text-[12px] text-bad">{say(trouble)}</p>}
          {readNote && <p className={cx("text-[12px]", readNote === "read" ? "text-muted" : readNote === "reading" ? "text-faint" : "text-warn")}>{
            readNote === "reading" ? say(DECLARATION_UI.readingThePrintout)
            : readNote === "read" ? say(DECLARATION_UI.readFromThePrintoutCheck)
            : readNote === "none" ? say(DECLARATION_UI.silaCouldnTFindThe)
            : say(DECLARATION_UI.silaCouldnTReadThePrintout)}</p>}
        </>}
        <Btn ask wait={needOf([[!noOk, DECLARATION_UI.temporaryDeclarationNumberInThe], [!dayOk, DECLARATION_UI.registeredOn]])} className={cx(btn.primary, "w-full")}><Check className="size-4" />{say(DECLARATION_UI.recordAsFiled)}</Btn>
      </form>
    </>,
    release: canRecordRelease(st, me.actor, s) ? <MarkReleasedButton s={s} me={me} className={cx(btn.primary, "w-full")} />
      : text("release").length ? <>{text("release").map((x, i) => <p key={i} className="text-muted">{say(x)}</p>)}</> : undefined,
  };

  const passing = govChecks(s).filter((c) => c.state === "pass");
  const pw = c.package;
  const check = (c: (typeof passing)[number]) => <li key={c.key} className="flex items-center gap-1.5"><CircleCheck className="size-3.5 shrink-0 text-ok" /><span className="text-fg">{L(c.label)}</span></li>;
  // a check to note, with what it found under its name (declaration-card.ts)
  const note = (n: (typeof c.notes)[number]) => <li key={n.key} className="flex items-start gap-1.5">{n.state === "fail" ? <CircleX className="mt-0.5 size-3.5 shrink-0 text-bad" /> : <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-warn" />}<span className="min-w-0"><span className={cx("block", n.state === "fail" ? "text-bad" : "text-fg")}>{L(n.label)}</span>{L(n.found) && <span className={cx("mt-0.5 block leading-relaxed", n.state === "fail" ? "text-bad" : "text-warn")}>{L(n.found)}</span>}</span></li>;
  return (
    <>
      <div className="rise mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 text-[13px] text-muted">{say(DECLARATION_UI.shipmentFile)} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
            <h1 className="title text-[22px] text-fg sm:text-[26px]">{say(DECLARATION_UI.declarationSheet)}</h1>
            <div className="mt-1.5 text-[14px]"><GoodsName text={L(s.goods)} /><OrgLine org={imp} /></div>
            <div className="mt-1"><RouteLine s={s} /></div>
          </div>
          <HasOwnBack /><Link href={`/broker/file/?id=${s.id}`} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{say(DECLARATION_UI.backToTheFile)}</Link>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[auto_1fr]">
        {/* the steps come first on a phone: where the declaration stands and the one thing to do now */}
        <div className="xl:col-start-2 xl:row-start-1">
          <StepList title={say(DECLARATION_UI.steps)} status={status}
            steps={model.map((x) => ({ name: say(x.name), done: say(x.done), hint: x.hint && say(x.hint), meta: <MetaLine m={x.meta} />, body: bodies[x.key], state: x.state }))} />
          {/* what customs decided after the filing, as MicroClear shows it: recorded by choice */}
          {declStage(s) === "filed" && afterFilingOn() && <Card className="mt-6"><CardHeader title={say(DECLARATION_UI.afterTheFiling)} /><div className="px-5 py-4"><AfterFiling s={s} me={me} /></div></Card>}
          <EndingCard s={s} me={me} className="mt-6" />
        </div>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {toPrepare.length > 0 && (
            <Card className="border-warn/30">
              <CardHeader title={say(DECLARATION_UI.stillOpen)} count={toPrepare.length}
                sub={say(line("still open"))}
                action={<TriangleAlert className="size-5 text-warn" />} />
              <ul className="divide-y divide-line text-[12.5px]">
                {toPrepare.map((x, i) => <li key={i} className={cx("px-5 py-2.5", x.code === "check_fails" && "text-bad")}>{say(x.reason)}</li>)}
              </ul>
            </Card>
          )}

          <Card>
            <CardHeader title={say(DECLARATION_UI.valuesForTheCustomsSystem)} sub={say(DECLARATION_UI.groupedAsOnTheCustoms)} />
            {/* one list per group under its heading, each row a term and its value alone (a heading or a button inside the
                list broke the pairing a screen reader reads, audit FC-17) */}
            {sheetGroups(header).map((g, gi) => (
              <section key={`${g.group}-${gi}`} className="border-t border-line first:border-t-0">
                <h3 className="bg-surface-2/60 px-5 py-1.5 text-[12px] font-semibold text-muted">{L(SHEET_GROUPS[g.group])}</h3>
                <dl className="divide-y divide-line text-[13px]">
                  {g.rows.map((h, i) => (
                    <div key={i} className="grid grid-cols-1 gap-x-3 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)]">
                      {/* (the box of the customs declaration it goes in, by the form's own label, under the term) */}
                      <dt className="text-[12px] text-muted sm:text-[13px]">{h.k}{h.box && <span className="block text-[12px] text-faint">{boxesSaid(h.box, lang, h.k)}</span>}</dt>
                      <dd className="flex min-w-0 items-center justify-between gap-3">
                        <span className={cx("min-w-0 break-words font-medium", h.id && h.v !== "—" && !mixed(h.v) && "ltr text-start font-mono text-[12.5px]")}>{h.id && mixed(h.v) ? <><span className="ltr font-mono text-[12.5px]">{h.v.slice(0, h.v.indexOf(" · "))}</span>{h.v.slice(h.v.indexOf(" · "))}</> : h.v}</span>
                        <span className="flex shrink-0 items-center gap-1.5">{src(h)}{sheetCopy(h) && <CopyBtn value={sheetCopy(h)!} />}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </Card>
        </div>

        <div className="space-y-6 xl:col-start-2 xl:row-start-2">
          <Card>
            <CardHeader title={<span className="inline-flex items-center gap-1">{say(DECLARATION_UI.filingPackage)}<TermHelp term="filingPackage" /></span>} sub={say(line("the filing package"))} />
            <div className="flex items-start gap-4 px-5 py-4">
              <div className="ltr shrink-0 font-mono text-[11px] text-muted">{reportId}</div>
              {/* what needs attention is listed; the checks that passed open on demand */}
              <div className="min-w-0 space-y-1.5 text-[12px]">
                {c.notes.length > 0 && <ul className="space-y-1.5">{c.notes.map(note)}</ul>}
                {passing.length > 0 && <More show={say(pw.passed)} hide={say(DECLARATION_UI.hide)}><ul className="space-y-1.5">{passing.map(check)}</ul></More>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3"><Link href={pkg} className={btn.secondary}><FileDown className="size-4" />{say(DECLARATION_UI.openTheFilingPackage)}</Link><WcoDownload s={s} st={st} /></div>
            {/* MicroClear takes each document in its own place: the originals one by one, named for what they are */}
            <details id="one-by-one" className="border-t border-line">
              <summary className="cursor-pointer px-5 py-3 text-[13px] font-medium text-accent-text">{say(pw.each)}</summary>
              <ul className="divide-y divide-line border-t border-line text-[12.5px]">
                {attachOnItsOwn(st, s).map(({ doc: x, save }) => (
                  <li key={x.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <div className="min-w-0"><div className="font-medium">{L(docNamed(s, x))}</div><div className="text-muted"><span className="ltr font-mono">{x.number}</span>{x.date && <> · {fmtDate(x.date, lang)}</>}</div></div>
                    {!save ? <Link href={pkg} className={cx(tap, "shrink-0 text-[12px] text-accent-text")}>{say(pw.inPackage)}</Link>
                      : LIVE && save.sha256 && <SaveFile sha256={save.sha256} name={savedName(s, x)} label={say(pw.save(x))} />}
                  </li>
                ))}
              </ul>
            </details>
          </Card>
        </div>
      </div>
      <Card className="mt-6">
        <CardHeader title={say(DECLARATION_UI.items)} count={lines.length} sub={say(DECLARATION_UI.hsCodesFromTheGoods)} />
        {lines.length > 0 && (
          // below a laptop's width, each line as a short block with the values to copy; the full table from xl, where all its
          // columns fit the page (run C1, N16: at 1360 px the rate and the duty, keyed last, were off the edge)
          <div className="xl:hidden"><PagedLines order={order} resetOn={s.id}>{(shown) => <ul className="divide-y divide-line text-[12.5px]">
            {shown.map(({ at: i }) => {
              const l = lines[i];
              const plLine = packed.lines[i];
              const e = est.each[i];
              const tq = tariffQty(l, plLine);
              const kw = lineOf(l.hs);
              const bx = (b: readonly FormBox[]) => <span className="text-faint"> · {boxNumbers(b, lang)}</span>;
              return (
                <li key={i} data-row className="space-y-1.5 px-5 py-3">
                  <div className="flex items-start justify-between gap-2"><span className="font-medium"><span className="text-faint">{i + 1}. </span>{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div>
                  {kw && <div className="text-[12px] text-muted">{say(DECLARATION_UI.tariff)}: {L(lineName(kw))}</div>}
                  {producer(l, i) ? <div className="text-[12px] text-muted">{say(DECLARATION_UI.producer)}: {producer(l, i)}</div> : producerOwed(s, plLine.packages) ? <div className="text-[12px] text-warn">{say(DECLARATION_UI.producerNotStated)}</div> : null}
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(DECLARATION_UI.hsCode)} · {L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}{bx([...ITEM_BOXES.hs, ...ITEM_BOXES.origin])}</span><span className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(DECLARATION_UI.packagesTariffQuantity)}{bx([...ITEM_BOXES.packages, ...ITEM_BOXES.tariffQty])}</span><span className="flex items-center gap-1 tabular-nums">{packagesIn(plLine.packages, plLine.kind, lang, s.bulk)} · {tq ? `${n(tq.qty)} ${L(tariffUnitWord(tq.qty, tq.unit))}` : "—"}{tq && <CopyBtn value={String(tq.qty)} />}</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(DECLARATION_UI.quantityNetGross)}{bx([...ITEM_BOXES.netKg, ...ITEM_BOXES.grossKg])}</span><span className="tabular-nums">{n(l.qty)} {unitIn(l.unit, lang)} · {n(plLine.netKg)} · {kgIn(n(plLine.grossKg), lang)}</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(DECLARATION_UI.value)}{vs.one ? ` (${vs.one})` : ""}{bx(ITEM_BOXES.value)}</span><span className="flex items-center gap-1 tabular-nums">{val(l)}<CopyBtn value={String(l.value)} /></span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(cifEstWords())}{bx(ITEM_BOXES.cif)}</span><span className="flex items-center gap-1 tabular-nums">{fmtFilsNum(e.cifKwd, lang)}{Number.isFinite(e.cifKwd) && <CopyBtn value={String(e.cifKwd)} />}</span></div>
                  <div className="flex items-center justify-between gap-2"><span className="text-muted">{say(DECLARATION_UI.rateDutyEst)}{bx([...ITEM_BOXES.rate, ...ITEM_BOXES.duty])}</span><span className={cx("tabular-nums", ((!e.free && (!e.tariff || e.specific)) || claimed(e)) && "text-warn")}>{e.gcc && !e.claimFails ? gccRate : `${e.rate}%${!e.tariff || e.specific ? "?" : ""}${claimed(e) ? `, ${notMet}` : ""}`} · {fmtFils(e.dutyKwd, lang)}</span></div>
                  {e.antiDumping && <div className="flex items-start justify-between gap-2"><span className="text-muted">{say(antiDumpingEstWords())}{bx([...ITEM_BOXES.bulletin, ...ITEM_BOXES.antiDumping])}</span><span className="text-end tabular-nums whitespace-nowrap"><span className="ltr font-mono">{e.bulletin ?? "—"}</span> · {e.antiDumping.rate}% · {fmtFils(e.antiDumpingKwd, lang)}{e.measure && <span className="block text-[12px] text-muted">{L(e.measure)}</span>}</span></div>}
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-2 px-5 py-3 font-semibold"><span>{say(DECLARATION_UI.total)}</span><span className="tabular-nums">{totalSaid} · {fmtFils(est.dutyKwd, lang)}{est.antiDumpingKwd > 0 && <> + {fmtFils(est.antiDumpingKwd, lang)}</>}</span></li>
          </ul>}</PagedLines></div>
        )}
        {lines.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{say(DECLARATION_UI.waitingForTheInvoice)}</p> : (
          <div className="hidden xl:block"><PagedLines order={order} resetOn={s.id}>{(shown) => <Scroll label={say(DECLARATION_UI.items)} className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="border-b border-line text-faint"><tr>
                {/* each column with the box of the customs declaration it goes in */}
                {([["#"], [say(DECLARATION_UI.description), ITEM_BOXES.desc], [say(DECLARATION_UI.hsCode), ITEM_BOXES.hs], [say(DECLARATION_UI.origin), ITEM_BOXES.origin], [say(DECLARATION_UI.packages), ITEM_BOXES.packages], [say(DECLARATION_UI.quantity)], [say(DECLARATION_UI.tariffQuantity), ITEM_BOXES.tariffQty], [say(DECLARATION_UI.netKg), ITEM_BOXES.netKg], [say(DECLARATION_UI.grossKg), ITEM_BOXES.grossKg], [`${say(DECLARATION_UI.value)}${vs.one ? ` (${vs.one})` : ""}`, ITEM_BOXES.value], [say(cifEstWords()), ITEM_BOXES.cif], [say(DECLARATION_UI.rate), ITEM_BOXES.rate], [say(dutyEstWords()), ITEM_BOXES.duty],
                  ...(dumped ? [[say(bulletinWords()), ITEM_BOXES.bulletin], [say(antiDumpingEstWords()), ITEM_BOXES.antiDumping]] : [])] as [string, (readonly FormBox[])?][]).map(([h, b], i) => <th key={i} className={cx("subhead px-2 py-3 align-bottom font-medium", i >= 4 ? "text-end" : "text-start")}>{h}{b && <span className="block font-normal text-faint">{boxNumbers(b, lang)}</span>}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {shown.map(({ at: i }) => {
                  const l = lines[i];
                  const used = history(l.hs);
                  const plLine = packed.lines[i];
                  const tq = tariffQty(l, plLine);
                  const kw = lineOf(l.hs);
                  return (
                    <tr key={i} data-row>
                      <td className="px-2 py-3 text-faint">{i + 1}</td>
                      <td className="min-w-[160px] px-2 py-3"><div className="flex items-center gap-1.5"><span className="min-w-0">{L(l.desc)}</span><CopyBtn value={L(l.desc)} /></div>{kw && <div className="mt-0.5 text-[12px] text-muted">{say(DECLARATION_UI.tariff)}: {L(lineName(kw))}</div>}{producer(l, i) ? <div className="mt-0.5 text-[12px] text-muted">{say(DECLARATION_UI.producer)}: {producer(l, i)}</div> : producerOwed(s, packed.lines[i]?.packages) ? <div className="mt-0.5 text-[12px] text-warn">{say(DECLARATION_UI.producerNotStated)}</div> : null}</td>
                      <td className="px-2 py-3"><div className="flex items-center gap-1"><span className={cx("ltr font-mono", l.hs.length !== 12 && "text-bad")}>{l.hs}</span><CopyBtn value={l.hs} /></div>{used > 0 && <div className="text-[12px] text-ok">{say(usedBeforeWords(used))}</div>}</td>
                      <td className="px-2 py-3">{L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin })}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{packagesIn(plLine.packages, plLine.kind, lang, s.bulk)}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{n(l.qty)} {unitIn(l.unit, lang)}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{tq ? <div className="flex items-center justify-end gap-1">{n(tq.qty)} {L(tariffUnitWord(tq.qty, tq.unit))}<CopyBtn value={String(tq.qty)} /></div> : "—"}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{n(plLine.netKg)}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{n(plLine.grossKg)}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap"><div className="flex items-center justify-end gap-1">{val(l)}<CopyBtn value={String(l.value)} /></div></td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap"><div className="flex items-center justify-end gap-1">{fmtFilsNum(est.each[i].cifKwd, lang)}{Number.isFinite(est.each[i].cifKwd) && <CopyBtn value={String(est.each[i].cifKwd)} />}</div></td>
                      <td className={cx("px-2 py-3 text-end tabular-nums whitespace-nowrap", ((!est.each[i].free && (!est.each[i].tariff || est.each[i].specific || est.each[i].postponed)) || claimed(est.each[i])) && "text-warn")}>{est.each[i].gcc && !est.each[i].claimFails ? gccRate : `${est.each[i].rate}%${!est.each[i].tariff || est.each[i].specific || est.each[i].postponed ? "?" : ""}${claimed(est.each[i]) ? `, ${notMet}` : ""}`}</td>
                      <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{fmtFilsNum(est.each[i].dutyKwd, lang)}</td>
                      {dumped && <td className="px-2 py-3 text-end">{est.each[i].antiDumping ? <><span className="ltr font-mono">{est.each[i].bulletin ?? "—"}</span>{est.each[i].measure && <div className="text-[12px] text-muted">{L(est.each[i].measure!)}</div>}</> : "—"}</td>}
                      {dumped && <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{est.each[i].antiDumping ? <>{fmtFilsNum(est.each[i].antiDumpingKwd, lang)}<div className="text-[12px] text-muted">{est.each[i].antiDumping!.rate}%</div></> : "—"}</td>}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-line-strong font-semibold"><tr>
                <td className="px-2 py-3" colSpan={4}>{say(DECLARATION_UI.total)}</td>
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{packagesIn(packed.total.packages, undefined, lang, s.bulk)}</td>
                <td colSpan={2} />
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{n(packed.total.netKg)}</td>
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{n(packed.total.grossKg)}</td>
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{vs.one ? n(shipped?.total ?? 0) : totalSaid}</td>
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{fmtFilsNum(est.cifKwd, lang)}</td>
                <td />
                <td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{fmtFilsNum(est.dutyKwd, lang)}</td>
                {dumped && <><td /><td className="px-2 py-3 text-end tabular-nums whitespace-nowrap">{fmtFilsNum(est.antiDumpingKwd, lang)}</td></>}
              </tr></tfoot>
            </table>
          </Scroll>}</PagedLines></div>
        )}
      </Card>
      <SignDrawer on={me} open={sign} onClose={() => setSign(false)} tone="broker" act={{ name: "approveDeclaration", args: [s.id] }}
        confirmLabel={say(DECLARATION_UI.approveDeclaration)} onSigned={() => void (async () => { if (declStage(s) === "not_ready") await prepareDeclaration(me.actor, s.id); await approveDeclaration(me.actor, s.id); })()} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
