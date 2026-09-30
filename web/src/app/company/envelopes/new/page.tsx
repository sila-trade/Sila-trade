"use client";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Circle, FileText, Lock, PenLine, Plus, Search, Trash2, Wallet } from "lucide-react";
import { createEnvelope, eblAction, useStore, type NewDoc, type State } from "@/lib/store";
import { DOC_FACTORY, type Doc } from "@/lib/mock";
import { DOC_CLASS } from "@/lib/labels";
import { fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Flag, PageHeader, btn, cx, field, label } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import { SignDrawer } from "@/components/sign-drawer";
import { COUNTRY, EBL_UNITS, quote } from "@/components/company/envelope-detail";

type Code = NewDoc["code"];
type Row = { key: string; code: Code; number: string };

const CODES = Object.keys(DOC_FACTORY) as Code[];
const proto = (c: Code) => DOC_FACTORY[c]("");
const upper = (c: Code) => proto(c).code;

let seq = 0;
const rowKey = () => `r${Date.now().toString(36)}${seq++}`;
function suggest(code: Code, rows: Row[]) {
  const n = 1023 + rows.filter((r) => r.code === code).length + seq;
  if (code === "awb") return `176-${String(44820914 + n).slice(-8)}`;
  if (code === "cmr") return `KW-2610-${String(n).padStart(4, "0")}`;
  return `GHT-${upper(code)}-26-${String(n).padStart(4, "0")}`;
}

const PRESETS: { label: Bi; codes: Code[] }[] = [
  { label: { en: "Commercial set", ar: "المجموعة التجارية" }, codes: ["inv", "pl", "coo"] },
  { label: { en: "Invoice", ar: "فاتورة" }, codes: ["inv"] },
  { label: { en: "Sea waybill", ar: "بوليصة بحرية" }, codes: ["swb"] },
  { label: { en: "Delivery order", ar: "إذن تسليم" }, codes: ["edo"] },
];

