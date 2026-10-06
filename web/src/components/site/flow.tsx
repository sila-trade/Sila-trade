"use client";
import { ArrowDown, ArrowRight, Check, FileText, Landmark } from "lucide-react";
import { useTx } from "./shell";

/** How one shipment moves through Sila, around its file (About page): a diagram of the parties, not a product screen. */
export function FlowDiagram() {
  const tx = useTx();
  const left: [string, string][] = [
    [tx("Exporter", "المصدّر"), tx("invoice, packing list, origin, certificates", "الفاتورة وقائمة التعبئة والمنشأ والشهادات")],
    [tx("Importer", "المستورد"), tx("opens the file, releases each document to the parties", "يفتح الملف ويُفرج عن كل مستند للأطراف")],
    [tx("Forwarder or shipping line", "وكيل الشحن أو الخط الملاحي"), tx("bill of lading or eBL, air waybill, road note", "بوليصة الشحن أو البوليصة الإلكترونية، والبوليصة الجوية، وسند النقل البري")],
    [tx("Shipping agent", "الوكيل الملاحي"), tx("arrival notice, delivery order", "إشعار الوصول وإذن التسليم")],
  ];
  const right: [string, string, boolean][] = [
    [tx("Customs broker", "المخلّص الجمركي"), tx("declaration sheet, filed in the customs system", "ورقة البيان، تُقدَّم في النظام الجمركي"), false],
    [tx("Bank", "البنك"), tx("the documents a credit or collection calls for, through a secure link", "المستندات التي يطلبها الاعتماد أو التحصيل، عبر رابط آمن"), false],
    [tx("Customs and agencies", "الجمارك والجهات الحكومية"), tx("the shared file before arrival; every decision stays in their systems", "الملف المشارك قبل الوصول، ويبقى كل قرار في أنظمتها"), true],
  ];
  const arrow = <><ArrowDown className="mx-auto size-6 text-sea-400 lg:hidden" /><ArrowRight className="mx-auto hidden size-6 text-sea-400 lg:block rtl:-scale-x-100" /></>;
  return (
    <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {left.map(([p, d]) => (
          <div key={p} className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card"><div className="text-small font-semibold">{p}</div><div className="text-micro text-muted">{d}</div></div>
        ))}
      </div>
      {arrow}
      <div className="rounded-2xl border border-sea-300 bg-white p-6 shadow-raised">
        <div className="flex items-center gap-2 text-[15px] font-semibold"><FileText className="size-5 text-sea-600" />{tx("The shipment file", "ملف الشحنة")}</div>
        <ul className="mt-4 space-y-2 text-[13.5px] text-muted">
          {[tx("The documents this shipment needs, from the destination's rules", "المستندات التي تحتاجها هذه الشحنة، من قواعد بلد الوصول"), tx("Every document checked as soon as it is submitted", "كل مستند يُفحص فور تقديمه"), tx("Documents reach the importer first, who releases them", "تصل المستندات إلى المستورد أولاً، وهو يُفرج عنها"), tx("Signed, fingerprinted, every version kept on one record", "موقّعة ولها بصمة رقمية، وكل إصداراتها في سجل واحد")].map((x) => (
            <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" />{x}</li>
          ))}
        </ul>
      </div>
      {arrow}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {right.map(([p, d, gov]) => (
          <div key={p} className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card"><div className="flex items-center gap-1.5 text-small font-semibold">{gov && <Landmark className="size-4 text-sea-600" />}{p}</div><div className="text-micro text-muted">{d}</div></div>
        ))}
      </div>
    </div>
  );
}
