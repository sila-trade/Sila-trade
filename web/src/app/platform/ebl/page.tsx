"use client";
import { Clock, FolderOpen, KeyRound } from "lucide-react";
import { EblPreview } from "@/components/site/previews";
import { Card, CtaBand, Faq, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";

/** Platform: electronic bills of lading, said simply: what one is, how it moves, and why that helps. */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Collect your goods without waiting for paper", "استلم بضاعتك دون انتظار الأوراق")}
        sub={tx("The bill of lading is the document the buyer needs to collect the goods. On paper it travels by courier and can arrive after the ship. As an electronic bill of lading it moves in seconds, only one company holds it at a time, and the shipment file shows every handover through to the delivery order.", "بوليصة الشحن هي المستند الذي يحتاجه المشتري لاستلام البضاعة. وعلى الورق تُرسل بالبريد السريع وقد تصل بعد السفينة. أما البوليصة الإلكترونية فتنتقل في ثوانٍ، ولا تحملها إلا شركة واحدة في كل مرة، ويُظهر ملف الشحنة كل انتقال حتى إذن التسليم.")}
        visual={<EblPreview size="lg" />} />

      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("The shipping line issues it", "يصدرها الخط الملاحي"), body: tx("When the goods are loaded, the shipping line issues the eBL to the exporter on its own platform.", "عند تحميل البضاعة يصدر الخط الملاحي البوليصة الإلكترونية للمصدّر على منصته.") },
          { title: tx("The exporter passes it to the buyer", "ينقلها المصدّر إلى المشتري"), body: tx("Usually once the buyer has paid. The shipment file shows the handover.", "عادةً بعد سداد المشتري، ويُظهر ملف الشحنة انتقالها.") },
          { title: tx("The buyer hands it to the agent", "يسلّمها المشتري إلى الوكيل"), body: tx("When the ship arrives, the buyer hands it to the shipping line's agent in Kuwait, from the file.", "عند وصول السفينة يسلّمها المشتري إلى وكيل الخط الملاحي في الكويت، من داخل الملف.") },
          { title: tx("The agent releases the goods", "يُفرج الوكيل عن البضاعة"), body: tx("The agent issues the delivery order, which appears in the same file for the broker.", "يصدر الوكيل إذن التسليم، فيظهر في الملف نفسه للمخلّص.") },
        ]} />
      </Section>

      <Section title={tx("Why it helps", "لماذا تفيد")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={Clock} title={tx("No courier, no waiting", "لا بريد سريع ولا انتظار")}>{tx("Paper originals can arrive after the ship and hold up collection. An eBL arrives in seconds.", "قد تصل الأصول الورقية بعد السفينة فيتأخر الاستلام، والبوليصة الإلكترونية تصل في ثوانٍ.")}</Card>
          <Card icon={KeyRound} title={tx("Clear ownership", "ملكية واضحة")}>{tx("The file shows who holds the bill of lading now, and every handover before.", "يُظهر الملف من يحمل البوليصة الآن، وكل انتقال قبل ذلك.")}</Card>
          <Card icon={FolderOpen} title={tx("Everything in one place", "كل شيء في مكان واحد")}>{tx("The bill of lading, the delivery order and the declaration sit in the same shipment file.", "البوليصة وإذن التسليم والبيان في ملف الشحنة نفسه.")}</Card>
        </div>
      </Section>

      <Section tone="white" title={tx("Good to know", "معلومات مفيدة")}>
        <div className="max-w-3xl">
          <Faq items={[
            { q: tx("Does Sila issue bills of lading?", "هل تصدر صلة بوالص الشحن؟"), a: tx("No. Shipping lines issue them on their own platforms. Sila brings the eBL into the shipment file and records each handover.", "لا. تصدرها الخطوط الملاحية على منصاتها، وتُدخل صلة البوليصة الإلكترونية إلى ملف الشحنة وتسجّل كل انتقال.") },
            { q: tx("What about paper bills of lading?", "وماذا عن البوالص الورقية؟"), a: tx("A scan goes into the file like any other document, and the original follows its usual route.", "تدخل النسخة الممسوحة إلى الملف كأي مستند آخر، ويسلك الأصل طريقه المعتاد.") },
            { q: tx("What if someone can't accept an eBL?", "وماذا لو تعذّر على طرف قبول البوليصة الإلكترونية؟"), a: tx("The shipping line can switch it to paper, and the file records the switch.", "يمكن للخط الملاحي تحويلها إلى ورقية، ويسجّل الملف هذا التحويل.") },
          ]} />
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Bring your bills of lading into the file", "أدخل بوالص الشحن إلى الملف")} sub={tx("From the shipping line to the delivery order, in one shared file.", "من الخط الملاحي إلى إذن التسليم، في ملف مشترك واحد.")} />
    </SitePage>
  );
}
