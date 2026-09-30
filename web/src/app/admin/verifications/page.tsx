"use client";
import { useRef, useState } from "react";
import { BadgeCheck, CircleCheck, Clock3, FileText, Info, ShieldX, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { FILING_STATUS, type Tone } from "@/lib/labels";
import { fakeHash, type Verification } from "@/lib/mock";
import { decideVerification, useStore, type State } from "@/lib/store";
import { fmtDate, short } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { SignDrawer } from "@/components/sign-drawer";
import { Timeline, type TimelineItem } from "@/components/timeline";
import { Badge, Card, CardHeader, Empty, Flag, PageHeader, Stat, Tabs, btn, cx, field, label } from "@/components/ui";

type TabV = "pending" | "queued" | "decided";
const inTab = (v: Verification, tab: TabV) =>
  tab === "pending" ? v.state === "pending_review" : tab === "queued" ? v.state === "queued" : v.state === "approved" || v.state === "rejected";

const VSTATE: Record<Verification["state"], { label: Bi; tone: Tone }> = {
  pending_review: { label: { en: "Pending review", ar: "بانتظار المراجعة" }, tone: "warn" },
  queued: { label: { en: "Queued · awaiting evidence", ar: "في الانتظار · بانتظار الأدلة" }, tone: "info" },
  approved: { label: { en: "Approved", ar: "تمت الموافقة" }, tone: "ok" },
  rejected: { label: { en: "Rejected", ar: "مرفوض" }, tone: "bad" },
};

const REGISTRY: Record<string, Bi> = {
  TR: { en: "MERSİS trade registry · Izmir Chamber (demo)", ar: "السجل التجاري MERSİS · غرفة إزمير (تجريبي)" },
  SA: { en: "Ministry of Commerce commercial registry (demo)", ar: "السجل التجاري · وزارة التجارة (تجريبي)" },
  IN: { en: "Ministry of Corporate Affairs registry (demo)", ar: "سجل وزارة شؤون الشركات (تجريبي)" },
  CN: { en: "State Administration for Market Regulation (demo)", ar: "إدارة تنظيم السوق (تجريبي)" },
  AE: { en: "Free-zone authority registry (demo)", ar: "سجل هيئة المنطقة الحرة (تجريبي)" },
  KW: { en: "Ministry of Commerce and Industry (demo)", ar: "وزارة التجارة والصناعة (تجريبي)" },
};
const ON_FILE_SIGNATORY: Record<string, string> = { riyadh: "Faisal Al-Qahtani", mumbai: "Rohan Mehta", izmir: "Mehmet Yılmaz" };

type Result = "pass" | "warn" | "pending" | "info" | "fail";
const RES: Record<Result, { icon: LucideIcon; cls: string; label: Bi }> = {
  pass: { icon: CircleCheck, cls: "text-ok", label: { en: "Pass", ar: "ناجح" } },
  warn: { icon: TriangleAlert, cls: "text-warn", label: { en: "Review", ar: "مراجعة" } },
  pending: { icon: Clock3, cls: "text-faint", label: { en: "Pending", ar: "بالانتظار" } },
  info: { icon: Info, cls: "text-info", label: { en: "Change", ar: "تعديل" } },
  fail: { icon: ShieldX, cls: "text-bad", label: { en: "Fail", ar: "فشل" } },
};

/** Registry, bank, screening and signatory checks for a case (derived from its evidence). */
function caseChecks(v: Verification): { key: string; label: Bi; result: Result; detail: Bi }[] {
  const raw = rawChecks(v);
  // A decision settles the items that needed a person.
  if (v.state === "approved") return raw.map((c) => c.result === "pass" ? c : { ...c, result: "pass", detail: { en: `${c.detail.en} Confirmed by Sila operations.`, ar: `${c.detail.ar} تم التأكيد من عمليات صلة.` } });
  if (v.state === "rejected") return raw.map((c) => c.result === "warn" ? { ...c, result: "fail" } : c);
  return raw;
}
function rawChecks(v: Verification): { key: string; label: Bi; result: Result; detail: Bi }[] {
  const ev = v.evidence.map((e) => e.en.toLowerCase());
  const bank = ev.find((e) => e.includes("bank"));
  const sig = v.evidence.find((e) => e.en.startsWith("Authorised signatory:"));
  const sigName = sig ? sig.en.split(":")[1].trim() : ON_FILE_SIGNATORY[v.company];
  return [
    {
      key: "registry", label: { en: "Trade registry match", ar: "مطابقة السجل التجاري" },
      result: v.company === "izmir" ? "warn" : v.reason.en.startsWith("Change request") ? "info" : v.state === "queued" ? "pending" : "pass",
      detail: v.company === "izmir"
        ? { en: "Automatic match failed twice: registered name on the extract differs from the application. Compare the uploaded extract manually.", ar: "فشلت المطابقة الآلية مرتين: الاسم المسجل في المستخرج يختلف عن الطلب. قارن المستخرج المرفوع يدوياً." }
        : v.reason.en.startsWith("Change request")
          ? { en: "New registered address on the updated registration. Other registry fields unchanged.", ar: "عنوان مسجل جديد في السجل المحدث. باقي بيانات السجل دون تغيير." }
          : { en: "Registry record matches the application.", ar: "سجل الشركة مطابق للطلب." },
    },
    {
      key: "bank", label: { en: "Bank account verification", ar: "التحقق من الحساب البنكي" },
      result: bank?.includes("matched") ? "pass" : bank?.includes("requested") ? "pending" : "pass",
      detail: bank?.includes("matched")
        ? { en: "Verification wire received; reference matched.", ar: "تم استلام حوالة التحقق وتطابق المرجع." }
        : bank?.includes("requested")
          ? { en: "Verification wire requested — not yet received.", ar: "طُلبت حوالة التحقق — لم تُستلم بعد." }
          : { en: "Account on file from the previous verification.", ar: "الحساب مسجّل من التحقق السابق." },
    },
    { key: "sanctions", label: { en: "Sanctions & PEP screening", ar: "فحص العقوبات والأشخاص المعرضين سياسياً" }, result: "pass", detail: { en: "No matches — UN, OFAC, EU and Kuwait local lists.", ar: "لا توجد تطابقات — قوائم الأمم المتحدة وأوفاك والاتحاد الأوروبي والقائمة المحلية." } },
    {
      key: "signatory", label: { en: "Authorised signatory", ar: "المفوض بالتوقيع" },
      result: sigName ? "pass" : "pending",
      detail: sigName ? { en: `${sigName} — identity document and power of attorney on file.`, ar: `${sigName} — وثيقة الهوية والتفويض مسجّلان.` } : { en: "Not provided.", ar: "غير مقدَّم." },
    },
    { key: "ubo", label: { en: "Beneficial ownership", ar: "الملكية النفعية" }, result: "pass", detail: { en: "Declared — owners above 25 % identified.", ar: "مُصرَّح بها — تم تحديد المالكين فوق 25%." } },
  ];
}

const linkedFilings = (s: State, company: string) => s.filings.filter((f) => f.exporter === company || f.importer === company);

export default function Verifications() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const s = useStore();
  const [tab, setTab] = useState<TabV>("pending");
  const [sel, setSel] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [intent, setIntent] = useState<"approve" | "reject" | null>(null);
  const caseRef = useRef<HTMLDivElement>(null);

  const list = s.verifications.filter((v) => inTab(v, tab));
  const current = (sel && list.find((v) => v.company === sel)) || list[0];
  const counts = { pending: s.verifications.filter((v) => inTab(v, "pending")).length, queued: s.verifications.filter((v) => inTab(v, "queued")).length, decided: s.verifications.filter((v) => inTab(v, "decided")).length };
  const approved = s.verifications.filter((v) => v.state === "approved").length;
  const rejected = s.verifications.filter((v) => v.state === "rejected").length;

  const pick = (company: string) => {
    setSel(company);
    setNote("");
    if (window.matchMedia("(max-width: 1023px)").matches) setTimeout(() => caseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  const c = current ? s.companies[current.company] : undefined;
  const checks = current ? caseChecks(current) : [];
  const filings = current ? linkedFilings(s, current.company) : [];
  const open = current && (current.state === "pending_review" || current.state === "queued");
  const canDecide = note.trim().length >= 8;

  const history: TimelineItem[] = current ? [
    { at: current.submitted, title: { en: "Case opened", ar: "فُتحت الحالة" }, actor: c?.name, note: L(current.reason), kind: "submit" },
    ...(current.state === "queued" ? [{ at: current.submitted, title: { en: "Waiting for evidence from the company", ar: "بانتظار الأدلة من الشركة" }, actor: { en: "Sila operations", ar: "عمليات صلة" }, kind: "rfi" as const }] : []),
    ...(current.decidedAt ? [{
      at: current.decidedAt,
      title: current.state === "approved" ? { en: "Approved — company verified", ar: "تمت الموافقة — الشركة موثّقة" } : { en: "Rejected", ar: "مرفوض" },
      actor: { en: "Sila operations · signed", ar: "عمليات صلة · موقّع" }, note: current.note, kind: "decision" as const, tone: (current.state === "approved" ? "ok" : "bad") as Tone,
    }] : []),
  ] : [];

  return (
    <>
      <PageHeader
        eyebrow={tx("Operator · know your business", "المشغّل · اعرف عميلك")}
        icon="verify"
        title={lang === "ar" ? <>التحقق من <em>الشركات</em></> : <>Company <em>verification</em></>}
        sub={tx("Cases that need a person: failed automatic registry matches, change requests and yearly re-verification. Decisions update the exporter check on every open customs filing.", "حالات تتطلب موظفاً: فشل المطابقة الآلية وطلبات التعديل وإعادة التحقق السنوية. تُحدّث القرارات فحص المصدّر في كل بيان جمركي مفتوح.")}
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label={tx("Pending review", "بانتظار المراجعة")} value={<span className="lining-nums">{counts.pending}</span>} icon="queue" tone={counts.pending ? "warn" : "ok"} hint={counts.pending ? tx("Needs a decision", "بحاجة لقرار") : tx("Queue clear", "القائمة فارغة")} />
        <Stat label={tx("Queued", "في الانتظار")} value={<span className="lining-nums">{counts.queued}</span>} icon="inbox" hint={tx("Awaiting evidence", "بانتظار الأدلة")} />
        <Stat label={tx("Approved", "تمت الموافقة")} value={<span className="lining-nums">{approved}</span>} icon="verify" tone="ok" hint={tx("This session", "هذه الجلسة")} />
        <Stat label={tx("Rejected", "مرفوض")} value={<span className="lining-nums">{rejected}</span>} icon="company" tone={rejected ? "bad" : undefined} hint={tx("Median decision 3 h 20 m", "متوسط القرار 3 س 20 د")} />
      </div>

      <div className="mt-6">
        <Tabs value={tab} onChange={(v) => { setTab(v); setSel(null); setNote(""); }} items={[
          { value: "pending", label: tx("Pending review", "بانتظار المراجعة"), count: counts.pending },
          { value: "queued", label: tx("Queued", "في الانتظار"), count: counts.queued },
          { value: "decided", label: tx("Decided", "تم البت"), count: counts.decided },
        ]} />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        {/* queue */}
        <Card>
          <CardHeader eyebrow={tx("Cases", "الحالات")} title={tab === "pending" ? tx("Pending review", "بانتظار المراجعة") : tab === "queued" ? tx("Queued", "في الانتظار") : tx("Decided", "تم البت")} sub={tx(`${list.length} case(s)`, `${list.length} حالة`)} />
          {list.length === 0 ? (
            <Empty icon="verify" title={tx("Nothing here", "لا شيء هنا")} sub={tab === "decided" ? tx("Decided cases appear here with their outcome and reason.", "تظهر الحالات المحسومة هنا مع النتيجة والسبب.") : tx("No cases waiting in this queue.", "لا توجد حالات في هذه القائمة.")} />
          ) : (
            <ul className="divide-y divide-line">
              {list.map((v) => {
                const co = s.companies[v.company];
                const active = current?.company === v.company;
                return (
                  <li key={v.company}>
                    <button onClick={() => pick(v.company)} className={cx("relative flex w-full flex-col gap-2 px-5 py-4 text-start transition", active ? "bg-accent-soft" : "hover:bg-surface-2")}>
                      {active && <span className="absolute inset-y-3 start-0 w-[2px] rounded-full bg-sea-500" />}
                      <div className="flex w-full items-start justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2 text-[13.5px] font-semibold"><Flag cc={co?.country ?? "KW"} /><span className="truncate">{co ? L(co.name) : v.company}</span></span>
                        <Badge tone={VSTATE[v.state].tone}>{L(VSTATE[v.state].label)}</Badge>
                      </div>
                      <p className="line-clamp-2 text-[12.5px] text-muted">{L(v.reason)}</p>
                      <div className="flex items-center gap-3 text-[11px] text-faint">
                        <span>{fmtDate(v.submitted, lang, true)}</span>
                        <span className="size-[3px] rounded-full bg-faint/60" />
                        <span>{tx(`${v.evidence.length} evidence`, `${v.evidence.length} أدلة`)}</span>
                        {v.decidedAt && <><span className="size-[3px] rounded-full bg-faint/60" /><span>{tx("decided", "حُسمت")} {fmtDate(v.decidedAt, lang, true)}</span></>}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* case */}
        <div ref={caseRef} className="scroll-mt-24">
          {!current || !c ? (
            <Card><Empty icon="company" title={tx("Select a case", "اختر حالة")} sub={tx("Open a case from the list to review its evidence and decide.", "افتح حالة من القائمة لمراجعة الأدلة واتخاذ القرار.")} /></Card>
          ) : (
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
                  <div className="min-w-0">
                    <div className="eyebrow text-faint">{tx("Case", "الحالة")} · <span className="ltr font-mono tracking-normal">KYB-{fakeHash(current.company + current.submitted).slice(0, 6).toUpperCase()}</span></div>
                    <h2 className="display mt-2 text-[26px] uppercase text-navy-800">{L(c.name)}</h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                      <span className="inline-flex items-center gap-1.5"><Flag cc={c.country} />{c.country}</span>
                      <span>{L(c.kind)}</span>
                      <span className="ltr font-mono text-[11.5px]">{c.cr ?? `REG ${fakeHash(c.id).slice(0, 8).toUpperCase()}`}</span>
                    </div>
                  </div>
                  <Badge tone={VSTATE[current.state].tone}>{L(VSTATE[current.state].label)}</Badge>
                </div>
                <div className="grid gap-px bg-line sm:grid-cols-2">
                  <div className="bg-surface-solid/70 px-5 py-4 sm:px-6">
                    <div className="eyebrow text-faint">{tx("Reason", "السبب")}</div>
                    <p className="mt-1.5 text-[13px]">{L(current.reason)}</p>
                  </div>
                  <div className="bg-surface-solid/70 px-5 py-4 sm:px-6">
                    <div className="eyebrow text-faint">{tx("Registry", "السجل")}</div>
                    <p className="mt-1.5 text-[13px]">{L(REGISTRY[c.country] ?? REGISTRY.KW)}</p>
                    <p className="mt-0.5 text-[12px] text-muted">{tx("Submitted", "قُدّمت")} {fmtDate(current.submitted, lang, true)}</p>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
                <Card>
                  <CardHeader eyebrow={tx("Uploaded", "مرفوعة")} title={tx("Evidence", "الأدلة")} sub={tx("Sealed on upload; fingerprints are in the ledger.", "مختومة عند الرفع؛ البصمات في السجل.")} />
                  <ul className="divide-y divide-line">
                    {current.evidence.map((e) => (
                      <li key={e.en} className="flex items-start gap-3 px-5 py-3.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted"><FileText className="size-4" /></span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium">{L(e)}</div>
                          <div className="ltr mt-0.5 text-start font-mono text-[10.5px] text-faint">sha256 {short(fakeHash(current.company + e.en))}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
                <Card>
                  <CardHeader eyebrow={tx("Automated + manual", "آلي + يدوي")} title={tx("Checks", "الفحوصات")} />
                  <ul className="divide-y divide-line">
                    {checks.map((k) => {
                      const R = RES[k.result];
                      return (
                        <li key={k.key} className="flex items-start gap-3 px-5 py-3.5">
                          <R.icon className={cx("mt-0.5 size-4 shrink-0", R.cls)} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-medium">{L(k.label)}</span>
                              <span className={cx("eyebrow", R.cls)}>{L(R.label)}</span>
                            </div>
                            <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{L(k.detail)}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              </div>

              {filings.length > 0 && (
                <Card>
                  <CardHeader eyebrow={tx("Impact", "الأثر")} title={tx("Customs filings involving this company", "البيانات الجمركية المرتبطة بالشركة")} sub={tx("Approval marks the exporter check as passed on these filings.", "الموافقة تجعل فحص المصدّر ناجحاً في هذه البيانات.")} />
                  <ul className="divide-y divide-line">
                    {filings.map((f) => {
                      const kyb = f.checks.find((x) => x.key === "kyb");
                      return (
                        <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                          <div className="min-w-0">
                            <div className="ltr text-start font-mono text-[12.5px] font-semibold">{f.id}</div>
                            <div className="text-[12px] text-muted">{L(f.goods)} · {L(f.port)}</div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {kyb && <span className={cx("text-[11.5px] font-medium", kyb.result === "pass" ? "text-ok" : "text-warn")}>KYB {kyb.result === "pass" ? "✓" : "!"}</span>}
                            <Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              )}

              {open ? (
                <Card>
                  <CardHeader eyebrow={tx("Signed decision", "قرار موقّع")} title={tx("Decide this case", "البت في الحالة")} sub={tx("The reason is sent to the company and recorded in the evidence ledger.", "يُرسل السبب إلى الشركة ويُسجَّل في سجل الأدلة.")} />
                  <div className="space-y-4 p-5 sm:p-6">
                    <div>
                      <label htmlFor="reason" className={label}>{tx("Reason (required)", "السبب (إلزامي)")}</label>
                      <textarea id="reason" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "resize-y")}
                        placeholder={tx("e.g. Registry extract and bank wire match the application.", "مثال: مستخرج السجل وحوالة البنك مطابقان للطلب.")} />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[
                          tx("Registry extract and bank wire match the application.", "مستخرج السجل وحوالة البنك مطابقان للطلب."),
                          tx("Updated registration verified against the registry.", "تم التحقق من السجل المحدث مقابل السجل الرسمي."),
                          tx("Registry extract could not be matched to the applicant.", "تعذّرت مطابقة مستخرج السجل مع مقدم الطلب."),
                        ].map((x) => (
                          <button key={x} type="button" onClick={() => setNote(x)} className="rounded-lg border border-line bg-white/60 px-2 py-1 text-[11.5px] text-muted transition hover:border-line-strong hover:text-fg">{x}</button>
                        ))}
                      </div>
                      {!canDecide && note.length > 0 && <p className="mt-2 text-[11.5px] text-warn">{tx("Give a reason of at least 8 characters.", "اكتب سبباً من 8 أحرف على الأقل.")}</p>}
                    </div>
                    <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                      <button disabled={!canDecide} onClick={() => setIntent("reject")} className={btn.danger}><ShieldX className="size-4" />{tx("Reject", "رفض")}</button>
                      <button disabled={!canDecide} onClick={() => setIntent("approve")} className={btn.ok}><BadgeCheck className="size-4" />{tx("Approve & verify", "موافقة وتوثيق")}</button>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card className="overflow-hidden">
                  <div className={cx("flex items-start gap-4 px-5 py-5 sm:px-6", current.state === "approved" ? "bg-ok-soft" : "bg-bad-soft")}>
                    {current.state === "approved" ? <BadgeCheck className="mt-0.5 size-6 shrink-0 text-ok" /> : <ShieldX className="mt-0.5 size-6 shrink-0 text-bad" />}
                    <div className="min-w-0">
                      <div className="eyebrow text-faint">{tx("Outcome", "النتيجة")}</div>
                      <div className={cx("display mt-1 text-[24px] uppercase", current.state === "approved" ? "text-ok" : "text-bad")}>
                        {current.state === "approved" ? tx("Verified", "موثّقة") : tx("Rejected", "مرفوضة")}
                      </div>
                      {current.note && <p className="mt-2 text-[13px] text-fg/85">“{current.note}”</p>}
                      <p className="mt-2 text-[12px] text-muted">
                        {current.decidedAt ? fmtDate(current.decidedAt, lang, true) : "—"} · {tx("Signed by Sila operations", "موقّع من عمليات صلة")}
                        {current.decidedAt && <> · <span className="ltr font-mono text-[11px]">sha256 {short(fakeHash(current.company + current.decidedAt))}</span></>}
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              <Card>
                <CardHeader eyebrow={tx("History", "السجل")} title={tx("Case history", "سجل الحالة")} />
                <Timeline items={history} />
              </Card>
            </div>
          )}
        </div>
      </div>

      {current && c && (
        <SignDrawer
          open={intent !== null}
          onClose={() => setIntent(null)}
          tone={intent === "reject" ? "danger" : "admin"}
          title={intent === "approve" ? tx(`Verify ${c.name.en}`, `توثيق ${c.name.ar}`) : tx(`Reject verification of ${c.name.en}`, `رفض توثيق ${c.name.ar}`)}
          confirmLabel={intent === "approve" ? tx("Sign & approve", "توقيع وموافقة") : tx("Sign & reject", "توقيع ورفض")}
          fields={[
            { label: tx("Company", "الشركة"), value: L(c.name) },
            { label: tx("Country", "الدولة"), value: c.country },
            { label: tx("Decision", "القرار"), value: intent === "approve" ? tx("Approve — mark as verified", "موافقة — توثيق الشركة") : tx("Reject — not verified", "رفض — غير موثّقة") },
            { label: tx("Reason", "السبب"), value: note.trim() },
            { label: tx("Evidence", "الأدلة"), value: tx(`${current.evidence.length} item(s)`, `${current.evidence.length} عنصر`) },
            { label: tx("Filings affected", "البيانات المتأثرة"), value: String(filings.length) },
          ]}
          onSigned={() => {
            decideVerification(current.company, intent === "approve", note.trim());
            setSel(current.company);
            setTab("decided");
            setNote("");
          }}
        />
      )}
    </>
  );
}
