"use client";
import { useTx } from "./shell";
import { cx } from "../ui";

/**
 * What the state's analytics answer, each as one finding with its chart (the owner, 22 December: "truly insightful and
 * smart", not a dashboard of totals): where duty is lost, where supply runs short, and what a measure would do. The
 * figures are illustrative and say so in a footnote, not over the chart; within each chart they hold together (the
 * workings are beside each one). Their marks are SVG drawn in percentages of the chart's width (the site's content
 * policy allows no inline styles), their words at a fixed size, so they stay readable on a phone; every mark carries its
 * value on hover. Value and time axes run left to right in every language.
 *
 * Colours (dataviz method, validated: scripts/validate_palette.js "#2b5c9e,#e0782f", light, all checks pass): the
 * exporting countries' record in sea blue, the value declared on import in amber, which is what the reader questions.
 */
const SEA = "#2b5c9e", AMBER = "#e0782f";
/** a figure in millions as each language writes it: one decimal under a hundred, a decimal comma in Russian */
const num = (v: number, ru = false) => { const s = v < 100 ? v.toFixed(1) : String(Math.round(v)); return ru ? s.replace(".", ",") : s; };

function Panel({ title, kicker, children, foot, className }: { title: string; kicker: string; children: React.ReactNode; foot: string; className?: string }) {
  const tx = useTx();
  return (
    <figure className={cx("rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6", className)}>
      <div className="text-caption text-faint">{kicker}</div>
      <figcaption className="mt-1 text-[16px] font-semibold leading-snug text-fg sm:text-[17px]">{title}</figcaption>
      {children}
      <p className="mt-4 border-t border-line pt-3 text-caption leading-snug text-faint">
        {foot} {tx("Illustrative figures.", "أرقام توضيحية.", "Условные данные.")}
      </p>
    </figure>
  );
}

function Hero({ value, label }: { value: string; label: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <span className="text-[30px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-fg sm:text-[36px]">{value}</span>
      <span className="text-small text-muted">{label}</span>
    </div>
  );
}

/** a chart's key: each colour named (the dot's class names the colour, so the build keeps it) */
const DOT: Record<string, string> = { [SEA]: "bg-[#2b5c9e]", [AMBER]: "bg-[#e0782f]", "#9dbde6": "bg-[#9dbde6]", ring: "border-2 border-[#2b5c9e] bg-white" };
function Key({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted">
      {items.map(([c, l]) => <span key={l} className="inline-flex items-center gap-1.5"><span className={cx("size-2.5 rounded-full", DOT[c])} />{l}</span>)}
    </div>
  );
}

/**
 * Where duty is lost: one product group's imports by origin, the value declared in Kuwait against the value the exporting
 * country records for the same trade (mirror statistics). Imports are normally recorded above exports, since they carry
 * freight and insurance; a declared value below the exporter's record is the sign. Workings: declared 104 + 25.2 + 14.4 +
 * 36.4 = KWD 180 m; the gaps 27, 0.8 and 0.2 at the 5% duty are KWD 1.35, 0.04 and 0.01 m: KWD 1.4 m a year.
 */
