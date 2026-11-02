"use client";
import { Compass, Globe2, Handshake, Languages, Puzzle, ShieldCheck } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";

/** Company: about Sila, and the principles behind it. */
export default function About() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("About Sila", "عن صلة")}
        sub={tx("Sila (صلة) means connection. It connects the companies, brokers, banks, customs and agencies around each shipment on one platform, so goods clear on signed, checked documents.", "صلة تعني الربط: تربط الشركات والمخلّصين والبنوك والجمارك والجهات الحكومية حول كل شحنة على منصة واحدة، لتُخلَّص البضائع بناءً على مستندات موقّعة ومفحوصة.")} />
      <Section tone="white" title={tx("What we hold ourselves to", "ما نلتزم به")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Puzzle} title={tx("Alongside existing systems", "إلى جانب الأنظمة القائمة")}>{tx("Sila works with the systems customs and ports run, rather than replacing them.", "تعمل صلة مع أنظمة الجمارك والموانئ بدلاً من أن تحل محلها.")}</Card>
          <Card icon={Compass} title={tx("A record of every action", "سجل لكل إجراء")}>{tx("Every action is recorded in the file's history; legally binding acts are signed.", "يُسجَّل كل إجراء في سجل الملف، وتُوقَّع الإجراءات الملزمة قانونياً.")}</Card>
          <Card icon={ShieldCheck} title={tx("Decisions stay with their owners", "القرار لأصحابه")}>{tx("Customs, the agencies and banks decide in their own systems.", "تتخذ الجمارك والجهات الحكومية والبنوك قراراتها في أنظمتها.")}</Card>
          <Card icon={Globe2} title={tx("Every mode, every origin", "كل وسيلة نقل وكل منشأ")}>{tx("Sea, air and land, from any origin.", "بحراً وجواً وبراً، ومن أي بلد منشأ.")}</Card>
          <Card icon={Handshake} title={tx("Partners over rivals", "الشراكة لا المنافسة")}>{tx("We connect with carriers, eBL platforms and chambers rather than compete with them.", "نتعاون مع الناقلين ومنصات سندات الشحن الإلكترونية وغرف التجارة بدلاً من منافستهم.")}</Card>
          <Card icon={Languages} title={tx("Arabic and English", "العربية والإنجليزية")}>{tx("Every screen and notice works in both, equally.", "كل شاشة وكل إشعار متاح باللغتين على حد سواء.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم")} sub={tx("We reply in Arabic or English.", "نرد بالعربية أو الإنجليزية.")} />
    </SitePage>
  );
}
