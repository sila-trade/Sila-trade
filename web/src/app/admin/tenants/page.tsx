"use client";
import { useState, useSyncExternalStore } from "react";
import { Ban, ChevronRight, Download, Globe2, KeyRound, Lock, MapPin, Play, UserPlus, Users } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { useStore, type State } from "@/lib/store";
import { fmtDate, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, Card, CardHeader, Empty, Icon3D, Modal, PageHeader, Stat, Tabs, Td, Th, btn, cx, field, label } from "@/components/ui";

type Kind = "government" | "commercial" | "issuer" | "education";
type Status = "live" | "pilot" | "onboarding" | "sandbox" | "planned";
type Admin = { name: string; email: string };
type Tenant = {
  id: string; name: Bi; short: Bi; kind: Kind; plan: Bi; seats: number; used: (s: State) => number; residency: Bi; isolation: Bi;
  sso: Bi; status: Status; since: string; retention: Bi; icon: string; admins: Admin[]; features: Bi[];
};

const F = {
  envelopes: { en: "Envelopes", ar: "المظاريف" }, ebl: { en: "eBL registry", ar: "سجل البوالص" }, filings: { en: "Pre-clearance filing", ar: "تقديم البيانات" },
  review: { en: "Filing review", ar: "مراجعة البيانات" }, verify: { en: "Document verification", ar: "التحقق من المستندات" }, stats: { en: "Trade statistics", ar: "إحصاءات التجارة" },
  coo: { en: "Certificate of origin issuing", ar: "إصدار شهادات المنشأ" }, api: { en: "API & webhooks", ar: "الواجهات والويب هوك" }, finance: { en: "Trade finance presentation", ar: "تقديم التمويل التجاري" },
  permits: { en: "Import permits", ar: "تصاريح الاستيراد" }, release: { en: "Terminal release (eDO)", ar: "الإفراج من المحطة" }, training: { en: "Training scenarios", ar: "سيناريوهات التدريب" },
};

