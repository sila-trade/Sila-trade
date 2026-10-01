"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCheck, ClipboardList, Eye } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { LedgerTimeline } from "@/components/ledger";
import { useTx } from "@/components/sila/bits";
import { Checklist } from "@/components/sila/checklist";
import { Checks } from "@/components/sila/checks";
import { InvoiceCompare, PackSummary } from "@/components/sila/customs";
import { DocumentsCard, FileHeader } from "@/components/sila/file-view";
import { DocModal } from "@/components/sila/paper";
import { Questions } from "@/components/sila/questions";
import { SignDrawer } from "@/components/sign-drawer";
import { btn, Card, CardHeader, cx, Empty, field } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { addNote, markReviewed, viewPack } from "@/lib/sila/store";

/** The verified pack behind a shared file, for customs: read-only documents, checks, the exporter's invoice, questions. */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [sign, setSign] = useState(false);
  const [note, setNote] = useState("");
  const s = me?.st.shipments.find((x) => x.id === id && x.customs.shared);
  const meId = me?.person.id;
  useEffect(() => { if (s && me) viewPack(me.actor, s.id); }, [s?.id, meId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;
  if (!s) return <Card><Empty icon="verify" title={tx("Not shared with customs", "غير مشارك مع الجمارك")} sub={tx("Customs only sees files the trader shares. A document's QR can still be verified on its own.", "ترى الجمارك الملفات التي يشاركها التاجر فقط. يمكن التحقق من رمز أي مستند منفرداً.")} /></Card>;
  const st = me.st;
  const pilot = POSTS[s.post].pilot;
  const before = ["collecting", "problems", "ready"].includes(stage(s));
  return (
    <>
      <FileHeader s={s} me={me} actions={<Link href="/customs/" className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back", "رجوع")}</Link>} />
      <PackSummary s={s} />
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <Checklist s={s} me={me} onView={setView} readOnly />
          <Checks s={s} st={me.st} onView={setView} />
          <Questions s={s} me={me} />
          <Card>
            <CardHeader eyebrow={tx("Evidence", "الأدلة")} title={tx("Timeline", "السجل الزمني")} sub={tx("Every step, hash-chained", "كل خطوة مسلسلة بالتجزئة")} />
            <div className="px-5 py-4"><LedgerTimeline events={s.events} /></div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader eyebrow={tx("Pre-arrival review", "المراجعة قبل الوصول")} title={s.customs.reviewed ? tx("Reviewed", "تمت المراجعة") : before ? tx("Not reviewed yet", "لم تُراجع بعد") : tx("Arrived", "وصلت")}
              sub={pilot ? tx("Pilot lane: KGAC prioritises reviewed files in MicroClear (the green line).", "مسار التجربة: تمنح الجمارك أولوية في المايكروكلير للملفات المراجَعة (المسار الأخضر).") : undefined} />
            <div className="space-y-3 px-5 py-4 text-[12.5px]">
              {s.customs.reviewed ? (
                <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{L(st.people[s.customs.reviewed.by]?.name ?? { en: "", ar: "" })} · {fmtDate(s.customs.reviewed.at, lang, true)}</p>
              ) : before ? (
                <>
                  <p className="text-muted">{tx("Check the documents and the problems found. Ask the broker anything unclear before the goods land.", "راجع المستندات والمشكلات المكتشفة واسأل المخلّص عن أي غموض قبل الوصول.")}</p>
                  <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}><CheckCheck className="size-4" />{tx("Mark reviewed before arrival", "علّم كمراجَع قبل الوصول")}</button>
                </>
              ) : <p className="text-muted">{tx("The declaration is in MicroClear; record its outcome below.", "البيان في المايكروكلير؛ سجّل نتيجته أدناه.")}</p>}
            </div>
          </Card>
          <InvoiceCompare s={s} st={st} />
          <Card>
            <CardHeader eyebrow={tx("MicroClear", "المايكروكلير")} title={s.declaration.finalNo ?? s.declaration.tempNo ?? tx("Not declared yet", "لم يُقدَّم البيان بعد")} sub={tx("The broker files there; the decision is made there.", "يقدّم المخلّص البيان هناك ويُتخذ القرار هناك.")} />
            <div className="space-y-2 px-5 py-4 text-[12.5px]">
              {s.customs.notes.map((n, i) => <div key={i} className="rounded-xl bg-surface-2 px-3 py-2"><div className="text-fg">{L(n.text)}</div><div className="mt-0.5 text-[11px] text-faint">{L(st.people[n.by]?.name ?? { en: "", ar: "" })} · {fmtDate(n.at, lang, true)}</div></div>)}
              <div className="flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} placeholder={tx("Note the MicroClear outcome", "سجّل نتيجة المايكروكلير")} />
                <button disabled={!note.trim()} onClick={() => { const v = note.trim(); addNote(me.actor, s.id, { en: v, ar: v }); setNote(""); }} className={cx(btn.secondary, "py-2")}><ClipboardList className="size-4" /></button>
              </div>
            </div>
          </Card>
          <DocumentsCard s={s} me={me} onView={setView} />
          <Card>
            <CardHeader eyebrow={tx("Access log", "سجل الاطلاع")} title={tx(`${s.customs.views.length} view${s.customs.views.length === 1 ? "" : "s"}`, `${s.customs.views.length} مرات اطلاع`)} sub={tx("Every customs view is logged and visible to the trader.", "كل اطلاع جمركي مسجّل ومرئي للتاجر.")} action={<Eye className="size-4 text-faint" />} />
            <ul className="divide-y divide-line text-[12.5px]">
              {[...s.customs.views].reverse().slice(0, 6).map((v, i) => <li key={i} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(st.people[v.by]?.name ?? { en: "", ar: "" })}</span><span className="text-faint">{fmtDate(v.at, lang, true)}</span></li>)}
            </ul>
          </Card>
        </div>
      </div>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" title={tx(`Pre-arrival review of ${s.id}`, `مراجعة قبل الوصول للملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Goods", "البضائع"), value: L(s.goods) }, { label: tx("Post", "المركز"), value: L(POSTS[s.post].name) }, { label: tx("Meaning", "المعنى"), value: tx("Documents reviewed before arrival. Not a clearance decision.", "رُوجعت المستندات قبل الوصول. ليس قرار إفراج.") }]}
        confirmLabel={tx("Sign review", "توقيع المراجعة")} onSigned={() => markReviewed(me.actor, s.id)} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
