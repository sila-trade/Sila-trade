"use client";
import { useState } from "react";
import { Anchor, BadgeCheck, FileSearch, FileSignature, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, useTx } from "@/components/site/shell";
import { cx } from "@/components/ui";
import { FAMILIES, FAMILY, HANDLING, type Handling, LIBRARY } from "@/lib/sila/library";

const H_ICON = { title: FileSignature, checked: FileSearch, signed: BadgeCheck };

/** Resources: the document library, every type Sila carries, by family, with how each is handled (research/08 §3). */
export default function Documents() {
  const { L } = useT();
  const tx = useTx();
  const [q, setQ] = useState("");
  const [h, setH] = useState<Handling | "all">("all");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const match = (e: (typeof LIBRARY)[number]) =>
    (h === "all" || e.handling === h) && (!q.trim() || [e.name.en, e.name.ar, e.desc.en, e.desc.ar, e.kuwait?.en ?? "", e.kuwait?.ar ?? ""].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const count = (k: Handling) => LIBRARY.filter((e) => e.handling === k).length;
  const shown = FAMILIES.map((f) => ({ f, list: LIBRARY.filter((e) => e.family === f && match(e)) })).filter((x) => x.list.length);
  const filters: (Handling | "all")[] = ["all", "checked", "signed", "title"];
  const filterGroup = (className: string) => (
    <div role="group" aria-label={tx("Filter by handling", "تصفية حسب طريقة التعامل")} className={cx("scroll-row flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface-2 p-1", className)}>
      {filters.map((k) => (
        <button key={k} type="button" onClick={() => setH(k)} aria-pressed={h === k}
          className={cx("shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-small font-medium transition", h === k ? "bg-white text-fg shadow-[0_1px_2px_rgb(6_18_42/0.08)]" : "text-muted hover:text-fg")}>
          {k === "all" ? tx("All", "الكل") : L(HANDLING[k].name)}
        </button>
      ))}
    </div>
  );
  return (
    <SitePage>
      <PageHero
        title={tx("Every document a shipment to Kuwait may need", "كل مستند قد تحتاجه شحنة إلى الكويت")}
        sub={tx(`${LIBRARY.length} document types in eight families, paper or electronic, from any origin and for every mode. Each one comes into a shipment file signed by its sender, showing whether that company is verified, and anyone can verify it.`, `${LIBRARY.length} نوعاً من المستندات في ثماني فئات، ورقية أو إلكترونية، من أي منشأ ولكل وسائل النقل. يصل كل منها إلى ملف الشحنة موقّعاً من مرسله مع بيان هل شركته موثّقة، ويمكن لأي شخص التحقق منه.`)} />

      <Section tone="white" title={tx("Three ways Sila handles a document", "ثلاث طرق تتعامل بها صلة مع المستند")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(["checked", "signed", "title"] as Handling[]).map((k) => (
            <Card key={k} icon={H_ICON[k]} title={L(HANDLING[k].name)} count={count(k)}>{L(HANDLING[k].desc)}</Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="sticky top-16 z-20 -mx-5 border-b border-line bg-[#f2f6fb]/95 px-5 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative min-w-0 sm:flex-1 sm:basis-72">
              <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Search the library", "ابحث في المكتبة")} placeholder={tx("Search: invoice, halal, waybill, food authority…", "ابحث: فاتورة، حلال، بوليصة، هيئة الغذاء…")}
                className="w-full rounded-xl border border-line-strong bg-white py-3 pe-3 ps-10 text-[16px] outline-none focus:border-sea-400 focus:ring-4 focus:ring-sea-400/15 sm:text-[14.5px]" />
            </div>
            {filterGroup("max-sm:hidden")}
          </div>
        </div>
        <div className="mb-8 mt-3 space-y-3 lg:mt-0">
          {filterGroup("sm:hidden max-sm:[mask-image:linear-gradient(to_right,#000_calc(100%_-_1.25rem),transparent)] max-sm:rtl:[mask-image:linear-gradient(to_left,#000_calc(100%_-_1.25rem),transparent)]")}
          <nav aria-label={tx("Families", "الفئات")} className="scroll-row flex gap-2 overflow-x-auto lg:hidden">
            {shown.map(({ f, list }) => <a key={f} href={`#${f}`} className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-white px-3 py-1.5 text-caption font-medium text-muted">{L(FAMILY[f].name)} <span className="tabular-nums text-faint">{list.length}</span></a>)}
          </nav>
        </div>

        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          <nav aria-label={tx("Families", "الفئات")} className="hidden lg:block">
            <ul className="sticky top-24 space-y-0.5">
              {shown.map(({ f, list }) => (
                <li key={f}><a href={`#${f}`} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-small text-muted hover:bg-white hover:text-fg">{L(FAMILY[f].name)}<span className="tabular-nums text-faint">{list.length}</span></a></li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0 space-y-6">
            {shown.map(({ f, list }) => {
              const all = open.has(f) || !!q.trim();
              return (
                <div key={f} id={f} className="scroll-mt-40 overflow-hidden rounded-2xl border border-line bg-white shadow-card sm:scroll-mt-24">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
                    <h2 className="text-title font-semibold">{L(FAMILY[f].name)} <span className="ms-1 font-normal tabular-nums text-faint">{list.length}</span></h2>
                    <p className="text-caption text-muted">{L(FAMILY[f].desc)}</p>
                  </div>
                  <ul className="divide-y divide-line">
                    {list.map((e, i) => {
                      const I = H_ICON[e.handling];
                      return (
                        <li key={e.type} className={cx("grid grid-cols-1 gap-x-6 gap-y-1 px-5 py-4 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_11rem]", !all && i >= 4 && "max-sm:hidden")}>
                          <div className="min-w-0"><div className="text-small font-semibold">{L(e.name)}</div><div className="mt-0.5 text-caption text-muted">{L(e.desc)}</div></div>
                          <div className="text-caption text-muted md:pt-0.5">{e.kuwait ? L(e.kuwait) : ""}{e.later && <span className="block text-faint">{L(e.later)}</span>}</div>
                          <div className="flex items-center gap-1.5 text-caption text-muted md:justify-end md:pt-0.5"><I className="size-4 text-sea-600" strokeWidth={1.75} />{L(HANDLING[e.handling].name)}</div>
                        </li>
                      );
                    })}
                  </ul>
                  {!all && list.length > 4 && (
                    <button type="button" onClick={() => setOpen(new Set(open).add(f))} className="w-full border-t border-line px-5 py-3 text-start text-small font-semibold text-accent-text sm:hidden">
                      {tx(`Show all ${list.length}`, `عرض الكل (${list.length})`)}
                    </button>
                  )}
                </div>
              );
            })}
            {!shown.length && <p className="rounded-2xl border border-line bg-white px-6 py-10 text-center text-small text-muted">{tx("No document type matches. Anything else can travel as \"Other document\".", "لا يطابق أي نوع. ويمكن إرسال أي مستند آخر بوصفه \"مستنداً آخر\".")}</p>}
            <Callout icon={Anchor} title={tx("Electronic bills of lading", "بوالص الشحن الإلكترونية")} action={<More href="/platform/ebl/">{tx("How eBLs work in Sila", "كيف تعمل البوالص الإلكترونية في صلة")}</More>}>
              {tx("Title documents move with one holder at a time and end in a delivery order.", "تنتقل مستندات الملكية بحامل واحد في كل مرة، وتنتهي بإذن التسليم.")}
            </Callout>
          </div>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Bring every document into the file", "أدخل كل مستند إلى الملف")} sub={tx("Checklist documents, and anything else the shipment needs, signed and verifiable.", "مستندات القائمة وكل ما تحتاجه الشحنة، موقّعة وقابلة للتحقق.")} />
    </SitePage>
  );
}
