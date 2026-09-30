"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Check, ClipboardCheck, FileSearch, MessageSquareWarning, PackageSearch, ScanLine, ScanSearch, TriangleAlert } from "lucide-react";
import type { Filing } from "@/lib/mock";
import { recordInspection, referInspection, requestInfo, useStore } from "@/lib/store";
import { fmtKwd, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Modal, btn, cx, field, label } from "@/components/ui";
import { TRANSPORT_DOC, checkState, consistency, hsInfo, placesFor, requestableDocs } from "./review-data";

const useTx = () => {
  const { L, lang } = useT();
  return { L, lang, tx: (en: string, ar: string) => (lang === "ar" ? ar : en) };
};

type Base = { f: Filing; open: boolean; onClose: () => void; onDone: (msg: string) => void };

function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={cx("rounded-xl border px-3 py-1.5 text-start text-[12px] font-medium leading-snug transition",
        active ? "border-sea-500 bg-accent text-accent-fg" : "border-line bg-surface-solid/70 text-muted hover:border-line-strong hover:text-fg")}>
      {children}
    </button>
  );
}

function Choice({ checked, onChange, icon: Icon, title, sub, name, tone = "info" }: {
  checked: boolean; onChange: () => void; icon: typeof Check; title: string; sub: string; name: string; tone?: "info" | "ok" | "bad";
}) {
  return (
    <label className={cx("flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition",
      checked ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(43_92_158/0.6)]" : "border-line bg-surface-solid/50 hover:border-line-strong")}>
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onChange} />
      <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl",
        checked ? (tone === "ok" ? "bg-ok text-white" : tone === "bad" ? "bg-bad text-white" : "bg-accent text-white") : "bg-surface-2 text-muted")}>
        <Icon className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">{title}</span>
        <span className="block text-[11.5px] leading-snug text-muted">{sub}</span>
      </span>
      <span className={cx("mt-1 grid size-4 shrink-0 place-items-center rounded-full border", checked ? "border-sea-500" : "border-line-strong")}>
        {checked && <span className="size-2 rounded-full bg-sea-500" />}
      </span>
    </label>
  );
}

// ------------------------------------------------------------------ request information

export function RfiModal(p: Base) {
  return p.open ? <RfiBody {...p} /> : null;
}

