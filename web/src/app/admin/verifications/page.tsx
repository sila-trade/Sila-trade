"use client";
import { useState } from "react";
import { CircleAlert, CircleCheck, CircleDashed, CircleX } from "lucide-react";
import { Badge, btn, Card, CardHeader, Empty, field, Modal, More, PageHeader, Tabs } from "@/components/ui";
import { OrgLine, useTx } from "@/components/sila/bits";
import { SignDrawer } from "@/components/sign-drawer";
import { fmtDate } from "@/lib/format";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { decideVerification } from "@/lib/sila/store";
import { LIVE } from "@/lib/mode";
import { OpenFile } from "@/components/live/file";
import { DocModal } from "@/components/sila/paper";
import { useT } from "@/components/i18n-provider";
import { reviewed, reviewOf, reviewSummary, UNREACHABLE, type ReviewCheck } from "@/lib/sila/review";
import type { State } from "@/lib/sila/types";

/** Company and broker verification (KYB), reviewed by a person. A verified company is what makes a document trustworthy. */
export default function Verifications() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const [decide, setDecide] = useState<{ id: string; approve: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [sign, setSign] = useState(false);
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  const list = st.verifications.filter((v) => (tab === "pending" ? v.state === "pending_review" : v.state !== "pending_review"));
  const target = decide ? st.verifications.find((v) => v.id === decide.id) : undefined;
  return (
    <>
      <PageHeader title={tx("Company verification", "توثيق الشركات")}
        sub={tx("Kuwaiti companies: CR, import licence and KCCI-authenticated signatory. Brokers: KGAC licence. Foreign suppliers: registry extract and signatory, vouched for by the inviting party.", "الشركات الكويتية: السجل التجاري ورخصة الاستيراد والمفوض بالتوقيع المصدّق من الغرفة. المخلّصون: رخصة الجمارك. الموردون الأجانب: مستخرج السجل والمفوض بالتوقيع، بتزكية الطرف الداعي.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[{ value: "pending", label: tx("To review", "للمراجعة"), count: st.verifications.filter((v) => v.state === "pending_review").length }, { value: "done", label: tx("Decided", "تم البت"), count: st.verifications.filter((v) => v.state !== "pending_review").length }]} /></div>
      {list.length === 0 ? <Card><Empty icon="verify" title={tx("Nothing to review", "لا شيء للمراجعة")} /></Card> : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {list.map((v) => {
            const o = st.orgs[v.org];
            const inviter = st.requests.find((r) => r.to === v.org);
            return (
              <Card key={v.id}>
                <CardHeader title={<OrgLine org={o} />} sub={`${v.person ? `${tx(`${L(st.people[v.person]?.name ?? { en: "", ar: "" })}'s broker licence`, `رخصة ${L(st.people[v.person]?.name ?? { en: "", ar: "" })}`)} · ` : ""}${v.id} · ${fmtDate(v.at, lang)} · ${o.kind === "broker" ? tx("Customs brokerage", "مكتب تخليص") : o.profile ? L(PROFILE[o.profile]) : ""} · ${L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })} · ${o.email}`} action={<Badge tone={v.state === "verified" ? "ok" : v.state === "rejected" ? "bad" : "warn"}>{v.state === "verified" ? tx("Verified", "موثّقة") : v.state === "rejected" ? tx("Rejected", "مرفوضة") : tx("To review", "للمراجعة")}</Badge>} />
                {reviewed(st, v) ? <Review st={st} checks={reviewOf(st, v)} done={v.state !== "pending_review"} onView={setView} /> : <ul className="divide-y divide-line">
                  {v.evidence.map((e, i) => (
                    <li key={i} className="flex items-start gap-3 px-5 py-3">
                      {e.ok === true ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : e.ok === false ? <CircleX className="mt-0.5 size-4 shrink-0 text-bad" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" />}
                      <div className="min-w-0 flex-1"><div className="text-[13px] font-medium">{L(e.label)}</div><div className="text-[12px] text-muted">{L(e.note)}</div></div>
                      {e.doc && st.docs[e.doc] && (LIVE && st.docs[e.doc].file?.sha256
                        ? <OpenFile sha256={st.docs[e.doc].file!.sha256!} label={tx("Open", "فتح")} />
                        : <button onClick={() => setView(e.doc!)} className={btn.secondary}>{tx("Open", "فتح")}</button>)}
                    </li>
                  ))}
                </ul>}
                {inviter && <div className="border-t border-line px-5 py-3 text-[12px] text-muted">{tx("Invited by", "دعاه")} {L(st.orgs[inviter.from]?.short ?? { en: "", ar: "" })} · <span className="ltr font-mono">{inviter.shipment}</span></div>}
                {v.state === "pending_review" ? (
                  <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
                    <button onClick={() => { setNote(""); setDecide({ id: v.id, approve: true }); }} className={btn.ok}>{v.person ? tx("Confirm", "اعتماد") : tx("Verify", "توثيق")}</button>
                    <button onClick={() => { setNote(""); setDecide({ id: v.id, approve: false }); }} className={btn.danger}>{tx("Reject", "رفض")}</button>
                  </div>
                ) : v.decidedAt && <div className="border-t border-line px-5 py-3 text-[12px] text-muted">{L(st.people[v.decidedBy ?? ""]?.name ?? { en: "", ar: "" })} · {fmtDate(v.decidedAt, lang)}{v.note ? ` · ${v.note}` : ""}</div>}
              </Card>
            );
          })}
        </div>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <Modal open={!!decide && !sign} onClose={() => setDecide(null)} title={target?.person ? (decide?.approve ? tx("Confirm the licence", "اعتماد الرخصة") : tx("Don't confirm the licence", "عدم اعتماد الرخصة")) : decide?.approve ? tx("Verify company", "توثيق الشركة") : tx("Reject verification", "رفض التوثيق")}
        footer={<><button onClick={() => setDecide(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!decide?.approve && !note.trim()} onClick={() => setSign(true)} className={decide?.approve ? btn.primary : btn.danger}>{tx("Continue to sign", "متابعة للتوقيع")}</button></>}>
        <p className="mb-3 text-[12.5px] text-muted">{target?.person ? (decide?.approve ? tx("They can approve declarations from now on.", "يمكنه اعتماد البيانات من الآن.") : tx("They keep working on files without approving declarations, and the company sees your reason.", "يواصل العمل على الملفات دون اعتماد البيانات، وترى الشركة السبب.")) : decide?.approve ? tx("Every document this company signs will show as coming from a verified company.", "ستظهر كل مستندات هذه الشركة صادرة عن شركة موثّقة.") : tx("The company sees your reason and can resubmit.", "ترى الشركة السبب ويمكنها إعادة التقديم.")}</p>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} aria-label={decide?.approve ? tx("Note", "ملاحظة") : tx("Reason", "السبب")} className={field} placeholder={decide?.approve ? tx("Optional note", "ملاحظة اختيارية") : tx("Reason the company will see", "السبب الذي ستراه الشركة")} />
      </Modal>
      <SignDrawer open={sign} onClose={() => { setSign(false); setDecide(null); }} tone={decide?.approve ? "admin" : "danger"}
        title={decide && target?.person ? `${decide.approve ? tx("Confirm", "اعتماد") : tx("Don't confirm", "عدم اعتماد")} ${L(st.people[target.person]?.name ?? { en: "", ar: "" })}` : decide ? (decide.approve ? tx(`Verify ${target ? L(st.orgs[target.org].short) : ""}`, `توثيق ${target ? L(st.orgs[target.org].short) : ""}`) : tx(`Reject ${target ? L(st.orgs[target.org].short) : ""}`, `رفض ${target ? L(st.orgs[target.org].short) : ""}`)) : ""}
        fields={target ? [{ label: tx("Company", "الشركة"), value: L(st.orgs[target.org].name) }, ...(target.person ? [{ label: tx("Person", "الشخص"), value: L(st.people[target.person]?.name ?? { en: "", ar: "" }) }] : []), { label: tx("Case", "الحالة"), value: target.id, mono: true }, { label: tx("Decision", "القرار"), value: target.person ? (decide?.approve ? tx("Confirmed", "معتمد") : tx("Not confirmed", "غير معتمد")) : decide?.approve ? tx("Verified", "موثّقة") : tx("Rejected", "مرفوضة") }, ...(note ? [{ label: tx("Note", "ملاحظة"), value: note }] : [])] : []}
        onSigned={() => decide && decideVerification(me.actor, decide.id, decide.approve, note)} />
    </>
  );
}

/**
 * Sila's own review of a Kuwaiti company's registration (lib/sila/review.ts): what failed or needs a look first, what
 * is still coming in, the passed checks on demand; the reviewer decides.
 */
function Review({ st, checks, done, onView }: { st: State; checks: ReviewCheck[]; done: boolean; onView: (doc: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  const n = reviewSummary(checks);
  const order: ReviewCheck["state"][] = ["fail", "look", "waiting"];
  const open = checks.filter((c) => c.state !== "pass").sort((a, c) => order.indexOf(a.state) - order.indexOf(c.state));
  const passed = checks.filter((c) => c.state === "pass");
  const row = (c: ReviewCheck) => (
    <li key={c.key} className="flex items-start gap-3 px-5 py-3">
      {c.state === "pass" ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : c.state === "fail" ? <CircleX className="mt-0.5 size-4 shrink-0 text-bad" /> : c.state === "look" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" />}
      <div className="min-w-0 flex-1"><div className="text-[13px] font-medium">{L(c.label)}</div><div className="text-[12px] text-muted">{L(c.note)}</div></div>
      {c.doc && st.docs[c.doc] && (LIVE && st.docs[c.doc].file?.sha256
        ? <OpenFile sha256={st.docs[c.doc].file!.sha256!} label={tx("Open", "فتح")} />
        : <button onClick={() => onView(c.doc!)} className={btn.secondary}>{tx("Open", "فتح")}</button>)}
    </li>
  );
  const parts = [
    n.fail && tx(`${n.fail} failed`, `${n.fail} لم يجتز`),
    n.look && tx(`${n.look} to look at`, `${n.look} للنظر`),
    n.waiting && tx(`${n.waiting} still coming in`, `${n.waiting} قيد الوصول`),
    n.pass && tx(`${n.pass} passed`, `${n.pass} اجتاز`),
  ].filter(Boolean);
  return (
    <div>
      {!done && <p className="border-b border-line px-5 py-2.5 text-[12.5px] text-muted">{tx("Sila's checks", "فحوص صلة")}: {parts.join(" · ")}</p>}
      {open.length > 0 && <ul className="divide-y divide-line">{open.map(row)}</ul>}
      {passed.length > 0 && (
        <div className="border-t border-line px-5 py-2.5 text-[12.5px]">
          <More show={tx(`${passed.length} passed`, `${passed.length} اجتاز`)} hide={tx("Hide", "إخفاء")}>
            <ul className="-mx-5 mt-2 divide-y divide-line border-t border-line">{passed.map(row)}</ul>
          </More>
        </div>
      )}
      <p className="border-t border-line px-5 py-2.5 text-[12px] text-faint">{L(UNREACHABLE)}</p>
    </div>
  );
}
