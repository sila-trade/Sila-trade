"use client";
import Link from "next/link";
import { ArrowRight, Plane, Ship, Truck } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { EblPreview, ShipmentsPreview } from "@/components/site/previews";
import { CtaBand, More, PageHero, Panel, Related, Section, SitePage, SiteTabs, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: forwarders, shipping agents and carriers. Transport documents in the shipment file, by mode. */
export default function Logistics() {
  const tx = useTx();
  const modes = (sea: string, air: string, land: string) => (
    <Panel title={tx("Documents by mode", "المستندات حسب وسيلة النقل")}>
      <ul className="divide-y divide-line">
        {([[Ship, tx("Sea", "بحراً"), sea], [Plane, tx("Air", "جواً"), air], [Truck, tx("Land", "براً"), land]] as [typeof Ship, string, string][]).map(([I, m, d]) => (
          <li key={m} className="flex items-start gap-4 px-5 py-4 sm:px-6">
            <I className="mt-0.5 size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
            <span className="min-w-0"><span className="block text-small font-semibold text-fg">{m}</span><span className="block text-small text-muted">{d}</span></span>
          </li>
        ))}
      </ul>
    </Panel>
  );
  const roles = [
    {
      id: "forwarders", label: tx("Forwarders", "وكلاء الشحن"),
      job: tx("Submit for your clients across all their files", "قدّم لعملائك في كل ملفاتهم"),
      ticks: [tx("The transport document, packing details and consolidation papers, into each client's file", "مستند النقل وتفاصيل التعبئة وأوراق التجميع، في ملف كل عميل"), tx("Every file's status in one list, so nobody calls to ask", "حالة كل الملفات في قائمة واحدة، فلا يتصل أحد ليسأل"), tx("Your house bill or house air waybill, as the client's transport document, checked against the invoice and packing list", "البوليصة الفرعية أو البوليصة الجوية الفرعية، بصفتها مستند النقل في ملف العميل، مفحوصة مقابل الفاتورة وقائمة التعبئة")],
      panel: modes(tx("Bill of lading or house bill, sea waybill, container details", "بوليصة الشحن أو البوليصة الفرعية، والبوليصة البحرية غير القابلة للتداول، وتفاصيل الحاويات"), tx("Master and house air waybills", "بوليصة الشحن الجوي الرئيسية والفرعية"), tx("CMR road consignment note and transit papers through Saudi Arabia", "سند النقل البري (CMR) وأوراق العبور عبر السعودية")),
    },
    {
      id: "agents", label: tx("Shipping agents", "الوكلاء الملاحيون"),
      job: tx("The delivery order, in the file", "إذن التسليم في الملف"),
      ticks: [tx("The importer hands you the eBL from the file, for the shipping line you represent", "يسلّمك المستورد البوليصة الإلكترونية من الملف، عن الخط الملاحي الذي تمثله"), tx("Your arrival notice from your link, with your charges, the free days and the container return date", "إشعار الوصول من رابطك، مع رسومك وأيام السماح وموعد إعادة الحاوية"), tx("Your delivery order issued into the same file once your charges are paid and the bill is surrendered or handed in; the broker sees it there", "إذن التسليم يصدر في الملف نفسه بعد دفع رسومك وتسليم البوليصة، ويراه المخلّص هناك")],
      panel: modes(tx("Delivery order once the bill of lading is handed over, electronic or paper", "إذن التسليم بعد تسليم البوليصة، إلكترونية أو ورقية"), tx("Release note from the airline's agent", "إذن الإفراج من وكيل شركة الطيران"), tx("Not used: road shipments clear at the border", "غير مستخدم: تُخلَّص الشحنات البرية في المنفذ")),
    },
    {
      id: "carriers", label: tx("Carriers", "الناقلون"),
      job: tx("Issue the bill of lading in the file", "أصدر بوليصة الشحن في الملف"),
      ticks: [tx("The bill of lading pre-filled from the file, or read from your own PDF; the shipper checks the draft before you issue it", "البوليصة مملوءة مسبقاً من الملف، أو مقروءة من ملفك PDF؛ ويراجع الشاحن المسودة قبل إصدارها"), tx("Issued as an eBL, a sea waybill or paper, with who holds it and every handover kept in the file", "تصدر بوليصة إلكترونية أو بحرية غير قابلة للتداول أو ورقية، مع من يحملها وكل انتقال محفوظاً في الملف"), tx("Amendments as new versions, and a switch to paper when someone can't accept an eBL", "التعديلات إصدارات جديدة، والتحويل إلى الورق عندما يتعذر على طرف قبول البوليصة"), tx("eBLs to and from other platforms over DCSA's standard, or issued into Sila from your own system", "بوالص إلكترونية من المنصات الأخرى وإليها وفق معيار DCSA، أو تصدر في صلة من نظامك نفسه")],
      panel: modes(tx("Master eBL, to order or to a named consignee; sea waybill", "البوليصة الرئيسية الإلكترونية لأمر أو لمرسل إليه مسمّى؛ والبوليصة البحرية غير القابلة للتداول"), tx("Master air waybill", "بوليصة الشحن الجوي الرئيسية"), tx("FIATA multimodal bill for routes through Saudi and UAE ports", "بوليصة فياتا متعددة الوسائط للطرق عبر الموانئ السعودية والإماراتية")),
    },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Submit transport documents once, for every party", "قدّم مستندات النقل مرة واحدة لكل الأطراف")}
        sub={tx("Submit bills of lading, air waybills and road consignment notes once, into the file every party works from. Who holds the eBL, each handover and the delivery order are kept there too.", "قدّم بوالص الشحن والبوالص الجوية وسندات النقل البري مرة واحدة، في الملف الذي تعمل منه كل الأطراف. ويُحفظ فيه أيضاً من يحمل البوليصة الإلكترونية وكل انتقال وإذن التسليم.")}
        actions={<>
          <Link href="/contact/#logistics" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/platform/ebl/" className={btnLg.secondary}>{tx("How eBLs work in Sila", "كيف تعمل البوالص الإلكترونية في صلة")}</Link>
        </>}
        visual={<ShipmentsPreview view="forwarder" size="lg" />} />

      <Section tone="white" title={tx("For each role in the chain", "لكل دور في السلسلة")}>
        <SiteTabs label={tx("Roles", "الأدوار")} items={roles.map((r) => ({
          id: r.id, label: r.label,
          panel: (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
              <div><h3 className="hx-3 text-fg">{r.job}</h3><div className="mt-6"><Ticks items={r.ticks} /></div></div>
              {r.panel}
            </div>
          ),
        }))} />
      </Section>

      <Section>
        <Split as="h2" title={tx("Bill of lading in, delivery order out", "البوليصة إليك، وإذن التسليم منك")} visual={<EblPreview state="surrendered" size="lg" />}>
          <p>{tx("Today the delivery order means a visit to the agent's counter with the original bill of lading. With the eBL in the file, the importer hands it to you there, and your delivery order sits in the same file as the declaration sheet.", "يعني إذن التسليم اليوم مراجعة مكتب الوكيل بأصل البوليصة. ومع البوليصة الإلكترونية في الملف يسلّمها المستورد إليك هناك، ويكون إذن التسليم في ملف ورقة البيان نفسه.")}</p>
          <Stepper vertical items={[
            { title: tx("The importer hands you the eBL", "يسلّمك المستورد البوليصة"), body: tx("You are the shipping line's agent in Kuwait; it happens in the file.", "بصفتك وكيل الخط الملاحي في الكويت، من داخل الملف.") },
            { title: tx("The delivery order is added", "يُضاف إذن التسليم"), body: tx("You issue it into the same file, and the broker is told.", "تصدره في الملف نفسه، ويُبلَّغ المخلّص.") },
            { title: tx("The broker declares", "يقدّم المخلّص البيان"), body: tx("Against the delivery order, in the customs system.", "على أساس إذن التسليم، في نظام الجمارك.") },
          ]} />
          <More href="/platform/ebl/">{tx("How eBLs work in Sila", "كيف تعمل البوالص الإلكترونية في صلة")}</More>
        </Split>
      </Section>

      <Section tone="white">
        <div className="max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions forwarders and agents ask", "أسئلة يطرحها وكلاء الشحن والوكلاء الملاحيون")}</h3>
          <div className="mt-5"><FaqList audience="logistics" /></div>
        </div>
      </Section>

      <RoleCases role="logistics" />
      <Related />
      <CtaBand title={tx("Talk to us about delivery orders in Sila", "تواصل معنا بشأن أذونات التسليم في صلة")} sub={tx("Tell us which carriers you represent and how delivery orders are issued today.", "أخبرنا بالناقلين الذين تمثلهم وكيف تصدر أذونات التسليم اليوم.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
