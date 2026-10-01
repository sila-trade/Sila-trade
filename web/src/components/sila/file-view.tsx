"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Eye, FileSignature, Link2, ShieldCheck, ShieldOff } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DECL_STATE, DOC, GOODS, POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { requestItems, returnItem, setShared } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { LedgerTimeline } from "../ledger";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, Dots, field, Modal } from "../ui";
import { OrgLine, Parties, RouteLine, StageBadge, StageSteps, rel, useTx } from "./bits";
import { Checklist } from "./checklist";
import { Checks } from "./checks";
import { DocModal } from "./paper";
import { Questions } from "./questions";
import { SubmitModal } from "./submit";

const ABBR: Partial<Record<string, string>> = { MANDATE: "APT", BL: "B/L", HEALTH: "HC", HALAL: "HAL", PHYTO: "PHY", OTHER: "DOC" };

export function FileHeader({ s, me, actions }: { s: Shipment; me: Me; actions?: React.ReactNode }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <div className="rise mb-6">
      <div className="mb-4 flex items-center gap-4 text-faint">
        <span className="eyebrow">{tx("Shipment file", "ملف الشحنة")} · <span className="ltr">{s.id}</span></span>
        <span className="h-px flex-1 bg-line" />
        <Dots />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="display text-[32px] uppercase text-fg sm:text-[38px]">{L(s.goods)}</h1>
            <StageBadge s={s} />
          </div>
          <div className="mt-2"><RouteLine s={s} /></div>
          <div className="mt-1 text-[12px] text-faint">{L(GOODS[s.category].name)} · {s.incoterm} · {tx("Invoice", "الفاتورة")} <span className="ltr font-mono">{s.refs.invoice}</span>{(s.refs.bl || s.refs.awb || s.refs.cmr) && <> · <span className="ltr font-mono">{s.refs.bl ?? s.refs.awb ?? s.refs.cmr}</span></>}</div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-5"><StageSteps s={s} /></div>
      <Card className="mt-5 px-5 py-4"><Parties s={s} st={me.st} /></Card>
    </div>
  );
}

