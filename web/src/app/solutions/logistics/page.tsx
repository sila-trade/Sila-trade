"use client";
import Link from "next/link";
import { ArrowRight, Plane, Ship, Truck } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { EblPreview, ShipmentsPreview } from "@/components/site/previews";
import { CtaBand, More, PageHero, Panel, Related, Section, SitePage, SiteTabs, Split, Stepper, Ticks, TodayNext, useTx } from "@/components/site/shell";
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
      ticks: [tx("The importer surrenders the eBL to you from the file, for the carrier you represent", "يسلّمك المستورد البوليصة الإلكترونية من الملف، عن الناقل الذي تمثله"), tx("After surrender, the delivery order is added to the same file and checked against the bill of lading", "بعد تسليم البوليصة يُضاف إذن التسليم إلى الملف نفسه ويُفحص مقابلها"), tx("Issuing delivery orders straight into the file comes next", "إصدار أذونات التسليم مباشرة في الملف يأتي لاحقاً")],
      panel: modes(tx("Delivery order after surrender of the eBL or the paper originals", "إذن التسليم بعد تسليم البوليصة الإلكترونية أو الأصول الورقية"), tx("Release note from the airline's agent", "إذن الإفراج من وكيل شركة الطيران"), tx("Not used: road shipments clear at the border", "غير مستخدم: تُخلَّص الشحنات البرية في المنفذ")),
    },
    {
      id: "carriers", label: tx("Carriers", "الناقلون"),
      job: tx("Your eBLs, with the shipment's other documents", "بوالصك الإلكترونية مع بقية مستندات الشحنة"),
      ticks: [tx("eBLs issued on your platform, kept in the file with holder, endorsements and surrender", "البوالص الإلكترونية الصادرة على منصتك، محفوظة في الملف بحاملها وتظهيراتها وتسليمها"), tx("Switch to paper when a party can't receive an eBL, with the switch on the record", "التحويل إلى الورق عندما يتعذر على طرف استلام البوليصة، مع تسجيل التحويل في الملف"), tx("A direct connection over the DCSA standard comes later", "يأتي الربط المباشر وفق معيار DCSA لاحقاً")],
      panel: modes(tx("Master eBL, to order or to a named consignee; sea waybill", "البوليصة الرئيسية الإلكترونية لأمر أو لمرسل إليه مسمّى؛ والبوليصة البحرية غير القابلة للتداول"), tx("Master air waybill", "بوليصة الشحن الجوي الرئيسية"), tx("FIATA multimodal bill for routes through Saudi and UAE ports", "بوليصة فياتا متعددة الوسائط للطرق عبر الموانئ السعودية والإماراتية")),
    },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Transport documents in the shipment file", "مستندات النقل في ملف الشحنة نفسه")}
        sub={tx("Submit bills of lading, air waybills and road consignment notes once, into the file every party works from. eBL holders, surrender and the delivery order are kept there too.", "قدّم بوالص الشحن والبوالص الجوية وسندات النقل البري مرة واحدة، في الملف الذي تعمل منه كل الأطراف. ويُحفظ فيه أيضاً حامل البوليصة الإلكترونية وتسليمها وإذن التسليم.")}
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
        <Split as="h2" title={tx("Surrender, then the delivery order", "تسليم البوليصة، ثم إذن التسليم")} visual={<EblPreview state="surrendered" size="lg" />}>
          <p>{tx("Today the delivery order means a visit to the agent's counter with the original bill of lading. With the eBL in the file, the surrender and the delivery order sit in the same file as the declaration sheet.", "يعني إذن التسليم اليوم مراجعة مكتب الوكيل بأصل البوليصة. ومع البوليصة الإلكترونية في الملف يكون التسليم وإذن التسليم في ملف ورقة البيان نفسه.")}</p>
          <Stepper vertical items={[
            { title: tx("The importer surrenders the eBL", "يسلّم المستورد البوليصة"), body: tx("To you, the carrier's agent in Kuwait, from the file.", "إليك بصفتك وكيل الناقل في الكويت، من داخل الملف.") },
            { title: tx("The delivery order is added", "يُضاف إذن التسليم"), body: tx("To the same file, checked against the bill of lading; the broker is told.", "إلى الملف نفسه ويُفحص مقابل البوليصة، ويُبلَّغ المخلّص.") },
            { title: tx("The broker declares", "يقدّم المخلّص البيان"), body: tx("Against the delivery order, in MicroClear.", "على أساس إذن التسليم، في مايكروكلير.") },
          ]} />
          <More href="/platform/ebl/">{tx("How eBLs work in Sila", "كيف تعمل البوالص الإلكترونية في صلة")}</More>
        </Split>
      </Section>

      <Section tone="white" title={tx("Available today, and coming next", "متاح اليوم، وما يأتي لاحقاً")}>
        <TodayNext
          today={[
            { title: tx("Transport documents in the file", "مستندات النقل في الملف"), body: tx("The bill of lading, air waybill or road consignment note, checked against the invoice and packing list. Sea waybills and house bills are kept in the same file.", "بوليصة الشحن أو البوليصة الجوية أو سند النقل البري، مفحوصة مقابل الفاتورة وقائمة التعبئة. وتُحفظ البوالص البحرية غير القابلة للتداول والبوالص الفرعية في الملف نفسه.") },
            { title: tx("eBL holder and surrender", "حامل البوليصة وتسليمها"), body: tx("Holder, endorsement history and surrender for delivery, kept with the shipment.", "الحامل وسجل التظهير وتسليم البوليصة لاستلام البضاعة، محفوظة مع الشحنة.") },
            { title: tx("Delivery orders in the file", "أذونات التسليم في الملف"), body: tx("Added after surrender and checked against the bill of lading; the broker sees them at once.", "تُضاف بعد التسليم وتُفحص مقابل البوليصة، ويراها المخلّص فوراً.") },
          ]}
          next={[
            { title: tx("Delivery orders from shipping agents", "أذونات التسليم من الوكلاء الملاحيين"), body: tx("Shipping agents issue delivery orders straight into the file.", "يصدر الوكلاء الملاحيون أذونات التسليم مباشرة في الملف."), when: tx("Later stage · release and finance", "مرحلة لاحقة · الإفراج والتمويل") },
            { title: tx("Container release and gate appointments", "الإفراج عن الحاويات ومواعيد البوابات"), body: tx("Release status from terminals, and truck appointments at the gate, shared with everyone on the file.", "حالة الإفراج من المحطات ومواعيد الشاحنات عند البوابة، مشتركة مع كل أطراف الملف."), when: tx("Later stage · release and finance", "مرحلة لاحقة · الإفراج والتمويل") },
            { title: tx("Forwarding system connectors", "الربط مع أنظمة وكلاء الشحن"), body: tx("Submit from CargoWise and similar systems instead of uploading.", "التقديم من CargoWise وأنظمة مماثلة بدلاً من الرفع."), when: tx("Next stage · with the API", "المرحلة التالية · مع الواجهة البرمجية") },
          ]} />
        <div className="mt-16 max-w-3xl">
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
