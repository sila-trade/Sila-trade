"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Anchor, CircleCheck, Clock3, Database, KeyRound, LoaderCircle, RefreshCw, Server, ShieldCheck } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { INTEGRATIONS, fakeHash } from "@/lib/mock";
import { useStore, type State } from "@/lib/store";
import { fmtDate, fmtNum, short } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, PageHeader, Stat, Td, Th, btn, cx } from "@/components/ui";

type SvcState = "ok" | "degraded" | "maintenance";
const SERVICES: { key: string; name: Bi; sub: Bi; p95: number; up: number; state: SvcState; note?: Bi }[] = [
  { key: "api", name: { en: "API gateway", ar: "بوابة الواجهات" }, sub: { en: "REST · webhooks · OAuth 2.1", ar: "REST · ويب هوك · OAuth 2.1" }, p95: 182, up: 99.99, state: "ok" },
  { key: "vault", name: { en: "Document vault", ar: "خزنة المستندات" }, sub: { en: "Encrypted object store · PDF/A-3", ar: "تخزين مشفّر · PDF/A-3" }, p95: 96, up: 99.99, state: "ok" },
  { key: "ledger", name: { en: "Evidence ledger", ar: "سجل الأدلة" }, sub: { en: "Hash chain · Merkle batches", ar: "سلسلة تجزئة · دفعات ميركل" }, p95: 41, up: 100, state: "ok" },
  { key: "sign", name: { en: "Signing service", ar: "خدمة التوقيع" }, sub: { en: "Passkeys · Kuwait Mobile ID (planned)", ar: "مفاتيح المرور · هويتي (مخطط)" }, p95: 238, up: 99.97, state: "ok" },
  { key: "ebl", name: { en: "eBL title registry", ar: "سجل ملكية البوالص" }, sub: { en: "DCSA 3.0 · single-holder rule", ar: "DCSA 3.0 · قاعدة الحائز الواحد" }, p95: 64, up: 99.99, state: "ok" },
  { key: "customs", name: { en: "Customs pre-clearance", ar: "التخليص المسبق" }, sub: { en: "Risk engine · broker packs", ar: "محرك المخاطر · حزم المخلّصين" }, p95: 312, up: 99.95, state: "ok" },
  { key: "notify", name: { en: "Notifications", ar: "الإشعارات" }, sub: { en: "E-mail · SMS · in-app · webhooks", ar: "بريد · رسائل · داخل التطبيق · ويب هوك" }, p95: 120, up: 99.9, state: "ok" },
  { key: "search", name: { en: "Search index", ar: "فهرس البحث" }, sub: { en: "Documents · parties · references", ar: "المستندات · الأطراف · المراجع" }, p95: 540, up: 99.82, state: "degraded", note: { en: "Re-index in progress — results may lag by 2 minutes", ar: "إعادة الفهرسة جارية — قد تتأخر النتائج دقيقتين" } },
  { key: "pay", name: { en: "Payments", ar: "المدفوعات" }, sub: { en: "KNET via licensed provider (sandbox)", ar: "كي نت عبر مزود مرخّص (تجريبي)" }, p95: 410, up: 99.9, state: "maintenance", note: { en: "Provider maintenance window 02:00–03:00 AST", ar: "صيانة لدى المزود 02:00–03:00" } },
];
const SVC: Record<SvcState, { tone: Tone; label: Bi; dot: string }> = {
  ok: { tone: "ok", label: { en: "Operational", ar: "يعمل" }, dot: "bg-ok" },
  degraded: { tone: "warn", label: { en: "Degraded", ar: "أداء منخفض" }, dot: "bg-warn" },
  maintenance: { tone: "info", label: { en: "Maintenance", ar: "صيانة" }, dot: "bg-info" },
};
const INTEG: Record<(typeof INTEGRATIONS)[number]["state"], { tone: Tone; label: Bi }> = {
  live: { tone: "ok", label: { en: "Live", ar: "يعمل" } },
  sandbox: { tone: "info", label: { en: "Sandbox", ar: "بيئة اختبار" } },
  simulator: { tone: "warn", label: { en: "Simulator", ar: "محاكي" } },
  planned: { tone: "neutral", label: { en: "Planned", ar: "مخطط" } },
};

const BATCH_MS = 10 * 60 * 1000;

