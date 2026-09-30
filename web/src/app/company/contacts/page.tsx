"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Mail, RotateCw, Search, Send, UserPlus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtDate, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Empty, Flag, Modal, PageHeader, Stat, Tabs, btn, cx, field, label } from "@/components/ui";
import { COUNTRY } from "@/components/company/envelope-detail";

type Invite = { id: string; name: string; email: string; country: string; kind: string; note: string; at: string; resent?: string };
const KEY = "sila_contact_invites";

const KINDS: Bi[] = [
  { en: "Exporter", ar: "مصدّر" },
  { en: "Importer", ar: "مستورد" },
  { en: "Freight forwarder", ar: "وكيل شحن" },
  { en: "Ocean carrier", ar: "ناقل بحري" },
  { en: "Licensed customs broker", ar: "مخلّص جمركي مرخّص" },
  { en: "Bank", ar: "بنك" },
  { en: "Distributor", ar: "موزّع" },
];

function loadInvites(): Invite[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Invite[]; } catch { return []; }
}
function saveInvites(v: Invite[]) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
}

type Filter = "all" | "verified" | "pending";

export default function Contacts() {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [invites, setInvites] = useState<Invite[]>(loadInvites);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<Invite | null>(null);
  const [form, setForm] = useState({ name: "", email: "", country: "KW", kind: KINDS[0].en, note: "" });

  const all = Object.values(s.companies).filter((c) => c.id !== "me");
  const needle = q.trim().toLowerCase();
  const list = all.filter((c) =>
    (filter === "all" || (filter === "verified" ? c.verified : !c.verified)) &&
    (!needle || `${c.name.en} ${c.name.ar} ${c.kind.en} ${c.kind.ar} ${c.country} ${L(COUNTRY[c.country] ?? { en: "", ar: "" })}`.toLowerCase().includes(needle)));
  const countries = new Set(all.map((c) => c.country)).size;

  const stats = (id: string) => {
    const env = s.envelopes.filter((e) => e.from === id || e.to === id);
    const last = env.map((e) => e.date).sort().at(-1);
    return { n: env.length, last, ebls: s.ebls.filter((b) => b.holder === id || b.shipper === id || b.carrier === id).length };
  };

  const setInv = (v: Invite[]) => { setInvites(v); saveInvites(v); };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim());
  const valid = form.name.trim().length >= 3 && emailOk;

  const submit = () => {
    const inv: Invite = { id: Math.random().toString(36).slice(2, 9), name: form.name.trim(), email: form.email.trim(), country: form.country, kind: form.kind, note: form.note.trim(), at: new Date().toISOString() };
    setInv([inv, ...invites]);
    setSent(inv);
    setForm({ name: "", email: "", country: "KW", kind: KINDS[0].en, note: "" });
  };

  return (
    <>
      <PageHeader
        eyebrow={ar ? "التجارة / جهات الاتصال" : "Trade / contacts"}
        icon="contacts"
        title={ar ? <>جهات <em>الاتصال</em></> : <>Trusted <em>contacts</em></>}
        sub={ar ? "اتصالات خاصة وافق عليها الطرفان. يمكنكم الإرسال والاستلام فقط مع جهات الاتصال، وكل شركة يتم التحقق منها من السجل التجاري والبنك." : "Private connections accepted by both sides. You can only exchange documents with contacts, and every company is verified against its trade registry and bank."}
        actions={<button onClick={() => { setSent(null); setOpen(true); }} className={btn.primary}><UserPlus className="size-4" />{ar ? "دعوة شركة" : "Invite a company"}</button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={ar ? "شركات متصلة" : "Connected companies"} value={fmtNum(all.length, lang)} icon="contacts" />
        <Stat label={ar ? "موثّقة" : "Verified"} value={fmtNum(all.filter((c) => c.verified).length, lang)} tone="ok" hint={ar ? "السجل التجاري + البنك" : "Registry + bank"} />
        <Stat label={ar ? "قيد التحقق" : "Verification pending"} value={fmtNum(all.filter((c) => !c.verified).length, lang)} tone="warn" hint={ar ? "تُعلَّم في فحوص الجمارك" : "Flagged in customs checks"} />
        <Stat label={ar ? "الدول" : "Countries"} value={fmtNum(countries, lang)} hint={<span className="inline-flex gap-1">{[...new Set(all.map((c) => c.country))].map((cc) => <Flag key={cc} cc={cc} />)}</span>} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className={cx(field, "ps-10")} placeholder={ar ? "ابحث بالاسم أو الدولة أو النشاط…" : "Search by name, country or activity…"} />
        </div>
        <Tabs<Filter> value={filter} onChange={setFilter} items={[
          { value: "all", label: ar ? "الكل" : "All", count: all.length },
          { value: "verified", label: ar ? "موثّقة" : "Verified", count: all.filter((c) => c.verified).length },
          { value: "pending", label: ar ? "قيد التحقق" : "Pending", count: all.filter((c) => !c.verified).length },
        ]} />
      </div>

      {list.length === 0 ? (
        <Card className="mt-4"><Empty icon="contacts" title={ar ? "لا توجد جهات مطابقة" : "No matching contacts"} sub={ar ? "جرّب كلمة بحث أخرى." : "Try another search term."} /></Card>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const st = stats(c.id);
            return (
              <Card key={c.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white/70 text-[20px]"><Flag cc={c.country} /></span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold leading-snug text-fg">{L(c.name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(c.kind)} · {L(COUNTRY[c.country] ?? { en: c.country, ar: c.country })}</div>
                    </div>
                  </div>
                  {c.verified ? <Badge tone="ok">{ar ? "موثّقة" : "Verified"}</Badge> : <Badge tone="warn">{ar ? "قيد التحقق" : "Pending"}</Badge>}
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3 text-center">
                  <div><dt className="eyebrow text-faint">{ar ? "مظاريف" : "Envelopes"}</dt><dd className="display mt-1 text-[22px] leading-none tabular-nums">{fmtNum(st.n, lang)}</dd></div>
                  <div><dt className="eyebrow text-faint">{ar ? "بوالص" : "eBLs"}</dt><dd className="display mt-1 text-[22px] leading-none tabular-nums">{fmtNum(st.ebls, lang)}</dd></div>
                  <div><dt className="eyebrow text-faint">{ar ? "آخر تبادل" : "Last"}</dt><dd className="mt-1.5 text-[12px] font-medium text-fg">{st.last ? fmtDate(st.last, lang) : "—"}</dd></div>
                </dl>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11.5px] text-faint">
                  {c.cr ? <span className="ltr font-mono">{c.cr}</span> : <span>{ar ? `سجل ${L(COUNTRY[c.country] ?? { en: c.country, ar: c.country })}` : `${L(COUNTRY[c.country] ?? { en: c.country, ar: c.country })} registry`}</span>}
                  <span>{ar ? "اتصال متبادل" : "Mutual connection"}</span>
                </div>
                {!c.verified && (
                  <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[12px] text-warn">{ar ? "تتم مراجعة مستندات السجل من فريق صلة." : "Registry documents are under review by Sila operations."}</p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Link href={`/company/envelopes/new/?to=${c.id}`} className={cx(btn.secondary, "flex-1 py-2")}><Send className="size-4 rtl:-scale-x-100" />{ar ? "إرسال مظروف" : "Send envelope"}</Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* pending invitations */}
      <Card className="mt-6">
        <CardHeader eyebrow={ar ? "الدعوات" : "Invitations"} title={ar ? "دعوات بانتظار القبول" : "Pending invitations"}
          sub={ar ? "تصبح الشركة جهة اتصال بعد قبول الدعوة واجتياز التحقق." : "A company becomes a contact once it accepts and passes verification."} />
        {invites.length === 0 ? (
          <p className="px-5 py-8 text-center text-[13px] text-muted">{ar ? "لا توجد دعوات معلّقة." : "No pending invitations."}</p>
        ) : (
          <ul className="divide-y divide-line">
            {invites.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <Flag cc={i.country} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-semibold">{i.name}</div>
                  <div className="truncate text-[12px] text-muted"><span className="ltr">{i.email}</span> · {L(KINDS.find((k) => k.en === i.kind) ?? { en: i.kind, ar: i.kind })} · {ar ? "أُرسلت" : "sent"} {fmtDate(i.resent ?? i.at, lang, true)}</div>
                </div>
                <Badge tone="info">{ar ? "بانتظار القبول" : "Awaiting acceptance"}</Badge>
                <button onClick={() => setInv(invites.map((x) => (x.id === i.id ? { ...x, resent: new Date().toISOString() } : x)))} className={btn.ghost}><RotateCw className="size-4" />{ar ? "إعادة الإرسال" : "Resend"}</button>
                <button onClick={() => setInv(invites.filter((x) => x.id !== i.id))} className={cx(btn.ghost, "hover:text-bad")}><X className="size-4" />{ar ? "إلغاء" : "Revoke"}</button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={ar ? "دعوة شركة إلى صلة" : "Invite a company to Sila"}
        footer={sent ? (
          <button onClick={() => setOpen(false)} className={btn.primary}>{t("close")}</button>
        ) : (<>
          <button onClick={() => setOpen(false)} className={btn.ghost}>{t("cancel")}</button>
          <button onClick={submit} disabled={!valid} className={btn.primary}><Mail className="size-4" />{ar ? "إرسال الدعوة" : "Send invitation"}</button>
        </>)}>
        {sent ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto size-10 text-ok" />
            <div className="mt-3 text-[15px] font-semibold">{ar ? "تم إرسال الدعوة" : "Invitation sent"}</div>
            <p className="mt-1 text-[13px] text-muted">{ar ? <>أرسلنا رابطاً آمناً إلى <span className="ltr font-medium text-fg">{sent.email}</span>. ينتهي خلال 14 يوماً.</> : <>A secure link was sent to <span className="ltr font-medium text-fg">{sent.email}</span>. It expires in 14 days.</>}</p>
            <p className="ltr mt-3 font-mono text-[11px] text-faint">INV-{sent.id.toUpperCase()}</p>
          </div>
        ) : (
          <div className="grid gap-4">
            <div>
              <label htmlFor="inv-name" className={label}>{ar ? "الاسم القانوني للشركة" : "Company legal name"}</label>
              <input id="inv-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} placeholder={ar ? "كما في السجل التجاري" : "As it appears in the trade registry"} />
            </div>
            <div>
              <label htmlFor="inv-email" className={label}>{ar ? "البريد الإلكتروني للمسؤول" : "Administrator email"}</label>
              <input id="inv-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={cx(field, "ltr", form.email && !emailOk && "border-bad/50")} placeholder="name@company.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inv-country" className={label}>{ar ? "الدولة" : "Country"}</label>
                <select id="inv-country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={field}>
                  {Object.entries(COUNTRY).map(([cc, n]) => <option key={cc} value={cc}>{L(n)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="inv-kind" className={label}>{ar ? "النشاط" : "Activity"}</label>
                <select id="inv-kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className={field}>
                  {KINDS.map((k) => <option key={k.en} value={k.en}>{L(k)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="inv-note" className={label}>{ar ? "رسالة شخصية" : "Personal note"} <span className="text-faint">({ar ? "اختياري" : "optional"})</span></label>
              <textarea id="inv-note" rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={field} />
            </div>
            <p className="text-[12px] text-muted">{ar ? "ستخضع الشركة للتحقق (السجل التجاري، حوالة بنكية، المفوض بالتوقيع) قبل أن تتمكن من تبادل المستندات." : "The company goes through verification (trade registry, bank wire, authorised signatory) before it can exchange documents."}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
