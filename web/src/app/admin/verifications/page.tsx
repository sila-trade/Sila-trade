"use client";
import { useState } from "react";
import { CircleAlert, CircleCheck, CircleDashed, CircleX, Eye } from "lucide-react";
import { Badge, btn, Card, CardHeader, cx, Empty, field, label, Modal, More, PageHeader, Tabs } from "@/components/ui";
import { OrgLine, useTx } from "@/components/sila/bits";
import { Matches } from "@/components/sila/kyb";
import { fmtDate } from "@/lib/format";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { Paged } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { checkByHand, decideVerification } from "@/lib/sila/store";
import { LIVE } from "@/lib/mode";
import { OpenFile } from "@/components/live/file";
import { DocModal } from "@/components/sila/paper";
import { useT } from "@/components/i18n-provider";
import { handChecks, highOn, ORDER, reviewed, reviewOf, reviewSummary, sameNameOn, supplierApplication, type ReviewCheck } from "@/lib/sila/review";
import { applicationComplete } from "@/lib/sila/policy";
import { papersFor } from "@/lib/sila/catalog";
import type { State, Verification } from "@/lib/sila/types";
import { owns } from "@/lib/i18n";

/**
 * Company and broker verification (KYB), decided by Sila's reviewer. An application comes here once it is complete (a
 * Kuwaiti company's papers all given, a supplier's checklist), with Sila's checks on it: what weighs high first, then
 * medium, what is still coming in, and what passed on demand. A verified company is what makes a document trustworthy.
 */