export function DutyGapInsight({ className }: { className?: string }) {
  const tx = useTx();
  const m = (v: number) => tx(`KWD ${num(v)} m`, `${num(v)} مليون د.ك`, `${num(v, true)} млн KWD`);
  const rows = [
    { name: tx("China", "الصين", "Китай"), dec: 104, rec: 131 },
    { name: tx("Türkiye", "تركيا", "Турция"), dec: 25.2, rec: 26.0 },
    { name: tx("Italy", "إيطاليا", "Италия"), dec: 14.4, rec: 14.6 },
    { name: tx("Other", "دول أخرى", "Прочие"), dec: 36.4, rec: 36.0 },
  ];
  const max = 150, at = (v: number) => `${(v / max) * 100}%`;
  const decL = tx("Declared in Kuwait", "المصرّح به في الكويت", "Заявлено в Кувейте");
  const recL = tx("Recorded by the exporting country", "المسجّل لدى بلد التصدير", "Учтено страной экспорта");
  return (
    <Panel className={className}
      kicker={tx("Furniture, HS 9403 · last 12 months", "الأثاث، البند 9403 · آخر 12 شهراً", "Мебель, ГС 9403 · последние 12 месяцев")}
      title={tx("Declared below what the exporting countries record", "قيم مصرّح بها أقل مما تسجّله بلدان التصدير", "Заявлено меньше, чем учли страны экспорта")}
      foot={tx("Imports are normally recorded above exports, as they include freight and insurance.", "تُسجَّل الواردات عادة بأعلى من الصادرات لأنها تشمل الشحن والتأمين.", "Импорт обычно учитывается выше экспорта, так как включает фрахт и страховку.")}>
      <Hero value={m(1.4)} label={tx("of duty a year at stake", "رسوم سنوية معرّضة للخطر", "пошлины в год под риском")} />
      <Key items={[[AMBER, decL], ["ring", recL]]} />
      <div className="mt-4 space-y-3.5">
        {rows.map((r) => {
          const gap = (r.dec - r.rec) / r.rec, flag = gap < -0.1;
          const lo = Math.min(r.dec, r.rec), hi = Math.max(r.dec, r.rec);
          return (
            <div key={r.name} className="grid grid-cols-[64px_minmax(0,1fr)_48px] items-center gap-3 sm:grid-cols-[76px_minmax(0,1fr)_52px]">
              <span className="truncate text-small text-fg">{r.name}</span>
              <svg className="h-5 w-full overflow-visible" aria-hidden>
                {[0, 50, 100, 150].map((g) => <line key={g} x1={at(g)} x2={at(g)} y1="0" y2="100%" stroke="rgb(11 29 59 / 0.08)" />)}
                <line x1={at(lo)} x2={at(hi)} y1="50%" y2="50%" strokeWidth="3" strokeLinecap="round" stroke={flag ? "rgb(224 120 47 / 0.45)" : "rgb(11 29 59 / 0.14)"} />
                {/* the record a ring, the declared value a dot: where they nearly meet, the dot sits inside the ring */}
                <circle cx={at(r.rec)} cy="50%" r="6.5" fill="#fff" stroke={SEA} strokeWidth="2.5"><title>{`${recL}: ${m(r.rec)}`}</title></circle>
                <circle cx={at(r.dec)} cy="50%" r="4.5" fill={AMBER}><title>{`${decL}: ${m(r.dec)}`}</title></circle>
              </svg>
              <span dir="ltr" className={cx("text-end text-small tabular-nums", flag ? "font-semibold text-[#b4561a]" : "text-muted")}>{gap > 0 ? "+" : "−"}{Math.abs(Math.round(gap * 100))}%</span>
            </div>
          );
        })}
        <div aria-hidden className="grid grid-cols-[64px_minmax(0,1fr)_48px] gap-3 sm:grid-cols-[76px_minmax(0,1fr)_52px]">
          <span />
          <div dir="ltr" className="flex justify-between text-[11px] tabular-nums text-faint">
            {[0, 50, 100, 150].map((g) => <span key={g}>{g}</span>)}
          </div>
          <span className="text-end text-[11px] text-faint">{tx("KWD m", "مليون د.ك", "млн KWD")}</span>
        </div>
      </div>
    </Panel>
  );
}

/**
 * Supply ahead: one essential good's arrivals by week from the shipments on the way, against its weekly consumption.
 * Workings: arrivals 6.2 + 5.6 + 5.1 + 4.9 + 3.0 + 2.4 + 4.9 + 5.0 = 37.1 thousand tonnes over consumption of 4.7 a week:
 * 7.9 weeks; weeks 5 and 6 fall below it.
 */
