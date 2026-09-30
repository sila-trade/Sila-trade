"use client";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Download, TriangleAlert } from "lucide-react";
import { GOV_BY_PORT, GOV_DAILY } from "@/lib/mock";
import { FILING_STATUS } from "@/lib/labels";
import { useStore } from "@/lib/store";
import { fmtDate, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Empty, PageHeader, Stat, btn, cx } from "@/components/ui";
import { DailyBars, ShareRows, StackBar } from "@/components/gov/bars";
import { GovFilingsTable, reviewHref } from "@/components/gov/filings-table";
import {
  DAY, HOUR, PORT_INFO, SLA_BREACH_H, actionable, ageMs, alertsFor, awaitingFiler, decisionMs, fmtDay, fmtDur, fmtHours, fmtWeekday, isDecided,
  isOpen, kwDay, mean, median, responseIn, useNow,
} from "@/components/gov/desk-data";
import { DutyStrip, Marked, toneFill } from "@/components/gov/desk-ui";

export default function GovOverview() {
  const s = useStore();
  const now = useNow();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const all = s.filings.filter((f) => f.status !== "draft");
  const open = all.filter(isOpen);
  const awaiting = all.filter((f) => f.status === "submitted");
  const unassigned = awaiting.filter((f) => !f.assignee);
  const inReview = all.filter((f) => f.status === "review");
  const rfi = all.filter(awaitingFiler);
  const responses = all.filter(responseIn);
  const inspection = all.filter((f) => f.status === "inspection");
  const decided = all.filter(isDecided).sort((a, b) => (b.decision?.at ?? "").localeCompare(a.decision?.at ?? ""));
  const today = kwDay(now);
  const clearedToday = decided.filter((f) => f.decision?.type === "accepted" && kwDay(Date.parse(f.decision.at)) === today);
  const clearedWeek = decided.filter((f) => f.decision?.type === "accepted" && now - Date.parse(f.decision.at) < 7 * DAY);
  const times = decided.map(decisionMs).filter((x): x is number => x !== undefined);
  const breached = open.filter((f) => !awaitingFiler(f) && ageMs(f, now) > SLA_BREACH_H * HOUR);

  const queue = actionable(all).slice(0, 6);
  const alerts = alertsFor(all, now).slice(0, 4);

  const dayT = (i: number) => now - (GOV_DAILY.length - 1 - i) * DAY;
  const labels = GOV_DAILY.map((_, i) => fmtDay(dayT(i), lang));
  const tips = GOV_DAILY.map((_, i) => `${fmtWeekday(dayT(i), lang)} ${fmtDay(dayT(i), lang)}`);
  const week = GOV_DAILY.slice(-7).reduce((a, c) => a + c, 0);
  const prevWeek = GOV_DAILY.slice(-14, -7).reduce((a, c) => a + c, 0);
  const wow = prevWeek ? ((week - prevWeek) / prevWeek) * 100 : 0;

  const bands = { ok: 0, warn: 0, bad: 0 };
  for (const f of open) bands[f.riskScore >= 60 ? "bad" : f.riskScore >= 30 ? "warn" : "ok"] += 1;

  const stats: { href: string; label: string; value: React.ReactNode; hint: React.ReactNode; icon: string; tone?: "ok" | "warn" | "bad" | "info" }[] = [
    { href: "/gov/queue/?tab=unassigned", label: tx("Awaiting review", "بانتظار المراجعة"), value: awaiting.length, icon: "inbox",
      hint: unassigned.length ? tx(`${unassigned.length} unassigned`, `${unassigned.length} غير مسندة`) : tx("All assigned", "جميعها مسندة"), tone: unassigned.length ? "info" : undefined },
    { href: "/gov/queue/?tab=mine", label: tx("In review", "قيد المراجعة"), value: inReview.length, icon: "queue",
      hint: breached.length ? tx(`${breached.length} past the 48 h SLA`, `${breached.length} تجاوزت مهلة 48 ساعة`) : tx("Within SLA", "ضمن مهلة الخدمة"), tone: breached.length ? "bad" : "ok" },
    { href: "/gov/queue/?tab=awaiting", label: tx("Info requested", "طلبات معلومات"), value: rfi.length, icon: "sent",
      hint: responses.length ? tx(`${responses.length} response${responses.length === 1 ? "" : "s"} received`, `${responses.length} رد مستلم`) : tx("Waiting on filers", "بانتظار مقدمي البيانات"), tone: responses.length ? "info" : "warn" },
    { href: "/gov/queue/?tab=inspection", label: tx("Inspections", "عمليات الفحص"), value: inspection.length, icon: "verify",
      hint: tx("Result not yet recorded", "لم تُسجل النتيجة بعد") },
    { href: "/gov/queue/?tab=decided", label: tx("Cleared today", "مُفرج عنها اليوم"), value: clearedToday.length, icon: "filings",
      hint: tx(`${clearedWeek.length} in the last 7 days`, `${clearedWeek.length} خلال آخر 7 أيام`), tone: "ok" },
    { href: "/gov/statistics", label: tx("Avg. decision time", "متوسط زمن القرار"), value: fmtHours(mean(times), lang), icon: "stats",
      hint: times.length ? tx(`Median ${fmtHours(median(times), lang)} · ${times.length} decisions`, `الوسيط ${fmtHours(median(times), lang)} · ${times.length} قرارات`) : tx("No decisions yet", "لا توجد قرارات بعد") },
  ];

  return (
    <>
      <PageHeader
        eyebrow={tx("Kuwait General Administration of Customs · pre-clearance", "الإدارة العامة للجمارك · التخليص المسبق")}
        title={lang === "ar" ? <>نظرة <em>القيادة</em></> : <>Command <em>overview</em></>}
        sub={tx("Pre-arrival filings reach customs before the cargo, with signed documents and verified parties. Work the queue by risk; every decision is signed and returned to the filer.",
          "تصل البيانات المسبقة إلى الجمارك قبل الشحنة، مع مستندات موقّعة وأطراف موثّقة. عالج القائمة حسب المخاطر؛ كل قرار موقّع ويُعاد إلى مقدم البيان.")}
        icon="overview"
        actions={<>
          <Link href="/gov/filings" className={btn.secondary}><Download className="size-4" />{tx("Filings register", "سجل البيانات")}</Link>
          <Link href="/gov/queue" className={btn.primary}>{tx("Open review queue", "فتح قائمة المراجعة")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
        </>}
      />

      <DutyStrip now={now} />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {stats.map((x) => (
          <Link key={x.href} href={x.href} className="group block rounded-2xl transition hover:-translate-y-0.5 focus-visible:-translate-y-0.5">
            <Stat label={x.label} value={x.value} hint={x.hint} icon={x.icon} tone={x.tone} />
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="min-w-0">
          <CardHeader
            eyebrow={tx("Sorted by risk score", "مرتبة حسب درجة المخاطر")}
            title={<Marked icon="queue">{tx("Priority queue", "قائمة الأولوية")}</Marked>}
            sub={tx("Open work for customs — excludes cases waiting on the filer.", "العمل المفتوح لدى الجمارك — باستثناء ما ينتظر رد مقدم البيان.")}
            action={<Link href="/gov/queue" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent-text hover:text-navy-800">{tx("Full queue", "القائمة كاملة")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>}
          />
          <GovFilingsTable rows={queue} cols={["ref", "parties", "risk", "stage", "sla", "open"]}
            empty={<Empty icon="queue" title={tx("The queue is clear", "القائمة فارغة")} sub={tx("New filings appear here the moment they are submitted.", "تظهر البيانات الجديدة هنا فور تقديمها.")} />} />
          <div className="border-t border-line px-5 py-4">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <span className="eyebrow text-faint">{tx("Open cases by lane", "القضايا المفتوحة حسب المسار")}</span>
              <span className="text-[12px] tabular-nums text-muted">{open.length} {tx("open", "مفتوحة")}</span>
            </div>
            <StackBar parts={[
              { key: "bad", label: tx("Red lane · score ≥ 60", "المسار الأحمر · 60 فأكثر"), value: bands.bad, tone: "bad" },
              { key: "warn", label: tx("Yellow lane · 30–59", "المسار الأصفر · 30–59"), value: bands.warn, tone: "warn" },
              { key: "ok", label: tx("Green lane · below 30", "المسار الأخضر · أقل من 30"), value: bands.ok, tone: "ok" },
            ]} />
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader
            eyebrow={tx("Needs attention", "تتطلب الانتباه")}
            title={<Marked icon="health">{tx("High-risk alerts", "تنبيهات المخاطر العالية")}</Marked>}
            action={alerts.length ? <Badge tone="bad">{alerts.length}</Badge> : undefined}
          />
          {alerts.length === 0 ? (
            <Empty icon="verify" title={tx("No active alerts", "لا توجد تنبيهات")} sub={tx("No open filing has a failed check, red-lane score or SLA breach.", "لا يوجد بيان مفتوح بفحص فاشل أو درجة حمراء أو تجاوز للمهلة.")} />
          ) : (
            <ul className="divide-y divide-line">
              {alerts.map((a) => (
                <li key={a.f.id}>
                  <Link href={reviewHref(a.f.id)} className="group relative flex gap-3 px-5 py-4 transition hover:bg-white/45">
                    <span className={cx("absolute inset-y-4 start-0 w-[2px] rounded-full", toneFill(a.tone))} />
                    <TriangleAlert className={cx("mt-0.5 size-4 shrink-0", a.tone === "bad" ? "text-bad" : "text-warn")} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="ltr font-mono text-[13px] font-semibold text-navy-800">{a.f.id}</span>
                        <span className="text-[11.5px] tabular-nums text-faint">{tx("score", "الدرجة")} <span className="ltr font-mono text-muted">{a.f.riskScore}</span></span>
                      </div>
                      <div className="mt-0.5 truncate text-[12.5px] text-muted">{L(a.f.goods)} · {s.companies[a.f.exporter] ? L(s.companies[a.f.exporter].name) : a.f.exporter}</div>
                      <ul className="mt-2 space-y-1">
                        {a.reasons.slice(0, 3).map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-[12px] text-fg">
                            <span className={cx("mt-[7px] size-1 shrink-0 rounded-full", toneFill(r.tone))} />{L(r.text)}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <ChevronRight className="mt-0.5 size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="min-w-0">
          <CardHeader
            eyebrow={tx("National · all channels", "على المستوى الوطني · كل القنوات")}
            title={tx("Filings received per day", "البيانات المستلمة يومياً")}
            sub={tx("Last 14 days. The dark column is today.", "آخر 14 يوماً. العمود الداكن هو اليوم.")}
            action={
              <div className="shrink-0 text-end">
                <div className="display text-[26px] leading-none tabular-nums">{fmtNum(GOV_DAILY.at(-1) ?? 0, lang)}</div>
                <div className={cx("mt-1 text-[11.5px] tabular-nums", wow >= 0 ? "text-ok" : "text-bad")}>{wow >= 0 ? "+" : ""}{wow.toFixed(1)}% {tx("week on week", "مقارنة بالأسبوع السابق")}</div>
              </div>
            }
          />
          <div className="p-5"><DailyBars data={GOV_DAILY} labels={labels} tips={tips} avg /></div>
        </Card>
        <Card className="min-w-0">
          <CardHeader
            eyebrow={tx("Share of national volume", "الحصة من الحجم الوطني")}
            title={<Marked icon="compass">{tx("Port load", "حمل المنافذ")}</Marked>}
            sub={tx("With open cases on this desk.", "مع القضايا المفتوحة لدى هذا المكتب.")}
          />
          <div className="p-5">
            <ShareRows rows={GOV_BY_PORT.map((p) => {
              const n = open.filter((f) => f.port.en === p.port.en).length;
              return {
                key: p.port.en,
                label: <span className="flex min-w-0 items-baseline gap-2"><span className="truncate">{L(p.port)}</span><span className="ltr hidden font-mono text-[10.5px] text-faint sm:inline">{PORT_INFO[p.port.en]?.code}</span></span>,
                share: p.share,
                sub: n ? <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent-text">{n} {tx("open", "مفتوحة")}</span> : undefined,
              };
            })} />
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          eyebrow={tx("Signed decisions", "قرارات موقّعة")}
          title={<Marked icon="archive">{tx("Recent decisions", "أحدث القرارات")}</Marked>}
          action={<Link href="/gov/queue/?tab=decided" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent-text hover:text-navy-800">{tx("All decided", "جميع القرارات")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>}
        />
        {decided.length === 0 ? (
          <Empty icon="archive" title={tx("No decisions yet", "لا توجد قرارات بعد")} />
        ) : (
          <ul className="divide-y divide-line">
            {decided.slice(0, 5).map((f) => {
              const d = f.decision!;
              return (
                <li key={f.id}>
                  <Link href={reviewHref(f.id)} className="group grid gap-x-6 gap-y-2 px-5 py-4 transition hover:bg-white/45 md:grid-cols-[auto_1fr_auto] md:items-center">
                    <Badge tone={FILING_STATUS[d.type].tone} className="justify-self-start">{L(FILING_STATUS[d.type].label)}</Badge>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <span className="ltr font-mono text-[13px] font-semibold text-navy-800">{f.id}</span>
                        <span className="truncate text-[12.5px] text-muted">{L(f.goods)} · {s.companies[f.importer] ? L(s.companies[f.importer].name) : f.importer}</span>
                      </div>
                      {d.note && <p className="mt-1 line-clamp-1 text-[12.5px] italic text-muted">“{d.note}”</p>}
                    </div>
                    <div className="flex items-center gap-4 text-[12px] text-muted md:justify-end">
                      <span>{lang === "ar" ? "ن. المطيري" : d.officer}</span>
                      <span className="h-3 w-px bg-line" />
                      <span className="whitespace-nowrap">{fmtDate(d.at, lang, true)}</span>
                      <span className="h-3 w-px bg-line" />
                      <span className="whitespace-nowrap tabular-nums">{fmtDur(decisionMs(f) ?? 0, lang)}</span>
                      <ChevronRight className="size-4 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-faint">
          <span className="eyebrow">{tx("Evidence ledger · decisions anchored hourly", "سجل الأدلة · تثبيت القرارات كل ساعة")}</span>
          <Dots n={4} active={3} />
        </div>
      </Card>
    </>
  );
}
