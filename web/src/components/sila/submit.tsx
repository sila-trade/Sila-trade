"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FileUp, LoaderCircle, ScanText, Sparkles } from "lucide-react";
import { fmtNum, kwDayOf } from "@/lib/format";
import { readDocument } from "@/lib/sila/engine";
import { DOC_GROUPS, givesSailing } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { shareAsk, submitDocument } from "@/lib/sila/store";
import { ShareAsked } from "./checklist";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, label, Modal } from "../ui";
import { submitOpen, useTx } from "./bits";
import { onDay, partyOk, readContainers, SailingFields, type SailingValue } from "./sailing";
import { OriginalsCount, originalsRoute } from "./bill";
import { LIVE } from "@/lib/mode";
import { uploadChosen, uploadTrouble } from "@/lib/live/state";
import { codesAt, creditDoc, docOf, isOpen, partiesOf, reasonNow, ruleNote } from "@/lib/sila/engine";
import type { Entered } from "@/lib/sila/actions";
import type { DocFile } from "@/lib/sila/types";
import { AutofillForm, autofillWidth, useAutofill } from "./autofill";
import { entryProblem, entryOut, fromPrevious, lawMissing, startEntry } from "./entry";
import { lawRequires } from "@/lib/sila/agency";
import { sharedWith } from "./release";
import { owns } from "@/lib/i18n";

const FLAW: Record<string, string> = { INV: "hs", PL: "weight" };

/**
 * Submitting into a checklist slot: choose the file (or the prototype's sample), state what it says (Autofill reads it
 * onto the form when the sender asks, every filled field tinted until they have checked it against the document shown
 * beside it), confirm the sailing on a transport document, then sign and send. Nothing is sent until the sender signs.
 */
