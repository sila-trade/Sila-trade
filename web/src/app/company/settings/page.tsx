"use client";
import { useState } from "react";
import { BadgeCheck, CheckCircle2, Fingerprint, KeyRound, Pencil, ShieldCheck, Smartphone, UserPlus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { USERS, fakeHash, type User } from "@/lib/mock";
import { fmtDate, fmtKwd, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Icon3D, Modal, PageHeader, Tabs, Td, Th, btn, cx, field, label } from "@/components/ui";
import { COUNTRY } from "@/components/company/envelope-detail";

// ------------------------------------------------------------------ local persistence (per browser)
type Member = User & { id: string; invited?: boolean };
type Policies = {
  fourEyesTransfer: boolean; fourEyesSurrender: boolean; fourEyesFilingAbove: number; filingThresholdOn: boolean;
  dailyUnitLimit: number; sendRole: boolean; notifyTitle: boolean;
};
type Security = { mfa: boolean; ipAllow: boolean; idle: number; sso: boolean };
type Org = { members: Member[]; policies: Policies; security: Security; savedAt?: string };

const KEY = "sila_org";
const DEFAULT: Org = {
  members: USERS.map((u, i) => ({ ...u, id: `u${i + 1}` })),
  policies: { fourEyesTransfer: true, fourEyesSurrender: true, fourEyesFilingAbove: 10000, filingThresholdOn: true, dailyUnitLimit: 500, sendRole: true, notifyTitle: true },
  security: { mfa: true, ipAllow: true, idle: 30, sso: false },
};
function load(): Org {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT, ...(JSON.parse(raw) as Org) };
  } catch { /* storage blocked */ }
  return DEFAULT;
}
function save(o: Org) {
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* storage blocked */ }
}

const ROLES: Bi[] = [
  { en: "Administrator", ar: "مدير" },
  { en: "Legal representative", ar: "الممثل القانوني" },
  { en: "Documents: create & seal", ar: "المستندات: إنشاء وختم" },
  { en: "Documents: transfer (checker)", ar: "المستندات: نقل (مدقق)" },
  { en: "Customs filings", ar: "البيانات الجمركية" },
  { en: "Finance", ar: "المالية" },
  { en: "Viewer", ar: "مشاهد" },
];

