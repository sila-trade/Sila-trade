"use client";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { fmtDate, fmtFils } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import { confirmCodes } from "@/lib/sila/store";
import { dutyEstimate, dutyGap } from "@/lib/sila/tariff";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { useTx } from "./bits";

/**
 * The goods as the supplier's invoice lists them, against the GCC tariff: what each code is, its duty rate here, the
 * agency it needs, and an estimate of the duty. The broker confirms the codes; MicroClear makes the final calculation.
 */
export function GoodsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const inv = s.checklist.find((i) => i.type === "INV" && i.doc);
  const lines = inv ? me.st.docs[inv.doc!]?.lines ?? [] : [];
  if (!lines.length) return (
    <Card>
      <CardHeader title={tx("Goods and duty", "البضاعة والرسوم")} />
      <p className="px-5 py-4 text-[12.5px] leading-relaxed text-muted">{tx("The lines and their HS codes come from the supplier's invoice. Each code is then checked against the tariff, with its duty rate and any approval it needs.", "تأتي البنود ورموزها من فاتورة المورد، ثم يُفحص كل رمز مقابل التعرفة مع نسبة رسومه وأي موافقة يحتاجها.")}</p>
    </Card>
  );
  const est = dutyEstimate(lines, s);
  const gap = s.declaration.duty ? dutyGap(s.declaration.duty.amount, est.kwd) : undefined;
  const broker = me.ws === "broker" && s.broker === me.org.id;
  const by = s.codes ? me.st.people[s.codes.by] : undefined;
  return (
    <Card>
      <CardHeader title={tx("Goods and duty", "البضاعة والرسوم")} count={lines.length} sub={tx("From the supplier's invoice, against the GCC tariff.", "من فاتورة المورد، مقابل التعرفة الخليجية.")} />
      <ul className="divide-y divide-line">
        {est.each.map((x, i) => {
          const l = lines[i];
          const short = l.hs.length !== 12;
          return (
            <li key={i} className="px-5 py-3 text-[12.5px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 font-medium text-fg">{L(l.desc)}</span>
                <span className="shrink-0 tabular-nums text-fg">{x.gcc ? tx("0% · GCC origin", "0% · منشأ خليجي") : `${x.rate}%`}</span>
              </div>
              <div className="mt-0.5 text-muted"><span className={cx("ltr font-mono text-[11.5px]", short && "text-bad")}>{l.hs}</span> · {x.tariff ? L(x.tariff.desc) : <span className="text-warn">{tx("not in the tariff extract; the broker checks it", "غير موجود في مستخرج التعرفة؛ يتحقق منه المخلّص")}</span>}</div>
              {short && <div className="mt-0.5 text-bad">{tx(`Needs all 12 digits (has ${l.hs.length})`, `يحتاج 12 رقماً (فيه ${l.hs.length})`)}</div>}
              {x.confirm && <div className="mt-0.5 text-warn">{tx("Many foods are duty-free: the broker confirms the rate", "كثير من الأغذية معفاة: يؤكد المخلّص النسبة")}</div>}
              {x.agency && <div className="mt-0.5 text-faint">{tx("Needs", "يحتاج")} {L(x.agency)}</div>}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
        <div className="flex items-baseline justify-between gap-3"><span className="font-medium text-fg">{tx("Estimated duty", "الرسوم التقديرية")}</span><span className="font-semibold tabular-nums text-fg">{fmtFils(est.kwd, lang)}</span></div>
        <p className="mt-1 leading-relaxed text-faint">{tx("On the invoice value at an approximate exchange rate, to plan the cost before the goods arrive. Customs charges duty on the value with freight and insurance, and MicroClear makes the final calculation.", "على قيمة الفاتورة بسعر صرف تقريبي، لتخطيط التكلفة قبل وصول البضاعة. تحتسب الجمارك الرسوم على القيمة مع الشحن والتأمين، ويجري مايكروكلير الحساب النهائي.")}</p>
        {s.declaration.duty && (
          <div className="mt-2 flex items-baseline justify-between gap-3"><span className="text-muted">{tx("MicroClear's figure", "رقم مايكروكلير")}</span><span className="tabular-nums text-fg">{fmtFils(s.declaration.duty.amount, lang)}</span></div>
        )}
        {s.declaration.duty && gap !== undefined && (
          <p className="mt-1.5 flex items-start gap-1.5 text-warn"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" />{tx(`${Math.round(Math.abs(gap) * 100)}% ${gap > 0 ? "above" : "below"} the estimate: worth checking the codes, the origin and the value before paying.`, `${gap > 0 ? "أعلى" : "أقل"} من التقدير بنسبة ${Math.round(Math.abs(gap) * 100)}%: يُستحسن مراجعة الرموز والمنشأ والقيمة قبل الدفع.`)}</p>
        )}
        <div className="mt-3">
          {s.codes
            ? <span className="inline-flex items-center gap-1.5 text-ok"><CircleCheck className="size-4" />{tx(`Codes confirmed by ${L(by?.name ?? { en: "the broker", ar: "المخلّص" })}, ${fmtDate(s.codes.at, "en")}`, `أكّد الرموز ${L(by?.name ?? { en: "the broker", ar: "المخلّص" })}، ${fmtDate(s.codes.at, "ar")}`)}</span>
            : broker
              ? <button disabled={lines.some((l) => l.hs.length !== 12)} onClick={() => confirmCodes(me.actor, s.id)} className={cx(btn.secondary, "w-full")}><CircleCheck className="size-4" />{tx("Confirm the codes", "أكّد الرموز")}</button>
              : <span className="inline-flex items-center gap-1.5 text-muted"><TriangleAlert className="size-4 text-faint" />{tx("Your broker confirms the codes before declaring.", "يؤكد مخلّصك الرموز قبل البيان.")}</span>}
        </div>
      </div>
    </Card>
  );
}
