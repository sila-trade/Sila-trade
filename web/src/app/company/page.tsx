"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FilePlus2, Landmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { EBL_STATE, FILING_STATUS } from "@/lib/labels";
import { fmtDate, fmtKwd, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Empty, Flag, Icon3D, PageHeader, Stat, btn, cx } from "@/components/ui";

const KWD_PER_UNIT = 0.3;

type Task = { key: string; href: string; icon: string; kind: Bi; title: string; sub: string; tone: Tone; at: string; cta: Bi };
type Activity = { key: string; at: string; href: string; source: Bi; ref: string; text: Bi; actor: Bi; tone: Tone };

export default function CompanyDashboard() {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const me = s.companies.me;
  const nm = (id: string): Bi => s.companies[id]?.name ?? { en: id, ar: id };

  const awaiting = s.envelopes.filter((e) => e.status === "awaiting" && e.to === "me");
  const drafts = s.envelopes.filter((e) => e.folder === "drafts");
  const myFilings = s.filings.filter((f) => f.importer === "me");
  const rfi = myFilings.filter((f) => f.status === "rfi" && !f.rfi?.response);
  const inspection = myFilings.filter((f) => f.status === "inspection");
  const openFilings = myFilings.filter((f) => !["accepted", "rejected", "draft"].includes(f.status));
  const held = s.ebls.filter((b) => b.holder === "me" && b.state === "ISSUED");
  const myEbls = s.ebls.filter((b) => b.holder === "me" || b.shipper === "me" || b.history.some((h) => h.actor === "me" || h.to === "me"));

  const tasks: Task[] = [
    ...awaiting.map((e): Task => ({
      key: e.id, href: `/company/envelope/?id=${e.id}`, icon: "inbox", tone: "warn", at: e.date,
      kind: { en: "Accept or return", ar: "قبول أو إعادة" },
      title: L(e.subject), sub: `${L(nm(e.from))} · ${e.docs.some((d) => d.cls === "full") ? (ar ? "يتضمن مستند ملكية" : "includes a title document") : `${e.docs.length} ${ar ? "مستندات" : "documents"}`}`,
      cta: { en: "Review", ar: "مراجعة" },
    })),
    ...rfi.map((f): Task => ({
      key: f.id, href: `/company/filing/?id=${f.id}`, icon: "filings", tone: "warn", at: f.rfi?.at ?? f.submitted,
      kind: { en: "Customs information request", ar: "طلب معلومات من الجمارك" },
      title: ar ? `الجمارك تطلب معلومات — ${f.id}` : `Customs requested information — ${f.id}`,
      sub: f.rfi?.message ?? L(f.goods),
      cta: { en: "Respond", ar: "الرد" },
    })),
    ...inspection.map((f): Task => ({
      key: f.id, href: `/company/filing/?id=${f.id}`, icon: "queue", tone: "mark", at: f.inspection?.at ?? f.submitted,
      kind: { en: "Inspection scheduled", ar: "فحص مجدول" },
      title: `${f.id} · ${L(f.goods)}`, sub: f.inspection?.location ?? L(f.port),
      cta: { en: "Details", ar: "التفاصيل" },
    })),
    ...drafts.map((e): Task => ({
      key: e.id, href: `/company/envelope/?id=${e.id}`, icon: "drafts", tone: "neutral", at: e.date,
      kind: { en: "Draft ready to sign", ar: "مسودة جاهزة للتوقيع" },
      title: L(e.subject), sub: `${t("to")} ${L(nm(e.to))} · ${fmtNum(e.price, lang)} ${t("units")}`,
      cta: { en: "Sign", ar: "توقيع" },
    })),
  ];

  const activity: Activity[] = [
    ...s.envelopes.flatMap((e) => e.events.map((ev): Activity => ({
      key: `${e.id}-${ev.seq}`, at: ev.at, href: `/company/envelope/?id=${e.id}`, source: { en: "Envelope", ar: "مظروف" }, ref: e.id, text: ev.action, actor: ev.actor, tone: ev.anchored ? "info" : "warn",
    }))),
    ...myFilings.flatMap((f) => f.history.map((h, i): Activity => ({
      key: `${f.id}-${i}`, at: h.at, href: `/company/filing/?id=${f.id}`, source: { en: "Customs", ar: "الجمارك" }, ref: f.id, text: h.text, actor: h.actor,
      tone: h.kind === "decision" ? (f.decision?.type === "rejected" ? "bad" : "ok") : h.kind === "rfi" ? "warn" : h.kind === "inspection" ? "mark" : "info",
    }))),
    ...myEbls.flatMap((b) => b.history.map((h, i): Activity => ({
      key: `${b.blNo}-${i}`, at: h.at, href: `/company/bl/?no=${b.blNo}`, source: { en: "eBL", ar: "بوليصة" }, ref: b.blNo, text: h.action, actor: nm(h.actor), tone: "mark",
    }))),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  const shortcuts = [
    { href: "/company/envelopes/new", icon: "sent", label: t("newEnvelope"), sub: { en: "Send documents under signature", ar: "إرسال مستندات موقّعة" } },
    { href: "/company/filings/new", icon: "filings", label: ar ? "بيان تخليص مسبق" : "Pre-clearance filing", sub: { en: "File with Kuwait Customs before arrival", ar: "التقديم للجمارك قبل الوصول" } },
    { href: "/company/ebl", icon: "ebl", label: t("navEbl"), sub: { en: "Transfer, endorse or surrender", ar: "نقل أو تظهير أو تسليم" } },
    { href: "/verify/", icon: "verify", label: t("verifyDoc"), sub: { en: "Check any document's fingerprint", ar: "تحقق من بصمة أي مستند" } },
  ];

  const today = new Date().toISOString();

  return (
    <>
      <PageHeader
        eyebrow={`${L(me.name)} · ${me.cr ?? ""}`}
        icon="compass"
        title={ar ? <>مكتب <em>التجارة</em></> : <>Trade <em>desk</em></>}
        sub={<>{fmtDate(today, lang)} · <span className="ltr font-mono text-[12px] text-faint">29.3759° N · 47.9774° E</span></>}
        actions={<>
          <Link href="/company/filings/new" className={btn.secondary}><Landmark className="size-4" />{ar ? "بيان مسبق جديد" : "New pre-clearance filing"}</Link>
          <Link href="/company/envelopes/new" className={btn.primary}><FilePlus2 className="size-4" />{t("newEnvelope")}</Link>
        </>}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Link href="/company/inbox" className="block h-full [&>div]:h-full"><Stat icon="inbox" label={ar ? "بانتظار قبولكم" : "Awaiting your acceptance"} value={fmtNum(awaiting.length, lang)} tone={awaiting.length ? "warn" : "ok"}
          hint={awaiting.length ? (ar ? "مظاريف واردة تحتاج قراراً" : "Incoming envelopes need a decision") : (ar ? "لا شيء معلّق" : "Nothing pending")} /></Link>
        <Link href="/company/ebl" className="block h-full [&>div]:h-full"><Stat icon="ebl" label={ar ? "بوالص في حيازتكم" : "eBLs you hold"} value={fmtNum(held.length, lang)} tone="mark"
          hint={ar ? "قابلة للنقل أو التظهير أو التسليم" : "Transferable, endorsable, surrenderable"} /></Link>
        <Link href="/company/filings" className="block h-full [&>div]:h-full"><Stat icon="filings" label={ar ? "بيانات جمركية مفتوحة" : "Open customs filings"} value={fmtNum(openFilings.length, lang)} tone={rfi.length ? "warn" : "info"}
          hint={rfi.length ? (ar ? `${fmtNum(rfi.length, lang)} بانتظار ردكم` : `${fmtNum(rfi.length, lang)} awaiting your response`) : (ar ? "لا توجد طلبات معلّقة" : "No open requests")} /></Link>
        <Link href="/company/sent" className="block h-full [&>div]:h-full"><Stat icon="documents" label={ar ? "مستندات متبادلة" : "Documents exchanged"} value={fmtNum(s.envelopes.filter((e) => e.status !== "draft").reduce((n, e) => n + e.docs.length, 0), lang)}
          hint={ar ? `عبر ${fmtNum(s.envelopes.filter((e) => e.status !== "draft").length, lang)} مظاريف موقّعة` : `across ${fmtNum(s.envelopes.filter((e) => e.status !== "draft").length, lang)} signed envelopes`} /></Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* needs your action */}
        <Card>
          <CardHeader eyebrow={ar ? "الأولوية" : "Priority"} title={t("tasks")}
            sub={tasks.length ? (ar ? `${fmtNum(tasks.length, lang)} عناصر مرتبة حسب الأهمية` : `${fmtNum(tasks.length, lang)} items, most urgent first`) : undefined}
            action={<Dots n={4} active={Math.min(tasks.length, 3)} className="mt-1 text-faint" />} />
          {tasks.length === 0 ? (
            <Empty icon="verify" title={ar ? "لا شيء بانتظاركم" : "You are all caught up"} sub={ar ? "ستظهر هنا المظاريف وطلبات الجمارك التي تحتاج إجراءً." : "Envelopes and customs requests that need you will appear here."} />
          ) : (
            <ul className="divide-y divide-line">
              {tasks.map((x) => (
                <li key={x.key + x.icon}>
                  <Link href={x.href} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/60">
                    <Icon3D name={x.icon} className="size-11 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={x.tone}>{L(x.kind)}</Badge>
                        <span className="text-[11.5px] text-faint">{fmtDate(x.at, lang, true)}</span>
                      </div>
                      <div className="mt-1.5 truncate text-[13.5px] font-semibold text-fg">{x.title}</div>
                      <div className="truncate text-[12.5px] text-muted">{x.sub}</div>
                    </div>
                    <span className="hidden shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent-text sm:inline-flex">
                      {L(x.cta)}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* units + shortcuts */}
        <div className="min-w-0 space-y-6">
          <Card className="overflow-hidden">
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <div className="eyebrow text-faint">{ar ? "الوحدات المتاحة" : "Units available"}</div>
                <div className="display mt-2 text-[46px] leading-none tabular-nums">{fmtNum(s.units, lang)}</div>
                <div className="mt-2 text-[12px] text-muted"><span className="ltr">≈ {fmtKwd(s.units * KWD_PER_UNIT, lang)}</span> · {ar ? "الوحدة = 0.300 د.ك" : "1 unit = KWD 0.300"}</div>
              </div>
              <Icon3D name="billing" className="size-16 shrink-0" />
            </div>
            <ul className="divide-y divide-line border-t border-line text-[12.5px]">
              {s.unitLog.slice(0, 3).map((u, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <span className="min-w-0 truncate text-muted">{L(u.text)}</span>
                  <span className={cx("ltr shrink-0 font-semibold tabular-nums", u.amount > 0 ? "text-ok" : "text-fg")}>{u.amount > 0 ? `+${fmtNum(u.amount, lang)}` : fmtNum(u.amount, lang)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
              {s.units < 100 ? <span className="text-[12px] font-medium text-bad">{ar ? "الرصيد منخفض" : "Low balance"}</span> : <span className="text-[12px] text-faint">{ar ? "آخر 3 حركات" : "Last 3 movements"}</span>}
              <Link href="/company/billing" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent-text hover:text-navy-800">{ar ? "شراء وحدات" : "Buy units"}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {shortcuts.map((x) => (
              <Link key={x.href} href={x.href} className="glass group rounded-2xl p-4 transition hover:border-sea-400">
                <Icon3D name={x.icon} className="size-11" />
                <div className="mt-3 text-[13px] font-semibold leading-snug text-fg">{x.label}</div>
                <div className="mt-0.5 text-[11.5px] leading-snug text-muted">{L(x.sub)}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* recent activity */}
        <Card>
          <CardHeader eyebrow={t("evidence")} title={t("activity")} sub={ar ? "من سجل الأدلة وسجلات الجمارك والبوالص" : "From the evidence ledger, customs and eBL records"} />
          <ol className="relative px-5 py-5">
            {activity.map((a, i) => (
              <li key={a.key} className="relative pb-5 ps-6 last:pb-0">
                {i < activity.length - 1 && <span className="absolute start-[5px] top-3 h-full w-px bg-line" />}
                <span className={cx("absolute start-0 top-1.5 size-[11px] rounded-full border-2 bg-white", {
                  ok: "border-ok", warn: "border-warn", bad: "border-bad", info: "border-sea-500", mark: "border-mark", neutral: "border-faint",
                }[a.tone])} />
                <Link href={a.href} className="group block">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-faint">
                    <span className="eyebrow">{L(a.source)}</span>
                    <span className="ltr font-mono">{a.ref}</span>
                    <span>· {fmtDate(a.at, lang, true)}</span>
                  </div>
                  <div className="mt-0.5 text-[13px] font-medium text-fg group-hover:text-accent-text">{L(a.text)}</div>
                  <div className="text-[12px] text-muted">{L(a.actor)}</div>
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <div className="min-w-0 space-y-6">
          {/* customs filings */}
          <Card>
            <CardHeader eyebrow={ar ? "الجمارك الكويتية" : "Kuwait Customs"} title={ar ? "بيانات التخليص المسبق" : "Pre-clearance filings"}
              action={<Link href="/company/filings" className="text-[12px] font-semibold text-accent-text hover:text-navy-800">{t("viewAll")}</Link>} />
            <ul className="divide-y divide-line">
              {myFilings.slice(0, 4).map((f) => (
                <li key={f.id}>
                  <Link href={`/company/filing/?id=${f.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/60">
                    <div className="min-w-0 flex-1">
                      <div className="ltr truncate font-mono text-[12.5px] font-semibold text-fg">{f.id}</div>
                      <div className="truncate text-[12px] text-muted"><Flag cc={s.companies[f.exporter]?.country ?? "KW"} /> {L(f.goods)} · {L(f.port)}</div>
                    </div>
                    <Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge>
                  </Link>
                </li>
              ))}
              {myFilings.length === 0 && <li className="px-5 py-6 text-center text-[13px] text-muted">{ar ? "لا توجد بيانات بعد." : "No filings yet."}</li>}
            </ul>
          </Card>

          {/* bills of lading */}
          <Card>
            <CardHeader eyebrow="DCSA 3.0" title={t("navEbl")}
              action={<Link href="/company/ebl" className="text-[12px] font-semibold text-accent-text hover:text-navy-800">{t("viewAll")}</Link>} />
            <ul className="divide-y divide-line">
              {myEbls.slice(0, 4).map((b) => (
                <li key={b.blNo}>
                  <Link href={`/company/bl/?no=${b.blNo}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/60">
                    <div className="min-w-0 flex-1">
                      <div className="ltr truncate font-mono text-[12.5px] font-semibold text-fg">{b.blNo}</div>
                      <div className="truncate text-[12px] text-muted">{L(b.pol)} <ArrowRight className="inline size-3 text-faint rtl:-scale-x-100" /> {L(b.pod)} · {t("holder")}: {b.holder === "me" ? (ar ? "أنتم" : "you") : L(nm(b.holder))}</div>
                    </div>
                    <Badge tone={EBL_STATE[b.state].tone}>{L(EBL_STATE[b.state].label)}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

        </div>
      </div>
    </>
  );
}
