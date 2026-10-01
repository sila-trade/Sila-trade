"use client";
import { Clock, FolderOpen, KeyRound } from "lucide-react";
import { EblPreview } from "@/components/site/previews";
import { Card, CtaBand, Faq, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";

/** Platform: electronic bills of lading in the shipment file: how they move between the parties, and what that gives them. */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Collect your goods without waiting for paper", "استلم بضاعتك دون انتظار الأوراق")}
        sub={tx("The eBL issued on the shipping line's platform comes into the shipment file. Every handover, from the exporter to the buyer to the shipping agent, happens in the file, which always shows who holds it, and the delivery order comes back to the same place.", "تدخل البوليصة الإلكترونية الصادرة على منصة الخط الملاحي إلى ملف الشحنة. ويتم كل انتقال، من المصدّر إلى المشتري إلى الوكيل الملاحي، داخل الملف الذي يُظهر دائماً من يحملها، ويعود إذن التسليم إلى المكان نفسه.")}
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
          <Card icon={Clock} title={tx("Handed over in seconds", "تُسلَّم في ثوانٍ")}>{tx("Each handover is one step in the file, with no originals to courier or collect.", "كل انتقال خطوة واحدة في الملف، دون أصول تُرسل بالبريد أو تُستلم.")}</Card>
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