function Step({ n, title, sub, children }: { n: string; title: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card>
      <div className="flex items-start gap-4 border-b border-line px-5 py-4">
        <span className="display ltr text-[22px] italic leading-none text-sea-500">({n})</span>
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold text-fg">{title}</h2>
          {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}

function initialRows(s: State, fwd: string | null): Row[] {
  const src = fwd ? s.envelopes.find((e) => e.id === fwd) : undefined;
  if (!src) return [];
  const heldBl = new Set(s.ebls.filter((b) => b.holder === "me" && b.state === "ISSUED").map((b) => b.blNo));
  return src.docs
    .map((d): Row | null => {
      const code = CODES.find((c) => upper(c) === d.code);
      if (!code) return null;
      if (code === "ebl" && !heldBl.has(d.number)) return null;
      return { key: rowKey(), code, number: d.number };
    })
    .filter((r): r is Row => r !== null);
}

function Composer() {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const fwd = params.get("fwd");
  const fwdEnv = fwd ? s.envelopes.find((e) => e.id === fwd) : undefined;
  const preTo = params.get("to");

  const [to, setTo] = useState<string>(preTo && preTo !== "me" && s.companies[preTo] ? preTo : "");
  const [find, setFind] = useState("");
  const [picking, setPicking] = useState(false);
  const [subject, setSubject] = useState(fwdEnv ? `${ar ? "إعادة توجيه" : "Fwd"}: ${L(fwdEnv.subject)}` : "");
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState<Row[]>(() => initialRows(s, fwd));
  const [addCode, setAddCode] = useState<Code>("inv");
  const [signing, setSigning] = useState(false);
  const [touched, setTouched] = useState(false);

  const recipients = Object.values(s.companies).filter((c) => c.id !== "me");
  const needle = find.trim().toLowerCase();
  const shown = recipients.filter((c) => !needle || `${c.name.en} ${c.name.ar} ${c.kind.en} ${c.country}`.toLowerCase().includes(needle));
  const recipient = to ? s.companies[to] : undefined;

  const heldEbls = s.ebls.filter((b) => b.holder === "me" && b.state === "ISSUED");
  const usedBl = new Set(rows.filter((r) => r.code === "ebl").map((r) => r.number));
  const freeEbls = heldEbls.filter((b) => !usedBl.has(b.blNo));

  const docs: Doc[] = rows.map((r) => DOC_FACTORY[r.code](r.number.trim() || "—"));
  const q = quote(docs.map((d) => d.code));
  const eblRows = rows.filter((r) => r.code === "ebl");
  const envPrice = q.total - eblRows.length * EBL_UNITS; // eBL transfers are charged by the registry (eblAction)
  const after = s.units - q.total;

  const numbers = rows.map((r) => r.number.trim());
  const dup = new Set(numbers.filter((n, i) => n && numbers.indexOf(n) !== i));
  const checks = [
    { ok: !!recipient, label: ar ? "تم اختيار المستلم" : "Recipient selected" },
    { ok: subject.trim().length >= 3, label: ar ? "الموضوع مكتوب" : "Subject written" },
    { ok: rows.length > 0, label: ar ? "مستند واحد على الأقل" : "At least one document" },
    { ok: rows.length > 0 && numbers.every((n) => n.length >= 3) && dup.size === 0, label: ar ? "أرقام المستندات كاملة وفريدة" : "Document numbers complete and unique" },
    { ok: eblRows.every((r) => heldEbls.some((b) => b.blNo === r.number)), label: ar ? "البوالص في حيازتكم" : "eBLs are in your possession" },
    { ok: after >= 0, label: ar ? "الرصيد كافٍ" : "Balance is sufficient" },
  ];
  const ready = checks.every((c) => c.ok);

  const addRows = (codes: Code[]) => {
    setRows((cur) => {
      const next = [...cur];
      for (const c of codes) {
        if (c === "ebl") {
          const bl = freeEbls.find((b) => !next.some((r) => r.code === "ebl" && r.number === b.blNo));
          if (!bl) continue;
          next.push({ key: rowKey(), code: c, number: bl.blNo });
        } else next.push({ key: rowKey(), code: c, number: suggest(c, next) });
      }
      return next;
    });
  };
  const patch = (key: string, p: Partial<Row>) => setRows((cur) => cur.map((r) => (r.key === key ? { ...r, ...p } : r)));

  const submit = () => {
    const id = createEnvelope(to, subject.trim(), message.trim(), rows.map((r) => ({ code: r.code, number: r.number.trim() })), envPrice);
    eblRows.forEach((r) => eblAction(r.number, "transfer", to));
    router.push(`/company/envelope/?id=${id}&sent=1`);
  };

  const ctx = useMemo(() => ({
    exporter: s.companies.me.name, shipper: s.companies.me.name,
    importer: recipient?.name, consignee: recipient?.name,
    date: new Date().toISOString(),
  }), [s.companies, recipient]);

  return (
    <>
      <Link href="/company/drafts" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navEnvelopes")}</Link>
      <PageHeader
        eyebrow={ar ? "المظاريف / إنشاء" : "Envelopes / compose"}
        icon="sent"
        title={ar ? <>مظروف <em>جديد</em></> : <>New <em>envelope</em></>}
        sub={ar ? "اختر المستلم، أرفق المستندات، ثم راجع ووقّع. يُختم كل مستند ببصمته ويُسجّل في سجل الأدلة." : "Choose a recipient, attach documents, then review and sign. Every document is sealed with its fingerprint and written to the evidence ledger."}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {/* 01 recipient */}
          <Step n="01" title={ar ? "المستلم" : "Recipient"} sub={ar ? "يمكن الإرسال فقط إلى جهات الاتصال المتصلة. لا يوجد دليل عام." : "You can only send to connected contacts. There is no public directory."}>
            {recipient && !picking ? (
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-sea-400 bg-accent-soft p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white/80 text-[20px]"><Flag cc={recipient.country} /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-fg">{L(recipient.name)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{L(recipient.kind)} · {L(COUNTRY[recipient.country] ?? { en: recipient.country, ar: recipient.country })}{recipient.cr ? <> · <span className="ltr font-mono">{recipient.cr}</span></> : null}</div>
                  <div className="mt-2">{recipient.verified ? <Badge tone="ok">{ar ? "موثّقة" : "Verified"}</Badge> : <Badge tone="warn">{ar ? "قيد التحقق" : "Verification pending"}</Badge>}</div>
                </div>
                <button onClick={() => setPicking(true)} className={btn.secondary}>{ar ? "تغيير" : "Change"}</button>
              </div>
            ) : (<>
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
              <input value={find} onChange={(e) => setFind(e.target.value)} className={cx(field, "ps-10")} placeholder={ar ? "ابحث عن شركة…" : "Search companies…"} />
            </div>
            <div className="grid max-h-[340px] gap-2 overflow-y-auto pe-1 sm:grid-cols-2">
              {shown.map((c) => (
                <label key={c.id} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition", to === c.id ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong")}>
                  <input type="radio" name="to" checked={to === c.id} onChange={() => { setTo(c.id); setPicking(false); setFind(""); }} className="mt-1 accent-[#0e2a4f]" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><Flag cc={c.country} /><span className="truncate text-[13px] font-semibold text-fg">{L(c.name)}</span></span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">{L(c.kind)} · {L(COUNTRY[c.country] ?? { en: c.country, ar: c.country })}</span>
                    <span className="mt-2 block">{c.verified ? <Badge tone="ok">{ar ? "موثّقة" : "Verified"}</Badge> : <Badge tone="warn">{ar ? "قيد التحقق" : "Verification pending"}</Badge>}</span>
                  </span>
                </label>
              ))}
              {shown.length === 0 && <p className="col-span-full py-6 text-center text-[13px] text-muted">{ar ? "لا توجد شركات مطابقة." : "No matching companies."}</p>}
            </div>
            </>)}
            {recipient && !recipient.verified && (
              <p className="mt-3 rounded-xl border border-warn/25 bg-warn-soft px-3.5 py-2.5 text-[12.5px] text-warn">
                {ar ? "هذه الشركة لم يكتمل التحقق منها بعد. ستصلها المستندات، لكن ستظهر للمستلم علامة تحذير عند فحص الجمارك." : "This company has not completed verification. It will receive the documents, but customs checks will flag the counterparty as unverified."}
              </p>
            )}
          </Step>

          {/* 02 subject & message */}
          <Step n="02" title={ar ? "الموضوع والرسالة" : "Subject and message"}>
            <div className="grid gap-4">
              <div>
                <label htmlFor="subject" className={label}>{ar ? "الموضوع" : "Subject"}</label>
                <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={cx(field, touched && subject.trim().length < 3 && "border-bad/50")}
                  placeholder={ar ? "مثال: مستندات الشحن — أمر شراء 7790" : "e.g. Shipping documents — PO 7790"} />
              </div>
              <div>
                <label htmlFor="message" className={label}>{t("message")} <span className="text-faint">({ar ? "اختياري" : "optional"})</span></label>
                <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={field}
                  placeholder={ar ? "ملاحظة للمستلم، مثل موعد الوصول أو تعليمات التسليم" : "A note for the recipient, such as ETA or delivery instructions"} />
              </div>
            </div>
          </Step>

          {/* 03 documents */}
          <Step n="03" title={t("documents")} sub={ar ? "أضف المستندات برقمها المرجعي. تُختم البوليصة الإلكترونية وتنتقل حيازتها عند التوقيع." : "Add documents by reference number. An eBL is sealed and its possession transfers when you sign."}>
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-0 flex-1 basis-56">
                <label htmlFor="addCode" className={label}>{ar ? "نوع المستند" : "Document type"}</label>
                <select id="addCode" value={addCode} onChange={(e) => setAddCode(e.target.value as Code)} className={field}>
                  {CODES.map((c) => (
                    <option key={c} value={c} disabled={c === "ebl" && freeEbls.length === 0}>
                      {upper(c)} — {L(proto(c).name)}{c === "ebl" && freeEbls.length === 0 ? (ar ? " (لا توجد بوليصة بحيازتكم)" : " (none in your possession)") : ""}
                    </option>
                  ))}
                </select>
              </div>
              <button onClick={() => addRows([addCode])} disabled={addCode === "ebl" && freeEbls.length === 0} className={btn.secondary}><Plus className="size-4" />{ar ? "إضافة" : "Add"}</button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="eyebrow text-faint">{ar ? "إضافة سريعة" : "Quick add"}</span>
              {PRESETS.map((p) => (
                <button key={p.label.en} onClick={() => addRows(p.codes)} className="rounded-full border border-line bg-white/60 px-3 py-1 text-[12px] font-medium text-muted transition hover:border-sea-400 hover:text-fg">+ {L(p.label)}</button>
              ))}
              {freeEbls.length > 0 && (
                <button onClick={() => addRows(["ebl"])} className="rounded-full border border-mark/30 bg-mark-soft px-3 py-1 text-[12px] font-medium text-mark transition hover:border-mark/60">+ eBL <span className="ltr font-mono">{freeEbls[0].blNo}</span></button>
              )}
            </div>
            {heldEbls.length === 0 && (
              <p className="mt-3 text-[12px] text-muted">{ar ? "لا توجد لديكم بوليصة إلكترونية قابلة للنقل حالياً. اقبل بوليصة من صندوق الوارد أولاً لإرسالها." : "You hold no transferable eBL right now. Accept one from your inbox first to pass it on."}</p>
            )}

            {rows.length === 0 ? (
              <div className="mt-5 grid place-items-center rounded-xl border border-dashed border-line-strong bg-white/35 px-6 py-10 text-center">
                <FileText className="size-6 text-faint" />
                <div className="mt-2 text-[13px] font-medium text-fg">{ar ? "لم تُضف أي مستندات بعد" : "No documents added yet"}</div>
                <div className="mt-1 text-[12px] text-muted">{ar ? "اختر نوعاً أعلاه أو استخدم الإضافة السريعة." : "Choose a type above or use quick add."}</div>
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[680px] text-[13px]">
                  <thead className="border-b border-line bg-surface-2">
                    <tr>
                      <th className="eyebrow px-3 py-2.5 text-start font-medium text-faint">{t("type")}</th>
                      <th className="eyebrow w-[38%] px-3 py-2.5 text-start font-medium text-faint">{ar ? "رقم المستند" : "Document number"}</th>
                      <th className="eyebrow px-3 py-2.5 text-start font-medium text-faint">{ar ? "الفئة" : "Class"}</th>
                      <th className="eyebrow px-3 py-2.5 text-end font-medium text-faint">{t("units")}</th>
                      <th className="w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((r, i) => {
                      const p = proto(r.code);
                      const bad = r.number.trim().length < 3 || dup.has(r.number.trim());
                      const line = q.lines[i];
                      return (
                        <tr key={r.key} className="bg-white/40">
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className={cx("ltr rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold", p.cls === "full" ? "bg-mark-soft text-mark" : "bg-surface-2 text-muted")}>{p.code}</span>
                              <span className="text-[12.5px] leading-snug text-fg">{L(p.name)}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            {r.code === "ebl" ? (
                              <select value={r.number} onChange={(e) => patch(r.key, { number: e.target.value })} className={cx(field, "ltr min-w-[210px] py-2 font-mono text-[12.5px]")}>
                                {heldEbls.filter((b) => b.blNo === r.number || !usedBl.has(b.blNo)).map((b) => <option key={b.blNo} value={b.blNo}>{b.blNo}</option>)}
                              </select>
                            ) : (
                              <input value={r.number} onChange={(e) => patch(r.key, { number: e.target.value })} aria-invalid={bad}
                                className={cx(field, "ltr min-w-[210px] py-2 font-mono text-[12.5px]", bad && "border-bad/50")} />
                            )}
                          </td>
                          <td className="px-3 py-2.5"><Badge tone={DOC_CLASS[p.cls].tone}>{L(DOC_CLASS[p.cls].label)}</Badge></td>
                          <td className="px-3 py-2.5 text-end tabular-nums">{line?.bundled ? <span className="text-faint">{ar ? "مشمول" : "bundled"}</span> : fmtNum(line?.units ?? 0, lang)}</td>
                          <td className="px-2 py-2.5">
                            <button onClick={() => setRows((cur) => cur.filter((x) => x.key !== r.key))} className="grid size-8 place-items-center rounded-lg text-faint hover:bg-bad-soft hover:text-bad" aria-label={ar ? "إزالة" : "Remove"}><Trash2 className="size-4" /></button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Step>

          {rows.length > 0 && (
            <Card>
              <CardHeader eyebrow={ar ? "معاينة" : "Preview"} title={ar ? "ما سيستلمه المستلم" : "What the recipient receives"} sub={ar ? "اضغط على مستند لمعاينته كما سيُختم." : "Select a document to preview it as it will be sealed."} />
              <DocList docs={docs} context={ctx} />
            </Card>
          )}
        </div>

        {/* summary */}
        <aside className="min-w-0">
          <div className="space-y-6 lg:sticky lg:top-24">
            <Card>
              <CardHeader eyebrow={ar ? "الملخص" : "Summary"} title={ar ? "التسعير والرصيد" : "Pricing and balance"} />
              <div className="p-5">
                <dl className="space-y-2.5 text-[13px]">
                  <div className="flex justify-between gap-3"><dt className="text-muted">{t("to")}</dt><dd className="min-w-0 truncate text-end font-medium">{recipient ? L(recipient.name) : <span className="text-faint">—</span>}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted">{t("documents")}</dt><dd className="font-medium tabular-nums">{fmtNum(rows.length, lang)}</dd></div>
                  {eblRows.length > 0 && (
                    <div className="flex justify-between gap-3"><dt className="text-muted">{ar ? "نقل حيازة البوالص" : "eBL possession transfers"}</dt><dd className="font-medium tabular-nums">{fmtNum(eblRows.length * EBL_UNITS, lang)}</dd></div>
                  )}
                  <div className="flex justify-between gap-3"><dt className="text-muted">{ar ? "رسوم المظروف" : "Envelope charge"}</dt><dd className="font-medium tabular-nums">{fmtNum(envPrice, lang)}</dd></div>
                </dl>
                <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
                  <span className="eyebrow text-faint">{ar ? "الإجمالي" : "Total"}</span>
                  <span className="display text-[34px] leading-none tabular-nums">{fmtNum(q.total, lang)} <span className="text-[14px] text-muted">{t("units")}</span></span>
                </div>
                <div className="mt-4 rounded-xl border border-line bg-white/45 p-3.5 text-[12.5px]">
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-1.5 text-muted"><Wallet className="size-4 text-faint" />{ar ? "الرصيد الحالي" : "Current balance"}</span><span className="ltr font-semibold tabular-nums">{fmtNum(s.units, lang)}</span></div>
                  <div className="mt-1.5 flex items-center justify-between gap-3"><span className="text-muted">{ar ? "بعد الإرسال" : "After sending"}</span><span className={cx("ltr font-semibold tabular-nums", after < 0 ? "text-bad" : "text-fg")}>{fmtNum(after, lang)}</span></div>
                  {after < 0 && <Link href="/company/billing" className="mt-2 block font-semibold text-bad hover:underline">{ar ? "الرصيد غير كافٍ — شراء وحدات" : "Insufficient balance — buy units"}</Link>}
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-faint">{ar ? "يدفع المرسل رسوم المظاريف الجديدة. البوليصة الإلكترونية تشمل حتى 5 مستندات داعمة." : "New envelopes are paid by the sender. An eBL includes up to 5 supporting documents free."}</p>
              </div>
            </Card>

            <Card>
              <CardHeader eyebrow={ar ? "الجاهزية" : "Readiness"} title={ar ? "قبل التوقيع" : "Before you sign"} />
              <ul className="space-y-2 px-5 py-4 text-[13px]">
                {checks.map((c) => (
                  <li key={c.label} className="flex items-center gap-2.5">
                    {c.ok ? <span className="grid size-5 place-items-center rounded-full bg-ok-soft text-ok"><Check className="size-3" /></span> : <Circle className="size-5 text-line-strong" />}
                    <span className={c.ok ? "text-fg" : "text-muted"}>{c.label}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line p-5">
                <button onClick={() => { setTouched(true); if (ready) setSigning(true); }} disabled={touched && !ready} className={cx(btn.primary, "w-full py-3")}>
                  <PenLine className="size-4" />{ar ? "المراجعة والتوقيع" : "Review & sign"}
                </button>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-faint"><Lock className="size-3" />{ar ? "مفتاح مرور أو هويتي · سجل أدلة" : "Passkey or Kuwait Mobile ID · evidence ledger"}</p>
              </div>
            </Card>
          </div>
        </aside>
      </div>

      <SignDrawer
        open={signing}
        onClose={() => setSigning(false)}
        onSigned={submit}
        title={subject.trim() || t("newEnvelope")}
        confirmLabel={t("signAndSend")}
        fields={[
          { label: ar ? "الإجراء" : "Action", value: eblRows.length ? (ar ? "ختم ونقل الحيازة والإرسال" : "Seal, transfer possession and send") : (ar ? "ختم وإرسال" : "Seal and send") },
          { label: t("to"), value: recipient ? L(recipient.name) : "—" },
          { label: ar ? "الموضوع" : "Subject", value: subject.trim() },
          { label: t("documents"), value: rows.map((r) => `${upper(r.code)} ${r.number.trim()}`).join(" · "), mono: true },
          { label: t("price"), value: `${fmtNum(q.total, lang)} ${t("units")} · ${t("iPay")}` },
          { label: ar ? "الرصيد بعد الإرسال" : "Balance after", value: `${fmtNum(after, lang)} ${t("units")}` },
        ]}
      />
    </>
  );
}

export default function NewEnvelopePage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" />}>
      <Composer />
    </Suspense>
  );
}
