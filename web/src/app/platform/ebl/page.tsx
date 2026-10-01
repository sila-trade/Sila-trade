"use client";
import { ArrowRightLeft, FileSignature, Landmark, Layers, PackageCheck, Scale, Ship } from "lucide-react";
import { EblPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, Split, Stepper, TodayNext, useTx } from "@/components/site/shell";

/** Platform: electronic bills of lading, from the carrier to the delivery order (research/08 §2.2). */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Electronic bills of lading, through to the delivery order", "بوالص الشحن الإلكترونية حتى إذن التسليم")}
        sub={tx("An electronic bill of lading (eBL) comes into the shipment file like any other document, but with title: one holder at a time, endorsed to the buyer, and surrendered to the carrier's agent in Kuwait for the delivery order.", "تدخل بوليصة الشحن الإلكترونية ملف الشحنة كأي مستند آخر، لكنها سند ملكية: حامل واحد في كل مرة، تُظهَّر للمشتري، وتُسلَّم لوكيل الناقل في الكويت مقابل إذن التسليم.")}
        visual={<EblPreview size="lg" />} />

      <Section tone="white">
        <Split as="h2" title={tx("How an eBL moves in Sila", "كيف تنتقل البوليصة الإلكترونية في صلة")} visual={
          <Stepper vertical items={[
            { title: tx("The carrier issues it", "يصدرها الناقل"), body: tx("On its own eBL platform, to the shipper, once the goods are on board.", "على منصته الإلكترونية إلى الشاحن بعد تحميل البضائع.") },
            { title: tx("The exporter brings it into the file", "يُدخلها المصدّر إلى الملف"), body: tx("Instead of a scan, and endorses it to the buyer.", "بدلاً من نسخة ممسوحة، ويظهّرها للمشتري.") },
            { title: tx("The importer holds title", "يصبح المستورد حاملها"), body: tx("Checked like any bill of lading: consignee, weights, packages.", "تُفحص كأي بوليصة: المرسل إليه والأوزان والطرود.") },
            { title: tx("Surrender for delivery", "تسليم البوليصة لاستلام البضاعة"), body: tx("To the carrier's agent in Kuwait, from the file.", "لوكيل الناقل في الكويت، من داخل الملف.") },
            { title: tx("The delivery order is added", "يُضاف إذن التسليم"), body: tx("Into the same file; the broker declares against it.", "إلى الملف نفسه، ويقدّم المخلّص البيان على أساسه.") },
          ]} />}>
          <p>{tx("Kuwait's release chain already runs through the bill of lading: the shipping agent issues the delivery order against it. With the eBL in the shipment file, the surrender and the delivery order sit beside the declaration sheet.", "تمر سلسلة الإفراج في الكويت بالبوليصة أصلاً: يصدر الوكيل الملاحي إذن التسليم مقابلها. ومع البوليصة الإلكترونية في ملف الشحنة يكون التسليم وإذن التسليم إلى جانب ورقة البيان.")}</p>
          <p>{tx("Sila shows who holds title and every step that got it there, to the broker and to customs. Every transfer is on the record.", "تُظهر صلة حامل البوليصة وكل خطوة أوصلته إليها، للمخلّص وللجمارك، وكل نقل مسجّل.")}</p>
          <More href="/solutions/logistics/">{tx("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين")}</More>
        </Split>
      </Section>

      <Section title={tx("Every kind of bill of lading", "كل أنواع البوالص")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Ship} title={tx("Master eBL", "البوليصة الرئيسية الإلكترونية")}>{tx("Issued by the ocean carrier, to order or to a named consignee.", "يصدرها الناقل البحري لأمر أو لمرسل إليه مسمّى.")}</Card>
          <Card icon={Layers} title={tx("House bill of lading", "البوليصة الفرعية")}>{tx("Issued by a forwarder or NVOCC for consolidated cargo, paper or electronic.", "يصدرها وكيل الشحن للبضائع المجمّعة، ورقية أو إلكترونية.")}</Card>
          <Card icon={ArrowRightLeft} title={tx("FIATA multimodal bill (FBL)", "بوليصة فياتا متعددة الوسائط (FBL)")}>{tx("Sea, road and air under one negotiable document, for routes through Saudi and UAE ports.", "البحر والبر والجو بمستند واحد قابل للتداول، للطرق عبر الموانئ السعودية والإماراتية.")}</Card>
          <Card icon={FileSignature} title={tx("BIMCO bill of lading", "بوليصة بيمكو")}>{tx("The charter-party bill for dry and liquid bulk.", "بوليصة مشارطة الإيجار للبضائع السائبة الجافة والسائلة.")}</Card>
          <Card icon={PackageCheck} title={tx("Sea waybill", "بوليصة الشحن البحري غير القابلة للتداول")}>{tx("Non-negotiable: the named consignee collects without an original.", "غير قابلة للتداول: يستلم المرسل إليه المسمّى البضاعة دون أصل.")}</Card>
          <Card icon={Landmark} title={tx("Paper, when needed", "الورق عند الحاجة")}>{tx("The holder can ask the carrier to switch an eBL to paper originals, and the switch is on the record.", "يمكن للحامل أن يطلب من الناقل تحويل البوليصة إلى أصول ورقية، ويُسجَّل التحويل في الملف.")}</Card>
        </div>
        <div className="mt-8">
          <Callout icon={Scale} title={tx("Standards and Kuwaiti law", "المعايير والقانون الكويتي")} action={<More href="/platform/security/">{tx("More in Security and trust", "المزيد في الأمان والثقة")}</More>}>
            {tx("Sea waybills, electronic records and electronic delivery orders are recognised under Law No. 20 of 2014 on electronic transactions, as amended in 2025. Negotiable eBLs today rely on the issuing platform's rulebook, usually under English law, with paper as the fallback. A Kuwaiti-law eBL needs a decree or a designated electronic register.", "تعترف بالبوالص البحرية غير القابلة للتداول والسجلات الإلكترونية وأذونات التسليم الإلكترونية أحكامُ القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية وتعديلاته في 2025. وتعتمد البوالص القابلة للتداول اليوم على قواعد المنصة المُصدِرة، وغالباً وفق القانون الإنجليزي، مع الورق بديلاً. ويحتاج إصدار بوليصة إلكترونية قابلة للتداول وفق القانون الكويتي إلى مرسوم أو سجل إلكتروني معتمد.")}
          </Callout>
        </div>
      </Section>

      <Section tone="white" title={tx("Available today, and coming next", "متاح اليوم، وما يأتي لاحقاً")}>
        <TodayNext
          today={[
            { title: tx("eBL holder and endorsements in the file", "حامل البوليصة وتظهيراتها في الملف"), body: tx("Issued, endorsed to the buyer, and checked like any bill of lading.", "صادرة ومظهّرة للمشتري، وتُفحص كأي بوليصة.") },
            { title: tx("Surrender for delivery", "التسليم لاستلام البضاعة"), body: tx("From the file to the carrier's agent, with the delivery order added to the same file.", "من الملف إلى وكيل الناقل، مع إضافة إذن التسليم إلى الملف نفسه.") },
            { title: tx("Switch to paper", "التحويل إلى الورق"), body: tx("When a party can't receive an eBL; the switch is on the record.", "عندما يتعذر على طرف استلام البوليصة الإلكترونية، ويُسجَّل التحويل في الملف.") },
          ]}
          next={[
            { title: tx("Direct connections with carriers calling Kuwait", "ربط مباشر مع الناقلين إلى الكويت"), body: tx("Issuance and surrender messages straight from the carrier's system, over DCSA.", "رسائل الإصدار والتسليم مباشرة من نظام الناقل وفق معيار DCSA."), when: tx("Later stage · as carriers connect", "مرحلة لاحقة · مع ربط الناقلين") },
            { title: tx("Endorse to a bank", "التظهير لبنك"), body: tx("For letters of credit and eBLs held as collateral.", "للاعتمادات المستندية والبوالص المرهونة."), when: tx("Later stage · with banks", "مرحلة لاحقة · مع البنوك") },
            { title: tx("Amendments and telex release", "التعديلات والإفراج بالتلكس"), body: tx("Requested and accepted inside the file.", "تُطلب وتُقبل داخل الملف."), when: tx("Next stage", "المرحلة التالية") },
          ]} />
      </Section>

      <Related />
      <CtaBand title={tx("Bring your eBLs into the file", "أدخل بوالصك الإلكترونية إلى الملف")} sub={tx("From the carrier to the delivery order, in one place every party trusts.", "من الناقل إلى إذن التسليم، في مكان واحد يثق به الجميع.")} />
    </SitePage>
  );
}
