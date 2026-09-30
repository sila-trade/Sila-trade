"use client";
import { useState } from "react";
import { GOV_BY_PORT, GOV_DAILY, GOV_ORIGINS } from "@/lib/mock";
import { MODE } from "@/lib/labels";
import { useStore } from "@/lib/store";
import { fmtKwd, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Card, CardHeader, Empty, Flag, PageHeader, Stat, cx } from "@/components/ui";
import { Columns, DailyBars, MiniTable, ShareRows, StackBar } from "@/components/gov/bars";
import {
  CLEAR_BANDS, DAY, HOUR, NATIONAL_CLEARANCE, PORT_INFO, bandOf, decisionMs, fmtDay, fmtDur, fmtHours, fmtWeekday, hsChapters, isDecided, median,
  percentile, useNow,
} from "@/components/gov/desk-data";
import { Marked, Segmented } from "@/components/gov/desk-ui";

type View = "chart" | "table";

function ViewSwitch({ value, onChange }: { value: View; onChange: (v: View) => void }) {
  const { lang } = useT();
  return <Segmented value={value} onChange={onChange} items={[{ value: "chart", label: lang === "ar" ? "رسم" : "Chart" }, { value: "table", label: lang === "ar" ? "جدول" : "Table" }]} />;
}

export default function Stats() {
  const s = useStore();
  const now = useNow();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [vDaily, setDaily] = useState<View>("chart");
  const [vHs, setHs] = useState<View>("chart");
  const [vClr, setClr] = useState<View>("chart");

  // national series
  const total = GOV_DAILY.reduce((a, c) => a + c, 0);
  const avg = total / GOV_DAILY.length;
  const peak = Math.max(...GOV_DAILY);
  const peakI = GOV_DAILY.indexOf(peak);
  const dayT = (i: number) => now - (GOV_DAILY.length - 1 - i) * DAY;
  const labels = GOV_DAILY.map((_, i) => fmtDay(dayT(i), lang));
  const tips = GOV_DAILY.map((_, i) => `${fmtWeekday(dayT(i), lang)} ${fmtDay(dayT(i), lang)}`);
  const week = GOV_DAILY.slice(-7).reduce((a, c) => a + c, 0);
  const prev = GOV_DAILY.slice(-14, -7).reduce((a, c) => a + c, 0);
  const wow = prev ? ((week - prev) / prev) * 100 : 0;

  // this desk (live store)
  const all = s.filings.filter((f) => f.status !== "draft");
  const decided = all.filter(isDecided);
  const times = decided.map(decisionMs).filter((x): x is number => x !== undefined);
  const accepted = decided.filter((f) => f.status === "accepted").length;
  const chapters = hsChapters(all);
  const chapterMax = Math.max(...chapters.map((c) => c.valueKwd), 1);
  const bandCounts = CLEAR_BANDS.map((_, i) => times.filter((t) => bandOf(t) === i).length);
  const med = median(times);
  const p90 = percentile(times, 90);
  const modes = (["sea", "air", "land"] as const).map((m) => ({ m, n: all.filter((f) => f.mode === m).length, v: all.filter((f) => f.mode === m).reduce((a, f) => a + f.valueKwd, 0) }));
  const lanes = { bad: 0, warn: 0, ok: 0 };
  for (const f of all) lanes[f.riskScore >= 60 ? "bad" : f.riskScore >= 30 ? "warn" : "ok"] += 1;

  return (
    <>
      <PageHeader
        eyebrow={tx("Intelligence · trade", "المعلومات · التجارة")}
        title={lang === "ar" ? <>إحصاءات <em>التجارة</em></> : <>Trade <em>statistics</em></>}
        sub={tx("National volumes are aggregated across all pre-arrival channels; desk figures are computed live from the filings in this workspace. No company's commercial data is exposed in aggregates.",
          "تُجمع الأحجام الوطنية من جميع قنوات البيانات المسبقة؛ وتُحسب أرقام المكتب مباشرة من البيانات في هذه المساحة. لا تُكشف البيانات التجارية لأي شركة في الإحصاءات المجمعة.")}
        icon="stats"
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <Stat label={tx("Filings, 14 days", "بيانات 14 يوماً")} value={fmtNum(total, lang)} icon="documents" tone={wow >= 0 ? "ok" : "bad"} hint={`${wow >= 0 ? "+" : ""}${wow.toFixed(1)}% ${tx("week on week", "مقارنة بالأسبوع السابق")}`} />
        <Stat label={tx("Daily average", "المتوسط اليومي")} value={fmtNum(Math.round(avg), lang)} icon="overview" hint={tx(`Peak ${fmtNum(peak, lang)} on ${fmtDay(dayT(peakI), lang)}`, `الذروة ${fmtNum(peak, lang)} في ${fmtDay(dayT(peakI), lang)}`)} />
        <Stat label={tx("Median decision", "وسيط زمن القرار")} value={fmtHours(med, lang)} icon="queue" hint={p90 !== undefined ? tx(`90th percentile ${fmtHours(p90, lang)}`, `المئين 90: ${fmtHours(p90, lang)}`) : tx("No decisions yet", "لا توجد قرارات بعد")} />
        <Stat label={tx("Acceptance rate", "نسبة القبول")} value={decided.length ? `${Math.round((accepted / decided.length) * 100)}%` : "—"} icon="filings" tone="ok" hint={tx(`${accepted} of ${decided.length} decisions`, `${accepted} من ${decided.length} قرارات`)} />
      </div>

      <Card className="mt-6">
        <CardHeader
          eyebrow={tx("National · all channels", "على المستوى الوطني · كل القنوات")}
          title={tx("Filings received per day", "البيانات المستلمة يومياً")}
          sub={tx("Last 14 days; the line marks the period average, the dark column is today.", "آخر 14 يوماً؛ الخط يمثل المتوسط، والعمود الداكن هو اليوم.")}
          action={<ViewSwitch value={vDaily} onChange={setDaily} />}
        />
        <div className="p-5">
          {vDaily === "chart" ? <DailyBars data={GOV_DAILY} labels={labels} tips={tips} avg height={200} /> : (
            <MiniTable head={[tx("Day", "اليوم"), tx("Filings", "البيانات"), tx("vs average", "مقارنة بالمتوسط")]}
              rows={GOV_DAILY.map((v, i) => [tips[i], fmtNum(v, lang), `${v >= avg ? "+" : ""}${Math.round(((v - avg) / avg) * 100)}%`]).reverse()} />
          )}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader eyebrow={tx("Share of filings", "الحصة من البيانات")} title={<Marked icon="compass">{tx("Country of origin", "بلد المنشأ")}</Marked>} />
          <div className="p-5">
            <ShareRows rows={GOV_ORIGINS.map((o) => ({ key: o.country, lead: <Flag cc={o.country} />, label: L(o.name), share: o.share, sub: <span className="ltr font-mono text-[10.5px] text-faint">{o.country}</span> }))} />
            <p className="mt-5 text-[11.5px] text-faint">{tx(`Top ${GOV_ORIGINS.length} origins cover ${GOV_ORIGINS.reduce((a, o) => a + o.share, 0)}% of filings; the rest are spread across other countries.`, `أعلى ${GOV_ORIGINS.length} دول منشأ تغطي ${GOV_ORIGINS.reduce((a, o) => a + o.share, 0)}% من البيانات؛ والباقي موزع على دول أخرى.`)}</p>
          </div>
        </Card>
        <Card className="min-w-0">
          <CardHeader eyebrow={tx("Share of filings", "الحصة من البيانات")} title={<Marked icon="ebl">{tx("Port of entry", "منفذ الدخول")}</Marked>} />
          <div className="p-5">
            <ShareRows rows={GOV_BY_PORT.map((p) => ({ key: p.port.en, label: L(p.port), share: p.share, sub: <span className="ltr hidden font-mono text-[10.5px] text-faint sm:inline">{PORT_INFO[p.port.en]?.coords}</span> }))} />
            <p className="mt-5 text-[11.5px] text-faint">{tx("Land borders carry the largest share, led by the Saudi corridor at Al-Nuwaiseeb.", "تحمل المنافذ البرية الحصة الأكبر، يتقدمها الممر السعودي في النويصيب.")}</p>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader eyebrow={tx("This desk · by declared value", "هذا المكتب · حسب القيمة المصرّح بها")} title={<Marked icon="documents">{tx("Top HS chapters", "أعلى فصول النظام المنسق")}</Marked>}
            sub={tx("Value is split evenly across a filing's tariff lines.", "تُوزع قيمة البيان بالتساوي على بنوده الجمركية.")} action={<ViewSwitch value={vHs} onChange={setHs} />} />
          <div className="p-5">
            {chapters.length === 0 ? <Empty icon="documents" title={tx("No filings yet", "لا توجد بيانات بعد")} /> : vHs === "chart" ? (
              <ShareRows rows={chapters.slice(0, 7).map((c) => ({
                key: c.chapter,
                lead: <span className="ltr grid h-6 w-9 shrink-0 place-items-center rounded-md border border-line bg-white/60 font-mono text-[11px] font-semibold text-navy-800">{c.chapter}</span>,
                label: L(c.desc),
                share: (c.valueKwd / chapterMax) * 100,
                sub: tx(`${c.filings} filing${c.filings === 1 ? "" : "s"}`, `${c.filings} بيان`),
                value: <span className="whitespace-nowrap">{fmtKwd(Math.round(c.valueKwd), lang)}</span>,
              }))} />
            ) : (
              <MiniTable head={[tx("Chapter", "الفصل"), tx("Lines", "البنود"), tx("Filings", "البيانات"), tx("Value", "القيمة")]}
                rows={chapters.map((c) => [<span key="c"><span className="ltr me-2 font-mono font-semibold">{c.chapter}</span>{L(c.desc)}</span>, c.lines, c.filings, fmtKwd(Math.round(c.valueKwd), lang)])} />
            )}
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader eyebrow={tx("Submission to signed decision", "من التقديم إلى القرار الموقّع")} title={<Marked icon="queue">{tx("Clearance time distribution", "توزيع زمن التخليص")}</Marked>}
            sub={tx("Columns: national share of decisions, last 30 days. Dots: decisions signed on this desk.", "الأعمدة: الحصة الوطنية من القرارات خلال 30 يوماً. النقاط: قرارات هذا المكتب.")} action={<ViewSwitch value={vClr} onChange={setClr} />} />
          <div className="p-5">
            {vClr === "chart" ? (
              <>
                <Columns
                  items={CLEAR_BANDS.map((bd, i) => ({
                    label: L(bd.label), value: NATIONAL_CLEARANCE[i], display: `${NATIONAL_CLEARANCE[i]}%`,
                    tip: <><span className="block text-white/70">{L(bd.label)}</span><span className="font-semibold">{NATIONAL_CLEARANCE[i]}% {tx("national", "وطنياً")} · {bandCounts[i]} {tx("on desk", "بالمكتب")}</span></>,
                  }))}
                  footer={(i) => (
                    <div className="mt-2 flex min-h-3 flex-wrap justify-center gap-1" aria-label={`${bandCounts[i]}`}>
                      {Array.from({ length: bandCounts[i] }).map((_, k) => <span key={k} className="size-2 rounded-full bg-navy-700 ring-2 ring-surface-solid" />)}
                    </div>
                  )}
                />
                <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line text-center">
                  {[
                    { k: tx("Desk median", "وسيط المكتب"), v: med === undefined ? "—" : fmtDur(med, lang) },
                    { k: tx("90th pct.", "المئين 90"), v: p90 === undefined ? "—" : fmtDur(p90, lang) },
                    { k: tx("Within 8 h", "خلال 8 ساعات"), v: times.length ? `${Math.round((times.filter((t) => t < 8 * HOUR).length / times.length) * 100)}%` : "—" },
                  ].map((x) => (
                    <div key={x.k} className="bg-surface-solid/80 px-3 py-3">
                      <dt className="eyebrow text-faint">{x.k}</dt>
                      <dd className="mt-1.5 text-[15px] font-semibold tabular-nums">{x.v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <MiniTable head={[tx("Band", "الفئة"), tx("National share", "الحصة الوطنية"), tx("Desk decisions", "قرارات المكتب")]}
                rows={CLEAR_BANDS.map((bd, i) => [L(bd.label), `${NATIONAL_CLEARANCE[i]}%`, bandCounts[i]])} />
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader eyebrow={tx("This desk · all filings", "هذا المكتب · كل البيانات")} title={<Marked icon="health">{tx("Risk lanes", "مسارات المخاطر")}</Marked>}
            sub={tx("Automated risk score at submission.", "درجة المخاطر الآلية عند التقديم.")} />
          <div className="p-5">
            <StackBar parts={[
              { key: "bad", label: tx("Red lane · score ≥ 60", "المسار الأحمر · 60 فأكثر"), value: lanes.bad, tone: "bad" },
              { key: "warn", label: tx("Yellow lane · 30–59", "المسار الأصفر · 30–59"), value: lanes.warn, tone: "warn" },
              { key: "ok", label: tx("Green lane · below 30", "المسار الأخضر · أقل من 30"), value: lanes.ok, tone: "ok" },
            ]} />
          </div>
        </Card>
        <Card className="min-w-0">
          <CardHeader eyebrow={tx("This desk · all filings", "هذا المكتب · كل البيانات")} title={<Marked icon="ebl">{tx("Transport mode", "وسيلة النقل")}</Marked>} />
          <div className="p-5">
            <ShareRows rows={modes.map((m) => ({
              key: m.m, label: L(MODE[m.m]), share: all.length ? Math.round((m.n / all.length) * 100) : 0,
              sub: <span className={cx("tabular-nums")}>{m.n} · {fmtKwd(m.v, lang)}</span>,
            }))} />
          </div>
        </Card>
      </div>
    </>
  );
}