function Toggle({ on, onChange, label: aria }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={aria} onClick={() => onChange(!on)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition", on ? "bg-accent" : "bg-line-strong")}>
      <span className={cx("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "end-0.5" : "start-0.5")} />
    </button>
  );
}

type Tab = "profile" | "users" | "policies" | "security";

export default function Settings() {
  const s = useStore();
  const { L, lang, t } = useT();
  const ar = lang === "ar";
  const me = s.companies.me;
  const [tab, setTab] = useState<Tab>("profile");
  const [org, setOrgState] = useState<Org>(load);
  const [draft, setDraft] = useState<Policies>(org.policies);
  const [savedFlash, setSavedFlash] = useState(false);
  const [edit, setEdit] = useState<Member | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inv, setInv] = useState({ name: "", email: "", roles: ["Viewer"] as string[] });

  const setOrg = (o: Org) => { setOrgState(o); save(o); };
  const dirty = JSON.stringify(draft) !== JSON.stringify(org.policies);
  const roleBi = (en: string) => ROLES.find((r) => r.en === en) ?? { en, ar: en };
  const keyId = fakeHash("gulf-horizon-signing-key");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inv.email.trim());

  const profile: [string, React.ReactNode][] = [
    [ar ? "الاسم القانوني" : "Legal name", L(me.name)],
    [ar ? "الاسم بالعربية" : "Arabic name", <span key="a" dir="rtl">{me.name.ar}</span>],
    [ar ? "السجل التجاري" : "Commercial registration", <span key="c" className="ltr font-mono">{me.cr}</span>],
    [ar ? "الدولة" : "Country", L(COUNTRY[me.country])],
    [ar ? "النشاط" : "Activity", L(me.kind)],
    [ar ? "العنوان المسجل" : "Registered address", ar ? "شرق، قطعة 2، شارع جابر المبارك، مدينة الكويت" : "Sharq, Block 2, Jaber Al-Mubarak St., Kuwait City"],
    [ar ? "المفوض بالتوقيع" : "Authorised signatory", ar ? "فاطمة الصباح — الممثل القانوني" : "Fatima Al-Sabah — legal representative"],
    [ar ? "معرّف المشارك (DCSA)" : "Participant ID (DCSA)", <span key="p" className="ltr font-mono">SILA:KW:GHT-412086</span>],
  ];

  const approvals = [
    { at: "2026-09-26T10:20:00Z", what: { en: "Endorsement ASLU-SHA-2609-3310 → Bank Al-Sharq", ar: "تظهير ASLU-SHA-2609-3310 ← بنك الشرق" }, maker: "Yousef Al-Enezi", checker: "Ahmed Hassan" },
    { at: "2026-09-27T07:15:00Z", what: { en: "Surrender for delivery ASLU-JEA-2609-1187", ar: "تسليم للإفراج ASLU-JEA-2609-1187" }, maker: "Ahmed Hassan", checker: "Fatima Al-Sabah" },
    { at: "2026-09-24T07:10:00Z", what: { en: "Pre-clearance KW-PAF-26-004790 · KWD 22,300", ar: "بيان مسبق KW-PAF-26-004790 · 22,300 د.ك" }, maker: "Ahmed Hassan", checker: "Fatima Al-Sabah" },
  ];

  return (
    <>
      <PageHeader
        eyebrow={ar ? "المؤسسة / الشركة والمستخدمون" : "Organisation / company & users"}
        icon="company"
        title={ar ? <>الشركة <em>والمستخدمون</em></> : <>Company <em>&amp; users</em></>}
        sub={ar ? "ملف الشركة الموثّق، المستخدمون وصلاحياتهم، وسياسات الموافقة التي تحمي كل توقيع." : "Your verified company profile, the people who act for it, and the approval policies that protect every signature."}
        actions={<Tabs<Tab> value={tab} onChange={setTab} items={[
          { value: "profile", label: ar ? "الملف" : "Profile" },
          { value: "users", label: ar ? "المستخدمون" : "Users", count: org.members.length },
          { value: "policies", label: ar ? "سياسات الموافقة" : "Approval policies" },
          { value: "security", label: ar ? "الأمان" : "Security" },
        ]} />}
      />

      {tab === "profile" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader eyebrow={ar ? "ملف الشركة" : "Company profile"} title={L(me.name)} sub={ar ? "مصدرها السجل التجاري — تُعدّل عبر طلب تغيير يراجعه فريق صلة." : "Sourced from the commercial registry — changes go through a request reviewed by Sila operations."}
              action={<Badge tone="ok">{ar ? "موثّقة" : "Verified"}</Badge>} />
            <dl className="divide-y divide-line text-[13px]">
              {profile.map(([k, v]) => (
                <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
                  <dt className="text-muted">{k}</dt><dd className="min-w-0 font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader eyebrow="KYB" title={ar ? "سجل التحقق" : "Verification record"} />
              <ul className="space-y-3 p-5 text-[13px]">
                {[
                  [ar ? "مطابقة سجل وزارة التجارة والصناعة" : "MOCI commercial registry match", "2026-01-14T09:00:00Z", true],
                  [ar ? "حوالة التحقق البنكي — بنك الشرق" : "Bank verification wire — Bank Al-Sharq", "2026-01-15T11:20:00Z", true],
                  [ar ? "هوية المفوض بالتوقيع" : "Authorised signatory identity", "2026-01-15T12:05:00Z", true],
                  [ar ? "إعادة التحقق السنوية" : "Yearly re-verification", "2027-01-14T00:00:00Z", false],
                ].map(([k, d, ok]) => (
                  <li key={String(k)} className="flex items-start gap-3">
                    {ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /> : <span className="mt-1 size-3 shrink-0 rounded-full border-2 border-line-strong" />}
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-fg">{k}</span>
                      <span className="block text-[12px] text-muted">{ok ? (ar ? "تم في " : "Completed ") : (ar ? "مستحق في " : "Due ")}{fmtDate(String(d), lang)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5">
              <div className="flex items-start gap-4">
                <Icon3D name="verify" className="size-14 shrink-0" />
                <div className="min-w-0">
                  <div className="eyebrow text-faint">{ar ? "مفتاح ختم الشركة" : "Company seal key"}</div>
                  <div className="ltr mt-1 break-all font-mono text-[12px] text-fg">ed25519 · {short(keyId)}</div>
                  <p className="mt-1.5 text-[12px] text-muted">{ar ? "محفوظ في وحدة أمان مادية (HSM) في الكويت. يُستخدم لختم كل مستند تصدرونه." : "Held in a hardware security module in Kuwait. Seals every document you issue."}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "users" && (
        <Card>
          <CardHeader eyebrow={ar ? "الوصول" : "Access"} title={ar ? "المستخدمون والأدوار" : "Users and roles"}
            sub={ar ? "كل مستخدم يوقّع بمفتاح مرور شخصي أو بهويتي. لا توجد حسابات مشتركة." : "Everyone signs with a personal passkey or Kuwait Mobile ID. There are no shared accounts."}
            action={<button onClick={() => { setInv({ name: "", email: "", roles: ["Viewer"] }); setInviteOpen(true); }} className={btn.primary}><UserPlus className="size-4" />{ar ? "إضافة مستخدم" : "Add user"}</button>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="border-b border-line"><tr>
                <Th className="ps-5">{ar ? "الاسم" : "Name"}</Th><Th>{ar ? "الأدوار" : "Roles"}</Th><Th>{ar ? "وسيلة التوقيع" : "Signing credential"}</Th><Th>{ar ? "آخر نشاط" : "Last active"}</Th><Th className="pe-5 text-end">{t("actions")}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {org.members.map((u) => (
                  <tr key={u.id}>
                    <Td className="ps-5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#6e98cf,#1a3a6b)] text-[11.5px] font-semibold text-white">{u.name.en.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                        <div className="min-w-0"><div className="font-medium text-fg">{L(u.name)}</div><div className="ltr truncate text-[12px] text-muted">{u.email}</div></div>
                      </div>
                    </Td>
                    <Td><div className="flex max-w-[320px] flex-wrap gap-1">{u.roles.map((r) => <Badge key={r.en} tone={r.en === "Administrator" ? "mark" : "neutral"}>{L(r)}</Badge>)}</div></Td>
                    <Td className="text-muted">
                      <span className="inline-flex items-center gap-1.5">{u.credential.en.includes("Mobile") ? <Smartphone className="size-3.5" /> : <Fingerprint className="size-3.5" />}{L(u.credential)}</span>
                    </Td>
                    <Td className="text-muted">{u.invited ? <Badge tone="info">{ar ? "دعوة مرسلة" : "Invitation sent"}</Badge> : fmtDate(u.lastActive, lang, true)}</Td>
                    <Td className="pe-5 text-end">
                      <div className="inline-flex gap-1">
                        <button onClick={() => { setEdit(u); setRoles(u.roles.map((r) => r.en)); }} className={btn.ghost}><Pencil className="size-3.5" />{ar ? "الأدوار" : "Roles"}</button>
                        {u.invited && <button onClick={() => setOrg({ ...org, members: org.members.filter((m) => m.id !== u.id) })} className={cx(btn.ghost, "hover:text-bad")}><X className="size-3.5" />{ar ? "إلغاء" : "Revoke"}</button>}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "policies" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader eyebrow={ar ? "الحوكمة" : "Governance"} title={ar ? "سياسات الموافقة" : "Approval policies"}
              sub={ar ? "تُطبّق على كل الأعضاء، وأي تغيير يُسجّل في سجل التدقيق." : "Apply to every member. Every change is written to the audit log."} />
            <ul className="divide-y divide-line">
              {([
                ["fourEyesTransfer", { en: "Four-eyes on eBL transfers and endorsements", ar: "مبدأ الأربع أعين لنقل البوالص وتظهيرها" }, { en: "A maker prepares, a different checker signs. Nobody can move a title document alone.", ar: "يعدّ المُعِدّ ويوقّع مدقق مختلف. لا يمكن لأحد نقل مستند ملكية منفرداً." }],
                ["fourEyesSurrender", { en: "Four-eyes on surrender for delivery", ar: "مبدأ الأربع أعين للتسليم للإفراج" }, { en: "Surrendering an eBL to the carrier needs an administrator as checker.", ar: "تسليم البوليصة للناقل يتطلب مديراً كمدقق." }],
                ["sendRole", { en: "Only “create & seal” can send envelopes", ar: "الإرسال فقط لدور “إنشاء وختم”" }, { en: "Viewers and finance users can read but not send.", ar: "المشاهدون والمالية يمكنهم القراءة دون الإرسال." }],
                ["notifyTitle", { en: "Alert administrators when a title document arrives", ar: "تنبيه المديرين عند وصول مستند ملكية" }, { en: "Email and push notification to administrators.", ar: "بريد وإشعار للمديرين." }],
              ] as const).map(([k, title, sub]) => (
                <li key={k} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0"><div className="text-[13.5px] font-medium text-fg">{L(title)}</div><div className="mt-0.5 text-[12px] text-muted">{L(sub)}</div></div>
                  <Toggle on={draft[k]} onChange={(v) => setDraft({ ...draft, [k]: v })} label={L(title)} />
                </li>
              ))}
              <li className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0"><div className="text-[13.5px] font-medium text-fg">{ar ? "موافقة ثانية على البيانات الجمركية الكبيرة" : "Second approval for large customs filings"}</div><div className="mt-0.5 text-[12px] text-muted">{ar ? "البيانات التي تتجاوز القيمة المحددة تحتاج مدققاً." : "Filings above the declared value need a checker."}</div></div>
                  <Toggle on={draft.filingThresholdOn} onChange={(v) => setDraft({ ...draft, filingThresholdOn: v })} label="threshold" />
                </div>
                {draft.filingThresholdOn && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[12px] text-muted">KWD</span>
                    <input type="number" min={0} step={1000} value={draft.fourEyesFilingAbove} onChange={(e) => setDraft({ ...draft, fourEyesFilingAbove: Math.max(0, Number(e.target.value) || 0) })} className={cx(field, "ltr w-40 py-2")} />
                    <span className="text-[12px] text-faint">{fmtKwd(draft.fourEyesFilingAbove, lang)}</span>
                  </div>
                )}
              </li>
              <li className="px-5 py-4">
                <div className="text-[13.5px] font-medium text-fg">{ar ? "حد الإنفاق اليومي من الوحدات" : "Daily unit spending limit"}</div>
                <div className="mt-0.5 text-[12px] text-muted">{ar ? "الإجراءات التي تتجاوز الحد تحتاج موافقة المالية." : "Actions above the limit need approval from finance."}</div>
                <div className="mt-3 flex items-center gap-2">
                  <input type="number" min={0} step={50} value={draft.dailyUnitLimit} onChange={(e) => setDraft({ ...draft, dailyUnitLimit: Math.max(0, Number(e.target.value) || 0) })} className={cx(field, "ltr w-40 py-2")} />
                  <span className="text-[12px] text-muted">{t("units")}</span>
                </div>
              </li>
            </ul>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4">
              {savedFlash && !dirty && <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ok"><CheckCircle2 className="size-4" />{ar ? "تم الحفظ وتسجيله في سجل التدقيق" : "Saved and recorded in the audit log"}</span>}
              {org.savedAt && !savedFlash && <span className="text-[12px] text-faint">{ar ? "آخر تعديل" : "Last changed"} {fmtDate(org.savedAt, lang, true)}</span>}
              <button onClick={() => setDraft(org.policies)} disabled={!dirty} className={btn.ghost}>{ar ? "تراجع" : "Discard"}</button>
              <button onClick={() => { setOrg({ ...org, policies: draft, savedAt: new Date().toISOString() }); setSavedFlash(true); }} disabled={!dirty} className={btn.primary}><ShieldCheck className="size-4" />{ar ? "حفظ السياسات" : "Save policies"}</button>
            </div>
          </Card>
          <Card>
            <CardHeader eyebrow={ar ? "آخر الموافقات" : "Recent approvals"} title={ar ? "المُعِدّ والمدقق" : "Maker and checker"} />
            <ul className="divide-y divide-line">
              {approvals.map((a) => (
                <li key={a.at} className="px-5 py-3.5">
                  <div className="text-[13px] font-medium text-fg">{L(a.what)}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                    <span>{ar ? "المُعِدّ" : "Maker"}: <b className="font-medium text-fg">{a.maker}</b></span>
                    <span>{ar ? "المدقق" : "Checker"}: <b className="font-medium text-fg">{a.checker}</b></span>
                    <span className="text-faint">{fmtDate(a.at, lang, true)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {tab === "security" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader eyebrow={ar ? "الأمان" : "Security"} title={ar ? "إعدادات الدخول" : "Sign-in controls"} />
            <ul className="divide-y divide-line">
              {([
                ["mfa", { en: "Multi-factor authentication", ar: "مصادقة متعددة العوامل" }, { en: "Required for every user (passkey)", ar: "إلزامية لكل مستخدم (مفتاح مرور)" }],
                ["ipAllow", { en: "IP allow-list", ar: "عناوين IP المسموحة" }, { en: "185.34.0.0/16 · office and VPN", ar: "185.34.0.0/16 · المكتب والشبكة الخاصة" }],
                ["sso", { en: "Single sign-on", ar: "تسجيل دخول موحد" }, { en: "Microsoft Entra ID (SAML 2.0)", ar: "Microsoft Entra ID (SAML 2.0)" }],
              ] as const).map(([k, title, sub]) => (
                <li key={k} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0"><div className="text-[13.5px] font-medium text-fg">{L(title)}</div><div className="ltr text-start text-[12px] text-muted">{L(sub)}</div></div>
                  <Toggle on={org.security[k]} onChange={(v) => setOrg({ ...org, security: { ...org.security, [k]: v } })} label={L(title)} />
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0"><div className="text-[13.5px] font-medium text-fg">{ar ? "مهلة الخمول" : "Idle session timeout"}</div><div className="text-[12px] text-muted">{ar ? "تسجيل خروج تلقائي" : "Automatic sign-out"}</div></div>
                <select value={org.security.idle} onChange={(e) => setOrg({ ...org, security: { ...org.security, idle: Number(e.target.value) } })} className={cx(field, "w-36 py-2")}>
                  {[15, 30, 60, 120].map((m) => <option key={m} value={m}>{fmtNum(m, lang)} {ar ? "دقيقة" : "min"}</option>)}
                </select>
              </li>
            </ul>
          </Card>
          <Card>
            <CardHeader eyebrow={ar ? "بيانات الاعتماد" : "Credentials"} title={ar ? "وسائل التوقيع المسجلة" : "Registered signing credentials"} />
            <ul className="divide-y divide-line">
              {[
                { icon: Fingerprint, name: ar ? "مفاتيح المرور" : "Passkeys", sub: ar ? `${fmtNum(org.members.filter((m) => !m.invited).length, lang)} أجهزة مسجلة · FIDO2` : `${fmtNum(org.members.filter((m) => !m.invited).length, lang)} devices enrolled · FIDO2`, state: <Badge tone="ok">{ar ? "نشط" : "Active"}</Badge> },
                { icon: Smartphone, name: ar ? "هويتي (Kuwait Mobile ID)" : "Kuwait Mobile ID", sub: ar ? "توقيع محمي عبر الهيئة العامة للمعلومات المدنية" : "Protected signature via PACI", state: <Badge tone="neutral">{ar ? "مخطط" : "Planned"}</Badge> },
                { icon: KeyRound, name: ar ? "مفتاح ختم الشركة" : "Company seal key", sub: <span className="ltr font-mono">ed25519 · {short(keyId)}</span>, state: <Badge tone="ok">HSM</Badge> },
                { icon: BadgeCheck, name: ar ? "سلطات الختم الزمني" : "Time-stamp authorities", sub: "RFC 3161 · 2", state: <Badge tone="ok">{ar ? "متصل" : "Connected"}</Badge> },
              ].map((c, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text"><c.icon className="size-4" /></span>
                  <div className="min-w-0 flex-1"><div className="text-[13.5px] font-medium text-fg">{c.name}</div><div className="truncate text-[12px] text-muted">{c.sub}</div></div>
                  {c.state}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* edit roles */}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? (ar ? `أدوار ${L(edit.name)}` : `Roles for ${L(edit.name)}`) : ""}
        footer={<>
          <button onClick={() => setEdit(null)} className={btn.ghost}>{t("cancel")}</button>
          <button disabled={roles.length === 0} onClick={() => {
            if (!edit) return;
            setOrg({ ...org, members: org.members.map((m) => (m.id === edit.id ? { ...m, roles: roles.map(roleBi) } : m)) });
            setEdit(null);
          }} className={btn.primary}>{ar ? "حفظ الأدوار" : "Save roles"}</button>
        </>}>
        <p className="mb-4 text-[13px] text-muted">{ar ? "لا يمكن أن يكون المُعِدّ والمدقق نفس الشخص في نفس العملية، حتى لو امتلك الدورين." : "A maker and a checker can never be the same person on one action, even if someone holds both roles."}</p>
        <div className="grid gap-2">
          {ROLES.map((r) => (
            <label key={r.en} className={cx("flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] transition", roles.includes(r.en) ? "border-sea-400 bg-accent-soft" : "border-line hover:border-line-strong")}>
              <input type="checkbox" checked={roles.includes(r.en)} onChange={(e) => setRoles(e.target.checked ? [...roles, r.en] : roles.filter((x) => x !== r.en))} className="accent-[#0e2a4f]" />{L(r)}
            </label>
          ))}
        </div>
      </Modal>

      {/* invite user */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title={ar ? "إضافة مستخدم" : "Add a user"}
        footer={<>
          <button onClick={() => setInviteOpen(false)} className={btn.ghost}>{t("cancel")}</button>
          <button disabled={inv.name.trim().length < 3 || !emailOk || inv.roles.length === 0} onClick={() => {
            const m: Member = { id: `u${Date.now()}`, invited: true, name: { en: inv.name.trim(), ar: inv.name.trim() }, email: inv.email.trim(), roles: inv.roles.map(roleBi), credential: { en: "Passkey (enrol on first sign-in)", ar: "مفتاح مرور (يُسجّل عند أول دخول)" }, lastActive: new Date().toISOString() };
            setOrg({ ...org, members: [...org.members, m] });
            setInviteOpen(false);
          }} className={btn.primary}><UserPlus className="size-4" />{ar ? "إرسال الدعوة" : "Send invitation"}</button>
        </>}>
        <div className="grid gap-4">
          <div><label htmlFor="u-name" className={label}>{ar ? "الاسم الكامل" : "Full name"}</label><input id="u-name" value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} className={field} /></div>
          <div><label htmlFor="u-email" className={label}>{ar ? "البريد الإلكتروني للعمل" : "Work email"}</label><input id="u-email" type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} className={cx(field, "ltr")} placeholder="name@gulfhorizon.example" /></div>
          <fieldset>
            <legend className={label}>{ar ? "الأدوار" : "Roles"}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {ROLES.map((r) => (
                <label key={r.en} className={cx("flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-[12.5px] transition", inv.roles.includes(r.en) ? "border-sea-400 bg-accent-soft" : "border-line hover:border-line-strong")}>
                  <input type="checkbox" checked={inv.roles.includes(r.en)} onChange={(e) => setInv({ ...inv, roles: e.target.checked ? [...inv.roles, r.en] : inv.roles.filter((x) => x !== r.en) })} className="accent-[#0e2a4f]" />{L(r)}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-[12px] text-muted">{ar ? "يسجّل المستخدم مفتاح مرور عند أول دخول. لا تُرسل كلمات مرور." : "The user enrols a passkey on first sign-in. No passwords are sent."}</p>
        </div>
      </Modal>
    </>
  );
}
