"use client";
import { agenciesOn } from "@/lib/sila/env";
import { partAr } from "@/lib/sila/parties";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { fmtDate, fmtFils, fmtNum } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { goodsLines, originClaim } from "@/lib/sila/engine";
import { ownDuty, sheetDuty } from "@/lib/sila/filing";
import { customsValue, type ValuePart } from "@/lib/sila/value";
import type { Me } from "@/lib/sila/me";
import { confirmCodes } from "@/lib/sila/store";
import { antiDumpingSaid } from "@/lib/sila/regulation/antidumping";
import { conformityOf, dutyEstimate, dutyGap, FX_CBK, lineName, postponedSaid, ratesAsOf } from "@/lib/sila/tariff";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Empty } from "../ui";
import { useTx } from "./bits";
import { useTariff } from "./tariff-codes";

/**
 * The goods as the supplier's invoice lists them, against the GCC tariff: what each code is, its duty rate here, the
 * agency it needs, and an estimate of the duty. The broker confirms the codes; MicroClear makes the final calculation.
 */
/**
 * One part of the customs value, as a line: in the price already, its figure and the document it comes from, owed, or
 * none on the file.
 */
// (`rated`: whether every currency on the file has a rate; without one no figure is shown, rather than a zero)
function PartLine({ name, p, rule, kind, rated }: { name: string; p: ValuePart; rule: string; kind: "freight" | "insurance"; rated: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const what = p.state === "included" ? tx(`in the ${rule} price`, `ضمن سعر ${rule}`)
    : p.state === "in" ? `${p.currency} ${fmtNum(p.amount ?? 0, lang)} · ${L(DOC[p.doc!.type].name)} ${p.doc!.number}`
    : p.state === "owed" ? tx("waiting for the freight invoice", "بانتظار فاتورة الشحن")
    : p.doc ? tx("the document doesn't state the premium", "لا يذكر المستند قسط التأمين") : tx("none on the file", "لا يوجد في الملف");
  return (
    <li className="flex items-baseline justify-between gap-3">
      <span className={cx("min-w-0", p.state === "owed" && "text-warn")}>{name} · {what}</span>
      <span className="shrink-0 tabular-nums">{!rated || p.state === "included" || (kind === "freight" && p.state === "owed") ? "—" : fmtFils(p.state === "in" ? p.kwd : 0, lang)}</span>
    </li>
  );
}

/**
 * The value customs charges duty on (the invoice, with the freight and insurance its terms leave out) and the duty it
 * comes to, at approximate rates: the same figures for the trader and for customs; only the trader is told what it can add.
 */
/** `said`: the duty in the sheet's words where the file pays on terms of its own (filing.ts `ownDuty`) */
export function ValueAndDuty({ v, est, trader, said }: { v: ReturnType<typeof customsValue>; est: ReturnType<typeof dutyEstimate>; trader?: boolean; said?: string }) {
  const { lang } = useT();
  const tx = useTx();
  // the Central Bank of Kuwait's table, named with its date, once the server has it; approximate rates until then
  const rates = ratesAsOf();
  return (
    <>
      <div className="flex items-baseline justify-between gap-3"><span className="font-medium text-fg">{tx("Customs value (CIF)", "القيمة الجمركية (CIF)")}</span><span className="tabular-nums text-fg">{v.rated ? fmtFils(v.kwd, lang) : "—"}</span></div>
      <ul className="mt-1 space-y-0.5 text-muted">
        {v.invoice && <li className="flex items-baseline justify-between gap-3"><span className="min-w-0">{tx("Invoice", "الفاتورة")} · {v.invoice.currency} {fmtNum(v.invoice.amount, lang)}</span><span className="shrink-0 tabular-nums">{v.rated ? fmtFils(v.invoice.kwd, lang) : "—"}</span></li>}
        <PartLine name={tx("Freight", "أجور الشحن")} p={v.freight} rule={v.rule} kind="freight" rated={v.rated} />
        <PartLine name={tx("Insurance", "التأمين")} p={v.insurance} rule={v.rule} kind="insurance" rated={v.rated} />
      </ul>
      <div className="mt-2.5 flex items-baseline justify-between gap-3"><span className="font-medium text-fg">{tx("Estimated duty", "الرسوم التقديرية")}</span><span className="font-semibold tabular-nums text-fg">{est.rated ? fmtFils(est.kwd, lang) : "—"}</span></div>
      {said && <p className="mt-1 text-muted">{said}.</p>}
      <p className="mt-1 leading-relaxed text-faint">{!v.rated || !est.rated ? tx("No exchange rate for one of the currencies, so no estimate.", "لا سعر صرف لإحدى العملات، فلا تقدير.")
        : <>{!v.complete && tx("Without the freight, still to come, so the duty will be higher. ", "دون أجور الشحن التي لم تصل بعد، فستكون الرسوم أعلى. ")}{v.dutyInPrice && tx("The DDP price includes Kuwait's duty and the delivery after import: customs values the goods without them where the invoice shows them apart, and the supplier pays the duty. ", "يشمل سعر DDP الرسوم الكويتية والتوصيل بعد الاستيراد، وتقدّر الجمارك قيمة البضاعة دونهما متى فصلتهما الفاتورة، ويدفع المورد الرسوم. ")}{trader && v.insurance.state === "none" && !v.insurance.doc && tx("If the goods are insured, add the insurance certificate with its premium. ", "إن كانت البضاعة مؤمّنة، أضيفوا شهادة التأمين مع قسطها. ")}{est.each.some((x) => x.free) && tx("With the duty-free origin as claimed. ", "مع الإعفاء الجمركي للمنشأ كما طُلب. ")}{rates?.source === FX_CBK ? tx(`At the Central Bank of Kuwait's rates of ${fmtDate(rates.date, "en")}.`, `بأسعار صرف بنك الكويت المركزي في ${fmtDate(rates.date, "ar")}.`) : tx("At approximate exchange rates.", "بأسعار صرف تقريبية.")}</>} {tx("The customs system makes the final calculation.", "ويجري النظام الجمركي الحساب النهائي.")}</p>
    </>
  );
}

export function GoodsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const ready = useTariff();
  const inv = s.checklist.find((i) => i.type === "INV" && i.doc);
  // the goods as the declaration states them: the file's lines (of an invoice shipped in parts, the part it carries)
  const lines = inv && me.st.docs[inv.doc!]?.lines?.length ? goodsLines(me.st, s) : [];
  if (!lines.length) return (
    <Card>
      <CardHeader title={tx("Goods and duty", "البضاعة والرسوم")} />
      {(() => {
        const it = s.checklist.find((i) => i.type === "INV");
        // in, but with the importer until it releases it (docs/adr/0014)
        if (it?.held && it.state !== "needs_correction") {
          const imp = L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
          return <Empty icon="documents" title={tx(`The invoice is with ${imp}`, `الفاتورة لدى ${imp}`)}
            sub={tx(`Each line's code, duty and approvals show here once ${imp} sends it to you.`, `يظهر هنا رمز كل بند ورسومه وموافقاته بعد أن يرسلها المستورد ${imp} إليكم.`)} />;
        }
        const who = L(me.st.orgs[it?.owner ?? s.exporter]?.short ?? { en: "the supplier", ar: "المورد" });
        return <Empty icon="documents" title={tx("Waiting for the supplier's invoice", "بانتظار فاتورة المورد")}
          sub={tx(`Each line's code, duty and approvals show here once ${who} sends it${it ? `, due ${fmtDate(it.dueAt, "en")}` : ""}.`, `يظهر هنا رمز كل بند ورسومه وموافقاته بعد أن يرسلها ${partAr(s, it?.owner ?? s.exporter, me.st.orgs[it?.owner ?? s.exporter]?.kind)} ${who}${it ? `، والموعد ${fmtDate(it.dueAt, "ar")}` : ""}.`)} />;
      })()}
    </Card>
  );
  // the value customs charges duty on: the invoice, with the freight and insurance its terms leave out; the duty as the
  // declaration sheet estimates it (the file's exemption, the duty paid at the first point of entry)
  const v = customsValue(me.st, s);
  const est = sheetDuty(me.st, s), said = ownDuty(me.st, s, { L, tx, lang });
  const gap = s.declaration.duty && est.rated ? dutyGap(s.declaration.duty.amount, est.kwd) : undefined;
  // duty-free on a GCC or Arab origin only once its certificate backs the claim (as the file's key facts say it)
  const claim = est.kwd === 0 ? originClaim(me.st, s) : undefined;
  const unbacked = claim && claim.state !== "pass" && claim.state !== "warn" && claim.stake > 0 ? claim.stake : 0;
  const broker = me.ws === "broker" && s.broker === me.org.id;
  const by = s.codes ? me.st.people[s.codes.by] : undefined;
  return (
    <Card>
      <CardHeader title={tx("Goods and duty", "البضاعة والرسوم")} count={lines.length} sub={tx("From the supplier's invoice, against Kuwait's tariff.", "من فاتورة المورد، مقابل التعرفة الكويتية.")} />
      <ul className="divide-y divide-line">
        {est.each.map((x, i) => {
          const l = lines[i];
          const short = l.hs.length !== 12;
          return (
            <li key={i} className="px-5 py-3 text-[12.5px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 font-medium text-fg"><bdi>{L(l.desc)}</bdi></span>
                <span className="shrink-0 tabular-nums text-fg">{x.gcc ? tx("0% · GCC origin", "0% · منشأ خليجي") : x.arab ? tx("0% · Arab origin", "0% · منشأ عربي") : `${x.rate}%${x.antiDumping ? ` + ${x.antiDumping.rate}%` : ""}`}</span>
              </div>
              <div className="mt-0.5 text-muted"><span className={cx("ltr font-mono text-[12px]", (short || (ready && !x.tariff)) && "text-bad")}>{l.hs}</span> · {x.tariff ? L(lineName(x.tariff)) : !ready ? tx("checking Kuwait's tariff", "جارٍ التحقق من التعرفة الكويتية") : <span className="text-bad">{tx("not a line in Kuwait's tariff", "ليس بنداً في التعرفة الكويتية")}</span>}</div>
              {short && <div className="mt-0.5 text-bad">{tx(`Needs all 12 digits (has ${l.hs.length})`, `يحتاج 12 رقماً (فيه ${l.hs.length})`)}</div>}
              {x.specific && <div className="mt-0.5 text-warn">{tx(`Specific duty: ${x.tariff!.note}. Estimated at 5%.`, `رسوم نوعية: ${x.tariff!.note}. التقدير على 5%.`)}</div>}
              {x.postponed && <div className="mt-0.5 text-warn">{L(postponedSaid(x.postponed, x.tariff?.rate))}</div>}
              {x.antiDumping && <div className="mt-0.5 text-muted">{L(antiDumpingSaid(x.antiDumping))}</div>}
              {x.prohibited.length > 0 && <div className="mt-0.5 font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({x.prohibited.map(L).join(tx(", ", "، "))})</div>}
              {((agenciesOn() && x.agencies.length > 0) || (x.tariff && conformityOf(x.tariff))) && <div className="mt-0.5 text-faint">{[agenciesOn() && x.agencies.length ? `${tx("Released by", "تُفرج عنه")} ${x.agencies.map(L).join(tx(", ", "، "))}` : "", x.tariff && conformityOf(x.tariff) ? L(conformityOf(x.tariff)!) : ""].filter(Boolean).join(" · ")}</div>}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
        <ValueAndDuty v={v} est={est} trader said={said} />
        {unbacked > 0 && (claim!.state === "fail"
          ? <p className="mt-1.5 flex items-start gap-1.5 text-bad"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" />{tx(`The duty-free claim isn't met (${claim!.problems.map((x) => x.en).join("; ")}): about ${fmtFils(unbacked, "en")} at the tariff's rates.`, `لم يثبت الإعفاء (${claim!.problems.map((x) => x.ar).join("؛ ")}): نحو ${fmtFils(unbacked, "ar")} بأسعار التعرفة.`)}</p>
          : <p className="mt-1.5 text-muted">{tx(`None once the certificate of origin backs the duty-free claim; about ${fmtFils(unbacked, "en")} otherwise.`, `لا رسوم بعد أن تثبت شهادة المنشأ الإعفاء؛ ونحو ${fmtFils(unbacked, "ar")} دونها.`)}</p>)}
        {s.declaration.duty && (
          <div className="mt-2 flex items-baseline justify-between gap-3"><span className="text-muted">{tx("The customs system's figure", "رقم النظام الجمركي")}</span><span className="tabular-nums text-fg">{fmtFils(s.declaration.duty.amount, lang)}</span></div>
        )}
        {s.declaration.duty && gap !== undefined && (
          <p className="mt-1.5 flex items-start gap-1.5 text-warn"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" />{tx(`${Math.round(Math.abs(gap) * 100)}% ${gap > 0 ? "above" : "below"} the estimate: worth checking the codes, the origin and the value before paying.`, `${gap > 0 ? "أعلى" : "أقل"} من التقدير بنسبة ${Math.round(Math.abs(gap) * 100)}%: يُستحسن مراجعة الرموز والمنشأ والقيمة قبل الدفع.`)}</p>
        )}
        <div className="mt-3">
          {s.codes
            ? <span className="inline-flex items-center gap-1.5 text-ok"><CircleCheck className="size-4" />{tx(`Codes confirmed by ${L(by?.name ?? { en: "the broker", ar: "المخلّص" })}, ${fmtDate(s.codes.at, "en")}`, `أكّد الرموز ${L(by?.name ?? { en: "the broker", ar: "المخلّص" })}، ${fmtDate(s.codes.at, "ar")}`)}</span>
            : broker
              ? <button disabled={lines.some((l) => l.hs.length !== 12) || (ready && est.unknown > 0) || est.each.some((x) => x.prohibited.length > 0)} onClick={() => confirmCodes(me.actor, s.id)} className={cx(btn.secondary, "w-full")}><CircleCheck className="size-4" />{tx("Confirm the codes", "أكّدوا الرموز")}</button>
              : <span className="inline-flex items-center gap-1.5 text-muted"><TriangleAlert className="size-4 text-faint" />{tx("Your broker confirms the codes before declaring.", "يؤكد مخلّصكم الرموز قبل البيان.")}</span>}
        </div>
      </div>
    </Card>
  );
}
