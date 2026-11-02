"use client";
import { ArrowLeftRight, Ship } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/** Platform: bills of lading issued in the file, passed on by signature, exchanged with other platforms. */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Bills of lading, issued and handed over in the file", "سندات الشحن تصدر وتنتقل داخل الملف")}
        sub={tx("The shipping line or forwarder issues the bill of lading from the shipment file, title passes by signature, and the delivery order comes back to the same file.", "يصدر الخط الملاحي أو وكيل الشحن سند الشحن من ملف الشحنة، وتنتقل الملكية بالتوقيع، ويصدر إذن التسليم في الملف نفسه.")}
        visual={<ScreenMini scene="ebl" />} />
      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("Drafted from the file", "تُصاغ من الملف"), body: tx("The supplier approves the draft before anything is issued.", "يعتمد المورد المسودة قبل الإصدار.") },
          { title: tx("Issued as the deal needs", "تصدر كما تتطلب الصفقة"), body: tx("An eBL, a sea waybill or paper.", "سند شحن إلكتروني، أو مستند شحن بحري غير قابل للتداول، أو سند شحن ورقي.") },
          { title: tx("Title passes by signature", "تنتقل الملكية بالتوقيع"), body: tx("The file always shows who holds it.", "يُظهر الملف دائماً حاملها.") },
          { title: tx("Surrendered for delivery", "تُعاد إلى الناقل لاستلام البضاعة"), body: tx("The agent issues the delivery order into the same file.", "يصدر الوكيل إذن التسليم في الملف نفسه.") },
        ]} />
      </Section>
      <Section title={tx("Works with other eBL platforms", "تعمل مع منصات سندات الشحن الإلكترونية الأخرى")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card icon={ArrowLeftRight} title={tx("Sent and received over DCSA's standard", "تُرسل وتُستلم وفق معيار DCSA")}>{tx("The holder can send an eBL to another platform, or receive one from it, with title moving with it.", "يستطيع الحامل إرسال سند الشحن إلى منصة أخرى أو استلامه منها، وتنتقل الملكية معه.")}</Card>
          <Card icon={Ship} title={tx("Issued from the carrier's own system", "تصدر من نظام الناقل نفسه")}>{tx("A carrier can issue into Sila and receive the surrender over DCSA's APIs.", "يستطيع الناقل الإصدار في صلة واستلام سند الشحن المُعاد عبر واجهات DCSA.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("Issue your bills of lading in the file", "أصدروا سندات الشحن في الملف")} sub={tx("From the draft to the delivery order, in one shared file.", "من المسودة إلى إذن التسليم، في ملف مشترك واحد.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا") }} />
    </SitePage>
  );
}
