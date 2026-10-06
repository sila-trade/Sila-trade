"use client";
import { ArrowLeftRight, Clock, FolderOpen, KeyRound, Ship } from "lucide-react";
import { Card, CtaBand, Faq, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ProductShot } from "@/components/site/product-shot";

/** Platform: bills of lading issued in Sila by the line or forwarder, checked by the supplier, handed over in the file. */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Bills of lading, issued and handed over in the file", "بوالص الشحن تصدر وتنتقل داخل الملف")}
        sub={tx("The shipping line or forwarder issues the bill of lading in Sila, pre-filled from the shipment file. The supplier checks the draft, title passes to the buyer with a signature, and the delivery order comes back to the same file.", "يصدر الخط الملاحي أو وكيل الشحن بوليصة الشحن في صلة معبّأة من ملف الشحنة. يراجع المورد المسودة، وتنتقل الملكية إلى المشتري بتوقيع، ويعود إذن التسليم إلى الملف نفسه.")}
        visual={<ProductShot scene="ebl" />} />

      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("The line or forwarder issues it", "يصدرها الخط أو وكيل الشحن"), body: tx("From Sila's form, already filled in from the file, or from the PDF its own system prints.", "من نموذج صلة المعبّأ من الملف، أو من الملف الذي يطبعه نظامه.") },
          { title: tx("The supplier checks the draft", "يراجع المورد المسودة"), body: tx("Approve it, or ask for a change, before anything is issued.", "يعتمدها أو يطلب تعديلاً قبل الإصدار.") },
          { title: tx("Issued the way the deal needs", "تصدر كما تتطلب الصفقة"), body: tx("An eBL when the supplier holds title until paid, a sea waybill when the goods are paid for, paper when the banks hold title.", "بوليصة إلكترونية حين يحتفظ المورد بالملكية حتى الدفع، وبوليصة شحن بحري للبضاعة المدفوعة، وورقية حين تحفظ البنوك الملكية.") },
          { title: tx("Title passes in seconds", "تنتقل الملكية في ثوانٍ"), body: tx("The supplier transfers the eBL to the buyer with a signature. The file always shows who holds it.", "ينقل المورد البوليصة إلى المشتري بتوقيع، ويُظهر الملف دائماً من يحملها.") },
          { title: tx("The agent releases the goods", "يُفرج الوكيل عن البضاعة"), body: tx("The buyer surrenders it to the line's agent at the port, who issues the delivery order into the same file.", "يسلّمها المشتري إلى وكيل الخط في الميناء، فيصدر إذن التسليم في الملف نفسه.") },
        ]} />
      </Section>

      <Section title={tx("Why it helps", "لماذا تفيد")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={Clock} title={tx("No originals to courier", "لا أصول تُرسل بالبريد")}>{tx("Each handover is one signature in the file, so nothing waits at a courier or a desk.", "كل انتقال توقيع واحد في الملف، فلا شيء ينتظر لدى بريد أو مكتب.")}</Card>
          <Card icon={KeyRound} title={tx("One holder, every step", "حامل واحد وكل خطوة")}>{tx("Only the holder can pass it on, and every endorsement, surrender or amendment is recorded.", "لا ينقلها إلا حاملها، وكل تظهير أو تسليم أو تعديل مسجّل.")}</Card>
          <Card icon={FolderOpen} title={tx("Drafts checked in one place", "مراجعة المسودات في مكان واحد")}>{tx("The draft, the supplier's changes, the bill, the delivery order and the declaration sit in the same shipment file.", "المسودة وتعديلات المورد والبوليصة وإذن التسليم والبيان في ملف الشحنة نفسه.")}</Card>
        </div>
      </Section>

      <Section tone="white" title={tx("Works with other eBL platforms", "تعمل مع منصات البوالص الإلكترونية الأخرى")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card icon={ArrowLeftRight} title={tx("Sent and received over DCSA's standard", "تُرسل وتُستلم وفق معيار DCSA")}>{tx("The holder can send an eBL to a party on another platform, and receive one from it, over DCSA's PINT standard. Title moves with it, and the file records where it went.", "يستطيع الحامل إرسال البوليصة الإلكترونية إلى طرف على منصة أخرى، واستلامها منه، وفق معيار PINT من DCSA. وتنتقل الملكية معها، ويسجّل الملف أين ذهبت.")}</Card>
          <Card icon={Ship} title={tx("Issued from the carrier's own system", "تصدر من نظام الناقل نفسه")}>{tx("A carrier can issue an eBL into Sila from its own system and receive the surrender there, over DCSA's Issuance and Surrender APIs, with nothing retyped.", "يستطيع الناقل إصدار البوليصة الإلكترونية في صلة من نظامه واستلامها عند تسليمها فيه، عبر واجهتي الإصدار والتسليم من DCSA، دون إعادة كتابة شيء.")}</Card>
        </div>
      </Section>

      <Section title={tx("Good to know", "معلومات مفيدة")}>
        <div className="max-w-3xl">
          <Faq items={[
            { q: tx("Who issues the bill of lading?", "من يصدر بوليصة الشحن؟"), a: tx("The shipping line, or the forwarder for a house bill, as always. They issue it in Sila instead of printing originals.", "الخط الملاحي، أو وكيل الشحن للبوليصة الفرعية، كالمعتاد، لكنهم يصدرونها في صلة بدل طباعة الأصول.") },
            { q: tx("Does every party need an account?", "هل يحتاج كل طرف إلى حساب؟"), a: tx("Suppliers, forwarders and lines work from a secure link. To issue or hold an eBL, a company is verified once.", "يعمل الموردون ووكلاء الشحن والخطوط من رابط آمن، وتُوثَّق الشركة مرة واحدة لتصدر البوليصة الإلكترونية أو تحملها.") },
            { q: tx("What if someone can't accept an eBL?", "وماذا لو تعذّر على طرف قبول البوليصة الإلكترونية؟"), a: tx("The holder can switch it to paper: the line prints the originals and the file records the switch.", "يمكن لحاملها تحويلها إلى ورقية: يطبع الخط الأصول ويسجّل الملف التحويل.") },
            { q: tx("Can a bill be amended after it's issued?", "هل يمكن تعديل البوليصة بعد إصدارها؟"), a: tx("Yes. The holder asks, the issuer amends it, and the amended bill replaces the old one as a new version.", "نعم. يطلب الحامل التعديل، ويعدّلها المُصدِر، وتحلّ المعدّلة محل القديمة بإصدار جديد.") },
          ]} />
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Issue your bills of lading in the file", "أصدر بوالص الشحن في الملف")} sub={tx("From the draft to the delivery order, in one shared file.", "من المسودة إلى إذن التسليم، في ملف مشترك واحد.")} />
    </SitePage>
  );
}
