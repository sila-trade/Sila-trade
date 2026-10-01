"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, FileSearch, FileSignature, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CtaBand, PageHero, Section, SitePage } from "@/components/site/shell";
import { cx } from "@/components/ui";
import { FAMILIES, FAMILY, HANDLING, type Handling, LIBRARY } from "@/lib/sila/library";

const H_ICON = { title: FileSignature, checked: FileSearch, signed: BadgeCheck };

/** The document library: every type Sila carries, by family, with how each is handled (research/08 §3). */
export default function Documents() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [q, setQ] = useState("");
  const [h, setH] = useState<Handling | "all">("all");
  const match = (e: (typeof LIBRARY)[number]) =>
    (h === "all" || e.handling === h) && (!q.trim() || [e.name.en, e.name.ar, e.desc.en, e.desc.ar, e.kuwait?.en ?? "", e.kuwait?.ar ?? ""].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const count = (k: Handling) => LIBRARY.filter((e) => e.handling === k).length;
  return (
    <SitePage>
      <PageHero crumb={tx("Document library", "مكتبة المستندات")}
        title={tx("Every document a Kuwaiti shipment can meet", "كل مستند قد تحتاجه شحنة إلى الكويت")}
        sub={tx(`${LIBRARY.length} document types in ${FAMILIES.length} families, paper or electronic, from any origin and for every mode. Each one arrives into a shipment file, signed by a verified company, and can be verified by anyone.`, `${LIBRARY.length} نوعاً من المستندات في ${FAMILIES.length} فئات، ورقية أو إلكترونية، من أي منشأ ولكل وسائط النقل. يصل كل منها إلى ملف شحنة بتوقيع شركة موثّقة، ويمكن لأي أحد التحقق منه.`)} />

      <Section tone="white" title={tx("Three ways Sila handles a document", "ثلاث طرق تتعامل بها صلة مع المستند")}>
        <div className="grid gap-4 md:grid-cols-3">
          {(["checked", "signed", "title"] as Handling[]).map((k) => {
            const I = H_ICON[k];
            return (
              <button key={k} onClick={() => setH(h === k ? "all" : k)} className={cx("rounded-2xl border bg-white p-6 text-start transition", h === k ? "border-sea-400 shadow-[0_24px_60px_-40px_rgb(43_92_158/0.6)]" : "border-line hover:border-sea-300")}>
                <div className="flex items-center justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-sea-600"><I className="size-5" strokeWidth={1.75} /></span><span className="title text-[26px] tabular-nums text-sea-500">{count(k)}</span></div>
                <h3 className="mt-4 text-[16.5px] font-semibold">{L(HANDLING[k].name)}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{L(HANDLING[k].desc)}</p>
              </button>
            );
          })}
        </div>
      </Section>

      <Section>
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 basis-72">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Search: invoice, halal, waybill, PAFN…", "ابحث: فاتورة، حلال، بوليصة، الهيئة العامة للغذاء…")}
              className="w-full rounded-xl border border-line-strong bg-white py-3 pe-3 ps-10 text-[14.5px] outline-none focus:border-sea-400 focus:ring-4 focus:ring-sea-400/15" />
          </div>
          <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
            {(["all", "checked", "signed", "title"] as const).map((k) => (
              <button key={k} onClick={() => setH(k)} className={cx("rounded-lg px-3 py-2 text-[13.5px] font-medium", h === k ? "bg-accent text-white" : "text-muted hover:text-fg")}>
                {k === "all" ? tx("All", "الكل") : L(HANDLING[k].name)}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          {FAMILIES.map((f) => {
            const list = LIBRARY.filter((e) => e.family === f && match(e));
            if (!list.length) return null;
            return (
              <div key={f} id={f} className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-6 py-4">
                  <h2 className="text-[18px] font-semibold">{L(FAMILY[f].name)} <span className="ms-1 font-normal text-faint">{list.length}</span></h2>
                  <p className="text-[13.5px] text-muted">{L(FAMILY[f].desc)}</p>
                </div>
                <ul className="divide-y divide-line">
                  {list.map((e) => {
                    const I = H_ICON[e.handling];
                    return (
                      <li key={e.type} className="grid gap-x-6 gap-y-1 px-6 py-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_12rem]">
                        <div className="min-w-0"><div className="text-[14.5px] font-semibold">{L(e.name)}</div><div className="mt-0.5 text-[13px] text-muted">{L(e.desc)}</div></div>
                        <div className="text-[13px] text-muted md:pt-0.5">{e.kuwait ? L(e.kuwait) : ""}{e.later && <span className="block text-faint">{L(e.later)}</span>}</div>
                        <div className="flex items-center gap-1.5 text-[13px] font-medium text-sea-600 md:justify-end md:pt-0.5"><I className="size-4" strokeWidth={1.75} />{L(HANDLING[e.handling].name)}</div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {FAMILIES.every((f) => !LIBRARY.some((e) => e.family === f && match(e))) && <p className="rounded-2xl border border-line bg-white px-6 py-10 text-center text-[14px] text-muted">{tx("No document type matches. Anything else can travel as \"Other document\".", "لا يطابق أي نوع. يمكن إرسال أي مستند آخر كـ\"مستند آخر\".")}</p>}
        </div>
        <div className="mt-10 rounded-2xl border border-line bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div><div className="text-[16px] font-semibold">{tx("Electronic bills of lading", "بوالص الشحن الإلكترونية")}</div><p className="mt-1 text-[14px] text-muted">{tx("Title documents move with one holder at a time and end in a delivery order.", "تنتقل مستندات الملكية بحائز واحد في كل مرة وتنتهي بإذن التسليم.")}</p></div>
          <Link href="/platform/ebl/" className="mt-4 inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-accent-text sm:mt-0">{tx("How eBLs work in Sila", "كيف تعمل البوالص في صلة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
        </div>
      </Section>

      <CtaBand title={tx("Bring every document into the file", "أدخل كل مستند إلى الملف")} sub={tx("Checklist documents, and anything else the shipment needs, signed and verifiable.", "مستندات القائمة وكل ما تحتاجه الشحنة، موقّعة وقابلة للتحقق.")} />
    </SitePage>
  );
}
