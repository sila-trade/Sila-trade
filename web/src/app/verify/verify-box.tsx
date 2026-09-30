"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Anchor, ArrowRight, Check, CircleCheck, Clock3, Copy, Download, Eye, FileSearch, LoaderCircle, Printer, RotateCcw, SearchX, Upload,
} from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { DOC_FACTORY, fakeHash, type Doc, type Ebl, type Envelope, type Filing } from "@/lib/mock";
import { useStore, type State } from "@/lib/store";
import { DOC_CLASS, EBL_STATE } from "@/lib/labels";
import { fmtDate, short } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { DocViewer, HashGlyph, canonicalDoc, resolveDoc } from "@/components/doc-viewer";
import { Timeline } from "@/components/timeline";
import { Badge, Card, Icon3D, btn, cx, field } from "@/components/ui";

type Rec = { doc: Doc; envelope?: Envelope; filing?: Filing; ebl?: Ebl };
type Via = "number" | "hash" | "file";
type Result =
  | { kind: "found"; rec: Rec; via: Via; query: string; fileHash?: string; fileName?: string; at: string }
  | { kind: "none"; via: Via; query: string; fileHash?: string; fileName?: string; at: string };

async function sha256(data: ArrayBuffer | string) {
  const buf = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const d = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Every registered document: sent envelopes (drafts are not yet registered), filings and eBLs. */
function buildIndex(s: State): Rec[] {
  const map = new Map<string, Rec>();
  for (const e of s.envelopes) {
    if (e.status === "draft") continue;
    for (const d of e.docs) if (!map.has(d.number)) map.set(d.number, { doc: d, envelope: e });
  }
  for (const f of s.filings) for (const d of f.docs) {
    const r = map.get(d.number);
    if (r) r.filing ??= f; else map.set(d.number, { doc: d, filing: f });
  }
  for (const b of s.ebls) {
    const r = map.get(b.blNo);
    if (r) r.ebl = b; else map.set(b.blNo, { doc: DOC_FACTORY.ebl(b.blNo), ebl: b });
  }
  return [...map.values()];
}
const norm = (v: string) => v.trim().toUpperCase().replace(/^AWB\s+/, "").replace(/^CMR\s+/, "").replace(/\s+/g, " ");

const SAMPLES = ["ASLU-NGB-2609-4471", "NE-INV-26-0931", "CCPIT-330200-26-118", "WLF-DO-26-5530", "176-44820913"];

export function VerifyBox({ initial = "" }: { initial?: string }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const s = useStore();
  const index = useMemo(() => buildIndex(s), [s]);
  const [q, setQ] = useState(initial);
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [drag, setDrag] = useState(false);
  const [viewer, setViewer] = useState(false);
  const [copied, setCopied] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  const ceremony = async () => {
    for (let i = 1; i <= 3; i++) { setStep(i); await new Promise((r) => setTimeout(r, 380)); }
  };

  const finish = (r: Result) => {
    setResult(r);
    setPhase("done");
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const runQuery = async (raw: string) => {
    const v = raw.trim();
    if (!v) return;
    setPhase("busy"); setResult(null);
    const isHash = /^[0-9a-f]{64}$/i.test(v);
    const rec = isHash
      ? index.find((r) => fakeHash(r.doc.number) === v.toLowerCase())
      : index.find((r) => norm(r.doc.number) === norm(v));
    await ceremony();
    const at = new Date().toISOString();
    finish(rec ? { kind: "found", rec, via: isHash ? "hash" : "number", query: v, at } : { kind: "none", via: isHash ? "hash" : "number", query: v, at });
  };

  const runFile = async (file: File) => {
    setPhase("busy"); setResult(null);
    const hash = await sha256(await file.arrayBuffer());
    let rec: Rec | undefined;
    for (const r of index) {
      if ((await sha256(canonicalDoc(r.doc))) === hash) { rec = r; break; }
    }
    await ceremony();
    const at = new Date().toISOString();
    finish(rec ? { kind: "found", rec, via: "file", query: file.name, fileHash: hash, fileName: file.name, at } : { kind: "none", via: "file", query: file.name, fileHash: hash, fileName: file.name, at });
  };

  useEffect(() => {
    if (initial && !ran.current) { ran.current = true; void runQuery(initial); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const download = (doc: Doc) => {
    const blob = new Blob([canonicalDoc(doc)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.number}.sila.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const copy = (v: string) => { navigator.clipboard?.writeText(v).catch(() => {}); setCopied(v); setTimeout(() => setCopied(""), 1400); };
  const reset = () => { setPhase("idle"); setResult(null); setQ(""); setStep(0); };

  const samples = SAMPLES.map((n) => index.find((r) => r.doc.number === n)).filter(Boolean) as Rec[];
  const hashSample = index.find((r) => r.doc.number === "FIEO-26-77120");
  const fileSample = index.find((r) => r.doc.number === "NE-INV-26-0931")?.doc;

  const STEPS = [tx("Computing fingerprint on this device", "حساب البصمة على هذا الجهاز"), tx("Querying the evidence ledger", "الاستعلام من سجل الأدلة"), tx("Checking time-stamp tokens", "فحص رموز الختم الزمني")];

  return (
    <>
      <Card className="rise overflow-hidden">
        <div className="grid lg:grid-cols-[1.25fr_1fr]">
          {/* by number or fingerprint */}
          <form className="p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); void runQuery(q); }}>
            <div className="eyebrow text-faint">{tx("By number or fingerprint", "بالرقم أو البصمة")}</div>
            <label htmlFor="vq" className="mt-4 block text-[13px] font-semibold">{tx("Document number or SHA-256", "رقم المستند أو بصمة SHA-256")}</label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input id="vq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ASLU-NGB-2609-4471"
                spellCheck={false} autoComplete="off" className={cx(field, "ltr flex-1 text-start font-mono text-[13px]")} />
              <button type="submit" disabled={!q.trim() || phase === "busy"} className={cx(btn.primary, "shrink-0")}>
                {phase === "busy" ? <LoaderCircle className="size-4 animate-spin" /> : <FileSearch className="size-4" />}{tx("Verify", "تحقق")}
              </button>
            </div>
            <div className="mt-5 text-[12px] text-muted">{tx("Try a sample:", "جرّب مثالاً:")}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {samples.map((r) => (
                <button key={r.doc.number} type="button" onClick={() => { setQ(r.doc.number); void runQuery(r.doc.number); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white/70 px-2 py-1 text-[11.5px] transition hover:border-sea-300 hover:bg-white">
                  <span className="ltr rounded bg-surface-2 px-1 font-mono text-[10px] font-semibold text-muted">{r.doc.code}</span>
                  <span className="ltr font-mono">{r.doc.number}</span>
                </button>
              ))}
              {hashSample && (
                <button type="button" onClick={() => { const h = fakeHash(hashSample.doc.number); setQ(h); void runQuery(h); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white/70 px-2 py-1 text-[11.5px] transition hover:border-sea-300 hover:bg-white">
                  <span className="rounded bg-surface-2 px-1 font-mono text-[10px] font-semibold text-muted">SHA</span>
                  <span className="ltr font-mono">{short(fakeHash(hashSample.doc.number))}</span>
                </button>
              )}
              <button type="button" onClick={() => { setQ("ASLU-XYZ-2609-0000"); void runQuery("ASLU-XYZ-2609-0000"); }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-line-strong px-2 py-1 text-[11.5px] text-muted transition hover:text-fg">
                {tx("Unregistered example", "مثال غير مسجّل")}
              </button>
            </div>
          </form>

          {/* by file */}
          <div className="border-t border-line p-5 sm:p-7 lg:border-s lg:border-t-0">
            <div className="eyebrow text-faint">{tx("By file", "بالملف")}</div>
            <button type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) void runFile(f); }}
              className={cx("mt-4 flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition",
                drag ? "border-sea-400 bg-sea-200/30" : "border-line-strong bg-white/40 hover:border-sea-300 hover:bg-white/70")}>
              <span className="grid size-12 place-items-center rounded-2xl bg-white shadow-[0_10px_30px_-16px_rgb(6_18_42/0.5)]"><Upload className="size-5 text-sea-500" /></span>
              <span className="mt-3 text-[13.5px] font-semibold">{tx("Drop a file or choose one", "أسقط ملفاً أو اختر واحداً")}</span>
              <span className="mt-1 text-[12px] text-muted">{tx("PDF, image or registered copy · hashed locally", "PDF أو صورة أو نسخة مسجّلة · تُحسب البصمة محلياً")}</span>
            </button>
            <input ref={fileRef} type="file" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void runFile(f); e.target.value = ""; }} />
            {fileSample && (
              <button type="button" onClick={() => download(fileSample)} className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-accent-text hover:text-navy-800">
                <Download className="size-3.5" />{tx("Download a registered sample file to test", "نزّل ملفاً مسجّلاً للتجربة")}
              </button>
            )}
          </div>
        </div>

        {phase === "busy" && (
          <div className="border-t border-line bg-white/50 px-5 py-4 sm:px-7">
            <ol className="flex flex-col gap-2 text-[12.5px] sm:flex-row sm:gap-6">
              {STEPS.map((label, i) => (
                <li key={i} className={cx("flex items-center gap-2 transition", step > i ? "text-fg" : "text-faint")}>
                  {step > i + 1 ? <Check className="size-3.5 text-ok" /> : step === i + 1 ? <LoaderCircle className="size-3.5 animate-spin text-sea-500" /> : <span className="size-1.5 rounded-full bg-current" />}
                  {label}
                </li>
              ))}
            </ol>
          </div>
        )}
      </Card>

      <div ref={resultRef} className="scroll-mt-6">
        {phase === "done" && result?.kind === "found" && (
          <Certificate r={result} onView={() => setViewer(true)} onDownload={() => download(result.rec.doc)} onReset={reset} copy={copy} copied={copied} />
        )}
        {phase === "done" && result?.kind === "none" && (
          <Card className="rise mt-6 overflow-hidden">
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:p-8">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-bad-soft text-bad"><SearchX className="size-7" strokeWidth={1.6} /></span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow text-faint">{tx("Verification result", "نتيجة التحقق")} · <span className="ltr">{fmtDate(result.at, lang, true)}</span></div>
                <h2 className="display mt-3 text-[32px] uppercase text-navy-800">{lang === "ar" ? <>لا يوجد <em>تطابق</em></> : <>No <em>match</em></>}</h2>
                <p className="mt-2 text-[13.5px] text-muted">
                  {result.via === "file"
                    ? tx("No registered document has this file's fingerprint.", "لا يوجد مستند مسجّل يحمل بصمة هذا الملف.")
                    : result.via === "hash"
                      ? tx("No registered document has this fingerprint.", "لا يوجد مستند مسجّل يحمل هذه البصمة.")
                      : tx("No registered document has this number.", "لا يوجد مستند مسجّل بهذا الرقم.")}
                </p>
                <div className="ltr mt-4 break-all rounded-xl border border-line bg-surface-solid/70 px-3.5 py-2.5 text-start font-mono text-[12px] text-muted">
                  {result.via === "file" ? <>{result.fileName}<br />sha256 {result.fileHash}</> : result.query}
                </div>
                <ul className="mt-5 space-y-2 text-[12.5px] text-fg/85">
                  {[
                    tx("The number may be mistyped — check letters and dashes.", "قد يكون الرقم مكتوباً بشكل خاطئ — تحقق من الأحرف والشرطات."),
                    tx("The document may never have been registered on Sila.", "ربما لم يُسجَّل المستند على صلة مطلقاً."),
                    tx("If you dropped a file, it may have been changed after registration. A single changed byte changes the fingerprint.", "إن أسقطت ملفاً، فربما عُدّل بعد التسجيل. تغيير بايت واحد يغيّر البصمة."),
                  ].map((x) => <li key={x} className="flex gap-2.5"><span className="mt-[7px] size-1 shrink-0 rounded-full bg-sea-500" />{x}</li>)}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button onClick={reset} className={btn.secondary}><RotateCcw className="size-4" />{tx("Verify another", "تحقق من مستند آخر")}</button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {result?.kind === "found" && <DocViewer doc={result.rec.doc} open={viewer} onClose={() => setViewer(false)} />}
    </>
  );

  function Certificate({ r, onView, onDownload, onReset, copy, copied }: { r: Extract<Result, { kind: "found" }>; onView: () => void; onDownload: () => void; onReset: () => void; copy: (v: string) => void; copied: string }) {
    const { doc, envelope, filing, ebl } = r.rec;
    const info = resolveDoc(s, doc);
    const fp = fakeHash(doc.number);
    const cls = DOC_CLASS[doc.cls];
    const nm = (id?: string): Bi => (id && s.companies[id]?.name) || { en: "—", ar: "—" };

    // The ledger event that registered this document.
    const reg = envelope?.events[0]
      ? { seq: envelope.events[0].seq, at: envelope.events[0].at, hash: envelope.events[0].hash, anchored: envelope.events[0].anchored, where: envelope.id }
      : filing
        ? { seq: 1, at: filing.submitted, hash: fakeHash(filing.id + doc.number), anchored: Date.now() - new Date(filing.submitted).getTime() > 10 * 60000, where: filing.id }
        : { seq: 1, at: ebl?.history[0]?.at ?? r.at, hash: fakeHash(doc.number + "issue"), anchored: true, where: ebl?.blNo ?? doc.number };
    const batch = `AB-${reg.at.slice(0, 10).replace(/-/g, "")}-${reg.at.slice(11, 13)}${Number(reg.at.slice(14, 16)) < 30 ? "A" : "B"}`;
    const tsa = (sec: number) => new Date(new Date(reg.at).getTime() + 4 * 60000 + sec * 1000).toISOString();
    const vc = `VC-${fp.slice(0, 4).toUpperCase()}-${r.at.slice(11, 19).replace(/:/g, "")}`;

    const Row = ({ k, children, mono }: { k: string; children: React.ReactNode; mono?: boolean }) => (
      <div className="grid gap-1 border-b border-line px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:px-7">
        <dt className="eyebrow pt-0.5 text-faint">{k}</dt>
        <dd className={cx("min-w-0 text-[13px] text-fg", mono && "ltr break-all text-start font-mono text-[12px]")}>{children}</dd>
      </div>
    );
    const CopyBtn = ({ v }: { v: string }) => (
      <button type="button" onClick={() => copy(v)} className="ms-2 inline-flex translate-y-0.5 text-faint hover:text-fg" aria-label={tx("Copy", "نسخ")}>
        {copied === v ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
      </button>
    );

    return (
      <Card className="rise mt-6 overflow-hidden">
        <div className="relative flex flex-col gap-6 border-b border-line bg-[linear-gradient(135deg,rgb(255_255_255/0.85),rgb(197_217_241/0.45))] p-6 sm:flex-row sm:items-center sm:p-8">
          <Icon3D name="verify" className="size-20 shrink-0 sm:size-24" />
          <div className="min-w-0 flex-1">
            <div className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-faint">
              <span>{tx("Certificate of verification", "شهادة تحقق")}</span>
              <span className="ltr font-mono tracking-normal">{vc}</span>
            </div>
            <h2 className="display mt-3 text-[32px] uppercase text-navy-800 sm:text-[38px]">
              {lang === "ar" ? <>مستند <em>أصيل</em></> : <>Authentic <em>document</em></>}
            </h2>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
              {r.via === "file"
                ? tx("This file is byte-for-byte identical to the rendition registered on Sila.", "هذا الملف مطابق تماماً للنسخة المسجّلة على صلة.")
                : tx("This document is registered on Sila and has not been altered since it was recorded.", "هذا المستند مسجّل على صلة ولم يُعدَّل منذ تسجيله.")}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="ok">{tx("Authentic", "أصيل")}</Badge>
              <Badge tone={cls.tone}>{L(cls.label)}</Badge>
              {info.issuerFailed && <Badge tone="bad">{tx("Issuer signature not recognised", "توقيع الجهة المصدرة غير معروف")}</Badge>}
            </div>
          </div>
          <div className="hidden shrink-0 flex-col items-center gap-1 sm:flex">
            <HashGlyph value={fp} className="size-24 rounded-md border border-line" />
            <span className="ltr font-mono text-[10px] text-faint">{fp.slice(0, 8)}</span>
          </div>
        </div>

        <dl>
          <Row k={tx("Document type", "نوع المستند")}>{L(doc.name)} <span className="ltr ms-1 rounded bg-surface-2 px-1.5 font-mono text-[10.5px] font-semibold text-muted">{doc.code}</span></Row>
          <Row k={tx("Document number", "رقم المستند")} mono>{doc.number}<CopyBtn v={doc.number} /></Row>
          <Row k={tx("Issuer", "الجهة المصدرة")}>
            <div className="font-semibold">{L(info.issuer)}</div>
            <div className="text-[12px] text-muted">{L(info.issuerAddr)}</div>
          </Row>
          <Row k={tx("Document class", "فئة المستند")}>
            {L(cls.label)} · <span className="text-muted">{doc.cls === "full"
              ? tx("transferable title — exactly one holder at a time", "ملكية قابلة للنقل — حائز واحد فقط في كل مرة")
              : doc.cls === "partial" ? tx("authenticity record — issuer and content are sealed", "سجل أصالة — الجهة المصدرة والمحتوى مختومان")
              : tx("standard document — content fingerprint only", "مستند عادي — بصمة المحتوى فقط")}</span>
          </Row>
          <Row k={tx("Record fingerprint", "بصمة السجل")} mono>sha256 {fp}<CopyBtn v={fp} /></Row>
          {r.via === "file" && (
            <Row k={tx("Your file", "ملفك")} mono>
              {r.fileName}<br />sha256 {r.fileHash}
              <span className="ms-2 inline-flex items-center gap-1 font-sans text-[11.5px] font-semibold text-ok"><CircleCheck className="size-3.5" />{tx("matches", "مطابق")}</span>
            </Row>
          )}
          <Row k={tx("Anchored ledger record", "سجل الأدلة المثبّت")}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="ltr font-mono text-[12px]">#{String(reg.seq).padStart(2, "0")} · {short(reg.hash)}</span>
              {reg.anchored
                ? <span className="inline-flex items-center gap-1 text-[12px] font-medium text-sea-600"><Anchor className="size-3.5" />{tx("Anchored", "مثبّت")} · <span className="ltr font-mono text-[11px]">{batch}</span></span>
                : <span className="inline-flex items-center gap-1 text-[12px] font-medium text-warn"><Clock3 className="size-3.5" />{tx("Awaiting next anchor batch", "بانتظار دفعة التثبيت التالية")}</span>}
            </div>
            <div className="mt-1 text-[12px] text-muted">{tx("Recorded", "سُجّل")} {fmtDate(reg.at, lang, true)}</div>
          </Row>
          <Row k={tx("Time-stamp authorities", "جهات الختم الزمني")}>
            <ul className="space-y-1.5">
              {[
                { n: tx("Sila Time-Stamp Authority · Kuwait", "جهة الختم الزمني لصلة · الكويت"), id: "KW-TSA-01", s: 1 },
                { n: tx("Qualified trust service provider · EU (demo)", "مزود خدمة ثقة معتمد · الاتحاد الأوروبي (تجريبي)"), id: "EU-QTSP-07", s: 2 },
              ].map((x) => (
                <li key={x.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  {reg.anchored ? <CircleCheck className="size-3.5 text-ok" /> : <Clock3 className="size-3.5 text-warn" />}
                  <span className="font-medium">{x.n}</span>
                  <span className="ltr font-mono text-[11px] text-faint">{x.id} · RFC 3161 · {reg.anchored ? fmtDate(tsa(x.s), lang, true) : "—"}</span>
                </li>
              ))}
            </ul>
          </Row>
          {filing && (
            <Row k={tx("Presented to", "مقدَّم إلى")}>
              {tx("Kuwait Customs · pre-arrival filing", "الجمارك الكويتية · بيان مسبق")} <span className="ltr font-mono text-[12px] text-muted">{filing.id}</span>
            </Row>
          )}
          {ebl && (
            <>
              <Row k={tx("Title status", "حالة الملكية")}>
                <Badge tone={EBL_STATE[ebl.state].tone}>{L(EBL_STATE[ebl.state].label)}</Badge>
                <span className="ms-2 text-[12px] text-muted">{ebl.endorsement === "TO_ORDER" ? tx("to order · negotiable", "لأمر · قابلة للتداول") : ebl.endorsement === "STRAIGHT" ? tx("straight · named consignee", "اسمية · مرسل إليه محدد") : tx("bearer", "لحاملها")}</span>
              </Row>
              <Row k={tx("Current holder", "الحائز الحالي")}><span className="font-semibold">{L(nm(ebl.holder))}</span></Row>
              <Row k={tx("Carriage", "النقل")}>
                {L(nm(ebl.carrier))} · <span className="ltr">{ebl.vessel}</span>
                <div className="mt-0.5 text-[12px] text-muted">{L(ebl.pol)} <ArrowRight className="inline size-3 rtl:-scale-x-100" /> {L(ebl.pod)} · <span className="ltr font-mono">{ebl.containers.join(", ")}</span></div>
              </Row>
            </>
          )}
        </dl>

        {ebl && (
          <div className="border-b border-line">
            <div className="eyebrow px-5 pt-5 text-faint sm:px-7">{tx("Chain of title", "سلسلة الملكية")} · {ebl.history.length}</div>
            <Timeline className="sm:px-7" items={ebl.history.map((h, i) => ({
              at: h.at, title: h.action, actor: nm(h.actor), kind: i === 0 ? "issue" : "transfer",
            }))} />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 px-5 py-4 sm:px-7">
          <button onClick={onView} className={btn.primary}><Eye className="size-4" />{tx("View registered rendition", "عرض النسخة المسجّلة")}</button>
          <button onClick={onDownload} className={btn.secondary}><Download className="size-4" />{tx("Download registered copy", "تنزيل النسخة المسجّلة")}</button>
          <button onClick={() => window.print()} className={btn.ghost}><Printer className="size-4" />{tx("Print certificate", "طباعة الشهادة")}</button>
          <button onClick={onReset} className={cx(btn.ghost, "ms-auto")}><RotateCcw className="size-4" />{tx("Verify another", "تحقق من مستند آخر")}</button>
        </div>
        <div className="border-t border-line bg-white/40 px-5 py-3 text-[11px] text-faint sm:px-7">
          {tx("Checked", "تم الفحص")} {fmtDate(r.at, lang, true)} · {tx("This certificate reflects the ledger at the time of checking.", "تعكس هذه الشهادة حالة السجل وقت الفحص.")}
        </div>
      </Card>
    );
  }
}
