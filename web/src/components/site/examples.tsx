"use client";
import { useTx } from "./shell";

/**
 * The state's view of one product group across all imports, for trade policy: the year's imports, the duty collected,
 * the goods on the way now, the shift between countries of origin, and what a change of duty would do (the owner, 17
 * December: "analytics for trade policy, on a national scale"). The figures are illustrative and say so; they hold
 * together: the duty is 5% of the year's imports, and the change of duty is worked on the same base less the fall in
 * imports (KWD 171 m at 10%).
 */
export function TradePolicyExample() {
  const tx = useTx();
  const pp = (n: string) => tx(`${n} pp`, `${n} نقطة`, `${n} п. п.`);
  const shares = [
    { name: tx("China", "الصين", "Китай"), v: "58%", d: pp("+6"), w: "w-[58%]", c: "bg-sea-600" },
    { name: tx("Türkiye", "تركيا", "Турция"), v: "14%", d: pp("−2"), w: "w-[14%]", c: "bg-sea-600/60" },
    { name: tx("Italy", "إيطاليا", "Италия"), v: "8%", d: pp("−1"), w: "w-[8%]", c: "bg-sea-600/35" },
    { name: tx("Other", "دول أخرى", "Прочие"), v: "20%", d: pp("−3"), w: "w-[20%]", c: "bg-sea-600/15" },
  ];
  const kpi = [
    [tx("KWD 180 m", "180 مليون د.ك", "180 млн KWD"), tx("imports over 12 months", "واردات آخر 12 شهراً", "импорт за 12 месяцев")],
    [tx("KWD 9.0 m", "9.0 مليون د.ك", "9,0 млн KWD"), tx("customs duty collected", "رسوم جمركية محصّلة", "собранная пошлина")],
    [tx("2,100", "2,100", "2 100"), tx("shipments on the way now", "شحنة في الطريق الآن", "поставок сейчас в пути")],
  ];
  return (
    <div>
      <div className="mb-2 text-caption text-faint">{tx("Example: one product group across all imports, illustrative figures", "مثال: مجموعة سلعية عبر جميع الواردات، بأرقام افتراضية", "Пример: товарная группа по всему импорту, данные условные")}</div>
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="font-mono text-caption text-faint">{tx("HS 9403", "البند الجمركي 9403", "Код ГС 9403")}</div>
        <div className="mt-1 text-[16px] font-semibold text-fg">{tx("Furniture: all imports", "الأثاث: جميع الواردات", "Мебель: весь импорт")}</div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {kpi.map(([v, l]) => (
            <div key={l} className="rounded-xl bg-ice-50 px-2.5 py-2.5 sm:px-3">
              <div className="whitespace-nowrap text-[13.5px] font-semibold tabular-nums text-fg sm:text-[16px]">{v}</div>
              <div className="mt-0.5 text-caption leading-snug text-muted">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-caption text-muted">{tx("Countries of origin: share and change over the year", "بلدان المنشأ: الحصة والتغير خلال العام", "Страны происхождения: доля и изменение за год")}</div>
        <div className="mt-1.5 flex h-2.5 gap-1 overflow-hidden rounded-full">
          {shares.map((x) => <span key={x.name} className={`${x.c} ${x.w} shrink`} />)}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted">
          {shares.map((x) => <span key={x.name} className="inline-flex items-center gap-1.5"><span className={`size-2 rounded-full ${x.c}`} />{x.name} {x.v} <span className="text-faint">{x.d}</span></span>)}
        </div>
        <div className="mt-4 rounded-xl border border-sea-600/20 bg-ice-50 px-3.5 py-3">
          <div className="text-caption font-semibold text-fg">{tx("Modelling a measure: duty from 5% to 10%", "نمذجة إجراء: رفع الرسوم من 5% إلى 10%", "Моделирование меры: пошлина 5% → 10%")}</div>
          <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1 text-small">
            <span className="text-muted">{tx("Imports", "الواردات", "Импорт")} <span className="font-semibold text-fg" dir="ltr">−5%</span></span>
            <span className="text-muted">{tx("Duty revenue", "إيرادات الرسوم", "Поступления пошлины")} <span className="font-semibold text-fg">{tx("+KWD 8.1 m a year", "+8.1 مليون د.ك سنوياً", "+8,1 млн KWD в год")}</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}
