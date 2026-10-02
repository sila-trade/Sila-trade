"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightLeft, FileUp, LoaderCircle, ScanText, Sparkles } from "lucide-react";
import { fmtNum, kwDay } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { readDocument } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { CARRIER, submitDocument, transferEbl } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, Modal } from "../ui";
import { useTx } from "./bits";
import { NoticeFields, type NoticeValue, onDay, OriginalsFields, type OriginalsValue, readContainers, SailingFields, type SailingValue } from "./sailing";

const FLAW: Record<string, string> = { INV: "hs", PL: "weight" };

/**
 * Submitting into a checklist slot: choose the file (or the prototype's sample), Sila reads it, the sender checks what
 * was read (and, on a transport document, confirms the sailing), then signs and sends. Everything stays inside Sila.
 */
export function SubmitModal({ s, itemKey, me, onClose, via = "member" }: { s: Shipment; itemKey: string | null; me: Me; onClose: () => void; via?: "member" | "link" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [phase, setPhase] = useState<"choose" | "reading" | "read" | "ebl">("choose");
  const [sign, setSign] = useState(false);
  const [sail, setSail] = useState<SailingValue>({ etd: kwDay(s.etd), eta: kwDay(s.eta), containers: readContainers(s) });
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
    if (phase !== "reading") return;
    const t = setTimeout(() => setPhase("read"), 1100);
    return () => clearTimeout(t);
  }, [phase]);

  if (!it || !preview) return null;
  const transport = it.type === "BL" || it.type === "AWB" || it.type === "CMR";
  const sailOk = !transport || (!!sail.etd && !!sail.eta && sail.eta >= sail.etd);
  // the arrival notice: the agent confirms the charges and free days Sila read
  const arrival = it.type === "ARRIVAL";
  const noticeValue: NoticeValue = { charges: notice.charges ?? String(preview.charges ?? ""), freeUntil: notice.freeUntil ?? (preview.freeUntil ? kwDay(preview.freeUntil) : ""), returnBy: notice.returnBy ?? (preview.returnBy ? kwDay(preview.returnBy) : "") };
  const noticeOk = !arrival || (Number(noticeValue.charges) >= 0 && !!noticeValue.freeUntil);
  const paperBl = it.type === "BL";
  const confirmed = transport ? { dates: { etd: onDay(s.etd, sail.etd), eta: onDay(s.eta, sail.eta) }, agent: sail.agent, ...(s.mode === "sea" ? { containers: sail.containers ?? "" } : {}), ...(paperBl ? { originals: { how: originals.how, ref: originals.how === "courier" ? originals.ref.trim() || undefined : undefined } } : {}) }
    : arrival && preview.freeUntil ? { port: { charges: Number(noticeValue.charges) || 0, freeUntil: onDay(preview.freeUntil, noticeValue.freeUntil), returnBy: onDay(preview.returnBy ?? preview.freeUntil, noticeValue.returnBy || noticeValue.freeUntil) } }
      : undefined;
  const n = (x: number) => fmtNum(x, lang);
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
      <Modal open={!sign} onClose={onClose} title={<>{it.state === "needs_correction" ? tx("Fix and resubmit", "تصحيح وإعادة تقديم") : tx("Submit", "تقديم")} · {L(DOC[it.type].name)}</>}
        footer={phase === "read" || phase === "ebl" ? <>
          <button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={phase === "read" && (!sailOk || !noticeOk)} onClick={() => setSign(true)} className={btn.primary}>{phase === "ebl" ? tx("Endorse and transfer", "ظهّر وانقل") : tx("Sign and send into the file", "وقّع وأرسل إلى الملف")}</button>
        </> : undefined}>
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-[12.5px] text-muted">
            <span className="ltr font-mono text-[11.5px] text-fg">{s.id}</span> · {L(s.goods)}
            {rule && <div className="mt-1 text-[12px]">{L(rule.note)}</div>}
            {it.reason && <div className="mt-1.5 text-[12px] font-medium text-bad">{L(it.reason)}</div>}
          </div>

          {phase === "choose" && (
            <>
              {it.type === "BL" && (
                <>
                  <div className="rounded-xl border border-sea-300 bg-white p-4 shadow-[0_8px_24px_-18px_rgb(6_18_42/0.35)]">
                    <div className="text-[13.5px] font-semibold">{tx("The line issued an electronic bill of lading?", "أصدر الخط الملاحي بوليصة إلكترونية؟")}</div>
                    <p className="mt-1 text-[12.5px] text-muted">{tx("Transfer it: title passes to the buyer the moment you endorse it, with no originals to courier and nothing held up at a bank.", "انقلها: تنتقل الملكية إلى المشتري فور تظهيرها، دون أصول تُرسل بالبريد أو تتأخر في بنك.")}</p>
                    <button onClick={() => setPhase("ebl")} className={cx(btn.primary, "mt-3 w-full")}><ArrowRightLeft className="size-4" />{tx("Transfer the eBL", "انقل البوليصة الإلكترونية")}</button>
                  </div>
                  <div className="text-center text-[12.5px] text-faint">{tx("or send a paper bill of lading", "أو أرسل بوليصة ورقية")}</div>
                </>
              )}

              <button onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-surface-solid/60 px-6 py-8 text-center hover:border-sea-400">
                <FileUp className="size-7 text-sea-500" strokeWidth={1.5} />
                <span className="text-[13.5px] font-semibold">{tx("Choose the file", "اختر الملف")}</span>
                <span className="text-[12px] text-muted">{tx("PDF or photo. Sila reads it, fingerprints it, and checks it against the rest of the file.", "PDF أو صورة. تقرؤه صلة وتبصمه وتطابقه مع بقية الملف.")}</span>
              </button>
              <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile({ name: f.name, size: f.size }); setPhase("reading"); } }} />
              <button onClick={() => { setFile(null); setPhase("reading"); }} className={cx(btn.secondary, "w-full")}>
                <Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}
              </button>
            </>
          )}

          {phase === "reading" && (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="relative grid size-16 place-items-center"><span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30" /><ScanText className="relative size-8 text-sea-600" strokeWidth={1.4} /></span>
              <div className="text-[13.5px] font-semibold">{tx("Reading the document…", "جارٍ قراءة المستند…")}</div>
              <div className="text-[12px] text-muted">{file?.name ?? tx("example", "مثال")}</div>
              <LoaderCircle className="size-4 animate-spin text-faint" />
            </div>
          )}

          {phase === "ebl" && (
            <div>
              <div className="mb-2 text-[13px] font-semibold">{tx("Found on the carrier's platform", "وُجدت على منصة الناقل")}</div>
              <dl className="divide-y divide-line rounded-xl border border-line bg-surface-solid text-[12.5px]">
                {[
                  [tx("eBL number", "رقم البوليصة"), preview.number],
                  [tx("Carrier", "الناقل"), L(me.st.orgs[CARRIER].name)],
                  [tx("Held by", "الحائز الآن"), L(me.org.short)],
                  [tx("Form", "الشكل"), tx("To order", "لأمر")],
                  [tx("Endorse to", "التظهير إلى"), L(me.st.orgs[s.importer].name)],
                ].map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words font-medium">{v}</dd></div>)}
              </dl>
              <p className="mt-3 text-[12px] text-muted">{tx("Once endorsed, the buyer holds title and you keep a view-only copy. They surrender it to the carrier's agent in Kuwait for the delivery order.", "بعد التظهير تصبح الملكية للمشتري وتحتفظ بنسخة للاطلاع. يسلّمها المشتري لوكيل الناقل في الكويت مقابل إذن التسليم.")}</p>
            </div>
          )}

          {phase === "read" && (
            <div>
              <div className="mb-2 text-[13px] font-semibold">{tx("What Sila read: check it before you sign", "ما قرأته صلة: راجعه قبل التوقيع")}</div>
              <dl className="divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-[12.5px]">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="ltr min-w-0 break-words text-start font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              {arrival && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{tx("Charges and free days", "الرسوم والأيام المجانية")}</div>
                  <NoticeFields s={s} value={noticeValue} onChange={setNotice} />
                </div>
              )}
              {transport && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-semibold">{tx("The sailing it shows", "بيانات الرحلة كما تظهر فيه")}</div>
                  <SailingFields s={s} me={me} value={sail} onChange={setSail} />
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
      {phase === "ebl" ? (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone="company"
          title={tx(`Endorse the eBL for ${s.id} to ${me.st.orgs[s.importer].short.en}`, `تظهير البوليصة الإلكترونية للملف ${s.id} إلى ${me.st.orgs[s.importer].short.ar}`)}
          fields={[{ label: tx("eBL", "البوليصة"), value: preview.number, mono: true }, { label: tx("Carrier", "الناقل"), value: L(me.st.orgs[CARRIER].name) }, { label: tx("Endorse to", "التظهير إلى"), value: L(me.st.orgs[s.importer].name) }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }]}
          confirmLabel={tx("Endorse and transfer", "ظهّر وانقل")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
          onSigned={() => { transferEbl(me.actor, s.id, it.key, via); onClose(); }} />
      ) : (
      <SignDrawer open={sign} onClose={() => setSign(false)} tone={me.ws === "broker" ? "broker" : "company"}
        title={tx(`${DOC[it.type].name.en} for ${s.id}`, `${DOC[it.type].name.ar} للملف ${s.id}`)}
        fields={[{ label: tx("Document", "المستند"), value: L(DOC[it.type].name) }, { label: tx("Number", "الرقم"), value: preview.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
        onSigned={() => { submitDocument(me.actor, s.id, it.key, file ?? undefined, via, confirmed); onClose(); }} />
      )}
    </>
  );
}