const TENANTS: Tenant[] = [
  { id: "network", name: { en: "Sila commercial network", ar: "شبكة صلة التجارية" }, short: { en: "Local and foreign companies", ar: "الشركات المحلية والأجنبية" }, kind: "commercial",
    plan: { en: "Network · pay per use (units)", ar: "الشبكة · الدفع حسب الاستخدام" }, seats: 500, used: (s) => Object.keys(s.companies).length * 4 - 2,
    residency: { en: "Kuwait · KW-1 (two zones)", ar: "الكويت · KW-1 (منطقتان)" }, isolation: { en: "Shared cluster · per-company encryption keys", ar: "بنية مشتركة · مفاتيح تشفير لكل شركة" },
    sso: { en: "Passkeys · Kuwait Mobile ID (planned)", ar: "مفاتيح المرور · هويتي (مخطط)" }, status: "live", since: "2026-06-01", retention: { en: "10 years (commercial records)", ar: "10 سنوات (السجلات التجارية)" }, icon: "company",
    admins: [{ name: "Sila operations", email: "ops@sila.example" }], features: [F.envelopes, F.ebl, F.filings, F.verify, F.api] },
  { id: "kgac", name: { en: "Kuwait Customs", ar: "الإدارة العامة للجمارك" }, short: { en: "Pre-arrival review · risk · release", ar: "المراجعة المسبقة · المخاطر · الإفراج" }, kind: "government",
    plan: { en: "Government · dedicated", ar: "حكومي · مخصص" }, seats: 200, used: () => 142,
    residency: { en: "Kuwait · keys in the customs HSM", ar: "الكويت · المفاتيح في وحدة أمان الجمارك" }, isolation: { en: "Dedicated database and key domain", ar: "قاعدة بيانات ونطاق مفاتيح مخصصان" },
    sso: { en: "Government SSO (SAML) · Mobile ID", ar: "الدخول الحكومي الموحد · هويتي" }, status: "pilot", since: "2026-08-15", retention: { en: "15 years (customs records)", ar: "15 سنة (السجلات الجمركية)" }, icon: "filings",
    admins: [{ name: "N. Al-Mutairi", email: "n.almutairi@customs.example" }], features: [F.review, F.verify, F.stats] },
  { id: "kcci", name: { en: "Kuwait Chamber of Commerce & Industry", ar: "غرفة تجارة وصناعة الكويت" }, short: { en: "Certificates of origin", ar: "شهادات المنشأ" }, kind: "issuer",
    plan: { en: "Issuer · certificates of origin", ar: "جهة إصدار · شهادات المنشأ" }, seats: 25, used: () => 12,
    residency: { en: "Kuwait · KW-1", ar: "الكويت · KW-1" }, isolation: { en: "Dedicated issuing keys", ar: "مفاتيح إصدار مخصصة" },
    sso: { en: "SAML · passkeys", ar: "SAML · مفاتيح المرور" }, status: "onboarding", since: "2026-09-20", retention: { en: "10 years", ar: "10 سنوات" }, icon: "document",
    admins: [], features: [F.coo, F.verify] },
  { id: "bank", name: { en: "Bank Al-Sharq (demo)", ar: "بنك الشرق (تجريبي)" }, short: { en: "Documentary credits · eBL endorsement", ar: "الاعتمادات المستندية · تظهير البوالص" }, kind: "commercial",
    plan: { en: "Enterprise · trade finance", ar: "مؤسسي · التمويل التجاري" }, seats: 25, used: () => 18,
    residency: { en: "Kuwait · KW-1", ar: "الكويت · KW-1" }, isolation: { en: "Shared cluster · bank-held keys (BYOK)", ar: "بنية مشتركة · مفاتيح لدى البنك" },
    sso: { en: "SAML · hardware keys", ar: "SAML · مفاتيح أمان مادية" }, status: "live", since: "2026-07-10", retention: { en: "10 years", ar: "10 سنوات" }, icon: "billing",
    admins: [{ name: "Trade operations desk", email: "trade.ops@bank.example" }], features: [F.envelopes, F.ebl, F.finance, F.api] },
  { id: "paaet", name: { en: "PAAET · training sandbox", ar: "الهيئة العامة للتعليم التطبيقي · بيئة تدريب" }, short: { en: "Customs & logistics courses on synthetic data", ar: "دورات الجمارك واللوجستيات على بيانات تجريبية" }, kind: "education",
    plan: { en: "Education · sandbox", ar: "تعليمي · بيئة تجريبية" }, seats: 120, used: () => 64,
    residency: { en: "Kuwait · sandbox cluster", ar: "الكويت · بيئة تجريبية" }, isolation: { en: "Isolated sandbox · synthetic data only", ar: "بيئة معزولة · بيانات تجريبية فقط" },
    sso: { en: "Institution accounts", ar: "حسابات المؤسسة" }, status: "sandbox", since: "2026-09-01", retention: { en: "Reset each semester", ar: "تُعاد كل فصل دراسي" }, icon: "overview",
    admins: [{ name: "Course coordinator", email: "logistics.dept@paaet.example" }], features: [F.training, F.envelopes, F.filings, F.review] },
  { id: "pafn", name: { en: "Public Authority for Food and Nutrition", ar: "الهيئة العامة للغذاء والتغذية" }, short: { en: "Food import permits", ar: "تصاريح استيراد الأغذية" }, kind: "government",
    plan: { en: "Government · permits", ar: "حكومي · تصاريح" }, seats: 40, used: () => 0,
    residency: { en: "Kuwait · KW-1", ar: "الكويت · KW-1" }, isolation: { en: "Dedicated key domain", ar: "نطاق مفاتيح مخصص" },
    sso: { en: "Government SSO (SAML)", ar: "الدخول الحكومي الموحد" }, status: "planned", since: "2026-12-01", retention: { en: "15 years", ar: "15 سنة" }, icon: "verify",
    admins: [], features: [F.permits, F.verify] },
  { id: "kpa", name: { en: "Kuwait Ports Authority", ar: "مؤسسة الموانئ الكويتية" }, short: { en: "Terminal release and gate-out", ar: "الإفراج من المحطة والخروج" }, kind: "government",
    plan: { en: "Government · terminal release", ar: "حكومي · الإفراج من المحطة" }, seats: 60, used: () => 0,
    residency: { en: "Kuwait · KW-1", ar: "الكويت · KW-1" }, isolation: { en: "Dedicated key domain", ar: "نطاق مفاتيح مخصص" },
    sso: { en: "Government SSO (SAML)", ar: "الدخول الحكومي الموحد" }, status: "planned", since: "2027-01-15", retention: { en: "15 years", ar: "15 سنة" }, icon: "ebl",
    admins: [], features: [F.release, F.ebl] },
];

