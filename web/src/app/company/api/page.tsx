"use client";
import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Copy, Eye, EyeOff, KeyRound, Loader2, Plus, Send, Trash2, Webhook } from "lucide-react";
import { INTEGRATIONS, fakeHash } from "@/lib/mock";
import { fmtDate, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Icon3D, Modal, PageHeader, Td, Th, btn, cx, field, label } from "@/components/ui";

// ------------------------------------------------------------------ local state (per browser)
type ApiKey = { id: string; name: string; env: "live" | "sandbox"; scopes: string[]; created: string; lastUsed?: string; secret: string };
type Hook = { id: string; url: string; events: string[]; active: boolean; created: string; secret: string };
type Delivery = { id: string; hook: string; event: string; at: string; code: number; ms: number };
type Api = { keys: ApiKey[]; hooks: Hook[]; deliveries: Delivery[] };

const KEY = "sila_api";
const rnd = (n: number, seed: string) => fakeHash(seed + Date.now() + Math.random()).slice(0, n);
const DEFAULT: Api = {
  keys: [
    { id: "k1", name: "CargoWise One", env: "live", scopes: ["envelopes:read", "envelopes:write", "ebl:read"], created: "2026-06-02T08:00:00Z", lastUsed: "2026-09-30T08:44:00Z", secret: `sk_live_${fakeHash("cw1").slice(0, 32)}` },
    { id: "k2", name: "SAP S/4HANA", env: "live", scopes: ["envelopes:read", "filings:read"], created: "2026-07-18T10:30:00Z", lastUsed: "2026-09-29T22:10:00Z", secret: `sk_live_${fakeHash("sap").slice(0, 32)}` },
    { id: "k3", name: "Integration tests", env: "sandbox", scopes: ["envelopes:read", "envelopes:write", "filings:write", "webhooks:manage"], created: "2026-09-01T12:00:00Z", secret: `sk_test_${fakeHash("tst").slice(0, 32)}` },
  ],
  hooks: [
    { id: "h1", url: "https://erp.gulfhorizon.example/hooks/sila", events: ["envelope.received", "envelope.accepted", "ebl.transferred"], active: true, created: "2026-06-02T08:10:00Z", secret: `whsec_${fakeHash("wh1").slice(0, 24)}` },
    { id: "h2", url: "https://broker.mirqab.example/sila/filings", events: ["filing.rfi", "filing.decision"], active: true, created: "2026-08-11T09:00:00Z", secret: `whsec_${fakeHash("wh2").slice(0, 24)}` },
  ],
  deliveries: [
    { id: "d1", hook: "h1", event: "envelope.received", at: "2026-09-30T08:42:03Z", code: 200, ms: 184 },
    { id: "d2", hook: "h2", event: "filing.rfi", at: "2026-09-30T06:40:02Z", code: 200, ms: 231 },
    { id: "d3", hook: "h1", event: "envelope.accepted", at: "2026-09-29T13:05:04Z", code: 503, ms: 30000 },
    { id: "d4", hook: "h1", event: "envelope.accepted", at: "2026-09-29T13:06:04Z", code: 200, ms: 166 },
  ],
};
function load(): Api {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Api; } catch { /* storage blocked */ }
  return DEFAULT;
}
function save(a: Api) {
  try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* storage blocked */ }
}

const SCOPES: { key: string; label: Bi }[] = [
  { key: "envelopes:read", label: { en: "Read envelopes and documents", ar: "قراءة المظاريف والمستندات" } },
  { key: "envelopes:write", label: { en: "Create and send envelopes", ar: "إنشاء وإرسال المظاريف" } },
  { key: "ebl:read", label: { en: "Read eBL register", ar: "قراءة سجل البوالص" } },
  { key: "ebl:transfer", label: { en: "Transfer eBLs (still needs a human signature)", ar: "نقل البوالص (يتطلب توقيعاً بشرياً)" } },
  { key: "filings:read", label: { en: "Read customs filings", ar: "قراءة البيانات الجمركية" } },
  { key: "filings:write", label: { en: "Prepare customs filings", ar: "إعداد البيانات الجمركية" } },
  { key: "webhooks:manage", label: { en: "Manage webhooks", ar: "إدارة الإشعارات" } },
];
const EVENTS = ["envelope.received", "envelope.accepted", "envelope.returned", "ebl.transferred", "ebl.surrendered", "filing.rfi", "filing.inspection", "filing.decision", "units.low_balance"];

