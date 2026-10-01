"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightLeft, FilePen, FileUp, LoaderCircle, ScanText, Sparkles } from "lucide-react";
import { fmtDate, fmtNum, kwDay } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { readDocument } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { CARRIER, issueDeliveryOrder, type Made, submitDocument, transferEbl } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, Modal } from "../ui";
import { useTx } from "./bits";
import { DeliveryOrderForm, InvoiceForm, onDay, Sailing, TransportForm } from "./create-doc";

const FLAW: Record<string, string> = { INV: "hs", PL: "weight" };
const TRANSPORT = ["BL", "AWB", "CMR"] as const;
type Transport = (typeof TRANSPORT)[number];
const isTransport = (t: string): t is Transport => (TRANSPORT as readonly string[]).includes(t);

/**
 * Submitting into a checklist slot. Where the sender can, the document is made in Sila (the supplier's invoice and
 * packing list, the forwarder's house bill, the agent's delivery order); otherwise Sila reads the file, the sender
 * checks what was read (and, for a transport document, the sailing dates), then signs and sends.
 */
export function SubmitModal({ s, itemKey, me, onClose, via = "member" }: { s: Shipment; itemKey: string | null; me: Me; onClose: () => void; via?: "member" | "link" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey);
  const agentDo = it?.type === "DO" && me.org.id === s.agent;
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [phase, setPhase] = useState<"choose" | "create" | "reading" | "read" | "ebl">(agentDo ? "create" : "choose");
  const [made, setMade] = useState<Made | null>(null);
  const [dlv, setDlv] = useState<{ number: string; validUntil: string } | null>(null);
  const [sail, setSail] = useState<{ etd: string; eta: string; agent?: string }>({ etd: kwDay(s.etd), eta: kwDay(s.eta) });
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const rule = me.st.rules.find((r) => r.id === it?.rule);
  const inv = s.checklist.find((i) => i.type === "INV" && i.doc);
  const transport = it && isTransport(it.type);
  const canMake = it?.type === "INV" || (it?.type === "PL" && !!inv) || (transport && s.forwarder === me.org.id);

  const preview = useMemo(() => {
    const type = s.checklist.find((i) => i.key === itemKey)?.type;
    if (!type) return null;
    const flaws = made?.typed ? [] : (s.demoFlaws ?? []).filter((f) => FLAW[type] === f);
    return readDocument(made?.lines ? { ...s, lines: made.lines } : s, type, me.org.id, me.person.id, new Date().toISOString(), { flaws, number: made?.number, extra: made?.extra });
  }, [s, itemKey, me, made]);

  useEffect(() => {
    if (phase !== "reading") return;
    const t = setTimeout(() => setPhase("read"), 1100);
    return () => clearTimeout(t);
  }, [phase]);

  if (!it || !preview) return null;
  const n = (x: number) => fmtNum(x, lang);
  const rows: [string, string][] = [
    [tx("Number", "الرقم"), preview.number],
    ...(preview.total !== undefined ? [[tx("Total", "الإجمالي"), `${preview.currency} ${n(preview.total)}`] as [string, string]] : []),
    ...(preview.lines?.length ? [[tx("Lines · HS codes", "البنود · الرموز"), `${preview.lines.length} · ${preview.lines.map((l) => l.hs).join(", ")}`] as [string, string]] : []),
    ...(preview.packages !== undefined ? [[tx("Packages · gross", "الطرود · القائم"), `${n(preview.packages)} · ${n(preview.grossKg ?? 0)} kg`] as [string, string]] : []),
    ...(preview.vessel ? [[tx("Vessel", "السفينة"), `${preview.vessel}${preview.voyage ? ` · ${preview.voyage}` : ""}`] as [string, string]] : []),
    ...(preview.flight ? [[tx("Flight", "الرحلة"), preview.flight] as [string, string]] : []),
    ...(preview.container ? [[tx("Containers", "الحاويات"), preview.container] as [string, string]] : []),
    ...(preview.consignee ? [[tx("Consignee", "المرسل إليه"), L(me.st.orgs[preview.consignee]?.short ?? { en: "—", ar: "—" })] as [string, string]] : []),
    ...(preview.legalised !== undefined && it.type === "COO" ? [[tx("Legalisation", "التصديق"), preview.legalised ? tx("Stamps present", "الأختام موجودة") : tx("Missing", "غير موجود")] as [string, string]] : []),
  ];
  const typed = !!made?.typed;
  // a read transport document: the sender confirms the sailing it shows
  const final = (): Made | undefined => made ?? (transport ? { typed: false, dates: { etd: onDay(s.etd, sail.etd), eta: onDay(s.eta, sail.eta) }, agent: sail.agent } : undefined);
  const title = agentDo ? tx("Issue the delivery order", "أصدر إذن التسليم")
    : <>{it.state === "needs_correction" ? tx("Fix and resubmit", "تصحيح وإعادة تقديم") : phase === "create" ? tx("Make in Sila", "أنشئ في صلة") : tx("Submit", "تقديم")} · {L(DOC[it.type].name)}</>;
  const make = () => {
    if (it.type === "PL") { setMade({ typed: true }); setPhase("read"); } else setPhase("create");
  };

  return (
    <>
      <Modal open={!sign} onClose={onClose} title={title} wide={phase === "create" && it.type === "INV"}
        footer={phase === "read" || phase === "ebl" ? <>
          <button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={phase === "read" && transport && !typed && !(sail.etd && sail.eta && sail.eta >= sail.etd)} onClick={() => setSign(true)} className={btn.primary}>{phase === "ebl" ? tx("Endorse and transfer", "ظهّر وانقل") : tx("Sign and send into the file", "وقّع وأرسل إلى الملف")}</button>
        </> : undefined}>
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-[12.5px] text-muted">
            <span className="ltr font-mono text-[11.5px] text-fg">{s.id}</span> · {L(s.goods)}
            {rule && !agentDo && <div className="mt-1 text-[12px]">{L(rule.note)}</div>}
            {it.reason && <div className="mt-1.5 text-[12px] font-medium text-bad">{L(it.reason)}</div>}
          </div>

          {phase === "choose" && (
            <>
              {canMake && (
                <button onClick={make} className="flex w-full items-start gap-3 rounded-xl border border-sea-300 bg-white px-4 py-4 text-start shadow-[0_8px_24px_-18px_rgb(6_18_42/0.35)] hover:border-sea-400">
                  <FilePen className="mt-0.5 size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
                  <span>
                    <span className="block text-[14px] font-semibold">
                      {it.type === "INV" ? tx("Make the invoice in Sila", "أنشئ الفاتورة في صلة") : it.type === "PL" ? tx("Make it from your invoice", "أنشئها من فاتورتك") : tx(`Issue the ${it.type === "BL" ? "house bill of lading" : it.type === "AWB" ? "house air waybill" : "road consignment note"} in Sila`, `أصدر ${it.type === "BL" ? "بوليصة الشحن الفرعية" : it.type === "AWB" ? "بوليصة الشحن الجوي الفرعية" : "سند النقل البري"} في صلة`)}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-muted">
                      {it.type === "INV" ? tx("Type the lines once; the packing list comes from the same lines. Nothing to scan, nothing misread.", "اكتب البنود مرة واحدة، وتأتي قائمة التعبئة من البنود نفسها. لا مسح ولا أخطاء قراءة.")
                        : it.type === "PL" ? tx("Packages and weights come from the lines on your invoice, so the two agree.", "تأتي الطرود والأوزان من بنود فاتورتك، فيتطابق المستندان.")
                          : tx("With the sailing details. New dates move every deadline on the file.", "مع بيانات الرحلة، وتحرّك التواريخ الجديدة كل مواعيد الملف.")}
                    </span>
                  </span>
                </button>
              )}
              {canMake && <div className="text-center text-[12.5px] text-faint">{tx("or send the file you have", "أو أرسل الملف الذي لديك")}</div>}
              <button onClick={() => input.current?.click()} className={cx("flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-surface-solid/60 px-6 text-center hover:border-sea-400", canMake ? "py-5" : "py-8")}>
                <FileUp className="size-7 text-sea-500" strokeWidth={1.5} />
                <span className="text-[13.5px] font-semibold">{tx("Choose the file", "اختر الملف")}</span>
                <span className="text-[12px] text-muted">{tx("PDF or photo. Sila reads it, fingerprints it, and checks it against the rest of the file.", "PDF أو صورة. تقرؤه صلة وتبصمه وتطابقه مع بقية الملف.")}</span>
              </button>
              <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile({ name: f.name, size: f.size }); setPhase("reading"); } }} />
              <button onClick={() => { setFile(null); setPhase("reading"); }} className={cx(btn.secondary, "w-full")}>
                <Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}
              </button>
              {it.type === "BL" && s.forwarder !== me.org.id && (
                <div className="rounded-xl border border-line p-4">
                  <div className="text-[13.5px] font-semibold">{tx("The carrier issued an electronic bill of lading?", "أصدر الناقل بوليصة شحن إلكترونية؟")}</div>
                  <p className="mt-1 text-[12.5px] text-muted">{tx("Transfer it instead of a scan. Title passes to the buyer when you endorse it, and the file shows the holder and every endorsement.", "انقلها بدلاً من نسخة ممسوحة. تنتقل الملكية إلى المشتري عند تظهيرها، ويُظهر الملف الحامل وكل تظهير.")}</p>
                  <button onClick={() => setPhase("ebl")} className={cx(btn.secondary, "mt-3 w-full")}><ArrowRightLeft className="size-4" />{tx("Transfer the eBL", "انقل البوليصة الإلكترونية")}</button>
                </div>
              )}
            </>
          )}

          {phase === "create" && (
            agentDo ? <DeliveryOrderForm s={s} me={me} onDone={(o) => { setDlv(o); setSign(true); }} />
              : it.type === "INV" ? <InvoiceForm s={s} onBack={() => setPhase("choose")} onDone={(m) => { setMade(m); setPhase("read"); }} />
                : transport ? <TransportForm s={s} me={me} type={it.type as Transport} onBack={() => setPhase("choose")} onDone={(m) => { setMade(m); setPhase("read"); }} />
                  : null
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
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-[13px] font-semibold">{typed ? tx("Check it before you sign", "راجعه قبل التوقيع") : tx("What Sila read: check it before you sign", "ما قرأته صلة: راجعه قبل التوقيع")}</div>
                <dl className="divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-[12.5px]">
                  {rows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="ltr min-w-0 break-words text-start font-medium">{v}</dd>
                    </div>
                  ))}
                  {made?.dates && <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Sailing", "الرحلة")}</dt><dd className="min-w-0 font-medium">{fmtDate(made.dates.etd, lang)} → {fmtDate(made.dates.eta, lang)}</dd></div>}
                </dl>
              </div>
              {transport && !typed && (
                <div>
                  <div className="mb-2 text-[13px] font-semibold">{tx("The sailing it shows", "بيانات الرحلة كما تظهر فيه")}</div>
                  <Sailing s={s} me={me} value={sail} onChange={setSail} />
                </div>
              )}
              <p className="text-[12px] text-muted">{tx("After you sign, the checks run straight away. Everyone on the file sees the result.", "بعد التوقيع تُشغَّل الفحوصات فوراً ويرى الجميع النتيجة.")}</p>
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
      ) : agentDo ? (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone="company"
          title={tx(`Delivery order for ${s.id}`, `إذن التسليم للملف ${s.id}`)}
          fields={[{ label: tx("Delivery order", "إذن التسليم"), value: dlv?.number ?? "", mono: true }, { label: tx("Valid until", "صالح حتى"), value: dlv ? fmtDate(dlv.validUntil, lang) : "" }, { label: tx("Released to", "يُسلَّم إلى"), value: L(me.st.orgs[s.broker ?? s.importer].short) }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }]}
          confirmLabel={tx("Sign and issue", "وقّع وأصدر")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
          onSigned={() => { if (dlv) issueDeliveryOrder(me.actor, s.id, dlv); onClose(); }} />
      ) : (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone={me.ws === "broker" ? "broker" : "company"}
          title={tx(`${DOC[it.type].name.en} for ${s.id}`, `${DOC[it.type].name.ar} للملف ${s.id}`)}
          fields={[{ label: tx("Document", "المستند"), value: L(DOC[it.type].name) }, { label: tx("Number", "الرقم"), value: preview.number, mono: true }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }]}
          confirmLabel={tx("Sign and send", "وقّع وأرسل")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
          onSigned={() => { submitDocument(me.actor, s.id, it.key, file ?? undefined, via, final()); onClose(); }} />
      )}
    </>
  );
}
