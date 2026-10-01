"use client";
import { FaqList } from "@/components/site/faq";
import { CtaBand, PageHero, Related, Section, SitePage, SiteTabs, useTx } from "@/components/site/shell";
import { type Audience, FAQ } from "@/lib/faq";

/** Resources: questions and answers, tabbed by audience. */
export default function FaqPage() {
  const tx = useTx();
  const tabs: [Audience, string][] = [
    ["general", tx("Everyone", "للجميع")],
    ["importers", tx("Importers", "المستوردون")],
    ["exporters", tx("Exporters", "المصدّرون")],
    ["brokers", tx("Brokers", "المخلّصون")],
    ["logistics", tx("Forwarders and agents", "وكلاء الشحن والوكلاء")],
    ["customs", tx("Customs", "الجمارك")],
    ["banks", tx("Banks", "البنوك")],
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Questions and answers", "أسئلة وأجوبة")}
        sub={tx("Straight answers about Sila for every party on a shipment file: what it does, what it doesn't, who sees what, and what it costs.", "أجوبة واضحة عن صلة لكل أطراف ملف الشحنة: ما تفعله وما لا تفعله، ومن يرى ماذا، وكم تكلف.")} />

      <Section tone="white">
        <SiteTabs label={tx("Questions by audience", "الأسئلة حسب الفئة")} items={tabs.map(([a, label]) => {
          const items = FAQ.filter((f) => f.for.includes(a));
          return { id: a, label, count: items.length, panel: <div className="max-w-[52rem]"><FaqList items={items} /></div> };
        })} />
      </Section>

      <Related />
      <CtaBand title={tx("Didn't find your question?", "لم تجد سؤالك؟")} sub={tx("Ask us directly. We reply in Arabic or English.", "اسألنا مباشرة، ونرد بالعربية أو الإنجليزية.")} />
    </SitePage>
  );
}
