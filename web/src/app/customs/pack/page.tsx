"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCheck, Eye } from "lucide-react";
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
import { Badge, btn, Card, CardHeader, cx, Empty, field } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { assignFile, markReviewed, viewPack } from "@/lib/sila/store";
import { signalsOf } from "@/lib/sila/signals";
import { teamOf } from "@/lib/sila/roles";
import { fmtFils } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

/** The verified pack behind a shared file, for customs: read-only documents, checks, the exporter's invoice, questions. */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [sign, setSign] = useState(false);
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
      <FileHeader s={s} me={me} back={{ href: "/customs/", label: tx("Home", "الرئيسية") }} />
      <PackSummary s={s} />
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <SignalsCard s={s} me={me} />
          <Checklist s={s} me={me} onView={setView} readOnly />
          <Checks s={s} st={me.st} me={me} onView={setView} />
          <Questions s={s} me={me} />
          <Card>
            <CardHeader title={tx("Timeline", "السجل الزمني")} sub={tx("Every step, hash-chained", "كل خطوة مسلسلة بالتجزئة")} />
            <div className="px-5 py-4"><LedgerTimeline events={s.events} /></div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Pre-arrival review", "المراجعة قبل الوصول")} sub={pilot ? tx("The customs decision stays in MicroClear.", "ويبقى القرار الجمركي في نظام مايكروكلير.") : undefined} action={<Badge tone={s.customs.reviewed ? "ok" : "neutral"}>{s.customs.reviewed ? tx("Reviewed", "تمت المراجعة") : before ? tx("Not reviewed yet", "لم تُراجع بعد") : tx("Arrived", "وصلت")}</Badge>} />
            <div className="space-y-3 px-5 py-4 text-[12.5px]">
              <Assign s={s} me={me} />
              {s.customs.reviewed ? (
                <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{L(st.people[s.customs.reviewed.by]?.name ?? { en: "", ar: "" })} · {fmtDate(s.customs.reviewed.at, lang, true)}</p>
              ) : before ? (
                <>
                  <p className="text-muted">{tx("Check the documents and the problems found. Ask the broker anything unclear before the goods land.", "راجع المستندات والمشكلات المكتشفة واسأل المخلّص عن أي غموض قبل الوصول.")}</p>
                  <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full")}><CheckCheck className="size-4" />{tx("Mark reviewed before arrival", "علّم كمراجَع قبل الوصول")}</button>
                </>
              ) : <p className="text-muted">{tx("The declaration is in MicroClear; record its outcome below.", "البيان في مايكروكلير؛ سجّل نتيجته أدناه.")}</p>}
            </div>
          </Card>
          <InvoiceCompare s={s} st={st} />
          <DeclarationCard s={s} me={me} />
          <DocumentsCard s={s} me={me} onView={setView} />
          <Card>
            <CardHeader title={tx("Access log", "سجل الاطلاع")} count={s.customs.views.length} sub={tx("Every customs view is logged and visible to the trader.", "كل اطلاع جمركي مسجّل ومرئي للتاجر.")} action={<Eye className="size-4 text-faint" />} />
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

/** Sila's signals on the file, most serious first. Advisory: the decision stays in MicroClear. */
function SignalsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const sig = signalsOf(me.st, s);
  return (
    <Card>
      <CardHeader title={tx("Signals", "المؤشرات")} count={sig.length} sub={tx("What Sila's checks and records found, most serious first. Advisory: the decision stays in MicroClear.", "ما وجدته فحوصات صلة وسجلاتها، الأهم أولاً. استرشادية: يبقى القرار في مايكروكلير.")} />
      {sig.length ? (
        <ul className="divide-y divide-line">
          {sig.map((x) => (
            <li key={x.key} className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Badge tone={x.level === "high" ? "bad" : x.level === "medium" ? "warn" : "neutral"}>{x.level === "high" ? tx("High", "مرتفع") : x.level === "medium" ? tx("Medium", "متوسط") : tx("Low", "منخفض")}</Badge>
              <span className="min-w-0">{L(x.text)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="px-5 py-4 text-[13px] text-muted">{tx("Nothing found: the checks pass and the sender is verified.", "لا شيء: الفحوصات سليمة والمرسل موثّق.")}</p>}
    </Card>
  );
}

/** The head of the post assigns the file to an officer; the officer sees whose it is. */
function Assign({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const officers = teamOf(me.st, me.person).filter((p) => !p.admin);
  const who = s.customs.assignee ? me.st.people[s.customs.assignee] : undefined;
  if (!me.admin) return <p className="text-muted">{who ? (who.id === me.person.id ? tx("Assigned to you.", "مُسند إليك.") : tx(`Assigned to ${L(who.name)}.`, `مُسند إلى ${L(who.name)}.`)) : tx("Not assigned yet.", "لم يُسند بعد.")}</p>;
  return (
    <div><label className="mb-1.5 block text-[12px] font-medium text-muted" htmlFor="assign">{tx("Assigned to", "مُسند إلى")}</label>
      <select id="assign" value={s.customs.assignee ?? ""} onChange={(e) => assignFile(me.actor, s.id, e.target.value || null)} className={cx(field, "py-2")}>
        <option value="">{tx("No one yet", "لا أحد بعد")}</option>
        {officers.map((p) => <option key={p.id} value={p.id}>{L(p.name)}</option>)}
      </select></div>
  );
}

/** What happened in MicroClear, as the broker recorded it: no retyping by officers. */
function DeclarationCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = s.declaration;
  const rows: [string, string | undefined][] = [
    [tx("Temporary number", "الرقم المؤقت"), d.tempNo],
    [tx("Filed", "قُدّم"), d.filedAt && fmtDate(d.filedAt, lang, true)],
    [tx("Duty", "الرسوم"), d.duty && `${fmtFils(d.duty.amount, lang)}${d.duty.paidAt ? tx(" · paid", " · مدفوعة") : tx(" · not paid yet", " · لم تُدفع")}`],
    [tx("Declaration number", "رقم البيان"), d.finalNo],
    [tx("Customs check", "الفحص الجمركي"), d.outcome && L(d.outcome)],
    [tx("Inspection", "المعاينة"), d.inspection && fmtDate(d.inspection, lang)],
    [tx("Released", "الإفراج"), d.releasedAt && fmtDate(d.releasedAt, lang, true)],
    [tx("Collected", "الاستلام"), s.port?.collectedAt && fmtDate(s.port.collectedAt, lang)],
  ];
  const shown = rows.filter(([, v]) => v);
  return (
    <Card>
      <CardHeader title={tx("Declaration", "البيان")} sub={tx("As the broker recorded it from MicroClear.", "كما سجّله المخلّص من مايكروكلير.")} />
      {shown.length ? (
        <dl className="divide-y divide-line text-[12.5px]">{shown.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>)}</dl>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{tx(`Not declared yet. ${L(me.st.orgs[s.broker ?? ""]?.short ?? { en: "The broker", ar: "المخلّص" })} files it in MicroClear when the documents are complete.`, `لم يُقدَّم بعد. يقدّمه ${L(me.st.orgs[s.broker ?? ""]?.short ?? { en: "The broker", ar: "المخلّص" })} في مايكروكلير عند اكتمال المستندات.`)}</p>}
    </Card>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
