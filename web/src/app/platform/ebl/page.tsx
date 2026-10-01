"use client";
import { ArrowRightLeft, FileSignature, Landmark, Layers, PackageCheck, Ship } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { EblPreview } from "@/components/site/previews";
import { CtaBand, Feature, Later, PageHero, Section, SitePage, Split, Steps } from "@/components/site/shell";

/** Platform: electronic bills of lading, from the carrier to the delivery order (research/08 §2.2). */
export default function Ebl() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("Electronic bills of lading", "بوالص الشحن الإلكترونية")}
        title={tx("Electronic bills of lading, from the carrier to the delivery order", "بوالص الشحن الإلكترونية، من الناقل إلى إذن التسليم")}
        sub={tx("An eBL moves into the shipment file like any other document, but with title: one holder at a time, endorsed and transferred, and surrendered to the carrier's agent in Kuwait for the delivery order.", "تدخل البوليصة الإلكترونية ملف الشحنة كأي مستند آخر، لكن بملكية: حائز واحد في كل مرة، تُظهَّر وتُنقل، وتُسلَّم لوكيل الناقل في الكويت مقابل إذن التسليم.")}
        visual={<EblPreview />} />

      <Section tone="white" title={tx("How an eBL moves in Sila", "كيف تنتقل البوليصة الإلكترونية في صلة")}>
        <Steps items={[
          { title: tx("The carrier issues it", "يصدرها الناقل"), body: tx("On its own platform, to the shipper, once the goods are on board.", "على منصته إلى الشاحن بعد تحميل البضائع.") },
          { title: tx("The exporter transfers it", "ينقلها المصدّر"), body: tx("Into the shipment file instead of a scan, endorsing it to the buyer.", "إلى ملف الشحنة بدلاً من نسخة ممسوحة، مظهّرة إلى المشتري.") },
          { title: tx("The importer holds title", "تنتقل الملكية للمستورد"), body: tx("Checked like any bill of lading: consignee, weights, packages.", "يُتحقق منها كأي بوليصة: المرسل إليه والأوزان والطرود.") },
          { title: tx("Surrender for delivery", "التسليم مقابل الإفراج"), body: tx("To the carrier's agent in Kuwait, from the file.", "لوكيل الناقل في الكويت من داخل الملف.") },
          { title: tx("The delivery order arrives", "يصل إذن التسليم"), body: tx("Issued by the agent into the same file; the broker declares against it.", "يصدره الوكيل في الملف نفسه، ويقدّم المخلّص البيان على أساسه.") },
        ]} />
      </Section>

      <Section title={tx("Every kind of bill of lading", "كل أنواع البوالص")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Ship} title={tx("Master eBL", "البوليصة الرئيسية الإلكترونية")}>{tx("Issued by the ocean carrier, to order or to a named consignee.", "يصدرها الناقل البحري لأمر أو لمرسل إليه مسمّى.")}</Feature>
          <Feature icon={Layers} title={tx("House bill of lading", "البوليصة الفرعية")}>{tx("Issued by a forwarder or NVOCC for consolidated cargo, paper or electronic.", "يصدرها وكيل الشحن للبضائع المجمّعة، ورقية أو إلكترونية.")}</Feature>
          <Feature icon={ArrowRightLeft} title={tx("FIATA multimodal bill (FBL)", "بوليصة فياتا متعددة الوسائط")}>{tx("Sea, road, rail and air under one negotiable document, for routes through Saudi and UAE ports.", "البحر والبر والسكك والجو بمستند واحد قابل للتداول، للطرق عبر الموانئ السعودية والإماراتية.")}</Feature>
          <Feature icon={FileSignature} title={tx("BIMCO bill of lading", "بوليصة بيمكو")}>{tx("The charter-party bill for dry and liquid bulk.", "بوليصة مشارطة الإيجار للبضائع السائبة الجافة والسائلة.")}</Feature>
          <Feature icon={PackageCheck} title={tx("Sea waybill", "بوليصة غير قابلة للتداول")}>{tx("Non-negotiable: the named consignee collects without an original.", "غير قابلة للتداول: يستلم المرسل إليه المسمّى دون أصل.")}</Feature>
          <Feature icon={Landmark} title={tx("Paper, when needed", "الورق عند الحاجة")}>{tx("The holder can ask the carrier to switch an eBL to paper originals at any time.", "يمكن للحائز أن يطلب من الناقل تحويل البوليصة إلى أصول ورقية في أي وقت.")}</Feature>
        </div>
      </Section>

      <Section tone="white">
        <Split title={tx("Standards and the law", "المعايير والقانون")} visual={
          <div className="space-y-3">
            {[
              [tx("DCSA eBL standard", "معيار DCSA"), tx("The data model for issuance and surrender, and the platform interoperability standard that lets an eBL move between approved platforms.", "نموذج البيانات للإصدار والتسليم، ومعيار التشغيل البيني الذي يتيح انتقال البوليصة بين المنصات المعتمدة.")],
              [tx("MLETR principles", "مبادئ القانون النموذجي"), tx("One holder in control at a time, a reliable record of every transfer, and a change of medium to paper.", "حائز واحد يسيطر في كل مرة، وسجل موثوق لكل نقل، وإمكانية التحويل إلى الورق.")],
              [tx("Kuwaiti law", "القانون الكويتي"), tx("Electronic records, sea waybills and electronic delivery orders are valid under Law 20/2014 as amended in 2025. Negotiable eBLs run under a rulebook with English law, with paper as the fallback.", "السجلات الإلكترونية والبوالص غير القابلة للتداول وأذونات التسليم الإلكترونية صالحة وفق القانون 20/2014 بتعديلات 2025. وتعمل البوالص القابلة للتداول وفق قواعد تعاقدية بالقانون الإنجليزي مع الورق كبديل.")],
            ].map(([t, d]) => <div key={t} className="rounded-2xl border border-line bg-white p-5"><div className="text-[15px] font-semibold">{t}</div><p className="mt-1 text-[13.5px] leading-relaxed text-muted">{d}</p></div>)}
          </div>}>
          <p>{tx("Kuwait's release chain already runs through the bill of lading: the shipping agent issues the delivery order against it. An eBL in the shipment file makes that step electronic without changing who does what.", "تمر سلسلة الإفراج في الكويت بالبوليصة أصلاً: يصدر الوكيل الملاحي إذن التسليم مقابلها. البوليصة الإلكترونية في ملف الشحنة تجعل هذه الخطوة إلكترونية دون تغيير الأدوار.")}</p>
          <p>{tx("Sila records who holds title and every step that got it there. Customs and the broker see it; nobody can hold it twice.", "تسجل صلة من يحوز الملكية وكل خطوة أوصلته إليها. يراها المخلّص والجمارك، ولا يمكن لأحد حيازتها مرتين.")}</p>
        </Split>
      </Section>

      <Section title={tx("Coming next", "القادم")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            [tx("Direct connections with carriers calling Kuwait", "ربط مباشر مع الناقلين المتجهين إلى الكويت"), tx("Issuance and surrender messages straight from the carrier's system.", "رسائل الإصدار والتسليم مباشرة من نظام الناقل.")],
            [tx("Endorse to a bank", "التظهير لبنك"), tx("For letters of credit and eBLs held as collateral.", "للاعتمادات المستندية والبوالص المرهونة.")],
            [tx("Amendments and telex release", "التعديلات وإفراج التلكس"), tx("Requested and accepted inside the file.", "تُطلب وتُقبل داخل الملف.")],
            [tx("Moving eBLs between platforms", "نقل البوالص بين المنصات"), tx("Under the DCSA interoperability standard, so an eBL can come from or go to any approved platform.", "وفق معيار التشغيل البيني لـ DCSA لتأتي البوليصة من أي منصة معتمدة أو تذهب إليها.")],
          ].map(([t, d]) => <li key={t} className="rounded-2xl border border-line bg-white p-5"><div className="text-[15px] font-semibold">{t}</div><p className="mt-1 text-[13.5px] text-muted">{d}</p><div className="mt-3"><Later>{tx("Coming", "قريباً")}</Later></div></li>)}
        </ul>
      </Section>

      <CtaBand title={tx("Bring your eBLs into the file", "أدخل بوالصك الإلكترونية إلى الملف")} sub={tx("From the carrier to the delivery order, in one place every party trusts.", "من الناقل إلى إذن التسليم، في مكان واحد يثق به الجميع.")} />
    </SitePage>
  );
}
