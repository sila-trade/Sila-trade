"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FileUp, LoaderCircle, ScanText, Sparkles } from "lucide-react";
import { fmtNum, kwDay, kwDayOf } from "@/lib/format";
import { readDocument } from "@/lib/sila/engine";
import { DOC_GROUPS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { submitDocument } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, Modal } from "../ui";
import { submitOpen, useTx } from "./bits";
import { NoticeFields, type NoticeValue, onDay, OriginalsFields, type OriginalsValue, partyOk, readContainers, SailingFields, type SailingValue } from "./sailing";
import { LIVE } from "@/lib/mode";
import { uploadFile } from "@/lib/live/state";
import { readForForm, withReading } from "@/lib/live/reader";
import { docOf, partiesOf } from "@/lib/sila/engine";
import type { Entered } from "@/lib/sila/actions";
import type { DocFile } from "@/lib/sila/types";
import { EntryFields, entryProblem, entryOut, fromPrevious, startEntry } from "./entry";
import { sharedWith } from "./release";

const FLAW: Record<string, string> = { INV: "hs", PL: "weight" };

/**
 * Submitting into a checklist slot: choose the file (or the prototype's sample), Sila reads it, the sender checks what
 * was read (and, on a transport document, confirms the sailing), then signs and sends. Everything stays inside Sila.
 */
