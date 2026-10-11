"use client";
import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useNow, useTx } from "@/components/sila/bits";
import { Diligence } from "@/components/sila/diligence";
import { CheckMark, Matches, Monitoring as Screened, OpenAlerts } from "@/components/sila/kyb";
import { Badge, btn, Card, CardHeader, cx, Empty, field, Modal, PageHeader, Stat, Tabs } from "@/components/ui";
import { fmtDate, fmtTime } from "@/lib/format";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { COUNTRY } from "@/lib/sila/catalog";
import { checked as ddChecked, DD_NAME, findingOf, openFindings, riskOf, RULES } from "@/lib/sila/diligence";
import { ALERT_KIND, alertsOf, KYB_KEYS, KYB_NAME, KYB_STATUS, kybStatus, kybTone, lastScreening, SANCTION_LIST, usListsOf, usListsOnly } from "@/lib/sila/kyb";
import { useMe } from "@/lib/sila/me";
import { PENDING } from "@/lib/sila/connections";
import { OpenFile } from "@/components/live/file";
import { DocModal } from "@/components/sila/paper";
import { decideAlert, reviewFinding } from "@/lib/sila/store";
import type { DdKey, SanctionList } from "@/lib/sila/types";
import { arN } from "@/lib/i18n";

/**
 * Every party Sila deals with, watched all the time (docs/adr/0021): what monitoring and due diligence found (a possible
 * sanctions match, a possible politically exposed person), for a reviewer to decide; and each party's risk, its checks
 * and, for a foreign company, the three checks made from its papers.
 */