// One shared 1 s clock for the countdown (0 until the browser takes over).
let clock = 0;
const subscribeClock = (cb: () => void) => {
  const id = setInterval(() => { clock = Date.now(); cb(); }, 1000);
  return () => clearInterval(id);
};
const useNow = () => useSyncExternalStore(subscribeClock, () => (clock ||= Date.now()), () => 0) || null;
const hx = (h: string, i: number, n = 2) => parseInt(h.slice(i, i + n), 16);
// fakeHash output starts with the seed's first characters; mixing the reversed seed in front spreads similar ids.
const mix = (seed: string) => fakeHash(seed.split("").reverse().join("") + seed);

function queues(s: State): { label: Bi; n: number; hint: Bi }[] {
  return [
    { label: { en: "Customs review queue", ar: "قائمة المراجعة الجمركية" }, n: s.filings.filter((f) => ["submitted", "review"].includes(f.status) || (f.status === "rfi" && !!f.rfi?.response)).length, hint: { en: "SLA 4 h", ar: "مهلة 4 ساعات" } },
    { label: { en: "Information requests with filers", ar: "طلبات معلومات لدى المقدمين" }, n: s.filings.filter((f) => f.status === "rfi" && !f.rfi?.response).length, hint: { en: "awaiting company", ar: "بانتظار الشركة" } },
    { label: { en: "Inspections open", ar: "فحوصات مفتوحة" }, n: s.filings.filter((f) => f.status === "inspection").length, hint: { en: "at border / port", ar: "في المنفذ" } },
    { label: { en: "Envelopes awaiting acceptance", ar: "مظاريف بانتظار القبول" }, n: s.envelopes.filter((e) => e.status === "awaiting").length, hint: { en: "title in transit", ar: "ملكية قيد النقل" } },
    { label: { en: "Envelope drafts", ar: "مسودات المظاريف" }, n: s.envelopes.filter((e) => e.status === "draft").length, hint: { en: "not yet signed", ar: "لم توقّع بعد" } },
    { label: { en: "eBL surrender requests", ar: "طلبات تسليم البوالص" }, n: s.ebls.filter((b) => b.state === "SURRENDER_FOR_DELIVERY_REQUESTED").length, hint: { en: "with carrier", ar: "لدى الناقل" } },
    { label: { en: "Company verifications", ar: "التحقق من الشركات" }, n: s.verifications.filter((v) => v.state === "pending_review" || v.state === "queued").length, hint: { en: "operator review", ar: "مراجعة المشغّل" } },
    { label: { en: "Unread notifications", ar: "إشعارات غير مقروءة" }, n: s.notices.filter((n) => !n.read).length, hint: { en: "all workspaces", ar: "كل المساحات" } },
  ];
}