export function SubmitModal({ s, itemKey, me, onClose, via = "member" }: { s: Shipment; itemKey: string | null; me: Me; onClose: () => void; via?: "member" | "link" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey);
  const [file, setFile] = useState<DocFile | null>(null);
  const [entered, setEntered] = useState<Entered | null>(null);
  /** the fields Sila's reader read with low confidence (a type it reads onto the form) */
  const [doubt, setDoubt] = useState<string[] | null>(null);
  const [uploadProblem, setUploadProblem] = useState<string | null>(null);
  const [phase, setPhase] = useState<"choose" | "reading" | "read">("choose");
  const [sign, setSign] = useState(false);
  const [sail, setSail] = useState<SailingValue>({ etd: kwDayOf(s.etd), eta: kwDayOf(s.eta), containers: readContainers(s) });
  const [notice, setNotice] = useState<Partial<NoticeValue>>({});
  const [originals, setOriginals] = useState<OriginalsValue>({ how: s.payment === "cad" || s.payment === "lc" ? "bank" : "courier", ref: "" });
  const input = useRef<HTMLInputElement>(null);
  const rule = me.st.rules.find((r) => r.id === it?.rule);

  const preview = useMemo(() => {
    if (!it) return null;
    const flaws = (s.demoFlaws ?? []).filter((f) => FLAW[it.type] === f);
    return readDocument(s, it.type, me.org.id, me.person.id, new Date().toISOString(), { flaws });
  }, [s, it, me]);

  useEffect(() => {
    if (phase !== "reading" || LIVE) return;
    const t = setTimeout(() => setPhase("read"), 1100);
    return () => clearTimeout(t);
  }, [phase]);

  if (!it || !preview) return null;
  const transport = it.type === "BL" || it.type === "AWB" || it.type === "CMR";
  const sailOk = !transport || (!!sail.etd && !!sail.eta && sail.eta >= sail.etd && partyOk(sail.agent));
  // the arrival notice: the agent confirms the charges and free days Sila read
  const arrival = it.type === "ARRIVAL";
  const noticeValue: NoticeValue = { charges: notice.charges ?? String(preview.charges ?? ""), freeUntil: notice.freeUntil ?? (preview.freeUntil ? kwDay(preview.freeUntil) : ""), returnBy: notice.returnBy ?? (preview.returnBy ? kwDay(preview.returnBy) : "") };
  const noticeOk = !arrival || (Number(noticeValue.charges) >= 0 && !!noticeValue.freeUntil);
  const paperBl = it.type === "BL";
  // a sea transport document's own form asks its container numbers: the sailing doesn't ask them twice
  const entryContainers = LIVE && entered && (DOC_GROUPS.sea as readonly string[]).includes(it.type) ? entered.container ?? "" : undefined;
  // the dates only once both are given (the form can't be signed before): an empty one isn't a date yet
  const confirmed = transport ? { ...(sail.etd && sail.eta ? { dates: { etd: onDay(s.etd, sail.etd), eta: onDay(s.eta, sail.eta) } } : {}), agent: sail.agent, ...(s.mode === "sea" ? { containers: entryContainers ?? sail.containers ?? "" } : {}), ...(paperBl ? { originals: { how: originals.how, ref: originals.how === "courier" ? originals.ref.trim() || undefined : undefined } } : {}) }
    // the free days as the agent confirms them (what Sila read, or what the agent typed where nothing was read)
    : arrival && noticeValue.freeUntil ? { port: { charges: Number(noticeValue.charges) || 0, freeUntil: onDay(preview.freeUntil ?? s.eta, noticeValue.freeUntil), returnBy: onDay(preview.returnBy ?? preview.freeUntil ?? s.eta, noticeValue.returnBy || noticeValue.freeUntil) } }
      : undefined;
  const n = (x: number) => fmtNum(x, lang);
  // why it can't be signed yet, in a word: the document's fields, then the sailing, then the arrival notice's terms
  const entryWrong = (LIVE ? (entered ? entryProblem(it.type, entered, tx) : tx("Choose the file first.", "اختر الملف أولاً.")) : null)
    ?? (sailOk ? null : !sail.etd || !sail.eta ? tx("Give the sailing and arrival dates.", "أدخل تاريخي الإبحار والوصول.") : sail.eta < sail.etd ? tx("The arrival can't be before the sailing.", "لا يمكن أن يسبق الوصولُ الإبحار.") : tx("Name the agent at the arrival port, with an e-mail.", "سمِّ الوكيل في ميناء الوصول مع بريده الإلكتروني."))
    ?? (noticeOk ? null : !noticeValue.freeUntil ? tx("Give the date the goods are free at the port until.", "أدخل تاريخ انتهاء المدة المجانية في الميناء.") : tx("Give the charges (0 if there are none).", "أدخل الرسوم (0 إن لم توجد)."));
  const rows: [string, string][] = [
    [tx("Number", "الرقم"), preview.number],
    ...(preview.total !== undefined ? [[tx("Total", "الإجمالي"), `${preview.currency} ${n(preview.total)}`] as [string, string]] : []),
    ...(preview.lines?.length ? [[tx("Lines · HS codes", "البنود · الرموز"), `${preview.lines.length} · ${preview.lines.map((l) => l.hs).join(", ")}`] as [string, string]] : []),
    ...(preview.packages !== undefined ? [[tx("Packages · gross", "الطرود · القائم"), `${n(preview.packages)} · ${n(preview.grossKg ?? 0)} kg`] as [string, string]] : []),
    ...(preview.consignee ? [[tx("Consignee", "المرسل إليه"), L(me.st.orgs[preview.consignee]?.short ?? { en: "—", ar: "—" })] as [string, string]] : []),
    ...(preview.legalised !== undefined && it.type === "COO" ? [[tx("Legalisation", "التصديق"), preview.legalised ? tx("Stamps present", "الأختام موجودة") : tx("Missing", "غير موجود")] as [string, string]] : []),
  ];

  return (
    <>
      <Modal open={!sign} onClose={onClose} wide={LIVE && phase === "read"} title={<>{it.state === "needs_correction" ? tx("Fix and resubmit", "صحّح وأعد التقديم") : tx("Submit", "تقديم")} · {L(it.label)}</>}
        footer={phase === "read" ? <>
          {entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}
          <button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!sailOk || !noticeOk || !!entryWrong} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign and send into the file", "وقّع وأرسل إلى الملف")}</button>
        </> : undefined}>
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-[12.5px] text-muted">
            <span className="ltr font-mono text-[12px] text-fg">{s.id}</span> · {L(s.goods)}
            {rule && <div className="mt-1 text-[12px]">{L(rule.note)}</div>}
            {it.reason && <div className="mt-1.5 text-[12px] font-medium text-bad">{L(it.reason)}</div>}
            {/* what is still open before this document (procedure.ts flags): sending it now is the sender's call */}
            {submitOpen(me.st, s, me.actor, it).map((x, i) => <div key={i} className="mt-1.5 text-[12px] font-medium text-warn">{L(x.reason)}. {tx("You can send it now; the file records this.", "يمكنك إرساله الآن، ويسجّل الملف ذلك.")}</div>)}
          </div>

          {phase === "choose" && (
            <>

              <button onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-surface-solid/60 px-6 py-8 text-center hover:border-sea-400">
                <FileUp className="size-7 text-sea-500" strokeWidth={1.5} />
                <span className="text-[13.5px] font-semibold">{tx("Choose the file", "اختر الملف")}</span>
                <span className="text-[12px] text-muted">{tx("PDF or photo. Sila fingerprints it and checks it against the rest of the file.", "PDF أو صورة. تأخذ صلة بصمته وتطابقه مع بقية الملف.")}</span>
              </button>
              <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (!LIVE) { setFile({ name: f.name, size: f.size }); setPhase("reading"); return; }
                setUploadProblem(null); setPhase("reading");
                try {
                  // a correction starts from the version it replaces; so does a document asked for again in a question
                  const was = it.state === "needs_correction" && it.doc ? me.st.docs[it.doc] : it.question && it.type !== "OTHER" ? docOf(me.st, s, it.type) : undefined;
                  const up = await uploadFile(f), start = was ? fromPrevious(startEntry(it.type, s, me.st, me.org.id), was) : startEntry(it.type, s, me.st, me.org.id);
                  const read = up.sha256 ? withReading(start, await readForForm(up.sha256, it.type), partiesOf(s).map((id) => ({ id, name: me.st.orgs[id]?.name.en ?? "" }))) : null;
                  setFile(up); setEntered(read?.entered ?? start); setDoubt(read ? read.doubt : null); setPhase("read");
                }
                catch { setUploadProblem(tx("That file couldn't be uploaded. Use a PDF or a photo (PNG, JPEG, TIFF, WebP) under 25 MB.", "تعذّر رفع الملف. استخدم PDF أو صورة (PNG أو JPEG أو TIFF أو WebP) بحجم أقل من 25 ميغابايت.")); setPhase("choose"); }
              }} />
              {uploadProblem && <p role="alert" className="text-[12.5px] text-bad">{uploadProblem}</p>}
              {!LIVE && <button onClick={() => { setFile(null); setPhase("reading"); }} className={cx(btn.secondary, "w-full")}>
                <Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}
              </button>}
            </>
          )}

          {phase === "reading" && (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="relative grid size-16 place-items-center"><span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30" /><ScanText className="relative size-8 text-sea-600" strokeWidth={1.4} /></span>
              <div className="text-[13.5px] font-semibold">{LIVE ? tx("Uploading…", "جارٍ الرفع…") : tx("Reading the document…", "جارٍ قراءة المستند…")}</div>
              <div className="text-[12px] text-muted">{file?.name ?? tx("example", "مثال")}</div>
              <LoaderCircle className="size-4 animate-spin text-faint" />
            </div>
          )}


          {phase === "read" && (
            <div>
              {LIVE && entered ? <>
                <div className="mb-1 text-[13px] font-semibold">{tx("The document's details, as it states them", "بيانات المستند كما يذكرها")}</div>
                <p className="mb-3 text-[12px] text-muted">{file?.name}{doubt && tx(" · Sila read it: check every field against the document", " · قرأته صلة: راجع كل حقل مقابل المستند")}</p>
                <EntryFields type={it.type} value={entered} onChange={setEntered} s={s} st={me.st} doubt={doubt ?? []} />
              </> : <>
              <div className="mb-2 text-[13px] font-semibold">{tx("What Sila read: check it before you sign", "ما قرأته صلة: راجعه قبل التوقيع")}</div>
              <dl className="divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-[12.5px]">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="ltr min-w-0 break-words text-start font-medium">{v}</dd>
                  </div>
                ))}
              </dl></>}
              {arrival && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{tx("Charges and free days", "الرسوم والأيام المجانية")}</div>
                  <NoticeFields s={s} value={noticeValue} onChange={setNotice} />
                </div>
              )}
              {transport && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{tx("The sailing it shows", "بيانات الرحلة كما تظهر فيه")}</div>
                  <SailingFields s={s} me={me} value={sail} onChange={setSail} containers={entryContainers === undefined} />
                </div>
              )}
              {paperBl && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{tx("How the originals travel", "كيف تُرسل الأصول")}</div>
                  <OriginalsFields value={originals} onChange={setOriginals} />
                </div>
              )}
              <p className="mt-3 text-[12px] text-muted">{tx("After you sign, the checks run straight away. Everyone on the file sees the result.", "بعد التوقيع تُشغَّل الفحوصات فوراً ويرى الجميع النتيجة.")}</p>
            </div>
          )}
        </div>
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone={me.ws === "broker" ? "broker" : "company"}
        title={tx(`${it.label.en} for ${s.id}`, `${it.label.ar} للملف ${s.id}`)}
        fields={[{ label: tx("Document", "المستند"), value: L(it.label) }, { label: tx("Number", "الرقم"), value: (LIVE ? entered?.number : undefined) || preview.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }, ...sharedWith(me, s, it.type, L, tx)]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
        onSigned={() => { submitDocument(me.actor, s.id, it.key, file ?? undefined, via, confirmed, LIVE && entered ? entryOut(entered) : undefined); onClose(); }} />
    </>
  );
}
