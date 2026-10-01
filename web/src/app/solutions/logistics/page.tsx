"use client";
import Link from "next/link";
import { Anchor, ArrowRight, Boxes, PackageCheck, Plane, Ship, Truck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { EblPreview, FlowPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps, TodayNext } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: forwarders, carriers and shipping agents. Bills of lading, eBLs and delivery orders in the file. */
export default function Logistics() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين")}
        title={tx("Transport documents where the shipment lives", "مستندات النقل حيث تعيش الشحنة")}
        sub={tx("Bills of lading, air waybills and road consignment notes submitted once, into the file every party works from. Electronic bills of lading held and surrendered in it. Delivery orders issued into it.", "بوالص الشحن وبوالص الشحن الجوي وإشعارات النقل البري تُقدّم مرة واحدة في الملف الذي تعمل منه كل الأطراف. والبوالص الإلكترونية تُحفظ وتُسلّم فيه، وأذونات التسليم تصدر فيه.")}
        actions={<>
          <Link href="/contact/" className={btn.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/platform/ebl/" className={btn.secondary}>{tx("Electronic bills of lading", "البوالص الإلكترونية")}</Link>
        </>}
        visual={<EblPreview />} />

      <Section tone="white" title={tx("For each role in the chain", "لكل دور في السلسلة")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Boxes} title={tx("Forwarders", "وكلاء الشحن")}>{tx("Submit for your clients across all their files: the transport document, packing details, consolidation papers. Status is visible to everyone, so nobody calls to ask.", "قدّم لعملائك في كل ملفاتهم: مستند النقل وتفاصيل التعبئة وأوراق التجميع. الحالة مرئية للجميع فلا يتصل أحد ليسأل.")}</Feature>
          <Feature icon={PackageCheck} title={tx("Shipping agents", "الوكلاء الملاحيون")}>{tx("When the importer surrenders the eBL, issue the delivery order straight into the file. The broker declares against it; no counter visit, no paper and no Civil ID copies.", "حين يسلّم المستورد البوليصة الإلكترونية، أصدر إذن التسليم مباشرة في الملف. يقدّم المخلّص البيان على أساسه دون مراجعة أو ورق أو نسخ بطاقات مدنية.")}</Feature>
          <Feature icon={Anchor} title={tx("Carriers", "الناقلون")}>{tx("eBLs issued on your platform arrive in Sila over the DCSA standard. Title history, holder and surrender are kept with the shipment's other documents.", "تصل البوالص الإلكترونية الصادرة على منصتك إلى صلة وفق معيار DCSA. ويُحفظ سجل الملكية والحامل والتسليم مع بقية مستندات الشحنة.")}</Feature>
          <Feature icon={Ship} title={tx("Sea", "البحر")}>{tx("Bills of lading, sea waybills, eBLs, delivery orders and container details.", "بوالص الشحن والبوالص البحرية والإلكترونية وأذونات التسليم وتفاصيل الحاويات.")}</Feature>
          <Feature icon={Plane} title={tx("Air", "الجو")}>{tx("Air waybills and house air waybills, matched to the invoice and packing list.", "بوالص الشحن الجوي الرئيسية والفرعية، مطابقة للفاتورة وقائمة التعبئة.")}</Feature>
          <Feature icon={Truck} title={tx("Land", "البر")}>{tx("CMR road consignment notes and transit papers through Saudi Arabia, for the routes trade moved to in 2026.", "إشعارات النقل البري CMR وأوراق العبور عبر السعودية، للمسارات التي انتقلت إليها التجارة في 2026.")}</Feature>
        </div>
      </Section>

      <Section title={tx("One shipment, every party", "شحنة واحدة وكل الأطراف")} sub={tx("Each party submits what it owes into the same file. Nobody forwards attachments, and everyone sees the same version.", "يقدّم كل طرف ما عليه في الملف نفسه. لا أحد يعيد إرسال المرفقات، والجميع يرى الإصدار نفسه.")}>
        <FlowPreview />
      </Section>

      <Section tone="white">
        <Split title={tx("Surrender, then the delivery order", "التسليم، ثم إذن التسليم")} visual={
          <Steps vertical items={[
            { title: tx("eBL arrives", "تصل البوليصة"), body: tx("From the carrier's platform, endorsed to the importer.", "من منصة الناقل، مظهّرة إلى المستورد.") },
            { title: tx("Importer surrenders", "يسلّم المستورد"), body: tx("To you, the carrier's agent in Kuwait.", "إليك بصفتك وكيل الناقل في الكويت.") },
            { title: tx("You issue the DO", "تصدر الإذن"), body: tx("Into the file, signed; the broker is told.", "في الملف وموقّعاً، ويُبلَّغ المخلّص.") },
          ]} />}>
          <p>{tx("Today the delivery order means a visit to your counter with the original bill of lading. With the eBL in the file, surrender and the delivery order happen in the same place as the declaration, and the release is on the record.", "يعني إذن التسليم اليوم مراجعة مكتبك بأصل البوليصة. ومع البوليصة الإلكترونية في الملف يحدث التسليم وإصدار الإذن في مكان البيان نفسه، ويثبت الإفراج في السجل.")}</p>
          <p>{tx("Paper bills still work: switch an eBL to paper when a party can't receive it, and the file records why.", "وتبقى البوالص الورقية متاحة: حوّل البوليصة الإلكترونية إلى ورقية حين يتعذر على طرف استلامها، ويسجّل الملف السبب.")}</p>
        </Split>
      </Section>

      <Section title={tx("What's live, and what comes next", "ما هو متاح وما هو قادم")}>
        <TodayNext
          today={[
            { title: tx("Transport documents in the file", "مستندات النقل في الملف"), body: tx("B/L, sea waybill, air waybill, CMR and delivery orders, each checked against the invoice and packing list.", "البوليصة والبوليصة البحرية والجوية وCMR وأذونات التسليم، كل منها مطابق للفاتورة وقائمة التعبئة.") },
            { title: tx("eBL title and surrender", "ملكية البوليصة الإلكترونية وتسليمها"), body: tx("Holder, endorsement history and surrender for delivery, kept with the shipment.", "الحامل وسجل التظهير والتسليم مقابل الإفراج، محفوظة مع الشحنة.") },
            { title: tx("Delivery orders by the agent", "أذونات التسليم من الوكيل"), body: tx("Issued into the file after surrender, visible to the broker at once.", "تصدر في الملف بعد التسليم، ويراها المخلّص فوراً.") },
          ]}
          next={[
            { title: tx("Container release and gate appointments", "الإفراج عن الحاويات ومواعيد البوابات"), body: tx("Release status from terminals and slots for trucks, the port community layer Kuwait doesn't have yet.", "حالة الإفراج من المحطات ومواعيد الشاحنات، طبقة مجتمع الميناء التي لا تملكها الكويت بعد.") },
            { title: tx("More carrier platforms", "منصات ناقلين أكثر"), body: tx("eBLs from any platform that speaks DCSA, with title kept wherever it was issued.", "البوالص من أي منصة تعتمد DCSA، مع بقاء الملكية حيث صدرت.") },
            { title: tx("Forwarding system connectors", "وصلات أنظمة الشحن"), body: tx("Submit from CargoWise and similar systems instead of uploading.", "التقديم من CargoWise وأنظمة مماثلة بدلاً من الرفع.") },
          ]} />
      </Section>

      <CtaBand title={tx("Issue your next delivery order in Sila", "أصدر إذن التسليم القادم في صلة")} sub={tx("We'll set up your agency and the carriers you represent in Kuwait.", "نجهّز وكالتك والناقلين الذين تمثلهم في الكويت.")} />
    </SitePage>
  );
}