export function SubmitModal({ s, itemKey, me, onClose, via = "member" }: { s: Shipment; itemKey: string | null; me: Me; onClose: () => void; via?: "member" | "link" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey);
  const [file, setFile] = useState<DocFile | null>(null);
  const [entered, setEntered] = useState<Entered | null>(null);
  /** Autofill: Sila's reading of the file, laid over the form only when the sender asks (components/sila/autofill.tsx) */
  const auto = useAutofill();
  const [uploadProblem, setUploadProblem] = useState<string | null>(null);
  const [phase, setPhase] = useState<"choose" | "reading" | "read">("choose");
  const [sign, setSign] = useState(false);
  const [sailSet, setSail] = useState<SailingValue>({ etd: kwDayOf(s.etd), eta: kwDayOf(s.eta), containers: readContainers(s) });
  // a paper bill's originals: how many were issued (a corrected bill starts from the one it replaces); how they travel is
  // the file's, as the importer opened it: through the banks under a credit or a collection, else by courier or, as it
  // agreed with the supplier, surrendered at origin (a telex release)
  const [issued, setIssued] = useState<number | undefined>(s.originals?.issued);
  const paperBill = it?.type === "BL" && s.billKind !== "swb";
  const input = useRef<HTMLInputElement>(null);
  const rule = me.st.rules.find((r) => r.id === it?.rule);

  const preview = useMemo(() => {
    if (!it) return null;
    const flaws = (s.demoFlaws ?? []).filter((f) => FLAW[it.type] === f);
    return readDocument(s, it.type, me.org.id, me.person.id, new Date().toISOString(), { flaws });
  }, [s, it, me]);

  // closed and opened again, or for another document: from the start, with no file chosen
  // (a document a party asked for: who else on the file its sender shares it with as it sends it, ShareAsked)
  const [shareTo, setShareTo] = useState<string[]>([]);
  const restart = () => { setFile(null); setEntered(null); setPhase("choose"); setUploadProblem(null); auto.reset(); setShareTo([]); };
  const [openFor, setOpenFor] = useState(itemKey);
  if (openFor !== itemKey) { setOpenFor(itemKey); restart(); setSign(false); }

  useEffect(() => {
    if (phase !== "reading" || LIVE) return;
    const t = setTimeout(() => setPhase("read"), 1100);
    return () => clearTimeout(t);
  }, [phase]);

  if (!it || !preview) return null;
  // (the multimodal bill and the sea waybill too: the core takes none without the arrival)
  const transport = givesSailing(it.type);
  // a transport document's date is the day it left (shipped on board, the flight's, taken over): the sailing follows it,
  // read or typed, until the sender sets a day of their own
  const onEntered = (read: Entered) => {
    // the arrival the document prints (read by Autofill) goes to the sailing, not the document's own fields; the originals
    // a paper bill states go to its count, where the sender hasn't given one
    const { eta, originals, ...e } = read as Entered & { eta?: string; originals?: number };
    if (paperBill && originals && Number.isInteger(originals) && originals >= 1 && originals <= 9) setIssued((v) => v ?? originals);
    const d = e.date?.slice(0, 10);
    if (transport && d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== entered?.date?.slice(0, 10))
      setSail((v) => (!v.etd || v.etd === kwDayOf(s.etd) || v.etd === entered?.date?.slice(0, 10) ? { ...v, etd: d } : v));
    if (transport && eta && /^\d{4}-\d{2}-\d{2}$/.test(eta)) setSail((v) => (!v.eta || v.eta === kwDayOf(s.eta) ? { ...v, eta } : v));
    setEntered(e);
  };
  // the departure the document states (its own date until the sender gives another); the arrival when the sender knows it
  const docDay = entered?.date?.slice(0, 10) ?? "";
  const sail = transport && !sailSet.etd && /^\d{4}-\d{2}-\d{2}$/.test(docDay) ? { ...sailSet, etd: docDay } : sailSet;
  // the sender of the transport document gives the expected arrival too: customs and the declaration work from it
  const sailOk = !transport || (!!sail.etd && !!sail.eta && sail.eta >= sail.etd && partyOk(sail.agent));
  // a sea transport document's own form asks its container numbers: the sailing doesn't ask them twice
  const entryContainers = LIVE && entered && (DOC_GROUPS.sea as readonly string[]).includes(it.type) ? entered.container ?? "" : undefined;
  // the dates once both are given (the form can't be signed before)
  const confirmed = transport ? { ...(sail.etd ? { dates: { etd: onDay(s.etd, sail.etd), ...(sail.eta ? { eta: onDay(s.eta, sail.eta) } : {}) } } : {}), agent: sail.agent, ...(s.mode === "sea" ? { containers: entryContainers ?? sail.containers ?? "" } : {}),
    ...(paperBill && issued ? { originals: { issued } } : {}) }
    : undefined;
  const n = (x: number) => fmtNum(x, lang);
  // why it can't be signed yet, in a word: the document's fields, then the sailing
  // what the law asks this document to state on this file: the form stars it, and won't sign while it's empty
  const law = LIVE && entered ? lawRequires(me.st, s, it.type, entered) : [];
  const entryWrong = (LIVE ? (entered ? entryProblem(it.type, entered, tx, codesAt(me.st, s, it.type, it.part), me.org.id === s.exporter, s.payment) ?? (lawMissing(entered, law).length ? tx("Fill the fields marked red.", "املؤوا الحقول المعلّمة بالأحمر.") : null) : tx("Choose the file first.", "اختاروا الملف أولاً.")) : null)
    ?? (sailOk ? null : !sail.etd ? (s.mode === "sea" ? tx("Give the sailing date.", "أدخلوا تاريخ الإبحار.") : s.mode === "air" ? tx("Give the flight date.", "أدخلوا تاريخ الرحلة.") : tx("Give the departure date.", "أدخلوا تاريخ المغادرة."))
      : !sail.eta ? tx("Give the expected arrival, from the carrier's schedule.", "أدخلوا موعد الوصول المتوقع من جدول الناقل.")
      : sail.eta < sail.etd ? tx("The arrival can't be before the departure.", "لا يمكن أن يسبق الوصولُ المغادرة.") : tx("Name the agent at the arrival port, with an e-mail.", "سمّوا الوكيل في ميناء الوصول مع بريده الإلكتروني."));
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
      <Modal open={!sign} onClose={onClose} wide={LIVE && phase === "read" ? autofillWidth(auto) : false} title={<>{it.state === "needs_correction" ? tx("Send a correction", "أرسلوا التصحيح") : !isOpen(it) && it.type === "LC" && me.org.kind === "bank" ? tx("Send an amendment", "أرسلوا تعديلاً") : !isOpen(it) ? tx("Send a corrected version", "أرسلوا نسخة مصحّحة") : tx("Submit", "تقديم")} · {L(it.label)}</>}
        footer={phase === "read" ? <>
          {entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}
          <button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!sailOk || !!entryWrong} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign and send into the file", "وقّعوا وأرسلوا إلى الملف")}</button>
        </> : undefined}>
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-[12.5px] text-muted">
            <span className="ltr font-mono text-[12px] text-fg">{s.id}</span> · {L(s.goods)}
            {rule && <div className="mt-1 text-[12px]">{L(ruleNote(rule, s))}</div>}
            {reasonNow(it) && <div className="mt-1.5 text-[12px] font-medium text-bad">{L(reasonNow(it)!)}</div>}
            {/* another party's document, added because it won't send it in Sila: recorded as received from it outside Sila */}
            {it.owner !== me.org.id && <div className="mt-1.5 text-[12px] font-medium text-fg">{tx(`${owns(L(me.st.orgs[it.owner]?.short ?? { en: "Its sender", ar: "مرسله" }))} document, as you received it outside Sila. It is recorded as added by you for them, not signed by them.`, `مستند ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "مرسله" })} كما استلمتموه خارج صلة. يُسجَّل أنكم أضفتموه عنهم، دون توقيعهم.`)}</div>}
            {/* what is still open before this document (procedure.ts flags): sending it now is the sender's call */}
            {submitOpen(me.st, s, me.actor, it).map((x, i) => <div key={i} className="mt-1.5 text-[12px] font-medium text-warn">{L(x.reason)}. {tx("You can send it now. The file records this.", "يمكنكم إرساله الآن، ويسجّل الملف ذلك.")}</div>)}
          </div>

          {phase === "choose" && (
            <>

              <button onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-surface-solid/60 px-6 py-8 text-center hover:border-sea-400">
                <FileUp className="size-7 text-sea-500" strokeWidth={1.5} />
                <span className="text-[13.5px] font-semibold">{tx("Choose the file", "اختاروا الملف")}</span>
                <span className="text-[12px] text-muted">{tx("A PDF, or photos of its pages. Sila fingerprints it and checks it against the rest of the file.", "ملف PDF، أو صور صفحاته. تأخذ صلة بصمته وتطابقه مع بقية الملف.")}</span>
              </button>
              <input ref={input} type="file" multiple className="hidden" accept=".pdf,image/*" onChange={async (e) => {
                const fs = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (!fs.length) return;
                if (!LIVE) { setFile({ name: fs.length > 1 ? tx(`${fs.length} pages`, `${fs.length} صفحات`) : fs[0].name, size: fs.reduce((n, f) => n + f.size, 0) }); setPhase("reading"); return; }
                setUploadProblem(null); setPhase("reading");
                try {
                  // a correction starts from the version it replaces; so does a document asked for again in a question
                  // (a credit's bank sending an amendment starts from the credit as it stands, and says which amendment it is)
                  // (an amendment starts from the credit in force, never from an amendment not accepted)
                  // (a corrected version, asked for or of the sender's own accord, starts from the one it replaces)
                  const was = it.type === "LC" && !isOpen(it) && it.doc ? creditDoc(me.st, s) ?? me.st.docs[it.doc] : (it.state === "needs_correction" || !isOpen(it)) && it.doc ? me.st.docs[it.doc] : it.question && it.type !== "OTHER" ? docOf(me.st, s, it.type) : undefined;
                  const { file: f, up } = await uploadChosen(fs), start = was ? fromPrevious(startEntry(it.type, s, me.st, me.org.id, it.rule), was) : startEntry(it.type, s, me.st, me.org.id, it.rule);
                  auto.begin(f, up.sha256, it.type);
                  setFile(up); setEntered(start); setPhase("read");
                }
                catch (e) { setUploadProblem(uploadTrouble(fs, tx, e)); setPhase("choose"); }
              }} />
              {uploadProblem && <p role="alert" className="text-[12.5px] text-bad">{uploadProblem}</p>}
              {!LIVE && <button onClick={() => { setFile(null); setPhase("reading"); }} className={cx(btn.secondary, "w-full")}>
                <Sparkles className="size-4" />{tx("Use an example document", "استخدموا مستنداً مثالاً")}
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
                <div className="mb-3 flex items-center justify-between gap-3 text-[12.5px] text-muted"><span className="min-w-0 truncate">{file?.name}</span>
                  <button onClick={restart} className={cx(btn.ghost, "shrink-0 px-2 py-1 text-[12.5px]")}><FileUp className="size-4" />{tx("Choose another file", "اختاروا ملفاً آخر")}</button></div>
                <AutofillForm a={auto} type={it.type} value={entered} onChange={onEntered} s={s} st={me.st} law={law} by={me.org.id} part={it.part} parties={partiesOf(s).map((id) => ({ id, name: me.st.orgs[id]?.name.en ?? "" }))} />
              </> : <>
              <div className="mb-2 text-[13px] font-semibold">{tx("What Sila read: check it before you sign", "ما قرأته صلة: راجعوه قبل التوقيع")}</div>
              <dl className="divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-[12.5px]">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="ltr min-w-0 break-words text-start font-medium">{v}</dd>
                  </div>
                ))}
              </dl></>}
              {transport && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{s.mode === "sea" ? tx("The sailing", "الإبحار") : s.mode === "air" ? tx("The flight", "الرحلة الجوية") : tx("The journey", "الرحلة البرية")}</div>
                  <SailingFields s={s} me={me} value={sail} onChange={setSail} containers={entryContainers === undefined} />
                  {paperBill && <div className="mt-3 grid gap-3 sm:grid-cols-2"><OriginalsCount id="sub-count" value={issued} onChange={setIssued} />
                    <div><div className={label}>{tx("The original bills", "أصول سند الشحن")}</div><p className="py-2 text-[13px] text-fg">{L(originalsRoute(s))}</p></div></div>}
                </div>
              )}
              {it.addedBy === "asked" && <ShareAsked s={s} me={me} it={it} pick={{ value: shareTo, onChange: setShareTo }} />}
              <p className="mt-3 text-[12px] text-muted">{tx("After you sign, the checks run straight away. Everyone on the file sees the result.", "بعد التوقيع تُشغَّل الفحوصات فوراً ويرى الجميع النتيجة.")}</p>
            </div>
          )}
        </div>
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" act={{ name: "submitDocument", subject: s.id }} certify
        title={tx(`${it.label.en} for ${s.id}`, `${it.label.ar} للملف ${s.id}`)}
        fields={[{ label: tx("Document", "المستند"), value: L(it.label) }, { label: tx("Number", "الرقم"), value: (LIVE ? entered?.number : undefined) || preview.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L((me.st.orgs[s.importer] ?? me.st.orgs[it.asker ?? ""])?.short ?? { en: "", ar: "" }) }, ...sharedWith(me, s, it.type, L, tx)]}
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
        onSigned={() => { if (shareTo.length) shareAsk(me.actor, s.id, it.key, shareTo); submitDocument(me.actor, s.id, it.key, file ?? undefined, via, confirmed, LIVE && entered ? entryOut(entered, it.type, s.payment) : undefined); onClose(); }} />
    </>
  );
}