export function SupplyInsight({ className }: { className?: string }) {
  const tx = useTx();
  const weeks = [6.2, 5.6, 5.1, 4.9, 3.0, 2.4, 4.9, 5.0], use = 4.7, max = 7;
  const t = (n: number) => tx(`${n.toFixed(1)} thousand t`, `${n.toFixed(1)} ألف طن`, `${n.toFixed(1).replace(".", ",")} тыс. т`);
  return (
    <Panel className={className}
      kicker={tx("Rice · shipments on the way", "الأرز · الشحنات في الطريق", "Рис · поставки в пути")}
      title={tx("Arrivals against consumption, the next eight weeks", "الواردات مقابل الاستهلاك، الأسابيع الثمانية القادمة", "Поступления против потребления на восемь недель")}
      foot={tx("Arrivals from the shipment files' quantities and arrival dates.", "الواردات من كميات ملفات الشحن ومواعيد وصولها.", "Поступления по количествам и датам прибытия из досье поставок.")}>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div><div className="text-[26px] font-semibold leading-none tabular-nums text-fg sm:text-[30px]">{tx("7.9 weeks", "7.9 أسبوع", "7,9 недели")}</div><div className="mt-1 text-caption text-muted">{tx("of consumption on the way", "من الاستهلاك في الطريق", "потребления в пути")}</div></div>
        <div><div className="text-[26px] font-semibold leading-none tabular-nums text-fg sm:text-[30px]">71%</div><div className="mt-1 text-caption text-muted">{tx("from one country", "من بلد واحد", "из одной страны")}</div></div>
      </div>
      <svg className="mt-6 h-40 w-full overflow-visible" role="img"
        aria-label={tx("Arrivals by week against consumption", "الواردات أسبوعياً مقابل الاستهلاك", "Поступления по неделям против потребления")}>
        {weeks.map((w, i) => (
          <rect key={i} x={`${i * 12.5 + 1.5}%`} width="9.5%" y={`${100 - (w / max) * 100}%`} height={`${(w / max) * 100}%`} rx="4"
            fill={w < use ? AMBER : SEA}><title>{`${tx("Week", "الأسبوع", "Неделя")} ${i + 1}: ${t(w)}`}</title></rect>
        ))}
        <line x1="0" x2="100%" y1={`${100 - (use / max) * 100}%`} y2={`${100 - (use / max) * 100}%`} stroke="rgb(11 29 59 / 0.55)" strokeDasharray="4 4" />
      </svg>
      <div aria-hidden dir="ltr" className="mt-1.5 grid grid-cols-8 text-center text-[11px] tabular-nums text-faint">
        {weeks.map((_, i) => <span key={i}>{i + 1}</span>)}
      </div>
      <Key items={[[SEA, tx("Arrivals, by week ahead", "الواردات، بالأسبوع", "Поступления по неделям")], [AMBER, tx("Below consumption: weeks 5 and 6", "أقل من الاستهلاك: الأسبوعان 5 و6", "Ниже потребления: недели 5 и 6")]]} />
      <div className="mt-1 inline-flex items-center gap-1.5 text-caption text-muted">
        <svg className="h-2.5 w-4" aria-hidden><line x1="0" x2="100%" y1="50%" y2="50%" stroke="rgb(11 29 59 / 0.55)" strokeDasharray="3 3" /></svg>
        {tx("Consumption, 4.7 thousand tonnes a week", "الاستهلاك، 4.7 ألف طن أسبوعياً", "Потребление, 4,7 тыс. т в неделю")}
      </div>
    </Panel>
  );
}

/**
 * A measure modelled: one product group's duty raised from 5% to 10%, with imports expected to fall 5%. Workings: imports
 * KWD 180 m become 171; duty 5% of 180 = 9.0 becomes 10% of 171 = 17.1, KWD 8.1 m more a year.
 */
export function MeasureInsight({ className }: { className?: string }) {
  const tx = useTx();
  const m = (v: number) => tx(`KWD ${num(v)} m`, `${num(v)} مليون د.ك`, `${num(v, true)} млн KWD`);
  const now = tx("Now", "الآن", "Сейчас"), mod = tx("With the measure", "مع الإجراء", "С мерой");
  const rows = [
    { name: tx("Imports a year", "الواردات سنوياً", "Импорт в год"), a: 180, b: 171, d: "−5%" },
    { name: tx("Duty a year", "الرسوم سنوياً", "Пошлина в год"), a: 9.0, b: 17.1, d: tx("+KWD 8.1 m", "+8.1 مليون د.ك", "+8,1 млн KWD") },
  ];
  return (
    <Panel className={className}
      kicker={tx("Furniture, HS 9403 · a measure modelled", "الأثاث، البند 9403 · نمذجة إجراء", "Мебель, ГС 9403 · моделирование меры")}
      title={tx("Duty raised from 5% to 10%", "رفع الرسوم من 5% إلى 10%", "Пошлина с 5% до 10%")}
      foot={tx("Imports expected to fall 5% at the higher duty.", "يُتوقع أن تنخفض الواردات 5% مع الرسوم الأعلى.", "Ожидаемое снижение импорта при более высокой пошлине: 5%.")}>
      <div className="mt-5 space-y-5">
        {rows.map((r) => {
          const top = Math.max(r.a, r.b);
          return (
            <div key={r.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-small text-fg">{r.name}</span>
                <span dir="ltr" className="text-small font-semibold tabular-nums text-fg">{r.d}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {[[now, r.a, "#9dbde6"], [mod, r.b, SEA]].map(([l, v, c]) => (
                  <div key={String(l)} className="flex items-center gap-2.5">
                    <svg className="h-3 w-[72%] shrink-0 rtl:-scale-x-100" aria-hidden>
                      <rect width={`${((v as number) / top) * 100}%`} height="100%" rx="4" fill={c as string}><title>{`${l}: ${m(v as number)}`}</title></rect>
                    </svg>
                    <span className="whitespace-nowrap text-caption tabular-nums text-muted">{m(v as number)}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <Key items={[["#9dbde6", now], [SEA, mod]]} />
    </Panel>
  );
}