export default function MonitoringPage() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [tab, setTab] = useState<"alerts" | "companies" | "lists" | "system">("alerts");
  const [decide, setDecide] = useState<{ org: string; alert: string; clear: boolean } | null>(null);
  const [review, setReview] = useState<{ org: string; key: DdKey; relevant: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  // every party Sila checks, the riskiest first
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const orgs = Object.values(st.orgs).filter((o) => !o.removed && ddChecked(o)).sort((a, b) => rank[riskOf(a)!.risk] - rank[riskOf(b)!.risk] || L(a.short).localeCompare(L(b.short)));
  // due diligence's findings waiting for a reviewer
  const findings = orgs.flatMap((o) => openFindings(o).map((c) => ({ o, c })));
  // what monitoring found on any company: on a foreign company's checks, or (sanctions screening) on the company itself
  const alerts = Object.values(st.orgs).filter((o) => !o.removed).flatMap((o) => alertsOf(o).map((a) => ({ o, a }))).sort((x, y) => Number(y.a.state === "open") - Number(x.a.state === "open") || y.a.at.localeCompare(x.a.at));
  // the last screening: when the server last checked the lists (the real product), or this morning's run (the demo)
  const checked = st.screening ? st.screening.lists.map((l) => l.checked ?? "").sort().pop() || undefined : lastScreening(now);
  const open = alerts.filter((x) => x.a.state === "open").length + findings.length;
  const target = decide ? alerts.find((x) => x.a.id === decide.alert) : undefined;
  // confirming a match on a US export-control list records it; it suspends nothing
  const listing = !!decide && !decide.clear && !!target && usListsOnly(target.a);
  const reviewOrg = review ? st.orgs[review.org] : undefined;
  const close = () => { setDecide(null); setReview(null); setNote(""); };
  const save = () => { if (review) reviewFinding(me.actor, review.org, review.key, review.relevant, note.trim()); else if (decide) decideAlert(me.actor, decide.org, decide.alert, decide.clear, note.trim()); close(); };
  return (
    <>
      <PageHeader title={tx("Monitoring", "المراقبة")} sub={tx("Every party: screened every day, checked when it comes into play and every month.", "كل طرف: فحص يومي، وتحقق عند دخوله وكل شهر.")} />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat label={tx("Parties checked", "الأطراف المفحوصة")} value={orgs.length} hint={tx(`${orgs.filter((o) => riskOf(o)!.risk === "high").length} high risk`, `${orgs.filter((o) => riskOf(o)!.risk === "high").length} عالية المخاطر`)} />
        <Stat label={tx("Open alerts", "تنبيهات مفتوحة")} value={open} hint={tx("to clear or confirm", "للإغلاق أو التأكيد")} tone={open ? "warn" : "ok"} />
        <Stat label={tx("Last screening", "آخر فحص")} value={checked ? fmtTime(checked, lang) : "–"} hint={checked ? fmtDate(checked, lang) : tx("Not yet", "لم يتم بعد")} />
      </div>
      <div className="mb-4"><Tabs value={tab} onChange={setTab} label={tx("Monitoring", "المراقبة")} items={[{ value: "alerts", label: tx("Alerts", "التنبيهات"), count: open }, { value: "companies", label: tx("Parties", "الأطراف"), count: orgs.length }, ...(LIVE ? [{ value: "lists" as const, label: tx("Sanctions lists", "قوائم العقوبات") }, { value: "system" as const, label: tx("Automation", "الأتمتة") }] : [])]} /></div>

      {tab === "lists" && <Lists />}
      {tab === "system" && <System />}

      {tab === "alerts" && (
        <Card>
          {alerts.length === 0 && findings.length === 0 ? <Empty icon="verify" title={tx("Nothing found", "لم يُعثر على شيء")} /> : (
            <ul className="divide-y divide-line">
              {findings.map(({ o, c }) => (
                <li key={`${o.id}:${c.key}`} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" />
                  {(() => {
                    const f = findingOf(c, o);
                    return (
                      <div className="min-w-0 flex-1 basis-72">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted"><span className="text-[13px] font-semibold text-fg"><OrgLine org={o} /></span><span>· {fmtDate(c.at, lang, true)}</span></div>
                        <p className="mt-1 text-[13px] font-medium">{L(f.title)}</p>
                        <ul className="mt-0.5 space-y-0.5 text-[12.5px]">{f.lines.map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                        {c.key !== "papers" && c.items?.length ? <ul className="mt-1 space-y-0.5 text-[12px]">{c.items.slice(0, 5).map((i) => <li key={i.label}>{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline">{i.label}</a> : i.label}{i.detail && <span className="text-muted"> · {i.detail}</span>}</li>)}</ul> : null}
                        {f.means && <p className="mt-1 text-[12px] text-muted">{L(f.means)}</p>}
                      </div>
                    );
                  })()}
                  <div className="flex gap-2">
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: false }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Not a concern", "لا يُعدّ خطراً")}</button>
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: true }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{tx("Count as a risk", "احتسبه خطراً")}</button>
                  </div>
                </li>
              ))}
              {alerts.map(({ o, a }) => (
                <li key={a.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  {a.state === "open" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" /> : <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />}
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted"><span className="text-[13px] font-semibold text-fg"><OrgLine org={o} /></span><span>· {L(ALERT_KIND[a.kind])} · {fmtDate(a.at, lang, true)}</span></div>
                    <p className="mt-1 text-[13px]">{L(a.text)}</p>
                    <Matches a={a} />
                    {a.decided && <p className="mt-1 text-[12px] text-muted">{a.state === "cleared" ? tx("Cleared", "أُغلق") : tx("Confirmed; company suspended", "أُكّد، وعُلّقت الشركة")} · {L(st.people[a.decided.by]?.name ?? { en: "", ar: "" })} · {fmtDate(a.decided.at, lang)}{a.decided.note ? ` · ${a.decided.note}` : ""}</p>}
                  </div>
                  {a.state === "open" && (
                    <div className="flex gap-2">
                      <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: true }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Clear", "إغلاق")}</button>
                      {usListsOnly(a)
                        ? <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: false }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Confirm the listing", "تأكيد الإدراج")}</button>
                        : <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: false }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{tx("Suspend company", "تعليق الشركة")}</button>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "companies" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {orgs.map((o) => {
            const status = kybStatus(o);
            return (
              <Card key={o.id}>
                <CardHeader title={<OrgLine org={o} />} sub={`${L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}${o.kyb?.since ? ` · ${tx("verified since", "موثّقة منذ")} ${fmtDate(o.kyb.since, lang)}` : ""}`} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
                {/* why Sila's reviewer rejected it, and what it was asked for */}
                {o.kyb?.refused ? (
                  <div className="border-b border-line bg-bad-soft/60 px-5 py-3 text-[12.5px] text-bad">
                    <div className="font-medium">{tx(`Rejected, ${fmtDate(o.kyb.refused.at, "en")}`, `رُفضت، ${fmtDate(o.kyb.refused.at, "ar")}`)}</div>
                    <ul className="mt-1 list-disc ps-5">{o.kyb.refused.reasons.map((r, i) => <li key={i}>{L(r)}</li>)}</ul>
                  </div>
                ) : o.kyb?.asked && !o.kyb.given && status !== "verified" ? (
                  <div className={cx("border-b border-line px-5 py-2.5 text-[12.5px]", o.kyb.asked.lapsed ? "text-bad" : "text-muted")}>{o.kyb.asked.lapsed
                    ? tx(`Gave nothing to verify it: asked on ${fmtDate(o.kyb.asked.at, "en")}, due ${fmtDate(o.kyb.asked.due, "en")}`, `لم تقدّم ما يوثّقها: طُلب منها في ${fmtDate(o.kyb.asked.at, "ar")}، والموعد ${fmtDate(o.kyb.asked.due, "ar")}`)
                    : tx(`Asked for its registry extract, signatory and account on ${fmtDate(o.kyb.asked.at, "en")}; due ${fmtDate(o.kyb.asked.due, "en")}`, `طُلب منها مستخرج السجل والمفوض والحساب في ${fmtDate(o.kyb.asked.at, "ar")}؛ قبل ${fmtDate(o.kyb.asked.due, "ar")}`)}</div>
                ) : null}
                {o.kyb?.given?.extract && me.st.docs[o.kyb.given.extract] && (
                  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5 text-[12.5px]">
                    <span className="text-muted">{tx(`Gave its registry extract on ${fmtDate(o.kyb.given.at, "en")}`, `قدّمت مستخرج سجلها في ${fmtDate(o.kyb.given.at, "ar")}`)}</span>
                    {LIVE && me.st.docs[o.kyb.given.extract].file?.sha256 ? <OpenFile sha256={me.st.docs[o.kyb.given.extract].file!.sha256!} label={tx("Open", "فتح")} /> : <button onClick={() => setView(o.kyb!.given!.extract!)} className={cx(btn.secondary, "px-2.5 py-1 text-[12px]")}>{tx("Open", "فتح")}</button>}
                  </div>
                )}
                <OpenAlerts o={o} />
                <Diligence o={o} onReview={(key, relevant) => { setNote(""); setReview({ org: o.id, key, relevant }); }} />
                {o.kyb && <ul className="divide-y divide-line border-t border-line py-1.5">
                  {KYB_KEYS.map((k) => {
                    const c = o.kyb!.checks[k];
                    return (
                      <li key={k} className="flex items-start gap-3 px-5 py-2.5">
                        <CheckMark c={c} className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] font-medium">{L(KYB_NAME[k])}{c.at && <span className="text-[12px] font-normal text-faint">{fmtDate(c.at, lang)}</span>}</div>
                          <div className="text-[12px] text-muted">{L(c.source)}{c.ref && <span className="ltr font-mono text-faint"> · {c.ref}</span>}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>}
                <Screened o={o} className="border-t border-line px-5 py-3" />
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!decide || !!review} onClose={close}
        title={review ? tx(`${DD_NAME[review.key].en}: ${reviewOrg ? reviewOrg.short.en : ""}`, `${DD_NAME[review.key].ar}: ${reviewOrg ? reviewOrg.short.ar : ""}`) : decide?.clear ? tx(`Clear the alert: ${target ? target.o.short.en : ""}`, `إغلاق التنبيه: ${target ? target.o.short.ar : ""}`) : listing ? tx(`Confirm the listing: ${target!.o.short.en}`, `تأكيد الإدراج: ${target!.o.short.ar}`) : tx(`Suspend ${target ? target.o.short.en : "the company"}`, `تعليق ${target ? target.o.short.ar : "الشركة"}`)}
        footer={<><button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!note.trim()} onClick={save} className={decide && !decide.clear && !listing ? btn.danger : btn.primary}>{decide ? (decide.clear ? tx("Clear the alert", "إغلاق التنبيه") : listing ? tx("Confirm", "تأكيد") : tx("Suspend", "تعليق")) : tx("Save", "حفظ")}</button></>}>
        <p className="mb-3 text-[12.5px] text-muted">{review ? (review.relevant ? tx("Counted as a risk: it raises the party's risk, and enhanced diligence applies.", "يُحتسب خطراً: يرفع مخاطر الطرف، وتنطبق العناية المعزّزة.") : tx("Not a concern: it no longer counts in the party's risk while the finding stays the same.", "لا يُعدّ خطراً: لا يُحتسب في مخاطر الطرف ما دامت النتيجة نفسها.")) : decide?.clear ? tx("Not the listed party: the hold lifts, and the files it is on show it.", "ليست الجهة المدرجة: يُرفع الإيقاف، وتظهر ذلك ملفاتها.")
          : listing ? tx(`The same company, on ${usListsOf(target!.a).en}. It stays on its record and raises its risk; nothing is suspended, as US export controls don't bar importing into Kuwait. Its buyers are told on each file.`, `الشركة نفسها، مدرجة في ${usListsOf(target!.a).ar}. يبقى ذلك في سجلها ويرفع مخاطرها، ولا يُعلَّق شيء إذ لا تمنع ضوابط التصدير الأمريكية الاستيراد إلى الكويت. ويُبلَّغ مشتروها في كل ملف.`)
          : tx("Its people can't act on Sila, and every file it is on shows the suspension.", "لا يستطيع أفرادها العمل في صلة، وتظهر التعليق كل ملفاتها.")}</p>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} aria-label={tx("Note", "ملاحظة")} className={field}
          placeholder={review ? tx("e.g. A different person: date of birth and civil ID don't match", "مثال: شخص آخر: تاريخ الميلاد والرقم المدني لا يتطابقان") : decide?.clear ? tx("e.g. A different company: registration, address and directors don't match", "مثال: شركة أخرى: التسجيل والعنوان والمديرون لا يتطابقون") : listing ? tx("e.g. Same name, address and registration number as the listed entry", "مثال: الاسم والعنوان ورقم التسجيل نفسها في القيد المدرج") : tx("Reason the company and its buyers will see", "السبب الذي ستراه الشركة ومشتروها")} />
      </Modal>
      <DocModal docId={view} st={me.st} onClose={() => setView(null)} />
    </>
  );
}

type ListsStatus = { on: boolean; screened: number; matched: number; hits: number;
  lists: { id: SanctionList; published: string; entries: number; fetched_at: string | null; checked_at: string | null; error: string | null }[] };

/** The sanctions lists as Sila last fetched them, when each was published and checked, and screening again now. */
function Lists() {
  const { L, lang } = useT();
  const tx = useTx();
  const [s, setS] = useState<ListsStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => { api<ListsStatus>("GET", "/api/screening").then(setS).catch((e: Error) => setProblem(e.message)); }, []);
  const run = () => { setBusy(true); setProblem(""); api<ListsStatus>("POST", "/api/screening/run", {}).then(setS).catch((e: Error) => setProblem(e.message)).finally(() => setBusy(false)); };
  return (
    <Card>
      <CardHeader title={tx("Sanctions lists", "قوائم العقوبات")} sub={s?.on ? tx(`${s.screened} companies and signatories screened · ${s.hits} possible matches raised`, `فُحص ${s.screened} من الشركات والمفوضين بالتوقيع · ${arN(s.hits, ["تطابق محتمل واحد", "تطابقان محتملان", "تطابقات محتملة", "تطابقاً محتملاً"])}`) : s ? tx("Screening is off", "الفحص متوقف") : undefined}
        action={s?.on ? <button onClick={run} disabled={busy} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{busy ? tx("Screening…", "جارٍ الفحص…") : tx("Screen now", "افحص الآن")}</button> : undefined} />
      {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{problem}</p>}
      {s && !s.lists.length ? <Empty icon="verify" title={tx("Not fetched yet", "لم تُجلب بعد")} /> : (
        <ul className="divide-y divide-line">
          {(s?.lists ?? []).map((l) => (
            <li key={l.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13.5px] font-semibold">{L(SANCTION_LIST[l.id])}{l.entries ? <span className="text-[12px] font-normal text-muted">{tx(`${l.entries.toLocaleString("en")} listed`, `القيود المدرجة: ${l.entries.toLocaleString("ar")}`)}</span> : null}</div>
              <div className="mt-0.5 text-[12px] text-muted">
                {l.published ? <>{tx("Published", "نُشرت")} {fmtDate(l.published, lang)}</> : tx("Never fetched", "لم تُجلب قط")}
                {l.checked_at ? <> · {tx("checked", "فُحصت")} {fmtDate(l.checked_at, lang, true)}</> : null}
              </div>
              {l.error && <p className="mt-1 text-[12px] text-bad">{tx("Last fetch failed", "فشل آخر جلب")}: <span className="ltr">{l.error}</span></p>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

type Ops = { ok: boolean; at: string; checks: { name: string; ok: boolean; detail: string }[] };

/**
 * Everything Sila does by itself, by area (the rules and regulations it checks against, what it knows of every party,
 * its reference data, its own running), each as the server sees it, what is behind first; then the sources it should be
 * fed by that it can't read yet, with what connecting each takes.
 */
function System() {
  const { L, lang } = useT();
  const tx = useTx();
  const [s, setS] = useState<Ops | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => { api<Ops>("GET", "/api/ops").then(setS).catch((e: Error) => setProblem(e.message)); }, []);
  const name = (n: string) => {
    const [kind, what] = n.split(":");
    if (kind === "sanctions" && what in SANCTION_LIST) return L(SANCTION_LIST[what as SanctionList]);
    if (kind === "regulation") return what === "review" ? tx("Regulation changes to review", "تغييرات نظامية للمراجعة") : tx("Regulation watcher", "مراقب الأنظمة");
    const known: Record<string, [string, string]> = {
      "outbox:mail": ["E-mail", "البريد الإلكتروني"], "outbox:read": ["Reading uploads", "قراءة الملفات المرفوعة"], "outbox:ebl": ["eBL transfers", "نقل البوالص الإلكترونية"], "outbox:account": ["Account e-mails", "رسائل الحسابات"],
      "ledger:batches": ["Ledger batches", "دفعات السجل"], "ledger:anchors": ["Anchoring on the chain", "التثبيت على السلسلة"],
      benchmarks: ["Valuation benchmarks (UN Comtrade)", "مراجع القيمة (كومتريد)"], "reference:tariff": ["Kuwait's tariff", "التعريفة الجمركية الكويتية"], "reference:fx": ["Exchange rates (Central Bank of Kuwait)", "أسعار الصرف (بنك الكويت المركزي)"], "reference:rules": ["Document rules", "قواعد المستندات"],
      "registry:lei": ["LEI register watch", "مراقبة سجل LEI"], diligence: ["Due diligence", "العناية الواجبة"], verification: ["Company verification", "توثيق الشركات"],
    };
    const k = known[n];
    return k ? tx(k[0], k[1]) : n;
  };
  const AREAS: { title: [string, string]; of: (n: string) => boolean }[] = [
    { title: ["Rules and regulations", "القواعد والأنظمة"], of: (n) => n.startsWith("regulation") || n === "reference:tariff" || n === "reference:rules" },
    { title: ["Know your customer and anti-money laundering", "اعرف عميلك ومكافحة غسل الأموال"], of: (n) => n.startsWith("sanctions") || n === "diligence" || n === "verification" || n.startsWith("registry") },
    { title: ["Reference data", "البيانات المرجعية"], of: (n) => n === "reference:fx" || n === "benchmarks" },
    { title: ["Sila's own running", "تشغيل صلة"], of: (n) => n.startsWith("outbox") || n.startsWith("ledger") },
  ];
  const all = s?.checks ?? [];
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={tx("What Sila does by itself", "ما تقوم به صلة وحدها")} sub={s ? (s.ok ? tx("Everything is keeping up", "كل شيء يسير في موعده") : tx("Something is behind", "هناك ما تأخّر")) + ` · ${fmtDate(s.at, lang, true)}` : undefined} />
        {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{problem}</p>}
        {AREAS.map((a) => {
          const checks = all.filter((c) => a.of(c.name)).sort((x, y) => Number(x.ok) - Number(y.ok));
          if (!checks.length) return null;
          return (
            <div key={a.title[0]} className="border-b border-line last:border-b-0">
              <h3 className="bg-surface-2 px-5 py-2 text-[12.5px] font-semibold text-muted">{tx(a.title[0], a.title[1])}</h3>
              <ul className="divide-y divide-line">
                {checks.map((c) => (
                  <li key={c.name} className="flex items-start gap-3 px-5 py-3">
                    {c.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" />}
                    <div className="min-w-0"><div className="text-[13.5px] font-semibold">{name(c.name)}</div><div className="ltr text-start text-[12px] text-muted">{c.detail}</div></div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Card>
      <Card>
        <CardHeader title={tx("The rules the checks apply", "القواعد التي تطبّقها الفحوص")} sub={tx("Fixed rules on what each party gives and what the sources say. They weigh what they find; Sila's reviewer decides every application.", "قواعد ثابتة على ما يقدّمه كل طرف وما تقوله المصادر. تزن ما تجده، ويبتّ مراجع صلة في كل طلب.")} />
        {([["High: can't be right as given", "عالية: لا يصح كما قُدّم", RULES.refuse], ["Passes a check", "تجتاز فحصاً", RULES.confirm], ["Medium: needs a look", "متوسطة: تحتاج نظرة", RULES.review]] as const).map(([en, ar, list]) => (
          <div key={en} className="border-b border-line last:border-b-0">
            <h3 className="bg-surface-2 px-5 py-2 text-[12.5px] font-semibold text-muted">{tx(en, ar)}</h3>
            <ul className="divide-y divide-line">{list.map((r) => <li key={r.en} className="px-5 py-2.5 text-[13px]">{L(r)}</li>)}</ul>
          </div>
        ))}
      </Card>
      <Card>
        <CardHeader title={tx("Not connected yet", "لم يُربط بعد")} count={PENDING.length} sub={tx("The sources Sila should be fed by, and what connecting each takes.", "المصادر التي ينبغي أن تغذّي صلة، وما يتطلبه ربط كل منها.")} />
        <ul className="divide-y divide-line">
          {PENDING.map((p) => (
            <li key={p.name.en} className="px-5 py-3">
              <div className="text-[13.5px] font-semibold">{L(p.name)}</div>
              <div className="text-[12.5px] text-muted">{L(p.gives)}</div>
              <div className="mt-0.5 text-[12px] text-faint">{tx("Needs", "يتطلب")}: {L(p.needs)}</div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