export default function Verifications() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const [q, setQ] = useState("");
  const [decide, setDecide] = useState<{ id: string; approve: boolean } | null>(null);
  const [note, setNote] = useState("");
  // a foreign supplier: whether it makes the goods or only trades them (a duty-free GCC origin needs a producer)
  const [activity, setActivity] = useState<"" | "maker" | "trader">("");
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  // an application Sila's checks run on is the reviewer's once it is complete (a Kuwaiti company's papers all given, a
  // supplier's checklist); a person's licence and a sign-up are at once
  const checkedApp = (v: Verification) => reviewed(st, v) || supplierApplication(st, v);
  const complete = (v: Verification) => applicationComplete(st, v);
  const missing = (org: string) => { const o = st.orgs[org]; return o ? papersFor(o).filter((t) => { const p = st.papers.find((x) => x.org === org && x.type === t); return !p || !st.docs[p.doc]?.file; }) : []; };
  // (complete or not is the same for every company: one still giving its papers can't be verified yet)
  const queued = (v: Verification) => v.state === "pending_review" && complete(v);
  const registering = st.verifications.filter((v) => v.state === "pending_review" && !complete(v));
  // (an application found by its company's name in either language, its e-mail or an identifier, or the person checked)
  const named = (v: Verification) => { const o = st.orgs[v.org], p = v.person ? st.people[v.person] : undefined; return found(q, o?.name.en, o?.name.ar, o?.short.en, o?.short.ar, o?.email, ...Object.values(o?.ids ?? {}), p?.name.en, p?.name.ar, p?.email); };
  const list = st.verifications.filter((v) => (tab === "pending" ? queued(v) : v.state !== "pending_review") && named(v));
  const target = decide ? st.verifications.find((v) => v.id === decide.id) : undefined;
  // verifying what weighs high takes the reviewer's reason, on the record
  const high = target && decide?.approve ? highOn(st, target) : 0;
  const supplier = !!target && decide?.approve && !!st.orgs[target.org]?.kyb && st.orgs[target.org].profile !== "forwarder";
  const open = (id: string, approve: boolean) => { setNote(""); setActivity(st.orgs[st.verifications.find((v) => v.id === id)?.org ?? ""]?.activity ?? ""); setDecide({ id, approve }); };
  return (
    <>
      <PageHeader title={tx("Company verification", "توثيق الشركات")}
        sub={tx("Each application comes here once it is complete, with Sila's checks on it. You decide every one.", "يصل كل طلب إلى هنا عند اكتماله، ومعه نتائج فحوص صلة. وتبتّون في كل طلب.")} />
      <div className="mb-4 space-y-3">
        <SearchBox value={q} onChange={setQ} placeholder={tx("Search by company, person, e-mail or identifier", "ابحثوا بالشركة أو الشخص أو البريد الإلكتروني أو المعرّف")} />
        <Tabs value={tab} onChange={setTab} items={[{ value: "pending", label: tx("To review", "للمراجعة"), count: st.verifications.filter(queued).length }, { value: "done", label: tx("Decided", "تم البت"), count: st.verifications.filter((v) => v.state !== "pending_review").length }]} /></div>
      {tab === "pending" && registering.length > 0 && (
        <div className="mb-4 text-[12.5px] text-muted">
          <More show={tx(`${registering.length} still completing ${registering.length === 1 ? "its application" : "their applications"}`, `${registering.length} ${registering.length === 1 ? "شركة تستكمل طلبها" : "شركات تستكمل طلباتها"}`)} hide={tx("Hide", "إخفاء")}>
            <ul className="mb-2 space-y-1">{registering.map((v) => {
              const o = st.orgs[v.org], left = missing(v.org);
              return <li key={v.id} className="flex flex-wrap items-baseline gap-x-2"><OrgLine org={o} className="font-medium text-fg" /><span>{o?.kyb ? tx("hasn't given its checklist yet", "لم تقدّم قائمتها بعد") : tx(`${left.length} ${left.length === 1 ? "paper" : "papers"} still to upload`, `${left.length} ${left.length === 1 ? "ورقة" : "أوراق"} لم تُرفع بعد`)} · {fmtDate(v.at, lang)}</span></li>;
            })}</ul>
          </More>
        </div>
      )}
      {list.length === 0 ? <Card><Empty icon="verify" title={q.trim() ? tx("Nothing found", "لم يُعثر على شيء") : tab === "pending" ? tx("Nothing to review", "لا شيء للمراجعة") : tx("Nothing decided yet", "لم يُبتّ في شيء بعد")} /></Card> : (
        <Paged items={list} resetOn={`${tab}|${q}`} fewest={2} className="grid grid-cols-1 gap-5 lg:grid-cols-2">{(shown) => shown.map((v) => {
            const o = st.orgs[v.org];
            const inviter = st.requests.find((r) => r.to === v.org);
            return (
              <div key={v.id} data-row className="grid"><Card>
                <CardHeader title={<OrgLine org={o} />} sub={[v.person && tx(`${owns(L(st.people[v.person]?.name ?? { en: "", ar: "" }))} broker licence`, `رخصة ${L(st.people[v.person]?.name ?? { en: "", ar: "" })} للتخليص الجمركي`), v.id, fmtDate(v.at, lang),
                  o.kind === "broker" ? tx("Customs brokerage", "مكتب تخليص") : o.profile ? L(PROFILE[o.profile]) : o.kind === "carrier" ? (o.carrier?.provider === "SMDG" ? tx("Shipping line", "خط ملاحي") : tx("Carrier or agent", "ناقل أو وكيل")) : o.kind === "bank" ? tx("Bank", "بنك") : "",
                  L(COUNTRY[o.country] ?? { en: o.country, ar: o.country }), o.email].filter(Boolean).join(" · ")} action={v.state !== "pending_review" && <Badge tone={v.state === "verified" ? "ok" : "bad"}>{v.state === "verified" ? tx("Verified", "موثّقة") : tx("Rejected", "مرفوضة")}</Badge>} />
                {checkedApp(v) ? <Review st={st} checks={reviewOf(st, v)} done={v.state !== "pending_review"} running={LIVE && !!v.ready && !v.checked && v.state === "pending_review"} kw={reviewed(st, v)} onView={setView} onCheck={v.state === "pending_review" ? (key) => checkByHand(me.actor, v.id, key) : undefined} /> : <ul className="divide-y divide-line">
                  {/* another company on Sila by the same name: the same one twice, or one passing as another */}
                  {!v.person && sameNameOn(st, o) && <li className="flex items-start gap-3 px-5 py-3"><CircleX className="mt-0.5 size-4 shrink-0 text-bad" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium">{tx("Not on Sila already", "غير مسجّلة في صلة من قبل")}<Badge tone="bad">{tx("High", "عالية")}</Badge></div><div className="text-[12px] text-muted">{tx(`${sameNameOn(st, o)!.name.en} is on Sila already: the same company twice, or one passing as another`, `${sameNameOn(st, o)!.name.ar} في صلة من قبل: الشركة نفسها مرتين، أو شركة تنتحل صفة أخرى`)}</div></div></li>}
                  {v.evidence.map((e, i) => {
                    // a paper Sila can't check with its issuer: the reviewer does, and says so here
                    const hand = e.ok === null && !!e.doc, done = hand ? v.handChecked?.[e.label.en] : undefined;
                    return (
                      <li key={i} className="flex items-start gap-3 px-5 py-3">
                        {e.ok === true || done ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : e.ok === false ? <CircleX className="mt-0.5 size-4 shrink-0 text-bad" /> : hand ? <Eye className="mt-0.5 size-4 shrink-0 text-info" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" />}
                        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium">{L(e.label)}{hand && !done && <Badge tone="info">{tx("Check with the issuer", "تحقّقوا لدى المصدر")}</Badge>}</div>
                          <div className="text-[12px] text-muted">{done ? tx(`Checked with its issuer by ${st.people[done.by]?.name.en ?? "Sila's reviewer"}, ${fmtDate(done.at, "en")}`, `تحقّق منه ${st.people[done.by]?.name.ar ?? "مراجع صلة"} لدى الجهة المصدرة، ${fmtDate(done.at, "ar")}`) : L(e.note)}</div></div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-2">
                          {e.doc && st.docs[e.doc] && (LIVE && st.docs[e.doc].file?.sha256
                            ? <OpenFile sha256={st.docs[e.doc].file!.sha256!} label={tx("Open", "فتح")} />
                            : <button onClick={() => setView(e.doc!)} className={btn.secondary}>{tx("Open", "فتح")}</button>)}
                          {hand && !done && v.state === "pending_review" && <button onClick={() => checkByHand(me.actor, v.id, e.label.en)} className={btn.secondary}>{tx("Checked with the issuer", "تم التحقق لدى المصدر")}</button>}
                        </div>
                      </li>
                    );
                  })}
                </ul>}
                {inviter && <div className="border-t border-line px-5 py-3 text-[12px] text-muted">{tx("Invited by", "دعاه")} {L(st.orgs[inviter.from]?.short ?? { en: "", ar: "" })} · <span className="ltr font-mono">{inviter.shipment}</span></div>}
                {v.state === "pending_review" ? (() => {
                  const unchecked = handChecks(st, v).filter((c) => !c.done);
                  return (
                    <div className="border-t border-line px-5 py-4">
                      {unchecked.length > 0 && <p className="mb-3 text-[12.5px] text-muted">{tx(`Check each paper with its issuer to verify: ${unchecked.map((c) => L(c.label)).join(", ")}.`, `تحقّقوا من كل ورقة لدى الجهة المصدرة للتوثيق: ${unchecked.map((c) => L(c.label)).join("، ")}.`)}</p>}
                      <div className="flex flex-wrap gap-2">
                        <button disabled={unchecked.length > 0} onClick={() => open(v.id, true)} className={btn.ok}>{v.person ? tx("Confirm", "اعتماد") : tx("Verify", "توثيق")}</button>
                        <button onClick={() => open(v.id, false)} className={btn.danger}>{tx("Reject", "رفض")}</button>
                      </div>
                    </div>
                  );
                })() : v.decidedAt && <div className="border-t border-line px-5 py-3 text-[12px] text-muted">{v.decidedBy ? L(st.people[v.decidedBy]?.name ?? { en: "", ar: "" }) : tx("Sila's automatic checks", "فحوص صلة الآلية")} · {fmtDate(v.decidedAt, lang)}{v.note ? ` · ${v.note}` : ""}</div>}
              </Card></div>
            );
          })}</Paged>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <Modal open={!!decide} onClose={() => setDecide(null)} title={target?.person ? (decide?.approve ? tx("Confirm the licence", "اعتماد الرخصة") : tx("Don't confirm the licence", "عدم اعتماد الرخصة")) : decide?.approve ? tx("Verify company", "توثيق الشركة") : tx("Reject verification", "رفض التوثيق")}
        footer={<><button onClick={() => setDecide(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={(!decide?.approve || high > 0) && !note.trim()} onClick={() => { if (decide) decideVerification(me.actor, decide.id, decide.approve, note, supplier && activity ? activity : undefined); setDecide(null); }} className={decide?.approve ? btn.primary : btn.danger}>{decide?.approve ? (target?.person ? tx("Confirm", "اعتماد") : tx("Verify", "توثيق")) : tx("Reject", "رفض")}</button></>}>
        <p className="mb-3 text-[12.5px] text-muted">{high > 0 ? tx(`${high} ${high === 1 ? "finding weighs" : "findings weigh"} high. Say why you verify it; it stays on the record with your name.`, `${high === 1 ? "نتيجة واحدة وزنها عالٍ" : `${high} نتائج وزنها عالٍ`}. اذكروا سبب التوثيق، ويبقى في السجل باسمكم.`)
          : target?.person ? (decide?.approve ? tx("They can approve declarations from now on.", "يمكنه اعتماد البيانات من الآن.") : tx("They keep working on files without approving declarations, and the company sees your reason.", "يواصل العمل على الملفات دون اعتماد البيانات، وترى الشركة السبب.")) : decide?.approve ? tx("Every document this company signs will show as coming from a verified company.", "ستظهر كل مستندات هذه الشركة صادرة عن شركة موثّقة.") : tx("The company sees your reason and can resubmit.", "ترى الشركة السبب ويمكنها إعادة التقديم.")}</p>
        {supplier && <div className="mb-3"><label htmlFor="v-activity" className={label}>{tx("Its registry extract shows it", "يُظهر مستخرج سجلها أنها")}</label>
          <select id="v-activity" value={activity} onChange={(e) => setActivity(e.target.value as typeof activity)} className={field}>
            <option value="">{tx("Not stated", "غير مذكور")}</option>
            <option value="maker">{tx("Makes the goods (a producer)", "تصنّع البضائع (منتِج)")}</option>
            <option value="trader">{tx("Trades the goods", "تتاجر بالبضائع")}</option>
          </select></div>}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} aria-label={decide?.approve ? tx("Note", "ملاحظة") : tx("Reason", "السبب")} className={field} placeholder={decide?.approve ? tx("Optional note", "ملاحظة اختيارية") : tx("Reason the company will see", "السبب الذي ستراه الشركة")} />
      </Modal>
    </>
  );
}

/**
 * Sila's checks on an application (lib/sila/review.ts): what weighs high first, then medium, what is still coming in,
 * and what passed on demand; the reviewer decides.
 */
function Review({ st, checks, done, running, kw, onView, onCheck }: { st: State; checks: ReviewCheck[]; done: boolean; running: boolean; kw: boolean; onView: (doc: string) => void; onCheck?: (key: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  const n = reviewSummary(checks);
  const open = checks.filter((c) => c.state !== "pass").sort((a, c) => ORDER(a) - ORDER(c));
  const passed = checks.filter((c) => c.state === "pass");
  const row = (c: ReviewCheck) => (
    <li key={c.key} className="flex items-start gap-3 px-5 py-3">
      {c.state === "pass" ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : c.state === "manual" ? <Eye className="mt-0.5 size-4 shrink-0 text-info" /> : c.state === "issue" ? (c.severity === "high" ? <CircleX className="mt-0.5 size-4 shrink-0 text-bad" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" />) : <CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium">{L(c.label)}{c.state === "issue" && <Badge tone={c.severity === "high" ? "bad" : "warn"}>{c.severity === "high" ? tx("High", "عالية") : tx("Medium", "متوسطة")}</Badge>}{c.state === "manual" && <Badge tone="info">{tx("Check by hand", "تحقّق يدوي")}</Badge>}</div>
        <div className="text-[12px] text-muted">{L(c.note)}</div>
        {c.matches && <Matches matches={c.matches} />}
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2">
        {c.doc && st.docs[c.doc] && (LIVE && st.docs[c.doc].file?.sha256
          ? <OpenFile sha256={st.docs[c.doc].file!.sha256!} label={tx("Open", "فتح")} />
          : <button onClick={() => onView(c.doc!)} className={btn.secondary}>{tx("Open", "فتح")}</button>)}
        {c.byHand && !c.byHand.at && onCheck && <button onClick={() => onCheck(c.key)} className={btn.secondary}>{tx("Checked with the issuer", "تم التحقق لدى المصدر")}</button>}
      </div>
    </li>
  );
  const parts = [
    n.high && tx(`${n.high} high`, `${n.high} عالية`),
    n.medium && tx(`${n.medium} medium`, `${n.medium} متوسطة`),
    n.manual && tx(`${n.manual} to check by hand`, `${n.manual} للتحقق يدوياً`),
    n.waiting && tx(`${n.waiting} still coming in`, `${n.waiting} قيد الوصول`),
    n.pass && tx(`${n.pass} passed`, `${n.pass} اجتاز`),
  ].filter(Boolean);
  return (
    <div>
      {!done && <p className={cx("border-b border-line px-5 py-2.5 text-[12.5px]", n.high ? "font-medium text-bad" : n.medium ? "font-medium text-warn" : "text-muted")}>{running ? tx("Sila's checks are running", "فحوص صلة جارية") : `${tx("Sila's checks", "فحوص صلة")}: ${parts.join(" · ")}`}</p>}
      {open.length > 0 && <ul className="divide-y divide-line">{open.map(row)}</ul>}
      {passed.length > 0 && (
        <div className="border-t border-line px-5 py-2.5 text-[12.5px]">
          <More show={tx(`${passed.length} passed`, `${passed.length} اجتاز`)} hide={tx("Hide", "إخفاء")}>
            <ul className="-mx-5 mt-2 divide-y divide-line border-t border-line">{passed.map(row)}</ul>
          </More>
        </div>
      )}
    </div>
  );
}