function RfiBody({ f, onClose, onDone }: Base) {
  const { L, lang, tx } = useTx();
  const s = useStore();
  const [message, setMessage] = useState("");
  const [docs, setDocs] = useState<string[]>([]);
  const [tpl, setTpl] = useState<string | null>(null);
  const [due, setDue] = useState<"24" | "48" | "120">("48");
  const n = (v: number) => fmtNum(v, lang);
  const unit = tx("kg", "كغ");

  const templates = useMemo(() => {
    const [w, p] = consistency(f);
    const tr = L(TRANSPORT_DOC[f.mode].label);
    const coo = f.docs.find((d) => d.code === "COO");
    const permit = f.hs.map(hsInfo).find((h) => h.controlled)?.controlled;
    const list: { id: string; label: string; docs: string[]; text: string }[] = [
      { id: "weight", label: tx("Weight discrepancy", "اختلاف الوزن"), docs: ["PL"],
        text: lang === "ar"
          ? `الوزن القائم غير متطابق بين المستندات: الفاتورة ${n(f.weightKg.invoice)} ${unit}، قائمة التعبئة ${n(f.weightKg.packing)} ${unit}، ${tr} ${n(f.weightKg.transport)} ${unit}. يرجى تقديم قائمة تعبئة مصححة أو توضيح مكتوب للفرق.`
          : `Gross weight differs between documents: invoice ${n(f.weightKg.invoice)} ${unit}, packing list ${n(f.weightKg.packing)} ${unit}, ${tr.toLowerCase()} ${n(f.weightKg.transport)} ${unit}. Please provide a corrected packing list or a written explanation of the difference.` },
      { id: "packages", label: tx("Package count", "عدد الطرود"), docs: ["PL"],
        text: lang === "ar"
          ? `عدد الطرود غير متطابق: الفاتورة ${n(f.packages.invoice)}، قائمة التعبئة ${n(f.packages.packing)}، ${tr} ${n(f.packages.transport)}. يرجى تأكيد العدد الصحيح وتقديم قائمة تعبئة مصححة.`
          : `Package count differs: invoice ${n(f.packages.invoice)}, packing list ${n(f.packages.packing)}, ${tr.toLowerCase()} ${n(f.packages.transport)}. Please confirm the correct count and provide a corrected packing list.` },
      { id: "origin", label: tx("Certificate of origin", "شهادة المنشأ"), docs: ["COO"],
        text: lang === "ar"
          ? `تعذّر التحقق من شهادة المنشأ ${coo?.number ?? ""} في سجل الغرفة المُصدِرة. يرجى تقديم شهادة صادرة عن غرفة تجارة معترف بها.`
          : `The certificate of origin ${coo?.number ?? ""} could not be authenticated against the issuing chamber's registry. Please provide a certificate issued by a recognised chamber of commerce.` },
      { id: "value", label: tx("Valuation", "التقييم"), docs: ["INV"],
        text: lang === "ar"
          ? `يرجى تقديم عقد البيع أو إثبات الدفع الذي يدعم القيمة المصرّح بها (${fmtKwd(f.valueKwd, lang)}).`
          : `Please provide the sales contract or proof of payment supporting the declared value of ${fmtKwd(f.valueKwd, lang)}.` },
      { id: "hs", label: tx("Classification", "التصنيف"), docs: ["INV"],
        text: lang === "ar"
          ? `يرجى تأكيد التصنيف الجمركي للبضاعة (${f.hs.join("، ")}) بتقديم نشرة فنية أو وصف تفصيلي للمنتج.`
          : `Please confirm the tariff classification of the goods (${f.hs.join(", ")}) with a technical data sheet or a detailed product description.` },
    ];
    if (permit) list.push({ id: "permit", label: tx("Permit", "التصريح"), docs: [],
      text: lang === "ar"
        ? `تتطلب هذه البضاعة تصريحاً من ${permit.ar}. يرجى رفع التصريح أو ذكر رقمه المرجعي.`
        : `This commodity requires a permit from the ${permit.en}. Please upload the permit or state its reference number.` });
    // Put the templates that match what the desk found first.
    const hot = new Set<string>();
    if (!w.ok) hot.add("weight");
    if (!p.ok) hot.add("packages");
    const cooC = f.checks.find((c) => c.key === "coo");
    if (cooC && checkState(cooC) !== "clear" && checkState(cooC) !== "verified") hot.add("origin");
    return [...list.filter((t) => hot.has(t.id)), ...list.filter((t) => !hot.has(t.id))].map((t) => ({ ...t, hot: hot.has(t.id) }));
  }, [f, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const dueText: Record<typeof due, string> = {
    "24": tx("Response requested within 24 hours.", "يُرجى الرد خلال 24 ساعة."),
    "48": tx("Response requested within 48 hours.", "يُرجى الرد خلال 48 ساعة."),
    "120": tx("Response requested within 5 working days.", "يُرجى الرد خلال 5 أيام عمل."),
  };
  const valid = message.trim().length >= 10;
  const filer = s.companies[f.importer]?.name;
  const toggle = (c: string) => setDocs((d) => (d.includes(c) ? d.filter((x) => x !== c) : [...d, c]));
  const send = () => {
    if (!valid) return;
    requestInfo(f.id, `${message.trim()}\n\n${dueText[due]}`, docs);
    onDone(lang === "ar" ? `أُرسل طلب المعلومات إلى ${filer?.ar ?? ""}` : `Information request sent to ${filer?.en ?? "the filer"}`);
    onClose();
  };

  return (
    <Modal open onClose={onClose} wide title={<span className="inline-flex items-center gap-2"><MessageSquareWarning className="size-4 text-warn" />{tx("Request information from the filer", "طلب معلومات من مقدم البيان")}</span>}
      footer={<>
        <button type="button" onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        <button type="button" onClick={send} disabled={!valid} className={btn.primary}>{tx("Send request", "إرسال الطلب")}<ArrowRight className="size-4 rtl:-scale-x-100" /></button>
      </>}>
      <p className="text-[13px] leading-relaxed text-muted">
        {lang === "ar"
          ? `يُرسل الطلب إلى ${filer?.ar ?? "المستورد"} والمخلّص، ويتوقف احتساب مدة المراجعة حتى يصل الرد.`
          : `The request goes to ${filer?.en ?? "the importer"} and the broker. The review clock pauses until they respond.`}
      </p>
      <div className="mt-5">
        <div className={label}>{tx("Quick templates", "قوالب سريعة")}</div>
        <div className="flex flex-wrap gap-2">
          {templates.map((t) => (
            <Chip key={t.id} active={tpl === t.id} onClick={() => { setTpl(t.id); setMessage(t.text); setDocs(t.docs); }}>
              {t.hot && <span className="me-1.5 inline-block size-1.5 rounded-full bg-warn align-middle" />}{t.label}
            </Chip>
          ))}
        </div>
      </div>
      <div className="mt-5">
        <label className={label} htmlFor="rfi-msg">{tx("Message to the filer", "الرسالة إلى مقدم البيان")}</label>
        <textarea dir="auto" id="rfi-msg" value={message} onChange={(e) => { setMessage(e.target.value); setTpl(null); }} rows={5} className={field}
          placeholder={tx("State precisely what is missing or inconsistent, and what the filer must provide.", "حدّد بدقة ما هو ناقص أو غير متطابق وما يجب على مقدم البيان تقديمه.")} />
        <div className="mt-1.5 flex justify-between text-[11px] text-faint">
          <span>{valid ? "" : tx("At least 10 characters.", "10 أحرف على الأقل.")}</span>
          <span className="ltr font-mono">{message.trim().length}</span>
        </div>
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_220px]">
        <div>
          <div className={label}>{tx("Documents requested", "المستندات المطلوبة")}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {requestableDocs(f.mode).map((d) => (
              <label key={d.code} className={cx("flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] transition",
                docs.includes(d.code) ? "border-sea-400 bg-white" : "border-line bg-surface-solid/50 hover:border-line-strong")}>
                <input type="checkbox" checked={docs.includes(d.code)} onChange={() => toggle(d.code)} className="size-4 accent-[#0e2a4f]" />
                <span className="ltr rounded bg-surface-2 px-1.5 font-mono text-[10.5px] font-semibold text-muted">{d.code}</span>
                <span className="min-w-0 truncate">{L(d.label)}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className={label} htmlFor="rfi-due">{tx("Response due", "موعد الرد")}</label>
          <select id="rfi-due" value={due} onChange={(e) => setDue(e.target.value as typeof due)} className={field}>
            <option value="24">{tx("24 hours", "24 ساعة")}</option>
            <option value="48">{tx("48 hours", "48 ساعة")}</option>
            <option value="120">{tx("5 working days", "5 أيام عمل")}</option>
          </select>
          <p className="mt-2 text-[11.5px] leading-snug text-faint">{dueText[due]}</p>
        </div>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ refer to inspection

type Kind = "documentary" | "physical" | "xray";

export function InspectModal(p: Base) {
  return p.open ? <InspectBody {...p} /> : null;
}

function InspectBody({ f, onClose, onDone }: Base) {
  const { L, lang, tx } = useTx();
  const places = placesFor(f.port);
  const [kind, setKind] = useState<Kind>(f.risk === "high" ? "physical" : "documentary");
  const [loc, setLoc] = useState(() => places.find((x) => x.kind === (f.risk === "high" ? "physical" : "documentary"))?.id ?? places[0].id);
  const [touched, setTouched] = useState(false);
  const pick = (k: Kind) => {
    setKind(k);
    if (!touched) setLoc(places.find((x) => x.kind === k)?.id ?? places[0].id);
  };
  const kinds: { k: Kind; icon: typeof Check; title: string; sub: string }[] = [
    { k: "documentary", icon: FileSearch, title: tx("Documentary", "مستندي"), sub: tx("Originals examined by an officer at the customs office.", "يفحص الموظف الأصول في المكتب الجمركي.") },
    { k: "physical", icon: PackageSearch, title: tx("Physical", "مادي"), sub: tx("Cargo opened and examined against the packing list.", "تُفتح البضاعة وتُطابق مع قائمة التعبئة.") },
    { k: "xray", icon: ScanLine, title: tx("X-ray", "أشعة سينية"), sub: tx("Non-intrusive scan of the container or pallets.", "فحص غير تدخلي للحاوية أو المنصات.") },
  ];
  const submit = () => {
    referInspection(f.id, kind, loc);
    onDone(tx("Referred to inspection — the importer and broker were notified", "أحيل للفحص — تم إشعار المستورد والمخلّص"));
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={<span className="inline-flex items-center gap-2"><ScanSearch className="size-4 text-mark" />{tx("Refer to inspection", "إحالة للفحص")}</span>}
      footer={<>
        <button type="button" onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        <button type="button" onClick={submit} className={btn.primary}>{tx("Refer to inspection", "إحالة للفحص")}</button>
      </>}>
      <div className={label}>{tx("Type of inspection", "نوع الفحص")}</div>
      <div className="grid gap-2">
        {kinds.map((x) => <Choice key={x.k} name="insp-kind" checked={kind === x.k} onChange={() => pick(x.k)} icon={x.icon} title={x.title} sub={x.sub} />)}
      </div>
      <div className="mt-5">
        <label className={label} htmlFor="insp-loc">{tx("Location", "الموقع")} · {L(f.port)}</label>
        <select id="insp-loc" value={loc} onChange={(e) => { setLoc(e.target.value); setTouched(true); }} className={field}>
          {places.map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}
        </select>
      </div>
      <p className="mt-4 rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-[12px] leading-relaxed text-muted">
        {lang === "ar"
          ? "يُبلَّغ المستورد والمخلّص بالموعد والموقع. لا يمكن قبول البيان قبل تسجيل نتيجة الفحص."
          : "The importer and the broker are notified of the location. The filing cannot be accepted until the inspection result is recorded."}
      </p>
    </Modal>
  );
}

// ------------------------------------------------------------------ record inspection result

export function ResultModal(p: Base) {
  return p.open ? <ResultBody {...p} /> : null;
}

function ResultBody({ f, onClose, onDone }: Base) {
  const { tx } = useTx();
  const [result, setResult] = useState<"clear" | "discrepancy">("clear");
  const [note, setNote] = useState("");
  const quick = result === "clear"
    ? [tx("Goods match the declaration; seals intact.", "البضاعة مطابقة للبيان؛ الأختام سليمة."), tx("Quantities and marks agree with the packing list.", "الكميات والعلامات مطابقة لقائمة التعبئة.")]
    : [tx("Quantity found differs from the packing list.", "الكمية الفعلية تختلف عن قائمة التعبئة."), tx("Goods do not match the declared description.", "البضاعة لا تطابق الوصف المصرّح به."), tx("Undeclared items found in the consignment.", "وُجدت بنود غير مصرّح بها في الشحنة.")];
  const valid = result === "clear" || note.trim().length >= 5;
  const submit = () => {
    if (!valid) return;
    recordInspection(f.id, result, note.trim());
    onDone(result === "clear" ? tx("Inspection recorded — no discrepancy", "سُجّل الفحص — لا اختلاف") : tx("Inspection recorded — discrepancy found", "سُجّل الفحص — وُجد اختلاف"));
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={<span className="inline-flex items-center gap-2"><ClipboardCheck className="size-4 text-mark" />{tx("Record inspection result", "تسجيل نتيجة الفحص")}</span>}
      footer={<>
        <button type="button" onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        <button type="button" onClick={submit} disabled={!valid} className={result === "clear" ? btn.primary : btn.danger}>{tx("Record result", "تسجيل النتيجة")}</button>
      </>}>
      <div className="grid gap-2">
        <Choice name="insp-res" tone="ok" checked={result === "clear"} onChange={() => setResult("clear")} icon={Check}
          title={tx("Clear — no discrepancy", "سليم — لا اختلاف")} sub={tx("The consignment matches the declaration and documents.", "الشحنة مطابقة للبيان والمستندات.")} />
        <Choice name="insp-res" tone="bad" checked={result === "discrepancy"} onChange={() => setResult("discrepancy")} icon={TriangleAlert}
          title={tx("Discrepancy found", "وُجد اختلاف")} sub={tx("Describe what differs; you can then request information or reject.", "صِف الاختلاف؛ ثم يمكنك طلب معلومات أو الرفض.")} />
      </div>
      <div className="mt-5">
        <label className={label} htmlFor="insp-note">{tx("Inspector's note", "ملاحظة الفاحص")}{result === "discrepancy" && <span className="text-bad"> *</span>}</label>
        <div className="mb-2 flex flex-wrap gap-2">{quick.map((q) => <Chip key={q} active={note === q} onClick={() => setNote(q)}>{q}</Chip>)}</div>
        <textarea dir="auto" id="insp-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={field}
          placeholder={result === "clear" ? tx("Optional", "اختياري") : tx("Required — what did the inspection find?", "مطلوب — ماذا وجد الفحص؟")} />
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ decision (before signing)

export type Concern = { text: string; tone: "warn" | "bad" };

export function DecisionModal({ f, type, open, onClose, onContinue, concerns }: {
  f: Filing; type: "accepted" | "rejected"; open: boolean; onClose: () => void; onContinue: (note: string) => void; concerns: Concern[];
}) {
  return open ? <DecisionBody f={f} type={type} onClose={onClose} onContinue={onContinue} concerns={concerns} /> : null;
}

function DecisionBody({ f, type, onClose, onContinue, concerns }: { f: Filing; type: "accepted" | "rejected"; onClose: () => void; onContinue: (note: string) => void; concerns: Concern[] }) {
  const { tx } = useTx();
  const [note, setNote] = useState("");
  const [ack, setAck] = useState(false);
  const accept = type === "accepted";
  const afterInspection = f.inspection?.result === "clear";
  const quick = accept
    ? [
        tx("Cleared for release at arrival.", "مسموح بالإفراج عند الوصول."),
        tx("Documents consistent; no further action required.", "المستندات متطابقة؛ لا يلزم إجراء إضافي."),
        ...(afterInspection ? [tx("Cleared after inspection — no discrepancy found.", "مسموح بالإفراج بعد الفحص — لم يوجد اختلاف.")] : []),
        ...(f.rfi?.response ? [tx("Cleared on the corrected documents provided by the filer.", "مسموح بالإفراج بناءً على المستندات المصححة المقدمة.")] : []),
      ]
    : [
        tx("Certificate of origin could not be authenticated. Refile with a certificate issued by a recognised chamber.", "تعذّر التحقق من شهادة المنشأ. يرجى إعادة التقديم بشهادة صادرة عن غرفة معترف بها."),
        tx("Declared weights are inconsistent across documents and no satisfactory explanation was provided.", "الأوزان المصرّح بها غير متطابقة بين المستندات ولم يُقدَّم توضيح مقبول."),
        tx("Tariff classification does not match the goods described; refile under the correct HS code.", "التصنيف الجمركي لا يطابق البضاعة الموصوفة؛ يرجى إعادة التقديم بالرمز الصحيح."),
        tx("The required permit from the competent authority was not provided.", "لم يُقدَّم التصريح المطلوب من الجهة المختصة."),
        tx("Inspection found goods that do not match the declaration.", "وجد الفحص بضائع لا تطابق البيان."),
      ];
  const needAck = accept && concerns.length > 0;
  const valid = accept ? (!needAck || ack) : note.trim().length >= 10;

  return (
    <Modal open onClose={onClose} title={accept ? tx("Accept & clear for release", "القبول والإفراج") : tx("Reject filing", "رفض البيان")}
      footer={<>
        <button type="button" onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        <button type="button" disabled={!valid} onClick={() => onContinue(note.trim())} className={accept ? btn.ok : btn.danger}>
          {tx("Continue to signature", "المتابعة للتوقيع")}<ArrowRight className="size-4 rtl:-scale-x-100" />
        </button>
      </>}>
      {concerns.length > 0 && (
        <div className={cx("mb-5 rounded-2xl border px-4 py-3.5", accept ? "border-warn/30 bg-warn-soft" : "border-line bg-surface-2")}>
          <div className={cx("flex items-center gap-2 text-[12.5px] font-semibold", accept ? "text-warn" : "text-fg")}>
            <TriangleAlert className="size-4" />{accept ? tx("Open findings on this filing", "ملاحظات مفتوحة على هذا البيان") : tx("Findings you may cite", "ملاحظات يمكن الاستناد إليها")}
          </div>
          <ul className="mt-2 space-y-1.5 text-[12.5px]">
            {concerns.map((c, i) => (
              <li key={i} className="flex items-start gap-2"><span className={cx("mt-[7px] size-1.5 shrink-0 rounded-full", c.tone === "bad" ? "bg-bad" : "bg-warn")} />{c.text}</li>
            ))}
          </ul>
          {needAck && (
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 border-t border-warn/20 pt-3 text-[12.5px] text-fg">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#0e2a4f]" />
              {tx("I have reviewed these findings and accept the filing regardless. The reason is recorded in my note.", "راجعت هذه الملاحظات وأقبل البيان رغم ذلك. السبب مسجّل في ملاحظتي.")}
            </label>
          )}
        </div>
      )}
      <label className={label} htmlFor="dec-note">
        {accept ? tx("Decision note (optional)", "ملاحظة القرار (اختياري)") : <>{tx("Reason for rejection", "سبب الرفض")}<span className="text-bad"> *</span></>}
      </label>
      <div className="mb-2 flex flex-wrap gap-2">{quick.map((q) => <Chip key={q} active={note === q} onClick={() => setNote(q)}>{q}</Chip>)}</div>
      <textarea dir="auto" id="dec-note" value={note} onChange={(e) => setNote(e.target.value)} rows={4} className={field}
        placeholder={accept ? tx("Shown to the importer and broker with the release.", "يظهر للمستورد والمخلّص مع الإفراج.") : tx("Required. The filer sees this reason and must address it to refile.", "مطلوب. يرى مقدم البيان هذا السبب ويجب معالجته لإعادة التقديم.")} />
      {!accept && (
        <div className="mt-1.5 flex justify-between text-[11px] text-faint">
          <span>{note.trim().length >= 10 ? "" : tx("A reason of at least 10 characters is required.", "يلزم سبب من 10 أحرف على الأقل.")}</span>
          <span className="ltr font-mono">{note.trim().length}</span>
        </div>
      )}
    </Modal>
  );
}