export function DocumentsCard({ s, me, onView }: { s: Shipment; me: Me; onView: (id: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const docs = s.docs.map((id) => me.st.docs[id]).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Card>
      <CardHeader eyebrow={tx("Documents", "المستندات")} title={tx(`${docs.length} in the file`, `${docs.length} في الملف`)} sub={tx("Every version is kept; nothing sent can be changed.", "تُحفظ كل الإصدارات؛ لا يمكن تعديل ما أُرسل.")} />
      <ul className="divide-y divide-line">
        {docs.map((d) => (
          <li key={d.id}>
            <button onClick={() => onView(d.id)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[10px] font-semibold text-sea-600 shadow-[0_4px_14px_-8px_rgb(6_18_42/0.4)]">{ABBR[d.type] ?? d.type.slice(0, 3)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                <span className="block truncate text-[11.5px] text-muted"><OrgLine org={me.st.orgs[d.submittedBy]} /> · {fmtDate(d.at, lang)}</span>
              </span>
              <Eye className="size-4 text-faint" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function CustomsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const post = POSTS[s.post];
  const canShare = me.org.id === s.importer || (me.ws === "broker" && me.st.mandates.some((m) => m.importer === s.importer && m.broker === me.org.id && m.shareWithCustoms && m.state === "active"));
  const views = s.customs.views.length;
  return (
    <Card>
      <CardHeader eyebrow={tx("Kuwait Customs", "الجمارك الكويتية")} title={s.customs.shared ? tx("Shared with customs", "مشارك مع الجمارك") : tx("Not shared", "غير مشارك")}
        sub={post.pilot ? tx(`${L(post.name)} is on the pre-arrival pilot lane`, `${L(post.name)} ضمن مسار التجربة قبل الوصول`) : L(post.name)}
        action={s.customs.shared ? <ShieldCheck className="size-5 text-sea-500" /> : <ShieldOff className="size-5 text-faint" />} />
      <div className="space-y-2.5 px-5 py-4 text-[12.5px]">
        {s.customs.reviewed ? (
          <div className="flex items-start gap-2 rounded-xl bg-ok-soft px-3 py-2 text-ok"><Check className="mt-0.5 size-4 shrink-0" /><span>{tx("Reviewed before arrival by", "رُوجع قبل الوصول من")} {L(me.st.people[s.customs.reviewed.by]?.name ?? { en: "", ar: "" })} · {fmtDate(s.customs.reviewed.at, lang)}{post.pilot && <>. {tx("Prioritised in MicroClear (green line).", "أولوية في المايكروكلير (المسار الأخضر).")}</>}</span></div>
        ) : s.customs.shared ? (
          <p className="text-muted">{tx("The post can see this file before arrival. Customs decides in MicroClear; Sila only shows the documents.", "يرى المركز الملف قبل الوصول. القرار للجمارك في المايكروكلير؛ صلة تعرض المستندات فقط.")}</p>
        ) : (
          <p className="text-muted">{tx("Share it so the post can review it before arrival (with the importer's consent).", "شاركه ليراجعه المركز قبل الوصول (بموافقة المستورد).")}</p>
        )}
        {s.customs.shared && <div className="text-muted">{tx("Viewed by customs", "اطّلاع الجمارك")}: {views ? tx(`${views} time${views > 1 ? "s" : ""}, last ${rel(s.customs.views[views - 1].at, lang)}`, `${views} مرات، آخرها ${rel(s.customs.views[views - 1].at, lang)}`) : tx("not yet", "ليس بعد")}</div>}
        {s.customs.questions.length > 0 && <div className="text-muted">{tx("Questions", "الأسئلة")}: {s.customs.questions.filter((q) => q.state === "open").length} {tx("open", "مفتوحة")} / {s.customs.questions.length}</div>}
        {canShare && (
          <button onClick={() => setShared(me.actor, s.id, !s.customs.shared)} className={cx(s.customs.shared ? btn.ghost : btn.secondary, "mt-1 w-full")}>
            {s.customs.shared ? <><ShieldOff className="size-4" />{tx("Stop sharing", "إيقاف المشاركة")}</> : <><ShieldCheck className="size-4" />{tx("Share with Kuwait Customs", "مشاركة مع الجمارك")}</>}
          </button>
        )}
      </div>
    </Card>
  );
}

export function DeclarationCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = s.declaration;
  return (
    <Card>
      <CardHeader eyebrow={tx("Declaration", "البيان الجمركي")} title={L(DECL_STATE[d.state].label)} sub={tx("Filed by the licensed broker in MicroClear", "يقدّمه المخلّص المرخّص في المايكروكلير")}
        action={me.ws === "broker" ? <Link href={`/broker/declaration/?id=${s.id}`} className={cx(btn.secondary, "px-3 py-1.5")}><FileSignature className="size-4" />{tx("Sheet", "البيان")}</Link> : undefined} />
      <dl className="divide-y divide-line text-[12.5px]">
        {d.preparedBy && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Prepared", "أعدّه")}</dt><dd>{L(me.st.people[d.preparedBy]?.name ?? { en: "", ar: "" })}</dd></div>}
        {d.approvedBy && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Approved", "اعتمده")}</dt><dd>{L(me.st.people[d.approvedBy]?.name ?? { en: "", ar: "" })}</dd></div>}
        {d.tempNo && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Temporary no.", "الرقم المؤقت")}</dt><dd className="ltr font-mono">{d.tempNo}</dd></div>}
        {d.finalNo && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Declaration no.", "رقم البيان")}</dt><dd className="ltr font-mono">{d.finalNo}</dd></div>}
        {d.outcome && <div className="px-5 py-2.5 text-muted">{L(d.outcome)}</div>}
        {d.releasedAt && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Released", "الإفراج")}</dt><dd>{fmtDate(d.releasedAt, lang)}</dd></div>}
        {d.state === "filed" && me.org.id === s.importer && <div className="bg-warn-soft px-5 py-2.5 text-warn">{tx("Approve the duty payment request on KGAC eServices.", "اعتمد طلب دفع الرسوم في الخدمات الإلكترونية للجمارك.")}</div>}
        {d.state === "not_ready" && <div className="px-5 py-3 text-muted">{tx("Starts when every checklist item is checked.", "يبدأ عند التحقق من جميع بنود القائمة.")}</div>}
      </dl>
    </Card>
  );
}

export function RequestsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [copied, setCopied] = useState("");
  const reqs = me.st.requests.filter((r) => r.shipment === s.id && r.state === "open" && (r.from === me.org.id || me.ws === "broker" || me.org.id === s.importer));
  if (!reqs.length) return null;
  return (
    <Card>
      <CardHeader eyebrow={tx("Requests", "الطلبات")} title={tx(`${reqs.length} waiting`, `${reqs.length} بانتظار الرد`)} sub={tx("Parties not yet on Sila get a secure link to submit inside Sila.", "الأطراف غير المسجلة تحصل على رابط آمن للتقديم داخل صلة.")} />
      <ul className="divide-y divide-line">
        {reqs.map((r) => (
          <li key={r.id} className="space-y-1.5 px-5 py-3 text-[12.5px]">
            <div className="flex items-center justify-between gap-2"><OrgLine org={me.st.orgs[r.to]} className="font-medium" /><span className="text-faint">{rel(r.at, lang)}</span></div>
            <div className="text-muted">{r.keys.map((k) => L(DOC[k as keyof typeof DOC]?.short ?? { en: k, ar: k })).join(" · ")}</div>
            {r.via === "link" && (
              <button onClick={() => { const url = `${location.origin}/request/?t=${r.token}`; navigator.clipboard?.writeText(url).catch(() => {}); setCopied(r.id); setTimeout(() => setCopied(""), 1500); }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[11.5px] text-muted hover:border-line-strong hover:text-fg">
                {copied === r.id ? <Check className="size-3.5 text-ok" /> : <Link2 className="size-3.5" />}{tx("Request link (sent by e-mail)", "رابط الطلب (أُرسل بالبريد)")}<Copy className="size-3 opacity-60" />
              </button>
            )}
            {r.via === "link" && <Link href={`/request/?t=${r.token}`} className="ms-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent-text">{tx("Open as the supplier", "افتح كالمورد")}<ArrowUpRight className="size-3 rtl:-scale-x-100" /></Link>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** The whole file for a trading company or a broker. */
export function FileView({ s, me, actions }: { s: Shipment; me: Me; actions?: React.ReactNode }) {
  const tx = useTx();
  const { L } = useT();
  const [submitKey, setSubmitKey] = useState<string | null>(null);
  const [viewDoc, setViewDoc] = useState<string | null>(null);
  const [returnKey, setReturnKey] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const returning = s.checklist.find((i) => i.key === returnKey);
  return (
    <>
      <FileHeader s={s} me={me} actions={actions} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <Checklist s={s} me={me} onSubmit={setSubmitKey} onView={setViewDoc} onReturn={me.ws === "broker" ? setReturnKey : undefined}
            onRemind={(owner, keys) => requestItems(me.actor, s.id, owner, keys)} />
          <Checks s={s} st={me.st} onView={setViewDoc} />
          {(me.ws === "broker" || s.customs.questions.length > 0) && <Questions s={s} me={me} />}
          <Card>
            <CardHeader eyebrow={tx("Evidence", "الأدلة")} title={tx("Timeline", "السجل الزمني")} sub={tx("Every step, hash-chained", "كل خطوة مسلسلة بالتجزئة")} />
            <div className="px-5 py-4"><LedgerTimeline events={s.events} /></div>
          </Card>
        </div>
        <div className="space-y-6">
          <DeclarationCard s={s} me={me} />
          <CustomsCard s={s} me={me} />
          <RequestsCard s={s} me={me} />
          <DocumentsCard s={s} me={me} onView={setViewDoc} />
        </div>
      </div>
      <SubmitModal key={submitKey ?? "none"} s={s} itemKey={submitKey} me={me} onClose={() => setSubmitKey(null)} />
      <DocModal docId={viewDoc} st={me.st} onClose={() => setViewDoc(null)} />
      <Modal open={!!returning} onClose={() => setReturnKey(null)} title={<>{tx("Return for correction", "إعادة للتصحيح")} · {returning ? L(DOC[returning.type].name) : ""}</>}
        footer={<>
          <button onClick={() => setReturnKey(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!reason.trim()} onClick={() => { const v = reason.trim(); returnItem(me.actor, s.id, returnKey!, { en: v, ar: v }); setReturnKey(null); setReason(""); }} className={btn.danger}>{tx("Send back", "إعادة")}</button>
        </>}>
        <p className="mb-3 text-[12.5px] text-muted">{tx("The owner sees your reason on their checklist and resubmits a corrected version.", "يرى صاحب البند السبب في قائمته ويعيد تقديم نسخة مصححة.")}</p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className={field} placeholder={tx("What needs correcting", "ما المطلوب تصحيحه")} />
      </Modal>
    </>
  );
}

export { Badge };