const STATE: Record<(typeof INTEGRATIONS)[number]["state"], { label: Bi; tone: Tone }> = {
  live: { label: { en: "Live", ar: "مباشر" }, tone: "ok" },
  sandbox: { label: { en: "Sandbox", ar: "تجريبي" }, tone: "info" },
  simulator: { label: { en: "Simulator", ar: "محاكي" }, tone: "mark" },
  planned: { label: { en: "Planned", ar: "مخطط" }, tone: "neutral" },
};

const mask = (k: string) => `${k.slice(0, 12)}${"•".repeat(14)}${k.slice(-4)}`;

function CopyBtn({ text, className }: { text: string; className?: string }) {
  const { lang } = useT();
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setOk(true); setTimeout(() => setOk(false), 1400); }}
      className={cx("grid size-8 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-fg", className)} aria-label={lang === "ar" ? "نسخ" : "Copy"}>
      {ok ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
    </button>
  );
}

const CONFORMANCE: Bi[] = [
  { en: "Envelope manifest schema (DCSA eBL 3.0)", ar: "مخطط بيان المظروف (DCSA eBL 3.0)" },
  { en: "Transfer chain signatures (JWS, ES256)", ar: "تواقيع سلسلة النقل (JWS، ES256)" },
  { en: "Issuance manifest and document checksums", ar: "بيان الإصدار ومجاميع المستندات" },
  { en: "Receiver acceptance and duplicate rejection", ar: "قبول المستلم ورفض التكرار" },
  { en: "Title transfer finality (single holder)", ar: "نهائية نقل الملكية (حائز واحد)" },
];

