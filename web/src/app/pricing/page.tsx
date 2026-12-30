"use client";
import { CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { PRICE_LINES } from "@/lib/site";

/** Company: what a shipment file costs and who pays, one line each, from the published price (audit 228 KBS-03). */
export default function PricingPage() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Pricing", "الأسعار", "Цены")}
        sub={tx("One price, for the shipment file. Everything else in Sila is free.", "سعر واحد لملف الشحنة، وكل ما عداه في صلة مجاني.", "Одна цена, за файл поставки. Всё остальное в Sila бесплатно.")} />
      <Section tone="white">
        <ul className="max-w-[52rem] list-disc space-y-3 ps-5 text-body text-muted">
          {PRICE_LINES.map((l) => <li key={l.en}>{tx(l.en, l.ar, l.ru)}</li>)}
        </ul>
      </Section>
      <CtaBand title={tx("Questions about a charge?", "أسئلة عن رسم؟", "Вопросы о списании?")} sub={tx("Write to us. We reply in Arabic or English.", "راسلونا، ونرد بالعربية أو الإنجليزية.", "Напишите нам. Мы отвечаем на арабском или английском.")} primary={{ href: "/contact/", label: tx("Contact", "تواصلوا معنا", "Контакты") }} />
    </SitePage>
  );
}