const KIND: Record<Kind, Bi> = {
  government: { en: "Government", ar: "حكومي" }, commercial: { en: "Commercial", ar: "تجاري" },
  issuer: { en: "Issuer", ar: "جهة إصدار" }, education: { en: "Education", ar: "تعليمي" },
};
const STATUS: Record<Status | "suspended", { tone: Tone; label: Bi }> = {
  live: { tone: "ok", label: { en: "Live", ar: "يعمل" } }, pilot: { tone: "info", label: { en: "Pilot", ar: "تجريبي" } },
  onboarding: { tone: "mark", label: { en: "Onboarding", ar: "قيد الإعداد" } }, sandbox: { tone: "warn", label: { en: "Sandbox", ar: "بيئة اختبار" } },
  planned: { tone: "neutral", label: { en: "Planned", ar: "مخطط" } }, suspended: { tone: "bad", label: { en: "Suspended", ar: "موقوف" } },
};

// Operator changes to tenants (invited admins, suspension) persist in this browser.
type Overrides = Record<string, { admins?: Admin[]; suspended?: boolean }>;
const TKEY = "sila_tenant_overrides";
const EMPTY: Overrides = {};
let cache: Overrides | null = null;
const listeners = new Set<() => void>();
const readO = (): Overrides => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(TKEY) ?? "{}") as Overrides; } catch { cache = {}; }
  return cache;
};
const writeO = (o: Overrides) => {
  cache = o;
  try { localStorage.setItem(TKEY, JSON.stringify(o)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
};
const subO = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

function auditLog(s: State, id: string) {
  if (id === "kgac") return s.filings.flatMap((f) => f.history.map((h) => ({ at: h.at, ref: f.id, kind: h.kind, actor: h.actor.en, event: h.text.en, note: h.note })));
  if (id === "network") return s.envelopes.flatMap((e) => e.events.map((x) => ({ at: x.at, ref: e.id, seq: x.seq, actor: x.actor.en, event: x.action.en, sha256: x.hash, anchored: x.anchored })));
  if (id === "bank") return s.envelopes.filter((e) => e.to === "bank" || e.from === "bank").flatMap((e) => e.events.map((x) => ({ at: x.at, ref: e.id, actor: x.actor.en, event: x.action.en, sha256: x.hash })));
  return [];
}

export default function Tenants() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const s = useStore();
  const o = useSyncExternalStore(subO, readO, () => EMPTY);
  const [tab, setTab] = useState<"all" | "government" | "commercial" | "other">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [inv, setInv] = useState({ name: "", email: "" });
  const [invErr, setInvErr] = useState("");
  const [confirm, setConfirm] = useState(false);

  const statusOf = (t: Tenant) => (o[t.id]?.suspended ? "suspended" : t.status);
  const adminsOf = (t: Tenant) => [...t.admins, ...(o[t.id]?.admins ?? [])];
  const rows = TENANTS.filter((t) => tab === "all" || (tab === "other" ? t.kind === "issuer" || t.kind === "education" : t.kind === tab));
  const cur = TENANTS.find((t) => t.id === openId) ?? null;
  const totalUsers = TENANTS.reduce((a, t) => a + t.used(s), 0);
  const active = TENANTS.filter((t) => ["live", "pilot", "sandbox"].includes(statusOf(t))).length;

  const invite = () => {
    if (!cur) return;
    const email = inv.email.trim();
    if (inv.name.trim().length < 2) return setInvErr(tx("Enter the administrator's name.", "أدخل اسم المسؤول."));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setInvErr(tx("Enter a valid e-mail address.", "أدخل بريداً إلكترونياً صحيحاً."));
    if (adminsOf(cur).some((a) => a.email.toLowerCase() === email.toLowerCase())) return setInvErr(tx("This person is already an administrator.", "هذا الشخص مسؤول بالفعل."));
    writeO({ ...o, [cur.id]: { ...o[cur.id], admins: [...(o[cur.id]?.admins ?? []), { name: inv.name.trim(), email }] } });
    setInv({ name: "", email: "" });
    setInvErr("");
  };
  const removeAdmin = (email: string) => {
    if (!cur) return;
    writeO({ ...o, [cur.id]: { ...o[cur.id], admins: (o[cur.id]?.admins ?? []).filter((a) => a.email !== email) } });
  };
  const exportAudit = (t: Tenant) => {
    const data = { tenant: t.name.en, exportedAt: new Date().toISOString(), residency: t.residency.en, events: auditLog(s, t.id) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `audit-${t.id}-${data.exportedAt.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <>
      <PageHeader
        eyebrow={tx("Operator · tenancy", "المشغّل · الجهات المستضيفة")}
        icon="tenants"
        title={lang === "ar" ? <>الجهات <em>المستضيفة</em></> : <>Platform <em>tenants</em></>}
        sub={tx("One platform and one codebase. Each tenant gets its own workspace, keys, retention and sign-in policy — and all data stays in Kuwait.", "منصة واحدة وشيفرة واحدة. لكل جهة مساحة ومفاتيح وسياسة احتفاظ ودخول خاصة بها — وتبقى جميع البيانات في الكويت.")}
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label={tx("Tenants", "الجهات")} value={<span className="lining-nums">{TENANTS.length}</span>} icon="tenants" hint={tx(`${active} active`, `${active} نشطة`)} />
        <Stat label={tx("Users", "المستخدمون")} value={<span className="lining-nums">{fmtNum(totalUsers, lang)}</span>} icon="contacts" hint={tx("Across all tenants", "عبر كل الجهات")} />
        <Stat label={tx("Government", "حكومية")} value={<span className="lining-nums">{TENANTS.filter((t) => t.kind === "government").length}</span>} icon="filings" hint={tx("1 pilot · 2 planned", "1 تجريبي · 2 مخطط")} />
        <Stat label={tx("Data residency", "إقامة البيانات")} value={<span className="lining-nums">100%</span>} icon="compass" tone="ok" hint={tx("Hosted in Kuwait", "مستضافة في الكويت")} />
      </div>

      <div className="mt-6">
        <Tabs value={tab} onChange={setTab} items={[
          { value: "all", label: tx("All", "الكل"), count: TENANTS.length },
          { value: "government", label: tx("Government", "حكومية"), count: TENANTS.filter((t) => t.kind === "government").length },
          { value: "commercial", label: tx("Commercial", "تجارية"), count: TENANTS.filter((t) => t.kind === "commercial").length },
          { value: "other", label: tx("Issuers & education", "جهات إصدار وتعليم"), count: TENANTS.filter((t) => t.kind === "issuer" || t.kind === "education").length },
        ]} />
      </div>

      <Card className="mt-5">
        <CardHeader eyebrow={tx("Directory", "الدليل")} title={tx("Tenants", "الجهات")} sub={tx("Open a tenant to manage administrators, export its audit log or suspend access.", "افتح جهة لإدارة المسؤولين أو تصدير سجل التدقيق أو إيقاف الوصول.")} />
        {rows.length === 0 ? <Empty icon="tenants" title={tx("No tenants", "لا توجد جهات")} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-line"><tr>
                <Th>{tx("Tenant", "الجهة")}</Th><Th>{tx("Plan", "الخطة")}</Th><Th>{tx("Users", "المستخدمون")}</Th><Th>{tx("Data residency", "إقامة البيانات")}</Th><Th>{tx("Status", "الحالة")}</Th><Th />
              </tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((t) => {
                  const used = t.used(s);
                  const st = STATUS[statusOf(t)];
                  return (
                    <tr key={t.id} onClick={() => { setOpenId(t.id); setInvErr(""); }} className="cursor-pointer transition hover:bg-surface-2">
                      <Td>
                        <div className="flex items-center gap-3">
                          <Icon3D name={t.icon} className="size-10 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold">{L(t.name)}</div>
                            <div className="text-[12px] text-muted">{L(KIND[t.kind])} · {L(t.short)}</div>
                          </div>
                        </div>
                      </Td>
                      <Td className="text-[12.5px] text-muted">{L(t.plan)}</Td>
                      <Td>
                        <div className="w-32">
                          <div className="flex justify-between text-[12px]"><span className="tabular-nums font-medium">{fmtNum(used, lang)}</span><span className="tabular-nums text-faint">/ {fmtNum(t.seats, lang)}</span></div>
                          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-sea-400" style={{ width: `${Math.min(100, (used / t.seats) * 100)}%` }} /></div>
                        </div>
                      </Td>
                      <Td className="text-[12.5px]"><span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-sea-500" />{L(t.residency)}</span></Td>
                      <Td><Badge tone={st.tone}>{L(st.label)}</Badge></Td>
                      <Td className="text-end"><ChevronRight className="inline size-4 text-faint rtl:-scale-x-100" /></Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!cur} onClose={() => setOpenId(null)} wide
        title={cur ? <span className="flex items-center gap-2">{L(cur.name)} <Badge tone={STATUS[statusOf(cur)].tone}>{L(STATUS[statusOf(cur)].label)}</Badge></span> : ""}
        footer={cur && (
          <>
            <button onClick={() => exportAudit(cur)} className={cx(btn.secondary, "me-auto")}><Download className="size-4" />{tx("Export audit log", "تصدير سجل التدقيق")}</button>
            {statusOf(cur) === "suspended"
              ? <button onClick={() => setConfirm(true)} className={btn.ok}><Play className="size-4" />{tx("Reactivate", "إعادة التفعيل")}</button>
              : <button onClick={() => setConfirm(true)} className={btn.danger} disabled={cur.status === "planned"}><Ban className="size-4" />{tx("Suspend access", "إيقاف الوصول")}</button>}
          </>
        )}>
        {cur && (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <Icon3D name={cur.icon} className="size-16 shrink-0" />
              <div className="min-w-0">
                <div className="eyebrow text-faint">{L(KIND[cur.kind])} · {tx("since", "منذ")} {fmtDate(cur.since, lang)}</div>
                <p className="mt-1.5 text-[13.5px] text-muted">{L(cur.short)}</p>
              </div>
            </div>

            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {[
                { i: Users, k: tx("Plan", "الخطة"), v: `${L(cur.plan)} · ${fmtNum(cur.used(s), lang)} / ${fmtNum(cur.seats, lang)}` },
                { i: MapPin, k: tx("Data residency", "إقامة البيانات"), v: L(cur.residency) },
                { i: Lock, k: tx("Isolation", "العزل"), v: L(cur.isolation) },
                { i: KeyRound, k: tx("Sign-in", "الدخول"), v: L(cur.sso) },
                { i: Globe2, k: tx("Retention", "الاحتفاظ"), v: L(cur.retention) },
                { i: Download, k: tx("Audit log", "سجل التدقيق"), v: tx(`${auditLog(s, cur.id).length} events available for export`, `${auditLog(s, cur.id).length} حدثاً متاحاً للتصدير`) },
              ].map((r) => (
                <div key={r.k} className="flex gap-3 bg-surface-solid px-4 py-3">
                  <r.i className="mt-0.5 size-4 shrink-0 text-sea-500" />
                  <div className="min-w-0"><dt className="eyebrow text-faint">{r.k}</dt><dd className="mt-1 text-[13px]">{r.v}</dd></div>
                </div>
              ))}
            </dl>

            <div>
              <div className="eyebrow mb-2.5 text-faint">{tx("Enabled modules", "الوحدات المفعّلة")}</div>
              <div className="flex flex-wrap gap-1.5">
                {cur.features.map((f) => <span key={f.en} className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[12px]">{L(f)}</span>)}
              </div>
            </div>

            <div>
              <div className="eyebrow mb-2.5 text-faint">{tx("Administrators", "المسؤولون")}</div>
              {adminsOf(cur).length === 0 ? (
                <p className="rounded-xl border border-dashed border-line-strong px-4 py-3 text-[12.5px] text-muted">{tx("No administrator yet — invite one to complete onboarding.", "لا يوجد مسؤول بعد — ادعُ مسؤولاً لإكمال الإعداد.")}</p>
              ) : (
                <ul className="divide-y divide-line rounded-xl border border-line">
                  {adminsOf(cur).map((a) => {
                    const added = (o[cur.id]?.admins ?? []).some((x) => x.email === a.email);
                    return (
                      <li key={a.email} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium">{a.name}</div>
                          <div className="ltr truncate text-start font-mono text-[11.5px] text-muted">{a.email}</div>
                        </div>
                        {added
                          ? <div className="flex items-center gap-2"><Badge tone="info">{tx("Invited", "تمت الدعوة")}</Badge><button onClick={() => removeAdmin(a.email)} className="text-[12px] font-medium text-muted hover:text-bad">{tx("Revoke", "إلغاء")}</button></div>
                          : <Badge tone="ok">{tx("Active", "نشط")}</Badge>}
                      </li>
                    );
                  })}
                </ul>
              )}
              <form className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.3fr_auto]" onSubmit={(e) => { e.preventDefault(); invite(); }}>
                <div><label htmlFor="inv-name" className={cx(label, "sr-only")}>{tx("Name", "الاسم")}</label>
                  <input id="inv-name" value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} placeholder={tx("Full name", "الاسم الكامل")} className={field} /></div>
                <div><label htmlFor="inv-email" className={cx(label, "sr-only")}>{tx("E-mail", "البريد الإلكتروني")}</label>
                  <input id="inv-email" type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} placeholder="name@agency.gov.kw" className={cx(field, "ltr text-start")} /></div>
                <button type="submit" className={btn.primary}><UserPlus className="size-4" />{tx("Invite", "دعوة")}</button>
              </form>
              {invErr && <p className="mt-2 text-[12px] text-bad" role="alert">{invErr}</p>}
            </div>
          </div>
        )}
      </Modal>

      {cur && (
        <SignDrawer
          open={confirm}
          onClose={() => setConfirm(false)}
          tone={statusOf(cur) === "suspended" ? "admin" : "danger"}
          title={statusOf(cur) === "suspended" ? tx(`Reactivate ${cur.name.en}`, `إعادة تفعيل ${cur.name.ar}`) : tx(`Suspend ${cur.name.en}`, `إيقاف ${cur.name.ar}`)}
          confirmLabel={statusOf(cur) === "suspended" ? tx("Sign & reactivate", "توقيع وإعادة تفعيل") : tx("Sign & suspend", "توقيع وإيقاف")}
          fields={[
            { label: tx("Tenant", "الجهة"), value: L(cur.name) },
            { label: tx("Action", "الإجراء"), value: statusOf(cur) === "suspended" ? tx("Restore sign-in and API access", "استعادة الدخول والواجهات") : tx("Block sign-in and API access; data is kept", "حظر الدخول والواجهات؛ تُحفظ البيانات") },
            { label: tx("Users affected", "المستخدمون المتأثرون"), value: fmtNum(cur.used(s), lang) },
          ]}
          onSigned={() => { const now = readO(); writeO({ ...now, [cur.id]: { ...now[cur.id], suspended: !now[cur.id]?.suspended } }); }}
        />
      )}
    </>
  );
}