export default function ApiPage() {
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const [api, setApiState] = useState<Api>(load);
  const setApi = (a: Api) => { setApiState(a); save(a); };
  const [reveal, setReveal] = useState<string | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [newKey, setNewKey] = useState({ name: "", env: "sandbox" as ApiKey["env"], scopes: ["envelopes:read"] });
  const [created, setCreated] = useState<ApiKey | null>(null);
  const [revoke, setRevoke] = useState<ApiKey | null>(null);
  const [hookOpen, setHookOpen] = useState(false);
  const [newHook, setNewHook] = useState({ url: "https://", events: ["envelope.received"] as string[] });
  const [testing, setTesting] = useState<string | null>(null);
  const [conf, setConf] = useState<{ step: number; at?: string } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const urlOk = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(newHook.url.trim());

  const createKey = () => {
    const k: ApiKey = { id: `k${Date.now()}`, name: newKey.name.trim(), env: newKey.env, scopes: newKey.scopes, created: new Date().toISOString(), secret: `sk_${newKey.env === "live" ? "live" : "test"}_${rnd(32, newKey.name)}` };
    setApi({ ...api, keys: [k, ...api.keys] });
    setCreated(k);
  };

  const sendTest = (h: Hook) => {
    setTesting(h.id);
    timers.current.push(setTimeout(() => {
      const d: Delivery = { id: `d${Date.now()}`, hook: h.id, event: "ping", at: new Date().toISOString(), code: 200, ms: 120 + Math.floor(Math.random() * 160) };
      setApiState((cur) => { const next = { ...cur, deliveries: [d, ...cur.deliveries].slice(0, 20) }; save(next); return next; });
      setTesting(null);
    }, 900));
  };

  const runConformance = () => {
    setConf({ step: 0 });
    CONFORMANCE.forEach((_, i) => timers.current.push(setTimeout(() => setConf({ step: i + 1, at: i + 1 === CONFORMANCE.length ? new Date().toISOString() : undefined }), 550 * (i + 1))));
  };

  const hookName = (id: string) => api.hooks.find((h) => h.id === id)?.url.replace(/^https:\/\//, "") ?? id;
  const sample = `POST ${api.hooks[0]?.url ?? "https://erp.example/hooks/sila"}
Content-Type: application/json
Sila-Event: envelope.received
Sila-Signature: t=1790755200,v1=${fakeHash("sig").slice(0, 24)}…

{
  "id": "evt_${fakeHash("evt").slice(0, 12)}",
  "type": "envelope.received",
  "envelope": { "id": "ENV-2026-018342", "from": "ningbo", "documents": 4 },
  "ledger": { "seq": 3, "hash": "${short(fakeHash("e3"))}" }
}`;

  return (
    <>
      <PageHeader
        eyebrow={ar ? "المؤسسة / الواجهات" : "Organisation / API"}
        icon="api"
        title={ar ? <>الواجهات <em>والتكاملات</em></> : <>API <em>&amp; integrations</em></>}
        sub={ar ? "اربطوا نظام تخطيط الموارد أو CargoWise أو نظام النقل بالمنصة عبر REST وإشعارات موقّعة. نقل الملكية يتطلب دائماً توقيعاً بشرياً." : "Connect your ERP, CargoWise or TMS through the REST API and signed webhooks. Title transfers always require a human signature."}
        actions={<a href="#dcsa" className={btn.secondary}>DCSA · PINT</a>}
      />

      {/* API keys */}
      <Card>
        <CardHeader eyebrow="REST · v1" title={ar ? "مفاتيح الواجهة" : "API keys"} sub={ar ? "يظهر المفتاح كاملاً مرة واحدة فقط عند إنشائه." : "A key is shown in full only once, when it is created."}
          action={<button onClick={() => { setCreated(null); setNewKey({ name: "", env: "sandbox", scopes: ["envelopes:read"] }); setKeyOpen(true); }} className={btn.primary}><Plus className="size-4" />{ar ? "مفتاح جديد" : "New key"}</button>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead className="border-b border-line"><tr>
              <Th className="ps-5">{ar ? "الاسم" : "Name"}</Th><Th>{ar ? "المفتاح" : "Key"}</Th><Th>{ar ? "الصلاحيات" : "Scopes"}</Th><Th>{ar ? "آخر استخدام" : "Last used"}</Th><Th className="pe-5 text-end">{t("actions")}</Th>
            </tr></thead>
            <tbody className="divide-y divide-line">
              {api.keys.map((k) => (
                <tr key={k.id}>
                  <Td className="ps-5">
                    <div className="font-medium text-fg">{k.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-muted"><Badge tone={k.env === "live" ? "ok" : "info"}>{k.env === "live" ? (ar ? "مباشر" : "Live") : (ar ? "تجريبي" : "Sandbox")}</Badge>{fmtDate(k.created, lang)}</div>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1">
                      <code className="ltr rounded-md bg-surface-2 px-2 py-1 font-mono text-[11.5px] text-fg">{reveal === k.id ? k.secret : mask(k.secret)}</code>
                      {k.env === "sandbox" ? (<>
                        <button onClick={() => setReveal(reveal === k.id ? null : k.id)} className="grid size-8 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-fg" aria-label={ar ? "إظهار" : "Reveal"}>
                          {reveal === k.id ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                        <CopyBtn text={k.secret} />
                      </>) : (
                        <span className="ms-1 text-[11px] text-faint" title={ar ? "المفاتيح المباشرة تظهر مرة واحدة فقط" : "Live keys are shown only once"}>{ar ? "مخفي" : "hidden"}</span>
                      )}
                    </div>
                  </Td>
                  <Td><div className="flex max-w-[280px] flex-wrap gap-1">{k.scopes.map((sc) => <span key={sc} className="ltr rounded-md bg-accent-soft px-1.5 py-px font-mono text-[10.5px] text-accent-text">{sc}</span>)}</div></Td>
                  <Td className="whitespace-nowrap text-muted">{k.lastUsed ? fmtDate(k.lastUsed, lang, true) : (ar ? "لم يُستخدم" : "Never")}</Td>
                  <Td className="pe-5 text-end"><button onClick={() => setRevoke(k)} className={cx(btn.ghost, "hover:text-bad")}><Trash2 className="size-3.5" />{ar ? "إلغاء" : "Revoke"}</button></Td>
                </tr>
              ))}
              {api.keys.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-[13px] text-muted">{ar ? "لا توجد مفاتيح." : "No API keys."}</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {/* webhooks */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader eyebrow="HMAC-SHA256" title={ar ? "الإشعارات (Webhooks)" : "Webhooks"} sub={ar ? "كل إشعار موقّع ويتضمن معرّف حدث وطابعاً زمنياً، مع إعادة المحاولة تلقائياً لمدة 24 ساعة." : "Every delivery is signed with an event id and timestamp, and retried automatically for 24 hours."}
            action={<button onClick={() => { setNewHook({ url: "https://", events: ["envelope.received"] }); setHookOpen(true); }} className={btn.secondary}><Plus className="size-4" />{ar ? "إضافة" : "Add"}</button>} />
          <ul className="divide-y divide-line">
            {api.hooks.map((h) => (
              <li key={h.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Webhook className="size-4 shrink-0 text-sea-500" />
                  <span className="ltr min-w-0 flex-1 truncate font-mono text-[12.5px] font-medium text-fg">{h.url}</span>
                  <button onClick={() => setApi({ ...api, hooks: api.hooks.map((x) => (x.id === h.id ? { ...x, active: !x.active } : x)) })}>
                    <Badge tone={h.active ? "ok" : "neutral"}>{h.active ? (ar ? "نشط" : "Active") : (ar ? "متوقف" : "Paused")}</Badge>
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">{h.events.map((e) => <span key={e} className="ltr rounded-md bg-surface-2 px-1.5 py-px font-mono text-[10.5px] text-muted">{e}</span>)}</div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px] text-faint">
                  <span className="ltr font-mono">{h.secret.slice(0, 10)}••••••••</span>
                  <CopyBtn text={h.secret} className="size-7" />
                  <span className="flex-1" />
                  <button disabled={!h.active || testing === h.id} onClick={() => sendTest(h)} className={cx(btn.ghost, "py-1.5")}>
                    {testing === h.id ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5 rtl:-scale-x-100" />}{ar ? "إرسال اختبار" : "Send test"}
                  </button>
                  <button onClick={() => setApi({ ...api, hooks: api.hooks.filter((x) => x.id !== h.id) })} className={cx(btn.ghost, "py-1.5 hover:text-bad")}><Trash2 className="size-3.5" /></button>
                </div>
              </li>
            ))}
            {api.hooks.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-muted">{ar ? "لا توجد نقاط استقبال." : "No endpoints."}</li>}
          </ul>
          <div className="border-t border-line">
            <div className="eyebrow px-5 pt-4 text-faint">{ar ? "آخر عمليات التسليم" : "Recent deliveries"}</div>
            <ul className="px-5 pb-4 pt-2 text-[12px]">
              {api.deliveries.slice(0, 6).map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-1.5">
                  <span className={cx("ltr w-10 shrink-0 rounded-md px-1.5 py-px text-center font-mono text-[11px] font-semibold", d.code < 300 ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad")}>{d.code}</span>
                  <span className="ltr shrink-0 font-mono text-fg">{d.event}</span>
                  <span className="ltr min-w-0 flex-1 truncate text-faint">{hookName(d.hook)}</span>
                  <span className="ltr shrink-0 tabular-nums text-faint">{d.ms >= 30000 ? (ar ? "انتهت المهلة" : "timeout") : `${d.ms} ms`}</span>
                  <span className="hidden shrink-0 text-faint sm:inline">{fmtDate(d.at, lang, true)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card>
          <CardHeader eyebrow={ar ? "مثال" : "Example"} title={ar ? "شكل الإشعار" : "Delivery payload"} action={<CopyBtn text={sample} />} />
          <pre className="ltr m-5 overflow-x-auto rounded-xl border border-line bg-ice-50 p-4 text-start font-mono text-[11.5px] leading-relaxed text-navy-700">{sample}</pre>
          <p className="px-5 pb-5 text-[12px] text-muted">{ar ? "تحقق من التوقيع بحساب HMAC-SHA256 على “t.body” باستخدام سر نقطة الاستقبال، وارفض الطوابع الأقدم من 5 دقائق." : "Verify by computing HMAC-SHA256 over “t.body” with the endpoint secret, and reject timestamps older than 5 minutes."}</p>
        </Card>
      </div>

      {/* integrations + DCSA */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader eyebrow={ar ? "المنصة" : "Platform"} title={ar ? "حالة التكاملات" : "Integration status"} sub={ar ? "ما هو مباشر اليوم وما هو قيد الاختبار." : "What is live today and what is still being tested."} />
          <ul className="divide-y divide-line">
            {INTEGRATIONS.map((i) => (
              <li key={i.name.en} className="flex items-start justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0"><div className="text-[13px] font-medium text-fg">{L(i.name)}</div><div className="mt-0.5 text-[12px] text-muted">{L(i.note)}</div></div>
                <Badge tone={STATE[i.state].tone}>{L(STATE[i.state].label)}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div id="dcsa" className="scroll-mt-24" />
          <CardHeader eyebrow="DCSA eBL 3.0 · PINT" title={ar ? "التشغيل البيني للبوالص" : "eBL interoperability"} sub={ar ? "انقلوا البوالص من وإلى منصات إلكترونية أخرى عبر واجهة PINT." : "Move eBLs to and from other eBL platforms through the PINT API."} />
          <div className="p-5">
            <div className="flex items-start gap-4">
              <Icon3D name="ebl" className="size-14 shrink-0" />
              <dl className="min-w-0 flex-1 space-y-2 text-[12.5px]">
                {[
                  [ar ? "رمز المشارك" : "Participant code", "SILA:KW:GHT-412086"],
                  [ar ? "نقطة PINT" : "PINT endpoint", "https://pint.sila.example/v3/envelopes"],
                  [ar ? "مفتاح التوقيع" : "Signing key", `ES256 · ${short(fakeHash("pint-key"))}`],
                  [ar ? "الإصدارات" : "Versions", "eBL 3.0.0 · PINT 3.0.0 · Issuance 3.0.0"],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="flex min-w-0 items-center gap-1"><span className="ltr truncate font-mono text-[11.5px] text-fg">{v}</span><CopyBtn text={v} className="size-7" /></dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 rounded-xl border border-line bg-white/45">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div>
                  <div className="text-[13px] font-semibold">{ar ? "اختبار المطابقة" : "Conformance check"}</div>
                  <div className="text-[11.5px] text-muted">{ar ? "ضد محاكي DCSA الرسمي" : "Against the DCSA reference simulator"}</div>
                </div>
                <button onClick={runConformance} disabled={!!conf && conf.step < CONFORMANCE.length} className={btn.secondary}>
                  {conf && conf.step < CONFORMANCE.length ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                  {conf ? (ar ? "إعادة التشغيل" : "Run again") : (ar ? "تشغيل" : "Run")}
                </button>
              </div>
              <ul className="space-y-2 px-4 py-3 text-[12.5px]">
                {CONFORMANCE.map((c, i) => {
                  const state = !conf ? "idle" : conf.step > i ? "pass" : conf.step === i ? "run" : "wait";
                  return (
                    <li key={c.en} className="flex items-center gap-2.5">
                      {state === "pass" ? <CheckCircle2 className="size-4 text-ok" /> : state === "run" ? <Loader2 className="size-4 animate-spin text-sea-500" /> : <span className="ms-0.5 me-0.5 size-3 rounded-full border-2 border-line-strong" />}
                      <span className={state === "pass" ? "text-fg" : "text-muted"}>{L(c)}</span>
                    </li>
                  );
                })}
              </ul>
              {conf?.at && <div className="border-t border-line px-4 py-2.5 text-[12px] font-medium text-ok">{ar ? `اجتاز ${fmtNum(CONFORMANCE.length, lang)} من ${fmtNum(CONFORMANCE.length, lang)} · ` : `Passed ${CONFORMANCE.length}/${CONFORMANCE.length} · `}{fmtDate(conf.at, lang, true)}</div>}
            </div>

            <div className="mt-4">
              <div className="eyebrow mb-2 text-faint">{ar ? "شركاء التشغيل البيني" : "Interop partners"}</div>
              <div className="flex flex-wrap gap-2">
                {([[{ en: "eBL platform A (demo)", ar: "منصة بوالص أ (تجريبي)" }, "sandbox"], [{ en: "eBL platform B (demo)", ar: "منصة بوالص ب (تجريبي)" }, "sandbox"], [{ en: "Arabian Sea Lines (carrier direct)", ar: "خطوط البحر العربي (ربط مباشر)" }, "live"]] as const).map(([n, st]) => (
                  <span key={n.en} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/60 px-3 py-1 text-[12px]">
                    <span className={cx("size-1.5 rounded-full", st === "live" ? "bg-ok" : "bg-info")} />{L(n)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* new key */}
      <Modal open={keyOpen} onClose={() => setKeyOpen(false)} title={created ? (ar ? "انسخ المفتاح الآن" : "Copy your key now") : (ar ? "مفتاح واجهة جديد" : "New API key")}
        footer={created ? <button onClick={() => setKeyOpen(false)} className={btn.primary}>{ar ? "تم، نسخته" : "Done, I copied it"}</button> : (<>
          <button onClick={() => setKeyOpen(false)} className={btn.ghost}>{t("cancel")}</button>
          <button onClick={createKey} disabled={newKey.name.trim().length < 2 || newKey.scopes.length === 0} className={btn.primary}><KeyRound className="size-4" />{ar ? "إنشاء المفتاح" : "Create key"}</button>
        </>)}>
        {created ? (
          <div>
            <p className="text-[13px] text-muted">{ar ? "لن يظهر هذا المفتاح مرة أخرى. خزّنه في مدير الأسرار لديكم." : "This key will not be shown again. Store it in your secrets manager."}</p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-ice-50 p-3">
              <code className="ltr min-w-0 flex-1 break-all font-mono text-[12px] text-fg">{created.secret}</code>
              <CopyBtn text={created.secret} />
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            <div><label htmlFor="key-name" className={label}>{ar ? "اسم التطبيق" : "Application name"}</label><input id="key-name" value={newKey.name} onChange={(e) => setNewKey({ ...newKey, name: e.target.value })} className={field} placeholder="Oracle NetSuite" /></div>
            <div>
              <span className={label}>{ar ? "البيئة" : "Environment"}</span>
              <div className="grid grid-cols-2 gap-2">
                {(["sandbox", "live"] as const).map((e) => (
                  <label key={e} className={cx("flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px]", newKey.env === e ? "border-sea-400 bg-accent-soft" : "border-line")}>
                    <input type="radio" name="env" checked={newKey.env === e} onChange={() => setNewKey({ ...newKey, env: e })} className="accent-[#0e2a4f]" />{e === "live" ? (ar ? "مباشر" : "Live") : (ar ? "تجريبي" : "Sandbox")}
                  </label>
                ))}
              </div>
            </div>
            <fieldset>
              <legend className={label}>{ar ? "الصلاحيات" : "Scopes"}</legend>
              <div className="grid gap-1.5">
                {SCOPES.map((sc) => (
                  <label key={sc.key} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-[12.5px]">
                    <input type="checkbox" checked={newKey.scopes.includes(sc.key)} onChange={(e) => setNewKey({ ...newKey, scopes: e.target.checked ? [...newKey.scopes, sc.key] : newKey.scopes.filter((x) => x !== sc.key) })} className="accent-[#0e2a4f]" />
                    <span className="ltr w-32 shrink-0 font-mono text-[11px] text-accent-text">{sc.key}</span><span className="text-muted">{L(sc.label)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </Modal>

      {/* revoke key */}
      <Modal open={!!revoke} onClose={() => setRevoke(null)} title={ar ? "إلغاء المفتاح" : "Revoke API key"}
        footer={<>
          <button onClick={() => setRevoke(null)} className={btn.ghost}>{t("cancel")}</button>
          <button onClick={() => { if (revoke) setApi({ ...api, keys: api.keys.filter((k) => k.id !== revoke.id) }); setRevoke(null); }} className={btn.danger}><Trash2 className="size-4" />{ar ? "إلغاء نهائي" : "Revoke permanently"}</button>
        </>}>
        <p className="text-[13px] text-muted">{ar ? <>ستتوقف كل الطلبات التي تستخدم <b className="text-fg">{revoke?.name}</b> فوراً. لا يمكن التراجع.</> : <>Every request using <b className="text-fg">{revoke?.name}</b> will fail immediately. This cannot be undone.</>}</p>
        {revoke && <code className="ltr mt-3 block rounded-lg bg-surface-2 px-3 py-2 font-mono text-[11.5px]">{mask(revoke.secret)}</code>}
      </Modal>

      {/* new webhook */}
      <Modal open={hookOpen} onClose={() => setHookOpen(false)} title={ar ? "نقطة استقبال جديدة" : "New webhook endpoint"}
        footer={<>
          <button onClick={() => setHookOpen(false)} className={btn.ghost}>{t("cancel")}</button>
          <button disabled={!urlOk || newHook.events.length === 0} onClick={() => {
            const h: Hook = { id: `h${Date.now()}`, url: newHook.url.trim(), events: newHook.events, active: true, created: new Date().toISOString(), secret: `whsec_${rnd(24, newHook.url)}` };
            setApi({ ...api, hooks: [...api.hooks, h] });
            setHookOpen(false);
          }} className={btn.primary}><Plus className="size-4" />{ar ? "إضافة" : "Add endpoint"}</button>
        </>}>
        <div className="grid gap-4">
          <div>
            <label htmlFor="wh-url" className={label}>{ar ? "رابط HTTPS" : "HTTPS URL"}</label>
            <input id="wh-url" value={newHook.url} onChange={(e) => setNewHook({ ...newHook, url: e.target.value })} className={cx(field, "ltr font-mono text-[12.5px]", newHook.url.length > 8 && !urlOk && "border-bad/50")} />
          </div>
          <fieldset>
            <legend className={label}>{ar ? "الأحداث" : "Events"}</legend>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {EVENTS.map((e) => (
                <label key={e} className="flex cursor-pointer items-center gap-2.5 py-0.5 text-[12.5px]">
                  <input type="checkbox" checked={newHook.events.includes(e)} onChange={(ev) => setNewHook({ ...newHook, events: ev.target.checked ? [...newHook.events, e] : newHook.events.filter((x) => x !== e) })} className="accent-[#0e2a4f]" />
                  <span className="ltr font-mono text-[11.5px]">{e}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-[12px] text-muted">{ar ? "سيُنشأ سر توقيع خاص بهذه النقطة." : "A signing secret is generated for this endpoint."}</p>
        </div>
      </Modal>
    </>
  );
}