export default function AdminHome() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const s = useStore();
  const now = useNow();
  const [tick, setTick] = useState(0);
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const runCheck = () => {
    setChecking(true);
    setTimeout(() => { setTick((t) => t + 1); setCheckedAt(new Date().toISOString()); setChecking(false); }, 1200);
  };

  const svc = useMemo(() => SERVICES.map((x) => {
    const h = mix(`${x.key}:${tick}`);
    const p95 = Math.round(x.p95 * (0.9 + (hx(h, 0) % 20) / 100));
    const bars = Array.from({ length: 30 }, (_, i) => {
      const v = hx(h, (i * 2) % 60);
      const incident = (x.state === "degraded" && i >= 27) || (x.state === "maintenance" && i === 29) || (x.key === "notify" && i === 12);
      return { v: 30 + (v % 70), incident };
    });
    return { ...x, p95, bars };
  }), [tick]);

  const pendingEvents = s.envelopes.reduce((a, e) => a + e.events.filter((x) => !x.anchored).length, 0);
  const anchoredEvents = s.envelopes.reduce((a, e) => a + e.events.filter((x) => x.anchored).length, 0);
  const q = queues(s);
  const qMax = Math.max(1, ...q.map((x) => x.n));

  const batchStart = now ? Math.floor(now / BATCH_MS) * BATCH_MS : 0;
  const left = now ? Math.max(0, Math.round((batchStart + BATCH_MS - now) / 1000)) : 0;
  const mmss = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const batches = now ? Array.from({ length: 6 }, (_, i) => {
    const t = batchStart - i * BATCH_MS;
    const d = new Date(t);
    const p = (n: number) => String(n).padStart(2, "0");
    const id = `AB-${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}`;
    const h = mix(id);
    return { id, at: new Date(t + 38000).toISOString(), events: 900 + (hx(h, 0, 3) % 700), root: h, lag: 30 + (hx(h, 4) % 40) };
  }) : [];

  const ok = svc.filter((x) => x.state === "ok").length;

  return (
    <>
      <PageHeader
        eyebrow={tx("Operator · system health", "المشغّل · حالة النظام")}
        icon="health"
        title={lang === "ar" ? <>حالة <em>النظام</em></> : <>System <em>health</em></>}
        sub={tx("Hosted in Kuwait across two availability zones. Point-in-time backups every 5 minutes; every consequential action is sealed into the evidence ledger.", "مستضاف في الكويت عبر منطقتي توافر. نسخ احتياطي كل 5 دقائق، وكل إجراء مهم يُختم في سجل الأدلة.")}
        actions={
          <>
            <span className="text-[12px] text-muted">{checkedAt ? <>{tx("Last check", "آخر فحص")} {fmtDate(checkedAt, lang, true)}</> : tx("Probes every 60 s", "فحص تلقائي كل 60 ثانية")}</span>
            <button onClick={runCheck} disabled={checking} className={btn.secondary}>
              {checking ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}{tx("Run health check", "تشغيل الفحص")}
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={tx("Availability · 30 days", "التوافر · 30 يوماً")} value={<span className="lining-nums">99.97%</span>} hint={tx(`${ok} of ${svc.length} services operational`, `${ok} من ${svc.length} خدمات تعمل`)} tone="ok" icon="health" />
        <Stat label={tx("API latency p95", "زمن الاستجابة p95")} value={<span className="ltr lining-nums">{svc[0].p95}<span className="text-[20px] text-muted"> ms</span></span>} hint={tx("Target < 300 ms", "الهدف < 300 مللي ثانية")} icon="api" />
        <Stat label={tx("Next anchor batch", "دفعة التثبيت التالية")} value={<span className="ltr lining-nums">{now ? mmss : "—"}</span>} hint={tx(`${pendingEvents} events waiting`, `${pendingEvents} أحداث بالانتظار`)} tone={pendingEvents ? "warn" : "ok"} icon="archive" />
        <Stat label={tx("Webhook delivery", "تسليم الويب هوك")} value={<span className="lining-nums">99.6%</span>} hint={tx("Retries with back-off · 24 h", "إعادة المحاولة · 24 ساعة")} icon="stats" />
      </div>

      {/* services */}
      <Card className="mt-6">
        <CardHeader eyebrow={tx("Services", "الخدمات")} title={tx("Service status", "حالة الخدمات")}
          sub={tx("Daily status over the last 30 days. Latency is p95 across both zones.", "الحالة اليومية خلال 30 يوماً. زمن الاستجابة p95 عبر المنطقتين.")}
          action={<Badge tone={ok === svc.length ? "ok" : "warn"}>{ok === svc.length ? tx("All operational", "كل الخدمات تعمل") : tx("Partial degradation", "انخفاض جزئي")}</Badge>} />
        <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
          {svc.map((x) => (
            <div key={x.key} className={cx("bg-surface-solid/80 p-5 transition", checking && "opacity-60")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cx("size-2 rounded-full", SVC[x.state].dot, x.state !== "ok" && "animate-pulse")} />
                    <span className="truncate text-[13.5px] font-semibold">{L(x.name)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-muted">{L(x.sub)}</div>
                </div>
                <Badge tone={SVC[x.state].tone}>{L(SVC[x.state].label)}</Badge>
              </div>
              <div className="mt-4 flex h-8 items-end gap-[3px]" aria-hidden>
                {x.bars.map((bar, i) => (
                  <span key={i} className={cx("flex-1 rounded-[2px]", bar.incident ? "bg-warn/70" : "bg-sea-300/70")} style={{ height: `${bar.v}%` }} />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted">
                <span className="ltr font-mono">KW-1a · KW-1b</span>
                <span><span className="ltr font-mono text-fg">{x.p95} ms</span> · <span className="ltr font-mono text-fg">{x.up}%</span></span>
              </div>
              {x.note && <p className="mt-2 text-[11.5px] text-warn">{L(x.note)}</p>}
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* anchoring */}
        <Card>
          <CardHeader eyebrow={tx("Evidence ledger", "سجل الأدلة")} title={tx("Anchoring batches", "دفعات التثبيت")}
            sub={tx("Events are sealed into a Merkle batch every 10 minutes and time-stamped by two independent authorities.", "تُختم الأحداث في دفعة ميركل كل 10 دقائق وتُختم زمنياً لدى جهتين مستقلتين.")}
            action={<span className="inline-flex items-center gap-1.5 text-[12px] text-muted"><Anchor className="size-3.5 text-sea-500" /><span className="ltr font-mono">{fmtNum(anchoredEvents, lang)}</span></span>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line"><tr>
                <Th>{tx("Batch", "الدفعة")}</Th><Th>{tx("Events", "الأحداث")}</Th><Th>{tx("Merkle root", "جذر ميركل")}</Th><Th>{tx("Authorities", "الجهات")}</Th><Th>{tx("Status", "الحالة")}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                <tr className="bg-warn-soft/40">
                  <Td><span className="ltr font-mono text-[12px] font-semibold">{tx("open", "مفتوحة")}</span></Td>
                  <Td className="tabular-nums">{pendingEvents}</Td>
                  <Td><span className="text-[12px] text-muted">{tx("collecting…", "قيد التجميع…")}</span></Td>
                  <Td><span className="text-[12px] text-muted">—</span></Td>
                  <Td><span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-warn"><Clock3 className="size-3.5" /><span className="ltr font-mono">{now ? mmss : "—"}</span></span></Td>
                </tr>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <Td><div className="ltr whitespace-nowrap font-mono text-[12px] font-semibold">{b.id}</div><div className="whitespace-nowrap text-[11px] text-faint">{fmtDate(b.at, lang, true)}</div></Td>
                    <Td className="tabular-nums">{fmtNum(b.events, lang)}</Td>
                    <Td><span className="ltr whitespace-nowrap font-mono text-[11.5px] text-muted">{short(b.root)}</span></Td>
                    <Td><span className="ltr whitespace-nowrap font-mono text-[11px] text-muted" title="KW-TSA-01 · EU-QTSP-07">KW · EU</span></Td>
                    <Td><span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-ok"><CircleCheck className="size-3.5" />{tx("Anchored", "مثبّتة")} <span className="ltr font-mono text-[11px] text-faint">+{b.lag}s</span></span></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* queues */}
        <Card>
          <CardHeader eyebrow={tx("Live from the store", "مباشر من البيانات")} title={tx("Queue depths", "أعماق القوائم")} sub={tx("Work waiting across all tenants right now.", "العمل المنتظر عبر جميع الجهات الآن.")} />
          <ul className="divide-y divide-line">
            {q.map((x) => (
              <li key={x.label.en} className="px-5 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium">{L(x.label)}</span>
                  <span className="display text-[22px] leading-none lining-nums tabular-nums text-navy-800">{x.n}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <span className="block h-full rounded-full bg-sea-400 transition-all" style={{ width: `${(x.n / qMax) * 100}%` }} />
                  </span>
                  <span className="w-28 shrink-0 text-end text-[11px] text-faint">{L(x.hint)}</span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader eyebrow={tx("Connections", "الروابط")} title={tx("Integrations", "التكاملات")} sub={tx("External systems and their current stage.", "الأنظمة الخارجية ومرحلتها الحالية.")} />
          <ul className="divide-y divide-line">
            {INTEGRATIONS.map((i) => (
              <li key={i.name.en} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium">{L(i.name)}</div>
                  <div className="text-[12px] text-muted">{L(i.note)}</div>
                </div>
                <Badge tone={INTEG[i.state].tone}>{L(INTEG[i.state].label)}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader eyebrow={tx("Residency & continuity", "الإقامة والاستمرارية")} title={tx("Data protection", "حماية البيانات")} />
          <dl className="divide-y divide-line text-[13px]">
            {[
              { icon: Server, k: tx("Region", "المنطقة"), v: tx("Kuwait · two availability zones (KW-1a, KW-1b)", "الكويت · منطقتا توافر (KW-1a، KW-1b)") },
              { icon: Database, k: tx("Backups", "النسخ الاحتياطي"), v: tx("Point-in-time every 5 min · RPO 5 min · RTO 1 h", "كل 5 دقائق · RPO 5 دقائق · RTO ساعة") },
              { icon: KeyRound, k: tx("Encryption", "التشفير"), v: tx("AES-256 at rest · TLS 1.3 · keys in HSM (FIPS 140-3 L3)", "AES-256 للتخزين · TLS 1.3 · المفاتيح في HSM") },
              { icon: ShieldCheck, k: tx("Last restore drill", "آخر اختبار استعادة"), v: tx("21 Sep 2026 · passed in 38 min", "21 سبتمبر 2026 · نجح خلال 38 دقيقة") },
            ].map((r) => (
              <div key={r.k} className="flex gap-3 px-5 py-3.5">
                <r.icon className="mt-0.5 size-4 shrink-0 text-sea-500" />
                <div className="min-w-0"><dt className="eyebrow text-faint">{r.k}</dt><dd className="mt-1 text-fg">{r.v}</dd></div>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
